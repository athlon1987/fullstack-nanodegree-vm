'use client';

import { useEffect } from 'react';
import type { TerminalId } from '@/content/types';
import { getAirport } from '@/content/airports';
import { useAirportContext } from '@/lib/hooks';
import { useTerminalParam } from './use-terminal-filter';

/**
 * Keeps the remembered airport in step with the airport page being viewed, so the header's
 * airport switcher always names the airport on screen. A valid `?t=` also sets the terminal.
 */
export function SyncAirportContext({ slug }: { slug: string }) {
  const { selection, set, hydrated } = useAirportContext();
  // Round 13 (gallery observation 22): the URL's `?t=` as it changes. A deep link to a place on
  // the other terminal's plan is a client navigation inside this layout, so reading the URL once
  // left the header on the previous terminal.
  const terminal: TerminalId | undefined = useTerminalParam(slug);
  useEffect(() => {
    if (!hydrated) return;
    const airport = getAirport(slug);
    if (!airport) return;
    if (selection?.airport !== airport.slug) set({ airport: airport.slug, terminal });
    else if (terminal && selection.terminal !== terminal) set({ airport: airport.slug, terminal });
  }, [slug, terminal, selection, set, hydrated]);
  return null;
}
