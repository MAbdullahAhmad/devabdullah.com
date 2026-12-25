'use client';

import { useFrame } from '@react-three/fiber';
import { useRef, type ReactNode, type Ref } from 'react';
import { type Group, type Material, type Mesh, type Texture } from 'three';
import { block, card, paint } from './materials';
import { during } from './motion';
import { mix } from './palette';
import { Sheet } from './Sheet';
import { film } from './store';

/** How far the camera stands to the side and in front of a stop. */
const TURN = Math.atan2(13.4, 16);

/** How much of a stop is out of the ground: some of it from the start, so the
 *  whole route can be seen from above, and all of it once you arrive. */
export const risen = (from: number, delay = 0) =>
  mix(
    0.45 * during(9.8, 10.4, film.time),
    1,
    during(from - 1.3 + delay, from - 0.2 + delay, film.time),
  );
/** 0 to 1 while the camera is at a stop. */
export const stay = (from: number, to: number) =>
  Math.min(1, Math.max(0, (film.time - from) / (to - from)));

/** One stop on the route, turned to face the camera that will visit it. */
export function Stop({
  x,
  z,
  to,
  children,
}: {
  x: number;
  z: number;
  to: number;
  children: ReactNode;
}) {
  const ref = useRef<Group>(null);
  useFrame(() => {
    if (ref.current) ref.current.visible = film.time < to + 1.2;
  });
  return (
    <group ref={ref} position={[x, 0, z]} rotation-y={-Math.sign(x) * TURN}>
      {children}
    </group>
  );
}

/** A large screen: a dark glass slab with a picture on it. */
export function Board({
  ref,
  sheet,
  map,
  w,
  h,
  order = 2,
}: {
  ref?: Ref<Group>;
  sheet?: Ref<Mesh>;
  map: Texture;
  w: number;
  h: number;
  order?: number;
}) {
  return (
    <group ref={ref}>
      <mesh
        geometry={card(w + 0.3, h + 0.3, 0.3, 0.28)}
        material={paint.graphite}
        castShadow
      />
      <group position={[0, 0, 0.158]}>
        <Sheet ref={sheet} map={map} w={w} h={h} radius={0.14} order={order} />
      </group>
    </group>
  );
}

/** A low glossy step that everything on a stop stands on. */
export function Step({ w, d, tone }: { w: number; d: number; tone: Material }) {
  return (
    <>
      <mesh
        geometry={block(w, 0.5, d, 0.2)}
        material={tone}
        position={[0, 0.12, 0]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={block(w - 0.7, 0.3, d - 0.7, 0.12)}
        material={paint.graphite}
        position={[0, 0.3, 0]}
        receiveShadow
      />
    </>
  );
}
/** Height of the top of a step. */
export const TOP = 0.45;
