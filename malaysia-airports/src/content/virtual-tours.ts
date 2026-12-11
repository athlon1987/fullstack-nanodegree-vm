/**
 * Round 15 (11 December 2026): virtual tours that others already publish, by airport and terminal.
 *
 * The prototype links to them instead of building its own. Malaysia Airlines publishes a guided and
 * self-guided tour of KLIA Terminal 1 (check-in, the terminal transfer, its Golden Lounge and its
 * aircraft), so the tour is that airline's view of the terminal, and the link says whose it is.
 * Each entry names a source id in the registry, never a bare URL.
 */
import { getSource } from '@/content';

export const VIRTUAL_TOURS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  kul: { T1: 'mh-klia-t1-virtual-tour' },
};

/** The tour URLs for an airport's terminals, by terminal id (empty when it has none). */
export function virtualTourUrls(airportSlug: string): Record<string, string> {
  const tours = VIRTUAL_TOURS[airportSlug] ?? {};
  const urls: Record<string, string> = {};
  for (const [terminal, sourceId] of Object.entries(tours)) {
    const url = getSource(sourceId)?.url;
    if (url) urls[terminal] = url;
  }
  return urls;
}
