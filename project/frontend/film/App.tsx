'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Matrix4,
  MeshBasicMaterial,
  MeshDepthMaterial,
  MeshPhysicalMaterial,
  NormalBlending,
  Quaternion,
  Vector3,
  type Group,
  type InstancedMesh,
  type Mesh,
} from 'three';
import { roadX } from './Land';
import { block } from './materials';
import { during, rand } from './motion';
import { look, mix, smooth, type ThemeName } from './palette';
import { SITE } from './scenes';
import { letters } from './screens';
import { film } from './store';
import { flightTrack, sceneTrack } from './timeline';
import { wire, wireMaterial } from './wire';

/** Each part: what it was in the hurried app, and what it becomes. `at` is
 *  when it comes back, as a share of the rebuilding scene. */
const PARTS = [
  {
    was: 'Login',
    is: 'Load balancer',
    wide: [-2.0, 0],
    tall: [0, 1.06],
    at: 0.05,
  },
  {
    was: 'Pages',
    is: 'App 1',
    wide: [-0.58, 0.86],
    tall: [-1.02, 0.36],
    at: 0.24,
  },
  { was: 'Payments', is: 'App 2', wide: [-0.58, 0], tall: [0, 0.36], at: 0.28 },
  {
    was: 'Files',
    is: 'App 3',
    wide: [-0.58, -0.86],
    tall: [1.02, 0.36],
    at: 0.32,
  },
  {
    was: 'Emails',
    is: 'Queue',
    wide: [0.72, 0.62],
    tall: [-0.66, -0.36],
    at: 0.47,
  },
  {
    was: 'AI',
    is: 'Worker',
    wide: [2.02, 0.62],
    tall: [-0.66, -1.06],
    at: 0.54,
  },
  {
    was: 'Data',
    is: 'Database',
    wide: [0.72, -0.42],
    tall: [0.66, -0.36],
    at: 0.68,
  },
  {
    was: 'Reports',
    is: 'Live copy',
    wide: [2.02, -0.14],
    tall: [0.66, -1.06],
    at: 0.76,
  },
  {
    was: 'Settings',
    is: 'Backup',
    wide: [2.02, -0.86],
    tall: [0.66, -1.74],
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
const H = 0.4;
const D = 0.44;
const TYPE = 0.165; // height of a label's texture
const VISITORS = 220;
const N = PARTS.length;
/** Shares of the hurried scene. */
const CRACK = 0.4;
const BURST = 0.8;

const font =
  '600 96px "Instrument Sans Variable", "Helvetica Neue", Arial, sans-serif';

/**
 * Every box, already cut into uneven pieces that fit together exactly.
 * One geometry; the shader opens the cracks, throws the pieces out and
 * brings each one back to its box's new place.
 */
function shards(widths: number[]) {
  const next = rand(1016);
  const at: number[] = [];
  const mid: number[] = [];
  const way: number[] = [];
  const who: number[] = [];
  const faces = [
    [0, 1, 3, 2],
    [4, 6, 7, 5],
    [0, 4, 5, 1],
    [2, 3, 7, 6],
    [0, 2, 6, 4],
    [1, 5, 7, 3],
  ];
  widths.forEach((w, part) => {
    const nx = w > 1 ? 5 : 4;
    const [ny, nz] = [2, 2];
    const grid: Vector3[] = [];
    const id = (i: number, j: number, k: number) =>
      (i * (ny + 1) + j) * (nz + 1) + k;
    for (let i = 0; i <= nx; i++)
      for (let j = 0; j <= ny; j++)
        for (let k = 0; k <= nz; k++) {
          const wob = (n: number, max: number, step: number) =>
            n === 0 || n === max ? 0 : (next() - 0.5) * step * 0.75;
          const [a, b, c] = [w / nx, H / ny, D / nz];
          grid.push(
            new Vector3(
              i * a - w / 2 + wob(i, nx, a),
              j * b - H / 2 + wob(j, ny, b),
              k * c - D / 2 + wob(k, nz, c),
            ),
          );
        }
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++)
        for (let k = 0; k < nz; k++) {
          const v = [];
          for (const a of [0, 1])
            for (const b of [0, 1])
              for (const c of [0, 1]) v.push(grid[id(i + a, j + b, k + c)]!);
          const m = v
            .reduce((s, p) => s.add(p), new Vector3())
            .multiplyScalar(1 / 8);
          const turn = next() * 6.283;
          const lift = next() * 1.5 - 0.35;
          const far = 2.6 + next() * 5.4;
          const dir = [
            Math.cos(turn) * far,
            lift * far * 0.62,
            Math.sin(turn) * far * 0.8 + 0.6,
          ];
          for (const f of faces)
            for (const q of [0, 1, 2, 0, 2, 3]) {
              const p = v[f[q]!]!;
              at.push(p.x, p.y, p.z);
              mid.push(m.x, m.y, m.z);
              way.push(...dir);
              who.push(part, turn / 6.283);
            }
        }
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(at, 3));
  g.setAttribute('aMid', new Float32BufferAttribute(mid, 3));
  g.setAttribute('aWay', new Float32BufferAttribute(way, 3));
  g.setAttribute('aWho', new Float32BufferAttribute(who, 2));
  g.computeVertexNormals();
  return g;
}

const list = () => Array.from({ length: N }, () => new Vector3());
const shardUniforms = {
  uFrom: { value: list() },
  uTo: { value: list() },
  uBack: { value: new Array<number>(N).fill(0) },
  uTilt: { value: new Array<number>(N).fill(0) },
  uCrack: { value: 0 },
  uFly: { value: 0 },
  uAge: { value: 0 },
};
const shardHead = /* glsl */ `
  #include <common>
  attribute vec3 aMid, aWay;
  attribute vec2 aWho;
  uniform vec3 uFrom[${N}], uTo[${N}];
  uniform float uBack[${N}], uTilt[${N}];
  uniform float uCrack, uFly, uAge;
  vec3 spin(vec3 v, vec3 k, float a) {
    return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a));
  }
  void shardAt(out float turn, out vec3 axis, out vec3 base, out float whole) {
    int i = int(aWho.x + 0.5);
    float b = uBack[i];
    float out_ = uFly * (1.0 - b);
    axis = normalize(vec3(sin(aWho.y * 40.0), cos(aWho.y * 23.0), 0.6));
    turn = out_ * (2.0 + aWho.y * 4.5) + out_ * uAge * 0.35;
    base = mix(uFrom[i], uTo[i], b);
    base += aWay * out_ * (1.0 + uAge * 0.05);
    base += normalize(aMid + vec3(0.0001)) * uCrack * 0.045 * (1.0 - b);
    whole = b > 0.995 ? 0.0 : 1.0;
  }
`;
const inject = (s: { vertexShader: string; uniforms: object }) => {
  Object.assign(s.uniforms, shardUniforms);
  s.vertexShader = s.vertexShader
    .replace('#include <common>', shardHead)
    .replace(
      '#include <beginnormal_vertex>',
      `float turn, whole; vec3 axis, base; shardAt(turn, axis, base, whole);
      vec3 objectNormal = spin(normal, axis, turn);`,
    )
    .replace(
      '#include <begin_vertex>',
      `#ifndef STANDARD
        float turn, whole; vec3 axis, base; shardAt(turn, axis, base, whole);
      #endif
      float grown = whole * (1.0 - 0.06 * uCrack);
      vec3 transformed = base + aMid + spin((position - aMid) * grown, axis, turn);`,
    );
};
const shardMaterial = new MeshPhysicalMaterial({
  color: '#14151c',
  roughness: 0.07,
  metalness: 0.3,
  clearcoat: 1,
  clearcoatRoughness: 0.03,
  envMapIntensity: 2.4,
  transparent: true,
  opacity: 0.96,
});
shardMaterial.onBeforeCompile = inject;
const shardDepth = new MeshDepthMaterial();
shardDepth.onBeforeCompile = inject;

const boxMaterials = PARTS.map(
  () =>
    new MeshPhysicalMaterial({
      color: '#14151c',
      roughness: 0.06,
      metalness: 0.3,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      envMapIntensity: 2.4,
      transparent: true,
      opacity: 0.88,
    }),
);
const core = new MeshBasicMaterial({ color: '#ff3b52' });
const wires = LINKS.map(wireMaterial);
const tangleMaterial = wireMaterial();
const RED = new Color(2.2, 0.24, 0.4);
const ICE = new Color(1.8, 1.85, 2.2);
const near = (k: number) => smooth((k - 0.4) / 0.5);

/** The app that was built in a hurry. It rolls along the route and grows,
 *  breaks when people arrive, and comes back as a system that holds. */
export function App({ theme, phone }: { theme: ThemeName; phone: boolean }) {
  const size = useThree((s) => s.size);
  const aspect = size.width / size.height;
  const tall = aspect < 0.95;
  const root = useRef<Group>(null);
  const boxes = useRef<(Group | null)[]>([]);
  const cores = useRef<(Mesh | null)[]>([]);
  const lines = useRef<(Mesh | null)[]>([]);
  const pieces = useRef<Mesh>(null);
  const knots = useRef<Group>(null);
  const people = useRef<InstancedMesh>(null);

  const labels = useMemo(
    () =>
      PARTS.map((p) =>
        [p.was, p.is].map((t) =>
          letters([t], { px: 96, font, align: 'center' }),
        ),
      ),
    [],
  );
  // a box is as wide as its longer label needs
  const widths = useMemo(
    () =>
      labels.map((l) =>
        Math.max(0.78, Math.max(...l.map((x) => x.aspect * TYPE)) + 0.2),
      ),
    [labels],
  );
  const cut = useMemo(() => shards(widths), [widths]);
  const place = useMemo(
    () => PARTS.map((p) => new Vector3(...(tall ? p.tall : p.wide), 0)),
    [tall],
  );
  const heap = useMemo(() => {
    const next = rand(31);
    return PARTS.map((_, i) => {
      // the order they are added in: bottom row first
      const c = [0, -1, 1][i % 3]!;
      const r = Math.floor(i / 3) - 1;
      return {
        at: new Vector3(
          c * 0.86 + (next() - 0.5) * 0.14,
          r * 0.4 + (next() - 0.5) * 0.05,
          (next() - 0.5) * 0.3,
        ),
        tilt: (next() - 0.5) * 0.18,
      };
    });
  }, []);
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
        A.x += widths[a]! / 2;
        B.x -= widths[b]! / 2;
        const x = (A.x + B.x) / 2;
        return wire([
          A,
          new Vector3(x - 0.05, A.y, 0),
          new Vector3(x + 0.05, B.y, 0),
          B,
        ]);
      }),
    [place, tall, widths],
  );
  const tangle = useMemo(() => {
    const next = rand(8);
    const around = () =>
      new Vector3(
        (next() - 0.5) * 2.9,
        (next() - 0.5) * 1.5,
        0.26 + next() * 0.22,
      );
    return Array.from({ length: 6 }, () =>
      wire([around(), around(), around(), around(), around()], 0.011),
    );
  }, []);
  useEffect(
    () => () => [cut, ...links, ...tangle].forEach((g) => g.dispose()),
    [cut, links, tangle],
  );

  const crowd = useMemo(() => {
    const next = rand(7);
    return Array.from({ length: VISITORS }, () => ({
      y: next() * 2 - 1,
      off: next(),
      speed: 0.7 + next() * 0.6,
      app: 1 + Math.floor(next() * 3),
      far: next(),
      when: next(),
    }));
  }, []);
  const tmp = useRef({
    v: new Vector3(),
    m: new Matrix4(),
    q: new Quaternion(),
    s: new Vector3(),
  });

  useFrame(({ clock }) => {
    const g = root.current;
    if (!g) return;
    const t = film.time;
    const { hurry, built } = sceneTrack.value;
    const c = clock.elapsedTime;
    const z = flightTrack.value.app;
    const there = during(33.4, 34, t);

    // small on the road, larger with every stretch, off the ground at the end
    const grown = during(12, 34, t);
    const scale =
      mix(1.15, 3.1, grown) *
      mix(1, tall ? 1.02 : 1.1, during(37.2, 38.2, t)) *
      mix(1, tall ? 0.96 : 0.8, during(0, 0.1, built));
    const lift = during(37, 38.2, t);
    g.scale.setScalar(scale);
    g.position.set(
      mix(roadX(z), SITE.x, there),
      mix(0.72 * scale, tall ? 5.6 : 4.8, lift),
      z,
    );
    const roll = Math.sin(z * 0.6);
    g.rotation.set(
      roll * 0.03 * (1 - there),
      mix(0.5 * Math.cos((Math.PI * (z + 34)) / 28), 0, there) +
        mix(0, tall ? 0 : -0.14, lift) +
        0.16 * built * (tall ? 0 : 1),
      Math.sin(t * 6) * 0.05 * (1 - there),
    );

    const load = during(0.1, BURST, hurry);
    const hot = during(0.22, 0.6, hurry);
    const crack = Math.min(1, Math.max(0, (hurry - CRACK) / (BURST - CRACK)));
    const fly =
      1 - Math.pow(1 - Math.min(1, Math.max(0, (hurry - BURST) / 0.2)), 3);
    const age = Math.max(0, t - (37.4 + BURST * 4.6));
    const shake = hot * (1 - fly) * 0.03;
    const broken = hurry > CRACK;
    const u = shardUniforms;
    u.uCrack.value = crack * (0.35 + 0.65 * crack) + fly;
    u.uFly.value = fly;
    u.uAge.value = age;

    PARTS.forEach((p, i) => {
      const o = boxes.current[i];
      if (!o) return;
      const h = heap[i]!;
      // one more box every little while: it keeps growing on its way
      const added = during(9.5 + i * 2.6, 10.1 + i * 2.6, t);
      const back = during(p.at - 0.05, p.at + 0.1, built);
      const { v } = tmp.current;
      v.copy(h.at);
      v.x += Math.sin(c * 47 + i * 9) * shake;
      v.y += Math.cos(c * 53 + i * 5) * shake + (1 - added) * 1.4;
      u.uFrom.value[i]!.copy(v);
      u.uTo.value[i]!.copy(place[i]!);
      u.uBack.value[i] = back;
      const done = back > 0.995;
      o.visible = (!broken && added > 0.001) || done;
      o.position.copy(done ? place[i]! : v);
      if (done) o.position.y += Math.sin(c * 0.9 + i) * 0.012;
      o.rotation.z = done ? 0 : h.tilt * 0.3;
      o.scale.setScalar(done ? 1 : Math.max(0.001, added) * 0.999);
      const m = boxMaterials[i]!;
      m.emissive.set('#ff2f4c');
      m.emissiveIntensity = done
        ? 0
        : hot * (0.05 + 0.03 * Math.sin(c * 14 + i));
      const settle = done ? 1 - during(p.at + 0.1, p.at + 0.2, built) : 0;
      if (settle > 0) {
        m.emissive.set('#8fa0ff');
        m.emissiveIntensity = settle * 0.9;
      }
      m.envMapIntensity = mix(2.4, 1.6, look.day);
      const [was, is] = o.children.slice(1, 3) as Mesh[];
      was!.visible = !done;
      is!.visible = done;
      (is!.material as MeshBasicMaterial).opacity = during(
        p.at + 0.09,
        p.at + 0.14,
        built,
      );

      // the heat inside, seen through the cracks
      const k = cores.current[i];
      if (k) {
        k.visible = crack > 0.02 && fly < 0.6;
        k.position.copy(v);
        k.scale.setScalar(Math.max(0.001, 0.86 * (1 - fly / 0.6)));
      }
    });
    core.color.copy(RED).multiplyScalar(0.5 + 0.8 * crack);
    if (pieces.current) {
      pieces.current.visible = broken && built < 0.99;
      shardMaterial.envMapIntensity = mix(2.4, 1.6, look.day);
      shardMaterial.emissive.set('#ff2f4c');
      shardMaterial.emissiveIntensity = crack * (1 - fly) * 0.04;
    }

    const day = look.day > 0.5;
    LINKS.forEach(([a, b], i) => {
      const w = lines.current[i];
      if (!w) return;
      const x = wires[i]!.uniforms;
      const from = Math.max(PARTS[a]!.at, PARTS[b]!.at) + 0.1;
      x.uDraw!.value = during(from, from + 0.08, built);
      x.uTime!.value = c;
      x.uColor!.value.set(day ? '#3a3b46' : '#a4a8c2');
      if (day) x.uPulse!.value.set('#ff5f92');
      else x.uPulse!.value.copy(ICE);
      w.visible = x.uDraw!.value > 0.001;
    });
    if (knots.current) {
      const x = tangleMaterial.uniforms;
      x.uDraw!.value = during(26, 37, t);
      x.uTime!.value = c * (1 + hot * 3);
      x.uAlpha!.value = (1 - 0.75 * crack) * (1 - during(0.02, 0.2, fly));
      x.uColor!.value.set(day ? '#6d6f80' : '#8d91ab').lerp(RED, hot);
      x.uPulse!.value.copy(ICE).lerp(RED, hot);
      knots.current.visible = x.uAlpha!.value > 0.01 && t < 43;
    }

    // visitors stream in; later they are shared out between the copies
    const mob = people.current;
    if (mob) {
      const flowing = during(0.16, 0.3, built);
      const { v, m, q, s } = tmp.current;
      mob.visible = flowing > 0 || (load > 0 && fly < 0.9);
      if (mob.visible)
        crowd.forEach((w, i) => {
          const later = built > 0.1;
          const show = later
            ? flowing * (w.when < 0.55 ? 1 : 0)
            : w.when < load * load
              ? 1 - fly
              : 0;
          const k = (w.off + c * 0.16 * w.speed) % 1;
          const x0 = tall ? w.y * 1.6 : -4.2 - w.far * 0.8;
          const y0 = tall ? 2.6 + w.far * 1.1 : w.y * 1.5;
          if (later) {
            const lb = place[0]!;
            const app = place[w.app]!;
            const end = place[w.far < 0.4 ? 4 : 6]!;
            v.set(x0, y0, 0);
            if (k < 0.4) v.lerp(lb, smooth(k / 0.4));
            else if (k < 0.7) v.copy(lb).lerp(app, smooth((k - 0.4) / 0.3));
            else
              v.copy(app).lerp(
                end,
                smooth((k - 0.7) / 0.3) * (built > 0.76 ? 1 : 0),
              );
          } else {
            const e = near(k);
            v.set(
              mix(x0, tall ? w.y * 0.8 : -1.1, e),
              mix(y0, tall ? 0.7 : w.y * 0.5, e),
              0.3,
            );
          }
          s.setScalar(Math.max(0.0001, 0.03 * show * Math.min(1, k * 25)));
          mob.setMatrixAt(i, m.compose(v, q, s));
        });
      mob.instanceMatrix.needsUpdate = true;
      const paint = mob.material as MeshBasicMaterial;
      if (built > 0.1) paint.color.set(day ? '#ff5f92' : '#e4e6f2');
      else paint.color.set(day ? '#33343f' : '#d5d8e8').lerp(RED, hot);
    }
  });

  return (
    <group ref={root}>
      {PARTS.map((p, i) => (
        <group key={p.is}>
          <group
            ref={(m) => {
              boxes.current[i] = m;
            }}
          >
            <mesh
              geometry={block(widths[i]!, H, D, 0.07)}
              material={boxMaterials[i]}
              castShadow
            />
            {labels[i]!.map((l, k) => (
              <mesh key={k} position={[0, 0, D / 2 + 0.012]} renderOrder={5}>
                <planeGeometry args={[TYPE * l.aspect, TYPE]} />
                <meshBasicMaterial
                  alphaMap={l.map}
                  transparent
                  depthWrite={false}
                />
              </mesh>
            ))}
          </group>
          <mesh
            ref={(m) => {
              cores.current[i] = m;
            }}
            geometry={block(widths[i]!, H, D, 0.07)}
            material={core}
            visible={false}
          />
        </group>
      ))}
      <mesh
        ref={pieces}
        geometry={cut}
        material={shardMaterial}
        customDepthMaterial={shardDepth}
        castShadow
        frustumCulled={false}
        visible={false}
      />
      {links.map((g, i) => (
        <mesh
          key={i}
          ref={(m) => {
            lines.current[i] = m;
          }}
          geometry={g}
          material={wires[i]}
        />
      ))}
      <group ref={knots}>
        {tangle.map((g, i) => (
          <mesh
            key={i}
            geometry={g}
            material={tangleMaterial}
            renderOrder={6}
          />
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
