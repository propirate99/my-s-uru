import * as THREE from 'three';

interface PathAgent {
  loop: [number, number][];
  segIdx: number;
  t: number;
  speed: number;
  pos: THREE.Vector3;
  yaw: number;
  kindIndex: number;
}

export interface TrafficSystem {
  group: THREE.Group;
  update: (
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    playerSpeedMps: number,
    onBump: () => void
  ) => void;
}

const ROAD_LOOPS: [number, number][][] = [
  // Central Palace Ring + Sayyaji Rao loop
  [
    [-58, 105],
    [-58, -98],
    [-58, -204],
    [88, -204],
    [134, -55],
    [134, 105],
  ],
  // Ashoka Rd -> St. Philomena loop
  [
    [28, -76],
    [28, -132],
    [58, -204],
    [76, -330],
    [94, -330],
    [94, -204],
    [134, -55],
  ],
  // Mirza / Zoo / Mall loop
  [
    [134, -55],
    [235, 180],
    [315, 118],
    [400, 86],
    [315, 100],
    [230, 165],
    [134, 105],
  ],
  // JLB -> Irwin -> Sayyaji loop
  [
    [-190, 105],
    [-190, -44],
    [-190, -204],
    [-58, -204],
    [-58, 105],
  ],
];

export function createTrafficAndPedestrians(): TrafficSystem {
  const group = new THREE.Group();
  group.name = 'TrafficAndPedestrians';

  // 4 GPU-Instanced Traffic Vehicle Types: Autos, Buses, Scooters, Cars
  const autoMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.5, 1.4, 2.5),
    new THREE.MeshStandardMaterial({ color: 0xf4c424, roughness: 0.45 }),
    14
  );
  const busMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(2.4, 2.6, 7.2),
    new THREE.MeshStandardMaterial({ color: 0xc03227, roughness: 0.5 }),
    6
  );
  const scooterMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.65, 1.1, 1.7),
    new THREE.MeshStandardMaterial({ color: 0x248277, roughness: 0.35 }),
    12
  );
  const carMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.85, 1.25, 4.0),
    new THREE.MeshStandardMaterial({ color: 0xe8dec8, roughness: 0.3 }),
    10
  );
  [autoMesh, busMesh, scooterMesh, carMesh].forEach((m) => {
    m.castShadow = true;
    group.add(m);
  });

  const vehicles: PathAgent[] = [];
  const counts = [14, 6, 12, 10];
  counts.forEach((cnt, kindIndex) => {
    for (let i = 0; i < cnt; i++) {
      const loop = ROAD_LOOPS[(i + kindIndex) % ROAD_LOOPS.length];
      const segIdx = i % loop.length;
      const [sx, sz] = loop[segIdx];
      vehicles.push({
        loop,
        segIdx,
        t: (i * 0.27) % 1,
        speed: kindIndex === 1 ? 11 : kindIndex === 2 ? 16 : 13.5,
        pos: new THREE.Vector3(sx, 0, sz),
        yaw: 0,
        kindIndex,
      });
    }
  });

  // GPU-Instanced Pedestrians along central sidewalks & market
  const pedCount = 48;
  const pedMesh = new THREE.InstancedMesh(
    new THREE.CapsuleGeometry(0.28, 1.05, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0xd96b27, roughness: 0.75 }),
    pedCount
  );
  pedMesh.castShadow = true;
  group.add(pedMesh);

  const peds: PathAgent[] = [];
  const pedColors = [0xd96b27, 0x2d6a9f, 0xe0aa2b, 0x8f335b, 0x357a5b];
  const colorObj = new THREE.Color();
  for (let i = 0; i < pedCount; i++) {
    const loop = ROAD_LOOPS[i % ROAD_LOOPS.length];
    const segIdx = i % loop.length;
    const [sx, sz] = loop[segIdx];
    peds.push({
      loop,
      segIdx,
      t: (i * 0.19) % 1,
      speed: 2.2 + (i % 4) * 0.35,
      pos: new THREE.Vector3(sx + 8, 0, sz + 8),
      yaw: 0,
      kindIndex: 0,
    });
    colorObj.setHex(pedColors[i % pedColors.length]);
    pedMesh.setColorAt(i, colorObj);
  }
  if (pedMesh.instanceColor) pedMesh.instanceColor.needsUpdate = true;

  const dummy = new THREE.Object3D();
  let bumpCooldown = 0;

  function stepAgent(a: PathAgent, dt: number, laneOffset: number): void {
    const p1 = a.loop[a.segIdx];
    const p2 = a.loop[(a.segIdx + 1) % a.loop.length];
    const dx = p2[0] - p1[0];
    const dz = p2[1] - p1[1];
    const len = Math.max(1, Math.hypot(dx, dz));
    a.t += (a.speed * dt) / len;
    while (a.t >= 1) {
      a.t -= 1;
      a.segIdx = (a.segIdx + 1) % a.loop.length;
    }
    const c1 = a.loop[a.segIdx];
    const c2 = a.loop[(a.segIdx + 1) % a.loop.length];
    const cdx = c2[0] - c1[0];
    const cdz = c2[1] - c1[1];
    a.yaw = Math.atan2(cdx, cdz);
    const nx = Math.cos(a.yaw);
    const nz = -Math.sin(a.yaw);
    a.pos.set(c1[0] + cdx * a.t + nx * laneOffset, 0, c1[1] + cdz * a.t + nz * laneOffset);
  }

  return {
    group,
    update(dt, elapsed, playerPos, playerSpeedMps, onBump) {
      const cDt = Math.min(dt, 0.05);
      bumpCooldown = Math.max(0, bumpCooldown - cDt);

      const typeCounters = [0, 0, 0, 0];
      const meshes = [autoMesh, busMesh, scooterMesh, carMesh];
      const heights = [0.75, 1.35, 0.58, 0.68];

      for (const v of vehicles) {
        stepAgent(v, cDt, 3.6);
        const idx = typeCounters[v.kindIndex]++;
        dummy.position.set(v.pos.x, heights[v.kindIndex], v.pos.z);
        dummy.rotation.set(0, v.yaw, 0);
        dummy.updateMatrix();
        meshes[v.kindIndex].setMatrixAt(idx, dummy.matrix);

        if (bumpCooldown <= 0 && playerSpeedMps > 4 && playerPos.distanceTo(v.pos) < 3.4) {
          bumpCooldown = 2.0;
          onBump();
        }
      }
      meshes.forEach((m) => (m.instanceMatrix.needsUpdate = true));

      peds.forEach((p, idx) => {
        stepAgent(p, cDt, 8.6);
        const bob = Math.abs(Math.sin(elapsed * 7 + idx)) * 0.14;
        dummy.position.set(p.pos.x, 0.9 + bob, p.pos.z);
        dummy.rotation.set(0, p.yaw, 0);
        dummy.updateMatrix();
        pedMesh.setMatrixAt(idx, dummy.matrix);
      });
      pedMesh.instanceMatrix.needsUpdate = true;
    },
  };
}
