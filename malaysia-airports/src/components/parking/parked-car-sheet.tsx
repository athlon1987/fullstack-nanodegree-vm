'use client';

import { Suspense, useState } from 'react';
import { useT } from '@/lib/i18n/client';
import { retryableLazy } from '@/lib/retrying-import';
import { Icon } from '@/components/ui/icon';
import type { ParkedCarControlProps } from './parked-car-control';

/**
 * Round 15 verify (L-6, SU-T4): the sheet (Radix's dialog, 9.6 KB gzip) and the note's form load on
 * the chip's first press, not with the page: the dialog was most of Parking's +7.0 KB of first-load
 * JavaScript over round 15's start. The same pattern as the board's Filter (`board-filter-shell.tsx`).
 */
const loadSheet = () => import('./parked-car-dialog').then((module) => module.ParkedCarDialog);
const ParkedCarDialog = retryableLazy(loadSheet);
const preloadSheet = () => {
  void loadSheet();
};

/**
 * Round 15 (spec 3.8 Parking block 1): the one chip beside the h1, "Where I parked", which opens the
 * parked-car note in a sheet (round 14 showed it inline, 884 px). Radix's dialog traps focus, closes
 * on Escape and returns focus to the chip. The note is also on My journey.
 */
export function ParkedCarSheet(props: ParkedCarControlProps) {
  const t = useT();
  const [armed, setArmed] = useState(false);
  const [open, setOpen] = useState(false);
  const label = (
    <>
      <Icon name="map-pin" size="sm" />
      {t('transportPages.r15.parking.whereParked')}
    </>
  );
  const trigger = (
    <button type="button" className="sec-chip" aria-haspopup="dialog" aria-expanded={open} data-where-parked="">
      {label}
    </button>
  );
  if (!armed) {
    // The same chip before the sheet has loaded: its first press loads it and opens it.
    return (
      <button
        type="button"
        className="sec-chip"
        aria-haspopup="dialog"
        aria-expanded={false}
        data-where-parked=""
        onPointerEnter={preloadSheet}
        onFocus={preloadSheet}
        onClick={() => {
          setArmed(true);
          setOpen(true);
        }}
      >
        {label}
      </button>
    );
  }
  return (
    <Suspense fallback={trigger}>
      <ParkedCarDialog open={open} onOpenChange={setOpen} title={t('transportPages.r15.parking.whereParkedTitle')} trigger={trigger} control={props} />
    </Suspense>
  );
}
