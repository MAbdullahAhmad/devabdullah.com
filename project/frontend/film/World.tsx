'use client';

import { useGLTF } from '@react-three/drei';
import { useFrame, useLoader } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, type Ref } from 'react';
import {
  Color,
  DynamicDrawUsage,
  Euler,
  ExtrudeGeometry,
  Matrix4,
  MeshPhysicalMaterial,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  Shape,
  Vector3,
  type InstancedMesh,
  type Mesh,
  type Texture,
} from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { BakeLoader, bakes } from './bakes';
import { HERO_X } from './framing';
import { caustics, noise } from './glsl';
import { palettes, type ThemeName } from './palette';
import { film } from './store';
import { heroTrack } from './timeline';

export const FLOOR = -7.2;
/** Centre of the round opening in the far wall. */
export const OPENING = [15.5, 9, -60] as const;

const ease = (dt: number, k = 4) => 1 - Math.exp(-dt * k);

/** Walls, fins and steps: light baked in Blender, moving light added live. */
function Hall({ theme, map }: { theme: ThemeName; map: Texture }) {
  const { nodes } = useGLTF('/film/hall.glb');
  const p = palettes[theme];
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uMap: { value: null },
          uGain: { value: 1 },
          uTime: { value: 0 },
          uPlaster: { value: new Color() },
          uCaustic: { value: new Color() },
          uHaze: { value: new Color() },
          uDensity: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vWorld, vNormalW;
          void main() {
            vUv = uv;
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            vNormalW = normal;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: /* glsl */ `
          precision highp float;
          varying vec2 vUv;
          varying vec3 vWorld, vNormalW;
          uniform sampler2D uMap;
          uniform float uGain, uTime, uDensity;
          uniform vec3 uPlaster, uCaustic, uHaze;
          ${noise}
          ${caustics}
          void main() {
            vec3 n = abs(vNormalW);
            vec2 s = n.z > 0.5 ? vWorld.xy : n.x > 0.5 ? vWorld.zy : vWorld.xz;
            // hand-finished plaster: broad clouds, fine trowel marks
            float tone = 0.86 + 0.2 * fbm(s * 0.13) + 0.1 * fbm(s * vec2(0.9, 2.6));
            tone -= 0.05 * smoothstep(0.62, 0.7, fbm(s * 0.6 + 9.0));
            vec3 light = texture2D(uMap, vUv).rgb * uGain;
            light = mix(light, vec3(dot(light, vec3(0.3, 0.5, 0.2))), 0.3);
            vec3 col = uPlaster * tone * light;
            float up = vWorld.y - (${FLOOR.toFixed(1)});
            float near = exp(-max(up, 0.0) * 0.085);
            vec2 q = s * 0.62 + vec2(0.0, up * 0.12);
            q += 0.5 * vec2(vnoise(s * 0.3 + uTime * 0.1), vnoise(s * 0.3 - uTime * 0.08));
            col += uCaustic * caustic(q, uTime * 0.42 + 20.0) * near * tone;
            float d = length(vWorld - cameraPosition);
            col = mix(uHaze, col, exp(-d * d * uDensity * uDensity));
            gl_FragColor = vec4(col, 1.0);
          }`,
      }),
    [],
  );
  const mesh = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const u = (mesh.current?.material as ShaderMaterial).uniforms;
    u.uTime!.value = clock.elapsedTime;
    u.uMap!.value = map;
    u.uGain!.value = bakes[theme].hall;
    u.uPlaster!.value.copy(p.plaster);
    u.uCaustic!.value.copy(p.caustic);
    u.uHaze!.value.copy(p.haze);
    u.uDensity!.value = p.hazeDensity;
  });
  return (
    <mesh
      ref={mesh}
      geometry={(nodes.hall as Mesh).geometry}
      material={material}
    />
  );
}

/** What the opening looks out on: slow clouds, with northern lights at night. */
function Sky({ theme, ref }: { theme: ThemeName; ref: Ref<Mesh> }) {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uNight: { value: 1 },
          uA: { value: new Color() },
          uB: { value: new Color() },
          uC: { value: new Color() },
          uGain: { value: 1 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = (uv - 0.5) * 2.0;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          precision highp float;
          varying vec2 vUv;
          uniform float uTime, uNight, uGain;
          uniform vec3 uA, uB, uC;
          ${noise}
          void main() {
            vec2 p = vUv;
            float t = uTime * 0.03;
            float warp = fbm(p * 1.7 + vec2(t, -t * 0.4));
            float cloud = fbm(p * vec2(1.6, 3.2) + warp * 1.8 + vec2(t * 1.6, 0.0));
            float lift = smoothstep(-1.1, 0.7, -p.y);
            vec3 day = mix(uA, uB, smoothstep(0.32, 0.78, cloud + lift * 0.28));
            // hanging curtains of light
            float x = p.x * 2.4 + warp * 2.2 + t * 2.0;
            float folds = pow(0.5 + 0.5 * sin(x * 2.6 + 3.0 * vnoise(vec2(x, t * 4.0))), 2.0);
            float fall = smoothstep(-0.75, -0.05, p.y + 0.25 * sin(x)) * smoothstep(1.15, 0.0, p.y);
            float ray = 0.55 + 0.45 * vnoise(vec2(x * 11.0, t * 9.0));
            vec3 night = uA * (0.55 + 0.7 * lift) + uB * 0.75 * pow(cloud, 2.0) * (0.4 + lift);
            night += mix(uC, uB, smoothstep(-0.2, 0.8, p.y)) * folds * fall * ray * 1.15;
            float star = step(0.9965, hash21(floor(p * 130.0)));
            night += star * smoothstep(0.1, 0.9, p.y) * 0.9;
            vec3 col = mix(day, night, uNight) * uGain;
            gl_FragColor = vec4(col, 1.0);
          }`,
      }),
    [],
  );
  const own = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const u = (own.current?.material as ShaderMaterial).uniforms;
    const p = palettes[theme];
    u.uTime!.value = clock.elapsedTime + 30;
    u.uNight!.value = theme === 'dark' ? 1 : 0;
    u.uA!.value.copy(p.skyA);
    u.uB!.value.copy(p.skyB);
    u.uC!.value.copy(p.skyC);
    u.uGain!.value = p.skyGain;
  });
  return (
    <group position={[OPENING[0], OPENING[1], OPENING[2] - 10.5]}>
      <mesh
        ref={(m) => {
          own.current = m;
          if (typeof ref === 'function') ref(m);
          else if (ref) ref.current = m;
        }}
        material={material}
      >
        <circleGeometry args={[14, 64]} />
      </mesh>
    </group>
  );
}

/** Still, shallow water that mirrors the hall. */
function Water({ theme, detail }: { theme: ThemeName; detail: number }) {
  const mirror = useMemo(() => {
    const r = new Reflector(new PlaneGeometry(190, 150), {
      textureWidth: detail * 1.6,
      textureHeight: detail,
      multisample: 0,
      clipBias: 0.01,
      shader: {
        name: 'Water',
        uniforms: {
          color: { value: null },
          tDiffuse: { value: null },
          textureMatrix: { value: null },
          uTime: { value: 0 },
          uDeep: { value: new Color() },
          uHaze: { value: new Color() },
          uDensity: { value: 0 },
          uStir: { value: 0 },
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
          uniform float uTime, uDensity, uStir;
          uniform vec3 uDeep, uHaze;
          varying vec4 vProj;
          varying vec3 vWorld;
          ${noise}
          float h(vec2 p) {
            float t = uTime * 0.35;
            return fbm(p * vec2(0.28, 0.75) + vec2(t * 0.4, t))
                 + 0.35 * fbm(p * vec2(1.4, 3.1) - vec2(t * 1.3, t * 0.5));
          }
          void main() {
            vec2 p = vWorld.xz;
            float d = length(vWorld - cameraPosition);
            float e = 0.12;
            vec2 g = vec2(h(p + vec2(e, 0.0)) - h(p - vec2(e, 0.0)),
                          h(p + vec2(0.0, e)) - h(p - vec2(0.0, e))) / (2.0 * e);
            vec2 uv = vProj.xy / vProj.w;
            uv += g * vec2(0.02, 0.06) * (1.0 + uStir * 2.0) * clamp(14.0 / d, 0.12, 1.0);
            vec3 r = texture2D(tDiffuse, uv).rgb;
            r += texture2D(tDiffuse, uv + vec2(0.0, 0.004)).rgb;
            r += texture2D(tDiffuse, uv - vec2(0.0, 0.004)).rgb;
            r /= 3.0;
            vec3 v = normalize(cameraPosition - vWorld);
            vec3 n = normalize(vec3(-g.x * 0.12, 1.0, -g.y * 0.12));
            float f = 0.05 + 0.95 * pow(1.0 - max(dot(v, n), 0.0), 3.2);
            vec3 col = mix(uDeep, r, clamp(f * 1.25, 0.0, 0.94));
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
  const ref = useRef<Reflector>(null);
  useFrame(({ clock }) => {
    const u = (ref.current?.material as ShaderMaterial).uniforms;
    const p = palettes[theme];
    u.uTime!.value = clock.elapsedTime;
    u.uDeep!.value.copy(p.water);
    u.uHaze!.value.copy(p.haze);
    u.uDensity!.value = p.hazeDensity;
    u.uStir!.value = Math.min(1, Math.abs(film.velocity) * 3);
  });
  return <primitive ref={ref} object={mirror} />;
}

const rounded = (w: number, h: number, r: number, depth: number) => {
  const s = new Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2).quadraticCurveTo(
    w / 2,
    -h / 2,
    w / 2,
    -h / 2 + r,
  );
  s.lineTo(w / 2, h / 2 - r).quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2).quadraticCurveTo(
    -w / 2,
    h / 2,
    -w / 2,
    h / 2 - r,
  );
  s.lineTo(-w / 2, -h / 2 + r).quadraticCurveTo(
    -w / 2,
    -h / 2,
    -w / 2 + r,
    -h / 2,
  );
  const g = new ExtrudeGeometry(s, {
    depth,
    bevelSize: 0.02,
    bevelThickness: 0.02,
    bevelSegments: 3,
    curveSegments: 5,
  });
  g.translate(0, 0, -depth / 2);
  return g;
};

// Repeatable random numbers, so the scene is the same on every visit.
const rand = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

/** Loose sheets of glass, shaped like screens, adrift in the hall. */
function Shards({
  theme,
  count,
  still,
}: {
  theme: ThemeName;
  count: number;
  still: boolean;
}) {
  const refs = useRef<(InstancedMesh | null)[]>([]);
  const kinds = useMemo(() => {
    const next = rand(20261225);
    const shapes = [
      rounded(1.6, 1, 0.1, 0.05),
      rounded(0.62, 1.25, 0.12, 0.05),
      rounded(1, 1, 0.16, 0.08),
    ];
    return shapes.map((geometry, k) => {
      const list = Array.from({ length: Math.ceil(count / 3) }, (_, i) => {
        // A few pass right in front of the lens; the rest fill the hall.
        const close = i < 2;
        const z = close ? 1.2 + next() * 1.4 : -4 - next() * 46;
        const reach = 3 + Math.abs(z) * 0.34;
        const x = close
          ? HERO_X - 1 + (k === 0 ? -1.55 : 1.5) - i * 0.12 * k
          : HERO_X - 1.5 + (next() * 2 - 1) * reach;
        const y = close ? 1.1 + k * 0.62 + i * 0.5 : -3 + next() * 17;
        return {
          at: new Vector3(x, y, z),
          turn: new Euler(next() * 6, next() * 6, next() * 6),
          spin: new Vector3(next() - 0.5, next() - 0.5, next() - 0.5),
          close,
          size: close ? 0.1 + next() * 0.07 : 0.28 + next() * next() * 1.5,
          phase: next() * 6.28,
        };
      });
      return { geometry, list };
    });
  }, [count]);
  const material = useMemo(
    () =>
      new MeshPhysicalMaterial({
        transparent: true,
        depthWrite: false,
        roughness: 0.06,
        metalness: 0.15,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        iridescence: 1,
        iridescenceIOR: 1.6,
        iridescenceThicknessRange: [180, 620],
      }),
    [],
  );
  const t = useMemo(
    () => ({
      m: new Matrix4(),
      q: new Quaternion(),
      e: new Euler(),
      p: new Vector3(),
      s: new Vector3(),
    }),
    [],
  );
  useLayoutEffect(() => {
    refs.current.forEach((r) => r?.instanceMatrix.setUsage(DynamicDrawUsage));
  }, []);
  const spin = useRef(0);
  useFrame(({ clock }, dt) => {
    const time = still ? 3 : clock.elapsedTime;
    if (!still)
      spin.current += dt * (0.16 + Math.min(2.4, Math.abs(film.velocity) * 9));
    const near = Math.max(0.001, 1 - heroTrack.value.settle * 1.6);
    kinds.forEach(({ list }, k) => {
      const mesh = refs.current[k];
      if (!mesh) return;
      list.forEach((s, i) => {
        t.p.copy(s.at);
        t.p.y += Math.sin(time * 0.22 + s.phase) * 0.12 * (1 + s.size);
        t.p.x += Math.cos(time * 0.17 + s.phase) * 0.1 * (1 + s.size);
        const a = spin.current + s.phase;
        t.e.set(
          s.turn.x + s.spin.x * a,
          s.turn.y + s.spin.y * a,
          s.turn.z + s.spin.z * a,
        );
        t.m.compose(
          t.p,
          t.q.setFromEuler(t.e),
          t.s.setScalar(s.close ? s.size * near : s.size),
        );
        mesh.setMatrixAt(i, t.m);
      });
      mesh.instanceMatrix.needsUpdate = true;
      const m = mesh.material as MeshPhysicalMaterial;
      const p = palettes[theme];
      m.color.lerp(p.glass, ease(dt));
      m.opacity = p.glassAlpha;
      m.envMapIntensity = theme === 'dark' ? 2.6 : 1.5;
    });
  });
  return kinds.map(({ geometry, list }, k) => (
    <instancedMesh
      key={k}
      ref={(m) => {
        refs.current[k] = m;
      }}
      args={[geometry, material, list.length]}
      frustumCulled={false}
      renderOrder={1}
    />
  ));
}

/** Fine dust, only visible where it catches the light. */
function Dust({ theme, count }: { theme: ThemeName; count: number }) {
  const data = useMemo(() => {
    const next = rand(77);
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      a[i * 3] = HERO_X - 1 + (next() * 2 - 1) * 16;
      a[i * 3 + 1] = -5 + next() * 17;
      a[i * 3 + 2] = 3 - next() * 34;
    }
    return a;
  }, [count]);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: 2,
        uniforms: {
          uTime: { value: 0 },
          uGain: { value: 0 },
          uPx: { value: 1 },
        },
        vertexShader: /* glsl */ `
          uniform float uTime, uPx;
          varying float vA;
          void main() {
            vec3 p = position;
            p += 0.35 * vec3(sin(uTime * 0.2 + p.y), sin(uTime * 0.13 + p.x * 2.0), cos(uTime * 0.17 + p.y));
            vec4 v = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * v;
            vA = 0.4 + 0.6 * sin(uTime * 0.6 + p.x * 9.0) ;
            gl_PointSize = clamp(uPx * 14.0 / -v.z, 1.0, 9.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform float uGain;
          varying float vA;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            gl_FragColor = vec4(vec3(0.7, 0.9, 1.0), smoothstep(0.5, 0.0, d) * vA * uGain);
          }`,
      }),
    [],
  );
  const ref = useRef<ShaderMaterial>(null);
  useFrame(({ clock, gl }) => {
    const u = ref.current?.uniforms;
    if (!u) return;
    u.uTime!.value = clock.elapsedTime;
    u.uPx!.value = gl.getPixelRatio();
    u.uGain!.value =
      (theme === 'dark' ? 0.4 : 0.16) * (1 - 0.4 * heroTrack.value.settle);
  });
  return (
    <points frustumCulled={false} renderOrder={1}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data, 3]} />
      </bufferGeometry>
      <primitive ref={ref} object={material} attach="material" />
    </points>
  );
}

export function World({
  theme,
  still,
  phone,
  sky,
}: {
  theme: ThemeName;
  still: boolean;
  phone: boolean;
  sky: Ref<Mesh>;
}) {
  const map = useLoader(BakeLoader, `/film/hall-${theme}.webp`);
  return (
    <>
      <Hall theme={theme} map={map} />
      <Sky theme={theme} ref={sky} />
      <Water theme={theme} detail={phone ? 320 : 720} />
      <Shards theme={theme} still={still} count={phone ? 36 : 84} />
      <Dust theme={theme} count={phone ? 160 : 520} />
    </>
  );
}
