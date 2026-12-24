import { getProject, types, type IProjectConfig } from '@theatre/core';
import { HERO_X } from './framing';

/**
 * The film's timeline, played by Theatre.js. Positions are seconds on the
 * timeline; scrolling moves the playhead.
 *
 * To change a move by hand, open the site in development with `?studio`,
 * drag the keyframes, export the state and copy the values back here.
 *
 * World units: 1 = 10 cm. The desk top is y = 0.
 */
export const LENGTH = 10;

/** Moments that code outside the timeline needs to know about. */
export const beats = { push: 7.8 };

type Key = [at: number, value: number];

const tracks: Record<string, Record<string, Key[]>> = {
  Camera: {
    '["position","x"]': [
      [0, HERO_X],
      [1.1, HERO_X],
      [3.2, 6.9],
      [5.6, 0],
      [7.8, 0.7],
      [10, 0.05],
    ],
    '["position","y"]': [
      [0, 1.95],
      [1.1, 1.95],
      [3.2, 3.6],
      [5.6, 6.2],
      [7.8, 5.7],
      [10, 3.3],
    ],
    '["position","z"]': [
      [0, 4.91],
      [1.1, 4.7],
      [3.2, 11.5],
      [5.6, 21.6],
      [7.8, 20.6],
      [10, 7.6],
    ],
    '["target","x"]': [
      [0, HERO_X],
      [1.1, HERO_X],
      [3.2, 4.1],
      [5.6, 0.5],
      [7.8, 0.5],
      [10, 0],
    ],
    '["target","y"]': [
      [0, 1.95],
      [1.1, 1.95],
      [3.2, 2.0],
      [5.6, 2.72],
      [7.8, 2.72],
      [10, 3.0],
    ],
    '["target","z"]': [
      [0, -0.6],
      [1.1, -0.6],
      [5.6, -1],
      [7.8, -1],
      [10, -1.5],
    ],
    '["fov"]': [
      [0, 28],
      [1.1, 28],
      [5.6, 27],
      [10, 27],
    ],
    // phones glide along the desk, from his photo to the laptop
    '["sweep"]': [
      [0, 0],
      [1.1, 0],
      [3.4, 0.6],
      [5.6, 3.9],
      [7.8, -3.9],
      [10, 0],
    ],
    // tilt of the horizon while the crane swings back, in degrees
    '["roll"]': [
      [0, 0],
      [1.1, 0],
      [2.9, -3.2],
      [5.6, 0],
    ],
  },
  Lens: {
    // how much the far hall falls out of focus
    '["blur"]': [
      [0, 0.2],
      [1.2, 0.2],
      [3, 1],
      [5.6, 0.62],
      [7.8, 0.62],
      [10, 1],
    ],
    // color fringes and edge bend
    '["fringe"]': [
      [0, 0.55],
      [1.2, 0.6],
      [3.0, 1],
      [5.6, 0.4],
      [7.8, 0.4],
      [10, 0.7],
    ],
    '["exposure"]': [
      [0, 1],
      [3, 0.92],
      [5.6, 1],
    ],
  },
  Hero: {
    // 1 = framed as the hero, 0 = free camera
    '["framing"]': [
      [0, 1],
      [0.9, 1],
      [3.4, 0],
    ],
    '["words"]': [
      [0, 0],
      [0.6, 0],
      [2.3, 1],
    ],
    // the pane in front of him: 0 = floating, 1 = the glass of the frame
    '["settle"]': [
      [0, 0],
      [0.8, 0],
      [3.4, 1],
    ],
    '["frame"]': [
      [0, 0],
      [1.0, 0],
      [2.6, 1],
    ],
    // the rest of the desk drifting in and landing
    '["arrive"]': [
      [0, 0],
      [1.7, 0],
      [5.9, 1],
    ],
  },
};

let n = 0;
const id = () => `k${(n++).toString(36).padStart(4, '0')}`;

function build(): NonNullable<IProjectConfig['state']> {
  const tracksByObject: Record<string, unknown> = {};
  for (const [object, props] of Object.entries(tracks)) {
    const trackData: Record<string, unknown> = {};
    const trackIdByPropPath: Record<string, string> = {};
    for (const [path, keys] of Object.entries(props)) {
      const track = id();
      trackIdByPropPath[path] = track;
      trackData[track] = {
        type: 'BasicKeyframedTrack',
        __debugName: `${object}:${path}`,
        keyframes: keys.map(([position, value]) => ({
          id: id(),
          position,
          connectedRight: true,
          handles: [0.5, 1, 0.5, 0],
          type: 'bezier',
          value,
        })),
      };
    }
    tracksByObject[object] = { trackData, trackIdByPropPath };
  }
  return {
    sheetsById: {
      Home: {
        staticOverrides: { byObject: {} },
        sequence: {
          subUnitsPerUnit: 30,
          length: LENGTH,
          type: 'PositionalSequence',
          tracksByObject,
        },
      },
    },
    definitionVersion: '0.4.0',
    revisionHistory: ['phase1-hall'],
  };
}

const xyz = (x: number, y: number, z: number) => types.compound({ x, y, z });
const mix = (v: number) => types.number(v, { range: [0, 1] });

export const project = getProject('devabdullah', { state: build() });
export const sheet = project.sheet('Home');
export const cameraTrack = sheet.object('Camera', {
  position: xyz(HERO_X, 1.95, 4.91),
  target: xyz(HERO_X, 1.95, -0.6),
  fov: types.number(28, { range: [10, 80] }),
  sweep: types.number(0, { range: [-10, 10] }),
  roll: types.number(0, { range: [-20, 20] }),
});
export const lensTrack = sheet.object('Lens', {
  blur: mix(1),
  fringe: mix(0.6),
  exposure: types.number(1, { range: [0, 2] }),
});
export const heroTrack = sheet.object('Hero', {
  framing: mix(1),
  words: mix(0),
  settle: mix(0),
  frame: mix(0),
  arrive: mix(0),
});
