/**
 * Round 15 (spec 2.4 LN-1b, D-8, step S0.3): the header's scroll states, as a pure function so the
 * rules can be unit-tested without a browser. `ScrollChrome` feeds it the scroll position and
 * writes the state to `<html data-scroll-chrome>`; `globals.css` turns each state into transforms
 * (never layout, so nothing shifts).
 *
 * States:
 * - `top`: all chrome in its place. Near the top of the page (the header's natural position has not
 *   scrolled past yet); in the compact mode also once scrolling stops (the bottom bar comes back).
 * - `hidden`: scrolling down past the header. Local-nav mode: the header slides up out of view and
 *   the local nav moves up to the top edge. Compact mode: the header and the bottom bar slide away.
 * - `revealed`: scrolling back up. Local-nav mode: after 48 px up, the header slides back in above
 *   the local nav. Compact mode: after 8 px up, the header comes back (the bottom bar waits for
 *   scrolling to stop).
 *
 * Modes:
 * - `local-nav`: airport, directory and corporate pages (page types with a sticky local nav), at
 *   ordinary window sizes and text sizes. The bottom bar stays fixed.
 * - `compact`: any page in a short window (under 40rem) or at large text (112 % and up): round 13's
 *   behaviour (A-11). Takes precedence over `local-nav`; the local nav is then not sticky.
 * - `null`: every other page; the attribute is removed and the header simply stays sticky.
 *
 * A scroll the reader did not make with a wheel, a finger or the scroll keys (focus moving to an
 * element, a same-page link, a fragment) never reveals or hides the header (`programmatic`): the
 * browser placed the target below the sticky stack it knew, and sliding the header in on top of it
 * would hide it again (WCAG 2.4.11).
 */

export type ScrollChromeMode = 'local-nav' | 'compact' | null;
export type ScrollChromeState = 'top' | 'hidden' | 'revealed';

/** Every state, for tests and documentation. */
export const SCROLL_CHROME_STATES: readonly ScrollChromeState[] = ['top', 'hidden', 'revealed'];

/** Pixels of movement before anything reacts, so a jittery thumb does not make the chrome flicker. */
export const SCROLL_THRESHOLD = 8;
/** Local-nav mode: how far the reader scrolls up before the header comes back (spec LN-1b). */
export const REVEAL_AFTER = 48;

export interface ScrollTracker {
  state: ScrollChromeState;
  /** The scroll position the last counted movement ended at. */
  lastY: number;
  /** Pixels scrolled up since the last movement down. */
  upTravel: number;
}

/** The state to start in at `y` (a page opened mid-way, by a fragment or the back button, starts hidden). */
export function initialTracker(y: number, limit: number): ScrollTracker {
  return { state: y <= limit ? 'top' : 'hidden', lastY: y, upTravel: 0 };
}

/**
 * The next state after a scroll to `y`. `limit` is where the header's natural position ends (the
 * strips above it plus its own height): at or above it the chrome is in its place.
 */
export function nextScrollChrome(mode: Exclude<ScrollChromeMode, null>, previous: ScrollTracker, y: number, limit: number, options: { programmatic?: boolean } = {}): ScrollTracker {
  if (y <= limit) return { state: 'top', lastY: y, upTravel: 0 };
  const delta = y - previous.lastY;
  if (Math.abs(delta) <= SCROLL_THRESHOLD) return previous;
  if (options.programmatic) return { state: previous.state, lastY: y, upTravel: 0 };
  if (delta > 0) return { state: 'hidden', lastY: y, upTravel: 0 };
  const upTravel = previous.upTravel - delta;
  const revealAt = mode === 'local-nav' ? REVEAL_AFTER : SCROLL_THRESHOLD;
  return { state: previous.state === 'hidden' && upTravel < revealAt ? 'hidden' : 'revealed', lastY: y, upTravel };
}

/** Compact mode only: once scrolling stops, a revealed header is joined by the bottom bar again. */
export function idleScrollChrome(mode: ScrollChromeMode, previous: ScrollTracker): ScrollTracker {
  return mode === 'compact' && previous.state === 'revealed' ? { ...previous, state: 'top' } : previous;
}
