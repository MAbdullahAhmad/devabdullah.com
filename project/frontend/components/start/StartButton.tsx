'use client';

import type { MouseEvent, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { startHref, useStart, type Tab } from './store';

/** Opens the prices window here. As a link it also works in a new tab. */
export function StartButton({
  tab,
  pick,
  about,
  kind,
  className,
  children,
}: {
  tab: Tab;
  pick?: string;
  about?: string;
  kind?: 'main' | 'glass';
  className?: string;
  children: ReactNode;
}) {
  const show = useStart((s) => s.show);
  const open = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    show({ tab, pick, about });
  };
  return (
    <Button asChild kind={kind} className={className}>
      <a href={startHref({ tab, pick })} onClick={open}>
        {children}
      </a>
    </Button>
  );
}
