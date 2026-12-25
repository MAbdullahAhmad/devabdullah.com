'use client';

import { ArrowUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { film } from '@/film/store';
import { cn } from '@/lib/cn';
import { Button } from './ui/button';

/** Back to the top, once the visitor is more than a screen away from it. */
export function ToTop() {
  const [show, setShow] = useState(false);
  const veil = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const read = () => setShow(scrollY > innerHeight * 1.2);
    read();
    addEventListener('scroll', read, { passive: true });
    return () => removeEventListener('scroll', read);
  }, []);

  const go = () => {
    document
      .querySelector<HTMLElement>('header.site a')
      ?.focus({ preventScroll: true });
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const v = veil.current;
    if (calm || !v) return scrollTo({ top: 0, behavior: 'instant' });
    // Short pages scroll. On long ones that would rush everything past, so
    // the picture fades out, moves, and fades in again.
    if (scrollY < innerHeight * 4)
      return scrollTo({ top: 0, behavior: 'smooth' });
    const fade = { fill: 'forwards', easing: 'ease' } as const;
    void v
      .animate({ opacity: [0, 1] }, { ...fade, duration: 260 })
      .finished.then(() => {
        scrollTo({ top: 0, behavior: 'instant' });
        film.jump = true;
        setTimeout(
          () => v.animate({ opacity: [1, 0] }, { ...fade, duration: 420 }),
          200,
        );
      });
  };

  return (
    <>
      <div
        ref={veil}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 bg-bg opacity-0"
      />
      <div
        data-tool
        inert={!show}
        className={cn(
          'fixed right-[max(12px,calc(var(--pad)-24px))] bottom-[max(16px,2.6svh)] z-41 transition-[opacity,translate] duration-300',
          !show && 'translate-y-3 opacity-0',
        )}
      >
        <Button
          size="icon"
          onClick={go}
          aria-label="Back to the top"
          title="Back to the top"
          className="glass-solid backdrop-blur-lg"
        >
          <ArrowUp aria-hidden="true" className="size-5" />
        </Button>
      </div>
    </>
  );
}
