'use client';

import { useGLTF } from '@react-three/drei';
import { useFrame, useLoader } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef, type Ref } from 'react';
import {
  Color,
  DynamicDrawUsage,
  Euler,
  ExtrudeGeometry,
  Matrix4,
  MeshPhysicalMaterial,
  Quaternion,
  ShaderMaterial,
  Shape,
  Vector3,
  type InstancedMesh,
  type Mesh,
  type Texture,
} from 'three';
import { file } from './files';
import { BakeLoader, bakes } from './bakes';
import { FLOOR, HERO_X } from './framing';
import { caustics, noise } from './glsl';
import { Bubbles, Ground } from './Ground';
import { look, mix, type ThemeName } from './palette';
import { during } from './motion';
import { film } from './store';
import { heroTrack, insideTrack, waterTrack } from './timeline';

/** Centre of the round opening in the far wall. */
export const OPENING = [15.5, 9, -60] as const;

const ease = (dt: number, k = 4) => 1 - Math.exp(-dt * k);

/** Walls, fins and steps: light baked in Blender, moving light added live. */
function Hall({ theme }: { theme: ThemeName }) {
  const [night, dayMap] = useLoader(BakeLoader, [
    file('hall-dark.webp'),
    file(`hall-${theme}.webp`),
  ]) as [Texture, Texture];
  const { nodes } = useGLTF(file('hall.glb'));
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uMap: { value: null },
          uDayMap: { value: null },
          uGains: { value: [1, 1] },
          uDay: { value: 0 },
          uFlood: { value: 0 },
          uLevel: { value: 0 },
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
          uniform sampler2D uMap, uDayMap;
          uniform vec2 uGains;
          uniform float uDay, uFlood, uLevel, uTime, uDensity;
          uniform vec3 uPlaster, uCaustic, uHaze;
          ${noise}
          ${caustics}
          void main() {
            vec3 n = abs(vNormalW);
            vec2 s = n.z > 0.5 ? vWorld.xy : n.x > 0.5 ? vWorld.zy : vWorld.xz;
            // hand-finished plaster: broad clouds, fine trowel marks
            float tone = 0.86 + 0.2 * fbm(s * 0.13) + 0.1 * fbm(s * vec2(0.9, 2.6));
            tone -= 0.05 * smoothstep(0.62, 0.7, fbm(s * 0.6 + 9.0));
            vec3 light = mix(texture2D(uMap, vUv).rgb * uGains.x, texture2D(uDayMap, vUv).rgb * uGains.y, uDay);
            light = mix(light, vec3(dot(light, vec3(0.3, 0.5, 0.2))), 0.3);
            vec3 col = uPlaster * tone * light;
            float up = vWorld.y - uLevel;
            float near = exp(-max(up, 0.0) * 0.085);
            if (uFlood > 0.0) {
            vec2 q = s * 0.62 + vec2(0.0, up * 0.12);
            q += 0.5 * vec2(vnoise(s * 0.3 + uTime * 0.1), vnoise(s * 0.3 - uTime * 0.08));
            col += uFlood * uCaustic * caustic(q, uTime * 0.42 + 20.0) * near * tone;
            }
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
    u.uMap!.value = night;
    u.uDayMap!.value = dayMap;
    u.uGains!.value = [bakes.dark.hall, bakes[theme].hall];
    u.uDay!.value = look.day;
    const { level, wet } = waterTrack.value;
    u.uFlood!.value = wet * (level < 6 ? 1 : 0.4);
    u.uLevel!.value = Math.max(level, FLOOR);
    u.uPlaster!.value.copy(look.plaster);
    u.uCaustic!.value.copy(look.caustic);
    u.uHaze!.value.copy(look.haze);
    u.uDensity!.value = look.hazeDensity;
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
function Sky({ ref }: { ref: Ref<Mesh> }) {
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
          uSpace: { value: 0 },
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
          uniform float uTime, uNight, uGain, uSpace;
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
            float far = step(0.9988, hash21(floor(p * 420.0)));
            col = mix(col, vec3(0.0022, 0.0022, 0.0045) + far * 0.6, uSpace);
            gl_FragColor = vec4(col, 1.0);
          }`,
      }),
    [],
  );
  const own = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const u = (own.current?.material as ShaderMaterial).uniforms;
    u.uTime!.value = clock.elapsedTime + 30;
    u.uNight!.value = 1 - look.day;
    u.uA!.value.copy(look.skyA);
    u.uB!.value.copy(look.skyB);
    u.uC!.value.copy(look.skyC);
    u.uGain!.value = look.skyGain;
    u.uSpace!.value =
      during(80.4, 81.7, film.time) * (1 - during(90, 91, film.time));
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
function Shards({ count, still }: { count: number; still: boolean }) {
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
        iridescenceThicknessMinimum: 180,
        iridescenceThicknessMaximum: 620,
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
      m.color.lerp(look.glass, ease(dt));
      m.opacity = look.glassAlpha * insideTrack.value.air;
      m.envMapIntensity = mix(2.6, 1.5, look.day);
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
function Dust({ count }: { count: number }) {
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
            gl_FragColor = vec4(vec3(0.95, 0.96, 1.0), smoothstep(0.5, 0.0, d) * vA * uGain);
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
      mix(0.4, 0.16, look.day) *
      insideTrack.value.air *
      (1 - 0.4 * heroTrack.value.settle);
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

/** Drifting glass and dust. They follow the film everywhere it goes. */
export function Air({ still, phone }: { still: boolean; phone: boolean }) {
  return (
    <>
      <Shards still={still} count={phone ? 36 : 84} />
      <Dust count={phone ? 160 : 520} />
    </>
  );
}

export function World({
  theme,
  phone,
  sky,
}: {
  theme: ThemeName;
  phone: boolean;
  sky: Ref<Mesh>;
}) {
  return (
    <>
      <Hall theme={theme} />
      <Sky ref={sky} />
      <Ground theme={theme} detail={phone ? 320 : 720} />
      <Bubbles count={phone ? 60 : 180} />
    </>
  );
}
