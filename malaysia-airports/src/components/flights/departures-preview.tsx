'use client';

import { useId, useMemo, useState, type CSSProperties } from 'react';
import { getAirport, localizeAirport } from '@/content/airports';
import { cn } from '@/lib/cn';
import type { Flight } from '@/lib/flights';
import { useAirportContext } from '@/lib/hooks';
import { useLang, useT } from '@/lib/i18n/client';
import { useNavData } from '@/lib/nav/nav-data-context';
import { useFlightFeed, type FeedRequest } from '@/lib/providers/use-flight-feed';
import { DEFAULT_TIMEZONE, addMinutes, dateKey, type Instant } from '@/lib/time';
import { DemoDataBanner } from '@/components/common/demo-data-banner';
import { LocaleLink } from '@/components/common/locale-link';
import { previewFlights } from '@/components/home/preview-filter';
import { sectionPath } from '@/components/shell/sections';
import { Icon } from '@/components/ui/icon';
import { Skeleton } from '@/components/ui/skeleton';
import { datesInRange } from './board-model';
import { FlightRow, rowDayLabel } from './flight-row';

export interface DeparturesPreviewProps {
  /** The airport whose board this previews (a hub). Leave it out on the home page with `follow`. */
  airport?: string;
  /**
   * The home page (spec 3.2 block 3): follow the remembered airport when it has a board, else KLIA.
   * The server HTML always shows KLIA; the chosen airport replaces it after hydration, at the same size.
   */
  follow?: boolean;
  /** `next`: "Next departures." (the hubs, spec 3.3). `at`: "Departures at KLIA" (the home, spec 3.2). */
  heading?: 'next' | 'at';
  headingLevel?: 2 | 3;
  /** Rows shown (spec: 5). */
  rows?: number;
  /**
   * The Demo line's "About ›" link (default on). A hub that already names its missing sections with
   * a link to About this prototype leaves it out, so the page keeps to 3 visible links there (BU-6d:
   * concept banner, footer, and one more). The Demo label itself always shows (HO-2).
   */
  demoLink?: boolean;
  className?: string;
}

/** A day ahead, so a quiet night still fills the preview with the first departures of the morning. */
const previewRange = (now: Instant) => ({ from: addMinutes(now, -10), to: addMinutes(now, 24 * 60) });

/** The row height of the layout in force (`--row-h`), as the full board sets it (spec 5.9, round 14). */
const ROW_H = 'row-h-narrow @min-[17rem]/board:row-h-stacked @min-[58rem]/board:row-h-wide';

/**
 * Round 15 (spec 3.2 block 3, 3.3 block 4, BU-6g; mockup kul): the 5-row departures preview of the
 * home and the airport hubs. A heading, one Demo line ("Demo · Simulated, not live. About ›",
 * `DemoDataBanner`, the surface's one demonstration label, HO-2), the next five departures in the
 * round-14 board row (`FlightRow`, static: no paging, no live announcements, no save toggle: the
 * preview is a glance, and saving happens on the board and the flight page), and "All KLIA
 * departures ›" to the board. Rows follow their own width like the board's: three lines on phones,
 * one 64 px line where the preview is 58rem wide or more (desktop). It appears at most once per page, only on the home and the hubs, and
 * carries `data-block="departures-preview"` (BU-T7).
 *
 * The rows come from the server flight feed (one request per local date), like the full board.
 * Before the feed answers, placeholder rows of the same height hold the space, and the list keeps
 * the height of five rows when a quiet night has fewer, so nothing below it moves (CLS).
 *
 * Exported for the home page (stream A, A6):
 * @example <DeparturesPreview follow heading="at" />          // home: "Departures at KLIA"
 * @example <DeparturesPreview airport="kul" heading="next" />  // hub: "Next departures."
 */
export function DeparturesPreview({ airport, follow = false, heading = 'next', headingLevel = 2, rows = 5, demoLink = true, className }: DeparturesPreviewProps) {
  const t = useT();
  const lang = useLang();
  const nav = useNavData();
  const context = useAirportContext();
  const headingId = useId();
  const Heading = `h${headingLevel}` as 'h2' | 'h3';

  const chosen = follow ? context.selection?.airport : undefined;
  const offersFlights = (slug: string | undefined): slug is string => Boolean(slug && (nav.offered[slug] ?? []).includes('flights'));
  const fixed = airport ? getAirport(airport) : undefined;
  const slug = fixed?.slug ?? (offersFlights(chosen) ? chosen : 'kul');
  const record = getAirport(slug);
  const name = record ? localizeAirport(record, lang).shortName : slug.toUpperCase();
  const zone = record?.timezone ?? DEFAULT_TIMEZONE;

  // Today's board first; the next day's only once today has fewer departures left than the preview shows.
  const [nextDay, setNextDay] = useState(false);
  const feed = useFlightFeed((at): FeedRequest[] => {
    const today = dateKey(at, zone);
    return datesInRange(previewRange(at), zone)
      .filter((date) => nextDay || date <= today)
      .map((date) => ({ airport: slug, date, direction: 'd' as const }));
  });
  const provider = feed.provider;
  const flights = useMemo<Flight[] | null>(() => {
    if (!provider) return null;
    const range = previewRange(provider.now);
    return previewFlights(provider.listFlightsSync({ airport: slug, direction: 'd', ...range }), provider.now.getTime(), rows);
  }, [provider, slug, rows]);
  if (!nextDay && flights && flights.length < rows) setNextDay(true);

  const title = heading === 'at' ? t('airportPages.departures.at', { airport: name }) : t('airportPages.departures.next');
  const block: CSSProperties = { minHeight: `calc(${rows} * var(--row-h))` };
  const failed = feed.status === 'error' && !flights;

  return (
    <section data-block="departures-preview" aria-labelledby={headingId} className={className}>
      <Heading id={headingId} className="type-display-sm mb-4 text-balance text-ink md:type-display-md md:mb-6">
        {title}
      </Heading>
      <div className="overflow-clip rounded-2xl shadow-lg dark:shadow-xl dark:ring-1 dark:ring-line-strong">
        <DemoDataBanner attached compact hideLink={!demoLink} />
        <div className="surface-board @container/board relative overflow-clip rounded-b-2xl border border-t-0 border-line">
          {flights === null && !failed ? (
            <div role="status" className={cn('relative flex flex-col', ROW_H)} style={block}>
              <span className="sr-only">{t('common.labels.loading')}</span>
              {Array.from({ length: rows }, (_, index) => (
                <div key={index} aria-hidden="true" className="flex h-(--row-h) items-center gap-4 border-b border-line px-4 last:border-b-0">
                  <Skeleton className="h-5 w-14" />
                  <Skeleton className="h-5 w-2/5" />
                  <Skeleton className="ml-auto h-5 w-16" />
                </div>
              ))}
            </div>
          ) : !flights || flights.length === 0 ? (
            <p className={cn('type-body relative flex items-center px-4 py-8 text-ink-2', ROW_H)} style={block}>
              {failed ? t('flights.board.noFlights') : t('airportPages.departures.none')}
            </p>
          ) : (
            <ol aria-label={t('airportPages.departures.list', { airport: name })} className={cn('relative', ROW_H)} style={block}>
              {flights.map((flight) => (
                <FlightRow key={flight.id} flight={flight} day={provider ? rowDayLabel(flight, provider.now, t) : undefined} />
              ))}
            </ol>
          )}
        </div>
      </div>
      <LocaleLink href={sectionPath(slug, 'flights')} className="link-action mt-3.5">
        {t('airportPages.departures.all', { airport: name })}
        <Icon name="chevron-right" size="sm" strokeWidth={2} />
      </LocaleLink>
    </section>
  );
}
