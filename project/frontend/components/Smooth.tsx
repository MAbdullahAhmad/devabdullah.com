'use client';

import type Lenis from 'lenis';
import { useEffect } from 'react';

/** Smooth wheel scrolling on desktop. Off for touch and reduced motion. */
export function Smooth() {
  useEffect(() => {
    if (
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      matchMedia('(pointer: coarse)').matches
    )
      return;
    let on = true;
    let lenis: Lenis | undefined;
    void import('lenis').then(({ default: Scroll }) => {
      if (on) lenis = new Scroll({ lerp: 0.14, anchors: true, autoRaf: true });
    });
    return () => {
      on = false;
      lenis?.destroy();
    };
  }, []);
  return null;
}
