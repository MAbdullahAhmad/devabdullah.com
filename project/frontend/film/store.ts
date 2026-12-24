import { create } from 'zustand';

/** Scroll state of the film. Read every frame, never in React. */
export const film = {
  /** 0 to 1 through the film */
  progress: 0,
  /** how fast the visitor is moving through it; bends the lens */
  velocity: 0,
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
