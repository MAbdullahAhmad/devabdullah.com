'use client';

import { useTheme } from 'next-themes';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import portrait from '@/assets/portrait.webp';
import { Button } from '@/components/ui/button';
import { film, useLoading } from '@/film/store';
import { cn } from '@/lib/cn';
import { useMedia, useMounted } from '@/lib/media';

const Stage = dynamic(() => import('@/film/Stage'), { ssr: false });

const LABELS = [
  { spot: 'display', href: '/work', text: 'Projects' },
  { spot: 'laptop', href: '/work/eigendots', text: 'EigenDots' },
  { spot: 'frame', href: '/about', text: 'About me' },
  { spot: 'tablet', href: '/work/1016-visualizer', text: '1016 Visualizer' },
  { spot: 'phone', href: '/work/htask', text: 'HTask' },
] as const;

function canDraw() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

const step = (a: number, b: number, x: number) =>
  Math.min(1, Math.max(0, (x - a) / (b - a)));

/** The opening film: him behind glass, then the desk around his photo. */
export function Film() {
  const root = useRef<HTMLElement>(null);
  const { resolvedTheme } = useTheme();
  const still = useMedia('(prefers-reduced-motion: reduce)');
  const mounted = useMounted();
  const { ready, failed, set } = useLoading();
  const [part, setPart] = useState<'hero' | 'moving' | 'desk'>('hero');

  useEffect(() => {
    if (!canDraw()) set({ failed: true, ready: true });
    return () => set({ ready: false, failed: false });
  }, [set]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const update = () => {
      const { top, height } = el.getBoundingClientRect();
      const p = still ? 0 : step(0, height - innerHeight, -top);
      film.progress = p;
      el.style.setProperty('--hero', String(1 - step(0.02, 0.1, p)));
      el.style.setProperty(
        '--desk',
        String(step(0.55, 0.61, p) * (1 - step(0.8, 0.87, p))),
      );
      setPart(p < 0.09 ? 'hero' : p > 0.56 && p < 0.86 ? 'desk' : 'moving');
    };
    update();
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    return () => {
      removeEventListener('scroll', update);
      removeEventListener('resize', update);
    };
  }, [still]);

  const drawn = ready && !failed;
  const tall = !still && !failed;
  return (
    <section
      ref={root}
      data-film
      className={cn('relative', tall ? 'h-[400svh] md:h-[480svh]' : 'h-svh')}
      style={{ '--hero': 1, '--desk': 0 } as React.CSSProperties}
    >
      <div className="sticky top-0 h-svh min-h-[560px] overflow-hidden">
        {mounted && !failed && (
          <Stage
            theme={resolvedTheme === 'light' ? 'light' : 'dark'}
            still={still}
          />
        )}
        {failed && (
          <Image
            src={portrait}
            alt=""
            priority
            sizes="(max-width: 760px) 90vw, 50vw"
            className="absolute right-0 bottom-0 h-[62%] w-auto object-contain md:right-[4vw] md:h-[86%]"
          />
        )}

        {/* The 3D scene draws the same words; this copy is for readers and
            for browsers that can't draw it. */}
        <h1
          className={cn(
            'pointer-events-none absolute top-[14svh] left-[var(--pad)] max-w-[8ch] md:top-[24svh]',
            drawn && 'opacity-0',
          )}
        >
          The demo is the easy part.
        </h1>

        <div
          className="absolute inset-x-0 bottom-0 px-[var(--pad)] pb-[max(28px,5svh)]"
          style={{ opacity: 'var(--hero)' }}
          inert={part !== 'hero'}
        >
          <div className="hero-card max-w-[26.5rem] md:max-w-[min(26.5rem,34vw)]">
            <p className="lead font-[560]">
              I build software that keeps working.
            </p>
            <p className="text-ink/85 mt-2 max-md:text-[.95rem]">
              I’m Abdullah Ahmad, a senior AI and full-stack engineer in Lahore.{' '}
              <span className="max-md:hidden">
                I design it, write it and look after it once people depend on
                it.
              </span>
            </p>
            <div className="row mt-5">
              <Button asChild kind="main" className="max-md:min-h-11">
                <Link href="/work">See projects</Link>
              </Button>
              <Button asChild className="max-md:min-h-11">
                <Link href="/contact">Contact me</Link>
              </Button>
            </div>
          </div>
        </div>

        {tall && (
          <div
            className="absolute inset-0"
            style={{
              opacity: 'var(--desk)',
              visibility: part === 'desk' ? 'visible' : 'hidden',
            }}
          >
            {LABELS.map(({ spot, href, text }) => (
              <Link
                key={spot}
                href={href}
                data-spot={spot}
                className="glass glass-solid absolute top-0 left-0 hidden rounded-full px-4 py-2 text-[.88rem] font-[580] whitespace-nowrap hover:text-accent-ink md:block"
              >
                {text}
              </Link>
            ))}
            <div className="glass absolute inset-x-[var(--pad)] top-[96px] max-w-[21rem] rounded-[28px] p-6 md:right-auto md:p-7">
              <h2 className="text-[clamp(1.8rem,2.7vw,2.6rem)]">
                This is my desk.
              </h2>
              <p className="md:max-[1200px]:hidden text-ink/85 mt-3">
                Everything on these screens is a product I worked on, shown with
                sample data.
                <span className="max-md:hidden"> Pick one to open it.</span>
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
