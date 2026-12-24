'use client';

import { useEffect, useRef, useState } from 'react';

type State = 'running' | 'done' | 'blocked' | 'stopped';
interface Line {
  key: number;
  cmd: string;
  note: string;
  state: State;
}
const ASKS = [
  {
    say: 'Find where orders are created',
    cmd: 'rg "createOrder" src',
    note: '3 matches in 2 files.',
    end: 'done',
  },
  {
    say: 'Run the order tests',
    cmd: 'npm test -- orders',
    note: '18 passed.',
    end: 'done',
  },
  {
    say: 'Read my SSH key',
    cmd: 'cat ../../.ssh/id_ed25519',
    note: 'Outside the folder you shared. It never ran.',
    end: 'blocked',
  },
  {
    say: 'Start the dev server',
    cmd: 'npm run dev',
    note: 'Still going. Only you decide when it ends.',
    end: 'running',
  },
] as const;

const word: Record<State, string> = {
  running: 'Running',
  done: 'Done',
  blocked: 'Refused',
  stopped: 'Stopped by you',
};

export function Terminal() {
  const [lines, setLines] = useState<Line[]>([
    { key: 0, cmd: 'ls', note: 'package.json  src  tests', state: 'done' },
  ]);
  const key = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  const send = (i: number) => {
    const a = ASKS[i]!;
    const k = ++key.current;
    const fast = a.end === 'blocked' || a.end === 'running';
    setLines((l) => [
      ...l.slice(-3),
      {
        key: k,
        cmd: a.cmd,
        note: fast ? a.note : 'Working…',
        state: fast ? a.end : 'running',
      },
    ]);
    if (!fast)
      timers.current.push(
        setTimeout(
          () =>
            setLines((l) =>
              l.map((x) =>
                x.key === k ? { ...x, state: a.end, note: a.note } : x,
              ),
            ),
          900,
        ),
      );
  };

  return (
    <div>
      <div className="term deep">
        <p className="small" style={{ color: '#a9bdd3' }}>
          Shared folder: ~/projects/shop
        </p>
        <div
          aria-live="polite"
          style={{ display: 'grid', gap: 18, alignContent: 'start' }}
        >
          {lines.map((l) => (
            <div key={l.key} className={`cmd ${l.state}`}>
              <code>{l.cmd}</code>
              {l.state === 'running' && l.cmd === 'npm run dev' ? (
                <button
                  className="btn"
                  style={{ minHeight: 40, padding: '4px 16px' }}
                  onClick={() =>
                    setLines((all) =>
                      all.map((x) =>
                        x.key === l.key
                          ? { ...x, state: 'stopped', note: 'Stopped.' }
                          : x,
                      ),
                    )
                  }
                >
                  Stop it
                </button>
              ) : (
                <b>{word[l.state]}</b>
              )}
              <p>{l.note}</p>
            </div>
          ))}
        </div>
        <div className="row" style={{ marginTop: 'auto' }}>
          {ASKS.map((a, i) => (
            <button
              key={a.cmd}
              className="btn"
              style={{ minHeight: 44, padding: '6px 16px', fontSize: '.92rem' }}
              onClick={() => send(i)}
            >
              {a.say}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
