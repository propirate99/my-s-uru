import * as THREE from 'three';
import './style.css';
import { createMaterialLibrary } from './engine/materials';
import { buildTerrainAndRoads } from './world/terrainAndRoads';
import { buildLandmarksBatch1 } from './landmarks/palaceAndCenter';
import { buildLandmarksBatch2 } from './landmarks/civicAndLakes';
import { createAnimatedWaterMaterial } from './shaders/waterShader';
import { createLightingAndPost } from './fx/lightingAndAtmosphere';
import { createParticleSystems } from './fx/particles';
import { createPlayerController } from './controls/playerController';
import { createTrafficAndPedestrians } from './systems/trafficAndPeds';
import { createAudioEngine } from './systems/audioEngine';
import { createCheatEngine } from './systems/cheats';
import { createHud } from './ui/hud';
import { STARTER_MISSIONS } from './data/mysuruData';
import type { ColliderBox, DoorPortal, GraphicsQuality, LightingMode, MissionTarget, RadioStationId } from './types/world';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) {
  throw new Error('Missing #app mount');
}

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.3, 1600);

const mats = createMaterialLibrary();
const lightingRig = createLightingAndPost(renderer, scene, camera, mats);
const waterCtrl = createAnimatedWaterMaterial();
const world = buildTerrainAndRoads(mats);
scene.add(world.group);

const batch1 = buildLandmarksBatch1(mats);
scene.add(batch1.group);
scene.add(batch1.interiorGroup);

const batch2 = buildLandmarksBatch2(mats, waterCtrl);
scene.add(batch2.group);
scene.add(batch2.interiorGroup);

const particles = createParticleSystems(batch2.fountainTips);
scene.add(particles.group);

const traffic = createTrafficAndPedestrians();
scene.add(traffic.group);

const allColliders: ColliderBox[] = [...world.colliders, ...batch1.colliders, ...batch2.colliders];
const interiorColliders: Record<string, ColliderBox[]> = {
  ...batch1.interiorColliders,
  ...batch2.interiorColliders,
};
const doors: DoorPortal[] = [...batch1.doors, ...batch2.doors];
const controller = createPlayerController(scene, camera, renderer.domElement);
const audio = createAudioEngine();

// Mission Marker Beacon
const beacon = new THREE.Mesh(
  new THREE.CylinderGeometry(1.4, 1.4, 24, 12, 1, true),
  new THREE.MeshBasicMaterial({ color: 0x53f29f, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
);
beacon.visible = false;
scene.add(beacon);

let rupees = 200;
let wanted = 0;
let missionIdx = -1;
let activeMission: MissionTarget | null = null;
let missionTimeLeft = 0;

function startNextMission(): void {
  missionIdx = (missionIdx + 1) % STARTER_MISSIONS.length;
  activeMission = STARTER_MISSIONS[missionIdx];
  missionTimeLeft = activeMission.timeLimit;
  beacon.position.set(activeMission.targetPos[0], 12, activeMission.targetPos[1]);
  beacon.visible = true;
  hud.showToast(`Mission Started: ${activeMission.title} (${activeMission.kannada})`);
  audio.playChime(520);
}

const cheats = createCheatEngine({
  onDasara: () => lightingRig.setMode('dasara'),
  onRain: () => lightingRig.setRaining(!lightingRig.raining),
  onMysuruPak: () => {
    rupees += 500;
    particles.triggerPetalBurst(controller.playerPos.x, controller.playerPos.z);
    audio.playChime(740);
  },
  onChamundi: () => {
    wanted = 0;
    audio.playChime(620);
  },
  onAutoBazaar: () => {
    controller.spawnAndEnterAuto();
    audio.playHorn('auto');
  },
  onKrsFlood: () => {
    controller.teleportTo(-355, -365);
    audio.playChime(580);
  },
  onTurboRide: () => {
    controller.turboMultiplier = controller.turboMultiplier > 1.1 ? 1.0 : 1.5;
  },
});

const hud = createHud(app, {
  onCycleLighting() {
    const order: LightingMode[] = ['day', 'evening', 'dasara'];
    const next = order[(order.indexOf(lightingRig.mode) + 1) % order.length];
    lightingRig.setMode(next);
    hud.showToast(`Lighting: ${next.toUpperCase()}`);
  },
  onToggleRain() {
    lightingRig.setRaining(!lightingRig.raining);
    hud.showToast(lightingRig.raining ? 'ಮಳೆ ಬಂತು · Monsoon Rain ON' : 'Sky Cleared');
  },
  onCycleRadio() {
    const next = ((audio.station + 1) % 4) as RadioStationId;
    audio.setStation(next);
  },
  onCycleQuality() {
    const order: GraphicsQuality[] = ['low', 'medium', 'high'];
    const next = order[(order.indexOf(lightingRig.quality) + 1) % order.length];
    lightingRig.setQuality(next);
  },
  onToggleMute() {
    audio.toggleMute();
  },
  onSubmitCheat(raw: string) {
    const res = cheats.submitCode(raw);
    hud.showToast(res ? res.message : `Unknown cheat: ${raw.toUpperCase()}`);
  },
  onFastTravel(x: number, z: number, label: string) {
    controller.teleportTo(x, z);
    hud.showToast(`Fast-Traveled to ${label}`);
    audio.playChime(600);
  },
  onStartNextMission: startNextMission,
});

cheats.attachKeyboardListener((res) => hud.showToast(res.message));
wireTouchControls();

window.addEventListener('pointerdown', () => audio.unlock(), { once: true });
window.addEventListener('keydown', () => audio.unlock(), { once: true });

function wireTouchControls(): void {
  const zone = document.getElementById('joystick-zone');
  const knob = document.getElementById('joystick-knob');
  if (zone && knob) {
    let activeId: number | null = null;
    const updateStick = (clientX: number, clientY: number) => {
      const rect = zone.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const maxR = rect.width * 0.38;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      controller.setTouchMove(dx / maxR, dy / maxR);
    };
    zone.addEventListener('pointerdown', (e) => {
      activeId = e.pointerId;
      zone.setPointerCapture(e.pointerId);
      updateStick(e.clientX, e.clientY);
    });
    zone.addEventListener('pointermove', (e) => {
      if (e.pointerId === activeId) updateStick(e.clientX, e.clientY);
    });
    const resetStick = () => {
      activeId = null;
      knob.style.transform = 'translate(0px, 0px)';
      controller.setTouchMove(0, 0);
    };
    zone.addEventListener('pointerup', resetStick);
    zone.addEventListener('pointercancel', resetStick);
  }

  const holdBtn = (id: string, key: 'gas' | 'brake') => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('pointerdown', () => controller.setTouchButtons({ [key]: true }));
    el.addEventListener('pointerup', () => controller.setTouchButtons({ [key]: false }));
    el.addEventListener('pointercancel', () => controller.setTouchButtons({ [key]: false }));
  };
  holdBtn('btn-gas', 'gas');
  holdBtn('btn-brake', 'brake');
  document.getElementById('btn-enter')?.addEventListener('click', () => controller.setTouchButtons({ interact: true }));
  document.getElementById('btn-horn')?.addEventListener('click', () => controller.setTouchButtons({ horn: true }));
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  lightingRig.resize(window.innerWidth, window.innerHeight);
});

const startMs = performance.now();
let lastMs = startMs;
function animate(): void {
  requestAnimationFrame(animate);
  const now = performance.now();
  const dt = (now - lastMs) * 0.001;
  lastMs = now;
  const elapsed = (now - startMs) * 0.001;

  world.updateWind(elapsed);
  waterCtrl.update(elapsed, scene.background as THREE.Color, lightingRig.sun.intensity / 2.2);

  controller.update(
    dt,
    allColliders,
    doors,
    (prompt) => hud.setPrompt(prompt),
    (door) => {
      audio.playChime(540);
      hud.showToast(
        controller.activeInteriorId ? `Entered ${door.label}` : `Exited back to Mysuru`
      );
    },
    (kind) => audio.playHorn(kind),
    interiorColliders
  );

  traffic.update(dt, elapsed, controller.playerPos, controller.getSpeedMps(), () => {
    wanted = Math.min(5, wanted + 1);
    audio.playHorn('bus');
    hud.showToast('Watch out! Wanted Level Increased!');
  });

  if (activeMission) {
    beacon.rotation.y += dt * 1.4;
    missionTimeLeft -= dt;
    const dist = Math.hypot(
      controller.playerPos.x - activeMission.targetPos[0],
      controller.playerPos.z - activeMission.targetPos[1]
    );
    if (dist < 10) {
      rupees += activeMission.reward;
      particles.triggerPetalBurst(controller.playerPos.x, controller.playerPos.z);
      audio.playChime(880);
      hud.showToast(`Completed! +₹${activeMission.reward} (${activeMission.kannada})`);
      activeMission = null;
      beacon.visible = false;
    } else if (missionTimeLeft <= 0) {
      hud.showToast('Mission Timed Out! Try Next Mission.');
      activeMission = null;
      beacon.visible = false;
    }
  }

  particles.update(dt, controller.playerPos, lightingRig.raining, lightingRig.quality);
  audio.updateAmbience(dt, controller.getSpeedMps(), Boolean(controller.activeVehicle), lightingRig.raining);

  hud.updateState({
    rupees,
    wanted,
    speedKmh: Math.round(controller.getSpeedMps() * 3.6),
    vehicleLabel: controller.activeVehicle ? `${controller.activeVehicle.label} (${controller.activeVehicle.kannada})` : null,
    interiorId: controller.activeInteriorId,
    lightingMode: lightingRig.mode,
    raining: lightingRig.raining,
    radio: audio.station,
    quality: lightingRig.quality,
    muted: audio.muted,
    mission: activeMission,
    missionTimeLeft,
    playerPos: controller.playerPos,
    playerYaw: controller.playerYaw,
  });

  lightingRig.render(Boolean(controller.activeInteriorId));
}
animate();
