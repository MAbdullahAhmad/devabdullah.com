'use client';

import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import {
  BufferAttribute,
  Color,
  ExtrudeGeometry,
  MeshPhysicalMaterial,
  Shape,
  type BufferGeometry,
  type Group,
} from 'three';
import {
  mergeGeometries,
  toCreasedNormals,
} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Head and shoulders, 1.14 tall, standing on y = 0. */
const HEAD = { y: 0.865, r: 0.27 };

function shoulders(k = 1) {
  const s = new Shape();
  // shrinks toward its own middle, for the pane set into the front
  const p = (x: number, y: number) => [x * k, 0.285 + (y - 0.285) * k] as const;
  const to = (...v: [number, number][]) =>
    s.bezierCurveTo(...p(...v[0]!), ...p(...v[1]!), ...p(...v[2]!));
  s.moveTo(...p(-0.38, 0));
  s.lineTo(...p(0.38, 0));
  to([0.49, 0], [0.545, 0.08], [0.52, 0.19]);
  to([0.48, 0.37], [0.4, 0.57], [0.245, 0.575]);
  to([0.16, 0.578], [0.1, 0.525], [0, 0.525]);
  to([-0.1, 0.525], [-0.16, 0.578], [-0.245, 0.575]);
  to([-0.4, 0.57], [-0.48, 0.37], [-0.52, 0.19]);
  to([-0.545, 0.08], [-0.49, 0], [-0.38, 0]);
  return s;
}
const circle = (r: number) => new Shape().absarc(0, 0, r, 0, Math.PI * 2);

/** A slab with soft edges whose front ends at `front`. `aPart` tells the
 *  shader where on the part it is, and if it is the pane or the slab. */
function slab(
  shape: Shape,
  depth: number,
  soft: number,
  front: number,
  steps: number,
  pane: boolean,
) {
  const cut = new ExtrudeGeometry(shape, {
    depth: depth - soft * 2,
    bevelSize: soft,
    bevelThickness: soft,
    bevelOffset: -soft,
    bevelSegments: soft ? 5 : 0,
    bevelEnabled: soft > 0,
    curveSegments: steps,
  });
  const g = soft ? toCreasedNormals(cut, 0.6) : cut;
  g.translate(0, 0, front - depth + soft);
  g.computeBoundingBox();
  const { min, max } = g.boundingBox!;
  const at = g.attributes.position!;
  const part = new Float32Array(at.count * 3);
  for (let i = 0; i < at.count; i++) {
    part[i * 3] = (at.getX(i) - min.x) / (max.x - min.x);
    part[i * 3 + 1] = (at.getY(i) - min.y) / (max.y - min.y);
    part[i * 3 + 2] = pane ? 1 : 0;
  }
  g.setAttribute('aPart', new BufferAttribute(part, 3));
  return g;
}

let fine: BufferGeometry | undefined;
/** The figure seen up close. */
function figure() {
  if (fine) return fine;
  const head = mergeGeometries([
    slab(circle(HEAD.r), 0.27, 0.034, 0.1, 40, false),
    slab(circle(HEAD.r * 0.83), 0.04, 0.012, 0.112, 40, true),
  ])!;
  // the head leans a little, as if listening
  head.rotateX(-0.12).rotateY(-0.12).translate(0.02, HEAD.y, 0);
  fine = mergeGeometries([
    head,
    slab(shoulders(), 0.32, 0.036, 0.12, 14, false),
    slab(shoulders(0.86), 0.04, 0.012, 0.132, 14, true),
  ])!;
  return fine;
}

/** The same figure for a crowd: few corners, flat colors in the vertices. */
export function simpleFigure() {
  const g = mergeGeometries([
    slab(circle(HEAD.r), 0.26, 0, 0.13, 7, false).translate(0, HEAD.y, 0),
    slab(shoulders(), 0.3, 0, 0.15, 2, false),
  ])!;
  const n = g.attributes.normal!;
  const p = g.attributes.aPart!;
  const c = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) {
    const face = Math.abs(n.getZ(i)) > 0.5;
    const v = face ? 0.78 + 0.34 * p.getY(i) : 0.34 + 0.2 * p.getY(i);
    c.set(face ? [v, v, v] : [v, v, v * 1.35], i * 3);
  }
  g.deleteAttribute('aPart');
  g.setAttribute('color', new BufferAttribute(c, 3));
  return g;
}

const tone = (c: string) => ({ value: new Color(c) });
const glass = new MeshPhysicalMaterial({
  roughness: 0.14,
  clearcoat: 1,
  clearcoatRoughness: 0.03,
  envMapIntensity: 1.1,
  transparent: true,
});
glass.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, {
    uWhite: tone('#f6fbff'),
    uSky: tone('#6db4f0'),
    uLilac: tone('#cfdaf8'),
    uRim: tone('#93c9f4'),
    uDeep: tone('#3a3fe6'),
    uEdge: tone('#4fb1f6'),
  });
  s.vertexShader = s.vertexShader
    .replace(
      '#include <common>',
      '#include <common>\nattribute vec3 aPart; varying vec3 vPart; varying vec3 vOwn;',
    )
    .replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nvPart = aPart; vOwn = normal;',
    );
  s.fragmentShader = s.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>
      varying vec3 vPart; varying vec3 vOwn;
      uniform vec3 uWhite, uSky, uLilac, uRim, uDeep, uEdge;`,
    )
    .replace(
      '#include <color_fragment>',
      `
      float across = vPart.y * 0.8 - vPart.x * 0.3;
      // the pane: bright at the top, sky below, a soft lilac curve on the left
      vec3 pane = mix(uSky, uWhite, smoothstep(-0.12, 0.42, across));
      float curve = length((vPart.xy - vec2(0.86, 0.3)) * vec2(1.0, 0.86));
      pane = mix(pane, uLilac, 0.8 * smoothstep(0.7, 0.73, curve));
      vec3 front = mix(mix(uRim, uLilac, 0.5 * vPart.y), pane, vPart.z);
      // the thickness of the glass is where the color gathers
      float side = 1.0 - smoothstep(0.3, 0.92, abs(vOwn.z));
      vec3 edge = mix(uDeep, uEdge, smoothstep(0.05, 0.75, vPart.y));
      vec3 tint = mix(front, edge, side);
      diffuseColor = vec4(tint, mix(mix(0.8, 0.9, vPart.z), 0.97, side));`,
    )
    .replace(
      '#include <emissivemap_fragment>',
      'totalEmissiveRadiance += tint * mix(0.42, 0.5, side);',
    );
};

/** A person, in glass. Turned a little, so its thick edge shows. */
export function Person({ turn }: { turn: number }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (ref.current)
      ref.current.rotation.y = turn + Math.sin(clock.elapsedTime * 0.7) * 0.07;
  });
  return (
    <group ref={ref}>
      <mesh geometry={figure()} material={glass} castShadow renderOrder={9} />
    </group>
  );
}
