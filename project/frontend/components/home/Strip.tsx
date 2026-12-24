'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { projects } from '@/content/work';

const PICK = [
  'CarrierScout',
  'EigenDots',
  'HTask / EntaAI',
  '1016 Visualizer',
  'EigenPipe',
  'A2 Properties',
  'HMC Holding',
  'Ryft configurator',
];

/**
 * A row of projects that glides while the mouse is over it: toward the side
 * the mouse is on. On touch screens it is an ordinary swipeable row.
 */
export function Strip() {
  const row = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = row.current;
    if (!el || !matchMedia('(hover: hover) and (pointer: fine)').matches)
      return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) return;
    let want = 0;
    let speed = 0;
    let at = 0;
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      speed += (want - speed) * Math.min(1, dt * 5);
      at = Math.max(
        0,
        Math.min(el.scrollWidth - el.clientWidth, at + speed * dt),
      );
      el.scrollLeft = at;
      raf = Math.abs(speed) > 1 || want ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      const x = ((e.clientX - b.left) / b.width) * 2 - 1;
      // A calm middle, so a card can be clicked without chasing it.
      const pull = Math.max(0, Math.abs(x) - 0.25) / 0.75;
      want = Math.sign(x) * pull * 760;
      if (!raf && want) {
        at = el.scrollLeft;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const stop = () => {
      want = 0;
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', stop);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', stop);
      cancelAnimationFrame(raf);
    };
  }, []);

  const list = PICK.map((n) => projects.find((p) => p.name === n)).filter(
    (p) => !!p?.img,
  );
  return (
    <ul
      ref={row}
      className="mt-12 flex gap-5 overflow-x-auto px-[var(--pad)] pb-8 [scrollbar-width:none]"
    >
      {list.map((p) => {
        const card = (
          <>
            <div className="aspect-[16/10.5] overflow-hidden rounded-[22px]">
              <Image
                src={p!.img!}
                alt=""
                sizes="(max-width: 760px) 80vw, 480px"
                className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                style={p!.at ? { objectPosition: p!.at } : undefined}
              />
            </div>
            <div className="px-3 pt-4 pb-3">
              <h3>{p!.name}</h3>
              <p className="quiet mt-1">{p!.line}</p>
            </div>
          </>
        );
        const look =
          'glass group block h-full w-[min(80vw,470px)] rounded-[32px] p-2.5';
        return (
          <li key={p!.name} className="shrink-0">
            {p!.slug ? (
              <Link href={`/work/${p!.slug}`} className={look}>
                {card}
              </Link>
            ) : (
              <a href={p!.href} target="_blank" rel="noopener" className={look}>
                {card}
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
