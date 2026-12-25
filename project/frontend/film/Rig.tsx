'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { MathUtils, Vector3, type PerspectiveCamera } from 'three';
import { heroPose, HERO_Z, SCREEN, screenDistance } from './framing';
import { mix, smooth, updateLook, type ThemeName } from './palette';
import { film } from './store';
import { cameraTrack, heroTrack, LENGTH, sheet, waterTrack } from './timeline';

/** World positions of the labels shown over the desk. */
export const SPOTS: Record<string, [number, number, number]> = {
  display: [0, 5.2, -1.5],
  laptop: [-5.1, 2.75, -0.4],
  frame: [4.75, 3.85, -0.6],
  tablet: [7.35, 2.35, 0.3],
  phone: [3.05, -0.28, 3.1],
};

const between = (a: number, b: number, x: number) =>
  Math.min(1, Math.max(0, (x - a) / (b - a)));

/** Fades the page's own text in and out along the film. */
function direct(t: number, root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('[data-from]').forEach((el) => {
    const from = Number(el.dataset.from);
    const to = Number(el.dataset.to);
    const fade = Number(el.dataset.fade ?? 0.45);
    const on = between(from, from + fade, t);
    const off = between(to - fade, to, t);
    const o = on * (1 - off);
    el.style.opacity = o.toFixed(3);
    el.style.translate = `0 ${((1 - on) * 26 - off * 26).toFixed(1)}px`;
    const live = o > 0.02;
    el.style.visibility = live ? 'visible' : 'hidden';
    el.inert = o < 0.5;
  });
  // The hero is always night, so the menu over it uses the night colors.
  document.documentElement.toggleAttribute('data-night', t < 2.7);
}

/** Moves the playhead with the scroll and carries the camera. */
export function Rig({ still, theme }: { still: boolean; theme: ThemeName }) {
  const target = useRef(new Vector3());
  const spot = useRef(new Vector3());
  const head = useRef(film.progress);
  const look = useRef({ x: 0, y: 0 });
  const root = useRef<HTMLElement | null>(null);

  useEffect(() => {
    root.current = document.querySelector('[data-film]');
    return () => document.documentElement.removeAttribute('data-night');
  }, []);

  useFrame((state, dt) => {
    const { size, pointer, clock } = state;
    const camera = state.camera as PerspectiveCamera;
    // A little lag makes the camera feel like it has weight.
    const before = head.current;
    head.current +=
      (film.progress - before) * (still ? 1 : 1 - Math.exp(-dt * 6));
    const speed = ((head.current - before) * LENGTH) / 10 / Math.max(dt, 0.008);
    film.velocity += (speed - film.velocity) * (1 - Math.exp(-dt * 6));
    const at = head.current * LENGTH;
    film.time = at;
    sheet.sequence.position = at;
    updateLook(theme === 'light' ? heroTrack.value.day : 0);

    const c = cameraTrack.value;
    const aspect = size.width / size.height;
    const pose = heroPose(aspect);
    const f = smooth(heroTrack.value.framing);
    const e = c.enter;
    // Narrow screens stand further back so the whole desk still fits.
    // Phones come closer than that and glide sideways.
    const fit = Math.max(1, 1.62 / aspect);
    const back = mix(Math.min(fit, 1.75), 1, f);
    const sweep = c.sweep * smooth((1.3 - aspect) / 0.6) * (1 - f);

    const k = 1 - Math.exp(-dt * 2.5);
    look.current.x += ((still ? 0 : pointer.x) - look.current.x) * k;
    look.current.y += ((still ? 0 : pointer.y) - look.current.y) * k;
    const t = still ? 0 : clock.elapsedTime;
    // pointer parallax plus the slight drift of a hand-held camera
    const reach = mix(mix(0.7, 0.13, f), 0.05, e);
    const hand = 1 - e * 0.7;
    const px =
      look.current.x * reach +
      (Math.sin(t * 0.31) + Math.sin(t * 0.53)) * 0.018 * hand;
    const py = look.current.y * reach * 0.6 + Math.sin(t * 0.43) * 0.014 * hand;

    const v = target.current;
    v.set(
      mix(mix(c.target.x + sweep, pose.x, f), SCREEN.x, e),
      mix(mix(c.target.y, pose.y, f), SCREEN.y, e),
      mix(mix(c.target.z, HERO_Z, f), SCREEN.z, e),
    );
    const wide = {
      x: mix(
        c.target.x + sweep + (c.position.x - c.target.x) * back,
        pose.x,
        f,
      ),
      y: mix(c.target.y + (c.position.y - c.target.y) * back, pose.y, f),
      z: mix(c.target.z + (c.position.z - c.target.z) * back, pose.z, f),
    };
    camera.position.set(
      mix(wide.x, SCREEN.x, e) + px,
      mix(wide.y, SCREEN.y, e) + py,
      mix(wide.z, SCREEN.z + screenDistance(aspect), e),
    );
    camera.fov = c.fov;
    camera.lookAt(v);
    camera.rotateZ(MathUtils.degToRad(still ? 0 : c.roll));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    film.level = waterTrack.value.level;

    const el = root.current;
    if (!el) return;
    if (!still) direct(at, el);
    el.querySelectorAll<HTMLElement>('[data-spot]').forEach((s) => {
      const p = SPOTS[s.dataset.spot!];
      if (!p) return;
      spot.current.set(...p).project(camera);
      s.style.transform = `translate(-50%,-50%) translate(${((spot.current.x + 1) / 2) * size.width}px,${((1 - spot.current.y) / 2) * size.height}px)`;
    });
  }, -1);
  return null;
}
