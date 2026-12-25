import { create } from 'zustand';
import { progressAt } from './pace';

/** Scroll state of the film. Read every frame, never in React. */
export const film = {
  /** the second of the film that the scroll asks for */
  second: 0,
  /** the page has reached the dark ending below the film */
  ended: false,
  /** set after a jump: the camera goes there at once, without its lag */
  jump: false,
  /** how fast the visitor is moving through it; bends the lens */
  velocity: 0,
  /** where the film is, after the camera's lag */
  time: 0,
  /** height of the water */
  level: -7.7,
  /** out in space: the hall is not drawn */
  space: false,
  /** inside the display: distance to what the camera looks at, else 0 */
  focus: 0,
  /** how deep the sharp part of the picture is around that distance */
  range: 12,
};

/** How far the page has loaded, for the splash screen. */
interface Loading {
  ready: boolean;
  failed: boolean;
  set: (part: Partial<Loading>) => void;
}
export const useLoading = create<Loading>((set) => ({
  ready: false,
  failed: false,
  set: (part) => set(part),
}));

/** Where on the page a second of the film is, in pixels from the top. */
export function placeOf(second: number) {
  const el = document.querySelector<HTMLElement>('[data-track]');
  if (!el) return 0;
  const { top, height } = el.getBoundingClientRect();
  return scrollY + top + progressAt(second) * (height - innerHeight);
}
/** The second at which the camera is home and the plain sections begin.
 *  The same as `beats.rest` in the timeline, kept here so that pages without
 *  the film don't have to load it. */
export const REST = 93.8;
