'use client';

import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import {
  CanvasTexture,
  MeshPhysicalMaterial,
  SRGBColorSpace,
  type Group,
  type Mesh,
  type Texture,
} from 'three';
import { card, paint } from './materials';
import { during } from './motion';
import { mix } from './palette';
import { stops } from './scenes';
import { Sheet, sheetOf } from './Sheet';
import { Board, risen, stay, Step, Stop, TOP } from './Stop';
import { film } from './store';

const me = stops[0];
const ball = (color: string) =>
  new MeshPhysicalMaterial({
    color,
    roughness: 0.14,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.3,
  });
// the product's own three dots
const DOTS = [
  { at: [-5.1, 4.5, 2.6], r: 1.22, m: ball('#2f62e8') },
  { at: [-3.15, 4.75, 2.9], r: 0.72, m: ball('#38b48b') },
  { at: [-3.65, 2.95, 3.2], r: 0.72, m: ball('#ee9a35') },
] as const;

/** A message card: two lines of text in a speech bubble. */
function bubble(fill: string, ink: string, wide: number) {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 160;
  const x = c.getContext('2d')!;
  x.fillStyle = fill;
  x.fillRect(0, 0, 320, 160);
  x.fillStyle = ink;
  x.beginPath();
  x.arc(56, 80, 24, 0, 7);
  x.fill();
  x.globalAlpha = 0.75;
  x.beginPath();
  x.roundRect(104, 50, wide, 20, 10);
  x.roundRect(104, 90, wide * 0.66, 20, 10);
  x.fill();
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}
const CARDS = 9;

/** EigenDots: messages from every side join the dots; one that needs a
 *  person leaves them again, in rose. */
export function Dots({ screen }: { screen: Texture }) {
  const board = useRef<Group>(null);
  const face = useRef<Mesh>(null);
  const dots = useRef<(Mesh | null)[]>([]);
  const cards = useRef<(Mesh | null)[]>([]);
  const last = useRef<Group>(null);
  const person = useRef<Group>(null);
  const { nodes } = useGLTF('/film/parts.glb');
  const maps = useMemo(
    () => [
      bubble('#ffffff', '#2f62e8', 170),
      bubble('#e9ecff', '#38b48b', 130),
      bubble('#ffffff', '#ee9a35', 180),
      bubble('#ff6f9c', '#ffffff', 170),
    ],
    [],
  );

  useFrame(({ clock }) => {
    const c = clock.elapsedTime;
    const q = stay(me.from, me.to);
    const up = risen(me.from);
    if (board.current) board.current.position.y = mix(-4, 3.95, up);
    if (face.current) sheetOf(face.current).uShift!.value = during(0.3, 1, q);
    DOTS.forEach((d, i) => {
      const m = dots.current[i];
      if (!m) return;
      const p = risen(me.from, i * 0.16);
      m.position.set(
        d.at[0],
        mix(-1.6, d.at[1], p) + Math.sin(c * 0.9 + i * 2) * 0.1,
        d.at[2],
      );
      // they swell a little each time a message arrives
      const beat =
        i === 0 ? Math.pow(0.5 + 0.5 * Math.sin(q * 60), 6) * 0.05 : 0;
      m.scale.setScalar(d.r * (1 + (q > 0.05 && q < 0.8 ? beat : 0)));
    });
    cards.current.forEach((m, i) => {
      if (!m) return;
      const start = 0.02 + (i / CARDS) * 0.5;
      const k = Math.min(1, Math.max(0, (q - start) / 0.34));
      const a = 0.4 + i * 0.86;
      const far = 1 - k * k * (3 - 2 * k);
      m.visible = k > 0 && k < 1;
      m.position.set(
        DOTS[0].at[0] + Math.cos(a) * 6.5 * far,
        DOTS[0].at[1] +
          (Math.sin(a) * 3.1 + 0.6) * far +
          Math.sin(k * Math.PI) * 0.8,
        DOTS[0].at[2] + 1.4 + far * 2.2,
      );
      m.rotation.z = Math.sin(a) * 0.25 * far;
      m.scale.setScalar(
        Math.min(1, k * 6) * (0.35 + 0.65 * Math.min(1, far * 3)),
      );
    });
    const go = during(0.5, 0.84, q);
    if (last.current) {
      last.current.visible = go > 0 && q < 1.01;
      last.current.position.set(
        mix(DOTS[0].at[0] + 1, 4.3, go),
        mix(4.2, 3.5, go) + Math.sin(go * Math.PI) * 1.1,
        mix(4.0, 4.4, go),
      );
      last.current.rotation.set(0, Math.sin(go * Math.PI) * 0.7, 0);
      last.current.scale.setScalar(Math.min(1, go * 5));
    }
    if (person.current) {
      const p = during(me.from - 0.4, me.from + 0.5, film.time);
      person.current.position.y =
        mix(-2.4, TOP, p) + Math.sin(during(0.82, 0.95, q) * Math.PI) * 0.35;
    }
  });

  return (
    <Stop {...me}>
      <Step w={14} d={9.6} tone={paint.teal} />
      <group position={[0.7, 0, -1.9]}>
        <Board ref={board} sheet={face} map={screen} w={9.4} h={6.5} />
      </group>
      {DOTS.map((d, i) => (
        <mesh
          key={i}
          ref={(m) => {
            dots.current[i] = m;
          }}
          material={d.m}
          castShadow
        >
          <sphereGeometry args={[1, 48, 32]} />
        </mesh>
      ))}
      {Array.from({ length: CARDS }, (_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            cards.current[i] = m;
          }}
          geometry={card(1.3, 0.65, 0.08, 0.14)}
          material={paint.white}
          visible={false}
          castShadow
        >
          <group position={[0, 0, 0.042]}>
            <Sheet
              map={maps[i % 3]!}
              w={1.27}
              h={0.62}
              radius={0.125}
              order={4}
            />
          </group>
        </mesh>
      ))}
      <group ref={last} visible={false}>
        <mesh
          geometry={card(1.8, 0.9, 0.1, 0.18)}
          material={paint.rose}
          castShadow
        />
        <group position={[0, 0, 0.052]}>
          <Sheet map={maps[3]!} w={1.77} h={0.87} radius={0.165} order={5} />
        </group>
      </group>
      <group ref={person} position={[4.3, 0, 3]} scale={1.75}>
        <mesh
          geometry={(nodes.pawn as Mesh).geometry}
          material={paint.white}
          castShadow
        />
      </group>
    </Stop>
  );
}
