'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

/** A small piece of the real EigenDots map, with the same costs. */
interface Place {
  id: string;
  label: string;
  parent?: string;
  cost: number;
  x: number;
  y: number;
}
const P: Place[] = [
  { id: 'root', label: 'Sidebar', cost: 0, x: 0, y: 5 },
  { id: 'in', label: 'Inbound', parent: 'root', cost: 1, x: 1, y: 1 },
  { id: 'lab', label: 'Lab', parent: 'in', cost: 1, x: 2, y: 0 },
  { id: 'camp', label: 'Campaigns', parent: 'in', cost: 1, x: 2, y: 1 },
  { id: 'one', label: 'Spring intake', parent: 'camp', cost: 2, x: 3, y: 1 },
  { id: 'staff', label: 'Staff numbers', parent: 'one', cost: 1, x: 4, y: 1 },
  { id: 'int', label: 'Integrations', parent: 'root', cost: 1, x: 1, y: 4 },
  { id: 'acc', label: 'Accounts', parent: 'int', cost: 1, x: 2, y: 3 },
  { id: 'cap', label: 'Capacity', parent: 'acc', cost: 1, x: 3, y: 3 },
  { id: 'ai', label: 'AI keys', parent: 'int', cost: 1, x: 2, y: 5 },
  { id: 'access', label: 'Access', parent: 'root', cost: 1, x: 1, y: 8 },
  { id: 'users', label: 'Users', parent: 'access', cost: 1, x: 2, y: 7 },
  { id: 'act', label: 'Activity', parent: 'access', cost: 1, x: 2, y: 9 },
  { id: 'sign', label: 'Sign-ins', parent: 'act', cost: 1, x: 3, y: 9 },
];
const by = new Map(P.map((p) => [p.id, p]));
const GOALS = [
  ['staff', 'Change who gets the hand-off'],
  ['cap', 'See today’s sending limits'],
  ['lab', 'Test a reply before it goes live'],
  ['sign', 'Check who signed in last night'],
] as const;

const W = 158;
const H = 38;
const px = (p: Place) => 8 + p.x * 190;
const py = (p: Place) => 8 + p.y * 50;

const up = (id: string) => {
  const list: string[] = [];
  for (let p = by.get(id); p; p = p.parent ? by.get(p.parent) : undefined)
    list.push(p.id);
  return list;
};

/** Shortest path: everything the screen already shows starts at cost 0. */
function route(from: string, to: string, shut: Set<string>) {
  const dist = new Map<string, number>(up(from).map((k) => [k, 0]));
  const prev = new Map<string, string>();
  const done = new Set<string>();
  for (;;) {
    let at: string | undefined;
    let best = Infinity;
    for (const [k, d] of dist)
      if (!done.has(k) && d < best) {
        at = k;
        best = d;
      }
    if (!at || at === to) break;
    done.add(at);
    for (const n of P) {
      if (n.parent !== at || shut.has(n.id)) continue;
      const d = best + n.cost;
      if (d < (dist.get(n.id) ?? Infinity)) {
        dist.set(n.id, d);
        prev.set(n.id, at);
      }
    }
  }
  if (!dist.has(to)) return null;
  const steps: string[] = [];
  for (let k: string | undefined = to; k && dist.get(k) !== 0; k = prev.get(k))
    steps.unshift(k);
  return steps;
}

export function Route() {
  const [here, setHere] = useState('root');
  const [goal, setGoal] = useState<string | null>(null);
  const [steps, setSteps] = useState<string[] | null>([]);
  const [at, setAt] = useState(0);
  const [guest, setGuest] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const shut = useMemo(
    () => new Set(guest ? ['access', 'users', 'act', 'sign'] : []),
    [guest],
  );

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
  };
  useEffect(() => stop, []);

  const go = (to: string, blocked: Set<string>, from: string) => {
    stop();
    setGoal(to);
    const found = route(from, to, blocked);
    setSteps(found);
    if (!found) return;
    setAt(0);
    setHere(to);
    let i = 0;
    timer.current = setInterval(() => {
      i += 1;
      setAt(i);
      if (i >= found.length) stop();
    }, 430);
  };

  const lit = new Set([
    ...(steps ? steps.slice(0, at) : []),
    ...(steps && goal
      ? up(goal).filter((k) => !steps.includes(k))
      : here
        ? up(here)
        : []),
  ]);

  return (
    <div>
      <p className="who" style={{ marginTop: 0 }}>
        Ask the assistant to:
      </p>
      <div className="row" style={{ marginTop: 14 }}>
        {GOALS.map(([id, label]) => (
          <button
            key={id}
            className="btn"
            aria-pressed={goal === id}
            onClick={() => go(id, shut, here)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="map" style={{ marginTop: 36 }}>
        <svg viewBox="0 0 934 514" aria-hidden="true">
          {P.filter((p) => p.parent).map((p) => {
            const q = by.get(p.parent!)!;
            const x1 = px(q) + W;
            const y1 = py(q) + H / 2;
            const x2 = px(p);
            const y2 = py(p) + H / 2;
            return (
              <path
                key={p.id}
                className={lit.has(p.id) && lit.has(q.id) ? 'on' : ''}
                d={`M${x1} ${y1}h10L${x2 - 10} ${y2}h10`}
              />
            );
          })}
          {P.map((p) => (
            <g
              key={p.id}
              className={`n${lit.has(p.id) ? ' on' : ''}${shut.has(p.id) ? ' shut' : ''}`}
            >
              <rect
                x={px(p)}
                y={py(p)}
                width={W}
                height={H}
                strokeWidth="1.5"
              />
              <text x={px(p) + 12} y={py(p) + 25}>
                {p.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <ol className="trail" style={{ marginTop: 24 }} aria-live="polite">
        {steps === null ? (
          <li style={{ clipPath: 'none', background: 'none', padding: 0 }}>
            No route. This person can’t open Access, so the assistant can’t
            either.
          </li>
        ) : steps.length ? (
          steps.map((s, i) => (
            <li key={s} className={i < at ? 'on' : ''}>
              {by.get(s)!.label}
            </li>
          ))
        ) : (
          <li style={{ clipPath: 'none', background: 'none', padding: 0 }}>
            {goal
              ? 'Already there. Nothing to click.'
              : 'Pick a request and it finds the shortest way from where you are.'}
          </li>
        )}
      </ol>
      <label
        style={{
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          marginTop: 20,
          minHeight: 44,
        }}
      >
        <input
          type="checkbox"
          checked={guest}
          onChange={(e) => {
            const on = e.target.checked;
            setGuest(on);
            const blocked = new Set(
              on ? ['access', 'users', 'act', 'sign'] : [],
            );
            if (goal === 'sign') {
              setHere('root');
              go('sign', blocked, 'root');
            }
          }}
          style={{ width: 22, height: 22, accentColor: '#9db1ff' }}
        />
        Ask as someone without access to security pages
      </label>
    </div>
  );
}
