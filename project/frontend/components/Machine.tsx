'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * The hero: a small system under load. Requests enter on the left and meet
 * four guards. The slider goes from one customer at a demo to everyone at
 * 3 am. It is a simulation, and the page says so.
 */
type Mode = 'go' | 'dup' | 'wait' | 'retry' | 'person';
interface Req {
  x: number;
  y: number;
  lane: number;
  mode: Mode;
  dup: boolean;
  fail: boolean;
  unsure: boolean;
  passed: number;
  life: number;
  slot: number;
}

/** Gate positions as shares of the width; on desktop they follow the labels. */
let GATES = [0.16, 0.42, 0.62, 0.81];
const CAPACITY = 15;

const states = [
  'Demo day. One polite customer.',
  'Launch week. It still feels easy.',
  'Monday morning. Everyone taps twice.',
  'The campaign worked. Payments are timing out.',
  '3 am. Everyone, at once, and you are asleep.',
];

interface Counts {
  twice: number;
  waiting: number;
  retried: number;
  person: number;
  done: number;
}
const zero: Counts = { twice: 0, waiting: 0, retried: 0, person: 0, done: 0 };

export function Machine() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const load = useRef(12);
  const [value, setValue] = useState(12);
  const [counts, setCounts] = useState<Counts>(zero);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let spawn = 0;
    let release = 0;
    let publish = 0;
    let visible = true;
    let seen = -1;
    let reqs: Req[] = [];
    const total = { ...zero };

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = el.clientWidth;
      h = el.clientHeight;
      const cells = el.parentElement?.querySelectorAll('.gates > div');
      if (w > 760 && cells?.length === 5) {
        const left = el.getBoundingClientRect().left;
        GATES = [0, 1, 2, 3].map(
          (i) =>
            (cells[i]!.getBoundingClientRect().left - left + h * 0.036) / w,
        );
      } else GATES = [0.16, 0.42, 0.62, 0.81];
      el.width = w * dpr;
      el.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const step = (dt: number) => {
      const L = load.current / 100;
      const speed = w * (0.17 + L * 0.1);
      spawn += dt * (0.9 + L * L * 42);
      while (spawn >= 1) {
        spawn -= 1;
        const lane = Math.random() * 2 - 1;
        const real = L > 0.2;
        reqs.push({
          x: -0.02 * w - Math.random() * 10,
          y: h / 2 + lane * h * (0.05 + L * 0.2),
          lane,
          mode: 'go',
          dup: real && Math.random() < L * 0.24,
          fail: real && Math.random() < L * 0.26,
          unsure: real && Math.random() < 0.02 + L * 0.07,
          passed: 0,
          life: 1,
          slot: 0,
        });
      }
      release = Math.min(release + dt * CAPACITY, 3);
      const waiting = reqs.filter((r) => r.mode === 'wait');
      const g = GATES.map((x) => x * w);
      for (const r of reqs) {
        if (r.mode === 'dup') {
          r.y += h * 0.55 * dt;
          r.x += speed * 0.2 * dt;
          r.life -= dt * 1.1;
          continue;
        }
        if (r.mode === 'person') {
          r.y -= h * 0.5 * dt;
          r.x += speed * 0.25 * dt;
          r.life -= dt * 1.1;
          continue;
        }
        if (r.mode === 'wait') continue;
        if (r.mode === 'retry') {
          // loop back over the top, then try the same gate again
          r.life -= dt * 1.25;
          const t = 1 - Math.max(r.life, 0);
          const from = g[2]!;
          r.x = from - Math.sin(t * Math.PI) * w * 0.07;
          r.y = h / 2 + r.lane * h * 0.1 - Math.sin(t * Math.PI) * h * 0.3;
          if (r.life <= 0) {
            r.mode = 'go';
            r.life = 1;
            r.passed = 3;
          }
          continue;
        }
        r.x += speed * dt;
        const goal =
          h / 2 + r.lane * h * (r.passed >= 2 ? 0.12 : 0.05 + L * 0.2);
        r.y += (goal - r.y) * Math.min(dt * 4, 1);
        if (r.passed === 0 && r.x >= g[0]!) {
          r.passed = 1;
          if (r.dup) {
            r.mode = 'dup';
            total.twice++;
          }
        } else if (r.passed === 1 && r.x >= g[1]! - 14) {
          if (release >= 1 && !waiting.length) {
            release -= 1;
            r.passed = 2;
          } else {
            r.mode = 'wait';
            waiting.push(r);
          }
        } else if (r.passed === 2 && r.x >= g[2]!) {
          if (r.fail) {
            r.mode = 'retry';
            r.life = 1;
            total.retried++;
          } else r.passed = 3;
        } else if (r.passed === 3 && r.x >= g[3]!) {
          r.passed = 4;
          if (r.unsure) {
            r.mode = 'person';
            total.person++;
          }
        } else if (r.x > w * 1.02) {
          r.life = 0;
          total.done++;
        }
      }
      while (release >= 1 && waiting.length) {
        release -= 1;
        const r = waiting.shift()!;
        r.mode = 'go';
        r.passed = 2;
        r.x = g[1]!;
      }
      const rows = Math.max(4, Math.floor((h * 0.62) / 13));
      waiting.forEach((r, i) => {
        const tx = g[1]! - 16 - Math.floor(i / rows) * 19;
        const ty = h / 2 + ((i % rows) - (rows - 1) / 2) * 13;
        r.x += (tx - r.x) * Math.min(dt * 9, 1);
        r.y += (ty - r.y) * Math.min(dt * 9, 1);
      });
      total.waiting = waiting.length;
      reqs = reqs.filter((r) => r.life > 0);
      // Turning the slider down drains what is left waiting faster.
      if (L < 0.2 && waiting.length > 30) release = 3;
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = '#44648f';
      ctx.lineWidth = 2;
      GATES.forEach((x) => {
        const gx = x * w;
        const s = h * 0.09;
        ctx.beginPath();
        ctx.moveTo(gx + s, h * 0.12);
        ctx.lineTo(gx - s * 0.4, h * 0.88);
        ctx.stroke();
      });
      const s = w < 600 ? 0.75 : 1;
      for (const r of reqs) {
        ctx.globalAlpha = Math.max(0, r.mode === 'retry' ? 1 : r.life);
        ctx.fillStyle =
          r.mode === 'dup'
            ? '#ff8f8f'
            : r.passed >= 4 || r.mode === 'person'
              ? '#1fd18b'
              : r.mode === 'retry'
                ? '#8fb4e0'
                : '#ffffff';
        ctx.beginPath();
        ctx.moveTo(r.x - 3 * s, r.y - 4 * s);
        ctx.lineTo(r.x + 9 * s, r.y - 4 * s);
        ctx.lineTo(r.x + 5 * s, r.y + 4 * s);
        ctx.lineTo(r.x - 7 * s, r.y + 4 * s);
        ctx.closePath();
        if (r.mode === 'person') {
          ctx.strokeStyle = '#1fd18b';
          ctx.stroke();
        } else ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const show = () => setCounts({ ...total });

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) {
        last = t;
        return;
      }
      if (still) {
        // No motion: work out eight seconds at this load and show the result.
        if (seen === load.current) return;
        seen = load.current;
        reqs = [];
        Object.assign(total, zero);
        for (let i = 0; i < 480; i++) step(1 / 60);
        draw();
        show();
        return;
      }
      const dt = Math.min((t - last) / 1000 || 0, 0.05);
      last = t;
      step(dt);
      draw();
      if (t - publish > 220) {
        publish = t;
        show();
      }
    };

    size();
    for (let i = 0; i < 240; i++) step(1 / 60);
    const ro = new ResizeObserver(size);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
    });
    io.observe(el);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const state = states[Math.min(4, Math.floor(value / 20.01))]!;
  const cells: [string, number, string, string?][] = [
    ['Seen before?', counts.twice, 'double taps ignored'],
    ['Room for one more?', counts.waiting, 'waiting their turn'],
    ['Did it work?', counts.retried, 'failed, tried again'],
    ['Sure about that?', counts.person, 'handed to a person'],
    ['Done', counts.done, 'finished, none lost', 'good'],
  ];

  return (
    <div className="machine dark">
      <div className="wrap machine-top">
        <p className="machine-state" aria-live="polite">
          {state}
        </p>
        <div className="slider">
          <label htmlFor="load">
            <span>Drag me from the demo</span>
            <span>to 3 am</span>
          </label>
          <input
            id="load"
            type="range"
            min={0}
            max={100}
            value={value}
            aria-valuetext={state}
            onChange={(e) => {
              load.current = Number(e.target.value);
              setValue(load.current);
            }}
          />
        </div>
      </div>
      <canvas
        ref={canvas}
        role="img"
        aria-label="Simulation: requests pass four checks. Repeats are dropped, extra traffic waits, failures are retried, and doubtful answers go to a person."
      />
      <div className="wrap">
        <dl className="gates">
          {cells.map(([q, n, t, cls]) => (
            <div key={q} className={cls}>
              <dt>{q}</dt>
              <dd className="count num">{n.toLocaleString('en')}</dd>
              <dd className="small quiet">{t}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
