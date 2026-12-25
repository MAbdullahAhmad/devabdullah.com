'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import {
  Color,
  Matrix4,
  MeshPhysicalMaterial,
  Quaternion,
  Euler,
  Vector3,
  type InstancedMesh,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { rand } from './motion';
import { look, mix, smooth } from './palette';
import { sceneTrack } from './timeline';

type Spot = {
  p: [number, number, number];
  s: [number, number, number];
  c: string;
};

/** Nine rings of dots around one centre. */
function rings(n: number): Spot[] {
  const list: Spot[] = [];
  const total = 9 * 10; // sum of ring weights
  for (let r = 0; r < 9; r++) {
    const m = Math.round((n * (r * 2 + 2)) / total);
    for (let i = 0; i < m && list.length < n; i++) {
      const a = (i / m) * Math.PI * 2 + r * 0.21;
      const rad = 0.16 + r * 0.135;
      const on = (i * 7 + r * 5) % 23 === 0;
      const s = on ? 0.075 : 0.034 + 0.02 * (r / 9);
      list.push({
        p: [
          Math.cos(a) * rad,
          Math.sin(a) * rad,
          Math.sin(a * 3 + r) * 0.07 + (8 - r) * 0.045,
        ],
        s: [s, s, s],
        c: on ? '#1fd18b' : ['#5aa9ff', '#2b7be0', '#9ccbff'][(i + r) % 3]!,
      });
    }
  }
  return list;
}

/** A play castle of bright blocks. */
function blocks(n: number): Spot[] {
  const list: Spot[] = [];
  const colors = ['#ffd23f', '#ff5d8f', '#3fb8ff', '#35d07f', '#8f6bff'];
  const cell = 0.17;
  const top = (x: number, z: number) => {
    const corner = Math.abs(x) >= 5 && Math.abs(z) >= 2;
    if (corner) return 10;
    if (Math.abs(x) <= 1 && Math.abs(z) <= 1) return 13;
    return Math.abs(z) === 3 || Math.abs(x) === 6 ? 5 + ((x + 20) % 2) : 0;
  };
  for (let y = 0; y < 14; y++)
    for (let x = -6; x <= 6; x++)
      for (let z = -3; z <= 3; z++) {
        if (y >= top(x, z)) continue;
        const door = z === 3 && Math.abs(x) <= 1 && y < 3;
        if (door || list.length >= n) continue;
        list.push({
          p: [x * cell, y * cell - 1.05, z * cell],
          s: [cell * 0.94, cell * 0.94, cell * 0.94],
          c: colors[(Math.floor(y / 2) + Math.abs(x) + Math.abs(z)) % 5]!,
        });
      }
  return list;
}

/** A quiet skyline of slim towers. */
function skyline(n: number): Spot[] {
  const next = rand(515);
  const list: Spot[] = [];
  const cols = 11;
  const rows = 5;
  const heights = Array.from({ length: cols * rows }, (_, i) => {
    const x = (i % cols) - 5;
    const z = Math.floor(i / cols) - 2;
    const near = Math.exp(-(x * x) / 10 - (z * z) / 5);
    return 3 + Math.round(near * 13 * (0.5 + next() * 0.7) + next() * 3);
  });
  const w = 0.2;
  for (let y = 0; y < 22; y++)
    for (let i = 0; i < cols * rows; i++) {
      if (y >= heights[i]! || list.length >= n) continue;
      const x = (i % cols) - 5;
      const z = Math.floor(i / cols) - 2;
      const thin = 1 - 0.28 * (y / 22);
      const lit = (y * 5 + i * 3) % 17 === 0;
      list.push({
        p: [x * 0.265, y * 0.112 - 1.05, z * 0.3],
        s: [w * thin, 0.1, w * thin],
        c: lit
          ? '#bfe9dc'
          : ['#f1f5f7', '#d6e2e8', '#0f6f73'][
              (i + (y % 7 === 6 ? 1 : 0)) % 5 === 4 ? 2 : y % 2
            ]!,
      });
    }
  return list;
}

/** A low sports car, built from small carbon tiles. */
function car(n: number): Spot[] {
  const line: [number, number][] = [
    [-1.72, 0.0],
    [-1.68, 0.17],
    [-1.3, 0.27],
    [-0.72, 0.35],
    [-0.12, 0.63],
    [0.42, 0.66],
    [1.0, 0.5],
    [1.5, 0.47],
    [1.72, 0.38],
    [1.74, 0.05],
  ];
  const top = (x: number) => {
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1]!, line[i]!];
      if (x <= b[0]) return mix(a[1], b[1], (x - a[0]) / (b[0] - a[0] || 1));
    }
    return 0;
  };
  const wheels = [-1.08, 1.12];
  const list: Spot[] = [];
  for (const wx of wheels)
    for (const side of [-1, 1])
      for (let i = 0; i < 26; i++) {
        const spoke = i >= 16;
        const a = spoke ? ((i - 16) / 5) * Math.PI * 2 : (i / 16) * Math.PI * 2;
        const r = spoke ? (i % 2 ? 0.17 : 0.09) : 0.27;
        list.push({
          p: [wx + Math.cos(a) * r, 0.0 + Math.sin(a) * r, side * 0.68],
          s: spoke ? [0.07, 0.07, 0.05] : [0.1, 0.1, 0.17],
          c: spoke ? '#cdd6df' : '#0a0b0d',
        });
      }
  const c = 0.105;
  for (const pass of [0, 1])
    for (let x = -1.7; x <= 1.72; x += c)
      for (let y = 0; y < 0.7; y += c)
        for (let z = -6; z <= 6; z++) {
          const t = top(x);
          if (y > t) continue;
          const roof = y > 0.36;
          const wide = roof ? 4 - Math.round((y - 0.36) * 4) : 6;
          if (Math.abs(z) > wide) continue;
          const skin = Math.abs(z) === wide || y + c > t;
          if (skin !== (pass === 0)) continue;
          if (
            Math.abs(z) > 4 &&
            wheels.some((w) => Math.hypot(x - w, y) < 0.34)
          )
            continue;
          if (list.length >= n) return list;
          const glass = roof && x > -0.62 && x < 0.75 && y + c <= t + 0.02;
          const lamp =
            (x < -1.6 || x > 1.62) && y > 0.05 && y < 0.3 && Math.abs(z) > 3;
          list.push({
            p: [x, y, z * 0.112],
            s: [c * 0.92, c * 0.92, 0.104],
            c: lamp
              ? x < 0
                ? '#e8f6ff'
                : '#ff3b45'
              : glass
                ? '#0c2036'
                : (Math.round(x / c) + z) % 2
                  ? '#23272d'
                  : '#343a42',
          });
        }
  return list;
}

/** One set of pieces that rebuilds itself into the look of four products. */
export function Looks({ count }: { count: number }) {
  const ref = useRef<InstancedMesh>(null);
  const size = useThree((s) => s.size);
  const aspect = size.width / size.height;
  const tall = aspect < 0.95;
  const geometry = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 3, 0.2), []);
  const material = useMemo(
    () =>
      new MeshPhysicalMaterial({
        roughness: 0.22,
        metalness: 0.05,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        color: new Color(1.5, 1.5, 1.5),
      }),
    [],
  );
  const { sets, seeds } = useMemo(() => {
    const next = rand(99);
    const fill = (list: Spot[]) => {
      // spare pieces hide inside the shape
      const out = list.slice(0, count);
      while (out.length < count) {
        const o = out[Math.floor(next() * list.length)]!;
        out.push({ ...o, s: [0.001, 0.001, 0.001] });
      }
      return out.map((o) => ({
        p: new Vector3(...o.p),
        s: new Vector3(...o.s),
        c: new Color(o.c),
      }));
    };
    const cloud = Array.from({ length: count }, () => {
      const a = next() * 6.283;
      const r = 3 + next() * 5;
      return {
        p: new Vector3(Math.cos(a) * r, Math.sin(a) * r * 0.7, -6 + next() * 8),
        s: new Vector3().setScalar(0.03 + next() * 0.05),
        c: new Color('#7fb8ff'),
      };
    });
    const gone = cloud.map((o) => ({
      p: new Vector3(o.p.x * 1.2, o.p.y * 1.2, 7),
      s: o.s,
      c: new Color('#7fb8ff'),
    }));
    const raw = [rings(count), blocks(count), skyline(count), car(count)].map(
      fill,
    );
    return {
      sets: [cloud, ...raw, gone],
      seeds: Array.from(
        { length: count },
        () => [next(), next() * 6.283, next()] as const,
      ),
    };
  }, [count]);

  useLayoutEffect(() => {
    // makes room for a color per piece
    ref.current?.setColorAt(0, new Color());
  }, []);

  const tmp = useRef({
    m: new Matrix4(),
    q: new Quaternion(),
    e: new Euler(),
    p: new Vector3(),
    s: new Vector3(),
    c: new Color(),
  });
  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const q = sceneTrack.value.looks;
    mesh.visible = q > 0.001 && q < 0.999;
    if (!mesh.visible) return;
    // when each change starts, as a part of this scene
    const at = [0.02, 0.29, 0.51, 0.73, 0.92];
    const long = 0.13;
    let k = 0;
    while (k < at.length - 1 && q >= at[k + 1]!) k++;
    const local = (q - at[k]!) / long;
    const [a, b] = [sets[k]!, sets[k + 1]!];
    const { m, q: rot, e, p, s, c } = tmp.current;
    for (let i = 0; i < count; i++) {
      const [d, turn, r] = seeds[i]!;
      const t = smooth(local * 1.5 - d * 0.5);
      const A = a[i]!;
      const B = b[i]!;
      p.lerpVectors(A.p, B.p, t);
      const swing = Math.sin(t * Math.PI);
      p.x += Math.cos(turn) * swing * (0.5 + r);
      p.y += Math.sin(turn) * swing * (0.5 + r);
      p.z += Math.sin(turn * 2) * swing * 0.9;
      s.lerpVectors(A.s, B.s, t);
      e.set(swing * turn * 0.7, swing * turn, swing * r * 3);
      m.compose(p, rot.setFromEuler(e), s);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c.lerpColors(A.c, B.c, t));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    const T = clock.elapsedTime;
    const face = k === 0 ? 0 : 1;
    mesh.position.set(
      tall ? 0 : aspect < 1.3 ? 0.6 : 0.95,
      tall ? -0.5 : -0.02,
      -5.7,
    );
    mesh.rotation.set(
      0.06 + 0.16 * smooth((q - 0.27) / 0.12),
      -0.32 + q * 1.5 * face - 0.62 * face + Math.sin(T * 0.3) * 0.06,
      0,
    );
    const small = 1 - 0.3 * smooth((q - 0.7) / 0.14);
    mesh.scale.setScalar((tall ? 0.42 : aspect < 1.3 ? 0.6 : 0.82) * small);
    mesh.position.y += 0.1 * smooth((q - 0.7) / 0.14);
    (mesh.material as MeshPhysicalMaterial).envMapIntensity = mix(
      1.5,
      1,
      look.day,
    );
  });
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, count]}
      frustumCulled={false}
      visible={false}
    />
  );
}
