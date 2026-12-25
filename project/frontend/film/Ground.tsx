'use client';

import { useFrame, useLoader } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  BackSide,
  Color,
  PlaneGeometry,
  ShaderMaterial,
  type Mesh,
  type Points,
  type Texture,
} from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { file } from './files';
import { BakeLoader, bakes } from './bakes';
import { FLOOR, HERO_X } from './framing';
import { noise } from './glsl';
import { rand } from './motion';
import { look, type ThemeName } from './palette';
import { film } from './store';
import { waterTrack } from './timeline';

/** Honed stone in large slabs, lit by the light baked for the hall. */
const stone = /* glsl */ `
  uniform sampler2D uNight, uDayMap;
  uniform vec2 uGains;
  uniform float uDay;
  uniform vec3 uStone;
  vec3 stoneLight(vec2 p) {
    vec2 uv = vec2((p.x + 90.0) / 190.0, 1.0 - (70.0 - p.y) / 140.0);
    return mix(texture2D(uNight, uv).rgb * uGains.x, texture2D(uDayMap, uv).rgb * uGains.y, uDay);
  }
  // x: tone, y: joint between slabs, z: polish
  vec3 stoneFace(vec2 p, float d) {
    vec2 size = vec2(13.0, 8.5);
    vec2 q = p / size;
    q.x += 0.5 * mod(floor(q.y), 2.0);
    vec2 id = floor(q), f = fract(q);
    vec2 edge = min(f, 1.0 - f) * size;
    float w = 0.035 + d * 0.0012;
    float joint = 1.0 - smoothstep(w, w * 2.0, min(edge.x, edge.y));
    float own = hash21(id + 3.0);
    vec2 g = p + own * 40.0;
    float cloud = fbm(g * 0.16);
    float vein = 1.0 - smoothstep(0.0, 0.05, abs(fbm(g * 0.11 + 5.0) - 0.5));
    float fine = fbm(g * 1.7);
    float tone = 0.78 + 0.16 * own + 0.3 * cloud + 0.1 * fine - 0.1 * vein;
    return vec3(tone, joint, 0.75 + 0.5 * cloud);
  }
`;
const stoneUniforms = () => ({
  uNight: { value: null as Texture | null },
  uDayMap: { value: null as Texture | null },
  uGains: { value: [1, 1] },
  uDay: { value: 0 },
  uStone: { value: new Color() },
  uHaze: { value: new Color() },
  uDensity: { value: 0 },
});

/**
 * The floor of the hall. It starts as dry, polished stone. When the water
 * comes, puddles spread across it, join up, and the surface starts to rise.
 */
export function Ground({
  theme,
  detail,
}: {
  theme: ThemeName;
  detail: number;
}) {
  const [night, day] = useLoader(BakeLoader, [
    file('floor-dark.webp'),
    file(`floor-${theme}.webp`),
  ]) as [Texture, Texture];

  const mirror = useMemo(() => {
    const r = new Reflector(new PlaneGeometry(190, 150), {
      textureWidth: detail * 1.6,
      textureHeight: detail,
      multisample: 0,
      clipBias: 0.01,
      shader: {
        name: 'Ground',
        uniforms: {
          color: { value: null },
          tDiffuse: { value: null },
          textureMatrix: { value: null },
          uTime: { value: 0 },
          uDeep: { value: new Color() },
          uStir: { value: 0 },
          uWet: { value: 0 },
          uRise: { value: 0 },
          ...stoneUniforms(),
        },
        vertexShader: /* glsl */ `
          uniform mat4 textureMatrix;
          varying vec4 vProj;
          varying vec3 vWorld;
          void main() {
            vProj = textureMatrix * vec4(position, 1.0);
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: /* glsl */ `
          precision highp float;
          uniform sampler2D tDiffuse;
          uniform float uTime, uDensity, uStir, uWet, uRise;
          uniform vec3 uDeep, uHaze;
          varying vec4 vProj;
          varying vec3 vWorld;
          ${noise}
          ${stone}
          float h(vec2 p) {
            float t = uTime * 0.35;
            return fbm(p * vec2(0.28, 0.75) + vec2(t * 0.4, t))
                 + 0.35 * fbm(p * vec2(1.4, 3.1) - vec2(t * 1.3, t * 0.5));
          }
          vec3 seen(vec2 uv, float blur) {
            vec3 c = vec3(0.0);
            for (int i = -2; i <= 2; i++)
              for (int j = -1; j <= 1; j++)
                c += texture2D(tDiffuse, uv + vec2(float(j) * 1.2, float(i)) * blur).rgb;
            return c / 15.0;
          }
          void main() {
            vec2 p = vWorld.xz;
            float d = length(vWorld - cameraPosition);
            vec3 v = normalize(cameraPosition - vWorld);
            vec2 uv = vProj.xy / vProj.w;
            vec3 col;

            // puddles gather in the low spots first
            float low = fbm(p * 0.085) * 0.8 + fbm(p * 0.4) * 0.2;
            float edge = 1.12 - uWet * 1.25;
            float water = smoothstep(edge, edge + 0.05, low);

            vec3 dry = vec3(0.0);
            if (water < 1.0) {
              vec3 s = stoneFace(p, d);
              dry = uStone * s.x * stoneLight(p) * (1.0 - 0.55 * s.y);
              float f = 0.05 + 0.6 * pow(1.0 - max(v.y, 0.0), 3.0);
              dry += seen(uv + (s.x - 1.0) * 0.004, 0.0035) * f * s.z * (1.0 - s.y);
            }
            vec3 wet = vec3(0.0);
            if (water > 0.0) {
              float e = 0.12;
              vec2 g = vec2(h(p + vec2(e, 0.0)) - h(p - vec2(e, 0.0)),
                            h(p + vec2(0.0, e)) - h(p - vec2(0.0, e))) / (2.0 * e);
              float calm = mix(0.25, 1.0, uRise);
              vec2 w = uv + g * calm * vec2(0.02, 0.06) * (1.0 + uStir * 2.0) * clamp(14.0 / d, 0.12, 1.0);
              vec3 r = seen(w, 0.0012);
              vec3 n = normalize(vec3(-g.x * 0.12, 1.0, -g.y * 0.12));
              float f = 0.05 + 0.95 * pow(1.0 - max(dot(v, n), 0.0), 3.2);
              vec3 below = mix(uStone * stoneLight(p) * 0.3, uDeep, uRise);
              wet = mix(below, r, clamp(f * 1.25, 0.0, 0.94));
              // a bright lip where the puddle ends
              wet += r * 0.5 * (1.0 - smoothstep(0.0, 0.9, water)) * (1.0 - uRise);
            }
            col = mix(dry, wet, water);
            col = mix(uHaze, col, exp(-d * d * uDensity * uDensity));
            gl_FragColor = vec4(col, 1.0);
          }`,
      },
    });
    r.rotation.x = -Math.PI / 2;
    r.position.set(8, FLOOR, 0);
    return r;
  }, [detail]);
  useEffect(() => () => mirror.dispose(), [mirror]);

  const bed = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: stoneUniforms(),
        vertexShader: /* glsl */ `
          varying vec3 vWorld;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: /* glsl */ `
          precision highp float;
          varying vec3 vWorld;
          ${noise}
          ${stone}
          void main() {
            float d = length(vWorld - cameraPosition);
            vec3 s = stoneFace(vWorld.xz, d);
            gl_FragColor = vec4(uStone * s.x * stoneLight(vWorld.xz) * (1.0 - 0.55 * s.y), 1.0);
          }`,
      }),
    [],
  );
  const top = useRef<Reflector>(null);
  const under = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    const { level, wet } = waterTrack.value;
    const u = (top.current?.material as ShaderMaterial).uniforms;
    const b = (under.current?.material as ShaderMaterial).uniforms;
    for (const x of [u, b]) {
      x.uNight!.value = night;
      x.uDayMap!.value = day;
      x.uGains!.value = [bakes.dark.floor, bakes[theme].floor];
      x.uDay!.value = look.day;
      x.uStone!.value.copy(look.stone);
      x.uHaze!.value.copy(look.haze);
      x.uDensity!.value = look.hazeDensity;
    }
    u.uTime!.value = clock.elapsedTime;
    u.uDeep!.value.copy(look.water);
    u.uWet!.value = wet;
    u.uRise!.value = Math.min(1, Math.max(0, (level - FLOOR) / 0.8));
    u.uStir!.value = Math.min(1, Math.abs(film.velocity) * 3);
    if (top.current) top.current.position.y = Math.max(level, FLOOR);
    if (under.current) under.current.visible = level > FLOOR + 0.02;
  });

  return (
    <>
      <primitive ref={top} object={mirror} />
      <mesh
        ref={under}
        material={bed}
        rotation-x={-Math.PI / 2}
        position={[8, FLOOR, 0]}
      >
        <planeGeometry args={[190, 150]} />
      </mesh>
      <Surface />
    </>
  );
}

/** The surface of the water, looking up at it from below. */
function Surface() {
  const ref = useRef<Mesh>(null);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        side: BackSide,
        uniforms: {
          uTime: { value: 0 },
          uSky: { value: new Color() },
          uDeep: { value: new Color() },
        },
        vertexShader: /* glsl */ `
          varying vec3 vWorld;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: /* glsl */ `
          precision highp float;
          varying vec3 vWorld;
          uniform float uTime;
          uniform vec3 uSky, uDeep;
          ${noise}
          void main() {
            vec2 p = vWorld.xz * vec2(0.22, 0.3);
            float t = uTime * 0.4;
            float a = fbm(p + vec2(t * 0.5, t));
            float b = fbm(p * 1.9 - vec2(t, t * 0.3) + a);
            float shine = pow(1.0 - abs(b * 2.0 - 1.0), 7.0);
            vec3 col = mix(uDeep, uSky, 0.25 + 0.5 * a) + uSky * shine * 1.5;
            gl_FragColor = vec4(col, 1.0);
          }`,
      }),
    [],
  );
  useFrame(({ clock, camera }) => {
    const m = ref.current;
    if (!m) return;
    m.visible = camera.position.y < film.level + 0.4;
    m.position.y = film.level;
    const u = (m.material as ShaderMaterial).uniforms;
    u.uTime!.value = clock.elapsedTime;
    u.uSky!.value.copy(look.shallow);
    u.uDeep!.value.copy(look.deep);
  });
  return (
    <mesh
      ref={ref}
      material={material}
      rotation-x={-Math.PI / 2}
      position-x={8}
    >
      <planeGeometry args={[190, 150]} />
    </mesh>
  );
}

/** Small bubbles drifting up while everything is under water. */
export function Bubbles({ count }: { count: number }) {
  const ref = useRef<Points>(null);
  const seeds = useMemo(() => {
    const next = rand(91);
    return Float32Array.from({ length: count * 3 }, (_, i) =>
      i % 3 === 0
        ? HERO_X - 5 + (next() * 2 - 1) * 11
        : i % 3 === 1
          ? next()
          : 11 - next() * 26,
    );
  }, [count]);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uTop: { value: 0 },
          uPx: { value: 1 },
          uColor: { value: new Color() },
        },
        vertexShader: /* glsl */ `
          uniform float uTime, uTop, uPx;
          varying float vA;
          void main() {
            float y = fract(position.y + uTime * (0.025 + 0.03 * fract(position.x * 7.0)));
            vec3 p = vec3(position.x + sin(uTime + position.z * 3.0) * 0.16, mix(-7.0, uTop, y), position.z);
            vec4 v = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * v;
            float size = 0.03 + 0.09 * pow(fract(position.z * 13.7), 3.0);
            gl_PointSize = clamp(uPx * size * 1900.0 / -v.z, 1.0, 40.0);
            vA = smoothstep(0.0, 0.08, y) * smoothstep(1.0, 0.9, y);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          varying float vA;
          void main() {
            vec2 p = gl_PointCoord - 0.5;
            float d = length(p);
            float rim = smoothstep(0.5, 0.44, d) * smoothstep(0.28, 0.48, d);
            float dot_ = smoothstep(0.13, 0.05, length(p + vec2(0.14, 0.15)));
            gl_FragColor = vec4(uColor * (rim * 0.7 + dot_), vA);
          }`,
      }),
    [],
  );
  useFrame(({ clock, gl }) => {
    const m = ref.current;
    if (!m) return;
    m.visible = film.level > FLOOR + 1;
    const u = (m.material as ShaderMaterial).uniforms;
    u.uTime!.value = clock.elapsedTime;
    u.uTop!.value = film.level;
    u.uPx!.value = gl.getPixelRatio();
    u.uColor!.value.copy(look.shallow).lerp(new Color(1, 1, 1), 0.35);
  });
  return (
    <points ref={ref} material={material} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[seeds, 3]} />
      </bufferGeometry>
    </points>
  );
}
