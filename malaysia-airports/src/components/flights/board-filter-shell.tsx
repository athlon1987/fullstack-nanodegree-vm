'use client';

import type { ReactElement, ReactNode } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/dialog';

export interface BoardFilterShellProps {
  /** From 48rem: a popover (no focus trap); below: a modal sheet. */
  wide: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** The Filter button; it becomes the Radix trigger, so Escape and "Show flights" return focus to it. */
  trigger: ReactElement;
  children: ReactNode;
}

/**
 * The board's Filter panel around its body (spec 3.8 board block 4): a modal sheet on phones (Radix:
 * focus trapped, Escape and the close button return focus to the button), a popover on desktop.
 * Loaded on the first press of Filter, not with the board (I4, SU-T4: the Radix popover and dialog
 * were 25 KB gzip of the board's first-load JavaScript).
 */
export function BoardFilterShell({ wide, open, onOpenChange, title, trigger, children }: BoardFilterShellProps) {
  if (wide) {
    return (
      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger asChild>{trigger}</PopoverTrigger>
        <PopoverContent align="end" aria-label={title} className="sec-sheet w-[24rem]">
          {children}
        </PopoverContent>
      </Popover>
    );
  }
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent title={title} className="sec-sheet">
        {children}
      </SheetContent>
    </Sheet>
  );
}
