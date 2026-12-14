'use client';

import { useT } from '@/lib/i18n/client';
import { Icon } from '@/components/ui/icon';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/dialog';
import { ParkedCarControl, type ParkedCarControlProps } from './parked-car-control';

/**
 * Round 15 (spec 3.8 Parking block 1): the one chip beside the h1, "Where I parked", which opens the
 * parked-car note in a sheet (round 14 showed it inline, 884 px). Radix's dialog traps focus, closes
 * on Escape and returns focus to the chip. The note is also on My journey.
 */
export function ParkedCarSheet(props: ParkedCarControlProps) {
  const t = useT();
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button type="button" className="sec-chip" data-where-parked="">
          <Icon name="map-pin" size="sm" />
          {t('transportPages.r15.parking.whereParked')}
        </button>
      </SheetTrigger>
      <SheetContent title={t('transportPages.r15.parking.whereParkedTitle')} className="sec-sheet">
        <ParkedCarControl {...props} />
      </SheetContent>
    </Sheet>
  );
}
