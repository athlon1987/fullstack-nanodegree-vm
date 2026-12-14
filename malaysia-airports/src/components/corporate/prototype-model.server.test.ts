import { describe, expect, it } from 'vitest';
import { AIRPORTS, getAirportContent } from '@/content';
import { getT } from '@/lib/i18n';
import { gapsHref } from '@/lib/nav/gaps-href.server';
import { airportsWithoutGapEntry, gapAirports, shopCoverage } from './prototype-model.server';

/**
 * Round 15 (spec 3.29, HO-5, CM-T5): About this prototype is the one home of every airport's gaps,
 * and of the shops directory's source coverage.
 */
describe('What we have not checked (#gaps, #gaps-{code})', () => {
  it('lists exactly the airports every Sources disclosure links to, KLIA with both of its notes', () => {
    const gaps = gapAirports('en');
    expect(gaps.map((airport) => airport.slug)).toEqual(['kul', 'pen', 'bki', 'kch', 'lgk', 'szb']);
    // gapsHref (S0) and this list agree: an airport with an entry is linked to it, every other to #gaps.
    for (const airport of AIRPORTS) {
      const listed = gaps.some((entry) => entry.slug === airport.slug);
      expect(gapsHref(airport.slug), airport.slug).toBe(listed ? `/about-this-prototype#gaps-${airport.slug}` : '/about-this-prototype#gaps');
    }
    const klia = gaps.find((airport) => airport.slug === 'kul')!;
    expect(klia.notes.map((note) => note.id)).toEqual(['kul-accessibility-gaps', 'kul-content-gaps']);
    expect(klia.notes.every((note) => note.sources.length > 0 && note.body.length > 0)).toBe(true);
    expect(airportsWithoutGapEntry(gaps.length)).toBe(AIRPORTS.length - 6);
  });

  it('names the ways to travel a transport page does not list: car rental at KLIA (AP-TR6), not at Penang', () => {
    const en = gapAirports('en');
    const klia = en.find((airport) => airport.slug === 'kul')!;
    expect(klia.missingWays).toContain('car rental');
    // KLIA has car parks, so a private car is not a gap (as the transport page decided).
    expect(klia.missingWays).not.toContain('private car');
    expect(klia.officialUrl).toMatch(/^https:\/\/[a-z.]*malaysiaairports\.com\.my\//);
    const penang = en.find((airport) => airport.slug === 'pen')!;
    expect(getAirportContent('pen')!.transport.some((option) => option.mode === 'car-rental')).toBe(true);
    expect(penang.missingWays).not.toContain('car rental');
    expect(gapAirports('ms').find((airport) => airport.slug === 'kul')!.missingWays).toContain('kereta sewa');
  });

  it('gives each note its provenance and the date it was checked, in both languages', () => {
    for (const lang of ['en', 'ms'] as const) {
      for (const airport of gapAirports(lang)) {
        for (const note of airport.notes) {
          expect(note.provenance, note.id).toBe('suggestion');
          expect(note.checked, note.id).toBeTruthy();
        }
      }
    }
  });
});

describe('Source coverage (moved from the shops page, AP-SD5)', () => {
  it('counts each detail of the KLIA directory, the one airport that offers Shops and food', () => {
    const coverage = shopCoverage('en', getT('en'));
    expect(coverage.map((item) => item.slug)).toEqual(['kul']);
    const [klia] = coverage;
    expect(klia.total).toBeGreaterThan(200);
    expect(klia.rows.map((row) => row.key)).toEqual(['location', 'hours', 'halal', 'price']);
    for (const row of klia.rows) expect(row.count).toBeLessThanOrEqual(klia.total);
    expect(klia.rows.find((row) => row.key === 'location')!.count).toBeGreaterThan(0);
  });
});
