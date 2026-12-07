import { Fragment, type ReactNode } from 'react';

/** A number range ("2-7", "4–12", "07:05–08:00") or a hyphenated model number ("737-800"). */
const RANGE_SOURCE = String.raw`\d+(?::\d+)?\s?[-–]\s?\d+(?::\d+)?`;
const RANGE = new RegExp(`(${RANGE_SOURCE})`);
/** The same range with the word before it ("counters 2-7"), when there is one. */
const RANGE_WITH_WORD = new RegExp(String.raw`((?:\S+\s)?${RANGE_SOURCE})`);

/**
 * Text with every number range kept on one line (round 6, review-3 9.1 item 8: "kaunter 2- / 7"
 * broke inside the range on the flight summary at 125% text). The range keeps its own characters,
 * so screen readers read it as before.
 *
 * With `withWord`, the word before the range stays with it too (review, December 2026: the
 * flight summary on a 390 px phone ended its first line on "counters" and began the next on
 * "2-7"). The text itself is unchanged: the space stays an ordinary space.
 */
export function keepRanges(text: string, { withWord = false }: { withWord?: boolean } = {}): ReactNode {
  const parts = text.split(withWord ? RANGE_WITH_WORD : RANGE);
  if (parts.length === 1) return text;
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}
