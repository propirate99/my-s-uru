# My-S-uru — Google AI Studio Context Pack

_Auto-generated on 2026-12-26 06:53 UTC. Refresh anytime with:_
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
|   |-- controls/
|   |   `-- playerController.ts
|   |-- data/
|   |   `-- mysuruData.ts
|   |-- engine/
|   |   `-- materials.ts
|   |-- fx/
|   |   |-- lightingAndAtmosphere.ts
|   |   `-- particles.ts
|   |-- landmarks/
|   |   |-- civicAndLakes.ts
|   |   `-- palaceAndCenter.ts
|   |-- shaders/
|   |   `-- waterShader.ts
|   |-- systems/
|   |   |-- audioEngine.ts
|   |   |-- cheats.ts
|   |   `-- trafficAndPeds.ts
|   |-- types/
|   |   `-- world.ts
|   |-- ui/
|   |   `-- hud.ts
|   |-- world/
|   |   `-- terrainAndRoads.ts
|   |-- main.ts
|   `-- style.css
|-- .gitignore
|-- ANTIGRAVITY_PROMPTS.md
|-- index.html
|-- MASTER_SPEC.md
|-- package-lock.json
|-- package.json
|-- README.md
|-- tsconfig.json
`-- vite.config.ts
```

---

## 3. Game Blueprint (`analysis/game_blueprint.md`)
# My-S-uru / Namma Mysuru Game Blueprint

## Core Gameplay Loop
Inspired by city navigation, open-world exploration, and Indian urban driving games (`benglooru.com`), **Namma Mysuru** combines open-world driving/walking around a condensed 3D Mysuru with landmark discovery, delivery/heritage gigs, street races, police chases, and walk-in historical interiors.

1. **Objective**: Explore Mysuru freely on foot or in vehicles, complete timed delivery & landmark-identification missions, take odd jobs (auto/taxi fares, fire/water tanker runs, heritage tours), or enter street races.
2. **Navigation**: Walk or drive across a condensed 3D Mysuru street network (Sayyaji Rao Road, Ashoka Road, KR Circle, Chamarajendra Wadiyar Circle, Hardinge Circle), plus walk seamlessly inside major landmarks (Mysuru Palace halls, St. Philomena's Church, Devaraja Market, Jaganmohan Palace, Mall of Mysore).
3. **Action**: Drive/walk to target pins, enter/exit vehicles (`F` / touch button), enter buildings via door/archway triggers, trigger radio stations, toggle weather/Dasara illumination, or type Kannada/English cheat words.
4. **Feedback**: Distance/time-based scoring, streak bonuses, wanted-level heat meter, Kannada+English toast banners, and procedural SFX/ambient audio.
5. **Progression**: Escalating rounds, delivery streaks, neighborhood discovery, odd-job tiers, and landmark badge collection.

---

## 1. World Pipeline (OSM Condensation & Performance)
- **Coordinate Projection**: Real-world WGS84 `(lat, lon)` coordinates around Amba Vilas Palace (`12.3039° N, 76.6547° E`) projected into local metric/game coordinates (`[x, z]` in meters, condensed ~`1:3.5` scale so major corridors and landmarks sit within a brisk 60–120s drive while preserving true cardinal layout, circles, and Chamundi Hills south-east backdrop; KRS Dam / Brindavan Gardens reachable via fast-travel or dedicated NW reservoir zone).
- **Road Graph & Blocks**: Primary arterial corridors (Sayyaji Rao Rd, Ashoka Rd, JLB Rd, Irwin Rd, Mirza Rd, KRS Rd) plus roundabout circles (KR Circle, Chamarajendra Wadiyar Circle, Hardinge Circle, Ramaswamy Circle) rendered with asphalt, lane markings, curbs, and zebra crossings.
- **Spatial Partitioning & LODs**:
  - Landmarks & enterable interiors grouped in spatial sectors with distance-based visibility/LOD toggles and frustum culling.
  - High-count city dressing (street lamps, gulmohar/coconut/rain trees, ~96,000-bulb Dasara strings, market stalls, traffic vehicles, pedestrians) batched via GPU `InstancedMesh` so mobile devices maintain 30–60 FPS.

---

## 2. Drivable Vehicles & Movement Physics
| Vehicle | Role / Feel | Top Speed | Special |
| :--- | :--- | :--- | :--- |
| **On Foot (Player)** | Sprint (`Shift`), jump (`Space`), enter doors/vehicles (`F`) | 7–11 m/s | Can walk inside all 5 enterable interiors |
| **Namma Auto (Auto-Rickshaw)** | Nimble 3-wheeler, tight turning radius, yellow-black livery | 22 m/s | Iconic putt-putt engine & two-tone horn |
| **KSRTC / City Bus** | Heavy momentum, wide turning, red/cream or green livery | 20 m/s | Air-brake hiss, rams small props |
| **Scooter / Bike** | Ultra-agile lane splitter, compact footprint | 26 m/s | Quick acceleration, tight city turns |
| **Heritage Sedan / Taxi** | Balanced handling, smooth suspension feel | 28 m/s | Clearcoat paint, headlights & taillights |
| **Water Tanker** | Heavy utility truck | 17 m/s | High mass, odd-job tanker runs |

---

## 3. Kannada + English UI, Signboards & Clean-Room Parody Brands
- **Bilingual Flavor**: UI headings, fast-travel labels, shop boards, and toast alerts mix **Kannada script + Romanized Kannada + English** (e.g., *ನಮ್ಮ ಮೈಸೂರು · Namma Mysuru*, *ಮೈಸೂರು ಅರಮನೆ · Mysuru Palace*, *ದೇವರಾಜ ಮಾರುಕಟ್ಟೆ · Devaraja Market*, *ದಸರಾ ಬೆಳಕು · Dasara Lights*).
- **Original Parody Brands**:
  - *Mylari Dosae Corner* (heritage tiffin stall)
  - *Palace Silk & Sandal Emporium*
  - *Chamundi Filter Kaapi*
  - *Kaveri Fresh Mart*
  - *Royal Rickshaw Union*

---

## 4. Switchable Radio Stations & Procedural Audio
Procedural Web Audio API soundscape (zero copyrighted audio dependencies):
- **Station 1 — Akashvani Heritage FM**: Warm classical/carnatic pentatonic synth chimes & mellow pad melodies.
- **Station 2 — Sayyaji Street Beats**: Upbeat rhythmic percussive bass & electronic street groove.
- **Station 3 — Brindavan Chill**: Ambient acoustic/water-pad lo-fi vibe.
- **Station 0 — Radio Off (City Ambience)**: Traffic horns, auto putt-putt, bus air brakes, temple/church bells near landmarks, lake/fountain splash near Karanji/KRS, and rain loop when raining.

---

## 5. Word-Based Cheat Codes (Type Anytime or Enter in Cheat Box)
| Code | Kannada / Local Meaning | Effect |
| :--- | :--- | :--- |
| `DASARA` | Mysuru Dasara festival | Instantly enables **Dasara Illumination** night lighting mode |
| `MALEBANTHU` | "Rain has come!" (*ಮಳೆ ಬಂತು*) | Toggles rain storm, wet roads & rain particle streaks |
| `MYSURUPAK` | Famous Mysuru sweet | Boosts score/cash (`+500`) & triggers golden petal burst |
| `CHAMUNDI` | Chamundi Hills blessing | Restores vehicle/player status & clears wanted level |
| `AUTOBAZAAR` | Auto-rickshaw mode | Spawns/switches player into a tuned **Namma Auto** |
| `KRSFLOOD` | KRS Dam crest gates | Teleports straight to **KRS Dam & Brindavan Gardens** |
| `TURBORIDE` | Speed boost | Enables temporary 1.5x turbo speed multiplier |

---

## 6. Dynamic Lighting, Weather & Day-Night Cycle
- **Modes**: **Day (Golden Mysuru Morning)**, **Evening (Sunset Golden Hour)**, and **Night / Dasara Illumination** (deep 6500K cool moonlight contrasting against 2700K warm golden bulb strips across Mysuru Palace, Sayyaji Rao Rd arches, circles, and Silver Jubilee Clock Tower).
- **Weather**: Clear sky vs. **Monsoon Rain** (falling GPU rain streaks, darkened wet asphalt/cobblestone with higher specular/clearcoat sheen, localized puddles).

---

## 7. UI/HUD, Minimap & Controls Layout
- **Visuals**: Stylized vibrant low/mid-poly assets; warm Mysuru heritage palette (sandstone cream, saffron `#E89B2D`, terracotta `#B85A3A`, gold `#F6C84C`, lush banyan greens).
- **HUD**:
  - Top-left: Bilingual title badge, score/rupees (`₹`), streak/mission objective, wanted stars.
  - Top-right: Graphics preset (`Low` / `Medium` / `High`), Lighting/Dasara toggle, Weather toggle, Radio switcher, Audio mute, Cheat input pill, Help/Controls modal.
  - Bottom-right (desktop) / Top-center-right (mobile): **Interactive Minimap** showing player heading, landmark pins, and one-click **Fast Travel** (Palace, Market, Church, Zoo, Karanji Lake, KRS Dam).
  - Contextual prompt banner: `[F / Enter]` when near a vehicle or building doorway (`Enter Durbar Hall`, `Exit to Courtyard`, etc.).
- **Mobile Touch Controls** (auto-enabled on touch devices or toggleable):
  - Bottom-left: **Virtual Analog Thumbstick** (steer / walk).
  - Bottom-right: **Gas**, **Brake/Reverse**, **Horn**, **Enter/Exit**, and **Camera Drag** region.

## Mysuru Landmark Adaptation
- **Mysuru Palace (Amba Vilas)** + enterable **Durbar Hall**, **Kalyana Mantapa**, **Ambavilasa**, **Gombe Thotti**, and **Wrestling Courtyard**
- **Silver Jubilee Clock Tower (Chikkagadiyara)** & **Town Hall**
- **Devaraja Market** + enterable vaulted bazaar lanes & fruit/flower/incense stalls
- **St. Philomena's Church** + enterable vaulted Gothic nave, stained glass & dust-mote shafts
- **Jaganmohan Palace** + enterable lobby, staircase & gallery halls
- **Mall of Mysore** + enterable multi-level atrium, ramps & skylight
- **KSRTC Suburban Bus Stand** & **Mysuru Zoo** entrance arch
- **Karanji Lake** & **KRS Dam / Brindavan Gardens** with animated GLSL water & fountains
- **Chamundi Hills** panoramic southern backdrop

## Gameplay Flow
- Title / Quick-Start Overlay (Play Free Roam, Start Heritage Tour Mission, Controls & Cheats)
- Active Open World (Drive/Walk, Discover Landmarks, Enter Interiors, Complete Timed Deliveries & Races)
- Pause / Graphics / Fast-Travel / Cheat Drawer
- Mission Complete / Round Result Banner & Continuous Free-Roam Progression

---

## 4. Mysuru Locations Schema & Data (`analysis/mysuru_locations.json`)
- **Top-level shape**: `{"locations": [ ... ]}` (15 entries)
- **Entry fields**: `description`, `enterable`, `footprint`, `id`, `interiors`, `kannada`, `lat_lon`, `name`, `pos`, `type`

| Name | Type | Pos `[x, z]` | Description |
| :--- | :--- | :--- | :--- |
| Mysuru Palace | `landmark` | `[0, 0]` | Amba Vilas Palace — the Indo-Saracenic heart of Mysuru with fort walls, four cardinal gates, and walk-in royal halls. |
| Silver Jubilee Clock Tower | `landmark` | `[28, -132]` | Chikkagadiyara — iconic 1927 stone clock tower at the Palace north-east plaza. |
| Town Hall | `landmark` | `[-8, -118]` | Sri Rangacharlu Memorial Hall facing the Palace northern avenue. |
| Devaraja Market | `landmark` | `[-86, -158]` | Centuries-old covered bazaar along Sayyaji Rao Road with vaulted gates and vibrant stalls. |
| Jaganmohan Palace | `landmark` | `[-150, -44]` | 1861 heritage palace and art gallery west of Amba Vilas Palace. |
| KSRTC Suburban Bus Stand | `transit` | `[88, -204]` | Bustling KSRTC regional transit hub with arched shelter bays and bus bays. |
| St. Philomena's Church | `landmark` | `[84, -340]` | Neo-Gothic cathedral along Ashoka Road famous for twin 175-foot spires and stained glass. |
| Mall of Mysore | `landmark` | `[235, 188]` | Modern multi-level shopping atrium near the racecourse and zoo corridor. |
| Mysuru Zoo | `landmark` | `[315, 118]` | Sri Chamarajendra Zoological Gardens — grand heritage entrance arch and lush canopy grounds. |
| Karanji Lake | `nature` | `[425, 86]` | Tranquil lake east of the zoo with wooden boardwalk, boating pier, and lakeside greenery. |
| Kukkarahalli Lake | `nature` | `[-360, -105]` | Serene western lake beside Mysuru University popular for morning walks. |
| KRS Dam & Brindavan Gardens | `nature` | `[-390, -390]` | Condensed northwest reservoir zone featuring Krishna Raja Sagara dam crest wall, illuminated fountains, and terraced gardens. |
| Chamundi Hill | `landmark` | `[260, 480]` | Iconic southern ridge and hilltop temple gopura overlooking the Mysuru skyline. |
| Vijayanagar | `neighborhood` | `[-330, -255]` | Tree-lined residential neighborhood in northwest Mysuru. |
| Saraswathipuram | `neighborhood` | `[-275, 115]` | Quiet cultural neighborhood near the university and Crawford Hall. |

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
