import { getAirport } from '@/content/airports';
import type { Translator } from '@/lib/i18n/translate';
import { SECTION_NODE, airportName, nodeForPath, nodeLabel, siteNode, type SectionId } from '@/lib/nav/site-tree';
import { HUB_SECTIONS, isAirportSection } from './sections';

/** One step of the footer's breadcrumb. */
export interface TrailItem {
  label: string;
  /** Path without the locale. */
  href: string;
  /** The page being read (the last step, when the path itself is named). */
  current: boolean;
}

/** A section's one label (P11: the h1 of its page, its tile and its Sections entry). */
function sectionLabel(id: SectionId, t: Translator): string {
  return t(siteNode(SECTION_NODE[id]).labelKey);
}

/** The label of one path prefix, or `null` when the site tree does not name it. */
function labelFor(prefix: string, segments: readonly string[], t: Translator): string | null {
  const [first, second] = segments;
  const airport = getAirport(first);
  if (airport) {
    if (segments.length === 1) return airportName(airport.slug, t.lang);
    if (segments.length === 2) {
      if (second === 'meeting') return t('siteNav.labels.meeting');
      if (isAirportSection(second) && second !== 'overview') return sectionLabel(second, t);
    }
    // A flight, an outlet, a plan image: named by its own page, not by the tree.
    return null;
  }
  // A national picker (`/map`, `/transit`); `/flights` is the Find a flight page, named "Flights".
  const hub = segments.length === 1 ? HUB_SECTIONS[prefix] : undefined;
  if (hub && prefix !== '/flights') return sectionLabel(hub, t);
  const node = nodeForPath(prefix);
  return node ? nodeLabel(node, t, 'label') : null;
}

/**
 * Round 15 (spec 2.7, 3.1): the footer's breadcrumb, "Home › KLIA › Transport", from the path alone
 * and the site tree (no page passes anything). Every step the tree names is a link; the walk stops
 * at the first step it does not name (a flight, an outlet, a news article: their own page names
 * them), so the trail then ends with the parent ("Home › KLIA › Flights"). The page itself is the
 * last step, marked `current`, when the tree names it. The home page, and a path the tree does not
 * name at all (an unknown URL), have no trail: `[]`.
 *
 * @param pathname The path without the locale (`stripLocale`), query and fragment ignored.
 * @example footerTrail('/kul/transport', getT('en')).map((step) => step.label) // ['Home', 'KLIA', 'Transport']
 */
export function footerTrail(pathname: string, t: Translator): TrailItem[] {
  const path = pathname.split(/[?#]/)[0];
  const segments = path.split('/').filter(Boolean);
  if (segments.length === 0) return [];
  const trail: TrailItem[] = [{ label: nodeLabel('home', t, 'label'), href: '/', current: false }];
  for (let index = 0; index < segments.length; index += 1) {
    const prefix = `/${segments.slice(0, index + 1).join('/')}`;
    const label = labelFor(prefix, segments.slice(0, index + 1), t);
    if (label === null) break;
    trail.push({ label, href: prefix, current: index === segments.length - 1 });
  }
  return trail.length > 1 ? trail : [];
}
