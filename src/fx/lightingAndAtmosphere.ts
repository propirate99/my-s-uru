import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import type { MaterialLibrary } from '../engine/materials';
import type { GraphicsQuality, LightingMode } from '../types/world';

const VignetteGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uVignette: { value: 0.32 },
    uWarmth: { value: 0.06 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uVignette;
    uniform float uWarmth;
    varying vec2 vUv;
    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 col = tex.rgb;
      // Subtle warm golden highlights & cool shadow contrast
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      col.r += uWarmth * smoothstep(0.45, 1.0, lum);
      col.b += uWarmth * 0.65 * (1.0 - smoothstep(0.0, 0.45, lum));
      float d = distance(vUv, vec2(0.5));
      float vig = smoothstep(0.88, 0.25, d * (1.0 + uVignette));
      col *= mix(1.0 - uVignette * 0.75, 1.0, vig);
      gl_FragColor = vec4(col, tex.a);
    }
  `,
};

export interface LightingRig {
  mode: LightingMode;
  raining: boolean;
  quality: GraphicsQuality;
  sun: THREE.DirectionalLight;
  hemi: THREE.HemisphereLight;
  dasaraLights: THREE.PointLight[];
  setMode: (mode: LightingMode) => void;
  setRaining: (rain: boolean) => void;
  setQuality: (q: GraphicsQuality) => void;
  resize: (w: number, h: number) => void;
  render: (insideInterior: boolean) => void;
}

export function createLightingAndPost(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  mats: MaterialLibrary
): LightingRig {
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.06;

  const hemi = new THREE.HemisphereLight(0xfff4de, 0x5c6852, 0.85);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff1d6, 2.2);
  sun.position.set(160, 210, -110);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 20;
  sun.shadow.camera.far = 750;
  const d = 220;
  sun.shadow.camera.left = -d;
  sun.shadow.camera.right = d;
  sun.shadow.camera.top = d;
  sun.shadow.camera.bottom = -d;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  // Warm 2700K Dasara Fill Lights at Palace, KR Circle, Clock Tower & Brindavan Gardens
  const dasaraSpecs: [number, number, number, number][] = [
    [0, 18, 0, 180],
    [40, 12, 0, 120],
    [-58, 12, -98, 110],
    [28, 20, -132, 110],
    [84, 24, -340, 100],
    [-368, 8, -354, 120],
  ];
  const dasaraLights = dasaraSpecs.map(([x, y, z, dist]) => {
    const l = new THREE.PointLight(0xffb44c, 0, dist, 1.4);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  });

  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.42,
    0.55,
    0.84
  );
  const gradePass = new ShaderPass(VignetteGradeShader);
  const outputPass = new OutputPass();

  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(gradePass);
  composer.addPass(outputPass);

  const rig: LightingRig = {
    mode: 'day',
    raining: false,
    quality: 'high',
    sun,
    hemi,
    dasaraLights,
    setMode(mode: LightingMode) {
      rig.mode = mode;
      applyAtmosphere();
    },
    setRaining(rain: boolean) {
      rig.raining = rain;
      mats.setRainWetness(rain);
      applyAtmosphere();
    },
    setQuality(q: GraphicsQuality) {
      rig.quality = q;
      if (q === 'low') {
        renderer.setPixelRatio(1);
        renderer.shadowMap.enabled = false;
        sun.castShadow = false;
      } else if (q === 'medium') {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        renderer.shadowMap.enabled = true;
        sun.castShadow = true;
      } else {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        sun.castShadow = true;
      }
      composer.setSize(window.innerWidth, window.innerHeight);
    },
    resize(w: number, h: number) {
      renderer.setSize(w, h);
      composer.setSize(w, h);
      bloomPass.setSize(w, h);
    },
    render(insideInterior: boolean) {
      if (insideInterior) {
        // Dim exterior sun/sky while inside walk-in halls
        scene.background = new THREE.Color(0x0c0907);
        sun.intensity = 0.08;
        hemi.intensity = 0.25;
      }
      if (rig.quality === 'high') {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
      if (insideInterior) {
        applyAtmosphere();
      }
    },
  };

  function applyAtmosphere(): void {
    const rainMul = rig.raining ? 0.68 : 1.0;
    if (rig.mode === 'day') {
      const skyHex = rig.raining ? 0x6f8799 : 0x9ac7e3;
      scene.background = new THREE.Color(skyHex);
      scene.fog = new THREE.FogExp2(rig.raining ? 0x7a8d9e : 0xc4d8e6, rig.raining ? 0.0024 : 0.0013);
      sun.color.setHex(0xfff1d6);
      sun.intensity = 2.2 * rainMul;
      sun.position.set(160, 210, -110);
      hemi.color.setHex(0xfff4de);
      hemi.groundColor.setHex(0x5c6852);
      hemi.intensity = 0.85 * rainMul;
      bloomPass.strength = 0.26;
      mats.setDasaraEmissive(false, 0);
      dasaraLights.forEach((l) => (l.intensity = 0));
    } else if (rig.mode === 'evening') {
      const skyHex = rig.raining ? 0x5c535a : 0xd88856;
      scene.background = new THREE.Color(skyHex);
      scene.fog = new THREE.FogExp2(rig.raining ? 0x5c545b : 0xd89b6c, rig.raining ? 0.0026 : 0.0016);
      sun.color.setHex(0xffa75e);
      sun.intensity = 1.65 * rainMul;
      sun.position.set(-220, 65, -80);
      hemi.color.setHex(0xffcc99);
      hemi.groundColor.setHex(0x3b3536);
      hemi.intensity = 0.72;
      bloomPass.strength = 0.42;
      mats.setDasaraEmissive(false, 0.55);
      dasaraLights.forEach((l) => (l.intensity = 35));
    } else {
      // Dasara Illumination Mode: Cool 6500K Moonlight + Warm 2700K Golden Bulbs
      scene.background = new THREE.Color(0x0c152b);
      scene.fog = new THREE.FogExp2(0x101c38, rig.raining ? 0.0028 : 0.0018);
      sun.color.setHex(0xaecbff);
      sun.intensity = 0.52;
      sun.position.set(-140, 190, 130);
      hemi.color.setHex(0x7ca2db);
      hemi.groundColor.setHex(0x1a1714);
      hemi.intensity = 0.45;
      bloomPass.strength = 0.68;
      mats.setDasaraEmissive(true, 1.0);
      dasaraLights.forEach((l) => (l.intensity = 115));
    }
  }

  applyAtmosphere();
  return rig;
}
