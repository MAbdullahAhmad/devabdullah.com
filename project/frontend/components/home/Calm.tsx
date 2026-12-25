import Link from 'next/link';
import { ContactForm } from '@/components/ContactForm';
import { Accordion } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { jobs, profile, skills } from '@/content/profile';
import { faq, services } from '@/content/services';
import { Strip } from './Strip';

/** The plain part of the home page. It moves over the film's last picture. */
export function Calm() {
  const { contact } = profile;
  return (
    <>
      <section id="services" className="wrap pt-[16svh] pb-[var(--gap)]">
        <h2 className="max-w-[13ch]">What I can build for you.</h2>
        <ul className="glass mt-12 overflow-hidden">
          {services.map(({ title, text, example: [name, href] }) => (
            <li key={title} className="border-line not-last:border-b">
              <Link
                href={href}
                className="group grid gap-x-10 gap-y-2 px-6 py-6 transition-colors hover:bg-ink/6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_9.5rem] md:items-baseline md:px-9 md:py-7"
              >
                <h3 className="font-display text-[clamp(1.5rem,2.2vw,2.1rem)] leading-tight font-normal tracking-[-.015em]">
                  {title}
                </h3>
                <p className="quiet">{text}</p>
                <p className="font-[580] underline decoration-ink/30 underline-offset-4 group-hover:decoration-ink md:text-right">
                  {name}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="more" className="overflow-clip py-[var(--gap)]">
        <div className="wrap flex flex-wrap items-end justify-between gap-8">
          <h2 className="max-w-[14ch]">More of my work.</h2>
          <Button asChild>
            <Link href="/work">See all projects</Link>
          </Button>
        </div>
        <Strip />
      </section>

      <section id="skills" className="wrap py-[var(--gap)]">
        <div className="glass grid gap-10 p-7 md:p-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <h2 className="text-[clamp(2rem,3.6vw,3.4rem)]">
              What I work with.
            </h2>
            <p className="quiet mt-5 max-w-[34ch]">
              Seven years of picking tools that a team can still run after I
              have left the room.
            </p>
          </div>
          <dl className="grid">
            {skills.map((s) => (
              <div
                key={s.label}
                className="grid gap-x-8 gap-y-1 border-line py-4 first:pt-0 not-last:border-b sm:grid-cols-[10rem_1fr]"
              >
                <dt className="font-[620]">{s.label}</dt>
                <dd className="quiet">{s.items}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="career" className="wrap py-[var(--gap)]">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <h2 className="max-w-[12ch]">Where I have worked.</h2>
          <Button asChild>
            <Link href="/resume">Read the résumé</Link>
          </Button>
        </div>
        <ol className="mt-12 grid gap-4">
          {jobs.map((j) => (
            <li
              key={j.company}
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
      </section>

      <section id="questions" className="wrap py-[var(--gap)]">
        <div className="split items-start!">
          <h2>Questions people ask first.</h2>
          <Accordion items={faq} />
        </div>
      </section>

      <section id="contact" className="wrap pt-[var(--gap)] pb-[24svh]">
        <div className="glass grid gap-12 p-6 md:p-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
          <div>
            <h2>What keeps breaking?</h2>
            <p className="lead quiet mt-6">
              Tell me about the slow page, the tool nobody trusts, or the idea
              you can’t stop drawing.
            </p>
            <ul className="mt-8 grid gap-2">
              {[
                [`mailto:${contact.email}`, contact.email],
                [contact.whatsapp, `WhatsApp ${contact.phoneLabel}`],
                [contact.linkedin, 'LinkedIn'],
              ].map(([href, label]) => (
                <li key={href}>
                  <a
                    href={href}
                    className="font-[580] underline underline-offset-4"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
