'use client';

import { Check, Mail, MessageCircle, Minus, Plus, X } from 'lucide-react';
import { Dialog, Tabs } from 'radix-ui';
import { useId, useRef, useState, type ReactNode } from 'react';
import { Accordion } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import {
  call,
  extras,
  offerOf,
  offers,
  priceFaq,
  priceOf,
  usd,
} from '@/content/offers';
import { profile } from '@/content/profile';
import { faq } from '@/content/services';
import { cn } from '@/lib/cn';
import { gmailHref, mailtoHref, whatsappHref } from '@/lib/mailto';
import { both, slots, zone } from './slots';
import { useStart, type Tab } from './store';

const TABS: [Tab, string][] = [
  ['call', 'Book a call'],
  ['packages', 'Packages'],
  ['questions', 'Questions'],
];

/** A choice that looks like a card and works like a radio button. */
function Choice({
  name,
  checked,
  onPick,
  children,
  className,
}: {
  name: string;
  checked: boolean;
  onPick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label
      className={cn(
        'pick relative block cursor-pointer rounded-2xl px-4 py-3',
        className,
      )}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onPick}
        className="sr"
      />
      {children}
    </label>
  );
}

/** Name, email and notes, and the two ways to send it. */
function Send({
  subject,
  lines,
  notes,
  ready = true,
  hint,
}: {
  subject: string;
  lines: string[];
  notes: string;
  ready?: boolean;
  hint: string;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [mail, setMail] = useState<{
    to: string;
    subject: string;
    body: string;
  } | null>(null);
  const write = () => {
    const data = new FormData(form.current!);
    const get = (k: string) => String(data.get(k) ?? '').trim();
    return {
      to: profile.contact.email,
      subject: `${subject}: ${get('name')}`,
      body: [...lines, '', get('notes'), '', get('name'), get('email')]
        .filter((l, i, all) => l || all[i - 1])
        .join('\n'),
    };
  };
  const valid = () => ready && !!form.current?.reportValidity();
  return (
    <form
      ref={form}
      className="mt-7 grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid()) return;
        const next = write();
        setMail(next);
        location.href = mailtoHref(next);
      }}
    >
      <div className="two gap-4!">
        <div className="field">
          <label htmlFor={`${id}n`}>Your name</label>
          <input
            id={`${id}n`}
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={80}
          />
        </div>
        <div className="field">
          <label htmlFor={`${id}e`}>Email</label>
          <input
            id={`${id}e`}
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </div>
      </div>
      <div className="field">
        <label htmlFor={`${id}m`}>{notes}</label>
        <textarea id={`${id}m`} name="notes" rows={3} maxLength={900} />
      </div>
      <div className="row">
        <Button kind="main" type="submit" disabled={!ready}>
          <Mail aria-hidden="true" className="size-4.5" />
          Send by email
        </Button>
        <Button
          type="button"
          disabled={!ready}
          onClick={() => {
            if (!valid()) return;
            open(
              whatsappHref(profile.contact.whatsapp, write().body),
              '_blank',
              'noopener',
            );
          }}
        >
          <MessageCircle aria-hidden="true" className="size-4.5" />
          Send on WhatsApp
        </Button>
      </div>
      <p className="small quiet" role="status">
        {mail ? (
          <>
            Your email app should be open with this written. Nothing opened?{' '}
            <a
              className="underline"
              href={gmailHref(mail)}
              target="_blank"
              rel="noopener"
            >
              Open it in Gmail
            </a>
            .
          </>
        ) : (
          hint
        )}
      </p>
    </form>
  );
}

function BookCall({ about }: { about?: string }) {
  const [topic, setTopic] = useState<string>(call.topics[0]);
  const [days] = useState(() => slots(Date.now()));
  const [day, setDay] = useState(0);
  const [at, setAt] = useState<number | null>(null);
  const time = at ? both(at) : null;
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="font-display text-[clamp(1.7rem,2.4vw,2.3rem)] leading-tight font-normal">
          {call.minutes} minutes about your project
        </h3>
        <p className="font-display text-[clamp(1.7rem,2.4vw,2.3rem)]">
          {usd(call.price)}
        </p>
      </div>
      <p className="quiet mt-2 max-w-[42em]">
        Bring the idea, the slow page or the quote you are not sure about. If we
        work together afterwards, the fee comes off the price.
      </p>

      <fieldset className="mt-7">
        <legend className="mb-3 font-[620]">What is it about?</legend>
        <div className="flex flex-wrap gap-2.5">
          {call.topics.map((t) => (
            <Choice
              key={t}
              name="topic"
              checked={topic === t}
              onPick={() => setTopic(t)}
              className="rounded-full! py-2!"
            >
              {t}
            </Choice>
          ))}
        </div>
      </fieldset>

      {call.calendar ? (
        <iframe
          title="Pick a time"
          src={`https://cal.com/${call.calendar}?embed=true&layout=month_view&notes=${encodeURIComponent(topic)}`}
          className="mt-7 h-[620px] w-full rounded-2xl bg-white"
        />
      ) : (
        <>
          <fieldset className="mt-7">
            <legend className="mb-3 font-[620]">Which day?</legend>
            <div className="-mx-1 flex gap-2.5 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]">
              {days.map((d, i) => (
                <Choice
                  key={d.key}
                  name="day"
                  checked={day === i}
                  onPick={() => {
                    setDay(i);
                    setAt(null);
                  }}
                  className="shrink-0 py-2.5!"
                >
                  {d.label}
                </Choice>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-5">
            <legend className="mb-3 font-[620]">
              What time? <span className="quiet font-[460]">In {zone()}</span>
            </legend>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(6.6rem,1fr))] gap-2.5">
              {days[day]?.times.map((t) => (
                <Choice
                  key={t.at}
                  name="time"
                  checked={at === t.at}
                  onPick={() => setAt(t.at)}
                  className="px-2! py-2.5! text-center"
                >
                  {t.label}
                </Choice>
              ))}
            </div>
          </fieldset>
          <Send
            subject="Call request"
            ready={!!time}
            notes="What should I know before the call?"
            hint={
              time
                ? 'I confirm by reply, with a Google Meet link and how to pay. Nothing is charged here.'
                : 'Pick a time first.'
            }
            lines={[
              `I would like to book a ${call.minutes} minute call (${usd(call.price)}).`,
              `About: ${topic}${about ? `, after seeing ${about}` : ''}`,
              time ? `When: ${time.theirs} (${zone()})` : '',
              time ? `In Lahore: ${time.mine}` : '',
            ]}
          />
        </>
      )}
    </>
  );
}

function Packages({ first, about }: { first?: string; about?: string }) {
  const [id, setId] = useState(first ?? offers[0]!.id);
  const [added, setAdded] = useState<Record<string, number>>({});
  const [hours, setHours] = useState(10);
  const offer = offerOf(id);
  const list = extras.filter((x) => offer.extras.includes(x.id));
  const taken = list.filter((x) => added[x.id]);
  const once =
    offer.price * (offer.hourly ? hours : 1) +
    taken
      .filter((x) => !x.monthly)
      .reduce((s, x) => s + x.price * added[x.id]!, 0);
  const monthly = taken
    .filter((x) => x.monthly)
    .reduce((s, x) => s + x.price, 0);
  const total = `${offer.from ? 'from ' : ''}${usd(once)}${monthly ? ` + ${usd(monthly)} a month` : ''}`;
  const set = (k: string, n: number) =>
    setAdded((a) => ({ ...a, [k]: Math.max(0, Math.min(20, n)) }));

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-10">
      <fieldset>
        <legend className="mb-3 font-[620]">What do you need?</legend>
        <div className="grid gap-2.5">
          {offers.map((o) => (
            <Choice
              key={o.id}
              name="offer"
              checked={id === o.id}
              onPick={() => setId(o.id)}
            >
              <span className="flex items-baseline justify-between gap-4">
                <span className="font-[620]">{o.name}</span>
                <span className="num shrink-0">{priceOf(o)}</span>
              </span>
            </Choice>
          ))}
        </div>
      </fieldset>

      <div>
        <p className="lead">{offer.text}</p>
        <ul className="mt-4 grid gap-2">
          {offer.includes.map((x) => (
            <li key={x} className="flex gap-3">
              <Check
                aria-hidden="true"
                className="mt-1 size-4.5 shrink-0 text-accent-ink"
              />
              {x}
            </li>
          ))}
        </ul>

        {offer.hourly && (
          <div className="mt-7 flex items-center justify-between gap-4">
            <p className="font-[620]">Hours to begin with</p>
            <Count
              value={hours}
              label="hours"
              onChange={(n) => setHours(Math.max(1, Math.min(160, n)))}
            />
          </div>
        )}

        {list.length > 0 && (
          <fieldset className="mt-7">
            <legend className="mb-3 font-[620]">Make it yours</legend>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {list.map((x) => {
                const n = added[x.id] ?? 0;
                return (
                  <div
                    key={x.id}
                    className="pick relative flex items-center justify-between gap-3 rounded-2xl px-4 py-3"
                    data-on={n > 0 || undefined}
                  >
                    <label className="flex-1 cursor-pointer before:absolute before:inset-0 before:content-['']">
                      <input
                        type="checkbox"
                        className="sr"
                        checked={n > 0}
                        onChange={() => set(x.id, n ? 0 : 1)}
                      />
                      <span className="block leading-tight font-[580]">
                        {x.name}
                      </span>
                      <span className="small quiet num">
                        {usd(x.price)}
                        {x.monthly ? ' a month' : x.many ? ' each' : ''}
                      </span>
                    </label>
                    {x.many && n > 0 && (
                      <Count
                        value={n}
                        label={x.name}
                        onChange={(v) => set(x.id, v)}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </fieldset>
        )}

        <div className="window sticky -bottom-6 z-2 mt-7 flex flex-wrap items-baseline justify-between gap-x-6 border-t border-line-strong py-4 md:-bottom-9">
          <p className="font-[620]">
            {offer.hourly ? `${hours} hours` : 'Together'}
          </p>
          <p
            aria-live="polite"
            className="num font-display text-[clamp(1.8rem,2.8vw,2.7rem)] leading-tight"
          >
            {total}
          </p>
        </div>
        <Send
          subject={offer.name}
          notes="Tell me about it"
          hint="We agree on the exact scope before anything starts. Nothing is charged here."
          lines={[
            `I am interested in: ${offer.name} (${priceOf(offer)})`,
            offer.hourly ? `Hours to begin with: ${hours}` : '',
            taken.length
              ? `With: ${taken
                  .map(
                    (x) =>
                      (added[x.id]! > 1 ? `${added[x.id]} × ` : '') + x.name,
                  )
                  .join(', ')}`
              : '',
            `Together: ${total}`,
            about ? `I came from: ${about}` : '',
          ]}
        />
      </div>
    </div>
  );
}

function Count({
  value,
  label,
  onChange,
}: {
  value: number;
  label: string;
  onChange: (n: number) => void;
}) {
  return (
    <div className="relative z-1 flex items-center gap-1">
      <Button
        type="button"
        size="icon"
        className="size-9"
        aria-label={`Less, ${label}`}
        onClick={() => onChange(value - 1)}
      >
        <Minus className="size-4" />
      </Button>
      <span className="num w-9 text-center font-[620]" aria-live="polite">
        {value}
      </span>
      <Button
        type="button"
        size="icon"
        className="size-9"
        aria-label={`More, ${label}`}
        onClick={() => onChange(value + 1)}
      >
        <Plus className="size-4" />
      </Button>
    </div>
  );
}

/** Prices, packages, calls and questions in one window. */
export default function StartWindow() {
  const { open, tab, pick, about, close, show } = useStart();
  const go = (next: string) => {
    show({ tab: next as Tab, pick, about });
  };
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] animate-[fade_.25s_ease-out] bg-[#08080c]/60" />
        <Dialog.Content
          aria-describedby={undefined}
          className="glass window fixed inset-x-2 top-2 bottom-2 z-[71] flex animate-[lift_.45s_cubic-bezier(.16,.8,.24,1)] flex-col overflow-hidden text-ink md:inset-x-0 md:top-[5svh] md:bottom-auto md:mx-auto md:h-[min(90svh,860px)] md:w-[min(1080px,94vw)]"
        >
          <Tabs.Root
            value={tab}
            onValueChange={go}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 md:px-8 md:py-4">
              <Dialog.Title className="sr">Prices and booking</Dialog.Title>
              <Tabs.List
                aria-label="Prices and booking"
                className="-m-1.5 flex overflow-x-auto p-1.5 md:gap-1"
              >
                {TABS.map(([value, label]) => (
                  <Tabs.Trigger
                    key={value}
                    value={value}
                    className="shrink-0 rounded-full px-3 py-2.5 font-[580] max-md:text-[.9rem] max-md:px-2.5 transition-colors hover:bg-ink/8 data-[state=active]:bg-ink data-[state=active]:text-bg md:px-5"
                  >
                    {label}
                  </Tabs.Trigger>
                ))}
              </Tabs.List>
              <Dialog.Close asChild>
                <Button size="icon" aria-label="Close" className="shrink-0">
                  <X className="size-5" />
                </Button>
              </Dialog.Close>
            </div>
            <div
              key={tab}
              data-lenis-prevent
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 md:px-10 md:py-9"
            >
              <Tabs.Content value="call">
                <BookCall about={about} />
              </Tabs.Content>
              <Tabs.Content value="packages">
                <Packages key={pick} first={pick} about={about} />
              </Tabs.Content>
              <Tabs.Content value="questions">
                <Accordion items={[...priceFaq, ...faq]} />
              </Tabs.Content>
            </div>
          </Tabs.Root>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
