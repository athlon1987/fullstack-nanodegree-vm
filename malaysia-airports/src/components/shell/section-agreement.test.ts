import { describe, expect, it } from 'vitest';
import { AIRPORTS, airportsWithContent } from '@/content';
import { readyItemsFor } from '@/components/coming-soon/coming-soon-model';
import { airportDepthLabel } from '@/components/airport/airport-depth';
import { SECTION_DISPLAY_ORDER, networkSectionHref, sectionLinkHref } from '@/lib/nav/site-tree';
import { navData } from '@/lib/nav/site-tree.server';
import { AIRPORT_SECTION_IDS, hasSection, isComingSoon, sectionPath } from './sections';
import { airportSections, airportsWithSection, sectionAvailability } from './sections.server';

/**
 * Round 11 (page defects, item 4): Kuching's section bar marked Transit "coming soon" while its
 * coming-soon pages listed a Transit card under "Ready now", and /kch/transit was not a coming-soon
 * page. One rule (`airportSections`) now decides, for every airport, what the section bar, the
 * airport bar's "Sections" list and the overview cards (all `airportSections` or the client's
 * `sectionAvailability`), the navigation fallbacks and the "Ready now" list call ready.
 */
describe('section availability agrees everywhere (round 11)', () => {
  const availability = sectionAvailability();

  it('gives the client shell the same sections as the server, for all 39 airports', () => {
    expect(AIRPORTS).toHaveLength(39);
    for (const airport of AIRPORTS) expect(availability[airport.slug], airport.slug).toEqual(airportSections(airport.slug));
  });

  it('lists under "Ready now" exactly the sections the section bar shows as ready, and none it marks "coming soon"', () => {
    for (const airport of AIRPORTS) {
      const ready = readyItemsFor(airport.slug).map((item) => item.id);
      expect(ready, airport.slug).toEqual(airportSections(airport.slug));
      for (const section of AIRPORT_SECTION_IDS) {
        expect(isComingSoon(availability, airport.slug, section), `${airport.slug}/${section}`).toBe(!ready.includes(section));
        // A coming-soon page never lists itself as ready.
        expect(readyItemsFor(airport.slug, section).map((item) => item.id), `${airport.slug}/${section}`).not.toContain(section === 'overview' ? 'none' : section);
      }
    }
  });

  it('counts as ready the transit page of every airport with a content file (it is that page, not a coming-soon page)', () => {
    const transit = airportsWithSection('transit');
    for (const slug of airportsWithContent()) expect(transit, slug).toContain(slug);
    for (const slug of ['kch', 'lgk', 'szb', 'pen', 'bki']) expect(hasSection(availability, slug, 'transit'), slug).toBe(true);
    for (const slug of ['iph', 'bbn', 'lbu', 'mzv']) expect(isComingSoon(availability, slug, 'transit'), slug).toBe(true);
  });

  it('sends each navigation link to a section the airport offers, never to a coming-soon page (round 15 network rule, spec 2.2, LN-T6)', () => {
    // Round 15 (I2): PRIMARY_NAV is retired; the site tree's section links follow the offered sections
    // (a subset of the ready ones) and keep the network link elsewhere.
    const nav = navData();
    for (const airport of AIRPORTS) {
      for (const section of SECTION_DISPLAY_ORDER) {
        const href = sectionLinkHref(section, { nav, selection: { airport: airport.slug } });
        if (href.startsWith(`/${airport.slug}/`)) {
          expect(airportSections(airport.slug), `${airport.slug} ${section}`).toContain(section);
          expect(href).toBe(sectionPath(airport.slug, section));
        } else expect(href, `${airport.slug} ${section}`).toBe(networkSectionHref(section, nav));
      }
    }
  });

  it('keeps the transit basics out of the depth label: Kuching and Langkawi are still "board only"', () => {
    expect(airportDepthLabel(availability, 'kch')).toBe('flights');
    expect(airportDepthLabel(availability, 'lgk')).toBe('flights');
    expect(airportDepthLabel(availability, 'szb')).toBe('flights');
    expect(airportDepthLabel(availability, 'kul')).toBe('guide');
  });
});
