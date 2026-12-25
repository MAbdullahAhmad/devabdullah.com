'use client';

import { useMemo, type Ref } from 'react';
import { CanvasTexture, SRGBColorSpace, type Mesh } from 'three';
import { Sheet } from './Sheet';

const SANS = '"Instrument Sans Variable", "Helvetica Neue", Arial, sans-serif';

/** A small label standing in the scene, as wide as its words need. */
export function Tag({
  ref,
  text,
  color = '#ffffff',
  ink = '#0a0c38',
  h = 0.8,
}: {
  ref?: Ref<Mesh>;
  text: string;
  color?: string;
  ink?: string;
  h?: number;
}) {
  const { map, aspect } = useMemo(() => {
    const c = document.createElement('canvas');
    const x = c.getContext('2d')!;
    const font = `620 64px ${SANS}`;
    x.font = font;
    c.width = Math.ceil(x.measureText(text).width + 84);
    c.height = 116;
    x.fillStyle = color;
    x.fillRect(0, 0, c.width, c.height);
    x.font = font;
    x.fillStyle = ink;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(text, c.width / 2, 62);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return { map: t, aspect: c.width / c.height };
  }, [text, color, ink]);
  return (
    <Sheet
      ref={ref}
      map={map}
      w={h * aspect}
      h={h}
      radius={h * 0.3}
      order={7}
    />
  );
}
