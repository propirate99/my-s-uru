#!/usr/bin/env python3
"""Validate and apply code blocks returned from Google AI Studio into my-s-uru."""

from __future__ import annotations

import argparse
import ast
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

DEFAULT_ROOT = Path(__file__).resolve().parent.parent

FORBIDDEN_PARTS = {".git", "node_modules", ".venv", "venv"}
FORBIDDEN_NAMES = {".env", ".env.local"}

# Matches fence openers like ```python or ```gdscript:godot_project/scripts/foo.gd
FENCE_OPEN_RE = re.compile(r"^(`{3,}|~{3,})([^\n]*)$")
HEADER_PATTERNS = [
    re.compile(r"^(?:FILE|File|file)\s*:\s*`?([^\s`]+)`?\s*$"),
    re.compile(r"^#{1,6}\s+(?:File\s*:\s*)?`?([^\s`]+(?:/[^\s`]+)+)`?\s*$"),
    re.compile(r"^\*\*`?([^\s`*]+(?:/[^\s`*]+)+)`?\*\*:?\s*$"),
    re.compile(r"^`([^\s`]+(?:/[^\s`]+)+)`\s*:?\s*$"),
]
INNER_PATH_RE = re.compile(r"^(?:#|//)\s*(?:file(?:path)?|FILE)\s*:\s*([^\s]+)\s*$")
INFO_PATH_RE = re.compile(r"^(?:[A-Za-z0-9_+-]+):([^\s]+)$")


def normalize_target_path(raw: str) -> Path:
    """Clean a candidate relative path and map common Godot shorthand paths."""
    cleaned = raw.strip().strip("`'\"").lstrip("./")
    # Remove accidental leading repo prefix if AI Studio includes `my-s-uru/`.
    if cleaned.startswith("my-s-uru/"):
        cleaned = cleaned[len("my-s-uru/") :]
    p = Path(cleaned)
    # Map bare Godot folders (e.g. scripts/foo.gd, shaders/water.gdshader) into godot_project/.
    if len(p.parts) >= 2 and p.parts[0] in {"scripts", "shaders", "scenes"}:
        if p.parts[0] == "scripts" and p.suffix == ".gd":
            return Path("godot_project") / p
        if p.parts[0] == "shaders" and p.suffix == ".gdshader":
            return Path("godot_project") / p
        if p.parts[0] == "scenes" and p.suffix in {".tscn", ".tres"}:
            return Path("godot_project") / p
    return p


def ensure_safe_path(root: Path, rel_path: Path, allow_addons: bool = False) -> Path:
    if rel_path.is_absolute() or ".." in rel_path.parts:
        raise ValueError(f"Unsafe path rejected: {rel_path}")
    if any(part in FORBIDDEN_PARTS for part in rel_path.parts):
        raise ValueError(f"Refusing to write inside protected directory: {rel_path}")
    if rel_path.name in FORBIDDEN_NAMES or rel_path.name.startswith(".env."):
        raise ValueError(f"Refusing to write environment/secret file: {rel_path}")
    if not allow_addons and rel_path.parts[:2] == ("godot_project", "addons"):
        raise ValueError(f"Refusing to overwrite addon path without --allow-addons: {rel_path}")
    resolved = (root / rel_path).resolve()
    root_resolved = root.resolve()
    if root_resolved not in resolved.parents and resolved != root_resolved:
        raise ValueError(f"Path escapes repository root: {rel_path}")
    return resolved


def detect_header_path(line: str) -> str | None:
    stripped = line.strip()
    for pat in HEADER_PATTERNS:
        m = pat.match(stripped)
        if m:
            candidate = m.group(1)
            if "/" in candidate or "." in Path(candidate).name:
                return candidate
    return None


def extract_blocks(text: str) -> list[tuple[Path, str]]:
    """Extract (relative_path, content) pairs from AI Studio markdown output."""
    lines = text.splitlines()
    blocks: list[tuple[Path, str]] = []
    last_header: str | None = None
    i = 0
    while i < len(lines):
        line = lines[i]
        m_open = FENCE_OPEN_RE.match(line.strip())
        if m_open:
            fence = m_open.group(1)
            info = m_open.group(2).strip()
            body_lines: list[str] = []
            i += 1
            while i < len(lines):
                if lines[i].strip().startswith(fence[0] * len(fence)) and lines[i].strip() == fence[0] * len(lines[i].strip()):
                    break
                body_lines.append(lines[i])
                i += 1
            target_str = None
            info_match = INFO_PATH_RE.match(info)
            if info_match:
                target_str = info_match.group(1)
            elif last_header:
                target_str = last_header
            elif body_lines:
                inner_match = INNER_PATH_RE.match(body_lines[0].strip())
                if inner_match:
                    target_str = inner_match.group(1)
            if target_str:
                body = "\n".join(body_lines).rstrip() + "\n"
                blocks.append((normalize_target_path(target_str), body))
            last_header = None
            i += 1
            continue

        hdr = detect_header_path(line)
        if hdr:
            last_header = hdr
        elif line.strip():
            # Keep header if only blank lines or short bold labels separate it, clear on prose.
            if not line.strip().startswith("**"):
                last_header = None
        i += 1
    return blocks


def find_godot_binary() -> str | None:
    app_bin = Path("/Applications/Godot.app/Contents/MacOS/Godot")
    if app_bin.exists():
        return str(app_bin)
    return shutil.which("godot") or shutil.which("godot4")


def validate_file(root: Path, rel_path: Path, full_path: Path) -> tuple[bool, str]:
    suffix = rel_path.suffix.lower()
    content = full_path.read_text(encoding="utf-8")

    if suffix == ".py":
        try:
            ast.parse(content, filename=str(rel_path))
            compile(content, str(rel_path), "exec")
            return True, "python ast + compile OK"
        except Exception as exc:
            return False, f"python syntax error: {exc}"

    if suffix == ".json":
        try:
            json.loads(content)
            return True, "json parse OK"
        except Exception as exc:
            return False, f"json error: {exc}"

    if suffix == ".gdshader":
        if "shader_type" not in content:
            return False, "gdshader missing 'shader_type' declaration"
        if content.count("{") != content.count("}"):
            return False, "gdshader unbalanced curly braces"
        return True, "gdshader basic check OK"

    if suffix == ".gd":
        godot = find_godot_binary()
        godot_root = root / "godot_project"
        if godot and (godot_root / "project.godot").exists() and rel_path.parts[:1] == ("godot_project",):
            res_rel = Path(*rel_path.parts[1:]).as_posix()
            res = subprocess.run(
                [godot, "--headless", "--path", str(godot_root), "--script", f"res://{res_rel}", "--check-only"],
                capture_output=True,
                text=True,
                timeout=30,
            )
            if res.returncode != 0:
                err = (res.stderr or res.stdout).strip().splitlines()[-3:]
                return False, f"godot --check-only failed: {' | '.join(err)}"
            return True, "godot --check-only OK"
        if not any(k in content for k in ("extends ", "class_name ", "func ")):
            return False, "gdscript missing extends/class_name/func"
        return True, "gdscript heuristic OK"

    if suffix == ".tscn":
        if not content.lstrip().startswith("[gd_scene"):
            return False, "tscn missing [gd_scene header"
        return True, "tscn header OK"

    return True, "saved (no language checker)"


def main() -> int:
    parser = argparse.ArgumentParser(description="Apply Google AI Studio code blocks to my-s-uru.")
    parser.add_argument("input_file", nargs="?", help="Path to saved AI Studio response (defaults to stdin)")
    parser.add_argument("--root", type=Path, default=DEFAULT_ROOT, help="Repository root path")
    parser.add_argument("--dry-run", action="store_true", help="Parse and validate paths without writing")
    parser.add_argument("--no-check", action="store_true", help="Skip syntax checks after writing")
    parser.add_argument("--allow-addons", action="store_true", help="Allow writes under godot_project/addons/")
    args = parser.parse_args()

    if args.input_file:
        raw_text = Path(args.input_file).read_text(encoding="utf-8")
    elif not sys.stdin.isatty():
        raw_text = sys.stdin.read()
    else:
        print("Provide an input file or pipe AI Studio output via stdin (e.g. pbpaste | python3 ai_studio_handoff/apply_patch.py).", file=sys.stderr)
        return 2

    blocks = extract_blocks(raw_text)
    if not blocks:
        print("No file blocks found. Ensure AI Studio output includes `FILE: path/to/file` before each fenced code block.", file=sys.stderr)
        return 1

    root = args.root.resolve()
    failures = 0
    written_ts = False

    for rel_path, body in blocks:
        try:
            full_path = ensure_safe_path(root, rel_path, allow_addons=args.allow_addons)
        except ValueError as exc:
            print(f"[SKIP] {exc}", file=sys.stderr)
            failures += 1
            continue

        if args.dry_run:
            print(f"[DRY-RUN] would write {rel_path} ({len(body.encode('utf-8'))} bytes)")
            continue

        full_path.parent.mkdir(parents=True, exist_ok=True)
        full_path.write_text(body, encoding="utf-8")
        if rel_path.suffix.lower() in {".ts", ".tsx"}:
            written_ts = True

        if args.no_check:
            print(f"[WROTE] {rel_path} ({len(body.encode('utf-8'))} bytes)")
            continue

        ok, detail = validate_file(root, rel_path, full_path)
        tag = "OK" if ok else "ERROR"
        print(f"[{tag}] {rel_path} -> {detail}")
        if not ok:
            failures += 1

    if written_ts and not args.dry_run and not args.no_check and (root / "tsconfig.json").exists():
        npx = shutil.which("npx")
        if npx:
            res = subprocess.run([npx, "tsc", "--noEmit"], cwd=str(root), capture_output=True, text=True, timeout=60)
            if res.returncode == 0:
                print("[OK] TypeScript check (`npx tsc --noEmit`) passed")
            else:
                print(f"[ERROR] TypeScript check failed:\n{res.stdout}\n{res.stderr}", file=sys.stderr)
                failures += 1

    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
