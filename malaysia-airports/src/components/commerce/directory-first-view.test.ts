import { describe, expect, it } from 'vitest';
import { getAirportContent } from '@/content';
import { getT } from '@/lib/i18n';
import {
  EMPTY_OUTLET_FILTERS,
  FIRST_VIEW_TILES,
  areaValue,
  filterOutlets,
  groupAz,
  narrowsBeyondKind,
  parseOutletFilters,
  splitGroups,
  writeOutletFilters,
} from './commerce-view';
import { AREA_COVERAGE, areaCoverage, directoryAreas, directoryViews } from './commerce-view.server';

/** Round 15 (spec 3.8 Shops and food, D-2, J4, PG-T8): the first view, the Area filter. */
const content = getAirportContent('kul')!;
const items = directoryViews(content, 'en', getT('en'));

describe('the first view (D-2)', () => {
  it('cuts the A to Z groups after 24 tiles; a letter group cut in two continues without its heading', () => {
    const groups = groupAz(items, 'en').map((group) => ({ id: group.key, items: group.items }));
    const { first, rest } = splitGroups(groups, FIRST_VIEW_TILES);
    expect(FIRST_VIEW_TILES).toBe(24);
    expect(first.reduce((sum, group) => sum + group.items.length, 0)).toBe(24);
    expect(first.reduce((sum, group) => sum + group.items.length, 0) + rest.reduce((sum, group) => sum + group.items.length, 0)).toBe(items.length);
    // Every tile once, in the same A to Z order.
    expect([...first, ...rest].flatMap((group) => group.items)).toEqual(groups.flatMap((group) => group.items));
    const cut = first.at(-1)!;
    if (rest[0]?.continued) expect(rest[0].id).toBe(`${cut.id}-rest`);
    expect(rest.filter((group) => group.continued)).toHaveLength(rest[0]?.continued ? 1 : 0);
  });

  it('a list of 24 or fewer is not cut', () => {
    const groups = [{ id: 'A', items: [1, 2, 3] }];
    expect(splitGroups(groups, 24)).toEqual({ first: groups, rest: [] });
  });

  it('kind and category keep the first view; search, the Filters and another order show every match', () => {
    expect(narrowsBeyondKind(EMPTY_OUTLET_FILTERS)).toBe(false);
    expect(narrowsBeyondKind({ ...EMPTY_OUTLET_FILTERS, kind: 'dine', categories: ['cafes'] })).toBe(false);
    expect(narrowsBeyondKind({ ...EMPTY_OUTLET_FILTERS, sort: 'name' })).toBe(false);
    for (const patch of [{ query: 'coffee' }, { terminal: 'T1' as const }, { area: 'T1-satellite' }, { zone: 'airside' as const }, { halal: true }, { openNow: true }, { sort: 'terminal' as const }]) {
      expect(narrowsBeyondKind({ ...EMPTY_OUTLET_FILTERS, ...patch }), JSON.stringify(patch)).toBe(true);
    }
  });
});

describe('the Area filter (spec 3.8)', () => {
  it('every place has an area at KLIA but a few; each terminal is at least 80 % covered', () => {
    const coverage = areaCoverage(items);
    expect(Object.keys(coverage).sort()).toEqual(['T1', 'T2']);
    for (const [terminal, { placed, total }] of Object.entries(coverage)) expect(placed / total, terminal).toBeGreaterThanOrEqual(AREA_COVERAGE);
  });

  it('offers the main building, the piers and the Satellite Buildings per terminal, then "Area not published"', () => {
    const areas = directoryAreas(items, content, 'en', getT('en'));
    expect(areas.map((area) => area.value)).toEqual(['T1-main', 'T1-pier', 'T1-satellite', 'T1-none', 'T2-main', 'T2-pier', 'T2-satellite', 'T2-none']);
    const label = (value: string) => areas.find((area) => area.value === value)?.label;
    expect(label('T1-satellite')).toBe('Satellite Building, C gates');
    expect(label('T1-pier')).toBe('Contact Pier, A, B, G and H gates');
    expect(label('T1-main')).toBe('Main Terminal Building');
    expect(label('T1-none')).toBe('Area not published');
    // The counts add up to the directory, and each equals what the filter shows.
    expect(areas.reduce((sum, area) => sum + area.count, 0)).toBe(items.length);
    for (const area of areas) expect(filterOutlets(items, { ...EMPTY_OUTLET_FILTERS, area: area.value }, null).length, area.value).toBe(area.count);
    const ms = directoryAreas(items, content, 'ms', getT('ms'));
    expect(ms.find((area) => area.value === 'T1-satellite')?.label).toBe('Bangunan Satelit, pintu C');
  });

  it('lives in the URL as `in`, beside round 13’s `area` (the side of security)', () => {
    const options = { categories: [], cuisines: [], terminals: ['T1', 'T2'] as const, gateIds: [], areas: ['T1-satellite', 'T1-none'] };
    const parsed = parseOutletFilters(new URLSearchParams('in=T1-satellite&area=airside'), { ...options, terminals: [...options.terminals] });
    expect(parsed.area).toBe('T1-satellite');
    expect(parsed.zone).toBe('airside');
    expect(parseOutletFilters(new URLSearchParams('in=T9-moon'), { ...options, terminals: [...options.terminals] }).area).toBeUndefined();
    expect(writeOutletFilters(new URLSearchParams(), { ...EMPTY_OUTLET_FILTERS, area: 'T1-none' }).toString()).toBe('in=T1-none');
    expect(areaValue({ terminal: 'T2' })).toBe('T2-none');
  });
});
