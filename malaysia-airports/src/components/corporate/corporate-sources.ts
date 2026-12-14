/**
 * Round 15 (HO-4): building the groups of a corporate page's one Sources and dates disclosure, so
 * each source names the facts it supports. Server only (it works on resolved sources).
 */
import type { Source } from '@/content/types';
import type { SourcesGroup } from '@/components/common/sources-disclosure';

/** Something a page shows, with the sources behind it. */
export interface Sourced {
  /** What the source supports, in the page's words ("Owner", "KLIA Terminal 1 from the air"). */
  label: string;
  sources: readonly Source[];
}

/** One group of the disclosure: the sources of `items`, each naming the items it supports. */
export function sourcesGroup(heading: string | undefined, items: readonly Sourced[]): SourcesGroup {
  const supports: Record<string, string[]> = {};
  const sources: Source[] = [];
  for (const item of items) {
    for (const source of item.sources) {
      if (!supports[source.id]) {
        supports[source.id] = [];
        sources.push(source);
      }
      if (!supports[source.id].includes(item.label)) supports[source.id].push(item.label);
    }
  }
  return { heading, sources, supports };
}
