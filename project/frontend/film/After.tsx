'use client';

import { useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import {
  Color,
  Float32BufferAttribute,
  Matrix4,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  Quaternion,
  BufferGeometry,
  ShaderMaterial,
  Vector3,
  type Group,
  type InstancedMesh,
  type Mesh,
} from 'three';
import { CarPiece, useCar } from './Car';
import land from './land.json';
import { block, paint } from './materials';
import { during } from './motion';
import { look, mix, smooth } from './palette';
import { after } from './scenes';
import { CHAT, messageCard } from './screens';
import { Sheet, sheetOf } from './Sheet';
import { film } from './store';
import { Tag } from './Tag';
import { wire, wireMaterial } from './wire';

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
const LIVE = new Color(1.1, 1.25, 2.6);
const DEAD = new Color(2.6, 0.18, 0.3);
const visits = new MeshBasicMaterial({ color: LIVE });

/** One server goes dark; the others take its visitors; a new one arrives. */
function Night() {
  const { from, to } = after.night;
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
  useFrame(({ clock }) => {
    const t = film.time;
    const c = clock.elapsedTime;
    const q = (t - from) / (to - from);
    const gone = during(0.36, 0.5, q);
    const fresh = during(0.52, 0.68, q);
    const leave = during(71.1, 71.9, t);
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
      const fail = i === DOWN ? during(0.24, 0.3, q) : 0;
      const flicker = fail > 0 ? 0.5 + 0.5 * Math.sin(c * 30) : 1;
      // the ones that carry on work a little harder for a moment
      const extra =
        i !== DOWN && !spare ? during(0.34, 0.42, q) * (1 - fresh) : 0;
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
      if (slot === DOWN && q > 0.28 && fresh < 0.9)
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
  const { nodes } = useGLTF('/film/parts.glb');
  const tall = useTall();
  const refs = useRef<(Group | null)[]>([]);
  const person = useRef<Mesh>(null);
  const maps = useMemo(() => CHAT.map((m) => messageCard(m.who, m.text)), []);
  useEffect(() => () => maps.forEach((m) => m.dispose()), [maps]);
  useFrame(({ clock }) => {
    const t = film.time;
    const c = clock.elapsedTime;
    const q = (t - from) / (to - from);
    const leave = during(75.1, 75.9, t);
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
      person.current.position.set(
        tall ? 1.05 : 1.34,
        mix(-1.4, tall ? 1.0 : 1.42, p) +
          Math.sin(during(0.9, 0.98, q) * Math.PI) * 0.16 -
          leave * 2,
        4.9,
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
            geometry={block(1.86, 0.69, 0.05, 0.024)}
            material={i === 1 ? paint.blue : i === 3 ? paint.rose : paint.white}
          />
          <group position={[0, 0, 0.03]}>
            <Sheet map={m} w={1.84} h={0.6624} radius={0.1} order={6 + i} />
          </group>
        </group>
      ))}
      <mesh
        ref={person}
        geometry={(nodes.pawn as Mesh).geometry}
        material={paint.white}
        scale={0.62}
        visible={false}
      />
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
const COATS = ['#1d33e6', '#e9ebff', '#0b0d2b', '#97a3ff'].map(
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
    'varying float vY; uniform float uAlpha; void main() { gl_FragColor = vec4(vec3(0.5, 0.6, 1.6), clamp(1.0 - vY, 0.0, 1.0) * clamp(vY * 6.0, 0.0, 1.0) * 0.16 * uAlpha); }',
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
    const up = during(75.5, 76.8, t) * (1 - during(78.9, 79.7, t));
    if (ref.current) {
      ref.current.position.set(
        mix(7.05, 6.75, up),
        mix(1.0, 2.25, up) + Math.sin(clock.elapsedTime * 0.8) * 0.03,
        mix(0.95, 2.4, up),
      );
      ref.current.rotation.set(0.1, -0.5 + (t - 75.5) * 0.42, 0);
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

/* --------------------------------------------------------------- world -- */

const R = 2.75;
const spot = (lat: number, lon: number, r = R) => {
  const a = (lat * Math.PI) / 180;
  const o = (lon * Math.PI) / 180;
  return new Vector3(
    Math.cos(a) * Math.sin(o),
    Math.sin(a),
    Math.cos(a) * Math.cos(o),
  ).multiplyScalar(r);
};
const HOME = spot(31.5, 74.3);
const PLACES = [
  { name: 'United States', at: spot(39, -95), lift: 0 },
  { name: 'United Kingdom', at: spot(53.5, -1.5), lift: 0.34 },
  { name: 'Europe', at: spot(47, 13), lift: 0 },
  { name: 'Saudi Arabia', at: spot(24, 44), lift: 0 },
  { name: 'UAE', at: spot(23.6, 54.5), lift: -0.42 },
  { name: 'Lahore', at: HOME, lift: 0.2 },
];

/** Land as points, evenly spread over the sphere. */
function points() {
  const bits = Uint8Array.from(atob(land.bits), (c) => c.charCodeAt(0));
  const at: number[] = [];
  for (let i = 0; i < land.n; i++) {
    if (!(bits[i >> 3]! & (1 << (i & 7)))) continue;
    const y = 1 - (2 * (i + 0.5)) / land.n;
    const r = Math.sqrt(1 - y * y);
    const lon = i * Math.PI * (3 - Math.sqrt(5));
    at.push(Math.sin(lon) * r * R, y * R, Math.cos(lon) * r * R);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(at, 3));
  return g;
}
const ground = new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  uniforms: {
    uPx: { value: 1 },
    uTall: { value: 900 },
    uColor: { value: new Color() },
    uAlpha: { value: 0 },
  },
  vertexShader: /* glsl */ `
    uniform float uPx, uTall;
    varying float vFace;
    void main() {
      vec4 v = modelViewMatrix * vec4(position, 1.0);
      vFace = dot(normalize(normalMatrix * position), normalize(-v.xyz));
      gl_Position = projectionMatrix * v;
      gl_PointSize = uTall * uPx * 0.036 * projectionMatrix[1][1] * 0.5 / -v.z * (0.5 + 0.5 * abs(vFace));
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 uColor;
    uniform float uAlpha;
    varying float vFace;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      float a = smoothstep(0.5, 0.38, d) * (vFace > 0.0 ? 0.35 + 0.65 * vFace : 0.12);
      gl_FragColor = vec4(uColor, a * uAlpha);
    }`,
});
const ball = new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  uniforms: {
    uIn: { value: new Color() },
    uRim: { value: new Color() },
    uAlpha: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec3 vN, vV;
    void main() {
      vec4 v = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal);
      vV = normalize(-v.xyz);
      gl_Position = projectionMatrix * v;
    }`,
  fragmentShader: /* glsl */ `
    varying vec3 vN, vV;
    uniform vec3 uIn, uRim;
    uniform float uAlpha;
    void main() {
      vec3 n = normalize(vN);
      float f = clamp(1.0 - dot(n, normalize(vV)), 0.0, 1.0);
      float rim = f * f * f;
      // a soft window reflected on the upper left
      vec3 r = reflect(-normalize(vV), n);
      float shine = smoothstep(0.55, 1.0, dot(r, normalize(vec3(-0.55, 0.75, 0.45))));
      float low = smoothstep(0.8, 1.0, dot(r, normalize(vec3(0.7, -0.55, 0.4)))) * 0.25;
      vec3 c = mix(uIn, uRim, rim) + shine * 0.14 * uRim + low * uRim;
      gl_FragColor = vec4(c, (0.72 + 0.28 * rim) * uAlpha);
    }`,
});
const routes = PLACES.slice(0, 5).map(wireMaterial);

/** A globe of dark glass with the countries of past clients on it. */
function World() {
  const { from } = after.world;
  const root = useRef<Group>(null);
  const turn = useRef<Group>(null);
  const pins = useRef<(Group | null)[]>([]);
  const tags = useRef<(Mesh | null)[]>([]);
  const dots = useMemo(() => points(), []);
  const lines = useMemo(
    () =>
      PLACES.slice(0, 5).map(({ at }) => {
        const far = at.distanceTo(HOME) / R;
        const path = Array.from({ length: 15 }, (_, i) => {
          const k = i / 14;
          return HOME.clone()
            .lerp(at, k)
            .normalize()
            .multiplyScalar(R * (1.004 + Math.sin(k * Math.PI) * 0.17 * far));
        });
        return wire(path, 0.012);
      }),
    [],
  );
  useEffect(
    () => () => {
      dots.dispose();
      lines.forEach((l) => l.dispose());
    },
    [dots, lines],
  );
  const tmp = useRef({
    p: new Vector3(),
    v: new Vector3(),
    q: new Quaternion(),
  });

  useFrame(({ clock, camera, gl, size }) => {
    const t = film.time;
    const c = clock.elapsedTime;
    const come = during(78.7, 80, t) * (1 - during(82.9, 83.8, t));
    const day = look.day;
    if (!root.current || !turn.current) return;
    root.current.position.set(0, mix(11.5, 7.6, come), -3);
    root.current.scale.setScalar(mix(0.6, 0.9, come));
    // from the Atlantic to Arabia as you scroll
    turn.current.rotation.set(
      0.32,
      (-mix(-62, 44, smooth((t - 79.4) / 3)) * Math.PI) / 180 +
        Math.sin(c * 0.2) * 0.02,
      0,
    );
    ground.uniforms.uPx!.value = gl.getPixelRatio();
    ground.uniforms.uTall!.value = size.height;
    ground.uniforms.uAlpha!.value = come;
    ground.uniforms.uColor!.value.setRGB(
      mix(0.85, 1, day),
      mix(0.92, 1, day),
      mix(1.7, 1.25, day),
    );
    ball.uniforms.uIn!.value.setRGB(
      mix(0.008, 0.03, day),
      mix(0.012, 0.055, day),
      mix(0.12, 0.55, day),
    );
    ball.uniforms.uRim!.value.setRGB(
      mix(0.4, 0.62, day),
      mix(0.5, 0.72, day),
      mix(1.7, 1.3, day),
    );
    ball.uniforms.uAlpha!.value = come;
    routes.forEach((m, i) => {
      const u = m.uniforms;
      const start = from + 0.3 + i * 0.34;
      u.uDraw!.value = during(start, start + 0.8, t);
      u.uTime!.value = c * 0.6;
      u.uAlpha!.value = come;
      u.uColor!.value.setRGB(0.75, 0.82, 1.7);
      u.uPulse!.value.setRGB(2.2, 0.7, 1.2);
    });
    const { p, v, q } = tmp.current;
    turn.current.updateWorldMatrix(true, false);
    PLACES.forEach((o, i) => {
      const g = pins.current[i];
      if (!g) return;
      const start = i === 5 ? from - 0.1 : from + 0.7 + i * 0.34;
      const on = during(start, start + 0.35, t) * come;
      p.copy(o.at).applyMatrix4(turn.current!.matrixWorld);
      v.copy(camera.position).sub(p).normalize();
      const face = p.sub(root.current!.position).normalize().dot(v);
      // labels always face the reader, and hide behind the globe
      g.quaternion
        .copy(turn.current!.getWorldQuaternion(q).invert())
        .multiply(camera.quaternion);
      g.scale.setScalar(Math.max(0.001, on));
      const tag = tags.current[i];
      if (tag) sheetOf(tag).uAlpha!.value = smooth((face - 0.12) / 0.2) * on;
      g.visible = face > 0;
    });
  });
  return (
    <group ref={root}>
      <mesh material={ball} renderOrder={2}>
        <sphereGeometry args={[R * 0.992, 96, 64]} />
      </mesh>
      <group ref={turn}>
        <points geometry={dots} material={ground} renderOrder={3} />
        {lines.map((g, i) => (
          <mesh key={i} geometry={g} material={routes[i]} renderOrder={4} />
        ))}
        {PLACES.map((o, i) => (
          <group
            key={o.name}
            position={o.at}
            ref={(g) => {
              pins.current[i] = g;
            }}
          >
            <mesh material={i === 5 ? paint.glow : paint.ice} renderOrder={5}>
              <circleGeometry args={[i === 5 ? 0.085 : 0.06, 28]} />
            </mesh>
            <group position={[0, 0.3 + o.lift, 0.12]}>
              <Tag
                ref={(m) => {
                  tags.current[i] = m;
                }}
                text={o.name}
                h={0.3}
                color={i === 5 ? '#ff6f9c' : '#ffffff'}
              />
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

/* --------------------------------------------------------- tools drawer -- */

const lining = new MeshPhysicalMaterial({
  color: '#10186e',
  roughness: 0.9,
  sheen: 1,
  side: 2,
});

/** A drawer under the desk top. Empty until the first tool is ready. */
function Drawer() {
  const ref = useRef<Group>(null);
  useFrame(() => {
    const t = film.time;
    const open = during(83.1, 84.1, t) * (1 - during(85.7, 86.6, t));
    // closed again, it goes back up behind the desk top
    const up = during(86.5, 87.2, t) * 1.2;
    if (ref.current)
      ref.current.position.set(0, -0.97 + up, 2.45 + open * 3.05);
  });
  const [w, h, d] = [4.8, 1.1, 3.6];
  return (
    <group ref={ref} position={[0, -0.97, 2.45]}>
      {/* sides, back, floor and front of an open box */}
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          geometry={block(0.12, h, d, 0.04)}
          material={paint.navy}
          position={[(s * w) / 2, 0, 0]}
        />
      ))}
      <mesh
        geometry={block(w, h, 0.12, 0.04)}
        material={paint.navy}
        position={[0, 0, -d / 2]}
      />
      <mesh
        geometry={block(w - 0.1, 0.1, d, 0.03)}
        material={lining}
        position={[0, -h / 2 + 0.06, 0]}
      />
      <mesh
        geometry={block(w + 0.3, h + 0.2, 0.2, 0.06)}
        material={paint.blue}
        position={[0, 0, d / 2 + 0.02]}
      />
      <mesh
        geometry={block(1.5, 0.1, 0.18, 0.05)}
        material={paint.metal}
        position={[0, 0.16, d / 2 + 0.22]}
      />
      <mesh
        geometry={block(w - 0.6, 0.04, 0.05, 0.015)}
        material={paint.ice}
        position={[0, h / 2 - 0.12, -d / 2 + 0.09]}
      />
    </group>
  );
}

/** The scenes around the desk once the water has gone. */
export function After() {
  return (
    <>
      <Near from={67} to={72.1}>
        <Night />
      </Near>
      <Near from={71.2} to={76.1}>
        <Answer />
      </Near>
      <Near from={75.4} to={79.8}>
        <Showroom />
      </Near>
      <Near from={78.6} to={84}>
        <World />
      </Near>
      <Near from={81} to={87.15}>
        <Drawer />
      </Near>
    </>
  );
}
