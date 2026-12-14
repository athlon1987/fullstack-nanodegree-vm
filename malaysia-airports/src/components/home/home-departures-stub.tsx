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
import { datesInRange } from '@/components/flights/board-model';
import { FlightRow, rowDayLabel } from '@/components/flights/flight-row';
import { sectionPath } from '@/components/shell/sections';
import { Icon } from '@/components/ui/icon';
import { Skeleton } from '@/components/ui/skeleton';
import { previewFlights } from './preview-filter';

/** Rows the preview shows (spec 3.2 block 3). */
const ROWS = 5;
/** A day ahead, so a quiet night still fills the preview with the first departures of the morning. */
const previewRange = (now: Instant) => ({ from: addMinutes(now, -10), to: addMinutes(now, 24 * 60) });
/** The row height of the layout in force (`--row-h`), as the full board sets it. */
const ROW_H = 'row-h-narrow @min-[17rem]/board:row-h-stacked @min-[58rem]/board:row-h-wide';

/**
 * TODO(I1): replace this stub with stream B's `DeparturesPreview`
 * (`import { DeparturesPreview } from '@/components/flights/departures-preview'` and
 * `<DeparturesPreview follow heading="at" />`), which does not exist on stream A's branch, then
 * delete this file and the `homePages.departures` keys.
 *
 * Round 15 (spec 3.2 block 3, BU-6g): the home's departures preview, built to the same outer box as
 * B's component so the page measures the same before and after integration: the h2 "Departures at
 * KLIA" (the remembered airport when it has a board), one Demo line ("Demo · Simulated, not live.
 * About ›", `DemoDataBanner`, the surface's one demonstration label), the next five departures in
 * the round-14 board row (static: no paging, no save toggle), held at the height of five rows while
 * they load or when a quiet night has fewer, and "All KLIA departures ›" to the board. It carries
 * `data-block="departures-preview"` and appears once, on the home only.
 */
export function HomeDeparturesStub({ className }: { className?: string }) {
  const t = useT();
  const lang = useLang();
  const nav = useNavData();
  const { selection } = useAirportContext();
  const headingId = useId();

  // The server HTML shows KLIA; the remembered airport replaces it after hydration when it has a board.
  const chosen = selection?.airport;
  const slug = chosen && (nav.offered[chosen] ?? []).includes('flights') ? chosen : 'kul';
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
    return previewFlights(provider.listFlightsSync({ airport: slug, direction: 'd', ...previewRange(provider.now) }), provider.now.getTime(), ROWS);
  }, [provider, slug]);
  if (!nextDay && flights && flights.length < ROWS) setNextDay(true);

  const block: CSSProperties = { minHeight: `calc(${ROWS} * var(--row-h))` };
  const failed = feed.status === 'error' && !flights;

  return (
    <section data-block="departures-preview" aria-labelledby={headingId} className={className}>
      <h2 id={headingId} className="type-display-sm mb-4 text-balance text-ink md:type-display-md md:mb-6">
        {t('homePages.departures.title', { airport: name })}
      </h2>
      <div className="overflow-clip rounded-2xl shadow-lg dark:shadow-xl dark:ring-1 dark:ring-line-strong">
        <DemoDataBanner attached compact />
        <div className="surface-board @container/board relative overflow-clip rounded-b-2xl border border-t-0 border-line">
          {flights === null && !failed ? (
            <div role="status" className={cn('relative flex flex-col', ROW_H)} style={block}>
              <span className="sr-only">{t('common.labels.loading')}</span>
              {Array.from({ length: ROWS }, (_, index) => (
                <div key={index} aria-hidden="true" className="flex h-(--row-h) items-center gap-4 border-b border-line px-4 last:border-b-0">
                  <Skeleton className="h-5 w-14" />
                  <Skeleton className="h-5 w-2/5" />
                  <Skeleton className="ml-auto h-5 w-16" />
                </div>
              ))}
            </div>
          ) : !flights || flights.length === 0 ? (
            <p className={cn('type-body relative flex items-center px-4 py-8 text-ink-2', ROW_H)} style={block}>
              {failed ? t('flights.board.noFlights') : t('homePages.departures.none')}
            </p>
          ) : (
            <ol aria-label={t('homePages.departures.list', { airport: name })} className={cn('relative', ROW_H)} style={block}>
              {flights.map((flight) => (
                <FlightRow key={flight.id} flight={flight} day={provider ? rowDayLabel(flight, provider.now, t) : undefined} />
              ))}
            </ol>
          )}
        </div>
      </div>
      <LocaleLink href={sectionPath(slug, 'flights')} className="link-action mt-3.5">
        {t('homePages.departures.all', { airport: name })}
        <Icon name="chevron-right" size="sm" strokeWidth={2} />
      </LocaleLink>
    </section>
  );
}
