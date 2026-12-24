import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Pullback } from '@/components/Pullback';
import { Car } from '@/components/moments/Car';
import { Drone } from '@/components/moments/Drone';
import { Race } from '@/components/moments/Race';
import { Room } from '@/components/moments/Room';
import { Route } from '@/components/moments/Route';
import { Terminal } from '@/components/moments/Terminal';
import { Vault } from '@/components/moments/Vault';
import { cases, getCase } from '@/content/cases';

const demo: Record<string, { node: React.ReactNode; tone: string }> = {
  carrierscout: { node: <Race />, tone: '' },
  eigendots: { node: <Route />, tone: 'dark' },
  htask: { node: <Room />, tone: '' },
  '1016-visualizer': { node: <Car />, tone: 'mist' },
  talosian: { node: <Vault />, tone: 'dark' },
  eigenpipe: { node: <Terminal />, tone: '' },
  'object-following-drone': { node: <Drone />, tone: '' },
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
  // The drone and the visualizer already open with their own picture.
  const lead = slug !== 'object-following-drone' ? first : undefined;

  return (
    <article>
      <header className="wrap case-head">
        <h1>{c.headline}</h1>
        <div className="hero-foot">
          <p className="lead">
            <strong>{c.name}.</strong> {c.summary}
          </p>
          {c.live && (
            <a className="btn go" href={c.live.href}>
              {c.live.label}
            </a>
          )}
        </div>
        <dl className="facts">
          <div>
            <dt>What it is</dt>
            <dd className="quiet">{c.what}</dd>
          </div>
          <div>
            <dt>My part</dt>
            <dd className="quiet">{c.part}</dd>
          </div>
          <div>
            <dt>Built with</dt>
            <dd className="quiet">{c.stack}</dd>
          </div>
        </dl>
      </header>

      {lead && !lead.tall && (
        <div className="wrap">
          <Pullback {...lead} from={1.5} />
        </div>
      )}

      <section className="sec">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <h2>The situation</h2>
          <div className="stack lead">
            {c.situation.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="sec dark">
        <div className="wrap">
          <h2 className="sr">What could go wrong</h2>
          <p className="risk">{c.risk}</p>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <h2>What I decided</h2>
          <div className="decisions">
            {c.decisions.map((x) => (
              <div key={x.title}>
                <h3>{x.title}</h3>
                <p className="body quiet" style={{ marginTop: 10 }}>
                  {x.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`sec ${d.tone}`}>
        <div className="wrap">
          <h2 style={{ marginBottom: 'clamp(32px,4vw,56px)' }}>Try it</h2>
          {d.node}
        </div>
      </section>

      {rest.length > 0 && (
        <section className="sec">
          <div className="wrap shots">
            {rest.map((s) => (
              <figure key={s.alt} className={s.tall ? 'tall' : undefined}>
                <Image
                  src={s.src}
                  alt={s.alt}
                  sizes={s.tall ? '420px' : '100vw'}
                  style={{ width: '100%' }}
                />
                <figcaption>{s.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <section className="sec mist">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <h2>Where it stands</h2>
          <div className="stack lead">
            {c.result.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <Link className="next" href={`/work/${next.slug}`}>
            <p className="who" style={{ margin: '0 0 14px' }}>
              Next story: {next.name}
            </p>
            <h2>{next.headline}</h2>
          </Link>
        </div>
      </section>
    </article>
  );
}
