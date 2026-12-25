'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/** Loads demo mode only when the address asks for it. See `run.ts`. */
export function Demo() {
  const router = useRouter();
  useEffect(() => {
    if (new URLSearchParams(location.search).get('demo') !== '1') return;
    let on = true;
    let stop: (() => void) | undefined;
    void import('./run').then(({ run }) => {
      if (on) stop = run((path) => router.replace(path));
    });
    return () => {
      on = false;
      stop?.();
    };
  }, [router]);
  return null;
}
