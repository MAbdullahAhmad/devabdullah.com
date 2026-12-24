'use client';

import { useSyncExternalStore } from 'react';

/** Reads a media query. Returns `false` while rendering on the server. */
export function useMedia(query: string) {
  return useSyncExternalStore(
    (change) => {
      const m = matchMedia(query);
      m.addEventListener('change', change);
      return () => m.removeEventListener('change', change);
    },
    () => matchMedia(query).matches,
    () => false,
  );
}
const never = () => () => {};
/** `false` on the server and during the first render, then `true`. */
export const useMounted = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
