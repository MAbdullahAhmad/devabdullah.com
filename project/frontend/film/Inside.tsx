'use client';

import { useGLTF, useTexture } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  Fog,
  SRGBColorSpace,
  type Group,
  type Mesh,
  type Texture,
} from 'three';
import car from '@/assets/car-visualizer.webp';
import dots from '@/assets/p-eigendots.webp';
import enta from '@/assets/p-enta.webp';
import leads from '@/assets/p-leadshub.webp';
import inbox from '@/assets/s-inbox.webp';
import { App } from './App';
import { Car } from './Car';
import { Crowd } from './Crowd';
import { Dots } from './Dots';
import { SCREEN, screenDistance } from './framing';
import { Hotel } from './Hotel';
import { flying, Land, Sky, Sun } from './Land';
import { Looks } from './Looks';
import { blend, during, type Pose } from './motion';
import type { ThemeName } from './palette';
import { GATE } from './scenes';
import { windowPicture, WINDOWS } from './screens';
import { Sheet, sheetOf } from './Sheet';
import { film } from './store';
import { insideTrack } from './timeline';
import { Trucks } from './Trucks';
import { Tunnel } from './Tunnel';

/** Seconds during which the display's windows are real, loose objects. */
export const LOOSE = [8.0, 54.35] as const;
export const isLoose = (t: number) => t > LOOSE[0] && t < LOOSE[1];

/** The windows lift off the screen and fly past as the camera goes in. On
 *  the way out they are back where they were. */
function Windows() {
  const shots = useTexture([leads.src, inbox.src, car.src]);
  const size = useThree((s) => s.size);
  const aspect = size.width / size.height;
  const root = useRef<Group>(null);
  const refs = useRef<(Mesh | null)[]>([]);
  const items = useMemo(() => {
    const k = SCREEN.w / 2560;
    return WINDOWS.map((o, i) => ({
      map: windowPicture(shots[i] as Texture, o.w, o.h, 1.5),
      w: o.w * k,
      h: o.h * k,
      x: (o.x + o.w / 2) * k - SCREEN.w / 2,
      y: SCREEN.h / 2 - (o.y + o.h / 2) * k,
      z: [0.04, 0.02, 0.03][i]!,
    }));
  }, [shots]);
  useEffect(() => () => items.forEach((i) => i.map.dispose()), [items]);

  useFrame(({ clock }) => {
    const t = film.time;
    const g = root.current;
    if (!g) return;
    const D = screenDistance(aspect);
    g.visible = isLoose(t) && !flying();
    g.position.set(SCREEN.x, SCREEN.y, SCREEN.z + D);
    const { home } = insideTrack.value;
    items.forEach((o, i) => {
      const m = refs.current[i];
      if (!m) return;
      const rest: Pose = {
        x: o.x,
        y: o.y,
        z: -D + o.z,
        ry: 0,
        s: 1,
        a: 1,
      };
      const past: Pose = {
        x: [0.5, -2.2, 2.3][i]!,
        y: [-1.8, 0.7, 0.9][i]!,
        z: 0.4,
        ry: [0, 0.9, -0.9][i]!,
        s: 1,
        a: 1,
      };
      const lift = during(8.2, 8.8, t);
      let p = blend(
        rest,
        past,
        Math.pow(during(8.35 + i * 0.06, 9.24, t), 1.6),
      );
      p.z += lift * 0.12 * (1 + i * 0.4);
      if (t > 30) p = { ...rest, a: home };
      const c = clock.elapsedTime;
      m.visible = p.a > 0.01 && p.z < -0.42;
      m.position.set(p.x, p.y, p.z);
      m.rotation.set(
        0,
        p.ry,
        Math.sin(c * 0.4 + i) * 0.02 * lift * (t < 30 ? 1 : 0),
      );
      m.scale.setScalar(p.s);
      const u = sheetOf(m);
      u.uAlpha!.value = p.a;
      u.uGain!.value = 0.95;
    });
  });

  return (
    <group ref={root} visible={false}>
      {items.map((o, i) => (
        <Sheet
          key={i}
          ref={(m) => {
            refs.current[i] = m;
          }}
          map={o.map}
          w={o.w}
          h={o.h}
          radius={0.047}
          order={4 + [3, 1, 2][i]!}
        />
      ))}
    </group>
  );
}

/** Everything inside the display: a tunnel, a land seen from high up, the
 *  route through it, and the gate that leads back out. */
export function Inside({ theme, phone }: { theme: ThemeName; phone: boolean }) {
  const root = useRef<Group>(null);
  const land = useRef<Group>(null);
  const maps = useTexture([dots.src, leads.src, enta.src, car.src], (all) => {
    for (const t of all) {
      t.colorSpace = SRGBColorSpace;
      t.anisotropy = 16;
    }
  });
  const warm = useRef(0);
  useFrame(({ camera, gl, scene }) => {
    // Shortly after the first picture, prepare everything inside the display,
    // so the flight doesn't stutter the first time it is shown.
    if (++warm.current === 90 && root.current && !scene.fog) {
      scene.fog = new Fog('#000', 1, 2);
      gl.compile(root.current, camera, scene);
      scene.fog = null;
      maps.forEach((m) => gl.initTexture(m));
    }
    const on = flying();
    if (root.current) root.current.visible = on;
    if (land.current)
      land.current.visible =
        film.time > 10.3 && camera.position.z > GATE.z + 0.6;
  });
  return (
    <>
      <Sky />
      <Sun phone={phone} />
      <Windows />
      <group ref={root} visible={false}>
        <Tunnel />
        <group ref={land}>
          <Land phone={phone} />
          <Dots screen={maps[0]!} />
          <Trucks screen={maps[1]!} />
          <Car screen={maps[3]!} />
          <Hotel screen={maps[2]!} />
          <Looks count={phone ? 860 : 980} />
          <Crowd people={phone ? 3500 : 10000} />
          <App theme={theme} phone={phone} />
        </group>
      </group>
    </>
  );
}

/** Hides the hall while the camera is inside the display. */
export const outside = () => insideTrack.value.cover <= 0.999 && !film.space;

useGLTF.preload('/film/parts.glb');
