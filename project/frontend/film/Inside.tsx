'use client';

import { useTexture } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  Color,
  ShaderMaterial,
  Vector2,
  type Group,
  type Mesh,
  type Texture,
} from 'three';
import car from '@/assets/car-visualizer.webp';
import inbox from '@/assets/s-inbox.webp';
import search from '@/assets/s-search.webp';
import staff from '@/assets/s-staff.webp';
import { Architecture } from './Architecture';
import { SCREEN, screenDistance, VIEW } from './framing';
import { noise } from './glsl';
import { Looks } from './Looks';
import { blend, during, type Pose } from './motion';
import { look, type ThemeName } from './palette';
import { WORK_AT, WORK_EACH } from './scenes';
import { windowPicture, WINDOWS } from './screens';
import { Sheet, sheetOf } from './Sheet';
import { film } from './store';
import { insideTrack, sceneTrack } from './timeline';
import { Tunnel } from './Tunnel';

/** Seconds during which the display's windows are real, loose objects. */
export const LOOSE = [8.0, 33.95] as const;
export const isLoose = (t: number) => t > LOOSE[0] && t < LOOSE[1];

const voidMaterial = (screen: boolean) =>
  new ShaderMaterial({
    transparent: !screen,
    depthTest: !screen,
    depthWrite: false,
    uniforms: {
      uSize: { value: new Vector2(1, 1) },
      uTime: { value: 0 },
      uAlpha: { value: 1 },
      uDay: { value: 0 },
      uA: { value: new Color() },
      uB: { value: new Color() },
      uC: { value: new Color() },
    },
    vertexShader: screen
      ? 'void main() { gl_Position = vec4(position.xy, 0.99999, 1.0); }'
      : 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform vec2 uSize;
      uniform float uTime, uAlpha, uDay;
      uniform vec3 uA, uB, uC;
      ${noise}
      void main() {
        vec2 p = (gl_FragCoord.xy / uSize - 0.5) * vec2(uSize.x / uSize.y, 1.0);
        float t = uTime * 0.03;
        float w = fbm(p * 1.5 + vec2(t, -t));
        float n = fbm(p * vec2(1.3, 2.4) + w * 2.2 + vec2(-t, t * 0.6));
        float far = smoothstep(0.95, 0.0, length(p * vec2(0.8, 1.0) - vec2(0.15, 0.08)));
        vec3 col = mix(uA, uB, far * (0.35 + 0.9 * n * n));
        float x = p.x * 2.2 + w * 2.4;
        float veil = pow(0.5 + 0.5 * sin(x * 2.3 + t * 9.0), 3.0) * smoothstep(-0.35, 0.05, p.y + 0.1 * sin(x)) * smoothstep(0.6, 0.0, p.y);
        col = mix(col, uC, veil * 0.5 * (0.5 + 0.5 * vnoise(vec2(x * 9.0, t * 8.0))));
        gl_FragColor = vec4(col, uAlpha);
      }`,
  });

/** The open space inside the display, and the lid that turns the wallpaper
 *  into it. Both draw the same picture, so the change can't be seen. */
function Void() {
  const back = useRef<Mesh>(null);
  const lid = useRef<Mesh>(null);
  const [a, b] = useMemo(() => [voidMaterial(true), voidMaterial(false)], []);
  useFrame(({ clock, gl }) => {
    const { cover } = insideTrack.value;
    for (const m of [back.current, lid.current]) {
      if (!m) continue;
      const u = (m.material as ShaderMaterial).uniforms;
      gl.getDrawingBufferSize(u.uSize!.value);
      u.uTime!.value = clock.elapsedTime;
      u.uDay!.value = look.day;
      u.uA!.value.copy(look.voidA);
      u.uB!.value.copy(look.voidB);
      u.uC!.value.copy(look.voidC);
      u.uAlpha!.value = cover;
    }
    if (back.current) back.current.visible = cover > 0.999;
    if (lid.current) lid.current.visible = cover > 0.001 && cover <= 0.999;
  });
  return (
    <>
      <mesh ref={back} material={a} frustumCulled={false} renderOrder={-20}>
        <planeGeometry args={[2, 2]} />
      </mesh>
      <mesh
        ref={lid}
        material={b}
        position={[SCREEN.x, SCREEN.y, SCREEN.z + 0.012]}
        renderOrder={1}
      >
        <planeGeometry args={[SCREEN.w, SCREEN.h]} />
      </mesh>
    </>
  );
}

/** A floor of points running to the horizon. It gives the space a scale. */
function Points() {
  const ref = useRef<Mesh>(null);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTravel: { value: 0 },
          uAlpha: { value: 0 },
          uColor: { value: new Color() },
        },
        vertexShader: /* glsl */ `
          varying vec3 vP;
          void main() {
            vec4 v = modelViewMatrix * vec4(position, 1.0);
            vP = vec3(position.xy, -v.z);
            gl_Position = projectionMatrix * v;
          }`,
        fragmentShader: /* glsl */ `
          precision highp float;
          varying vec3 vP;
          uniform float uTravel, uAlpha;
          uniform vec3 uColor;
          void main() {
            vec2 p = vP.xy * 2.0 + vec2(0.0, uTravel);
            vec2 f = fract(p) - 0.5;
            float d = length(f);
            float w = fwidth(d) * 1.2;
            float r = 0.055 + 0.05 * (0.5 + 0.5 * sin(floor(p.x) * 0.6 + floor(p.y) * 0.45 + uTravel * 0.3));
            float dot_ = 1.0 - smoothstep(r - w, r + w, d);
            float fade = smoothstep(26.0, 6.0, vP.z) * smoothstep(1.5, 4.0, vP.z);
            gl_FragColor = vec4(uColor, dot_ * fade * uAlpha);
          }`,
      }),
    [],
  );
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    const { cover, air } = insideTrack.value;
    m.visible = cover > 0.999;
    const u = (m.material as ShaderMaterial).uniforms;
    u.uAlpha!.value = 0.75 * air;
    u.uTravel!.value = film.time * 3.2;
    u.uColor!.value.copy(look.voidB).lerp(look.voidC, 0.35);
    if (look.day > 0.5) u.uColor!.value.multiplyScalar(0.55);
    else u.uColor!.value.multiplyScalar(2.6);
  });
  return (
    <mesh
      ref={ref}
      material={material}
      rotation-x={-Math.PI / 2}
      position={[0, -1.75, -14]}
    >
      <planeGeometry args={[44, 30]} />
    </mesh>
  );
}

/** The windows come off the screen and pass by, one for each kind of work. */
function Windows() {
  const shots = useTexture([inbox.src, search.src, car.src, staff.src]);
  const size = useThree((s) => s.size);
  const aspect = size.width / size.height;
  const tall = aspect < 0.95;
  const refs = useRef<(Mesh | null)[]>([]);
  const items = useMemo(() => {
    const k = SCREEN.w / 2560;
    const all = [
      ...WINDOWS.map((o, i) => ({ ...o, z: [0.04, 0.02, 0.03][i]! })),
      // the fourth was never on the desktop; it comes from further inside
      { x: 1000, y: 400, w: 1330, h: 780, z: -9 },
    ];
    return all.map((o, i) => ({
      map: windowPicture(shots[i] as Texture, o.w, o.h, 1.5),
      w: o.w * k,
      h: o.h * k,
      x: (o.x + o.w / 2) * k - SCREEN.w / 2,
      y: SCREEN.h / 2 - (o.y + o.h / 2) * k,
      z: o.z,
    }));
  }, [shots]);
  useEffect(() => () => items.forEach((i) => i.map.dispose()), [items]);

  useFrame(({ clock }) => {
    const t = film.time;
    const D = screenDistance(aspect);
    const { home } = insideTrack.value;
    items.forEach((o, i) => {
      const m = refs.current[i];
      if (!m) return;
      const at = WORK_AT + i * WORK_EACH;
      const side = tall ? 0 : i % 2 ? -1 : 1;
      const lost = i === 3;
      const rest: Pose = {
        x: o.x,
        y: o.y,
        z: -D + o.z,
        ry: 0,
        s: 1,
        a: lost ? 0 : 1,
      };
      const z = -5.4;
      const width = VIEW * -z * aspect;
      const s = Math.min(width * (tall ? 0.86 : 0.54), 2.7) / o.w;
      const wait: Pose = {
        x: (i - 1.5) * (tall ? 1.2 : 2.2),
        y: 2.4 - (i % 2) * 0.5,
        z: -19 - i,
        ry: -0.2 * (i - 1.5),
        s: 1,
        a: tall ? 0 : 0.9,
      };
      const show: Pose = {
        x: side * width * 0.2,
        y: tall ? -0.35 : -0.05,
        z,
        ry: side * -0.3,
        s,
        a: 1,
      };
      const out: Pose = {
        x: (side || (i % 2 ? -1 : 1)) * width * 0.75,
        y: tall ? 0.3 : 0.15,
        z: -1.6,
        ry: (side || 1) * -1.15,
        s,
        a: 1,
      };
      // off the glass and toward the visitor, until the wallpaper has opened
      const lift: Pose = {
        ...rest,
        x: o.x * 1.3,
        y: o.y * 1.1,
        z: -D + 0.25 + i * 0.1,
      };
      let p = lost ? wait : blend(rest, lift, during(8.35, 9.3, t));
      p = blend(p, wait, during(9.3, 10.4, t));
      p = blend(p, show, during(at - 0.55, at + 0.2, t));
      const late = during(at + 0.95, at + 1.6, t);
      p = blend(p, out, late);
      p.z += during(at, at + 1.3, t) * 0.35 * (1 - late);
      const loose = during(8.35, 9.4, t) * (1 - late);
      const c = clock.elapsedTime;
      p.y += Math.sin(c * 0.7 + i * 2) * 0.035 * loose;
      p.x += Math.cos(c * 0.5 + i) * 0.025 * loose;
      // back on the desktop once the camera is on its way out
      if (t > 30) p = { ...rest, a: lost ? 0 : home };
      m.visible = isLoose(t) && p.a > 0.01 && (t > 30 || late < 0.999);
      m.position.set(p.x, p.y, p.z);
      m.rotation.set(0, p.ry, Math.sin(c * 0.4 + i) * 0.02 * loose);
      m.scale.setScalar(p.s);
      const u = sheetOf(m);
      u.uAlpha!.value = p.a;
      u.uGain!.value = 0.95;
    });
  });

  return items.map((o, i) => (
    <Sheet
      key={i}
      ref={(m) => {
        refs.current[i] = m;
      }}
      map={o.map}
      w={o.w}
      h={o.h}
      radius={0.047}
      order={4 + [3, 1, 2, 4][i]!}
      visible={false}
    />
  ));
}

/** Everything that happens inside the display, between entering and leaving.
 *  The camera waits at the screen; the scenes travel past it. */
export function Inside({ theme, phone }: { theme: ThemeName; phone: boolean }) {
  const root = useRef<Group>(null);
  useFrame(({ size }) => {
    const g = root.current;
    if (!g) return;
    const t = film.time;
    g.visible = t > LOOSE[0] - 0.1 && t < LOOSE[1] + 0.1;
    g.position.set(
      SCREEN.x,
      SCREEN.y,
      SCREEN.z + screenDistance(size.width / size.height),
    );
  });
  return (
    <>
      <Void />
      <group ref={root} visible={false}>
        <Points />
        <Windows />
        <Looks count={phone ? 640 : 760} />
        <Tunnel people={phone ? 3500 : 10000} />
        <Architecture theme={theme} phone={phone} />
      </group>
    </>
  );
}

/** Hides the hall while the camera is inside the display. */
export const outside = () => insideTrack.value.cover <= 0.999;
export const sceneOf = () => sceneTrack.value;
