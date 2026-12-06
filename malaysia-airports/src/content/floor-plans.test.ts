/**
 * Round 11, "Floor plans: data" (docs/qa/fixes/round11.md): the schematic floor plans of KLIA
 * Terminals 1 and 2 (registered) and of Penang, Langkawi, Kota Kinabalu and Kuching (candidates).
 * The counts below are what Malaysia Airports published on 2026-12-05; a later agent or the
 * verification can check them against the pages named in `src/content/floorplans/sources.ts`.
 */
import { describe, expect, it } from 'vitest';
import { getAirportContent, getSource } from '@/content';
import { shortestPath } from '@/lib/map';
import { FLOOR_PLAN_CANDIDATES } from './floorplans/candidates';
import { FLOOR_PLAN_SOURCES_KUL, FLOOR_PLAN_SOURCES_OTHERS } from './floorplans/sources';
import { insideMapShape, mapModelIssues, type MapModel } from './types';

const kul = getAirportContent('kul')!;
const t1 = kul.maps.find((map) => map.terminal === 'T1')!;
const t2 = kul.maps.find((map) => map.terminal === 'T2')!;

/** Drawn, published points (they carry a precision) by kind. */
function drawnByKind(map: MapModel): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const poi of map.pois) if (poi.precision) counts[poi.kind] = (counts[poi.kind] ?? 0) + 1;
  return counts;
}

/** Listed (published, not drawable) places by kind. */
function listedByKind(map: MapModel): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const item of map.unplaced ?? []) counts[item.kind] = (counts[item.kind] ?? 0) + 1;
  return counts;
}

const ALL_SOURCE_IDS = new Set([...FLOOR_PLAN_SOURCES_KUL, ...FLOOR_PLAN_SOURCES_OTHERS].map((source) => source.id));

describe('KLIA floor plans', () => {
  it('registers a floor plan for each KLIA terminal, with its basis line in both languages', () => {
    expect(kul.maps.map((map) => map.terminal)).toEqual(['T1', 'T2']);
    for (const map of [t1, t2]) {
      expect(map.schematic).toBe(true);
      expect(map.basis?.en).toMatch(/^Schematic, not to scale/);
      expect(map.basis?.ms).toMatch(/^Skematik, bukan mengikut skala/);
    }
  });

  it('draws Terminal 1 on its published levels, keeping the earlier levels and deep links', () => {
    expect(t1.levels.map((level) => level.id).sort()).toEqual(['GATES', 'L1', 'L2', 'L3', 'L4', 'L5', 'SATM']);
    const ids = new Set(t1.pois.map((poi) => poi.id));
    for (const id of ['l5-kerb', 'l5-prayer-room', 'l5-calm-room', 'l5-row-b', 'l3-toilets', 'l3-kerb', 'l3-atm', 'g-gates-c', 'g-gates-a', 'g-aerotrain-main']) {
      expect(ids.has(id), id).toBe(true);
    }
  });

  it('counts Terminal 1 places per category as published (2026-12-05)', () => {
    expect(drawnByKind(t1)).toEqual({
      assistance: 4, atm: 3, baggage: 3, 'calm-room': 1, 'car-rental': 5, clinic: 2, dine: 51, 'lost-property': 1, lounge: 2, 'money-changer': 11,
      other: 1, parking: 1, porter: 1, 'prayer-room': 1, rest: 4, shop: 59, shower: 1, sim: 5, smoking: 1, taxi: 3,
    });
    expect(listedByKind(t1)).toEqual({ atm: 5, 'car-rental': 2, lounge: 1, 'nursing-room': 2, 'prayer-room': 1, rest: 1, smoking: 1 });
    const outlets = t1.pois.filter((poi) => poi.sources?.includes('mahb-klia1-shop-dine-listing') && poi.precision);
    expect(outlets).toHaveLength(143);
  });

  it('counts Terminal 2 places per category as published (2026-12-05)', () => {
    expect(drawnByKind(t2)).toEqual({
      assistance: 4, atm: 2, baggage: 3, bus: 1, 'calm-room': 1, clinic: 2, dine: 43, 'lost-property': 1, lounge: 2, 'money-changer': 7, other: 1,
      pharmacy: 1, porter: 1, rest: 4, shop: 55, shower: 1, sim: 2, smoking: 1, taxi: 1,
    });
    expect(listedByKind(t2)).toEqual({ assistance: 1, 'car-rental': 9, charging: 2, hotel: 1, lounge: 1, 'nursing-room': 2, 'prayer-room': 2, shower: 3 });
    expect(t2.levels.map((level) => level.id)).toEqual(['L3A', 'L3', 'L2', 'L1A', 'L1']);
  });

  it('keeps every published detail with its source: lots, hours and location as published, brand names unchanged', () => {
    for (const map of [t1, t2]) {
      for (const poi of map.pois.filter((item) => item.precision)) {
        expect(poi.provenance, poi.id).not.toBe('demo');
        expect(poi.location?.en, poi.id).toBeTruthy();
        expect(poi.location?.ms, poi.id).toBeTruthy();
        for (const id of poi.sources ?? []) expect(getSource(id), `${poi.id} ${id}`).toBeDefined();
        if (poi.brand) expect(poi.kind === 'car-rental' || poi.sources?.some((id) => id.endsWith('shop-dine-listing')), poi.id).toBe(true);
        if (poi.lots) for (const lot of poi.lots) expect(poi.location?.en, poi.id).toContain(lot);
      }
    }
    const sAndCo = t1.pois.find((poi) => poi.id === 's-and-co-mtb-5-l22');
    expect(sAndCo).toMatchObject({ level: 'L5', zone: 'l5-hall', side: 'landside', lots: ['MTB-5-L22'], hours: { kind: 'daily', open: '03:00', close: '01:00' }, precision: 'zone' });
    expect(t1.pois.find((poi) => poi.id === 'starbucks-cpi-4-a03')).toMatchObject({ zone: 'g-cp-international', hours: { kind: '24h' }, side: 'airside' });
    expect(t2.pois.find((poi) => poi.id === 'caring-pharmacy-s2-3-a42')).toMatchObject({ kind: 'pharmacy', zone: 't2-l3-airside', hours: { kind: 'daily', open: '07:00', close: '23:00' } });
    // Listed under Terminal 1 by MAHB, but its lot is at klia2's gate K: drawn there, with a note.
    expect(t2.pois.find((poi) => poi.id === 'soxworld-s3-1a-a16')).toMatchObject({ zone: 't2-l1a-gate-k', note: { en: expect.stringMatching(/Terminal 1/) } });
  });

  it('stores the published zone and location verbatim, each containing its lot as the source gives it (round 12)', () => {
    const listed = [...t1.pois, ...(t1.unplaced ?? []), ...t2.pois, ...(t2.unplaced ?? [])].filter((place) => place.sources?.some((id) => id.endsWith('shop-dine-listing')));
    expect(listed.length).toBeGreaterThanOrEqual(274);
    for (const place of listed) {
      expect(place.asPublished, place.id).toBeDefined();
      const published = place.asPublished!;
      // Verbatim: never our paraphrase, no outer spaces, no HTML entities left.
      expect(published.location, place.id).toBe(published.location.trim());
      expect(published.location, place.id).not.toMatch(/&amp;|&#/);
      if (place.location) expect(published.location, place.id).not.toBe(place.location.en);
      const lots = place.lots ?? [];
      if (lots.length === 0) continue;
      // The first lot exactly as published ("MTB-5-L22"); a further lot either whole or in the
      // listing's short form after it ("SAT-P-A47, A48 & A49", "S1-1a-A07a & A07b").
      expect(published.location, place.id).toContain(lots[0]);
      for (const lot of lots.slice(1)) {
        const short = lot.slice(lot.lastIndexOf('-') + 1);
        expect(published.location.includes(lot) || new RegExp(`(^|[ ,&])${short}($|[ ,&(])`).test(published.location), `${place.id}: ${lot}`).toBe(true);
      }
    }
    // As Malaysia Airports publishes them (critique 11-1, issue 8; checked against the listing on 2026-12-05).
    const find = (id: string) => [...t1.pois, ...t2.pois].find((poi) => poi.id === id)?.asPublished;
    expect(find('s-and-co-mtb-5-l22')).toEqual({ zone: 'MTB LEVEL 5 - DEPARTURE LANDSIDE', location: 'MAIN TERMINAL BUILDING, MTB-5-L22' });
    expect(find('starbucks-cpi-4-a03')?.location).toContain('CPI-4-A03');
    expect(find('starbucks-cpi-4-a03')?.zone).toBe('CONTACT PIER INTERNATIONAL');
    // Facilities and transport keep the words of their own pages.
    expect(find('l5-calm-room')).toEqual({ location: 'Level 5, Main Terminal Building (behind Din by Din Tai Fung)' });
    expect(find('kul-t2-bus-services')).toEqual({ location: 'Transport Hub, Level 1, Gateway shopping mall at Terminal 2' });
  });

  it('places landmark points near what MAHB names, and says what the landmark is', () => {
    const calm = t1.pois.find((poi) => poi.id === 'l5-calm-room')!;
    const dinTaiFung = t1.pois.find((poi) => poi.id === 'din-tai-fung-mtb-5-l12')!;
    expect(calm).toMatchObject({ precision: 'landmark', landmark: { en: 'Din by Din Tai Fung' } });
    expect(Math.hypot(calm.x - dinTaiFung.x, calm.y - dinTaiFung.y)).toBeLessThan(60);
    const lostFound = t1.pois.find((poi) => poi.id === 'kul-t1-lost-and-found-centre')!;
    const foodGarden = t1.pois.find((poi) => poi.id === 'food-garden-mtb-2-l03')!;
    expect(lostFound.level).toBe('L2');
    expect(Math.hypot(lostFound.x - foodGarden.x, lostFound.y - foodGarden.y)).toBeLessThan(60);
  });

  it('leaves no two drawn points on top of each other', () => {
    for (const map of [t1, t2, ...FLOOR_PLAN_CANDIDATES]) {
      for (const level of map.levels) {
        const points = map.pois.filter((poi) => poi.level === level.id);
        for (let i = 0; i < points.length; i++) {
          for (let j = i + 1; j < points.length; j++) {
            expect(Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y), `${points[i].id} ${points[j].id}`).toBeGreaterThanOrEqual(20);
          }
        }
      }
    }
  });

  it('keeps the route planner working: earlier routes unchanged, new places reachable through the right checkpoints', () => {
    const route = (map: MapModel, from: string, to: string, accessibleOnly = false) => shortestPath(map, from, to, { accessibleOnly })?.nodes.map((node) => node.id) ?? [];
    expect(route(t1, 'l5-kerb', 'g-gates-c')).toEqual(expect.arrayContaining(['l5-screening-international', 'g-aerotrain-satellite']));
    expect(route(t1, 'l5-kerb', 'bvlgari-sat-p-a15')).toEqual(expect.arrayContaining(['l5-screening-international', 'g-aerotrain-main']));
    expect(route(t1, 'l5-kerb', 'hard-rock-cafe-sat-m-a16', true)).toContain('sm-lifts');
    const t2Route = route(t2, 'kul-t2-lost-and-found-office', 'taste-of-india-s7-1a-a05');
    expect(t2Route).toContain('t2-l3-security');
    expect(t2Route).not.toContain('t2-l2-arrival-checks');
  });
});

describe('floor-plan candidates (Penang, Langkawi, Kota Kinabalu, Kuching)', () => {
  // Round 11 (floor plans: interface): Penang's plan is registered (its map section is on);
  // Langkawi, Kota Kinabalu and Kuching stay candidates.
  it('validate against every map rule; only Penang is registered', () => {
    for (const map of FLOOR_PLAN_CANDIDATES) {
      expect(mapModelIssues(map, ALL_SOURCE_IDS), map.id).toEqual([]);
      if (map.airport === 'pen') expect(getAirportContent(map.airport)?.maps, map.id).toEqual([map]);
      else expect(getAirportContent(map.airport)?.maps ?? [], map.id).toHaveLength(0);
    }
  });

  it('count the published places per airport and category (2026-12-05)', () => {
    const byId = Object.fromEntries(FLOOR_PLAN_CANDIDATES.map((map) => [map.id, { drawn: drawnByKind(map), listed: listedByKind(map) }]));
    expect(byId['pen-floor-plan']).toEqual({
      drawn: { charging: 2, clinic: 1, 'nursing-room': 1, 'play-area': 1, 'prayer-room': 3, smoking: 2 },
      listed: { 'car-rental': 17, 'lost-property': 1, 'prayer-room': 1, shower: 1 },
    });
    expect(byId['lgk-floor-plan']).toEqual({ drawn: { charging: 2, 'nursing-room': 1, 'prayer-room': 2 }, listed: { 'car-rental': 21, 'lost-property': 1 } });
    expect(byId['bki-floor-plan']).toEqual({
      drawn: { 'car-rental': 12, charging: 2, clinic: 1, 'nursing-room': 1, 'prayer-room': 3, smoking: 1 },
      listed: { 'lost-property': 2, 'prayer-room': 1 },
    });
    expect(byId['kch-floor-plan']).toEqual({ drawn: { charging: 2, 'nursing-room': 3, 'prayer-room': 2 }, listed: { 'car-rental': 11, 'lost-property': 2, 'prayer-room': 2 } });
  });
});

describe('floor-plan validation rules', () => {
  const sample = t2;
  const shop = sample.pois.find((poi) => poi.id === 'caring-pharmacy-s2-3-a42')!;
  const withPoi = (patch: Partial<typeof shop>): MapModel => ({ ...sample, pois: sample.pois.map((poi) => (poi.id === shop.id ? { ...poi, ...patch } : poi)) });
  const refIds = { facility: new Set(kul.facilities.map((item) => item.id)), outlet: new Set(kul.outlets.map((item) => item.id)), transport: new Set(kul.transport.map((item) => item.id)), 'car-park': new Set(kul.carParks.map((item) => item.id)) };
  const messages = (map: MapModel) => mapModelIssues(map, new Set([...ALL_SOURCE_IDS, ...sample.sources]), refIds).map((issue) => issue.message);

  it('accepts the registered plans as they are', () => {
    expect(messages(t2)).toEqual([]);
  });

  it('rejects a point drawn outside its published area', () => {
    expect(messages(withPoi({ x: 990, y: 590 }))).toContain('Point lies outside its zone t2-l3-airside');
  });

  it('rejects a published point without sources, location or zone', () => {
    expect(messages(withPoi({ sources: undefined }))).toContain('A point with a precision needs sources');
    expect(messages(withPoi({ location: undefined }))).toContain('A point with a precision needs its published location');
    expect(messages(withPoi({ zone: undefined }))).toContain('A point with a precision needs a known zone');
    expect(messages(withPoi({ precision: 'landmark' }))).toContain('A landmark position needs the published landmark');
  });

  it('rejects published details on an illustrative point', () => {
    expect(messages(withPoi({ precision: undefined, provenance: 'demo' }))).toContain('Published details (hours, lots, location, category, side) belong to a point with a precision');
  });

  it('needs Malay for every generic label, not for brand names', () => {
    expect(messages(withPoi({ brand: undefined }))).toContain('A generic label needs a Malay name (or `brand: true` for a published brand name)');
    expect(messages(withPoi({ category: { en: 'Pharmacy' } }))).toContain('A category needs both languages');
  });

  it('checks listings: known level, unique id, both languages', () => {
    const listing = sample.unplaced![0];
    const map = { ...sample, unplaced: [...sample.unplaced!, { ...listing }, { ...listing, id: 'x-listing', level: 'L9', location: { en: 'Somewhere' } }] };
    const found = messages(map);
    expect(found).toContain('Duplicate id');
    expect(found).toContain('Unknown level L9');
    expect(found).toContain('A listing location needs both languages');
  });

  it('needs the basis line once any point is published, and known sources', () => {
    expect(messages({ ...sample, basis: undefined })).toContain('A floor plan needs its basis line (schematic, not to scale, based on ...)');
    expect(mapModelIssues(sample, new Set()).some((issue) => issue.message.startsWith('Unknown source id'))).toBe(true);
  });

  it('tests points against rectangles and polygons, edges included', () => {
    expect(insideMapShape({ type: 'rect', x: 0, y: 0, width: 10, height: 10 }, 10, 10)).toBe(true);
    expect(insideMapShape({ type: 'polygon', points: [[500, 20], [800, 150], [500, 280], [200, 150]] }, 500, 150)).toBe(true);
    expect(insideMapShape({ type: 'polygon', points: [[500, 20], [800, 150], [500, 280], [200, 150]] }, 210, 40)).toBe(false);
    expect(insideMapShape({ type: 'polygon', points: [[0, 0], [10, 0], [10, 10]] }, 5, 0)).toBe(true);
  });
});
