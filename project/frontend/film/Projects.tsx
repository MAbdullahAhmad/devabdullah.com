'use client';

import { useTexture } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { SRGBColorSpace, type Group, type Mesh, type Texture } from 'three';
import { projects } from '@/content/work';
import { VIEW } from './framing';
import { sunk } from './scenes';
import { Sheet, sheetOf } from './Sheet';
import { film } from './store';
import { sceneTrack } from './timeline';

const Z = 9;
const list = sunk.map((n) => projects.find((p) => p.name === n)!);

/** Pictures of the projects, rising past the sunken desk. The page's own
 *  links are laid exactly over them, so they can be clicked and read out. */
export function Projects({ phone }: { phone: boolean }) {
  const root = useRef<Group>(null);
  const refs = useRef<(Mesh | null)[]>([]);
  const size = useThree((s) => s.size);
  const aspect = size.width / size.height;
  const one = aspect < 0.95;
  const viewH = VIEW * Z;
  const viewW = viewH * aspect;
  const w = one ? viewW * 0.82 : Math.min(viewW * 0.36, 2.7);
  const h = w * 0.6;
  const row = h + (one ? 0.62 : 0.72);
  const maps = useTexture(
    list.map((p) => p.img!.src),
    (t) => {
      for (const x of Array.isArray(t) ? t : [t]) {
        x.colorSpace = SRGBColorSpace;
        x.anisotropy = 8;
      }
    },
  ) as Texture[];
  const spots = useMemo(
    () =>
      list.map((_, i) =>
        one
          ? { x: 0, y: -i * row, k: 1 }
          : {
              x: (i % 2 ? 1 : -1) * (w / 2 + viewW * 0.022),
              y: -Math.floor(i / 2) * row - (i % 2 ? 0.5 : 0),
              // the right column is a little quicker, so the pair never locks
              k: i % 2 ? 1.1 : 1,
            },
      ),
    [one, row, w, viewW],
  );

  useFrame(({ clock, camera }) => {
    const g = root.current;
    if (!g) return;
    const q = sceneTrack.value.projects;
    const on = q > 0.001 && q < 0.999;
    g.visible = on;
    const area = document.querySelector<HTMLElement>('[data-projects]');
    if (area) area.style.visibility = on ? 'visible' : 'hidden';
    if (!on) return;
    camera.matrixWorld.decompose(g.position, g.quaternion, g.scale);
    const rows = one ? list.length : Math.ceil(list.length / 2);
    const from = -viewH * 0.5 - h * 0.5 - 1.0;
    const to = viewH * 0.5 + h * 0.5 + 0.5 + (rows - 1) * row + 0.5;
    const y0 = from + (to - from) * q;
    const px = size.height / viewH;
    const put = (el: HTMLElement | null, x: number, y: number) => {
      if (!el) return;
      el.style.transform = `translate(${size.width / 2 + x * px}px,${size.height / 2 - y * px}px)`;
    };
    spots.forEach((s, i) => {
      const m = refs.current[i];
      if (!m) return;
      const y = from + (y0 + s.y - from) * s.k;
      m.position.set(s.x, y, -Z);
      m.visible = Math.abs(y) < viewH * 0.5 + h;
      const u = sheetOf(m);
      u.uTime!.value = clock.elapsedTime + i;
      u.uWave!.value = Math.max(-1, Math.min(1, film.velocity * 1.4));
      const el =
        area?.querySelector<HTMLElement>(`[data-project="${i}"]`) ?? null;
      if (el) {
        el.style.width = `${w * px}px`;
        el.style.setProperty('--pic', `${h * px}px`);
        el.style.visibility = m.visible ? 'inherit' : 'hidden';
      }
      put(el, s.x - w / 2, y + h / 2);
    });
    put(
      area?.querySelector<HTMLElement>('[data-title]') ?? null,
      0,
      y0 + h / 2 + 0.75,
    );
  });

  return (
    <group ref={root} visible={false}>
      {maps.map((map, i) => (
        <Sheet
          key={list[i]!.name}
          ref={(m) => {
            refs.current[i] = m;
          }}
          map={map}
          w={w}
          h={h}
          radius={phone ? 0.08 : 0.1}
          bend={1}
          order={8}
        />
      ))}
    </group>
  );
}
