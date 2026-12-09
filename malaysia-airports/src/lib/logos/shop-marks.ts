/**
 * Shop and restaurant marks (round 14, spec 6.2 and 8.4): the lookups the server uses to draw a
 * brand's plate (the directory's views carry the result to the tiles, polish F1; the outlet page,
 * the lounges and the style guide call them while rendering). Kept apart from `marks.ts` so the
 * board's client code, which draws airline plates, carries none of the shops' 33 files.
 */
import { authoredLogo, type LogoId } from '@/content/logos';
import { BRAND_LOGO_FILES } from '@/content/logos-brands.generated';
import { BRAND_BOXES, image, type BrandBox, type FileEntry, type MarkImage } from './marks';

const BRAND_FILES: Readonly<Record<string, FileEntry>> = BRAND_LOGO_FILES;

/** A shop or restaurant brand's mark by brand id (see `src/content/brand-marks.ts`), or undefined. */
export function brandMark(id: string | undefined): MarkImage<BrandBox> | undefined {
  const file = id ? BRAND_FILES[id] : undefined;
  return file ? image(id as LogoId, file, BRAND_BOXES, authoredLogo(id as LogoId)) : undefined;
}

/** Every brand mark, for the design-system page and the contact sheet. */
export function allBrandMarks(): MarkImage<BrandBox>[] {
  return Object.keys(BRAND_FILES).map((id) => brandMark(id)!);
}
