'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { StartButton } from '@/components/start/StartButton';
import { Button } from '@/components/ui/button';
import { film, useLoading } from '@/film/store';
import { useMedia, useMounted } from '@/lib/media';
import { ending } from './ending';

const Stage = dynamic(() => import('./EndStage'), { ssr: false });

const ease = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * The end of the home page. The page above lifts away; a pencil draws one
 * quick line on a tablet, the line straightens itself, and the tablet turns
 * around to show the finished product. Then it moves up with the scroll and
 * the footer is what's left. Going back plays it backward.
 */
export function End({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [away, setAway] = useState(false);
  const still = useMedia('(prefers-reduced-motion: reduce)');
  const failed = useLoading((s) => s.failed);
  const mounted = useMounted();
  const plain = !mounted || still || failed;

  // The scene is only loaded once the visitor is a few screens away from it.
  useEffect(() => {
    const el = root.current;
    if (plain || !el) return;
    const io = new IntersectionObserver(
      ([e]) => e?.isIntersecting && setNear(true),
      {
        rootMargin: '250% 0px',
      },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [plain]);

  useEffect(() => {
    if (plain) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const el = root.current;
      if (!el) return;
      // 0 when the page above has just left
      const q = -el.getBoundingClientRect().top / innerHeight - 1;
      ending.q = Math.max(-1, q);
      const leave = Math.max(0, q - 2.35);
      if (card.current) {
        const on = ease(0.94, 1.2, q);
        card.current.style.opacity = on.toFixed(3);
        card.current.style.transform = `translateY(${((1 - on) * 40 - leave * innerHeight * 1.24).toFixed(1)}px)`;
        card.current.inert = on < 0.5 || leave > 0.5;
      }
      if (under.current)
        under.current.style.opacity = (
          0.16 +
          0.84 * ease(0.05, 0.62, leave)
        ).toFixed(3);
      setAway(leave > 0.45);
      // the menu sits on the dark footer now, in either theme
      film.ended = q > -0.07;
      if (film.ended)
        document.documentElement.toggleAttribute('data-night', true);
    };
    const ask = () => {
      raf ||= requestAnimationFrame(draw);
    };
    draw();
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    return () => {
      film.ended = false;
      removeEventListener('scroll', ask);
      removeEventListener('resize', ask);
      cancelAnimationFrame(raf);
    };
  }, [plain]);

  if (plain) return <div data-end>{children}</div>;
  return (
    <div ref={root} data-end className="end relative -mt-[100svh]">
      <div className="sticky top-0 bg-[#0d0d12]">
        <div ref={under} inert={!away}>
          {children}
        </div>
        <div className="night pointer-events-none absolute inset-x-0 top-0 h-svh overflow-clip">
          <div aria-hidden="true" className="absolute inset-0">
            {near && <Stage />}
          </div>
          <div
            ref={card}
            className="glass glass-solid pointer-events-auto absolute inset-x-[var(--pad)] bottom-[9svh] p-6 md:top-[calc(50%-10rem)] md:right-[var(--pad)] md:bottom-auto md:left-auto md:w-[min(25rem,34vw)] md:p-9"
            style={{ opacity: 0 }}
          >
            <h2 className="text-[clamp(1.9rem,3.2vw,3.2rem)]">
              Idea to production.
            </h2>
            <p className="text-ink/85 mt-3 md:mt-5">
              From a quick line on a tablet to software people use every day. On
              the screen: EigenDots, live in production.
            </p>
            <div className="row mt-5 md:mt-7">
              <Button asChild kind="main" className="min-h-11">
                <Link href="/work/eigendots">See EigenDots</Link>
              </Button>
              <StartButton tab="packages" className="min-h-11">
                Start with yours
              </StartButton>
            </div>
          </div>
        </div>
      </div>
      <div className="h-[430svh]" />
    </div>
  );
}
