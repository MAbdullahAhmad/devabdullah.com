'use client';

import { Plus } from 'lucide-react';
import { Accordion as Base } from 'radix-ui';

export function Accordion({
  items,
}: {
  items: readonly { q: string; a: string }[];
}) {
  return (
    <Base.Root type="single" collapsible className="grid gap-3">
      {items.map(({ q, a }) => (
        <Base.Item key={q} value={q} className="glass rounded-3xl">
          <Base.Header>
            <Base.Trigger className="group flex w-full items-center justify-between gap-6 px-6 py-5 text-left text-[1.08rem] font-[580]">
              {q}
              <Plus
                aria-hidden="true"
                className="size-5 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-45"
              />
            </Base.Trigger>
          </Base.Header>
          <Base.Content>
            <p className="quiet max-w-[60ch] px-6 pb-6">{a}</p>
          </Base.Content>
        </Base.Item>
      ))}
    </Base.Root>
  );
}
