import Link from 'next/link';
import { Film } from '@/components/home/Film';
import { Strip } from '@/components/home/Strip';
import { Splash } from '@/components/Splash';
import { Button } from '@/components/ui/button';

export default function Home() {
  return (
    <>
      <Splash />
      <Film />
      <section className="overflow-clip py-[var(--gap)]">
        <div className="wrap flex flex-wrap items-end justify-between gap-8">
          <h2 className="max-w-[14ch]">Things I’ve built.</h2>
          <Button asChild>
            <Link href="/work">See all projects</Link>
          </Button>
        </div>
        <Strip />
      </section>
    </>
  );
}
