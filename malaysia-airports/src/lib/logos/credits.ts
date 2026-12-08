/**
 * One mark's credit line (round 14, spec 8.3), in either language:
 *   "{Brand}: trademark of {owner}. File:{title}, Wikimedia Commons ({file page}). Public domain
 *    in the United States ({tag}). Retrieved {date}. Trimmed and resized{, shown in one ink}."
 * The wording lives in `creditsPages.logos` (src/lib/i18n/features/credits.ts); this module fills
 * it from a manifest record. The credits page renders `{link}` as a link to `commonsUrl`.
 */
import type { Lang } from '@/content/types';
import type { LogoRecord } from '@/content/logos';
import { creditsPagesEn, creditsPagesMs } from '@/lib/i18n/features/credits';
import { interpolate } from '@/lib/i18n/translate';
import { formatDate } from '@/lib/time';

const STRINGS = { en: creditsPagesEn.logos, ms: creditsPagesMs.logos } as const;

/** The values that fill a mark's credit line. `link` is the link text; its target is `url`. */
export interface LogoCreditValues {
  brand: string;
  owner: string;
  title: string;
  link: string;
  url: string;
  tag: string;
  date: string;
  changes: string;
}

export function logoCreditValues(logo: LogoRecord, lang: Lang): LogoCreditValues {
  const strings = STRINGS[lang];
  return {
    brand: logo.brand,
    owner: logo.owner,
    title: logo.commonsTitle,
    link: strings.linkText,
    url: logo.commonsUrl,
    tag: logo.licence,
    // Midday in Kuala Lumpur, so the date is the same in every time zone that reads it.
    date: formatDate(`${logo.retrieved}T04:00:00Z`, lang, 'long'),
    changes: logo.mono ? strings.changes.oneInk : strings.changes.resized,
  };
}

/** The credit line as plain text (the link as its text). */
export function logoCreditLine(logo: LogoRecord, lang: Lang): string {
  const values = logoCreditValues(logo, lang);
  return interpolate(STRINGS[lang].line, { ...values });
}
