# My-S-uru — Google AI Studio Context Pack

_Auto-generated on 2026-12-26 05:52 UTC. Refresh anytime with:_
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
my-s-uru/
|-- .agents/
|   `-- mcp_config.json
|-- ai_studio_handoff/
|   |-- apply_patch.py
|   |-- CONTEXT_PACK.md
|   |-- generate_context_pack.py
|   `-- TASK_TEMPLATE.md
|-- analysis/
|   |-- game_blueprint.md
|   `-- mysuru_locations.json
|-- blender_assets/
|   `-- .gitkeep
|-- blender_scripts/
|   `-- .gitkeep
|-- godot_project/
|   |-- addons/
|   |   `-- godot_antigravity_mcp/
|   |       `-- (Godot Antigravity MCP v3.2.1 addon + server)
|   |-- assets/
|   |   `-- models/
|   |       `-- .gitkeep
|   |-- scenes/
|   |   `-- .gitkeep
|   |-- scripts/
|   |   `-- .gitkeep
|   |-- shaders/
|   |   `-- .gitkeep
|   |-- .editorconfig
|   |-- .gitattributes
|   |-- icon.svg
|   |-- icon.svg.import
|   |-- node_3d.tscn
|   `-- project.godot
|-- public/
|   |-- favicon.svg
|   `-- icons.svg
|-- src/
|   |-- assets/
|   |   |-- hero.png
|   |   |-- typescript.svg
|   |   `-- vite.svg
|   |-- counter.ts
|   |-- main.ts
|   `-- style.css
|-- .gitignore
|-- index.html
|-- package-lock.json
|-- package.json
|-- README.md
`-- tsconfig.json
```

---

## 3. Game Blueprint (`analysis/game_blueprint.md`)
# My-S-uru Game Blueprint

## Core Gameplay Loop
Inspired by city navigation and location identification games, the player must navigate an interactive, stylized 3D map of Mysuru to identify landmarks or navigate to specific neighborhoods within a time limit.

1.  **Objective**: Identify a target location (e.g., "Mysuru Palace") or navigate to a target region on the map.
2.  **Navigation**: The player pans and zooms around a 3D low-poly model of Mysuru.
3.  **Action**: The player clicks on the map to place a guess or marker.
4.  **Feedback**: Scoring is based on distance from the actual location.
5.  **Progression**: Rounds with increasing difficulty or time pressure.

## UI/HUD & Visual Style
- **Visuals**: Stylized, vibrant low-poly assets. Warm colors reflecting Mysuru's heritage (saffron, stone, lush greens).
- **HUD**: Minimalist. Round timer, current objective, score/streak counter, zoom/pan controls.
- **Typography**: Clean, readable sans-serif fonts for UI, perhaps a stylized font for headings inspired by local signage.

## Map Mechanics
- **3D Interactive Map**: Panning (click-and-drag), Zooming (scroll).
- **Markers**: Pins to denote guess locations.
- **Regions**: Neighborhoods (Saraswathipuram, Vijayanagar, etc.) highlighted on hover or when zooming out.

## Mysuru Landmark Adaptation
- **Mysuru Palace**: Stylized dome structure.
- **Chamundi Hill**: Elevated marker.
- **Kukkarahalli Lake**: Water body piece.
- **Devaraja Market**: Central commercial marker.
- **St. Philomena's Church**: Stylized Gothic silhouette.

## Gameplay Flow
- Main Menu (Play, Settings, About)
- Loading/Map Generation
- Round Start (Objective Display)
- Map Interaction
- Result Screen (Score/Feedback)
- Final Score/Restart

---

## 4. Mysuru Locations Schema & Data (`analysis/mysuru_locations.json`)
- **Top-level shape**: `{"locations": [ ... ]}` (7 entries)
- **Entry fields**: `description`, `name`, `pos`, `type`

| Name | Type | Pos `[x, z]` | Description |
| :--- | :--- | :--- | :--- |
| Mysuru Palace | `landmark` | `[0, 0]` | The historical heart of Mysuru. |
| Chamundi Hill | `landmark` | `[5, -10]` | Hilltop temple with panoramic city views. |
| Kukkarahalli Lake | `landmark` | `[-8, 2]` | Serene lake popular for morning walks. |
| St. Philomena's Church | `landmark` | `[3, 8]` | Gothic style cathedral. |
| Devaraja Market | `landmark` | `[1, 2]` | Centuries-old bustling traditional market. |
| Vijayanagar | `neighborhood` | `[-15, 10]` | Residential area in the northwest. |
| Saraswathipuram | `neighborhood` | `[-6, -2]` | Quiet neighborhood near the university. |

---

## 5. Active Godot 4.8 Configuration (`godot_project/project.godot`)
```ini
config/name="mysuru"
run/main_scene="uid://b08ug24x85kat"
config/features=PackedStringArray("4.8", "GL Compatibility")
3d/physics_engine="Jolt Physics"
renderer/rendering_method="gl_compatibility"
enabled=PackedStringArray("res://addons/godot_antigravity_mcp/plugin.cfg")
```

### Target Directory Conventions for Generated Files
- Godot GDScript: `godot_project/scripts/<name>.gd`
- Godot Shaders: `godot_project/shaders/<name>.gdshader`
- Godot Scenes: `godot_project/scenes/<name>.tscn`
- Blender Procedural Scripts (`bpy`): `blender_scripts/<name>.py` (export `.glb` to `godot_project/assets/models/<name>.glb`)
- Web / Three.js TypeScript: `src/<name>.ts`

---

## 6. Web Stack (`package.json`)
```json
{
  "name": "my-s-uru",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@types/three": "^0.188.0",
    "three": "^0.188.0"
  },
  "devDependencies": {
    "typescript": "~7.1.2",
    "vite": "^8.4.5"
  }
}
```

---

## 7. Constraints for AI Studio Outputs
1. Target **Godot 4.3–4.8 GDScript** (`@export`, `@onready`, typed variables/returns, `res://...` paths) and **GL Compatibility** compatible shaders (`shader_type spatial;`).
2. For Blender scripts, use pure **`bpy` / `bmesh` / `mathutils`** compatible with Blender 5.x, deterministic object naming, procedural PBR materials, and relative export paths (`godot_project/assets/models/<asset>.glb`).
3. Return **complete, drop-in files** formatted with `FILE: <relative_path>` headers so `python3 ai_studio_handoff/apply_patch.py` can validate and write them automatically.
