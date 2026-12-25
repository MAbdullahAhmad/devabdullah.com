import { Footer } from '@/components/Footer';
import { Calm } from '@/components/home/Calm';
import { End } from '@/components/home/End';
import { Film } from '@/components/home/Film';
import { Splash } from '@/components/Splash';

export default function Home() {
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
