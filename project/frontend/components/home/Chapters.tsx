'use client';

import { List } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/components/ui/menu';
import { chapters } from '@/film/scenes';
import { film, placeOf, REST } from '@/film/store';
import { cn } from '@/lib/cn';

type Chapter = (typeof chapters)[number];
const topOf = (c: Chapter) => {
  if ('at' in c) return placeOf(c.at);
  const el = document.getElementById(c.to);
  return el ? scrollY + el.getBoundingClientRect().top - 90 : 0;
};

/** Says which chapter this is, and opens the list of all of them. */
export function Chapters() {
  const [now, setNow] = useState(0);
  const [show, setShow] = useState(false);
  const [early, setEarly] = useState(true);
  const veil = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      let k = 0;
      chapters.forEach((c, i) => {
        const lead = 'at' in c ? innerHeight * 0.9 : innerHeight * 0.5;
        if (scrollY + lead >= topOf(c)) k = i;
      });
      setNow(k);
      const end = document.querySelector('[data-end]');
      setEarly(film.second < REST);
      setShow(
        film.second > 1.2 &&
          (!end || end.getBoundingClientRect().top > innerHeight * -0.2),
      );
    };
    const ask = () => {
      raf ||= requestAnimationFrame(read);
    };
    read();
    addEventListener('scroll', ask, { passive: true });
    return () => {
      removeEventListener('scroll', ask);
      cancelAnimationFrame(raf);
    };
  }, []);

  // A jump of many screens would rush the whole film past, so the picture
  // fades out, moves, and fades in again.
  const jump = (top: () => number) => {
    const v = veil.current;
    if (!v || busy.current) return;
    busy.current = true;
    const fade = { duration: 260, fill: 'forwards', easing: 'ease' } as const;
    v.animate({ opacity: [0, 1] }, fade).finished.then(() => {
      scrollTo({ top: top(), behavior: 'instant' });
      film.jump = true;
      setTimeout(() => {
        v.animate({ opacity: [1, 0] }, { ...fade, duration: 420 });
        busy.current = false;
      }, 260);
    });
  };

  return (
    <>
      <div
        ref={veil}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 bg-bg opacity-0"
      />
      <div
        data-tool
        inert={!show}
        className={cn(
          'fixed bottom-[max(16px,2.6svh)] left-[max(12px,calc(var(--pad)-24px))] z-41 flex gap-2 transition-opacity duration-300',
          !show && 'opacity-0',
        )}
      >
        <Menu>
          <MenuTrigger asChild>
            <Button
              className={cn(
                'glass-solid min-h-11 gap-0 px-3.5 text-[.92rem] backdrop-blur-lg',
                early && 'pr-5',
              )}
              aria-label={`Chapter: ${chapters[now]!.name}. Open the list`}
            >
              <List aria-hidden="true" className="size-4.5" />
              {/* over the plain sections only the button stays */}
              <span className={cn('ml-2.5', !early && 'hidden')}>
                {chapters[now]!.name}
              </span>
            </Button>
          </MenuTrigger>
          <MenuContent side="top" align="start">
            <div className="grid max-h-[62svh] overflow-y-auto">
              {chapters.map((c, i) => (
                <MenuItem
                  key={c.name}
                  onSelect={() => jump(() => topOf(c))}
                  className={cn('py-2!', i === now && 'font-[640]')}
                >
                  {c.name}
                </MenuItem>
              ))}
            </div>
          </MenuContent>
        </Menu>
        {early && (
          <Button
            className="glass-solid min-h-11 px-5 text-[.92rem] backdrop-blur-lg"
            onClick={() => jump(() => placeOf(REST) + innerHeight * 0.9)}
          >
            Skip the film
          </Button>
        )}
      </div>
    </>
  );
}
