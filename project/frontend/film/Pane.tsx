'use client';

import { useMemo, type Ref } from 'react';
import { ShaderMaterial, Vector2, type Mesh } from 'three';

const vertex = /* glsl */ `
  varying vec2 vUv;
  varying float vFacing;
  void main() {
    vUv = uv;
    vec4 p = modelViewMatrix * vec4(position, 1.0);
    vFacing = dot(normalize(-p.xyz), normalize(normalMatrix * normal));
    gl_Position = projectionMatrix * p;
  }
`;
const fragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying float vFacing;
  uniform vec2 uSize;
  uniform float uRadius, uAlpha, uBody;

  float box(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }
  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    float d = box(p, uSize * 0.5 - 0.01, uRadius);
    float aa = fwidth(d);
    float inside = 1.0 - smoothstep(-aa, aa, d);
    float edge = smoothstep(0.012 + aa, 0.0, abs(d + 0.008));
    float soft = smoothstep(0.13, 0.0, -d);
    float light = clamp(0.5 + (p.y - p.x) / (uSize.x + uSize.y), 0.0, 1.0);
    // two slanted reflections that slide as the pane turns
    float s = p.x * 0.8 + p.y * 0.55 + vFacing * 6.0;
    float band = smoothstep(0.1, 0.0, abs(fract(s * 0.55) - 0.42) - 0.09)
               + smoothstep(0.04, 0.0, abs(fract(s * 0.55) - 0.66) - 0.02);
    vec3 tint = mix(vec3(0.82, 0.83, 0.95), vec3(0.92, 0.94, 1.0), light);
    float a = uBody
            + edge * mix(0.12, 0.95, light * light)
            + soft * 0.12 * (0.4 + light)
            + band * 0.055 * (0.3 + light);
    gl_FragColor = vec4(mix(tint, vec3(1.0), edge * light), a * inside * uAlpha);
    #include <colorspace_fragment>
  }
`;

/** The lit rim and reflections of a sheet of glass. Cheap: one flat shader. */
export function Pane({
  ref,
  w,
  h,
  z = 0,
  at,
  radius = 0.09,
  body = 0.05,
  order,
}: {
  ref?: Ref<Mesh>;
  w: number;
  h: number;
  z?: number;
  at?: [number, number, number];
  radius?: number;
  body?: number;
  order: number;
}) {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uSize: { value: new Vector2(w, h) },
          uRadius: { value: radius },
          uBody: { value: body },
          uAlpha: { value: 1 },
        },
      }),
    [w, h, radius, body],
  );
  return (
    <mesh
      ref={ref}
      material={material}
      position={at ?? [0, 0, z]}
      renderOrder={order}
    >
      <planeGeometry args={[w, h]} />
    </mesh>
  );
}
