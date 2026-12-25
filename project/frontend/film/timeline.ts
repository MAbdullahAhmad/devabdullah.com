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
export const LENGTH = 47;

/** Moments that code outside the timeline needs to know about. */
export const beats = {
  /** the camera starts toward the display */
  push: 6.6,
  /** the windows on the display come loose */
  loose: 8.4,
  /** the last of the water is gone */
  dry: 46.2,
};

type Key = [at: number, value: number];
type Tracks = Record<string, Record<string, Key[]>>;

/** Tracks that ease in and out between keys. */
const eased: Tracks = {
  Camera: {
    '["position","x"]': [
      [0, HERO_X],
      [1, HERO_X],
      [2.9, 6.7],
      [5, 0],
      [6.6, 0.4],
      [33.4, 0.2],
      [34.9, 2.4],
      [36.6, 0.7],
      [42.6, 0.3],
      [44.4, 1.8],
      [46, 0],
    ],
    '["position","y"]': [
      [0, 1.95],
      [1, 1.95],
      [2.9, 3.6],
      [5, 6.2],
      [6.6, 5.9],
      [33.4, 5.9],
      [34.9, 6.4],
      [36.4, 4.3],
      [42.6, 4.5],
      [44.4, 6.4],
      [46, 6.0],
    ],
    '["position","z"]': [
      [0, 4.91],
      [1, 4.7],
      [2.9, 11.5],
      [5, 21.6],
      [6.6, 20.8],
      [33.4, 20.8],
      [34.9, 32],
      [36.6, 22.6],
      [42.6, 22.4],
      [44.4, 30],
      [46, 21.4],
    ],
    '["target","x"]': [
      [0, HERO_X],
      [1, HERO_X],
      [2.9, 4.1],
      [5, 0.5],
      [33.4, 0.5],
      [34.9, 2.4],
      [36.6, 0.5],
      [42.6, 0.5],
      [44.4, 1.8],
      [46, 0.5],
    ],
    '["target","y"]': [
      [0, 1.95],
      [1, 1.95],
      [2.9, 2.0],
      [5, 2.72],
      [33.4, 2.72],
      [34.9, -0.4],
      [36.6, 3.3],
      [42.6, 3.3],
      [44.4, 0.2],
      [46, 2.72],
    ],
    '["target","z"]': [
      [0, -0.6],
      [1, -0.6],
      [5, -1],
      [46, -1],
    ],
    '["fov"]': [
      [0, 28],
      [1, 28],
      [5, 27],
      [46, 27],
    ],
    // phones glide along the desk, from his photo to the laptop
    '["sweep"]': [
      [0, 0],
      [1, 0],
      [3.1, 0.6],
      [5, 3.9],
      [6.8, -3.9],
      [8.2, 0],
      [33.4, 0],
      [35, 1.6],
      [42.6, 1.6],
      [45.6, 0],
    ],
    // tilt of the horizon, in degrees
    '["roll"]': [
      [0, 0],
      [1, 0],
      [2.7, -3.2],
      [5, 0],
      [18, 0],
      [19.6, 5],
      [21, -4],
      [22.4, 0],
      [35.4, 0],
      [36.6, 2.2],
      [39, -1.6],
      [42.6, 0],
    ],
    // 1 = the display fills the picture exactly
    '["enter"]': [
      [0, 0],
      [6.6, 0],
      [8.5, 1],
      [31, 1],
      [33.4, 0],
    ],
  },
  Lens: {
    '["blur"]': [
      [0, 0.2],
      [1.1, 0.2],
      [2.7, 1],
      [5, 0.62],
      [7, 0.62],
      [8.4, 0],
      [31.4, 0],
      [33.4, 0.62],
      [46, 0.62],
    ],
    '["fringe"]': [
      [0, 0.55],
      [1.1, 0.6],
      [2.8, 1],
      [5, 0.4],
      [7, 0.4],
      [8.4, 0.35],
      [18, 0.4],
      [20, 1],
      [22, 0.4],
      [33, 0.4],
      [36.6, 0.8],
      [42.6, 0.8],
      [45, 0.4],
    ],
    '["exposure"]': [
      [0, 1],
      [2.8, 0.92],
      [5, 1],
      [46, 1],
    ],
  },
  Hero: {
    // 1 = framed as the hero, 0 = free camera
    '["framing"]': [
      [0, 1],
      [0.8, 1],
      [3.1, 0],
    ],
    '["words"]': [
      [0, 0],
      [0.5, 0],
      [2.0, 1],
    ],
    // the pane in front of him leaves the picture
    '["settle"]': [
      [0, 0],
      [0.35, 0],
      [1.7, 1],
    ],
    '["frame"]': [
      [0, 0],
      [1.0, 0],
      [2.5, 1],
    ],
    // the rest of the desk drifting in and landing
    '["arrive"]': [
      [0, 0],
      [1.5, 0],
      [5.3, 1],
    ],
    // the hall starts at night; the light theme brings the day
    '["day"]': [
      [0, 0],
      [1.3, 0],
      [4.4, 1],
    ],
  },
  Inside: {
    // the wallpaper gives way to open space, and comes back at the end
    '["cover"]': [
      [0, 0],
      [8.5, 0],
      [9.3, 1],
      [30.2, 1],
      [31.0, 0],
    ],
    // drifting glass and dust: out of sight while the scenes change over
    '["air"]': [
      [0, 1],
      [6.8, 1],
      [8.3, 0],
      [9.5, 0],
      [10.6, 1],
      [29.2, 1],
      [30, 0],
      [32, 0],
      [33.4, 1],
    ],
    // the windows are back on the display
    '["home"]': [
      [0, 1],
      [32.4, 0],
      [33.8, 1],
    ],
  },
  Water: {
    '["level"]': [
      [0, -7.7],
      [33.0, -7.7],
      [34.4, -4.4],
      [36.9, 6.6],
      [42.4, 6.6],
      [44.8, -4.6],
      [46.0, -7.7],
    ],
    '["wet"]': [
      [0, 0],
      [32.2, 0],
      [33.4, 1],
      [45.4, 1],
      [46.4, 0],
    ],
    '["float"]': [
      [0, 0],
      [34.8, 0],
      [37.4, 1],
      [42.2, 1],
      [44.4, 0],
    ],
  },
};

/** Tracks that follow the scroll evenly: the progress of each scene. */
const even: Tracks = {
  Scenes: {
    '["work"]': [
      [8.4, 0],
      [14.6, 1],
    ],
    '["looks"]': [
      [14.2, 0],
      [18.8, 1],
    ],
    '["tunnel"]': [
      [18.2, 0],
      [22.2, 1],
    ],
    '["hurry"]': [
      [21.6, 0],
      [25.2, 1],
    ],
    '["built"]': [
      [25.2, 0],
      [30.2, 1],
    ],
    '["leave"]': [
      [31, 0],
      [33.6, 1],
    ],
    '["projects"]': [
      [36.2, 0],
      [43.2, 1],
    ],
  },
};

let n = 0;
const id = () => `k${(n++).toString(36).padStart(4, '0')}`;

function build(): NonNullable<IProjectConfig['state']> {
  const tracksByObject: Record<string, unknown> = {};
  for (const [object, props] of Object.entries({ ...eased, ...even })) {
    const handles = object in even ? [1, 1, 0, 0] : [0.5, 1, 0.5, 0];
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
          handles: [...handles] as [number, number, number, number],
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
    revisionHistory: ['part2'],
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
  enter: mix(0),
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
  day: mix(0),
});
export const insideTrack = sheet.object('Inside', {
  cover: mix(0),
  air: mix(1),
  home: mix(1),
});
export const waterTrack = sheet.object('Water', {
  level: types.number(-7.7, { range: [-20, 20] }),
  wet: mix(0),
  float: mix(0),
});
export const sceneTrack = sheet.object('Scenes', {
  work: mix(0),
  looks: mix(0),
  tunnel: mix(0),
  hurry: mix(0),
  built: mix(0),
  leave: mix(0),
  projects: mix(0),
});
