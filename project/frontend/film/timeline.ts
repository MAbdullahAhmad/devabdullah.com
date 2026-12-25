import { getProject, types, type IProjectConfig } from '@theatre/core';
import { HERO_X } from './framing';
import { REST } from './store';

/**
 * The film's timeline, played by Theatre.js. Positions are seconds on the
 * timeline; scrolling moves the playhead.
 *
 * To change a move by hand, open the site in development with `?studio`,
 * drag the keyframes, export the state and copy the values back here.
 *
 * World units: 1 = 10 cm. The desk top is y = 0.
 */
export const LENGTH = 95.8;

/** Moments that code outside the timeline needs to know about. */
export const beats = {
  /** the camera starts toward the display */
  push: 6.6,
  /** the windows on the display come loose */
  loose: 8.4,
  /** inside the display: the flight begins and ends here */
  fly: 9.3,
  land: 51.4,
  /** out in space, between the two passes through the window */
  space: 82,
  back: 89.8,
  /** the last of the water is gone */
  dry: 66.6,
  /** the camera is home; the plain sections pass over it */
  rest: REST,
};

/** A key marked `true` is passed without slowing down; the others are stops. */
type Key = [at: number, value: number, through?: true];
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
      [53.8, 0.2],
      [55.3, 2.4],
      [57, 0.7],
      [63, 0.3],
      [64.8, 1.8],
      [66.4, 0],
      [68.4, 0],
      [71.8, 0.1],
      [73.2, 0.1],
      [76, 0.1],
      [77.6, 5.6],
      [79.6, 6.3],
      [80.8, 10],
      [82, 15.5],
      [89.8, 15.5],
      [91.1, 6],
      [92.3, 0],
      [93.2, 0],
      [95.8, 0],
    ],
    '["position","y"]': [
      [0, 1.95],
      [1, 1.95],
      [2.9, 3.6],
      [5, 6.2],
      [6.6, 5.9],
      [53.8, 5.9],
      [55.3, 6.4],
      [56.8, 4.3],
      [63, 4.5],
      [64.8, 6.4],
      [66.4, 6.0],
      [68.4, 3.3],
      [71.8, 3.0],
      [73.2, 2.9],
      [76, 3.0],
      [77.6, 3.6],
      [79.6, 3.2],
      [80.8, 6.4],
      [82, 9],
      [89.8, 9],
      [91.1, 8.2],
      [92.3, 9.6],
      [93.2, 9.6],
      [95.8, 6.4],
    ],
    '["position","z"]': [
      [0, 4.91],
      [1, 4.7],
      [2.9, 11.5],
      [5, 21.6],
      [6.6, 20.8],
      [53.8, 20.8],
      [55.3, 32],
      [57, 22.6],
      [63, 22.4],
      [64.8, 30],
      [66.4, 21.4],
      [68.4, 14],
      [71.8, 12.6],
      [73.2, 12.4],
      [76, 11.6],
      [77.6, 11.4],
      [79.6, 10.8],
      [80.8, -16],
      [82, -59],
      [89.8, -59],
      [91.1, 4],
      [92.3, 14.2],
      [93.2, 14.2],
      [95.8, 21],
    ],
    '["target","x"]': [
      [0, HERO_X],
      [1, HERO_X],
      [2.9, 4.1],
      [5, 0.5],
      [53.8, 0.5],
      [55.3, 2.4],
      [57, 0.5],
      [63, 0.5],
      [64.8, 1.8],
      [66.4, 0.5],
      [68.4, 0],
      [71.8, 0],
      [73.2, 0],
      [76, 0],
      [77.6, 6.5],
      [79.6, 6.5],
      [80.8, 15.5],
      [82, 15.5],
      [89.8, 15.5],
      [91.1, 9.5],
      [92.3, 0],
      [93.2, 0],
      [95.8, 0],
    ],
    '["target","y"]': [
      [0, 1.95],
      [1, 1.95],
      [2.9, 2.0],
      [5, 2.72],
      [53.8, 2.72],
      [55.3, -0.4],
      [57, 3.3],
      [63, 3.3],
      [64.8, 0.2],
      [66.4, 2.72],
      [68.4, 2.9],
      [71.8, 2.7],
      [73.2, 2.6],
      [76, 2.6],
      [77.6, 2.1],
      [79.6, 2.2],
      [80.8, 9],
      [82, 9],
      [89.8, 9],
      [91.1, 7.4],
      [92.3, -0.3],
      [93.2, -0.3],
      [95.8, 2.7],
    ],
    '["target","z"]': [
      [0, -0.6],
      [1, -0.6],
      [5, -1],
      [66.4, -1],
      [68.4, 0.6],
      [71.8, 0.8],
      [73.2, 1.4],
      [76, 1.4],
      [77.6, 0.6],
      [79.6, 0.6],
      [80.8, -60],
      [82, -80],
      [89.8, -80],
      [91.1, -34],
      [92.3, 5.1],
      [93.2, 5.1],
      [95.8, -1],
    ],
    '["fov"]': [
      [0, 28],
      [1, 28],
      [5, 27],
      [66.4, 27],
    ],
    // phones glide along the desk, from his photo to the laptop
    '["sweep"]': [
      [0, 0],
      [1, 0],
      [3.1, 0.6],
      [5, 3.9],
      [6.8, -3.9],
      [8.2, 0],
      [53.8, 0],
      [55.4, 1.6],
      [63, 1.6],
      [66, 0],
    ],
    // tilt of the horizon, in degrees
    '["roll"]': [
      [0, 0],
      [1, 0],
      [2.7, -3.2],
      [5, 0],
      [55.8, 0],
      [57, 2.2],
      [59.4, -1.6],
      [63, 0],
    ],
    // 1 = the display fills the picture exactly
    '["enter"]': [
      [0, 0],
      [6.6, 0],
      [8.5, 1],
      [51.4, 1],
      [53.8, 0],
    ],
    // which side the subject stands on (wide), or that it stands low (tall)
    '["shift"]': [
      [0, 0],
      [66.8, 0],
      [68.2, 1],
      [76.2, 1],
      [77.6, -1],
      [79.8, -1],
      [80.6, 0],
      [90, 0],
      [91.7, 1],
      [93.2, 1],
      [94.4, 0],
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
      [51.8, 0],
      [53.8, 0.62],
      [66.4, 0.62],
    ],
    '["fringe"]': [
      [0, 0.55],
      [1.1, 0.6],
      [2.8, 1],
      [5, 0.4],
      [7, 0.4],
      [8.4, 0.35],
      [10.6, 1],
      [12.6, 0.4],
      [36.2, 0.4],
      [37.4, 1],
      [38.8, 0.4],
      [53.4, 0.4],
      [57, 0.8],
      [63, 0.8],
      [65.4, 0.4],
    ],
    '["exposure"]': [
      [0, 1],
      [2.8, 0.92],
      [5, 1],
      [66.4, 1],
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
      [2, 1],
    ],
    // the pane in front of him leaves the picture
    '["settle"]': [
      [0, 0],
      [0.35, 0],
      [1.7, 1],
    ],
    '["frame"]': [
      [0, 0],
      [1, 0],
      [2.5, 1],
    ],
    // the rest of the desk drifting in and landing
    '["arrive"]': [
      [0, 0],
      [1.5, 0],
      [5.3, 1],
    ],
    // the hall starts at night; the light theme brings the day, and it is
    // night again at 3 am
    '["day"]': [
      [0, 0],
      [1.3, 0],
      [4.4, 1],
      [66.8, 1],
      [68, 0],
      [71.9, 0],
      [73.2, 1],
    ],
  },
  // The camera's own path inside the display. y = 0 is the ground there.
  Flight: {
    '["position","x"]': [
      [9.3, 0],
      [12.3, 0],
      [16.2, -3.4],
      [18.2, -0.6],
      [19.4, 3.4],
      [21.4, 0.6],
      [22.6, -3.4],
      [24.8, -0.4],
      [26, 3.4],
      [28, 0.4],
      [29.2, -3.4],
      [32.8, -1.4],
      [34, 0],
      [35.2, 0.6],
      [36.4, 3],
      [37.2, 2],
      [38.2, -1.6],
      [40.6, 1.4],
      [41.6, 0],
      [42.9, 0],
      [43.6, -2.4],
      [48.6, 3.2],
      [50, 0],
      [51.4, 0],
    ],
    '["position","y"]': [
      // out of the tunnel and down to the first stop in one glide
      [9.3, 34],
      [11.6, 34.4],
      [16.2, 6.6],
      [18.2, 5.2],
      [19.4, 6.4],
      [21.4, 5.0],
      [22.6, 5.8],
      [24.8, 4.4],
      [26, 6.4],
      [28, 5.2],
      [29.2, 5.6],
      [32.8, 5.2],
      [34, 15],
      [35.2, 13.6],
      [36.4, 34],
      [37.2, 33],
      [38.2, 5.8],
      [40.6, 5.0],
      [41.6, 7.6],
      [42.9, 7.8],
      [43.6, 6.0],
      [48.6, 5.0],
      [50, 17],
      [51.4, 9],
    ],
    '["position","z"]': [
      [9.3, 64],
      [12.3, 3, true],
      [16.2, -17.5],
      [18.2, -18.6],
      [19.4, -45.5],
      [21.4, -46.6],
      [22.6, -73.5],
      [24.8, -74.8],
      [26, -101.5],
      [28, -102.6],
      [29.2, -131.5],
      [32.8, -132.6],
      [34, -164],
      [35.2, -165.4],
      [36.4, -154],
      [37.2, -155],
      [38.2, -167],
      [40.6, -167.6],
      [41.6, -162.5],
      [42.9, -164.5],
      [43.6, -166.6],
      [48.6, -167.8],
      [50, -184],
      [51.4, -253],
    ],
    '["target","x"]': [
      [9.3, 0],
      [12.3, 0],
      [16.2, 11],
      [18.2, 11],
      [19.4, -11],
      [21.4, -11],
      [22.6, 11],
      [24.8, 11],
      [26, -11],
      [28, -11],
      [29.2, 11],
      [32.8, 11],
      [34, 0],
      [35.2, 0],
      [36.4, 0],
      [37.2, 0],
      [38.2, 0],
      [40.6, 0],
      [41.6, 0],
      [42.9, 0],
      [43.6, 0],
      [48.6, 0],
      [50, 0],
      [51.4, 0],
    ],
    '["target","y"]': [
      [9.3, 34],
      [12.3, 22, true],
      [14.2, 6, true],
      [16.2, 3.6],
      [18.2, 3.6],
      [19.4, 3.5],
      [21.4, 3.5],
      [22.6, 3.0],
      [24.8, 2.7],
      [26, 4.2],
      [28, 4.2],
      [29.2, 4.4],
      [32.8, 4.4],
      [34, 2.4],
      [35.2, 2.4],
      [36.4, 0],
      [37.2, 0],
      [38.2, 4.7],
      [40.6, 4.7],
      [41.6, 6],
      [42.9, 6],
      [43.6, 4.8],
      [48.6, 4.8],
      [50, 8.4],
      [51.4, 9],
    ],
    '["target","z"]': [
      [9.3, -20],
      [12.3, -60],
      [16.2, -34],
      [18.2, -34],
      [19.4, -62],
      [21.4, -62],
      [22.6, -90],
      [24.8, -90],
      [26, -118],
      [28, -118],
      [29.2, -148],
      [32.8, -148],
      [34, -190],
      [35.2, -190],
      [36.4, -194],
      [37.2, -194],
      [38.2, -190],
      [40.6, -190],
      [41.6, -190],
      [42.9, -190],
      [43.6, -190],
      [48.6, -190],
      [50, -250],
      [51.4, -290],
    ],
    // which side the subject stands on: 1 right, -1 left
    '["shift"]': [
      [9.3, 0],
      [13, 0],
      [16.2, 1],
      [18.2, 1],
      [19.4, -1],
      [21.4, -1],
      [22.6, 1],
      [24.8, 1],
      [26, -1],
      [28, -1],
      [29.2, 1],
      [32.8, 1],
      [34, 0],
      [35.2, 0],
      [36.4, 0],
      [37.2, 0],
      [38.2, 1],
      [40.6, 1],
      [41.6, 0],
      [42.9, 0],
      [43.6, 1],
      [48.6, 1],
      [50, 0],
      [51.4, 0],
    ],
    '["fov"]': [
      [9.3, 52],
      [12.3, 58],
      [16.2, 40],
      [18.2, 38],
      [19.4, 40],
      [21.4, 38],
      [22.6, 40],
      [24.8, 37],
      [26, 40],
      [28, 38],
      [29.2, 40],
      [32.8, 38],
      [34, 44],
      [35.2, 44],
      [36.4, 46],
      [37.2, 46],
      [38.2, 40],
      [40.6, 40],
      [41.6, 46],
      [42.9, 46],
      [43.6, 40],
      [48.6, 39],
      [50, 48],
      [51.4, 54],
    ],
    // lean into the turns, in degrees
    '["roll"]': [
      [9.3, 0],
      [10.6, 9],
      [12.3, 0],
      [14.5, 4],
      [16.2, 0],
      [18.2, 0],
      [18.8, -6],
      [19.4, 0],
      [21.4, 0],
      [22, 6],
      [22.6, 0],
      [24.8, 0],
      [25.4, -6],
      [26, 0],
      [28, 0],
      [28.6, 6],
      [29.2, 0],
      [48.6, 0],
      [50, -4],
      [51.2, 0],
    ],
    // the hurried app rolls along the route ahead of the camera
    '["app"]': [
      [9.3, -26],
      [14.7, -30],
      [16.2, -50],
      [18.2, -54],
      [19.4, -78],
      [21.4, -82],
      [22.6, -106],
      [24.8, -110],
      [26, -134],
      [28, -138],
      [29.2, -164],
      [32.8, -170],
      [34, -190],
    ],
  },
  // Out through the hall's window: the camera's path in space. The sun is
  // at 0, 0, 0 and the Earth at 22, 0, 0.
  Space: {
    '["position","x"]': [
      [82, 4],
      [83.3, 12],
      [84, 14],
      [85.6, 18.4],
      [88, 18.9],
      [89.8, 4],
    ],
    '["position","y"]': [
      [82, 96],
      [83.3, 44],
      [84, 38],
      [85.6, 1.9],
      [88, 1.7],
      [89.8, 96],
    ],
    '["position","z"]': [
      [82, 210],
      [83.3, 84],
      [84, 76],
      [85.6, 4.8],
      [88, 5.1],
      [89.8, 210],
    ],
    '["target","x"]': [
      [82, 4],
      [83.3, 9],
      [84, 12],
      [85.6, 22],
      [88, 22],
      [89.8, 4],
    ],
    '["target","y"]': [
      [82, 0],
      [83.3, 0],
      [84, 0],
      [85.6, 0],
      [88, 0],
      [89.8, 0],
    ],
    '["target","z"]': [
      [82, 0],
      [83.3, 0],
      [84, 0],
      [85.6, 0],
      [88, 0],
      [89.8, 0],
    ],
    '["shift"]': [
      [82, 0],
      [83.3, 0],
      [84, 0],
      [85.6, 1],
      [88, 1],
      [89.8, 0],
    ],
    '["fov"]': [
      [82, 38],
      [83.3, 38],
      [84, 38],
      [85.6, 30],
      [88, 30],
      [89.8, 38],
    ],
  },
  Inside: {
    // the wallpaper gives way to open space, and comes back at the end
    '["cover"]': [
      [0, 0],
      [8.5, 0],
      [9.3, 1],
      [51.4, 1],
      [52.1, 0],
    ],
    // drifting glass and dust: out of sight while the scenes change over
    '["air"]': [
      [0, 1],
      [6.8, 1],
      [8.3, 0],
      [52.4, 0],
      [53.8, 1],
    ],
    // the windows are back on the display
    '["home"]': [
      [0, 1],
      [52.8, 0],
      [54.2, 1],
    ],
  },
  Water: {
    '["level"]': [
      [0, -7.7],
      [53.4, -7.7],
      [54.8, -4.4],
      [57.3, 6.6],
      [62.8, 6.6],
      [65.2, -4.6],
      [66.4, -7.7],
    ],
    '["wet"]': [
      [0, 0],
      [52.6, 0],
      [53.8, 1],
      [65.8, 1],
      [66.8, 0],
    ],
    '["float"]': [
      [0, 0],
      [55.2, 0],
      [57.8, 1],
      [62.6, 1],
      [64.8, 0],
    ],
  },
};

/** Tracks that follow the scroll evenly: the progress of each scene. */
const even: Tracks = {
  Scenes: {
    '["looks"]': [
      [28.7, 0],
      [33.6, 1],
    ],
    '["hurry"]': [
      [37.4, 0],
      [42, 1],
    ],
    '["built"]': [
      [42.9, 0],
      [48.6, 1],
    ],
    '["projects"]': [
      [56.6, 0],
      [63.6, 1],
    ],
  },
};

let n = 0;
const id = () => `k${(n++).toString(36).padStart(4, '0')}`;

type Handles = [number, number, number, number];
/** Handles that carry the speed through a key, without overshooting it. */
function pass(a: Key, b: Key, c: Key): Handles {
  const before = (b[1] - a[1]) / (b[0] - a[0]);
  const after = (c[1] - b[1]) / (c[0] - b[0]);
  const speed =
    before * after > 0 ? (2 * before * after) / (before + after) : 0;
  return [
    2 / 3,
    before ? 1 - speed / before / 3 : 1,
    1 / 3,
    after ? speed / after / 3 : 0,
  ];
}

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
        keyframes: keys.map(([position, value, through], i) => ({
          id: id(),
          position,
          connectedRight: true,
          handles: through
            ? pass(keys[i - 1]!, keys[i]!, keys[i + 1]!)
            : ([...handles] as Handles),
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
    revisionHistory: ['part4'],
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
  shift: types.number(0, { range: [-1, 1] }),
  enter: mix(0),
});
export const flightTrack = sheet.object('Flight', {
  position: xyz(0, 34, 64),
  target: xyz(0, 34, -20),
  shift: types.number(0, { range: [-1, 1] }),
  fov: types.number(50, { range: [10, 100] }),
  roll: types.number(0, { range: [-30, 30] }),
  app: types.number(-26, { range: [-200, 0] }),
});
export const spaceTrack = sheet.object('Space', {
  position: xyz(4, 96, 210),
  target: xyz(4, 0, 0),
  shift: types.number(0, { range: [-1, 1] }),
  fov: types.number(38, { range: [10, 80] }),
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
  looks: mix(0),
  hurry: mix(0),
  built: mix(0),
  projects: mix(0),
});
