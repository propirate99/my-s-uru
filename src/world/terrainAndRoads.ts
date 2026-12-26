import * as THREE from 'three';
import { MYSURU_DATA, PARODY_SHOP_SIGNS } from '../data/mysuruData';
import { createSignTexture, type MaterialLibrary } from '../engine/materials';
import type { ColliderBox } from '../types/world';

export interface WorldEnvironmentResult {
  group: THREE.Group;
  colliders: ColliderBox[];
  lampLights: THREE.PointLight[];
  windMaterials: THREE.MeshStandardMaterial[];
  updateWind: (elapsed: number) => void;
}

export function buildTerrainAndRoads(mats: MaterialLibrary): WorldEnvironmentResult {
  const group = new THREE.Group();
  group.name = 'MysuruWorldTerrainAndRoads';
  const colliders: ColliderBox[] = [];
  const lampLights: THREE.PointLight[] = [];
  const windMaterials: THREE.MeshStandardMaterial[] = [];

  // 1. Base Mysuru Earth Terrain
  const groundGeo = new THREE.PlaneGeometry(1400, 1400, 24, 24);
  const ground = new THREE.Mesh(groundGeo, mats.grass);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Heritage central plaza apron around Palace + KR Circle
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(280, 0.08, 250), mats.cobble);
  plaza.position.set(0, 0.02, -30);
  plaza.receiveShadow = true;
  group.add(plaza);

  // 2. Distant Chamundi Hills Silhouette + Gopura Ridge (south-southeast)
  const hillGroup = new THREE.Group();
  hillGroup.position.set(260, 0, 480);
  const ridgeSpecs = [
    { x: 0, z: 0, r: 195, h: 120 },
    { x: -135, z: 25, r: 140, h: 86 },
    { x: 145, z: 18, r: 150, h: 95 },
    { x: 40, z: -42, r: 115, h: 72 },
  ];
  for (const s of ridgeSpecs) {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(s.r, s.h, 9), mats.hillRock);
    hill.position.set(s.x, s.h * 0.45, s.z);
    hill.scale.set(1.2, 1, 0.9);
    hill.receiveShadow = true;
    hillGroup.add(hill);
  }
  // Chamundeshwari Temple Gopura silhouette atop main ridge
  const templeBase = new THREE.Mesh(new THREE.BoxGeometry(24, 14, 18), mats.sandstone);
  templeBase.position.set(0, 108, 0);
  const gopura = new THREE.Mesh(new THREE.ConeGeometry(10, 26, 4), mats.gold);
  gopura.position.set(0, 128, 0);
  gopura.rotation.y = Math.PI / 4;
  hillGroup.add(templeBase, gopura);
  group.add(hillGroup);

  // 3. Road Corridors + Dasara Illumination Arches + Lamp Positions
  const lampPositions: { x: number; z: number; rotY: number }[] = [];
  const dasaraBulbs: THREE.Matrix4[] = [];

  for (const corridor of MYSURU_DATA.road_corridors) {
    for (let i = 0; i < corridor.points.length - 1; i++) {
      const [x1, z1] = corridor.points[i];
      const [x2, z2] = corridor.points[i + 1];
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const angle = Math.atan2(dx, dz);
      const cx = (x1 + x2) / 2;
      const cz = (z1 + z2) / 2;

      // Sidewalk shoulder
      const walk = new THREE.Mesh(new THREE.BoxGeometry(corridor.width + 4.4, 0.1, len + 4), mats.sidewalk);
      walk.position.set(cx, 0.05, cz);
      walk.rotation.y = angle;
      walk.receiveShadow = true;
      group.add(walk);

      // Asphalt surface
      const road = new THREE.Mesh(new THREE.BoxGeometry(corridor.width, 0.14, len + 2), mats.asphalt);
      road.position.set(cx, 0.07, cz);
      road.rotation.y = angle;
      road.receiveShadow = true;
      group.add(road);

      // Lamps & Dasara Arches along corridor
      const nx = Math.cos(angle);
      const nz = -Math.sin(angle);
      const lampStep = 34;
      const count = Math.max(1, Math.floor(len / lampStep));
      for (let k = 0; k <= count; k++) {
        const t = count === 0 ? 0.5 : k / count;
        const px = x1 + dx * t;
        const pz = z1 + dz * t;
        const sideOffset = corridor.width * 0.5 + 1.4;
        lampPositions.push({ x: px + nx * sideOffset, z: pz + nz * sideOffset, rotY: angle });
        lampPositions.push({ x: px - nx * sideOffset, z: pz - nz * sideOffset, rotY: angle + Math.PI });

        if (corridor.dasara_arches && k % 2 === 1 && len > 45) {
          buildDasaraArch(group, mats, px, pz, corridor.width + 2.4, angle, dasaraBulbs);
        }
      }
    }
  }

  // 4. Circles / Roundabouts with Heritage Statues
  for (const circle of MYSURU_DATA.circles) {
    const [cx, cz] = circle.pos;
    const roadRing = new THREE.Mesh(
      new THREE.CylinderGeometry(circle.radius + 7, circle.radius + 7, 0.15, 28),
      mats.asphalt
    );
    roadRing.position.set(cx, 0.08, cz);
    roadRing.receiveShadow = true;
    group.add(roadRing);

    const island = new THREE.Mesh(
      new THREE.CylinderGeometry(circle.radius * 0.55, circle.radius * 0.62, 0.55, 24),
      mats.cobble
    );
    island.position.set(cx, 0.28, cz);
    island.receiveShadow = true;
    group.add(island);

    colliders.push({
      minX: cx - circle.radius * 0.5,
      maxX: cx + circle.radius * 0.5,
      minZ: cz - circle.radius * 0.5,
      maxZ: cz + circle.radius * 0.5,
      label: circle.name,
    });

    if (circle.has_statue) {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.6, 4.2), mats.sandstone);
      plinth.position.set(cx, 2.2, cz);
      plinth.castShadow = true;
      group.add(plinth);

      // Ornate dome pavilion inspired by KR Circle / Hardinge Circle
      for (const sx of [-1.7, 1.7]) {
        for (const sz of [-1.7, 1.7]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.2, 8), mats.pinkMarble);
          col.position.set(cx + sx, 6.1, cz + sz);
          col.castShadow = true;
          group.add(col);
        }
      }
      const statue = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 2.5, 10), mats.brass);
      statue.position.set(cx, 5.2, cz);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(2.6, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6),
        mats.sandstone
      );
      dome.position.set(cx, 8.2, cz);
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.4, 8), mats.gold);
      finial.position.set(cx, 11.1, cz);
      group.add(statue, dome, finial);

      // Circle Dasara bulb ring
      for (let b = 0; b < 16; b++) {
        const a = (b / 16) * Math.PI * 2;
        const m = new THREE.Matrix4().makeTranslation(
          cx + Math.cos(a) * 2.55,
          8.35,
          cz + Math.sin(a) * 2.55
        );
        dasaraBulbs.push(m);
      }
    }
  }

  // 5. GPU-Instanced Street Lamps
  const poleGeo = new THREE.CylinderGeometry(0.12, 0.18, 5.6, 8);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x26292e, metalness: 0.65, roughness: 0.4 });
  const bulbGeo = new THREE.SphereGeometry(0.28, 8, 6);
  const poleInst = new THREE.InstancedMesh(poleGeo, poleMat, lampPositions.length);
  const bulbInst = new THREE.InstancedMesh(bulbGeo, mats.lampBulb, lampPositions.length);
  poleInst.castShadow = false;
  const dummy = new THREE.Object3D();
  lampPositions.forEach((lp, idx) => {
    dummy.position.set(lp.x, 2.8, lp.z);
    dummy.rotation.set(0, lp.rotY, 0);
    dummy.updateMatrix();
    poleInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(lp.x, 5.75, lp.z);
    dummy.updateMatrix();
    bulbInst.setMatrixAt(idx, dummy.matrix);
  });
  group.add(poleInst, bulbInst);

  // Add instanced Dasara Arch bulbs
  if (dasaraBulbs.length > 0) {
    const dBulbGeo = new THREE.SphereGeometry(0.2, 6, 5);
    const dBulbInst = new THREE.InstancedMesh(dBulbGeo, mats.dasaraBulb, dasaraBulbs.length);
    dasaraBulbs.forEach((mat, i) => dBulbInst.setMatrixAt(i, mat));
    group.add(dBulbInst);
  }

  // 6. GPU-Instanced Trees (Gulmohar, Rain Trees, Coconut Palms) with Wind Sway Hook
  const treeSpots = generateTreeSpots();
  const trunkGeo = new THREE.CylinderGeometry(0.28, 0.46, 4.4, 7);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5d442f, roughness: 0.9 });
  const canopyGeo = new THREE.DodecahedronGeometry(2.8, 1);
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x2f6d31, roughness: 0.85 });
  const gulmoharMat = new THREE.MeshStandardMaterial({ color: 0xd94b26, roughness: 0.8 });

  const windUniform = { value: 0 };
  for (const m of [canopyMat, gulmoharMat]) {
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = windUniform;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        `#include <common>\nuniform float uWindTime;`
      );
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float sway = sin(uWindTime * 1.9 + position.x * 0.4 + position.z * 0.4) * 0.14 * max(0.0, position.y + 1.5);
         transformed.x += sway;`
      );
    };
    windMaterials.push(m);
  }

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeSpots.length);
  const greenCanopies = new THREE.InstancedMesh(canopyGeo, canopyMat, Math.ceil(treeSpots.length * 0.75));
  const flameCanopies = new THREE.InstancedMesh(canopyGeo, gulmoharMat, Math.floor(treeSpots.length * 0.25));
  trunks.castShadow = true;
  greenCanopies.castShadow = true;
  flameCanopies.castShadow = true;

  let gIdx = 0;
  let fIdx = 0;
  treeSpots.forEach((t, idx) => {
    dummy.position.set(t.x, 2.2 * t.scale, t.z);
    dummy.scale.set(t.scale, t.scale, t.scale);
    dummy.rotation.set(0, t.rot, 0);
    dummy.updateMatrix();
    trunks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(t.x, 5.1 * t.scale, t.z);
    dummy.scale.set(t.scale * 1.15, t.scale * 0.78, t.scale * 1.15);
    dummy.updateMatrix();
    if (idx % 4 === 0 && fIdx < flameCanopies.count) {
      flameCanopies.setMatrixAt(fIdx++, dummy.matrix);
    } else if (gIdx < greenCanopies.count) {
      greenCanopies.setMatrixAt(gIdx++, dummy.matrix);
    }
  });
  group.add(trunks, greenCanopies, flameCanopies);

  // 7. Stylized Neighborhood City Blocks & Bilingual Parody Shopfronts along Sayyaji Rao / Ashoka Rd
  buildCityBlockDressing(group, mats, colliders);

  return {
    group,
    colliders,
    lampLights,
    windMaterials,
    updateWind(elapsed: number) {
      windUniform.value = elapsed;
    },
  };
}

function buildDasaraArch(
  group: THREE.Group,
  mats: MaterialLibrary,
  x: number,
  z: number,
  span: number,
  roadAngle: number,
  bulbMatrices: THREE.Matrix4[]
): void {
  const arch = new THREE.Group();
  arch.position.set(x, 0, z);
  arch.rotation.y = roadAngle;

  const half = span * 0.52;
  const postGeo = new THREE.BoxGeometry(0.45, 7.6, 0.45);
  const left = new THREE.Mesh(postGeo, mats.gold);
  left.position.set(-half, 3.8, 0);
  const right = new THREE.Mesh(postGeo, mats.gold);
  right.position.set(half, 3.8, 0);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(span + 1.2, 0.6, 0.6), mats.terracotta);
  beam.position.set(0, 7.7, 0);
  const crown = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.0, 4), mats.gold);
  crown.position.set(0, 8.9, 0);
  crown.rotation.y = Math.PI / 4;
  arch.add(left, right, beam, crown);
  group.add(arch);

  // World-space bulb coordinates along cross-beam
  const cos = Math.cos(roadAngle);
  const sin = Math.sin(roadAngle);
  for (let s = -half; s <= half; s += 1.6) {
    const wx = x + s * cos;
    const wz = z - s * sin;
    bulbMatrices.push(new THREE.Matrix4().makeTranslation(wx, 7.35, wz));
  }
}

function buildCityBlockDressing(group: THREE.Group, mats: MaterialLibrary, colliders: ColliderBox[]): void {
  const blocks = [
    { x: -122, z: -125, w: 28, h: 11, d: 24, col: 0xe6cfa8, signIdx: 0 },
    { x: -122, z: -195, w: 26, h: 14, d: 22, col: 0xdca57a, signIdx: 1 },
    { x: -24, z: -245, w: 32, h: 13, d: 24, col: 0xe5d3b5, signIdx: 2 },
    { x: 142, z: -135, w: 30, h: 12, d: 26, col: 0xd8b498, signIdx: 3 },
    { x: 175, z: 32, w: 28, h: 15, d: 24, col: 0xe6c89d, signIdx: 4 },
    { x: -275, z: 115, w: 36, h: 12, d: 28, col: 0xd8c3a5, signIdx: 0 },
    { x: -330, z: -255, w: 40, h: 14, d: 30, col: 0xe0d1bd, signIdx: 3 },
  ];

  blocks.forEach((b) => {
    const mat = new THREE.MeshStandardMaterial({ color: b.col, roughness: 0.78 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), mat);
    mesh.position.set(b.x, b.h * 0.5, b.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);

    // Parapet cornice
    const trim = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.8, 0.8, b.d + 0.8), mats.terracotta);
    trim.position.set(b.x, b.h + 0.3, b.z);
    group.add(trim);

    // Bilingual Kannada+English parody signboard
    const signSpec = PARODY_SHOP_SIGNS[b.signIdx % PARODY_SHOP_SIGNS.length];
    const signMat = new THREE.MeshStandardMaterial({
      map: createSignTexture(signSpec.title, signSpec.kn, signSpec.bg, signSpec.fg),
      roughness: 0.45,
    });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(Math.min(12, b.w * 0.65), 3.2, 0.35), signMat);
    sign.position.set(b.x, 4.4, b.z + b.d * 0.5 + 0.2);
    group.add(sign);

    colliders.push({
      minX: b.x - b.w * 0.5,
      maxX: b.x + b.w * 0.5,
      minZ: b.z - b.d * 0.5,
      maxZ: b.z + b.d * 0.5,
      label: signSpec.title,
    });
  });
}

function generateTreeSpots(): { x: number; z: number; scale: number; rot: number }[] {
  const spots: { x: number; z: number; scale: number; rot: number }[] = [];
  // Trees lining avenues, parks, and lakes
  for (let i = 0; i < 160; i++) {
    const angle = i * 2.39996;
    const rad = 75 + (i % 16) * 26;
    const x = Math.cos(angle) * rad;
    const z = Math.sin(angle) * rad;
    // Skip central palace footprint and main roads
    if (Math.abs(x) < 75 && Math.abs(z) < 62) continue;
    if (Math.abs(x + 58) < 13 || Math.abs(z + 98) < 13 || Math.abs(z - 105) < 13) continue;
    spots.push({ x, z, scale: 0.85 + (i % 5) * 0.14, rot: angle });
  }
  return spots;
}
