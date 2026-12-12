'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { groupFlightsByHour, type Flight, type FlightDirection, type FlightHourGroup } from '@/lib/flights';
import { useT } from '@/lib/i18n/client';
import { dateKey, type Instant } from '@/lib/time';
import { DemoDataBanner } from '@/components/common/demo-data-banner';
import { Freshness } from '@/components/common/freshness';
import { Skeleton } from '@/components/ui/skeleton';
import { DemoMark } from './demo-mark';
import { FlightRow, type FlightRowItem } from './flight-row';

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
  /**
   * Round 14 (spec 5.5): the text of an hour divider, for the full board's "Now · 09:40" and
   * "Tomorrow · Thursday 19 November"; return `undefined` for the default ("From 09:00").
   */
  groupLabel?: (group: FlightHourGroup) => string | undefined;
  /** The number of flights a divider counts: the whole hour of the list, not only its rendered rows. */
  groupTotal?: (group: FlightHourGroup) => number;
  /** How the rows fall into groups under dividers (default: one per scheduled local hour, `groupFlightsByHour`). */
  groupFlights?: (flights: readonly Flight[]) => FlightHourGroup[];
  /** Inside the list, before the first hour group (the skip link, the floating updates pill). */
  listStart?: ReactNode;
  /** Inside the list, after the last row (the full board's room for rows still to draw, and its paging sentinel). */
  listEnd?: ReactNode;
  /** Style of the list element (custom properties such as the updates pill's height). */
  listStyle?: CSSProperties;
  /** Changing it replaces every hour group and row (a new list after a filter change, spec 7.4). */
  listKey?: string;
  /** The element each row renders as (the full board's motion item, B4); a plain `<li>` by default. */
  rowItem?: FlightRowItem;
  className?: string;
}

/** The block that holds the loading message or the empty state (one element for both, see `loading`); top-aligned, so a longer message grows downwards. */
const STATE_BLOCK = 'relative flex flex-col';

/**
 * `--row-h`: the row height of the layout in force (spec 5.9), set on the board's children (a
 * container query never matches the container itself). It sizes the loading placeholder and the
 * hour groups' `contain-intrinsic-size`. Narrow rows are five lines, 8.625rem (round14-b.md, B2),
 * now the value of `--spacing-row-board-narrow` (integration, round 14).
 */
const ROW_H = 'row-h-narrow @min-[17rem]/board:row-h-stacked @min-[58rem]/board:row-h-wide';
/**
 * The loading and empty blocks keep the height they had in B2 (eight times 7.125rem, the narrow
 * token's starting value: 57rem), which reaches below the fold at every tested size: the rows
 * replace the block without moving anything below it into view (round 5's night-board CLS rule).
 */
const STATE_ROW = '7.125rem';

/**
 * The flight board: the hazard-striped demonstration banner, then a neutral dark surface (the
 * same in both themes) with a heading, a freshness row and the flights.
 *
 * Round 14 (spec 5.1): one DOM row per flight (`FlightRow`), in an `<ol>` per hour group under a
 * sticky `<h3>` divider (a plain `<div>` per group, not a landmark). Each row follows its own
 * width: one 64 px line from 58rem, three 92 px lines below, so nothing scrolls sideways on a
 * phone and there is no second copy of the list for the other layout.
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
  groupLabel: customGroupLabel,
  groupTotal,
  groupFlights,
  listStart,
  listEnd,
  listStyle,
  listKey,
  rowItem,
  className,
}: FlightBoardProps) {
  const t = useT();
  const Heading = `h${headingLevel}` as 'h2' | 'h3';
  const GroupHeading = `h${headingLevel + 1}` as 'h3' | 'h4';
  const groups: FlightHourGroup[] | null = flights && groupByHour ? (groupFlights ? groupFlights(flights) : groupFlightsByHour(flights, timeZone)) : null;

  /** `index`: the row's place on the board, so the first rows load their airline marks at once (spec 5.9). */
  const row = (flight: Flight, index: number, day: string | undefined, dayAsMark = false) => (
    <FlightRow
      key={flight.id}
      flight={flight}
      showAirport={showAirport}
      saved={savedIds?.has(flight.id) ?? false}
      onSaveChange={onSaveChange ? (saved) => onSaveChange(flight, saved) : undefined}
      day={day}
      dayAsMark={dayAsMark}
      eager={index < EAGER_MARKS}
      // Round 14 (spec 7.6): the CSS split-flap entry (`arrive-flip`) is gone. The first rows are
      // the first screen and do not move; rows added later ease in once through `rowItem` (B4).
      item={rowItem}
    />
  );
  /** A row in an hour group whose time now falls on another day than the group's ("+1"). */
  const dayInGroup = (flight: Flight, group: FlightHourGroup) => {
    const shown = dateKey(flight.status === 'cancelled' ? flight.scheduled : flight.estimated, timeZone);
    return shown === group.date ? undefined : (dayLabel?.(shown) ?? undefined);
  };
  const groupLabel = (group: FlightHourGroup) => {
    const custom = customGroupLabel?.(group);
    if (custom) return custom;
    const day = dayLabel?.(group.date);
    return day ? t('flightPages.board.hourGroupDay', { time: group.label, day }) : t('flightPages.board.hourGroup', { time: group.label });
  };
  const groupCount = (group: FlightHourGroup) => t.count('flights.board.count', groupTotal?.(group) ?? group.flights.length);
  const trackBanner = useBannerOutFlag(!hideBanner);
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
    <div data-board-demo-marker="" className="pointer-events-none sticky top-sticky z-30 -mb-board-divider flex h-board-divider items-center justify-end px-4">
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
        className={cn(
          // `@container/board`: its children set `--row-h` for the layout in force (`ROW_H`).
          'surface-board @container/board relative overflow-clip border border-line',
          'dark:[--color-page:#0c1430] dark:shadow-[inset_0_1px_0_0_rgb(255_255_255/0.09)]',
          hideBanner ? 'rounded-2xl' : 'rounded-b-2xl border-t-0',
        )}
      >
        {/* Polish X1 (spec 2.6): no weave texture in the corner any more; it ran under the board's
            action link, "Show tomorrow's departures" and the footer line. */}
        <div
          className={cn(
            'relative flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-line px-4 py-4 sm:px-5',
            // Round 14: on phones the compact header is read out only (its 92 px rows need the room:
            // four on the first screen, F-T13); the board's own controls sit in the filter row above
            // (`BoardToolbar`'s phone slots), and the hour dividers name the times.
            compactHeader && 'max-sm:sr-only sm:items-center sm:justify-start sm:py-2.5 lg:py-1.5',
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
            {/* Polish X1: the freshness line and the actions are new elements once the boards answer
                (`key`), not the loading line and the Pause placeholder resized: "Loading…" becomes the
                airport, the day and "Updated 09:40", and the placeholder at the right edge becomes
                "Show earlier flights today (n)" and Pause, which grow leftwards. What was on screen is
                replaced, so nothing that a reader was looking at slides (0.0026 en, 0.0052 ms at 1440 px
                once the time window kept its width). */}
            <Freshness
              key={updatedAt === null ? 'freshness-waiting' : 'freshness'}
              live={live}
              updatedAt={updatedAt}
              refreshSeconds={refreshSeconds}
              // The Pause button beside it says the board updates itself; the interval is read out.
              // Round 14: read out below 96rem too, so the Malay header stays one row at 1440 px
              // (it wrapped to two and pushed the fifth 64 px row below the 900 px fold).
              intervalClassName={compactHeader ? 'max-2xl:sr-only' : undefined}
              context={context}
              className={compactHeader ? 'max-sm:col-start-1 max-sm:row-start-1' : undefined}
            />
            {headerActions ? (
              <div key={updatedAt === null ? 'actions-waiting' : 'actions'} className={cn('contents', compactHeader && 'max-sm:col-start-2 max-sm:row-start-1 max-sm:flex max-sm:items-center max-sm:gap-1 sm:ml-auto sm:block')}>
                {headerActions}
              </div>
            ) : null}
          </div>
        </div>

        {flights === null && loading ? (
          // Polish 3 (critique round 10-3, issue 10): the board opened on an empty midnight panel
          // that read "Loading the board", so the rows' flip landed on a box. The message stays
          // (it is the block's first paint, which the night state must not outgrow: round 5's
          // largest-paint rule) and placeholder rows (static markup, no clock) fill the rest of
          // the block, clipped to it, so its height is unchanged; at night the "No departures"
          // state fills the same block, as before.
          <div role="status" data-board-state="loading" className={cn(STATE_BLOCK, ROW_H)} style={{ minHeight: `calc(${STATE_ROW} * ${skeletonRows})` }}>
            <div className="shrink-0">{loading}</div>
            <div aria-hidden="true" className="min-h-0 flex-1 basis-0 overflow-clip border-t border-line">
              {Array.from({ length: skeletonRows }, (_, index) => (
                <PlaceholderRow key={index} />
              ))}
            </div>
          </div>
        ) : flights === null ? (
          <div role="status" className="relative flex flex-col">
            <span className="sr-only">{t('common.labels.loading')}</span>
            {Array.from({ length: skeletonRows }, (_, index) => (
              <PlaceholderRow key={index} />
            ))}
          </div>
        ) : flights.length === 0 ? (
          empty ? (
            <div data-board-state="empty" className={cn(STATE_BLOCK, ROW_H)} style={loading ? { minHeight: `calc(${STATE_ROW} * ${skeletonRows})` } : undefined}>
              {empty}
            </div>
          ) : (
            <p className="type-body relative px-4 py-8 text-ink-2 sm:px-5">{emptyMessage ?? t('flights.board.noFlights')}</p>
          )
        ) : (
          <>
            {before ? <div className={cn('relative border-b border-line', beforeClassName)}>{before}</div> : null}
            {groups ? (
              <div data-board-list="" className={cn('relative', ROW_H)} style={listStyle}>
                {groupMarker}
                {listStart}
                <div key={listKey} className="contents">
                  {(() => {
                    let index = 0;
                    return groups.map((group) => {
                      const id = `board-${direction}-${group.date}-${group.hour}`;
                      return (
                        // A plain block, not a named section: a day's board would otherwise add about 20
                        // region landmarks (spec 5.7). The divider is the group's heading.
                        // Round 14 (spec 5.9): the browser skips the layout and paint of groups far
                        // from the window; their rows are a known height (`--row-h`, set by the
                        // board's layout), so the estimate is exact and the scrollbar does not jump.
                        <div
                          key={id}
                          data-board-group=""
                          className="[contain-intrinsic-block-size:auto_calc(var(--rows)*var(--row-h)+var(--spacing-board-divider))] [content-visibility:auto]"
                          style={{ '--rows': group.flights.length } as CSSProperties}
                        >
                          {/* Sticky, with a demo label: every scrolled view of the board shows one
                              (content-integrity-01). Round 14 (spec 5.9): static where the chrome is
                              compacted (a short window or text at 112 % and up), so the header and a
                              divider never cover most of a zoomed phone screen. */}
                          <GroupHeading
                            id={id}
                            className="sticky top-sticky z-20 flex h-board-divider items-center justify-between gap-3 border-b border-line bg-board-raised/95 px-4 [backdrop-filter:blur(8px)] [html[data-compact-chrome]_&]:static"
                          >
                            <span className="flex min-w-0 items-baseline gap-2.5">
                              <span className="type-data-sm font-semibold whitespace-nowrap text-board-accent">{groupLabel(group)}</span>
                              <span className="type-caption truncate text-ink-2">{groupCount(group)}</span>
                            </span>
                            {markerSpace}
                          </GroupHeading>
                          <ol aria-labelledby={id}>{group.flights.map((flight) => row(flight, index++, dayInGroup(flight, group), true))}</ol>
                        </div>
                      );
                    });
                  })()}
                </div>
                {listEnd}
              </div>
            ) : (
              <ol data-board-list="" aria-label={title} className="relative">
                {flights.map((flight, index) => row(flight, index, rowDay?.(flight)))}
              </ol>
            )}
          </>
        )}

        {flights !== null && after ? <div className="relative border-t border-line first:border-t-0">{after}</div> : null}
        {footer ? <div className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line px-4 py-3 sm:px-5">{footer}</div> : null}
      </div>
    </div>
  );
}

/** Rows whose airline marks load at once; the rest load lazily as they near the window (spec 5.9). */
const EAGER_MARKS = 8;

/** A loading placeholder the height of a board row in the layout in force (`--row-h`). */
function PlaceholderRow() {
  return (
    <div className="flex h-(--row-h) items-center gap-4 border-b border-line px-4">
      <Skeleton className="h-5 w-14" />
      <Skeleton className="h-5.5 w-28 max-sm:hidden" />
      <Skeleton className="h-5 w-2/5" />
      <Skeleton className="ml-auto h-5 w-20" />
    </div>
  );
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
  // After every render of the board: a re-rendered or new label gets the current flag. Round 14:
  // in the next frame, not in a layout effect, so a render that adds rows (a page of the full board)
  // does not force the page's layout inside its own task (measured: 59 ms of a 92 ms task at 4x CPU).
  useEffect(() => {
    const frame = requestAnimationFrame(() => update.current());
    return () => cancelAnimationFrame(frame);
  });
  return setNode;
}
