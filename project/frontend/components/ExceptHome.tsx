'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/** The home page has its own ending, with the footer already in it. */
export function ExceptHome({ children }: { children: ReactNode }) {
  return usePathname() === '/' ? null : children;
}
