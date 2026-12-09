/**
 * One mark's credit line (round 14, spec 8.3), in either language:
 *   "{Brand}: trademark of {owner}. File:{title}, Wikimedia Commons ({file page}). Public domain
 *    in the United States ({tag}). Retrieved {date}. Trimmed and resized{, shown in one ink}."
 * A mark shipped as Commons' own PNG render (polish F1) says so first: "Rendered to PNG by
 * Wikimedia Commons, trimmed and resized{, shown in one ink}."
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

/** "Trimmed and resized{, shown in one ink}", after "Rendered to PNG by Wikimedia Commons, " for a Commons render. */
function changesOf(logo: LogoRecord, changes: (typeof STRINGS)[Lang]['changes']): string {
  const ours = logo.mono ? changes.oneInk : changes.resized;
  return logo.rendered ? `${changes.rendered[logo.rendered]}, ${ours.charAt(0).toLowerCase()}${ours.slice(1)}` : ours;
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
    changes: changesOf(logo, strings.changes),
  };
}

/**
 * The line's sentences end with a full stop after `{owner}` and `{title}`; an owner that ends in
 * one already ("Japan Airlines Co., Ltd.") would give two. One stop is kept.
 */
const fill = (template: string, values: LogoCreditValues) => interpolate(template, { ...values }).replace(/\.\.(?=\s|$)/g, '.');

/** The credit line as plain text (the link as its text). */
export function logoCreditLine(logo: LogoRecord, lang: Lang): string {
  return fill(STRINGS[lang].line, logoCreditValues(logo, lang));
}

/** The credit line around its link, for the credits page: `before`, the link (`link` to `url`), `after`. */
export interface LogoCreditParts {
  before: string;
  link: string;
  url: string;
  after: string;
}

export function logoCreditParts(logo: LogoRecord, lang: Lang): LogoCreditParts {
  const values = logoCreditValues(logo, lang);
  const [before, after = ''] = STRINGS[lang].line.split('{link}');
  return { before: fill(before, values), link: values.link, url: values.url, after: fill(after, values) };
}
