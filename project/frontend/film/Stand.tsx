'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  FrontSide,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  ShaderMaterial,
  Shape,
  SRGBColorSpace,
  Vector2,
  type Group,
  type Mesh,
} from 'three';
import { profile } from '@/content/profile';
import { HERO_X, HERO_Z } from './framing';
import { during } from './motion';
import { smooth } from './palette';
import { Pane } from './Pane';
import { heroTrack } from './timeline';

/** How far the glass leans back. The photo in it leans the same way. */
export const LEAN = 0.075;

const W = 2.66;
const H = 3.5;
const FOOT = 0.92;
const THICK = 0.07;
const CORNER = 0.14;
const BEND = 0.12;

/**
 * One sheet of thick glass: it stands up, bends at the desk and runs back as
 * a foot. `face` is its two sides, `edge` the narrow cut all the way around.
 */
function sheet() {
  const path: [y: number, z: number, ny: number, nz: number, s: number][] = [];
  const up = H - BEND;
  const arc = (Math.PI / 2) * BEND;
  const total = up + arc + FOOT;
  const at = (s: number) => {
    if (s <= up) return [H - s, 0, 0, 1] as const;
    if (s <= up + arc) {
      const a = (s - up) / BEND;
      return [
        BEND - Math.sin(a) * BEND,
        -BEND + Math.cos(a) * BEND,
        -Math.sin(a),
        Math.cos(a),
      ] as const;
    }
    return [0, -BEND - (s - up - arc), -1, 0] as const;
  };
  const steps: number[] = [];
  for (let i = 0; i <= 12; i++)
    steps.push(CORNER * (1 - Math.cos((i / 12) * (Math.PI / 2))));
  steps.push(up);
  for (let i = 1; i <= 12; i++) steps.push(up + (arc * i) / 12);
  for (let i = 12; i >= 0; i--)
    steps.push(total - CORNER * (1 - Math.cos((i / 12) * (Math.PI / 2))));
  for (const s of steps) {
    const [y, z, ny, nz] = at(s);
    path.push([y, z, ny, nz, s]);
  }
  const half = (s: number) => {
    const d = Math.min(s, total - s);
    if (d >= CORNER) return W / 2;
    return W / 2 - CORNER + Math.sqrt(CORNER ** 2 - (CORNER - d) ** 2);
  };
  const face: number[] = [];
  const edge: number[] = [];
  const quad = (to: number[], ...p: number[][]) =>
    to.push(...p[0]!, ...p[1]!, ...p[2]!, ...p[0]!, ...p[2]!, ...p[3]!);
  const point = (i: number, side: number, front: number) => {
    const [y, z, ny, nz, s] = path[i]!;
    return [
      side * half(s),
      y + ny * front * THICK * 0.5,
      z + nz * front * THICK * 0.5,
    ];
  };
  for (let i = 0; i < path.length - 1; i++) {
    for (const f of [1, -1])
      quad(
        face,
        point(i, -1, f),
        point(i + 1, -1, f),
        point(i + 1, 1, f),
        point(i, 1, f),
      );
    for (const x of [1, -1])
      quad(
        edge,
        point(i, x, 1),
        point(i + 1, x, 1),
        point(i + 1, x, -1),
        point(i, x, -1),
      );
  }
  for (const i of [0, path.length - 1])
    quad(
      edge,
      point(i, -1, 1),
      point(i, 1, 1),
      point(i, 1, -1),
      point(i, -1, -1),
    );
  return [face, edge].map((list) => {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(list, 3));
    g.computeVertexNormals();
    return g;
  }) as [BufferGeometry, BufferGeometry];
}

/** The hero's own light, held in the glass: thin violet and rose clouds. */
const tint = () =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uSize: { value: new Vector2(W, H - BEND) },
      uAlpha: { value: 0 },
    },
    vertexShader:
      'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform vec2 uSize;
      uniform float uAlpha;
      float cloud(vec2 p, vec2 at, vec2 r) { vec2 d = (p - at) / r; return exp(-dot(d, d)); }
      void main() {
        vec2 p = (vUv - 0.5) * uSize;
        // round at the top, straight where it bends
        vec2 q = abs(p) - uSize * 0.5 + ${CORNER.toFixed(2)};
        float d = p.y > 0.0 ? min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - ${CORNER.toFixed(2)} : abs(p.x) - uSize.x * 0.5;
        float inside = 1.0 - smoothstep(-fwidth(d), 0.0, d);
        float wave = sin(p.y * 2.6 + p.x * 1.4) * 0.16;
        float violet = cloud(p, vec2(-0.55 + wave, 0.55), vec2(0.75, 1.25));
        float lilac = cloud(p, vec2(0.75 - wave, 0.9), vec2(0.5, 0.95));
        float rose = cloud(p, vec2(0.35, -0.6), vec2(1.1, 0.7));
        vec3 c = vec3(0.012, 0.014, 0.07);
        c = mix(c, vec3(0.20, 0.10, 0.52), violet * 0.85);
        c = mix(c, vec3(0.42, 0.25, 0.80), lilac * 0.7);
        c = mix(c, vec3(0.42, 0.10, 0.30), rose * 0.4);
        float a = 0.2 + 0.26 * max(violet, lilac) + 0.16 * rose;
        gl_FragColor = vec4(c, a * inside * uAlpha);
        #include <colorspace_fragment>
      }`,
  });

const LW = 2.12;
const LH = 0.52;
const SLANT = 0.46;

/** The name plate: straight on the right, cut at a slant on the left. */
function plate() {
  const s = new Shape();
  s.moveTo(-LW, LH);
  s.lineTo(0, LH);
  s.lineTo(0, 0);
  s.lineTo(-LW + SLANT, 0);
  s.closePath();
  return new ExtrudeGeometry(s, {
    depth: 0.03,
    bevelEnabled: true,
    bevelSize: 0.008,
    bevelThickness: 0.008,
    bevelSegments: 2,
  });
}

function lettering() {
  const c = document.createElement('canvas');
  const k = 560;
  c.width = Math.round(LW * k);
  c.height = Math.round(LH * k);
  const x = c.getContext('2d')!;
  // a lit edge, brightest where the slant starts
  const rim = x.createLinearGradient(0, 0, c.width, c.height);
  rim.addColorStop(0, 'rgba(255,255,255,1)');
  rim.addColorStop(0.45, 'rgba(214,206,255,0.6)');
  rim.addColorStop(1, 'rgba(255,190,214,0.35)');
  x.strokeStyle = rim;
  x.lineWidth = 0.014 * k;
  const e = 0.008 * k;
  x.beginPath();
  x.moveTo(e * 2.4, e);
  x.lineTo(c.width - e, e);
  x.lineTo(c.width - e, c.height - e);
  x.lineTo(SLANT * k + e, c.height - e);
  x.closePath();
  x.stroke();
  x.fillStyle = '#fff';
  x.textAlign = 'right';
  x.font = `400 ${0.2 * k}px Gloock, "Times New Roman", serif`;
  x.letterSpacing = `${-0.003 * k}px`;
  x.fillText(profile.name, c.width - 0.12 * k, 0.24 * k);
  x.letterSpacing = '0px';
  x.globalAlpha = 0.86;
  x.font = `500 ${0.0985 * k}px "Instrument Sans Variable", Arial, sans-serif`;
  x.fillText(profile.role, c.width - 0.122 * k, 0.405 * k);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** The glass stand his photo lands in, with his name and role on it. */
export function Stand() {
  const root = useRef<Group>(null);
  const tag = useRef<Group>(null);
  const shine = useRef<Mesh>(null);
  const [face, edge] = useMemo(() => sheet(), []);
  const shape = useMemo(() => plate(), []);
  const [text, setText] = useState<CanvasTexture | null>(null);
  const mats = useMemo(() => {
    const base = { transparent: true, depthWrite: false, side: DoubleSide };
    return {
      face: new MeshPhysicalMaterial({
        ...base,
        color: '#c9ccea',
        roughness: 0.04,
        clearcoat: 1,
        envMapIntensity: 1.6,
      }),
      edge: new MeshPhysicalMaterial({
        ...base,
        color: '#dfe2ff',
        roughness: 0.12,
        emissive: '#a9a2f0',
        emissiveIntensity: 0.42,
        envMapIntensity: 2.2,
      }),
      tint: tint(),
      plate: new MeshPhysicalMaterial({
        ...base,
        side: FrontSide,
        // keeps the name in focus: the lens measures distance to the plate
        depthWrite: true,
        color: '#2b2357',
        roughness: 0.1,
        clearcoat: 1,
        envMapIntensity: 0.9,
      }),
      text: new MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    };
  }, []);

  useEffect(() => {
    let on = true;
    Promise.all([
      document.fonts.load('20px Gloock'),
      document.fonts.load('500 20px "Instrument Sans Variable"'),
    ])
      .catch(() => {})
      .finally(() => on && setText(lettering()));
    return () => {
      on = false;
    };
  }, []);

  const lit = useRef(mats);
  useFrame(() => {
    const f = smooth(heroTrack.value.frame);
    if (!root.current || !tag.current) return;
    root.current.visible = f > 0.004;
    const m = lit.current;
    m.face.opacity = 0.1 * f;
    m.edge.opacity = 0.8 * f;
    m.tint.uniforms.uAlpha!.value = f;
    if (shine.current)
      (shine.current.material as ShaderMaterial).uniforms.uAlpha!.value =
        f * 0.6;
    // the plate slides out from the right edge once the glass is there
    const out = during(0.7, 1, heroTrack.value.frame);
    tag.current.visible = out > 0.002;
    tag.current.scale.x = Math.max(0.001, out);
    m.plate.opacity = 0.78 * out;
    m.text.opacity = during(0.6, 1, out);
  });

  return (
    <group ref={root} position={[HERO_X, 0.05, HERO_Z]}>
      <group rotation-x={-LEAN}>
        <mesh
          material={mats.tint}
          position={[0, BEND + (H - BEND) / 2, -0.03]}
          renderOrder={3}
        >
          <planeGeometry args={[W, H - BEND]} />
        </mesh>
        <mesh geometry={face} material={mats.face} renderOrder={3} />
        <mesh geometry={edge} material={mats.edge} renderOrder={5} />
        <Pane
          ref={shine}
          w={W}
          h={H}
          radius={CORNER}
          body={0.012}
          at={[0, H / 2, THICK / 2 + 0.002]}
          order={5}
        />
        <group ref={tag} position={[W / 2 - 0.005, 0.16, THICK / 2 + 0.004]}>
          <mesh geometry={shape} material={mats.plate} renderOrder={6} />
          {text && (
            <mesh
              material={mats.text}
              position={[-LW / 2, LH / 2, 0.042]}
              renderOrder={7}
            >
              <planeGeometry args={[LW, LH]} />
              <primitive object={text} attach="material-map" />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
}
