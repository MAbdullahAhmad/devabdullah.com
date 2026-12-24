'use client';

import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { MathUtils, Vector3, type PerspectiveCamera } from 'three';
import { heroPose, HERO_Z } from './framing';
import { mix, smooth } from './palette';
import { film } from './store';
import { beats, cameraTrack, heroTrack, LENGTH, sheet } from './timeline';

/** World positions of the labels shown over the desk. */
export const SPOTS: Record<string, [number, number, number]> = {
  display: [0, 5.2, -1.5],
  laptop: [-5.1, 2.75, -0.4],
  frame: [4.75, 3.85, -0.6],
  tablet: [7.35, 2.35, 0.3],
  phone: [3.05, -0.28, 3.1],
};

/** Moves the playhead with the scroll and carries the camera. */
export function Rig({ still }: { still: boolean }) {
  const target = useRef(new Vector3());
  const spot = useRef(new Vector3());
  const head = useRef(film.progress);
  const look = useRef({ x: 0, y: 0 });

  useFrame((state, dt) => {
    const { size, pointer, clock } = state;
    const camera = state.camera as PerspectiveCamera;
    // A little lag makes the camera feel like it has weight.
    const before = head.current;
    head.current +=
      (film.progress - before) * (still ? 1 : 1 - Math.exp(-dt * 5));
    const speed = (head.current - before) / Math.max(dt, 0.008);
    film.velocity += (speed - film.velocity) * (1 - Math.exp(-dt * 6));
    sheet.sequence.position = head.current * LENGTH;

    const c = cameraTrack.value;
    const aspect = size.width / size.height;
    const pose = heroPose(aspect);
    const f = smooth(heroTrack.value.framing);
    // Narrow screens stand further back so the whole desk still fits.
    // Phones come closer than that and glide sideways, until the last push.
    const fit = Math.max(1, 1.62 / aspect);
    const push = smooth((head.current * LENGTH - beats.push) / 2.2);
    const back = mix(mix(Math.min(fit, 1.75), fit, push), 1, f);
    const sweep = c.sweep * smooth((1.3 - aspect) / 0.6) * (1 - f);

    const k = 1 - Math.exp(-dt * 2.5);
    look.current.x += ((still ? 0 : pointer.x) - look.current.x) * k;
    look.current.y += ((still ? 0 : pointer.y) - look.current.y) * k;
    const t = still ? 0 : clock.elapsedTime;
    // pointer parallax plus the slight drift of a hand-held camera
    const reach = mix(0.7, 0.13, f);
    const px =
      look.current.x * reach +
      (Math.sin(t * 0.31) + Math.sin(t * 0.53)) * 0.018;
    const py = look.current.y * reach * 0.6 + Math.sin(t * 0.43) * 0.014;

    target.current.set(
      mix(c.target.x + sweep, pose.x, f),
      mix(c.target.y, pose.y, f),
      mix(c.target.z, HERO_Z, f),
    );
    camera.position.set(
      mix(target.current.x + (c.position.x - c.target.x) * back, pose.x, f) +
        px,
      mix(target.current.y + (c.position.y - c.target.y) * back, pose.y, f) +
        py,
      mix(target.current.z + (c.position.z - c.target.z) * back, pose.z, f),
    );
    camera.fov = c.fov;
    camera.lookAt(target.current);
    camera.rotateZ(MathUtils.degToRad(still ? 0 : c.roll));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    document.querySelectorAll<HTMLElement>('[data-spot]').forEach((el) => {
      const at = SPOTS[el.dataset.spot!];
      if (!at) return;
      spot.current.set(...at).project(camera);
      el.style.transform = `translate(-50%,-50%) translate(${((spot.current.x + 1) / 2) * size.width}px,${((1 - spot.current.y) / 2) * size.height}px)`;
    });
  }, -1);
  return null;
}
