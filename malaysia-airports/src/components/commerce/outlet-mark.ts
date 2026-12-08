/**
 * What a shop or restaurant shows on its plate and in its meta line (round 14, spec 6.2 and 6.5),
 * shared by the directory's tiles (Client Components) and the outlet page (a Server Component).
 * Plain functions with no directive, so both sides call them directly.
 */
import { brandIdForName } from '@/content/brand-marks';
import { brandMark, type BrandBox, type MarkImage } from '@/lib/logos/marks';
import type { OutletView } from './commerce-view';

const MARKS = new Map<string, MarkImage<BrandBox> | undefined>();

/** The brand mark a place shows (by its name, `brand-marks.ts`), looked up once per name. */
export function markForName(name: string): MarkImage<BrandBox> | undefined {
  if (!MARKS.has(name)) MARKS.set(name, brandMark(brandIdForName(name)));
  return MARKS.get(name);
}

/** The first of a place's categories ("Restaurants · Cafes" gives "Restaurants"): a tile names one. */
export function tileCategory(outlet: Pick<OutletView, 'categoryLabel' | 'cuisine'>): string {
  return outlet.cuisine ?? outlet.categoryLabel.split(' · ')[0];
}
