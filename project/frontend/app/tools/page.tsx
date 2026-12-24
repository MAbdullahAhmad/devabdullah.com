import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { tools } from '@/content/tools';

export const metadata: Metadata = {
  title: 'Tools',
  description: 'Small free tools by Abdullah Ahmad.',
};

export default function Tools() {
  return (
    <section className="wrap case-head pb-[var(--gap)]!">
      <h1>Tools</h1>
      {tools.length ? (
        <ul className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {tools.map(({ name, text, href }) => (
            <li key={href}>
              <Link href={href} className="glass block h-full p-7">
                <h2 className="text-[2rem]">{name}</h2>
                <p className="quiet mt-3">{text}</p>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="glass mt-12 max-w-[44rem] p-[clamp(28px,4vw,56px)]">
          <h2 className="text-[clamp(1.8rem,3vw,2.8rem)]">
            The drawer is empty for now.
          </h2>
          <p className="quiet mt-4 max-w-[34em]">
            I’m going to keep small free tools here, the kind you need for two
            minutes. If there is one you keep looking for, tell me.
          </p>
          <Button asChild kind="main" className="mt-7">
            <Link href="/contact">Suggest a tool</Link>
          </Button>
        </div>
      )}
    </section>
  );
}
