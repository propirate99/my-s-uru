import * as THREE from 'three';
import type { ColliderBox, DoorPortal, DrivableVehicle, VehicleKind } from '../types/world';

export interface InputState {
  forward: number;
  turn: number;
  sprint: boolean;
  brake: boolean;
  interactPressed: boolean;
  hornPressed: boolean;
  cameraYawDelta: number;
  cameraPitchDelta: number;
  zoomDelta: number;
}

export interface PlayerControllerResult {
  playerGroup: THREE.Group;
  vehicles: DrivableVehicle[];
  activeVehicle: DrivableVehicle | null;
  playerPos: THREE.Vector3;
  playerYaw: number;
  cameraYaw: number;
  cameraPitch: number;
  cameraDistance: number;
  activeInteriorId: string | null;
  turboMultiplier: number;
  update: (
    dt: number,
    colliders: ColliderBox[],
    doors: DoorPortal[],
    onPromptChange: (prompt: string | null) => void,
    onDoorUse?: (door: DoorPortal) => void,
    onHorn?: (kind: VehicleKind | 'foot') => void,
    interiorColliders?: Record<string, ColliderBox[]>
  ) => void;
  spawnAndEnterAuto: () => void;
  teleportTo: (x: number, z: number) => void;
  getSpeedMps: () => number;
  setTouchMove: (x: number, y: number) => void;
  setTouchButtons: (opts: { gas?: boolean; brake?: boolean; interact?: boolean; horn?: boolean }) => void;
}

export function createParkedVehicles(scene: THREE.Scene): DrivableVehicle[] {
  const specs: {
    id: string;
    kind: VehicleKind;
    label: string;
    kannada: string;
    pos: [number, number];
    heading: number;
    maxSpeed: number;
    accel: number;
    turnSpeed: number;
    mass: number;
  }[] = [
    {
      id: 'auto_1',
      kind: 'auto',
      label: 'Namma Auto',
      kannada: 'ನಮ್ಮ ಆಟೋ',
      pos: [12, -88],
      heading: -Math.PI * 0.5,
      maxSpeed: 24,
      accel: 18,
      turnSpeed: 2.6,
      mass: 1.0,
    },
    {
      id: 'scooter_1',
      kind: 'scooter',
      label: 'Mysuru Scooter',
      kannada: 'ಸ್ಕೂಟರ್',
      pos: [-42, -96],
      heading: 0,
      maxSpeed: 28,
      accel: 22,
      turnSpeed: 3.1,
      mass: 0.7,
    },
    {
      id: 'bus_1',
      kind: 'bus',
      label: 'KSRTC City Bus',
      kannada: 'ಕೆ.ಎಸ್.ಆರ್.ಟಿ.ಸಿ. ಬಸ್',
      pos: [74, -182],
      heading: Math.PI,
      maxSpeed: 20,
      accel: 10,
      turnSpeed: 1.5,
      mass: 3.5,
    },
    {
      id: 'sedan_1',
      kind: 'sedan',
      label: 'Heritage Taxi',
      kannada: 'ಟ್ಯಾಕ್ಸಿ',
      pos: [98, -10],
      heading: 0,
      maxSpeed: 30,
      accel: 19,
      turnSpeed: 2.2,
      mass: 1.5,
    },
    {
      id: 'tanker_1',
      kind: 'tanker',
      label: 'Kaveri Water Tanker',
      kannada: 'ನೀರಿನ ಟ್ಯಾಂಕರ್',
      pos: [-74, -130],
      heading: Math.PI * 0.5,
      maxSpeed: 17,
      accel: 9,
      turnSpeed: 1.4,
      mass: 3.8,
    },
  ];

  return specs.map((s) => {
    const built = buildVehicleMesh(s.kind);
    built.group.position.set(s.pos[0], 0, s.pos[1]);
    built.group.rotation.y = s.heading;
    scene.add(built.group);
    return {
      id: s.id,
      kind: s.kind,
      label: s.label,
      kannada: s.kannada,
      mesh: built.group,
      wheels: built.wheels,
      headlights: built.headlights,
      taillights: built.taillights,
      pos: built.group.position,
      heading: s.heading,
      speed: 0,
      maxSpeed: s.maxSpeed,
      accel: s.accel,
      turnSpeed: s.turnSpeed,
      mass: s.mass,
      radius: s.kind === 'bus' || s.kind === 'tanker' ? 3.2 : 1.7,
    };
  });
}

export function buildVehicleMesh(kind: VehicleKind): {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  headlights: THREE.MeshStandardMaterial[];
  taillights: THREE.MeshStandardMaterial[];
} {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];
  const headlights: THREE.MeshStandardMaterial[] = [];
  const taillights: THREE.MeshStandardMaterial[] = [];

  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.85 });

  const addWheel = (x: number, y: number, z: number) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(x, y, z);
    w.castShadow = true;
    group.add(w);
    wheels.push(w);
  };

  const headMat = new THREE.MeshStandardMaterial({
    color: 0xfff5d4,
    emissive: new THREE.Color(0xffdd88),
    emissiveIntensity: 0.8,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xd93829,
    emissive: new THREE.Color(0xff2a1a),
    emissiveIntensity: 0.5,
  });
  headlights.push(headMat);
  taillights.push(tailMat);

  if (kind === 'auto') {
    const yellow = new THREE.MeshPhysicalMaterial({ color: 0xf4c424, roughness: 0.35, clearcoat: 0.5 });
    const blackTop = new THREE.MeshStandardMaterial({ color: 0x1f2228, roughness: 0.78 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.95, 2.35), yellow);
    body.position.set(0, 0.75, 0);
    body.castShadow = true;
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 1.85), blackTop);
    canopy.position.set(0, 1.55, -0.15);
    canopy.castShadow = true;
    const frontCowl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.68, 1.05, 8), yellow);
    frontCowl.position.set(0, 0.78, 1.2);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), headMat);
    lamp.position.set(0, 0.95, 1.62);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.08), tailMat);
    tail.position.set(0, 0.75, -1.2);
    group.add(body, canopy, frontCowl, lamp, tail);
    addWheel(0, 0.36, 1.15);
    addWheel(-0.68, 0.36, -0.82);
    addWheel(0.68, 0.36, -0.82);
  } else if (kind === 'bus') {
    const red = new THREE.MeshPhysicalMaterial({ color: 0xb92b27, roughness: 0.35, clearcoat: 0.6 });
    const cream = new THREE.MeshStandardMaterial({ color: 0xf4ecd8, roughness: 0.5 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x243b4a, roughness: 0.15, metalness: 0.3 });
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.35, 7.6), red);
    chassis.position.set(0, 1.1, 0);
    chassis.castShadow = true;
    const upper = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.35, 7.5), cream);
    upper.position.set(0, 2.35, 0);
    upper.castShadow = true;
    const winStrip = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.75, 6.8), glass);
    winStrip.position.set(0, 2.35, 0.1);
    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.2, 0.1), headMat);
    hlL.position.set(-0.82, 0.85, 3.82);
    const hlR = hlL.clone();
    hlR.position.x = 0.82;
    group.add(chassis, upper, winStrip, hlL, hlR);
    addWheel(-1.18, 0.42, 2.4);
    addWheel(1.18, 0.42, 2.4);
    addWheel(-1.18, 0.42, -2.3);
    addWheel(1.18, 0.42, -2.3);
  } else if (kind === 'scooter') {
    const teal = new THREE.MeshPhysicalMaterial({ color: 0x248277, roughness: 0.28, clearcoat: 0.7 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 1.65), teal);
    deck.position.set(0, 0.52, 0);
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.85, 0.25), teal);
    stem.position.set(0, 1.05, 0.62);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), headMat);
    lamp.position.set(0, 1.18, 0.78);
    group.add(deck, stem, lamp);
    addWheel(0, 0.32, 0.65);
    addWheel(0, 0.32, -0.62);
  } else if (kind === 'tanker') {
    const cabMat = new THREE.MeshStandardMaterial({ color: 0x2d5f8b, roughness: 0.45 });
    const tankMat = new THREE.MeshPhysicalMaterial({ color: 0xe9eef2, roughness: 0.25, metalness: 0.35, clearcoat: 0.5 });
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.1, 2.1), cabMat);
    cab.position.set(0, 1.45, 2.1);
    cab.castShadow = true;
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 4.4, 14), tankMat);
    tank.rotation.x = Math.PI / 2;
    tank.position.set(0, 1.6, -1.15);
    tank.castShadow = true;
    group.add(cab, tank);
    addWheel(-1.05, 0.42, 2.1);
    addWheel(1.05, 0.42, 2.1);
    addWheel(-1.05, 0.42, -2.1);
    addWheel(1.05, 0.42, -2.1);
  } else {
    // Heritage Sedan
    const cream = new THREE.MeshPhysicalMaterial({ color: 0xf4e4c1, roughness: 0.25, clearcoat: 0.85 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.72, 4.1), cream);
    body.position.set(0, 0.7, 0);
    body.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.65, 2.15), cream);
    cabin.position.set(0, 1.35, -0.15);
    cabin.castShadow = true;
    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), headMat);
    hlL.position.set(-0.62, 0.72, 2.06);
    const hlR = hlL.clone();
    hlR.position.x = 0.62;
    group.add(body, cabin, hlL, hlR);
    addWheel(-0.88, 0.36, 1.28);
    addWheel(0.88, 0.36, 1.28);
    addWheel(-0.88, 0.36, -1.28);
    addWheel(0.88, 0.36, -1.28);
  }

  return { group, wheels, headlights, taillights };
}

export function createPlayerController(
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  canvas: HTMLElement
): PlayerControllerResult {
  const playerGroup = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xd9731a, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2a3b52, roughness: 0.75 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xb87b52, roughness: 0.65 });
  const bagMat = new THREE.MeshStandardMaterial({ color: 0xbf2c23, roughness: 0.6 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.36), shirtMat);
  torso.position.y = 1.22;
  torso.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), skinMat);
  head.position.y = 1.84;
  head.castShadow = true;
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.82, 0.24), pantsMat);
  legL.position.set(-0.16, 0.41, 0);
  const legR = legL.clone();
  legR.position.x = 0.16;
  const deliveryBag = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.24), bagMat);
  deliveryBag.position.set(0, 1.24, -0.28);

  playerGroup.add(torso, head, legL, legR, deliveryBag);
  playerGroup.position.set(16, 0, -82);
  scene.add(playerGroup);

  const vehicles = createParkedVehicles(scene);

  const keys = new Set<string>();
  let cameraYaw = 0;
  let cameraPitch = 0.34;
  let cameraDistance = 12;
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let touchMoveX = 0;
  let touchMoveY = 0;
  let touchGas = false;
  let touchBrake = false;
  let pendingInteract = false;
  let pendingHorn = false;
  let activeVehicle: DrivableVehicle | null = null;
  let activeInteriorId: string | null = null;
  let playerYaw = 0;
  let walkCycle = 0;

  const onKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
    const code = e.code;
    keys.add(code);
    if (code === 'KeyF' || code === 'Enter') pendingInteract = true;
    if (code === 'KeyH') pendingHorn = true;
  };
  const onKeyUp = (e: KeyboardEvent) => {
    keys.delete(e.code);
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button === 0 || e.button === 2) {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    }
  });
  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    cameraYaw -= dx * 0.006;
    cameraPitch = THREE.MathUtils.clamp(cameraPitch + dy * 0.005, 0.1, 1.15);
  });
  window.addEventListener('pointerup', () => {
    isDragging = false;
  });
  canvas.addEventListener(
    'wheel',
    (e) => {
      cameraDistance = THREE.MathUtils.clamp(cameraDistance + e.deltaY * 0.015, 5.5, 42);
    },
    { passive: true }
  );

  function resolveColliders(pos: THREE.Vector3, radius: number, colliders: ColliderBox[]): void {
    for (const c of colliders) {
      const closestX = THREE.MathUtils.clamp(pos.x, c.minX, c.maxX);
      const closestZ = THREE.MathUtils.clamp(pos.z, c.minZ, c.maxZ);
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < radius * radius) {
        if (distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist;
          pos.x += (dx / dist) * push;
          pos.z += (dz / dist) * push;
        } else {
          // Inside box: push out nearest edge
          const left = Math.abs(pos.x - c.minX);
          const right = Math.abs(c.maxX - pos.x);
          const top = Math.abs(pos.z - c.minZ);
          const bottom = Math.abs(c.maxZ - pos.z);
          const m = Math.min(left, right, top, bottom);
          if (m === left) pos.x = c.minX - radius;
          else if (m === right) pos.x = c.maxX + radius;
          else if (m === top) pos.z = c.minZ - radius;
          else pos.z = c.maxZ + radius;
        }
      }
    }
    pos.x = THREE.MathUtils.clamp(pos.x, -3500, 3500);
    pos.z = THREE.MathUtils.clamp(pos.z, -3500, 3500);
  }

  const controller: PlayerControllerResult = {
    playerGroup,
    vehicles,
    activeVehicle,
    playerPos: playerGroup.position,
    playerYaw,
    cameraYaw,
    cameraPitch,
    cameraDistance,
    activeInteriorId,
    turboMultiplier: 1.0,
    setTouchMove(x: number, y: number) {
      touchMoveX = x;
      touchMoveY = y;
    },
    setTouchButtons(opts) {
      if (opts.gas !== undefined) touchGas = opts.gas;
      if (opts.brake !== undefined) touchBrake = opts.brake;
      if (opts.interact) pendingInteract = true;
      if (opts.horn) pendingHorn = true;
    },
    spawnAndEnterAuto() {
      const auto = vehicles.find((v) => v.kind === 'auto');
      if (!auto) return;
      auto.pos.set(playerGroup.position.x + 2.5, 0, playerGroup.position.z);
      auto.heading = playerYaw;
      auto.mesh.rotation.y = auto.heading;
      activeVehicle = auto;
      controller.activeVehicle = auto;
      playerGroup.visible = false;
    },
    teleportTo(x: number, z: number) {
      activeInteriorId = null;
      controller.activeInteriorId = null;
      if (activeVehicle) {
        activeVehicle.pos.set(x, 0, z);
        activeVehicle.speed = 0;
        playerGroup.position.set(x, 0, z);
      } else {
        playerGroup.position.set(x, 0, z);
      }
    },
    getSpeedMps() {
      return activeVehicle ? Math.abs(activeVehicle.speed) : 0;
    },
    update(dt, colliders, doors, onPromptChange, onDoorUse, onHorn, interiorColliders) {
      const clampedDt = Math.min(dt, 0.05);
      const fwdKey = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
      const turnKey = (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) - (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0);
      const sprint = keys.has('ShiftLeft') || keys.has('ShiftRight');

      const fwd = THREE.MathUtils.clamp(fwdKey + (touchGas ? 1 : 0) - (touchBrake ? 1 : 0) - touchMoveY, -1, 1);
      const turn = THREE.MathUtils.clamp(turnKey - touchMoveX, -1, 1);

      if (pendingHorn) {
        pendingHorn = false;
        onHorn?.(activeVehicle ? activeVehicle.kind : 'foot');
      }

      // Nearest vehicle & door prompt discovery
      let nearestVehicle: DrivableVehicle | null = null;
      let bestVDist = 4.6;
      if (!activeVehicle && !activeInteriorId) {
        for (const v of vehicles) {
          const d = playerGroup.position.distanceTo(v.pos);
          if (d < bestVDist) {
            bestVDist = d;
            nearestVehicle = v;
          }
        }
      }

      let nearestDoor: DoorPortal | null = null;
      if (!activeVehicle) {
        let bestDDist = 100;
        for (const door of doors) {
          const targetPt = activeInteriorId === door.interiorId ? door.insidePos : door.outsidePos;
          const d = playerGroup.position.distanceTo(targetPt);
          if (d <= door.triggerRadius && d < bestDDist) {
            bestDDist = d;
            nearestDoor = door;
          }
        }
      }

      if (activeVehicle) {
        onPromptChange(`Driving ${activeVehicle.label} (${activeVehicle.kannada}) · [F] Exit`);
      } else if (nearestDoor) {
        const action = activeInteriorId === nearestDoor.interiorId ? 'Exit' : 'Enter';
        onPromptChange(`[F] ${action} ${nearestDoor.label} (${nearestDoor.kannada})`);
      } else if (nearestVehicle) {
        onPromptChange(`[F] Ride ${nearestVehicle.label} (${nearestVehicle.kannada})`);
      } else {
        onPromptChange(null);
      }

      if (pendingInteract) {
        pendingInteract = false;
        if (activeVehicle) {
          // Exit vehicle cleanly to side
          const exitX = activeVehicle.pos.x + Math.cos(activeVehicle.heading) * 2.4;
          const exitZ = activeVehicle.pos.z - Math.sin(activeVehicle.heading) * 2.4;
          playerGroup.position.set(exitX, 0, exitZ);
          playerGroup.visible = true;
          activeVehicle.speed *= 0.2;
          activeVehicle = null;
          controller.activeVehicle = null;
        } else if (nearestDoor) {
          if (activeInteriorId === nearestDoor.interiorId) {
            playerGroup.position.copy(nearestDoor.outsidePos);
            playerYaw = nearestDoor.outsideYaw;
            activeInteriorId = null;
          } else {
            playerGroup.position.copy(nearestDoor.insidePos);
            playerYaw = nearestDoor.insideYaw;
            activeInteriorId = nearestDoor.interiorId;
          }
          controller.activeInteriorId = activeInteriorId;
          onDoorUse?.(nearestDoor);
        } else if (nearestVehicle) {
          activeVehicle = nearestVehicle;
          controller.activeVehicle = nearestVehicle;
          playerGroup.visible = false;
        }
      }

      // Movement Simulation
      if (activeVehicle) {
        const v = activeVehicle;
        const maxSpd = v.maxSpeed * controller.turboMultiplier;
        if (Math.abs(fwd) > 0.05) {
          v.speed += fwd * v.accel * controller.turboMultiplier * clampedDt;
        } else {
          v.speed *= Math.max(0, 1 - 3.2 * clampedDt);
        }
        if (keys.has('Space')) {
          v.speed *= Math.max(0, 1 - 6.5 * clampedDt);
        }
        v.speed = THREE.MathUtils.clamp(v.speed, -maxSpd * 0.45, maxSpd);

        if (Math.abs(v.speed) > 0.3) {
          const dirSign = v.speed >= 0 ? 1 : -1;
          v.heading += turn * v.turnSpeed * dirSign * clampedDt;
        }
        v.pos.x += Math.sin(v.heading) * v.speed * clampedDt;
        v.pos.z += Math.cos(v.heading) * v.speed * clampedDt;
        resolveColliders(v.pos, v.radius, colliders);
        v.pos.x = THREE.MathUtils.clamp(v.pos.x, -560, 560);
        v.pos.z = THREE.MathUtils.clamp(v.pos.z, -560, 560);
        v.mesh.rotation.y = v.heading;
        for (const w of v.wheels) {
          w.rotation.x += v.speed * clampedDt * 2.5;
        }
        playerGroup.position.copy(v.pos);
        playerYaw = v.heading;
      } else {
        // On-foot movement relative to cameraYaw
        const moveX = -turn;
        const moveZ = -fwd;
        const len = Math.hypot(moveX, moveZ);
        if (len > 0.05) {
          const nx = moveX / len;
          const nz = moveZ / len;
          const sinC = Math.sin(cameraYaw);
          const cosC = Math.cos(cameraYaw);
          const worldX = nx * cosC + nz * sinC;
          const worldZ = -nx * sinC + nz * cosC;
          const walkSpeed = (sprint ? 12.5 : 7.8) * controller.turboMultiplier;
          playerGroup.position.x += worldX * walkSpeed * clampedDt;
          playerGroup.position.z += worldZ * walkSpeed * clampedDt;
          if (!activeInteriorId) {
            resolveColliders(playerGroup.position, 0.7, colliders);
            playerGroup.position.x = THREE.MathUtils.clamp(playerGroup.position.x, -560, 560);
            playerGroup.position.z = THREE.MathUtils.clamp(playerGroup.position.z, -560, 560);
          } else if (interiorColliders && interiorColliders[activeInteriorId]) {
            resolveColliders(playerGroup.position, 0.65, interiorColliders[activeInteriorId]);
          }
          playerYaw = Math.atan2(worldX, worldZ);
          playerGroup.rotation.y = playerYaw;
          walkCycle += clampedDt * 12;
          legL.rotation.x = Math.sin(walkCycle) * 0.65;
          legR.rotation.x = -Math.sin(walkCycle) * 0.65;
        } else {
          legL.rotation.x *= 0.8;
          legR.rotation.x *= 0.8;
        }
      }

      // Third-person chase camera
      const targetPos = activeVehicle ? activeVehicle.pos : playerGroup.position;
      const effDist = activeInteriorId ? Math.min(cameraDistance, 7.5) : cameraDistance;
      const followYaw = activeVehicle ? cameraYaw + (activeVehicle.heading - cameraYaw) * 0.03 : cameraYaw;
      if (activeVehicle && !isDragging && Math.abs(activeVehicle.speed) > 2) {
        cameraYaw += Math.sin(activeVehicle.heading - cameraYaw) * 0.04;
      } else {
        cameraYaw = followYaw;
      }

      const camX = targetPos.x - Math.sin(cameraYaw) * Math.cos(cameraPitch) * effDist;
      const camY = targetPos.y + 1.8 + Math.sin(cameraPitch) * effDist;
      const camZ = targetPos.z - Math.cos(cameraYaw) * Math.cos(cameraPitch) * effDist;
      camera.position.lerp(new THREE.Vector3(camX, camY, camZ), 0.16);
      camera.lookAt(targetPos.x, targetPos.y + 1.5, targetPos.z);

      controller.playerYaw = playerYaw;
      controller.cameraYaw = cameraYaw;
      controller.cameraPitch = cameraPitch;
      controller.cameraDistance = cameraDistance;
    },
  };

  return controller;
}
