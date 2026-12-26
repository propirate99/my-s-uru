import * as THREE from 'three';
import { createStainedGlassTexture, type MaterialLibrary } from '../engine/materials';
import type { ColliderBox, DoorPortal } from '../types/world';

export interface Batch1Result {
  group: THREE.Group;
  interiorGroup: THREE.Group;
  colliders: ColliderBox[];
  interiorColliders: Record<string, ColliderBox[]>;
  doors: DoorPortal[];
  interiorLights: THREE.Light[];
  palaceBulbMesh: THREE.InstancedMesh;
}

// Isolated interior offset coordinates (far away from main world to avoid overlap/culling bleed)
export const PALACE_INTERIOR_ORIGIN = new THREE.Vector3(-1800, 0, 0);

export function buildLandmarksBatch1(mats: MaterialLibrary): Batch1Result {
  const group = new THREE.Group();
  group.name = 'LandmarksBatch1';
  const interiorGroup = new THREE.Group();
  interiorGroup.name = 'PalaceInteriorSuite';
  const colliders: ColliderBox[] = [];
  const interiorColliders: Record<string, ColliderBox[]> = {};
  const doors: DoorPortal[] = [];
  const interiorLights: THREE.Light[] = [];
  const bulbMatrices: THREE.Matrix4[] = [];

  // 1. MYSURU PALACE (AMBA VILAS) + FORT WALLS & 4 GATES at [0, 0]
  buildMysuruPalaceExterior(group, mats, colliders, bulbMatrices);

  // Palace Walk-In Interior Complex (Durbar Hall, Kalyana Mantapa, Ambavilasa, Gombe Thotti, Wrestling Courtyard)
  const palaceInteriorId = 'mysuru_palace_interior';
  interiorColliders[palaceInteriorId] = [];
  buildMysuruPalaceInterior(
    interiorGroup,
    mats,
    interiorColliders[palaceInteriorId],
    interiorLights
  );

  // Door connecting Palace main east portico to Gombe Thotti / Durbar Hall complex
  doors.push({
    id: 'palace_main_door',
    label: 'Mysuru Palace Halls',
    kannada: 'ಅರಮನೆ ದರ್ಬಾರ್ ಹಾಲ್',
    outsidePos: new THREE.Vector3(44, 0, 0),
    insidePos: new THREE.Vector3(PALACE_INTERIOR_ORIGIN.x - 24, 0, PALACE_INTERIOR_ORIGIN.z),
    outsideYaw: Math.PI * 0.5,
    insideYaw: Math.PI * 0.5,
    interiorId: palaceInteriorId,
    triggerRadius: 5.5,
  });

  // 2. SILVER JUBILEE CLOCK TOWER (Chikkagadiyara) at [28, -132]
  buildClockTower(group, mats, colliders, bulbMatrices, 28, -132);

  // 3. TOWN HALL (Sri Rangacharlu Memorial Hall) at [-8, -118]
  buildTownHall(group, mats, colliders, -8, -118);

  // 4. DEVARAJA MARKET (walkable covered bazaar & courtyard) at [-86, -158]
  buildDevarajaMarket(group, mats, colliders, -86, -158);

  const bulbGeo = new THREE.SphereGeometry(0.18, 6, 5);
  const palaceBulbMesh = new THREE.InstancedMesh(bulbGeo, mats.dasaraBulb, Math.max(1, bulbMatrices.length));
  bulbMatrices.forEach((m, i) => palaceBulbMesh.setMatrixAt(i, m));
  group.add(palaceBulbMesh);

  return {
    group,
    interiorGroup,
    colliders,
    interiorColliders,
    doors,
    interiorLights,
    palaceBulbMesh,
  };
}

function addBulbLine(
  list: THREE.Matrix4[],
  x1: number,
  y1: number,
  z1: number,
  x2: number,
  y2: number,
  z2: number,
  step = 1.6
): void {
  const dist = Math.hypot(x2 - x1, y2 - y1, z2 - z1);
  const count = Math.max(2, Math.floor(dist / step));
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    list.push(
      new THREE.Matrix4().makeTranslation(
        x1 + (x2 - x1) * t,
        y1 + (y2 - y1) * t,
        z1 + (z2 - z1) * t
      )
    );
  }
}

function addBulbRing(list: THREE.Matrix4[], cx: number, cy: number, cz: number, r: number, count: number): void {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    list.push(new THREE.Matrix4().makeTranslation(cx + Math.cos(a) * r, cy, cz + Math.sin(a) * r));
  }
}

function buildMysuruPalaceExterior(
  group: THREE.Group,
  mats: MaterialLibrary,
  colliders: ColliderBox[],
  bulbs: THREE.Matrix4[]
): void {
  const palace = new THREE.Group();

  // Grand courtyard gravel/stone lawn inside fort walls
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(162, 0.16, 128), mats.grass);
  lawn.position.set(0, 0.08, 0);
  lawn.receiveShadow = true;
  palace.add(lawn);

  // Main sandstone plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(78, 2.2, 52), mats.sandstone);
  plinth.position.set(0, 1.1, 0);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  palace.add(plinth);

  // Lower & upper palace wings (Indo-Saracenic sandstone + pink marble)
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(72, 11, 44), mats.sandstone);
  lowerBody.position.set(0, 7.7, 0);
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  palace.add(lowerBody);

  const upperTier = new THREE.Mesh(new THREE.BoxGeometry(58, 7.5, 34), mats.pinkMarble);
  upperTier.position.set(0, 17, 0);
  upperTier.castShadow = true;
  palace.add(upperTier);

  // Colonnade arched pillars along East & North facades
  for (let z = -18; z <= 18; z += 6) {
    const pEast = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 11, 8), mats.pinkMarble);
    pEast.position.set(37.2, 7.7, z);
    pEast.castShadow = true;
    palace.add(pEast);
  }
  for (let x = -30; x <= 30; x += 6) {
    const pNorth = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 11, 8), mats.pinkMarble);
    pNorth.position.set(x, 7.7, -23.2);
    pNorth.castShadow = true;
    palace.add(pNorth);
  }

  // Glowing East entrance portico threshold
  const portalGlow = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 5.2, 6.2),
    new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: new THREE.Color(0xff9f1c),
      emissiveIntensity: 0.9,
      roughness: 0.3,
    })
  );
  portalGlow.position.set(36.8, 4.4, 0);
  palace.add(portalGlow);

  // Central Royal Golden Dome + Drum
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(7.8, 8.6, 8, 12), mats.sandstone);
  drum.position.set(0, 24.5, 0);
  drum.castShadow = true;
  const mainDome = new THREE.Mesh(
    new THREE.SphereGeometry(8.5, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    mats.gold
  );
  mainDome.position.set(0, 28.4, 0);
  mainDome.castShadow = true;
  const kalasha = new THREE.Mesh(new THREE.ConeGeometry(0.9, 4.2, 8), mats.gold);
  kalasha.position.set(0, 38.2, 0);
  palace.add(drum, mainDome, kalasha);

  // Four corner pavilions (Chhatris) & flanking domes
  const towerPositions: [number, number, number][] = [
    [-28, 21, -15],
    [28, 21, -15],
    [-28, 21, 15],
    [28, 21, 15],
    [-16, 23, 0],
    [16, 23, 0],
  ];
  for (const [tx, ty, tz] of towerPositions) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 5.5, 8), mats.pinkMarble);
    base.position.set(tx, ty, tz);
    base.castShadow = true;
    const d = new THREE.Mesh(
      new THREE.SphereGeometry(3.8, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6),
      mats.terracotta
    );
    d.position.set(tx, ty + 2.8, tz);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.8, 6), mats.gold);
    tip.position.set(tx, ty + 7.2, tz);
    palace.add(base, d, tip);
    addBulbRing(bulbs, tx, ty + 3.0, tz, 3.9, 14);
  }

  // Dasara Illumination Bulb Outline on Palace Tiers & Main Dome
  addBulbLine(bulbs, -36, 13.3, -22, 36, 13.3, -22, 1.5);
  addBulbLine(bulbs, -36, 13.3, 22, 36, 13.3, 22, 1.5);
  addBulbLine(bulbs, -36, 13.3, -22, -36, 13.3, 22, 1.5);
  addBulbLine(bulbs, 36, 13.3, -22, 36, 13.3, 22, 1.5);
  addBulbLine(bulbs, -29, 20.9, -17, 29, 20.9, -17, 1.5);
  addBulbLine(bulbs, -29, 20.9, 17, 29, 20.9, 17, 1.5);
  addBulbLine(bulbs, -29, 20.9, -17, -29, 20.9, 17, 1.5);
  addBulbLine(bulbs, 29, 20.9, -17, 29, 20.9, 17, 1.5);
  addBulbRing(bulbs, 0, 28.6, 0, 8.6, 32);
  addBulbRing(bulbs, 0, 32.5, 0, 6.2, 24);
  addBulbRing(bulbs, 0, 35.4, 0, 3.1, 14);

  // Palace Main Building Collider (walkable around plaza outside)
  colliders.push({ minX: -38, maxX: 38, minZ: -25, maxZ: 25, label: 'Mysuru Palace' });

  // Outer Fort Walls with Wide Open Cardinal Gates (Jaya Marthanda, Balarama, Varaha, Jayarama)
  const wallH = 5.4;
  const wallT = 2.4;
  const segments: { x: number; z: number; w: number; d: number }[] = [
    // North wall split for Balarama Gate at x=0
    { x: -45, z: -68, w: 72, d: wallT },
    { x: 45, z: -68, w: 72, d: wallT },
    // South wall split for Varaha Gate at x=0
    { x: -45, z: 68, w: 72, d: wallT },
    { x: 45, z: 68, w: 72, d: wallT },
    // West wall
    { x: -82, z: 0, w: wallT, d: 138 },
    // East wall split for Jaya Marthanda Gate at z=0
    { x: 82, z: -40, w: wallT, d: 56 },
    { x: 82, z: 40, w: wallT, d: 56 },
  ];
  for (const s of segments) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(s.w, wallH, s.d), mats.sandstone);
    wall.position.set(s.x, wallH * 0.5, s.z);
    wall.castShadow = true;
    wall.receiveShadow = true;
    palace.add(wall);
    colliders.push({
      minX: s.x - s.w * 0.5,
      maxX: s.x + s.w * 0.5,
      minZ: s.z - s.d * 0.5,
      maxZ: s.z + s.d * 0.5,
      label: 'Palace Fort Wall',
    });
  }

  // Ornate Gate Arches (Jaya Marthanda East, Balarama North, Varaha South)
  buildFortGate(palace, mats, bulbs, 82, 0, Math.PI * 0.5);
  buildFortGate(palace, mats, bulbs, 0, -68, 0);
  buildFortGate(palace, mats, bulbs, 0, 68, 0);

  group.add(palace);
}

function buildFortGate(
  parent: THREE.Group,
  mats: MaterialLibrary,
  bulbs: THREE.Matrix4[],
  gx: number,
  gz: number,
  rotY: number
): void {
  const g = new THREE.Group();
  g.position.set(gx, 0, gz);
  g.rotation.y = rotY;
  const pillarGeo = new THREE.BoxGeometry(3.2, 10.5, 3.4);
  const pL = new THREE.Mesh(pillarGeo, mats.pinkMarble);
  pL.position.set(-7.2, 5.25, 0);
  pL.castShadow = true;
  const pR = new THREE.Mesh(pillarGeo, mats.pinkMarble);
  pR.position.set(7.2, 5.25, 0);
  pR.castShadow = true;
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(18, 2.8, 3.8), mats.sandstone);
  lintel.position.set(0, 10.6, 0);
  lintel.castShadow = true;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.6, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), mats.gold);
  dome.position.set(0, 12.1, 0);
  g.add(pL, pR, lintel, dome);
  parent.add(g);

  // Add bulbs across gate top
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  addBulbLine(
    bulbs,
    gx - 8 * cos,
    12.1,
    gz + 8 * sin,
    gx + 8 * cos,
    12.1,
    gz - 8 * sin,
    1.5
  );
}

function buildMysuruPalaceInterior(
  interiorGroup: THREE.Group,
  mats: MaterialLibrary,
  colliders: ColliderBox[],
  lights: THREE.Light[]
): void {
  const ox = PALACE_INTERIOR_ORIGIN.x;
  const oz = PALACE_INTERIOR_ORIGIN.z;
  const root = new THREE.Group();
  root.position.set(ox, 0, oz);

  // 5 Interconnected Royal Halls along X:
  // [-28..-12]: Gombe Thotti Gallery (Arrival)
  // [-12..12]:  Durbar Hall (Gold-painted pillars, royal throne dais, portraits)
  // [12..34]:   Kalyana Mantapa (Octagonal wedding hall, peacock stained-glass dome, tiled floor)
  // [34..52]:   Ambavilasa & Wrestling Courtyard

  // Floor & Ceiling across grand corridor (92 x 28)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(92, 0.3, 30), mats.granite);
  floor.position.set(12, -0.15, 0);
  floor.receiveShadow = true;
  root.add(floor);

  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(92, 0.4, 30), mats.teak);
  ceiling.position.set(12, 12.4, 0);
  root.add(ceiling);

  // Outer perimeter walls (collided)
  const wallH = 12.5;
  const nWall = new THREE.Mesh(new THREE.BoxGeometry(92, wallH, 1.2), mats.sandstone);
  nWall.position.set(12, wallH * 0.5, -14.5);
  const sWall = nWall.clone();
  sWall.position.z = 14.5;
  const wWall = new THREE.Mesh(new THREE.BoxGeometry(1.2, wallH, 30), mats.sandstone);
  wWall.position.set(-33.5, wallH * 0.5, 0);
  const eWall = wWall.clone();
  eWall.position.x = 57.5;
  root.add(nWall, sWall, wWall, eWall);

  colliders.push(
    { minX: ox - 34, maxX: ox + 58, minZ: oz - 16, maxZ: oz - 13.6, label: 'North Wall' },
    { minX: ox - 34, maxX: ox + 58, minZ: oz + 13.6, maxZ: oz + 16, label: 'South Wall' },
    { minX: ox - 35, maxX: ox - 32.5, minZ: oz - 15, maxZ: oz + 15, label: 'West Wall' },
    { minX: ox + 56.5, maxX: ox + 59, minZ: oz - 15, maxZ: oz + 15, label: 'East Wall' }
  );

  // Exit glowing portal in Gombe Thotti west end
  const exitPortal = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 4.6, 4.6),
    new THREE.MeshStandardMaterial({ color: 0xffe082, emissive: new THREE.Color(0xffb703), emissiveIntensity: 1.2 })
  );
  exitPortal.position.set(-32.2, 2.3, 0);
  root.add(exitPortal);

  // Gombe Thotti Doll Display Pedestals (x = -26..-14)
  for (const pz of [-8, 8]) {
    const caseBase = new THREE.Mesh(new THREE.BoxGeometry(10, 1.4, 2.4), mats.teak);
    caseBase.position.set(-20, 0.7, pz);
    const statuette = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.8, 8), mats.gold);
    statuette.position.set(-20, 2.3, pz);
    root.add(caseBase, statuette);
  }

  // DURBAR HALL (x = -10..12): Gold-Painted Carved Pillars + Golden Throne Dais + Portraits
  for (const px of [-8, -2, 4, 10]) {
    for (const pz of [-9.5, -4.5, 4.5, 9.5]) {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.62, 11.4, 12), mats.gold);
      shaft.position.set(px, 5.7, pz);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 1.6), mats.terracotta);
      cap.position.set(px, 11.5, pz);
      root.add(shaft, cap);
      colliders.push({ minX: ox + px - 0.7, maxX: ox + px + 0.7, minZ: oz + pz - 0.7, maxZ: oz + pz + 0.7 });
    }
  }
  const dais = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.0, 7.0), mats.pinkMarble);
  dais.position.set(1, 0.5, -10.5);
  const throne = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 1.8), mats.gold);
  throne.position.set(1, 2.2, -10.5);
  root.add(dais, throne);

  // Framed Royal Portraits along Durbar North & South walls
  const portraitColors = [0x9e3b24, 0x2c5e7a, 0x705128, 0x456b41];
  [-6, 2, 18, 28].forEach((px, idx) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.0, 0.25), mats.gold);
    frame.position.set(px, 5.2, -13.7);
    const canvas = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 3.4),
      new THREE.MeshStandardMaterial({ color: portraitColors[idx % portraitColors.length], roughness: 0.45 })
    );
    canvas.position.set(px, 5.2, -13.52);
    root.add(frame, canvas);
  });

  // KALYANA MANTAPA (x = 24, z = 0): Octagonal Pavilion + Peacock Stained-Glass Dome
  const stainedTex = createStainedGlassTexture(19);
  const stainedMat = new THREE.MeshStandardMaterial({
    map: stainedTex,
    emissive: new THREE.Color(0xffc966),
    emissiveMap: stainedTex,
    emissiveIntensity: 0.65,
    roughness: 0.25,
    side: THREE.DoubleSide,
  });
  const peacockDome = new THREE.Mesh(
    new THREE.SphereGeometry(9.5, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
    stainedMat
  );
  peacockDome.position.set(24, 11.8, 0);
  root.add(peacockDome);

  // Octagonal pillar ring in Kalyana Mantapa
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const kx = 24 + Math.cos(a) * 8.2;
    const kz = Math.sin(a) * 8.2;
    if (Math.abs(kz) < 2.6) continue; // Keep central walkway open!
    const kCol = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 11.6, 10), mats.brass);
    kCol.position.set(kx, 5.8, kz);
    root.add(kCol);
  }

  // AMBAVILASA & WRESTLING COURTYARD (x = 40..54): Open skylight sand pit + viewing arches
  const wrestlingPit = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.22, 10),
    new THREE.MeshStandardMaterial({ color: 0xc27b4b, roughness: 0.95 })
  );
  wrestlingPit.position.set(46, 0.08, 0);
  root.add(wrestlingPit);

  // Warm 2700K Interior PointLights
  for (const lx of [-20, 1, 24, 46]) {
    const pLight = new THREE.PointLight(0xffb85c, 42, 34, 1.5);
    pLight.position.set(lx, 9.6, 0);
    root.add(pLight);
    lights.push(pLight);
  }

  interiorGroup.add(root);
}

function buildClockTower(
  group: THREE.Group,
  mats: MaterialLibrary,
  colliders: ColliderBox[],
  bulbs: THREE.Matrix4[],
  cx: number,
  cz: number
): void {
  const tower = new THREE.Group();
  tower.position.set(cx, 0, cz);

  const base = new THREE.Mesh(new THREE.BoxGeometry(9.6, 5, 9.6), mats.sandstone);
  base.position.y = 2.5;
  base.castShadow = true;
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(6.8, 16, 6.8), mats.pinkMarble);
  shaft.position.y = 13;
  shaft.castShadow = true;
  const belfry = new THREE.Mesh(new THREE.BoxGeometry(7.6, 4.2, 7.6), mats.sandstone);
  belfry.position.y = 22.8;
  const cupola = new THREE.Mesh(new THREE.SphereGeometry(3.8, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), mats.gold);
  cupola.position.y = 24.9;
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.4, 8), mats.gold);
  spire.position.y = 28.4;

  // 4 illuminated clock dials
  const dialMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e7,
    emissive: new THREE.Color(0xffe099),
    emissiveIntensity: 0.75,
  });
  for (const [dx, dz, ry] of [
    [0, 3.55, 0],
    [0, -3.55, Math.PI],
    [3.55, 0, Math.PI / 2],
    [-3.55, 0, -Math.PI / 2],
  ] as [number, number, number][]) {
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.25, 16), dialMat);
    dial.rotation.x = Math.PI / 2;
    dial.rotation.z = ry;
    dial.position.set(dx, 18.2, dz);
    tower.add(dial);
  }

  tower.add(base, shaft, belfry, cupola, spire);
  group.add(tower);

  addBulbLine(bulbs, cx - 3.8, 21.0, cz - 3.8, cx + 3.8, 21.0, cz - 3.8, 1.3);
  addBulbLine(bulbs, cx - 3.8, 21.0, cz + 3.8, cx + 3.8, 21.0, cz + 3.8, 1.3);
  addBulbRing(bulbs, cx, 25.0, cz, 3.9, 14);
  colliders.push({ minX: cx - 5, maxX: cx + 5, minZ: cz - 5, maxZ: cz + 5, label: 'Silver Jubilee Clock Tower' });
}

function buildTownHall(
  group: THREE.Group,
  mats: MaterialLibrary,
  colliders: ColliderBox[],
  tx: number,
  tz: number
): void {
  const hall = new THREE.Group();
  hall.position.set(tx, 0, tz);

  const main = new THREE.Mesh(new THREE.BoxGeometry(34, 10.5, 20), mats.plasterWhite);
  main.position.y = 5.25;
  main.castShadow = true;
  main.receiveShadow = true;

  const roof = new THREE.Mesh(new THREE.BoxGeometry(35.5, 1.8, 21.5), mats.terracotta);
  roof.position.y = 11.2;

  const pediment = new THREE.Mesh(new THREE.ConeGeometry(8, 3.8, 4), mats.sandstone);
  pediment.position.set(0, 12.6, 10.2);
  pediment.rotation.y = Math.PI / 4;
  pediment.scale.set(1.4, 0.7, 0.5);

  for (let x = -12; x <= 12; x += 4) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 10.2, 8), mats.plasterWhite);
    col.position.set(x, 5.1, 10.8);
    col.castShadow = true;
    hall.add(col);
  }

  hall.add(main, roof, pediment);
  group.add(hall);
  colliders.push({ minX: tx - 17.5, maxX: tx + 17.5, minZ: tz - 11.2, maxZ: tz + 11.2, label: 'Town Hall' });
}

function buildDevarajaMarket(
  group: THREE.Group,
  mats: MaterialLibrary,
  colliders: ColliderBox[],
  mx: number,
  mz: number
): void {
  const mkt = new THREE.Group();
  mkt.position.set(mx, 0, mz);

  // Market stone courtyard floor (walk right in!)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(64, 0.18, 56), mats.cobble);
  floor.position.y = 0.09;
  floor.receiveShadow = true;
  mkt.add(floor);

  // Perimeter arched bazaar wings (leaving wide central N/S/E walkways open!)
  const wings: { x: number; z: number; w: number; d: number }[] = [
    { x: -24, z: 0, w: 12, d: 52 }, // West colonnade
    { x: 24, z: -15, w: 12, d: 22 }, // East-North wing
    { x: 24, z: 15, w: 12, d: 22 }, // East-South wing
    { x: -15, z: -23, w: 18, d: 8 }, // North-West gate wing
    { x: 15, z: -23, w: 18, d: 8 }, // North-East gate wing
    { x: -15, z: 23, w: 18, d: 8 }, // South-West gate wing
    { x: 15, z: 23, w: 18, d: 8 }, // South-East gate wing
  ];
  for (const w of wings) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w.w, 6.2, w.d), mats.terracotta);
    wall.position.set(w.x, 3.1, w.z);
    wall.castShadow = true;
    wall.receiveShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w.w + 0.8, 0.7, w.d + 0.8), mats.sandstone);
    roof.position.set(w.x, 6.5, w.z);
    mkt.add(wall, roof);
    colliders.push({
      minX: mx + w.x - w.w * 0.5,
      maxX: mx + w.x + w.w * 0.5,
      minZ: mz + w.z - w.d * 0.5,
      maxZ: mz + w.z + w.d * 0.5,
      label: 'Devaraja Market Wing',
    });
  }

  // Vaulted North & South Bazaar Gateways (walkable beneath!)
  for (const gz of [-24, 24]) {
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(12, 3.2, 4.5), mats.sandstone);
    archTop.position.set(0, 7.6, gz);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(2.2, 3.2, 4), mats.terracotta);
    crown.position.set(0, 10.6, gz);
    crown.rotation.y = Math.PI / 4;
    mkt.add(archTop, crown);
  }

  // Parallel Covered Fruit, Flower & Kumkum/Incense Stalls + Hanging Tarps
  const stallColors = [0xf4a261, 0xe76f51, 0xe9c46a, 0x2a9d8f, 0xd62828, 0xf77f00];
  for (const sx of [-11, 11]) {
    for (let idx = 0; idx < 4; idx++) {
      const sz = -13 + idx * 8.5;
      const table = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.1, 5.2), mats.teak);
      table.position.set(sx, 0.55, sz);
      table.castShadow = true;

      // Colorful produce / marigold / kumkum mounds
      const goods = new THREE.Mesh(
        new THREE.ConeGeometry(0.95, 0.95, 8),
        new THREE.MeshStandardMaterial({ color: stallColors[(idx + (sx > 0 ? 2 : 0)) % stallColors.length], roughness: 0.75 })
      );
      goods.position.set(sx, 1.55, sz - 0.8);

      const goods2 = new THREE.Mesh(
        new THREE.SphereGeometry(0.75, 8, 6),
        new THREE.MeshStandardMaterial({ color: stallColors[(idx + 3) % stallColors.length], roughness: 0.7 })
      );
      goods2.position.set(sx, 1.45, sz + 1.1);

      // Overhead hanging cloth tarp
      const tarp = new THREE.Mesh(
        new THREE.BoxGeometry(5.8, 0.12, 6.4),
        new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? 0xd66824 : 0x28666e, roughness: 0.9 })
      );
      tarp.position.set(sx, 3.85, sz);
      tarp.rotation.z = sx < 0 ? -0.14 : 0.14;
      mkt.add(table, goods, goods2, tarp);
    }
  }

  group.add(mkt);
}
