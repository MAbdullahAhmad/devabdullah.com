import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Cover, Over, Scene } from '@/components/Cover';
import { Wall } from '@/components/Wall';
import { caseStill, stills } from '@/content/stills';
import { employment, projects } from '@/content/work';

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Freight search, hotel assistants, car configurators, property platforms and the tools behind them.',
};

const stories = projects.filter((p) => p.slug);

export default function Work() {
  return (
    <>
      <Cover still={stills.route}>
        <h1>Work that had to work.</h1>
        <p className="lead mt-6">
          Some of these are products I lead. Some are for clients I will never
          stop answering. The ones with a story open here. The rest open live.
        </p>
      </Cover>
      <Over>
        <section className="wrap pt-[clamp(20px,5vw,80px)]">
          <h2 className="sr">Case studies</h2>
          {/* Each panel stops under the menu and the next one slides over it. */}
          <ul className="grid gap-5 md:gap-8">
            {stories.map((p, i) => {
              const still = caseStill[p.slug!]!;
              return (
                <li
                  key={p.slug}
                  className="sticky top-[calc(88px+var(--i)*7px)]"
                  style={{ '--i': i } as CSSProperties}
                >
                  <Link
                    href={`/work/${p.slug}`}
                    className="scene night group flex h-[min(64svh,540px)] flex-col md:h-[min(78svh,740px)] justify-end rounded-[clamp(26px,3vw,44px)] p-6 shadow-[0_-24px_60px_-30px_rgb(0_0_0/.55)] md:justify-center md:p-12"
                  >
                    {p.img ? (
                      <>
                        <div className="haze">
                          <Scene still={still} sizes="40vw" />
                        </div>
                        {/* the real product, large */}
                        <div className="absolute inset-x-6 top-6 [perspective:1800px] md:inset-x-auto md:top-1/2 md:right-[3%] md:w-[min(60%,112svh)] md:-translate-y-1/2">
                          <div className="screen aspect-[16/9.6] md:[transform:rotateY(-11deg)_rotateX(2deg)] md:group-hover:[transform:none]">
                            <Image
                              src={p.img}
                              alt=""
                              sizes="(max-width: 767px) 90vw, 62vw"
                              style={
                                p.at ? { objectPosition: p.at } : undefined
                              }
                            />
                          </div>
                        </div>
                      </>
                    ) : (
                      <Scene
                        still={still}
                        sizes="(max-width: 767px) 100vw, 95vw"
                      />
                    )}
                    <div className="relative md:w-[min(24rem,31%)]">
                      <h3 className="font-display text-[clamp(2.2rem,3.6vw,3.7rem)] leading-none font-normal tracking-[-.022em]">
                        {p.name}
                      </h3>
                      <p className="mt-4 text-ink/85">{p.line}</p>
                      {p.note && <p className="small quiet mt-2">{p.note}</p>}
                      <span className="btn mt-6 backdrop-blur-md group-hover:border-ink">
                        Read the story
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="wrap pt-[var(--gap)]">
          <h2>More of my work.</h2>
          <Wall />
        </section>

        <section className="wrap sec">
          <div className="glass grid gap-10 p-7 md:p-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
            <div>
              <h2 className="text-[clamp(2rem,3.6vw,3.4rem)]">At IrvineTek</h2>
              <p className="quiet mt-5 max-w-[34ch]">
                Work I led as an employee from 2021 to 2023. The screens belong
                to their owners, so here are the facts without the pictures.
              </p>
            </div>
            <dl className="grid">
              {employment.map(([name, text]) => (
                <div
                  key={name}
                  className="grid gap-x-8 gap-y-1 border-line py-4 first:pt-0 not-last:border-b sm:grid-cols-[12rem_1fr]"
                >
                  <dt className="font-[620]">{name}</dt>
                  <dd className="quiet">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </Over>
    </>
  );
}
