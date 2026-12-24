import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

const button = cva('btn', {
  variants: {
    kind: { main: 'go', glass: '' },
    size: { normal: '', icon: 'size-11 min-h-0 p-0' },
  },
  defaultVariants: { kind: 'glass', size: 'normal' },
});

export function Button({
  className,
  kind,
  size,
  asChild,
  ...props
}: ComponentProps<'button'> &
  VariantProps<typeof button> & { asChild?: boolean }) {
  const As = asChild ? Slot.Root : 'button';
  return <As className={cn(button({ kind, size }), className)} {...props} />;
}
