/**
 * The full board's day list (round 14, spec 5.5 and 5.6): which flights it holds and in what order,
 * the hours its dividers cover, and what a rebuild would change. Pure helpers, no clock: `now` is
 * passed in.
 *
 * Polish X1: split from `board-model.ts`, which the home's previews import (for `datesInRange`) and
 * which Turbopack ships whole, so only the flights board carries this code in its first load.
 */
import { decodeFlightId, type Flight, type FlightDirection } from '@/lib/flights';
import { dateKey, minutesOfDay, shiftDateKey, toDate, zonedParts, type Instant } from '@/lib/time';
import { DAYS_AHEAD, TOMORROW_EARLY_MINUTES, dayStart, selectBoardFlights, setAsideFinished, type StatusGroupId } from './board-model';

/** The local day keys after `date`, up to `DAYS_AHEAD` from `today`: the days "Show tomorrow's" can add. */
export function laterDays(today: string, date: string | undefined): { days: number; valid: boolean } {
  if (!date || date === today) return { days: 0, valid: true };
  for (let days = 1; days <= DAYS_AHEAD; days += 1) if (shiftDateKey(today, days) === date) return { days, valid: true };
  return { days: 0, valid: false };
}

/** What a day list covers (round 14, spec 5.5). */
export interface DayListOptions {
  direction: FlightDirection;
  /** Local dates, the first one first: today, then the later days the reader opened (or a quiet night's tomorrow). */
  dates: readonly string[];
  /**
   * The list's anchored first instant on its first date (`boardRange`'s start when the list was
   * built), or `undefined` for the whole first day ("Show earlier flights today", a search).
   */
  start?: Instant;
  timeZone: string;
  q: string;
  groups: readonly StatusGroupId[];
  /** Set departed departures and completed arrivals aside: the default view. */
  setAside: boolean;
  /** For ranking a search (upcoming before past). */
  now?: Instant;
}

/** A day list: its flights in the order of the time that applies, how many fall on each of its dates, and how many were set aside. */
export interface DayList {
  flights: Flight[];
  perDate: number[];
  finished: number;
}

/**
 * The time a board row shows on its first line (spec 5.2), in milliseconds: the expected time, or
 * the scheduled one for a cancelled flight (its time is struck through, not moved).
 */
export function appliedTime(flight: Pick<Flight, 'scheduled' | 'estimated' | 'status'>): number {
  return Date.parse(flight.status === 'cancelled' ? flight.scheduled : flight.estimated);
}

/** Flights in the order of the time that applies (spec 5.6), then scheduled time, then id: a stable order. */
export function sortByAppliedTime(flights: readonly Flight[]): Flight[] {
  return [...flights].sort((a, b) => appliedTime(a) - appliedTime(b) || Date.parse(a.scheduled) - Date.parse(b.scheduled) || a.id.localeCompare(b.id));
}

/**
 * The flights of a board's day list (round 14, spec 5.5): from the anchored start to the end of the
 * first date, then whole later dates, sorted by the time that applies (spec 5.6 Revised; polish X1:
 * a delayed flight sits where its new time puts it, so the list never reads as unsorted). The
 * explorer freezes that order and each row's hour when it builds the list. Membership follows the flight's
 * scheduled local date (`flight.date`), which never changes, and on the first date also the time
 * that applies, so a flight from before the start that is still to leave is in, and yesterday's
 * late flights delayed past the start are in at the top. Then the search, the status groups and,
 * in the default view, the finished flights set aside.
 */
export function selectDayList(pool: readonly Flight[], options: DayListOptions): DayList {
  const [first, ...rest] = options.dates;
  if (!first) return { flights: [], perDate: [], finished: 0 };
  const start = toDate(options.start ?? dayStart(first, options.timeZone)).getTime();
  const later = new Set(rest);
  const members = pool.filter((flight) => {
    if (flight.direction !== options.direction) return false;
    if (later.has(flight.date)) return true;
    return flight.date <= first && Math.max(Date.parse(flight.scheduled), Date.parse(flight.estimated)) >= start;
  });
  const selected = selectBoardFlights(members, { q: options.q, groups: options.groups, direction: options.direction, now: options.now });
  const sorted = sortByAppliedTime(selected);
  const { shown, finished } = options.setAside ? setAsideFinished(sorted, options.direction) : { shown: sorted, finished: 0 };
  const perDate = options.dates.map((date, index) => shown.filter((flight) => (index === 0 ? flight.date <= first : flight.date === date)).length);
  return { flights: shown, perDate, finished };
}

/**
 * How many changes a rebuilt list would bring compared with the frozen one (spec 5.6): flights it
 * would add or drop, plus the rows a rebuild would move (polish X1: the list is sorted by the time
 * that applies, so a delay moves a row on the next rebuild). A move counts once: the rows that are
 * not in the longest run of rows the two lists keep in the same relative order, so one delayed
 * flight passing five others is one update, not six.
 */
export function listChanges(frozen: readonly string[], fresh: readonly string[]): number {
  const before = new Set(frozen);
  const after = new Set(fresh);
  let changes = 0;
  for (const id of fresh) if (!before.has(id)) changes += 1;
  for (const id of frozen) if (!after.has(id)) changes += 1;
  // The rows both lists hold, as positions in the rebuilt list, in the frozen order.
  const place = new Map(fresh.map((id, index) => [id, index]));
  const kept = frozen.flatMap((id) => (place.has(id) ? [place.get(id)!] : []));
  return changes + kept.length - longestIncreasingRun(kept);
}

/** The length of the longest strictly increasing subsequence (patience sorting, O(n log n)). */
function longestIncreasingRun(values: readonly number[]): number {
  const tails: number[] = [];
  for (const value of values) {
    let low = 0;
    let high = tails.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (tails[middle] < value) low = middle + 1;
      else high = middle;
    }
    tails[low] = value;
  }
  return tails.length;
}

/** The flight a board URL's fragment names (`#mh2626-20261118-d`, the flight page's way back), or `null`. */
export function flightIdFromHash(hash: string): string | null {
  const id = decodeURIComponent(hash.replace(/^#/, '')).trim().toLowerCase();
  return id && decodeFlightId(id) ? id : null;
}

/** True when an instant is within `TOMORROW_EARLY_MINUTES` of the end of its local day. */
export function lateInDay(at: Instant, timeZone: string): boolean {
  return minutesOfDay(at, timeZone) >= 24 * 60 - TOMORROW_EARLY_MINUTES;
}

/** Today's date key at the airport (a helper so the explorer reads one place). */
export function todayAt(at: Instant, timeZone: string): string {
  return dateKey(at, timeZone);
}

/**
 * The key of the local hour a board row falls under: the hour of the time that applies (polish X1,
 * spec 5.6), `2026-11-18T9`. The explorer reads it once, when it builds the list, and keeps it: a
 * delay that arrives later leaves the row under its divider.
 */
export function hourKey(flight: Pick<Flight, 'scheduled' | 'estimated' | 'status'>, timeZone: string): string {
  const at = appliedTime(flight);
  return `${dateKey(at, timeZone)}T${zonedParts(at, timeZone).hour}`;
}

/** Whether hour key `a` (`2026-11-18T9`) is the same hour as `b` or later. */
export function hourKeyAtOrAfter(a: string, b: string): boolean {
  const [dayA, hourA] = a.split('T');
  const [dayB, hourB] = b.split('T');
  return dayA === dayB ? Number(hourA) >= Number(hourB) : dayA > dayB;
}

/** The hour key of an instant: `2026-11-18T9`. */
export function instantHourKey(at: Instant, timeZone: string): string {
  return `${dateKey(at, timeZone)}T${zonedParts(at, timeZone).hour}`;
}

/**
 * The first group of an anchored list holds at least this many flights (see `headHours`). Polish
 * X1: five, not four. Sorted by the time that applies, the 09:00 and 10:00 hours at 09:40 hold four
 * flights (two of the seven scheduled then are delayed past 11:00), and a divider before the fifth
 * row pushed it below the 900 px desktop fold (the five-row rule, round 6); five rows also keep the
 * phone's four (F-T13).
 */
export const HEAD_ROWS = 5;

/**
 * The hours the first divider of an anchored list covers (round 14). The list opens ten minutes
 * back, so at 09:40 its first hour may hold three flights, and on a phone the next divider then
 * pushed the fourth row under the bottom bar (F-T13, the round-13 rule of four rows on the first
 * screen; on a desktop, the round-6 rule of five rows above the fold). So the first group takes
 * whole following hours of the same day until it holds `HEAD_ROWS` flights: "Now · 09:40 · 10
 * flights", then "From 12:00". Decided when the list is built and frozen with it, so the clock never
 * splits a group (no divider appears between rows).
 */
export function headHours(flights: readonly Flight[], timeZone: string, minRows = HEAD_ROWS): string[] {
  const keys: string[] = [];
  let rows = 0;
  let day: string | undefined;
  for (const flight of flights) {
    const key = hourKey(flight, timeZone);
    if (keys[keys.length - 1] !== key) {
      if (rows >= minRows) break;
      const date = key.slice(0, 10);
      if (day !== undefined && date !== day) break;
      day = date;
      keys.push(key);
    }
    rows += 1;
  }
  return keys;
}
