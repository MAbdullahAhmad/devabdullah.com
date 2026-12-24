'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Mark } from './Mark';

const LINKS = [
  ['/work', 'Work'],
  ['/about', 'About'],
  ['/resume', 'Résumé'],
  ['/contact', 'Contact'],
] as const;

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [lined, setLined] = useState(false);

  useEffect(() => {
    const onScroll = () => setLined(window.scrollY > 8);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <header className={`top${lined ? ' lined' : ''}`}>
      <div className="wrap">
        <Link className="brand" href="/" onClick={() => setOpen(false)}>
          <Mark />
          Abdullah Ahmad
        </Link>
        <button
          className="menu-btn"
          aria-expanded={open}
          aria-controls="nav"
          onClick={() => setOpen(!open)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="nav" className={`nav${open ? ' open' : ''}`} aria-label="Main">
          {LINKS.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={path.startsWith(href) ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
