'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import photo from '@/assets/road-photo.webp';

/** Where the truck is in the photo, 0 to 1. */
const TRUCK = { x: 0.463, y: 0.643 };
const SAFE = 1 / 6;

/**
 * Drag the view away from the truck. The controller reads which of nine
 * zones the truck is in and steers until it is back in the middle one.
 */
export function Drone() {
  const box = useRef<HTMLDivElement>(null);
  const target = useRef<HTMLDivElement>(null);
  const push = useRef<(x: number, y: number) => void>(() => {});
  const [zone, setZone] = useState(4);
  const [text, setText] = useState('Holding. The truck is in the safe zone.');

  useEffect(() => {
    const el = box.current;
    const img = el?.querySelector('img');
    if (!el || !img) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const off = { x: 0, y: 0 };
    let drag: { x: number; y: number } | null = null;
    let fix = false;
    let raf = 0;
    let last = 0;
    let visible = false;
    let shownZone = 4;
    let shownText = '';

    const apply = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const iw = img.clientWidth;
      const ih = img.clientHeight;
      const clamp = (v: number, a: number, b: number) =>
        Math.min(b, Math.max(a, v));
      const cx = clamp(w / 2 + off.x * w - TRUCK.x * iw, w - iw, 0);
      const cy = clamp(h / 2 + off.y * h - TRUCK.y * ih, h - ih, 0);
      off.x = (cx + TRUCK.x * iw - w / 2) / w;
      off.y = (cy + TRUCK.y * ih - h / 2) / h;
      img.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      if (target.current)
        target.current.style.transform = `translate(-50%,-50%) translate(${off.x * w}px,${off.y * h}px)`;
      const col = off.x < -SAFE ? 0 : off.x > SAFE ? 2 : 1;
      const row = off.y < -SAFE ? 0 : off.y > SAFE ? 2 : 1;
      const z = row * 3 + col;
      if (z !== shownZone) {
        shownZone = z;
        setZone(z);
      }
    };
    const say = (t: string) => {
      if (t === shownText) return;
      shownText = t;
      setText(t);
    };
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((t - last) / 1000 || 0, 0.05);
      last = t;
      if (!visible) return;
      if (drag) say('You have the camera.');
      else {
        if (Math.abs(off.x) > SAFE || Math.abs(off.y) > SAFE) fix = true;
        if (fix) {
          const cap = 0.42;
          const v = (o: number) => Math.max(-cap, Math.min(cap, o * 2.2));
          off.x -= v(off.x) * dt;
          off.y -= v(off.y) * dt;
          if (still) off.x = off.y = 0;
          const say2 = [
            Math.abs(off.x) > 0.02 && (off.x > 0 ? 'right' : 'left'),
            Math.abs(off.y) > 0.02 && (off.y > 0 ? 'down' : 'up'),
          ].filter(Boolean);
          if (say2.length) say(`Correcting: ${say2.join(' and ')}`);
          else {
            fix = false;
            say('Holding. The truck is in the safe zone.');
          }
        }
      }
      apply();
    };

    const down = (e: PointerEvent) => {
      drag = { x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      off.x += (e.clientX - drag.x) / el.clientWidth;
      off.y += (e.clientY - drag.y) / el.clientHeight;
      drag = { x: e.clientX, y: e.clientY };
    };
    const end = () => {
      drag = null;
      fix = true;
    };
    push.current = (x, y) => {
      off.x += x;
      off.y += y;
      fix = true;
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
    });
    io.observe(el);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', end);
      el.removeEventListener('pointercancel', end);
    };
  }, []);

  return (
    <div>
      <div className="sky" ref={box}>
        <Image
          src={photo}
          alt="A truck on an empty highway, seen from the air"
          sizes="200vw"
          draggable={false}
        />
        <div className="grid" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => (
            <i
              key={i}
              className={`${i === 4 ? 'safe' : ''}${zone === i ? ' at' : ''}`}
            />
          ))}
        </div>
        <div className="target" ref={target} aria-hidden="true" />
        <p className="hud small" aria-live="polite">
          {text}
        </p>
      </div>
      <div className="row" style={{ marginTop: 16, alignItems: 'center' }}>
        <button className="btn" onClick={() => push.current(-0.36, 0.1)}>
          Gust from the right
        </button>
        <button className="btn" onClick={() => push.current(0.36, -0.12)}>
          Gust from the left
        </button>
        <p className="small" style={{ color: 'var(--steel)' }}>
          Or drag the picture. Stock photo, same control rule.
        </p>
      </div>
    </div>
  );
}
