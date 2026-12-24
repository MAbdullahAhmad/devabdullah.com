import type { Metadata } from 'next';
import Link from 'next/link';
import { Accordion } from '@/components/ui/accordion';
import { faq, services } from '@/content/services';

export const metadata: Metadata = {
  title: 'Services',
  description:
    'AI agents, web apps, search, configurators, automation, and fixing apps that were built in a hurry.',
};

export default function Services() {
  return (
    <>
      <section className="wrap case-head">
        <h1>What I can build for you.</h1>
        <p className="lead mt-7">
          Six kinds of work I do most. Each one links to a project where you can
          see it.
        </p>
        <ul className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {services.map(({ title, text, example: [name, href] }) => (
            <li key={title} className="glass flex flex-col p-7">
              <h2 className="text-[clamp(1.6rem,2.1vw,2.1rem)]">{title}</h2>
              <p className="quiet mt-3 mb-8">{text}</p>
              <p className="mt-auto">
                See <Link href={href}>{name}</Link>
              </p>
            </li>
          ))}
        </ul>
      </section>
      <section className="wrap pb-[var(--gap)]" id="faq">
        <div className="split items-start!">
          <h2>Questions people ask first.</h2>
          <Accordion items={faq} />
        </div>
      </section>
    </>
  );
}
