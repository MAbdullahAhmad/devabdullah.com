/** Where the portrait stands on the desk. */
export const HERO_X = 4.75;
export const HERO_Z = -0.6;

const FOV = 28;
const TAN = Math.tan(((FOV / 2) * Math.PI) / 180);

/**
 * Where the hero camera stands for a given screen shape. Wide screens put
 * him on the right with the headline running behind his shoulder. Tall
 * screens put the headline above him.
 */
export function heroPose(aspect: number) {
  const tall = aspect < 0.95;
  const viewH = tall ? Math.min(2.2 / aspect, 5) : aspect < 1.4 ? 3.05 : 2.78;
  const viewW = viewH * aspect;
  const distance = viewH / 2 / TAN;
  const x = tall ? HERO_X : HERO_X - viewW * (aspect < 1.4 ? 0.25 : 0.245);
  const y = tall ? 3.12 - viewH * 0.2 : 3.52 - viewH / 2;
  // The words stand a little behind him, so scale to that depth.
  const depth = (distance + 0.55) / distance;
  const w = viewW * depth;
  const h = viewH * depth;
  const fontSize = tall ? w * 0.15 : Math.min(w * 0.108, h * 0.25);
  const left = x - w / 2 + (tall ? w * 0.055 : Math.max(w * 0.0475, 0.05));
  return {
    x,
    y,
    z: HERO_Z + distance,
    fov: FOV,
    text: {
      lines: ['The demo is', 'the easy part.'],
      fontSize,
      x: left,
      y: tall ? y + h / 2 - h * 0.2 : y + h * 0.115,
    },
  };
}
