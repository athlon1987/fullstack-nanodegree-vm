/**
 * Notices as the UI needs them: already in one language, with their sources resolved, small
 * enough to hand to Client Components. Build them on the server with `toNoticeViews` from
 * `notice-views.server.ts`; decide what is current on the client with a clock from `useNow()`.
 */
import type { NoticeSeverity, Provenance, Source, TerminalId } from '@/content/types';

/** One notice, localised. `body` and `sources` are left out of compact lists. */
export interface NoticeView {
  id: string;
  /** Airport slug; undefined for network-wide notices. */
  airport?: string;
  terminal?: TerminalId;
  /** Where it applies, for example "KLIA Terminal 1". Undefined for the whole network. */
  scope?: string;
  severity: NoticeSeverity;
  title: string;
  body?: string;
  provenance: Provenance;
  validFrom?: string;
  validTo?: string;
  /** When the announced change takes effect, if later than `validFrom` (round 6). */
  appliesFrom?: string;
  /** Round 14 (spec 3.8): when the notice was last changed ("Updated 13 Dec, 14:05"); critical notices carry it. */
  updatedAt?: string;
  sources?: Source[];
  /** False when the page language had to fall back to English for this notice. */
  translated: boolean;
  /**
   * Round 15 (spec 3.17): where the notice stood when the site was built (`BUILD_TIME`), so the
   * server HTML already says "In effect now", "Coming up" or "Ended" and the row keeps its height
   * when the browser's clock takes over. Undefined when the build time is unknown.
   */
  stateAtBuild?: NoticeViewState;
}

/** Where a notice stands at a moment in time. */
export type NoticeViewState = 'upcoming' | 'announced' | 'active' | 'expired';

/**
 * `upcoming` before `validFrom`, `expired` after `validTo`, otherwise `active`; `announced` while
 * it is shown but the change it announces has not started (round 6: "Announced; applies from
 * 1 January 2027", never "In effect now"). Pure: pass the time in.
 */
export function noticeViewState(notice: Pick<NoticeView, 'validFrom' | 'validTo' | 'appliesFrom'>, now: number): NoticeViewState {
  if (notice.validFrom && now < Date.parse(notice.validFrom)) return 'upcoming';
  if (notice.validTo && now > Date.parse(notice.validTo)) return 'expired';
  if (notice.appliesFrom && now < Date.parse(notice.appliesFrom)) return 'announced';
  return 'active';
}

/** Where a notice belongs on the notices page: its airport's slug, or `network` for the whole network. */
export type NoticePlace = string;
export const NETWORK_PLACE: NoticePlace = 'network';

export function noticePlace(notice: Pick<NoticeView, 'airport'>): NoticePlace {
  return notice.airport ?? NETWORK_PLACE;
}

/**
 * Round 15 (spec 3.17): notices grouped by place, the whole network first, then the airports in the
 * order given (the main airports, then the rest of the registry), each group sorted most serious
 * first. Empty places are left out.
 */
export function groupNoticesByPlace<T extends Pick<NoticeView, 'airport' | 'severity' | 'validFrom' | 'id'>>(notices: readonly T[], order: readonly string[]): { place: NoticePlace; notices: T[] }[] {
  const rank = (place: NoticePlace) => (place === NETWORK_PLACE ? -1 : order.indexOf(place) === -1 ? order.length : order.indexOf(place));
  const places = [...new Set(notices.map(noticePlace))].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  return places.map((place) => ({ place, notices: sortNoticeViews(notices.filter((notice) => noticePlace(notice) === place)) }));
}

const SEVERITY_RANK: Record<NoticeSeverity, number> = { critical: 0, warning: 1, advisory: 2, info: 3 };

/** Most serious first, then soonest start. */
export function sortNoticeViews<T extends Pick<NoticeView, 'severity' | 'validFrom' | 'id'>>(notices: readonly T[]): T[] {
  return [...notices].sort((a, b) => {
    const bySeverity = SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity];
    if (bySeverity !== 0) return bySeverity;
    return (a.validFrom ? Date.parse(a.validFrom) : 0) - (b.validFrom ? Date.parse(b.validFrom) : 0) || a.id.localeCompare(b.id);
  });
}

const DAY = 24 * 60 * 60 * 1000;

/**
 * Notices worth showing at `now`: active ones and ones that start within `upcomingWithinDays`
 * (default 14). With `now === null` (before hydration) nothing can be ruled out, so all are kept.
 */
export function currentNoticeViews<T extends Pick<NoticeView, 'severity' | 'validFrom' | 'validTo' | 'id'>>(
  notices: readonly T[],
  now: number | null,
  upcomingWithinDays = 14,
): T[] {
  if (now === null) return sortNoticeViews(notices);
  return sortNoticeViews(
    notices.filter((notice) => {
      const state = noticeViewState(notice, now);
      if (state === 'active' || state === 'announced') return true;
      return state === 'upcoming' && Date.parse(notice.validFrom as string) <= now + upcomingWithinDays * DAY;
    }),
  );
}

/**
 * The one notice for a first screen: the chosen airport's own notices first, then the network's,
 * most serious first. Simulated (`demo`) notices come last: the demonstration banner already says it.
 *
 * Round 14 (spec 3.5): `shownInStrip` is the id of the notice the alert strip at the top of the
 * page already shows; it is skipped, so the same alert is never shown twice on the first screen.
 */
export function pickHeadlineNotice<T extends Pick<NoticeView, 'severity' | 'validFrom' | 'validTo' | 'id' | 'airport' | 'provenance'>>(
  notices: readonly T[],
  now: number | null,
  airport?: string,
  shownInStrip?: string,
): T | undefined {
  const relevant = currentNoticeViews(notices, now).filter((notice) => notice.id !== shownInStrip && (!airport || !notice.airport || notice.airport === airport));
  const rank = (notice: T): number => (notice.provenance === 'demo' ? 2 : airport && notice.airport === airport ? 0 : 1);
  return [...relevant].sort((a, b) => rank(a) - rank(b))[0];
}
