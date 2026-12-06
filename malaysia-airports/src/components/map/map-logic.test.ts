import { describe, expect, it } from 'vitest';
import { getAirportContent } from '@/content';
import { shortestPath } from '@/lib/map';
import { filterFacilities, isAccessibilityFacility, parseFacilityFilters, writeFacilityFilters, type FacilityView } from '@/components/facilities/facility-view';
import {
  applyQueryPatch,
  buildRouteSteps,
  clampView,
  filterCounts,
  filterForKind,
  FOCUS_PAD,
  FOCUS_ZOOM_CAP,
  fitView,
  levelBounds,
  gatePlaceId,
  CHECKPOINT_KINDS,
  parseMapQuery,
  passesFilters,
  placeLabels,
  placeOptionLabels,
  placePosition,
  routeMinutes,
  routingModel,
  scoreMatch,
  searchText,
  shortName,
  sideFor,
  splitLevelName,
  viewBoxFor,
  zoomAround,
  baseScale,
  segmentHitsBox,
  declutterMarkers,
  kindPriority,
  labelAllowed,
  LABEL_ZOOM,
  MAP_FILTERS,
  MAX_ZOOM,
  MIN_ZOOM,
  pinchFrame,
  pinchView,
  sortForList,
  toneFor,
  distanceToBox,
  doorways,
  freeArea,
  gateFrontages,
  levelHome,
  markerSizes,
  planLayout,
  SPARSE_LEVEL,
  type FrameSize,
  type MapFilterId,
} from './map-logic';
import { buildMapView, facilityViews, officialPages } from './map-view.server';

const kul = getAirportContent('kul');
if (!kul) throw new Error('KUL content missing');
const view = buildMapView(kul.maps[0], kul, 'en');
const model = routingModel(view);
const context = {
  placeByNode: new Map(view.pois.map((poi) => [poi.node, poi.name])),
  levelOrder: new Map(view.levels.map((level) => [level.id, level.order])),
  edgeNotes: view.edgeNotes,
};

describe('map view', () => {
  it('orders levels highest first and splits their names', () => {
    // Round 11 floor plan: MAHB's published Levels 4 and 2 and the satellite mezzanine join the earlier four.
    expect(view.levels.map((level) => level.id)).toEqual(['L5', 'L4', 'SATM', 'GATES', 'L3', 'L2', 'L1']);
    expect(splitLevelName('Level 5: departures')).toEqual({ label: 'Level 5', hint: 'departures' });
    expect(view.levels[0]).toMatchObject({ label: 'Level 5', hint: 'departures' });
  });

  it('localises points and keeps provenance', () => {
    const prayer = view.pois.find((poi) => poi.id === 'l5-prayer-room');
    expect(prayer?.short).toBe('Prayer room');
    expect(prayer?.provenance).toBe('demo');
    expect(prayer?.facility?.provenance).toBe('official');
    const ms = buildMapView(kul.maps[0], kul, 'ms');
    expect(ms.pois.find((poi) => poi.id === 'l5-prayer-room')?.name).toBe('Surau (kedudukan ilustrasi)');
  });

  it('classifies sides of security', () => {
    expect(sideFor('security', 'airside')).toBe('checkpoint');
    expect(sideFor('lounge', 'pier', 'airside')).toBe('airside');
    expect(sideFor('toilet', 'landside')).toBe('landside');
    expect(sideFor('bus', 'transport')).toBe('landside');
    expect(sideFor('other', undefined)).toBe('unknown');
    expect(view.pois.find((poi) => poi.id === 'g-gates-c')?.side).toBe('airside');
  });

  it('points visitors to the official map page', () => {
    expect(officialPages(kul).map?.url).toContain('/klia1/map');
    const pen = getAirportContent('pen');
    expect(pen && officialPages(pen).airport).toContain('/penang');
  });
});

describe('filters and search', () => {
  it('maps every kind to a filter, with a catch-all', () => {
    expect(filterForKind('gate')).toBe('gates');
    expect(filterForKind('hotel')).toBe('lounges');
    expect(filterForKind('aerotrain' as never)).toBe('other');
    const counts = filterCounts(view.pois);
    expect(counts.gates).toBe(5);
    // Round 11 floor plan: the 51 restaurants and cafes MAHB lists for Terminal 1 are on the map.
    expect(counts.food).toBe(51);
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(view.pois.length);
  });

  it('passes everything when no filter is active', () => {
    expect(passesFilters({ filter: 'gates' }, [])).toBe(true);
    expect(passesFilters({ filter: 'gates' }, ['prayer'])).toBe(false);
  });

  it('matches names, types and everyday words', () => {
    const haystack = (id: string) => {
      const poi = view.pois.find((item) => item.id === id);
      return poi ? searchText([poi.name, poi.kindLabel, poi.zoneName]) : '';
    };
    expect(scoreMatch('gate c', 'Gates C (Satellite Building)', haystack('g-gates-c'))).toBeGreaterThan(0);
    expect(scoreMatch('surau', 'Prayer room (illustrative position)', haystack('l5-prayer-room'))).toBeGreaterThan(0);
    expect(scoreMatch('loo', 'Toilets (illustrative position)', haystack('l5-toilets'))).toBeGreaterThan(0);
    expect(scoreMatch('aerotrain', 'Gates A (domestic)', haystack('g-gates-a'))).toBe(0);
    expect(scoreMatch('   ', 'x', 'x')).toBe(0);
  });
});

describe('routes and steps', () => {
  it('writes steps for kerb to C gates, with the Aerotrain ride and its note', () => {
    const path = shortestPath(model, 'l5-kerb', 'g-gates-c');
    expect(path).not.toBeNull();
    if (!path) return;
    const steps = buildRouteSteps(path, context);
    expect(steps[0]).toMatchObject({ kind: 'start', place: 'Departures drop-off' });
    expect(steps.at(-1)).toMatchObject({ kind: 'arrive', place: 'Gates C (Satellite Building)' });
    const ride = steps.find((step) => step.kind === 'ride');
    expect(ride).toMatchObject({ conveyance: 'train', place: 'Aerotrain station (Satellite Building)' });
    expect(ride?.note).toMatch(/three minutes/);
    expect(steps.some((step) => step.kind === 'through' && step.toLevel === 'GATES')).toBe(true);
    const minutes = routeMinutes(path);
    expect(minutes.reduced).toBeGreaterThan(minutes.standard);
    expect(minutes.standard).toBe(path.minutes);
  });

  it('merges a lift run into one level change and avoids escalators when step-free', () => {
    const fastest = shortestPath(model, 'l5-row-b', 'l3-toilets');
    const stepFree = shortestPath(model, 'l5-row-b', 'l3-toilets', { accessibleOnly: true });
    expect(fastest?.accessible).toBe(false);
    expect(stepFree?.accessible).toBe(true);
    if (!stepFree) return;
    const steps = buildRouteSteps(stepFree, context);
    const change = steps.find((step) => step.kind === 'change-level');
    expect(change).toMatchObject({ conveyance: 'lift', direction: 'down', toLevel: 'L3' });
    const lifts = buildRouteSteps(shortestPath(model, 'l5-lifts', 'l1-bus-terminal', { accessibleOnly: true })!, context);
    expect(lifts.filter((step) => step.kind === 'change-level')).toHaveLength(1);
    expect(lifts.find((step) => step.kind === 'change-level')?.toLevel).toBe('L1');
  });

  it('names an unnamed escalator approach', () => {
    const path = shortestPath(model, 'l5-row-b', 'l3-toilets');
    if (!path) throw new Error('no path');
    const steps = buildRouteSteps(path, context);
    expect(steps.some((step) => step.kind === 'change-level' && step.conveyance === 'escalator')).toBe(true);
  });
});

describe('view maths', () => {
  const bounds = levelBounds(view, 'L5');

  it('fits a level and keeps the view inside it', () => {
    expect(bounds.minX).toBeLessThan(100);
    const fit = fitView(bounds);
    expect(fit.k).toBe(1);
    // Round 11 (floor plans): up to 8 times the first view, so 36 map units between two shops
    // are wide enough for both their names on a phone.
    expect(clampView({ k: 99, cx: -500, cy: 9999 }, bounds)).toEqual({ k: 8, cx: bounds.minX, cy: bounds.maxY });
  });

  // Polish 0 (critique 11-0, blocker 2): the first view frames the level's places (their box plus
  // 15 %), on a phone and on a wide frame alike, at least the whole drawing's scale and at most
  // FOCUS_ZOOM_CAP times it (was: at most "cover" on a wide frame, which left sparse levels as
  // empty halls with their places at one wall).
  it('frames the places, their box plus 15 %, on a tall phone frame and on a wide one', () => {
    const phone = { width: 356, height: 285 };
    const wide = { width: 800, height: 420 };
    const width = bounds.maxX - bounds.minX;
    const height = bounds.maxY - bounds.minY;
    const contain = (frame: { width: number; height: number }) => Math.min(frame.width / width, frame.height / height);
    expect(baseScale(bounds, phone)).toBeGreaterThan(contain(phone));
    expect(baseScale(bounds, wide)).toBeGreaterThanOrEqual(contain(wide));
    expect(baseScale(bounds, wide)).toBeLessThanOrEqual(contain(wide) * FOCUS_ZOOM_CAP);
    const focus = bounds.focus!;
    const fitted = Math.min(wide.width / ((focus.maxX - focus.minX) * FOCUS_PAD), wide.height / ((focus.maxY - focus.minY) * FOCUS_PAD));
    expect(baseScale(bounds, wide)).toBeCloseTo(Math.max(contain(wide), fitted), 6);
    // Every place of the level stays inside the first phone view.
    const box = viewBoxFor(fitView(bounds, phone), bounds, phone);
    for (const poi of view.pois.filter((item) => item.level === 'L5')) {
      expect(poi.x).toBeGreaterThanOrEqual(box.x);
      expect(poi.x).toBeLessThanOrEqual(box.x + box.width);
      expect(poi.y).toBeGreaterThanOrEqual(box.y);
      expect(poi.y).toBeLessThanOrEqual(box.y + box.height);
    }
  });

  it('keeps labels off the route, except the route\'s own ends when nothing else is free', () => {
    expect(segmentHitsBox([0, 0, 100, 100], { x1: 40, y1: 40, x2: 60, y2: 60 })).toBe(true);
    expect(segmentHitsBox([0, 0, 100, 0], { x1: 40, y1: 10, x2: 60, y2: 20 })).toBe(false);
    const frame = { width: 400, height: 300 };
    // A horizontal route through the right of the marker: the label goes to another side.
    const candidate = { id: 'a', x: 200, y: 150, text: 'Rows F and G', priority: 5 };
    const route = [[205, 150, 380, 150]] as const;
    const placed = placeLabels([candidate], frame, { radius: 12, segments: route });
    expect(placed.get('a')).not.toBe('right');
    // Boxed in by the route on every side: a plain label is dropped, an end of the route is not.
    const all = [[0, 150, 400, 150], [200, 0, 200, 300], [0, 120, 400, 120], [0, 180, 400, 180]] as const;
    expect(placeLabels([candidate], frame, { radius: 12, segments: all }).has('a')).toBe(false);
    expect(placeLabels([{ ...candidate, priority: 90 }], frame, { radius: 12, segments: all }).has('a')).toBe(true);
  });

  it('zooms around an anchor without moving it', () => {
    const frame = { width: 800, height: 500 };
    const start = fitView(bounds);
    const anchor = { x: 300, y: 300 };
    const next = zoomAround(start, 2, anchor, bounds);
    const before = viewBoxFor(start, bounds, frame);
    const after = viewBoxFor(next, bounds, frame);
    const screen = (box: typeof before) => ((anchor.x - box.x) * box.scale).toFixed(3);
    expect(screen(after)).toBe(screen(before));
  });

  it('places labels without overlaps and inside the frame', () => {
    const placed = placeLabels(
      [
        { id: 'a', x: 100, y: 100, text: 'Gates A', priority: 9 },
        { id: 'b', x: 130, y: 100, text: 'Gates B', priority: 5 },
        { id: 'c', x: 790, y: 100, text: 'Edge', priority: 1 },
      ],
      { width: 800, height: 400 },
      { radius: 15 },
    );
    expect(placed.get('a')).toBeDefined();
    expect(placed.get('c')).toBe('left');
  });
});

describe('deep links', () => {
  it('parses and writes the query', () => {
    const query = parseMapQuery(new URLSearchParams('level=L3&poi=l3-atm&from=a&to=b&sf=1&cat=gates,nope,gates'));
    expect(query).toEqual({ terminal: undefined, level: 'L3', poi: 'l3-atm', from: 'a', to: 'b', stepFree: true, filters: ['gates'] });
    expect(applyQueryPatch('?poi=x&t=T1', { poi: null, level: 'L5' })).toBe('?t=T1&level=L5');
    expect(applyQueryPatch('?poi=x', { poi: null })).toBe('');
    expect(shortName('Gates A (domestic)')).toBe('Gates A');
  });
});

describe('facilities directory', () => {
  const items: FacilityView[] = facilityViews(kul, 'en');

  it('builds views with map links and groups by category order', () => {
    const calm = items.find((item) => item.id === 'kul-t1-calm-room');
    expect(calm?.mapHref).toBe('/kul/map?t=T1&poi=l5-calm-room');
    expect(calm?.levelName).toBeDefined();
    expect(items[0].category).toBe('prayer-room');
  });

  it('filters by category, terminal, area and accessibility', () => {
    expect(filterFacilities(items, { categories: ['lounge'], accessible: false }).every((item) => item.category === 'lounge')).toBe(true);
    expect(filterFacilities(items, { categories: [], terminal: 'T2', accessible: false }).every((item) => item.terminal === 'T2')).toBe(true);
    const airside = filterFacilities(items, { categories: [], area: 'airside', accessible: false });
    expect(airside.length).toBeGreaterThan(0);
    expect(airside.every((item) => item.zone === 'airside' || item.zone === 'both')).toBe(true);
    const access = filterFacilities(items, { categories: [], accessible: true });
    expect(access.every(isAccessibilityFacility)).toBe(true);
    expect(access.some((item) => item.category === 'calm-room')).toBe(true);
  });

  it('round-trips filters through the URL', () => {
    const known = { categories: ['lounge', 'calm-room'] as const, terminals: ['T1', 'T2'] as const };
    const filters = parseFacilityFilters(new URLSearchParams('cat=lounge,bogus&t=T2&area=airside&access=1&x=1'), { categories: [...known.categories], terminals: [...known.terminals] });
    expect(filters).toEqual({ categories: ['lounge'], terminal: 'T2', area: 'airside', accessible: true });
    expect(writeFacilityFilters(new URLSearchParams('x=1'), filters).toString()).toBe('x=1&cat=lounge&t=T2&area=airside&access=1');
  });
});

describe('gate deep links (journey timeline)', () => {
  it('resolves a flight gate to the gate itself or its gate area, like poiForGate', () => {
    const model = getAirportContent('kul')?.maps[0];
    expect(model).toBeDefined();
    const pois = model?.pois ?? [];
    expect(parseMapQuery(new URLSearchParams('gate=C12&t=T1')).gate).toBe('C12');
    expect(gatePlaceId(pois, 'C12')).toBe('g-gates-c');
    expect(gatePlaceId(pois, 'h3')).toBe('g-gates-h');
    expect(gatePlaceId(pois, 'Z9')).toBeUndefined();
  });
});

describe('fix round: positions, option labels and step-free directions', () => {
  it('does not give an illustrative pin a level or area its facility does not publish (C-04)', () => {
    const prayer = view.pois.find((poi) => poi.id === 'l5-prayer-room');
    if (!prayer?.facility) throw new Error('prayer room point or facility missing');
    expect(prayer.provenance).toBe('demo');
    expect(prayer.facility.levelName).toBeUndefined();
    expect(prayer.facility.zone).toBe('unknown');
    expect(placePosition(prayer)).toEqual({ level: false, area: false, unpublished: true });
    // A sourced point keeps its level and area.
    const calm = view.pois.find((poi) => poi.id === 'l5-calm-room');
    expect(calm && placePosition(calm)).toEqual({ level: true, area: true, unpublished: false });
    // A demo point with no facility behind it is unchanged (its name already says "illustrative").
    const toilets = view.pois.find((poi) => poi.id === 'l5-toilets');
    expect(toilets && placePosition(toilets)).toEqual({ level: true, area: true, unpublished: false });
    // Every demo point linked to a facility follows the facility record.
    for (const poi of view.pois.filter((item) => item.provenance === 'demo' && item.facility)) {
      const position = placePosition(poi);
      expect(position.level).toBe(poi.facility?.levelName !== undefined);
      expect(position.area).toBe(poi.facility?.zone !== 'unknown');
    }
  });

  it('labels every From and To option uniquely on every map (C-09)', () => {
    for (const content of [kul]) {
      for (const model of content.maps) {
        for (const lang of ['en', 'ms'] as const) {
          const map = buildMapView(model, content, lang);
          const labels = [...placeOptionLabels(map).values()];
          expect(labels).toHaveLength(map.pois.length);
          expect(new Set(labels).size).toBe(labels.length);
        }
      }
    }
    const labels = placeOptionLabels(view);
    expect(labels.get('g-aerotrain-main')).toBe('Aerotrain station (Main Terminal Building) · Gates');
    expect(labels.get('g-aerotrain-satellite')).toBe('Aerotrain station (Satellite Building) · Gates');
    expect(labels.get('g-gates-c')).toBe('Gates C · Gates');
  });

  it('names immigration, customs and the level change on a step-free route from gate C to the arrivals pick-up (C-08)', () => {
    // The taxi counter is not a map place yet (hand-off to D); the arrivals pick-up is the nearest point.
    const path = shortestPath(model, 'g-gates-c', 'l3-kerb', { accessibleOnly: true });
    if (!path) throw new Error('no step-free path');
    const checkpoints = new Set(view.pois.filter((poi) => CHECKPOINT_KINDS.includes(poi.kind)).map((poi) => poi.node));
    const steps = buildRouteSteps(path, { ...context, checkpoints, stepFree: true });
    const kinds = steps.map((step) => step.kind);
    // No vague "Walk on": every walk names where it goes.
    expect(steps.filter((step) => step.kind === 'walk').every((step) => step.place || step.approach)).toBe(true);
    // The level change is its own named, step-free step that leads to arrival immigration.
    const change = steps.find((step) => step.toLevel === 'L3');
    expect(change).toMatchObject({ kind: 'checkpoint', levelDirection: 'down', stepFree: true, place: 'Arrival immigration' });
    // Customs is a named step of its own.
    expect(steps.find((step) => step.kind === 'checkpoint' && step.place === 'Customs')).toBeDefined();
    expect(kinds.at(-1)).toBe('arrive');
    expect(steps.at(-1)?.place).toBe('Arrivals pick-up');
    // Immigration comes before customs.
    expect(steps.findIndex((step) => step.place === 'Arrival immigration')).toBeLessThan(steps.findIndex((step) => step.place === 'Customs'));
  });

  it('keeps a security checkpoint as its own step on the way to the C gates', () => {
    const path = shortestPath(model, 'l5-kerb', 'g-gates-c');
    if (!path) throw new Error('no path');
    const checkpoints = new Set(view.pois.filter((poi) => CHECKPOINT_KINDS.includes(poi.kind)).map((poi) => poi.node));
    const steps = buildRouteSteps(path, { ...context, checkpoints });
    expect(steps.find((step) => step.kind === 'checkpoint')?.place).toMatch(/Immigration and security/);
    expect(steps.some((step) => step.kind === 'through' && step.toLevel === 'GATES' && step.levelDirection === 'down')).toBe(true);
  });
});

describe('round 11: floor plans', () => {
  const t2 = kul.maps.find((map) => map.terminal === 'T2');
  if (!t2) throw new Error('KLIA T2 floor plan missing');
  const t2View = buildMapView(t2, kul, 'en');

  describe('filtering', () => {
    it('gives money and health their own filters, car rental to transport and play areas to family', () => {
      expect(filterForKind('money-changer')).toBe('money');
      expect(filterForKind('atm')).toBe('money');
      expect(filterForKind('clinic')).toBe('health');
      expect(filterForKind('pharmacy')).toBe('health');
      expect(filterForKind('car-rental')).toBe('transport');
      expect(filterForKind('play-area')).toBe('nursing');
      expect(filterForKind('porter')).toBe('baggage');
      // Every filter has its own colour family, and every kind in a filter is counted once.
      for (const filter of MAP_FILTERS) expect(toneFor(filter.id)).toBe(filter.tone);
      const kinds = MAP_FILTERS.flatMap((filter) => filter.kinds);
      expect(new Set(kinds).size).toBe(kinds.length);
    });

    it('counts every published place of both terminals under one filter', () => {
      for (const plan of [view, t2View]) {
        const counts = filterCounts(plan.pois);
        expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(plan.pois.length);
      }
      // KLIA T1 as Malaysia Airports lists it: 11 money changers and 3 ATMs drawn (plus the earlier
      // illustrative ATMs pin on Level 3), 2 clinics.
      const t1 = filterCounts(view.pois);
      expect(t1.money).toBe(15);
      expect(t1.shops).toBe(59);
      expect(t1.health).toBe(2);
      // Filters combine as "any of": shops or food.
      const active: MapFilterId[] = ['shops', 'food'];
      expect(view.pois.filter((poi) => passesFilters(poi, active)).length).toBe(t1.shops + t1.food);
    });
  });

  describe('published details in the view', () => {
    it('carries the published location, category, hours and an "approximate position within" note', () => {
      const starbucks = view.pois.find((poi) => poi.id === 'starbucks-cpi-4-a03');
      expect(starbucks).toMatchObject({ precision: 'zone', category: 'Cafes', side: 'airside', brand: true });
      expect(starbucks?.location).toContain('CPI-4-A03');
      expect(starbucks?.positionNote).toBe('Approximate position within Contact Pier, international area: gates G and H');
      expect(starbucks?.hours).toBeDefined();
      // The Calm Room is placed by the landmark Malaysia Airports names.
      const calm = view.pois.find((poi) => poi.id === 'l5-calm-room');
      expect(calm?.positionNote).toMatch(/^Approximate position, near Din by Din Tai Fung/);
      // Malay page: the same note in Malay; brand names stay as published.
      const ms = buildMapView(kul.maps[0], kul, 'ms');
      const starbucksMs = ms.pois.find((poi) => poi.id === 'starbucks-cpi-4-a03');
      expect(starbucksMs?.name).toBe('Starbucks');
      expect(starbucksMs?.positionNote).toMatch(/^Kedudukan anggaran dalam /);
      // Illustrative points keep no precision.
      expect(view.pois.find((poi) => poi.id === 'l5-prayer-room')?.precision).toBeUndefined();
    });

    it('lists the published places the plan cannot draw, and marks the zones with a checkpoint', () => {
      expect(view.unplaced.length).toBe(13);
      expect(t2View.unplaced.length).toBe(21);
      for (const item of [...view.unplaced, ...t2View.unplaced]) {
        expect(item.location.length).toBeGreaterThan(0);
        expect(item.sourceIds.length).toBeGreaterThan(0);
      }
      expect(view.basis).toMatch(/^Schematic, not to scale/);
      expect(view.zones.find((zone) => zone.id === 'l5-screening')?.checkpoint).toBe(true);
      expect(view.zones.find((zone) => zone.id === 'l5-hall')?.checkpoint).toBeUndefined();
    });
  });

  describe('search', () => {
    const haystack = (plan: typeof view, id: string) => {
      const poi = plan.pois.find((item) => item.id === id);
      return poi ? searchText([poi.name, poi.kindLabel, poi.zoneName, poi.category, poi.location, poi.lots?.join(' ')]) : '';
    };
    it('finds places by name, published category, lot number and everyday words', () => {
      expect(scoreMatch('starbucks', 'Starbucks', haystack(view, 'starbucks-cpi-4-a03'))).toBeGreaterThan(0);
      expect(scoreMatch('cafe', 'Starbucks', haystack(view, 'starbucks-cpi-4-a03'))).toBeGreaterThan(0);
      expect(scoreMatch('coffee', 'Starbucks', haystack(view, 'starbucks-cpi-4-a03'))).toBeGreaterThan(0);
      expect(scoreMatch('cpi-4-a03', 'Starbucks', haystack(view, 'starbucks-cpi-4-a03'))).toBeGreaterThan(0);
      expect(scoreMatch('currency exchange', 'Travelex', haystack(view, 'travelex-cpd-3-a03'))).toBeGreaterThan(0);
      expect(scoreMatch('pengurup', 'Travelex', haystack(view, 'travelex-cpd-3-a03'))).toBeGreaterThan(0);
      expect(scoreMatch('doctor', 'Menara Clinic', haystack(view, 'menara-clinic-sat-p-a07'))).toBeGreaterThan(0);
      expect(scoreMatch('starbucks', 'Travelex', haystack(view, 'travelex-cpd-3-a03'))).toBe(0);
    });
  });

  describe('decluttering and labels', () => {
    it('keeps full markers apart, by priority, and turns the rest into dots', () => {
      const points = [
        { id: 'shop-a', x: 100, y: 100, priority: kindPriority('shop') },
        { id: 'gate', x: 110, y: 100, priority: kindPriority('gate') },
        { id: 'shop-b', x: 160, y: 100, priority: kindPriority('shop') },
        { id: 'food', x: 100, y: 125, priority: kindPriority('dine') },
      ];
      const full = declutterMarkers(points, 30);
      // The gate wins the crowded spot; the shop 50 px away keeps its marker.
      expect([...full].sort()).toEqual(['gate', 'shop-b']);
      // Any two full markers are at least the spacing apart.
      const placed = points.filter((point) => full.has(point.id));
      for (const a of placed) for (const b of placed) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(30);
      // Zoomed in twice as far, everything has room.
      expect(declutterMarkers(points.map((point) => ({ ...point, x: point.x * 3, y: point.y * 3 })), 30).size).toBe(4);
      // Stable: the same input gives the same choice whatever its order.
      expect([...declutterMarkers([...points].reverse(), 30)].sort()).toEqual([...full].sort());
    });

    it('names shops and food from the first view (polish 0; was: only once zoomed in)', () => {
      expect(labelAllowed(kindPriority('gate'), 1)).toBe(true);
      expect(labelAllowed(kindPriority('information'), 1)).toBe(true);
      // Polish 0 (critique 11-0, issue 1): shops and food are named from the first view, where they fit.
      expect(labelAllowed(kindPriority('shop'), 1)).toBe(true);
      expect(labelAllowed(kindPriority('dine'), LABEL_ZOOM)).toBe(true);
      expect(LABEL_ZOOM).toBe(1);
    });

    it('keeps every label of a crowded level apart and inside the frame', () => {
      const frame = { width: 390, height: 420 };
      const level = levelBounds(view, 'GATES');
      const box = viewBoxFor(fitView(level, frame), level, frame);
      const screen = view.pois.filter((poi) => poi.level === 'GATES').map((poi) => ({ id: poi.id, x: (poi.x - box.x) * box.scale, y: (poi.y - box.y) * box.scale, priority: kindPriority(poi.kind), text: poi.short }));
      const full = declutterMarkers(screen, 30);
      const candidates = screen.filter((point) => full.has(point.id));
      const sides = placeLabels(candidates, frame, { radius: 14 });
      const boxes = [...sides].map(([id, side]) => {
        const c = candidates.find((item) => item.id === id)!;
        const width = c.text.length * 6.9 + 4;
        if (side === 'right') return { x1: c.x + 20, x2: c.x + 20 + width, y1: c.y - 9, y2: c.y + 9 };
        if (side === 'left') return { x1: c.x - 20 - width, x2: c.x - 20, y1: c.y - 9, y2: c.y + 9 };
        if (side === 'below') return { x1: c.x - width / 2, x2: c.x + width / 2, y1: c.y + 16, y2: c.y + 34 };
        return { x1: c.x - width / 2, x2: c.x + width / 2, y1: c.y - 34, y2: c.y - 16 };
      });
      for (const [i, a] of boxes.entries()) {
        expect(a.x1).toBeGreaterThanOrEqual(0);
        expect(a.x2).toBeLessThanOrEqual(frame.width);
        for (const b of boxes.slice(i + 1)) expect(a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2).toBe(false);
      }
      // The densest level has more places than room at the first view: some are dots.
      expect(full.size).toBeLessThan(screen.length);
      expect(full.size).toBeGreaterThan(5);
    });
  });

  describe('pinch maths', () => {
    const frame = { width: 400, height: 300 };
    const level = levelBounds(view, 'GATES');
    const start = fitView(level, frame);
    const box = viewBoxFor(start, level, frame);
    const toMap = (b: typeof box, p: { x: number; y: number }) => ({ x: b.x + p.x / b.scale, y: b.y + p.y / b.scale });

    it('zooms by the change in finger spread and keeps the point under the fingers', () => {
      const from = pinchFrame({ x: 150, y: 150 }, { x: 250, y: 150 });
      const to = pinchFrame({ x: 100, y: 150 }, { x: 300, y: 150 });
      const next = pinchView(start, box, frame, from, to, level);
      expect(next.k).toBeCloseTo(start.k * 2, 5);
      const after = viewBoxFor(next, level, frame);
      const before = toMap(box, from.mid);
      const now = toMap(after, to.mid);
      expect(now.x).toBeCloseTo(before.x, 5);
      expect(now.y).toBeCloseTo(before.y, 5);
    });

    it('pans with two fingers moved together, and stays within the zoom limits', () => {
      const zoomed = { ...start, k: 3 };
      const zoomedBox = viewBoxFor(zoomed, level, frame);
      const from = pinchFrame({ x: 150, y: 150 }, { x: 250, y: 150 });
      const moved = pinchFrame({ x: 170, y: 160 }, { x: 270, y: 160 });
      const next = pinchView(zoomed, zoomedBox, frame, from, moved, level);
      expect(next.k).toBe(3);
      expect(next.cx).toBeCloseTo(zoomed.cx - 20 / zoomedBox.scale, 5);
      expect(next.cy).toBeCloseTo(zoomed.cy - 10 / zoomedBox.scale, 5);
      const far = pinchView(start, box, frame, from, pinchFrame({ x: 0, y: 0 }, { x: 4000, y: 0 }), level);
      expect(far.k).toBe(MAX_ZOOM);
      const near = pinchView(start, box, frame, from, pinchFrame({ x: 199, y: 150 }, { x: 201, y: 150 }), level);
      expect(near.k).toBe(MIN_ZOOM);
    });
  });

  describe('list order and deep links', () => {
    it('groups a level\'s places by area in drawing order, then by name', () => {
      const sorted = sortForList(
        [
          { name: 'Zeta', zoneName: 'B' },
          { name: 'Alpha', zoneName: 'B' },
          { name: 'Mid', zoneName: 'A' },
          { name: 'Loose' },
        ],
        ['A', 'B'],
      );
      expect(sorted.map((item) => item.name)).toEqual(['Mid', 'Alpha', 'Zeta', 'Loose']);
    });

    it('reads ?category= (and the earlier ?cat=) and writes ?category=', () => {
      expect(parseMapQuery(new URLSearchParams('category=money,health&poi=x')).filters).toEqual(['money', 'health']);
      expect(parseMapQuery(new URLSearchParams('cat=shops')).filters).toEqual(['shops']);
      expect(parseMapQuery(new URLSearchParams('category=food&cat=shops')).filters).toEqual(['food']);
      expect(applyQueryPatch('?cat=shops&level=GATES', { category: 'food', cat: null })).toBe('?level=GATES&category=food');
    });
  });
});

describe('polish 0: sparse levels open on their places (critique 11-0, blocker 2)', () => {
  const t2 = buildMapView(kul.maps.find((map) => map.terminal === 'T2')!, kul, 'en');
  const wide = { width: 900, height: 520 };
  const phone = { width: 358, height: 420 };
  for (const [name, mapView, levelId] of [
    ['T1 Level 4', view, 'L4'],
    ['T1 Level 2', view, 'L2'],
    ['T1 Level 1', view, 'L1'],
    ['T2 Level 3A', t2, 'L3A'],
    ['T2 Level 1', t2, 'L1'],
  ] as const) {
    it(`${name}: the places sit in the middle of the first view, not at a wall`, () => {
      const level = levelBounds(mapView, levelId);
      for (const frame of [wide, phone]) {
        const box = viewBoxFor(fitView(level, frame), level, frame);
        const pois = mapView.pois.filter((poi) => poi.level === levelId);
        const xs = pois.map((poi) => (poi.x - box.x) / box.width);
        const ys = pois.map((poi) => (poi.y - box.y) / box.height);
        // Every place inside the view, and the places' middle within the middle fifth of it.
        for (const value of [...xs, ...ys]) {
          expect(value).toBeGreaterThan(0.02);
          expect(value).toBeLessThan(0.98);
        }
        expect(Math.abs((Math.min(...xs) + Math.max(...xs)) / 2 - 0.5)).toBeLessThan(0.1);
        expect(Math.abs((Math.min(...ys) + Math.max(...ys)) / 2 - 0.5)).toBeLessThan(0.1);
      }
    });
  }
});

describe('round 12: the plan names its places at the first view (critique 11-1, issue 3)', () => {
  const t2 = buildMapView(kul.maps.find((map) => map.terminal === 'T2')!, kul, 'en');
  // The drawing as the page lays it out (measured on the production build): at 1440 x 900 the
  // content's full width and min(72vh, 46rem) tall, the pan buttons over its bottom right corner;
  // on a 390 x 844 phone edge to edge under the level tabs, the chip and the controls over its top.
  const frames: [string, FrameSize, number][] = [
    ['1440 x 900', { width: 1142, height: 648, occluded: [{ x1: 978, y1: 592, x2: 1138, y2: 644 }] }, 0.4],
    ['390 x 844', { width: 390, height: 590, inset: { top: 60 } }, 0.25],
  ];
  for (const [terminal, mapView] of [
    ['Terminal 1', view],
    ['Terminal 2', t2],
  ] as const) {
    for (const level of mapView.levels) {
      it(`${terminal} ${level.name}: at least 40 % named at 1440 and 25 % at 390, each name on its own icon`, () => {
        const pois = mapView.pois.filter((poi) => poi.level === level.id);
        const zones = mapView.zones.filter((zone) => zone.level === level.id);
        const bounds = levelBounds(mapView, level.id);
        for (const [width, frame, share] of frames) {
          const home = levelHome({ zones, pois, levelCount: pois.length, bounds, frame });
          const { radius, font } = markerSizes(frame);
          const layout = planLayout({ zones, pois, sparse: pois.length < SPARSE_LEVEL, view: home, bounds, frame, radius, font, badgeTexts: (_counts, total) => [`+${total} places`] });
          expect(layout.names.size / pois.length, `${width}: ${layout.names.size} of ${pois.length} named`).toBeGreaterThanOrEqual(share);
          const screen = (poi: { x: number; y: number }) => ({ x: (poi.x - layout.box.x) * layout.box.scale, y: (poi.y - layout.box.y) * layout.box.scale });
          const icons = [...layout.markers.map((poi) => ({ id: poi.id, ...screen(poi), r: radius })), ...layout.dots.map((poi) => ({ id: poi.id, ...screen(poi), r: 5 }))];
          for (const [id, name] of layout.names) {
            const own = icons.find((icon) => icon.id === id)!;
            const gap = Math.max(0, distanceToBox(name.box, own.x, own.y) - own.r);
            // No name more than 8 px from its own icon ...
            expect(gap, `${width}: ${id}`).toBeLessThanOrEqual(8);
            // ... and never in the gap between two icons: every other icon is clearly further off.
            // (A dot has no icon of its own and keeps 3 px off every name.)
            for (const icon of icons) if (icon.id !== id) expect(distanceToBox(name.box, icon.x, icon.y) - icon.r, `${width}: ${id} and ${icon.id}`).toBeGreaterThanOrEqual(icon.r === radius ? gap + 8 : 3);
            // Inside the drawing's free part, clear of the chip and the controls.
            const area = freeArea(frame);
            expect(name.box.x1 >= area.x1 && name.box.y1 >= area.y1 && name.box.x2 <= area.x2 && name.box.y2 <= area.y2, `${width}: ${id} inside`).toBe(true);
            for (const box of frame.occluded ?? []) expect(name.box.x2 <= box.x1 || name.box.x1 >= box.x2 || name.box.y2 <= box.y1 || name.box.y1 >= box.y2, `${width}: ${id} under the chip`).toBe(true);
          }
          // Names never overlap each other.
          const boxes = [...layout.names.values()].map((name) => name.box);
          for (const [i, a] of boxes.entries()) for (const b of boxes.slice(i + 1)) expect(a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2).toBe(false);
          // A count of unnamed places sits inside its own area, at its top left.
          for (const badge of layout.badges) {
            const shape = badge.zone.shape;
            if (shape.type !== 'rect') continue;
            const left = (shape.x - layout.box.x) * layout.box.scale;
            const top = (shape.y - layout.box.y) * layout.box.scale;
            expect(badge.x).toBeGreaterThanOrEqual(left);
            expect(badge.x - left).toBeLessThanOrEqual(16);
            expect(badge.y - 12).toBeGreaterThanOrEqual(top);
            expect(badge.y + 12).toBeLessThanOrEqual(top + shape.height * layout.box.scale);
          }
        }
      });
    }
  }

  it('groups the unnamed places of the piers and the satellite by kind', () => {
    const frame: FrameSize = { width: 1142, height: 648 };
    const pois = view.pois.filter((poi) => poi.level === 'GATES');
    const zones = view.zones.filter((zone) => zone.level === 'GATES');
    const bounds = levelBounds(view, 'GATES');
    const seen: boolean[] = [];
    planLayout({ zones, pois, sparse: false, view: { k: 1.2, cx: 500, cy: 300 }, bounds, frame, radius: 14, font: 12.5, badgeTexts: (counts, total, byKind) => (seen.push(byKind), [byKind ? counts.map((c) => `${c.count} ${c.filter}`).join(' · ') : `+${total}`]) });
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every(Boolean)).toBe(true);
  });
});

describe('round 12: a building, not a network (critique 11-1, issue 4)', () => {
  it('marks doorways only where a walkway crosses from one area into another', () => {
    const nodes = new Map(view.nodes.map((node) => [node.id, node]));
    const zones = view.zones.filter((zone) => zone.level === 'L5');
    const walks = view.edges.filter((edge) => edge.kind === 'walk' && nodes.get(edge.from)?.level === 'L5' && nodes.get(edge.to)?.level === 'L5').map((edge) => [nodes.get(edge.from)!, nodes.get(edge.to)!] as const);
    const doors = doorways(walks, zones);
    expect(doors.length).toBeGreaterThan(0);
    // Every doorway lies on an area's wall (Level 5: the hall, the kerb and the screening area).
    for (const door of doors) {
      const onWall = zones.some((zone) => zone.shape.type === 'rect' && ((Math.abs(door.y - zone.shape.y) < 0.5 || Math.abs(door.y - zone.shape.y - zone.shape.height) < 0.5) || (Math.abs(door.x - zone.shape.x) < 0.5 || Math.abs(door.x - zone.shape.x - zone.shape.width) < 0.5)));
      expect(onWall).toBe(true);
    }
    // The kerb's doors: the kerb's top wall (y 520) has at least one.
    expect(doors.some((door) => Math.abs(door.y - 520) < 0.5)).toBe(true);
  });

  it('draws gate frontages only from published gates', () => {
    const t2 = buildMapView(kul.maps.find((map) => map.terminal === 'T2')!, kul, 'en');
    const gates = (mapView: typeof view, level: string) =>
      gateFrontages(
        mapView.zones.filter((zone) => zone.level === level),
        mapView.pois.filter((poi) => poi.level === level && poi.kind === 'gate'),
        levelBounds(mapView, level),
        (letters) => `Gates ${letters.join(' · ')}`,
      );
    // Terminal 1: one band per published gate group on the piers (A, B, G, H), named by its marker.
    expect(gates(view, 'GATES').map((band) => band.key).sort()).toEqual(['g-gates-a', 'g-gates-b', 'g-gates-g', 'g-gates-h']);
    // klia2: the gates the areas' published names give ("LEVEL 1A - GATE J").
    expect(gates(t2, 'L1A').map((band) => band.text).sort()).toEqual(['Gates J', 'Gates K', 'Gates P', 'Gates Q']);
    // No gate on a level that publishes none.
    expect(gates(view, 'L5')).toEqual([]);
    // The Aerotrain's track is the published link between the contact pier and the satellite.
    expect(view.zones.filter((zone) => zone.track).map((zone) => zone.id)).toEqual(['g-aerotrain-track']);
  });
});
