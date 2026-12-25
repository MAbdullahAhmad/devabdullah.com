import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Cover, Over, Scene } from '@/components/Cover';
import { Button } from '@/components/ui/button';
import { education, jobs } from '@/content/profile';
import { stills } from '@/content/stills';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Abdullah Ahmad, senior AI and full-stack engineer in Lahore. How he works and where he has worked.',
};

/** Shown only when the file is in `public/`. Checked at build time. */
const hasPhoto = existsSync(join('public', 'abdullah.webp'));

const rules = [
  [
    'The model suggests. The code decides.',
    'Language models are good at understanding people and bad at being sure. I let them do the first and never the second, least of all near money, bookings or keys.',
  ],
  [
    'Measure before opinions.',
    'I once expected the slow part to be a join. It was an index. Now I change one thing, time it, and argue afterwards.',
  ],
  [
    'Decide how it fails first.',
    'What happens on a double tap, a timeout, a wrong answer? If I can’t say it in one sentence, the feature is not designed yet.',
  ],
  [
    'Break it somewhere cheap.',
    'The drone crashed in a browser. AI playbooks meet made-up customers in a lab. Real people should not be the test.',
  ],
] as const;

export default function About() {
  return (
    <>
      <Cover still={stills.about}>
        <h1>I like the part where it goes wrong.</h1>
        <p className="lead mt-6">
          I’m Abdullah Ahmad, an AI and full-stack engineer in Lahore. I lead
          engineering at EigenSol, where I still write a great deal of the code.
        </p>
      </Cover>
      <Over>
        <section className="wrap sec">
          <div className={hasPhoto ? 'split' : undefined}>
            {hasPhoto && (
              <Image
                src="/abdullah.webp"
                width={796}
                height={796}
                alt="Abdullah Ahmad outdoors in a dark green jacket, arms folded"
                sizes="(max-width: 960px) 92vw, 40vw"
                className="w-full rounded-[var(--radius-panel)]"
              />
            )}
            <p className="font-display text-[clamp(1.6rem,2.7vw,2.7rem)] leading-[1.24] tracking-[-.012em]">
              I started in 2018 as an intern in Bahawalpur, with PHP and a box
              of Arduinos. Hospitals, law firms, hotels, truckers and car tuners
              came later. They taught me the same lesson in different accents:
              software is judged on its worst morning, not its best demo.
            </p>
          </div>
        </section>

        <section className="scene night">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 opacity-55 blur-[10px] [&_picture]:block [&_picture]:h-full"
          >
            <Scene still={stills.window} sizes="50vw" />
          </div>
          <div className="wrap sec">
            <h2>How I work</h2>
            <div className="mt-12 grid gap-4 md:grid-cols-2 md:gap-6">
              {rules.map(([t, d]) => (
                <div key={t} className="glass p-7 md:p-10">
                  <h3 className="font-display text-[clamp(1.6rem,2.3vw,2.2rem)] leading-tight font-normal tracking-[-.015em]">
                    {t}
                  </h3>
                  <p className="mt-4 text-ink/85">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="wrap sec">
          <h2>Where I’ve worked</h2>
          <ol className="mt-12 grid gap-4">
            {jobs.map((j) => (
              <li
                key={j.from}
                className="glass grid gap-x-10 gap-y-3 p-6 md:grid-cols-[7.5rem_minmax(0,4fr)_minmax(0,6fr)] md:p-9"
              >
                <p className="num font-display text-[clamp(1.9rem,2.8vw,2.8rem)] leading-none">
                  {j.from}
                </p>
                <div>
                  <h3>{j.company}</h3>
                  <p className="quiet">{j.title}</p>
                  <p className="small quiet mt-1">{j.dates}</p>
                </div>
                <p>{j.line}</p>
              </li>
            ))}
          </ol>
          <h2 className="mt-[var(--gap)] text-[clamp(2rem,3.6vw,3.4rem)]">
            Where I studied
          </h2>
          <ul className="mt-9 grid gap-4 md:grid-cols-2">
            {education.map((e) => (
              <li key={e.title} className="glass p-6 md:p-9">
                <h3>{e.title}</h3>
                <p className="quiet mt-1">{e.place}</p>
                <p className="small quiet mt-1">{e.dates}</p>
              </li>
            ))}
          </ul>
          <div className="row mt-10">
            <Button asChild kind="main">
              <Link href="/work">See the work</Link>
            </Button>
            <Button asChild>
              <Link href="/resume">Read the résumé</Link>
            </Button>
          </div>
        </section>
      </Over>
    </>
  );
}
