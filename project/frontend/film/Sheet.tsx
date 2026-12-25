'use client';

import { useMemo, type Ref } from 'react';
import { ShaderMaterial, Vector2, type Mesh, type Texture } from 'three';

const vertex = /* glsl */ `
  uniform float uBend, uWave, uTime;
  uniform vec2 uSize;
  varying vec2 vUv;
  varying float vEdge;
  void main() {
    vUv = uv;
    vec3 p = position;
    vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    vec4 v = modelViewMatrix * vec4(p, 1.0);
    // pictures curl away at the top and bottom of the view, like wet paper
    float far = v.y / max(-c.z * 0.24, 0.001);
    v.z -= uBend * far * far * abs(far) * 0.9;
    v.x *= 1.0 - uBend * 0.05 * far * far;
    v.y += uWave * 0.35 * (cos((uv.x - 0.5) * 3.14159) - 0.6);
    float s = sin(uTime * 0.9 + v.x * 1.3 + v.y * 1.9);
    v.z += uBend * 0.1 * s;
    v.x += uBend * 0.018 * s;
    vEdge = uBend * far * far + abs(uWave) * 2.0;
    gl_Position = projectionMatrix * v;
  }
`;
const fragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform vec2 uSize, uCrop;
  uniform float uRadius, uAlpha, uGain, uShift;
  varying vec2 vUv;
  varying float vEdge;
  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    vec2 q = abs(p) - uSize * 0.5 + uRadius;
    float d = min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - uRadius;
    float a = (1.0 - smoothstep(-fwidth(d), 0.0, d)) * uAlpha;
    if (a < 0.01) discard;
    // keep the top of the picture when it has to be cropped
    vec2 uv = vec2(0.5 + (vUv.x - 0.5) * uCrop.x, 1.0 - (1.0 - vUv.y) * uCrop.y - uShift * (1.0 - uCrop.y));
    float s = 0.006 * vEdge * (0.4 + abs(vUv.x - 0.5));
    vec3 c = vec3(texture2D(uMap, uv + vec2(s, 0.0)).r,
                  texture2D(uMap, uv).g,
                  texture2D(uMap, uv - vec2(s, 0.0)).b);
    c *= uGain;
    float rim = smoothstep(0.018, 0.0, abs(d + 0.006));
    c += rim * 0.18 * (0.3 + vUv.y);
    gl_FragColor = vec4(c, a);
  }
`;

/** A picture on a flexible, rounded sheet. */
export function Sheet({
  ref,
  map,
  w,
  h,
  radius = 0.06,
  bend = 0,
  order = 0,
  visible,
}: {
  ref?: Ref<Mesh>;
  map: Texture;
  w: number;
  h: number;
  radius?: number;
  bend?: number;
  order?: number;
  visible?: boolean;
}) {
  const material = useMemo(() => {
    const i = map.image as { width: number; height: number };
    const have = i.width / i.height;
    const want = w / h;
    return new ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      uniforms: {
        uMap: { value: map },
        uSize: { value: new Vector2(w, h) },
        uCrop: {
          value: new Vector2(
            Math.min(1, want / have),
            Math.min(1, have / want),
          ),
        },
        uRadius: { value: radius },
        uAlpha: { value: 1 },
        uGain: { value: 1 },
        // 0 shows the top of a tall picture, 1 its end
        uShift: { value: 0 },
        uBend: { value: bend },
        uWave: { value: 0 },
        uTime: { value: 0 },
      },
    });
  }, [map, w, h, radius, bend]);
  return (
    <mesh ref={ref} material={material} renderOrder={order} visible={visible}>
      <planeGeometry args={[w, h, bend ? 28 : 1, bend ? 20 : 1]} />
    </mesh>
  );
}
export const sheetOf = (m: Mesh) => (m.material as ShaderMaterial).uniforms;
