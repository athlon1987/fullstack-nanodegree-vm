import 'server-only';
import { IMAGES, type ImageId } from '@/content/images';
import { VIDEOS, type VideoId } from '@/content/videos';
import type { Lang } from '@/content/types';
import { cn } from '@/lib/cn';
import { getT } from '@/lib/i18n';
import { LocaleLink } from './locale-link';
import { creditAnchor, creditsGroupAnchor, needsCredit } from './credit-anchor';

export { creditAnchor, creditsGroupAnchor, needsCredit } from './credit-anchor';

/** An asset the line credits. */
export interface CreditEntry {
  /** The anchor id on `/credits` (`creditAnchor(id)`). */
  id: string;
  kind: 'photo' | 'video';
  author: string;
  licence: string;
}

/** An asset credited outside the manifests (a leadership portrait): give its own id, author and licence. */
export type ExtraCredit = CreditEntry;

const isImageId = (id: string): id is ImageId => Object.prototype.hasOwnProperty.call(IMAGES, id);
const isVideoId = (id: string): id is VideoId => Object.prototype.hasOwnProperty.call(VIDEOS, id);

/**
 * The assets a page's credit line names, from the manifest ids of every photograph and video it
 * renders (HO-8): CC BY and CC BY-SA only (CC0 and public domain need none, D-4), each once, in the
 * order given; a video that cross-fades into a library photograph (`still`) brings that photograph
 * too. Unknown ids throw, so a renamed asset cannot silently lose its credit. `extra` adds assets
 * from outside the manifests.
 */
export function pageCreditEntries(ids: readonly (ImageId | VideoId)[], extra: readonly ExtraCredit[] = []): CreditEntry[] {
  const entries: CreditEntry[] = [];
  const seen = new Set<string>();
  const add = (entry: CreditEntry) => {
    if (seen.has(entry.id) || !needsCredit(entry.licence)) return;
    seen.add(entry.id);
    entries.push(entry);
  };
  for (const id of ids) {
    if (isVideoId(id)) {
      const video = VIDEOS[id];
      add({ id, kind: 'video', author: video.credit.author, licence: video.credit.licence });
      if (video.still) {
        const still = IMAGES[video.still.image];
        add({ id: still.id, kind: 'photo', author: still.credit.author, licence: still.credit.licence });
      }
    } else if (isImageId(id)) {
      const image = IMAGES[id];
      add({ id, kind: 'photo', author: image.credit.author, licence: image.credit.licence });
    } else {
      throw new Error(`PageCredits: "${id}" is in neither src/content/images.ts nor videos.ts`);
    }
  }
  for (const entry of extra) add(entry);
  return entries;
}

export interface PageCreditsProps {
  lang: Lang;
  /** Every photograph and video the page renders, by manifest id (credited or not; the line keeps the ones that need it). */
  ids: readonly (ImageId | VideoId)[];
  /** The page's group on `/credits` (`for-{page}`), linked when more than 2 assets need a credit. */
  page?: string;
  /** Assets outside the manifests (leadership portraits). */
  extra?: readonly ExtraCredit[];
  className?: string;
}

/**
 * Round 15 (spec HO-8, 3.1, D-4): the end-of-page credits line, one line above the footer, only on
 * pages that render a CC BY or CC BY-SA photograph or video, naming every such asset:
 * "Photographs: {author} (CC BY-SA 4.0), {author} (CC BY 2.0) · Credits ›" (a video: "Video: …").
 * With more than 2 such assets: "Photo credits for this page ›" to the page's group on `/credits`.
 * It is that screen's one line of small print (14 px, secondary ink). Nothing when no asset needs a
 * credit. Server only (it reads the manifests); stream A3 places it in the end-of-page slot.
 */
export function PageCredits({ lang, ids, page, extra, className }: PageCreditsProps) {
  const entries = pageCreditEntries(ids, extra);
  if (entries.length === 0) return null;
  const t = getT(lang);
  const classes = cn('type-body-sm text-ink-2', className);
  if (entries.length > 2) {
    return (
      <p data-page-credits="" data-block="credits" className={classes}>
        <LocaleLink href={page ? `/credits#${creditsGroupAnchor(page)}` : '/credits'} className="link-action">
          {t('siteNav.shared.credits.pageLink')}
        </LocaleLink>
      </p>
    );
  }
  const name = (entry: CreditEntry) => `${entry.author} (${entry.licence})`;
  const photos = entries.filter((entry) => entry.kind === 'photo');
  const videos = entries.filter((entry) => entry.kind === 'video');
  const parts = [
    ...(photos.length > 0 ? [t(photos.length > 1 ? 'siteNav.shared.credits.photos' : 'siteNav.shared.credits.photo', { list: photos.map(name).join(', ') })] : []),
    ...(videos.length > 0 ? [t('siteNav.shared.credits.video', { list: videos.map(name).join(', ') })] : []),
  ];
  const href = entries.length === 1 ? `/credits#${creditAnchor(entries[0].id)}` : page ? `/credits#${creditsGroupAnchor(page)}` : '/credits';
  return (
    <p data-page-credits="" data-block="credits" className={classes}>
      {parts.join(' · ')} ·{' '}
      <LocaleLink href={href} className="link-action">
        {t('siteNav.shared.credits.link')}
      </LocaleLink>
    </p>
  );
}
