import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Cover, Over } from '@/components/Cover';
import { Button } from '@/components/ui/button';
import { stills } from '@/content/stills';
import { drawer, tools } from '@/content/tools';

export const metadata: Metadata = {
  title: 'Tools',
  description:
    'The languages, frameworks, servers and boards Abdullah Ahmad works with, and small free tools.',
};

export default function Tools() {
  return (
    <>
      <Cover still={stills.drawer}>
        <h1 className="md:max-w-[5em]!">The tools drawer</h1>
        <p className="lead mt-6 max-w-[21em]!">
          What I reach for, from Linux and PostgreSQL to Claude and a box of
          Arduinos.
        </p>
      </Cover>
      <Over>
        <section className="wrap pt-[clamp(20px,5vw,80px)]">
          {drawer.map(({ title, items }) => (
            <div
              key={title}
              className="grid gap-x-10 gap-y-5 border-line py-9 first:pt-4 not-last:border-b md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] md:py-12"
            >
              <h2 className="text-[clamp(1.6rem,2.3vw,2.3rem)]">{title}</h2>
              <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7">
                {items.map(([name, at]) => (
                  <li key={name} className="text-center">
                    <div className="mx-auto grid aspect-square place-items-center rounded-[26%] bg-white shadow-[0_10px_26px_-14px_rgb(0_0_0/.6),inset_0_-3px_0_rgb(20_20_40/.09),0_0_0_1px_rgb(20_20_40/.06)] transition-transform duration-300 hover:-translate-y-1.5">
                      <span
                        aria-hidden="true"
                        className="logo w-[62%]"
                        style={
                          {
                            '--x': at % 8,
                            '--y': Math.floor(at / 8),
                          } as CSSProperties
                        }
                      />
                    </div>
                    <p className="small mt-2.5">{name}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="wrap sec">
          {tools.length ? (
            <>
              <h2>Small free tools</h2>
              <ul className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {tools.map(({ name, text, href }) => (
                  <li key={href}>
                    <Link href={href} className="glass block h-full p-7">
                      <h3>{name}</h3>
                      <p className="quiet mt-3">{text}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="glass grid gap-8 p-7 md:grid-cols-[1fr_auto] md:items-end md:p-12">
              <div>
                <h2 className="text-[clamp(1.9rem,3.2vw,3.1rem)]">
                  Small free tools are next.
                </h2>
                <p className="quiet mt-4 max-w-[36em]">
                  The kind you need for two minutes. If there is one you keep
                  looking for, tell me.
                </p>
              </div>
              <Button asChild kind="main">
                <Link href="/contact">Suggest a tool</Link>
              </Button>
            </div>
          )}
        </section>
      </Over>
    </>
  );
}
