/**
 * The typographic plate as a wordmark (round 14 polish F1): a place without a usable logo shows its
 * name set like a logo, one size and weight for every name, tight tracking, balanced over at most
 * three lines, never clipped or cut. The size is relative to the plate (CSS container units), so a
 * name wraps the same way in every tile at every width and sits in its plate the way a logo does.
 *
 * Only very long names step down one size, by this rule (`wordmarkStep`, tested on every name in
 * the directory): set in Inter 600 at the base size with the plate's tracking, wrapped greedily into
 * 92 % of the text width of the narrowest plate (the 138 px tile at 320 px, less its 8 px padding a
 * side), the name needs more than three lines or has a word wider than a line. The 8 % margin
 * covers San Francisco on Apple devices, which sets a little wider than Inter, and the browser's
 * balanced wrapping, which may break a line earlier than the greedy fill.
 *
 * A lot code the listing adds to tell two outlets of one brand apart ("Hard Rock Cafe (SAT-M-A16)")
 * is not part of the wordmark: the plate sets it small under the name (or under the mark), so the
 * full name is still on the plate.
 *
 * Server-side only in the app (it reads the Inter advance table, which no client bundle carries):
 * the directory's views carry the result (`OutletView.wordmark`), the lounge cards and the outlet
 * page call it while rendering on the server.
 */
import { INTER_600_ADVANCES } from './inter-advances';
import { wordmarkParts, type WordmarkStep } from './wordmark-parts';

export { wordmarkParts, type WordmarkStep };

/** The wordmark's geometry at the narrowest plate, in CSS px (the sizes scale with the plate). */
export const WORDMARK = {
  /** The narrowest directory plate: a tile at 320 px (two columns, 16 px gutters, 12 px gap). */
  plateWidth: 138,
  /** Inline padding of the plate's text (a side): 5.8 % of the plate's width. */
  padding: 8,
  /** Base size: 17 px at the narrowest plate (`type-title-sm`). */
  base: 17,
  /** One step down the type scale: 14 px. */
  small: 14,
  /** Letter spacing in em (tight, like a logotype). */
  tracking: -0.02,
  /** At most this many lines. */
  lines: 3,
  /** Share of the text width the rule fills (the rest is the margin for other fonts and balancing). */
  fill: 0.92,
} as const;

/** A character the table does not hold counts as wide as a capital W, so the rule errs towards the smaller size. */
const UNKNOWN_ADVANCE = 1000;

/** Width of `text` in Inter 600 at `size` px with the wordmark's tracking (kerning ignored: an upper bound). */
function width(text: string, size: number): number {
  let total = 0;
  for (const char of text) total += INTER_600_ADVANCES[char] ?? UNKNOWN_ADVANCE;
  return (total / 1000) * size + WORDMARK.tracking * size * [...text].length;
}

/**
 * Lines `text` needs at `size` px in `lineWidth` px, filled greedily word by word; `Infinity` when a
 * single word is wider than the line (it would have to be broken or clipped).
 */
export function wordmarkLines(text: string, size: number, lineWidth: number): number {
  let lines = 1;
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (width(word, size) > lineWidth) return Number.POSITIVE_INFINITY;
    const next = line ? `${line} ${word}` : word;
    if (width(next, size) <= lineWidth) line = next;
    else {
      lines += 1;
      line = word;
    }
  }
  return lines;
}

/** The usable line width of the narrowest plate, in px. */
export const WORDMARK_LINE = (WORDMARK.plateWidth - 2 * WORDMARK.padding) * WORDMARK.fill;

/** `base` for almost every name; `small` (one size down) when the name does not fit three lines at the base size. */
export function wordmarkStep(name: string): WordmarkStep {
  return wordmarkLines(wordmarkParts(name).mark, WORDMARK.base, WORDMARK_LINE) <= WORDMARK.lines ? 'base' : 'small';
}
