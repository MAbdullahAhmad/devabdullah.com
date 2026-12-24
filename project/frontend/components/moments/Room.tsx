'use client';

import Image from 'next/image';
import { useState, type MouseEvent } from 'react';
import photo from '@/assets/room-photo.webp';

interface Thing {
  id: string;
  label: string;
  ok: boolean;
  /** left, top, width, height in percent of the photo */
  box: [number, number, number, number];
  say: string;
}
const THINGS: Thing[] = [
  {
    id: 'l',
    label: 'Lamp left on',
    ok: false,
    box: [20.8, 32.5, 6.4, 14],
    say: 'Yes. That lamp should be off before the guest arrives.',
  },
  {
    id: 'r',
    label: 'Lamp left on',
    ok: false,
    box: [82.6, 32, 6.6, 14],
    say: 'Yes. That lamp should be off before the guest arrives.',
  },
  {
    id: 'p',
    label: 'Pillows',
    ok: true,
    box: [27.5, 29, 52, 22],
    say: 'The pillows are fine. Look again.',
  },
  {
    id: 'b',
    label: 'Bed made',
    ok: true,
    box: [1, 51.5, 95.5, 33],
    say: 'The bed is fine. Look again.',
  },
];

export function Room() {
  const [shown, setShown] = useState<string[]>([]);
  const [say, setSay] = useState(
    'Something in this room fails the hotel’s checklist. Tap what is wrong.',
  );
  const [found, setFound] = useState(false);
  const [end, setEnd] = useState(false);

  const tap = (e: MouseEvent<HTMLButtonElement>) => {
    if (end) return;
    if (e.detail === 0) return check(); // keyboard: let the camera do it
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    const hit = THINGS.find(
      ({ box: [l, t, w, h] }) =>
        x >= l - 3 && x <= l + w + 3 && y >= t - 4 && y <= t + h + 4,
    );
    if (!hit)
      return setSay('Nothing there. Try the things a guest would touch.');
    setSay(hit.say);
    setShown((s) => (s.includes(hit.id) ? s : [...s, hit.id]));
    if (!hit.ok) setFound(true);
  };
  const check = () => {
    setShown(THINGS.map((t) => t.id));
    setFound(true);
    setSay('Bed and pillows pass. Both lamps are still on.');
  };

  return (
    <div>
      <div className="room">
        <button
          className="photo"
          onClick={tap}
          aria-label="Hotel room photo. Tap what is wrong, or press Enter to let the camera check it."
        >
          <Image src={photo} alt="" sizes="(max-width: 960px) 100vw, 60vw" />
        </button>
        {THINGS.filter((t) => shown.includes(t.id)).map((t) => (
          <div
            key={t.id}
            className={`box${t.ok ? '' : ' bad'}`}
            style={{
              left: `${t.box[0]}%`,
              top: `${t.box[1]}%`,
              width: `${t.box[2]}%`,
              height: `${t.box[3]}%`,
            }}
          >
            <span
              style={t.id === 'r' ? { left: 'auto', right: -3 } : undefined}
            >
              {t.label}
            </span>
          </div>
        ))}
      </div>
      <div className="verdict dark">
        <p aria-live="polite">{say}</p>
        <div className="row">
          {end ? (
            <button
              className="btn"
              onClick={() => {
                setEnd(false);
                setFound(false);
                setShown([]);
                setSay('Fresh photo, same room. Tap what is wrong.');
              }}
            >
              Start again
            </button>
          ) : found ? (
            <>
              <button
                className="btn go"
                onClick={() => {
                  setEnd(true);
                  setSay(
                    'Sent back with the photo and the reason. No phone call, no walk upstairs.',
                  );
                }}
              >
                Send it back
              </button>
              <button
                className="btn"
                onClick={() => {
                  setEnd(true);
                  setSay(
                    'Approved. You are the supervisor, so you have the last word, and your name goes next to it.',
                  );
                }}
              >
                Approve anyway
              </button>
            </>
          ) : (
            <button className="btn" onClick={check}>
              Let the camera check
            </button>
          )}
        </div>
      </div>
      <p className="small quiet" style={{ marginTop: 12 }}>
        A demonstration with a stock photo. The product compares real room
        photos with each hotel’s own list.
      </p>
    </div>
  );
}
