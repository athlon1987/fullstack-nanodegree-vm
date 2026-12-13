import { describe, expect, it } from 'vitest';
import { getAirportContent } from '@/content';
import { getT } from '@/lib/i18n';
import {
  AZ_KEYS,
  EMPTY_OUTLET_FILTERS,
  azId,
  azKey,
  categoryOptions,
  compareNames,
  contextForGate,
  coverage,
  effectiveSort,
  filterAvailability,
  filterOutlets,
  gateContextFor,
  gateProximity,
  groupAz,
  kindCounts,
  matchesQuery,
  normalise,
  outletStatus,
  parseOutletFilters,
  placeFromNote,
  moreInCategory,
  sortOutlets,
  withoutUnavailable,
  writeOutletFilters,
  type OutletView,
} from './commerce-view';
import { directoryViews, officialDirectory, outletProvenance, outletViews, restViews } from './commerce-view.server';
import { BRAND_NAMES, brandIdForName } from '@/content/brand-marks';
import { BRAND_LOGO_FILES } from '@/content/logos.generated';
import { BOXES, fitLogo } from '@/lib/logos/fit';
import { markForName, tileCategory, tileMark } from './outlet-mark';

function outlet(overrides: Partial<OutletView> & Pick<OutletView, 'id' | 'name'>): OutletView {
  return {
    slug: overrides.id,
    href: `/kul/shop-dine/${overrides.id}`,
    kind: 'shop',
    categoryKey: 'duty-free',
    categoryLabel: 'Duty free',
    terminal: 'T1',
    terminalLabel: 'Terminal 1',
    zone: 'airside',
    provenance: 'estimated',
    sourceIds: ['x'],
    place: { gates: [] },
    searchText: normalise(`${overrides.name} ${overrides.categoryLabel ?? 'Duty free'}`),
    ...overrides,
  };
}

const PARSE = { categories: ['duty-free', 'cafe'], cuisines: [], terminals: ['T1', 'T2'] as const, gateIds: ['kul-t1-c', 'kul-t1-gh'] };

describe('placeFromNote', () => {
  it('reads gate letters, the building and the side from a location note', () => {
    expect(placeFromNote('Satellite Building, near gates C1 and C2.', 'kul', 'T1')).toEqual({ gates: ['C'], building: 'satellite', international: true });
    expect(placeFromNote('Main Terminal Building, international departures.', 'kul', 'T1')).toEqual({ gates: [], building: 'main', international: true });
    expect(placeFromNote('International Departures, Gates L and P/Q, as listed.', 'kul', 'T2')).toEqual({ gates: ['L', 'P', 'Q'], international: true });
  });

  it('gives no building when the sources disagree', () => {
    const place = placeFromNote('Exact location not confirmed: one source places it in the Satellite Building, another in the Eraman Duty-Free Mall.', 'kul', 'T1');
    expect(place.building).toBeUndefined();
    expect(place.gates).toEqual([]);
  });

  it('returns an empty place when there is no note', () => {
    expect(placeFromNote(undefined, 'kul', 'T1')).toEqual({ gates: [] });
  });
});

describe('gateProximity', () => {
  const satelliteShop = outlet({ id: 'a', name: 'A', place: { gates: ['C'], building: 'satellite', international: true } });
  const mainShop = outlet({ id: 'b', name: 'B', place: { gates: [], building: 'main', international: true } });

  it('puts an outlet by the same gates first', () => {
    expect(gateProximity(satelliteShop, contextForGate('kul', 'T1', 'C12'))).toBe('near');
    const area = gateContextFor('kul', 'kul-t1-c');
    expect(area && gateProximity(satelliteShop, area)).toBe('near');
  });

  it('treats the Main Terminal Building as on the way to the Satellite gates', () => {
    expect(gateProximity(mainShop, contextForGate('kul', 'T1', 'C3'))).toBe('onTheWay');
    expect(gateProximity(mainShop, contextForGate('kul', 'T1', 'H4'))).toBe('sameBuilding');
    expect(gateProximity(satelliteShop, contextForGate('kul', 'T1', 'G2'))).toBe('otherBuilding');
  });

  it('says when an international-only outlet is not on a domestic route', () => {
    expect(gateProximity(mainShop, contextForGate('kul', 'T1', 'A5'))).toBe('otherSide');
  });

  it('handles landside, unknown and other-terminal outlets', () => {
    expect(gateProximity(outlet({ id: 'c', name: 'C', zone: 'landside' }), contextForGate('kul', 'T1', 'C1'))).toBe('landside');
    expect(gateProximity(outlet({ id: 'd', name: 'D', zone: 'unknown' }), contextForGate('kul', 'T1', 'C1'))).toBe('unknown');
    expect(gateProximity(outlet({ id: 'e', name: 'E', terminal: 'T2' }), contextForGate('kul', 'T1', 'C1'))).toBe('otherTerminal');
    expect(gateProximity(outlet({ id: 'f', name: 'F', terminal: 'T2' }), contextForGate('kul', 'T2', 'J7'))).toBe('sameTerminal');
  });

  it('resolves the gate filter from an area id or a saved flight gate', () => {
    expect(gateContextFor('kul', 'kul-t1-c')).toMatchObject({ terminal: 'T1', building: 'satellite', international: true });
    expect(gateContextFor('kul', 'T1-H7')).toMatchObject({ terminal: 'T1', gate: 'H7', letter: 'H', building: 'main' });
    expect(gateContextFor('kul', 'nonsense')).toBeUndefined();
    expect(gateContextFor('kul', undefined)).toBeUndefined();
  });
});

describe('filters', () => {
  const items = [
    outlet({ id: 'cafe', name: 'Cafe One', kind: 'dine', categoryKey: 'cafe', categoryLabel: 'Cafe', halal: 'certified', zone: 'unknown', searchText: normalise('Cafe One Cafe') }),
    outlet({ id: 'open', name: 'All Hours', hours: { kind: '24h' } }),
    outlet({ id: 'prose', name: 'Prose Hours', hours: { kind: 'text', text: 'Varies' }, terminal: 'T2' }),
    outlet({ id: 'land', name: 'Landside Mall', zone: 'landside', terminal: 'T2' }),
  ];

  it('leaves outlets without machine-readable hours out of "open now"', () => {
    const shown = filterOutlets(items, { ...EMPTY_OUTLET_FILTERS, openNow: true }, Date.UTC(2026, 10, 17, 4));
    expect(shown.map((item) => item.id)).toEqual(['open']);
    expect(filterOutlets(items, { ...EMPTY_OUTLET_FILTERS, openNow: true }, null)).toEqual([]);
  });

  it('filters by kind, halal, terminal and side of security', () => {
    expect(filterOutlets(items, { ...EMPTY_OUTLET_FILTERS, kind: 'dine' }, null).map((item) => item.id)).toEqual(['cafe']);
    expect(filterOutlets(items, { ...EMPTY_OUTLET_FILTERS, halal: true }, null).map((item) => item.id)).toEqual(['cafe']);
    expect(filterOutlets(items, { ...EMPTY_OUTLET_FILTERS, terminal: 'T2' }, null).map((item) => item.id)).toEqual(['prose', 'land']);
    expect(filterOutlets(items, { ...EMPTY_OUTLET_FILTERS, zone: 'landside' }, null).map((item) => item.id)).toEqual(['land']);
  });

  it('matches words, punctuation-free names and everyday synonyms', () => {
    expect(matchesQuery(normalise('gateway@klia2 Shopping mall'), 'gateway klia2')).toBe(true);
    expect(matchesQuery(normalise('PAUL Le Cafe Cafe'), 'coffee')).toBe(true);
    expect(matchesQuery(normalise('Charlotte Tilbury Beauty'), 'makeup')).toBe(true);
    expect(matchesQuery(normalise('Kapten Batik Fashion'), 'liquor')).toBe(false);
  });

  it('reads the URL, including the home page strip’s ?filters= form, and writes it back', () => {
    const parsed = parseOutletFilters(new URLSearchParams('filters=open-now,halal,airside&t=T2&cat=cafe,bogus&gate=kul-t1-c&sort=name'), PARSE);
    expect(parsed).toMatchObject({ openNow: true, halal: true, zone: 'airside', terminal: 'T2', categories: ['cafe'], gate: 'kul-t1-c', sort: 'name' });
    const written = writeOutletFilters(new URLSearchParams('filters=halal&other=keep'), { ...parsed, query: ' duty ' });
    expect(written.get('filters')).toBeNull();
    expect(written.get('other')).toBe('keep');
    expect(written.get('q')).toBe('duty');
    expect(written.get('open')).toBe('1');
    expect(parseOutletFilters(new URLSearchParams('t=T9&kind=nope&gate=<x>'), PARSE)).toEqual(EMPTY_OUTLET_FILTERS);
  });

  it('sorts by gate only when a gate is known, and A to Z otherwise', () => {
    expect(effectiveSort(EMPTY_OUTLET_FILTERS, true)).toBe('gate');
    expect(effectiveSort(EMPTY_OUTLET_FILTERS, false)).toBe('name');
    expect(effectiveSort({ ...EMPTY_OUTLET_FILTERS, sort: 'gate' }, false)).toBe('name');
    expect(effectiveSort({ ...EMPTY_OUTLET_FILTERS, sort: 'terminal' }, true)).toBe('terminal');
    const gate = contextForGate('kul', 'T1', 'C9');
    const sorted = sortOutlets(
      [outlet({ id: 'm', name: 'Main', place: { gates: [], building: 'main', international: true } }), outlet({ id: 's', name: 'Sat', place: { gates: ['C'], building: 'satellite' } })],
      'gate',
      { gate },
    );
    expect(sorted.map((item) => item.id)).toEqual(['s', 'm']);
  });

  // Round 14 (spec 6.5): "More in {category}" replaces round 13's related outlets.
  it('offers more places in the same category: same terminal first, then pages, then A to Z, one tile per name', () => {
    const current = outlet({ id: 'here', name: 'Eraman Duty-Free Mall' });
    const others = [
      outlet({ id: 'other-terminal', name: 'Aardvark Duty Free', terminal: 'T2' }),
      outlet({ id: 'listing-b', name: 'Bravo Duty Free', href: undefined }),
      outlet({ id: 'listing-a', name: 'Alpha Duty Free', href: undefined }),
      outlet({ id: 'curated-z', name: 'Zulu Duty Free' }),
      outlet({ id: 'same-name', name: 'Eraman Duty-Free Mall', terminal: 'T2' }),
      outlet({ id: 'cafe', name: 'A Cafe', categoryKey: 'cafes', categoryLabel: 'Cafes' }),
      outlet({ id: 'two-categories', name: 'Charlie Gifts', categoryKey: 'gifts', categoryKeys: ['gifts', 'duty-free'], href: undefined }),
    ];
    expect(moreInCategory([current, ...others], current).map((item) => item.id)).toEqual(['curated-z', 'listing-a', 'listing-b', 'two-categories']);
    expect(moreInCategory([current, ...others], current, { limit: 6 }).map((item) => item.id)).toEqual(['curated-z', 'listing-a', 'listing-b', 'two-categories', 'other-terminal']);
    expect(moreInCategory([current], current)).toEqual([]);
    // A store listed twice, once with its lot code, shows once (the outlet's own terminal wins).
    const twice = [outlet({ id: 'h-t2', name: 'Heinemann Duty Free', terminal: 'T2' }), outlet({ id: 'h-t1', name: 'Heinemann Duty Free (S5-1a-01a)', href: undefined })];
    expect(moreInCategory([current, ...twice], current).map((item) => item.id)).toEqual(['h-t1']);
  });
});

describe('KLIA content as the pages see it', () => {
  const content = getAirportContent('kul');
  if (!content) throw new Error('KLIA content missing');
  const views = outletViews(content, 'en', getT('en'));

  it('builds a view for every published outlet with resolvable sources and a provenance', () => {
    expect(views.length).toBe(content.outlets.length);
    expect(views.length).toBeGreaterThan(0);
    for (const view of views) {
      expect(view.sourceIds.length).toBeGreaterThan(0);
      expect(['official', 'estimated']).toContain(view.provenance);
      expect(view.href).toBe(`/kul/shop-dine/${view.slug}`);
    }
  });

  it('marks outlets backed only by news or guides as estimated', () => {
    const t2Mall = content.outlets.find((item) => item.id === 'kul-t2-gateway-klia2');
    expect(t2Mall && outletProvenance(t2Mall)).toBe('estimated');
    const paul = content.outlets.find((item) => item.id === 'kul-t1-paul-le-cafe');
    expect(paul && outletProvenance(paul)).toBe('official');
  });

  it('publishes no hours or prices the sources do not give, so the coverage says so', () => {
    const stats = coverage(views);
    expect(stats.total).toBe(views.length);
    expect(stats.hours).toBe(0);
    expect(stats.price).toBe(0);
  });

  it('links to the official directory and lists lounges, the hotel and rest services', () => {
    expect(officialDirectory(content).map((link) => link.key)).toEqual(['dine', 'shop', 'services', 'airportPage']);
    const rest = restViews(content, 'en');
    expect(rest.some((item) => item.category === 'lounge')).toBe(true);
    expect(rest.some((item) => item.category === 'hotel')).toBe(true);
    expect(rest.every((item) => item.sources.length > 0)).toBe(true);
  });
});

describe('filters the data cannot serve (C-05)', () => {
  it('offers no filter that returns nothing for the KLIA directory, and drops one asked for in a link', () => {
    const kul = getAirportContent('kul');
    if (!kul) throw new Error('KUL content missing');
    const items = outletViews(kul, 'en', getT('en'));
    const available = filterAvailability(items);
    // Every offered filter returns at least one outlet on its own.
    const offered = [
      available.openNow ? { ...EMPTY_OUTLET_FILTERS, openNow: true } : undefined,
      available.halal ? { ...EMPTY_OUTLET_FILTERS, halal: true } : undefined,
      available.landside ? { ...EMPTY_OUTLET_FILTERS, zone: 'landside' as const } : undefined,
      available.airside ? { ...EMPTY_OUTLET_FILTERS, zone: 'airside' as const } : undefined,
    ].filter((filters) => filters !== undefined);
    for (const filters of offered) expect(filterOutlets(items, filters, Date.parse('2026-11-21T04:00:00Z')).length).toBeGreaterThan(0);
    // No outlet publishes machine-readable hours yet, so "Open now" is not offered and a link's
    // ?filters=open-now is dropped with its name instead of giving "0 of 8".
    expect(available.openNow).toBe(false);
    const parsed = parseOutletFilters(new URLSearchParams('filters=open-now,airside'), { categories: [], cuisines: [], terminals: ['T1', 'T2'], gateIds: [] });
    const { filters, dropped } = withoutUnavailable(parsed, available);
    expect(dropped).toEqual(['openNow']);
    expect(filters.openNow).toBe(false);
    expect(filters.zone).toBe('airside');
    expect(filterOutlets(items, filters, null).length).toBeGreaterThan(0);
  });

  it('keeps every filter when the data can serve it', () => {
    const items = [
      outlet({ id: 'a', name: 'A', hours: { kind: '24h' }, halal: 'certified', zone: 'landside', priceBand: 2 }),
      outlet({ id: 'b', name: 'B', zone: 'airside' }),
    ];
    const available = filterAvailability(items);
    expect(available).toEqual({ openNow: true, halal: true, landside: true, airside: true, price: true });
    const asked = { ...EMPTY_OUTLET_FILTERS, openNow: true, halal: true, zone: 'airside' as const, prices: [2 as const] };
    expect(withoutUnavailable(asked, available)).toEqual({ filters: asked, dropped: [] });
    expect(withoutUnavailable(asked, { ...available, airside: false, price: false }).dropped).toEqual(['airside', 'price']);
  });
});

// Round 12, part 2 (README observation 16): the shops page and the floor plan agree. Every KLIA
// outlet whose name is a published place on the terminal's plan carries that place's location (so
// its card never says "Location not published"), labelled with the listing, and links to it there.
describe('KLIA outlets the floor plan places', () => {
  const kul = getAirportContent('kul')!;
  const key = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  for (const lang of ['en', 'ms'] as const) {
    it(`show the published location and link to the plan (${lang})`, () => {
      const views = outletViews(kul, lang, getT(lang));
      const placed = views.filter((view) => {
        const map = kul.maps.find((model) => model.terminal === view.terminal);
        return map?.pois.some((poi) => poi.asPublished && key(poi.name.en) === key(view.name));
      });
      // PAUL Le Cafe and Kapten Batik at least: the test is not empty.
      expect(placed.map((view) => view.name)).toEqual(expect.arrayContaining(['PAUL Le Cafe', 'Kapten Batik']));
      for (const view of placed) {
        expect(view.locationNote, view.name).toBeDefined();
        expect(view.locationNote, view.name).not.toBe(getT(lang)('commercePages.card.locationNotPublished'));
        expect(view.published?.asPublished, view.name).toMatch(/\S/);
        expect(view.sourceIds, view.name).toContain('mahb-klia1-shop-dine-listing');
        expect(view.mapHref, view.name).toMatch(/^\/kul\/map\?t=T1&level=[A-Z0-9]+&poi=/);
      }
      const paul = views.find((view) => view.name === 'PAUL Le Cafe')!;
      expect(paul.published?.asPublished).toBe('SATELLITE BUILDING MEZZANINE, SAT-M-A17');
      expect(paul.mapHref).toBe('/kul/map?t=T1&level=SATM&poi=paul-le-cafe-sat-m-a17');
      expect(paul.zone).toBe('airside');
      expect(views.find((view) => view.name === 'Kapten Batik')?.published?.asPublished).toBe('SATELLITE BUILDING PASSENGER, SAT-P-A10');
    });
  }
});

describe('round 13: the directory over Malaysia Airports’ listing', () => {
  const t = getT('en');
  const kul = getAirportContent('kul')!;

  it('filters by any of a place’s categories, by floor-plan level and by the gate’s published area', () => {
    const items = [
      outlet({ id: 'a', name: 'Cafe Bar', kind: 'dine', categoryKey: 'restaurants', categoryKeys: ['restaurants', 'cafes'], terminal: 'T2', levelId: 'L3', place: { gates: ['P', 'Q'] } }),
      outlet({ id: 'b', name: 'Shop', terminal: 'T2', levelId: 'L1A', place: { gates: ['J'] } }),
    ];
    const none = { query: '', categories: [], cuisines: [], halal: false, openNow: false, near: false, prices: [] };
    expect(filterOutlets(items, { ...none, categories: ['cafes'] }, null).map((item) => item.id)).toEqual(['a']);
    expect(filterOutlets(items, { ...none, level: 'T2-L1A' }, null).map((item) => item.id)).toEqual(['b']);
    const gate = gateContextFor('kul', 'T2-P16');
    expect(filterOutlets(items, { ...none, near: true }, null, gate).map((item) => item.id)).toEqual(['a']);
  });

  it('reads and writes level and near in the URL, near only with a gate', () => {
    const parsed = parseOutletFilters(new URLSearchParams('level=T1-L5&near=1&gate=T2-P16'), { ...PARSE, terminals: ['T1', 'T2'], levels: ['T1-L5'] });
    expect(parsed.level).toBe('T1-L5');
    expect(parsed.near).toBe(true);
    expect(writeOutletFilters(new URLSearchParams(), parsed).toString()).toBe('level=T1-L5&near=1&gate=T2-P16');
    expect(writeOutletFilters(new URLSearchParams(), { ...parsed, gate: undefined }).toString()).toBe('level=T1-L5');
    expect(parseOutletFilters(new URLSearchParams('level=T9-X'), { ...PARSE, terminals: ['T1', 'T2'], levels: ['T1-L5'] }).level).toBeUndefined();
  });

  it('builds listing cards with the published location, hours, Official and the plan link, and no page of their own', () => {
    const views = directoryViews(kul, 'en', t);
    const starbucks = views.find((view) => view.id === 'starbucks-cpi-4-a03')!;
    expect(starbucks.href).toBeUndefined();
    expect(starbucks.mapHref).toBe('/kul/map?t=T1&level=GATES&poi=starbucks-cpi-4-a03');
    expect(starbucks.published?.asPublished).toBe('CONTACT PIER INTERNATIONAL, CPI-4-A03');
    expect(starbucks.hours).toEqual({ kind: '24h' });
    expect(starbucks.provenance).toBe('official');
    expect(starbucks.zone).toBe('airside');
    // The curated outlet merged with its listing record keeps its page and halal status, and gains the level.
    const paul = views.find((view) => view.id === 'kul-t1-paul-le-cafe')!;
    expect(paul.href).toBe('/kul/shop-dine/paul-le-cafe');
    expect(paul.halal).toBe('certified');
    expect(paul.levelId).toBe('SATM');
    expect(views.some((view) => view.id === 'paul-le-cafe-sat-m-a17')).toBe(false);
    // Search works on listing cards without a stored search text.
    expect(filterOutlets(views, { query: 'CPI-4-A03', categories: [], cuisines: [], halal: false, openNow: false, near: false, prices: [] }, null).map((view) => view.id)).toEqual(['starbucks-cpi-4-a03']);
  });
});

describe('round 14: the A to Z store directory (spec 6.3, S-T8)', () => {
  const kul = getAirportContent('kul')!;

  it('groups by the first letter of the name, accents and case ignored, digits and symbols under "#" after Z', () => {
    expect(azKey('Starbucks')).toBe('S');
    expect(azKey('gateway@klia2')).toBe('G');
    expect(azKey('Éclair House')).toBe('E');
    expect(azKey('  ombak')).toBe('O');
    expect(azKey('7-Eleven CAFe')).toBe('#');
    expect(azKey('% Arabica')).toBe('#');
    expect(azKey('4Fingers')).toBe('#');
    expect(AZ_KEYS).toHaveLength(27);
    expect(AZ_KEYS.at(-1)).toBe('#');
    expect(azId('#')).toBe('az-hash');
    expect(azId('Q')).toBe('az-q');

    const items = ['Zus Coffee', '7-Eleven', 'apple', 'Ácaí Bowl', 'Banana', '% Arabica', 'Ahh Yum'].map((name, index) => outlet({ id: `o${index}`, name }));
    const groups = groupAz(items, 'en');
    expect(groups.map((group) => group.key)).toEqual(['A', 'B', 'Z', '#']);
    expect(groups[0].items.map((item) => item.name)).toEqual(['Ácaí Bowl', 'Ahh Yum', 'apple']);
    expect(groups[3].items.map((item) => item.name)).toEqual(['% Arabica', '7-Eleven']);
  });

  it('files and sorts by the name the plate shows (polish X2): "ARABICA", shown as "% Arabica", is under "#"', () => {
    const arabica = outlet({ id: 'arabica', name: 'ARABICA', display: '% Arabica' });
    const items = [outlet({ id: 'a', name: 'Airside Shop' }), arabica, outlet({ id: 'b', name: 'Asia Street Cooking' }), outlet({ id: 'c', name: '7-Eleven' })];
    const groups = groupAz(items, 'en');
    expect(groups.map((group) => group.key)).toEqual(['A', '#']);
    expect(groups[0].items.map((item) => item.id)).toEqual(['a', 'b']);
    expect(groups[1].items.map((item) => item.id)).toEqual(['arabica', 'c']);
    expect(compareNames(arabica, outlet({ id: 'd', name: 'Airside Shop' }), 'en')).toBeLessThan(0);
    // In the KLIA directory, both languages.
    for (const lang of ['en', 'ms'] as const) {
      const views = directoryViews(kul, lang, getT(lang));
      const hash = groupAz(views, lang).find((group) => group.key === '#')!;
      const view = hash.items.find((item) => item.name === 'ARABICA')!;
      expect(view, lang).toBeDefined();
      expect(view.display).toBe('% Arabica');
      expect(view.markNamed).toBe(true);
      expect(groupAz(views, lang).find((group) => group.key === 'A')!.items.some((item) => item.name === 'ARABICA'), lang).toBe(false);
    }
  });

  it('no two KLIA tiles look the same (polish X2): one casing per brand, and a small line for every repeated name', () => {
    for (const lang of ['en', 'ms'] as const) {
      const views = directoryViews(kul, lang, getT(lang));
      // What a tile shows: the mark (or the name as the plate sets it), the small line, the category and where.
      const looks = views.map((view) => [view.mark?.src ?? (view.display ?? view.name.replace(/\s*\([^)]*\)$/, '')).toLowerCase(), view.note ?? '', tileCategory(view), view.terminal, view.zone].join('|'));
      const repeated = looks.filter((look, index) => looks.indexOf(look) !== index);
      expect(repeated, lang).toEqual([]);
      const byId = new Map(views.map((view) => [view.id, view]));
      // Old Town White Coffee: four outlets in Terminal 2, each says where it is.
      expect(['old-town-white-coffee-s1-1a-a01', 'old-town-white-coffee-s3-1a-a17', 'old-town-white-coffee-s3-2-a10', 'old-town-white-coffee-s2-3-l05'].map((id) => byId.get(id)!.note)).toEqual(
        lang === 'en' ? ['Level 1A, gate J', 'Level 1A, gate K', 'Level 2, gate L', 'Level 3'] : ['Aras 1A, pintu J', 'Aras 1A, pintu K', 'Aras 2, pintu L', 'Aras 3'],
      );
      // Two outlets in one place: the lot code (the listing's own name carries it).
      expect(byId.get('heinemann-duty-free-s5-1a-01a')!.note).toBe('S5-1a-01a');
      // A mark that stands for an outlet named otherwise says the outlet's own words.
      expect(views.find((view) => view.name === 'McCafé')!.note).toBe('McCafé');
      expect(views.find((view) => view.name === 'Heinemann Duty Free Emporium')!.note).toBe('Duty Free Emporium');
      // One casing for one brand's spellings; the listed name is kept.
      const ahh = views.filter((view) => view.name.toLowerCase() === 'ahh yum');
      expect(ahh.map((view) => view.display ?? view.name)).toEqual(['Ahh Yum', 'Ahh Yum', 'Ahh Yum']);
      expect(ahh.map((view) => view.name)).toContain('AHH YUM');
      // A name listed once, with no lot code, has no small line.
      expect(views.find((view) => view.name === 'Kapten Batik')?.note).toBeUndefined();
    }
  });

  it('sorts names in the page language and keeps both terminals of a name together', () => {
    const t1 = outlet({ id: 'a', name: 'Eraman Duty-Free Mall', terminal: 'T1' });
    const t2 = outlet({ id: 'b', name: 'Eraman Duty-Free Mall', terminal: 'T2' });
    expect(compareNames(t2, t1, 'ms')).toBeGreaterThan(0);
    expect(sortOutlets([t2, outlet({ id: 'c', name: 'Bata' }), t1], 'name', { lang: 'ms' }).map((item) => item.id)).toEqual(['c', 'a', 'b']);
    expect(sortOutlets([t2, outlet({ id: 'c', name: 'Bata', terminal: 'T2' }), t1], 'terminal', { lang: 'en' }).map((item) => item.id)).toEqual(['a', 'c', 'b']);
  });

  it('opens a shared ?sort=suggested link in A to Z order, and reports nothing dropped', () => {
    const parsed = parseOutletFilters(new URLSearchParams('sort=suggested&kind=dine'), PARSE);
    expect(parsed.sort).toBeUndefined();
    expect(parsed.kind).toBe('dine');
    expect(effectiveSort(parsed, false)).toBe('name');
    expect(withoutUnavailable(parsed, filterAvailability([outlet({ id: 'a', name: 'A' })])).dropped).toEqual([]);
    expect(parseOutletFilters(new URLSearchParams('sort=terminal'), PARSE).sort).toBe('terminal');
  });

  it('every KLIA place is in exactly one letter group, in both languages', () => {
    for (const lang of ['en', 'ms'] as const) {
      const views = directoryViews(kul, lang, getT(lang));
      const groups = groupAz(views, lang);
      expect(groups.reduce((sum, group) => sum + group.items.length, 0)).toBe(views.length);
      expect(new Set(groups.flatMap((group) => group.items.map((item) => item.id))).size).toBe(views.length);
      // 7-Eleven and 4Fingers-style names are in "#", the last group.
      expect(groups.at(-1)?.key).toBe('#');
      expect(groups.at(-1)?.items.some((item) => item.name.startsWith('7-Eleven'))).toBe(true);
    }
  });

  it('orders the category filter by how many places each holds, largest first', () => {
    const views = directoryViews(kul, 'en', getT('en'));
    const options = categoryOptions(views, {}, 'en');
    for (let index = 1; index < options.length; index += 1) expect(options[index - 1].total).toBeGreaterThanOrEqual(options[index].total);
    expect(options[0].key).toBe('cafes');
    const cafes = options[0];
    expect(cafes.total).toBe(views.filter((view) => (view.categoryKeys ?? [view.categoryKey]).includes('cafes')).length);
  });

  it('counts shops, places to eat and services', () => {
    const views = directoryViews(kul, 'en', getT('en'));
    const counts = kindCounts(views);
    expect(counts.shop + counts.dine + counts.service).toBe(views.length);
    expect(kindCounts(views.filter((view) => view.terminal === 'T1'))).toEqual({ shop: 63, dine: 51, service: 0 });
  });

  it('says open until, closed until, open 24 hours, the published hours before the clock is read, or none', () => {
    const noon = Date.parse('2026-12-07T12:00:00+08:00');
    const early = Date.parse('2026-12-07T05:00:00+08:00');
    const late = Date.parse('2026-12-08T00:15:00+08:00');
    const daily = { kind: 'daily' as const, open: '06:00', close: '00:30' };
    expect(outletStatus(daily, noon)).toEqual({ kind: 'open', until: '00:30' });
    expect(outletStatus(daily, late)).toEqual({ kind: 'open', until: '00:30' });
    expect(outletStatus(daily, early)).toEqual({ kind: 'closed', opens: '06:00' });
    expect(outletStatus(daily, null)).toEqual({ kind: 'hours', open: '06:00', close: '00:30' });
    expect(outletStatus({ kind: '24h' }, null)).toEqual({ kind: 'allDay' });
    expect(outletStatus({ kind: 'daily', open: '00:00', close: '00:00' }, noon)).toEqual({ kind: 'allDay' });
    expect(outletStatus({ kind: 'text', text: 'Varies' }, noon)).toEqual({ kind: 'text' });
    expect(outletStatus(undefined, noon)).toEqual({ kind: 'none' });
  });

  it('finds the brand mark of a place by its listed name, one ink unless flagged, and only when it fits the tile', () => {
    // Every spelling of a brand with a built mark finds it; other names do not.
    expect(brandIdForName('McDonald’s (S5-1a-A10)')).toBe('mcdonalds');
    expect(brandIdForName('Subway')).toBe('subway');
    expect(brandIdForName('Eye Spy & Lacoste')).toBeUndefined();
    expect(markForName('Eraman Duty-Free Mall')).toBeUndefined();
    // Every built brand mark is found under each of its spellings, and is on the tile when fitLogo fits it there.
    for (const [id, file] of Object.entries(BRAND_LOGO_FILES)) {
      const spellings = Object.keys(BRAND_NAMES).filter((name) => BRAND_NAMES[name] === id);
      expect(spellings.length, id).toBeGreaterThan(0);
      for (const spelling of spellings) {
        const mark = markForName(spelling);
        expect(mark?.id, spelling).toBe(id);
        expect(mark?.fit.tile === null, spelling).toBe(fitLogo(file!.ratio, BOXES.tile) === null);
      }
    }
    // Places in the KLIA directory that show a mark: every one has a manifest file that fits the tile.
    const views = directoryViews(kul, 'en', getT('en'));
    const marked = views.filter((view) => markForName(view.name)?.fit.tile);
    for (const view of marked) expect(brandIdForName(view.name), view.name).toBeDefined();
    console.info(`KLIA places with a mark on their tile: ${marked.length} of ${views.length}`);
    // Polish F1: the views carry exactly those marks to the tiles (the tiles' client code imports no logo files).
    expect(views.filter((view) => view.mark).map((view) => view.id)).toEqual(marked.map((view) => view.id));
    for (const view of views) expect(view.mark, view.name).toEqual(tileMark(view.name));
    expect(marked.length).toBe(62);
  });

  it('names one category on a tile (the first of several, or the cuisine)', () => {
    expect(tileCategory({ categoryLabel: 'Restaurants · Cafes' })).toBe('Restaurants');
    expect(tileCategory({ categoryLabel: 'Cafes', cuisine: 'Japanese' })).toBe('Japanese');
  });
});
