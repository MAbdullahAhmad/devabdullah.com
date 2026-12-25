'use client';

import { getImageProps } from 'next/image';
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import type { Still } from '@/content/stills';

/** One scene in two shapes: wide for desktops, tall for phones. */
export function Scene({
  still,
  first,
  wideOnly,
  sizes = '100vw',
}: {
  still: Still;
  /** Set for the picture at the top of a page, so it loads right away. */
  first?: boolean;
  /** Use the wide picture on phones too. */
  wideOnly?: boolean;
  sizes?: string;
}) {
  const props = (src: Still['wide']) =>
    getImageProps({ src, alt: '', sizes, quality: 75 }).props;
  const wide = props(still.wide);
  const { srcSet, ...tall } = props(wideOnly ? still.wide : still.tall);
  return (
    <picture>
      <source
        media="(min-aspect-ratio: 1/1)"
        srcSet={wide.srcSet}
        sizes={sizes}
      />
      <img
        {...tall}
        srcSet={srcSet}
        alt=""
        loading={first ? 'eager' : 'lazy'}
        fetchPriority={first ? 'high' : undefined}
        style={
          {
            objectPosition: still.at,
            '--lift': `-${(!wideOnly && still.lift) || 0}%`,
          } as CSSProperties
        }
      />
    </picture>
  );
}

/**
 * The top of a page: a scene from the film with the title on it. The scene
 * stays in place while `<Over>` slides up. It is dark in both themes.
 */
export function Cover({
  still,
  children,
  rest,
}: {
  still: Still;
  children: ReactNode;
  /** Set when nothing slides over it. */
  rest?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // The menu is dark while it lies on the picture.
  useEffect(() => {
    const el = ref.current;
    if (!el || rest) return;
    const look = () => {
      const next = el.nextElementSibling?.getBoundingClientRect().top ?? 0;
      el.toggleAttribute('data-past', next < 48);
    };
    look();
    addEventListener('scroll', look, { passive: true });
    return () => removeEventListener('scroll', look);
  }, [rest]);
  return (
    <header
      ref={ref}
      className={`cover night${rest ? ' cover-still' : ''}`}
      data-side={still.side}
    >
      <div className="cover-pic" aria-hidden="true">
        <Scene still={still} first />
      </div>
      <div className="wrap cover-in">
        <div>{children}</div>
      </div>
    </header>
  );
}

export const Over = ({ children }: { children: ReactNode }) => (
  <div className="over">{children}</div>
);
