import type { Metadata } from 'next';
import Link from 'next/link';
import { Cover, Over } from '@/components/Cover';
import { Pricing } from '@/components/start/Pricing';
import { ServiceRows } from '@/components/ServiceRows';
import { Accordion } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { faq } from '@/content/services';
import { stills } from '@/content/stills';

export const metadata: Metadata = {
  title: 'Services',
  description:
    'AI agents, web apps, search, configurators, automation, and fixing apps that were built in a hurry.',
};

export default function Services() {
  return (
    <>
      <Cover still={stills.plan}>
        <h1>What I can build for you.</h1>
        <p className="lead mt-6 max-md:max-w-[24em]">
          Six kinds of work I do most. Each one links to a project where you can
          see it.
        </p>
      </Cover>
      <Over>
        <section className="wrap pt-[clamp(20px,5vw,80px)]">
          <ServiceRows />
        </section>
        <Pricing />
        <section className="wrap sec" id="faq">
          <div className="split items-start!">
            <div>
              <h2>Questions people ask first.</h2>
              <Button asChild className="mt-8">
                <Link href="/contact">Ask me yours</Link>
              </Button>
            </div>
            <Accordion items={faq} />
          </div>
        </section>
      </Over>
    </>
  );
}
