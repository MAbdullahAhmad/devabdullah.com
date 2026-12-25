'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { MathUtils, Vector3, type PerspectiveCamera } from 'three';
import { heroPose, HERO_Z, SCREEN, screenDistance } from './framing';
import { mix, smooth, updateLook, type ThemeName } from './palette';
import { during } from './motion';
import { looks, LOOKS_END } from './scenes';
import { film } from './store';
import {
  beats,
  cameraTrack,
  flightTrack,
  heroTrack,
  insideTrack,
  LENGTH,
  sheet,
  spaceTrack,
  waterTrack,
} from './timeline';

/** World positions of the labels shown over the desk. */
export const SPOTS: Record<string, [number, number, number]> = {
  display: [0, 5.2, -1.5],
  laptop: [-5.1, 2.75, -0.4],
  frame: [4.75, 3.85, -0.6],
  tablet: [7.35, 2.35, 0.3],
  phone: [3.05, -0.28, 3.1],
  status: [-0.35, 1.0, 2.8],
};

/** Moves the subject off centre without turning the camera: to one side on
 *  wide screens, lower down on tall ones, so there is room for text. */
function slide(camera: PerspectiveCamera, amount: number, aspect: number) {
  if (!amount) return;
  const tall = aspect < 0.95;
  const e = camera.projectionMatrix.elements;
  e[8]! -= tall ? 0 : amount * (aspect < 1.4 ? 0.28 : 0.33);
  e[9]! += tall ? Math.abs(amount) * 0.34 : 0;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}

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
  // The four screens beside the piece that changes its shape: which one is in
  // front (--k), and how far each has scrolled (--s).
  const reel = root.querySelector<HTMLElement>('[data-looks]');
  if (reel && t > looks[0].at - 0.6 && t < LOOKS_END + 0.3) {
    let k = 0;
    looks.forEach((l, i) => {
      if (i) k += during(l.at - 0.22, l.at + 0.16, t);
    });
    reel.querySelectorAll<HTMLElement>('[data-look]').forEach((el, i) => {
      const end = looks[i + 1]?.at ?? LOOKS_END;
      const from = looks[i]!.at + 0.12;
      el.style.setProperty('--s', during(from, end - 0.05, t).toFixed(3));
      el.style.setProperty('--d', (i - k).toFixed(3));
      el.style.zIndex = String(10 - Math.round(Math.abs(i - k) * 4));
      el.style.visibility = Math.abs(i - k) < 1.6 ? 'inherit' : 'hidden';
    });
    reel.querySelectorAll<HTMLElement>('[data-name]').forEach((el, i) => {
      el.style.opacity = Math.max(0, 1 - Math.abs(i - k) * 2.4).toFixed(2);
    });
  }
  // The hero, the tunnel and space are always dark, so the menu over them
  // uses the night colors.
  document.documentElement.toggleAttribute(
    'data-night',
    t < 2.7 ||
      (t > 9.1 && t < 11.8) ||
      (t > 67.4 && t < 72.6) ||
      film.space ||
      film.ended,
  );
}

/** Moves the playhead with the scroll and carries the camera. */
export function Rig({ still, theme }: { still: boolean; theme: ThemeName }) {
  const target = useRef(new Vector3());
  const spot = useRef(new Vector3());
  const head = useRef(film.second);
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
    const gap = film.second - before;
    // a hard flick of the wheel can't rush it: the camera has a top speed,
    // higher only when it has a long way to catch up
    const most = (2.4 + Math.abs(gap) * 1.6) * Math.min(dt, 0.1);
    head.current +=
      still || film.jump
        ? gap
        : Math.max(-most, Math.min(most, gap * (1 - Math.exp(-dt * 6))));
    const speed = film.jump
      ? 0
      : (head.current - before) / 10 / Math.max(dt, 0.008);
    film.jump = false;
    film.velocity += (speed - film.velocity) * (1 - Math.exp(-dt * 6));
    const at = Math.min(LENGTH, head.current);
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
    film.space = !still && at > beats.space && at < beats.back;
    const flying = !still && insideTrack.value.cover > 0.999;
    if (film.space) {
      const w = spaceTrack.value;
      const n = Math.abs(w.shift);
      const away = Math.max(
        1,
        Math.min(mix(1.9, 1.75, n), mix(1.35, 1.2, n) / aspect),
      );
      v.set(w.target.x, w.target.y, w.target.z);
      camera.position.set(
        mix(v.x, w.position.x, away) + look.current.x * 0.12,
        mix(v.y, w.position.y, away) + look.current.y * 0.08,
        mix(v.z, w.position.z, away),
      );
      camera.fov = w.fov;
      camera.lookAt(v);
      camera.updateProjectionMatrix();
      slide(camera, w.shift, aspect);
      film.focus = camera.position.distanceTo(v);
      film.range = 1000;
    } else if (flying) {
      // inside the display the camera flies its own route
      const w = flightTrack.value;
      const n = Math.abs(w.shift);
      const away = mix(
        Math.max(1, Math.min(1.5, 0.9 / aspect)),
        Math.max(1.06, Math.min(1.95, 1.72 / aspect)),
        n,
      );
      v.set(w.target.x, w.target.y, w.target.z);
      // room for the text, taken gradually on the way down from the tunnel
      const free =
        w.position.z < -100
          ? away
          : mix(away, 1, smooth((w.position.y - 10) / 23));
      camera.position.set(
        mix(v.x, w.position.x, free) + look.current.x * 0.7,
        mix(v.y, w.position.y, free) +
          look.current.y * 0.4 +
          Math.sin(t * 0.4) * 0.06,
        mix(v.z, w.position.z, free) + Math.sin(t * 0.27) * 0.06,
      );
      camera.fov = w.fov * (aspect < 0.95 ? 1.14 : 1);
      camera.lookAt(v);
      camera.rotateZ(MathUtils.degToRad(w.roll));
      camera.updateProjectionMatrix();
      slide(camera, w.shift, aspect);
      film.focus = camera.position.distanceTo(v);
      film.range = Math.max(12, film.focus * 0.9);
    } else {
      camera.position.set(
        mix(wide.x, SCREEN.x, e) + px,
        mix(wide.y, SCREEN.y, e) + py,
        mix(wide.z, SCREEN.z + screenDistance(aspect), e),
      );
      camera.fov = c.fov;
      camera.lookAt(v);
      camera.rotateZ(MathUtils.degToRad(still ? 0 : c.roll));
      camera.updateProjectionMatrix();
      if (!still) slide(camera, c.shift, aspect);
      // the scenes after the water each have one thing to look at
      const near = at > beats.dry + 1.4 && at < beats.rest + 1;
      // the messages float in front of the desk
      const front = 4.2 * during(72.2, 73.2, at) * (1 - during(76.2, 77.2, at));
      film.focus = near ? camera.position.distanceTo(v) - front : 0;
      film.range = 5.5;
      // under the plain sections the desk goes soft
      const soft = during(beats.rest + 0.3, beats.rest + 1.6, at);
      if (soft > 0) {
        film.focus = mix(camera.position.distanceTo(v), 2, soft);
        film.range = mix(8, 2.5, soft);
      }
    }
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
