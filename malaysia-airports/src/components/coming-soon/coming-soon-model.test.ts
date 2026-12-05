import { describe, expect, it } from 'vitest';
import { AIRPORTS } from '@/content';
import { en } from '@/lib/i18n/en';
import { ms } from '@/lib/i18n/ms';
import { AIRPORT_SECTION_IDS, sectionPath } from '@/components/shell/sections';
import { airportSections } from '@/components/shell/sections.server';
import { SECTION_COPY_KEY, SECTION_POINTS, airportsReadyFor, comingSoonImage, officialLinkFor, readyItemsFor, type PageSection } from './coming-soon-model';
import { HUBS, hubAirports, type HubId } from './section-hub';

const PAGE_SECTIONS = AIRPORT_SECTION_IDS.filter((section): section is PageSection => section !== 'overview');
const lookup = (dictionary: object, key: string): unknown => key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], dictionary);

describe('coming-soon pages (round 10, client request 4)', () => {
  it('open on a photograph of the airport itself or of Malaysia, never of another airport', () => {
    for (const airport of AIRPORTS) {
      for (const section of PAGE_SECTIONS) {
        const image = comingSoonImage(airport.slug, section);
        expect([airport.slug, 'my'], `${airport.slug}/${section}`).toContain(image.place);
        // A Malaysia-wide photograph never shows a terminal, so it cannot pass for this airport's.
        if (image.place === 'my') expect(['terminal', 'airside', 'interior'], `${airport.slug}/${section}`).not.toContain(image.subject);
      }
    }
  });

  it('have the copy of every section in both languages', () => {
    for (const dictionary of [en, ms]) {
      for (const section of PAGE_SECTIONS) {
        const copy = SECTION_COPY_KEY[section];
        expect(lookup(dictionary, `comingSoonPages.titles.${copy}`), copy).toEqual(expect.stringContaining('{airport}'));
        expect(lookup(dictionary, `comingSoonPages.points.${copy}.stol`), copy).toEqual(expect.any(String));
        for (const point of SECTION_POINTS[section]) {
          expect(lookup(dictionary, `comingSoonPages.points.${copy}.${point.id}.title`), `${copy}.${point.id}`).toEqual(expect.any(String));
          expect(lookup(dictionary, `comingSoonPages.points.${copy}.${point.id}.body`), `${copy}.${point.id}`).toEqual(expect.any(String));
        }
      }
    }
  });

  it('list as ready only pages with content, and as elsewhere only airports where the section has content', () => {
    for (const airport of AIRPORTS) {
      const items = readyItemsFor(airport.slug);
      expect(items[0]?.id).toBe('overview');
      for (const item of items.slice(1)) {
        if (item.id === 'transit-basics') expect(item.href).toBe(sectionPath(airport.slug, 'transit'));
        else expect(airportSections(airport.slug), `${airport.slug} ${item.id}`).toContain(item.id);
      }
      for (const section of PAGE_SECTIONS) {
        for (const other of airportsReadyFor(section, airport.slug)) {
          expect(other.slug).not.toBe(airport.slug);
          expect(airportSections(other.slug)).toContain(section);
        }
      }
    }
  });

  it('link an airport page of the official website only where the source registry has one', () => {
    expect(officialLinkFor('kul')?.airportPage).toBe(true);
    expect(officialLinkFor('kch')?.airportPage).toBe(false);
  });
});

describe('network pages of sections (round 10)', () => {
  it('put every airport either in "ready" or in "coming soon", by content', () => {
    for (const hub of Object.keys(HUBS) as HubId[]) {
      const { ready, soon } = hubAirports(hub);
      expect(ready.length + soon.length, hub).toBe(AIRPORTS.length);
      for (const entry of ready) expect(entry.sections.every((section) => airportSections(entry.airport.slug).includes(section)), hub).toBe(true);
      for (const airport of soon) expect(HUBS[hub].sections.some((section) => airportSections(airport.slug).includes(section)), `${hub} ${airport.slug}`).toBe(false);
    }
  });

  it('have their copy in both languages', () => {
    for (const dictionary of [en, ms]) {
      for (const hub of Object.values(HUBS)) {
        for (const field of ['title', 'lead', 'metaDescription']) expect(lookup(dictionary, `comingSoonPages.hub.${hub.copy}.${field}`), `${hub.copy}.${field}`).toEqual(expect.any(String));
      }
    }
  });
});
