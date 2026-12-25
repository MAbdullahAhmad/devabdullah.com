'use client';

import { useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Quaternion,
  ShaderMaterial,
  SRGBColorSpace,
  Vector3,
  type Camera,
  type Group,
  type Mesh,
} from 'three';
import { file } from './files';
import { noise } from './glsl';
import { during, rand } from './motion';
import { mix, smooth } from './palette';
import { after } from './scenes';
import { film } from './store';
import { wire, wireMaterial } from './wire';

/** Name, distance from the sun, size, two colors, and where it is now. */
const PLANETS = [
  ['Mercury', 9, 0.45, '#8f8378', '#5c534b', 2.4],
  ['Venus', 15, 0.82, '#e9c98d', '#b98748', 4.1],
  ['Earth', 22, 1, '#3b78c9', '#e8eef5', 0],
  ['Mars', 30, 0.62, '#c4633a', '#7d3520', 5.3],
  ['Jupiter', 44, 3.1, '#d9b48c', '#9c6b48', 0.75],
  ['Saturn', 60, 2.5, '#e3cb95', '#b39663', 2.75],
  ['Uranus', 75, 1.6, '#a8dfe6', '#7fc3d1', 5.6],
  ['Neptune', 89, 1.55, '#3f66d8', '#27418f', 3.6],
] as const;
const EARTH = 2;
const EARTH_AT = new Vector3(22, 0, 0);

const spot = (lat: number, lon: number, r = 1) => {
  const a = (lat * Math.PI) / 180;
  const o = (lon * Math.PI) / 180;
  return new Vector3(
    Math.cos(a) * Math.cos(o),
    Math.sin(a),
    -Math.cos(a) * Math.sin(o),
  ).multiplyScalar(r);
};
/** Longitude that faces the camera when the Earth is not turned. */
const FACING = -112;
const HOME = spot(31.5, 74.3);
/** The places on the map. `Film.tsx` holds a label for each, by name. */
const PLACES: Record<string, Vector3> = {
  'United States': spot(39, -95),
  'United Kingdom': spot(53.5, -1.5),
  Europe: spot(47, 13),
  'Saudi Arabia': spot(24, 44),
  UAE: spot(23.8, 54.4),
  Lahore: HOME,
};
const ABROAD = Object.values(PLACES).slice(0, 5);

const sunMaterial = new ShaderMaterial({
  uniforms: { uTime: { value: 0 }, uIn: { value: 0 } },
  vertexShader: /* glsl */ `
    varying vec3 vP, vN, vV;
    void main() {
      vP = position;
      vec4 v = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal);
      vV = normalize(-v.xyz);
      gl_Position = projectionMatrix * v;
    }`,
  fragmentShader: /* glsl */ `
    varying vec3 vP, vN, vV;
    uniform float uTime, uIn;
    ${noise}
    void main() {
      vec3 n = normalize(vP);
      vec2 q = vec2(atan(n.z, n.x) * 3.2, n.y * 5.0);
      float a = vnoise(q * 2.0 + uTime * 0.12) * 0.6 + vnoise(q * 5.0 - uTime * 0.2) * 0.4;
      float rim = pow(clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 0.5);
      vec3 c = mix(vec3(1.25, 0.24, 0.02), vec3(1.9, 0.86, 0.16), smoothstep(0.2, 0.8, a));
      gl_FragColor = vec4(c * (0.55 + 0.65 * rim) * uIn, 1.0);
    }`,
});
const glowMaterial = new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  uniforms: { uIn: { value: 0 } },
  vertexShader:
    'varying vec2 vUv; void main() { vUv = uv - 0.5; vec4 v = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); v.xy += position.xy; gl_Position = projectionMatrix * v; }',
  fragmentShader:
    'varying vec2 vUv; uniform float uIn; void main() { float d = length(vUv) * 2.0; float g = pow(max(0.0, 1.0 - d), 5.0); gl_FragColor = vec4(vec3(1.0, 0.36, 0.08) * g * 1.1 * uIn, 1.0); }',
});

/** All eight orbits in one flat disc: thin lines that stay sharp at any
 *  distance and brighten behind each planet. */
const orbitMaterial = new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: DoubleSide,
  uniforms: {
    uR: { value: PLANETS.map((p) => p[1]) },
    uA: { value: PLANETS.map((p) => p[5] as number) },
    uIn: { value: 0 },
  },
  vertexShader:
    'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: /* glsl */ `
    varying vec2 vP;
    uniform float uR[8], uA[8], uIn;
    void main() {
      float r = length(vP);
      float w = max(fwidth(r), 0.0001);
      float a = atan(vP.y, vP.x);
      float sum = 0.0;
      for (int i = 0; i < 8; i++) {
        float line = 1.0 - smoothstep(w * 0.45, w * 1.35, abs(r - uR[i]));
        float behind = mod(a - uA[i], 6.28318) / 6.28318;
        sum += line * (0.2 + 0.8 * pow(1.0 - behind, 3.0));
      }
      if (sum < 0.004) discard;
      gl_FragColor = vec4(vec3(0.86, 0.88, 0.95), sum * uIn);
    }`,
});

const planetMaterial = (a: string, b: string, kind: number) =>
  new ShaderMaterial({
    uniforms: {
      uSun: { value: new Vector3() },
      uA: { value: new Color(a) },
      uB: { value: new Color(b) },
      uIn: { value: 0 },
    },
    defines: { KIND: kind },
    vertexShader: /* glsl */ `
      varying vec3 vP, vN, vW;
      void main() {
        vP = position;
        vN = normalize(mat3(modelMatrix) * normal);
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vP, vN, vW;
      uniform vec3 uSun, uA, uB;
      uniform float uIn;
      ${noise}
      void main() {
        vec3 n = normalize(vP);
        #if KIND == 1
          float t = 0.5 + 0.5 * sin(n.y * 17.0 + vnoise(vec2(atan(n.z, n.x) * 3.0, n.y * 9.0)) * 2.2);
        #else
          float t = fbm(vec2(atan(n.z, n.x) * 2.4, n.y * 4.0) + 3.0);
          t = smoothstep(0.3, 0.7, t);
        #endif
        float l = max(dot(normalize(vN), normalize(uSun - vW)), 0.0);
        gl_FragColor = vec4(mix(uA, uB, t) * (0.03 + 1.25 * l) * uIn, 1.0);
      }`,
  });
const planets = PLANETS.map((p, i) =>
  planetMaterial(p[3], p[4], i === 4 || i === 5 ? 1 : 0),
);
const ringMaterial = new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: DoubleSide,
  uniforms: { uIn: { value: 0 } },
  vertexShader:
    'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader:
    'varying vec2 vP; uniform float uIn; void main() { float r = length(vP); float b = 0.55 + 0.45 * sin(r * 14.0); b *= 1.0 - smoothstep(0.02, 0.07, 0.09 - abs(r - 4.35)); gl_FragColor = vec4(vec3(0.86, 0.76, 0.57) * (0.5 + 0.5 * b), 0.8 * b * uIn); }',
});

const earthMaterial = new ShaderMaterial({
  uniforms: {
    uDay: { value: null },
    uMore: { value: null },
    uSun: { value: new Vector3(0, 0, 0) },
    uDrift: { value: 0 },
    uIn: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    varying vec3 vN, vW;
    void main() {
      vUv = uv;
      vN = normalize(mat3(modelMatrix) * normal);
      vec4 w = modelMatrix * vec4(position, 1.0);
      vW = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: /* glsl */ `
    varying vec2 vUv;
    varying vec3 vN, vW;
    uniform sampler2D uDay, uMore; // more: city lights, clouds, sea
    uniform vec3 uSun;
    uniform float uDrift, uIn;
    void main() {
      vec3 n = normalize(vN);
      vec3 l = normalize(uSun - vW);
      vec3 v = normalize(cameraPosition - vW);
      float d = dot(n, l);
      float lit = smoothstep(-0.12, 0.34, d);
      vec3 more = texture2D(uMore, vUv).rgb;
      float cloud = texture2D(uMore, vUv + vec2(uDrift, 0.0)).g;
      vec3 c = pow(texture2D(uDay, vUv).rgb, vec3(1.08)) * 1.55;
      c = mix(c, vec3(1.02), cloud * 0.72);
      c *= lit * (0.32 + 0.85 * max(d, 0.0));
      float shine = pow(max(dot(n, normalize(l + v)), 0.0), 60.0) * more.b * (1.0 - cloud);
      c += vec3(1.0, 0.93, 0.8) * shine * 0.5 * lit;
      c += vec3(1.5, 1.02, 0.52) * more.r * more.r * 1.5 * (1.0 - lit) * (1.0 - cloud * 0.7);
      float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0);
      c += vec3(0.24, 0.5, 1.0) * rim * (0.12 + 0.95 * lit);
      gl_FragColor = vec4(c * uIn, 1.0);
    }`,
});
const airMaterial = new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: BackSide,
  blending: AdditiveBlending,
  uniforms: { uIn: { value: 0 } },
  vertexShader:
    'varying vec3 vN, vW; void main() { vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader:
    'varying vec3 vN, vW; uniform float uIn; void main() { vec3 n = normalize(vN); float f = pow(clamp(dot(n, normalize(vW - cameraPosition)) * 2.3, 0.0, 1.0), 3.0); float l = smoothstep(-0.35, 0.5, dot(n, normalize(-vW))); gl_FragColor = vec4(vec3(0.25, 0.52, 1.0) * f * (0.08 + 0.9 * l) * uIn, 1.0); }',
});

const starMaterial = new ShaderMaterial({
  depthWrite: false,
  depthTest: false,
  transparent: true,
  blending: AdditiveBlending,
  uniforms: { uPx: { value: 1 } },
  vertexShader: /* glsl */ `
    attribute float aSize;
    uniform float uPx;
    varying float vA;
    void main() {
      vA = min(1.0, aSize);
      gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
      gl_PointSize = max(1.1, aSize * 1.5) * uPx;
    }`,
  fragmentShader:
    'varying float vA; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(0.95, 0.97, 1.0) * smoothstep(0.5, 0.1, d) * vA, 1.0); }',
});
const night = new ShaderMaterial({
  depthTest: false,
  depthWrite: false,
  vertexShader:
    'void main() { gl_Position = vec4(position.xy, 0.99999, 1.0); }',
  fragmentShader:
    'void main() { gl_FragColor = vec4(0.0022, 0.0022, 0.0045, 1.0); }',
});
const pinMaterials = [dot([1.9, 1.95, 2.2]), dot([2.4, 0.5, 1.1])];
function dot(rgb: number[]) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uC: { value: new Vector3(...(rgb as [number, number, number])) },
    },
    vertexShader:
      'varying vec2 vUv; void main() { vUv = uv - 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader:
      'varying vec2 vUv; uniform vec3 uC; void main() { float d = length(vUv) * 2.0; float w = fwidth(d); float a = 1.0 - smoothstep(0.42 - w, 0.42, d); float r = (1.0 - smoothstep(w, w * 2.0, abs(d - 0.86))) * 0.6; gl_FragColor = vec4(uC, max(a, r)); }',
  });
}
const routes = ABROAD.map(wireMaterial);

const at = new Vector3();
/** Moves one of the page's own labels to a point in the scene. */
function label(
  el: HTMLElement | undefined,
  p: Vector3,
  camera: Camera,
  size: { width: number; height: number },
  alpha: number,
) {
  if (!el) return;
  at.copy(p).project(camera);
  const on = alpha > 0.01 && Math.abs(at.x) < 1.1 && at.z < 1;
  el.style.opacity = on ? alpha.toFixed(2) : '0';
  if (on)
    el.style.transform = `translate(${(((at.x + 1) / 2) * size.width).toFixed(1)}px,${(((1 - at.y) / 2) * size.height).toFixed(1)}px)`;
}

/** The solar system, seen like a map, and the Earth up close. */
export function Space({ phone }: { phone: boolean }) {
  const root = useRef<Group>(null);
  const balls = useRef<(Mesh | null)[]>([]);
  const ring = useRef<Mesh>(null);
  const earth = useRef<Group>(null);
  const pins = useRef<(Mesh | null)[]>([]);
  const labels = useRef<Map<string, HTMLElement>>(new Map());
  const [day, more] = useTexture(
    [file('earth.webp'), file('earth-more.webp')],
    ([a]) => {
      a!.colorSpace = SRGBColorSpace;
      a!.anisotropy = 8;
    },
  );
  useEffect(() => {
    const u = earthMaterial.uniforms;
    u.uDay!.value = day;
    u.uMore!.value = more;
    const found = labels.current;
    document
      .querySelectorAll<HTMLElement>('[data-place]')
      .forEach((el) => found.set(el.dataset.place!, el));
    return () => found.clear();
  }, [day, more]);
  const stars = useMemo(() => {
    const next = rand(99);
    const n = phone ? 900 : 1800;
    const p: number[] = [];
    const s: number[] = [];
    for (let i = 0; i < n; i++) {
      const y = next() * 2 - 1;
      const a = next() * 6.2832;
      const r = Math.sqrt(1 - y * y);
      p.push(Math.cos(a) * r * 100, y * 100, Math.sin(a) * r * 100);
      s.push(0.25 + Math.pow(next(), 7) * 1.7);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(p, 3));
    g.setAttribute('aSize', new Float32BufferAttribute(s, 1));
    return g;
  }, [phone]);
  const lines = useMemo(
    () =>
      ABROAD.map((p) => {
        const far = p.distanceTo(HOME);
        const path = Array.from({ length: 25 }, (_, i) => {
          const k = i / 24;
          return HOME.clone()
            .lerp(p, k)
            .normalize()
            .multiplyScalar(1.004 + Math.sin(k * Math.PI) * 0.15 * far);
        });
        return wire(path, 0.0042, 72);
      }),
    [],
  );
  useEffect(
    () => () => [stars, ...lines].forEach((g) => g.dispose()),
    [stars, lines],
  );
  const tmp = useRef({ p: new Vector3(), v: new Vector3() });

  useFrame(({ clock, camera, gl, size }) => {
    const g = root.current;
    if (!g) return;
    g.visible = film.space;
    if (!film.space) {
      if (g.userData.on) {
        labels.current.forEach((el) => (el.style.opacity = '0'));
        g.userData.on = false;
      }
      return;
    }
    g.userData.on = true;
    const t = film.time;
    const c = clock.elapsedTime;
    const come = during(82, 83, t) * (1 - during(89, 89.8, t));
    // 1 when the Earth fills the picture
    const close = during(84.2, 85.5, t) * (1 - during(88.1, 89, t));
    sunMaterial.uniforms.uTime!.value = c;
    for (const m of [
      sunMaterial,
      glowMaterial,
      ringMaterial,
      earthMaterial,
      airMaterial,
      ...planets,
    ])
      m.uniforms.uIn!.value = come;
    orbitMaterial.uniforms.uIn!.value = come * (1 - close * 0.85);
    starMaterial.uniforms.uPx!.value = gl.getPixelRatio();
    const { p, v } = tmp.current;
    const angles = orbitMaterial.uniforms.uA!.value as number[];
    PLANETS.forEach(([name, r, , , , a0], i) => {
      const a = i === EARTH ? 0 : a0 + (c * 0.35) / Math.sqrt(r) / 6;
      angles[i] = a;
      const m = balls.current[i];
      p.set(Math.cos(a) * r, 0, -Math.sin(a) * r);
      if (m) {
        m.position.copy(p);
        m.rotation.y = c * 0.1;
      }
      if (i === 5) ring.current?.position.copy(p);
      p.y += (PLANETS[i]![2] as number) + 0.6;
      label(
        labels.current.get(name),
        p,
        camera,
        size,
        come * (1 - close * 1.4),
      );
    });

    const e = earth.current;
    if (!e) return;
    // from the Americas to Arabia as you scroll
    const lon = mix(-78, 40, smooth((t - 84.6) / 2.9));
    e.rotation.y = ((FACING - lon) * Math.PI) / 180 + Math.sin(c * 0.2) * 0.012;
    earthMaterial.uniforms.uDrift!.value = c * 0.0006;
    e.updateWorldMatrix(true, false);
    const { from } = after.world;
    routes.forEach((m, i) => {
      const u = m.uniforms;
      const start = from + 0.5 + i * 0.36;
      u.uDraw!.value = during(start, start + 0.8, t);
      u.uTime!.value = c * 0.6;
      u.uAlpha!.value = close;
      u.uColor!.value.setRGB(1.3, 1.32, 1.5);
      u.uPulse!.value.setRGB(2.6, 0.7, 1.25);
    });
    Object.entries(PLACES).forEach(([name, o], i) => {
      const m = pins.current[i];
      const start = i === 5 ? from : from + 0.9 + i * 0.36;
      const on = during(start, start + 0.35, t) * close;
      p.copy(o).applyMatrix4(e.matrixWorld);
      v.copy(camera.position).sub(p).normalize();
      const face = at.copy(p).sub(EARTH_AT).dot(v);
      const seen = smooth((face - 0.1) / 0.2) * on;
      if (m) {
        m.visible = seen > 0.01;
        m.scale.setScalar(on * (i === 5 ? 0.085 : 0.065));
      }
      label(labels.current.get(name), p, camera, size, seen);
    });
  });

  return (
    <group ref={root} visible={false}>
      <mesh material={night} frustumCulled={false} renderOrder={-22}>
        <planeGeometry args={[2, 2]} />
      </mesh>
      <points
        geometry={stars}
        material={starMaterial}
        frustumCulled={false}
        renderOrder={-21}
      />
      <mesh material={sunMaterial}>
        <sphereGeometry args={[4.6, 64, 40]} />
      </mesh>
      <mesh material={glowMaterial} renderOrder={1}>
        <planeGeometry args={[40, 40]} />
      </mesh>
      <mesh material={orbitMaterial} rotation-x={-Math.PI / 2} renderOrder={1}>
        <planeGeometry args={[190, 190]} />
      </mesh>
      {PLANETS.map(
        ([name, , r], i) =>
          i !== EARTH && (
            <mesh
              key={name}
              ref={(m) => {
                balls.current[i] = m;
              }}
              material={planets[i]}
            >
              <sphereGeometry args={[r, 40, 26]} />
            </mesh>
          ),
      )}
      <mesh
        ref={ring}
        material={ringMaterial}
        rotation={[-1.15, 0.25, 0]}
        renderOrder={2}
      >
        <ringGeometry args={[3.1, 5.6, 96]} />
      </mesh>
      <group ref={earth} position={EARTH_AT}>
        <mesh material={earthMaterial}>
          <sphereGeometry args={[1, phone ? 64 : 112, phone ? 40 : 72]} />
        </mesh>
        <mesh material={airMaterial} scale={1.045} renderOrder={3}>
          <sphereGeometry args={[1, 64, 40]} />
        </mesh>
        {lines.map((g, i) => (
          <mesh key={i} geometry={g} material={routes[i]} renderOrder={4} />
        ))}
        {Object.entries(PLACES).map(([name, p], i) => (
          <mesh
            key={name}
            ref={(m) => {
              pins.current[i] = m;
            }}
            position={p.clone().multiplyScalar(1.006)}
            quaternion={new Quaternion().setFromUnitVectors(
              new Vector3(0, 0, 1),
              p.clone().normalize(),
            )}
            material={pinMaterials[i === 5 ? 1 : 0]}
            renderOrder={5}
          >
            <planeGeometry args={[1, 1]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
