'use client';

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import Image, { type StaticImageData } from 'next/image';
import { useRef } from 'react';

/**
 * Starts close on the detail that matters, then pulls back to the whole
 * screen as the visitor scrolls.
 */
export function Pullback({
  src,
  alt,
  caption,
  focus = '50% 50%',
  from = 1.9,
  plain,
}: {
  src: StaticImageData;
  alt: string;
  caption?: string;
  focus?: string;
  from?: number;
  plain?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.95', 'center 0.55'],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [from, 1]);
  return (
    <figure>
      <div ref={ref} className={`pull${plain ? ' plain' : ''}`}>
        <motion.div
          style={{ scale: still ? 1 : scale, transformOrigin: focus }}
        >
          <Image src={src} alt={alt} sizes="100vw" />
        </motion.div>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
