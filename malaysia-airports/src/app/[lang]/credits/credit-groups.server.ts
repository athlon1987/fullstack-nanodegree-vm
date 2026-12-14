import 'server-only';
import { AIRPORTS, FEATURED_AIRPORT_SLUGS } from '@/content/airports';
import { AIRPORT_HERO_IMAGES, ALL_IMAGES, DIRECTORY_IMAGES, HOME_HERO_IMAGES, IMAGES, type ImageId, type SiteImage } from '@/content/images';
import { LEADERSHIP_PORTRAITS } from '@/content/leadership';
import { heroMotionFor, type VideoId } from '@/content/videos';
import { pageCreditEntries, type CreditEntry } from '@/components/common/page-credits';
import type { NodeId } from '@/lib/nav/site-tree';

/**
 * Round 15 (spec 3.32, HO-8, HO-T8): the pages of the site that show more than two credited
 * photographs or clips, each with the manifest ids of what it renders, so `/credits` can list each
 * page's assets in a closed group (`#for-{page}`) that the page's credits line links to.
 *
 * The ids follow the rules the pages themselves use (read from the shared manifests, never a list
 * of its own): the home renders its hero clip and one photograph of each featured airport (stream A,
 * `homeMediaIds()`), All 39 airports one photograph per international airport (stream B, the
 * airports page's `photoIds`). Integration: replace the two rules below with those two exports once
 * the branches meet, so a change to either page can never leave its group behind (HO-T8 checks the
 * rendered images against these groups).
 */
export interface CreditPageGroup {
  /** `creditsGroupAnchor(page)` gives the group's id: `for-home`. */
  page: string;
  /** The page's site-tree node: its label names the group and its path is the group's link. */
  node: NodeId;
  entries: CreditEntry[];
}

/** Photographs a home airport tile prefers, best first (the home's own rule, stream A's `place-photo.ts`). */
const PLACE_PREFERENCE: Readonly<Partial<Record<string, readonly string[]>>> = {
  kul: ['klia-t1-aerial', 'klia-t1-airfield'],
  bki: ['mount-kinabalu', 'bki-airfield'],
};

/** The photograph of a featured airport's home tile: never another place's, never the hero's; for KLIA an outside view. */
function homeTilePhoto(slug: string): SiteImage | undefined {
  const hero = HOME_HERO_IMAGES[0];
  const candidates = ALL_IMAGES.filter((image) => image.place === slug && (slug !== 'kul' || image.subject === 'terminal' || image.subject === 'interior'));
  const preferred = PLACE_PREFERENCE[slug] ?? [];
  const ranked = [...preferred.flatMap((id) => candidates.filter((image) => image.id === id)), ...candidates];
  return ranked.find((image) => image.id !== hero) ?? ranked[0];
}

/** What the home renders: the hero's clip (which brings the photograph it fades into) and the featured airports' photographs. */
export function homeMediaIds(): (ImageId | VideoId)[] {
  const video = heroMotionFor('home')?.video;
  const photos = FEATURED_AIRPORT_SLUGS.flatMap((slug) => {
    const photo = homeTilePhoto(slug);
    return photo && Object.prototype.hasOwnProperty.call(IMAGES, photo.id) ? [photo.id as ImageId] : [];
  });
  return [...(video ? [video.id as VideoId] : []), ...photos];
}

/** What All 39 airports renders: a photograph for each international airport that has its own. */
export function airportsMediaIds(): ImageId[] {
  return AIRPORTS.filter((airport) => airport.classification === 'international').flatMap((airport) => {
    const id = DIRECTORY_IMAGES[airport.slug] ?? AIRPORT_HERO_IMAGES[airport.slug]?.[0];
    return id === undefined ? [] : [id];
  });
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
