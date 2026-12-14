/**
 * Server-side: turn content-layer notices into `NoticeView`s for one language.
 * Imports `@/content`, so never import this file from a Client Component.
 */
import { AIRPORTS, FEATURED_AIRPORT_SLUGS, getAirport, hasTranslation, localizeAirport, pick, resolveSources, terminalLabel, type Lang, type Notice } from '@/content';
import { BUILD_TIME } from '@/lib/build-time.server';
import { groupNoticesByPlace, noticeViewState, type NoticePlace, type NoticeView } from './notice-utils';

/**
 * The notices that had not ended when the site was built (all of them when the time is unknown).
 * Polish 1 (critique round 10): the home's first screen leaves out notices that had ended before
 * the build, so its HTML no longer opens on an expired notice that the browser then swaps for
 * another; the browser still drops the ones that end after the build (`currentNoticeViews`). The
 * build time is a constant (`@/lib/build-time.server`, round 14), so no clock is read in render.
 */
export function liveAtBuild<T extends { validTo?: string }>(notices: readonly T[]): T[] {
  if (Number.isNaN(BUILD_TIME)) return [...notices];
  return notices.filter((notice) => !notice.validTo || Date.parse(notice.validTo) >= BUILD_TIME);
}

/** Where a notice applies: "KLIA Terminal 1", "Penang", or undefined for the whole network. */
export function scopeOf(notice: Notice, lang: Lang): string | undefined {
  const airport = notice.airport ? getAirport(notice.airport) : undefined;
  if (!airport) return undefined;
  return notice.terminal ? terminalLabel(airport, notice.terminal, lang) : localizeAirport(airport, lang).shortName;
}

/**
 * Localise notices for the UI.
 *
 * @param detail `full` adds the body and the resolved sources (notices page, airport page);
 *               `compact` leaves them out (the first screen of the home page).
 */
export function toNoticeViews(notices: readonly Notice[], lang: Lang, detail: 'full' | 'compact' = 'full'): NoticeView[] {
  return notices.map((notice) => ({
    id: notice.id,
    ...(notice.airport ? { airport: notice.airport } : {}),
    ...(notice.terminal ? { terminal: notice.terminal } : {}),
    ...(scopeOf(notice, lang) ? { scope: scopeOf(notice, lang) } : {}),
    severity: notice.severity,
    title: pick(notice.title, lang),
    provenance: notice.provenance,
    ...(notice.validFrom ? { validFrom: notice.validFrom } : {}),
    ...(notice.validTo ? { validTo: notice.validTo } : {}),
    ...(notice.appliesFrom ? { appliesFrom: notice.appliesFrom } : {}),
    ...(notice.updatedAt ? { updatedAt: notice.updatedAt } : {}),
    translated: hasTranslation(notice.title, lang) && hasTranslation(notice.body, lang),
    ...(detail === 'full' ? { body: pick(notice.body, lang), sources: resolveSources(notice.sources) } : {}),
    ...(Number.isNaN(BUILD_TIME) ? {} : { stateAtBuild: noticeViewState(notice, BUILD_TIME) }),
  }));
}

/**
 * Round 15 (spec 3.17, HC-NO5): notices that are about the site, not about travel. "Flight
 * information on this site is simulated" is a site disclaimer: every board labels itself (its
 * sticky Demo line), and About this prototype explains what is simulated. It stays in the content
 * (the airport pages' status line skips it by id) but leaves the travel notices list.
 */
export const SITE_NOTICE_IDS: readonly string[] = ['prototype-demo-data'];

/** The order of places on the notices page: the whole network, the main airports, then the registry. */
export const NOTICE_PLACE_ORDER: readonly string[] = [...FEATURED_AIRPORT_SLUGS, ...AIRPORTS.map((airport) => airport.slug).filter((slug) => !(FEATURED_AIRPORT_SLUGS as readonly string[]).includes(slug))];

export interface NoticePlaceGroup {
  /** `network` or the airport's slug; the group's heading id is `notices-{place}`. */
  place: NoticePlace;
  /** "Whole network", "KLIA", "Kota Kinabalu". */
  name: string;
  notices: NoticeView[];
}

/**
 * The notices page (round 15, spec 3.17): the travel notices in effect or coming up when the site
 * was built, grouped by place, and the ones that had ended ("Past notices", closed). A notice that
 * ends after the build stays in its place and says "Ended" once the browser's clock passes its end.
 */
export function noticesByPlace(views: readonly NoticeView[], lang: Lang, networkName: string): { current: NoticePlaceGroup[]; past: NoticeView[] } {
  const travel = views.filter((view) => !SITE_NOTICE_IDS.includes(view.id));
  const past = travel.filter((view) => view.stateAtBuild === 'expired');
  const current = travel.filter((view) => view.stateAtBuild !== 'expired');
  const name = (place: NoticePlace) => {
    if (place === 'network') return networkName;
    const airport = getAirport(place);
    return airport ? localizeAirport(airport, lang).shortName : place.toUpperCase();
  };
  return {
    current: groupNoticesByPlace(current, NOTICE_PLACE_ORDER).map((group) => ({ ...group, name: name(group.place) })),
    past: groupNoticesByPlace(past, NOTICE_PLACE_ORDER).flatMap((group) => group.notices),
  };
}
