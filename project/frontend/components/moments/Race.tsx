'use client';

import { useEffect, useRef } from 'react';

const OLD = 38.3;
const NEW = 9.0;
const SLOWER = 60;

/** Before and after one database index, slowed down so people can see it. */
export function Race() {
  const root = useRef<HTMLDivElement>(null);
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);

  const run = () => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const [bar, ms] of [
      [a.current, OLD],
      [b.current, NEW],
    ] as const)
      bar?.animate(
        { transform: ['scaleX(0)', `scaleX(${ms / OLD})`] },
        { duration: still ? 0 : ms * SLOWER, fill: 'forwards' },
      );
  };

  // Runs once by itself, when most of it is on the screen.
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        run();
      },
      { threshold: 0.6 },
    );
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root}>
      <p className="race-nums num">
        <span className="old">
          <span className="sr">Before: </span>38.3
        </span>
        <span>
          <span className="sr">After: </span>9.0<small> ms</small>
        </span>
      </p>
      <div className="lanes">
        <div className="lane">
          <span>Before</span>
          <div className="track">
            <div className="bar" ref={a} />
          </div>
          <span className="num">38.3 ms</span>
        </div>
        <div className="lane new">
          <span>With the index</span>
          <div className="track">
            <div className="bar" ref={b} />
          </div>
          <span className="num">9.0 ms</span>
        </div>
      </div>
      <div className="row" style={{ marginTop: 24, alignItems: 'center' }}>
        <button className="btn go" onClick={run}>
          Show only inspected carriers
        </button>
        <p className="small quiet" style={{ maxWidth: '34em' }}>
          Shown {SLOWER} times slower than life. Average database time for the
          same search, measured locally on production-shaped data in September
          2026.
        </p>
      </div>
    </div>
  );
}
