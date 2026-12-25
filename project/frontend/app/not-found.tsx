import Link from 'next/link';
import { Cover } from '@/components/Cover';
import { Button } from '@/components/ui/button';
import { stills } from '@/content/stills';

export default function NotFound() {
  return (
    <Cover still={stills.broken} rest>
      <h1>Well, this broke.</h1>
      <p className="lead mt-6">
        There is no page at this address. It may have moved, or the link has a
        typo.
      </p>
      <div className="row mt-8">
        <Button asChild kind="main">
          <Link href="/">Go to the start</Link>
        </Button>
        <Button asChild>
          <Link href="/work">See the work</Link>
        </Button>
      </div>
    </Cover>
  );
}
