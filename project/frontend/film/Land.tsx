'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  CanvasTexture,
  Color,
  Fog,
  InstancedBufferAttribute,
  Matrix4,
  MeshStandardMaterial,
  PlaneGeometry,
  BufferGeometry,
  Euler,
  Float32BufferAttribute,
  Quaternion,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  type DirectionalLight,
  type InstancedMesh,
  type Mesh,
} from 'three';
import { SCREEN } from './framing';
import { haze, noise } from './glsl';
import { air, block, paint } from './materials';
import { rand } from './motion';
import { look, mix, smooth } from './palette';
import { GATE, LOOKS_AT, SITE, stops } from './scenes';
import { film } from './store';
import { flightTrack, insideTrack } from './timeline';

/** True while the camera is on its flight inside the display. */
export const flying = () => insideTrack.value.cover > 0.999;

/** Where the road runs: it swings to the free side of every stop. */
export function roadX(z: number) {
  const first = stops[0].z;
  const last = LOOKS_AT.z;
  const swing = -4.6 * Math.cos((Math.PI * (z - first)) / 28);
  const into = smooth((6 - z) / 34);
  const out = 1 - smooth((last - z) / 30);
  return swing * into * out;
}

const wallpaper = /* glsl */ `
  uniform vec2 uSize;
  uniform float uTime;
  uniform vec3 uA, uB, uC;
  // the wallpaper seen from very close: the same picture on both sides
  vec3 inner() {
    vec2 p = (gl_FragCoord.xy / uSize - 0.5) * vec2(uSize.x / uSize.y, 1.0);
    float t = uTime * 0.03;
    float w = fbm(p * 1.5 + vec2(t, -t));
    float n = fbm(p * vec2(1.3, 2.4) + w * 2.2 + vec2(-t, t * 0.6));
    float far = smoothstep(0.95, 0.0, length(p * vec2(0.8, 1.0) - vec2(0.05, 0.02)));
    return mix(mix(uA, uB, far * (0.35 + 0.9 * n * n)), uC, far * far * far * n * 0.5);
  }
`;
const wallpaperUniforms = () => ({
  uSize: { value: new Vector2(1, 1) },
  uTime: { value: 0 },
  uA: { value: new Color() },
  uB: { value: new Color() },
  uC: { value: new Color() },
});

const skyMaterial = new ShaderMaterial({
  depthTest: false,
  depthWrite: false,
  uniforms: {
    ...wallpaperUniforms(),
    uOpen: { value: 0 },
    uNight: { value: 1 },
    uZenith: { value: new Color() },
    uMiddle: { value: new Color() },
    uHorizon: { value: new Color() },
    uUnproject: { value: new Matrix4() },
    uTurn: { value: new Matrix4() },
  },
  vertexShader: /* glsl */ `
    uniform mat4 uUnproject, uTurn;
    varying vec3 vRay;
    void main() {
      vec4 v = uUnproject * vec4(position.xy, 1.0, 1.0);
      vRay = (uTurn * vec4(v.xyz / v.w, 0.0)).xyz;
      gl_Position = vec4(position.xy, 0.99999, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    precision highp float;
    varying vec3 vRay;
    uniform float uOpen, uNight;
    uniform vec3 uZenith, uMiddle, uHorizon;
    ${noise}
    ${wallpaper}
    void main() {
      vec3 col = vec3(0.0);
      if (uOpen > 0.0) {
        vec3 r = normalize(vRay);
        col = mix(uHorizon, uMiddle, smoothstep(-0.02, 0.2, r.y));
        col = mix(col, uZenith, smoothstep(0.12, 0.62, r.y));
        float high = fbm(r.xz / max(r.y + 0.12, 0.05) * 0.9 + uTime * 0.006);
        col += (uHorizon - col) * smoothstep(0.45, 0.85, high) * 0.4 * smoothstep(0.0, 0.2, r.y);
        vec2 s = floor(r.xz / (r.y + 0.35) * 190.0);
        col += uNight * step(0.9975, hash21(s)) * smoothstep(0.15, 0.5, r.y) * 0.7;
      }
      if (uOpen < 1.0) col = mix(inner(), col, uOpen);
      gl_FragColor = vec4(col, 1.0);
    }`,
});
const plain = (transparent: boolean) =>
  new ShaderMaterial({
    transparent,
    depthWrite: !transparent,
    uniforms: {
      ...wallpaperUniforms(),
      uAlpha: { value: 1 },
      uShine: { value: 0 },
    },
    vertexShader:
      'varying vec2 vAt; void main() { vAt = (uv - 0.5) * 2.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uAlpha, uShine;
      ${noise}
      ${wallpaper}
      varying vec2 vAt;
      void main() {
        // from far away the gate is full of light; close up it is a way out
        vec3 c = inner();
        float r = length(vAt);
        vec3 shine = mix(uC * 1.6 + 0.25, uB, smoothstep(0.0, 1.0, r)) + pow(r, 6.0) * 0.8;
        gl_FragColor = vec4(mix(c, shine, uShine), uAlpha);
      }`,
  });
const lidMaterial = plain(true);
const portalMaterial = plain(false);

const fog = new Fog('#000', 1, 2);

/** The sky, the lid that turns the wallpaper into it, and the air. */
export function Sky() {
  const back = useRef<Mesh>(null);
  const lid = useRef<Mesh>(null);
  useFrame(({ clock, gl, scene, camera }) => {
    const { cover } = insideTrack.value;
    const on = flying();
    const t = film.time;
    const open = camera.position.z < GATE.z + 0.6 ? 0 : smooth((t - 9.8) / 1.8);
    for (const m of [skyMaterial, lidMaterial, portalMaterial]) {
      const u = m.uniforms;
      gl.getDrawingBufferSize(u.uSize!.value);
      u.uTime!.value = clock.elapsedTime;
      u.uA!.value.copy(look.voidA);
      u.uB!.value.copy(look.voidB);
      u.uC!.value.copy(look.voidC);
    }
    lidMaterial.uniforms.uAlpha!.value = cover;
    portalMaterial.uniforms.uShine!.value = smooth(
      (camera.position.z - GATE.z - 5) / 34,
    );
    const u = skyMaterial.uniforms;
    u.uOpen!.value = open;
    u.uNight!.value = 1 - look.day;
    u.uZenith!.value.copy(look.zenith);
    u.uMiddle!.value.copy(look.middle);
    u.uHorizon!.value.copy(look.horizon);
    u.uUnproject!.value.copy(camera.projectionMatrixInverse);
    u.uTurn!.value.copy(camera.matrixWorld);
    if (back.current) back.current.visible = on;
    if (lid.current) lid.current.visible = !on && cover > 0.001;

    air.uFog.value.copy(look.voidA).lerp(look.horizon, open);
    air.uNear.value = mix(1, 62, open);
    air.uFar.value = mix(2, 330, open);
    fog.color.copy(air.uFog.value);
    fog.near = air.uNear.value;
    fog.far = air.uFar.value;
    scene.fog = on ? fog : null;
  });
  return (
    <>
      <mesh
        ref={back}
        material={skyMaterial}
        frustumCulled={false}
        renderOrder={-20}
      >
        <planeGeometry args={[2, 2]} />
      </mesh>
      <mesh
        ref={lid}
        material={lidMaterial}
        position={[SCREEN.x, SCREEN.y, SCREEN.z + 0.012]}
        renderOrder={1}
      >
        <planeGeometry args={[SCREEN.w, SCREEN.h]} />
      </mesh>
    </>
  );
}

/** One sun for the world inside, with real shadows around the camera's aim. */
export function Sun({ phone }: { phone: boolean }) {
  const ref = useRef<DirectionalLight>(null);
  useFrame(({ gl }) => {
    const l = ref.current;
    if (!l) return;
    const on = flying();
    gl.shadowMap.autoUpdate = on;
    l.intensity = on ? look.sun : 0;
    if (!on) return;
    const { target, position } = flightTrack.value;
    // seen from high up, the shadows have to reach further
    const reach = mix(17, 70, smooth((position.y - 7) / 26));
    const z = mix(target.z, target.z + 12, smooth((position.y - 7) / 26));
    l.target.position.set(target.x * 0.8, 0, z);
    l.position.set(target.x * 0.8 + 42, 62, z - 34);
    l.target.updateMatrixWorld();
    const c = l.shadow.camera;
    if (Math.abs(c.right - reach) > 0.2) {
      c.left = c.bottom = -reach;
      c.right = c.top = reach;
      c.updateProjectionMatrix();
    }
  });
  return (
    <directionalLight
      ref={ref}
      color="#eef0ff"
      castShadow
      shadow-mapSize={phone ? [1024, 1024] : [2048, 2048]}
      shadow-bias={-0.0006}
      shadow-normalBias={0.05}
      shadow-radius={3}
      shadow-camera-near={5}
      shadow-camera-far={220}
    />
  );
}

const groundUniforms = {
  uLine: { value: new Color() },
  uClock: { value: 0 },
};
const groundMaterial = new MeshStandardMaterial({
  roughness: 0.55,
  metalness: 0,
});
groundMaterial.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, groundUniforms);
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vAt;')
    .replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nvAt = (modelMatrix * vec4(position, 1.0)).xyz;',
    );
  s.fragmentShader = s.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>
      varying vec3 vAt;
      uniform vec3 uLine;
      uniform float uClock;
      ${noise}
      float lines(vec2 p, float cell, float width) {
        vec2 q = p / cell;
        vec2 w = fwidth(q);
        vec2 d = abs(fract(q - 0.5) - 0.5);
        vec2 a = 1.0 - smoothstep(vec2(width / cell), vec2(width / cell) + w * 1.4, d);
        return max(a.x, a.y) * (1.0 - smoothstep(0.25, 0.8, max(w.x, w.y)));
      }`,
    )
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      float grid = lines(vAt.xz, 2.0, 0.012) * 0.34 + lines(vAt.xz, 10.0, 0.03) * 0.5;
      diffuseColor.rgb = mix(diffuseColor.rgb, uLine, clamp(grid, 0.0, 1.0) * 0.55);
      // the shadows of clouds passing over
      float over = vnoise(vAt.xz * 0.022 + uClock * 0.03) * 0.65 + vnoise(vAt.xz * 0.06 - uClock * 0.02) * 0.35;
      diffuseColor.rgb *= 1.0 - 0.42 * smoothstep(0.5, 0.74, over);`,
    );
};

/** A flat, ruled land running to the horizon. */
function Ground() {
  const ref = useRef<Mesh>(null);
  useFrame(({ clock, camera }) => {
    groundMaterial.color.copy(look.ground);
    groundMaterial.envMapIntensity = mix(0.5, 0.35, look.day);
    groundUniforms.uLine.value.copy(look.grid);
    groundUniforms.uClock.value = clock.elapsedTime;
    ref.current?.position.setZ(Math.round(camera.position.z / 10) * 10 - 180);
  });
  return (
    <mesh
      ref={ref}
      material={groundMaterial}
      rotation-x={-Math.PI / 2}
      receiveShadow
    >
      <planeGeometry args={[900, 720]} />
    </mesh>
  );
}

const roadMaterial = new ShaderMaterial({
  uniforms: {
    ...air,
    uTime: { value: 0 },
    uColor: { value: new Color() },
    uEdge: { value: new Color() },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    varying float vD;
    void main() {
      vUv = uv;
      vec4 v = modelViewMatrix * vec4(position, 1.0);
      vD = length(v.xyz);
      gl_Position = projectionMatrix * v;
    }`,
  fragmentShader: /* glsl */ `
    varying vec2 vUv;
    varying float vD;
    uniform float uTime;
    uniform vec3 uColor, uEdge;
    ${haze}
    void main() {
      float x = abs(vUv.x - 0.5) * 2.0;
      float w = fwidth(x);
      float line = 1.0 - smoothstep(0.2, 0.2 + w * 1.5, x);
      float rim = smoothstep(0.9 - w, 0.9, x);
      float run = smoothstep(0.86, 1.0, fract(vUv.y * 0.045 - uTime * 0.22));
      vec3 c = mix(uEdge, uColor, max(line * (0.55 + 0.9 * run), rim * 0.4));
      gl_FragColor = vec4(inHaze(c, vD), 1.0);
    }`,
});

/** The route: one winding ribbon from the first stop to the gate. */
function Road() {
  const geometry = useMemo(() => {
    const at: number[] = [];
    const uv: number[] = [];
    const face: number[] = [];
    let i = 0;
    const [a, b] = [new Vector3(), new Vector3()];
    for (let z = 8; z >= GATE.z; z -= 0.8, i++) {
      a.set(roadX(z + 0.4), 0, z + 0.4);
      b.set(roadX(z - 0.4), 0, z - 0.4)
        .sub(a)
        .normalize();
      const x = roadX(z);
      const half = 0.95;
      at.push(x + b.z * half, 0.035, z - b.x * half);
      at.push(x - b.z * half, 0.035, z + b.x * half);
      uv.push(0, i, 1, i);
      if (i)
        face.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(at, 3));
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    g.setIndex(face);
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(({ clock }) => {
    const u = roadMaterial.uniforms;
    u.uTime!.value = clock.elapsedTime;
    u.uColor!.value.copy(look.road);
    u.uEdge!.value.copy(look.ground).lerp(look.grid, 0.3);
  });
  return (
    <mesh geometry={geometry} frustumCulled={false}>
      <primitive object={roadMaterial} attach="material" side={2} />
    </mesh>
  );
}

/** A soft lump of cloud: white in the middle, eaten away at the edges. */
function puff() {
  const n = 256;
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const x = c.getContext('2d')!;
  const next = rand(5);
  for (let i = 0; i < 240; i++) {
    const a = next() * 6.283;
    const r = Math.pow(next(), 0.7) * 74;
    const s = 12 + next() * 34 * (1 - r / 110);
    const px = n / 2 + Math.cos(a) * r;
    const py = n / 2 + Math.sin(a) * r;
    const g = x.createRadialGradient(px, py, 0, px, py, s);
    g.addColorStop(0, 'rgba(255,255,255,.2)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(px - s, py - s, s * 2, s * 2);
  }
  return new CanvasTexture(c);
}
const cloudMaterial = new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  uniforms: {
    ...air,
    uMap: { value: null },
    uTime: { value: 0 },
    uTop: { value: new Color() },
    uLow: { value: new Color() },
  },
  vertexShader: /* glsl */ `
    attribute vec4 aAt; // place and size
    attribute vec3 aHow; // turn, height within the cloud, drift
    uniform float uTime;
    varying vec2 vUv;
    varying float vHigh, vD;
    void main() {
      vec3 at = aAt.xyz;
      at.x += sin(uTime * 0.05 + aHow.z) * 1.6;
      vec4 v = viewMatrix * vec4(at, 1.0);
      float c = cos(aHow.x), s = sin(aHow.x);
      v.xy += mat2(c, s, -s, c) * position.xy * aAt.w * vec2(1.25, 1.0);
      vUv = uv;
      vHigh = aHow.y + (position.x * s + position.y * c) * 0.55;
      vD = length(v.xyz);
      gl_Position = projectionMatrix * v;
    }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D uMap;
    uniform vec3 uTop, uLow;
    varying vec2 vUv;
    varying float vHigh, vD;
    ${haze}
    void main() {
      float a = smoothstep(0.08, 0.75, texture2D(uMap, vUv).a);
      a *= smoothstep(5.0, 17.0, vD);
      vec3 c = mix(uLow, uTop, smoothstep(-0.35, 0.5, vHigh));
      gl_FragColor = vec4(mix(c, uFog, 0.75 * smoothstep(uNear, uFar * 1.3, vD)), a * 0.9);
    }`,
});

/** Banks of cloud beside and above the route. */
function Clouds({ phone }: { phone: boolean }) {
  const { geometry, count } = useMemo(() => {
    const next = rand(812);
    const at: number[] = [];
    const how: number[] = [];
    const bank = (x: number, y: number, z: number, w: number, n: number) => {
      const drift = next() * 6;
      for (let i = 0; i < n; i++) {
        const u = next() * 2 - 1;
        const tall = (1 - u * u) * (0.4 + next() * 0.6);
        const s = w * (0.24 + 0.2 * (1 - Math.abs(u)) + next() * 0.1);
        at.push(
          x + u * w * 0.62,
          y + tall * w * 0.24,
          z + (next() - 0.5) * w * 0.3,
          s,
        );
        how.push(next() * 6.283, tall * 0.7 - 0.2, drift);
      }
    };
    // the last word in drawing order is the nearest one
    const list: [number, number, number, number][] = [];
    for (let i = 0; i < 15; i++) {
      const side = i % 2 ? 1 : -1;
      const z = -300 + i * 21;
      list.push([
        side * (36 + next() * 30),
        5 + next() * 12,
        z,
        16 + next() * 16,
      ]);
    }
    list.push([-17, 21, -30, 11], [19, 26, -40, 12], [-8, 27, -92, 10]);
    list.push([-70, 5, -330, 60], [60, 6, -335, 64], [0, 4, -345, 70]);
    list.sort((a, b) => a[2] - b[2]);
    list.forEach(([x, y, z, w]) => bank(x, y, z, w, phone ? 8 : 15));
    const g = new PlaneGeometry(1, 1);
    g.setAttribute(
      'aAt',
      new InstancedBufferAttribute(new Float32Array(at), 4),
    );
    g.setAttribute(
      'aHow',
      new InstancedBufferAttribute(new Float32Array(how), 3),
    );
    return { geometry: g, count: how.length / 3 };
  }, [phone]);
  useEffect(() => {
    const map = puff();
    cloudMaterial.uniforms.uMap!.value = map;
    return () => {
      map.dispose();
      geometry.dispose();
    };
  }, [geometry]);
  useFrame(({ clock }) => {
    const u = cloudMaterial.uniforms;
    u.uTime!.value = clock.elapsedTime;
    u.uTop!.value.copy(look.cloudTop);
    u.uLow!.value.copy(look.cloudLow);
  });
  return (
    <instancedMesh
      args={[geometry, cloudMaterial, count]}
      frustumCulled={false}
      renderOrder={3}
    />
  );
}

const SHAPES = [
  block(1, 1, 1, 0.09),
  new SphereGeometry(0.5, 40, 28),
  new TorusGeometry(0.42, 0.13, 20, 56),
];
const FINISH = [
  paint.graphite,
  paint.white,
  paint.silver,
  paint.coral,
  paint.graphite,
  paint.teal,
  paint.white,
  paint.violet,
  paint.sand,
] as const;

/** Large quiet shapes along the way. Their long shadows give the scale. */
function Scenery() {
  const sets = useMemo(() => {
    const next = rand(2027);
    const all = new Map<string, Matrix4[]>();
    const q = new Quaternion();
    const e = new Euler();
    for (let i = 0; i < 74; i++) {
      const z = 2 - (i / 74) * 268;
      const side = i % 2 ? 1 : -1;
      const site = Math.abs(z - SITE.z) < 34;
      const x = side * ((site ? 34 : 21) + next() * 38);
      const kind = [0, 0, 0, 1, 0, 2][Math.floor(next() * 6)]!;
      const size = 1.6 + next() * next() * 7;
      const s = new Vector3(size, size, size);
      let y = size / 2;
      if (kind === 0) {
        s.y *= 0.5 + next() * next() * 3.4;
        y = s.y / 2;
        e.set(0, next() * 1.2, 0);
      } else if (kind === 2) {
        s.multiplyScalar(1.3);
        y = s.y * 0.55;
        e.set(0, next() * 3, 0);
      } else e.set(0, 0, 0);
      const key = `${kind}${Math.floor(next() * FINISH.length)}`;
      const m = new Matrix4().compose(
        new Vector3(x, y, z),
        q.setFromEuler(e),
        s,
      );
      all.set(key, [...(all.get(key) ?? []), m]);
    }
    return [...all].map(([key, list]) => ({
      key,
      list,
      geometry: SHAPES[Number(key[0])]!,
      material: FINISH[Number(key[1])]!,
    }));
  }, []);
  return (
    <>
      {sets.map(({ key, list, geometry, material }) => (
        <instancedMesh
          key={key}
          args={[geometry, material, list.length]}
          castShadow
          receiveShadow
          frustumCulled={false}
          ref={(m: InstancedMesh | null) => {
            list.forEach((x, i) => m?.setMatrixAt(i, x));
          }}
        />
      ))}
      {(
        [
          [-24, 2.1, -78, 2.1],
          [27, 1.5, -132, 1.5],
        ] as const
      ).map(([x, y, z, r]) => (
        <mesh
          key={z}
          position={[x, y, z]}
          scale={r * 2}
          geometry={SHAPES[1]}
          material={paint.rose}
          castShadow
        />
      ))}
    </>
  );
}

/** The ring at the end. Through it is the wallpaper of the display again. */
function Gate() {
  const ring = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (ring.current) ring.current.rotation.z = clock.elapsedTime * 0.12;
  });
  return (
    <group position={[GATE.x, GATE.y, GATE.z]}>
      <mesh material={portalMaterial}>
        <circleGeometry args={[GATE.r, 72]} />
      </mesh>
      <mesh material={paint.ice}>
        <torusGeometry args={[GATE.r, 0.3, 20, 120]} />
      </mesh>
      <mesh ref={ring} material={paint.graphite} castShadow>
        <torusGeometry args={[GATE.r + 1.25, 0.75, 6, 48]} />
      </mesh>
    </group>
  );
}

export function Land({ phone }: { phone: boolean }) {
  return (
    <>
      <Ground />
      <Road />
      <Scenery />
      <Gate />
      <Clouds phone={phone} />
    </>
  );
}
