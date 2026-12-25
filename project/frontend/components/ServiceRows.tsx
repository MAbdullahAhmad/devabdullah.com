import Image from 'next/image';
import Link from 'next/link';
import car from '@/assets/car-visualizer.webp';
import sales from '@/assets/dots-sales.webp';
import dots from '@/assets/p-eigendots.webp';
import enta from '@/assets/p-enta.webp';
import leads from '@/assets/p-leadshub.webp';
import scout from '@/assets/scout-home.webp';
import { Scene } from '@/components/Cover';
import { PriceButton } from '@/components/start/Pricing';
import { services } from '@/content/services';
import { stills } from '@/content/stills';

/** A real screen of the example project, and the light behind it. */
const PIC = [
  [dots, stills.dots],
  [enta, stills.hotel],
  [leads, stills.trucks],
  [car, stills.car],
  [sales, stills.phone],
  [scout, stills.broken],
] as const;

/** The six kinds of work, each with a real product that shows it. */
export function ServiceRows() {
  return (
    <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
      {services.map(({ title, text, offer, example: [name, href] }, i) => (
        <li
          key={title}
          className="scene night group flex h-full flex-col rounded-[var(--radius-panel)] p-3 md:p-4"
        >
          <div className="haze">
            <Scene still={PIC[i]![1]} sizes="40vw" />
          </div>
          <div className="screen aspect-[16/9.4] rounded-[calc(var(--radius-panel)-8px)]!">
            <Image
              src={PIC[i]![0]}
              alt=""
              sizes="(max-width: 767px) 92vw, 46vw"
            />
          </div>
          <div className="flex flex-1 flex-col px-3 pt-6 pb-4 md:px-5 md:pb-5">
            <h2 className="text-[clamp(1.75rem,2.5vw,2.5rem)]">{title}</h2>
            <p className="mt-3 mb-6 max-w-[31em] text-ink/85">{text}</p>
            <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3">
              <PriceButton pick={offer} about={title} />
              <Link
                href={href}
                className="py-2 font-[580] underline decoration-ink/40 underline-offset-4 hover:decoration-ink"
              >
                See {name}
              </Link>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
