/** Small shader helpers shared by the hall, the sky and the water. */
export const noise = /* glsl */ `
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x),
               mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float a = 0.5, s = 0.0;
    for (int i = 0; i < 5; i++) {
      s += a * vnoise(p);
      p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3;
      a *= 0.5;
    }
    return s;
  }
`;

/** Bright, moving threads of light, as water throws on a wall. */
export const caustics = /* glsl */ `
  float caustic(vec2 q, float t) {
    vec2 p = mod(q * 0.72, 6.28318) - 250.0;
    float c = 1.0;
    vec2 i = p;
    for (int n = 0; n < 4; n++) {
      float s = t * (1.0 - 3.5 / float(n + 1));
      i = p + vec2(cos(s - i.x) + sin(s + i.y), sin(s - i.y) + cos(s + i.x));
      c += 1.0 / length(vec2(p.x / (sin(i.x + s) / 0.005),
                             p.y / (cos(i.y + s) / 0.005)));
    }
    c = 1.17 - pow(c / 4.0, 1.4);
    return clamp(pow(abs(c), 8.0), 0.0, 1.4);
  }
`;

/** The air inside the display: far things take on its color. */
export const haze = /* glsl */ `
  uniform vec3 uFog;
  uniform float uNear, uFar;
  vec3 inHaze(vec3 c, float d) {
    return mix(c, uFog, smoothstep(uNear, uFar, d));
  }
`;
