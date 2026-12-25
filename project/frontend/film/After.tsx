'use client';

import { useTexture } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import {
  Color,
  Euler,
  InstancedBufferAttribute,
  Matrix4,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  SRGBColorSpace,
  Vector3,
  type Group,
  type InstancedMesh,
} from 'three';
import { file } from './files';
import { CarPiece, useCar } from './Car';
import { block, card, paint } from './materials';
import { during, rand } from './motion';
import { mix, smooth } from './palette';
import { after } from './scenes';
import { CHAT, letters, messageCard, wood } from './screens';
import { Person } from './Person';
import { Sheet } from './Sheet';
import { film } from './store';

/** Draws its children only around the time they are needed. */
function Near({
  from,
  to,
  children,
}: {
  from: number;
  to: number;
  children: ReactNode;
}) {
  const ref = useRef<Group>(null);
  useFrame(() => {
    if (ref.current) ref.current.visible = film.time > from && film.time < to;
  });
  return <group ref={ref}>{children}</group>;
}
const useTall = () => useThree((s) => s.size.width / s.size.height < 0.95);

/* ---------------------------------------------------------------- 3 am -- */

const SERVERS = 5;
const DOWN = 3;
const TRAFFIC = 90;
const lamps = Array.from(
  { length: SERVERS + 1 },
  () => new MeshBasicMaterial(),
);
const LIVE = new Color(0.42, 1.7, 0.85);
const DEAD = new Color(2.6, 0.18, 0.3);
const visits = new MeshBasicMaterial({ color: new Color(1.5, 1.55, 1.7) });

/** One server goes dark; the others take its visitors; a new one arrives. */
function Night() {
  const tall = useTall();
  const refs = useRef<(Group | null)[]>([]);
  const dots = useRef<InstancedMesh>(null);
  const tmp = useRef({
    m: new Matrix4(),
    p: new Vector3(),
    s: new Vector3(),
    q: new Quaternion(),
  });
  const k = tall ? 0.56 : 0.74;
  const names = useMemo(
    () =>
      Array.from({ length: SERVERS }, (_, i) =>
        letters([String(i + 1)], {
          px: 120,
          align: 'center',
          font: '600 120px "Instrument Sans Variable", Arial, sans-serif',
        }),
      ),
    [],
  );
  useFrame(({ clock }) => {
    const t = film.time;
    const c = clock.elapsedTime;
    const gone = during(69.1, 69.8, t);
    const fresh = during(70, 70.8, t);
    const leave = during(72.2, 73, t);
    refs.current.forEach((g, i) => {
      if (!g) return;
      const spare = i === SERVERS;
      const slot = spare ? DOWN : i;
      const come = during(67.2 + slot * 0.12, 68.1 + slot * 0.12, t);
      const x = (slot - 2) * 1.32;
      const bob = Math.sin(c * 0.8 + slot) * 0.03;
      if (spare) {
        g.position.set(x, mix(4.4, 0, fresh) + bob, 0);
        g.scale.setScalar(Math.max(0.001, fresh * (1 - leave)));
        g.rotation.set(0, (1 - fresh) * 1.6, 0);
      } else {
        const off = i === DOWN ? gone : 0;
        g.position.set(
          x,
          mix(-5, 0, come) + bob - off * 1.4 + leave * 5,
          -off * 2.6,
        );
        g.rotation.set(-off * 1.1, 0, off * 0.5);
        g.scale.setScalar(Math.max(0.001, 1 - off));
      }
      const l = lamps[i]!;
      const fail = i === DOWN ? during(68.6, 68.8, t) : 0;
      const flicker = fail > 0 ? 0.5 + 0.5 * Math.sin(c * 30) : 1;
      // the ones that carry on work a little harder for a moment
      const extra =
        i !== DOWN && !spare ? during(69.3, 69.8, t) * (1 - fresh) : 0;
      l.color
        .copy(LIVE)
        .lerp(DEAD, fail)
        .multiplyScalar(flicker * (0.75 + 0.7 * extra));
    });
    const d = dots.current;
    if (!d) return;
    const { m, p, s, q: r } = tmp.current;
    for (let i = 0; i < TRAFFIC; i++) {
      const w = (i * 0.618034) % 1;
      const f = (w + c * 0.22 * (0.7 + ((i * 7) % 10) / 16)) % 1;
      let slot = i % SERVERS;
      if (slot === DOWN && t > 68.8 && fresh < 0.9)
        slot = (DOWN + 1 + (i % 4)) % SERVERS;
      const x1 = (slot - 2) * 1.32;
      const e = smooth(f);
      p.set(
        mix((w - 0.5) * 3, x1, e),
        mix(2.5, 0.9, f) - Math.sin(f * Math.PI) * 0.25,
        mix(0.8, 0, e),
      );
      const show = during(68, 68.6, t) * (1 - leave);
      s.setScalar(0.028 * show * Math.min(1, f * 9, (1 - f) * 12));
      d.setMatrixAt(i, m.compose(p, r, s));
    }
    d.instanceMatrix.needsUpdate = true;
  });
  return (
    <group position={[tall ? 0 : -0.1, tall ? 3.7 : 3.2, 1.7]} scale={k}>
      {Array.from({ length: SERVERS + 1 }, (_, i) => (
        <group
          key={i}
          ref={(g) => {
            refs.current[i] = g;
          }}
        >
          <mesh
            geometry={block(1.12, 1.62, 0.8, 0.12)}
            material={paint.glass}
          />
          {[0.46, 0.18, -0.1].map((y, k2) => (
            <mesh
              key={y}
              geometry={block(k2 === 1 ? 0.52 : 0.72, 0.07, 0.04, 0.018)}
              material={lamps[i]}
              position={[k2 === 1 ? -0.1 : 0, y, 0.41]}
            />
          ))}
          <mesh position={[-0.3, -0.5, 0.415]} renderOrder={5}>
            <planeGeometry args={[0.36 * names[i % SERVERS]!.aspect, 0.36]} />
            <meshBasicMaterial
              alphaMap={names[i === SERVERS ? DOWN : i]!.map}
              transparent
              depthWrite={false}
              color="#d8d8e0"
            />
          </mesh>
          <mesh position={[0.3, -0.5, 0.415]} material={lamps[i]}>
            <circleGeometry args={[0.06, 24]} />
          </mesh>
        </group>
      ))}
      <instancedMesh
        ref={dots}
        args={[undefined, visits, TRAFFIC]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 10, 8]} />
      </instancedMesh>
    </group>
  );
}

/* ---------------------------------------------------------- AI at work -- */

/** Messages leave the phone one by one. The last goes to a person. */
function Answer() {
  const { from, to } = after.answer;
  const tall = useTall();
  const refs = useRef<(Group | null)[]>([]);
  const person = useRef<Group>(null);
  const maps = useMemo(() => CHAT.map((m) => messageCard(m.who, m.text)), []);
  useEffect(() => () => maps.forEach((m) => m.dispose()), [maps]);
  useFrame(({ clock }) => {
    const t = film.time;
    const c = clock.elapsedTime;
    const q = (t - from) / (to - from);
    const leave = during(76.3, 77.1, t);
    refs.current.forEach((g, i) => {
      if (!g) return;
      const start = 0.1 + i * 0.16;
      const p = during(start, start + 0.16, q);
      const last = i === 3;
      const hand = last ? during(0.78, 0.93, q) : 0;
      const x = tall ? 0.42 : 0.26 + (i % 2) * 0.12;
      const y = (tall ? 3.42 : 3.52) - i * (tall ? 0.66 : 0.59);
      g.visible = p > 0.01 && leave < 0.99;
      g.position.set(
        mix(tall ? -0.6 : -1.1, x, p) - hand * 0.12,
        mix(2.2, y, p) + Math.sin(c * 0.9 + i) * 0.02 + leave * 3,
        5.7 + Math.sin(p * Math.PI) * 0.5 + hand * 0.12,
      );
      g.rotation.set(0, mix(0.9, -0.08, p) + hand * 0.12, 0);
      g.scale.setScalar(p * (tall ? 0.78 : 0.82));
    });
    if (person.current) {
      const p = during(0.6, 0.76, q);
      person.current.visible = p > 0.01 && leave < 0.99;
      // stands at the corner of the message that was handed over
      person.current.position.set(
        tall ? 1.02 : 1.1,
        mix(-1.4, tall ? 1.04 : 1.48, p) +
          Math.sin(during(0.9, 0.98, q) * Math.PI) * 0.1 +
          leave * 3,
        6.05,
      );
    }
  });
  return (
    <>
      {maps.map((m, i) => (
        <group
          key={i}
          ref={(g) => {
            refs.current[i] = g;
          }}
          visible={false}
        >
          <mesh
            geometry={card(1.84, 0.6624, 0.05, 0.1)}
            material={i === 1 ? paint.blue : i === 3 ? paint.rose : paint.white}
          />
          <group position={[0, 0, 0.0262]}>
            <Sheet map={m} w={1.82} h={0.6424} radius={0.09} order={6 + i} />
          </group>
        </group>
      ))}
      <group ref={person} scale={tall ? 0.33 : 0.42} visible={false}>
        <Person turn={-0.5} />
      </group>
    </>
  );
}

/* ------------------------------------------------------------ showroom -- */

const shell = new MeshPhysicalMaterial({
  metalness: 0.4,
  roughness: 0.2,
  clearcoat: 1,
  clearcoatRoughness: 0.03,
  envMapIntensity: 1.9,
});
const COATS = ['#efeeec', '#c4161c', '#15161a', '#1c4fd6'].map(
  (c) => new Color(c),
);
const cone = new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: 2,
  uniforms: { uAlpha: { value: 0 } },
  vertexShader:
    'varying float vY; void main() { vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader:
    'varying float vY; uniform float uAlpha; void main() { gl_FragColor = vec4(vec3(0.95, 0.97, 1.2), clamp(1.0 - vY, 0.0, 1.0) * clamp(vY * 6.0, 0.0, 1.0) * 0.16 * uAlpha); }',
});

/** The car rises out of the tablet, turns, and changes its coat. */
function Showroom() {
  const { from, to } = after.showroom;
  const pieces = useCar();
  const ref = useRef<Group>(null);
  const plate = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = film.time;
    const q = Math.min(1, Math.max(0, (t - from) / (to - from)));
    const up = during(76.7, 78, t) * (1 - during(80, 80.8, t));
    if (ref.current) {
      ref.current.position.set(
        mix(7.05, 6.75, up),
        mix(1.0, 2.25, up) + Math.sin(clock.elapsedTime * 0.8) * 0.03,
        mix(0.95, 2.4, up),
      );
      ref.current.rotation.set(0.1, -0.5 + (t - 76.7) * 0.42, 0);
      ref.current.scale.setScalar(Math.max(0.001, 0.7 * up));
    }
    if (plate.current) {
      plate.current.position.set(6.75, 2.12, 2.4);
      plate.current.scale.setScalar(Math.max(0.001, up));
    }
    const step = q * (COATS.length - 1) * 1.12;
    const i = Math.min(COATS.length - 2, Math.floor(step));
    shell.color.lerpColors(
      COATS[i]!,
      COATS[i + 1]!,
      smooth((step - i - 0.55) / 0.4),
    );
    cone.uniforms.uAlpha!.value = up;
  });
  return (
    <>
      <group ref={ref}>
        {pieces.map((p) => (
          <group key={p.name} position={p.at}>
            <CarPiece piece={p} body={shell} />
          </group>
        ))}
      </group>
      <group ref={plate}>
        <mesh rotation-x={-Math.PI / 2} material={paint.ring}>
          <ringGeometry args={[1.86, 1.89, 96]} />
        </mesh>
        <mesh material={cone} position={[0, -0.75, 0]} renderOrder={3}>
          <cylinderGeometry args={[1.8, 0.5, 1.5, 64, 1, true]} />
        </mesh>
      </group>
    </>
  );
}

/* --------------------------------------------------------- tools drawer -- */

const felt = new MeshPhysicalMaterial({
  color: '#34353b',
  roughness: 0.95,
  sheen: 1,
  side: 2,
});
const COLS = 10;
const ROWS = 6;
const TOOLS = 60;
const CELL = 0.44;

/** Gives each copy of a plane its own square of the logo sheet. */
const logoMaterial = new MeshPhysicalMaterial({
  roughness: 0.32,
  clearcoat: 0.6,
  envMapIntensity: 0.7,
  transparent: true,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -2,
});
logoMaterial.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float aCell;')
    .replace(
      '#include <uv_vertex>',
      `#include <uv_vertex>
      vMapUv = (vec2(mod(aCell, 8.0), 7.0 - floor(aCell / 8.0)) + 0.06 + vMapUv * 0.88) / 8.0;`,
    );
};
const softShade = new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  vertexShader:
    'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec2 vUv;
    void main() {
      vec2 p = max(abs(vUv - 0.5) - 0.26, 0.0);
      gl_FragColor = vec4(0.0, 0.0, 0.0, 0.5 * smoothstep(0.24, 0.0, length(p)));
    }`,
});

/** The drawer under the desk top, with every tool he works with inside. */
function Drawer() {
  const ref = useRef<Group>(null);
  const tiles = useRef<InstancedMesh>(null);
  const logos = useRef<InstancedMesh>(null);
  const shades = useRef<InstancedMesh>(null);
  const map = useTexture(file('logos.webp'), (t) => {
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
  });
  const front = useMemo(() => {
    const t = wood();
    t.repeat.set(0.34, 0.12);
    t.offset.set(0.2, 0.3);
    return new MeshPhysicalMaterial({
      map: t,
      color: '#c9a184',
      roughness: 0.38,
      clearcoat: 0.4,
      clearcoatRoughness: 0.25,
      envMapIntensity: 0.7,
    });
  }, []);
  const face = useMemo(() => {
    const g = new PlaneGeometry(CELL * 0.9, CELL * 0.9);
    g.setAttribute(
      'aCell',
      new InstancedBufferAttribute(
        Float32Array.from({ length: TOOLS }, (_, i) => i),
        1,
      ),
    );
    return g;
  }, []);
  const spots = useMemo(() => {
    const next = rand(60);
    return Array.from({ length: TOOLS }, (_, i) => ({
      x: ((i % COLS) - (COLS - 1) / 2) * 0.462 + (next() - 0.5) * 0.02,
      z:
        (Math.floor(i / COLS) - (ROWS - 1) / 2) * 0.5 +
        -0.1 +
        (next() - 0.5) * 0.03,
      turn: (next() - 0.5) * 0.24,
      late: next() * 0.35,
    }));
  }, []);
  const tmp = useRef({
    m: new Matrix4(),
    e: new Euler(),
    q: new Quaternion(),
    p: new Vector3(),
    s: new Vector3(),
  });
  useEffect(
    () => () => {
      front.map?.dispose();
      front.dispose();
      face.dispose();
    },
    [front, face],
  );
  const [w, h, d] = [4.9, 1.1, 3.6];
  useFrame(() => {
    const t = film.time;
    const open = during(91.2, 92.2, t) * (1 - during(94.1, 95, t));
    // closed again, it goes back up behind the desk top
    const up = during(94.9, 95.6, t) * 1.2;
    ref.current?.position.set(0, -0.97 + up, 2.45 + open * 3.15);
    const { m, e, q, p, s } = tmp.current;
    spots.forEach((o, i) => {
      // the tiles hop once as the drawer comes to a stop
      const k = Math.min(1, Math.max(0, (t - 91.75 - o.late * 0.8) / 0.55));
      const hop = Math.sin(k * Math.PI) * 0.34;
      p.set(o.x, -h / 2 + 0.16 + hop, o.z);
      e.set(
        -Math.PI / 2 + Math.sin(k * 6.283) * 0.2,
        0,
        o.turn * (0.5 + 0.5 * k),
        'XYZ',
      );
      q.setFromEuler(e);
      tiles.current?.setMatrixAt(i, m.compose(p, q, s.setScalar(1)));
      p.y += 0.047;
      logos.current?.setMatrixAt(i, m.compose(p, q, s));
      e.set(-Math.PI / 2, 0, o.turn);
      p.set(o.x + 0.02, -h / 2 + 0.118, o.z + 0.03);
      shades.current?.setMatrixAt(
        i,
        m.compose(p, q.setFromEuler(e), s.setScalar(1 + hop)),
      );
    });
    for (const r of [tiles, logos, shades])
      if (r.current) r.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group ref={ref} position={[0, -0.97, 2.45]}>
      {[-1, 1].map((k) => (
        <mesh
          key={k}
          geometry={block(0.12, h, d, 0.04)}
          material={front}
          position={[(k * w) / 2, 0, 0]}
        />
      ))}
      <mesh
        geometry={block(w, h, 0.12, 0.04)}
        material={front}
        position={[0, 0, -d / 2]}
      />
      <mesh
        geometry={block(w - 0.1, 0.1, d, 0.03)}
        material={felt}
        position={[0, -h / 2 + 0.06, 0]}
      />
      <mesh
        geometry={block(w + 0.3, h + 0.2, 0.2, 0.06)}
        material={front}
        position={[0, 0, d / 2 + 0.02]}
      />
      <mesh
        geometry={block(1.5, 0.1, 0.18, 0.05)}
        material={paint.brass}
        position={[0, 0.16, d / 2 + 0.22]}
      />
      <instancedMesh
        ref={shades}
        args={[undefined, softShade, TOOLS]}
        frustumCulled={false}
        renderOrder={2}
      >
        <planeGeometry args={[CELL * 1.7, CELL * 1.7]} />
      </instancedMesh>
      <instancedMesh
        ref={tiles}
        args={[card(CELL, CELL, 0.09, 0.09), paint.white, TOOLS]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={logos}
        args={[face, logoMaterial, TOOLS]}
        frustumCulled={false}
        renderOrder={3}
      >
        <primitive object={logoMaterial} attach="material" map={map} />
      </instancedMesh>
    </group>
  );
}

/** The scenes around the desk once the water has gone. */
export function After() {
  return (
    <>
      <Near from={67} to={73.2}>
        <Night />
      </Near>
      <Near from={72.3} to={77.3}>
        <Answer />
      </Near>
      <Near from={76.6} to={80.9}>
        <Showroom />
      </Near>
      <Near from={89.8} to={95.55}>
        <Drawer />
      </Near>
    </>
  );
}
