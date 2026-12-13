/**
 * What a shop or restaurant shows on its plate (round 14, spec 6.2 and 6.5): its brand's mark,
 * looked up by name. Used on the server (the directory's views, the outlet page, the style guide);
 * the directory's tiles receive the mark in their view (`OutletView.mark`, polish F1), so no client
 * bundle carries the brand table or the shops' logo files. `tileCategory` lives in
 * `commerce-view.ts` (client-safe) and is re-exported here for the server pages.
 */
import { brandIdForName } from '@/content/brand-marks';
import { AUTHORED } from '@/content/logos';
import type { BrandBox, MarkImage, PlateMark } from '@/lib/logos/marks';
import { brandMark } from '@/lib/logos/shop-marks';

export { tileCategory } from './commerce-view';

const MARKS = new Map<string, MarkImage<BrandBox> | undefined>();

/** The brand mark a place shows (by its name, `brand-marks.ts`), looked up once per name. */
export function markForName(name: string): MarkImage<BrandBox> | undefined {
  if (!MARKS.has(name)) MARKS.set(name, brandMark(brandIdForName(name)));
  return MARKS.get(name);
}

/** What a directory tile needs of a place's mark: only a mark that fits the tile, only its tile size. */
export function tileMark(name: string): PlateMark | undefined {
  const mark = markForName(name);
  const tile = mark?.fit.tile;
  return mark && tile ? { src: mark.src, width: mark.width, height: mark.height, mono: mark.mono, hoverColour: mark.hoverColour, fit: { tile } } : undefined;
}

/**
 * Polish X2 (spec 6.3: "% Arabica" is named and filed under "#"): marks that are a bare symbol and
 * do not name the brand, so the plate also sets the brand's name under the mark.
 */
export const SYMBOL_MARKS: ReadonlySet<string> = new Set(['arabica']);

/** A brand's own name as the manifest writes it ("% Arabica", "McDonald’s"), for a brand id. */
export function brandDisplayName(brand: string): string | undefined {
  return (AUTHORED as Readonly<Record<string, { brand: string } | undefined>>)[brand]?.brand;
}
