# Google AI Studio Task Prompt Template

Paste `ai_studio_handoff/CONTEXT_PACK.md` first (or attach it), then copy and fill out the prompt below inside **Google AI Studio**.

---

## Copy-Paste Prompt

```markdown
You are a Senior Godot 4.8 / Blender Technical Artist and Gameplay Engineer working on `my-s-uru` (see `CONTEXT_PACK.md` attached/above).

### Task
[Describe the feature, shader, or Blender asset to build — e.g.:
"Build a procedural Blender Python script (`blender_scripts/mysuru_palace.py`) that models a stylized low-poly Mysuru Palace + Durbar Hall with warm sandstone/saffron/gold palette, Indo-Saracenic domes, arches, courtyard plinth, and exports `godot_project/assets/models/mysuru_palace.glb`."]

### Target Files (exact repo paths)
- `[e.g. blender_scripts/mysuru_palace.py]`
- `[e.g. godot_project/scripts/traffic_ai.gd]`
- `[e.g. godot_project/shaders/water.gdshader]`

### Technical Requirements
1. **Engine / API compatibility**:
   - Godot files: Godot 4.8 (`GL Compatibility` renderer, `Jolt Physics`), strongly typed GDScript 2.0, `res://` paths matching `godot_project/`.
   - Shaders: Godot 4 `spatial` / `canvas_item` shaders compatible with `gl_compatibility` (no Vulkan-only compute features unless gated).
   - Blender scripts: Blender 5.x `bpy` / `bmesh` runnable either via Blender MCP (`execute_blender_code`) or `blender --background --python ...`, resolving paths relative to the repo root or `bpy.path.abspath("//")` (never hardcode `/Users/...`).
2. **Coordinate Alignment**:
   - Match `analysis/mysuru_locations.json` `[x, z]` map coordinates (`Mysuru Palace` at `[0, 0]`).
3. **Complete Files Only**:
   - Return full, drop-in files with NO placeholders (`# ... existing code ...`).

### Required Output Format (for `ai_studio_handoff/apply_patch.py`)
For every file you create or update, output a `FILE:` line immediately followed by a fenced code block:

FILE: blender_scripts/mysuru_palace.py
```python
# complete file contents here
```

FILE: godot_project/shaders/water.gdshader
```glsl
// complete file contents here
```

After the file blocks, include a brief verification note (e.g., expected Godot scene node setup or Blender export command).
```

---

## Quick Apply & Context Refresh Commands

- **Apply AI Studio output from clipboard** (validates syntax and writes directly into target paths):
  ```bash
  pbpaste | python3 ai_studio_handoff/apply_patch.py
  ```
- **Preview without writing first**:
  ```bash
  pbpaste | python3 ai_studio_handoff/apply_patch.py --dry-run
  ```
- **Apply from a saved markdown response file**:
  ```bash
  python3 ai_studio_handoff/apply_patch.py path/to/response.md
  ```
- **Update `CONTEXT_PACK.md` after major progress**:
  ```bash
  python3 ai_studio_handoff/generate_context_pack.py
  ```
