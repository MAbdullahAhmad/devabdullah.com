'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  Color,
  ExtrudeGeometry,
  Path,
  ShaderMaterial,
  Shape,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
  type MeshPhysicalMaterial,
  type Points,
} from 'three';
import { VIEW } from './framing';
import { during, rand } from './motion';
import { look, mix } from './palette';
import { tunnel } from './scenes';
import { letters } from './screens';
import { film } from './store';
import { sceneTrack } from './timeline';

const FRAMES = 15;
const tint = new Color('#3f7fc0');

function rim(w: number, h: number, r: number, t: number) {
  const draw = (s: Shape | Path, a: number, b: number, c: number) => {
    s.moveTo(-a / 2 + c, -b / 2);
    s.lineTo(a / 2 - c, -b / 2).quadraticCurveTo(
      a / 2,
      -b / 2,
      a / 2,
      -b / 2 + c,
    );
    s.lineTo(a / 2, b / 2 - c).quadraticCurveTo(a / 2, b / 2, a / 2 - c, b / 2);
    s.lineTo(-a / 2 + c, b / 2).quadraticCurveTo(
      -a / 2,
      b / 2,
      -a / 2,
      b / 2 - c,
    );
    s.lineTo(-a / 2, -b / 2 + c).quadraticCurveTo(
      -a / 2,
      -b / 2,
      -a / 2 + c,
      -b / 2,
    );
  };
  const s = new Shape();
  draw(s, w, h, r);
  const hole = new Path();
  draw(hole, w - t * 2, h - t * 2, r - t);
  s.holes.push(hole);
  return new ExtrudeGeometry(s, {
    depth: 0.16,
    bevelSize: 0.02,
    bevelThickness: 0.02,
    bevelSegments: 2,
    curveSegments: 8,
  });
}

/** A run through glass frames, with ten people and then ten thousand. */
export function Tunnel({ people }: { people: number }) {
  const root = useRef<Group>(null);
  const frames = useRef<Group>(null);
  const words = useRef<(Mesh | null)[]>([]);
  const crowd = useRef<Points>(null);
  const size = useThree((s) => s.size);
  const aspect = size.width / size.height;
  const tall = aspect < 0.95;
  const geometry = useMemo(
    () => (tall ? rim(2.1, 3.7, 0.4, 0.07) : rim(5.2, 3.0, 0.5, 0.08)),
    [tall],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  const type = useMemo(
    () => tunnel.map((l) => letters([...l], { px: 300, gap: 0.98 })),
    [],
  );

  const cloud = useMemo(() => {
    const next = rand(4242);
    const a = new Float32Array(people * 3);
    const who = new Float32Array(people);
    for (let i = 0; i < people; i++) {
      const t = next() * 6.283;
      const r = Math.sqrt(0.12 + next() * 0.88);
      a[i * 3] = Math.cos(t) * r;
      a[i * 3 + 1] = Math.sin(t) * r;
      a[i * 3 + 2] = i < 10 ? i / 10 : next();
      who[i] = i < 10 ? 0 : next();
    }
    return { a, who };
  }, [people]);
  const dots = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTravel: { value: 0 },
          uShare: { value: 0 },
          uPx: { value: 1 },
          uAlpha: { value: 1 },
          uFew: { value: new Color('#1fd18b') },
          uMany: { value: new Color() },
          uRoom: { value: [2.2, 1.2] },
        },
        vertexShader: /* glsl */ `
          attribute float who;
          uniform float uTravel, uShare, uPx;
          uniform vec2 uRoom;
          varying float vA, vFew;
          void main() {
            vFew = who == 0.0 ? 1.0 : 0.0;
            float z = -fract(position.z - uTravel) * 30.0 + 1.0;
            vec4 v = modelViewMatrix * vec4(position.xy * uRoom, z, 1.0);
            gl_Position = projectionMatrix * v;
            float on = vFew > 0.5 ? 1.0 : step(who, uShare);
            vA = on * smoothstep(-0.6, -2.4, v.z) * smoothstep(-29.0, -20.0, v.z);
            gl_PointSize = clamp(uPx * mix(34.0, 82.0, vFew) / -v.z, 1.2, 60.0) * on;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uFew, uMany;
          uniform float uAlpha;
          varying float vA, vFew;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.36, d) * vA * uAlpha;
            if (a < 0.01) discard;
            gl_FragColor = vec4(mix(uMany, uFew, vFew), a);
          }`,
      }),
    [],
  );

  useFrame(({ clock, gl }) => {
    const g = root.current;
    if (!g) return;
    const q = sceneTrack.value.tunnel;
    g.visible = q > 0.001 && q < 0.999;
    if (!g.visible) return;
    const ends = during(0, 0.1, q) * (1 - during(0.9, 1, q));
    frames.current?.children.forEach((c, i) => {
      const z = -30 - i * 2.4 + q * 68;
      c.position.z = z;
      c.visible = z < -0.7;
      c.rotation.z = (i % 2 ? 1 : -1) * 0.05 + i * 0.035 + q * 0.5;
      const m = (c as Mesh).material as MeshPhysicalMaterial;
      m.color.copy(look.glass).lerp(tint, look.day * 0.75);
      m.opacity = 0.75 * Math.min(1, Math.max(0, (30 + z) / 14)) * ends;
      m.envMapIntensity = mix(2.4, 1.4, look.day);
    });
    const width = VIEW * 5 * aspect;
    [
      [0.06, 0.22, 0.48, 0.58],
      [0.5, 0.64, 0.87, 0.96],
    ].forEach(([a, b, c, d], i) => {
      const m = words.current[i];
      if (!m) return;
      const come = during(a!, b!, q);
      const go = during(c!, d!, q);
      const drift = (q - b!) / (c! - b!);
      const side = i ? 1 : -1;
      const s = (width * (tall ? 0.8 : 0.66)) / (type[i]!.aspect * 1);
      m.scale.set(s * type[i]!.aspect, s, 1);
      m.position.set(
        mix(side * 2.2, side * (tall ? 0 : 0.12), come) + side * go * 2.4,
        tall ? 0.1 : i ? -0.05 : 0.08,
        mix(-24, -5.2, come) + Math.max(0, drift) * 0.35 + go * 4.2,
      );
      m.rotation.set(
        0,
        mix(-side * 1.25, -side * (tall ? 0.42 : 0.55), come) - side * go * 0.7,
        side * 0.03,
      );
      const mat = m.material as MeshBasicMaterial;
      mat.opacity = come * (1 - go);
      mat.color.copy(look.text);
      m.visible = mat.opacity > 0.01;
    });
    const u = (crowd.current!.material as ShaderMaterial).uniforms;
    u.uTravel!.value = clock.elapsedTime * 0.018 + film.time * 0.13;
    u.uShare!.value = during(0.5, 0.76, q);
    u.uPx!.value = gl.getPixelRatio();
    u.uAlpha!.value = ends;
    u.uRoom!.value = tall ? [1.0, 1.8] : [2.35, 1.3];
    u.uMany!.value.copy(look.glass);
    if (look.day > 0.5) u.uMany!.value.set('#2f6fb4');
  });

  return (
    <group ref={root} visible={false}>
      <group ref={frames}>
        {Array.from({ length: FRAMES }, (_, i) => (
          <mesh key={i} geometry={geometry}>
            <meshPhysicalMaterial
              transparent
              roughness={0.12}
              metalness={0.55}
              clearcoat={1}
              iridescence={0.8}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
      <points ref={crowd} material={dots} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[cloud.a, 3]} />
          <bufferAttribute attach="attributes-who" args={[cloud.who, 1]} />
        </bufferGeometry>
      </points>
      {type.map((t, i) => (
        <mesh
          key={i}
          ref={(m) => {
            words.current[i] = m;
          }}
          renderOrder={6}
        >
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            alphaMap={t.map}
            transparent
            alphaTest={0.03}
            side={2}
          />
        </mesh>
      ))}
    </group>
  );
}
