'use client';

import { animate, useInView, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef } from 'react';

const OLD = 38.3;
const NEW = 9.0;
const SLOWER = 60;

/** Before and after one database index, slowed down so people can see it. */
export function Race() {
  const root = useRef<HTMLDivElement>(null);
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);
  const seen = useInView(root, { once: true, amount: 0.6 });
  const still = useReducedMotion();

  const run = useCallback(() => {
    if (!a.current || !b.current) return;
    if (still) {
      a.current.style.transform = 'scaleX(1)';
      b.current.style.transform = `scaleX(${NEW / OLD})`;
      return;
    }
    animate(
      a.current,
      { scaleX: [0, 1] },
      { duration: (OLD * SLOWER) / 1000, ease: 'linear' },
    );
    animate(
      b.current,
      { scaleX: [0, NEW / OLD] },
      { duration: (NEW * SLOWER) / 1000, ease: 'linear' },
    );
  }, [still]);

  useEffect(() => {
    if (seen) run();
  }, [seen, run]);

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
