import * as THREE from 'three';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context');
  }
  return [canvas, ctx];
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1, srgb = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createNoiseBumpTexture(seed: number, contrast = 32): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(128, 128);
  const img = ctx.createImageData(128, 128);
  const rand = seededRand(seed);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.max(0, Math.min(255, Math.floor(128 + (rand() - 0.5) * contrast * 2)));
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return makeTexture(canvas, 4, 4, false);
}

function createSandstoneTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#e7c99f';
  ctx.fillRect(0, 0, 256, 256);
  const rand = seededRand(42);
  // Subtle stone masonry courses + weathering
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? 'rgba(170,122,74,0.16)' : 'rgba(255,244,222,0.14)';
    ctx.fillRect(0, y, 256, 30);
    ctx.fillStyle = 'rgba(110,75,45,0.22)';
    ctx.fillRect(0, y + 30, 256, 2);
    const offset = (y / 32) % 2 === 0 ? 0 : 32;
    for (let x = offset; x < 256; x += 64) {
      ctx.fillRect(x, y, 2, 30);
    }
  }
  for (let i = 0; i < 650; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 1 + rand() * 2.5;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(120,85,55,0.09)' : 'rgba(255,250,235,0.08)';
    ctx.fillRect(x, y, r, r);
  }
  return makeTexture(canvas, 3, 2, true);
}

function createAsphaltTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#2d3138';
  ctx.fillRect(0, 0, 256, 256);
  const rand = seededRand(101);
  for (let i = 0; i < 2400; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const shade = Math.floor(34 + rand() * 34);
    ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 5})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // Subtle road centerline dashes
  ctx.fillStyle = 'rgba(246, 214, 110, 0.72)';
  ctx.fillRect(124, 14, 8, 92);
  ctx.fillRect(124, 142, 8, 92);
  return makeTexture(canvas, 1, 8, true);
}

function createCobbleTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#736559';
  ctx.fillRect(0, 0, 256, 256);
  const rand = seededRand(77);
  for (let row = 0; row < 16; row++) {
    const y = row * 16;
    const shift = (row % 2) * 12;
    for (let col = -1; col < 12; col++) {
      const x = col * 24 + shift;
      const g = Math.floor(116 + rand() * 44);
      ctx.fillStyle = `rgb(${g + 12},${g + 4},${g - 6})`;
      ctx.fillRect(x + 2, y + 2, 20, 12);
    }
  }
  return makeTexture(canvas, 6, 6, true);
}

function createGraniteCheckeredTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const even = (x + y) % 2 === 0;
      ctx.fillStyle = even ? '#d9cbb7' : '#8b6a52';
      ctx.fillRect(x * 32, y * 32, 32, 32);
    }
  }
  return makeTexture(canvas, 4, 4, true);
}

export function createSignTexture(title: string, kannada: string, bg: string, fg: string): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 160);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px "Noto Sans Kannada", "Kohinoor Kannada", sans-serif';
  ctx.fillText(kannada, 256, 66);
  ctx.font = '800 30px system-ui, -apple-system, sans-serif';
  ctx.fillText(title, 256, 118);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStainedGlassTexture(seed = 9): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 512);
  const palette = ['#2a6fb8', '#d9483b', '#f2b830', '#2b9c6e', '#7e48b8'];
  const rand = seededRand(seed);
  ctx.fillStyle = '#18181f';
  ctx.fillRect(0, 0, 256, 512);
  for (let y = 16; y < 496; y += 32) {
    for (let x = 16; x < 240; x += 32) {
      ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
      ctx.fillRect(x, y, 26, 26);
    }
  }
  // Peacock / rose medallion top
  ctx.beginPath();
  ctx.arc(128, 112, 68, 0, Math.PI * 2);
  ctx.fillStyle = '#f2b830';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(128, 112, 40, 0, Math.PI * 2);
  ctx.fillStyle = '#1e7fb8';
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface MaterialLibrary {
  sandstone: THREE.MeshStandardMaterial;
  pinkMarble: THREE.MeshStandardMaterial;
  terracotta: THREE.MeshStandardMaterial;
  granite: THREE.MeshPhysicalMaterial;
  gold: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  teak: THREE.MeshPhysicalMaterial;
  asphalt: THREE.MeshPhysicalMaterial;
  cobble: THREE.MeshPhysicalMaterial;
  sidewalk: THREE.MeshStandardMaterial;
  plasterWhite: THREE.MeshStandardMaterial;
  grass: THREE.MeshStandardMaterial;
  hillRock: THREE.MeshStandardMaterial;
  dasaraBulb: THREE.MeshStandardMaterial;
  lampBulb: THREE.MeshStandardMaterial;
  setRainWetness: (raining: boolean) => void;
  setDasaraEmissive: (enabled: boolean, nightBlend: number) => void;
}

export function createMaterialLibrary(): MaterialLibrary {
  const bump = createNoiseBumpTexture(17, 28);
  const sandstoneTex = createSandstoneTexture();
  const asphaltTex = createAsphaltTexture();
  const cobbleTex = createCobbleTexture();
  const graniteTex = createGraniteCheckeredTexture();

  const sandstone = new THREE.MeshStandardMaterial({
    map: sandstoneTex,
    bumpMap: bump,
    bumpScale: 0.08,
    roughness: 0.78,
    metalness: 0.04,
  });

  const pinkMarble = new THREE.MeshStandardMaterial({
    color: 0xd98f79,
    bumpMap: bump,
    bumpScale: 0.05,
    roughness: 0.52,
    metalness: 0.06,
  });

  const terracotta = new THREE.MeshStandardMaterial({
    color: 0xb65436,
    bumpMap: bump,
    bumpScale: 0.09,
    roughness: 0.74,
    metalness: 0.05,
  });

  const granite = new THREE.MeshPhysicalMaterial({
    map: graniteTex,
    roughness: 0.28,
    metalness: 0.08,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
  });

  const gold = new THREE.MeshStandardMaterial({
    color: 0xf0be43,
    roughness: 0.24,
    metalness: 0.88,
  });

  const brass = new THREE.MeshStandardMaterial({
    color: 0xd49d3a,
    roughness: 0.34,
    metalness: 0.82,
  });

  const teak = new THREE.MeshPhysicalMaterial({
    color: 0x5c371d,
    bumpMap: bump,
    bumpScale: 0.05,
    roughness: 0.42,
    clearcoat: 0.45,
    clearcoatRoughness: 0.3,
  });

  const asphalt = new THREE.MeshPhysicalMaterial({
    map: asphaltTex,
    bumpMap: bump,
    bumpScale: 0.04,
    roughness: 0.86,
    metalness: 0.04,
    clearcoat: 0.05,
    clearcoatRoughness: 0.6,
  });

  const cobble = new THREE.MeshPhysicalMaterial({
    map: cobbleTex,
    bumpMap: bump,
    bumpScale: 0.1,
    roughness: 0.84,
    metalness: 0.04,
    clearcoat: 0.08,
  });

  const sidewalk = new THREE.MeshStandardMaterial({
    color: 0xb9aa96,
    bumpMap: bump,
    bumpScale: 0.05,
    roughness: 0.85,
  });

  const plasterWhite = new THREE.MeshStandardMaterial({
    color: 0xf0e8d7,
    bumpMap: bump,
    bumpScale: 0.03,
    roughness: 0.72,
  });

  const grass = new THREE.MeshStandardMaterial({
    color: 0x4b7d42,
    bumpMap: bump,
    bumpScale: 0.12,
    roughness: 0.92,
  });

  const hillRock = new THREE.MeshStandardMaterial({
    color: 0x5f6b47,
    bumpMap: bump,
    bumpScale: 0.25,
    roughness: 0.94,
  });

  const dasaraBulb = new THREE.MeshStandardMaterial({
    color: 0xffd770,
    emissive: new THREE.Color(0xffaa2b),
    emissiveIntensity: 0.1,
    roughness: 0.3,
  });

  const lampBulb = new THREE.MeshStandardMaterial({
    color: 0xfff0c4,
    emissive: new THREE.Color(0xffbb44),
    emissiveIntensity: 0.2,
    roughness: 0.25,
  });

  return {
    sandstone,
    pinkMarble,
    terracotta,
    granite,
    gold,
    brass,
    teak,
    asphalt,
    cobble,
    sidewalk,
    plasterWhite,
    grass,
    hillRock,
    dasaraBulb,
    lampBulb,
    setRainWetness(raining: boolean) {
      asphalt.roughness = raining ? 0.24 : 0.86;
      asphalt.clearcoat = raining ? 0.85 : 0.05;
      asphalt.clearcoatRoughness = raining ? 0.12 : 0.6;
      asphalt.color.setHex(raining ? 0x9aa2ad : 0xffffff);

      cobble.roughness = raining ? 0.28 : 0.84;
      cobble.clearcoat = raining ? 0.78 : 0.08;
      cobble.color.setHex(raining ? 0xb4b8be : 0xffffff);
    },
    setDasaraEmissive(enabled: boolean, nightBlend: number) {
      dasaraBulb.emissiveIntensity = enabled ? 2.6 : nightBlend > 0.35 ? 0.45 : 0.05;
      lampBulb.emissiveIntensity = enabled ? 2.0 : 0.2 + nightBlend * 1.4;
    },
  };
}
