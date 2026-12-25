'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import {
  BackSide,
  BoxGeometry,
  Color,
  Matrix4,
  MeshPhysicalMaterial,
  ShaderMaterial,
  Vector3,
  type Group,
  type InstancedMesh,
  type Mesh,
} from 'three';
import { block } from './materials';
import { during, rand } from './motion';
import { look, mix } from './palette';
import { film } from './store';

const CELL = 2.5;
const WIDE = 5; // blocks across
const HIGH = 4;
const DEEP = 27;
const START = 68;
const Y = 34;

const glass = new MeshPhysicalMaterial({
  color: '#0b0c10',
  roughness: 0.05,
  metalness: 0.35,
  clearcoat: 1,
  clearcoatRoughness: 0.02,
  transparent: true,
  opacity: 0.86,
  envMapIntensity: 3,
  fog: false,
});

/** Light behind the blocks. It shows as thin lines in the gaps. */
const lines = new ShaderMaterial({
  side: BackSide,
  uniforms: {
    uTime: { value: 0 },
    uHead: { value: 0 },
    uOn: { value: 0 },
    uLow: { value: new Color() },
    uHigh: { value: new Color() },
  },
  vertexShader: /* glsl */ `
    varying vec3 vP;
    void main() { vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
  fragmentShader: /* glsl */ `
    varying vec3 vP;
    uniform float uTime, uHead, uOn;
    uniform vec3 uLow, uHigh;
    void main() {
      float d = uHead - vP.z;
      // rings of light running ahead, and one rose spark among them
      float run = pow(0.5 + 0.5 * sin(d * 0.42 - uTime * 2.6), 10.0);
      float spark = smoothstep(0.985, 1.0, sin(d * 0.12 - uTime * 0.9)) * step(0.0, sin(vP.x * 2.0 + vP.y));
      // only the seams between the blocks are lit
      vec3 q = abs(fract((vP - vec3(1.25, 34.0, 66.75)) / 2.5 + 0.5) - 0.5) * 2.5;
      bool side = abs(vP.x) > 7.2;
      float gap = min(side ? q.y : q.x, q.z);
      float seam = smoothstep(0.2, 0.06, gap);
      vec3 c = mix(uLow, uHigh, 0.18 + 0.82 * run) + vec3(1.6, 0.3, 0.7) * spark;
      c *= mix(0.55, 1.0, smoothstep(0.0, 34.0, d));
      gl_FragColor = vec4(mix(vec3(0.004, 0.004, 0.008), c, seam) * uOn, 1.0);
    }`,
});

/** The way in: a run through dark, polished blocks with light between them. */
export function Tunnel() {
  const root = useRef<Group>(null);
  const mesh = useRef<InstancedMesh>(null);
  const list = useMemo(() => {
    const next = rand(909);
    const out: {
      p: Vector3;
      n: Vector3;
      s: number;
      push: number;
      z: number;
    }[] = [];
    const hw = (WIDE * CELL) / 2;
    const hh = (HIGH * CELL) / 2;
    for (let k = 0; k < DEEP; k++) {
      const z = START - k * CELL;
      const add = (x: number, y: number, nx: number, ny: number) =>
        out.push({
          p: new Vector3(x, y, z),
          n: new Vector3(nx, ny, 0),
          s: next(),
          push: next() < 0.2 ? 0.35 + next() * 0.95 : next() * 0.22,
          z,
        });
      for (let i = 0; i < WIDE; i++) {
        const x = (i - (WIDE - 1) / 2) * CELL;
        add(x, hh + CELL / 2, 0, -1);
        add(x, -hh - CELL / 2, 0, 1);
      }
      for (let j = 0; j < HIGH; j++) {
        const y = (j - (HIGH - 1) / 2) * CELL;
        add(hw + CELL / 2, y, -1, 0);
        add(-hw - CELL / 2, y, 1, 0);
      }
    }
    return out;
  }, []);
  const tmp = useRef({ m: new Matrix4(), p: new Vector3() });

  useFrame(({ clock, camera }) => {
    const g = root.current;
    if (!g) return;
    const t = film.time;
    g.visible = t > 9.25 && t < 13.1;
    if (!g.visible) return;
    const c = clock.elapsedTime;
    const { m, p } = tmp.current;
    const grow = during(9.3, 10.5, t);
    list.forEach((b, i) => {
      // blocks far ahead arrive first and slide into the wall
      const far = Math.min(1, (START - b.z) / 60);
      const k = Math.min(
        1,
        Math.max(0, grow * 2.2 - (1 - far) * 0.9 - b.s * 0.3),
      );
      const e = 1 - Math.pow(1 - k, 3);
      const near = Math.exp(-Math.pow((camera.position.z - 9 - b.z) / 9, 2));
      const push =
        b.push * (0.75 + 0.25 * Math.sin(c * 0.8 + b.s * 40)) +
        near * b.s * 0.5;
      p.copy(b.p).addScaledVector(b.n, push - (1 - e) * 7);
      p.y += Y;
      const s = e * 0.965;
      m.makeScale(s, s, s).setPosition(p);
      mesh.current?.setMatrixAt(i, m);
    });
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
    glass.envMapIntensity = mix(1.9, 1.4, look.day);
    const u = lines.uniforms;
    u.uTime!.value = c;
    u.uHead!.value = camera.position.z;
    u.uOn!.value = during(9.7, 10.7, t);
    u.uLow!.value.setRGB(0.2, 0.21, 0.34);
    u.uHigh!.value.setRGB(1.7, 1.75, 2.1);
  });
  const length = DEEP * CELL;
  return (
    <group ref={root} visible={false}>
      <instancedMesh
        ref={mesh}
        args={[block(CELL, CELL, CELL, 0.16), glass, list.length]}
        frustumCulled={false}
        renderOrder={1}
      />
      <Shell length={length} />
    </group>
  );
}

/** Four walls of light, open at both ends. */
function Shell({ length }: { length: number }) {
  const ref = useRef<Mesh>(null);
  const geometry = useMemo(() => {
    const g = new BoxGeometry(
      WIDE * CELL + CELL * 0.9,
      HIGH * CELL + CELL * 0.9,
      length,
    );
    g.setDrawRange(0, 24);
    return g;
  }, [length]);
  useFrame(() => {
    if (ref.current) ref.current.visible = film.time > 9.7;
  });
  return (
    <mesh
      ref={ref}
      geometry={geometry}
      material={lines}
      position={[0, Y, START + CELL / 2 - length / 2]}
    />
  );
}
