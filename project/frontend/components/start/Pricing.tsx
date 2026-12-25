import { Check } from 'lucide-react';
import { Scene } from '@/components/Cover';
import { call, offerOf, priceOf, usd, type Offer } from '@/content/offers';
import { stills } from '@/content/stills';
import { cn } from '@/lib/cn';
import { StartButton } from './StartButton';

const Includes = ({
  offer,
  className,
}: {
  offer: Offer;
  className?: string;
}) => (
  <ul className={cn('grid gap-2.5', className)}>
    {offer.includes.map((x) => (
      <li key={x} className="flex gap-3 leading-snug">
        <Check
          aria-hidden="true"
          className="mt-0.5 size-4.5 shrink-0 text-accent-ink"
        />
        {x}
      </li>
    ))}
  </ul>
);

function Card({ offer, action }: { offer: Offer; action: string }) {
  return (
    <li className="deal glass flex flex-col p-7 md:p-9">
      <h3 className="font-display text-[clamp(1.5rem,2vw,2rem)] leading-tight font-normal tracking-[-.015em]">
        {offer.name}
      </h3>
      <p className="num mt-3 font-display text-[clamp(2.3rem,3.6vw,3.6rem)] leading-none">
        {offer.from && (
          <span className="quiet mr-2 font-sans text-[1.05rem]">from</span>
        )}
        {usd(offer.price)}
      </p>
      <p className="quiet mt-4">{offer.text}</p>
      <Includes offer={offer} className="mt-5 mb-7" />
      <StartButton
        tab="packages"
        pick={offer.id}
        className="mt-auto self-start"
      >
        {action}
      </StartButton>
    </li>
  );
}

/** Every price in one place, on /services. */
export function Pricing() {
  const platform = offerOf('platform');
  const hourly = offerOf('hourly');
  return (
    <section id="pricing" className="wrap pt-[var(--gap)]">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <div>
          <h2>What it costs.</h2>
          <p className="lead quiet mt-5">
            In US dollars. Pick the closest one and change it to fit; we agree
            on the exact scope before anything starts.
          </p>
        </div>
        <StartButton tab="call">
          Not sure? Book a call, {usd(call.price)}
        </StartButton>
      </div>

      <ul className="mt-12 grid gap-4 md:gap-6 lg:grid-cols-3">
        {['one-page', 'portfolio', 'multi-page'].map((id) => (
          <Card key={id} offer={offerOf(id)} action="Make it yours" />
        ))}
      </ul>

      <div className="deal scene night mt-4 rounded-[var(--radius-panel)] p-7 md:mt-6 md:p-12">
        <div className="absolute inset-0 -z-10 opacity-45 [&_picture]:block [&_picture]:h-full">
          <Scene still={stills.plan} sizes="(max-width: 767px) 100vw, 92vw" />
        </div>
        <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
          <div className="flex flex-col">
            <h3 className="font-display text-[clamp(2.1rem,4vw,4rem)] leading-none font-normal tracking-[-.022em]">
              {platform.name}
            </h3>
            <p className="num mt-4 font-display text-[clamp(2.3rem,3.6vw,3.6rem)] leading-none">
              {usd(platform.price)}
            </p>
            <p className="lead mt-5 mb-8 text-ink/85">{platform.text}</p>
            <StartButton
              tab="packages"
              pick="platform"
              className="mt-auto self-start"
            >
              Plan the platform
            </StartButton>
          </div>
          <Includes
            offer={platform}
            className="content-center rounded-3xl bg-[#08080c]/55 p-6 backdrop-blur-md md:p-8"
          />
        </div>
      </div>

      <ul className="mt-4 grid gap-4 md:mt-6 md:gap-6 lg:grid-cols-2">
        <Card offer={offerOf('ai')} action="Tell me what it should do" />
        <Card offer={offerOf('software')} action="Tell me what to build" />
      </ul>

      <div className="deal glass mt-4 grid items-center gap-x-10 gap-y-5 p-7 md:mt-6 md:grid-cols-[auto_1fr_auto] md:p-9">
        <p className="num font-display text-[clamp(2.3rem,3.6vw,3.6rem)] leading-none">
          {usd(hourly.price)}
          <span className="quiet ml-2 font-sans text-[1.05rem]">an hour</span>
        </p>
        <p>{hourly.text}</p>
        <StartButton
          tab="packages"
          pick="hourly"
          className="justify-self-start"
        >
          Hire me by the hour
        </StartButton>
      </div>
    </section>
  );
}

/** The price of one kind of work, as a small secondary button. */
export const PriceButton = ({
  pick,
  about,
  className,
}: {
  pick: string;
  about?: string;
  className?: string;
}) => (
  <StartButton
    tab="packages"
    pick={pick}
    about={about}
    className={cn('min-h-11', className)}
  >
    {priceOf(offerOf(pick)).replace(/^f/, 'F')}
  </StartButton>
);
