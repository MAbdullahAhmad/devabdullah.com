import { preload } from 'react-dom';
import car from '@/assets/car-visualizer.webp';
import portrait from '@/assets/portrait.webp';
import inbox from '@/assets/s-inbox.webp';
import kiosk from '@/assets/s-kiosk.webp';
import { Footer } from '@/components/Footer';
import { Calm } from '@/components/home/Calm';
import { End } from '@/components/home/End';
import { Film } from '@/components/home/Film';
import { Splash } from '@/components/Splash';
import { projects } from '@/content/work';
import { first, then } from '@/film/files';
import { sunk } from '@/film/scenes';

/** Pictures of the products, shown on the screens inside the film. */
const shown = [portrait, car, inbox, kiosk]
  .concat(sunk.map((n) => projects.find((p) => p.name === n)?.img ?? portrait))
  .map((p) => p.src);
const pictures = [...new Set([...then, ...shown])];

export default function Home() {
  // The scene's files start together with the code, not after it.
  for (const f of first) preload(f, { as: 'fetch', crossOrigin: 'anonymous' });
  for (const f of pictures)
    preload(f, { as: 'image', crossOrigin: 'anonymous', fetchPriority: 'low' });
  return (
    <>
      <Splash />
      <Film>
        <Calm />
      </Film>
      <End>
        <Footer />
      </End>
    </>
  );
}
