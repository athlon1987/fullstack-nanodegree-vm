import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AIRPORTS, getAirportContent } from '@/content';
import { offeredForContent, sectionsForContent, transferNotes } from '@/components/shell/sections';
import { airportSections, airportsOffering, offeredSectionMap, offeredSections } from '@/components/shell/sections.server';
import { hasDemoRoutes } from '@/lib/providers';
import { SECTION_DISPLAY_ORDER } from './site-tree';

/**
 * LN-T5 (spec 2.5, D-17): what each airport offers inside its own surfaces (hub grid, Sections
 * panel) and lists in the sitemap. Route availability (`sectionsForContent`) does not change, so
 * `legacy-redirects.test.ts` passes unchanged.
 */
describe('offeredSections (LN-T5)', () => {
  it('KUL 8, PEN 6, BKI 6, KCH 2, LGK 1, SZB 1, PKG 0', () => {
    expect(offeredSections('kul')).toEqual(['flights', 'map', 'facilities', 'shop-dine', 'lounges', 'transit', 'transport', 'parking']);
    // Penang: no shops, and no transfer fact (so no Transit).
    expect(offeredSections('pen')).toEqual(['flights', 'map', 'facilities', 'lounges', 'transport', 'parking']);
    // Kota Kinabalu: no map, no shops; Transit from its 3 immigration notes.
    expect(offeredSections('bki')).toEqual(['flights', 'facilities', 'lounges', 'transit', 'transport', 'parking']);
    expect(offeredSections('kch')).toEqual(['flights', 'transit']);
    expect(offeredSections('lgk')).toEqual(['flights']);
    expect(offeredSections('szb')).toEqual(['flights']);
    expect(offeredSections('pkg')).toEqual([]);
    expect(offeredSections('PEN')).toEqual(offeredSections('pen'));
    expect(offeredSections('zzz')).toEqual([]);
  });

  it('gives the other 15 board airports Flights only and the 18 others nothing', () => {
    const counts = AIRPORTS.map((airport) => offeredSections(airport.slug).length);
    expect(counts.filter((count) => count === 1)).toHaveLength(17); // LGK, SZB and 15 more
    expect(counts.filter((count) => count === 0)).toHaveLength(18);
    for (const airport of AIRPORTS) {
      const offered = offeredSections(airport.slug);
      if (offered.length === 1) expect(offered, airport.slug).toEqual(['flights']);
      expect(offered.includes('flights'), airport.slug).toBe(hasDemoRoutes(airport.slug));
    }
  });

  it('names the transfer facts behind Transit at BKI and KCH, and Transit only where one exists', () => {
    const notes = (slug: string) => transferNotes(getAirportContent(slug)?.guidesNotes ?? []).map((note) => note.id);
    expect(notes('bki').sort()).toEqual(['bki-domestic-departure-documents', 'bki-sabah-entry-slip', 'bki-sabah-immigration-arrival']);
    expect(notes('kch')).toEqual(['kch-domestic-departure-documents']);
    expect(notes('pen')).toEqual([]);
    expect(getAirportContent('kul')?.transport.filter((option) => option.mode === 'inter-terminal')).toHaveLength(3);
    expect(airportsOffering('transit')).toEqual(['kul', 'bki', 'kch']);
  });

  it('agrees with the notes the transit page renders', () => {
    // The page's simple view shows exactly `transferNotes(content.guidesNotes)`: either it calls the
    // helper, or it still spells out the same filter (round 14's page, until stream B adopts it).
    const page = readFileSync(join(process.cwd(), 'src/app/[lang]/[airport]/transit/page.tsx'), 'utf8');
    const samePredicate = /transferNotes\(content\.guidesNotes\)/.test(page) || page.includes("(note.topic === 'transit' || note.topic === 'immigration') && note.provenance !== 'suggestion'");
    expect(samePredicate).toBe(true);
    for (const airport of AIRPORTS) {
      const content = getAirportContent(airport.slug);
      if (!content) continue;
      const fact = content.transport.some((option) => option.mode === 'inter-terminal') || transferNotes(content.guidesNotes).length > 0;
      expect(offeredSections(airport.slug).includes('transit'), airport.slug).toBe(fact);
    }
  });

  it('is a subset of route availability, in display order, the same on the client map', () => {
    const map = offeredSectionMap();
    for (const airport of AIRPORTS) {
      const offered = offeredSections(airport.slug);
      expect(map[airport.slug]).toEqual(offered);
      for (const section of offered) expect(airportSections(airport.slug), `${airport.slug}/${section}`).toContain(section);
      expect(offered).toEqual(SECTION_DISPLAY_ORDER.filter((id) => offered.includes(id)));
    }
  });

  it('leaves route availability unchanged (sectionsForContent, round 11)', () => {
    expect(airportSections('kul')).toEqual(['overview', 'flights', 'map', 'facilities', 'transport', 'parking', 'shop-dine', 'lounges', 'transit']);
    expect(airportSections('pen')).toEqual(['overview', 'flights', 'map', 'facilities', 'transport', 'parking', 'lounges', 'transit']);
    expect(airportSections('bki')).toEqual(['overview', 'flights', 'facilities', 'transport', 'parking', 'lounges', 'transit']);
    for (const slug of ['kch', 'lgk', 'szb']) expect(airportSections(slug), slug).toEqual(['overview', 'flights', 'transit']);
    expect(airportSections('iph')).toEqual(['overview', 'flights']);
    expect(airportSections('pkg')).toEqual(['overview']);
  });

  it('counts a transport option with a published frequency or hours (Penang), and not one without any', () => {
    const base = { facilities: [], outlets: [], carParks: [], maps: [], guidesNotes: [] };
    const option = (extra: object) => ({ id: 'x', airport: 'zzz', mode: 'bus' as const, name: { en: 'x' }, destinations: [], boarding: [], provenance: 'official' as const, sources: ['s'], ...extra });
    expect(offeredForContent({ ...base, transport: [option({})] }, { hasFlights: false })).toEqual([]);
    expect(offeredForContent({ ...base, transport: [option({ frequencyMinutes: 30 })] }, { hasFlights: false })).toEqual(['transport']);
    expect(offeredForContent({ ...base, transport: [option({ destinations: [{ name: { en: 'x' }, durationMinutes: 28 }] })] }, { hasFlights: true })).toEqual(['flights', 'transport']);
    // A lone rest area offers Lounges; `hasContent` alone no longer offers Transit.
    const rest = { id: 'r', airport: 'zzz', terminal: 'MAIN', name: { en: 'r' }, category: 'rest', zone: 'airside', description: { en: 'r' }, provenance: 'official', sources: ['s'] };
    expect(offeredForContent({ ...base, transport: [], facilities: [rest as never] }, { hasFlights: false })).toEqual(['facilities', 'lounges']);
    expect(sectionsForContent({ ...base, transport: [], hasContent: true }, { hasFlights: false })).toContain('transit');
    expect(offeredForContent({ ...base, transport: [] }, { hasFlights: false })).not.toContain('transit');
  });
});
