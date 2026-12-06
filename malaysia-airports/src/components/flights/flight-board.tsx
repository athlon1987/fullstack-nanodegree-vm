'use client';

import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { groupFlightsByHour, type Flight, type FlightDirection, type FlightHourGroup } from '@/lib/flights';
import { useT } from '@/lib/i18n/client';
import type { Instant } from '@/lib/time';
import { WeaveTexture } from '@/components/art/patterns';
import { DemoDataBanner } from '@/components/common/demo-data-banner';
import { Freshness } from '@/components/common/freshness';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableScroll, TBody, Th, THead, Tr } from '@/components/ui/table';
import { DemoMark } from './demo-mark';
import { FlightRow } from './flight-row';

export interface FlightBoardProps {
  /** Rows to show, already filtered and ordered. `null` while the clock is not available yet (before hydration). */
  flights: readonly Flight[] | null;
  direction: FlightDirection;
  /** Board heading, for example "Departures". */
  title: string;
  /** A separate line under the heading: the airport, or what the list covers. */
  subtitle?: ReactNode;
  headingLevel?: 2 | 3;
  /** When the boards shown were generated (`feed.updatedAt`), or `null` while loading. */
  updatedAt: Instant | null;
  refreshSeconds?: number;
  /** Shown before the freshness time: the airport code and the day. */
  context?: ReactNode;
  /** Controls beside the freshness row, for example "Pause live updates". */
  headerActions?: ReactNode;
  /** Announce refreshes politely (full boards) or not at all (previews). Default `off`. */
  live?: 'polite' | 'off';
  /** Add an Airport column: for lists that span several airports. */
  showAirport?: boolean;
  /** Shown instead of rows when the list is empty. */
  emptyMessage?: ReactNode;
  /** Richer content for an empty list (an `EmptyState` with actions). Takes precedence over `emptyMessage`. */
  empty?: ReactNode;
  /** Links or buttons under the rows. */
  footer?: ReactNode;
  /** Rows of the loading skeleton. */
  skeletonRows?: number;
  /**
   * Round 5 (E-01/E-02): a message to show while the rows load, instead of the skeleton rows. Pass
   * an `EmptyState`, like `empty`: the loading message and the empty state then share one block of
   * the skeleton's height, so at night the "No departures" message fills the block already
   * painted in the first flush instead of appearing as a new one after the feed.
   */
  loading?: ReactNode;
  /** Leave out the demonstration banner. Only when the same view already shows one directly above. */
  hideBanner?: boolean;
  /**
   * Round 6 (review-3 9.1 item 7): the banner as one line (its title, "Do not use this data to plan
   * travel" and the link), for a board under its own tabs, so more rows reach the first screen.
   */
  compactBanner?: boolean;
  /**
   * A shorter header, for a board under its own Departures/Arrivals tabs (A-01, round 2; on wider
   * screens too since round 6): the heading is left to screen readers (the selected tab names the
   * direction) and the header is one row. On phones the refresh interval is also left to screen
   * readers (the Pause button says the board is live) and the actions share the first row with
   * the subtitle.
   */
  compactHeader?: boolean;
  /** Group rows under the local hour of their scheduled time ("From 14:00"). */
  groupByHour?: boolean;
  /** Time zone of the board's airport, for the hour groups. */
  timeZone?: string;
  /** Names the day of an hour group ("Tomorrow") when it is not today; return `undefined` for today. */
  dayLabel?: (date: string) => string | undefined;
  /** Names the day of a row's time when it is not today ("Tomorrow"; `rowDayLabel`), for boards without hour groups (round 4). */
  rowDay?: (flight: Flight) => string | undefined;
  /** Inside the board, above the rows (for example "Show earlier flights"). Hidden while loading or empty. */
  before?: ReactNode;
  /** Classes for the row that holds `before` (the explorer hides it on wide screens, where its button moves to the header). */
  beforeClassName?: string;
  /** Inside the board, below the rows (for example "Show later flights"). Shown unless loading. */
  after?: ReactNode;
  /** Ids of flights in My journey; used with `onSaveChange`. */
  savedIds?: ReadonlySet<string>;
  /** Show a save toggle on every row. */
  onSaveChange?: (flight: Flight, saved: boolean) => void;
  className?: string;
}

/** The block that holds the loading message or the empty state (one element for both, see `loading`); top-aligned, so a longer message grows downwards. */
const STATE_BLOCK = 'relative flex flex-col';

/** Round 11: headings wrap; under a 70rem board the cells are 12 px apart instead of 16 px. */
const BOARD_TABLE_FIT = '[&_th]:whitespace-normal @max-[70rem]:[&_td]:px-3 @max-[70rem]:[&_th]:px-3';

/**
 * The flight board: the hazard-striped demonstration banner, then a neutral dark surface (the
 * same in both themes) with a heading, a freshness row and the flights.
 *
 * It responds to its own width, not the window: a table when wide, stacked rows when narrow or
 * when the text size is large, so nothing scrolls sideways on a phone.
 *
 * @example
 * const feed = useFlightFeed((at) => [{ airport, date: dateKey(at), direction }]);
 * const flights = useMemo(() => feed.provider?.listFlightsSync({ airport, direction }) ?? null, [feed.provider, airport, direction]);
 * <FlightBoard flights={flights} direction={direction} title={t('flights.board.departuresTitle')} subtitle={airport.name}
 *   updatedAt={feed.provider ? feed.updatedAt : null} refreshSeconds={feed.refreshSeconds} />
 */
export function FlightBoard({
  flights,
  direction,
  title,
  subtitle,
  headingLevel = 2,
  updatedAt,
  refreshSeconds,
  context,
  headerActions,
  live = 'off',
  showAirport = false,
  emptyMessage,
  empty,
  footer,
  skeletonRows = 6,
  loading,
  hideBanner = false,
  compactBanner = false,
  compactHeader = false,
  groupByHour = false,
  timeZone,
  dayLabel,
  rowDay,
  before,
  beforeClassName,
  after,
  savedIds,
  onSaveChange,
  className,
}: FlightBoardProps) {
  const t = useT();
  const Heading = `h${headingLevel}` as 'h2' | 'h3';
  const GroupHeading = `h${headingLevel + 1}` as 'h3' | 'h4';
  const placeLabel = direction === 'd' ? t('flights.board.destination') : t('flights.board.origin');
  const standLabel = direction === 'd' ? t('common.labels.gate') : t('common.labels.belt');
  const columns = 6 + (showAirport ? 1 : 0) + (onSaveChange ? 1 : 0);
  const groups: FlightHourGroup[] | null = flights && groupByHour ? groupFlightsByHour(flights, timeZone) : null;

  const row = (flight: Flight, layout: 'card' | 'table') => (
    <FlightRow
      key={flight.id}
      flight={flight}
      layout={layout}
      showAirport={showAirport}
      saved={savedIds?.has(flight.id) ?? false}
      onSaveChange={onSaveChange ? (saved) => onSaveChange(flight, saved) : undefined}
      day={rowDay?.(flight)}
      // Round 10 (motion): each row arrives like a split-flap board when it first appears (the
      // board loading, a filter showing new flights); a row that stays is not replayed. A rotation
      // only: its words are never faded or hidden.
      className="arrive-flip"
    />
  );
  const groupLabel = (group: FlightHourGroup) => {
    const day = dayLabel?.(group.date);
    return day ? t('flightPages.board.hourGroupDay', { time: group.label, day }) : t('flightPages.board.hourGroup', { time: group.label });
  };
  const groupCount = (group: FlightHourGroup) => t.count('flights.board.count', group.flights.length);
  const trackBanner = useBannerOutFlag(!hideBanner);
  const settleRows = useArrivedRows();
  /*
   * Round 6 (review-3 9.1 item 7, A-14: one Demo marker per view). Every hour header carried its
   * own Demo label, so a view of a filtered board showed up to 18. Now one label floats over
   * whichever hour header is stuck at the top (a sticky layer of the header's height), and only
   * once the banner above has scrolled out of view: every view of the board still shows exactly
   * one label (content-integrity-01). The headers keep an invisible copy for its width.
   *
   * Redesign 3 (verification V6 item 2): CSS decides whether the banner is in view (a view
   * timeline on the banner, `[data-board-demo-marker]` in globals.css), without waiting for a
   * React render. `useBannerOutFlag` adds a flag straight from the scroll event, for the rare frame
   * in which the timeline lags a jump scroll and for browsers without scroll-driven animations.
   */
  const groupMarker = (
    <div data-board-demo-marker="" className="pointer-events-none sticky top-sticky z-30 -mb-8 flex h-8 items-center justify-end px-4 sm:px-5">
      <DemoMark />
    </div>
  );
  const markerSpace = (
    <span aria-hidden="true" className="invisible">
      <DemoMark />
    </span>
  );

  return (
    // Redesign round one: banner and board read as one rounded, lifted panel. `overflow-clip`
    // (never hidden) keeps the corners without breaking the sticky hour headings.
    <div data-board-demo-scope={hideBanner ? undefined : ''} className={cn('overflow-clip rounded-2xl shadow-lg dark:shadow-xl dark:ring-1 dark:ring-line-strong', className)}>
      {hideBanner ? null : (
        <div ref={trackBanner} data-board-banner="">
          <DemoDataBanner attached compact={compactBanner} />
        </div>
      )}
      {/* overflow-clip (not hidden) keeps the rounded corners without breaking the sticky hour headers. */}
      {/* Polish 1b (critique-redesign1b item 17): in dark mode the board is one step above the
          midnight page, with a fine top highlight, so it reads as an object instead of dissolving. */}
      <div
        ref={settleRows}
        className={cn(
          'surface-board @container relative overflow-clip border border-line',
          'dark:[--color-page:#0c1430] dark:shadow-[inset_0_1px_0_0_rgb(255_255_255/0.09)]',
          hideBanner ? 'rounded-2xl' : 'rounded-b-2xl border-t-0',
        )}
      >
        <WeaveTexture className="absolute right-0 bottom-0 h-14 w-2/5 max-sm:hidden" />
        <div
          className={cn(
            'relative flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-line px-4 py-4 sm:px-5',
            compactHeader && 'max-sm:grid max-sm:grid-cols-[minmax(min-content,1fr)_auto] max-sm:items-center max-sm:gap-x-3 max-sm:gap-y-0 max-sm:py-0 sm:items-center sm:justify-start sm:py-2.5 lg:py-1.5',
          )}
        >
          {/* Redesign round one: in the compact header the time window keeps a minimum width, so the
              freshness line after it does not slide when the placeholder becomes the times (night CLS). */}
          {/* Round 13 (review five, flight lift: a compact phone header): below sm the compact header is
              one row, the freshness line and the actions; the time window is read out (the hour
              headings show the times), so this block leaves the row. */}
          <div className={cn('min-w-0', compactHeader && 'max-sm:absolute sm:min-w-36')}>
            {/* Round 6 (A-14): the card title size (22 px was a ninth type size on the home at 1440 px). */}
            <Heading className={cn('type-title-md text-ink', compactHeader && 'sr-only')}>{title}</Heading>
            {subtitle ? <p className={cn('type-body-sm mt-0.5 text-ink-2', compactHeader && 'mt-0 max-sm:sr-only')}>{subtitle}</p> : null}
          </div>
          {/* Compact (round 6, G8 item 9): from sm the freshness line starts after the time window and
              the actions sit at the right edge, so the line growing when the feed answers moves
              neither (it was right-aligned and slid left). */}
          <div className={cn('flex flex-wrap items-center gap-x-3 gap-y-1', compactHeader && 'max-sm:contents sm:flex-1')}>
            <Freshness
              live={live}
              updatedAt={updatedAt}
              refreshSeconds={refreshSeconds}
              // The Pause button beside it says the board updates itself; the interval is read out.
              intervalClassName={compactHeader ? 'max-sm:sr-only' : undefined}
              context={context}
              className={compactHeader ? 'max-sm:col-start-1 max-sm:row-start-1' : undefined}
            />
            {headerActions ? <div className={cn('contents', compactHeader && 'max-sm:col-start-2 max-sm:row-start-1 max-sm:flex max-sm:items-center max-sm:gap-1 sm:ml-auto sm:block')}>{headerActions}</div> : null}
          </div>
        </div>

        {flights === null && loading ? (
          // Polish 3 (critique round 10-3, issue 10): the board opened on an empty midnight panel
          // that read "Loading the board", so the rows' flip landed on a box. The message stays
          // (it is the block's first paint, which the night state must not outgrow: round 5's
          // largest-paint rule) and placeholder rows (static markup, no clock) fill the rest of
          // the block, clipped to it, so its height is unchanged; at night the "No departures"
          // state fills the same block, as before.
          <div role="status" data-board-state="loading" className={STATE_BLOCK} style={{ minHeight: `calc(var(--spacing-row) * ${skeletonRows})` }}>
            <div className="shrink-0">{loading}</div>
            <div aria-hidden="true" className="min-h-0 flex-1 basis-0 overflow-clip border-t border-line">
              {Array.from({ length: skeletonRows }, (_, index) => (
                <div key={index} className="flex h-row items-center gap-4 border-b border-line px-4 sm:px-5">
                  <Skeleton className="h-5 w-14" />
                  <Skeleton className="h-5 w-2/5" />
                  <Skeleton className="ml-auto h-5 w-20" />
                </div>
              ))}
            </div>
          </div>
        ) : flights === null ? (
          <div role="status" className="relative flex flex-col">
            <span className="sr-only">{t('common.labels.loading')}</span>
            {Array.from({ length: skeletonRows }, (_, index) => (
              <div key={index} className="flex h-row items-center gap-4 border-b border-line px-4 sm:px-5">
                <Skeleton className="h-5 w-14" />
                <Skeleton className="h-5 w-2/5" />
                <Skeleton className="ml-auto h-5 w-20" />
              </div>
            ))}
          </div>
        ) : flights.length === 0 ? (
          empty ? (
            <div data-board-state="empty" className={STATE_BLOCK} style={loading ? { minHeight: `calc(var(--spacing-row) * ${skeletonRows})` } : undefined}>
              {empty}
            </div>
          ) : (
            <p className="type-body relative px-4 py-8 text-ink-2 sm:px-5">{emptyMessage ?? t('flights.board.noFlights')}</p>
          )
        ) : (
          <>
            {before ? <div className={cn('relative border-b border-line', beforeClassName)}>{before}</div> : null}
            {groups ? (
              <div className="relative @4xl:hidden">
                {groupMarker}
                {groups.map((group) => {
                  const id = `board-${direction}-${group.date}-${group.hour}`;
                  return (
                    <section key={id} aria-labelledby={id}>
                      {/* Sticky, with a demo label: every scrolled view of the board shows one (content-integrity-01). */}
                      <GroupHeading id={id} className="sticky top-sticky z-20 flex items-center justify-between gap-3 border-y border-line bg-board-raised/95 px-4 py-0.5 backdrop-blur-sm sm:px-5 sm:py-1.5">
                        <span className="type-data-sm font-semibold text-board-accent">{groupLabel(group)}</span>
                        <span className="flex items-center gap-2">
                          <span className="type-caption text-ink-2">{groupCount(group)}</span>
                          {markerSpace}
                        </span>
                      </GroupHeading>
                      <ul aria-labelledby={id} className="@container flex flex-col gap-1.5 p-2 sm:gap-2 sm:p-3">
                        {group.flights.map((flight) => row(flight, 'card'))}
                      </ul>
                    </section>
                  );
                })}
              </div>
            ) : (
              <ul aria-label={title} className="relative flex flex-col gap-2 p-2.5 sm:p-3 @4xl:hidden">
                {flights.map((flight) => row(flight, 'card'))}
              </ul>
            )}
            {/* The table only shows when the board is wide enough for it, so it never needs to scroll
                sideways; visible overflow lets its hour headers stick while the page scrolls. */}
            <TableScroll label={title} className="relative overflow-x-visible @max-4xl:hidden">
              {groups ? groupMarker : null}
              {/* Round 11: the table always fits its board. Column headings may wrap (Malay's
                  "Syarikat penerbangan" and "Lapangan terbang" set the widths of short columns),
                  and on a board under 70rem (a 1024 px window) the cells are tighter and the
                  place and the status may take two lines (`flight-row.tsx`). The home's Malay
                  preview was 1,209 px wide in a 1,142 px board and cut its status chips. */}
              <Table density="default" className={BOARD_TABLE_FIT}>
                <caption className="sr-only">
                  {title}
                  {typeof subtitle === 'string' ? `: ${subtitle}` : ''}. {t('demo.badge')}.
                </caption>
                <THead>
                  <Tr>
                    <Th>{t('common.labels.time')}</Th>
                    <Th>{t('common.labels.flight')}</Th>
                    <Th>{placeLabel}</Th>
                    <Th>{t('common.labels.airline')}</Th>
                    {showAirport ? <Th>{t('common.labels.airport')}</Th> : null}
                    <Th>{standLabel}</Th>
                    <Th>{t('common.labels.status')}</Th>
                    {onSaveChange ? (
                      <Th>
                        <span className="sr-only">{t('common.actions.save')}</span>
                      </Th>
                    ) : null}
                  </Tr>
                </THead>
                {groups ? (
                  groups.map((group) => (
                    <Fragment key={`${group.date}-${group.hour}`}>
                      <TBody>
                        <tr className="border-b border-line bg-board-raised">
                          <th scope="rowgroup" colSpan={columns} className="sticky top-sticky z-20 bg-board-raised px-4 py-1.5 text-left font-normal sm:px-5">
                            <span className="flex items-center gap-2">
                              <span className="type-data-sm font-semibold text-board-accent">{groupLabel(group)}</span>
                              <span className="type-caption text-ink-2">{groupCount(group)}</span>
                            </span>
                          </th>
                        </tr>
                        {group.flights.map((flight) => row(flight, 'table'))}
                      </TBody>
                    </Fragment>
                  ))
                ) : (
                  <TBody>{flights.map((flight) => row(flight, 'table'))}</TBody>
                )}
              </Table>
            </TableScroll>
          </>
        )}

        {flights !== null && after ? <div className="relative border-t border-line first:border-t-0">{after}</div> : null}
        {footer ? <div className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line px-4 py-3 sm:px-5">{footer}</div> : null}
      </div>
    </div>
  );
}

/**
 * Polish 2 (critique round 10-2, item 15): a flight row flips in once. The board renders each row
 * twice, as a card and as a table row, and CSS shows one of them by the board's width; an element
 * that goes from `display: none` to shown starts its animations again, so a resize across the
 * breakpoint (or a capture that resizes the window) replayed the flip on every row. When a row's
 * flip ends (or is cut short by the switch), both copies of that flight are marked
 * `data-arrived`, which turns the flip off for them (globals.css). A flight that newly appears
 * after a filter or a refresh is a new element without the mark, so it still flips.
 */
function useArrivedRows() {
  const [node, setNode] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (!node) return;
    const settle = (event: AnimationEvent) => {
      if (event.animationName !== 'arrive-flip' || !(event.target instanceof HTMLElement)) return;
      const id = event.target.dataset.flightId;
      if (!id) return;
      for (const row of node.querySelectorAll<HTMLElement>(`[data-flight-id="${CSS.escape(id)}"]`)) row.dataset.arrived = '';
    };
    node.addEventListener('animationend', settle);
    node.addEventListener('animationcancel', settle);
    return () => {
      node.removeEventListener('animationend', settle);
      node.removeEventListener('animationcancel', settle);
    };
  }, [node]);
  return setNode;
}

/**
 * Marks the board's floating Demo labels `data-banner-out` once the banner (the element passed to
 * the returned ref) has scrolled up behind the sticky edge: its bottom at or above the edge the
 * hour headers stick to (the label's computed `top`, which follows the header as it slides away)
 * plus 4 px, or below the window. Redesign 3 (verification V6 item 2): the flag is written to the
 * DOM in the scroll event itself, not through React state, so it is current before the next
 * animation frame; it is re-applied after every render, as React may replace a label.
 *
 * Where scroll-driven animations run, CSS hides the label while the banner is in view and this
 * flag only overrides a timeline that is a frame late (seen once in about 50 jump scrolls right
 * after load). Elsewhere the flag is the whole mechanism: without it the label stays hidden, the
 * usual case at load (the banner is at the top of the board), so it never flashes beside it.
 */
function useBannerOutFlag(enabled: boolean) {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const update = useRef<() => void>(() => {});
  useEffect(() => {
    if (!node || !enabled) return;
    const root = node.parentElement;
    const apply = () => {
      const markers = root ? [...root.querySelectorAll<HTMLElement>('[data-board-demo-marker]')] : [];
      if (!markers.length) return;
      const stickyTop = parseFloat(getComputedStyle(markers[0]).top) || 0;
      const box = node.getBoundingClientRect();
      const out = !(box.bottom > stickyTop + 4 && box.top < window.innerHeight);
      for (const marker of markers) marker.toggleAttribute('data-banner-out', out);
    };
    update.current = apply;
    apply();
    window.addEventListener('scroll', apply, { passive: true });
    window.addEventListener('resize', apply);
    return () => {
      update.current = () => {};
      window.removeEventListener('scroll', apply);
      window.removeEventListener('resize', apply);
    };
  }, [node, enabled]);
  // After every render of the board: a re-rendered or new label gets the current flag.
  useLayoutEffect(() => update.current());
  return setNode;
}
