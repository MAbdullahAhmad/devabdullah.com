import Image, { type StaticImageData } from 'next/image';
import kits from '@/assets/aero-kits.webp';
import forged from '@/assets/car-parts-site.webp';
import car from '@/assets/car-visualizer.webp';
import map from '@/assets/map-guide.webp';
import dots from '@/assets/p-eigendots.webp';
import kid from '@/assets/p-kidground.webp';
import { StartButton } from '@/components/start/StartButton';
import { offerOf, usd } from '@/content/offers';
import { looks } from '@/film/scenes';

const PAGES: Record<string, StaticImageData[]> = {
  EigenDots: [dots],
  KidGround: [kid],
  'A2 Properties': [map],
  '1016': [car, forged, kits],
};

/**
 * Real pages of four products on a turning reel. `film/Rig.tsx` sets the
 * numbers: --d is how far a page is from the front, --s how far it has
 * scrolled.
 */
export function Looks() {
  return (
    <div data-looks>
      <h2 className="text-[clamp(1.7rem,2.9vw,3rem)]">
        Every product gets its own look.
      </h2>
      <div className="relative mt-4 aspect-[16/10.6] [perspective:1400px] md:mt-7">
        {looks.map((l) => (
          <figure
            key={l.name}
            data-look
            className="absolute inset-0 m-0 [container-type:size] overflow-hidden rounded-[18px] bg-[#131317] shadow-[0_40px_80px_-30px_rgb(0_0_0/.75),0_0_0_1px_rgb(255_255_255/.16)] md:rounded-[24px]"
            style={{
              transform:
                'translate3d(calc(var(--d) * 70%), calc(var(--d) * var(--d) * 4%), calc(var(--d) * var(--d) * -340px)) rotateY(calc(var(--d) * -46deg + 7deg))',
              opacity: 'calc(1.25 - var(--d) * var(--d) * 1.1)',
            }}
          >
            <div
              className="will-change-transform"
              style={{
                transform:
                  'translateY(calc(var(--s) * min(0px, 100cqh - 100%)))',
              }}
            >
              {PAGES[l.name]!.map((src) => (
                <Image
                  key={src.src}
                  src={src}
                  alt=""
                  sizes="(max-width: 760px) 90vw, 640px"
                  className="block h-auto w-full"
                  style={
                    l.name === 'A2 Properties'
                      ? { height: '112cqh', objectFit: 'cover' }
                      : undefined
                  }
                />
              ))}
            </div>
          </figure>
        ))}
      </div>
      <div className="glass glass-solid relative z-20 mx-3 -mt-7 flex w-fit items-center gap-x-6 gap-y-3 rounded-3xl py-3 pr-3 pl-5 max-md:flex-wrap md:mx-6 md:-mt-8">
        <div className="grid">
          {looks.map((l) => (
            <p
              key={l.name}
              data-name
              className="[grid-area:1/1] text-[.95rem] leading-snug"
            >
              <strong>{l.name}.</strong> {l.text}
            </p>
          ))}
        </div>
        <StartButton
          tab="packages"
          pick="one-page"
          className="min-h-11 shrink-0 px-5 text-[.95rem]"
        >
          Yours from {usd(offerOf('one-page').price)}
        </StartButton>
      </div>
    </div>
  );
}
