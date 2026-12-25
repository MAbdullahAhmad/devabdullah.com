import type { StaticImageData } from 'next/image';
import tAbout from '@/assets/stills/t-about.webp';
import tBroken from '@/assets/stills/t-broken.webp';
import tCar from '@/assets/stills/t-car.webp';
import tCrowd from '@/assets/stills/t-crowd.webp';
import tDesk from '@/assets/stills/t-desk.webp';
import tDots from '@/assets/stills/t-dots.webp';
import tDrawer from '@/assets/stills/t-drawer.webp';
import tEarth from '@/assets/stills/t-earth.webp';
import tHotel from '@/assets/stills/t-hotel.webp';
import tOrbits from '@/assets/stills/t-orbits.webp';
import tPhone from '@/assets/stills/t-phone.webp';
import tPlan from '@/assets/stills/t-plan.webp';
import tRoute from '@/assets/stills/t-route.webp';
import tTrucks from '@/assets/stills/t-trucks.webp';
import tTunnel from '@/assets/stills/t-tunnel.webp';
import tWindow from '@/assets/stills/t-window.webp';
import wAbout from '@/assets/stills/w-about.webp';
import wBroken from '@/assets/stills/w-broken.webp';
import wCar from '@/assets/stills/w-car.webp';
import wCrowd from '@/assets/stills/w-crowd.webp';
import wDesk from '@/assets/stills/w-desk.webp';
import wDots from '@/assets/stills/w-dots.webp';
import wDrawer from '@/assets/stills/w-drawer.webp';
import wEarth from '@/assets/stills/w-earth.webp';
import wHotel from '@/assets/stills/w-hotel.webp';
import wOrbits from '@/assets/stills/w-orbits.webp';
import wPhone from '@/assets/stills/w-phone.webp';
import wPlan from '@/assets/stills/w-plan.webp';
import wRoute from '@/assets/stills/w-route.webp';
import wTrucks from '@/assets/stills/w-trucks.webp';
import wTunnel from '@/assets/stills/w-tunnel.webp';
import wWindow from '@/assets/stills/w-window.webp';

export interface Still {
  /** For wide screens. */
  wide: StaticImageData;
  /** For phones held upright. */
  tall: StaticImageData;
  /** Where the text goes, so it doesn't cover the subject. */
  side?: 'right';
  /** How far the tall one moves up, in percent, to clear the text below. */
  lift?: number;
  /** Which part to keep when the picture is cropped. */
  at?: string;
}

/** Pictures from the film on the home page, used on the other pages. */
export const stills = {
  about: { wide: wAbout, tall: tAbout, lift: 20, at: '72% 50%' },
  broken: { wide: wBroken, tall: tBroken },
  car: { wide: wCar, tall: tCar, lift: 26, at: '78% 50%' },
  crowd: { wide: wCrowd, tall: tCrowd },
  desk: { wide: wDesk, tall: tDesk, lift: 34 },
  dots: { wide: wDots, tall: tDots, lift: 26, at: '75% 50%' },
  drawer: { wide: wDrawer, tall: tDrawer, lift: 34, at: '75% 80%' },
  earth: { wide: wEarth, tall: tEarth, lift: 24, at: '72% 50%' },
  hotel: { wide: wHotel, tall: tHotel, lift: 27, side: 'right', at: '30% 50%' },
  orbits: { wide: wOrbits, tall: tOrbits, lift: 8 },
  phone: { wide: wPhone, tall: tPhone, lift: 30 },
  plan: { wide: wPlan, tall: tPlan, lift: 30, at: '80% 50%' },
  route: { wide: wRoute, tall: tRoute },
  trucks: {
    wide: wTrucks,
    tall: tTrucks,
    lift: 30,
    side: 'right',
    at: '28% 50%',
  },
  tunnel: { wide: wTunnel, tall: tTunnel },
  window: { wide: wWindow, tall: tWindow, lift: 16 },
} satisfies Record<string, Still>;

/** The picture that opens each case study. */
export const caseStill: Record<string, Still> = {
  carrierscout: stills.trucks,
  eigendots: stills.dots,
  htask: stills.hotel,
  '1016-visualizer': stills.car,
  talosian: stills.orbits,
  eigenpipe: stills.tunnel,
  'object-following-drone': stills.crowd,
};
