'use client';

import { useTheme } from 'next-themes';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import portrait from '@/assets/portrait.webp';
import { Button } from '@/components/ui/button';
import { StartButton } from '@/components/start/StartButton';
import { call, usd } from '@/content/offers';
import { projects } from '@/content/work';
import {
  after,
  broke,
  built,
  crowd,
  hurry,
  looks,
  LOOKS_END,
  stops,
  sunk,
} from '@/film/scenes';
import { SCROLL, secondAt } from '@/film/pace';
import { film, useLoading } from '@/film/store';
import { cn } from '@/lib/cn';
import { useMedia, useMounted } from '@/lib/media';
import { Chapters } from './Chapters';
import { Looks } from './Looks';

const load = () => import('@/film/Stage');
const Stage = dynamic(load, { ssr: false });
// Don't wait for the page to wake up before asking for the 3D code.
if (typeof window !== 'undefined') void load();

const LABELS = [
  { spot: 'display', href: '/work', text: 'Projects' },
  { spot: 'laptop', href: '/work/eigendots', text: 'EigenDots' },
  { spot: 'frame', href: '/about', text: 'About me' },
  { spot: 'tablet', href: '/work/1016-visualizer', text: '1016 Visualizer' },
  { spot: 'phone', href: '/work/htask', text: 'HTask' },
] as const;

const shown = sunk.map((n) => projects.find((p) => p.name === n)!);

function canDraw() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

const BY_SUN = new Set([
  'Mercury',
  'Venus',
  'Earth',
  'Mars',
  'Jupiter',
  'Saturn',
  'Uranus',
  'Neptune',
]);
/** On which side of its pin each country's name stands. */
const PIN: Record<string, string> = {
  'United States': '-translate-x-1/2 -translate-y-[150%]',
  'United Kingdom': '-translate-x-[104%] -translate-y-[120%]',
  Europe: '-translate-x-1/2 -translate-y-[170%]',
  'Saudi Arabia': '-translate-x-[108%] translate-y-[10%]',
  UAE: '-translate-x-[10%] translate-y-[45%]',
  Lahore: 'translate-x-[8%] -translate-y-[130%] bg-rose!',
};
const PLACES = [...BY_SUN, ...Object.keys(PIN)];

/** Text that appears for a while. `film/Rig.tsx` fades it with the scroll. */
function During({
  from,
  to,
  fade,
  className,
  children,
}: {
  from: number;
  to: number;
  fade?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-from={from}
      data-to={to}
      data-fade={fade}
      className={cn('absolute', className)}
      style={{ opacity: 0, visibility: 'hidden' }}
    >
      {children}
    </div>
  );
}

/** A piece of text beside the scene: on a side on wide screens, on top on
 *  phones. */
function Note({
  from,
  to,
  side = 'left',
  title,
  children,
}: {
  from: number;
  to: number;
  side?: 'left' | 'right';
  title: string;
  children: ReactNode;
}) {
  return (
    <During
      from={from}
      to={to}
      className={cn(
        'film-note inset-x-[var(--pad)] top-[96px] md:inset-x-auto md:top-1/2 md:w-[min(24rem,31vw)] md:[transform:translateY(-50%)]',
        side === 'left' ? 'md:left-[var(--pad)]' : 'md:right-[var(--pad)]',
      )}
    >
      <div className="glass p-5 md:p-8">
        <h2 className="text-[clamp(1.7rem,2.7vw,2.7rem)]">{title}</h2>
        <div className="text-ink/90 mt-3 max-md:text-[.95rem] md:mt-4">
          {children}
        </div>
      </div>
    </During>
  );
}

const More = ({ href, children }: { href: string; children: ReactNode }) => (
  <Button asChild kind="main" className="mt-4 min-h-11 px-5 md:mt-6">
    <Link href={href}>{children}</Link>
  </Button>
);

/** A few words on their own in the middle of the picture. */
const Alone = ({
  from,
  to,
  className,
  children,
}: {
  from: number;
  to: number;
  className?: string;
  children: ReactNode;
}) => (
  <During
    from={from}
    to={to}
    className={cn('inset-x-[var(--pad)] text-center', className)}
  >
    <h2 className="mx-auto max-w-[14ch] text-[clamp(2.7rem,7.2vw,7.4rem)] leading-[.98]">
      {children}
    </h2>
  </During>
);

const Go = ({
  p,
  className,
  children,
}: {
  p: (typeof shown)[number];
  className: string;
  children: ReactNode;
}) =>
  p.slug ? (
    <Link href={`/work/${p.slug}`} className={className}>
      {children}
    </Link>
  ) : (
    <a href={p.href} target="_blank" rel="noopener" className={className}>
      {children}
    </a>
  );

/** The same story as plain text and pictures, for reduced motion and for
 *  browsers that can't draw the film. */
function Told() {
  const parts = [
    ...stops,
    {
      title: 'Every product gets its own look',
      text: 'EigenDots, KidGround, A2 Properties and 1016 look nothing alike, because the people using them are nothing alike.',
    },
    { title: crowd.map((c) => c.text).join(' '), text: hurry.text },
    ...built,
    after.night,
    after.answer,
    after.world,
  ];
  return (
    <div className="wrap py-[var(--gap)]">
      <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {parts.map((p) => (
          <li key={p.title} className="glass p-7">
            <h2 className="text-[clamp(1.5rem,2.1vw,2.1rem)]">{p.title}</h2>
            <p className="quiet mt-3">{p.text}</p>
          </li>
        ))}
      </ul>
      <h2 className="mt-[var(--gap)]">Projects</h2>
      <ul className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-2">
        {shown.map((p) => (
          <li key={p.name}>
            <Go p={p} className="block">
              <Image
                src={p.img!}
                alt=""
                sizes="(max-width: 760px) 100vw, 50vw"
                className="aspect-[1/0.6] w-full rounded-[22px] object-cover object-top"
              />
              <h3 className="mt-4">{p.name}</h3>
              <p className="quiet">{p.line}</p>
            </Go>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The home page's film. Scrolling moves it, forward and back. The plain
 *  sections (`children`) pass over its last picture. */
export function Film({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const still = useMedia('(prefers-reduced-motion: reduce)');
  const mounted = useMounted();
  const { ready, failed, set } = useLoading();
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!canDraw()) set({ failed: true, ready: true });
    return () => set({ ready: false, failed: false });
  }, [set]);

  const plain = still || failed;
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const { top, height } = el.getBoundingClientRect();
      const run = height - innerHeight;
      const over = Math.min(1, Math.max(0, (-top - run) / innerHeight));
      // the last seconds play while the first plain section comes in
      film.second = plain
        ? 0
        : secondAt(Math.min(1, Math.max(0, -top / run))) + over * 2;
      setPlaying(film.second > 0.3);
      // Without the film, the menu follows the dark hero by itself.
      if (plain)
        document.documentElement.toggleAttribute(
          'data-night',
          -top < height - 80,
        );
    };
    update();
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    return () => {
      removeEventListener('scroll', update);
      removeEventListener('resize', update);
      document.documentElement.removeAttribute('data-night');
    };
  }, [plain]);

  const drawn = ready && !failed;
  const { night, answer, showroom, world, tools } = after;
  return (
    <section ref={root} data-film className="relative z-1">
      <div className="sticky top-0 h-svh min-h-[560px] overflow-hidden bg-bg">
        {mounted && !failed && (
          <Stage
            theme={resolvedTheme === 'light' ? 'light' : 'dark'}
            still={still}
          />
        )}

        <div className="night absolute inset-0" inert={playing}>
          {failed && (
            <div className="absolute inset-0 bg-bg">
              <Image
                src={portrait}
                alt=""
                priority
                sizes="(max-width: 760px) 90vw, 50vw"
                className="absolute right-0 bottom-0 h-[62%] w-auto object-contain md:right-[4vw] md:h-[86%]"
              />
            </div>
          )}
          {/* The 3D scene draws the same words; this copy is for readers and
              for browsers that can't draw it. */}
          <h1
            className={cn(
              'pointer-events-none absolute top-[14svh] left-[var(--pad)] max-w-[8ch] md:top-[24svh]',
              drawn && 'opacity-0',
            )}
          >
            The demo is the easy part.
          </h1>
          <div
            className={cn(
              'absolute inset-x-0 bottom-0 px-[var(--pad)] pb-[max(28px,5svh)] transition-[opacity,translate] duration-500',
              playing && '-translate-y-6 opacity-0',
            )}
          >
            <div className="hero-card max-w-[26.5rem] md:max-w-[min(26.5rem,34vw)]">
              <p className="lead font-[560]">
                I build software that keeps working.
              </p>
              <p className="text-ink/85 mt-2 max-md:text-[.95rem]">
                I’m Abdullah Ahmad, a senior AI and full-stack engineer in
                Lahore.{' '}
                <span className="max-md:hidden [@media(max-height:680px)]:hidden">
                  I design it, write it and look after it once people depend on
                  it.
                </span>
              </p>
              <div className="row mt-5">
                <Button asChild kind="main" className="max-md:min-h-11">
                  <Link href="/work">See projects</Link>
                </Button>
                <Button asChild className="max-md:min-h-11">
                  <Link href="/contact">Contact me</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {!plain && (
          <>
            <During from={4.9} to={7.2} className="inset-0">
              {LABELS.map(({ spot, href, text }) => (
                <Link
                  key={spot}
                  href={href}
                  data-spot={spot}
                  className="glass glass-solid absolute top-0 left-0 hidden rounded-full px-4 py-2 text-[.88rem] font-[580] whitespace-nowrap hover:text-accent-ink md:block"
                >
                  {text}
                </Link>
              ))}
              <div className="glass absolute inset-x-[var(--pad)] top-[96px] max-w-[21rem] rounded-[28px] p-6 md:right-auto md:p-7">
                <h2 className="text-[clamp(1.8rem,2.7vw,2.6rem)]">
                  This is my desk.
                </h2>
                <p className="text-ink/85 mt-3 md:max-[1200px]:hidden">
                  Everything on these screens is a product I worked on, shown
                  with sample data.
                  <span className="max-md:hidden"> Pick one to open it.</span>
                </p>
              </div>
            </During>

            <Alone
              from={10}
              to={15.2}
              className="top-[13svh] transition-colors duration-200 in-data-night:text-[#f4f4f7] md:top-[15svh]"
            >
              This is how I build.
            </Alone>

            {stops.map((s) => (
              <Note
                key={s.id}
                from={s.from}
                to={s.to}
                side={s.x > 0 ? 'left' : 'right'}
                title={s.title}
              >
                <p>{s.text}</p>
                <More href={s.link[1]}>See {s.link[0]}</More>
              </Note>
            ))}

            <During
              from={looks[0].at - 0.3}
              to={LOOKS_END}
              className="inset-x-[var(--pad)] top-[92px] md:top-1/2 md:right-auto md:w-[min(43vw,76svh)] md:[transform:translateY(-50%)]"
            >
              <Looks />
            </During>

            {crowd.map((c) => (
              <Alone
                key={c.text}
                from={c.from}
                to={c.to}
                className="top-[13svh] md:top-[14svh]"
              >
                {c.text}
              </Alone>
            ))}

            <Note from={hurry.from} to={hurry.to} title={hurry.title}>
              <p>{hurry.text}</p>
              <p className="small mt-3 opacity-75">A simulation.</p>
            </Note>
            <Alone
              from={broke.from}
              to={broke.to}
              className="top-1/2 [transform:translateY(-50%)]"
            >
              {broke.text}
            </Alone>
            {built.map((b) => (
              <Note key={b.title} from={b.from} to={b.to} title={b.title}>
                <p>{b.text}</p>
              </Note>
            ))}

            <div
              data-projects
              className="absolute inset-0"
              style={{ visibility: 'hidden' }}
            >
              <div data-title className="absolute top-0 left-0">
                <h2 className="-translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[clamp(2.6rem,5.4vw,5.2rem)] text-white">
                  Selected projects
                </h2>
              </div>
              {shown.map((p, i) => (
                <div
                  key={p.name}
                  data-project={i}
                  className="absolute top-0 left-0 text-white"
                >
                  <Go p={p} className="group block pt-[var(--pic)]">
                    <span className="flex items-baseline justify-between gap-4 pt-3 [text-shadow:0_1px_14px_rgb(0_10_50/.6)]">
                      <span>
                        <span className="block text-[1.12rem] leading-tight font-[600] group-hover:underline">
                          {p.name}
                        </span>
                        <span className="mt-1 block text-[.92rem] leading-snug text-white/85 max-md:hidden">
                          {p.line}
                        </span>
                      </span>
                    </span>
                  </Go>
                </div>
              ))}
            </div>

            <div className="night">
              <Note from={night.from} to={night.to} title={night.title}>
                <p>{night.text}</p>
                <p className="small mt-3 opacity-75">A simulation.</p>
              </Note>
              <div
                data-spot="status"
                className="absolute top-0 left-0 max-md:top-[36svh] max-md:left-1/2 max-md:transform-none!"
              >
                {night.steps.map((x) => (
                  <During
                    key={x.text}
                    from={x.from}
                    to={x.to}
                    fade={0.14}
                    className="w-max max-w-[78vw]"
                  >
                    <p className="flex -translate-x-1/2 items-center gap-3 font-display text-[clamp(1.35rem,2.1vw,2.1rem)] leading-tight [text-shadow:0_2px_18px_rgb(0_0_0/.8)]">
                      <i
                        className={cn(
                          'size-3 shrink-0 rounded-full',
                          x.tone === 'ok' && 'bg-[#46d08a]',
                          x.tone === 'bad' && 'bg-[#ff4d57]',
                          x.tone === 'busy' && 'bg-[#ffb454]',
                        )}
                      />
                      {x.text}
                    </p>
                  </During>
                ))}
              </div>
            </div>
            <Note from={answer.from} to={answer.to} title={answer.title}>
              <p>{answer.text}</p>
              <StartButton
                tab="call"
                about={answer.title}
                className="mt-4 min-h-11 px-5"
              >
                Talk about yours, {usd(call.price)}
              </StartButton>
              <p className="small mt-3 opacity-75">
                A simulation with made-up messages.
              </p>
            </Note>
            <Note
              from={showroom.from}
              to={showroom.to}
              side="right"
              title={showroom.title}
            >
              <p>{showroom.text}</p>
              <More href={showroom.link[1]}>See {showroom.link[0]}</More>
            </Note>
            <div className="night">
              <Note from={world.from} to={world.to} title={world.title}>
                <p>{world.text}</p>
              </Note>
              {/* Names of planets and countries. `film/Space.tsx` moves them. */}
              {PLACES.map((name) => (
                <span
                  key={name}
                  data-place={name}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0"
                  style={{ opacity: 0 }}
                >
                  <span
                    className={cn(
                      'absolute left-0 whitespace-nowrap',
                      BY_SUN.has(name)
                        ? '-translate-x-1/2 -translate-y-full text-[.78rem] text-white/75'
                        : 'rounded-full bg-white px-3 py-1 text-[.82rem] font-[600] text-[#15151b]',
                      PIN[name],
                    )}
                  >
                    {name}
                  </span>
                </span>
              ))}
            </div>
            <Note from={tools.from} to={tools.to} title={tools.title}>
              <p>{tools.text}</p>
              <More href={tools.link[1]}>Open {tools.link[0]}</More>
            </Note>
          </>
        )}
      </div>

      {/* The length of the film. The picture above stays pinned over it. */}
      <div
        ref={track}
        data-track
        className={cn(
          'pointer-events-none',
          plain
            ? '-mt-[100svh] h-svh'
            : '-mt-[100svh] h-[calc(var(--film)*25svh)] md:h-[calc(var(--film)*31svh)]',
        )}
        style={{ '--film': SCROLL } as CSSProperties}
      />
      {plain && mounted && (
        <div className="relative bg-bg">
          <Told />
        </div>
      )}
      <div data-calm className="calm relative">
        {children}
      </div>
      {!plain && <Chapters />}
    </section>
  );
}
