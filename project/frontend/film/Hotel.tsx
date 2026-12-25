'use client';

import { useGLTF, useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import {
  Color,
  Matrix4,
  MeshBasicMaterial,
  Quaternion,
  Vector3,
  type Group,
  type InstancedMesh,
  type Mesh,
  type Texture,
} from 'three';
import { file } from './files';
import { block, card, paint } from './materials';
import { during, rand } from './motion';
import { mix } from './palette';
import { stops } from './scenes';
import { Board, risen, stay, Step, Stop, TOP } from './Stop';
import { film } from './store';
import { Tag } from './Tag';

const me = stops[3];
const FLOORS = 7;
const TALL = 1.16;
const FRONT = 6;
const SIDE = 4;
const W = 5.4;
const D = 3.8;
const windows = FLOORS * (FRONT + SIDE);
const pane = new MeshBasicMaterial({ toneMapped: false });
/** the room the guest is checked in to: floor, window */
const ROOM = 5 * (FRONT + SIDE) + 3;

/** HTask and Enta AI: the hotel stacks up, its windows come on, the bell
 *  rings at the kiosk, and the guest's room lights up. */
export function Hotel({ screen }: { screen: Texture }) {
  const { nodes } = useGLTF(file('parts.glb'));
  const sign = useTexture(file('enta.png'));
  const floors = useRef<(Mesh | null)[]>([]);
  const glass = useRef<InstancedMesh>(null);
  const roof = useRef<Group>(null);
  const board = useRef<Group>(null);
  const bell = useRef<Group>(null);
  const waves = useRef<(Mesh | null)[]>([]);
  const pass = useRef<Group>(null);
  const tag = useRef<Group>(null);
  const cells = useMemo(() => {
    const next = rand(77);
    const turn = new Quaternion().setFromAxisAngle(
      new Vector3(0, 1, 0),
      Math.PI / 2,
    );
    return Array.from({ length: windows }, (_, i) => {
      const f = Math.floor(i / (FRONT + SIDE));
      const k = i % (FRONT + SIDE);
      const front = k < FRONT;
      return {
        f,
        x: front ? (k - (FRONT - 1) / 2) * 0.82 : W / 2 + 0.012,
        z: front ? D / 2 + 0.012 : (k - FRONT - (SIDE - 1) / 2) * 0.82,
        turn: front ? new Quaternion() : turn,
        when: next(),
        warm: next(),
      };
    });
  }, []);
  const tmp = useRef({
    m: new Matrix4(),
    p: new Vector3(),
    s: new Vector3(),
    c: new Color(),
    off: new Color('#23242c'),
    on: new Color(1.7, 1.22, 0.66),
    rose: new Color(2.4, 0.75, 1.2),
  });
  useLayoutEffect(() => {
    glass.current?.setColorAt(0, new Color());
  }, []);

  useFrame(({ clock }) => {
    const c = clock.elapsedTime;
    const q = stay(me.from, me.to);
    const floor = (f: number) => {
      const p = risen(me.from, f * 0.1);
      // from above the tower is short: the floors sit inside each other
      return mix(-1, f * TALL * mix(0.55, 1, p), p) + 0.55;
    };
    floors.current.forEach((m, f) => {
      if (!m) return;
      m.position.y = TOP + floor(f);
    });
    const { m, p, s, c: tint, off, on, rose } = tmp.current;
    const ring = during(0.46, 0.52, q);
    const key = during(0.62, 0.86, q);
    cells.forEach((w, i) => {
      p.set(w.x, TOP + floor(w.f), w.z);
      m.compose(p, w.turn, s.set(0.56, 0.68, 1));
      glass.current?.setMatrixAt(i, m);
      const lit = during(0.06 + w.when * 0.4, 0.12 + w.when * 0.4, q);
      const room = i === ROOM ? during(0.82, 0.9, q) : 0;
      tint
        .lerpColors(off, on, i === ROOM ? 0 : lit * (0.35 + 0.65 * w.warm))
        .lerp(rose, room);
      glass.current?.setColorAt(i, tint);
    });
    if (glass.current) {
      glass.current.instanceMatrix.needsUpdate = true;
      if (glass.current.instanceColor)
        glass.current.instanceColor.needsUpdate = true;
    }
    if (roof.current) roof.current.position.y = TOP + floor(FLOORS - 1) + 0.6;
    if (board.current)
      board.current.position.y = mix(-3.4, 2.95, risen(me.from, 0.2));
    if (bell.current) {
      const hit = Math.max(0, 1 - Math.abs(q - 0.48) / 0.05);
      bell.current.position.y = mix(-1.6, TOP, risen(me.from, 0.35));
      bell.current.scale.set(
        1.15 + hit * 0.06,
        1.15 - hit * 0.16,
        1.15 + hit * 0.06,
      );
    }
    waves.current.forEach((o, i) => {
      if (!o) return;
      const k = Math.min(1, Math.max(0, (q - 0.48 - i * 0.05) / 0.2));
      o.visible = k > 0 && k < 1;
      o.scale.setScalar(1.1 + k * 2.6);
      (o.material as MeshBasicMaterial).opacity = (1 - k) * 0.9;
    });
    // the key leaves the kiosk and goes up to the room
    if (pass.current) {
      pass.current.visible = ring > 0 && key < 0.995;
      const at = cells[ROOM]!;
      pass.current.position.set(
        mix(3.4, at.x - 2.6, key),
        mix(5.6, TOP + floor(at.f), key) + Math.sin(key * Math.PI) * 1.3,
        mix(3.2, -2.2 + at.z + 0.3, key),
      );
      pass.current.rotation.set(
        0.15,
        Math.sin(c * 1.2) * 0.25 + key * 6.283,
        0.1,
      );
      pass.current.scale.setScalar(ring * mix(1, 0.4, key));
    }
    if (tag.current) {
      const k = during(0.86, 0.94, q);
      const at = cells[ROOM]!;
      tag.current.visible = k > 0.01 && film.time < me.to + 0.6;
      tag.current.position.set(
        at.x - 2.6,
        TOP + floor(at.f) + 1,
        -2.2 + at.z + 0.5,
      );
      tag.current.scale.setScalar(k);
    }
  });

  return (
    <Stop {...me}>
      <Step w={15} d={11} tone={paint.sand} />
      <group position={[-2.6, 0, -2.2]}>
        {Array.from({ length: FLOORS }, (_, f) => (
          <mesh
            key={f}
            ref={(m) => {
              floors.current[f] = m;
            }}
            geometry={block(W, TALL - 0.09, D, 0.1)}
            material={f % 3 === 2 ? paint.sand : paint.white}
            castShadow
            receiveShadow
          />
        ))}
        <instancedMesh
          ref={glass}
          args={[undefined, pane, windows]}
          frustumCulled={false}
        >
          <planeGeometry args={[1, 1]} />
        </instancedMesh>
        <group ref={roof}>
          <mesh
            geometry={block(4.4, 0.16, 0.5, 0.06)}
            material={paint.graphite}
            position={[0, 0.02, 1]}
            castShadow
          />
          <mesh position={[0, 1.2, 1]} renderOrder={4}>
            <planeGeometry args={[4.1, 2.24]} />
            <meshBasicMaterial
              map={sign}
              transparent
              alphaTest={0.1}
              color={[1.5, 1.4, 1.2]}
            />
          </mesh>
        </group>
      </group>
      <group position={[3.4, 0, 1.6]} rotation-y={-0.12}>
        <Board ref={board} map={screen} w={6.3} h={3.94} />
      </group>
      <group ref={bell} position={[-4.4, 0, 3.4]}>
        <BellParts mesh={nodes.bell!} />
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            ref={(m) => {
              waves.current[i] = m;
            }}
            rotation-x={-Math.PI / 2}
            position={[0, 0.7, 0]}
            renderOrder={4}
          >
            <ringGeometry args={[0.94, 1, 64]} />
            <meshBasicMaterial
              color={[2, 1.7, 1.1]}
              transparent
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
      <group ref={pass} visible={false}>
        <mesh
          geometry={card(1.5, 0.95, 0.05, 0.12)}
          material={paint.white}
          castShadow
        />
        <mesh
          geometry={block(1.2, 0.16, 0.07, 0.03)}
          material={paint.rose}
          position={[0, 0.2, 0.01]}
        />
      </group>
      <group ref={tag} visible={false}>
        <Tag text="Room ready" color="#ffffff" />
      </group>
    </Stop>
  );
}

function BellParts({ mesh }: { mesh: { traverse: Mesh['traverse'] } }) {
  const parts = useMemo(() => {
    const list: Mesh[] = [];
    mesh.traverse((o) => {
      if ((o as Mesh).isMesh) list.push(o as Mesh);
    });
    return list;
  }, [mesh]);
  return parts.map((m) => (
    <mesh
      key={m.uuid}
      geometry={m.geometry}
      material={
        (m.material as { name: string }).name === 'metal'
          ? paint.brass
          : paint.black
      }
      castShadow
    />
  ));
}
