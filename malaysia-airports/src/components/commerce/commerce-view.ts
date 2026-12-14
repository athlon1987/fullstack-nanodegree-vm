/**
 * Client-safe view model and pure logic for the shop and dine pages: the localised outlet view
 * the server builds, filters and their URL form, text search, sorting, and the schematic
 * "near my gate" proximity. Nothing here reads the clock, storage or the content layer.
 */
import type { Hours, TerminalId, Zone } from '@/content/types';
import type { PlateMark } from '@/lib/logos/marks';
import { isOpenAt } from '@/lib/time';

export const OUTLET_KINDS = ['dine', 'shop', 'service'] as const;
export type OutletKind = (typeof OUTLET_KINDS)[number];
export type HalalStatus = 'certified' | 'pork-free' | 'non-halal';
export type PriceBand = 1 | 2 | 3 | 4;
export type Building = 'main' | 'satellite';

/** Opening hours, already localised. `daily` and `24h` can answer "open now"; `text` cannot. */
export type HoursView =
  | { kind: '24h'; note?: string }
  | { kind: 'daily'; open: string; close: string; note?: string }
  | { kind: 'text'; text: string };

/** Where an outlet is, as far as its location note says (used only for gate proximity). */
export interface OutletPlace {
  /** Gate letters the note names: "near gates C1 and C2" gives `['C']`. */
  gates: string[];
  building?: Building;
  /** True for international departures only, false for domestic only, undefined when not said. */
  international?: boolean;
}

/** One outlet, localised on the server and passed to Client Components. */
export interface OutletView {
  id: string;
  /** URL segment of the outlet page; round 13: none for a listing place. */
  slug?: string;
  /**
   * Locale-free link to the outlet page. Round 13: a place from Malaysia Airports' listing has no
   * page of its own, so it has none; its card links to the floor plan (`mapHref`).
   */
  href?: string;
  name: string;
  /**
   * Round 14 polish F1: `small` when the name is too long for the plate's wordmark at its base size
   * (`wordmarkStep`, computed here on the server so no client bundle carries the font metrics).
   */
  wordmark?: 'small';
  /**
   * Polish F1: the brand's mark when it has one that fits the tile (`tileMark`), from the server, so
   * the tiles' client code carries no logo files or brand table. Absent: the plate's wordmark.
   */
  mark?: PlateMark;
  /**
   * Polish X2: the name the plate shows and the directory sorts and groups by, when it differs from
   * `name`: one casing for the spellings of one brand ("AHH YUM" is shown as "Ahh Yum", as its two
   * other listings spell it), or the brand's own name where its mark is a bare symbol ("ARABICA"
   * shows the % mark over "% Arabica", filed under "#"). `name`, as Malaysia Airports lists it, stays
   * in the link's accessible name. Never carries a lot code.
   */
  display?: string;
  /**
   * Polish X2: the plate's small line (12 px, under the wordmark or the mark), computed on the
   * server: what tells this tile apart from another that would look the same. The lot code the
   * listing adds to the name; else, when the directory lists the name more than once, where this one
   * is ("Level 1A, gate J", the plan's own words, or the lot code when two share a place); and, for
   * an outlet whose mark belongs to a brand it is not named after, the words that differ ("McCafé",
   * "Duty Free Emporium"). Absent: nothing under the name.
   */
  note?: string;
  /** Polish X2: the mark is a bare symbol (the % of % Arabica): the plate sets `display` under it. */
  markNamed?: true;
  kind: OutletKind;
  /** Stable key of the category (`duty-free`), for filters and the URL. */
  categoryKey: string;
  /** Round 13: every category the listing publishes for it ("Restaurants · Cafes"), when more than one. */
  categoryKeys?: string[];
  categoryLabel: string;
  cuisine?: string;
  terminal: TerminalId;
  terminalLabel: string;
  zone: Zone;
  /** Round 13: the level id on the terminal's floor plan (`L3`), for the level filter. */
  levelId?: string;
  /**
   * Round 15 (spec 3.8, PG-T8): the building area the place is in, `{terminal}-{area}`
   * (`T1-satellite`, `T2-main`), from the floor-plan zone it is drawn in, or from where its location
   * note puts it; absent when neither says (listed under "Area not published").
   */
  area?: string;
  levelName?: string;
  locationNote?: string;
  hours?: HoursView;
  priceBand?: PriceBand;
  halal?: HalalStatus;
  description?: string;
  /** Official when an authoritative source backs it, estimated when only news or guides do. */
  provenance: 'official' | 'estimated';
  asOf?: string;
  sourceIds: string[];
  mapHref?: string;
  /**
   * Round 12, part 2 (README observation 16): where Malaysia Airports' shop and dine listing places
   * the outlet, the same record the floor plan draws (`mapHref` opens it there). `locationNote` then
   * holds the same location in words.
   */
  published?: {
    /** The listing's location, verbatim ("SATELLITE BUILDING MEZZANINE, SAT-M-A17"). */
    asPublished: string;
    /** What another of the outlet's sources says, when it differs from the listing: shown, not dropped. */
    other?: string;
  };
  place: OutletPlace;
  /**
   * Normalised text the search matches against. Round 13: left out for listing places (it would
   * repeat their name, category and location in the page); `searchTextOf` builds it from those.
   */
  searchText?: string;
}

/** The categories an outlet is in (round 13: listing places can have several). */
export function categoryKeysOf(item: Pick<OutletView, 'categoryKey' | 'categoryKeys'>): readonly string[] {
  return item.categoryKeys ?? [item.categoryKey];
}

/** The area filter's value for an outlet: its area (`T1-satellite`), or `T1-none` when it has none. */
export function areaValue(item: Pick<OutletView, 'terminal' | 'area'>): string {
  return item.area ?? `${item.terminal}-none`;
}

/**
 * Round 15 (spec 3.8, D-2): the directory's first view holds this many tiles of the chosen kind and
 * category, A to Z; the rest are in the static HTML in one `hidden="until-found"` group that "Show
 * all" reveals. Search, the Filters and another order show every match.
 */
export const FIRST_VIEW_TILES = 24;

/** Whether the filters, besides the kind and the category, narrow or reorder the list (then every match is shown). */
export function narrowsBeyondKind(filters: OutletFilters): boolean {
  return (
    filters.query.trim() !== '' ||
    filters.cuisines.length > 0 ||
    filters.terminal !== undefined ||
    filters.level !== undefined ||
    filters.area !== undefined ||
    filters.zone !== undefined ||
    filters.halal ||
    filters.openNow ||
    filters.near ||
    filters.prices.length > 0 ||
    (filters.sort !== undefined && filters.sort !== 'name')
  );
}

/**
 * Letter groups cut after `limit` tiles (round 15, D-2): the groups of the first view, and the rest,
 * where a letter group cut in two continues without its heading (`continued`).
 */
export function splitGroups<G extends { id: string; items: readonly unknown[] }>(groups: readonly G[], limit: number): { first: G[]; rest: (G & { continued?: true })[] } {
  const first: G[] = [];
  const rest: (G & { continued?: true })[] = [];
  let left = limit;
  for (const group of groups) {
    if (left <= 0) rest.push(group);
    else if (group.items.length <= left) {
      first.push(group);
      left -= group.items.length;
    } else {
      first.push({ ...group, items: group.items.slice(0, left) });
      rest.push({ ...group, id: `${group.id}-rest`, items: group.items.slice(left), continued: true });
      left = 0;
    }
  }
  return { first, rest };
}

/** The level filter's value for an outlet: `T1-L5`. */
export function levelValue(item: Pick<OutletView, 'terminal' | 'levelId'>): string | undefined {
  return item.levelId ? `${item.terminal}-${item.levelId}` : undefined;
}

const SEARCH_TEXT = new WeakMap<object, string>();

/** The normalised text an outlet is searched by: its own, or one built from its fields (round 13). */
export function searchTextOf(item: OutletView): string {
  if (item.searchText !== undefined) return item.searchText;
  let text = SEARCH_TEXT.get(item);
  if (text === undefined) {
    text = normalise(
      [item.name, item.kind, item.categoryLabel, item.terminalLabel, item.levelName ?? '', item.locationNote ?? '', item.published?.asPublished ?? '', item.halal ?? ''].join(' '),
    );
    SEARCH_TEXT.set(item, text);
  }
  return text;
}

/* -------------------------------------------------------------------------------------------
 * Gate areas (schematic). Only areas a source supports are listed:
 *  - KLIA Terminal 1: A and B are domestic gates and G and H international gates in the Contact
 *    Pier of the Main Terminal Building; C gates are in the Satellite Building (guide notes
 *    `kul-t1-gates-a-b-domestic`, `kul-t1-gates-g-h-contact-pier`, `kul-t1-gates-c-satellite`).
 *  - KLIA Terminal 2: gates L and P/Q are international departures (lounge listing for the
 *    Travel Club Lounge). Other Terminal 2 gates fall back to terminal-level proximity.
 * ---------------------------------------------------------------------------------------- */

export interface GateArea {
  id: string;
  airport: string;
  terminal: TerminalId;
  letters: string[];
  building?: Building;
  international: boolean;
}

export const GATE_AREAS: readonly GateArea[] = [
  { id: 'kul-t1-ab', airport: 'kul', terminal: 'T1', letters: ['A', 'B'], building: 'main', international: false },
  { id: 'kul-t1-gh', airport: 'kul', terminal: 'T1', letters: ['G', 'H'], building: 'main', international: true },
  { id: 'kul-t1-c', airport: 'kul', terminal: 'T1', letters: ['C'], building: 'satellite', international: true },
  { id: 'kul-t2-lpq', airport: 'kul', terminal: 'T2', letters: ['L', 'P', 'Q'], international: true },
];

export function gateAreasFor(airport: string): GateArea[] {
  return GATE_AREAS.filter((area) => area.airport === airport);
}

/** The letter of a gate (`C12` gives `C`), or undefined for numbered gates. */
export function gateLetter(gate: string): string | undefined {
  const match = /^([A-Z])/i.exec(gate.trim());
  return match ? match[1].toUpperCase() : undefined;
}

export function gateAreaFor(airport: string, terminal: TerminalId, letter: string | undefined): GateArea | undefined {
  if (!letter) return undefined;
  return GATE_AREAS.find((area) => area.airport === airport && area.terminal === terminal && area.letters.includes(letter));
}

/** What we know about the passenger's gate. */
export interface GateContext {
  terminal: TerminalId;
  /** The gate itself (`C12`) when it comes from a flight; undefined for a chosen area. */
  gate?: string;
  letter?: string;
  /** Gate letters the context covers: the gate's own letter, or every letter of a chosen area. */
  letters: string[];
  building?: Building;
  international?: boolean;
  /** The area id when it was chosen from the list. */
  areaId?: string;
}

export function contextForArea(area: GateArea): GateContext {
  return { terminal: area.terminal, letters: area.letters, building: area.building, international: area.international, areaId: area.id };
}

export function contextForGate(airport: string, terminal: TerminalId, gate: string, international?: boolean): GateContext {
  const letter = gateLetter(gate);
  const area = gateAreaFor(airport, terminal, letter);
  return {
    terminal,
    gate,
    letter,
    letters: letter ? [letter] : [],
    building: area?.building,
    international: area?.international ?? international,
  };
}

/**
 * Read what a location note says about the place, in English (the content's base language).
 * Ambiguous notes ("one source says the Satellite Building, another the Duty-Free Mall") give
 * no building.
 */
export function placeFromNote(note: string | undefined, airport: string, terminal: TerminalId): OutletPlace {
  if (!note) return { gates: [] };
  const letters = new Set<string>();
  for (const clause of note.matchAll(/\bgates?\b([^.;,(]*)/gi)) {
    for (const token of clause[1].matchAll(/\b([A-Z])\d{0,2}[A-Z]?\b/g)) letters.add(token[1]);
  }
  const gates = [...letters];
  const satellite = /satellite/i.test(note);
  const main = /main terminal|contact pier|duty-free mall/i.test(note);
  let building: Building | undefined = satellite && !main ? 'satellite' : main && !satellite ? 'main' : undefined;
  let international: boolean | undefined = /\binternational\b/i.test(note) ? true : /\bdomestic\b/i.test(note) ? false : undefined;
  const areas = gates.map((letter) => gateAreaFor(airport, terminal, letter)).filter((area): area is GateArea => area !== undefined);
  if (areas.length > 0 && areas.length === gates.length) {
    const buildings = new Set(areas.map((area) => area.building));
    const sides = new Set(areas.map((area) => area.international));
    if (!building && buildings.size === 1) building = areas[0].building;
    if (international === undefined && sides.size === 1) international = areas[0].international;
  }
  const place: OutletPlace = { gates };
  if (building) place.building = building;
  if (international !== undefined) place.international = international;
  return place;
}

export const PROXIMITY_KINDS = ['near', 'sameBuilding', 'onTheWay', 'sameTerminal', 'otherBuilding', 'landside', 'unknown', 'otherSide', 'otherTerminal'] as const;
export type ProximityKind = (typeof PROXIMITY_KINDS)[number];

/** Lower is closer. Groups are shown in this order. */
export const PROXIMITY_RANK: Readonly<Record<ProximityKind, number>> = Object.fromEntries(
  PROXIMITY_KINDS.map((kind, index) => [kind, index]),
) as Record<ProximityKind, number>;

/**
 * Schematic proximity of an outlet to the passenger's gate. An estimate from location notes and
 * the gate areas above, never a walking distance.
 */
export function gateProximity(outlet: Pick<OutletView, 'terminal' | 'zone' | 'place'>, gate: GateContext): ProximityKind {
  if (outlet.terminal !== gate.terminal) return 'otherTerminal';
  if (outlet.zone === 'landside') return 'landside';
  if (outlet.zone === 'unknown') return 'unknown';
  const { place } = outlet;
  if (place.international !== undefined && gate.international !== undefined && place.international !== gate.international) return 'otherSide';
  if (gate.letters.some((letter) => place.gates.includes(letter))) return 'near';
  if (place.building && gate.building) {
    if (place.building === gate.building) return 'sameBuilding';
    // Every Satellite Building departure starts in the Main Terminal Building (the Aerotrain).
    if (place.building === 'main' && gate.building === 'satellite') return 'onTheWay';
    return 'otherBuilding';
  }
  return 'sameTerminal';
}

/* -------------------------------------------------------------------------------------------
 * Filters, search and sorting
 * ---------------------------------------------------------------------------------------- */

/**
 * Round 14 (spec 6.3): A to Z is the default order, grouped by first letter; "By terminal" and
 * "Nearest to your gate" (with a gate) are the others. "Suggested" (most detail first) is retired:
 * a shared link with `?sort=suggested` opens in A to Z order, and is not reported as a dropped filter.
 */
export const OUTLET_SORTS = ['name', 'terminal', 'gate'] as const;
export type OutletSort = (typeof OUTLET_SORTS)[number];

export interface OutletFilters {
  query: string;
  kind?: OutletKind;
  categories: string[];
  cuisines: string[];
  terminal?: TerminalId;
  /** Round 13: a level of a terminal's floor plan, `T1-L5` (see `levelValue`). */
  level?: string;
  /** Round 15: a building area (`T1-satellite`), or `{terminal}-none` for places whose area is not published (see `areaValue`). */
  area?: string;
  zone?: 'landside' | 'airside';
  halal: boolean;
  openNow: boolean;
  /** Round 13: only places in the gate's published area (needs `gate`); an estimate. */
  near: boolean;
  prices: PriceBand[];
  /** Chosen sort; undefined means the default (by gate when a gate is set, else A to Z). */
  sort?: OutletSort;
  /** A gate area id (`kul-t1-c`) or a gate from a saved flight (`T1-C12`). */
  gate?: string;
}

export const EMPTY_OUTLET_FILTERS: OutletFilters = { query: '', categories: [], cuisines: [], halal: false, openNow: false, near: false, prices: [] };

/** Number of active filters, not counting the query, sort or gate. */
export function activeFilterCount(filters: OutletFilters): number {
  return (
    (filters.kind ? 1 : 0) +
    filters.categories.length +
    filters.cuisines.length +
    (filters.terminal ? 1 : 0) +
    (filters.level ? 1 : 0) +
    (filters.area ? 1 : 0) +
    (filters.zone ? 1 : 0) +
    (filters.halal ? 1 : 0) +
    (filters.openNow ? 1 : 0) +
    filters.prices.length
  );
}

export function effectiveSort(filters: OutletFilters, hasGate: boolean): OutletSort {
  if (filters.sort === 'gate' && !hasGate) return 'name';
  return filters.sort ?? (hasGate ? 'gate' : 'name');
}

/** Lower-case, accents removed, punctuation as spaces: "gateway@klia2" matches "gateway klia2". */
export function normalise(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** A few everyday words people type for what the directory calls something else. */
const SYNONYMS: Readonly<Record<string, readonly string[]>> = {
  coffee: ['cafe', 'kafe'],
  kopi: ['cafe', 'kafe'],
  food: ['dine', 'cafe', 'restaurant', 'makanan'],
  makan: ['dine', 'makanan', 'cafe'],
  eat: ['dine', 'cafe', 'restaurant'],
  makeup: ['beauty', 'kecantikan'],
  cosmetics: ['beauty', 'kecantikan'],
  perfume: ['beauty', 'duty free'],
  alcohol: ['liquor'],
  wine: ['liquor'],
  snacks: ['convenience', 'chocolate'],
  clothes: ['fashion', 'fesyen'],
  batik: ['fashion'],
  dutyfree: ['duty free'],
  mall: ['shopping mall', 'duty free mall'],
};

/** The words of a query, normalised (read once per filtering, not once per outlet). */
function queryTokens(query: string): string[] {
  return normalise(query).split(' ').filter(Boolean);
}

function matchesTokens(searchText: string, tokens: readonly string[]): boolean {
  return tokens.every((token) => searchText.includes(token) || (SYNONYMS[token] ?? []).some((alt) => searchText.includes(alt)));
}

export function matchesQuery(searchText: string, query: string): boolean {
  return matchesTokens(searchText, queryTokens(query));
}

/** Hours an outlet publishes in a form that can answer "open now". */
export function hasMachineHours(hours: HoursView | undefined): boolean {
  return hours !== undefined && hours.kind !== 'text';
}

/** True or false when the hours can tell, undefined when they cannot (prose or none). */
export function isOutletOpen(hours: HoursView | undefined, now: number | null): boolean | undefined {
  if (!hours || hours.kind === 'text' || now === null) return undefined;
  const rule: Hours = hours.kind === '24h' ? { kind: '24h' } : { kind: 'daily', open: hours.open, close: hours.close };
  return isOpenAt(rule, now);
}

export function filterOutlets(items: readonly OutletView[], filters: OutletFilters, now: number | null, gate?: GateContext): OutletView[] {
  const tokens = queryTokens(filters.query);
  return items.filter((item) => {
    if (filters.kind && item.kind !== filters.kind) return false;
    if (filters.categories.length > 0 && !categoryKeysOf(item).some((key) => filters.categories.includes(key))) return false;
    if (filters.cuisines.length > 0 && (!item.cuisine || !filters.cuisines.includes(item.cuisine))) return false;
    if (filters.terminal && item.terminal !== filters.terminal) return false;
    if (filters.level && levelValue(item) !== filters.level) return false;
    if (filters.area && areaValue(item) !== filters.area) return false;
    if (filters.near && gate && gateProximity(item, gate) !== 'near') return false;
    if (filters.zone && item.zone !== filters.zone && item.zone !== 'both') return false;
    if (filters.halal && item.halal !== 'certified') return false;
    if (filters.prices.length > 0 && (item.priceBand === undefined || !filters.prices.includes(item.priceBand))) return false;
    if (filters.openNow && isOutletOpen(item.hours, now) !== true) return false;
    return tokens.length === 0 || matchesTokens(searchTextOf(item), tokens);
  });
}

/*
 * One collator per language, made once. `localeCompare(b, lang, options)` builds one on every call:
 * sorting the 214 KLIA places took about 7 ms that way and 0.2 ms with a cached collator (Node,
 * unthrottled), and the directory sorts on hydration and on every change (S-T7, S-T11).
 */
const collators = new Map<string, Intl.Collator>();
function collator(lang: string | undefined, numeric: boolean): Intl.Collator {
  const key = `${lang ?? ''}|${numeric ? 'n' : ''}`;
  let found = collators.get(key);
  if (!found) {
    found = new Intl.Collator(lang, numeric ? { sensitivity: 'base', numeric: true } : undefined);
    collators.set(key, found);
  }
  return found;
}

/** The name a place is shown, sorted and filed under: its `display` name, else its listed name (spec 6.3, polish X2). */
export function shownName(item: Pick<OutletView, 'name' | 'display'>): string {
  return item.display ?? item.name;
}

/** Two names as shown, in the page language's alphabetical order (accents and case ignored), then by terminal. */
export function compareNames(a: Pick<OutletView, 'name' | 'terminal' | 'display'>, b: Pick<OutletView, 'name' | 'terminal' | 'display'>, lang?: string): number {
  return collator(lang, true).compare(shownName(a), shownName(b)) || a.terminal.localeCompare(b.terminal);
}

/** Two labels in the page language's order (the cached collator, as `localeCompare(b, lang)` would). */
export function compareLabels(a: string, b: string, lang?: string): number {
  return collator(lang, false).compare(a, b);
}

export function sortOutlets(items: readonly OutletView[], sort: OutletSort, options: { gate?: GateContext; lang?: string } = {}): OutletView[] {
  const byName = (a: OutletView, b: OutletView) => compareNames(a, b, options.lang);
  const sorted = [...items];
  if (sort === 'terminal') return sorted.sort((a, b) => a.terminal.localeCompare(b.terminal) || byName(a, b));
  if (sort === 'gate' && options.gate) {
    const gate = options.gate;
    return sorted.sort((a, b) => PROXIMITY_RANK[gateProximity(a, gate)] - PROXIMITY_RANK[gateProximity(b, gate)] || byName(a, b));
  }
  return sorted.sort(byName);
}

/* -------------------------------------------------------------------------------------------
 * Round 14 (spec 6.3): the A to Z directory. Places are grouped by the first letter of the name
 * shown (accents dropped, case ignored); names that start with a digit or a symbol ("7-Eleven",
 * "% Arabica") are under "#", after Z.
 * ---------------------------------------------------------------------------------------- */

export const AZ_KEYS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', '#'] as const;
export type AzKey = (typeof AZ_KEYS)[number];

/** The letter group of a name: its first letter without accents, upper case, or "#". */
export function azKey(name: string): AzKey {
  const first = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().charAt(0).toUpperCase();
  return first >= 'A' && first <= 'Z' ? (first as AzKey) : '#';
}

/** The id of a letter group's heading (`az-a`, `az-hash`): the jump bar's link target. */
export function azId(key: AzKey): string {
  return key === '#' ? 'az-hash' : `az-${key.toLowerCase()}`;
}

/**
 * Places in A to Z groups, in the bar's order (A to Z, then "#"); each group sorted by name in the
 * page language. Filed and sorted by the name the plate shows (spec 6.3; polish X2: "ARABICA", shown
 * as "% Arabica", is under "#").
 */
export function groupAz(items: readonly OutletView[], lang?: string): { key: AzKey; items: OutletView[] }[] {
  const groups = new Map<AzKey, OutletView[]>();
  for (const item of [...items].sort((a, b) => compareNames(a, b, lang))) {
    const key = azKey(shownName(item));
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return AZ_KEYS.flatMap((key) => {
    const group = groups.get(key);
    return group ? [{ key, items: group }] : [];
  });
}

/**
 * The category filter's options (spec 6.4): every category the directory holds, largest first
 * (then by name), with how many places are in it. The order is fixed by the whole directory, so
 * options never move while the reader filters.
 */
export function categoryOptions(
  items: readonly OutletView[],
  labels: Readonly<Record<string, string>>,
  lang?: string,
): { key: string; label: string; total: number; kinds: ReadonlySet<OutletKind> }[] {
  const seen = new Map<string, { label: string; total: number; kinds: Set<OutletKind> }>();
  for (const item of items) {
    for (const key of categoryKeysOf(item)) {
      const entry = seen.get(key) ?? { label: labels[key] ?? item.categoryLabel, total: 0, kinds: new Set<OutletKind>() };
      entry.total += 1;
      entry.kinds.add(item.kind);
      seen.set(key, entry);
    }
  }
  return [...seen.entries()]
    .map(([key, value]) => ({ key, ...value }))
    .sort((a, b) => b.total - a.total || compareLabels(a.label, b.label, lang));
}

/**
 * What a tile's status line says (spec 6.2): open until, closed until, open 24 hours, the published
 * hours before the clock is read (the server HTML), hours in words, or none published.
 */
export type OutletStatus =
  | { kind: 'open'; until: string }
  | { kind: 'closed'; opens: string }
  | { kind: 'allDay' }
  | { kind: 'hours'; open: string; close: string }
  | { kind: 'text' }
  | { kind: 'none' };

export function outletStatus(hours: HoursView | undefined, now: number | null): OutletStatus {
  if (!hours) return { kind: 'none' };
  if (hours.kind === 'text') return { kind: 'text' };
  if (hours.kind === '24h' || hours.open === hours.close) return { kind: 'allDay' };
  const open = isOutletOpen(hours, now);
  if (open === undefined) return { kind: 'hours', open: hours.open, close: hours.close };
  return open ? { kind: 'open', until: hours.close } : { kind: 'closed', opens: hours.open };
}

/** How many of the places are shops, places to eat and services (the count line, spec 6.4). */
export function kindCounts(items: readonly Pick<OutletView, 'kind'>[]): Record<OutletKind, number> {
  const counts: Record<OutletKind, number> = { dine: 0, shop: 0, service: 0 };
  for (const item of items) counts[item.kind] += 1;
  return counts;
}

/**
 * Which filters can return anything with the data we hold (C-05). A filter that cannot is not
 * offered: "Open now" needs machine-readable hours, "Halal certified" a published certification,
 * a side of security at least one outlet placed there, price at least one price band.
 */
export interface FilterAvailability {
  openNow: boolean;
  halal: boolean;
  landside: boolean;
  airside: boolean;
  price: boolean;
}

export function filterAvailability(items: readonly OutletView[]): FilterAvailability {
  return {
    openNow: items.some((item) => hasMachineHours(item.hours)),
    halal: items.some((item) => item.halal === 'certified'),
    landside: items.some((item) => item.zone === 'landside' || item.zone === 'both'),
    airside: items.some((item) => item.zone === 'airside' || item.zone === 'both'),
    price: items.some((item) => item.priceBand !== undefined),
  };
}

/** A filter that was asked for (in a link) but cannot return anything with current data. */
export type UnavailableFilter = 'openNow' | 'halal' | 'landside' | 'airside' | 'price';

/**
 * Remove the filters that cannot return a result, and say which were removed. A link from the
 * home page with `?filters=open-now` then shows every outlet and the reason, never "0 of 8".
 */
export function withoutUnavailable(filters: OutletFilters, available: FilterAvailability): { filters: OutletFilters; dropped: UnavailableFilter[] } {
  const dropped: UnavailableFilter[] = [];
  const next: OutletFilters = { ...filters };
  if (next.openNow && !available.openNow) {
    next.openNow = false;
    dropped.push('openNow');
  }
  if (next.halal && !available.halal) {
    next.halal = false;
    dropped.push('halal');
  }
  if (next.zone && !available[next.zone]) {
    dropped.push(next.zone);
    delete next.zone;
  }
  if (next.prices.length > 0 && !available.price) {
    next.prices = [];
    dropped.push('price');
  }
  return { filters: next, dropped };
}

/** Coverage of each detail across the directory: what the filters can work with. */
export function coverage(items: readonly OutletView[]) {
  return {
    total: items.length,
    location: items.filter((item) => item.locationNote !== undefined || item.levelName !== undefined).length,
    hours: items.filter((item) => hasMachineHours(item.hours)).length,
    halal: items.filter((item) => item.halal !== undefined).length,
    price: items.filter((item) => item.priceBand !== undefined).length,
  };
}

/* -------------------------------------------------------------------------------------------
 * URL form: ?q=&kind=&cat=&cuisine=&t=&level=&in=&area=&halal=1&open=1&near=1&price=&sort=&gate=
 * (`area` is the side of security, as in round 13's links; `in` is round 15's building area.)
 * The home page's shop and dine strip links with ?filters=open-now,halal,landside,airside.
 * ---------------------------------------------------------------------------------------- */

const list = (value: string | null): string[] => (value ? value.split(',').map((item) => item.trim()).filter(Boolean) : []);

export interface ParseOptions {
  categories: readonly string[];
  cuisines: readonly string[];
  terminals: readonly TerminalId[];
  gateIds: readonly string[];
  /** Round 13: the level values the directory holds (`T1-L5`). */
  levels?: readonly string[];
  /** Round 15: the area values the directory offers (`T1-satellite`, `T1-none`). */
  areas?: readonly string[];
}

export function parseOutletFilters(params: URLSearchParams, options: ParseOptions): OutletFilters {
  const legacy = list(params.get('filters'));
  const kind = params.get('kind');
  const terminal = params.get('t');
  const area = params.get('area') ?? (legacy.includes('landside') ? 'landside' : legacy.includes('airside') ? 'airside' : null);
  const sort = params.get('sort');
  const gate = params.get('gate');
  const level = params.get('level');
  const building = params.get('in');
  const filters: OutletFilters = {
    query: params.get('q') ?? '',
    categories: list(params.get('cat')).filter((item) => options.categories.includes(item)),
    cuisines: list(params.get('cuisine')).filter((item) => options.cuisines.includes(item)),
    halal: params.get('halal') === '1' || legacy.includes('halal'),
    openNow: params.get('open') === '1' || legacy.includes('open-now'),
    near: params.get('near') === '1',
    prices: list(params.get('price'))
      .map(Number)
      .filter((value): value is PriceBand => value === 1 || value === 2 || value === 3 || value === 4),
  };
  if (kind && (OUTLET_KINDS as readonly string[]).includes(kind)) filters.kind = kind as OutletKind;
  if (terminal && options.terminals.length > 1 && (options.terminals as readonly string[]).includes(terminal)) filters.terminal = terminal as TerminalId;
  if (area === 'landside' || area === 'airside') filters.zone = area;
  if (level && (options.levels ?? []).includes(level)) filters.level = level;
  if (building && (options.areas ?? []).includes(building)) filters.area = building;
  if (sort && (OUTLET_SORTS as readonly string[]).includes(sort)) filters.sort = sort as OutletSort;
  if (gate && (options.gateIds.includes(gate) || /^(T1|T2|MAIN)-[A-Z0-9]{1,4}$/.test(gate))) filters.gate = gate;
  return filters;
}

/** Write filters into a copy of the current query, keeping parameters that belong to others. */
export function writeOutletFilters(current: URLSearchParams, filters: OutletFilters): URLSearchParams {
  const params = new URLSearchParams(current);
  for (const key of ['q', 'kind', 'cat', 'cuisine', 't', 'level', 'in', 'area', 'halal', 'open', 'near', 'price', 'sort', 'gate', 'filters']) params.delete(key);
  if (filters.query.trim()) params.set('q', filters.query.trim());
  if (filters.kind) params.set('kind', filters.kind);
  if (filters.categories.length > 0) params.set('cat', filters.categories.join(','));
  if (filters.cuisines.length > 0) params.set('cuisine', filters.cuisines.join(','));
  if (filters.terminal) params.set('t', filters.terminal);
  if (filters.level) params.set('level', filters.level);
  if (filters.area) params.set('in', filters.area);
  if (filters.zone) params.set('area', filters.zone);
  if (filters.halal) params.set('halal', '1');
  if (filters.openNow) params.set('open', '1');
  if (filters.near && filters.gate) params.set('near', '1');
  if (filters.prices.length > 0) params.set('price', filters.prices.join(','));
  if (filters.sort) params.set('sort', filters.sort);
  if (filters.gate) params.set('gate', filters.gate);
  return params;
}

/** Resolve the `gate` filter into a context: an area id, or `T1-C12` from a saved flight. */
export function gateContextFor(airport: string, value: string | undefined): GateContext | undefined {
  if (!value) return undefined;
  const area = GATE_AREAS.find((item) => item.airport === airport && item.id === value);
  if (area) return contextForArea(area);
  const match = /^(T1|T2|MAIN)-([A-Z0-9]{1,4})$/.exec(value);
  if (!match) return undefined;
  return contextForGate(airport, match[1] as TerminalId, match[2]);
}

/** A name without a trailing lot code ("Heinemann Duty Free (S5-1a-01a)" → "heinemann duty free"), for spotting the same brand twice. */
const baseName = (name: string) => normalise(name.replace(/\s*\([^)]*\)\s*$/, ''));

/**
 * Round 14 (spec 6.5): "More in {category}" on an outlet's page, one row of up to `limit` tiles:
 * other places that share the outlet's category (any of a listing place's categories), those in
 * the outlet's terminal first, then those with a page of their own, then A to Z in the page
 * language. One tile per name: a second record of a name already in the row (Eraman Duty-Free
 * Mall in the other terminal, a Heinemann store listed with its lot code) or of the outlet's own
 * name would read as the same place twice.
 */
export function moreInCategory(items: readonly OutletView[], current: OutletView, options: { limit?: number; lang?: string } = {}): OutletView[] {
  const { limit = 4, lang } = options;
  const seen = new Set([baseName(current.name)]);
  const row: OutletView[] = [];
  const candidates = items
    .filter((item) => item.id !== current.id && categoryKeysOf(item).includes(current.categoryKey))
    .sort(
      (a, b) =>
        Number(b.terminal === current.terminal) - Number(a.terminal === current.terminal) ||
        Number(Boolean(b.href)) - Number(Boolean(a.href)) ||
        compareNames(a, b, lang),
    );
  for (const item of candidates) {
    if (row.length >= limit) break;
    const name = baseName(item.name);
    if (seen.has(name)) continue;
    seen.add(name);
    row.push(item);
  }
  return row;
}

/** Stable key for a free-form category: "Duty free" gives `duty-free`. */
export function categoryKey(category: string): string {
  return normalise(category).replace(/ /g, '-');
}

/** The first of a place's categories ("Restaurants · Cafes" gives "Restaurants"): a tile names one. */
export function tileCategory(outlet: Pick<OutletView, 'categoryLabel' | 'cuisine'>): string {
  return outlet.cuisine ?? outlet.categoryLabel.split(' · ')[0];
}
