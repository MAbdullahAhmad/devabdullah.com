import {
  CatmullRomCurve3,
  Color,
  ShaderMaterial,
  TubeGeometry,
  type Vector3,
} from 'three';

export function wire(points: Vector3[], r = 0.012, steps = 40) {
  return new TubeGeometry(
    new CatmullRomCurve3(points, false, 'catmullrom', 0.2),
    steps,
    r,
    8,
  );
}
/** A line that draws itself, with light running along it. */
export const wireMaterial = () =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uDraw: { value: 0 },
      uTime: { value: 0 },
      uColor: { value: new Color() },
      uPulse: { value: new Color() },
      uAlpha: { value: 1 },
    },
    vertexShader:
      'varying float vT; void main() { vT = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      varying float vT;
      uniform float uDraw, uTime, uAlpha;
      uniform vec3 uColor, uPulse;
      void main() {
        if (vT > uDraw) discard;
        float glow = smoothstep(0.7, 1.0, fract(vT * 2.0 - uTime * 0.9));
        gl_FragColor = vec4(mix(uColor, uPulse, glow), (0.7 + 0.3 * glow) * uAlpha);
      }`,
  });
