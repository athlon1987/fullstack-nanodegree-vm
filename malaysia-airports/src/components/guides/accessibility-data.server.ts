/** Server-only: the content the accessibility hub reuses from guides and the KLIA facilities. */
import { getAirport, getAirportContent, getGuide, getSource, localizeAirport, type Lang } from '@/content';
import { airportsWithSection } from '@/components/shell/sections.server';
import { guideStepView, type GuideStepView } from './guide-views.server';

export interface AccessibilityData {
  airlineSteps: GuideStepView[];
  airportSteps: GuideStepView[];
  otherFacilityAirports: { slug: string; name: string }[];
  /** True once KLIA has accessible toilets on its map or in its directory (D-11). */
  accessibleToiletsPublished: boolean;
  /** The official special assistance page, used while the toilets are not published. */
  specialAssistanceUrl: string;
}

/**
 * Round 15 (spec 3.27): the short assistance hub keeps the reduced-mobility guide's airline and
 * airport steps; the Butterfly Effect's steps, the Calm Rooms list and the KLIA accessibility gaps
 * live in the hidden-disabilities guide, on Facilities and on About this prototype (`#gaps-kul`).
 */
export function accessibilityData(lang: Lang): AccessibilityData {
  const mobility = getGuide('reduced-mobility');
  const steps = (guide: typeof mobility, ids: string[]) =>
    ids.map((id) => guideStepView(guide, id, lang)).filter((step): step is GuideStepView => Boolean(step));
  const klia = getAirportContent('kul');
  const accessibleToiletsPublished =
    (klia?.facilities ?? []).some((facility) => facility.category === 'accessible-toilet') ||
    (klia?.maps ?? []).some((map) => map.pois.some((poi) => poi.kind === 'accessible-toilet'));
  return {
    accessibleToiletsPublished,
    specialAssistanceUrl: getSource('mahb-special-assistance-klia-t1')?.url ?? 'https://www.malaysiaairports.com.my/',
    airlineSteps: steps(mobility, ['airline', 'meet-assist', 'tell-details']),
    airportSteps: steps(mobility, ['airport-page']),
    otherFacilityAirports: airportsWithSection('facilities')
      .filter((slug) => slug !== 'kul')
      .map((slug) => {
        const airport = getAirport(slug);
        return { slug, name: airport ? localizeAirport(airport, lang).shortName : slug.toUpperCase() };
      }),
  };
}
