'use client';

import type { ComponentProps } from 'react';
import { useAirportContext } from '@/lib/hooks';
import { LocaleLink } from '@/components/common/locale-link';

/**
 * Round 15 (spec 3.12): an airport on a national picker. A plain link to that section at the
 * airport (it works without JavaScript); with JavaScript, choosing it also remembers the airport,
 * as the chooser does (D-7: choosing an airport sets the context and goes there).
 */
export function PickerLink({ airport, onClick, ...rest }: ComponentProps<typeof LocaleLink> & { airport: string }) {
  const { set } = useAirportContext();
  return (
    <LocaleLink
      {...rest}
      onClick={(event) => {
        onClick?.(event);
        set({ airport });
      }}
    />
  );
}
