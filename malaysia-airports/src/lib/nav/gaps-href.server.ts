import 'server-only';
import { getAirportContent } from '@/content';

/**
 * Round 15 (spec HO-4, HO-5, HO-T5): where "What we have not checked at {airport}" leads, for the
 * Sources and dates disclosure (`SourcesDisclosure airport={{ name, gapsHref: gapsHref(slug) }}`):
 * About this prototype `#gaps-{slug}` where that page lists the airport's own gaps (an airport with
 * content and at least one `coverage` note: 6 today), else `#gaps`, which closes with the rule for
 * every other airport. The same rule as About this prototype's list and the coming-soon pages.
 */
export function gapsHref(slug: string): string {
  const content = getAirportContent(slug);
  const listed = Boolean(content?.hasContent && content.guidesNotes.some((note) => note.topic === 'coverage'));
  return listed ? `/about-this-prototype#gaps-${slug}` : '/about-this-prototype#gaps';
}
