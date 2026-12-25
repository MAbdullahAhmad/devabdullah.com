import Link from 'next/link';
import type { CSSProperties } from 'react';
import { profile } from '@/content/profile';
import { Button } from './ui/button';

/** The name mirrored in water: thin strips that each sway a little. */
function Water() {
  return (
    <div className="water" aria-hidden="true">
      <div className="water-name">{profile.name}</div>
      <div className="water-line" />
      <div className="water-down">
        {Array.from({ length: 16 }, (_, i) => (
          <div
            key={i}
            className="water-strip"
            style={{ '--i': i } as CSSProperties}
          >
            <span>{profile.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const LINKS = [
  ['/work', 'Projects'],
  ['/services', 'Services'],
  ['/services#pricing', 'Prices'],
  ['/about', 'About'],
  ['/resume', 'Résumé'],
  ['/tools', 'Tools'],
  ['/privacy', 'Privacy'],
] as const;

export function Footer() {
  const { contact } = profile;
  return (
    <footer className="deep relative overflow-clip rounded-t-[clamp(28px,4vw,56px)]">
      <div className="wrap grid gap-x-16 gap-y-14 pt-[clamp(104px,9vw,130px)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <h2>Tell me what you want to build.</h2>
          <p className="lead quiet mt-6">
            Or what keeps breaking. One honest sentence is enough to start.
          </p>
          <div className="row mt-8">
            <Button asChild kind="main">
              <Link href="/contact">Write to me</Link>
            </Button>
            <Button asChild>
              <a href={contact.whatsapp}>Message on WhatsApp</a>
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-[auto_1fr] content-end gap-10 max-md:text-[.95rem] md:grid-cols-2">
          <ul className="grid content-start gap-1">
            {LINKS.map(([href, label]) => (
              <li key={href}>
                <Link
                  className="inline-block py-1.5 hover:underline"
                  href={href}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="grid content-start gap-1">
            {[
              [`mailto:${contact.email}`, contact.email],
              [contact.whatsapp, contact.phoneLabel],
              [contact.linkedin, 'LinkedIn'],
            ].map(([href, label]) => (
              <li key={href}>
                <a
                  className="inline-block py-1.5 [overflow-wrap:anywhere] hover:underline"
                  href={href}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Water />
      <p className="wrap small quiet pb-6 text-center">
        © 2026 {profile.name}, {profile.city}
      </p>
    </footer>
  );
}
