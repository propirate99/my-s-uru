# Namma Mysuru: Master Spec

## ROLE & OBJECTIVE
You are my autonomous Lead Game Architect, Technical 3D Artist, and Full-Stack Developer. I do NOT want to do any manual work in Blender or write code myself. You will inspect my workspace, set up the environment, install required tools/packages, gather real-world open-source geographic data, procedurally generate all 3D models & walk-in interiors (via headless Blender Python / Blender MCP + Godot 4 or Three.js/React Three Fiber), integrate every shader/lighting/particle/audio system, and deliver a fully playable, mobile-optimized open-world game.

## PHASE 1: REVERSE-ENGINEERING & ARCHITECTURE BLUEPRINT
Study https://benglooru.com/ and https://benglooru.com/press/ to reverse-engineer and document the complete architectural blueprint (into `game_blueprint.md` if not already present):
1. World Pipeline: How an Indian city is condensed from OpenStreetMap (OSM) road networks, intersections, and building footprints into a playable open world with fast spatial partitioning and LODs.
2. Core Gameplay Loop: Free-roam driving/walking, mission/delivery loop, odd jobs, street races, police chases, multiple drivable vehicles (auto-rickshaws, KSRTC/city buses, scooters/bikes, cars, water tankers), Kannada + English mixed dialogue/UI/signboards, switchable radio stations, word-based cheat codes, and dynamic weather + day-night cycle.
3. UI & Controls Flow: Landing/HUD layout, minimap with fast-travel, mission markers, vehicle enter/exit, graphics quality toggle, and mobile touch controls.
4. Clean-Room Rebrand: Replicate this exact structural blueprint, mechanics, feel, and pacing, but rebrand 100% originally to **Namma Mysuru** (original names, parody brands, Kannada-first local flavor, and freshly synthesized/CC0 audio with adjusted ambient noise profiles).

## PHASE 2: REAL-WORLD DATA GATHERING (MYSURU)
Query OpenStreetMap (Overpass API) and open-source geo datasets (Wikimedia Commons, Wikipedia, Karnataka Tourism, public walkthrough descriptions) for exact coordinates, street layouts, building footprints, roof colors, domes, towers, gates (Jaya Marthanda, Varaha, Balarama, Jayarama), and proportions around Mysuru, Karnataka:
- **Mysuru Palace (Amba Vilas Palace)** [12.3039°N, 76.6547°E] & fort walls/gardens
- **Silver Jubilee Clock Tower (Chikkagadiyara)** & **Town Hall**
- **Devaraja Market** (covered bazaar lanes & courtyard)
- **Mall of Mysore**
- **St. Philomena's Church** (Neo-Gothic twin spires, 175 ft)
- **Statues & Circles:** Krishnaraja Wadiyar IV statue, Chamarajendra Wadiyar Circle, Hardinge Circle, KR Circle
- **Main Corridors:** Sayyaji Rao Road & Ashoka Road (with Dasara illumination arches)
- **Jaganmohan Palace** (art gallery facade & courtyard)
- **KSRTC Suburban / City Bus Stand**
- **Mysuru Zoo (Sri Chamarajendra Zoological Gardens)**
- **Karanji Lake** (boardwalk/boating zone)
- **KRS Dam & Brindavan Gardens** (condensed or fast-travel zone with dam wall, water reservoir & fountain terraces)
- **Distant Backdrop:** Chamundi Hills silhouette

## PHASE 3: REQUIRED ENTERABLE INTERIORS
For major historical and noticeable buildings, procedurally generate BOTH exterior AND walk-in interior architecture with seamless door/archway transitions, collision meshes, and dedicated interior lighting:
1. **Mysuru Palace:** Durbar Hall (gold-painted pillars, polished granite floor, portraits), Kalyana Mantapa (octagonal marriage hall, stained-glass peacock-motif dome, geometric tiled floor), Ambavilasa (private hall), Gombe Thotti gallery, and wrestling courtyard.
2. **St. Philomena's Church:** High vaulted nave, pillars, stained-glass windows, altar, pews, and localized dust-mote light shafts.
3. **Devaraja Market:** Vaulted entrance gates, parallel rows of fruit/flower/incense stalls, hanging tarps, interior stone lanes.
4. **Jaganmohan Palace:** Grand lobby, staircase, gallery halls with framed artwork panels.
5. **Mall of Mysore:** Multi-level atrium, escalators/ramps, shopfronts, skylight roof.

## PHASE 4: ENVIRONMENT, TOOLS & EXISTING WORK
- Inspect the workspace first and preserve any existing files (`README.md`, `mysuru_locations.json`, `game_blueprint.md`).
- Install/verify required Python packages (`osmnx`, `geopandas`, `shapely`, `trimesh`, `pillow`, `numpy`, `scipy`, `requests`).
- Use headless **Blender** (`blender --background --python ...`) or **Blender MCP** to build modular GLB/GLTF assets with baked PBR textures, UV maps, beveled edges, and collision meshes.
- Choose the runtime that builds cleanest and hits **30-60 FPS on mobile + desktop** (WebGL / Three.js / React Three Fiber OR Godot 4) with zero broken dependencies.

## PHASE 5: COMPLETE 3D REALISM & VISUAL PIPELINE (IMPLEMENT ALL)
1. **Geometry & Procedural Modeling:**
   - OSM-driven building extrusion, Indo-Saracenic domes/chhatris, arches, balconies, Gothic spires.
   - **Beveled edges** on all walls, pillars, and props to catch soft highlights.
   - **Displacement maps / parallax occlusion** & **adaptive tessellation** (where supported) on cobblestones, rock, and mud paths.
   - **Trim sheets** for repeated stone carvings/moldings/ledges, **vertex painting** to blend moss/dampness/dirt along wall bases, **kitbashing / modular assets** (beams, pipes, brackets, Kannada shop boards, fences, road signs), and **triplanar mapping** on steep terrain/Chamundi Hills cliffs.
   - **Instancing / scatter (ground clutter):** GPU instancing for street lamps, trees (gulmohar, coconut, rain trees), ~96,000-bulb Dasara lights, market stalls, pebbles, dry leaves, grass tufts, vehicles, and pedestrians.
   - **Decals:** Dirt, cracks, stains, and mud splatters at pillar/stair bases.
2. **PBR Materials & Shaders:**
   - Full **PBR** (albedo, **roughness maps**, **normal/bump maps**, **metallic/specular maps**) for pink marble, grey granite, carved teak/rosewood, asphalt, wet cobblestone, brass/gold, glass, and plaster.
   - **Subsurface scattering (SSS)** on leaves, candles, and thin fabrics; **ambient occlusion (AO)** in corners and under objects.
   - **Surface imperfections / weathering** (scratches, rust, dirt in crevices, moss, edge wear).
   - **Clearcoat** on polished granite, varnished wood, car paint, and glazed tiles; **anisotropic reflections** on brushed metal railings/pots; **micro-detail normal maps** for close-up plaster/stone crispness.
   - **Wetness & puddles** after rain with darkened porous stone and **Fresnel reflections** + **screen-space/planar reflections**.
3. **Lighting, Shadows & Dasara Illumination:**
   - **HDRI environment lighting** + dynamic day/evening/night cycle.
   - **Global illumination (GI) / bounce light** (baked into lightmaps for static interiors & palace walls).
   - **Color temperature (Kelvin):** Warm **2700K** lamps/lanterns/Dasara bulbs vs cool **6500K** moonlight/shadows, with **inverse-square falloff** and **IES-style light profiles** on wall sconces.
   - **Soft area lights** (at church/palace windows), **soft shadows + sharp contact shadows**, **rim lighting** on key subjects/vehicles, and **gobo / dappled leaf shadows**.
   - **Volumetric lighting (god rays)** localized through windows/arches/trees.
   - **Toggleable Dasara Illumination Mode:** Emissive golden bulb lines on Mysuru Palace, Sayyaji Rao Road arches, circles, and Clock Tower with warm fill lights.
4. **Water Shader:**
   - Animated water shader for **Karanji Lake**, **KRS Dam reservoir**, Brindavan Garden fountains, and rain puddles with **Fresnel reflections**, **animated ripples & shoreline foam**, depth darkening, and subtle **caustics**.
5. **Particle Systems & Ambient Life:**
   - GPU particles for slow rising smoke/steam (food carts/temples), floating dust motes in light shafts, falling flower petals (palace/market), rain streaks (weather state), fountain spray (KRS/Brindavan), exhaust/tire dust, and subtle **heat haze** near braziers/lamps.
   - **Wind sway / vertex animation** on trees, grass, and vines; **cloth simulation** (or vertex-driven sway) on banners, tarps, and flags; animated wheels/headlights/indicators; flickering lamps; pedestrian idle/walk cycles.
6. **Camera & Post-Processing:**
   - **35mm cinematic lens** framing with **leading lines**, **three-point depth contrast** (foreground/midground/background), **rule of thirds**, and **balanced exposure/dynamic range**.
   - Selective **Bloom** (soft golden glow around Dasara bulbs & lamps), **AgX / Filmic tone mapping** (no blown-out highlights), subtle **atmospheric fog/mist** (aerial perspective toward Chamundi Hills), **color grading** (warm golden highlights, deep blue shadows, strong contrast), subtle **vignette**, gentle **depth of field**, light **motion blur** on fast movement, and a very light hint of **film grain / subtle lens flare / chromatic aberration** (kept subtle and toggleable for mobile).
7. **Game Optimization:**
   - **Lightmapping / baked static GI & shadows**, **LOD (Level of Detail)** meshes, **frustum & occlusion culling**, **texture atlasing**, compressed GLTF/Draco exports, and a **Low / Medium / High** graphics selector.

## PHASE 6: MOBILE CONTROLS & AUDIO
- **Controls:** Responsive touch UI (left virtual thumbstick, right steering/gas/brake/horn/jump/enter-building buttons, drag/pinch camera) + desktop WASD/mouse fallback.
- **UI:** Minimap with landmark pins, enterable interior icons, active mission marker, and quick fast-travel (Palace, Market, Church, Zoo, Karanji Lake, KRS Dam).
- **Audio (Web Audio API / Procedural / CC0):** Original traffic horns, auto-rickshaw engine putt, bus air brakes, ambient crowd chatter, temple bells/chimes, church bell, lake/fountain ambience, rain loop, footsteps on stone/marble, and 2-3 switchable radio stations with adjusted ambient noise profiles.

## EXECUTION WORKFLOW
Execute step-by-step and actually write, run, test, and verify every file (avoid dumping massive single payloads; batch carefully to avoid token/request limits):
1. Inspect workspace, verify tools, and lock `game_blueprint.md`.
2. Fetch/verify Mysuru OSM data into `mysuru_locations.json`.
3. Generate modular assets, landmarks, and walk-in interiors via headless Blender scripts.
4. Build the playable engine (physics, traffic AI, pedestrian AI, enter/exit interiors, missions, Kannada/English word cheats, weather/Dasara toggle, audio, mobile touch UI).
5. Run automated build checks, fix every error, and output launch instructions for PC and mobile over local Wi-Fi, plus controls, cheat codes, and included landmarks.
