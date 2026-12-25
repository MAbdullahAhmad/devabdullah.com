'use client';

import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import {
  Color,
  Matrix4,
  MeshPhysicalMaterial,
  Quaternion,
  Euler,
  Vector3,
  type InstancedMesh,
  type Mesh,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { rand } from './motion';
import { look, mix, smooth } from './palette';
import { LOOKS_AT } from './scenes';
import { film } from './store';
import { sceneTrack } from './timeline';
import { paint } from './materials';

type Spot = {
  p: [number, number, number];
  s: [number, number, number];
  c: string;
  /** turn around the viewing axis */
  r?: number;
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
      const s = on ? 0.1 : 0.052 + 0.03 * (r / 9);
      list.push({
        p: [
          Math.cos(a) * rad,
          Math.sin(a) * rad,
          Math.sin(a * 3 + r) * 0.07 + (8 - r) * 0.045,
        ],
        s: [s, s, s],
        c: on ? '#ff6f9c' : ['#3a66d6', '#4fa587', '#d99143'][(i + r) % 3]!,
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

/** A forged wheel: dark carbon tiles around ten bright spokes. */
function wheel(n: number): Spot[] {
  const list: Spot[] = [];
  const add = (
    a: number,
    r: number,
    z: number,
    s: [number, number, number],
    c: string,
  ) => {
    if (list.length < n)
      list.push({ p: [Math.cos(a) * r, Math.sin(a) * r, z], s, c, r: a });
  };
  const dark = ['#15161f', '#23252f', '#0d0e15'];
  // rim, then ten split spokes, then the hub
  for (let i = 0; i < 60; i++)
    for (const z of [-0.2, 0, 0.2])
      add(
        (i / 60) * 6.2832,
        1.0,
        z,
        [0.05, 0.098, 0.19],
        i % 6 === 0 ? '#c9cad6' : '#dfe3ff',
      );
  for (let k = 0; k < 10; k++)
    for (const side of [-1, 1])
      for (let i = 0; i < 7; i++) {
        const t = i / 6;
        const r = 0.24 + t * 0.7;
        add(
          (k / 10) * 6.2832 + (side * (0.035 + 0.055 * t)) / (0.35 + t * 0.6),
          r,
          0.16 - 0.1 * t,
          [0.135, 0.06, 0.09],
          i === 6 ? '#c9cad6' : '#eceeff',
        );
      }
  for (let i = 0; i < 16; i++)
    add((i / 16) * 6.2832, 0.17, 0.2, [0.07, 0.066, 0.12], '#b9c1ff');
  add(0, 0, 0.24, [0.17, 0.17, 0.08], '#ff5f92');
  // the tyre: three rows of tiles, each row shifted by half a tile
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 70; i++)
      for (const z of [-0.24, 0, 0.24])
        add(
          ((i + (row % 2) / 2) / 70) * 6.2832,
          1.1 + row * 0.095,
          z * (1 - row * 0.06),
          [0.09, 0.104 + row * 0.008, 0.225],
          dark[(i + row + (z > 0 ? 1 : 0)) % 3]!,
        );
  return list;
}

/** One set of pieces that rebuilds itself into the look of four products. */
export function Looks({ count }: { count: number }) {
  const ref = useRef<InstancedMesh>(null);
  const disc = useRef<Mesh>(null);
  const geometry = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 3, 0.26), []);
  const material = useMemo(
    () =>
      new MeshPhysicalMaterial({
        roughness: 0.1,
        metalness: 0.12,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        iridescence: 0.35,
        color: new Color(1.35, 1.35, 1.35),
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
        r: o.r ?? 0,
      }));
    };
    const cloud = Array.from({ length: count }, () => {
      const a = next() * 6.283;
      const r = 3 + next() * 5;
      return {
        p: new Vector3(Math.cos(a) * r, Math.sin(a) * r * 0.7, -6 + next() * 8),
        s: new Vector3().setScalar(0.03 + next() * 0.05),
        c: new Color('#c9cad6'),
        r: 0,
      };
    });
    const gone = cloud.map((o) => ({
      p: new Vector3(o.p.x * 1.2, o.p.y * 1.2, 7),
      s: o.s,
      c: new Color('#c9cad6'),
      r: 0,
    }));
    const raw = [rings(count), blocks(count), skyline(count), wheel(count)].map(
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
    if (disc.current) disc.current.visible = film.time < 35;
    if (!mesh.visible) return;
    // when each change starts, as a part of this scene
    const at = [0.0, 0.28, 0.485, 0.69, 0.93];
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
      e.set(swing * turn * 0.7, swing * turn, swing * r * 3 + mix(A.r, B.r, t));
      m.compose(p, rot.setFromEuler(e), s);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c.lerpColors(A.c, B.c, t));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    const T = clock.elapsedTime;
    const face = k === 0 ? 0 : 1;
    const fit = 3.5;
    mesh.position.set(LOOKS_AT.x, 4.9, LOOKS_AT.z);
    mesh.rotation.set(
      0.02 + 0.05 * smooth((q - 0.27) / 0.12),
      -0.95 + q * 1.5 * face - 0.62 * face + Math.sin(T * 0.3) * 0.06,
      // the wheel turns slowly
      smooth((q - 0.7) / 0.14) * T * 0.16,
    );
    const small = 1 - 0.3 * smooth((q - 0.7) / 0.14);
    mesh.scale.setScalar(fit * small);
    mesh.position.y -= 1.2 * smooth((q - 0.7) / 0.14);
    (mesh.material as MeshPhysicalMaterial).envMapIntensity = mix(
      1.5,
      1,
      look.day,
    );
  });
  return (
    <>
      <mesh
        ref={disc}
        material={paint.graphite}
        position={[LOOKS_AT.x, 0.25, LOOKS_AT.z]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[7, 7.3, 0.5, 96]} />
      </mesh>
      <instancedMesh
        ref={ref}
        args={[geometry, material, count]}
        frustumCulled={false}
        castShadow
        receiveShadow
        visible={false}
      />
    </>
  );
}
