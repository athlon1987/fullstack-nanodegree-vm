/**
 * Round 15 (spec HO-4): helpers for a section page's one "Sources and dates" disclosure. Pure and
 * client-safe.
 */

/** A named item and the source ids that support it ("KLIA Ekspres" ← `erl-fares`, `soyacincau-…`). */
export interface SupportedItem {
  name: string;
  ids: readonly string[];
}

/**
 * What each source supports, by source id, for `SourcesDisclosure`'s `supports`: every item that
 * cites the source, each name once, in the order the page shows them.
 */
export function sourceSupports(items: readonly SupportedItem[]): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const item of items) {
    for (const id of item.ids) {
      const names = (out[id] ??= []);
      if (!names.includes(item.name)) names.push(item.name);
    }
  }
  return out;
}

/** Every distinct id the items cite, in order. */
export function citedIds(items: readonly SupportedItem[]): string[] {
  return [...new Set(items.flatMap((item) => item.ids))];
}
