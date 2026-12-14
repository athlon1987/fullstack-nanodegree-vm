import 'server-only';
import { AIRPORTS, airportsWithContent, formatAsOf, getAirportContent, localizeAirport, pick, resolveSources, type Lang, type Provenance, type Source } from '@/content';
import { TRANSPORT_MODE_LABELS } from '@/content/values';
import type { Translator } from '@/lib/i18n/translate';
import { airportsOffering } from '@/components/shell/sections.server';
import { coverage } from '@/components/commerce/commerce-view';
import { directoryViews } from '@/components/commerce/commerce-view.server';
import { PLANNER_MODES } from '@/components/transport/transport-logic';
import { officialSite } from '@/components/transport/transport-data.server';

/** One note of an airport's "What we have not checked" list. */
export interface GapNoteView {
  id: string;
  title: string;
  body: string;
  provenance: Provenance;
  checked?: string;
  sources: Source[];
}

/** An airport with its own entry in "What we have not checked" (`#gaps-{slug}`). */
export interface GapAirportView {
  slug: string;
  name: string;
  notes: GapNoteView[];
  /** Ways to travel the transport page does not list for the airport, lower-cased, in the planner's order. */
  missingWays: string[];
  /** The airport's most specific official page (for the ways line). */
  officialUrl: string;
}

/**
 * Round 15 (spec 3.29 item 5, HO-5, HO-7): the one home of every airport's gaps. An airport is listed
 * when it has content and at least one `coverage` note (the same rule as `gapsHref`, so every Sources
 * disclosure that links `#gaps-{slug}` finds its entry): its notes (KLIA's accessibility gaps included,
 * the paragraph that was copied on `/accessibility`), and the ways to travel its transport page does not
 * list (AP-TR6: car rental at KLIA moved here from the transport page's "Not covered here yet"; a
 * private car is left out where the airport has car parks, as that page did).
 */
export function gapAirports(lang: Lang): GapAirportView[] {
  return airportsWithContent().flatMap((slug) => {
    const content = getAirportContent(slug);
    if (!content?.hasContent) return [];
    const notes = content.guidesNotes.filter((note) => note.topic === 'coverage');
    if (notes.length === 0) return [];
    const present = new Set(content.transport.map((option) => option.mode));
    const missing = PLANNER_MODES.filter((mode) => !present.has(mode) && !(mode === 'private-car' && content.carParks.length > 0));
    return [
      {
        slug,
        name: localizeAirport(content.airport, lang).shortName,
        notes: notes.map((note) => ({
          id: note.id,
          title: pick(note.title, lang),
          body: pick(note.body, lang),
          provenance: note.provenance,
          ...(note.asOf ? { checked: formatAsOf(note.asOf, lang) } : {}),
          sources: resolveSources(note.sources),
        })),
        missingWays: content.transport.length > 0 ? missing.map((mode) => pick(TRANSPORT_MODE_LABELS[mode], lang).toLocaleLowerCase(lang === 'ms' ? 'ms-MY' : 'en-GB')) : [],
        officialUrl: officialSite(content),
      },
    ];
  });
}

/** How many airports have no entry of their own (the closing paragraph of `#gaps`). */
export function airportsWithoutGapEntry(listed: number): number {
  return AIRPORTS.length - listed;
}

export interface ShopCoverageView {
  slug: string;
  airport: string;
  total: number;
  rows: { key: 'location' | 'hours' | 'halal' | 'price'; count: number }[];
}

/**
 * Source coverage of the shops directory (moved from the shops page, spec 3.29 item 4, AP-SD5): for
 * each airport that offers Shops and food (KLIA today), how many outlets publish each detail.
 */
export function shopCoverage(lang: Lang, t: Translator): ShopCoverageView[] {
  return airportsOffering('shop-dine').flatMap((slug) => {
    const content = getAirportContent(slug);
    if (!content) return [];
    const stats = coverage(directoryViews(content, lang, t));
    if (stats.total === 0) return [];
    return [
      {
        slug,
        airport: localizeAirport(content.airport, lang).shortName,
        total: stats.total,
        rows: (['location', 'hours', 'halal', 'price'] as const).map((key) => ({ key, count: stats[key] })),
      },
    ];
  });
}
