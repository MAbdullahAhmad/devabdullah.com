import { Footer } from '@/components/Footer';
import { Calm } from '@/components/home/Calm';
import { End } from '@/components/home/End';
import { Film } from '@/components/home/Film';
import { Splash } from '@/components/Splash';
import { first } from '@/film/files';
import { preload } from 'react-dom';

export default function Home() {
  for (const f of first) preload(f, { as: 'fetch', crossOrigin: 'anonymous' });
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
