import {
  Color,
  ExtrudeGeometry,
  Shape,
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
    color: '#14151c',
    roughness: 0.06,
    metalness: 0.25,
    transparent: true,
    opacity: 0.84,
    envMapIntensity: 2,
  }),
  graphite: shiny({ color: '#191a21', metalness: 0.2, envMapIntensity: 1.6 }),
  silver: shiny({ color: '#aeb1bf', metalness: 0.35 }),
  white: shiny({ color: '#f1f0ed', roughness: 0.24, envMapIntensity: 0.8 }),
  blue: shiny({ color: '#2f55f0' }),
  violet: shiny({ color: '#7658f5' }),
  teal: shiny({ color: '#149e90' }),
  coral: shiny({ color: '#f0694a' }),
  sand: shiny({ color: '#e0c49c', roughness: 0.3 }),
  rose: shiny({
    color: '#ff5f92',
    emissive: '#ff3d78',
    emissiveIntensity: 0.25,
  }),
  metal: shiny({ color: '#e6e6ea', metalness: 1, roughness: 0.14 }),
  brass: shiny({ color: '#e7b75c', metalness: 1, roughness: 0.18 }),
  black: shiny({ color: '#0a0a0d', roughness: 0.3 }),
  carbon: shiny({ color: '#121318', metalness: 0.4, roughness: 0.28 }),
  tyre: new MeshPhysicalMaterial({ color: '#0c0c0e', roughness: 0.8 }),
  /** white, as in the real visualizer */
  car: shiny({
    color: '#efeeec',
    metalness: 0.1,
    roughness: 0.18,
    envMapIntensity: 1.3,
  }),
  windscreen: shiny({ color: '#05060a', roughness: 0.03, envMapIntensity: 2 }),
  /** things that give light; values over 1 glow */
  ice: new MeshBasicMaterial({ color: new Color(1.7, 1.75, 2.0) }),
  glow: new MeshBasicMaterial({ color: new Color(2.4, 0.6, 1.1) }),
  ring: new MeshBasicMaterial({
    color: new Color(1.6, 1.65, 1.95),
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

const cards = new Map<string, ExtrudeGeometry>();
/** A flat card with properly round corners. Its face is at z = depth / 2. */
export function card(w: number, h: number, depth: number, r: number) {
  const key = [w, h, depth, r].join();
  const had = cards.get(key);
  if (had) return had;
  const s = new Shape();
  const [x, y] = [w / 2, h / 2];
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  const b = Math.min(0.02, depth * 0.3);
  const g = new ExtrudeGeometry(s, {
    depth: depth - b * 2,
    bevelSize: b,
    bevelThickness: b,
    bevelOffset: -b,
    bevelSegments: 3,
    curveSegments: 14,
  });
  g.translate(0, 0, -depth / 2 + b);
  cards.set(key, g);
  return g;
}
