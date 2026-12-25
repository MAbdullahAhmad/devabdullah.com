'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  CatmullRomCurve3,
  Color,
  Matrix4,
  MeshPhysicalMaterial,
  NormalBlending,
  Quaternion,
  ShaderMaterial,
  TubeGeometry,
  Vector3,
  type Group,
  type InstancedMesh,
  type Mesh,
  type MeshBasicMaterial,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { screenDistance } from './framing';
import { during, rand } from './motion';
import { look, mix, smooth, type ThemeName } from './palette';
import { letters } from './screens';
import { sceneTrack } from './timeline';

/** Each part: what it was in the hurried app, and what it becomes. */
const PARTS = [
  {
    was: 'Login',
    is: 'Load balancer',
    wide: [-1.78, 0],
    tall: [0, 1.02],
    at: 0.06,
  },
  {
    was: 'Pages',
    is: 'App 1',
    wide: [-0.62, 0.86],
    tall: [-0.98, 0.34],
    at: 0.24,
  },
  { was: 'Payments', is: 'App 2', wide: [-0.62, 0], tall: [0, 0.34], at: 0.28 },
  {
    was: 'Files',
    is: 'App 3',
    wide: [-0.62, -0.86],
    tall: [0.98, 0.34],
    at: 0.32,
  },
  {
    was: 'Emails',
    is: 'Queue',
    wide: [0.6, 0.62],
    tall: [-0.62, -0.36],
    at: 0.47,
  },
  {
    was: 'AI',
    is: 'Worker',
    wide: [1.78, 0.62],
    tall: [-0.62, -1.02],
    at: 0.54,
  },
  {
    was: 'Data',
    is: 'Database',
    wide: [0.6, -0.42],
    tall: [0.62, -0.36],
    at: 0.68,
  },
  {
    was: 'Reports',
    is: 'Live copy',
    wide: [1.78, -0.14],
    tall: [0.62, -1.02],
    at: 0.76,
  },
  {
    was: 'Settings',
    is: 'Backup',
    wide: [1.78, -0.86],
    tall: [0.62, -1.68],
    at: 0.83,
  },
] as const;
const LINKS: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 4],
  [2, 4],
  [2, 6],
  [3, 6],
  [4, 5],
  [6, 7],
  [6, 8],
];
const W = 0.84;
const H = 0.36;
const VISITORS = 220;

/** A line that draws itself, with light running along it. */
function wire(points: Vector3[]) {
  return new TubeGeometry(
    new CatmullRomCurve3(points, false, 'catmullrom', 0.2),
    40,
    0.011,
    8,
  );
}
const wireMaterial = () =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uDraw: { value: 0 },
      uTime: { value: 0 },
      uColor: { value: new Color() },
      uPulse: { value: new Color() },
      uAlpha: { value: 1 },
    },
    vertexShader:
      'varying float vT; void main() { vT = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      varying float vT;
      uniform float uDraw, uTime, uAlpha;
      uniform vec3 uColor, uPulse;
      void main() {
        if (vT > uDraw) discard;
        float p = fract(vT * 2.0 - uTime * 0.9);
        float glow = smoothstep(0.7, 1.0, p);
        gl_FragColor = vec4(mix(uColor, uPulse, glow), (0.55 + 0.45 * glow) * uAlpha);
      }`,
  });

export function Architecture({
  theme,
  phone,
}: {
  theme: ThemeName;
  phone: boolean;
}) {
  const size = useThree((s) => s.size);
  const aspect = size.width / size.height;
  const tall = aspect < 0.95;
  const root = useRef<Group>(null);
  const boxes = useRef<(Group | null)[]>([]);
  const wires = useRef<(Mesh | null)[]>([]);
  const knots = useRef<Group>(null);
  const people = useRef<InstancedMesh>(null);

  const box = useMemo(() => new RoundedBoxGeometry(W, H, 0.22, 4, 0.07), []);
  const labels = useMemo(() => {
    const font =
      '600 96px "Instrument Sans Variable", "Helvetica Neue", Arial, sans-serif';
    return PARTS.map((p) =>
      [p.was, p.is].map((t) => letters([t], { px: 96, font, align: 'center' })),
    );
  }, []);
  const mats = useMemo(
    () =>
      PARTS.map(
        () =>
          new MeshPhysicalMaterial({
            roughness: 0.24,
            clearcoat: 1,
            clearcoatRoughness: 0.06,
            metalness: 0.1,
          }),
      ),
    [],
  );
  const place = useMemo(
    () => PARTS.map((p) => new Vector3(...(tall ? p.tall : p.wide), 0)),
    [tall],
  );
  const heap = useMemo(() => {
    const next = rand(31);
    return PARTS.map((_, i) => {
      const c = (i % 3) - 1;
      const r = Math.floor(i / 3) - 1;
      return {
        at: new Vector3(
          c * 0.72 + (next() - 0.5) * 0.12,
          -r * 0.33 + (next() - 0.5) * 0.06,
          (next() - 0.5) * 0.24,
        ),
        tilt: (next() - 0.5) * 0.2,
        fall: new Vector3(
          (next() * 2 - 1) * (tall ? 1.1 : 2.1),
          -1.42 - next() * 0.14,
          -0.4 + next() * 0.7,
        ),
        spin: new Vector3(
          (next() - 0.5) * 5,
          (next() - 0.5) * 2.4,
          (next() - 0.5) * 5,
        ),
        delay: next() * 0.06,
      };
    });
  }, [tall]);
  const links = useMemo(
    () =>
      LINKS.map(([a, b]) => {
        const A = place[a]!.clone();
        const B = place[b]!.clone();
        if (tall) {
          A.y -= H / 2;
          B.y += H / 2;
          const y = (A.y + B.y) / 2;
          return wire([A, new Vector3(A.x, y, 0), new Vector3(B.x, y, 0), B]);
        }
        A.x += W / 2;
        B.x -= W / 2;
        const x = (A.x + B.x) / 2;
        return wire([
          A,
          new Vector3(x - 0.05, A.y, 0),
          new Vector3(x + 0.05, B.y, 0),
          B,
        ]);
      }),
    [place, tall],
  );
  const tangle = useMemo(() => {
    const next = rand(8);
    const around = () =>
      new Vector3(
        (next() - 0.5) * 2.5,
        (next() - 0.5) * 1.35,
        0.14 + next() * 0.2,
      );
    return Array.from({ length: 9 }, () =>
      wire([around(), around(), around(), around(), around()]),
    );
  }, []);
  useEffect(
    () => () => [...links, ...tangle].forEach((g) => g.dispose()),
    [links, tangle],
  );
  const lineMats = useMemo(() => LINKS.map(wireMaterial), []);
  const tangleMat = useMemo(() => wireMaterial(), []);

  const crowd = useMemo(() => {
    const next = rand(7);
    return Array.from({ length: VISITORS }, () => ({
      y: next() * 2 - 1,
      off: next(),
      speed: 0.7 + next() * 0.6,
      app: 1 + Math.floor(next() * 3),
      far: next(),
      z: next() - 0.5,
      when: next(),
    }));
  }, []);
  const t = useMemo(
    () => ({
      v: new Vector3(),
      m: new Matrix4(),
      q: new Quaternion(),
      s: new Vector3(),
      c: new Color(),
      good: new Color('#1fd18b'),
      bad: new Color('#ff4d57'),
      warn: new Color('#5aa9ff'),
    }),
    [],
  );

  useFrame(({ clock }) => {
    const g = root.current;
    if (!g) return;
    const { hurry, built, leave } = sceneTrack.value;
    g.visible = hurry > 0.001 && leave < 0.92;
    if (!g.visible) return;
    const time = clock.elapsedTime;
    const day = look.day;

    // stands beside the text, then settles on the display as it is left behind
    const back = smooth(leave / 0.32);
    const D = screenDistance(aspect);
    const beside = tall ? 0 : aspect < 1.3 ? 0.62 : 0.74;
    // the crowded box is one thing, so it can stand larger than the diagram
    const small =
      (tall ? 0.42 : aspect < 1.3 ? 0.5 : 0.62) *
      mix(tall ? 1.14 : 1.32, 1, during(0, 0.2, built));
    const fold = 1 - smooth((leave - 0.36) / 0.2);
    g.position.set(
      mix(beside, 0, back),
      mix(tall ? -0.34 : -0.02, tall ? 0 : 0.05, back),
      -D + mix(0.35, 0.16, back),
    );
    g.scale.setScalar(
      Math.max(0.001, small * mix(1, tall ? 1.02 : 1.3, back) * fold),
    );
    g.rotation.set(
      mix(0.1, 0, back),
      mix(tall ? 0 : -0.22 + 0.14 * built, 0, back),
      0,
    );

    const come = during(0, 0.16, hurry);
    const crack = 0.7;
    const load = during(0.18, crack, hurry);
    const hot = during(0.4, crack, hurry);
    const shake = hot * (hurry < crack + 0.05 ? 1 : 0) * 0.035;

    PARTS.forEach((p, i) => {
      const o = boxes.current[i];
      if (!o) return;
      const h = heap[i]!;
      const fall = Math.min(1, Math.max(0, (hurry - crack - h.delay) / 0.2));
      const up = during(p.at, p.at + 0.13, built);
      // jammed together, then falling, then lifted to its own place
      t.v.copy(h.at);
      t.v.z += (1 - come) * -4;
      t.v.x += Math.sin(time * 47 + i * 9) * shake;
      t.v.y += Math.cos(time * 53 + i * 5) * shake;
      const burst = Math.sin(Math.min(1, fall) * Math.PI * 0.62);
      t.v.x = mix(t.v.x, h.fall.x, fall);
      t.v.z = mix(t.v.z, h.fall.z, fall);
      t.v.y = mix(t.v.y, h.fall.y, fall * fall) + burst * 0.32 * (1 - fall);
      const home = place[i]!;
      t.v.lerp(home, up);
      t.v.y += Math.sin(up * Math.PI) * 0.18;
      t.v.y += up * Math.sin(time * 0.9 + i) * 0.012 * (1 - back);
      o.position.copy(t.v);
      const r = 1 - up;
      o.rotation.set(
        h.spin.x * fall * r,
        h.spin.y * fall * r,
        (h.tilt + h.spin.z * fall) * r,
      );
      const s = mix(mix(1, 0.7, fall * r), 1, up) * Math.max(0.001, come);
      o.scale.setScalar(s);

      const m = mats[i]!;
      const calm = day > 0.5 ? '#f4f9ff' : '#12305c';
      const dead = day > 0.5 ? '#c3ccd6' : '#1b2430';
      m.color.set(calm);
      t.c.set(dead);
      m.color.lerp(t.c, Math.max(0, fall - up));
      m.emissive.copy(t.bad).lerp(t.good, up > 0 ? 1 : 0);
      const flash = Math.sin(up * Math.PI);
      m.emissiveIntensity =
        up > 0
          ? 0.45 * flash
          : hot * (1 - fall) * (0.28 + 0.16 * Math.sin(time * 14 + i));
      m.envMapIntensity = mix(1.5, 0.9, day);
      const [was, is] = o.children.slice(1, 3) as Mesh[];
      (was!.material as MeshBasicMaterial).opacity =
        (1 - during(0.15, 0.45, up)) * (1 - 0.6 * fall * r);
      (is!.material as MeshBasicMaterial).opacity = during(0.5, 0.9, up);
      for (const l of [was, is])
        (l!.material as MeshBasicMaterial).color.copy(look.text);
      const lamp = (o.children[3] as Mesh).material as MeshBasicMaterial;
      lamp.color.copy(up > 0.5 ? t.good : hot > 0.4 ? t.bad : t.warn);
      lamp.opacity = fall > 0.5 && up < 0.5 ? 0.15 : 1;
    });

    LINKS.forEach(([a, b], i) => {
      const w = wires.current[i];
      if (!w) return;
      const u = (w.material as ShaderMaterial).uniforms;
      const from = Math.max(PARTS[a]!.at, PARTS[b]!.at) + 0.1;
      u.uDraw!.value = during(from, from + 0.08, built);
      u.uTime!.value = time;
      u.uColor!.value.set(day > 0.5 ? '#7aa2cc' : '#2f5f9c');
      u.uPulse!.value.set(day > 0.5 ? '#0fae72' : '#4ff0ad');
      w.visible = u.uDraw!.value > 0.001;
    });
    if (knots.current) {
      const u = ((knots.current.children[0] as Mesh).material as ShaderMaterial)
        .uniforms;
      u.uDraw!.value = come;
      u.uTime!.value = time * (1 + hot * 3);
      u.uAlpha!.value = 0.9 * (1 - during(crack, crack + 0.05, hurry));
      u.uColor!.value.set(day > 0.5 ? '#7aa2cc' : '#3b6fb0').lerp(t.bad, hot);
      u.uPulse!.value.set('#8cc4ff').lerp(t.bad, hot);
      knots.current.visible = u.uAlpha!.value > 0.01;
    }

    const mob = people.current;
    if (mob) {
      // visitors: a few, then far too many; later they are shared out
      const flowing = during(0.16, 0.3, built);
      const broke = during(crack, crack + 0.06, hurry) * (1 - flowing);
      crowd.forEach((v, i) => {
        const show =
          built > 0.14
            ? flowing * (v.when < 0.62 ? 1 : 0)
            : v.when < 0.04 + load * load
              ? come
              : 0;
        const k = (v.off + time * 0.16 * v.speed) % 1;
        // they come from above and below, clear of the text
        const edge = -2.6 - v.far * 0.5;
        const high = Math.sign(v.y) * (1.5 + Math.abs(v.y) * 0.9);
        if (built > 0.14) {
          const lb = place[0]!;
          const app = place[v.app]!;
          const end = place[v.far < 0.4 ? 4 : 6]!;
          const start = t.v.set(tall ? v.y * 1.4 : edge, tall ? 2.6 : high, 0);
          if (k < 0.4) start.lerp(lb, smooth(k / 0.4));
          else if (k < 0.7) start.copy(lb).lerp(app, smooth((k - 0.4) / 0.3));
          else
            start
              .copy(app)
              .lerp(end, smooth((k - 0.7) / 0.3) * (built > 0.76 ? 1 : 0));
          t.v.z = 0.02;
        } else {
          const near = smooth(k);
          const cx = tall ? v.y * 0.8 : -0.9 - v.z * 0.3;
          const cy = tall ? 0.7 : v.y * 0.55;
          t.v.set(
            tall ? mix(v.y * 1.8, cx, near) : mix(edge, cx, near),
            tall ? mix(2.7, cy, near) : mix(high, cy, near),
            v.z * 0.7,
          );
          t.v.x += broke * -(1.4 + v.far * 3) * (tall ? v.y : 1);
          t.v.y += broke * (v.y * 1.6 + (tall ? 1.4 : 0));
          t.v.z += broke * v.z * 3;
        }
        const s = 0.026 * show * (1 - broke) * (k < 0.04 ? k / 0.04 : 1);
        t.m.compose(t.v, t.q, t.s.setScalar(Math.max(0.0001, s)));
        mob.setMatrixAt(i, t.m);
        t.c.copy(built > 0.14 ? t.good : t.warn);
        if (built <= 0.14) t.c.lerp(t.bad, hot * near(k));
        mob.setColorAt(i, t.c);
      });
      mob.instanceMatrix.needsUpdate = true;
      if (mob.instanceColor) mob.instanceColor.needsUpdate = true;
      mob.visible = back < 0.9;
    }
  });

  return (
    <group ref={root} visible={false}>
      {PARTS.map((p, i) => (
        <group
          key={p.is}
          ref={(m) => {
            boxes.current[i] = m;
          }}
        >
          <mesh geometry={box} material={mats[i]} />
          {labels[i]!.map((l, k) => {
            const h = 0.155;
            return (
              <mesh key={k} position={[0.04, 0.0, 0.114]} renderOrder={5}>
                <planeGeometry args={[h * l.aspect, h]} />
                <meshBasicMaterial
                  alphaMap={l.map}
                  transparent
                  depthWrite={false}
                />
              </mesh>
            );
          })}
          <mesh position={[-W / 2 + 0.085, 0, 0.114]} renderOrder={5}>
            <circleGeometry args={[0.022, 20]} />
            <meshBasicMaterial transparent depthWrite={false} />
          </mesh>
        </group>
      ))}
      {links.map((g, i) => (
        <mesh
          key={i}
          ref={(m) => {
            wires.current[i] = m;
          }}
          geometry={g}
          material={lineMats[i]}
        />
      ))}
      <group ref={knots}>
        {tangle.map((g, i) => (
          <mesh key={i} geometry={g} material={tangleMat} renderOrder={6} />
        ))}
      </group>
      <instancedMesh
        ref={people}
        args={[undefined, undefined, VISITORS]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, phone ? 8 : 12, phone ? 6 : 8]} />
        <meshBasicMaterial
          blending={theme === 'dark' ? AdditiveBlending : NormalBlending}
          transparent
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
}
const near = (k: number) => smooth((k - 0.4) / 0.5);
