'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import car from '@/assets/car-v1-forged.webp';
import parts from '@/content/car.json';

const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

/** The real render and the real part outlines from the product. */
export function Car() {
  const [on, setOn] = useState<string[]>(['1016.581.14']);
  const [hot, setHot] = useState<string | null>(null);
  const total = parts
    .filter((p) => on.includes(p.id))
    .reduce((s, p) => s + p.price, 0);
  const out = useRef<HTMLParagraphElement>(null);
  const shown = useRef(total);

  useEffect(() => {
    const el = out.current;
    if (!el) return;
    const from = shown.current;
    const start = performance.now();
    const long = matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 1
      : 500;
    let raf = requestAnimationFrame(function step(now) {
      const t = Math.min(1, Math.max(0, now - start) / long);
      shown.current = from + (total - from) * (1 - (1 - t) ** 3);
      el.textContent = usd(shown.current);
      if (t < 1) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [total]);

  const flip = (id: string) =>
    setOn((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));

  return (
    <div>
      <div className="car">
        <Image
          src={car}
          alt="White Lamborghini Huracan LP580 with the chosen carbon parts fitted"
          sizes="(max-width: 1320px) 100vw, 1320px"
        />
        <svg viewBox="0 0 1000 492" aria-hidden="true">
          {parts.map((p) => (
            <polygon
              key={p.id}
              points={p.shape}
              className={`${on.includes(p.id) ? 'fit' : ''}${hot === p.id ? ' hot' : ''}`}
              onClick={() => flip(p.id)}
            />
          ))}
        </svg>
      </div>
      <div className="shopbar">
        <div className="parts" role="group" aria-label="Carbon parts">
          {parts.map((p) => (
            <button
              key={p.id}
              className="btn"
              aria-pressed={on.includes(p.id)}
              onClick={() => flip(p.id)}
              onMouseEnter={() => setHot(p.id)}
              onMouseLeave={() => setHot(null)}
            >
              {p.name}
              <span className="num">{usd(p.price)}</span>
            </button>
          ))}
        </div>
        <div>
          <p className="total num" ref={out} aria-hidden="true">
            {usd(9130)}
          </p>
          <p className="sr" aria-live="polite">
            Total {usd(total)}
          </p>
        </div>
      </div>
    </div>
  );
}
