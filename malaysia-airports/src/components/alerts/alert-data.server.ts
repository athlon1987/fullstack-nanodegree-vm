import 'server-only';
import { DEMO_ALERTS, getNotices, pick, stripAlerts, type Lang, type Notice } from '@/content';
import { BUILD_TIME } from '@/lib/build-time.server';
import { getT } from '@/lib/i18n';
import { DEFAULT_TIMEZONE, dateKey, formatTime, intlLocale } from '@/lib/time';
import { scopeOf, toNoticeViews } from '@/components/airport/notice-views.server';
import type { NoticeView } from '@/components/airport/notice-utils';

/**
 * Round 14 (spec 3.2, 3.7): the critical alerts the strip at the top of every page shows, as known
 * when the site was built. Real critical notices come from `getNotices()`; the demonstration alert
 * from `DEMO_ALERTS` (empty with `MA_DEMO_ALERT=off`). Nothing here reads the clock: the build time
 * is a constant, so every page stays prerendered.
 */
export function currentStripAlerts(): Notice[] {
  return stripAlerts([...getNotices(), ...DEMO_ALERTS], BUILD_TIME);
}

/** The id of the one alert the strip shows (the most recent), so the home hero strip can skip it (spec 3.5). */
export function stripShownId(): string | undefined {
  return currentStripAlerts()[0]?.id;
}

/** Every alert is in Malaysia time (each airport's `timezone` is `Asia/Kuala_Lumpur`). */
const ZONE = DEFAULT_TIMEZONE;

const WEEKDAY_DAY_MONTH = new Map<Lang, Intl.DateTimeFormat>();
/** "Sun 13 Dec, 06:00" / "Ahd 13 Dis, 06:00": a fixed instant in words, no clock needed. */
export function alertWhen(value: string, lang: Lang): string {
  let format = WEEKDAY_DAY_MONTH.get(lang);
  if (!format) {
    format = new Intl.DateTimeFormat(intlLocale(lang), { weekday: 'short', day: 'numeric', month: 'short', timeZone: ZONE });
    WEEKDAY_DAY_MONTH.set(lang, format);
  }
  const parts = Object.fromEntries(format.formatToParts(Date.parse(value)).map((part) => [part.type, part.value]));
  return `${parts.weekday} ${parts.day} ${parts.month}, ${formatTime(value, ZONE)}`;
}

/** The end time alone when it falls on the start's day ("From Sun 13 Dec, 06:00 until 18:00"). */
const sameDay = (a: string, b: string): boolean => dateKey(a, ZONE) === dateKey(b, ZONE);

/**
 * The period of an alert in fixed words, with the zone said once (spec 3.2): "From Sun 13 Dec,
 * 06:00 (Malaysia time)", "Until Sun 13 Dec, 18:00 (Malaysia time)", "From Sun 13 Dec, 06:00 until
 * 18:00 (Malaysia time)". Undefined for an alert with no dates (the demonstration).
 *
 * Deviation from the spec's "Until 18:00": an end with no start also names its day, because the
 * strip is built once per deploy and cannot know which day "18:00" would mean to the reader.
 */
export function alertPeriod(notice: Pick<Notice, 'validFrom' | 'validTo'>, lang: Lang): string | undefined {
  const t = getT(lang);
  const { validFrom, validTo } = notice;
  let period: string | undefined;
  if (validFrom && validTo) period = t('alertStrip.fromUntil', { from: alertWhen(validFrom, lang), to: sameDay(validFrom, validTo) ? formatTime(validTo, ZONE) : alertWhen(validTo, lang) });
  else if (validFrom) period = t('alertStrip.from', { from: alertWhen(validFrom, lang) });
  else if (validTo) period = t('alertStrip.until', { to: alertWhen(validTo, lang) });
  return period ? t('alertStrip.inZone', { period }) : undefined;
}

/** One alert as the strip shows it, in one language. Plain data: the strip and its specimens render it. */
export interface StripAlertView {
  id: string;
  /** The notice's title, for the Details link's name ("Details: {title}"). */
  title: string;
  /** `stripText` in the page language. */
  text: string;
  /** "KLIA Terminal 1" for an airport or terminal alert; none for the whole network (spec 3.4). */
  scope?: string;
  /** The period in words, or none. */
  period?: string;
  demo: boolean;
  /** Epoch ms of `validTo`: only then does the strip carry the client leaf that swaps in the ended text. */
  validTo?: number;
  /** "Ended Sun 13 Dec, 18:00. See notices." (only with `validTo`). */
  ended?: string;
  /** Where "Details" leads: the notice on the notices page (`/notices#{id}`, spec 3.8). */
  href: string;
  /** How many other current alerts sit behind "+n more". */
  more: number;
}

/** The view of the first of `alerts` (the most recent), or undefined when there is none. */
export function toStripView(alerts: readonly Notice[], lang: Lang): StripAlertView | undefined {
  const [alert] = alerts;
  if (!alert) return undefined;
  const t = getT(lang);
  const period = alertPeriod(alert, lang);
  const scope = scopeOf(alert, lang);
  return {
    id: alert.id,
    title: pick(alert.title, lang),
    text: pick(alert.stripText ?? alert.title, lang),
    ...(scope ? { scope } : {}),
    ...(period ? { period } : {}),
    demo: alert.provenance === 'demo',
    ...(alert.validTo ? { validTo: Date.parse(alert.validTo), ended: t('alertStrip.ended', { time: alertWhen(alert.validTo, lang) }) } : {}),
    href: `/notices#${alert.id}`,
    more: alerts.length - 1,
  };
}

/**
 * Round 14 (spec 3.3, A-T11): what the notices page renders. The list, the status card and the
 * severity filter get `getNotices()` only; the demonstration alert is a separate example panel
 * (none with `MA_DEMO_ALERT=off`), so it is never listed or counted.
 */
export function noticesPageInputs(lang: Lang): { notices: NoticeView[]; example?: NoticeView } {
  const [example] = toNoticeViews(DEMO_ALERTS, lang);
  return { notices: toNoticeViews(getNotices(), lang), ...(example ? { example } : {}) };
}
