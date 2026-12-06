/**
 * Places (round 13): one source of truth for the places Malaysia Airports publishes.
 *
 * Every record is DERIVED from the floor-plan data (`src/content/floorplans/*`, registered on the
 * airport's maps), never copied: a published place is a map point that carries a `precision` (drawn
 * inside its published area) or a map `unplaced` listing (published, not drawable). Illustrative
 * points (`demo`) and the prototype's own landmarks (check-in rows, gates, kerbs) are not places.
 * The eight curated KLIA outlets (`content.outlets`) that name a listing record through `mapPoint`
 * are merged into it (`outlet`), and only they can add a halal status: the listing publishes none.
 *
 * Read-only API (server, route handlers and Node tests; it reads `@/content`, so never import it
 * from a Client Component). Results are frozen, shared arrays: do not mutate them.
 *
 *   getPlaces(airport?)            Every published place of an airport (default `kul`), plan order.
 *   getPlace(id, airport?)         One place by its id (the map point or listing id), or undefined.
 *   placeFacts(id, airport?)       A place with its facts in both languages, ready for an answer:
 *                                  where (level and location), hours, side of security, halal,
 *                                  the source with its date, and the floor-plan link.
 *   findPlaces(query, filters?)    Places whose name, category, kind, location or lot match every
 *                                  word of `query` (English or Malay, case and accents ignored),
 *                                  best name match first; `filters` narrows by airport, terminal,
 *                                  group, kind, category, level, side, gate letter and open at.
 *   placeCounts(filters?)          How many places per kind, after the same filters.
 *   isPlaceOpenAt(place, at)       true or false from the published hours on the Kuala Lumpur
 *                                  clock; undefined when hours are not published (never "open").
 *   placesNearGate(airport, terminal, gate)  Places whose published area names the gate's letter
 *                                  ("Level 3 - GATE P and Q"), airside. An estimate: say so.
 *   placeGroup(kind)               `shop`, `dine`, `lounge`, `transport` or `facility`.
 *
 * @example findPlaces('pharmacy', { terminal: 'T2' })[0]?.name.en  // 'Caring Pharmacy'
 * @example placeFacts('caring-pharmacy-s2-3-a42')?.hours?.en       // 'Daily, 07:00 to 23:00'
 */
import { getAirportContent, getSource, isMultiTerminal, pick, terminalLabel, type AirportContent, type Lang, type LocalizedText } from '../index';
import { FACILITY_CATEGORIES, FACILITY_CATEGORY_META, MAP_POI_KIND_LABELS, lt, type MapPrecision } from '../values';
import type { FacilityCategory, Hours, MapListing, MapModel, MapPoi, MapPoiKind, MapZone, TerminalId } from '../types';
import { FLOOR_PLAN_CATEGORIES, type FloorPlanCategory } from '../floorplans/shared';
import { isOpenAt, type Instant } from '@/lib/time';

/** What a place is for, as the site's pages split them. */
export type PlaceGroup = 'shop' | 'dine' | 'lounge' | 'transport' | 'facility';

export const PLACE_GROUPS: readonly PlaceGroup[] = ['shop', 'dine', 'lounge', 'transport', 'facility'];

/** One place Malaysia Airports publishes, as the floor plan holds it. */
export interface Place {
  /** The map point or listing id: stable, and the `poi` of the floor-plan link. */
  id: string;
  /** Airport slug (`kul`). */
  airport: string;
  terminal: TerminalId;
  name: LocalizedText;
  /** A brand or trading name, the same in every language. */
  brand: boolean;
  kind: MapPoiKind;
  group: PlaceGroup;
  /** The published category in both languages ("Restaurants · Cafes"), when published. */
  category?: LocalizedText;
  /** Keys of the published categories (`restaurants`, `cafes`); empty when none is published. */
  categoryKeys: FloorPlanCategory[];
  /** The level, when the source names it (`L3`, with its name). */
  level?: { id: string; name: LocalizedText };
  /** The published area the place is drawn in, with the area's published names. */
  area?: { id: string; name: LocalizedText; published: string[] };
  /** This prototype's reading of the published location, in both languages. */
  location: LocalizedText;
  /** The zone and location exactly as Malaysia Airports publishes them, when it does. */
  asPublished?: { zone?: string; location: string };
  /** Published lot codes, unchanged (`S2-3-A42`). */
  lots: string[];
  /** Before (`landside`) or after (`airside`) security, as published. */
  side?: 'landside' | 'airside';
  /** Opening hours, only as published. */
  hours?: Hours;
  /** Halal status, only where a source publishes it (today: a curated outlet). */
  halal?: 'certified' | 'pork-free' | 'non-halal';
  /** Gate letters the place's published area names (plan proximity): `['P', 'Q']`. */
  gates: string[];
  /** The building, when the area is in one (`satellite`) or in the main terminal (`main`). */
  building?: 'main' | 'satellite';
  /** True when drawn on the plan; false for a published place the plan lists but cannot draw. */
  drawn: boolean;
  precision?: MapPrecision;
  /** `official` when an authoritative source publishes it (every listing record is). */
  provenance: 'official' | 'estimated';
  sources: string[];
  /** The date the plan's data was read from the source (`YYYY-MM-DD`). */
  asOf?: string;
  /**
   * Locale-free floor-plan link: `/kul/map?t=T2&level=L3&poi=<id>` for a drawn place; the plan's
   * list of places it cannot draw (`/kul/map?t=T1#map-unplaced-title`) for the others.
   */
  mapHref: string;
  /** The curated outlet merged into this place, with its own page. */
  outlet?: { id: string; slug: string; href: string };
  /** The facility record the place stands for, when there is one. */
  facility?: string;
}

const GROUP_OF: Partial<Record<MapPoiKind, PlaceGroup>> = {
  shop: 'shop',
  dine: 'dine',
  lounge: 'lounge',
  hotel: 'lounge',
  taxi: 'transport',
  bus: 'transport',
  train: 'transport',
  parking: 'transport',
  shuttle: 'transport',
  'car-rental': 'transport',
};

/** The group a kind belongs to. */
export function placeGroup(kind: MapPoiKind): PlaceGroup {
  return GROUP_OF[kind] ?? 'facility';
}

const CATEGORY_BY_LABEL = new Map<string, FloorPlanCategory>(
  (Object.entries(FLOOR_PLAN_CATEGORIES) as [FloorPlanCategory, LocalizedText][]).map(([key, text]) => [text.en, key]),
);

function categoryKeysOf(category: LocalizedText | undefined): FloorPlanCategory[] {
  if (!category) return [];
  return category.en.split(' · ').flatMap((label) => {
    const key = CATEGORY_BY_LABEL.get(label);
    return key ? [key] : [];
  });
}

/**
 * Gate letters an area names: its published names ("LEVEL 2- GATE L", "Level 3 - GATE P and Q") or,
 * at KLIA Terminal 1, the prototype's name for the published area ("Contact Pier, domestic area:
 * gates A and B", "Satellite Building: C gates"), which rests on the airlines' published guides.
 */
function gatesOfArea(zone: MapZone | undefined): string[] {
  if (!zone) return [];
  const letters = new Set<string>();
  for (const name of zone.published ?? []) {
    const match = /\bGATES? ([A-Z])\b(?:\s+(?:and|&)\s+([A-Z])\b)?/i.exec(name);
    if (match) for (const letter of match.slice(1)) if (letter) letters.add(letter.toUpperCase());
  }
  const own = /\bgates ([A-Z]) and ([A-Z])\b|\b([A-Z]) gates\b/.exec(zone.name.en);
  if (own) for (const letter of own.slice(1)) if (letter) letters.add(letter);
  return [...letters];
}

function buildingOf(zone: MapZone | undefined, location: string): 'main' | 'satellite' | undefined {
  if (zone?.kind === 'satellite' || /satellite/i.test(location)) return 'satellite';
  if (/main terminal|\bMTB\b|contact pier/i.test(`${zone?.name.en ?? ''} ${location}`)) return 'main';
  return undefined;
}

const AUTHORITATIVE = new Set(['official', 'government', 'operator']);

function provenanceOf(sources: readonly string[]): 'official' | 'estimated' {
  return sources.some((id) => AUTHORITATIVE.has(getSource(id)?.kind ?? '')) ? 'official' : 'estimated';
}

function mapHrefFor(content: AirportContent, map: MapModel, id: string, level: string | undefined, drawn: boolean): string {
  const terminal = isMultiTerminal(content.airport) ? `t=${map.terminal}` : '';
  if (!drawn) return `/${content.airport.slug}/map${terminal ? `?${terminal}` : ''}#map-unplaced-title`;
  const query = [terminal, level ? `level=${encodeURIComponent(level)}` : '', `poi=${encodeURIComponent(id)}`].filter(Boolean).join('&');
  return `/${content.airport.slug}/map?${query}`;
}

function fromRecord(
  content: AirportContent,
  map: MapModel,
  record: (MapPoi & { drawn: true }) | (MapListing & { drawn: false }),
): Place {
  const zones = new Map(map.zones.map((zone) => [zone.id, zone]));
  const zone = record.drawn && record.zone ? zones.get(record.zone) : undefined;
  const levelId = record.level;
  const level = levelId ? map.levels.find((item) => item.id === levelId) : undefined;
  const outlet = content.outlets.find((item) => item.mapPoint === record.id);
  const facility =
    (record.drawn && record.ref?.type === 'facility' ? record.ref.id : undefined) ?? content.facilities.find((item) => item.mapPoint === record.id)?.id;
  const sources = [...(record.sources ?? [])];
  const location = record.location ?? zone?.name ?? lt('Location not published', 'Lokasi tidak diterbitkan');
  const place: Place = {
    id: record.id,
    airport: content.airport.slug,
    terminal: map.terminal,
    name: record.name,
    brand: record.brand === true,
    kind: record.kind,
    group: placeGroup(record.kind),
    categoryKeys: categoryKeysOf(record.category),
    location,
    lots: [...(record.lots ?? [])],
    gates: gatesOfArea(zone),
    drawn: record.drawn,
    provenance: record.drawn && record.provenance === 'estimated' ? 'estimated' : provenanceOf(sources),
    sources,
    mapHref: mapHrefFor(content, map, record.id, levelId, record.drawn),
  };
  if (record.category) place.category = record.category;
  if (level) place.level = { id: level.id, name: level.name };
  if (zone) place.area = { id: zone.id, name: zone.name, published: [...(zone.published ?? [])] };
  if (record.asPublished) place.asPublished = { ...record.asPublished };
  if (record.side) place.side = record.side;
  if (record.hours) place.hours = record.hours;
  const building = buildingOf(zone, `${record.asPublished?.location ?? ''} ${location.en}`);
  if (building) place.building = building;
  if (record.drawn && record.precision) place.precision = record.precision;
  const asOf = record.asOf ?? map.asOf;
  if (asOf) place.asOf = asOf;
  if (outlet) {
    place.outlet = { id: outlet.id, slug: outlet.slug, href: `/${content.airport.slug}/shop-dine/${outlet.slug}` };
    if (outlet.halal) place.halal = outlet.halal;
  }
  if (facility) place.facility = facility;
  return Object.freeze(place);
}

const CACHE = new Map<string, readonly Place[]>();

/** Every published place of an airport, in plan order (Terminal 1 first, drawn before listed). */
export function getPlaces(airport = 'kul'): readonly Place[] {
  const cached = CACHE.get(airport);
  if (cached) return cached;
  const content = getAirportContent(airport);
  const places: Place[] = [];
  for (const map of content?.maps ?? []) {
    for (const poi of map.pois) {
      if (!poi.precision || poi.provenance === 'demo') continue;
      places.push(fromRecord(content!, map, { ...poi, drawn: true }));
    }
    for (const item of map.unplaced ?? []) places.push(fromRecord(content!, map, { ...item, drawn: false }));
  }
  const frozen = Object.freeze(places);
  CACHE.set(content?.airport.slug ?? airport, frozen);
  CACHE.set(airport, frozen);
  return frozen;
}

/** One place by id. */
export function getPlace(id: string, airport = 'kul'): Place | undefined {
  return getPlaces(airport).find((place) => place.id === id);
}

/* -------------------------------------------------------------------------------------------
 * Search and filters
 * ---------------------------------------------------------------------------------------- */

export interface PlaceFilters {
  airport?: string;
  terminal?: TerminalId;
  groups?: readonly PlaceGroup[];
  kinds?: readonly MapPoiKind[];
  categories?: readonly FloorPlanCategory[];
  level?: string;
  side?: 'landside' | 'airside';
  /** A gate (`P16`) or its letter (`P`): keeps places whose published area names that letter. */
  gate?: string;
  /** Keeps places open at this instant by their published hours (unknown hours never count). */
  openAt?: Instant;
  halal?: boolean;
}

/** Lower-case, accents removed, punctuation as spaces. */
export function normalisePlaceText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function kindLabel(kind: MapPoiKind): LocalizedText {
  return (FACILITY_CATEGORIES as readonly string[]).includes(kind)
    ? FACILITY_CATEGORY_META[kind as FacilityCategory].label
    : MAP_POI_KIND_LABELS[kind as Exclude<MapPoiKind, FacilityCategory>];
}

/** Everyday words that name a kind or category in another way (both languages). */
const PLACE_SYNONYMS: Readonly<Record<string, readonly string[]>> = {
  coffee: ['cafe', 'kafe'],
  kopi: ['cafe', 'kafe'],
  food: ['food and drink', 'restaurant', 'cafe'],
  eat: ['food and drink', 'restaurant', 'cafe'],
  makan: ['makanan', 'restoran', 'kafe'],
  makanan: ['makanan', 'restoran'],
  sim: ['telecommunications', 'telekomunikasi', 'sim cards'],
  telco: ['telecommunications'],
  pharmacy: ['pharmacy', 'farmasi'],
  farmasi: ['farmasi', 'pharmacy'],
  chemist: ['pharmacy'],
  money: ['bureau de change', 'money changer'],
  exchange: ['bureau de change', 'money changer'],
  pengurup: ['pengurup wang'],
  atm: ['atm', 'banking'],
  bank: ['banking', 'bank'],
  surau: ['surau', 'prayer'],
  prayer: ['prayer', 'surau'],
  doctor: ['clinic', 'medical'],
  klinik: ['klinik', 'clinic'],
  duty: ['duty free', 'emporium'],
};

/**
 * The names Malaysia Airports' own pages use for the KLIA terminals ("klia2" in the listing's title
 * "Shop, Dine & Services: klia2", "klia1" in its addresses), so a search in those words finds them.
 */
const TERMINAL_ALIASES: Readonly<Record<string, string>> = { 'kul:T1': 'klia1 t1', 'kul:T2': 'klia2 t2' };

function searchText(place: Place): string {
  const kind = kindLabel(place.kind);
  return normalisePlaceText(
    [
      place.name.en,
      // The terminal's names, so "pharmacy klia2" or "farmasi terminal 2" find the place.
      ...(['en', 'ms'] as const).flatMap((lang) => [terminalLabel(place.airport, place.terminal, lang), terminalLabel(place.airport, place.terminal, lang, { short: true })]),
      TERMINAL_ALIASES[`${place.airport}:${place.terminal}`] ?? '',
      place.name.ms ?? '',
      kind.en,
      kind.ms ?? '',
      place.category?.en ?? '',
      place.category?.ms ?? '',
      place.location.en,
      place.location.ms ?? '',
      place.asPublished?.location ?? '',
      place.asPublished?.zone ?? '',
      place.level?.name.en ?? '',
      place.level?.name.ms ?? '',
      place.lots.join(' '),
    ].join(' '),
  );
}

const TEXT = new WeakMap<Place, string>();
function textOf(place: Place): string {
  let text = TEXT.get(place);
  if (text === undefined) {
    text = searchText(place);
    TEXT.set(place, text);
  }
  return text;
}

function matches(place: Place, tokens: readonly string[]): boolean {
  const text = textOf(place);
  const padded = ` ${text} `;
  return tokens.every((token) => padded.includes(` ${token}`) || (PLACE_SYNONYMS[token] ?? []).some((alt) => padded.includes(` ${alt}`)));
}

/** The letter of a gate (`P16` gives `P`); a bare letter is kept. */
function gateLetterOf(gate: string): string | undefined {
  const match = /^\s*([A-Z])/i.exec(gate);
  return match ? match[1].toUpperCase() : undefined;
}

function passes(place: Place, filters: PlaceFilters): boolean {
  if (filters.terminal && place.terminal !== filters.terminal) return false;
  if (filters.groups && filters.groups.length > 0 && !filters.groups.includes(place.group)) return false;
  if (filters.kinds && filters.kinds.length > 0 && !filters.kinds.includes(place.kind)) return false;
  if (filters.categories && filters.categories.length > 0 && !place.categoryKeys.some((key) => filters.categories!.includes(key))) return false;
  if (filters.level && place.level?.id !== filters.level) return false;
  if (filters.side && place.side !== filters.side) return false;
  if (filters.halal && place.halal !== 'certified') return false;
  if (filters.gate) {
    const letter = gateLetterOf(filters.gate);
    if (!letter || place.side === 'landside' || !place.gates.includes(letter)) return false;
  }
  if (filters.openAt !== undefined && isPlaceOpenAt(place, filters.openAt) !== true) return false;
  return true;
}

function nameScore(place: Place, query: string): number {
  if (!query) return 0;
  const names = [place.name.en, place.name.ms ?? ''].map(normalisePlaceText);
  if (names.includes(query)) return 3;
  if (names.some((name) => name.startsWith(query))) return 2;
  return names.some((name) => name.includes(query)) ? 1 : 0;
}

/**
 * Places matching every word of `query` (empty query: every place) and the filters, best name
 * match first, then drawn before listed, then plan order.
 */
export function findPlaces(query: string, filters: PlaceFilters = {}): Place[] {
  const normal = normalisePlaceText(query);
  const tokens = normal.split(' ').filter(Boolean);
  return getPlaces(filters.airport ?? 'kul')
    .map((place, index) => ({ place, index }))
    .filter(({ place }) => passes(place, filters) && (tokens.length === 0 || matches(place, tokens)))
    .sort((a, b) => nameScore(b.place, normal) - nameScore(a.place, normal) || Number(b.place.drawn) - Number(a.place.drawn) || a.index - b.index)
    .map(({ place }) => place);
}

/** Places per kind after the filters (kinds with none are left out). */
export function placeCounts(filters: PlaceFilters = {}): Partial<Record<MapPoiKind, number>> {
  const counts: Partial<Record<MapPoiKind, number>> = {};
  for (const place of getPlaces(filters.airport ?? 'kul')) if (passes(place, filters)) counts[place.kind] = (counts[place.kind] ?? 0) + 1;
  return counts;
}

/** Open or closed at `at` (Kuala Lumpur time) from the published hours; undefined when not published. */
export function isPlaceOpenAt(place: Pick<Place, 'hours'>, at: Instant): boolean | undefined {
  return isOpenAt(place.hours, at);
}

/** Airside places whose published area names the gate's letter. An estimate of "near": label it so. */
export function placesNearGate(airport: string, terminal: TerminalId, gate: string, groups: readonly PlaceGroup[] = ['dine', 'shop']): Place[] {
  return findPlaces('', { airport, terminal, gate, groups });
}

/* -------------------------------------------------------------------------------------------
 * Facts for an answer
 * ---------------------------------------------------------------------------------------- */

export interface PlaceFacts {
  place: Place;
  /** Level and location in words: "Level 3: departures. Level 3, after security, lot S2-3-A42". */
  where: LocalizedText;
  /** "Open 24 hours" or "Daily, 07:00 to 23:00"; undefined when not published. */
  hours?: LocalizedText;
  side?: LocalizedText;
  halal?: LocalizedText;
  kind: LocalizedText;
  /** The source that publishes it, with the date the plan read it. */
  source?: { id: string; publisher: string; title: string; url: string; asOf?: string };
}

function hoursText(hours: Hours | undefined): LocalizedText | undefined {
  if (!hours) return undefined;
  if (hours.kind === '24h') return lt('Open 24 hours', 'Dibuka 24 jam');
  if (hours.kind === 'daily') return lt(`Daily, ${hours.open} to ${hours.close}`, `Setiap hari, ${hours.open} hingga ${hours.close}`);
  return hours.text;
}

const HALAL_TEXT: Record<NonNullable<Place['halal']>, LocalizedText> = {
  certified: lt('Halal certified', 'Disahkan halal'),
  'pork-free': lt('Pork-free', 'Bebas babi'),
  'non-halal': lt('Not halal', 'Tidak halal'),
};

/** A place's facts in both languages, or undefined for an unknown id. */
export function placeFacts(id: string, airport = 'kul'): PlaceFacts | undefined {
  const place = getPlace(id, airport);
  if (!place) return undefined;
  const where = place.level
    ? lt(`${place.level.name.en}. ${place.location.en}`, `${pick(place.level.name, 'ms')}. ${pick(place.location, 'ms')}`)
    : place.location;
  const facts: PlaceFacts = { place, where, kind: kindLabel(place.kind) };
  const hours = hoursText(place.hours);
  if (hours) facts.hours = hours;
  if (place.side) facts.side = place.side === 'airside' ? lt('After security', 'Selepas pemeriksaan keselamatan') : lt('Before security', 'Sebelum pemeriksaan keselamatan');
  if (place.halal) facts.halal = HALAL_TEXT[place.halal];
  const source = place.sources.map((sourceId) => getSource(sourceId)).find((item) => item !== undefined);
  if (source) facts.source = { id: source.id, publisher: source.publisher, title: source.title, url: source.url, ...(place.asOf ? { asOf: place.asOf } : {}) };
  return facts;
}

/** The place's name in a language. */
export function placeName(place: Pick<Place, 'name'>, lang: Lang): string {
  return pick(place.name, lang);
}
