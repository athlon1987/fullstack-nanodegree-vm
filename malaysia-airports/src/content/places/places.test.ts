/**
 * Round 13, "Places" (docs/qa/fixes/round13.md): the place model is derived from the KLIA floor
 * plans, never copied. The counts are the plans' own (Malaysia Airports' pages read 2026-12-05,
 * `floor-plans.test.ts`); every place keeps its source and its published strings unchanged.
 */
import { describe, expect, it } from 'vitest';
import { getAirportContent, getSource } from '@/content';
import { findPlaces, getPlace, getPlaces, isPlaceOpenAt, placeCounts, placeFacts, placesNearGate, type Place } from './index';

const kul = getAirportContent('kul')!;
const places = getPlaces('kul');

function byGroup(list: readonly Place[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const place of list) counts[place.group] = (counts[place.group] ?? 0) + 1;
  return counts;
}

describe('place model', () => {
  it('holds every published place of both KLIA plans: drawn points with a precision and listed places', () => {
    const drawn = kul.maps.flatMap((map) => map.pois.filter((poi) => poi.precision));
    const listed = kul.maps.flatMap((map) => map.unplaced ?? []);
    expect(places).toHaveLength(drawn.length + listed.length);
    expect(places).toHaveLength(327);
    expect(places.filter((place) => place.drawn)).toHaveLength(293);
    expect(new Set(places.map((place) => place.id)).size).toBe(places.length);
  });

  it('counts places per terminal and group as the plans publish them (2026-12-05)', () => {
    expect(byGroup(places.filter((place) => place.terminal === 'T1'))).toEqual({ shop: 59, dine: 51, facility: 49, lounge: 3, transport: 11 });
    expect(byGroup(places.filter((place) => place.terminal === 'T2'))).toEqual({ shop: 55, dine: 43, facility: 41, lounge: 4, transport: 11 });
    // 208 shops and restaurants: the review's "110 and 98".
    expect(places.filter((place) => place.group === 'shop' || place.group === 'dine')).toHaveLength(208);
  });

  it('counts places per kind with the filters', () => {
    expect(placeCounts({ terminal: 'T2' })).toMatchObject({ pharmacy: 1, 'money-changer': 7, sim: 2, clinic: 2, 'prayer-room': 2, 'nursing-room': 2, dine: 43, shop: 55 });
    expect(placeCounts({ terminal: 'T1' })).toMatchObject({ 'money-changer': 11, sim: 5, clinic: 2, 'prayer-room': 2, 'nursing-room': 2, atm: 8, dine: 51, shop: 59 });
  });

  it('sources every place, and keeps the plan record’s provenance (Official for every listing record)', () => {
    const records = new Map(kul.maps.flatMap((map) => map.pois.map((poi) => [poi.id, poi] as const)));
    for (const place of places) {
      expect(place.sources.length, place.id).toBeGreaterThan(0);
      for (const id of place.sources) expect(getSource(id), `${place.id}: ${id}`).toBeDefined();
      expect(place.asOf, place.id).toBe('2026-12-05');
      if (place.sources.some((id) => id.endsWith('shop-dine-listing'))) expect(place.provenance, place.id).toBe('official');
      if (place.provenance === 'estimated') expect(records.get(place.id)?.provenance, place.id).toBe('estimated');
    }
    expect(places.filter((place) => place.provenance === 'official').length).toBeGreaterThan(300);
  });

  it('invents nothing: names, published strings, lots, hours and sides are the plan records unchanged', () => {
    const records = new Map(kul.maps.flatMap((map) => [...map.pois, ...(map.unplaced ?? [])].map((record) => [record.id, record] as const)));
    for (const place of places) {
      const record = records.get(place.id)!;
      expect(place.name, place.id).toEqual(record.name);
      expect(place.kind, place.id).toBe(record.kind);
      expect(place.asPublished, place.id).toEqual(record.asPublished);
      expect(place.lots, place.id).toEqual(record.lots ?? []);
      expect(place.hours, place.id).toEqual(record.hours);
      expect(place.side, place.id).toBe(record.side);
      if (record.location) expect(place.location, place.id).toEqual(record.location);
      // Halal is published only by a curated outlet merged into the place.
      if (place.halal) expect(kul.outlets.find((outlet) => outlet.mapPoint === place.id)?.halal, place.id).toBe(place.halal);
    }
  });

  it('links each place to the floor plan with its terminal and level, or to the plan list when it is not drawn', () => {
    expect(getPlace('caring-pharmacy-s2-3-a42')?.mapHref).toBe('/kul/map?t=T2&level=L3&poi=caring-pharmacy-s2-3-a42');
    expect(getPlace('plaza-premium-lounge-unplaced')?.mapHref).toBe('/kul/map?t=T1#map-unplaced-title');
    for (const place of places.filter((item) => item.drawn)) expect(place.mapHref, place.id).toMatch(/^\/kul\/map\?t=T[12]&level=[A-Z0-9]+&poi=/);
  });

  it('merges the curated outlets that name a listing record, with their halal status', () => {
    expect(places.filter((place) => place.outlet).map((place) => [place.id, place.outlet?.slug, place.halal])).toEqual([
      ['kapten-batik-sat-p-a10', 'kapten-batik', undefined],
      ['paul-le-cafe-sat-m-a17', 'paul-le-cafe', 'certified'],
    ]);
  });

  it('finds places in English and Malay, by name, kind, category, terminal and lot', () => {
    expect(findPlaces('pharmacy klia2')[0]?.name.en).toBe('Caring Pharmacy');
    expect(findPlaces('farmasi', { terminal: 'T2' })[0]?.id).toBe('caring-pharmacy-s2-3-a42');
    expect(findPlaces('pengurup wang', { terminal: 'T2' })).toHaveLength(7);
    expect(findPlaces('sim', { terminal: 'T2' }).map((place) => place.name.en)).toEqual(['Celcom', 'Maxis']);
    expect(findPlaces('starbucks', { terminal: 'T1', side: 'airside' }).length).toBeGreaterThan(0);
    expect(findPlaces('S2-3-A42')[0]?.id).toBe('caring-pharmacy-s2-3-a42');
    expect(findPlaces('surau').every((place) => place.kind === 'prayer-room')).toBe(true);
  });

  it('answers open now from published hours on the Kuala Lumpur clock, never for unknown hours', () => {
    const pharmacy = getPlace('caring-pharmacy-s2-3-a42')!;
    // 08:00 and 23:30 in Kuala Lumpur (UTC+8).
    expect(isPlaceOpenAt(pharmacy, '2026-12-06T08:00:00+08:00')).toBe(true);
    expect(isPlaceOpenAt(pharmacy, '2026-12-06T23:30:00+08:00')).toBe(false);
    const unknown = places.find((place) => !place.hours)!;
    expect(isPlaceOpenAt(unknown, '2026-12-06T12:00:00+08:00')).toBeUndefined();
    const open = findPlaces('', { openAt: '2026-12-06T23:30:00+08:00' });
    expect(open.every((place) => place.hours !== undefined)).toBe(true);
  });

  it('finds places near a gate from the published area, after security only', () => {
    const p16 = placesNearGate('kul', 'T2', 'P16');
    expect(p16.length).toBe(9);
    expect(p16.every((place) => place.gates.includes('P') && place.side !== 'landside')).toBe(true);
    expect(placesNearGate('kul', 'T1', 'C12').length).toBe(37);
    expect(placesNearGate('kul', 'T1', 'A3').every((place) => place.area?.id === 'g-cp-domestic')).toBe(true);
  });

  it('gives facts for an answer in both languages', () => {
    const facts = placeFacts('caring-pharmacy-s2-3-a42')!;
    expect(facts.hours).toEqual({ en: 'Daily, 07:00 to 23:00', ms: 'Setiap hari, 07:00 hingga 23:00' });
    expect(facts.side?.en).toBe('After security');
    expect(facts.where.en).toContain('S2-3-A42');
    expect(facts.source?.id).toBe('mahb-klia2-shop-dine-listing');
    expect(placeFacts('no-such-place')).toBeUndefined();
  });
});
