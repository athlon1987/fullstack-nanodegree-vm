/**
 * The client-safe half of the wordmark (round 14 polish F1): splitting a place's name into the
 * wordmark and the listing's lot code. The size rule (`wordmarkStep`, `./wordmark.ts`) reads the
 * Inter advance table and runs on the server only.
 */

/** `base` for almost every name; `small` (one step down the type scale) for the few that do not fit three lines. */
export type WordmarkStep = 'base' | 'small';

/**
 * A name split into the wordmark and the lot code the listing adds in brackets to tell two outlets
 * of one brand apart ("Hard Rock Cafe (SAT-M-A16)", "Heinemann Duty Free (S5-1a-01a)"), if any.
 */
export function wordmarkParts(name: string): { mark: string; code?: string } {
  const match = /^(.+?)\s*\(([A-Z0-9]+(?:-[A-Za-z0-9]+)+)\)$/.exec(name.trim());
  return match ? { mark: match[1], code: match[2] } : { mark: name.trim() };
}
