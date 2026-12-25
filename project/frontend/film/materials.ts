import {
  Color,
  DoubleSide,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  type MeshPhysicalMaterialParameters,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/** Shared by every shader inside the display; `Land.tsx` keeps it current. */
export const air = {
  uFog: { value: new Color() },
  uNear: { value: 1 },
  uFar: { value: 2 },
};

const shiny = (o: MeshPhysicalMaterialParameters) =>
  new MeshPhysicalMaterial({
    roughness: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.5,
    ...o,
  });

/** The small set of finishes everything on the route is made from. */
export const paint = {
  /** dark, polished, see-through blocks */
  glass: shiny({
    color: '#0d1158',
    roughness: 0.06,
    metalness: 0.25,
    transparent: true,
    opacity: 0.84,
    envMapIntensity: 2.4,
  }),
  navy: shiny({ color: '#0b0e44', metalness: 0.2, envMapIntensity: 1.9 }),
  blue: shiny({ color: '#2437dc' }),
  pale: shiny({ color: '#929cff' }),
  white: shiny({ color: '#eceeff', roughness: 0.24, envMapIntensity: 0.8 }),
  rose: shiny({
    color: '#ff5f92',
    emissive: '#ff3d78',
    emissiveIntensity: 0.35,
  }),
  metal: shiny({ color: '#dfe3ff', metalness: 1, roughness: 0.14 }),
  black: shiny({ color: '#05061a', roughness: 0.3 }),
  carbon: shiny({ color: '#0d0e18', metalness: 0.4, roughness: 0.28 }),
  tyre: new MeshPhysicalMaterial({ color: '#0a0a0e', roughness: 0.8 }),
  car: shiny({
    color: '#1d33e6',
    metalness: 0.35,
    roughness: 0.22,
    envMapIntensity: 2,
  }),
  windscreen: shiny({ color: '#03040f', roughness: 0.03, envMapIntensity: 2 }),
  /** things that give light; values over 1 glow */
  ice: new MeshBasicMaterial({ color: new Color(1.5, 1.6, 2.4) }),
  glow: new MeshBasicMaterial({ color: new Color(2.4, 0.6, 1.1) }),
  ring: new MeshBasicMaterial({
    color: new Color(1.4, 1.5, 2.6),
    transparent: true,
    side: DoubleSide,
    depthWrite: false,
  }),
};

const boxes = new Map<string, RoundedBoxGeometry>();
/** Rounded boxes are reused, so equal sizes cost nothing extra. */
export function block(w: number, h: number, d: number, r = 0.12) {
  const key = [w, h, d, r].join();
  let g = boxes.get(key);
  if (!g) boxes.set(key, (g = new RoundedBoxGeometry(w, h, d, 3, r)));
  return g;
}
