/**
 * Joins the words of a short value with no-break spaces, so a date ("26 February 2025",
 * "5 Dec 2026") is never split across two lines; the words around it still wrap normally. For the
 * call site, not the shared formatters in `src/lib/time` (polish X3: "Appointed 1 / August 2024").
 * Screen readers and find-in-page read a no-break space as a space.
 *
 * @example t('corporatePages.leadership.appointed', { date: noBreak(formatPartialDate(appointed, lang)) })
 */
export function noBreak(value: string): string {
  return value.replace(/ /g, ' ');
}
