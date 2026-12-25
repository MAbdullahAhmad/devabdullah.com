import { Color } from 'three';

/** Scene colors for each theme. The page's own colors live in globals.css. */
const c = (r: number, g: number, b: number) => new Color(r, g, b);
const hex = (h: string) => new Color(h);
export const palettes = {
  dark: {
    text: c(1.0, 1.02, 1.05),
    plaster: c(0.085, 0.1, 0.165),
    haze: c(0.012, 0.02, 0.09),
    stone: c(0.1, 0.12, 0.17),
    deep: c(0.004, 0.035, 0.075),
    shallow: c(0.02, 0.2, 0.28),
    voidA: c(0.004, 0.005, 0.03),
    voidB: c(0.03, 0.05, 0.42),
    voidC: c(0.13, 0.16, 0.8),
    hazeDensity: 0.0085,
    caustic: c(0.05, 0.2, 0.3),
    water: c(0.002, 0.009, 0.018),
    skyA: c(0.012, 0.022, 0.16),
    skyB: c(0.16, 0.24, 0.82),
    skyC: c(0.34, 0.34, 1.05),
    skyGain: 1.0,
    alu: hex('#8b919b'),
    aluDark: hex('#3a3f48'),
    keys: '#0b0c0f',
    legend: '#c9d2dd',
    gloss: hex('#0c0d10'),
    ceramic: hex('#12174a'),
    leather: hex('#11154a'),
    wood: c(0.52, 0.42, 0.36),
    opal: c(0.75, 1.0, 1.1),
    opalGain: 0.95,
    env: 1.35,
    key: 1.6,
    glass: hex('#aab8ff'),
    glassAlpha: 0.26,
    bloom: 0.45,
    rays: 0.022,
    // the world inside the display
    zenith: c(0.004, 0.006, 0.045),
    middle: c(0.02, 0.035, 0.36),
    horizon: c(0.12, 0.16, 0.8),
    ground: c(0.012, 0.024, 0.3),
    grid: c(0.12, 0.17, 0.85),
    cloudTop: c(0.72, 0.76, 1.0),
    cloudLow: c(0.05, 0.08, 0.5),
    road: c(0.95, 0.97, 1.35),
    sun: 4.6,
    fill: 0.5,
  },
  light: {
    text: hex('#0a0c38'),
    plaster: c(0.62, 0.66, 0.72),
    haze: c(0.63, 0.72, 0.92),
    stone: c(0.62, 0.65, 0.68),
    deep: c(0.03, 0.22, 0.35),
    shallow: c(0.2, 0.55, 0.67),
    voidA: c(0.8, 0.83, 1.0),
    voidB: c(0.36, 0.44, 1.0),
    voidC: c(0.9, 0.92, 1.0),
    hazeDensity: 0.0055,
    caustic: c(0.3, 0.36, 0.38),
    water: c(0.2, 0.36, 0.44),
    skyA: c(0.2, 0.48, 0.92),
    skyB: c(1.05, 1.08, 1.1),
    skyC: c(0.85, 0.9, 1.1),
    skyGain: 1.0,
    alu: hex('#dfe1e4'),
    aluDark: hex('#9a9ea6'),
    keys: '#f1f2f4',
    legend: '#4d545e',
    gloss: hex('#f4f5f6'),
    ceramic: hex('#f2f4f6'),
    leather: hex('#26329c'),
    wood: c(1.35, 1.24, 1.12),
    opal: c(1, 1, 1),
    opalGain: 0.9,
    env: 0.95,
    key: 1.4,
    glass: hex('#e9f6ff'),
    glassAlpha: 0.34,
    bloom: 0.16,
    rays: 0,
    zenith: c(0.2, 0.28, 0.98),
    middle: c(0.36, 0.45, 1.0),
    horizon: c(0.84, 0.88, 1.0),
    ground: c(0.27, 0.34, 0.95),
    grid: c(0.86, 0.9, 1.0),
    cloudTop: c(1.0, 1.0, 1.0),
    cloudLow: c(0.5, 0.58, 1.0),
    road: c(1.1, 1.1, 1.15),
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
