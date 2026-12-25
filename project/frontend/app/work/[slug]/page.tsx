import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Cover, Over, Scene } from '@/components/Cover';
import { Pullback } from '@/components/Pullback';
import { Car } from '@/components/moments/Car';
import { Drone } from '@/components/moments/Drone';
import { Race } from '@/components/moments/Race';
import { Room } from '@/components/moments/Room';
import { Route } from '@/components/moments/Route';
import { Terminal } from '@/components/moments/Terminal';
import { Vault } from '@/components/moments/Vault';
import { Meet } from '@/components/start/Meet';
import { StartButton } from '@/components/start/StartButton';
import { Button } from '@/components/ui/button';
import { cases, getCase } from '@/content/cases';
import { call, offerOf, priceOf, usd } from '@/content/offers';
import { caseStill } from '@/content/stills';

const demo: Record<string, { node: React.ReactNode; dark?: boolean }> = {
  carrierscout: { node: <Race /> },
  eigendots: { node: <Route />, dark: true },
  htask: { node: <Room /> },
  '1016-visualizer': { node: <Car /> },
  talosian: { node: <Vault />, dark: true },
  eigenpipe: { node: <Terminal /> },
  'object-following-drone': { node: <Drone /> },
};

export const dynamicParams = false;
export const generateStaticParams = () => cases.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCase((await params).slug);
  return c ? { title: c.name, description: c.summary } : {};
}

export default async function Case({ params }: Props) {
  const { slug } = await params;
  const c = getCase(slug);
  if (!c) notFound();
  const next = cases[(cases.indexOf(c) + 1) % cases.length]!;
  const [first, ...rest] = c.shots;
  const d = demo[slug]!;
  const still = caseStill[slug]!;
  const nextStill = caseStill[next.slug]!;
  // The drone already opens with its own picture further down.
  const lead = slug !== 'object-following-drone' ? first : undefined;

  return (
    <article>
      <Cover still={still}>
        <h1
          className={
            still.side
              ? undefined
              : 'md:max-w-[8.6em]! md:text-[clamp(2.7rem,4.9vw,5.2rem)]!'
          }
        >
          {c.headline}
        </h1>
        <p className="lead mt-6">
          <strong>{c.name}.</strong> {c.summary}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          {c.live && (
            <Button asChild kind="main">
              <a href={c.live.href} target="_blank" rel="noopener">
                {c.live.label}
              </a>
            </Button>
          )}
          <Meet about={c.name} />
        </div>
      </Cover>

      <Over>
        <div className="wrap pt-[clamp(20px,5vw,80px)]">
          <dl className="glass grid gap-6 p-7 md:grid-cols-3 md:gap-12 md:p-10">
            {[
              ['What it is', c.what],
              ['My part', c.part],
              ['Built with', c.stack],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="font-[620]">{k}</dt>
                <dd className="quiet mt-1">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <section className="sec">
          <div className="wrap split items-start!">
            <h2>The situation</h2>
            <div className="stack lead">
              {c.situation.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          </div>
        </section>

        {lead && !lead.tall && (
          <div className="wrap">
            <Pullback {...lead} from={1.5} />
          </div>
        )}

        {/* the risk, said over the same scene out of focus */}
        <section className="scene night mt-[var(--gap)]" data-side={still.side}>
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 opacity-60 blur-[14px] [&_picture]:block [&_picture]:h-full"
          >
            <Scene still={still} sizes="50vw" />
          </div>
          <div className="wrap flex min-h-[86svh] items-center py-24">
            <div className={still.side ? 'md:ml-auto md:w-[62%]' : undefined}>
              <h2 className="sr">What could go wrong</h2>
              <p className="read">{c.risk}</p>
            </div>
          </div>
        </section>

        <section className="sec">
          <div className="wrap">
            <h2>What I decided</h2>
            <div className="mt-12 grid gap-4 md:grid-cols-2 md:gap-6">
              {c.decisions.map((x, i) => (
                <div
                  key={x.title}
                  className={`glass p-7 md:p-10 ${
                    c.decisions.length % 2 && i === c.decisions.length - 1
                      ? 'md:col-span-2'
                      : ''
                  }`}
                >
                  <h3 className="font-display text-[clamp(1.6rem,2.3vw,2.2rem)] leading-tight font-normal tracking-[-.015em]">
                    {x.title}
                  </h3>
                  <p className="body quiet mt-4">{x.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={d.dark ? 'sec deep' : 'pb-[var(--gap)]'}>
          <div className="wrap">
            <h2 className="mb-[clamp(32px,4vw,56px)]">Try it</h2>
            {d.node}
          </div>
        </section>

        {rest.length > 0 && (
          <section className={d.dark ? 'sec' : 'pb-[var(--gap)]'}>
            <div className="wrap shots">
              {rest.map((s) => (
                <figure key={s.alt} className={s.tall ? 'tall' : undefined}>
                  <div className="glass rounded-[clamp(18px,2.4vw,36px)] p-[clamp(6px,.8vw,12px)]">
                    <Image
                      src={s.src}
                      alt={s.alt}
                      sizes={
                        s.tall ? '420px' : '(max-width: 1680px) 92vw, 1560px'
                      }
                      className="w-full rounded-[clamp(13px,1.8vw,26px)]"
                    />
                  </div>
                  <figcaption>{s.caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        <section className={d.dark && !rest.length ? 'sec' : 'pb-[var(--gap)]'}>
          <div className="wrap split items-start!">
            <h2>Where it stands</h2>
            <div className="stack lead">
              {c.result.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          </div>
        </section>

        <section className="wrap pb-[var(--gap)]">
          <div className="glass flex flex-wrap items-center justify-between gap-x-12 gap-y-6 p-7 md:p-12">
            <div className="max-w-[34em]">
              <h2 className="text-[clamp(1.9rem,3.2vw,3.1rem)]">
                Want something like this?
              </h2>
              <p className="quiet mt-4">
                {offerOf(c.offer).name}, {priceOf(offerOf(c.offer))}. Tell me
                what yours should do, or start with a {call.minutes} minute
                call.
              </p>
            </div>
            <div className="row">
              <StartButton
                kind="main"
                tab="packages"
                pick={c.offer}
                about={c.name}
              >
                Start with yours
              </StartButton>
              <StartButton tab="call" about={c.name}>
                Book a call, {usd(call.price)}
              </StartButton>
            </div>
          </div>
        </section>

        <Link
          href={`/work/${next.slug}`}
          data-side={nextStill.side}
          className="scene night -mb-[clamp(28px,4vw,56px)]"
        >
          <Scene still={nextStill} />
          <div className="wrap flex min-h-[92svh] flex-col justify-end pt-24 pb-[clamp(72px,10vw,150px)]">
            <div className={nextStill.side ? 'md:ml-auto md:w-1/2' : undefined}>
              <p className="lead">Next story: {next.name}</p>
              <h2 className="mt-4 max-w-[13em]">{next.headline}</h2>
            </div>
          </div>
        </Link>
      </Over>
    </article>
  );
}
