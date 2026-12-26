#!/usr/bin/env python3
"""Generate a compact ai_studio_handoff/CONTEXT_PACK.md from the live repo."""

from __future__ import annotations

import json
import os
from datetime import datetime, timezone
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
OUTPUT_PATH = Path(__file__).resolve().parent / "CONTEXT_PACK.md"

SKIP_DIRS = {
    ".git",
    "node_modules",
    ".godot",
    "dist",
    "dist-ssr",
    ".venv",
    "venv",
    "__pycache__",
    ".pytest_cache",
    ".cache",
    "tools",
}


def build_tree(root: Path) -> list[str]:
    """Return a compact, sorted tree listing of the project."""
    lines: list[str] = []

    def walk(current: Path, prefix: str = "") -> None:
        entries = sorted(
            [p for p in current.iterdir() if p.name not in SKIP_DIRS],
            key=lambda p: (not p.is_dir(), p.name.lower()),
        )
        for idx, entry in enumerate(entries):
            is_last = idx == len(entries) - 1
            connector = "`-- " if is_last else "|-- "
            rel = entry.relative_to(root)
            if entry.is_dir():
                lines.append(f"{prefix}{connector}{entry.name}/")
                # Summarize vendor addon internals so CONTEXT_PACK stays compact.
                if rel.as_posix() == "godot_project/addons/godot_antigravity_mcp":
                    child_prefix = prefix + ("    " if is_last else "|   ")
                    lines.append(f"{child_prefix}`-- (Godot Antigravity MCP v3.2.1 addon + server)")
                    continue
                walk(entry, prefix + ("    " if is_last else "|   "))
            else:
                if entry.name == ".DS_Store":
                    continue
                lines.append(f"{prefix}{connector}{entry.name}")

    lines.append(f"{root.name}/")
    walk(root)
    return lines


def read_text_safe(path: Path) -> str:
    return path.read_text(encoding="utf-8").strip() if path.exists() else "_Not found._"


def summarize_locations(path: Path) -> str:
    if not path.exists():
        return "_`analysis/mysuru_locations.json` not found._"
    data = json.loads(path.read_text(encoding="utf-8"))
    locations = data.get("locations", [])
    schema_keys = sorted({k for item in locations if isinstance(item, dict) for k in item.keys()})
    lines = [
        f"- **Top-level shape**: `{{\"locations\": [ ... ]}}` ({len(locations)} entries)",
        f"- **Entry fields**: {', '.join(f'`{k}`' for k in schema_keys)}",
        "",
        "| Name | Type | Pos `[x, z]` | Description |",
        "| :--- | :--- | :--- | :--- |",
    ]
    for item in locations:
        lines.append(
            f"| {item.get('name', '')} | `{item.get('type', '')}` | `{item.get('pos', [])}` | {item.get('description', '')} |"
        )
    return "\n".join(lines)


def summarize_godot(path: Path) -> str:
    if not path.exists():
        return "_`godot_project/project.godot` not found._"
    raw = path.read_text(encoding="utf-8")
    wanted = (
        "config/name=",
        "run/main_scene=",
        "config/features=",
        "3d/physics_engine=",
        "renderer/rendering_method=",
        "enabled=",
    )
    picked = [line.strip() for line in raw.splitlines() if line.strip().startswith(wanted)]
    return "```ini\n" + "\n".join(picked) + "\n```"


def summarize_package(path: Path) -> str:
    if not path.exists():
        return "_`package.json` not found._"
    pkg = json.loads(path.read_text(encoding="utf-8"))
    return json.dumps(
        {
            "name": pkg.get("name"),
            "scripts": pkg.get("scripts", {}),
            "dependencies": pkg.get("dependencies", {}),
            "devDependencies": pkg.get("devDependencies", {}),
        },
        indent=2,
    )


def main() -> None:
    timestamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    tree_block = "\n".join(build_tree(REPO_ROOT))
    blueprint = read_text_safe(REPO_ROOT / "analysis" / "game_blueprint.md")
    locations_summary = summarize_locations(REPO_ROOT / "analysis" / "mysuru_locations.json")
    godot_summary = summarize_godot(REPO_ROOT / "godot_project" / "project.godot")
    pkg_summary = summarize_package(REPO_ROOT / "package.json")

    content = f"""# My-S-uru — Google AI Studio Context Pack

_Auto-generated on {timestamp}. Refresh anytime with:_
```bash
python3 ai_studio_handoff/generate_context_pack.py
```

---

## 1. Project Mission & Architecture
- **Project**: `my-s-uru` — interactive 3D stylized map-based Mysuru landmark & neighborhood game (inspired by Benglooru.com mechanics).
- **Primary 3D / Game Runtime**: Godot 4.8 (`godot_project/`, GL Compatibility renderer, Jolt Physics) + Godot Antigravity MCP (`ws://127.0.0.1:6572`).
- **3D Asset Pipeline**: Blender 5.x (`blender_scripts/*.py` -> `.blend` in `blender_assets/` -> `.glb` exported to `godot_project/assets/models/`).
- **Web Prototype**: Vite + TypeScript + Three.js (`src/`, `index.html`, `package.json`).

---

## 2. Repository Structure
```text
{tree_block}
```

---

## 3. Game Blueprint (`analysis/game_blueprint.md`)
{blueprint}

---

## 4. Mysuru Locations Schema & Data (`analysis/mysuru_locations.json`)
{locations_summary}

---

## 5. Active Godot 4.8 Configuration (`godot_project/project.godot`)
{godot_summary}

### Target Directory Conventions for Generated Files
- Godot GDScript: `godot_project/scripts/<name>.gd`
- Godot Shaders: `godot_project/shaders/<name>.gdshader`
- Godot Scenes: `godot_project/scenes/<name>.tscn`
- Blender Procedural Scripts (`bpy`): `blender_scripts/<name>.py` (export `.glb` to `godot_project/assets/models/<name>.glb`)
- Web / Three.js TypeScript: `src/<name>.ts`

---

## 6. Web Stack (`package.json`)
```json
{pkg_summary}
```

---

## 7. Constraints for AI Studio Outputs
1. Target **Godot 4.3–4.8 GDScript** (`@export`, `@onready`, typed variables/returns, `res://...` paths) and **GL Compatibility** compatible shaders (`shader_type spatial;`).
2. For Blender scripts, use pure **`bpy` / `bmesh` / `mathutils`** compatible with Blender 5.x, deterministic object naming, procedural PBR materials, and relative export paths (`godot_project/assets/models/<asset>.glb`).
3. Return **complete, drop-in files** formatted with `FILE: <relative_path>` headers so `python3 ai_studio_handoff/apply_patch.py` can validate and write them automatically.
"""

    OUTPUT_PATH.write_text(content, encoding="utf-8")
    print(f"Wrote {OUTPUT_PATH} ({len(content)} bytes)")


if __name__ == "__main__":
    main()
