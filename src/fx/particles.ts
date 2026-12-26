import * as THREE from 'three';
import type { GraphicsQuality } from '../types/world';

export interface ParticleSystemManager {
  group: THREE.Group;
  triggerPetalBurst: (x: number, z: number) => void;
  update: (dt: number, focusPos: THREE.Vector3, raining: boolean, quality: GraphicsQuality) => void;
}

export function createParticleSystems(fountainTips: THREE.Vector3[]): ParticleSystemManager {
  const group = new THREE.Group();
  group.name = 'GpuParticles';

  // 1. Falling Marigold / Jasmine Flower Petals around Mysuru Palace & Devaraja Market
  const petalCount = 260;
  const petalGeo = new THREE.BufferGeometry();
  const petalPos = new Float32Array(petalCount * 3);
  const petalVel = new Float32Array(petalCount * 3);
  for (let i = 0; i < petalCount; i++) {
    const aroundMarket = i % 3 === 0;
    const cx = aroundMarket ? -86 : 0;
    const cz = aroundMarket ? -158 : 0;
    petalPos[i * 3] = cx + (Math.random() - 0.5) * 95;
    petalPos[i * 3 + 1] = 2 + Math.random() * 18;
    petalPos[i * 3 + 2] = cz + (Math.random() - 0.5) * 95;
    petalVel[i * 3] = (Math.random() - 0.5) * 1.4;
    petalVel[i * 3 + 1] = -(0.9 + Math.random() * 1.1);
    petalVel[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
  }
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPos, 3));
  const petalPoints = new THREE.Points(
    petalGeo,
    new THREE.PointsMaterial({ color: 0xf7a428, size: 0.42, transparent: true, opacity: 0.88 })
  );
  group.add(petalPoints);

  // 2. Brindavan Fountain Spray Particles
  const sprayPerFountain = 45;
  const sprayCount = Math.max(1, fountainTips.length) * sprayPerFountain;
  const sprayGeo = new THREE.BufferGeometry();
  const sprayPos = new Float32Array(sprayCount * 3);
  const sprayVel = new Float32Array(sprayCount * 3);
  const resetSpray = (i: number) => {
    const tip = fountainTips[i % Math.max(1, fountainTips.length)] ?? new THREE.Vector3(-390, 1.3, -360);
    sprayPos[i * 3] = tip.x + (Math.random() - 0.5) * 1.2;
    sprayPos[i * 3 + 1] = tip.y;
    sprayPos[i * 3 + 2] = tip.z + (Math.random() - 0.5) * 1.2;
    const angle = Math.random() * Math.PI * 2;
    const spread = 1.2 + Math.random() * 1.8;
    sprayVel[i * 3] = Math.cos(angle) * spread;
    sprayVel[i * 3 + 1] = 6.5 + Math.random() * 4.5;
    sprayVel[i * 3 + 2] = Math.sin(angle) * spread;
  };
  for (let i = 0; i < sprayCount; i++) resetSpray(i);
  sprayGeo.setAttribute('position', new THREE.BufferAttribute(sprayPos, 3));
  const sprayPoints = new THREE.Points(
    sprayGeo,
    new THREE.PointsMaterial({ color: 0xd9f5ff, size: 0.38, transparent: true, opacity: 0.78 })
  );
  group.add(sprayPoints);

  // 3. Food-Cart & Temple Rising Smoke
  const smokeOrigins = [
    new THREE.Vector3(-76, 1.4, -142),
    new THREE.Vector3(-120, 1.4, -125),
    new THREE.Vector3(38, 1.4, -10),
  ];
  const smokeCount = 90;
  const smokeGeo = new THREE.BufferGeometry();
  const smokePos = new Float32Array(smokeCount * 3);
  const resetSmoke = (i: number) => {
    const o = smokeOrigins[i % smokeOrigins.length];
    smokePos[i * 3] = o.x + (Math.random() - 0.5) * 1.0;
    smokePos[i * 3 + 1] = o.y + Math.random() * 6;
    smokePos[i * 3 + 2] = o.z + (Math.random() - 0.5) * 1.0;
  };
  for (let i = 0; i < smokeCount; i++) resetSmoke(i);
  smokeGeo.setAttribute('position', new THREE.BufferAttribute(smokePos, 3));
  const smokePoints = new THREE.Points(
    smokeGeo,
    new THREE.PointsMaterial({ color: 0xe6e2dc, size: 0.95, transparent: true, opacity: 0.25 })
  );
  group.add(smokePoints);

  // 4. Monsoon Rain Streaks (follows active camera/player)
  const rainCount = 900;
  const rainGeo = new THREE.BufferGeometry();
  const rainPos = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainPos[i * 3] = (Math.random() - 0.5) * 90;
    rainPos[i * 3 + 1] = Math.random() * 38;
    rainPos[i * 3 + 2] = (Math.random() - 0.5) * 90;
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainPoints = new THREE.Points(
    rainGeo,
    new THREE.PointsMaterial({ color: 0xb7d9f7, size: 0.26, transparent: true, opacity: 0.65 })
  );
  rainPoints.visible = false;
  group.add(rainPoints);

  return {
    group,
    triggerPetalBurst(x: number, z: number) {
      for (let i = 0; i < 60; i++) {
        petalPos[i * 3] = x + (Math.random() - 0.5) * 10;
        petalPos[i * 3 + 1] = 3 + Math.random() * 6;
        petalPos[i * 3 + 2] = z + (Math.random() - 0.5) * 10;
      }
      petalGeo.attributes.position.needsUpdate = true;
    },
    update(dt: number, focusPos: THREE.Vector3, raining: boolean, quality: GraphicsQuality) {
      const cDt = Math.min(dt, 0.05);
      const stride = quality === 'low' ? 3 : quality === 'medium' ? 2 : 1;

      // Update Petals
      for (let i = 0; i < petalCount; i += stride) {
        petalPos[i * 3] += petalVel[i * 3] * cDt + Math.sin(petalPos[i * 3 + 1]) * 0.4 * cDt;
        petalPos[i * 3 + 1] += petalVel[i * 3 + 1] * cDt;
        petalPos[i * 3 + 2] += petalVel[i * 3 + 2] * cDt;
        if (petalPos[i * 3 + 1] < 0.15) {
          petalPos[i * 3 + 1] = 16 + Math.random() * 6;
        }
      }
      petalGeo.attributes.position.needsUpdate = true;

      // Update Brindavan Fountain Spray
      if (fountainTips.length > 0) {
        for (let i = 0; i < sprayCount; i += stride) {
          sprayPos[i * 3] += sprayVel[i * 3] * cDt;
          sprayPos[i * 3 + 1] += sprayVel[i * 3 + 1] * cDt;
          sprayPos[i * 3 + 2] += sprayVel[i * 3 + 2] * cDt;
          sprayVel[i * 3 + 1] -= 9.8 * cDt;
          if (sprayPos[i * 3 + 1] < 1.0) resetSpray(i);
        }
        sprayGeo.attributes.position.needsUpdate = true;
      }

      // Update Smoke
      for (let i = 0; i < smokeCount; i += stride) {
        smokePos[i * 3 + 1] += 1.45 * cDt;
        smokePos[i * 3] += 0.35 * cDt;
        if (smokePos[i * 3 + 1] > 11) resetSmoke(i);
      }
      smokeGeo.attributes.position.needsUpdate = true;

      // Update Rain
      rainPoints.visible = raining;
      if (raining) {
        for (let i = 0; i < rainCount; i += stride) {
          rainPos[i * 3 + 1] -= 34 * cDt;
          if (rainPos[i * 3 + 1] < 0) {
            rainPos[i * 3] = focusPos.x + (Math.random() - 0.5) * 90;
            rainPos[i * 3 + 1] = 36;
            rainPos[i * 3 + 2] = focusPos.z + (Math.random() - 0.5) * 90;
          }
        }
        rainGeo.attributes.position.needsUpdate = true;
      }
    },
  };
}
