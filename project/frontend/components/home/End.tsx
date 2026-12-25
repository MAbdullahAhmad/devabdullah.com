'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import pencil from '@/assets/end-pencil.webp';
import tablet from '@/assets/end-tablet.webp';
import { film, useLoading } from '@/film/store';
import { useMedia, useMounted } from '@/lib/media';

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A quick hand-drawn line on a 1000 x 640 screen: it wanders, loops once
 *  and still gets there. */
const N = 340;
const ROUGH = Array.from({ length: N + 1 }, (_, i) => {
  const t = i / N;
  const loop = smooth((t - 0.38) / 0.2);
  const a = loop * Math.PI * 2;
  const near = Math.sin(loop * Math.PI);
  return {
    x: 130 + 740 * t + Math.sin(a) * 92 * (0.4 + near) - 70 * near,
    y:
      372 +
      Math.sin(t * 15) * 34 * (1 - t * 0.4) +
      Math.sin(t * 34 + 1) * 13 -
      (1 - Math.cos(a)) * 66 +
      (t - 0.5) * -46,
  };
});
const START = ROUGH[0]!;
const STOP = ROUGH[N]!;
/** Points of the line, `k` of the way to being straight. */
const line = (k: number, upTo: number) => {
  const n = Math.max(1, Math.round(N * upTo));
  return ROUGH.slice(0, n + 1).map((p, i) => ({
    x: mix(p.x, mix(START.x, STOP.x, i / N), k),
    y: mix(p.y, 372, k),
  }));
};

/**
 * The end of the home page. The page above lifts away; a tablet and pencil
 * draw one quick line, which straightens itself. Then they move up with the
 * scroll and the footer is what's left. Going back plays it backward.
 */
export function End({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const pen = useRef<HTMLDivElement>(null);
  const rough = useRef<HTMLParagraphElement>(null);
  const clean = useRef<HTMLParagraphElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);
  const still = useMedia('(prefers-reduced-motion: reduce)');
  const failed = useLoading((s) => s.failed);
  const mounted = useMounted();
  const plain = !mounted || still || failed;

  useEffect(() => {
    if (plain) return;
    let raf = 0;
    let shown = -1;
    const draw = () => {
      raf = 0;
      const el = root.current;
      if (!el || !board.current || !path.current || !pen.current) return;
      const h = innerHeight;
      // 0 when the page above has just left; 1 when the pinned part ends
      const q = -el.getBoundingClientRect().top / h - 1;
      if (Math.abs(q - shown) < 0.0004) return;
      shown = q;
      const drawn = smooth((q + 0.3) / 0.75);
      const straight = smooth((q - 0.56) / 0.22);
      const leave = Math.max(0, q - 0.95);
      const pts = line(straight, Math.max(0.004, drawn));
      path.current.setAttribute(
        'd',
        pts
          .map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
          .join(''),
      );
      path.current.style.opacity = drawn > 0.006 ? '1' : '0';
      const tip = pts[pts.length - 1]!;
      // the pencil waits above the start, and rests beside the finished line
      const wait = 1 - smooth((q + 0.55) / 0.28);
      const rest = smooth((q - 0.46) / 0.3);
      pen.current.style.left = `${(tip.x + wait * 120 + rest * 34) / 10}%`;
      pen.current.style.top = `${(tip.y - wait * 150 + rest * 86) / 6.4}%`;
      pen.current.style.rotate = `${-52 + wait * 12 + rest * 26 + Math.sin(drawn * 40) * 2.5 * (1 - rest)}deg`;
      const rise = -leave * 112;
      const near = smooth((q + 1) / 0.9);
      board.current.style.transform = `perspective(1600px) translateY(${rise - leave * leave * 12}svh) rotateX(${mix(16, 0, near)}deg) scale(${mix(0.86, 1, near)})`;
      if (rough.current) rough.current.style.opacity = String(1 - straight);
      if (clean.current) clean.current.style.opacity = String(straight);
      if (under.current)
        under.current.style.opacity = String(mix(0.28, 1, smooth(leave / 0.6)));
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
      <div className="sticky top-0 bg-[#080a2e]">
        <div ref={under} inert={!away}>
          {children}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 grid h-svh place-items-center overflow-clip pt-16"
        >
          <div
            ref={board}
            className="relative w-[min(90vw,104svh)] will-change-transform"
          >
            <Image
              src={tablet}
              alt=""
              sizes="(max-width: 760px) 88vw, 1100px"
              className="h-auto w-full drop-shadow-[0_50px_70px_rgb(0_0_20/.6)]"
            />
            <div className="absolute inset-x-[3.25%] top-[5.2%] bottom-[4.6%] [container-type:inline-size]">
              {[
                { ref: rough, text: 'A rough idea.' },
                { ref: clean, text: 'A clear plan.' },
              ].map(({ ref, text }) => (
                <p
                  key={text}
                  ref={ref}
                  className="absolute inset-x-0 top-[13%] text-center font-display text-[8cqw] leading-none tracking-[-.02em] text-[#0a0c38]"
                >
                  {text}
                </p>
              ))}
              <svg
                viewBox="0 0 1000 640"
                preserveAspectRatio="none"
                className="absolute inset-0 size-full"
              >
                <path
                  ref={path}
                  fill="none"
                  stroke="#2f43ea"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div
                ref={pen}
                className="absolute w-[56%] origin-left"
                style={{ translate: '0 -50%' }}
              >
                <Image
                  src={pencil}
                  alt=""
                  sizes="(max-width: 760px) 50vw, 640px"
                  className="h-auto w-full drop-shadow-[14px_30px_16px_rgb(10_12_56/.38)]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="h-[300svh]" />
    </div>
  );
}
