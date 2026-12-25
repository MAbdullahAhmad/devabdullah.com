'use client';

import {
  ChevronDown,
  CircleHelp,
  FileText,
  Menu as Bars,
  Sparkles,
  Tag,
  Wrench,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dialog } from 'radix-ui';
import { useState } from 'react';
import { cn } from '@/lib/cn';
import { ThemeToggle } from './Theme';
import { Button } from './ui/button';
import { Menu, MenuContent, MenuItem, MenuTrigger } from './ui/menu';

const LINKS = [
  ['/work', 'Projects'],
  ['/services', 'Services'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
] as const;

const MORE = [
  {
    href: '/services#pricing',
    label: 'Prices',
    text: 'Packages, hourly work and calls',
    Icon: Tag,
  },
  {
    href: '/resume',
    label: 'Résumé',
    text: 'Read it or download it',
    Icon: FileText,
  },
  {
    href: '/tools',
    label: 'Tools',
    text: 'What I reach for',
    Icon: Wrench,
  },
  {
    href: '/resume#skills',
    label: 'Skills',
    text: 'What I work with',
    Icon: Sparkles,
  },
  {
    href: '/services#faq',
    label: 'FAQ',
    text: 'Common questions',
    Icon: CircleHelp,
  },
] as const;

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const current = (href: string) =>
    path.startsWith(href) ? 'page' : undefined;

  return (
    <header className="site pointer-events-none fixed inset-x-0 top-0 z-50 px-[max(12px,calc(var(--pad)-24px))] pt-3 md:pt-4">
      <div className="glass header-bar pointer-events-auto mx-auto flex h-[62px] max-w-[1600px] items-center justify-between rounded-full pr-2 pl-6">
        <Link
          href="/"
          className="font-display text-[1.32rem] leading-none tracking-[-.01em]"
        >
          Abdullah Ahmad
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {LINKS.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={current(href)}
              className={cn(
                'rounded-full px-4 py-2.5 font-[540] transition-colors hover:bg-ink/8',
                current(href) && 'bg-ink/8',
              )}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Menu>
            <MenuTrigger asChild>
              <Button className="group hidden min-h-11 gap-1.5 py-0 pr-3.5 pl-5 md:inline-flex">
                More
                <ChevronDown
                  aria-hidden="true"
                  className="size-4 transition-transform group-data-[state=open]:rotate-180"
                />
              </Button>
            </MenuTrigger>
            <MenuContent>
              {MORE.map(({ href, label, text, Icon }) => (
                <MenuItem key={label} asChild>
                  <Link href={href}>
                    <Icon
                      aria-hidden="true"
                      className="size-5 text-accent-ink"
                    />
                    <span>
                      <span className="block leading-tight font-[580]">
                        {label}
                      </span>
                      <span className="small quiet">{text}</span>
                    </span>
                  </Link>
                </MenuItem>
              ))}
            </MenuContent>
          </Menu>

          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger asChild>
              <Button
                size="icon"
                className="md:hidden"
                aria-label="Open the menu"
              >
                <Bars className="size-5" />
              </Button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-[60] bg-[#08080c]/55" />
              <Dialog.Content
                aria-describedby={undefined}
                className="glass glass-solid fixed inset-x-3 top-3 z-[61] max-h-[calc(100svh-24px)] animate-[pop_.2s_ease-out] overflow-y-auto rounded-[32px] p-6 text-ink"
              >
                <div className="flex items-center justify-between">
                  <Dialog.Title className="font-display text-[1.32rem]">
                    Menu
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <Button size="icon" aria-label="Close the menu">
                      <X className="size-5" />
                    </Button>
                  </Dialog.Close>
                </div>
                <nav aria-label="Main" className="mt-4 grid">
                  {LINKS.map(([href, label]) => (
                    <Link
                      key={href}
                      href={href}
                      aria-current={current(href)}
                      onClick={() => setOpen(false)}
                      className="py-2 font-display text-[2.1rem] leading-tight"
                    >
                      {label}
                    </Link>
                  ))}
                  <div className="mt-4 grid grid-cols-2 gap-x-4 border-t border-line pt-3">
                    {MORE.map(({ href, label }) => (
                      <Link
                        key={label}
                        href={href}
                        onClick={() => setOpen(false)}
                        className="py-2.5 font-[540]"
                      >
                        {label}
                      </Link>
                    ))}
                  </div>
                </nav>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
