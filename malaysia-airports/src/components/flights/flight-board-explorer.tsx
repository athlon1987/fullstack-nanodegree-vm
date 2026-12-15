'use client';

import { startTransition, useCallback, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { getAirport, localizeAirport, terminalLabel } from '@/content/airports';
import type { Airport, TerminalId } from '@/content/types';
import type { Flight, FlightDirection, FlightHourGroup } from '@/lib/flights';
import { useSavedJourney } from '@/lib/hooks/use-saved-journey';
import { useUrlSearchParams } from '@/lib/hooks/use-url';
import { prefersReducedMotion } from '@/lib/motion/use-site-reduced-motion';
import { useFlightFeed, type FeedRequest } from '@/lib/providers/use-flight-feed';
import { cn } from '@/lib/cn';
import { useLang, useT } from '@/lib/i18n/client';
import { dateKey, formatDate, formatTime, shiftDateKey, timezoneLabel, zonedDateTime } from '@/lib/time';
import { AirportCode } from '@/components/common/airport-code';
import { EmptyState } from '@/components/common/empty-state';
import { LocaleLink } from '@/components/common/locale-link';
import { meetingPath } from '@/lib/nav/site-tree';
import { useNavData } from '@/lib/nav/nav-data-context';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BOARD_PAGE,
  DAYS_AHEAD,
  QUIET_ROWS,
  SENTINEL_MARGIN_PX,
  STATUS_GROUPS,
  boardQueryString,
  boardRange,
  countByGroup,
  datesInRange,
  dayStart,
  isSearching,
  readBoardParams,
  type BoardParams,
  type StatusGroupId,
} from './board-model';
import { flightIdFromHash, headHours, hourKey, hourKeyAtOrAfter, instantHourKey, lateInDay, laterDays, listChanges, selectDayList } from './board-list';
import { BoardRowItem, RowEntryContext, UpdatesPill, entryHoldMs, rowEntries, useBoardMotionReady, type RowEntries } from './board-motion';
import { BoardToolbar } from './board-toolbar';
import { FeedNotice } from './feed-notice';
import { FlightBoard } from './flight-board';
import { useFlightDirection } from './flight-direction';
import { FlightWatcher } from './flight-watcher';
import { toSavedFlight } from './saved-flight';

/**
 * Rows added to the DOM per frame while a list catches up with a new page (see `painted`).
 * Round 15 verify (L-7, F-T12): 3, was 5. Once the shared `:has()` rules were gone, a frame that adds
 * rows cost style for the new rows (about 24 elements each) plus a layout of the list, 50 to 66 ms at
 * 4x CPU with 5 rows (Long Animation Frame entries: style and layout, no script of note); 3 rows keep
 * each frame under 50 ms. The page still arrives within a few frames, out of view or under the button.
 */
const ROW_CHUNK = 3;
/**
 * Polish X1 (F-T12): rows per frame while the rows that ease in are being added ("Show 30 more":
 * the page's first 8), so each frame starts fewer rising rows' layers. Round 15 verify (L-7): 2, was 3.
 */
const ANIMATED_CHUNK = 2;

/**
 * Round 6 (G8 item 9): the loading message and the empty board start at the left from sm up. When
 * the feed answered at night the centred loading title was replaced by a longer one and slid
 * sideways (CLS 0.023 en, 0.041 ms at 1440 px); left-aligned, only its width changes.
 */
const STATE_ALIGN = 'sm:items-start sm:text-left sm:[&>div:last-child]:justify-start';

/** Where the window line's time goes (`withWindowTime`): a character no translation contains. */
const TIME_SLOT = '\u0001';

/** A window line ("From {from} to the end of the day") with its time in tabular figures, so every time takes the same width. */
function withWindowTime(line: string, time: string) {
  const [before, after = ''] = line.split(TIME_SLOT);
  return (
    <>
      {before}
      <span className="[font-variant-numeric:tabular-nums]">{time}</span>
      {after}
    </>
  );
}

export interface FlightBoardExplorerProps {
  /** Airport slug: `kul`. */
  airport: string;
}

/**
 * The full departures and arrivals board of one airport: tabs synced to `?dir=d|a`, the terminal
 * filter (`?t=`), search within the board (`?q=`), status filters (`?s=`), the later days the
 * reader opened (`?date=`), and save toggles. Rows come from the server flight feed after
 * hydration (last-known data with its age if a refresh fails); the static HTML holds the same
 * layout with a loading board.
 *
 * Round 14 (spec 5.5 to 5.8), a seamless scroll through the day:
 *
 * - One list in time order from the board's start (10 minutes back for departures, 45 for
 *   arrivals) to the end of the day, anchored when the list is built (the first answer, a filter,
 *   "Refresh list", "Show earlier flights today"), so the clock never drops rows from its top.
 * - 30 rows at first; a sentinel 1,200 px below the last row adds the next 30 while it is wholly
 *   below the window (never under the reader's eyes); "Show 30 more" is always under the list while
 *   rows remain. At the end of the day the list stops ("End of today's departures") and offers the
 *   next day, so the footer is reachable. A quiet night (fewer than 8 flights left) opens with
 *   tomorrow's flights as well.
 * - Frozen between the reader's own actions: a refresh updates the rows in place and never adds,
 *   removes or moves one; the changes wait behind the floating "{n} updates · Refresh list" pill.
 * - Hour dividers stick under the header with the demonstration label; the current hour reads
 *   "Now · 09:40". A skip link before the first hour leads past the list. The flight page's way
 *   back (`#flight-id`) renders pages until that row exists, centres it and focuses its link.
 *
 * Responsiveness (performance-02): the search field keeps its own text, so a keystroke re-renders
 * only the field; the list follows in a transition, the URL is written once typing pauses, a new
 * direction renders as a deferred value, and rows are memoised (a refresh keeps unchanged flights'
 * objects, so only changed rows re-render). Refreshing can be paused, and waits while a row has
 * focus or the pointer (WCAG 2.2.2).
 *
 * Round 14 (B4, spec 7.4): rows added by a page ease in once; a new list after a filter fades in;
 * changed values and the updates pill move gently (`board-motion.tsx`). Polish X1: the rows'
 * motion is Web Animations, so the explorer is no longer wrapped in `RouteMotion`; the updates
 * pill brings its own, in a chunk loaded after the first answer (M-T9).
 */
export function FlightBoardExplorer({ airport }: FlightBoardExplorerProps) {
  const record = getAirport(airport);
  if (!record) return null;
  // No `<Suspense>` (round 2): the filters come from `useUrlSearchParams`, empty until hydration,
  // so the server board hydrates in place and a search typed before hydration is kept.
  return <BoardFromUrl airport={record} />;
}

function BoardFromUrl({ airport }: { airport: Airport }) {
  const search = useUrlSearchParams();
  const { direction } = useFlightDirection();
  const params = readBoardParams(
    search,
    airport.terminals.map((terminal) => terminal.id),
    direction,
  );
  return <BoardView airport={airport} params={params} />;
}

/** Why the list last changed: what the count region says and whether focus needs a new home. */
type ListCause = 'build' | 'filter' | 'page' | 'button' | 'refresh' | 'earlier' | 'day' | 'hash';

/**
 * The board's list, frozen between the reader's own actions (spec 5.6): the ordered flight ids of
 * the days it covers, and how many of them are rendered. Each refresh only looks up the latest data
 * for these ids.
 */
interface BoardList {
  /** The filters it was built for (direction, terminal, search, status groups). */
  key: string;
  /** The instant it was built at: the anchor of its start. */
  anchor: number;
  /** Its first local date ("today" when it was built). */
  day0: string;
  /** Its first instant on `day0`, or `undefined` for the whole day (earlier flights, a search). */
  start: number | undefined;
  earlier: boolean;
  /** Local dates covered, `day0` first. */
  dates: string[];
  /** Days after `day0` the reader opened ("Show tomorrow's", `?date=`). */
  readerDays: number;
  /** Tomorrow joined by the quiet-night rule. */
  quiet: boolean;
  ids: string[];
  /**
   * Polish X1 (spec 5.6): the hour each row falls under (`hourKey`, the hour of the time that
   * applies), read when the list is built and kept, like the order: a delay that arrives later
   * leaves its row under the same divider.
   */
  hours: ReadonlyMap<string, string>;
  perDate: number[];
  /** The hours the first divider covers (`headHours`: at least five rows under it), frozen with the list. */
  head: string[];
  /** Flights set aside (departed or completed) in the default view. */
  finished: number;
  rendered: number;
  /** Bumped when a filter change makes a new list (its rows fade in as one). */
  generation: number;
  /** The rows that ease in when they mount (B4). */
  entries: RowEntries | null;
  cause: ListCause;
}

type Composed = Pick<BoardList, 'day0' | 'start' | 'dates' | 'quiet' | 'ids' | 'hours' | 'perDate' | 'finished' | 'head'>;

function BoardView({ airport, params }: { airport: Airport; params: BoardParams }) {
  const t = useT();
  const lang = useLang();
  const { journey, saveFlight, removeFlight } = useSavedJourney();
  const { direction: modeDirection, setDirection } = useFlightDirection();
  /* The tab follows a click at once; the list for the new direction renders as a deferred value. */
  const chosenDirection = params.direction ?? modeDirection;
  const direction = useDeferredValue(chosenDirection);
  const zone = airport.timezone;
  const nav = useNavData();
  const meetingHref = nav.meeting.includes(airport.slug) ? meetingPath(airport.slug) : undefined;
  const [query, setQuery] = useState(params.q);
  const [searchKey, setSearchKey] = useState(0);
  const urlTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [userPaused, setUserPaused] = useState(false);
  const [held, setHeld] = useState({ focus: false, pointer: false });
  const [announcement, setAnnouncement] = useState('');
  const [list, setList] = useState<BoardList | null>(null);
  /** The next day is fetched in the background (spec 5.5: once 80 % of the list is rendered, or a quiet night needs it). */
  const [fetchNext, setFetchNext] = useState(false);
  /** `?date=` named a day that is not on the board (spec 5.8). */
  const [dateNote, setDateNote] = useState(false);
  /** A flight named by the URL's fragment, waiting for its row (spec 5.5, the flight page's way back). */
  const [pendingHash, setPendingHash] = useState<string | null>(null);
  const motionReady = useBoardMotionReady();
  /** The block after the list ("Show 30 more" or the end of the day), the board's top, and where focus goes after an action. */
  const afterList = useRef<HTMLDivElement>(null);
  const boardTop = useRef<HTMLDivElement>(null);
  const focusAfterList = useRef(false);
  const focusFirstRowInView = useRef(false);
  /** The rows from the first in view down, and where the first was, kept in place when "Refresh list" applies the changes. */
  const keepInPlace = useRef<{ id: string; top: number }[] | null>(null);
  const searching = isSearching(query);
  /* A `?q=` in the URL arrives after hydration (or after a client navigation commits): the field
     takes it once, unless the visitor has typed something meanwhile. */
  const [urlQueryTaken, setUrlQueryTaken] = useState(params.q !== '');
  if (params.q && !urlQueryTaken) {
    setUrlQueryTaken(true);
    if (!query) {
      setQuery(params.q);
      setSearchKey((value) => value + 1);
    }
  }

  /** Days after today the URL asks for (`?date=`), until the reader changes the list. */
  const urlDays = (today: string) => laterDays(today, params.date).days;

  /** The local dates of one direction's boards the list needs: `day0` and `ahead` days after it, and, shortly after midnight, yesterday's (its late flights). */
  const requestDates = (at: number, day0: string, dir: FlightDirection, ahead: number): string[] => {
    const dates = new Set(datesInRange({ from: boardRange(at, 0, 0, dir).from, to: dayStart(shiftDateKey(day0, 1), zone) }, zone));
    for (let day = 0; day <= ahead; day += 1) dates.add(shiftDateKey(day0, day));
    return [...dates];
  };

  const feed = useFlightFeed(
    (at): FeedRequest[] => {
      const today = dateKey(at, zone);
      const day0 = list?.day0 ?? today;
      const days = searching ? 1 : list ? list.dates.length - 1 : urlDays(today);
      const ahead = Math.min(DAYS_AHEAD, days + (fetchNext || lateInDay(at, zone) ? 1 : 0));
      return (['d', 'a'] as const).flatMap((dir) => requestDates(at, day0, dir, ahead).map((date) => ({ airport: airport.slug, date, direction: dir })));
    },
    { paused: userPaused || held.focus || held.pointer },
  );
  const provider = feed.provider;
  const now = feed.now;

  /** Write the filters to the URL without a navigation, so the view can be shared and reloaded. */
  const write = (
    changes: Partial<{
      direction: FlightDirection;
      terminal: TerminalId | undefined;
      q: string;
      groups: StatusGroupId[];
      date: string | undefined;
    }>,
  ) => {
    clearTimeout(urlTimer.current);
    const next = {
      direction: chosenDirection,
      terminal: params.terminal,
      q: query,
      groups: params.groups,
      date: list && list.readerDays > 0 ? shiftDateKey(list.day0, list.readerDays) : undefined,
      ...changes,
    };
    window.history.replaceState(null, '', `${window.location.pathname}${boardQueryString(next)}${window.location.hash}`);
  };

  /* Every flight held for this direction and terminal, any day (unchanged flights keep their objects). */
  const pool = useMemo(
    () => (provider ? provider.listFlightsSync({ airport: airport.slug, direction, terminal: params.terminal }) : null),
    [provider, airport.slug, direction, params.terminal],
  );
  const byId = useMemo(() => new Map((pool ?? []).map((flight) => [flight.id, flight])), [pool]);

  const filterKey = `${direction}|${params.terminal ?? ''}|${searching ? query.trim().toLowerCase() : ''}|${params.groups.join(',')}`;

  /** Builds the list's ids for an anchor, or says what is missing (spec 5.5). */
  const compose = (options: { anchor: number; earlier: boolean; days: number; allowQuiet: boolean }): Composed | 'wait' | 'tomorrow' => {
    if (!provider || !pool) return 'wait';
    const day0 = dateKey(options.anchor, zone);
    const start = searching || options.earlier ? undefined : boardRange(options.anchor, 0, 0, direction).from.getTime();
    const days = searching ? 1 : Math.min(DAYS_AHEAD, options.days);
    const dates = Array.from({ length: days + 1 }, (_, day) => shiftDateKey(day0, day));
    const held = (date: string) => provider.has(airport.slug, date, direction);
    // The boards the feed asks for (`requestDates`): the list's days, and yesterday's shortly after midnight.
    const needed = new Set([...requestDates(options.anchor, day0, direction, 0), ...dates]);
    if (![...needed].every(held)) return 'wait';
    const base = { direction, timeZone: zone, q: searching ? query : '', groups: params.groups, setAside: !searching && !options.earlier && params.groups.length === 0, now: options.anchor };
    const head = (flights: readonly Flight[]) => (start === undefined ? [] : headHours(flights, zone));
    const hours = (flights: readonly Flight[]) => new Map(flights.map((flight) => [flight.id, hourKey(flight, zone)]));
    // In the order of the time that applies (polish X1, spec 5.6): the order is frozen from here.
    const result = selectDayList(pool, { ...base, dates, start });
    if (options.allowQuiet && !searching && !options.earlier && params.groups.length === 0 && days === 0 && result.perDate[0] < QUIET_ROWS) {
      // A quiet night (spec 5.5): the first render holds tomorrow's flights too.
      const tomorrow = shiftDateKey(day0, 1);
      if (!held(tomorrow)) return 'tomorrow';
      const withTomorrow = selectDayList(pool, { ...base, dates: [day0, tomorrow], start });
      const ids = withTomorrow.flights.map((flight) => flight.id);
      return { day0, start, dates: [day0, tomorrow], quiet: true, ids, hours: hours(withTomorrow.flights), perDate: withTomorrow.perDate, finished: withTomorrow.finished, head: head(withTomorrow.flights) };
    }
    return { day0, start, dates, quiet: false, ids: result.flights.map((flight) => flight.id), hours: hours(result.flights), perDate: result.perDate, finished: result.finished, head: head(result.flights) };
  };

  /* The list is built when the feed first answers and again when the filters change (a new list, anchored now). */
  if (now !== null && provider && (!list || list.key !== filterKey)) {
    const today = dateKey(now, zone);
    const first = !list;
    const readerDays = list ? list.readerDays : urlDays(today);
    const composed = compose({ anchor: now, earlier: list?.earlier ?? false, days: readerDays, allowQuiet: true });
    if (composed === 'tomorrow') {
      if (!fetchNext) setFetchNext(true);
    } else if (composed !== 'wait') {
      if (first && params.date && !laterDays(today, params.date).valid) setDateNote(true);
      setList({
        ...composed,
        key: filterKey,
        anchor: now,
        earlier: list?.earlier ?? false,
        readerDays,
        rendered: Math.min(BOARD_PAGE, composed.ids.length),
        generation: (list?.generation ?? -1) + 1,
        entries: first ? null : rowEntries('replace', composed.ids),
        cause: first ? 'build' : 'filter',
      });
    }
  }

  /* The next day is fetched in the background once most of the list is rendered (spec 5.5). */
  if (list && !fetchNext && !searching && list.rendered >= 0.8 * list.ids.length) setFetchNext(true);

  /*
   * The list's composition, field by field (polish F2). The values derived from it below are passes
   * over the whole pool (the updates count, the chip counts, the earlier and next-day counts):
   * together 40 to 60 ms at 4x CPU, in one task. Adding a page changes the list's `rendered`,
   * `entries` and `cause` and keeps these fields (the same arrays), so it recomputes none of them
   * (F-T12: no long task while a page is added).
   */
  const listKey = list?.key;
  const listIds = list?.ids;
  const listDates = list?.dates;
  const listDay0 = list?.day0;
  const listFrom = list?.start;
  const listAnchor = list?.anchor;
  const listEarlier = list?.earlier ?? false;
  const listHead = list?.head;
  const listHours = list?.hours;

  /* What a rebuild would show now: the "{n} updates" pill counts the difference (spec 5.6). */
  const fresh = useMemo(() => {
    if (!listDates || listKey !== filterKey || now === null) return null;
    const composed = compose({ anchor: now, earlier: listEarlier, days: listDates.length - 1, allowQuiet: false });
    return typeof composed === 'string' ? null : composed;
    // `compose` reads the same inputs as these dependencies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool, listKey, listDates, listEarlier, filterKey, now]);
  const updates = list && fresh ? listChanges(list.ids, fresh.ids) : 0;

  /*
   * Rows added to a list (a page, the earlier flights, the next day) reach the DOM three at a time, a
   * frame apart, so no task lays out a whole page at once (spec 5.9 and F-T12: no long task over
   * 50 ms while a page is added; 30 rows in one commit measured 82 to 93 ms at 4x CPU). A new list
   * (the first answer, a filter) renders its first 30 rows at once, in the block the loading state
   * held. `painted` is how many rows of the current list are in the DOM.
   */
  const [painted, setPainted] = useState<{ generation: number; count: number } | null>(null);
  if (list && (!painted || painted.generation !== list.generation)) setPainted({ generation: list.generation, count: list.rendered });
  const shownCount = !list ? 0 : !painted || painted.generation !== list.generation ? list.rendered : Math.min(list.rendered, painted.count);
  const catchingUp = list !== null && shownCount < list.rendered;
  /*
   * Polish F2 (F-T12): when a batch's first rows ease in ("Show 30 more", the next day), the rows
   * after them follow once they have settled (`entryHoldMs`, 450 ms for a page), not in the next
   * frame: frames that both start the rising rows' layers and lay out five more rows measured 50 to
   * 135 ms at 4x CPU. Below the risen rows, the rest of the page arrives out of view or under them.
   */
  const heldFor = useRef<RowEntries | null>(null);
  useEffect(() => {
    if (!list || !catchingUp) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const entries = list.entries;
    const hold = motionReady && entries && heldFor.current !== entries ? entryHoldMs(entries) : 0;
    // Polish X1: while the rows that ease in are still being added, three a frame, not five.
    const animatedLeft = hold > 0 && entries ? [...entries.order.keys()].some((id) => list.ids.indexOf(id) >= shownCount) : false;
    // The batch's animated rows are all in the DOM: wait for them before the next chunk. Below
    // them the rows still to come keep their exact height (`listPending`), so nothing that follows
    // the list moves when they arrive, however long the wait (polish X1: "Show 30 more" on a tall
    // window pushed the button and the footer 525 to 611 ms after the click, outside the input window).
    const settle = hold > 0 && !animatedLeft;
    if (settle) heldFor.current = entries;
    const step = animatedLeft ? ANIMATED_CHUNK : ROW_CHUNK;
    // After the next frame has painted the rows already added.
    const frame = requestAnimationFrame(() => {
      // In a transition (polish F2): React renders the chunk in slices and yields to the browser
      // between them, so the explorer's own render and the rows' never add up to one long task.
      timer = setTimeout(
        () => startTransition(() => setPainted((current) => (current && current.generation === list.generation ? { ...current, count: Math.min(list.rendered, current.count + step) } : current))),
        settle ? hold : 0,
      );
    });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [list, catchingUp, shownCount, motionReady]);

  /* The rendered rows, in the frozen order, with their latest data. */
  const listFlights = useMemo(() => (listIds ? listIds.map((id) => byId.get(id)).filter((flight): flight is Flight => Boolean(flight)) : null), [listIds, byId]);
  const visible = useMemo(() => (list && listFlights ? listFlights.slice(0, shownCount) : null), [list, listFlights, shownCount]);
  const remaining = list ? list.ids.length - list.rendered : 0;
  /* Rows left on today (the first date) for "Show 30 more ({n} left today)". */
  const leftToday = list ? Math.max(0, list.perDate[0] - list.rendered) : 0;

  /* Status chip counts: the list's span with the search but no status filter, none set aside. */
  const counts = useMemo(() => {
    if (!pool || !listDates) return null;
    const all = selectDayList(pool, { direction, dates: listDates, start: listFrom, timeZone: zone, q: searching ? query : '', groups: [], setAside: false, now: listAnchor });
    return countByGroup(all.flights, direction);
  }, [pool, listDates, listFrom, listAnchor, direction, zone, searching, query]);

  /* "Show earlier flights today ({n})": today's flights before the start and those set aside. */
  const earlierCount = useMemo(() => {
    if (!pool || !listDay0 || listAnchor === undefined || searching) return 0;
    const whole = selectDayList(pool, { direction, dates: [listDay0], timeZone: zone, q: '', groups: params.groups, setAside: false });
    const start = listFrom ?? boardRange(listAnchor, 0, 0, direction).from.getTime();
    const anchored = selectDayList(pool, { direction, dates: [listDay0], start, timeZone: zone, q: '', groups: params.groups, setAside: params.groups.length === 0 });
    return Math.max(0, whole.perDate[0] - anchored.perDate[0]);
  }, [pool, listDay0, listFrom, listAnchor, direction, zone, searching, params.groups]);

  /* The day after the list's last date, for the end block's button: its count once it is held. */
  const nextDay = useMemo(() => {
    if (!listDates || !listDay0 || searching || !provider || !pool) return null;
    const date = shiftDateKey(listDay0, listDates.length);
    if (listDates.length > DAYS_AHEAD) return { date, count: null, beyond: true };
    if (!provider.has(airport.slug, date, direction)) return { date, count: null, beyond: false };
    const added = selectDayList(pool, { direction, dates: [...listDates, date], start: listFrom, timeZone: zone, q: '', groups: params.groups, setAside: false }).flights.filter((flight) => flight.date === date);
    return { date, count: added.length, beyond: false, ids: added.map((flight) => flight.id), hours: added.map((flight) => [flight.id, hourKey(flight, zone)] as const) };
  }, [listDates, listDay0, listFrom, searching, provider, pool, airport.slug, direction, zone, params.groups]);

  /* Search: both tabs count their matches. */
  const searchCounts = useMemo(() => {
    if (!searching || !provider || now === null) return null;
    const today = dateKey(now, zone);
    const count = (dir: FlightDirection) =>
      selectDayList(provider.listFlightsSync({ airport: airport.slug, direction: dir, terminal: params.terminal }), {
        direction: dir,
        dates: [today, shiftDateKey(today, 1)],
        timeZone: zone,
        q: query,
        groups: [],
        setAside: false,
        now,
      }).flights.length;
    return { d: count('d'), a: count('a') };
  }, [searching, provider, now, zone, airport.slug, params.terminal, query]);

  /* Saved flights at this airport, looked up wherever they sit in time, for the announcer. */
  const savedIds = useMemo(() => new Set(journey.flights.map((flight) => flight.id)), [journey.flights]);
  const savedHere = useMemo(() => {
    if (!provider) return null;
    return journey.flights
      .filter((flight) => flight.airport === airport.slug)
      .map((flight) => provider.getFlightSync(flight.id, airport.slug))
      .filter((flight): flight is NonNullable<typeof flight> => flight !== null);
  }, [provider, journey.flights, airport.slug]);
  const savedOnBoard = listFlights ? listFlights.filter((flight) => savedIds.has(flight.id)).length : 0;

  /* What the count region and the footer say: "Showing 60 of 142 departures today". */
  const loadedText = list
    ? searching || list.dates.length > 1
      ? t('flightPages.board.loadedAll', { shown: list.rendered, total: list.ids.length })
      : t(direction === 'd' ? 'flightPages.board.loadedDepartures' : 'flightPages.board.loadedArrivals', { shown: list.rendered, total: list.ids.length })
    : '';
  const countText = list ? (list.cause === 'filter' || list.cause === 'build' ? t.count('flightPages.board.shown', list.ids.length) : loadedText) : '';
  const countRegion = useRef<HTMLParagraphElement>(null);
  const lastAnnounced = useRef<string>('');
  /* Announced once per change the reader made (a filter, a page), never on a refresh (spec 5.7). */
  const announceKey = list ? `${list.generation}|${list.rendered}|${list.cause}` : '';
  useEffect(() => {
    if (!list || list.cause === 'build' || list.cause === 'refresh' || lastAnnounced.current === announceKey) return;
    const text = list.cause === 'filter' ? countText : loadedText;
    const timer = setTimeout(() => {
      lastAnnounced.current = announceKey;
      if (countRegion.current) countRegion.current.textContent = text;
    }, 500);
    return () => clearTimeout(timer);
  }, [announceKey, list, countText, loadedText]);

  /* ---- Reader actions ---- */

  /*
   * A page of 30 more rows, rendered in a transition (spec 5.9: no long task while a page is added).
   * Polish F2: rows a page adds by scrolling do not ease in. The sentinel adds the page only while it
   * is wholly below the window, so they mount out of view (their rise could not be seen) and their
   * animated layers made the frames that add the rows the long tasks of F-T12.
   */
  const appendPage = useCallback((cause: 'page' | 'button') => {
    startTransition(() =>
      setList((current) => {
        if (!current || current.rendered >= current.ids.length) return current;
        const rendered = Math.min(current.ids.length, current.rendered + BOARD_PAGE);
        return { ...current, rendered, entries: rowEntries('append', cause === 'page' ? [] : current.ids.slice(current.rendered, rendered)), cause };
      }),
    );
  }, []);

  /* "Show earlier flights today" is a toggle: the earlier rows join above the first row (focus stays on it), and leave again. */
  const toggleEarlier = () => {
    if (!list || now === null) return;
    const earlier = !list.earlier;
    const composed = compose({ anchor: now, earlier, days: list.dates.length - 1, allowQuiet: false });
    if (typeof composed === 'string') return;
    const before = new Set(list.ids);
    const added = composed.ids.filter((id) => !before.has(id));
    // Everything rendered stays rendered (the last rendered row keeps its place in the new list).
    const last = list.ids[list.rendered - 1];
    const rendered = last && composed.ids.includes(last) ? Math.max(Math.min(BOARD_PAGE, composed.ids.length), composed.ids.indexOf(last) + 1) : Math.min(composed.ids.length, list.rendered + added.length);
    setList({ ...list, ...composed, quiet: list.quiet, anchor: now, earlier, rendered, entries: rowEntries('replace', added), cause: 'earlier' });
  };

  const showNextDay = () => {
    if (!list || !nextDay || nextDay.count === null || !nextDay.ids) return;
    const readerDays = list.dates.length;
    setList({
      ...list,
      dates: [...list.dates, nextDay.date],
      readerDays,
      ids: [...list.ids, ...nextDay.ids],
      hours: new Map([...list.hours, ...(nextDay.hours ?? [])]),
      perDate: [...list.perDate, nextDay.ids.length],
      rendered: list.ids.length + Math.min(BOARD_PAGE, nextDay.ids.length),
      entries: rowEntries('append', nextDay.ids),
      cause: 'day',
    });
    write({ date: nextDay.date });
    focusAfterList.current = true;
  };

  const refreshList = () => {
    if (!list || now === null) return;
    const composed = compose({ anchor: now, earlier: list.earlier, days: list.dates.length - 1, allowQuiet: false });
    if (typeof composed === 'string') return;
    const before = new Set(list.ids);
    // Keep the reader's place: the first row in view stays where it is (rows removed above it
    // would otherwise pull the list up; the board's groups are not scroll anchors), and focus goes
    // to it rather than to the top of the page.
    const rows = [...document.querySelectorAll<HTMLElement>('main [data-board-list] [data-flight-row]')];
    const first = rows.find((row) => row.getBoundingClientRect().bottom > 0);
    keepInPlace.current = first ? rows.slice(rows.indexOf(first), rows.indexOf(first) + 12).map((row) => ({ id: row.dataset.flightId ?? '', top: row.getBoundingClientRect().top })) : null;
    focusFirstRowInView.current = true;
    setList({
      ...list,
      ...composed,
      quiet: list.quiet,
      anchor: now,
      rendered: Math.min(composed.ids.length, Math.max(BOARD_PAGE, list.rendered)),
      entries: rowEntries('append', composed.ids.filter((id) => !before.has(id))),
      cause: 'refresh',
    });
    setAnnouncement(t('flightPages.board.listUpdated'));
  };

  /* ---- The sentinel: the next page while the end is still below the window (spec 5.5) ---- */

  const [sentinel, setSentinel] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!sentinel || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Only while the sentinel is wholly below the window (not `rootBounds`, which holds the
          // margin): rows appended in view would push "Show 30 more" and the footer under the reader.
          if (entry.isIntersecting && entry.boundingClientRect.top >= window.innerHeight) appendPage('page');
        }
      },
      { rootMargin: `0px 0px ${SENTINEL_MARGIN_PX}px 0px` },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [sentinel, appendPage]);

  /* ---- Focus after the reader's actions ---- */

  useLayoutEffect(() => {
    if (!list) return;
    if (focusAfterList.current) {
      focusAfterList.current = false;
      // "Show 30 more" stays while rows remain (focus stays on it); the last page or a new day
      // replaces it, so focus moves to what took its place.
      const target = afterList.current?.querySelector<HTMLElement>('button') ?? afterList.current;
      if (target && target !== document.activeElement) target.focus({ preventScroll: true });
    }
    if (keepInPlace.current) {
      const places = keepInPlace.current;
      keepInPlace.current = null;
      for (const { id, top } of places) {
        const kept = document.querySelector<HTMLElement>(`main [data-board-list] [data-flight-id="${id}"]`);
        if (!kept) continue;
        window.scrollBy({ top: kept.getBoundingClientRect().top - top, behavior: 'instant' });
        break;
      }
    }
    if (focusFirstRowInView.current) {
      focusFirstRowInView.current = false;
      const rows = [...document.querySelectorAll<HTMLElement>('main [data-board-list] [data-flight-row]')];
      const first = rows.find((row) => row.getBoundingClientRect().top >= 0) ?? rows[0];
      first?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
    }
  }, [list]);

  /* A filter change while the list's top is above the window: back to its top (spec 5.5). */
  const generation = list?.generation ?? 0;
  useLayoutEffect(() => {
    if (generation === 0 || !boardTop.current) return;
    if (boardTop.current.getBoundingClientRect().top < 0) boardTop.current.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [generation]);

  /* ---- The way back from a flight page: `#mh2626-20261118-d` (spec 5.5) ---- */

  const handledHash = useRef<string | null>(null);
  const listReady = list !== null;
  useEffect(() => {
    if (!listReady) return;
    const id = flightIdFromHash(window.location.hash);
    if (!id || handledHash.current === id) return;
    handledHash.current = id;
    setPendingHash(id);
  }, [listReady]);
  if (pendingHash && list && list.key === filterKey) {
    const flight = byId.get(pendingHash);
    const index = list.ids.indexOf(pendingHash);
    if (!flight || flight.date !== list.day0) setPendingHash(null);
    else if (index < 0) {
      // A finished flight, set aside, or one before the start: today's earlier flights hold it.
      if (list.earlier) setPendingHash(null);
      else if (now !== null) {
        const composed = compose({ anchor: now, earlier: true, days: list.dates.length - 1, allowQuiet: false });
        if (typeof composed === 'string' || !composed.ids.includes(pendingHash)) setPendingHash(null);
        else setList({ ...list, ...composed, quiet: list.quiet, anchor: now, earlier: true, rendered: Math.min(composed.ids.length, BOARD_PAGE), entries: null, cause: 'hash' });
      }
    } else if (index >= list.rendered) {
      setList({ ...list, rendered: Math.min(list.ids.length, Math.ceil((index + 1) / BOARD_PAGE) * BOARD_PAGE), entries: null, cause: 'hash' });
    }
  }
  const hashRowReady = pendingHash && list ? list.ids.indexOf(pendingHash) >= 0 && list.ids.indexOf(pendingHash) < shownCount : false;
  useLayoutEffect(() => {
    if (!hashRowReady || !pendingHash) return;
    const row = document.querySelector<HTMLElement>(`main [data-board-list] [data-flight-id="${pendingHash}"]`);
    const link = row?.querySelector<HTMLElement>('a');
    if (row) {
      const box = row.getBoundingClientRect();
      if (box.top < 0 || box.bottom > window.innerHeight) row.scrollIntoView({ block: 'center', behavior: 'auto' });
      link?.focus({ preventScroll: true });
    }
    // After a client navigation the shell's `RouteFocus` moves focus to the new page's h1 in the next
    // frame (it finds no element with the fragment's id: rows are found by `data-flight-id`). The
    // row takes focus back once that has run; then the fragment is done with, so a later list
    // without the row does not look for it again.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const frame = requestAnimationFrame(() => {
      timer = setTimeout(() => {
        if (link?.isConnected && document.activeElement !== link && !document.activeElement?.closest('[role="dialog"], input, textarea, select')) link.focus({ preventScroll: true });
        setPendingHash(null);
      }, 50);
    });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [hashRowReady, pendingHash]);

  /* ---- Filters ---- */

  /* Typing: the board follows in a transition, and the URL is written once typing pauses. */
  const onQueryChange = (value: string) => {
    startTransition(() => setQuery(value));
    clearTimeout(urlTimer.current);
    // Only `q` changes, merged into the URL as it is then (filters chosen meanwhile are kept).
    urlTimer.current = setTimeout(() => {
      const url = new URL(window.location.href);
      if (value.trim()) url.searchParams.set('q', value.trim());
      else url.searchParams.delete('q');
      window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    }, 400);
  };
  /* Clearing from outside the field (the no-results state) also resets the field. */
  const clearQuery = () => {
    setQuery('');
    setSearchKey((value) => value + 1);
    write({ q: '' });
  };
  useEffect(() => () => clearTimeout(urlTimer.current), []);
  const togglePause = () => {
    setUserPaused((value) => !value);
    setAnnouncement(userPaused ? t('flightPages.feed.resumed') : t('flightPages.feed.paused'));
  };
  const onDirectionChange = (value: string) => {
    if (value !== 'd' && value !== 'a') return;
    setDirection(value);
    write({
      direction: value,
      groups: params.groups.filter((group) => STATUS_GROUPS[value].some((item) => item.id === group)),
    });
  };

  /* ---- What the board shows ---- */

  const title = direction === 'd' ? t('flights.board.departuresTitle') : t('flights.board.arrivalsTitle');
  const dayWord = (date: string): string => {
    if (now === null) return date;
    const today = dateKey(now, zone);
    if (date === shiftDateKey(today, 1)) return t('common.labels.tomorrow');
    if (date === today) return t('common.labels.today');
    return formatDate(zonedDateTime(date, 720, zone), lang, 'weekday', zone);
  };
  const lowerDay = (date: string) => {
    const word = dayWord(date);
    return now !== null && (date === shiftDateKey(dateKey(now, zone), 1) || date === dateKey(now, zone)) ? word.toLocaleLowerCase(lang) : word;
  };
  const subtitle = !list ? (
    // Verification round two (D-09): the airport's name in the page language before hydration.
    // Round 5: read out only, with a placeholder the size of the span that replaces it, so the
    // board's header keeps its height when the feed answers (night CLS). Polish X1: and its width
    // too. The placeholder is as wide as the default window line ("From 00:00 to the end of the
    // day", its figures tabular, as the time in the line that replaces it), drawn as generated
    // content so no second copy of the words is in the page; the freshness line beside it no longer
    // slides 37 to 71 px when the feed answers (0.005 en, 0.008 ms at 1440 px).
    <>
      <span className="sr-only">{localizeAirport(airport, lang).name}</span>
      <Skeleton className="inline-block h-3.5 align-middle">
        <span data-reserve={t('flightPages.board.dayWindow', { from: '00:00' })} className="invisible [font-variant-numeric:tabular-nums] before:content-[attr(data-reserve)]" />
      </Skeleton>
    </>
  ) : searching ? (
    t('flightPages.board.searchWindow', { query: query.trim() })
  ) : (
    (() => {
      const from = formatTime(list.start ?? dayStart(list.day0, zone), zone);
      const terminal = params.terminal ? terminalLabel(airport, params.terminal, lang) : undefined;
      if (list.dates.length > 1) {
        const day = lowerDay(list.dates[list.dates.length - 1]);
        return withWindowTime(terminal ? t('flightPages.board.daysWindowTerminal', { terminal, from: TIME_SLOT, day }) : t('flightPages.board.daysWindow', { from: TIME_SLOT, day }), from);
      }
      return withWindowTime(terminal ? t('flightPages.board.dayWindowTerminal', { terminal, from: TIME_SLOT }) : t('flightPages.board.dayWindow', { from: TIME_SLOT }), from);
    })()
  );
  const generatedAt = feed.updatedAt;

  const earlierLabel = t('flightPages.board.earlierToday', { count: earlierCount });
  const earlierButton = (
    // A short visible label on phones ("Earlier"), so it fits beside the search; the name is the
    // full phrase with the count, which contains it (WCAG 2.5.3). Focus stays on it: the rows it
    // adds join above the first row.
    <Button variant="quiet" size="sm" iconStart="arrow-up" aria-label={earlierLabel} aria-pressed={list?.earlier ?? false} onClick={toggleEarlier} className="aria-pressed:bg-fill">
      <span className="sm:hidden">{t('flightPages.board.earlierShort')}</span>
      <span className="max-sm:hidden">{earlierLabel}</span>
    </Button>
  );
  // Short visible label on phones ("Pause"); the name is the full phrase, which contains it (WCAG 2.5.3).
  // Round 15 (spec 3.8 Flights board block 4): Pause is an icon button (its name says what it does).
  const pauseButton = (
    <button
      type="button"
      aria-pressed={userPaused}
      aria-label={userPaused ? t('flightPages.feed.resume') : t('flightPages.feed.pause')}
      title={userPaused ? t('flightPages.feed.resume') : t('flightPages.feed.pause')}
      onClick={togglePause}
      className="board-pause"
      data-board-pause=""
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        {userPaused ? <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /> : <path d="M7.5 5h3v14h-3zM13.5 5h3v14h-3z" fill="currentColor" />}
      </svg>
    </button>
  );
  const hasRows = (visible?.length ?? 0) > 0;
  const canEarlier = Boolean(list) && !searching && (list?.earlier || earlierCount > 0);
  const earlierInHeader = canEarlier && hasRows && !list?.quiet;
  const finishedNote =
    list && list.finished > 0 ? t.count(direction === 'd' ? 'flightPages.rows.departedHidden' : 'flightPages.rows.arrivedHidden', list.finished) : null;

  const empty = (() => {
    if (searching) {
      return (
        <EmptyState
          variant="plain"
          className={STATE_ALIGN}
          icon="search-x"
          title={t('flightPages.board.noResultsTitle', { query: query.trim() })}
          action={
            <Button variant="secondary" size="sm" iconStart="x" onClick={clearQuery}>
              {t('flightPages.board.clearSearch')}
            </Button>
          }
        >
          {t('flights.search.noResultsHint')}
        </EmptyState>
      );
    }
    if (params.groups.length > 0) {
      return (
        <EmptyState
          variant="plain"
          className={STATE_ALIGN}
          icon="list-filter"
          title={t('flightPages.board.noFilterResultsTitle')}
          action={
            <Button variant="secondary" size="sm" iconStart="x" onClick={() => write({ groups: [] })}>
              {t('flightPages.board.clearFilters')}
            </Button>
          }
        >
          {t('flightPages.board.noFilterResultsBody')}
        </EmptyState>
      );
    }
    return (
      <EmptyState
        variant="plain"
        className={STATE_ALIGN}
        icon={direction === 'd' ? 'plane-takeoff' : 'plane-landing'}
        title={direction === 'd' ? t('flightPages.board.emptyRestDepartures') : t('flightPages.board.emptyRestArrivals')}
        action={canEarlier ? earlierButton : undefined}
      >
        {t('flightPages.board.emptyRestBody')}
      </EmptyState>
    );
  })();

  // Round 5 (E-01/E-02): server-rendered in the board's frame until the feed answers, in the same
  // block and the same `EmptyState` as the empty board, so at night the "No departures" message
  // fills what is already on screen (it painted as a new block after the feed: LCP 4.7 s). It
  // says what the board will hold, not that anything is live.
  const loading = (
    <EmptyState variant="plain" className={STATE_ALIGN} icon={direction === 'd' ? 'plane-takeoff' : 'plane-landing'} title={t('flightPages.board.loadingTitle')}>
      {t('flightPages.board.loadingBody')}
    </EmptyState>
  );

  /* Hour dividers: "Now · 09:40" on the group that holds the board's start, "Tomorrow · Thursday 19 November" on a later day's first hour. */
  const nowDate = now === null ? null : dateKey(now, zone);
  const head = useMemo(() => listHead ?? [], [listHead]);
  /*
   * Polish X1: the divider each row falls under, from the hours frozen with the list (`hours`, the
   * hour of the time that applies when the list was built), in list order. The first divider takes
   * the hours `head` names. Hours never go back down the list: a row whose hour is earlier than the
   * row above it (the next day added under a flight of today delayed past midnight) joins the group
   * above, so no hour has two dividers.
   */
  const rowGroups = useMemo(() => {
    const keys = new Map<string, string>();
    if (!listIds || !listHours) return keys;
    let last: string | undefined;
    for (const id of listIds) {
      let key = listHours.get(id);
      if (key === undefined) continue;
      if (head.length > 1 && head.includes(key)) key = head[0];
      if (last !== undefined && !hourKeyAtOrAfter(key, last)) key = last;
      keys.set(id, key);
      last = key;
    }
    return keys;
  }, [listIds, listHours, head]);
  const groupKeyOf = useCallback((flight: Flight) => rowGroups.get(flight.id) ?? hourKey(flight, zone), [rowGroups, zone]);
  /* The groups of the whole list, in order, with the last hour each covers. */
  const listGroups = useMemo(() => {
    const groups: { key: string; last: string; count: number }[] = [];
    for (const id of listIds ?? []) {
      const key = rowGroups.get(id);
      const hour = listHours?.get(id);
      if (key === undefined || hour === undefined) continue;
      const group = groups[groups.length - 1];
      if (!group || group.key !== key) groups.push({ key, last: hour, count: 1 });
      else {
        group.count += 1;
        if (hourKeyAtOrAfter(hour, group.last)) group.last = hour;
      }
    }
    return groups;
  }, [listIds, listHours, rowGroups]);
  /* The first group of each later day ("Tomorrow · Thursday 19 November"). */
  const firstGroupOf = useMemo(() => {
    const firsts = new Set<string>();
    const seen = new Set<string>();
    for (const { key } of listGroups) {
      const date = key.slice(0, key.indexOf('T'));
      if (!listDay0 || date <= listDay0 || seen.has(date)) continue;
      seen.add(date);
      firsts.add(key);
    }
    return firsts;
  }, [listGroups, listDay0]);
  /* The number each divider counts: the whole group in the list, not only its rendered rows. */
  const groupTotals = useMemo(() => new Map(listGroups.map((group) => [group.key, group.count])), [listGroups]);
  /*
   * The "Now · 09:40" divider (spec 5.5). The group of today that holds the current hour; else, the
   * first group of today whose hours reach the board's start (10 minutes back for departures, 45 for
   * arrivals), so at 01:40 a list whose first flights leave at 02:00 still opens on "Now · 01:40"
   * (polish X1; it read "From 02:00"). None while searching, and none on a later day's first group
   * (a quiet night with nothing left today opens on "Tomorrow · …").
   */
  const nowGroupKey = useMemo(() => {
    if (searching || now === null || !nowDate) return null;
    const nowKey = instantHourKey(now, zone);
    const fromKey = instantHourKey(boardRange(now, 0, 0, direction).from, zone);
    const today = listGroups.filter((group) => group.key.startsWith(`${nowDate}T`));
    const covering = today.find((group) => hourKeyAtOrAfter(nowKey, group.key) && hourKeyAtOrAfter(group.last, nowKey));
    return (covering ?? today.find((group) => hourKeyAtOrAfter(group.last, fromKey)))?.key ?? null;
  }, [searching, now, nowDate, zone, direction, listGroups]);
  /* One divider per group of `rowGroups`, in list order. */
  const groupFlights = useCallback(
    (flights: readonly Flight[]): FlightHourGroup[] => {
      const groups: FlightHourGroup[] = [];
      let last: string | undefined;
      for (const flight of flights) {
        const key = groupKeyOf(flight);
        if (key !== last) {
          const [date, hour] = key.split('T');
          groups.push({ date, hour: Number(hour), label: `${hour.padStart(2, '0')}:00`, flights: [] });
          last = key;
        }
        groups[groups.length - 1].flights.push(flight);
      }
      return groups;
    },
    [groupKeyOf],
  );
  const groupLabel = (group: FlightHourGroup): string | undefined => {
    const key = `${group.date}T${group.hour}`;
    if (key === nowGroupKey && now !== null) return t('flightPages.board.nowGroup', { time: formatTime(now, zone) });
    if (firstGroupOf.has(key)) {
      const word = dayWord(group.date);
      const date = formatDate(zonedDateTime(group.date, 720, zone), lang, 'weekday', zone);
      return word === date ? date : t('flightPages.board.dayGroup', { day: word, date });
    }
    // Later hours of another day: "From 01:00, tomorrow" (the day word in lower case mid-sentence).
    if (nowDate && group.date !== nowDate) return t('flightPages.board.hourGroupDay', { time: group.label, day: lowerDay(group.date) });
    return undefined;
  };

  /*
   * Polish X1: the rows of the list not drawn yet (a page reaches the DOM a few rows a frame) and
   * the dividers they bring, kept at their exact height after the last drawn row (`listPending`).
   */
  const listPending = useMemo(() => {
    if (!list || !listFlights) return undefined;
    const end = Math.min(list.rendered, listFlights.length);
    if (shownCount >= end) return undefined;
    let dividers = 0;
    let last = shownCount > 0 ? groupKeyOf(listFlights[shownCount - 1]) : undefined;
    for (let index = shownCount; index < end; index += 1) {
      const key = groupKeyOf(listFlights[index]);
      if (key !== last) dividers += 1;
      last = key;
    }
    return { rows: end - shownCount, dividers };
  }, [list, listFlights, shownCount, groupKeyOf]);

  /* The block after the list: "Show 30 more", or the end of the list's last day (spec 5.5). */
  const afterBlock = !list || !hasRows ? undefined : (
    <div ref={afterList} id={`board-end-${direction}`} tabIndex={-1} data-board-end={remaining > 0 ? 'more' : 'end'} className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2.5 outline-none focus-visible:focus-ring-inset sm:px-5">
      {remaining > 0 ? (
        <Button
          variant="secondary"
          size="sm"
          iconStart="chevron-down"
          onClick={() => {
            if (remaining <= BOARD_PAGE) focusAfterList.current = true;
            appendPage('button');
          }}
        >
          {leftToday > 0
            ? t('flightPages.board.showMoreToday', { count: Math.min(BOARD_PAGE, remaining), left: leftToday })
            : t('flightPages.board.showMoreLeft', { count: Math.min(BOARD_PAGE, remaining), left: remaining })}
        </Button>
      ) : (
        <>
          <p className="type-body-sm text-ink-2">
            {searching
              ? t('flightPages.board.endMatches')
              : list.dates.length === 1 && nowDate === list.day0
                ? t(direction === 'd' ? 'flightPages.board.endTodayDepartures' : 'flightPages.board.endTodayArrivals')
                : t(direction === 'd' ? 'flightPages.board.endDayDepartures' : 'flightPages.board.endDayArrivals', { day: lowerDay(list.dates[list.dates.length - 1]) })}
          </p>
          {searching || !nextDay ? null : nextDay.beyond ? (
            <p className="type-body-sm text-ink-2">{t('flightPages.board.endBoard')}</p>
          ) : nextDay.count === null ? (
            <p className="type-body-sm flex h-9 items-center text-ink-2 touch:h-11">{t('flightPages.board.nextDayLoading')}</p>
          ) : nextDay.count > 0 ? (
            <Button variant="secondary" size="sm" iconStart="chevron-down" onClick={showNextDay}>
              {nextDay.date === shiftDateKey(nowDate ?? list.day0, 1)
                ? t(direction === 'd' ? 'flightPages.board.showTomorrowDepartures' : 'flightPages.board.showTomorrowArrivals', { count: nextDay.count })
                : t(direction === 'd' ? 'flightPages.board.showDayDepartures' : 'flightPages.board.showDayArrivals', { day: dayWord(nextDay.date), count: nextDay.count })}
            </Button>
          ) : null}
        </>
      )}
    </div>
  );

  /* Inside the list, before the first hour: the skip link and the updates pill's sticky anchor. */
  const listStart = list ? (
    <>
      <a
        href={`#board-end-${direction}`}
        onClick={(event) => {
          event.preventDefault();
          const target = afterList.current?.querySelector<HTMLElement>('button') ?? afterList.current;
          target?.focus();
        }}
        className="type-body-sm sr-only z-40 rounded-md bg-page font-semibold text-ink focus:not-sr-only focus:absolute focus:top-2 focus:left-4 focus:px-3 focus:py-2 focus:focus-ring"
      >
        {t('flightPages.board.skipToEnd')}
      </a>
      {/* A zero-height sticky anchor below the stuck hour divider: the pill floats and moves nothing (spec 5.6). */}
      <div className="sticky top-[calc(var(--spacing-sticky)+var(--spacing-board-divider))] z-30 h-0 [html[data-compact-chrome]_&]:top-sticky">
        <UpdatesPill
          count={updates}
          label={t.count('flightPages.board.updates', updates)}
          onApply={refreshList}
          icon={<Icon name="refresh-cw" size="sm" />}
        />
      </div>
    </>
  ) : null;

  const before = !list || !hasRows || searching ? undefined : list.quiet ? (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 sm:px-5">
      <p className="type-body-sm flex items-center gap-2 text-ink">
        <Icon name="moon" size="sm" className="shrink-0 text-board-accent" />
        {list.perDate[0] === 0
          ? t(direction === 'd' ? 'flightPages.board.quietNoneDepartures' : 'flightPages.board.quietNoneArrivals')
          : t.count(direction === 'd' ? 'flightPages.board.quietDepartures' : 'flightPages.board.quietArrivals', list.perDate[0])}
      </p>
      {canEarlier ? earlierButton : null}
    </div>
  ) : canEarlier ? (
    // On phones the note is left to screen readers and "Earlier" sits beside the search, so four
    // rows reach the first screen (F-T13). From sm the note and the button share one line; from lg
    // the button is in the header row.
    <div className="sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-2">
      {finishedNote ? <p className="type-body-sm px-4 text-center text-ink-2 max-sm:sr-only sm:pr-0 sm:pl-5">{finishedNote}</p> : null}
      <div className="flex justify-center px-4 py-0.5 sm:px-5 sm:py-1.5 lg:py-0.5">{earlierButton}</div>
    </div>
  ) : undefined;

  // Tighter on phones so the first rows reach the first screen (A-01, round 2).
  const panel = (
    <div className="flex flex-col gap-2 sm:gap-5 lg:gap-3">
      <BoardToolbar
        airport={airport}
        direction={direction}
        query={query}
        initialQuery={query}
        searchKey={searchKey}
        onQueryChange={onQueryChange}
        terminal={params.terminal}
        onTerminalChange={(terminal) => write({ terminal })}
        groups={params.groups}
        onGroupsChange={(groups) => write({ groups })}
        counts={counts}
        // Round 14: on phones the board's header row goes (its 92 px rows need the room, F-T13);
        // "Earlier" sits beside the search and "Pause" ends the status row instead.
        phoneSearchAction={
          !list ? (
            <Skeleton className="h-11 w-24 flex-none rounded-md sm:hidden" />
          ) : earlierInHeader ? (
            <span className="flex-none sm:hidden">
              {finishedNote ? <span className="sr-only">{finishedNote}</span> : null}
              {earlierButton}
            </span>
          ) : undefined
        }
        // Round 15 verify (V4-01): the placeholder has the Pause button's own box (44 px round, after
        // the same 4 px), not 80 px: at 412 to 470 px the wider placeholder wrapped the Filter group
        // onto a second row in the server HTML, and everything below moved up 52 px at hydration
        // (CLS 0.22 on a Pixel 7 and in Lighthouse's phone).
        phoneFilterAction={
          <span className="flex-none pl-1 sm:hidden">{provider ? pauseButton : <Skeleton className="size-11 rounded-pill" data-pause-placeholder="" />}</span>
        }
      />

      {/* Round 15 (spec 3.8 board block 3, PG-T6): on the Arrivals view of an airport with a meeting
          page (KLIA, Penang, Kota Kinabalu), one row: "Meeting someone? ›". */}
      {direction === 'a' && meetingHref ? (
        <LocaleLink href={meetingHref} className="board-meeting-row" data-board-meeting="">
          <Icon name="users" size="sm" className="text-primary-ink" />
          <span>{t('flightPages.r15.meeting')}</span>
          <Icon name="chevron-right" size="sm" strokeWidth={2} className="ml-auto text-ink-3" />
        </LocaleLink>
      ) : null}

      {/* The live region stays in the page; while empty it takes no gap of its own. */}
      <FeedNotice feed={feed} timeZone={zone} className="empty:-mt-2 sm:empty:-mt-5 lg:empty:-mt-3" />

      {dateNote ? (
        <p className="type-body-sm flex items-center gap-2 text-ink-2">
          <Icon name="calendar-days" size="sm" className="shrink-0" />
          {t('flightPages.board.dateNotOnBoard')}
        </p>
      ) : null}

      {savedOnBoard > 0 ? (
        <p className="type-body-sm flex flex-wrap items-center gap-x-3 gap-y-0.5 rounded-md border border-line bg-page-subtle py-1 pr-1 pl-3 text-ink-2">
          <Icon name="bookmark-check" size="sm" className="text-ink" />
          <span className="min-w-0 flex-1 basis-48">
            <strong className="font-semibold text-ink">{t.count('flightPages.board.savedHere', savedOnBoard)}</strong>{' '}
            <span className="max-md:sr-only">{t('flightPages.board.savedHint')}</span>
          </span>
          <LocaleLink href="/journey" className="link-action px-2">
            {t('flightPages.board.openJourney')}
            <Icon name="arrow-right" size="sm" strokeWidth={1.75} />
          </LocaleLink>
        </p>
      ) : null}

      {/* Round 15 (BU-T9): the board is the page's answer. */}
      <div
        ref={boardTop}
        data-answer=""
        className="scroll-mt-[calc(var(--spacing-sticky)+0.5rem)]"
        onFocusCapture={(event) => {
          if ((event.target as HTMLElement).closest('li, tr')) setHeld((value) => ({ ...value, focus: true }));
        }}
        onBlurCapture={() => setHeld((value) => ({ ...value, focus: false }))}
        onPointerOver={(event) => {
          // Only a mouse resting on a row holds the updates (not anywhere on the board).
          const onRow = event.pointerType === 'mouse' && Boolean((event.target as HTMLElement).closest('li, tr'));
          setHeld((value) => (value.pointer === onRow ? value : { ...value, pointer: onRow }));
        }}
        onPointerLeave={() => setHeld((value) => (value.pointer ? { ...value, pointer: false } : value))}
      >
        <RowEntryContext.Provider value={motionReady ? (list?.entries ?? null) : null}>
          <FlightBoard
            flights={visible}
            direction={direction}
            title={title}
            subtitle={subtitle}
            headingLevel={2}
            updatedAt={generatedAt}
            // Round 15 (spec 3.8 board block 6): "Refreshes every 30 seconds" goes; Pause says it updates itself.
            refreshSeconds={undefined}
            headerActions={
              provider ? (
                <>
                  {/* Redesign round one: on wide screens "Show earlier flights" sits in this row instead
                      of a row of its own above the rows, so more flights reach the first screen. */}
                  {earlierInHeader ? (
                    <span className="mr-1 max-lg:hidden">
                      {finishedNote ? <span className="sr-only">{finishedNote}</span> : null}
                      {earlierButton}
                    </span>
                  ) : null}
                  <span className="max-sm:hidden">{pauseButton}</span>
                </>
              ) : (
                // Round 5: the size of the Pause button, so the header does not grow when it appears.
                <Skeleton className="h-9 w-36 shrink-0 rounded-md max-sm:hidden touch:h-11" />
              )
            }
            context={
              generatedAt ? (
                // Round 13: read out on phones, where the one-row header keeps only "Updated" and the actions.
                <span className="max-sm:sr-only">
                  <AirportCode code={airport.code} name={airport.name} size="sm" /> <span aria-hidden="true">·</span>{' '}
                  {/* The short date on phones keeps the freshness line to one row (A-01, round 2). */}
                  <span className="sm:hidden">{formatDate(generatedAt, lang, 'short')}</span>
                  <span className="max-sm:hidden">{formatDate(generatedAt, lang, 'weekday')}</span>
                </span>
              ) : undefined
            }
            live="off"
            compactHeader
            compactBanner
            groupByHour
            timeZone={zone}
            dayLabel={(date) => {
              if (now === null) return undefined;
              const today = dateKey(now, zone);
              if (date === today) return undefined;
              if (date === shiftDateKey(today, 1)) return t('common.labels.tomorrow');
              if (date === shiftDateKey(today, -1)) return t('common.labels.yesterday');
              return formatDate(zonedDateTime(date, 720, zone), lang, 'weekday', zone);
            }}
            groupLabel={groupLabel}
            groupFlights={groupFlights}
            groupTotal={(group) => groupTotals.get(`${group.date}T${group.hour}`) ?? group.flights.length}
            skeletonRows={8}
            loading={loading}
            savedIds={savedIds}
            onSaveChange={(flight, saved) => (saved ? saveFlight(toSavedFlight(flight, t)) : removeFlight(flight.id))}
            beforeClassName={earlierInHeader ? 'max-sm:hidden lg:hidden' : undefined}
            before={before}
            listStart={listStart}
            listEnd={
              listPending ? (
                // Polish X1: the rows still to draw keep their exact height after the last drawn row
                // (rows and dividers are a known height: `--row-h`, `--spacing-board-divider`), so the
                // list's height is final in the commit that follows the reader's action and nothing
                // below it moves afterwards.
                <div
                  aria-hidden="true"
                  data-board-pending=""
                  style={{ height: `calc(${listPending.rows} * var(--row-h) + ${listPending.dividers} * var(--spacing-board-divider))` }}
                />
              ) : remaining > 0 ? (
                <div key={list?.rendered} ref={setSentinel} aria-hidden="true" data-board-sentinel="" className="h-px" />
              ) : null
            }
            listStyle={updates > 0 ? ({ '--board-pill': 'calc(2.75rem + 0.5rem)' } as CSSProperties) : undefined}
            listKey={motionReady && list && list.generation > 0 ? `list-${list.generation}` : undefined}
            rowItem={BoardRowItem}
            after={afterBlock}
            empty={empty}
            footer={
              list && now !== null ? (
                // Polish X1 (F-T7, spec 1.2): the line says when updates wait while a row has focus
                // or the pointer. The pointer entering or leaving a row toggled that sentence, and the
                // line gained or lost a line of its own, moving everything below with no input (0.04 to
                // 0.08 per transition). Both versions now share one grid cell, the inactive one
                // invisible and hidden from assistive technology, so the line is always as tall as the
                // longer and the pointer moves nothing. Paused by the reader, the paused sentence takes
                // the held one's place: it follows a press of Pause (input), so it may change the height.
                <div className="grid min-w-0 flex-1">
                  {(['live', userPaused ? 'paused' : 'held'] as const).map((state) => {
                    const shown = state === (feed.paused ? (userPaused ? 'paused' : 'held') : 'live');
                    return (
                      <p key={state} aria-hidden={shown ? undefined : true} className={cn('type-body-sm text-ink-2 [grid-area:1/1]', !shown && 'invisible')}>
                        {state === 'live' ? null : (
                          <>
                            <strong className="font-semibold text-ink">{state === 'paused' ? t('flightPages.feed.paused') : t('flightPages.feed.heldForFocus')}</strong>{' '}
                          </>
                        )}
                        <strong className="font-semibold text-ink">{loadedText}</strong> <span aria-hidden="true">·</span>{' '}
                        {t('flightPages.board.timesNote', {
                          zone: timezoneLabel(now, zone),
                        })}
                      </p>
                    );
                  })}
                </div>
              ) : undefined
            }
          />
        </RowEntryContext.Provider>
      </div>
    </div>
  );

  const tab = (value: FlightDirection) => {
    const count = searchCounts ? searchCounts[value] : null;
    return (
      <TabsTrigger value={value} className="h-11 text-lg sm:h-12 lg:h-10">
        <Icon name={value === 'd' ? 'plane-takeoff' : 'plane-landing'} size="sm" />
        {value === 'd' ? t('common.labels.departures') : t('common.labels.arrivals')}
        {/* The tab's own colour (the selected tab is an ink pill in v2), so the count reads on both. */}
        {count !== null ? <span className="type-data-sm rounded-pill border border-current px-1.5">{count}</span> : null}
      </TabsTrigger>
    );
  };

  return (
    // E-17 hand-off (round 2): the flight board answers with demonstration data.
    // Round 14: not a scroll anchor. Rows the reader adds (a page, the earlier flights, the next
    // day, the way back to a row) appear where they are added; Chrome otherwise anchored to an
    // element below a page being added and scrolled a focused row out of view (B3, measured).
    // `data-owns-fragment` (integration): `#flightId` names a row, not an element id, so the shell's
    // `RouteFocus` leaves focus to the way back below instead of focusing the h1 first.
    <div className="flex flex-col [overflow-anchor:none]" data-answer-task="flight-board" data-answer-state="demo" data-owns-fragment="">
      <Tabs value={chosenDirection} onValueChange={onDirectionChange}>
        <TabsList aria-label={t('flightPages.board.tabsLabel')} className="max-sm:p-0.5">
          {tab('d')}
          {tab('a')}
        </TabsList>
        {/* While the new direction renders, the previous list stays under the chosen tab, dimmed.
            One panel that follows the chosen tab (round 2, B-06): with a panel per tab, a switch
            moved the board to the other panel, so React rebuilt every row before the tab could
            answer (320 to 440 ms at 4x CPU). Radix renders only the selected panel either way. */}
        <TabsContent value={chosenDirection} className={cn('max-sm:pt-1.5', chosenDirection !== direction && 'opacity-60')}>
          {panel}
        </TabsContent>
      </Tabs>
      <p ref={countRegion} role="status" aria-live="polite" aria-atomic="true" className="sr-only" />
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
      <FlightWatcher flights={savedHere} timeZone={zone} />
    </div>
  );
}
