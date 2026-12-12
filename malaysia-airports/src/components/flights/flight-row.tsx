'use client';

import { memo, type ComponentType, type LiHTMLAttributes } from 'react';
import { getAirport, localizeAirport } from '@/content/airports';
import { cn } from '@/lib/cn';
import { flightStatusMeta, formatFlightNumber, placeCity, remotePlace, type Flight } from '@/lib/flights';
import { useT } from '@/lib/i18n/client';
import { dateKey, formatDate, formatTime, shiftDateKey, type Instant } from '@/lib/time';
import type { Translator } from '@/lib/i18n/translate';
import { LocaleLink } from '@/components/common/locale-link';
import { TerminalBadge } from '@/components/common/terminal-badge';
import { IconButton } from '@/components/ui/icon-button';
import { airlineMark } from '@/lib/logos/marks';
import { AirlineMark } from './airline-mark';
import { FlightStatusText } from './flight-status-pill';

/**
 * The day of the time a row shows, when it is not today at the airport: "Tomorrow", "Yesterday"
 * or the date (round 4, gallery note 2: Ipoh's preview listed 11:40, 15:30, then a 09:25 that was
 * the next morning, with no date). `undefined` for today.
 */
export function rowDayLabel(flight: Pick<Flight, 'scheduled' | 'estimated' | 'status' | 'airport'>, now: Instant, t: Translator): string | undefined {
  const zone = getAirport(flight.airport)?.timezone;
  const shown = flight.status === 'cancelled' ? flight.scheduled : flight.estimated;
  const day = dateKey(shown, zone);
  const today = dateKey(now, zone);
  if (day === today) return undefined;
  if (day === shiftDateKey(today, 1)) return t('common.labels.tomorrow');
  if (day === shiftDateKey(today, -1)) return t('common.labels.yesterday');
  return formatDate(shown, t.lang, 'short', zone);
}

/** Path of a flight's detail page (no locale prefix): `/kul/flights/mh2610-20261117-d`. */
export function flightHref(flight: Pick<Flight, 'airport' | 'id'>): string {
  return `/${flight.airport}/flights/${flight.id}`;
}

/** The visible day mark after a row's time (spec 5.2): "+1" for tomorrow, "−1" for yesterday, else the short date. */
function dayMarkOf(day: string, t: Translator): string {
  if (day === t('common.labels.tomorrow')) return '+1';
  if (day === t('common.labels.yesterday')) return '−1';
  return day;
}

/** "Terminal 1", or `undefined` at a single-terminal airport. */
function terminalWords(flight: Pick<Flight, 'terminal'>, t: Translator): string | undefined {
  return flight.terminal === 'MAIN' ? undefined : `${t('common.labels.terminal')} ${flight.terminal.slice(1)}`;
}

/**
 * The accessible name of a board row's link (spec 5.7): the whole row as one sentence, in the
 * order a passenger reads a board. "MH 2626, Malaysia Airlines, to Kota Kinabalu (BKI), 09:15,
 * Terminal 1 gate C12, Boarding"; "…, 09:15, delayed to 09:40, …"; "…, and 2 codeshare flights:
 * QR 8452, KL 4102". It contains the link's visible text, the city (WCAG 2.5.3).
 */
export function flightRowName(flight: Flight, t: Translator, options: { day?: string; boardAirport?: string } = {}): string {
  const place = remotePlace(flight);
  const city = placeCity(place, t.lang);
  const cancelled = flight.status === 'cancelled';
  const scheduled = formatTime(flight.scheduled);
  const estimated = formatTime(flight.estimated);
  let time = scheduled;
  if (!cancelled && flight.estimated !== flight.scheduled) {
    time = Date.parse(flight.estimated) > Date.parse(flight.scheduled) ? t('flightPages.board.row.delayedTo', { scheduled, estimated }) : t('flightPages.board.row.earlierTo', { scheduled, estimated });
  }
  if (options.day) time = t('flightPages.board.row.onDay', { time, day: options.day.toLocaleLowerCase(t.lang) });
  const terminal = terminalWords(flight, t);
  const departing = flight.direction === 'd';
  const stand = departing ? flight.gate : flight.belt;
  let standWords: string;
  if (stand && terminal) standWords = departing ? t('flightPages.board.row.gate', { terminal, gate: stand }) : t('flightPages.board.row.belt', { terminal, belt: stand });
  else if (stand) standWords = departing ? t('flightPages.board.row.gateOnly', { gate: stand }) : t('flightPages.board.row.beltOnly', { belt: stand });
  else if (terminal) standWords = departing ? t('flightPages.board.row.gateNotAssigned', { terminal }) : t('flightPages.board.row.beltNotAssigned', { terminal });
  else standWords = departing ? t('flights.board.gateNotAssigned') : t('flights.board.beltNotAssigned');
  const parts = [
    formatFlightNumber(flight),
    flight.airline.name,
    departing ? t('flightPages.board.row.to', { city, code: place.code }) : t('flightPages.board.row.from', { city, code: place.code }),
    ...(options.boardAirport ? [t('flightPages.board.row.atAirport', { airport: options.boardAirport })] : []),
    time,
    standWords,
    t(flightStatusMeta(flight.status).i18nKey),
  ];
  const shares = flight.codeshares ?? [];
  if (shares.length > 0) parts.push(t.count('flightPages.board.row.codeshares', shares.length, { numbers: shares.join(', ') }));
  return parts.join(', ');
}

export interface FlightRowProps {
  flight: Flight;
  /**
   * Kept for the callers of round 13 (`card` in search results, `table` on the old board): the
   * row now lays itself out by its own width (one DOM row, spec 5.1), so every value gives the
   * same row: stacked below 58rem of row, one line from there.
   */
  layout?: 'card' | 'table' | 'auto';
  /** Show the code of the airport whose board the flight is on (lists that span airports). */
  showAirport?: boolean;
  /** Called when the link to the flight is followed (for closing an overlay). */
  onNavigate?: () => void;
  /** Whether the flight is in My journey. Only used with `onSaveChange`. */
  saved?: boolean;
  /** Show a save toggle (a bookmark button) and report presses. Omit for rows without one. */
  onSaveChange?: (saved: boolean) => void;
  /** The day of the time shown when it is not today or its hour group's day ("Tomorrow"), from `rowDayLabel`. */
  day?: string;
  /**
   * Show `day` as "+1" (or "−1") after the time: in hour groups, whose divider names the day
   * (spec 5.2). Otherwise the word itself ("Tomorrow"), for short lists without dividers (round 4).
   */
  dayAsMark?: boolean;
  /** Load the airline mark at once: the first rows a board renders (spec 5.9). */
  eager?: boolean;
  /** The element the row renders as (`FlightBoard`'s `rowItem`; the full board's motion item). A plain `<li>` by default. */
  item?: FlightRowItem;
  className?: string;
}

/** What a row's element receives: the `<li>`'s attributes, the flight's id and its changing values. */
export interface FlightRowItemProps extends LiHTMLAttributes<HTMLLIElement> {
  flightId: string;
  /** The values a refresh can change, in one string (time, status, gate or belt), for the board's change cue (spec 7.4). */
  values: string;
  'data-flight-row': string;
  'data-flight-id': string;
}

/** A component that renders a board row's `<li>` (see `FlightRowItemProps`). */
export type FlightRowItem = ComponentType<FlightRowItemProps>;

function PlainRowItem(props: FlightRowItemProps) {
  const { flightId, values, ...li } = props;
  void flightId;
  void values;
  return <li {...li} />;
}

/*
 * Layout (round 14, spec 5.1 to 5.4). One `<li data-flight-row>` per flight. The row is a size
 * container (`board-row` in globals.css: `container: row / inline-size`), so it follows its own
 * width wherever it is listed:
 *
 * - Stacked (below 58rem of row: phones, tablets, search results), 92 px, three lines:
 *     09:15  Kota Kinabalu  BKI                    [save]
 *     [ plate ]  MH 2626 · Malaysia Airlines
 *     ● Boarding · was 09:05               [T1] Gate C12
 * - Wide (58rem and up: 1024 px windows and wider), 64 px, one line on a grid:
 *     time | plate | flight (+2) | destination (and the airline from 69rem) | [airport] | gate | status | save
 * - Narrow (below 17rem of row: 200 % zoom on a phone), five lines: the time, the code and the
 *   save button; the city alone; the flight and the airline (no plate); the status; the gate.
 *
 * Each line is one line (no wrapping): every part is `flex: none` except the one that may
 * truncate (the city; the airline name truncates first). The "was" note holds a time, so it is
 * never cut: it shows whole or not at all (polish F1, P-T7). Heights are minimums
 * in rem from A's tokens (`--spacing-row-board`, `-stacked`, `-narrow`) and every line has a fixed
 * minimum height, so every row of a layout is the same height at any text size and they grow
 * together under WCAG 1.4.12 spacing.
 *
 * The wide line is the same DOM as the stacked lines: the line wrappers become `display:
 * contents` and their parts are placed on named grid areas.
 *
 * Polish F2: the rules that change with the row's width (the narrow and wide layouts, which part
 * shows where) are one `board-row` utility in globals.css, keyed on short marker classes (`br-*`)
 * and the parts' `data-row-*` attributes, instead of about 70 container-query classes on the
 * elements; what holds in every layout stays utilities on the elements. The rows are lighter too
 * (about 31 elements instead of 37): no wrapper round the save button or inside the place, and the
 * terminal badge and the status dot without the read-out copies a line hidden from assistive
 * technology never needed.
 */

/**
 * Where a focused link or save button stops below the sticky header and the hour divider (WCAG
 * 2.4.11), and below the board's floating updates pill while it shows (`--board-pill`, spec 5.6).
 */
const SCROLL_MARGIN = 'scroll-mt-[calc(var(--spacing-sticky)+var(--spacing-board-divider)+0.5rem+var(--board-pill,0px))]';

/** The wide grid's columns by (save button, airport column): `data-cols` on the row's grid (see `board-row`). */
function wideColumns(airport: boolean, save: boolean): string | undefined {
  if (airport) return save ? 'airport-save' : 'airport';
  return save ? 'save' : undefined;
}

/**
 * One flight. The time leads (tabular figures), then the airline's plate, the flight number, the
 * place, the gate or belt and the status as a dot and a word. A moved flight shows the time that
 * now applies in the delayed colour (wide: after the old time struck through; stacked: "was 09:15"
 * on the status line, where it fits whole); a cancelled flight has its time and place struck
 * through. The row's link (on the place, stretched over the row) carries the whole row as its name
 * (`flightRowName`); the visible cells are hidden from assistive technology.
 *
 * Every flight in this prototype is simulated: whatever lists these rows must carry the
 * demonstration label. Place it on the board surface (`FlightBoard` does).
 */
function FlightRowView({ flight, showAirport = false, onNavigate, saved = false, onSaveChange, day, dayAsMark = false, eager = false, item: Item = PlainRowItem, className }: FlightRowProps) {
  const t = useT();
  const remote = remotePlace(flight);
  // City in the page language (D-09, round 2).
  const city = placeCity(remote, t.lang);
  const moved = flight.estimated !== flight.scheduled;
  const cancelled = flight.status === 'cancelled';
  const number = formatFlightNumber(flight);
  const departing = flight.direction === 'd';
  const stand = departing ? flight.gate : flight.belt;
  const boardRecord = showAirport ? getAirport(flight.airport) : undefined;
  const boardAirport = boardRecord ? localizeAirport(boardRecord, t.lang) : undefined;
  const name = flightRowName(flight, t, { day, boardAirport: boardAirport?.shortName });
  const shares = flight.codeshares ?? [];
  // A name plate: no mark, or a mark the small plate shows as the name (polish F1: EK, EY, BI).
  const fit = airlineMark(flight.airline.code).image?.fit;
  const namePlate = !fit?.boardStacked;
  // Polish X1: the wide plate shows the name too where there is no mark for it (MH, OD, CX), so the
  // wide row's airline column would only repeat it ("Malaysia Airlines" twice, "Batik Air" and
  // "Batik Air Malaysia"). It is kept where the wide plate shows a logo.
  const wideNamePlate = !fit?.boardWide;

  return (
    <Item
      data-flight-row=""
      data-flight-id={flight.id}
      flightId={flight.id}
      values={`${cancelled ? 'x' : flight.estimated}|${flight.status}|${stand ?? ''}`}
      // Every row ends in a 1 px hairline, inside its height (the inner grid is 1 px shorter). The
      // focus ring is drawn by the link's stretched `::after`, not by `:has(a:focus-visible)` here:
      // with a day of rows, `:has()` made every inserted page re-match its ancestors (B3).
      className={cn('board-row relative border-b border-line transition-colors duration-fast hover:bg-surface-raised/60 forced-colors:border-[CanvasText]', className)}
    >
      <div
        data-cols={wideColumns(Boolean(boardAirport), Boolean(onSaveChange))}
        // Stacked: three lines, 10 px above and 9 px plus the hairline below, 4 px then 2 px between them (92 px with the hairline).
        className="br-g flex min-h-[calc(var(--spacing-row-board-stacked)-1px)] flex-col justify-center px-4 pt-2.5 pb-[calc(0.625rem-1px)]"
      >
        {/* Line 1: the time, the place and its code, the save button. */}
        {/* Tight gaps, and the save button reaching into the row's padding, so line 1 keeps 190 px
            for the place at 390 px ("Bangkok (Don Mueang)" is 189 px at 17/600). */}
        <div className="br-l1 flex min-h-6 min-w-0 items-center gap-2">
          <span aria-hidden="true" data-row-time="" className="flex flex-none items-baseline gap-1.5 whitespace-nowrap">
            {moved && !cancelled ? (
              <s className="type-data-sm hidden text-ink-2">
                {formatTime(flight.scheduled)}
              </s>
            ) : null}
            <span className={cn('type-data-lg', cancelled ? 'text-ink-2 line-through' : moved ? 'text-flight-delayed-fg' : 'text-board-accent')}>
              {formatTime(cancelled || !moved ? flight.scheduled : flight.estimated)}
            </span>
            {day ? (
              <span data-row-day="" className="type-data-xs text-ink-2">
                {dayAsMark ? dayMarkOf(day, t) : day}
              </span>
            ) : null}
          </span>
          <span className="br-d flex min-w-0 flex-1 items-baseline gap-2">
            {/* The one part of line 1 that may truncate (spec 5.2); the code stays. */}
            <LocaleLink
              href={flightHref(flight)}
              aria-label={name}
              onClick={onNavigate}
              className={cn(
                'br-c type-title-sm min-w-0 flex-[0_1_auto] truncate text-ink outline-none after:absolute after:inset-0 focus-visible:after:focus-ring-inset',
                SCROLL_MARGIN,
                cancelled && 'text-ink-2 line-through',
              )}
            >
              {city}
            </LocaleLink>
            <span aria-hidden="true" data-row-code="" className="br-co type-data-sm flex-none font-semibold text-ink-2">
              {remote.code}
            </span>
            {/* Wide rows from 69rem: the airline's name in a column of its own (it truncates first),
                unless the wide plate already shows the name. */}
            {wideNamePlate ? null : (
              <span aria-hidden="true" className="br-aw type-body-sm hidden min-w-0 truncate text-ink-2">
                {flight.airline.name}
              </span>
            )}
          </span>
          {onSaveChange ? (
            <IconButton
              icon={saved ? 'bookmark-check' : 'bookmark'}
              label={t('flightPages.board.saveFlight', { number })}
              pressed={saved}
              size="md"
              variant={saved ? 'secondary' : 'quiet'}
              onClick={() => onSaveChange(!saved)}
              className={cn('br-sv relative z-10 -my-2.5 -mr-4 -ml-1', SCROLL_MARGIN)}
            />
          ) : null}
        </div>

        {/* Line 2: the airline's plate, the flight number (with its codeshares when wide), the airline. */}
        <div aria-hidden="true" className="br-l2 mt-1 flex min-h-[1.375rem] min-w-0 items-center gap-2.5">
          <AirlineMark code={flight.airline.code} size="row" loading={eager ? 'eager' : 'lazy'} />
          {/* Polish X1: "MH 2822 +1" fits the wide row's 5.75rem flight column (the pill reached 4 px
              past it, 6 px from the place): a 4 px gap and 4 px of padding in the pill, text still 12 px. */}
          <span data-row-flight="" className="type-data-sm flex flex-none items-center gap-1 font-semibold whitespace-nowrap text-ink">
            {number}
            {shares.length > 0 ? (
              <span data-row-codeshares="" className="type-data-xs hidden h-5 items-center rounded-pill bg-fill px-1 text-ink-2">
                +{shares.length}
              </span>
            ) : null}
          </span>
          {/* The airline's name after the number ("· Malaysia Airlines"), unless the plate already shows it. */}
          {namePlate ? null : (
            <span className="br-a type-body-sm min-w-0 flex-[0_1_auto] truncate text-ink-2">
              <span className="mr-2.5">·</span>
              {flight.airline.name}
            </span>
          )}
        </div>

        {/* Line 3: the status (and, stacked, the time it replaced), the airport, the terminal and gate or belt. */}
        <div aria-hidden="true" className="br-l3 mt-0.5 flex min-h-5 min-w-0 items-center gap-3">
          {/* The "was 09:15" note is shown whole or not at all (polish F1; P-T7: a time is never cut):
              the group wraps and shows its first line only (`overflow-y: clip`), so a note that does
              not fit beside the status and the gate goes to the hidden second line (a long Malay
              status at 320 px or at 125 % text). Nothing is clipped sideways: the status word and the
              live dot's ring are never cut. Wide rows hide the note. */}
          <span className="br-st type-body-sm flex max-h-[1lh] min-h-5 min-w-0 flex-[0_1_auto] flex-wrap items-center gap-2 overflow-y-clip leading-5">
            {/* 20 px lines (14 px text at 1.43 would be 20.02 px and make the row 92.02 px). */}
            <FlightStatusText status={flight.status} className="flex-none leading-5" />
            {moved && !cancelled ? (
              <span data-row-was="" className="type-body-sm flex-none leading-5 whitespace-nowrap text-ink-2">
                <span className="mr-2">·</span>
                {t('flightPages.board.row.was', { time: formatTime(flight.scheduled) })}
              </span>
            ) : null}
          </span>
          <span className="br-w ml-auto flex min-h-5 flex-none items-center gap-2 whitespace-nowrap">
            {boardAirport ? (
              <abbr title={boardAirport.name} className="type-data-xs flex-none rounded-xs border border-line-control px-1 text-ink no-underline">
                {boardAirport.code}
              </abbr>
            ) : null}
            <span data-row-stand="" className="type-data-sm flex flex-none items-center gap-1.5">
              {/* "T1" as shown: the line is hidden from assistive technology (the link's name says "Terminal 1"). */}
              <TerminalBadge terminal={flight.terminal} size="sm" announce="visible" />
              {/* Polish X1: a single-terminal airport's row has no badge, so in a list that mixes
                  airports (the home preview) its "Gate" started 32 px before the others'. The wide
                  row keeps the badge's place, invisible (`data-plate-show="wide"`: shown only in the
                  wide layout, by the `board-row` rules), so "Gate" lines up in every row; the stacked
                  line, right-aligned, needs no slot. */}
              {flight.terminal === 'MAIN' ? (
                // The small badge's box (`TerminalBadge` size sm), with nothing to read or find.
                <span data-plate-show="wide" className="type-data-xs invisible hidden h-badge-sm min-w-6 border px-1 font-bold">
                  T1
                </span>
              ) : null}
              {/* Below 19rem of row (320 px phones, 125 % text) the word goes, so the status and the
                  gate still share line 3 ("Daftar masuk dibuka" is 155 px with its dot). */}
              <span className="br-gw text-ink-2">
                {departing ? t('flightPages.board.row.gateLabel') : t('flightPages.board.row.beltLabel')}
              </span>
              <span className="font-semibold text-ink">{stand ?? '–'}</span>
            </span>
          </span>
        </div>
      </div>
    </Item>
  );
}

/**
 * Rows are memoised (performance-02): a board refresh or a search re-renders only the rows whose
 * flight changed. Flights are immutable snapshots, so identity is the test. `onSaveChange` is
 * usually a new closure on every render of the list, so only its presence is compared; it is
 * called from a click, never during render.
 */
export const FlightRow = memo(
  FlightRowView,
  (before, after) =>
    before.flight === after.flight &&
    before.showAirport === after.showAirport &&
    before.saved === after.saved &&
    before.className === after.className &&
    before.day === after.day &&
    before.dayAsMark === after.dayAsMark &&
    before.eager === after.eager &&
    before.item === after.item &&
    before.onNavigate === after.onNavigate &&
    Boolean(before.onSaveChange) === Boolean(after.onSaveChange),
);
