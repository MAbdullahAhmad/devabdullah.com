import Link from 'next/link';
import { Scene } from '@/components/Cover';
import { services } from '@/content/services';
import { stills } from '@/content/stills';

const PIC = [
  stills.dots,
  stills.hotel,
  stills.trucks,
  stills.car,
  stills.phone,
  stills.broken,
];

/** The six kinds of work, each on a scene that shows it. */
export function ServiceRows() {
  return (
    <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
      {services.map(({ title, text, example: [name, href] }, i) => (
        <li key={title}>
          <Link
            href={href}
            className="scene scene-top night flex min-h-[25rem] flex-col justify-end rounded-[var(--radius-panel)] p-6 md:aspect-[16/11] md:min-h-0 md:p-9"
          >
            <Scene
              still={PIC[i]!}
              wideOnly
              sizes="(max-width: 767px) 170vw, 60vw"
            />
            <h2 className="text-[clamp(1.75rem,2.7vw,2.7rem)]">{title}</h2>
            <p className="mt-3 max-w-[31em] text-ink/85">{text}</p>
            <p className="mt-4 font-[580] underline decoration-ink/40 underline-offset-4">
              See {name}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
