'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { profile } from '@/content/profile';
import { useLoading } from '@/film/store';

let seen = false;

/** The name's box, in em of the name. */
const W = 7.8;
const H = 1.3;

interface Shard {
  /** corners, in em from the top left of the name's box */
  points: [number, number][];
  /** where it waits before it flies into the name */
  from: CSSProperties;
}

const round = (n: number, d = 2) => Number(n.toFixed(d));

/** Cuts the name into triangles and scatters them. Always the same, so the
 *  server and the browser agree. */
function cut(cols: number): Shard[] {
  let seed = 71;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rows = 2;
  const at = Array.from({ length: rows + 1 }, (_, y) =>
    Array.from({ length: cols + 1 }, (_, x): [number, number] => {
      const inX = x > 0 && x < cols;
      const inY = y > 0 && y < rows;
      return [
        round((W * (x + (inX ? (next() - 0.5) * 0.7 : 0))) / cols),
        round((H * (y + (inY ? (next() - 0.5) * 0.6 : 0))) / rows),
      ];
    }),
  );
  const list: Shard[] = [];
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const [a, b, c, d] = [
        at[y]![x]!,
        at[y]![x + 1]!,
        at[y + 1]![x + 1]!,
        at[y + 1]![x]!,
      ];
      const pair =
        next() > 0.5
          ? [
              [a, b, c],
              [a, c, d],
            ]
          : [
              [a, b, d],
              [b, c, d],
            ];
      for (const points of pair) {
        const mx = (points[0]![0] + points[1]![0] + points[2]![0]) / 3 / W;
        const side = mx - 0.5;
        const turn = (n: number) => `${Math.round((next() - 0.5) * n)}deg`;
        list.push({
          points: points as [number, number][],
          from: {
            '--x': `${round(side * 46 + (next() - 0.5) * 30, 1)}vw`,
            '--y': `${round((next() - 0.5) * 84, 1)}vh`,
            '--z': `${Math.round(next() * 760 - 460)}px`,
            '--rx': turn(420),
            '--ry': turn(420),
            '--rz': turn(300),
            '--d': `${round(next() * 0.32 + Math.abs(side) * 0.3)}s`,
            '--at': round(mx, 3),
          } as CSSProperties,
        });
      }
    }
  return list;
}
const SHARDS = cut(9);

/** Each piece carries its own part of the name behind a triangle. */
function Piece({ points, from }: Shard) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  const w = Math.max(...xs) - x;
  const h = Math.max(...ys) - y;
  // a hair larger than the triangle, so no seam shows between two pieces
  const mx = (xs[0]! + xs[1]! + xs[2]!) / 3;
  const my = (ys[0]! + ys[1]! + ys[2]!) / 3;
  const clip = (k: number) =>
    `polygon(${points
      .map(([px, py]) => {
        const cx = ((mx + (px - mx) * k - x) / w) * 100;
        const cy = ((my + (py - my) * k - y) / h) * 100;
        return `${round(cx)}% ${round(cy)}%`;
      })
      .join(',')})`;
  return (
    <span
      className="shard"
      style={{
        ...from,
        left: `${round(x)}em`,
        top: `${round(y)}em`,
        width: `${round(w)}em`,
        height: `${round(h)}em`,
      }}
    >
      <span className="shard-text" style={{ clipPath: clip(1.035) }}>
        <span
          className="splash-name"
          style={{ left: `${-round(x)}em`, top: `${-round(y)}em` }}
        >
          {profile.name}
        </span>
      </span>
      <i className="shard-glass" style={{ clipPath: clip(1) }} />
    </span>
  );
}

/**
 * First screen: shards of glass fly together into the name, and light runs
 * over it until the 3D scene has loaded. Then it zooms in and fades out. CSS
 * only, and only transforms and opacity move, so it stays smooth while the
 * scene loads on the main thread.
 */
export function Splash() {
  const ready = useLoading((s) => s.ready);
  const [step, setStep] = useState<'on' | 'out' | 'gone'>(() =>
    seen ? 'gone' : 'on',
  );
  const [waited, setWaited] = useState(false);
  const [late, setLate] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // The name is always finished, and has caught the light, before it goes.
    let least: ReturnType<typeof setTimeout> | undefined;
    const pieces = (stage.current?.getAnimations({ subtree: true }) ?? [])
      .filter((a) => (a as CSSAnimation).animationName === 'gather')
      .map((a) => a.finished);
    let here = true;
    void Promise.allSettled(pieces).then(() => {
      if (here) least = setTimeout(() => setWaited(true), 700);
    });
    const most = setTimeout(() => setLate(true), 9000);
    return () => {
      here = false;
      clearTimeout(least);
      clearTimeout(most);
    };
  }, []);

  const leave = (ready && waited) || late;
  useEffect(() => {
    if (!leave) return;
    seen = true;
    const a = setTimeout(() => setStep('out'), 0);
    const b = setTimeout(() => setStep('gone'), 950);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [leave]);

  useEffect(() => {
    if (step !== 'on') return;
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    // the name turns a little toward the pointer
    const turn = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !stage.current) return;
      const x = e.clientX / innerWidth - 0.5;
      const y = e.clientY / innerHeight - 0.5;
      stage.current.style.transform = `rotateY(${(x * 22).toFixed(1)}deg) rotateX(${(-y * 16).toFixed(1)}deg)`;
    };
    addEventListener('pointermove', turn);
    return () => {
      root.style.overflow = '';
      removeEventListener('pointermove', turn);
    };
  }, [step]);

  if (step === 'gone') return null;
  return (
    <>
      <div
        className={`splash${step === 'out' ? ' out' : ''}`}
        aria-hidden="true"
      >
        <div className="splash-sky" />
        <div className="splash-zoom">
          <div ref={stage} className="splash-stage">
            {SHARDS.map((s, i) => (
              <Piece key={i} {...s} />
            ))}
            {/* a slanted window slides over the name and its text slides back,
              so a clean band of light crosses the letters */}
            <span className="shine">
              <span className="shine-band">
                <span className="shine-back">
                  <span className="splash-name">{profile.name}</span>
                </span>
              </span>
            </span>
          </div>
        </div>
        <div className="splash-foot">
          <span>{profile.role}</span>
          <span className="splash-bar">
            <i />
          </span>
        </div>
      </div>
      <noscript>
        <style>{'.splash{display:none}'}</style>
      </noscript>
    </>
  );
}
