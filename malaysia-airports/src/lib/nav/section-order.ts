/**
 * Round 15 (spec 2.5, P11): the one order in which airport sections are listed on every surface:
 * the home grid (which leaves out Transit, D-12), the hub grid, the Sections panel, the menus, the
 * phone Menu, the footer and the pickers (NV-T10).
 *
 *   Flights · Terminal map, Facilities, Shops and food, Lounges, Transit · Transport, Parking
 *
 * `AIRPORT_SECTION_IDS` (src/components/shell/sections.ts) keeps its route and registry order; this
 * is the display order only. It lives in its own tiny module so that `sections.ts` and
 * `site-tree.ts` can both import it without importing each other. `site-tree.ts` re-exports it.
 *
 * Client-safe: types and constants only.
 */
import type { AirportSectionId } from '@/components/shell/sections';

/** An airport section other than the overview (the hub itself). */
export type SectionId = Exclude<AirportSectionId, 'overview'>;

/** Every section in display order. */
export const SECTION_DISPLAY_ORDER: readonly SectionId[] = ['flights', 'map', 'facilities', 'shop-dine', 'lounges', 'transit', 'transport', 'parking'];

/**
 * The display order in its three groups (the `·` in the spec's line): Flights; "In the terminal";
 * "Getting here". The At the airport menu uses the last two as its columns 2 and 3.
 */
export const SECTION_GROUPS = {
  flights: ['flights'],
  inTerminal: ['map', 'facilities', 'shop-dine', 'lounges', 'transit'],
  gettingHere: ['transport', 'parking'],
} as const satisfies Record<string, readonly SectionId[]>;

const RANK = new Map<string, number>(SECTION_DISPLAY_ORDER.map((id, index) => [id, index]));

/** Position of a section in the display order (`overview` and unknown ids sort first). */
export function sectionRank(id: string): number {
  return RANK.get(id) ?? -1;
}

/** A copy of the list in display order, without the overview. */
export function inDisplayOrder<T extends string>(ids: readonly T[]): Exclude<T, 'overview'>[] {
  return ids.filter((id): id is Exclude<T, 'overview'> => id !== 'overview').slice().sort((a, b) => sectionRank(a) - sectionRank(b));
}
