'use client';

import Lenis from 'lenis';
import { useEffect } from 'react';

/** Smooth wheel scrolling on desktop. Off for touch and reduced motion. */
export function Smooth() {
  useEffect(() => {
    if (
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      matchMedia('(pointer: coarse)').matches
    )
      return;
    const lenis = new Lenis({ lerp: 0.14, anchors: true, autoRaf: true });
    return () => lenis.destroy();
  }, []);
  return null;
}
