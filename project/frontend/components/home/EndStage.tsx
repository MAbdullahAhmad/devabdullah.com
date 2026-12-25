'use client';

import {
  Environment,
  Lightformer,
  useGLTF,
  useTexture,
} from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import {
  CanvasTexture,
  MeshPhysicalMaterial,
  NeutralToneMapping,
  Quaternion,
  ShaderMaterial,
  SRGBColorSpace,
  Vector3,
  type Group,
  type Material,
  type Mesh,
} from 'three';
import dots from '@/assets/p-eigendots.webp';
import { ending } from './ending';
import { file } from '@/film/files';

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The screen, in the tablet's own units. */
const SW = 9.28;
const SH = 6.48;
const CW = 1432;
const CH = 1000;

/** A quick hand-drawn line: it wanders, loops once and still gets there. */
const N = 340;
const ROUGH = Array.from({ length: N + 1 }, (_, i) => {
  const t = i / N;
  const loop = ease(0.38, 0.58, t);
  const a = loop * Math.PI * 2;
  const near = Math.sin(loop * Math.PI);
  return {
    x:
      (0.13 + 0.74 * t + Math.sin(a) * 0.092 * (0.4 + near) - 0.07 * near) * CW,
    y:
      590 +
      Math.sin(t * 15) * 52 * (1 - t * 0.4) +
      Math.sin(t * 34 + 1) * 20 -
      (1 - Math.cos(a)) * 100 -
      (t - 0.5) * 70,
  };
});
const point = (i: number, k: number) => {
  const p = ROUGH[i]!;
  return {
    x: mix(p.x, mix(ROUGH[0]!.x, ROUGH[N]!.x, i / N), k),
    y: mix(p.y, 590, k),
  };
};

function paper() {
  const c = document.createElement('canvas');
  c.width = CW;
  c.height = CH;
  const map = new CanvasTexture(c);
  map.colorSpace = SRGBColorSpace;
  map.flipY = false;
  map.anisotropy = 8;
  const x = c.getContext('2d')!;
  const draw = (upTo: number, k: number) => {
    x.fillStyle = '#fbfaf7';
    x.fillRect(0, 0, CW, CH);
    x.textAlign = 'center';
    x.font = '400 122px Gloock, "Times New Roman", serif';
    x.fillStyle = `rgb(17 17 22 / ${clamp(1 - k * 2.2)})`;
    x.fillText('A rough idea.', CW / 2, 262);
    x.fillStyle = `rgb(17 17 22 / ${clamp(k * 2.2 - 1.2)})`;
    x.fillText('A clear plan.', CW / 2, 262);
    const n = Math.round(N * upTo);
    if (n > 0) {
      x.strokeStyle = '#1f3fe0';
      x.lineWidth = 13;
      x.lineCap = x.lineJoin = 'round';
      x.beginPath();
      for (let i = 0; i <= n; i++) {
        const p = point(i, k);
        if (i) x.lineTo(p.x, p.y);
        else x.moveTo(p.x, p.y);
      }
      x.stroke();
    }
    map.needsUpdate = true;
  };
  return { map, draw };
}

const soft = (shape: string) =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uA: { value: 0 } },
    vertexShader:
      'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vUv; uniform float uA; void main() { ${shape} gl_FragColor = vec4(0.0, 0.0, 0.0, a * uA); }`,
  });
const under = soft(
  'float d = length((vUv - 0.5) * 2.0); float a = pow(max(0.0, 1.0 - d), 1.6);',
);
const cast = soft(
  'float w = 0.05 + vUv.x * 0.42; float a = smoothstep(w, 0.0, abs(vUv.y - 0.5)) * smoothstep(0.0, 0.03, vUv.x) * pow(1.0 - vUv.x, 1.4);',
);

const physical = (o: ConstructorParameters<typeof MeshPhysicalMaterial>[0]) =>
  new MeshPhysicalMaterial(o);
const materials: Record<string, Material> = {
  alu: physical({ color: '#c9cace', metalness: 1, roughness: 0.3 }),
  hole: physical({ color: '#08080a', roughness: 0.9 }),
  glass: physical({
    color: '#050506',
    roughness: 0.07,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
  }),
  lens: physical({ color: '#10182c', roughness: 0.03, clearcoat: 1 }),
  cover: physical({
    color: '#424756',
    roughness: 0.68,
    sheen: 0.6,
    sheenRoughness: 0.5,
  }),
  pen: physical({ color: '#f4f4f2', roughness: 0.34, clearcoat: 0.35 }),
  tip: physical({ color: '#e6e6e4', roughness: 0.42 }),
};

const DRAW = new Vector3(0.6, 0.46, 0.66).normalize();
const X = new Vector3(1, 0, 0);
const drawTurn = new Quaternion().setFromUnitVectors(X, DRAW);
const dockTurn = new Quaternion();

function Tablet() {
  const { nodes } = useGLTF(file('tablet.glb'));
  const shot = useTexture(dots.src, (t) => {
    t.colorSpace = SRGBColorSpace;
    t.flipY = false;
    t.anisotropy = 8;
  });
  const size = useThree((s) => s.size);
  const aspect = size.width / size.height;
  const tall = aspect < 0.95;
  const root = useRef<Group>(null);
  const pen = useRef<Group>(null);
  const shade = useRef<Mesh>(null);
  const floor = useRef<Mesh>(null);
  const head = useRef(-1);
  const last = useRef('');
  const invalidate = useThree((s) => s.invalidate);
  const sheet = useMemo(() => paper(), []);
  const screen = useMemo(
    () =>
      physical({
        color: '#000000',
        roughness: 0.16,
        clearcoat: 0.6,
        clearcoatRoughness: 0.04,
        emissive: '#ffffff',
        emissiveMap: sheet.map,
        emissiveIntensity: 0.93,
        envMapIntensity: 0.55,
      }),
    [sheet],
  );
  const view = useRef(screen);
  useEffect(() => {
    let on = true;
    document.fonts.load('122px Gloock').finally(() => {
      if (!on) return;
      last.current = '';
      invalidate();
    });
    return () => {
      on = false;
      sheet.map.dispose();
      screen.dispose();
    };
  }, [sheet, screen, invalidate]);

  useFrame((_, dt) => {
    // a little weight, so a flick of the wheel doesn't jerk it
    const step =
      (ending.q - head.current) * (1 - Math.exp(-Math.min(dt, 0.05) * 9));
    head.current += step;
    if (Math.abs(ending.q - head.current) > 0.0005) invalidate();
    const q = head.current;
    const g = root.current;
    if (!g || !pen.current) return;

    const come = ease(-1, -0.1, q);
    const turn = ease(0.84, 1.62, q);
    const side = ease(0.76, 1.16, q);
    const leave = Math.max(0, q - 2.35);
    const s =
      (tall ? 0.62 * Math.min(1, aspect / 0.46) : Math.min(1, aspect / 1.5)) *
      mix(0.9, 1, come);
    g.scale.setScalar(s);
    g.position.set(
      tall ? 0 : mix(0, -3.9 * Math.min(1, aspect / 1.6), side),
      mix(-3.2, tall ? mix(0.2, 2.5, side) : -0.1, come) + leave * 17,
      0,
    );
    g.rotation.set(
      mix(-0.95, -0.3, come),
      mix(tall ? -0.2 : -0.36, Math.PI * 2 + (tall ? 0.12 : 0.34), turn),
      0,
      'YXZ',
    );

    const drawn = ease(-0.32, 0.42, q);
    const straight = ease(0.48, 0.7, q);
    const back = turn > 0.5;
    const key = back
      ? 'shot'
      : `${Math.round(drawn * N)},${straight.toFixed(3)}`;
    const m = view.current;
    if (key !== last.current) {
      if (!back) sheet.draw(drawn, straight);
      const want = back ? shot : sheet.map;
      if (m.emissiveMap !== want) m.emissiveMap = want;
      last.current = key;
    }
    if (back) {
      const show = ((SH / SW) * dots.width) / dots.height;
      shot.repeat.set(1, show);
      shot.offset.set(0, (1 - show) * ease(1.85, 2.5, q));
    }

    // the pencil: waits, draws, then clicks onto the long edge
    const n = Math.round(N * drawn);
    const p = point(n, straight);
    const lift = 1 - ease(-0.55, -0.3, q) + ease(0.42, 0.56, q);
    const dock = ease(0.56, 0.86, q);
    const x = (p.x / CW - 0.5) * SW;
    const y = (0.5 - p.y / CH) * SH;
    const o = pen.current;
    o.position.set(
      mix(x + lift * 0.5, -4.05, dock),
      mix(y + lift * 0.35, 3.78, dock),
      mix(0.185 + lift * 0.9, 0, dock) + Math.sin(dock * Math.PI) * 1.8,
    );
    o.quaternion.slerpQuaternions(drawTurn, dockTurn, dock);
    if (!dock && lift < 0.1) o.rotateZ(Math.sin(drawn * 46) * 0.03);
    if (shade.current) {
      shade.current.position.set(x, y, 0.182);
      (shade.current.material as ShaderMaterial).uniforms.uA!.value =
        0.34 * (1 - clamp(lift)) * come;
    }
    if (floor.current) {
      floor.current.position.set(g.position.x, g.position.y - 4.1 * s, -0.6);
      floor.current.scale.setScalar(s);
      (floor.current.material as ShaderMaterial).uniforms.uA!.value =
        0.75 * come;
    }
  });

  return (
    <>
      <mesh ref={floor} material={under} renderOrder={-1}>
        <planeGeometry args={[17, 4.4]} />
      </mesh>
      <group ref={root}>
        {Object.values(nodes)
          .filter(
            (n) =>
              (n as Mesh).isMesh &&
              !/pencil|^pen/.test(n.name + n.parent?.name),
          )
          .map((n) => {
            const m = n as Mesh;
            const name = (m.material as Material).name;
            return (
              <mesh
                key={m.uuid}
                geometry={m.geometry}
                material={
                  name === 'screen'
                    ? screen
                    : (materials[name] ?? materials.alu)
                }
              />
            );
          })}
        <mesh ref={shade} material={cast} rotation-z={0.42} renderOrder={2}>
          {/* starts at the tip and widens along the pencil */}
          <planeGeometry
            args={[5.4, 1.5]}
            onUpdate={(g) => {
              if (g.userData.moved) return;
              g.userData.moved = true;
              g.translate(2.7, 0, 0);
            }}
          />
        </mesh>
        <group ref={pen}>
          {Object.values(nodes)
            .filter(
              (n) =>
                (n as Mesh).isMesh && /pencil/.test(n.name + n.parent?.name),
            )
            .map((n) => {
              const m = n as Mesh;
              return (
                <mesh
                  key={m.uuid}
                  geometry={m.geometry}
                  material={materials[(m.material as Material).name]}
                />
              );
            })}
        </group>
      </group>
    </>
  );
}

/** Draws only when the page scrolls, so it costs nothing while it rests. */
function OnScroll() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const ask = () => invalidate();
    addEventListener('scroll', ask, { passive: true });
    return () => removeEventListener('scroll', ask);
  }, [invalidate]);
  return null;
}

export default function EndStage() {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.75]}
      camera={{ fov: 30, position: [0, 1.2, 27], near: 5, far: 80 }}
      gl={{ alpha: true, antialias: true, toneMapping: NeutralToneMapping }}
      onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
    >
      <OnScroll />
      <directionalLight
        position={[-8, 12, 12]}
        intensity={1.5}
        color="#fff7ee"
      />
      <directionalLight
        position={[10, 5, -8]}
        intensity={1.6}
        color="#dfe5ff"
      />
      <Suspense fallback={null}>
        <Environment resolution={256} frames={1}>
          <color attach="background" args={['#0b0b0e']} />
          <Lightformer
            form="rect"
            intensity={5}
            position={[-6, 7, 5]}
            scale={[7, 3, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.2}
            position={[8, 2, 4]}
            scale={[1.4, 9, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={3.2}
            position={[0, 5, -9]}
            scale={[14, 1.6, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.1}
            position={[-9, -1, -3]}
            scale={[2, 8, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="circle"
            intensity={1.5}
            position={[0, 0, 10]}
            scale={6}
            target={[0, 0, 0]}
          />
        </Environment>
        <Tablet />
      </Suspense>
    </Canvas>
  );
}
