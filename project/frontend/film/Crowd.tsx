'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  Color,
  ConeGeometry,
  InstancedBufferAttribute,
  Matrix4,
  MeshStandardMaterial,
  SphereGeometry,
  type InstancedMesh,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { during, rand } from './motion';
import { look, mix } from './palette';
import { SITE } from './scenes';
import { film } from './store';

const state = {
  uTen: { value: 0 },
  uMany: { value: 0 },
  uGone: { value: 0 },
  uClose: { value: 0 },
  uClock: { value: 0 },
};
const material = new MeshStandardMaterial({ roughness: 0.42 });
material.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, state);
  s.vertexShader = s.vertexShader
    .replace(
      '#include <common>',
      `#include <common>
      attribute vec3 aWho; // -1 for the first ten, else 0 to 1 by arrival; phase; distance
      uniform float uTen, uMany, uGone, uClose, uClock;`,
    )
    .replace(
      '#include <project_vertex>',
      `
      vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0);
      float here = aWho.x < 0.0 ? uTen : smoothstep(aWho.x, aWho.x + 0.12, uMany * 1.12);
      here *= 1.0 - smoothstep(aWho.z, aWho.z + 0.2, uGone * 1.2);
      // they press in as the app slows down
      mvPosition.xz *= 1.0 - uClose * 0.2 * smoothstep(0.7, 0.0, aWho.z);
      mvPosition.y += (here - 1.0) * 3.2 + abs(sin(uClock * 2.4 + aWho.y)) * (aWho.x < 0.0 ? 0.12 : 0.05 + 0.24 * uClose);
      mvPosition = modelViewMatrix * mvPosition;
      gl_Position = projectionMatrix * mvPosition;
      `,
    );
};

/** Ten people around the little app. Then ten thousand. */
export function Crowd({ people }: { people: number }) {
  const ref = useRef<InstancedMesh>(null);
  const { geometry, matrices, colors } = useMemo(() => {
    const body = new ConeGeometry(0.36, 1.15, 10, 1);
    body.translate(0, 0.575, 0);
    const head = new SphereGeometry(0.25, 10, 8);
    head.translate(0, 1.2, 0);
    const g = mergeGeometries([body, head])!;
    const next = rand(4242);
    const who = new Float32Array(people * 3);
    const list: Matrix4[] = [];
    const tints: Color[] = [];
    const tones = [
      '#f1f0ed',
      '#b9bcc9',
      '#2b2d36',
      '#ff8a65',
      '#2fb3a4',
      '#8169ff',
      '#f0cfa0',
    ];
    for (let i = 0; i < people; i++) {
      const few = i < 10;
      const u = few ? 0 : i / people;
      const r = few ? 6.2 + (i % 2) * 0.9 : 9.5 + Math.sqrt(u) * 74;
      const a = few ? (i / 10) * 6.283 + 0.3 : i * 2.39996;
      const j = few ? 0 : 0.5;
      list.push(
        new Matrix4()
          .makeScale(
            few ? 1.35 : 0.86,
            few ? 1.35 : 0.78 + next() * 0.3,
            few ? 1.35 : 0.86,
          )
          .setPosition(
            Math.cos(a) * r + (next() - 0.5) * j,
            0,
            Math.sin(a) * r + (next() - 0.5) * j,
          ),
      );
      tints.push(new Color(few ? '#ff5f92' : tones[Math.floor(next() * 7)]));
      who[i * 3] = few ? -1 : 0.9 * (0.75 * Math.sqrt(u) + 0.25 * next());
      who[i * 3 + 1] = next() * 6.283;
      who[i * 3 + 2] = few ? 0.02 : Math.sqrt(u);
    }
    g.setAttribute('aWho', new InstancedBufferAttribute(who, 3));
    return { geometry: g, matrices: list, colors: tints };
  }, [people]);
  useEffect(() => {
    const m = ref.current!;
    matrices.forEach((x, i) => {
      m.setMatrixAt(i, x);
      m.setColorAt(i, colors[i]!);
    });
    m.instanceMatrix.needsUpdate = true;
    return () => geometry.dispose();
  }, [geometry, matrices, colors]);

  useFrame(({ clock }) => {
    const t = film.time;
    const m = ref.current;
    if (!m) return;
    m.visible = t > 33 && t < 43;
    state.uTen.value = during(33.2, 34, t);
    state.uMany.value = Math.min(1, Math.max(0, (t - 35.4) / 1.5));
    state.uClose.value = during(38.4, 40.8, t);
    state.uGone.value = Math.min(1, Math.max(0, (t - 41) / 1.6));
    state.uClock.value = clock.elapsedTime;
    material.envMapIntensity = mix(0.9, 0.6, look.day);
  });
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, people]}
      position={[SITE.x, 0, SITE.z]}
      frustumCulled={false}
      receiveShadow
    />
  );
}
