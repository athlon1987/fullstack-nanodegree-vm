import { describe, expect, it } from 'vitest';
import { AIRPORTS } from '@/content';
import { en } from '@/lib/i18n/en';
import { ms } from '@/lib/i18n/ms';
import { AIRPORT_SECTION_IDS, sectionPath } from '@/components/shell/sections';
import { airportSections } from '@/components/shell/sections.server';
import { NEAR_KM, SECTION_COPY_KEY, SECTION_POINTS, airportAccess, airportsReadyFor, comingSoonImage, isRegionalPhoto, nearbyPhotos, officialLinkFor, promiseKey, readyItemsFor, stolLeadKey, type PageSection } from './coming-soon-model';
import { SECTION_DISPLAY_ORDER } from '@/lib/nav/site-tree';
import { airportsOffering } from '@/components/shell/sections.server';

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

  // Polish 0 (critique round 10, item 1): one window-seat photograph opened 221 of 269 pages.
  it('spread their photographs: none opens more than 10 % of the coming-soon pages', () => {
    const uses = new Map<string, number>();
    let pages = 0;
    for (const airport of AIRPORTS) {
      for (const section of PAGE_SECTIONS) {
        if (airportSections(airport.slug).includes(section)) continue;
        pages += 1;
        const id = comingSoonImage(airport.slug, section).id;
        uses.set(id, (uses.get(id) ?? 0) + 1);
      }
    }
    expect(pages).toBeGreaterThan(200);
    for (const [id, count] of uses) expect(count / pages, id).toBeLessThanOrEqual(0.1);
  });

  it('use a regional photograph only in its own region, and caption it as the region', () => {
    const regionOf = (region: string) => (region === 'peninsular' ? 'peninsular' : region === 'sarawak' ? 'sarawak' : 'sabah');
    for (const airport of AIRPORTS) {
      for (const section of PAGE_SECTIONS) {
        const image = comingSoonImage(airport.slug, section);
        if (!isRegionalPhoto(image)) continue;
        expect(image.region, `${airport.slug}/${section}`).toBe(regionOf(airport.region));
        expect(image.place, `${airport.slug}/${section}`).toBe('my');
      }
    }
    for (const dictionary of [en, ms]) expect(lookup(dictionary, 'comingSoonPages.photoNoteRegional')).toEqual(expect.stringContaining('{alt}'));
  });

  // Polish 1 (critique round 10): Melaka River at Kuala Terengganu, Kapit wharf at Bario, Danum
  // Valley at Labuan and the Niah Caves at Mulu.
  it('open on a photograph of a place near the airport (within 250 km), the two nearest taking turns', () => {
    const rad = (deg: number) => (deg * Math.PI) / 180;
    const km = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) =>
      6371 * 2 * Math.asin(Math.sqrt(Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2));
    for (const airport of AIRPORTS) {
      const shown = new Set<string>();
      for (const section of PAGE_SECTIONS) {
        if (airportSections(airport.slug).includes(section)) continue;
        const image = comingSoonImage(airport.slug, section);
        if (!isRegionalPhoto(image)) continue;
        shown.add(image.id);
        expect(image.at, image.id).toBeDefined();
        expect(km(airport.coordinates, image.at!), `${airport.slug}/${section}: ${image.id}`).toBeLessThanOrEqual(NEAR_KM);
      }
      expect(shown.size, airport.slug).toBeLessThanOrEqual(2);
      // Two near places and enough pages: both are used.
      if (nearbyPhotos(airport.slug).length === 2 && PAGE_SECTIONS.filter((section) => !airportSections(airport.slug).includes(section)).length >= 4) {
        expect(shown.size, airport.slug).toBe(2);
      }
    }
    expect(comingSoonImage('tgg', 'transport').id).not.toBe('melaka-river');
    expect(nearbyPhotos('bbn').map((image) => image.id).sort()).toEqual(['bario-morning-mist', 'bario-rice-fields']);
    expect(nearbyPhotos('mzv').map((image) => image.id)).not.toContain('niah-cave');
    expect(comingSoonImage('lbu', 'transport').region).toBeUndefined();
  });

  it('open shops and food at a STOLport on the place, never on a dish from elsewhere', () => {
    for (const airport of AIRPORTS.filter((entry) => entry.classification === 'stolport')) {
      if (airportSections(airport.slug).includes('shop-dine')) continue;
      expect(comingSoonImage(airport.slug, 'shop-dine').subject, airport.slug).not.toBe('food');
    }
    expect(comingSoonImage('bbn', 'shop-dine').id).toMatch(/^bario-/);
  });

  it('give a STOLport two promises of its own in every section, in both languages', () => {
    for (const dictionary of [en, ms]) {
      for (const section of PAGE_SECTIONS) {
        const copy = SECTION_COPY_KEY[section];
        for (const id of ['a', 'b']) {
          expect(lookup(dictionary, `comingSoonPages.stolPoints.${copy}.${id}.title`), `${copy}.${id}`).toEqual(expect.any(String));
          expect(lookup(dictionary, `comingSoonPages.stolPoints.${copy}.${id}.body`), `${copy}.${id}`).toEqual(expect.any(String));
        }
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
      // Round 11: "Ready now" is exactly the airport's sections (the transit page of an airport with a
      // content file is one of them; it was a separate "transit basics" item the section bar did not list).
      expect(items.map((item) => item.id), airport.slug).toEqual(airportSections(airport.slug));
      for (const item of items.slice(1)) expect(item.href).toBe(sectionPath(airport.slug, item.id));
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

// Round 15 (I2): the round-10 network pages (`section-hub.tsx`, its `HUBS` and copy) gave way to the
// national pickers (spec 3.12, B5): each lists the airports that offer its section, and says one
// sentence for the rest. `picker-values.test.ts` checks each tile's value.
describe('national pickers (round 15, replacing the round-10 network pages)', () => {
  it('list every airport either as offering the section or among "the other N airports", by content', () => {
    for (const section of SECTION_DISPLAY_ORDER) {
      const offering = airportsOffering(section);
      expect(offering.length, section).toBeGreaterThan(0);
      for (const slug of offering) expect(airportSections(slug), `${section} ${slug}`).toContain(section);
      const rest = AIRPORTS.filter((airport) => !offering.includes(airport.slug));
      expect(offering.length + rest.length, section).toBe(AIRPORTS.length);
    }
  });

  it('have their copy in both languages', () => {
    for (const dictionary of [en, ms]) {
      for (const field of ['choose', 'notYet.one', 'notYet.other']) expect(lookup(dictionary, `comingSoonPages.r15.picker.${field}`), field).toEqual(expect.any(String));
    }
  });
});

// Round 11 (page defects, item 3): Labuan (an island: the question is the ferry) and Mulu (reached by
// air and river) were promised "Bus, taxi, e-hailing, car rental".
describe('transport promises of island and remote airports (round 11)', () => {
  it('derives how each airport is reached from its setting and region', () => {
    for (const slug of ['lgk', 'lbu', 'pkg', 'rdn', 'tod', 'pen']) expect(airportAccess(slug), slug).toBe('island');
    expect(airportAccess('mzv')).toBe('remote');
    for (const slug of ['kul', 'iph', 'kch', 'sbw', 'bbn', 'kpi']) expect(airportAccess(slug), slug).toBe('road');
  });

  it('gives islands the ferry and Mulu air, river and road, and every other airport the usual promise', () => {
    expect(promiseKey('lbu', 'transport', false, 'a')).toBe('comingSoonPages.points.transport.island');
    expect(promiseKey('lgk', 'transport', false, 'a')).toBe('comingSoonPages.points.transport.island');
    expect(promiseKey('mzv', 'transport', false, 'a')).toBe('comingSoonPages.points.transport.remote');
    expect(promiseKey('pkg', 'transport', true, 'a')).toBe('comingSoonPages.stolPoints.transport.island');
    expect(stolLeadKey('pkg', 'transport')).toBe('comingSoonPages.points.transport.stolIsland');
    expect(promiseKey('bbn', 'transport', true, 'a')).toBe('comingSoonPages.stolPoints.transport.a');
    expect(stolLeadKey('bbn', 'transport')).toBe('comingSoonPages.points.transport.stol');
    expect(promiseKey('iph', 'transport', false, 'a')).toBe('comingSoonPages.points.transport.a');
    expect(promiseKey('lbu', 'transport', false, 'b')).toBe('comingSoonPages.points.transport.b');
    expect(promiseKey('lbu', 'parking', false, 'a')).toBe('comingSoonPages.points.parking.a');
  });

  it('has every promise in both languages, naming kinds of connection and no operator, time or fare', () => {
    for (const dictionary of [en, ms]) {
      for (const airport of AIRPORTS) {
        const stolport = airport.classification === 'stolport';
        for (const id of stolport ? (['a', 'b'] as const) : (['a', 'b', 'c', 'd'] as const)) {
          for (const field of ['title', 'body']) expect(lookup(dictionary, `${promiseKey(airport.slug, 'transport', stolport, id)}.${field}`), `${airport.slug} ${id}`).toEqual(expect.any(String));
        }
        if (stolport) expect(lookup(dictionary, stolLeadKey(airport.slug, 'transport')), airport.slug).toEqual(expect.any(String));
      }
      for (const key of ['points.transport.island.body', 'stolPoints.transport.island.body', 'points.transport.stolIsland']) {
        const text = lookup(dictionary, `comingSoonPages.${key}`) as string;
        expect(text, key).toMatch(dictionary === en ? /ferry/i : /feri/i);
        expect(text, key).not.toMatch(/\d|\bRM\b|\bbus\b|\bbas\b|taxi|teksi|e-hailing/i);
      }
      const remote = lookup(dictionary, 'comingSoonPages.points.transport.remote.body') as string;
      expect(remote).toMatch(dictionary === en ? /river/ : /sungai/);
      expect(remote).not.toMatch(/\d|\bRM\b|\bbus\b|\bbas\b|taxi|teksi|e-hailing/i);
    }
  });
});
