'use client';

import { Moon, Sun } from 'lucide-react';
import { ThemeProvider, useTheme } from 'next-themes';
import { flushSync } from 'react-dom';
import type { MouseEvent, ReactNode } from 'react';
import { useMounted } from '@/lib/media';
import { Button } from './ui/button';

export const Themes = ({ children }: { children: ReactNode }) => (
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
    {children}
  </ThemeProvider>
);

const soon = () => dispatchEvent(new Event('theme-soon'));

/** Light / dark switch. The new theme opens as a circle from the button. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const dark = mounted && resolvedTheme === 'dark';

  const change = (e: MouseEvent) => {
    const next = dark ? 'light' : 'dark';
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!('startViewTransition' in document) || calm) return setTheme(next);
    const box = e.currentTarget.getBoundingClientRect();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    const r = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y),
    );
    const change = document.startViewTransition(() => {
      flushSync(() => setTheme(next));
      document.documentElement.classList.toggle('dark', next === 'dark');
    });
    change.ready
      .then(() =>
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0 at ${x}px ${y}px)`,
              `circle(${r}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 650,
            easing: 'cubic-bezier(.6,0,.2,1)',
            pseudoElement: '::view-transition-new(root)',
          },
        ),
      )
      .catch(() => {});
  };

  return (
    <Button
      size="icon"
      onClick={change}
      // the 3D scene uses the moment before the click to fetch its light
      onPointerEnter={soon}
      onFocus={soon}
      aria-label={dark ? 'Switch to light' : 'Switch to dark'}
      title={dark ? 'Light' : 'Dark'}
    >
      {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </Button>
  );
}
