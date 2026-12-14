/**
 * Round 15 verify (V5-03): a query that is one complete flight number ("MH 1", "mh1773", "AK 6336").
 * The site search lists flights whose number starts with what was typed (a type-ahead), so "MH 1"
 * lists MH 1773 and MH 185. When the query is a whole flight number that no flight on today's
 * demonstration boards carries, the results say so first, then offer the near numbers.
 */
export interface FlightNumberQuery {
  /** The airline designator, upper case: `MH`. */
  airline: string;
  /** The number without leading zeros: `1`. */
  digits: string;
  /** Comparable form: `MH1`. */
  key: string;
  /** As shown in the answer: `MH 1`. */
  display: string;
}

/** An airline designator (two characters with a letter, or three letters) and 1 to 4 digits; nothing else. */
const FLIGHT_NUMBER = /^\s*([A-Z]{3}|[A-Z][A-Z0-9]|[0-9][A-Z])\s?0*(\d{1,4})\s*$/i;

/** The query as a flight number, or null when it is anything else (a route, a city, a partial code). */
export function parseFlightNumber(query: string): FlightNumberQuery | null {
  const match = FLIGHT_NUMBER.exec(query);
  if (!match) return null;
  const airline = match[1].toUpperCase();
  const digits = String(Number(match[2]));
  return { airline, digits, key: `${airline}${digits}`, display: `${airline} ${digits}` };
}

/** A flight number as stored (`MH2610`) or printed (`QR 5441`, `MH 01`), in comparable form. */
export function flightNumberKey(number: string): string {
  const match = /^\s*([A-Z0-9]{2,3}?)\s?0*(\d{1,4})[A-Z]?\s*$/i.exec(number);
  return match ? `${match[1].toUpperCase()}${Number(match[2])}` : number.replace(/\s+/g, '').toUpperCase();
}

/** True when this flight is sold under exactly the asked number (its own or a codeshare). */
export function carriesFlightNumber(flight: { number: string; codeshares?: readonly string[] }, asked: FlightNumberQuery): boolean {
  return [flight.number, ...(flight.codeshares ?? [])].some((number) => flightNumberKey(number) === asked.key);
}
