import { Color } from 'three';

/** Scene colors for each theme. The page's own colors live in globals.css. */
const c = (r: number, g: number, b: number) => new Color(r, g, b);
const hex = (h: string) => new Color(h);
export const palettes = {
  dark: {
    text: c(1.0, 1.02, 1.05),
    plaster: c(0.1, 0.102, 0.122),
    haze: c(0.012, 0.013, 0.022),
    stone: c(0.105, 0.108, 0.12),
    deep: c(0.004, 0.035, 0.075),
    shallow: c(0.02, 0.2, 0.28),
    voidA: c(0.006, 0.005, 0.012),
    voidB: c(0.075, 0.045, 0.13),
    voidC: c(0.5, 0.2, 0.32),
    hazeDensity: 0.0085,
    caustic: c(0.05, 0.2, 0.3),
    water: c(0.002, 0.009, 0.018),
    skyA: c(0.01, 0.013, 0.05),
    skyB: c(0.17, 0.2, 0.5),
    skyC: c(0.5, 0.3, 0.78),
    skyGain: 1.0,
    alu: hex('#8b919b'),
    aluDark: hex('#3a3f48'),
    keys: '#0b0c0f',
    legend: '#c9d2dd',
    gloss: hex('#0c0d10'),
    ceramic: hex('#ddd9d1'),
    leather: hex('#4a2c1c'),
    wood: c(0.52, 0.42, 0.36),
    opal: c(0.75, 1.0, 1.1),
    opalGain: 0.95,
    env: 1.35,
    key: 1.6,
    glass: hex('#cfd6ee'),
    glassAlpha: 0.26,
    bloom: 0.45,
    rays: 0.022,
    // the world inside the display
    zenith: c(0.003, 0.003, 0.009),
    middle: c(0.015, 0.016, 0.034),
    horizon: c(0.1, 0.086, 0.115),
    ground: c(0.0125, 0.013, 0.018),
    grid: c(0.2, 0.205, 0.28),
    cloudTop: c(0.52, 0.5, 0.58),
    cloudLow: c(0.055, 0.05, 0.085),
    road: c(1.05, 1.05, 1.15),
    sun: 4.6,
    fill: 0.5,
  },
  light: {
    text: hex('#111116'),
    plaster: c(0.66, 0.665, 0.68),
    haze: c(0.74, 0.78, 0.84),
    stone: c(0.64, 0.645, 0.66),
    deep: c(0.03, 0.22, 0.35),
    shallow: c(0.2, 0.55, 0.67),
    voidA: c(0.93, 0.9, 0.93),
    voidB: c(0.62, 0.6, 0.93),
    voidC: c(1.0, 0.8, 0.84),
    hazeDensity: 0.0055,
    caustic: c(0.3, 0.36, 0.38),
    water: c(0.2, 0.36, 0.44),
    skyA: c(0.2, 0.48, 0.92),
    skyB: c(1.05, 1.08, 1.1),
    skyC: c(0.95, 0.95, 1.05),
    skyGain: 1.0,
    alu: hex('#dfe1e4'),
    aluDark: hex('#9a9ea6'),
    keys: '#f1f2f4',
    legend: '#4d545e',
    gloss: hex('#f4f5f6'),
    ceramic: hex('#f3f1ec'),
    leather: hex('#7a4a2c'),
    wood: c(1.35, 1.24, 1.12),
    opal: c(1, 1, 1),
    opalGain: 0.9,
    env: 0.95,
    key: 1.4,
    glass: hex('#e9f6ff'),
    glassAlpha: 0.34,
    bloom: 0.16,
    rays: 0,
    zenith: c(0.3, 0.45, 0.8),
    middle: c(0.6, 0.73, 0.93),
    horizon: c(0.95, 0.93, 0.92),
    ground: c(0.6, 0.605, 0.63),
    grid: c(0.36, 0.37, 0.42),
    cloudTop: c(1.0, 1.0, 1.0),
    cloudLow: c(0.68, 0.71, 0.8),
    road: c(0.05, 0.05, 0.07),
    sun: 3.6,
    fill: 0.55,
  },
} as const;
export type ThemeName = keyof typeof palettes;

export const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

type Look = {
  -readonly [
    K in keyof (typeof palettes)['dark']
  ]: (typeof palettes)['dark'][K] extends Color
    ? Color
    : (typeof palettes)['dark'][K] extends number
      ? number
      : string;
} & { day: number };

/** The colors right now. The film opens at night, then the light theme's day
 *  comes in, so everything in the hall reads its colors from here. */
export const look = {
  ...Object.fromEntries(
    Object.entries(palettes.dark).map(([k, v]) => [
      k,
      v instanceof Color ? v.clone() : v,
    ]),
  ),
  day: 0,
} as Look;

export function updateLook(day: number) {
  look.day = day;
  const { dark, light } = palettes;
  for (const k of Object.keys(dark) as (keyof typeof dark)[]) {
    const a = dark[k];
    const b = light[k];
    if (a instanceof Color) (look[k] as Color).lerpColors(a, b as Color, day);
    else if (typeof a === 'number')
      (look as Record<string, unknown>)[k] = mix(a, b as number, day);
  }
}
