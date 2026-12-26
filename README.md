# my-s-uru

An interactive, map-based Mysuru game inspired by the mechanics of Benglooru.com.

## Overview
- **Goal**: Navigate a 3D stylized map of Mysuru to identify landmarks and neighborhoods.
- **Platform**: Godot 4 (`godot_project/`, Godot 4.8 with Jolt Physics + GL Compatibility) with Blender 3D assets (`blender_assets/`, `blender_scripts/`), plus a Vite + TypeScript + Three.js web prototype (`src/`, `index.html`).
- **Style**: Low-poly, vibrant colors reflecting Mysuru's heritage (saffron, stone, lush greens).

## Workspace Layout
- `analysis/` — Game blueprint (`game_blueprint.md`) and Mysuru landmark coordinates (`mysuru_locations.json`).
- `blender_assets/` — Source `.blend` files.
- `blender_scripts/` — Procedural Blender Python (`bpy`) generation and `.glb` export scripts.
- `godot_project/` — Godot 4.8 project (`project.godot`, `scenes/`, `scripts/`, `shaders/`, `assets/models/*.glb`, and `addons/godot_antigravity_mcp/`).
- `src/` & `public/` — Vite + TypeScript + Three.js web prototype.
- `ai_studio_handoff/` — Google AI Studio outsourcing kit (`CONTEXT_PACK.md`, `TASK_TEMPLATE.md`, `apply_patch.py`, `generate_context_pack.py`).
- `.agents/mcp_config.json` — Antigravity workspace MCP configuration (`blender`, `godot`, `freellmapi`, `rea`).

## How to Run
1. Ensure Blender and Godot 4.8 are installed.
2. **Blender MCP**: In Blender → Edit → Preferences → Add-ons → enable **"Interface: MCP for Blender"** and start the server from the 3D Viewport N-panel (`127.0.0.1:9868`).
3. **Godot 4 MCP**: Open `godot_project/` in Godot 4.8 → Project → Project Settings → Plugins → enable **Godot Antigravity MCP** (`ws://127.0.0.1:6572`).
4. **Run Godot Game**: Press `F5` in the Godot editor (or export from `godot_project/`).
5. **Run Web Prototype**: `npm install && npm run dev` (or `npm run build` to verify TypeScript + Vite).

## Google AI Studio Outsourcing Workflow
1. Refresh the repo digest after major changes:
   ```bash
   python3 ai_studio_handoff/generate_context_pack.py
   ```
2. Paste `ai_studio_handoff/CONTEXT_PACK.md` and `ai_studio_handoff/TASK_TEMPLATE.md` (with your specific task) into Google AI Studio.
3. Save the response to a file (or pipe from clipboard) and apply + validate it directly into the repo:
   ```bash
   pbpaste | python3 ai_studio_handoff/apply_patch.py
   ```
