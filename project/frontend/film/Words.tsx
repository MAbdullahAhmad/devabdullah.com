'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CanvasTexture,
  LinearMipmapLinearFilter,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
} from 'three';
import { heroPose, HERO_Z } from './framing';
import { palettes, smooth, type ThemeName } from './palette';
import { heroTrack } from './timeline';

const PX = 320; // letter size in the texture
const PAD = 0.3; // empty space around a line, in letter sizes
const TRACK = -0.022;

/** One line of the headline as a white texture, tinted by the theme. */
function draw(line: string) {
  const c = document.createElement('canvas');
  const x = c.getContext('2d')!;
  const font = `400 ${PX}px Gloock, "Times New Roman", serif`;
  x.font = font;
  x.letterSpacing = `${TRACK * PX}px`;
  const w = x.measureText(line).width / PX;
  c.width = Math.ceil((w + PAD * 2) * PX);
  c.height = Math.ceil((1 + PAD * 2) * PX);
  x.font = font;
  x.letterSpacing = `${TRACK * PX}px`;
  x.fillStyle = '#000';
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#fff';
  x.fillText(line, PAD * PX, (PAD + 0.78) * PX);
  const map = new CanvasTexture(c);
  map.anisotropy = 8;
  map.minFilter = LinearMipmapLinearFilter;
  return { map, w: w + PAD * 2, h: 1 + PAD * 2 };
}

/** The headline, set in 3D so it can sit behind his shoulder. */
export function Words({ theme }: { theme: ThemeName }) {
  const group = useRef<Group>(null);
  const size = useThree((s) => s.size);
  const { lines, fontSize, x, y } = heroPose(size.width / size.height).text;
  const [font, setFont] = useState(false);
  const text = lines.join('\n');

  useEffect(() => {
    let on = true;
    document.fonts
      .load(`${PX}px Gloock`)
      .catch(() => {})
      .finally(() => on && setFont(true));
    return () => {
      on = false;
    };
  }, []);

  const drawn = useMemo(
    () => (font ? text.split('\n').map(draw) : []),
    [font, text],
  );
  useEffect(() => () => drawn.forEach((d) => d.map.dispose()), [drawn]);

  useFrame((_, dt) => {
    const out = heroTrack.value.words;
    group.current?.children.forEach((child, i) => {
      const t = smooth(out * 1.35 - i * 0.18);
      child.position.x = child.userData.x - t * (2.2 + i * 0.7);
      child.position.z = t * 1.6;
      child.rotation.y = t * 0.7;
      child.visible = t < 0.995;
      const m = (child as Mesh).material as MeshBasicMaterial;
      m.opacity = 1 - smooth(t * 1.25);
      m.color.lerp(palettes[theme].text, 1 - Math.exp(-dt * 6));
    });
  });

  return (
    <group ref={group} position={[0, 0, HERO_Z - 0.55]}>
      {drawn.map((d, i) => {
        const w = d.w * fontSize;
        const h = d.h * fontSize;
        const cx = x - PAD * fontSize + w / 2;
        const cy = y - i * fontSize * 0.96 + (PAD + 0.78) * fontSize - h / 2;
        return (
          <mesh
            key={`${text}${i}`}
            position={[cx, cy, 0]}
            userData={{ x: cx }}
            renderOrder={2}
          >
            <planeGeometry args={[w, h]} />
            <meshBasicMaterial
              alphaMap={d.map}
              alphaToCoverage
              transparent
              alphaTest={0.03}
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </group>
  );
}
