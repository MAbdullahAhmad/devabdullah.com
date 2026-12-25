'use client';

import { useGLTF, useTexture } from '@react-three/drei';
import { useFrame, useLoader } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  DoubleSide,
  Euler,
  MeshPhysicalMaterial,
  Quaternion,
  Vector3,
  type Group,
  type Mesh,
  type Texture,
} from 'three';
import car from '@/assets/car-visualizer.webp';
import leads from '@/assets/p-leadshub.webp';
import inbox from '@/assets/s-inbox.webp';
import kiosk from '@/assets/s-kiosk.webp';
import { BakeLoader, bakes } from './bakes';
import layout from './layout.json';
import { during } from './motion';
import { look, mix, palettes, smooth, type ThemeName } from './palette';
import {
  appScreen,
  chatScreen,
  codeScreen,
  displayScreen,
  grille,
  keycaps,
  lockScreen,
  wood,
} from './screens';
import { film } from './store';
import { heroTrack, waterTrack } from './timeline';
import { isLoose } from './Inside';

type Name = keyof typeof layout;
/** Where each thing drifts in from, how it is turned, and when it lands. */
const ENTRY: Record<Name, { from: number[]; turn: number[]; at: number }> = {
  display: { from: [-3, 7, -13], turn: [0.7, -0.9, 0.3], at: 0 },
  lamp: { from: [-9, 6, -8], turn: [0.5, 0, 0.9], at: 0.06 },
  laptop: { from: [-9, 5, 1], turn: [-0.6, 1.3, -0.5], at: 0.12 },
  frame: { from: [0, 0, 0], turn: [0, 0, 0], at: 0 },
  stand: { from: [7, 5, -4], turn: [0.6, 1, 0.4], at: 0.2 },
  tablet: { from: [8, 7, -2], turn: [1.1, -1.4, 0.6], at: 0.3 },
  keyboard: { from: [-2, 5, 5], turn: [1.2, 0.5, -0.4], at: 0.26 },
  mug: { from: [-5, 6, 3], turn: [0.7, 0, 1.2], at: 0.34 },
  mouse: { from: [3, 5, 5], turn: [0.9, 2, 0.6], at: 0.38 },
  dock: { from: [2, 4, 6], turn: [0.4, 1.6, 0], at: 0.36 },
  phone: { from: [4, 7, 5], turn: [-0.8, 2.6, 0.5], at: 0.42 },
  notebook: { from: [6, 4, 6], turn: [0.9, -1, 0.7], at: 0.4 },
};

/** Under water the light things leave the desk: how far, and how they turn. */
const FLOATS: Partial<Record<Name, { by: number[]; turn: number[] }>> = {
  mug: { by: [-0.9, 2.6, 0.9], turn: [0.9, 0.4, 1.3] },
  phone: { by: [0.4, 2.1, 1.6], turn: [0.5, -0.9, 0.7] },
  notebook: { by: [0.7, 1.7, 0.4], turn: [0.7, 0.8, -0.5] },
  mouse: { by: [0.5, 1.2, 1.2], turn: [-0.6, 1.1, 0.8] },
  keyboard: { by: [-0.7, 1.0, 1.1], turn: [0.42, -0.3, 0.24] },
  tablet: { by: [0.5, 1.5, -0.5], turn: [-0.25, 0.4, -0.3] },
  laptop: { by: [-0.5, 0.7, 0.2], turn: [0.12, 0.16, 0.13] },
};

const physical = (o: ConstructorParameters<typeof MeshPhysicalMaterial>[0]) =>
  new MeshPhysicalMaterial(o);

/** At 3 am the big screens are asleep. */
const awake = () =>
  1 - 0.93 * during(67, 68, film.time) * (1 - during(76.4, 77.6, film.time));

function useMaterials(theme: ThemeName) {
  const shots = useTexture([leads.src, inbox.src, car.src, kiosk.src]);
  const dark = theme === 'dark';
  const p = palettes[theme];
  const lit = useMemo(() => {
    const [i, s, c, k] = shots as [Texture, Texture, Texture, Texture];
    const screen = (map: Texture, gain = 1) =>
      physical({
        color: '#020305',
        roughness: 0.14,
        emissive: '#ffffff',
        emissiveMap: map,
        emissiveIntensity: gain,
        envMapIntensity: 0.5,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -16,
      });
    const full = displayScreen([i, s, c], dark);
    const empty = displayScreen([], dark);
    const display = screen(full, 0.95);
    display.userData = { full, empty };
    // the windows leave the wallpaper once they are loose objects
    display.onBeforeRender = () => {
      display.emissiveMap = isLoose(film.time) ? empty : full;
      display.emissiveIntensity = 0.95 * awake();
    };
    const laptop = screen(codeScreen(dark), 1);
    laptop.onBeforeRender = () => {
      laptop.emissiveIntensity = awake();
    };
    const home = appScreen(k, 644, 1404, true);
    const lock = lockScreen(644, 1404);
    const chat = chatScreen(644, 1404);
    const phone = screen(home, 0.95);
    phone.userData = { home, lock, chat };
    phone.onBeforeRender = () => {
      const t = film.time;
      phone.emissiveMap = t < 67.6 || t > 77.2 ? home : t < 72.6 ? lock : chat;
    };
    return {
      screenDisplay: display,
      screenLaptop: laptop,
      screenTablet: screen(appScreen(c, 1400, 980), 0.95),
      screenPhone: phone,
      lpKeys: physical({
        map: keycaps('laptop', '#0a0b0d', '#cdd5de'),
        roughness: 0.55,
        envMapIntensity: 0.7,
      }),
      kbKeys: physical({
        map: keycaps('keyboard', p.keys, p.legend),
        roughness: 0.5,
      }),
    };
  }, [shots, dark, p]);
  const body = useMemo(
    () => ({
      alu: physical({ color: p.alu, metalness: 1, roughness: 0.36 }),
      aluDark: physical({ color: p.aluDark, metalness: 1, roughness: 0.38 }),
      frame: physical({ color: p.alu, metalness: 1, roughness: 0.22 }),
      pad: physical({ color: p.alu, metalness: 0.9, roughness: 0.3 }),
      well: physical({ color: '#060708', roughness: 0.75 }),
      seam: physical({ color: '#15181c', metalness: 0.6, roughness: 0.5 }),
      hinge: physical({ color: '#0a0b0d', roughness: 0.6 }),
      rubber: physical({ color: '#090a0b', roughness: 0.85 }),
      black: physical({ color: '#000000', roughness: 0.3 }),
      grille: physical({
        map: grille(),
        transparent: true,
        roughness: 0.8,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
      glassBlack: physical({
        color: '#030406',
        roughness: 0.05,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
      }),
      gloss: physical({
        color: p.gloss,
        roughness: 0.16,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
      }),
      ceramic: physical({
        color: p.ceramic,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        side: DoubleSide,
      }),
      coffee: physical({ color: '#1c0d06', roughness: 0.06 }),
      leather: physical({ color: p.leather, roughness: 0.62, sheen: 0.4 }),
      paper: physical({ color: '#e6e0d2', roughness: 0.9 }),
      band: physical({ color: '#ff6f9c', roughness: 0.7 }),
      opal: physical({
        color: '#ffffff',
        roughness: 0.3,
        emissive: p.opal,
        emissiveIntensity: p.opalGain,
        clearcoat: 1,
      }),
    }),
    [p],
  );
  useEffect(
    () => () =>
      Object.values(lit).forEach((m) => {
        m.emissiveMap?.dispose();
        (m.userData.full as Texture | undefined)?.dispose();
        (m.userData.empty as Texture | undefined)?.dispose();
        for (const k of ['home', 'lock', 'chat'])
          (m.userData[k] as Texture | undefined)?.dispose();
        m.map?.dispose();
        m.dispose();
      }),
    [lit],
  );
  useEffect(
    () => () => Object.values(body).forEach((m) => m.dispose()),
    [body],
  );
  return useMemo(
    () => ({ ...lit, ...body }) as Record<string, MeshPhysicalMaterial>,
    [lit, body],
  );
}

/** The desk top. Its shadows appear as the things above it land. */
function Top({ mesh, theme }: { mesh: Mesh; theme: ThemeName }) {
  const [on, off] = useLoader(BakeLoader, [
    `/film/deskOn-${theme}.webp`,
    `/film/deskOff-${theme}.webp`,
  ]) as [Texture, Texture];
  const p = palettes[theme];
  const material = useMemo(() => {
    const uniforms = {
      uOn: { value: on },
      uOff: { value: off },
      uLanded: { value: 0 },
      uGains: { value: [bakes[theme].deskOn, bakes[theme].deskOff] },
    };
    const m = physical({
      map: wood(),
      color: p.wood,
      roughness: 0.34,
      clearcoat: 0.35,
      clearcoatRoughness: 0.22,
      envMapIntensity: theme === 'dark' ? 0.55 : 0.4,
    });
    m.userData = uniforms;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = s.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec2 vBake; varying float vTop;',
        )
        .replace(
          '#include <uv_vertex>',
          '#include <uv_vertex>\nvBake = clamp(uv, vec2(0.02, 0.035), vec2(0.98, 0.965)); vTop = normal.y; if (normal.y < 0.7) vMapUv.y += (position.y + 0.02) * 0.12;',
        );
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec2 vBake; varying float vTop; uniform sampler2D uOn, uOff; uniform float uLanded; uniform float uGains[2];',
        )
        // the baked light replaces live diffuse light on this surface
        .replace(
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>
          float lod = 6.0 * (1.0 - smoothstep(0.3, 0.95, vTop));
          vec3 baked = mix(texture2D(uOff, vBake, lod).rgb * uGains[1], texture2D(uOn, vBake, lod).rgb * uGains[0], uLanded);
          reflectedLight.directDiffuse = vec3(0.0);
          reflectedLight.indirectDiffuse = diffuseColor.rgb * baked * mix(0.45, 1.0, smoothstep(0.2, 0.9, vTop));
          float shade = clamp(dot(baked, vec3(0.5)) * 1.6, 0.25, 1.0);
          reflectedLight.indirectSpecular *= shade;
          reflectedLight.directSpecular *= shade;`,
        );
    };
    return m;
  }, [on, off, p, theme]);
  const ref = useRef<Mesh>(null);
  useFrame(() => {
    const u = (ref.current?.material as MeshPhysicalMaterial).userData;
    u.uLanded.value =
      smooth((heroTrack.value.arrive - 0.55) / 0.45) *
      (1 - 0.75 * waterTrack.value.float);
    // still night in the hall when the desk first shows
    const dim = theme === 'light' ? mix(0.12, 1, look.day) : 1;
    u.uGains.value = [bakes[theme].deskOn * dim, bakes[theme].deskOff * dim];
  });
  return (
    <mesh
      ref={ref}
      geometry={mesh.geometry}
      material={material}
      position={mesh.position}
    />
  );
}

export function Devices({
  theme,
  still,
}: {
  theme: ThemeName;
  still: boolean;
}) {
  const { nodes } = useGLTF('/film/desk.glb');
  const mats = useMaterials(theme);
  const [spin, turn, lift] = useMemo(
    () => [new Euler(), new Quaternion(), new Vector3()],
    [],
  );
  const groups = useRef<Partial<Record<Name, Group | null>>>({});
  const parts = useMemo(
    () =>
      (Object.keys(layout) as Name[]).map((name) => {
        const { p, r } = layout[name];
        const meshes: Mesh[] = [];
        nodes[name]?.traverse((o) => {
          if ((o as Mesh).isMesh) meshes.push(o as Mesh);
        });
        return {
          name,
          meshes,
          at: new Vector3(...(p as [number, number, number])),
          rest: new Quaternion().setFromEuler(
            new Euler(r[0], r[1], r[2], 'YXZ'),
          ),
          loose: new Quaternion().setFromEuler(
            new Euler(
              r[0]! + ENTRY[name].turn[0]!,
              r[1]! + ENTRY[name].turn[1]!,
              r[2]! + ENTRY[name].turn[2]!,
              'YXZ',
            ),
          ),
        };
      }),
    [nodes],
  );
  const legs = useMemo(
    () =>
      Object.values(nodes).filter(
        (n) => n.name.startsWith('leg') && (n as Mesh).isMesh,
      ) as Mesh[],
    [nodes],
  );

  useFrame(({ clock, size }) => {
    const { arrive, frame } = heroTrack.value;
    const { float: adrift } = waterTrack.value;
    const time = clock.elapsedTime;
    parts.forEach(({ name, at, rest, loose }, i) => {
      const g = groups.current[name];
      if (!g) return;
      const e = ENTRY[name];
      const t = name === 'frame' ? 1 : smooth((arrive - e.at) / 0.55);
      g.visible = name === 'frame' ? frame > 0.004 : t > 0.001;
      const away = 1 - t;
      const float = still
        ? 0
        : Math.sin(clock.elapsedTime * 0.8 + i) * 0.16 * away;
      g.position.set(
        at.x + e.from[0]! * away,
        at.y + e.from[1]! * away * away + float,
        at.z + e.from[2]! * away,
      );
      g.quaternion.slerpQuaternions(loose, rest, t);
      const f = FLOATS[name];
      if (f && adrift > 0) {
        const a = still ? 0 : time * 0.35 + i * 1.7;
        g.position.x += (f.by[0]! + Math.sin(a) * 0.22) * adrift;
        g.position.y += (f.by[1]! + Math.sin(a * 1.3) * 0.2) * adrift;
        g.position.z += (f.by[2]! + Math.cos(a * 0.8) * 0.2) * adrift;
        spin.set(
          (f.turn[0]! + Math.sin(a * 0.9) * 0.14) * adrift,
          (f.turn[1]! + Math.sin(a * 0.6) * 0.3) * adrift,
          (f.turn[2]! + Math.cos(a * 0.7) * 0.14) * adrift,
        );
        g.quaternion.multiply(turn.setFromEuler(spin));
      }
      if (name === 'phone') {
        // it comes to the front for the night and for the conversation
        const t = film.time;
        const up = during(67.2, 68.4, t) * (1 - during(76.3, 77.3, t));
        if (up > 0) {
          const talk = during(72.2, 73.1, t);
          const tall = size.width / size.height < 0.95;
          lift.set(
            mix(tall ? 0.9 : 1.6, tall ? -0.75 : -1.12, talk),
            mix(0.75, tall ? 1.52 : 1.72, talk) + Math.sin(time * 0.8) * 0.03,
            mix(4.2, 5.4, talk),
          );
          g.position.lerp(lift, up);
          g.position.y += Math.sin(up * Math.PI) * 0.5;
          spin.set(-0.06, mix(-0.28, 0.26, talk), 0);
          g.quaternion.slerp(turn.setFromEuler(spin), up);
          g.scale.setScalar(mix(1, 1.16, up));
        } else g.scale.setScalar(1);
      }
      if (name === 'frame') {
        const m = mats.frame!;
        m.transparent = frame < 0.999;
        m.opacity = mix(0, 1, smooth(frame));
      }
    });
  });

  return (
    <>
      <Top mesh={nodes.deskTop as Mesh} theme={theme} />
      {legs.map((m) => (
        <mesh
          key={m.uuid}
          geometry={m.geometry}
          position={m.position}
          material={mats.aluDark}
        />
      ))}
      {parts.map(({ name, meshes }) => (
        <group
          key={name}
          ref={(g) => {
            groups.current[name] = g;
          }}
        >
          {meshes.map((m) => (
            <mesh
              key={m.uuid}
              geometry={m.geometry}
              material={mats[(m.material as { name: string }).name] ?? mats.alu}
            />
          ))}
        </group>
      ))}
    </>
  );
}
