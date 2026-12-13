import { describe, expect, it } from 'vitest';
import { AIRPORTS } from '@/content';
import { en } from '@/lib/i18n/en';
import { ms } from '@/lib/i18n/ms';
import { DEMO_AIRPORT_SLUGS } from '@/lib/providers/demo-routes';
import { JOURNEY_ACTIONS } from '@/components/home/journey-actions';
import {
  AIRPORT_SECTIONS,
  AIRPORT_SECTION_IDS,
  PRIMARY_NAV,
  hasSection,
  notPublishedPath,
  notPublishedRedirectPath,
  primaryNavHref,
  sameSectionPath,
  sectionHref,
  sectionPath,
} from './sections';
import { offeredSectionMap, sectionAvailability } from './sections.server';

const availability = sectionAvailability();
const offered = offeredSectionMap();

describe('sectionHref (A-07): a link named after a section never lands on the overview', () => {
  it('covers every airport and every section', () => {
    expect(AIRPORTS).toHaveLength(39);
    expect(AIRPORT_SECTION_IDS).toHaveLength(9);
    let checked = 0;
    for (const airport of AIRPORTS) {
      for (const section of AIRPORT_SECTION_IDS) {
        const href = sectionHref(section, { airport: airport.slug }, availability);
        if (section === 'overview') expect(href).toBe(`/${airport.slug}`);
        else if (hasSection(availability, airport.slug, section)) expect(href, `${airport.slug}/${section}`).toBe(sectionPath(airport.slug, section));
        // Round 10 (client request 4): the real URL, which answers with the coming-soon page.
        else expect(href, `${airport.slug}/${section}`).toBe(notPublishedPath(airport.slug, section));
        expect(href, `${airport.slug}/${section}`).toBe(sectionPath(airport.slug, section));
        if (section !== 'overview') expect(href, `${airport.slug}/${section}`).not.toBe(`/${airport.slug}`);
        checked += 1;
      }
    }
    expect(checked).toBe(39 * 9);
  });

  it('sends Subang parking to its coming-soon page, and a section with no airport to its network page (round 10)', () => {
    expect(hasSection(availability, 'szb', 'parking')).toBe(false);
    expect(sectionHref('parking', { airport: 'szb' }, availability)).toBe('/szb/parking');
    expect(sectionHref('flights', null, availability)).toBe('/flights');
    // Round 15 (spec 2.3, J1): Transit has its own national picker; before, links named Transit landed on Facilities.
    expect(sectionHref('transit', null, availability)).toBe('/transit');
    for (const item of PRIMARY_NAV) {
      if (item.section) expect(primaryNavHref(item, null, availability), item.id).not.toMatch(/^\/airports/);
    }
  });

  it('redirects the retired "not published" notice to the real URL (round 10)', () => {
    expect(notPublishedRedirectPath('szb', 'parking')).toBe('/szb/parking');
    expect(notPublishedRedirectPath('KUL', 'nothing')).toBe('/kul');
    expect(notPublishedRedirectPath('zzz', 'parking')).toBe('/airports');
    expect(notPublishedRedirectPath(null, null)).toBe('/airports');
  });

  it('keeps the primary navigation honest at every airport', () => {
    for (const airport of AIRPORTS) {
      for (const item of PRIMARY_NAV) {
        const href = primaryNavHref(item, { airport: airport.slug }, availability);
        if (item.section) expect(href, `${airport.slug} ${item.id}`).not.toBe(`/${airport.slug}`);
      }
    }
  });

  it('switching airport on a section page goes to the same section at the new airport, or to its hub (round 15, D-7)', () => {
    // Round 15 (spec 2.3, D-7): the same section where the new airport offers it, otherwise the
    // new airport's hub (round 10 sent a section the airport lacks to its coming-soon page, and
    // pages outside an airport stayed put). The offered map is the rule; the old availability is
    // accepted as a superset (see sameSectionPath).
    expect(sameSectionPath('/kul/parking', { airport: 'pen' }, offered)).toBe('/pen/parking');
    expect(sameSectionPath('/kul/parking', { airport: 'szb' }, offered)).toBe('/szb');
    expect(sameSectionPath('/parking', { airport: 'kch' }, offered)).toBe('/kch');
    expect(sameSectionPath('/guides', { airport: 'pen' }, offered)).toBe('/pen');
    expect(sameSectionPath('/kul/parking', { airport: 'pen' }, availability)).toBe('/pen/parking');
    expect(sameSectionPath('/kul/parking', { airport: 'zzz' }, offered)).toBeNull();
  });
});

describe('section glossary (A-21): one noun per section', () => {
  it('uses the same label in the section tabs, the primary navigation and the home tiles', () => {
    for (const dictionary of [en, ms]) {
      const label = (key: string): string => key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], dictionary) as string;
      const tabs = Object.fromEntries(AIRPORT_SECTIONS.map((section) => [section.id, label(section.labelKey)]));
      // Tiles: every quick action is titled with its section's tab label.
      for (const actions of Object.values(JOURNEY_ACTIONS)) {
        for (const action of actions) {
          expect(label(`home.actions.${action.copy}.title`), `${dictionary === en ? 'en' : 'ms'} ${action.copy}`).toBe(tabs[action.section]);
        }
      }
      // Primary navigation items that stand for one section use that section's label.
      for (const item of PRIMARY_NAV) {
        if (item.section && !item.fallbacks) expect(label(item.labelKey), item.id).toBe(tabs[item.section]);
      }
    }
  });

  /**
   * The h1 of each section page (the key its `PageHeader` reads) names the section with the same
   * noun as its tab: "Parking at {airport}" for "Parking". Titles in other packages' dictionaries
   * that still use a different noun are listed with their hand-off; delete an entry once that
   * package aligns its title, and the test then guards it too.
   */
  const PAGE_TITLE_KEYS: Record<Exclude<(typeof AIRPORT_SECTION_IDS)[number], 'overview'>, string> = {
    flights: 'flightPages.board.title',
    map: 'mapPages.title',
    facilities: 'nav.facilities',
    transport: 'transportPages.transport.title',
    parking: 'transportPages.parking.title',
    'shop-dine': 'nav.shopDine',
    lounges: 'nav.lounges',
    transit: 'guidePages.transit.title',
  };
  // Round 2: the flights, transport and transit titles now use their section noun, so every
  // section is guarded (the list of open hand-offs is empty).
  const AWAITING_HANDOFF: Partial<Record<keyof typeof PAGE_TITLE_KEYS, string>> = {};

  it('uses the tab noun in each section page title', () => {
    for (const dictionary of [en, ms]) {
      const label = (key: string): string => key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], dictionary) as string;
      for (const section of AIRPORT_SECTIONS) {
        if (section.id === 'overview' || AWAITING_HANDOFF[section.id]) continue;
        const noun = label(section.labelKey).toLowerCase();
        const title = label(PAGE_TITLE_KEYS[section.id]).toLowerCase();
        expect(title, `${dictionary === en ? 'en' : 'ms'} ${section.id}`).toContain(noun);
      }
    }
    // Every hand-off names a real section, so the list cannot hide a typo.
    for (const id of Object.keys(AWAITING_HANDOFF)) expect(Object.keys(PAGE_TITLE_KEYS)).toContain(id);
  });
});

describe('Malay wording (A-25)', () => {
  const strings = (node: unknown): string[] =>
    typeof node === 'string' ? [node] : node && typeof node === 'object' ? Object.values(node).flatMap(strings) : [];
  const shell = strings({ ...ms, conciergePage: undefined, flightPages: undefined, mapPages: undefined, transportPages: undefined, commercePages: undefined, guidePages: undefined, corporatePages: undefined, platformPages: undefined });

  // Round 4 (re-review 6.1.10, package ask), intended change: the Malay name is "Tanya Kami", not
  // the English word "Concierge" that most first-timers do not use.
  it('uses one Malay name for the concierge: "Tanya Kami"', () => {
    expect(shell.filter((value) => /konsierj|concierge/i.test(value))).toEqual([]);
    expect(ms.concierge.title).toBe('Tanya Kami');
    expect(ms.conciergePage.title).toBe('Tanya Kami');
    expect(strings(ms.conciergePage).filter((value) => /\bconcierge\b/i.test(value))).toEqual([]);
  });

  it('uses everyday terms: no "pelepasan" and no bare "Lounge"', () => {
    expect(shell.filter((value) => /pelepasan/i.test(value))).toEqual([]);
    expect(shell.filter((value) => /(^|[^(])\bLounge\b/.test(value))).toEqual([]);
  });
});

describe('the flights section stands in for the demo route table on the client (round 3, E-03)', () => {
  it('lists exactly the airports with a demonstration board', () => {
    const withFlights = AIRPORTS.filter((airport) => hasSection(availability, airport.slug, 'flights')).map((airport) => airport.slug);
    expect([...withFlights].sort()).toEqual([...DEMO_AIRPORT_SLUGS].sort());
    expect(withFlights).toHaveLength(21);
  });
});
