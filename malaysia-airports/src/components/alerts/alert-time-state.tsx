'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useNow } from '@/lib/hooks/use-now';

export interface AlertTimeStateProps {
  /** When the alert ends (epoch ms, from its `validTo`). */
  validTo: number;
  /** The alert's line while it is in force (server-rendered; also the line before the clock is known). */
  active: ReactNode;
  /** The same line once it has ended: "Ended Sun 13 Dec, 18:00. See notices." */
  ended: ReactNode;
  /** Design-system specimens only: show one state whatever the clock says. */
  forceState?: 'active' | 'ended';
}

/**
 * Round 14 (spec 3.5, A-7): the alert strip's only client code, rendered only for an alert with a
 * `validTo`. The page is built once per deploy, so an alert can end while the page is open: the
 * line then reads "Ended …" instead. Both lines are always in the DOM, stacked in one grid cell, the
 * one not in force `visibility: hidden` and `aria-hidden` (hidden links cannot be focused), so the
 * cell is as tall as the taller line in every state and the swap never changes the strip's height.
 * It never removes the strip (that would move the page); the next build drops the alert.
 */
export function AlertTimeState({ validTo, active, ended, forceState }: AlertTimeStateProps) {
  const now = useNow();
  const isEnded = forceState ? forceState === 'ended' : now !== null && now > validTo;
  return (
    <div data-alert-time-state={isEnded ? 'ended' : 'active'} className="grid min-w-0 flex-1">
      <div className={cn('min-w-0 [grid-area:1/1]', isEnded && 'invisible')} aria-hidden={isEnded || undefined}>
        {active}
      </div>
      <div className={cn('min-w-0 [grid-area:1/1]', !isEnded && 'invisible')} aria-hidden={isEnded ? undefined : true}>
        {ended}
      </div>
    </div>
  );
}
