# Antigravity Prompts (run one by one)

**Step 0:** Put `MASTER_SPEC.md` in your `my-s-uru` folder. Wait for each turn to finish before pasting the next. If a turn errors or times out, reply: "Fix that error and finish this turn only".

## Turn 1: Setup, Tools, MCP & GitHub
```text
Read MASTER_SPEC.md and inspect the existing files in this workspace (README.md, mysuru_locations.json, game_blueprint.md). Preserve all existing work.

Set up the environment:
1. Check Python, Node/Vite, Blender, Godot 4, and Git/GitHub status.
2. Create a clean .gitignore (ignoring .venv, node_modules, .env, API keys, raw caches) and link/verify GitHub.
3. Update .agents/mcp_config.json for Blender MCP, Godot 4 MCP, and FreeLLMAPI MCP (only what is installed; list anything missing).
4. Create an ai_studio_handoff/ folder with CONTEXT_PACK.md and TASK_TEMPLATE.md so I can outsource heavy scripts to Google AI Studio.

Print a short status table when done and stop.
```

## Turn 2: Blueprint & Reverse-Engineering Check
```text
Read MASTER_SPEC.md (Phase 1) and my existing game_blueprint.md. Study https://benglooru.com/ and https://benglooru.com/press/ if accessible. Fill in any missing sections of game_blueprint.md for "Namma Mysuru" (core loop, vehicles, Kannada+English UI/boards, radio stations, cheat codes, weather/day-night cycle, and mobile touch layout). Keep it concise and stop after saving.
```

## Turn 3: Mysuru OSM Data
```text
Read MASTER_SPEC.md (Phase 2) and inspect my existing mysuru_locations.json. Fill in any missing coordinates, footprints, road corridors, or landmark metadata (Mysuru Palace, Silver Jubilee Clock Tower, Town Hall, Devaraja Market, Mall of Mysore, St. Philomena's Church, Jaganmohan Palace, KSRTC Bus Stand, Mysuru Zoo, Karanji Lake, KRS Dam & Brindavan Gardens, Chamundi Hills, major circles/statues). Keep the JSON clean and compact, verify it parses, and stop.
```

## Turn 4: Project Scaffold, Map & Controls
```text
Read MASTER_SPEC.md (Phase 4 & 6). Set up the core playable web game project (Vite + Three.js / React Three Fiber) in this folder, or keep the existing scaffold if already created.

Build:
- Ground terrain, distant Chamundi Hills silhouette, main roads (Sayyaji Rao Road, Ashoka Road, circles), street lamps, and trees using GPU instancing.
- Playable character/vehicle controller with desktop (WASD/mouse) and mobile touch controls (virtual left thumbstick, gas/brake/horn/enter buttons).
- Verify the dev server builds cleanly with zero errors, then stop.
```

## Turn 5: Landmarks & Interiors (Batch 1)
```text
Read MASTER_SPEC.md (Phase 3 & Phase 5). Generate modular low/mid-poly 3D assets (via headless Blender Python or procedural Three.js) with PBR materials, beveled edges, ambient occlusion feel, and walk-in interiors for:
1. Mysuru Palace (Amba Vilas Palace + Durbar Hall and Kalyana Mantapa interiors)
2. Silver Jubilee Clock Tower & Town Hall
3. Devaraja Market (covered lanes + fruit/flower stalls)

Place them accurately using mysuru_locations.json, add door/archway enter-exit transitions, verify the build succeeds, and stop.
```

## Turn 6: Landmarks, Interiors & Water (Batch 2)
```text
Now add the remaining landmarks from MASTER_SPEC.md with PBR materials and accurate placements:
1. St. Philomena's Church (twin Gothic spires + vaulted nave & stained-glass interior)
2. Jaganmohan Palace (lobby + gallery interior)
3. Mall of Mysore (multi-level atrium interior)
4. KSRTC Bus Stand & Mysuru Zoo entrance
5. Karanji Lake & KRS Dam / Brindavan Gardens with an animated water shader (Fresnel reflections, ripples, shoreline foam, depth darkening).

Verify the build succeeds with zero console errors, then stop.
```

## Turn 7: Dasara Lighting, Particles & Post-Processing
```text
Apply the visual realism pipeline from MASTER_SPEC.md (Phase 5):
- Toggleable Day / Evening / Dasara Illumination mode (golden emissive bulb strips on Mysuru Palace, Sayyaji Rao Road arches, circles, and Clock Tower with warm 2700K fill lights vs cool 6500K night/moonlight).
- Soft shadows, contact shadows, atmospheric distance fog, and wind sway on trees/banners.
- GPU particle systems (falling flower petals, food-cart smoke, fountain spray, church/palace dust motes, toggleable rain streaks).
- Post-processing: selective Bloom, AgX/Filmic tone mapping, subtle vignette, and cinematic color grading.
- Low / Medium / High graphics selector for mobile performance.

Verify the build succeeds and stop.
```

## Turn 8: Traffic, Minimap, Audio & Final Build
```text
Finish the game systems from MASTER_SPEC.md (Phase 6):
- Instanced moving traffic AI (auto-rickshaws, KSRTC buses, scooters, cars) and basic pedestrians.
- Compact minimap with landmark markers and quick fast-travel (Palace, Market, Church, Zoo, Karanji Lake, KRS Dam).
- Procedural Web Audio API SFX (horns, auto engine, temple/church bells, lake/fountain ambience, rain loop, switchable radio stations).
- Word-based cheat codes matching game_blueprint.md.

Run a final production build check, fix any errors, and give me the exact commands to run it on my PC and open it on my phone over local Wi-Fi.
```
