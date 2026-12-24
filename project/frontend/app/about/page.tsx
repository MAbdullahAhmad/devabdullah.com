import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { education, jobs } from '@/content/profile';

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
      <section className="wrap case-head">
        <div
          className={hasPhoto ? 'split' : undefined}
          style={{ alignItems: 'end' }}
        >
          {hasPhoto && (
            <div className="portrait">
              <Image
                src="/abdullah.webp"
                width={796}
                height={796}
                alt="Abdullah Ahmad outdoors in a dark green jacket, arms folded"
                priority
                sizes="(max-width: 960px) 100vw, 42vw"
                style={{ width: '100%' }}
              />
            </div>
          )}
          <div>
            <h1 style={{ fontSize: 'clamp(2.7rem,6.2vw,6rem)' }}>
              I like the part where it goes wrong.
            </h1>
            <div className="lead stack" style={{ marginTop: 32 }}>
              <p>
                I’m Abdullah Ahmad, an AI and full-stack engineer in Lahore. I
                lead engineering at EigenSol, where I still write a great deal
                of the code.
              </p>
              <p>
                I started in 2018 as an intern in Bahawalpur, with PHP and a box
                of Arduinos. Hospitals, law firms, hotels, truckers and car
                tuners came later. They taught me the same lesson in different
                accents: software is judged on its worst morning, not its best
                demo.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec dark">
        <div className="wrap">
          <h2>How I work</h2>
          <div className="decisions">
            {rules.map(([t, d]) => (
              <div key={t} style={{ borderColor: '#fff' }}>
                <h3>{t}</h3>
                <p className="body quiet" style={{ marginTop: 10 }}>
                  {d}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <h2>Where I’ve worked</h2>
          <ol className="years">
            {jobs.map((j) => (
              <li key={j.from}>
                <span className="y num">{j.from}</span>
                <div>
                  <h3>
                    {j.title}, {j.company}
                  </h3>
                  <p className="small quiet">{j.dates}</p>
                  <p className="body" style={{ marginTop: 10 }}>
                    {j.line}
                  </p>
                </div>
              </li>
            ))}
            {education.map((e) => (
              <li key={e.title}>
                <span className="quiet">{e.dates}</span>
                <div>
                  <h3>{e.title}</h3>
                  <p className="quiet">{e.place}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="row" style={{ marginTop: 36 }}>
            <Link className="btn go" href="/work">
              See the work
            </Link>
            <Link className="btn" href="/resume">
              Read the résumé
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
