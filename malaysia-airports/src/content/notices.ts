/**
 * Network-wide notices and the pure helpers for deciding which notices to show.
 *
 * Airport-specific notices live in the airport's content file (`airports/<code>.ts`);
 * `getNotices()` in `@/content` merges both. Nothing here reads the clock: pass `now` in
 * (on the client, from `useNow()`).
 *
 * Content authors: add network-wide notices to `NETWORK_NOTICES`. A simulated notice must use
 * `provenance: 'demo'` so that the UI labels it as demonstration data.
 */
import { lt } from './values';
import type { Notice, NoticeSeverity } from './types';

/** Notices that apply to the whole network. */
export const NETWORK_NOTICES: Notice[] = [
  {
    id: 'prototype-demo-data',
    severity: 'info',
    title: lt('Flight information on this site is simulated', 'Maklumat penerbangan di laman ini adalah simulasi'),
    body: lt(
      'This is an independent concept prototype with no connection to airport systems. Flight times, gates, belts and wait times are demonstration data. For real flight status, check with your airline or the official Malaysia Airports website.',
      'Ini prototaip konsep bebas yang tidak berhubung dengan sistem lapangan terbang. Waktu penerbangan, pintu, karusel bagasi dan masa menunggu ialah data demonstrasi. Untuk status penerbangan sebenar, semak dengan syarikat penerbangan anda atau laman web rasmi Malaysia Airports.',
    ),
    provenance: 'demo',
    sources: ['prototype-method'],
  },
];

/**
 * Where the demonstration critical alert shows (round 15, spec HO-6, owner decision D-1). A build
 * variable, so the owner switches it without a code change: `next.config.ts` inlines `MA_DEMO_ALERT`.
 *
 * - `off` (the default since round 16, also when the variable is unset or has any other value): no
 *   demonstration anywhere, so the top of every page stays quiet; a real critical alert still shows.
 * - `home`: the strip shows the demonstration on the home pages and the notices pages only.
 * - `on`: on every page, as in round 14.
 *
 * A real critical notice shows on every page in every setting and is never shortened.
 */
export type DemoAlertMode = 'home' | 'on' | 'off';
export const DEMO_ALERT_MODES: readonly DemoAlertMode[] = ['home', 'on', 'off'];

/** `MA_DEMO_ALERT` as a mode: `on` and `home` as written, everything else (unset included) `off`. */
export function demoAlertMode(value: string | undefined): DemoAlertMode {
  return value === 'on' || value === 'home' ? value : 'off';
}

/** This build's mode (`MA_DEMO_ALERT`, inlined by `next.config.ts`). */
export const DEMO_ALERT_MODE: DemoAlertMode = demoAlertMode(process.env.MA_DEMO_ALERT);

/** The demonstration alert exists (the strip on home and notices or everywhere, and the notices page's example panel). */
export const SHOW_DEMO_ALERT = DEMO_ALERT_MODE !== 'off';

/**
 * Round 14 (spec 3.3): the demonstration critical alert, so the owner can see the alert strip (the
 * content has no real critical notice). It is deliberately NOT in `NETWORK_NOTICES`: only the alert
 * strip and the notices page's example panel read `DEMO_ALERTS`, so the concierge, search, the
 * airport pages, the home hero strip and the notices page's list, counts and filters never see it
 * and nothing reasons from it. Empty when `MA_DEMO_ALERT=off`.
 *
 * Round 15 (spec HO-6): `stripTextShort` is its phone line, which says what the strip is for
 * instead of saying again that it is not real (the Demo tag says that). Malay: a draft for the
 * native editor; the fallback, should a language overflow one line at 390 px, is "Example only." /
 * "Contoh sahaja." (S0 fix log).
 */
export const DEMO_ALERTS: readonly Notice[] = SHOW_DEMO_ALERT
  ? [
      {
        id: 'demo-critical-alert',
        severity: 'critical',
        title: lt('Example of a critical alert', 'Contoh amaran kritikal'),
        body: lt(
          "This concept shows how Malaysia Airports could announce a critical disruption on every page. Nothing is disrupted: this is a demonstration, not a real alert. Real alerts would come from Malaysia Airports' operations team.",
          'Konsep ini menunjukkan cara Malaysia Airports boleh mengumumkan gangguan kritikal di setiap halaman. Tiada gangguan berlaku: ini demonstrasi, bukan amaran sebenar. Amaran sebenar akan datang daripada pasukan operasi Malaysia Airports.',
        ),
        stripText: lt('Example only: a critical disruption would be announced here.', 'Contoh sahaja: gangguan kritikal akan diumumkan di sini.'),
        stripTextShort: lt('Critical alerts show here.', 'Amaran kritikal di sini.'),
        provenance: 'demo',
        sources: ['prototype-method'],
      },
    ]
  : [];

/**
 * Round 14 (spec 3.2): the critical notices for the alert strip, as known at `buildTime` (epoch ms,
 * from `MA_BUILD_TIME`): every critical notice that had not ended by then, whenever it starts (a
 * planned closure published ahead shows from the deploy on, with its period in words). `NaN` (time
 * unknown: unit tests, a build without the variable) keeps them all, as `liveAtBuild` does. Most
 * recent `updatedAt` first (a notice without one, the demonstration, after those with one), then
 * `sortNotices`. Pure: the caller passes the time in, so nothing reads the clock in render.
 */
export function stripAlerts(notices: readonly Notice[], buildTime: number): Notice[] {
  const live = notices.filter(
    (notice) => notice.severity === 'critical' && (Number.isNaN(buildTime) || !notice.validTo || Date.parse(notice.validTo) >= buildTime),
  );
  const order = new Map(sortNotices(live).map((notice, index) => [notice.id, index]));
  const updated = (notice: Notice): number => (notice.updatedAt ? Date.parse(notice.updatedAt) : Number.NEGATIVE_INFINITY);
  return [...live].sort((a, b) => updated(b) - updated(a) || (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
}

/** Where a notice stands relative to a moment in time. */
export type NoticeState = 'upcoming' | 'active' | 'expired';

/**
 * State of a notice at `now`: `upcoming` before `validFrom`, `expired` after `validTo`, otherwise
 * `active`. A notice with no dates is always active.
 */
export function noticeState(notice: Notice, now: Date): NoticeState {
  const time = now.getTime();
  if (notice.validFrom && time < Date.parse(notice.validFrom)) return 'upcoming';
  if (notice.validTo && time > Date.parse(notice.validTo)) return 'expired';
  return 'active';
}

/**
 * True while a notice is shown but the change it announces has not started (round 6, third
 * review 9.1 item 6): "Announced; applies from 1 January 2027", never "In effect now".
 */
export function noticeAnnounced(notice: Notice, now: Date): boolean {
  return Boolean(notice.appliesFrom) && noticeState(notice, now) === 'active' && now.getTime() < Date.parse(notice.appliesFrom as string);
}

const SEVERITY_RANK: Record<NoticeSeverity, number> = { critical: 0, warning: 1, advisory: 2, info: 3 };

/** Sort notices by severity (most serious first), then by start date (soonest first). */
export function sortNotices(notices: readonly Notice[]): Notice[] {
  return [...notices].sort((a, b) => {
    const bySeverity = SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity];
    if (bySeverity !== 0) return bySeverity;
    const aStart = a.validFrom ? Date.parse(a.validFrom) : 0;
    const bStart = b.validFrom ? Date.parse(b.validFrom) : 0;
    return aStart - bStart || a.id.localeCompare(b.id);
  });
}

/** Options for `currentNotices`. */
export interface CurrentNoticeOptions {
  /** Also include notices that start within this many days. Default 14. */
  upcomingWithinDays?: number;
}

/**
 * Notices worth showing at `now`: active ones, plus upcoming ones that start soon. Expired
 * notices are dropped. Sorted with `sortNotices`.
 */
export function currentNotices(notices: readonly Notice[], now: Date, options: CurrentNoticeOptions = {}): Notice[] {
  const horizon = now.getTime() + (options.upcomingWithinDays ?? 14) * 24 * 60 * 60 * 1000;
  return sortNotices(
    notices.filter((notice) => {
      const state = noticeState(notice, now);
      if (state === 'active') return true;
      if (state === 'upcoming') return Date.parse(notice.validFrom as string) <= horizon;
      return false;
    }),
  );
}

/** Notices for one airport: its own plus the network-wide ones (which have no `airport`). */
export function filterNoticesForAirport(notices: readonly Notice[], airport: string | undefined): Notice[] {
  return notices.filter((notice) => !notice.airport || notice.airport === airport);
}
