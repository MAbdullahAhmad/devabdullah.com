'use client';

import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import {
  Color,
  DoubleSide,
  Matrix4,
  MeshPhysicalMaterial,
  ShaderMaterial,
  Vector3,
  type Group,
  type InstancedMesh,
  type Mesh,
  type Texture,
} from 'three';
import { file } from './files';
import { block, paint } from './materials';
import { during } from './motion';
import { mix } from './palette';
import { stops } from './scenes';
import { Board, risen, stay, Step, Stop, TOP } from './Stop';
import { film } from './store';
import { Tag } from './Tag';

const me = stops[1];
const COLS = 4;
const ROWS = 3;
/** the one the search finds */
const HIT = 6;
const SIZE = 0.86;

const orange = new MeshPhysicalMaterial({
  color: '#f0772f',
  roughness: 0.2,
  clearcoat: 1,
});
const cabin = new MeshPhysicalMaterial({
  color: '#ffffff',
  roughness: 0.18,
  clearcoat: 1,
});
/** real fleets are never one color */
const CABS = [
  '#d8432f',
  '#f1f0ed',
  '#1f6fd0',
  '#f0772f',
  '#2b2d36',
  '#149e90',
].map((c) => new Color(c));
const cargo = new MeshPhysicalMaterial({
  color: '#ffffff',
  roughness: 0.3,
  clearcoat: 0.8,
});
const beam = new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: DoubleSide,
  uniforms: { uAlpha: { value: 0 } },
  vertexShader:
    'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: /* glsl */ `
    varying vec2 vUv;
    uniform float uAlpha;
    void main() {
      float a = pow(clamp(1.0 - vUv.y, 0.0, 1.0), 1.6) * 0.5 + smoothstep(0.03, 0.0, vUv.y) * 0.9;
      gl_FragColor = vec4(vec3(1.7, 0.8, 0.35), a * uAlpha);
    }`,
});

const place = (i: number) => ({
  x: ((i % COLS) - (COLS - 1) / 2) * 3.35 + (Math.floor(i / COLS) % 2) * 0.5,
  z: 0.7 + Math.floor(i / COLS) * 1.75,
});

/** CarrierScout: a light passes over a yard of trucks and one lifts out. */
export function Trucks({ screen }: { screen: Texture }) {
  const { nodes } = useGLTF(file('parts.glb'));
  const geo = (n: string) => (nodes[n] as Mesh).geometry;
  const boxes = useRef<InstancedMesh>(null);
  const cabs = useRef<InstancedMesh>(null);
  const darks = useRef<InstancedMesh>(null);
  const board = useRef<Group>(null);
  const scan = useRef<Mesh>(null);
  const ring = useRef<Mesh>(null);
  const tag = useRef<Group>(null);
  const logo = useRef<(Mesh | null)[]>([]);
  const tmp = useRef({
    m: new Matrix4(),
    c: new Color(),
    s: new Vector3(SIZE, SIZE, SIZE),
  });
  const count = COLS * ROWS;
  const lit = useMemo(
    () => ({ on: new Color('#ffffff'), off: new Color('#6d6e79') }),
    [],
  );

  useFrame(({ clock }) => {
    const c = clock.elapsedTime;
    const q = stay(me.from, me.to);
    if (board.current)
      board.current.position.y = mix(-3.6, 4.5, risen(me.from));
    const pass = during(0.08, 0.5, q);
    const x = mix(-8, 8, pass);
    if (scan.current) scan.current.position.x = x;
    beam.uniforms.uAlpha!.value =
      during(0.04, 0.1, q) * (1 - during(0.48, 0.54, q));
    const lift = during(0.46, 0.66, q);
    const { m, c: tint } = tmp.current;
    for (let i = 0; i < count; i++) {
      const at = place(i);
      const p = risen(me.from, 0.05 + (i % COLS) * 0.05);
      const up = i === HIT ? lift : 0;
      m.makeRotationY(up * 0.55 + Math.sin(c * 0.6) * 0.05 * up);
      m.scale(tmp.current.s);
      m.setPosition(
        at.x + up * 0.3,
        mix(-1.6, TOP, p) + up * 2.1 + Math.sin(c * 1.1) * 0.06 * up,
        at.z + up * 1.2,
      );
      for (const r of [boxes, cabs, darks]) r.current?.setMatrixAt(i, m);
      // trucks the light has passed go quiet, except the match
      const quiet =
        i === HIT
          ? 0
          : during(at.x - 0.4, at.x + 0.5, x) * during(0.05, 0.1, q);
      cabs.current?.setColorAt(i, CABS[(i * 5 + 1) % CABS.length]!);
      boxes.current?.setColorAt(i, tint.lerpColors(lit.on, lit.off, quiet));
    }
    for (const r of [boxes, cabs, darks])
      if (r.current) r.current.instanceMatrix.needsUpdate = true;
    if (boxes.current?.instanceColor)
      boxes.current.instanceColor.needsUpdate = true;

    const h = place(HIT);
    if (ring.current) {
      const beat = (c * 0.6) % 1;
      ring.current.visible = lift > 0.02;
      ring.current.position.set(h.x + 0.3, TOP + 0.05, h.z + 1.2);
      ring.current.scale.setScalar(lift * (1.5 + beat * 0.9));
    }
    if (tag.current) {
      const s = during(0.62, 0.74, q);
      tag.current.visible = s > 0.01;
      tag.current.position.set(h.x + 0.4, TOP + 4.15, h.z + 1.3);
      tag.current.scale.setScalar(s);
    }
    logo.current.forEach((o, i) => {
      if (!o) return;
      const p = during(
        me.from - 0.5 + i * 0.12,
        me.from + 0.3 + i * 0.12,
        film.time,
      );
      const cx = (i % 2 ? 1 : -1) * 0.56;
      const cy = (i < 2 ? 1 : -1) * 0.56;
      o.position.set(mix(cx * 5, cx, p), mix(cy * 4 - 3, cy, p), (1 - p) * 4);
      o.rotation.set((1 - p) * 2, (1 - p) * 3, 0);
      o.scale.setScalar(Math.max(0.001, p));
    });
  });

  return (
    <Stop {...me}>
      <Step w={15} d={10.4} tone={paint.coral} />
      <group position={[0.9, 0, -3.3]}>
        <Board ref={board} map={screen} w={11.2} h={7} />
      </group>
      <group position={[-6.5, 6.6, -1.8]} rotation-z={0.22}>
        {[0, 1, 2, 3].map((i) => (
          <mesh
            key={i}
            ref={(m) => {
              logo.current[i] = m;
            }}
            geometry={block(1.04, 1.04, 0.42, 0.08)}
            material={i === 3 ? paint.white : orange}
            castShadow
          />
        ))}
      </group>
      <instancedMesh
        ref={boxes}
        args={[geo('truck_box'), cargo, count]}
        castShadow
        receiveShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={cabs}
        args={[geo('truck_cab'), cabin, count]}
        castShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={darks}
        args={[geo('truck_dark'), paint.black, count]}
        castShadow
        frustumCulled={false}
      />
      <mesh
        ref={scan}
        material={beam}
        position={[0, 2.2, 2.4]}
        rotation-y={Math.PI / 2}
        renderOrder={4}
      >
        <planeGeometry args={[7, 3.6]} />
      </mesh>
      <mesh ref={ring} rotation-x={-Math.PI / 2} renderOrder={4}>
        <ringGeometry args={[0.92, 1, 64]} />
        <meshBasicMaterial
          color={[2, 0.8, 0.3]}
          transparent
          depthWrite={false}
        />
      </mesh>
      <group ref={tag} visible={false}>
        <Tag text="96% match" color="#f0772f" ink="#ffffff" />
      </group>
    </Stop>
  );
}
