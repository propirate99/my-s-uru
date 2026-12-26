import * as THREE from 'three';

export interface AnimatedWaterController {
  material: THREE.ShaderMaterial;
  update: (elapsed: number, skyColor: THREE.Color, sunIntensity: number) => void;
}

export function createAnimatedWaterMaterial(options?: {
  shallowColor?: number;
  deepColor?: number;
  skyColor?: number;
  opacity?: number;
}): AnimatedWaterController {
  const uniforms = {
    uTime: { value: 0 },
    uShallowColor: { value: new THREE.Color(options?.shallowColor ?? 0x2b8f9c) },
    uDeepColor: { value: new THREE.Color(options?.deepColor ?? 0x0b334d) },
    uSkyColor: { value: new THREE.Color(options?.skyColor ?? 0xaad4eb) },
    uSunColor: { value: new THREE.Color(0xfff1cf) },
    uSunDir: { value: new THREE.Vector3(0.55, 0.72, -0.42).normalize() },
    uSunStrength: { value: 1.0 },
    uOpacity: { value: options?.opacity ?? 0.92 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vNormal;

      void main() {
        vUv = uv;
        vec3 pos = position;
        float w1 = sin(pos.x * 0.38 + uTime * 1.9) * cos(pos.y * 0.32 + uTime * 1.5) * 0.12;
        float w2 = sin(pos.x * 0.95 - uTime * 2.4 + pos.y * 0.75) * 0.05;
        pos.z += w1 + w2;

        float dx = cos(pos.x * 0.38 + uTime * 1.9) * 0.38 * cos(pos.y * 0.32 + uTime * 1.5) * 0.12
                 + cos(pos.x * 0.95 - uTime * 2.4 + pos.y * 0.75) * 0.95 * 0.05;
        float dy = -sin(pos.x * 0.38 + uTime * 1.9) * sin(pos.y * 0.32 + uTime * 1.5) * 0.32 * 0.12
                 + cos(pos.x * 0.95 - uTime * 2.4 + pos.y * 0.75) * 0.75 * 0.05;
        vec3 n = normalize(vec3(-dx, -dy, 1.0));
        vNormal = normalize(mat3(modelMatrix) * n);

        vec4 worldPos = modelMatrix * vec4(pos, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uShallowColor;
      uniform vec3 uDeepColor;
      uniform vec3 uSkyColor;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform float uSunStrength;
      uniform float uOpacity;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vNormal;

      void main() {
        // Edge distance for depth darkening & animated shoreline foam
        vec2 centered = abs(vUv - 0.5) * 2.0;
        float edgeDist = 1.0 - max(centered.x, centered.y);
        float depthFactor = smoothstep(0.0, 0.45, edgeDist);

        // Micro ripples & subtle caustic shimmer
        float caustic = sin(vWorldPos.x * 0.75 + uTime * 2.2) * sin(vWorldPos.z * 0.75 - uTime * 1.8);
        caustic = smoothstep(0.35, 1.0, caustic) * 0.16;

        vec3 baseWater = mix(uShallowColor, uDeepColor, depthFactor);
        baseWater += vec3(0.08, 0.18, 0.2) * caustic * (1.0 - depthFactor * 0.5);

        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 N = normalize(vNormal + vec3(
          sin(vWorldPos.x * 1.6 + uTime * 2.7) * 0.06,
          0.0,
          cos(vWorldPos.z * 1.7 - uTime * 2.3) * 0.06
        ));

        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
        vec3 reflColor = mix(baseWater, uSkyColor, clamp(fresnel * 0.85, 0.05, 0.88));

        vec3 H = normalize(uSunDir + V);
        float spec = pow(max(dot(N, H), 0.0), 64.0) * uSunStrength;
        vec3 color = reflColor + uSunColor * spec * 0.85;

        // Animated shoreline foam strip
        float foamWave = sin(edgeDist * 45.0 - uTime * 3.4) * 0.5 + 0.5;
        float foamMask = (1.0 - smoothstep(0.0, 0.085, edgeDist)) * (0.45 + 0.55 * foamWave);
        color = mix(color, vec3(0.92, 0.97, 0.99), clamp(foamMask, 0.0, 0.85));

        gl_FragColor = vec4(color, uOpacity);
      }
    `,
  });

  return {
    material,
    update(elapsed: number, skyColor: THREE.Color, sunIntensity: number) {
      uniforms.uTime.value = elapsed;
      uniforms.uSkyColor.value.copy(skyColor);
      uniforms.uSunStrength.value = Math.max(0.15, sunIntensity);
    },
  };
}
