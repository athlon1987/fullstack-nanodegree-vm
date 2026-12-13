import 'server-only';
import { DEMO_ALERTS, DEMO_ALERT_MODE, getNotices, pick, stripAlerts, type DemoAlertMode, type Lang, type Notice } from '@/content';
import { BUILD_TIME } from '@/lib/build-time.server';
import { getT } from '@/lib/i18n';
import { DEFAULT_TIMEZONE, dateKey, formatTime, intlLocale } from '@/lib/time';
import { scopeOf, toNoticeViews } from '@/components/airport/notice-views.server';
import type { NoticeView } from '@/components/airport/notice-utils';

/**
 * Which pages the strip is on (round 15, spec HO-6): `all` = every page (any real critical alert, or
 * the demonstration with `MA_DEMO_ALERT=on`); `home` = the home pages and the notices pages only (the
 * demonstration in the default `home` mode). The root layout renders the strip on every page either
 * way, marked `data-alert-pages`; `globals.css` hides a `home` strip unless the page declares the
 * `home` or `notices` page type (`PageType`), so every page stays prerendered and nothing moves.
 */
export type StripPages = 'all' | 'home';

/** What the strip shows and where. */
export interface StripPlan {
  /** The alerts, most recent first (the strip shows the first and "+n more"). */
  alerts: Notice[];
  pages: StripPages;
}

/**
 * Round 14 (spec 3.2, 3.7), round 15 (spec HO-6, D-1): the strip as known when the site was built.
 * Real critical notices come from `getNotices()` and always win: with one in force the strip is on
 * every page in every mode (with `on` the demonstration joins it behind "+1 more"; with `home` it
 * steps aside). Without one, the demonstration (`DEMO_ALERTS`) is on every page with `on`, on the
 * home and notices pages with `home`, and nowhere with `off`. Nothing here reads the clock: the
 * build time is a constant, so every page stays prerendered. The inputs are parameters for the tests.
 */
export function stripPlan(input: { mode?: DemoAlertMode; real?: readonly Notice[]; demo?: readonly Notice[]; buildTime?: number } = {}): StripPlan | undefined {
  const mode = input.mode ?? DEMO_ALERT_MODE;
  const buildTime = input.buildTime ?? BUILD_TIME;
  const realNotices = input.real ?? getNotices();
  const demoNotices = mode === 'off' ? [] : (input.demo ?? DEMO_ALERTS);
  if (mode === 'on') {
    const alerts = stripAlerts([...realNotices, ...demoNotices], buildTime);
    return alerts.length > 0 ? { alerts, pages: 'all' } : undefined;
  }
  const real = stripAlerts(realNotices, buildTime);
  if (real.length > 0) return { alerts: real, pages: 'all' };
  const demo = stripAlerts(demoNotices, buildTime);
  return demo.length > 0 ? { alerts: demo, pages: 'home' } : undefined;
}

/** The alerts the strip holds (whatever pages it shows on); empty when the page has no strip at all. */
export function currentStripAlerts(): Notice[] {
  return stripPlan()?.alerts ?? [];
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
  /**
   * Round 15 (spec HO-6): the demonstration's phone line (`stripTextShort`), shown below 48 rem in place
   * of `text`. Only the demonstration has one; a real alert is never shortened.
   */
  shortText?: string;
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
    ...(alert.provenance === 'demo' && alert.stripTextShort ? { shortText: pick(alert.stripTextShort, lang) } : {}),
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
