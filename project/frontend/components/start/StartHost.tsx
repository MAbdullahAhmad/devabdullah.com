'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { offers } from '@/content/offers';
import { useStart, type Tab } from './store';

const StartWindow = dynamic(() => import('./StartWindow'), { ssr: false });

/** Loads the window the first time it is needed, or when a link asks for it. */
export function StartHost() {
  const open = useStart((s) => s.open);
  const [used, setUsed] = useState(false);
  if (open && !used) setUsed(true);

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const tab = q.get('start') as Tab | null;
    if (!tab || !['call', 'packages', 'questions'].includes(tab)) return;
    const pick = q.get('pick') ?? undefined;
    useStart.getState().show({
      tab,
      pick: offers.some((o) => o.id === pick) ? pick : undefined,
    });
  }, []);

  return used ? <StartWindow /> : null;
}
