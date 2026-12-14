'use client';

import type { ReactElement } from 'react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/dialog';
import { ParkedCarControl, type ParkedCarControlProps } from './parked-car-control';

/**
 * The "Where I parked" sheet around the parked-car note (Radix: focus trapped, Escape and the close
 * button return focus to the chip). Loaded on the chip's first press (`ParkedCarSheet`; round 15
 * verify, L-6).
 */
export function ParkedCarDialog({ open, onOpenChange, title, trigger, control }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; trigger: ReactElement; control: ParkedCarControlProps }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent title={title} className="sec-sheet">
        <ParkedCarControl {...control} />
      </SheetContent>
    </Sheet>
  );
}
