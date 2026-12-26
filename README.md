# my-s-uru (ನಮ್ಮ ಮೈಸೂರು · Namma Mysuru)

An interactive, open-world 3D Mysuru game inspired by the mechanics and feel of Benglooru.com, featuring condensed OpenStreetMap Mysuru geography, walk-in historical interiors, animated GLSL lakes/reservoirs, Dasara Illumination mode, procedural traffic & audio, and desktop + mobile touch controls.

## Included Mysuru Landmarks & Walk-In Interiors
- **Mysuru Palace (Amba Vilas)** — Fort walls, 4 cardinal gates (Jaya Marthanda, Balarama, Varaha, Jayarama), and walk-in interconnected halls (**Gombe Thotti**, **Durbar Hall**, **Kalyana Mantapa** stained-glass peacock dome, **Ambavilasa**, **Wrestling Courtyard**).
- **Silver Jubilee Clock Tower (Chikkagadiyara)** & **Town Hall (Rangacharlu Memorial Hall)**
- **Devaraja Market** — Vaulted gates, covered bazaar lanes, fruit/flower/incense stalls.
- **St. Philomena's Church** — Twin Neo-Gothic spires + walk-in vaulted nave, stained glass & dust light shafts.
- **Jaganmohan Palace** — Walk-in lobby, staircase & art gallery.
- **Mall of Mysore** — Walk-in multi-level skylight atrium & ramps.
- **KSRTC Suburban Bus Stand** & **Mysuru Zoo** entrance.
- **Karanji Lake**, **Kukkarahalli Lake** & **KRS Dam / Brindavan Gardens** — Animated GLSL water shader (Fresnel reflections, ripples, shoreline foam, caustics) & fountain spray.
- **Chamundi Hills** — Southern ridge & Chamundeshwari temple gopura silhouette.
- **Traffic Circles & Corridors** — KR Circle, Chamarajendra Wadiyar Circle, Hardinge Circle, Ramaswamy Circle, Sayyaji Rao Road, Ashoka Road, JLB Road, Irwin Road, Mirza Road, KRS Road.

## Controls
- **Move / Steer:** `W A S D` or Arrow keys (Mobile: Left virtual thumbstick + `Gas` / `Brake` buttons)
- **Look / Orbit:** Mouse drag / Touch drag + Scroll wheel zoom
- **Enter / Exit Vehicle or Building Door:** `F` or `Enter` (or `F · Enter` touch button)
- **Horn:** `H` (or `Horn` touch button)
- **Handbrake:** `Space` &nbsp;|&nbsp; **Sprint:** `Shift`
- **Minimap Fast-Travel:** Click Palace, Market, Church, Zoo, Karanji, or KRS buttons on the minimap.

## Word-Based Cheat Codes
Type anytime during play or enter in the top-right Cheat input box:
- `DASARA` — Activate Dasara Illumination night lighting mode
- `MALEBANTHU` — Toggle monsoon rain & wet reflective roads
- `MYSURUPAK` — `+₹500` heritage bonus & marigold petal shower
- `CHAMUNDI` — Clear wanted stars
- `AUTOBAZAAR` — Spawn and board a tuned Namma Auto
- `KRSFLOOD` — Fast-travel to KRS Dam & Brindavan Gardens
- `TURBORIDE` — Toggle `1.5x` speed boost

## How to Run (PC & Phone over Local Wi-Fi)
```bash
# Install dependencies (first time only)
npm install

# Run locally on PC
npm run dev

# Expose over local Wi-Fi for your phone (open http://<YOUR-MAC-IP>:5173 on mobile)
npm run dev -- --host

# Production build check
npm run build
```

## Workspace Structure & Tooling
- `src/` — Playable Vite + TypeScript + Three.js open-world game.
- `analysis/` — Game blueprint (`game_blueprint.md`) and Mysuru OSM projection (`mysuru_locations.json`).
- `godot_project/` — Godot 4.8 project + `addons/godot_antigravity_mcp/`.
- `blender_assets/` & `blender_scripts/` — Source `.blend` and procedural `bpy` asset scripts.
- `ai_studio_handoff/` — Google AI Studio outsourcing kit (`CONTEXT_PACK.md`, `TASK_TEMPLATE.md`, `apply_patch.py`, `generate_context_pack.py`).
- `.agents/mcp_config.json` — Workspace MCP configs (`blender`, `godot`, `freellmapi`, `rea`).
