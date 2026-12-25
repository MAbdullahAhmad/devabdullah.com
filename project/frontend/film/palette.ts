import { Color } from 'three';

/** Scene colors for each theme. The page's own colors live in globals.css. */
const c = (r: number, g: number, b: number) => new Color(r, g, b);
const hex = (h: string) => new Color(h);
export const palettes = {
  dark: {
    text: c(1.0, 1.02, 1.05),
    plaster: c(0.085, 0.1, 0.165),
    haze: c(0.012, 0.035, 0.085),
    stone: c(0.1, 0.12, 0.17),
    deep: c(0.004, 0.035, 0.075),
    shallow: c(0.02, 0.2, 0.28),
    voidA: c(0.004, 0.012, 0.032),
    voidB: c(0.012, 0.07, 0.2),
    voidC: c(0.015, 0.3, 0.2),
    hazeDensity: 0.0085,
    caustic: c(0.05, 0.2, 0.3),
    water: c(0.002, 0.009, 0.018),
    skyA: c(0.012, 0.05, 0.15),
    skyB: c(0.12, 0.3, 0.66),
    skyC: c(0.05, 0.78, 0.46),
    skyGain: 1.0,
    alu: hex('#8b919b'),
    aluDark: hex('#3a3f48'),
    keys: '#0b0c0f',
    legend: '#c9d2dd',
    gloss: hex('#0c0d10'),
    ceramic: hex('#10233f'),
    leather: hex('#0c2c29'),
    wood: c(0.52, 0.42, 0.36),
    opal: c(0.75, 1.0, 1.1),
    opalGain: 0.95,
    env: 1.35,
    key: 1.6,
    glass: hex('#9fd4ff'),
    glassAlpha: 0.26,
    bloom: 0.45,
    rays: 0.022,
  },
  light: {
    text: hex('#07172e'),
    plaster: c(0.62, 0.66, 0.72),
    haze: c(0.6, 0.74, 0.86),
    stone: c(0.62, 0.65, 0.68),
    deep: c(0.03, 0.22, 0.35),
    shallow: c(0.2, 0.55, 0.67),
    voidA: c(0.86, 0.92, 0.97),
    voidB: c(0.52, 0.76, 0.98),
    voidC: c(0.5, 0.92, 0.76),
    hazeDensity: 0.0055,
    caustic: c(0.3, 0.36, 0.38),
    water: c(0.2, 0.36, 0.44),
    skyA: c(0.2, 0.48, 0.92),
    skyB: c(1.05, 1.08, 1.1),
    skyC: c(0.62, 1.05, 0.98),
    skyGain: 1.0,
    alu: hex('#dfe1e4'),
    aluDark: hex('#9a9ea6'),
    keys: '#f1f2f4',
    legend: '#4d545e',
    gloss: hex('#f4f5f6'),
    ceramic: hex('#f2f4f6'),
    leather: hex('#173f6b'),
    wood: c(1.35, 1.24, 1.12),
    opal: c(1, 1, 1),
    opalGain: 0.9,
    env: 0.95,
    key: 1.4,
    glass: hex('#e9f6ff'),
    glassAlpha: 0.34,
    bloom: 0.16,
    rays: 0,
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
