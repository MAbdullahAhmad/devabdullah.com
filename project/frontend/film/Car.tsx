'use client';

import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import {
  CanvasTexture,
  SRGBColorSpace,
  type Group,
  type Material,
  type Mesh,
  type Texture,
} from 'three';
import parts from '@/content/car.json';
import { file } from './files';
import { paint } from './materials';
import { during } from './motion';
import { mix } from './palette';
import { stops } from './scenes';
import { sheetOf } from './Sheet';
import { Board, risen, stay, Step, Stop, TOP } from './Stop';
import { film } from './store';

const me = stops[2];
const FINISH: Record<string, Material> = {
  paint: paint.car,
  carbon: paint.carbon,
  glassCar: paint.windscreen,
  tyre: paint.tyre,
  rim: paint.metal,
  steel: paint.metal,
  rose: paint.glow,
  ice: paint.ice,
};

/** The pieces of the car model, each one free to move by itself. */
export function useCar() {
  const { nodes } = useGLTF(file('parts.glb'));
  return useMemo(
    () =>
      Object.values(nodes)
        .filter(
          (n) =>
            n.name.startsWith('car_') && !n.parent?.name.startsWith('car_'),
        )
        .map((n) => {
          const meshes: Mesh[] = [];
          n.traverse((o) => {
            if ((o as Mesh).isMesh) meshes.push(o as Mesh);
          });
          return {
            name: n.name.slice(4),
            at: n.position.toArray() as [number, number, number],
            meshes,
          };
        }),
    [nodes],
  );
}

export function CarPiece({
  piece,
  body,
}: {
  piece: ReturnType<typeof useCar>[number];
  body?: Material;
}) {
  return piece.meshes.map((m) => {
    const name = (m.material as Material).name;
    return (
      <mesh
        key={m.uuid}
        geometry={m.geometry}
        material={
          name === 'paint' && body ? body : (FINISH[name] ?? paint.graphite)
        }
        castShadow
      />
    );
  });
}

/** Where a piece comes from, when (0 to 1 of the visit), and its line on the
 *  price list. Real part names and prices. */
const FLY: Record<
  string,
  { from: [number, number, number]; at: number; part?: string }
> = {
  hood: { from: [-2.6, 2.6, 1.4], at: 0.16, part: 'Race hood' },
  lip: { from: [-3.4, 0.6, 1.2], at: 0.3, part: 'Front aero lip' },
  skirts: { from: [0, 0.3, 3], at: 0.44, part: 'Side skirts' },
  roof: { from: [0.4, 3, 0.6], at: 0.58, part: 'Roof' },
};
const ORDER = Object.values(FLY)
  .sort((a, b) => a.at - b.at)
  .map((f) => parts.find((p) => p.name === f.part)!);
const SANS = '"Instrument Sans Variable", "Helvetica Neue", Arial, sans-serif';
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

/** The price list with the first `n` parts on it. */
function bill(n: number) {
  const c = document.createElement('canvas');
  c.width = 900;
  c.height = 760;
  const x = c.getContext('2d')!;
  x.fillStyle = '#141418';
  x.fillRect(0, 0, 900, 760);
  x.textBaseline = 'middle';
  const row = (a: string, b: string, y: number, font: string, ink: string) => {
    x.font = font;
    x.fillStyle = ink;
    x.textAlign = 'left';
    x.fillText(a, 62, y);
    x.textAlign = 'right';
    x.fillText(b, 838, y);
  };
  row('Your build', '', 88, `620 50px ${SANS}`, '#ffffff');
  ORDER.forEach((p, i) => {
    const on = i < n;
    const y = 196 + i * 92;
    x.fillStyle = 'rgba(255,255,255,.14)';
    x.fillRect(62, y - 46, 776, 2);
    row(
      p.name,
      on ? money(p.price) : 'Add',
      y,
      `${on ? 560 : 480} 42px ${SANS}`,
      on ? '#ffffff' : '#7d7e8a',
    );
  });
  x.fillStyle = '#d42b2b';
  x.beginPath();
  x.roundRect(36, 580, 828, 142, 34);
  x.fill();
  row(
    'Total',
    money(ORDER.slice(0, n).reduce((s, p) => s + p.price, 0)),
    652,
    `640 66px ${SANS}`,
    '#ffffff',
  );
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** 1016: carbon parts fly in and fit; the price follows each one. */
export function Car({ screen }: { screen: Texture }) {
  const pieces = useCar();
  const refs = useRef<(Group | null)[]>([]);
  const table = useRef<Group>(null);
  const board = useRef<Group>(null);
  const wall = useRef<Group>(null);
  const face = useRef<Mesh>(null);
  const bills = useMemo(
    () => Array.from({ length: ORDER.length + 1 }, (_, i) => bill(i)),
    [],
  );

  useFrame(({ clock }) => {
    const c = clock.elapsedTime;
    const q = stay(me.from, me.to);
    const up = risen(me.from);
    if (table.current) {
      table.current.position.y = mix(-3, TOP + 0.35, up);
      table.current.rotation.y = 0.25 + (film.time - me.from) * 0.27;
    }
    let n = 0;
    pieces.forEach((p, i) => {
      const g = refs.current[i];
      if (!g) return;
      const f = FLY[p.name];
      let k = 1;
      if (f) {
        // from far away the car looks complete; it opens up as you arrive
        const off = during(me.from - 1, me.from - 0.1, film.time);
        k = 1 - off * (1 - during(f.at, f.at + 0.13, q));
        if (q > f.at + 0.1) n++;
      }
      const away = 1 - k;
      const [a, b, d] = f?.from ?? [0, 0, 0];
      g.position.set(
        p.at[0] + a * away,
        p.at[1] + b * away + Math.sin(c + i) * 0.06 * away,
        p.at[2] + d * away,
      );
      g.rotation.set(away * 0.8, away * 0.9, away * -0.5);
      if (p.name.startsWith('wheel')) g.rotation.set(0, 0, (1 - up) * 9);
    });
    if (face.current) sheetOf(face.current).uMap!.value = bills[n];
    if (wall.current)
      wall.current.position.y = mix(-3.4, 5.3, risen(me.from, 0.1));
    if (board.current) {
      board.current.position.y = mix(-3, 4.5, risen(me.from, 0.25));
      board.current.rotation.y = -0.2 + Math.sin(c * 0.5) * 0.02;
    }
  });

  return (
    <Stop {...me}>
      <Step w={15} d={10} tone={paint.silver} />
      <group position={[-1.7, 0, -4]}>
        <Board ref={wall} map={screen} w={7.6} h={4.56} />
      </group>
      <group ref={board} position={[4.55, 0, -2.5]}>
        <Board sheet={face} map={bills[0]!} w={3.7} h={3.12} />
      </group>
      <group ref={table} position={[-0.6, 0, 0.9]}>
        <mesh
          position={[0, -0.2, 0]}
          material={paint.graphite}
          receiveShadow
          castShadow
        >
          <cylinderGeometry args={[4.6, 4.6, 0.4, 96]} />
        </mesh>
        <mesh
          position={[0, -0.02, 0]}
          rotation-x={-Math.PI / 2}
          material={paint.ice}
        >
          <ringGeometry args={[4.36, 4.44, 96]} />
        </mesh>
        <group scale={1.78}>
          {pieces.map((p, i) => (
            <group
              key={p.name}
              ref={(g) => {
                refs.current[i] = g;
              }}
              position={p.at}
            >
              <CarPiece piece={p} />
            </group>
          ))}
        </group>
      </group>
    </Stop>
  );
}
