import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Cover, Over } from '@/components/Cover';
import { Button } from '@/components/ui/button';
import { cases } from '@/content/cases';
import { education, jobs, profile, skills } from '@/content/profile';
import { stills } from '@/content/stills';

export const metadata: Metadata = {
  title: 'Résumé',
  description:
    'Senior AI and full-stack engineer with 7+ years of experience. Read it here or download the PDF.',
};

/** A button shows only when its file is in `public/`. Checked at build time. */
const PDFS = [
  {
    file: 'Abdullah-Ahmad-Resume.pdf',
    label: 'Download the résumé, 1 page',
  },
  {
    file: 'Abdullah-Ahmad-CV.pdf',
    label: 'Download the full CV, 4 pages',
  },
];

export default function Resume() {
  const { contact } = profile;
  return (
    <>
      <Cover still={stills.desk}>
        <h1>{profile.name}</h1>
        <p className="lead mt-6">
          Senior AI and full-stack engineer with 7+ years of experience building
          production SaaS platforms, AI agents and custom business software, for
          clients in the United States, Saudi Arabia, the UAE, the UK and
          Europe.
        </p>
        <div className="row no-print mt-7">
          {PDFS.filter(({ file }) => existsSync(join('public', file))).map(
            ({ file, label }, i) => (
              <Button key={file} asChild kind={i ? 'glass' : 'main'}>
                <a href={`/${file}`} download>
                  {label}
                </a>
              </Button>
            ),
          )}
        </div>
        <p className="small quiet mt-5">
          {profile.city}.{' '}
          <a href={`mailto:${contact.email}`}>{contact.email}</a>,{' '}
          <a href={`tel:${contact.phone}`}>{contact.phoneLabel}</a>,{' '}
          <a href={contact.linkedin}>LinkedIn</a>
        </p>
      </Cover>
      <Over>
        <div className="wrap cv pt-[clamp(20px,5vw,80px)] pb-[var(--gap)]">
          <section>
            <h2>Experience</h2>
            {jobs.map((j) => (
              <div className="job" key={j.from}>
                <header>
                  <h3>
                    {j.title},{' '}
                    {'href' in j ? <a href={j.href}>{j.company}</a> : j.company}
                  </h3>
                  <span className="quiet num">{j.dates}</span>
                </header>
                <ul className="dots">
                  {j.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
          <section id="skills">
            <h2>Skills</h2>
            <dl className="sk">
              {skills.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.items}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section>
            <h2>Selected projects</h2>
            <dl className="sk">
              {cases.map((c) => (
                <div key={c.slug}>
                  <dt>
                    <Link href={`/work/${c.slug}`}>{c.name}</Link>
                  </dt>
                  <dd>{c.summary}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section>
            <h2>Education</h2>
            {education.map((e) => (
              <div className="job" key={e.title}>
                <header>
                  <h3>{e.title}</h3>
                  <span className="quiet num">{e.dates}</span>
                </header>
                <p>{e.place}</p>
              </div>
            ))}
          </section>
        </div>
      </Over>
    </>
  );
}
