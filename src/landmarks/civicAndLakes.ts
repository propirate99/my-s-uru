import * as THREE from 'three';
import { createSignTexture, createStainedGlassTexture, type MaterialLibrary } from '../engine/materials';
import type { AnimatedWaterController } from '../shaders/waterShader';
import type { ColliderBox, DoorPortal } from '../types/world';

export interface Batch2Result {
  group: THREE.Group;
  interiorGroup: THREE.Group;
  colliders: ColliderBox[];
  interiorColliders: Record<string, ColliderBox[]>;
  doors: DoorPortal[];
  interiorLights: THREE.Light[];
  waterMeshes: THREE.Mesh[];
  fountainTips: THREE.Vector3[];
}

const CHURCH_INT_ORIGIN = new THREE.Vector3(-1800, 0, -320);
const JAGANMOHAN_INT_ORIGIN = new THREE.Vector3(-1800, 0, -640);
const MALL_INT_ORIGIN = new THREE.Vector3(-1800, 0, -960);

export function buildLandmarksBatch2(
  mats: MaterialLibrary,
  waterCtrl: AnimatedWaterController
): Batch2Result {
  const group = new THREE.Group();
  group.name = 'LandmarksBatch2';
  const interiorGroup = new THREE.Group();
  interiorGroup.name = 'Batch2Interiors';
  const colliders: ColliderBox[] = [];
  const interiorColliders: Record<string, ColliderBox[]> = {};
  const doors: DoorPortal[] = [];
  const interiorLights: THREE.Light[] = [];
  const waterMeshes: THREE.Mesh[] = [];
  const fountainTips: THREE.Vector3[] = [];

  // 1. St. Philomena's Church [84, -340]
  buildChurch(group, interiorGroup, mats, colliders, interiorColliders, doors, interiorLights, 84, -340);

  // 2. Jaganmohan Palace [-150, -44]
  buildJaganmohanPalace(group, interiorGroup, mats, colliders, interiorColliders, doors, interiorLights, -150, -44);

  // 3. Mall of Mysore [235, 188]
  buildMallOfMysore(group, interiorGroup, mats, colliders, interiorColliders, doors, interiorLights, 235, 188);

  // 4. KSRTC Bus Stand [88, -204] & Mysuru Zoo [315, 118]
  buildKsrtcBusStand(group, mats, colliders, 88, -204);
  buildMysuruZooEntrance(group, mats, colliders, 315, 118);

  // 5. Karanji Lake [425, 86], Kukkarahalli Lake [-360, -105], KRS Dam & Brindavan Gardens [-390, -390]
  buildKaranjiLake(group, mats, waterCtrl, waterMeshes, 425, 86);
  buildKukkarahalliLake(group, mats, waterCtrl, waterMeshes, -360, -105);
  buildKrsAndBrindavan(group, mats, colliders, waterCtrl, waterMeshes, fountainTips, -390, -390);

  return {
    group,
    interiorGroup,
    colliders,
    interiorColliders,
    doors,
    interiorLights,
    waterMeshes,
    fountainTips,
  };
}

function buildChurch(
  group: THREE.Group,
  interiorGroup: THREE.Group,
  mats: MaterialLibrary,
  colliders: ColliderBox[],
  interiorColliders: Record<string, ColliderBox[]>,
  doors: DoorPortal[],
  lights: THREE.Light[],
  cx: number,
  cz: number
): void {
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xc8c0b4, roughness: 0.78 });
  const roofSlate = new THREE.MeshStandardMaterial({ color: 0x3b444f, roughness: 0.65 });
  const ch = new THREE.Group();
  ch.position.set(cx, 0, cz);

  // Main Gothic Nave
  const nave = new THREE.Mesh(new THREE.BoxGeometry(22, 17, 46), stoneMat);
  nave.position.set(0, 8.5, 0);
  nave.castShadow = true;
  nave.receiveShadow = true;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(16.5, 10, 4), roofSlate);
  roof.position.set(0, 21.5, 0);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(0.95, 1, 2.0);
  ch.add(nave, roof);

  // Twin Iconic 175ft-style Spires facing South toward Ashoka Road
  for (const sx of [-7.5, 7.5]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(5.8, 28, 5.8), stoneMat);
    tower.position.set(sx, 14, 21);
    tower.castShadow = true;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(3.2, 20, 8), roofSlate);
    spire.position.set(sx, 38, 21);
    spire.castShadow = true;
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.0, 0.35), mats.gold);
    crossV.position.set(sx, 49, 21);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.35, 0.35), mats.gold);
    crossH.position.set(sx, 49.5, 21);
    ch.add(tower, spire, crossV, crossH);
  }

  // Rose window medallion & entrance portal
  const stained = new THREE.Mesh(
    new THREE.CircleGeometry(3.4, 16),
    new THREE.MeshStandardMaterial({
      map: createStainedGlassTexture(31),
      emissive: new THREE.Color(0xffb74d),
      emissiveIntensity: 0.5,
    })
  );
  stained.position.set(0, 12.5, 23.15);
  const portal = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 5.2, 0.8),
    new THREE.MeshStandardMaterial({ color: 0xffd580, emissive: new THREE.Color(0xff9f1c), emissiveIntensity: 0.75 })
  );
  portal.position.set(0, 2.6, 23.1);
  ch.add(stained, portal);
  group.add(ch);
  colliders.push({ minX: cx - 12, maxX: cx + 12, minZ: cz - 24, maxZ: cz + 24, label: "St. Philomena's Church" });

  // Walk-in Vaulted Nave Interior
  const intId = 'philomena_interior';
  interiorColliders[intId] = [];
  const ox = CHURCH_INT_ORIGIN.x;
  const oz = CHURCH_INT_ORIGIN.z;
  const root = new THREE.Group();
  root.position.set(ox, 0, oz);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.3, 52), mats.granite);
  floor.position.set(0, -0.15, 0);
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(24, 0.4, 52), stoneMat);
  ceil.position.set(0, 16, 0);
  const wL = new THREE.Mesh(new THREE.BoxGeometry(1, 16, 52), stoneMat);
  wL.position.set(-11.5, 8, 0);
  const wR = wL.clone();
  wR.position.x = 11.5;
  const wN = new THREE.Mesh(new THREE.BoxGeometry(24, 16, 1), stoneMat);
  wN.position.set(0, 8, -25.5);
  const wS = wN.clone();
  wS.position.z = 25.5;
  root.add(floor, ceil, wL, wR, wN, wS);

  // Stained glass lancet windows & god-ray light shafts
  const sgTex = createStainedGlassTexture(44);
  const sgMat = new THREE.MeshStandardMaterial({
    map: sgTex,
    emissive: new THREE.Color(0x8bc6ff),
    emissiveMap: sgTex,
    emissiveIntensity: 1.1,
  });
  const shaftMat = new THREE.MeshBasicMaterial({
    color: 0xffdf9e,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  for (let z = -16; z <= 12; z += 7) {
    for (const sx of [-10.9, 10.9]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 6.5), sgMat);
      win.position.set(sx, 8.2, z);
      win.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      root.add(win);
    }
    // Diagonal volumetric dust light shaft
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.4, 12, 10, 1, true), shaftMat);
    shaft.position.set(-5.2, 5.2, z);
    shaft.rotation.z = -0.45;
    root.add(shaft);
  }

  // Pillars & Pews + Altar
  for (let z = -14; z <= 14; z += 7) {
    for (const px of [-6.2, 6.2]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 15.5, 10), stoneMat);
      col.position.set(px, 7.75, z);
      root.add(col);
      interiorColliders[intId].push({ minX: ox + px - 0.6, maxX: ox + px + 0.6, minZ: oz + z - 0.6, maxZ: oz + z + 0.6 });
    }
    const pewL = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.9, 1.0), mats.teak);
    pewL.position.set(-3.4, 0.45, z);
    const pewR = pewL.clone();
    pewR.position.x = 3.4;
    root.add(pewL, pewR);
  }
  const altar = new THREE.Mesh(new THREE.BoxGeometry(6, 1.2, 2.8), mats.pinkMarble);
  altar.position.set(0, 0.6, -21);
  const cross = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.4, 0.35), mats.gold);
  cross.position.set(0, 3.2, -21.5);
  root.add(altar, cross);

  const exitPortal = new THREE.Mesh(
    new THREE.BoxGeometry(4, 4.4, 0.6),
    new THREE.MeshStandardMaterial({ color: 0xffe082, emissive: new THREE.Color(0xffb703), emissiveIntensity: 1.1 })
  );
  exitPortal.position.set(0, 2.2, 24.4);
  root.add(exitPortal);

  interiorColliders[intId].push(
    { minX: ox - 12, maxX: ox - 10.6, minZ: oz - 26, maxZ: oz + 26 },
    { minX: ox + 10.6, maxX: ox + 12, minZ: oz - 26, maxZ: oz + 26 },
    { minX: ox - 12, maxX: ox + 12, minZ: oz - 26, maxZ: oz - 24.6 },
    { minX: ox - 12, maxX: ox + 12, minZ: oz + 24.6, maxZ: oz + 26 }
  );

  for (const lz of [-16, 0, 14]) {
    const l = new THREE.PointLight(0xffcf88, 38, 28, 1.5);
    l.position.set(0, 12, lz);
    root.add(l);
    lights.push(l);
  }

  interiorGroup.add(root);
  doors.push({
    id: 'philomena_door',
    label: "St. Philomena's Vaulted Nave",
    kannada: 'ಸಂತ ಫಿಲೋಮಿನಾ ಚರ್ಚ್',
    outsidePos: new THREE.Vector3(cx, 0, cz + 26),
    insidePos: new THREE.Vector3(ox, 0, oz + 21),
    outsideYaw: 0,
    insideYaw: Math.PI,
    interiorId: intId,
    triggerRadius: 5.0,
  });
}

function buildJaganmohanPalace(
  group: THREE.Group,
  interiorGroup: THREE.Group,
  mats: MaterialLibrary,
  colliders: ColliderBox[],
  interiorColliders: Record<string, ColliderBox[]>,
  doors: DoorPortal[],
  lights: THREE.Light[],
  jx: number,
  jz: number
): void {
  const jg = new THREE.Group();
  jg.position.set(jx, 0, jz);
  const body = new THREE.Mesh(new THREE.BoxGeometry(44, 13, 34), mats.plasterWhite);
  body.position.y = 6.5;
  body.castShadow = true;
  body.receiveShadow = true;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(46, 1.4, 36), mats.terracotta);
  roof.position.y = 13.7;
  const portico = new THREE.Mesh(new THREE.BoxGeometry(14, 9.5, 6), mats.sandstone);
  portico.position.set(22, 4.75, 0);
  const portal = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 4.5, 5),
    new THREE.MeshStandardMaterial({ color: 0xffe082, emissive: new THREE.Color(0xff9f1c), emissiveIntensity: 0.7 })
  );
  portal.position.set(25.1, 2.25, 0);
  jg.add(body, roof, portico, portal);
  group.add(jg);
  colliders.push({ minX: jx - 23, maxX: jx + 25.5, minZ: jz - 18, maxZ: jz + 18, label: 'Jaganmohan Palace' });

  const intId = 'jaganmohan_interior';
  interiorColliders[intId] = [];
  const ox = JAGANMOHAN_INT_ORIGIN.x;
  const oz = JAGANMOHAN_INT_ORIGIN.z;
  const root = new THREE.Group();
  root.position.set(ox, 0, oz);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(36, 0.3, 28), mats.granite);
  floor.position.y = -0.15;
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(36, 0.4, 28), mats.teak);
  ceil.position.y = 11;
  const wN = new THREE.Mesh(new THREE.BoxGeometry(36, 11, 1), mats.plasterWhite);
  wN.position.set(0, 5.5, -13.5);
  const wS = wN.clone();
  wS.position.z = 13.5;
  const wW = new THREE.Mesh(new THREE.BoxGeometry(1, 11, 28), mats.plasterWhite);
  wW.position.set(-17.5, 5.5, 0);
  const wE = wW.clone();
  wE.position.x = 17.5;
  root.add(floor, ceil, wN, wS, wW, wE);

  // Grand staircase & framed art panels
  for (let s = 0; s < 6; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 7), mats.teak);
    step.position.set(-11 + s * 1.1, 0.22 + s * 0.45, 0);
    root.add(step);
  }
  const artColors = [0xd48b45, 0x2f6c80, 0x99422e, 0x5c7d48, 0xb88f38];
  [-10, -2, 6, 12].forEach((ax, i) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.8, 0.25), mats.gold);
    frame.position.set(ax, 4.4, -12.8);
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(2.8, 3.2),
      new THREE.MeshStandardMaterial({ color: artColors[i % artColors.length], roughness: 0.45 })
    );
    art.position.set(ax, 4.4, -12.64);
    root.add(frame, art);
  });
  const exitPortal = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 4.2, 4.2),
    new THREE.MeshStandardMaterial({ color: 0xffe082, emissive: new THREE.Color(0xffb703), emissiveIntensity: 1.1 })
  );
  exitPortal.position.set(16.6, 2.1, 0);
  root.add(exitPortal);

  interiorColliders[intId].push(
    { minX: ox - 18, maxX: ox + 18, minZ: oz - 14, maxZ: oz - 12.8 },
    { minX: ox - 18, maxX: ox + 18, minZ: oz + 12.8, maxZ: oz + 14 },
    { minX: ox - 18, maxX: ox - 16.8, minZ: oz - 14, maxZ: oz + 14 },
    { minX: ox + 16.8, maxX: ox + 18, minZ: oz - 14, maxZ: oz + 14 }
  );
  for (const lx of [-8, 8]) {
    const l = new THREE.PointLight(0xffd28d, 36, 26, 1.5);
    l.position.set(lx, 9, 0);
    root.add(l);
    lights.push(l);
  }
  interiorGroup.add(root);
  doors.push({
    id: 'jaganmohan_door',
    label: 'Jaganmohan Art Gallery',
    kannada: 'ಜಗನ್ಮೋಹನ ಕಲಾ ಗ್ಯಾಲರಿ',
    outsidePos: new THREE.Vector3(jx + 28, 0, jz),
    insidePos: new THREE.Vector3(ox + 13, 0, oz),
    outsideYaw: Math.PI * 0.5,
    insideYaw: -Math.PI * 0.5,
    interiorId: intId,
    triggerRadius: 5.0,
  });
}

function buildMallOfMysore(
  group: THREE.Group,
  interiorGroup: THREE.Group,
  mats: MaterialLibrary,
  colliders: ColliderBox[],
  interiorColliders: Record<string, ColliderBox[]>,
  doors: DoorPortal[],
  lights: THREE.Light[],
  mx: number,
  mz: number
): void {
  const mall = new THREE.Group();
  mall.position.set(mx, 0, mz);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x6ba7c9,
    roughness: 0.12,
    metalness: 0.25,
    clearcoat: 0.9,
  });
  const main = new THREE.Mesh(new THREE.BoxGeometry(64, 16, 46), mats.sandstone);
  main.position.y = 8;
  main.castShadow = true;
  main.receiveShadow = true;
  const facadeGlass = new THREE.Mesh(new THREE.BoxGeometry(28, 12, 1.2), glassMat);
  facadeGlass.position.set(0, 7.5, -23.1);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(18, 3.2, 0.4),
    new THREE.MeshStandardMaterial({
      map: createSignTexture('MALL OF MYSORE', 'ಮಾಲ್ ಆಫ್ ಮೈಸೂರು', '#1f3652', '#f6c84c'),
      roughness: 0.35,
    })
  );
  sign.position.set(0, 14.5, -23.5);
  const portal = new THREE.Mesh(
    new THREE.BoxGeometry(6, 4.4, 0.8),
    new THREE.MeshStandardMaterial({ color: 0x80e5ff, emissive: new THREE.Color(0x28b8e5), emissiveIntensity: 0.75 })
  );
  portal.position.set(0, 2.2, -23.3);
  mall.add(main, facadeGlass, sign, portal);
  group.add(mall);
  colliders.push({ minX: mx - 32.5, maxX: mx + 32.5, minZ: mz - 23.8, maxZ: mz + 23.8, label: 'Mall of Mysore' });

  const intId = 'mall_interior';
  interiorColliders[intId] = [];
  const ox = MALL_INT_ORIGIN.x;
  const oz = MALL_INT_ORIGIN.z;
  const root = new THREE.Group();
  root.position.set(ox, 0, oz);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(48, 0.3, 38), mats.granite);
  floor.position.y = -0.15;
  const skylight = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.3, 24),
    new THREE.MeshStandardMaterial({ color: 0xb7e4f7, emissive: new THREE.Color(0x90d5f5), emissiveIntensity: 0.5 })
  );
  skylight.position.y = 16;
  root.add(floor, skylight);

  // Atrium perimeter walls + Level 2 balcony galleries & escalator ramp
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf4eee6, roughness: 0.55 });
  const wN = new THREE.Mesh(new THREE.BoxGeometry(48, 16, 1), wallMat);
  wN.position.set(0, 8, -18.5);
  const wS = wN.clone();
  wS.position.z = 18.5;
  const wW = new THREE.Mesh(new THREE.BoxGeometry(1, 16, 38), wallMat);
  wW.position.set(-23.5, 8, 0);
  const wE = wW.clone();
  wE.position.x = 23.5;
  root.add(wN, wS, wW, wE);

  for (const bz of [-13.5, 13.5]) {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(44, 0.6, 8), mats.sandstone);
    deck.position.set(0, 6.4, bz);
    root.add(deck);
  }
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 3.2), mats.brass);
  ramp.position.set(-8, 3.2, 0);
  ramp.rotation.z = 0.42;
  root.add(ramp);

  const exitPortal = new THREE.Mesh(
    new THREE.BoxGeometry(5, 4.4, 0.6),
    new THREE.MeshStandardMaterial({ color: 0x80e5ff, emissive: new THREE.Color(0x28b8e5), emissiveIntensity: 1.0 })
  );
  exitPortal.position.set(0, 2.2, -17.6);
  root.add(exitPortal);

  interiorColliders[intId].push(
    { minX: ox - 24, maxX: ox + 24, minZ: oz - 19, maxZ: oz - 17.8 },
    { minX: ox - 24, maxX: ox + 24, minZ: oz + 17.8, maxZ: oz + 19 },
    { minX: ox - 24, maxX: ox - 22.8, minZ: oz - 19, maxZ: oz + 19 },
    { minX: ox + 22.8, maxX: ox + 24, minZ: oz - 19, maxZ: oz + 19 }
  );
  for (const lx of [-10, 10]) {
    const l = new THREE.PointLight(0xffffff, 42, 34, 1.4);
    l.position.set(lx, 13, 0);
    root.add(l);
    lights.push(l);
  }
  interiorGroup.add(root);
  doors.push({
    id: 'mall_door',
    label: 'Mall of Mysore Atrium',
    kannada: 'ಮಾಲ್ ಆಫ್ ಮೈಸೂರು ಒಳಾಂಗಣ',
    outsidePos: new THREE.Vector3(mx, 0, mz - 26),
    insidePos: new THREE.Vector3(ox, 0, oz - 14),
    outsideYaw: Math.PI,
    insideYaw: 0,
    interiorId: intId,
    triggerRadius: 5.5,
  });
}

function buildKsrtcBusStand(
  group: THREE.Group,
  mats: MaterialLibrary,
  colliders: ColliderBox[],
  bx: number,
  bz: number
): void {
  const busStand = new THREE.Group();
  busStand.position.set(bx, 0, bz);
  const apron = new THREE.Mesh(new THREE.BoxGeometry(66, 0.16, 42), mats.cobble);
  apron.position.y = 0.08;
  apron.receiveShadow = true;
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(52, 1.2, 16), mats.terracotta);
  canopy.position.set(0, 7.6, -10);
  canopy.castShadow = true;
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(22, 3.0, 0.4),
    new THREE.MeshStandardMaterial({
      map: createSignTexture('KSRTC MYSURU TERMINAL', 'ಕೆ.ಎಸ್.ಆರ್.ಟಿ.ಸಿ. ನಿಲ್ದಾಣ', '#9b2c1d', '#fff6e1'),
      roughness: 0.4,
    })
  );
  sign.position.set(0, 9.8, -2);
  busStand.add(apron, canopy, sign);
  for (let x = -22; x <= 22; x += 11) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 7.6, 8), mats.sandstone);
    col.position.set(x, 3.8, -10);
    busStand.add(col);
  }
  group.add(busStand);
  colliders.push({ minX: bx - 26, maxX: bx + 26, minZ: bz - 18, maxZ: bz - 2, label: 'KSRTC Bus Stand' });
}

function buildMysuruZooEntrance(
  group: THREE.Group,
  mats: MaterialLibrary,
  colliders: ColliderBox[],
  zx: number,
  zz: number
): void {
  const zoo = new THREE.Group();
  zoo.position.set(zx, 0, zz);
  const gateL = new THREE.Mesh(new THREE.BoxGeometry(4, 9, 4), mats.sandstone);
  gateL.position.set(-9, 4.5, 0);
  gateL.castShadow = true;
  const gateR = gateL.clone();
  gateR.position.x = 9;
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(24, 3.2, 4.4), mats.terracotta);
  archBeam.position.set(0, 9.5, 0);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(16, 2.6, 0.4),
    new THREE.MeshStandardMaterial({
      map: createSignTexture('MYSURU ZOO', 'ಶ್ರೀ ಚಾಮರಾಜೇಂದ್ರ ಮೃಗಾಲಯ', '#1e5b4f', '#f8e08e'),
      roughness: 0.45,
    })
  );
  sign.position.set(0, 9.5, -2.4);
  const enclosure = new THREE.Mesh(new THREE.BoxGeometry(72, 4.5, 62), mats.grass);
  enclosure.position.set(0, 2.25, 36);
  zoo.add(gateL, gateR, archBeam, sign, enclosure);
  group.add(zoo);
  colliders.push({ minX: zx - 36, maxX: zx + 36, minZ: zz + 5, maxZ: zz + 67, label: 'Mysuru Zoo' });
}

function buildKaranjiLake(
  group: THREE.Group,
  mats: MaterialLibrary,
  waterCtrl: AnimatedWaterController,
  waterMeshes: THREE.Mesh[],
  lx: number,
  lz: number
): void {
  const lake = new THREE.Group();
  lake.position.set(lx, 0, lz);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(148, 0.25, 118), mats.sidewalk);
  rim.position.y = 0.05;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(138, 108, 28, 22), waterCtrl.material);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.34;
  waterMeshes.push(water);

  // Wooden boating pier & boardwalk
  const pier = new THREE.Mesh(new THREE.BoxGeometry(6, 0.35, 34), mats.teak);
  pier.position.set(-48, 0.72, -32);
  lake.add(rim, water, pier);
  group.add(lake);
}

function buildKukkarahalliLake(
  group: THREE.Group,
  mats: MaterialLibrary,
  waterCtrl: AnimatedWaterController,
  waterMeshes: THREE.Mesh[],
  kx: number,
  kz: number
): void {
  const lake = new THREE.Group();
  lake.position.set(kx, 0, kz);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(142, 0.25, 112), mats.sidewalk);
  rim.position.y = 0.05;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(132, 102, 24, 20), waterCtrl.material);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.34;
  waterMeshes.push(water);
  lake.add(rim, water);
  group.add(lake);
}

function buildKrsAndBrindavan(
  group: THREE.Group,
  mats: MaterialLibrary,
  colliders: ColliderBox[],
  waterCtrl: AnimatedWaterController,
  waterMeshes: THREE.Mesh[],
  fountainTips: THREE.Vector3[],
  kx: number,
  kz: number
): void {
  const krs = new THREE.Group();
  krs.position.set(kx, 0, kz);

  // Massive KRS Masonry Dam Wall separating reservoir (NW) & Brindavan Gardens (SE)
  const damWall = new THREE.Mesh(new THREE.BoxGeometry(185, 18, 12), mats.sandstone);
  damWall.position.set(0, 9, -24);
  damWall.rotation.y = Math.PI * 0.25;
  damWall.castShadow = true;
  damWall.receiveShadow = true;
  krs.add(damWall);
  colliders.push({ minX: kx - 70, maxX: kx + 70, minZ: kz - 60, maxZ: kz - 8, label: 'KRS Dam Wall' });

  // Elevated Reservoir Water behind Dam
  const reservoir = new THREE.Mesh(new THREE.PlaneGeometry(170, 120, 32, 24), waterCtrl.material);
  reservoir.rotation.x = -Math.PI / 2;
  reservoir.position.set(-28, 12.2, -62);
  waterMeshes.push(reservoir);
  krs.add(reservoir);

  // Terraced Brindavan Gardens & Symmetrical Illuminated Fountain Pools
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(140, 0.5, 90), mats.grass);
  terrace.position.set(22, 0.25, 36);
  const path = new THREE.Mesh(new THREE.BoxGeometry(12, 0.58, 88), mats.cobble);
  path.position.set(22, 0.29, 36);
  krs.add(terrace, path);

  for (const fx of [4, 40]) {
    for (const fz of [20, 52]) {
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 0.9, 18), mats.pinkMarble);
      basin.position.set(fx, 0.55, fz);
      const pool = new THREE.Mesh(new THREE.CircleGeometry(6.5, 18), waterCtrl.material);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(fx, 1.02, fz);
      waterMeshes.push(pool);
      krs.add(basin, pool);
      fountainTips.push(new THREE.Vector3(kx + fx, 1.3, kz + fz));
    }
  }

  group.add(krs);
}
