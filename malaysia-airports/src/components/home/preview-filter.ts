/**
 * Which flights a board preview shows (home and airport overview). Pure, so it is unit tested.
 */
import { isFinalStatus, sortFlights, type Flight } from '@/lib/flights';

/** Departures leave the preview this many minutes before they are due: nobody can still catch them. */
export const PREVIEW_LEAD_MINUTES = 15;

/** Statuses a departure preview never leads with: the gate is shut or the flight has gone. */
const CLOSED_DEPARTURE = new Set<Flight['status']>(['gate-closed', 'departed', 'cancelled']);

/**
 * The next `rows` flights worth showing (A-20):
 * - departures due at least 15 minutes from now, never gate-closed, departed or cancelled;
 * - arrivals that have not finished (landed flights still on the belt stay: people meet them);
 * - sorted by the latest expected time.
 * When a quiet board has fewer than `rows` such flights, the list is simply shorter: the preview
 * never pads itself with flights that can no longer be caught.
 */
export function previewFlights(flights: readonly Flight[], now: number, rows: number): Flight[] {
  const earliest = now + PREVIEW_LEAD_MINUTES * 60_000;
  const open = flights.filter((flight) => {
    if (flight.direction === 'd') return !CLOSED_DEPARTURE.has(flight.status) && Date.parse(flight.estimated) >= earliest;
    return !isFinalStatus(flight.status);
  });
  return sortFlights(open, 'estimated').slice(0, rows);
}

/**
 * Polish 3 (critique round 10-3, issue 13): the home hero's "Departing now" panel. A hub board
 * often has three departures at the same minute (at 15:30 all three rows read "15:45, Final
 * call"), which reads as one row repeated, not a live board. From the flights `previewFlights`
 * would offer, this takes the first, then the next flights at a time not yet shown (a different
 * status first, when one is there), and fills any rows left in board order. The rows are sorted
 * by time again, so the panel still reads as the next departures.
 */
export function previewSpread(flights: readonly Flight[], now: number, rows: number): Flight[] {
  const open = previewFlights(flights, now, Number.MAX_SAFE_INTEGER);
  const chosen: Flight[] = [];
  const times = new Set<string>();
  const statuses = new Set<Flight['status']>();
  const take = (flight: Flight) => {
    chosen.push(flight);
    times.add(flight.estimated);
    statuses.add(flight.status);
  };
  for (const pass of ['time-and-status', 'time', 'any'] as const) {
    for (const flight of open) {
      if (chosen.length >= rows) break;
      if (chosen.includes(flight)) continue;
      if (pass !== 'any' && times.has(flight.estimated)) continue;
      if (pass === 'time-and-status' && statuses.has(flight.status)) continue;
      take(flight);
    }
  }
  return sortFlights(chosen, 'estimated');
}
