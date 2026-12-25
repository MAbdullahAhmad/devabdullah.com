import { mix, smooth } from './palette';

/** How far `x` is between two moments, eased. */
export const during = (a: number, b: number, x: number) =>
  smooth((x - a) / (b - a));

export interface Pose {
  x: number;
  y: number;
  z: number;
  ry: number;
  s: number;
  a: number;
}
export const blend = (a: Pose, b: Pose, t: number): Pose => ({
  x: mix(a.x, b.x, t),
  y: mix(a.y, b.y, t),
  z: mix(a.z, b.z, t),
  ry: mix(a.ry, b.ry, t),
  s: mix(a.s, b.s, t),
  a: mix(a.a, b.a, t),
});

/** Repeatable random numbers, so every visit looks the same. */
export const rand = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
