import 'server-only';
import type { ImageId } from '@/content/images';
import { LEADERSHIP_PORTRAITS } from '@/content/leadership';
import type { VideoId } from '@/content/videos';
import { airportsPhotoIds } from '@/components/airport/airports-media';
import { homeMediaIds } from '@/components/home/home-media';
import { pageCreditEntries, type CreditEntry } from '@/components/common/page-credits';
import type { NodeId } from '@/lib/nav/site-tree';

/**
 * Round 15 (spec 3.32, HO-8, HO-T8): the pages of the site that show more than two credited
 * photographs or clips, each with the manifest ids of what it renders, so `/credits` can list each
 * page's assets in a closed group (`#for-{page}`) that the page's credits line links to.
 *
 * The ids are the pages' own rules, imported (I1): the home renders its hero clip and one photograph
 * of each featured airport (`homeMediaIds()`, stream A), All 39 airports one photograph per
 * international airport (`airportsPhotoIds()`, stream B), so a change to either page can never
 * leave its group behind (HO-T8 checks the rendered images against these groups).
 */
export interface CreditPageGroup {
  /** `creditsGroupAnchor(page)` gives the group's id: `for-home`. */
  page: string;
  /** The page's site-tree node: its label names the group and its path is the group's link. */
  node: NodeId;
  entries: CreditEntry[];
}

/** What the home renders: stream A's own rule (`src/components/home/home-media.ts`). */
export { homeMediaIds };

/** What All 39 airports renders: stream B's own rule (`src/components/airport/airports-media.ts`). */
export function airportsMediaIds(): ImageId[] {
  return airportsPhotoIds().map((photo) => photo.id);
}

/** The page groups of `/credits`: every page above with more than two assets that need a credit (CC BY, CC BY-SA). */
export function creditPageGroups(): CreditPageGroup[] {
  const candidates: { page: string; node: NodeId; ids: readonly (ImageId | VideoId)[] }[] = [
    { page: 'home', node: 'home', ids: homeMediaIds() },
    { page: 'airports', node: 'airports', ids: airportsMediaIds() },
  ];
  return candidates.map((item) => ({ page: item.page, node: item.node, entries: pageCreditEntries(item.ids) })).filter((group) => group.entries.length > 2);
}

/**
 * The leadership portraits (Malaysia Airports' own photographs, not Creative Commons): their group on
 * `/credits` is also Leadership's page group (`#for-corporate-leadership`), which the page's last line
 * links to. Each portrait's anchor is `creditAnchor('portrait-{slug}')`.
 */
export const LEADERSHIP_GROUP = 'corporate-leadership';

export function portraitSlug(src: string): string {
  return src.replace(/^.*\//, '').replace(/\.[a-z0-9]+$/i, '');
}

export function leadershipPortraitCount(): number {
  return LEADERSHIP_PORTRAITS.length;
}
