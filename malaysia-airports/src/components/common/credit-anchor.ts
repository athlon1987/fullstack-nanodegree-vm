/**
 * Round 15 (spec HO-8, 3.32, 7.3): the anchors on `/credits` that credit lines link to. Client-safe
 * and free of the image and video manifests, so any component can build a link.
 *
 * - `creditAnchor(id)`: one asset's entry, by its manifest id (`src/content/images.ts` or
 *   `videos.ts`; the two share no id) or its own id for assets credited outside them (leadership
 *   portraits): `credit-{id}`. Stream C gives every credited asset this id on `/credits`.
 * - `creditsGroupAnchor(page)`: a page's closed group of its credited assets, for pages that show
 *   more than 2 (`for-{page}`: `for-home`, `for-airports`, `for-corporate-leadership`).
 */
export function creditAnchor(id: string): string {
  return `credit-${id}`;
}

export function creditsGroupAnchor(page: string): string {
  return `for-${page}`;
}

/** The licences that need a visible credit on the page that shows the asset (D-4: CC0 and public domain do not). */
export function needsCredit(licence: string): boolean {
  return /^CC BY(-SA)? /.test(licence);
}
