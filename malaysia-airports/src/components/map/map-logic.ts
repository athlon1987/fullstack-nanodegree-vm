/**
 * Pure logic for the terminal map: the serialisable view the server hands to the client, the
 * category filters, search, the pan and zoom maths, label placement and the turn-by-turn steps
 * built from a `shortestPath` result. No React, no clock, no content-layer runtime imports.
 */
import type { MapEdge, MapModel, MapNode, MapPoiKind, MapShape, MapZone, Provenance, TerminalId, Zone } from '@/content/types';
import type { MapPrecision } from '@/content/values';
import { edgeMinutes, type PathResult, type WalkProfile } from '@/lib/map';
import type { TKey } from '@/lib/i18n/translate';
import type { FacilityView, HoursView } from '@/components/facilities/facility-view';

/* -------------------------------------------------------------------------------------------
 * View model
 * ---------------------------------------------------------------------------------------- */

/** Which side of security a place is on, as far as the map or the facility record says. */
export type Side = 'landside' | 'airside' | 'both' | 'checkpoint' | 'unknown';

/** How a zone is drawn: public area, passenger-only area, or kerbs and links. */
export type ZoneTone = 'landside' | 'airside' | 'link';

export interface LevelView {
  id: string;
  /** Full name: "Level 5: departures". */
  name: string;
  /** Short label for the switcher: "Level 5". */
  label: string;
  /** Second line for the switcher: "departures". */
  hint?: string;
  order: number;
  note?: string;
}

export interface ZoneView {
  id: string;
  level: string;
  name: string;
  tone: ZoneTone;
  /** Round 11: the zone's own kind, for the drawing (kerbs are roads, transport has its own fill). */
  kind?: MapZone['kind'];
  /** Round 11: the zone holds a security, immigration or customs point: drawn as a control area. */
  checkpoint?: boolean;
  shape: MapShape;
}

export interface PoiView {
  id: string;
  level: string;
  x: number;
  y: number;
  /** Walk-graph node used for routing. */
  node: string;
  name: string;
  /** The name without its bracketed qualifier, for labels on the map. */
  short: string;
  kind: MapPoiKind;
  kindLabel: string;
  filter: MapFilterId;
  zoneName?: string;
  side: Side;
  /** Provenance of the point's existence in this part of the terminal (`demo`: illustrative). */
  provenance: Provenance;
  sourceIds: string[];
  facility?: FacilityView;
  /**
   * Round 11 floor plans: published details, as Malaysia Airports publishes them. `precision` says
   * how the drawn position follows the source; `positionNote` is that, in words ("Approximate
   * position within Satellite Building"), shown wherever the place is.
   */
  precision?: MapPrecision;
  positionNote?: string;
  /** The published location in words ("Satellite Building, passenger level, lot SAT-P-A02"). */
  location?: string;
  /** The published category ("Cafes"). */
  category?: string;
  lots?: string[];
  hours?: HoursView;
  /** A brand or trading name, the same in every language. */
  brand?: boolean;
  note?: string;
  asOf?: string;
}

/** A published place the plan lists but cannot draw (its location is too vague to place). */
export interface ListingView {
  id: string;
  name: string;
  kind: MapPoiKind;
  kindLabel: string;
  filter: MapFilterId;
  /** Level id, when the source names one. */
  level?: string;
  location: string;
  category?: string;
  hours?: HoursView;
  sourceIds: string[];
}

/** Everything the client needs to draw and route one schematic map, already localised. */
export interface MapView {
  id: string;
  airport: string;
  terminal: TerminalId;
  terminalLabel: string;
  name: string;
  note: string;
  /** Highest first, as the switcher shows them. */
  levels: LevelView[];
  zones: ZoneView[];
  pois: PoiView[];
  /** Round 11: published places the plan cannot draw, listed under the drawing. */
  unplaced: ListingView[];
  /** Round 11: what the drawing rests on ("Schematic, not to scale, based on ..."), when it is a floor plan. */
  basis?: string;
  nodes: MapNode[];
  edges: Omit<MapEdge, 'note'>[];
  /** Localised edge notes keyed by `edgeKey(from, to)`. */
  edgeNotes: Record<string, string>;
  sourceIds: string[];
  asOf?: string;
}

export function edgeKey(from: string, to: string): string {
  return from < to ? `${from}>${to}` : `${to}>${from}`;
}

/** "Check-in Row B (Malaysia Airlines domestic Economy)" becomes "Check-in Row B". */
export function shortName(name: string): string {
  const cut = name.indexOf(' (');
  return cut > 0 ? name.slice(0, cut) : name;
}

/** "Level 5: departures" gives `{ label: 'Level 5', hint: 'departures' }`. */
export function splitLevelName(name: string): { label: string; hint?: string } {
  const cut = name.indexOf(': ');
  if (cut < 0) return { label: name };
  return { label: name.slice(0, cut), hint: name.slice(cut + 2) };
}

/**
 * What a place's details may say about where it is (C-04). An illustrative (`demo`) point that
 * stands for a facility may not state a level or an area the facility's own record lacks: the
 * directory says "not published", so the map must not say "Level 5, landside".
 */
export interface PlacePosition {
  /** The level may be stated. */
  level: boolean;
  /** The area (before or after security) may be stated. */
  area: boolean;
  /** The drawn position stands in for a location that is not published. */
  unpublished: boolean;
}

export function placePosition(poi: Pick<PoiView, 'provenance' | 'facility'>): PlacePosition {
  const facility = poi.facility;
  if (poi.provenance !== 'demo' || !facility) return { level: true, area: true, unpublished: false };
  const level = facility.levelName !== undefined;
  const area = facility.zone !== 'unknown';
  return { level, area, unpublished: !level || !area };
}

/**
 * Labels for the From and To lists, unique within a map (C-09): the short name and level, or the
 * full name (with its qualifier, "Aerotrain station (Satellite Building)") where short names
 * repeat on a level, or that plus the zone if even that repeats.
 */
export function placeOptionLabels(map: Pick<MapView, 'pois' | 'levels'>): Map<string, string> {
  const levelLabel = new Map(map.levels.map((level) => [level.id, level.label]));
  const label = (poi: PoiView, name: string, extra?: string) => [name, extra, levelLabel.get(poi.level) ?? poi.level].filter(Boolean).join(' · ');
  const count = (labels: readonly string[]) => labels.reduce((seen, item) => seen.set(item, (seen.get(item) ?? 0) + 1), new Map<string, number>());
  const first = map.pois.map((poi) => label(poi, poi.short));
  const repeats = count(first);
  const second = map.pois.map((poi, index) => (repeats.get(first[index])! > 1 ? label(poi, poi.name) : first[index]));
  const still = count(second);
  const third = map.pois.map((poi, index) => (still.get(second[index])! > 1 ? label(poi, poi.name, poi.zoneName ?? poi.id) : second[index]));
  return new Map(map.pois.map((poi, index) => [poi.id, third[index]]));
}

export function zoneTone(kind: MapZone['kind']): ZoneTone {
  if (kind === 'airside' || kind === 'pier' || kind === 'satellite') return 'airside';
  if (kind === 'landside') return 'landside';
  return 'link';
}

/**
 * The side of security for a point. Checkpoints are their own answer; a referenced facility's
 * published zone wins over the schematic zone; otherwise the drawn zone decides.
 */
export function sideFor(kind: MapPoiKind, zoneKind: MapZone['kind'] | undefined, facilityZone?: Zone): Side {
  if (kind === 'security' || kind === 'immigration' || kind === 'customs') return 'checkpoint';
  if (facilityZone && facilityZone !== 'unknown') return facilityZone;
  if (!zoneKind) return 'unknown';
  return zoneTone(zoneKind) === 'airside' ? 'airside' : 'landside';
}

/** A `MapModel` for `shortestPath`, rebuilt from the view (only the graph matters for routing). */
export function routingModel(view: MapView): MapModel {
  return {
    id: view.id,
    airport: view.airport,
    terminal: view.terminal,
    name: { en: view.name },
    schematic: true,
    note: { en: view.note },
    levels: view.levels.map((level) => ({ id: level.id, name: { en: level.name }, order: level.order })),
    zones: [],
    pois: view.pois.map((poi) => ({ id: poi.id, level: poi.level, x: poi.x, y: poi.y, name: { en: poi.name }, kind: poi.kind, node: poi.node, provenance: poi.provenance })),
    nodes: view.nodes,
    edges: view.edges,
    sources: view.sourceIds,
  };
}

/* -------------------------------------------------------------------------------------------
 * Category filters
 * ---------------------------------------------------------------------------------------- */

export type MapFilterId =
  | 'prayer'
  | 'toilets'
  | 'accessible-toilets'
  | 'nursing'
  | 'food'
  | 'shops'
  | 'lounges'
  | 'money'
  | 'health'
  | 'check-in'
  | 'baggage'
  | 'transport'
  | 'gates'
  | 'information'
  | 'other';

/** How a category's markers are coloured: one design-system ink per family (icons carry the meaning too). */
export type MapTone = 'gate' | 'shop' | 'food' | 'money' | 'health' | 'info' | 'care' | 'rest' | 'travel' | 'other';

export interface MapFilter {
  id: MapFilterId;
  kinds: readonly MapPoiKind[];
  icon: string;
  labelKey: TKey;
  tone: MapTone;
}

/**
 * The map's category filters, in display order. `other` collects every kind not listed.
 * Round 11 (floor plans): money and health have their own filters (11 money changers and ATMs, two
 * clinics and a pharmacy at KLIA), car rental is transport, play areas are family, porters baggage.
 */
export const MAP_FILTERS: readonly MapFilter[] = [
  { id: 'gates', kinds: ['gate'], icon: 'gate', labelKey: 'mapPages.filters.groups.gates', tone: 'gate' },
  { id: 'check-in', kinds: ['check-in'], icon: 'check-in', labelKey: 'mapPages.filters.groups.checkIn', tone: 'travel' },
  { id: 'shops', kinds: ['shop'], icon: 'shop', labelKey: 'mapPages.filters.groups.shops', tone: 'shop' },
  { id: 'food', kinds: ['dine'], icon: 'dine', labelKey: 'mapPages.filters.groups.food', tone: 'food' },
  { id: 'lounges', kinds: ['lounge', 'hotel', 'rest', 'shower'], icon: 'lounge', labelKey: 'mapPages.filters.groups.lounges', tone: 'rest' },
  { id: 'money', kinds: ['atm', 'money-changer'], icon: 'money-changer', labelKey: 'mapPages.filters.groups.money', tone: 'money' },
  { id: 'information', kinds: ['information', 'lost-property', 'assistance'], icon: 'information', labelKey: 'mapPages.filters.groups.information', tone: 'info' },
  { id: 'prayer', kinds: ['prayer-room'], icon: 'prayer-room', labelKey: 'mapPages.filters.groups.prayer', tone: 'care' },
  { id: 'toilets', kinds: ['toilet'], icon: 'toilet', labelKey: 'mapPages.filters.groups.toilets', tone: 'care' },
  { id: 'accessible-toilets', kinds: ['accessible-toilet'], icon: 'accessible-toilet', labelKey: 'mapPages.filters.groups.accessibleToilets', tone: 'care' },
  { id: 'nursing', kinds: ['nursing-room', 'play-area'], icon: 'nursing-room', labelKey: 'mapPages.filters.groups.nursing', tone: 'care' },
  { id: 'health', kinds: ['clinic', 'pharmacy'], icon: 'clinic', labelKey: 'mapPages.filters.groups.health', tone: 'health' },
  { id: 'baggage', kinds: ['baggage-reclaim', 'baggage', 'porter'], icon: 'baggage-reclaim', labelKey: 'mapPages.filters.groups.baggage', tone: 'travel' },
  { id: 'transport', kinds: ['train', 'bus', 'taxi', 'parking', 'shuttle', 'car-rental'], icon: 'train', labelKey: 'mapPages.filters.groups.transport', tone: 'travel' },
  { id: 'other', kinds: [], icon: 'map-pin', labelKey: 'mapPages.filters.groups.other', tone: 'other' },
];

const FILTER_BY_KIND = new Map<MapPoiKind, MapFilterId>(MAP_FILTERS.flatMap((filter) => filter.kinds.map((kind) => [kind, filter.id] as const)));

export function filterForKind(kind: MapPoiKind): MapFilterId {
  return FILTER_BY_KIND.get(kind) ?? 'other';
}

export function isMapFilterId(value: string): value is MapFilterId {
  return MAP_FILTERS.some((filter) => filter.id === value);
}

/** Marker fills: one design-system ink per family; the icon (in the surface colour) carries the meaning too. */
export const TONE_FILL: Record<MapTone, string> = {
  gate: 'fill-ink',
  shop: 'fill-info-fg',
  food: 'fill-warning-fg',
  money: 'fill-positive-fg',
  health: 'fill-critical-fg',
  info: 'fill-primary-ink',
  care: 'fill-flight-landed-fg',
  rest: 'fill-gold-ink',
  travel: 'fill-ink-2',
  other: 'fill-ink-3',
};

/** The same inks as text, for the list's and the filters' icons. */
export const TONE_TEXT: Record<MapTone, string> = {
  gate: 'text-ink',
  shop: 'text-info-fg',
  food: 'text-warning-fg',
  money: 'text-positive-fg',
  health: 'text-critical-fg',
  info: 'text-primary-ink',
  care: 'text-flight-landed-fg',
  rest: 'text-gold-ink',
  travel: 'text-ink-2',
  other: 'text-ink-3',
};

/** The colour family of a filter's markers. */
export function toneFor(filter: MapFilterId): MapTone {
  return MAP_FILTERS.find((item) => item.id === filter)?.tone ?? 'other';
}

/** Whether a point passes the active filters (none active means everything passes). */
export function passesFilters(poi: Pick<PoiView, 'filter'>, active: readonly MapFilterId[]): boolean {
  return active.length === 0 || active.includes(poi.filter);
}

/** Number of points per filter across all levels. */
export function filterCounts(pois: readonly Pick<PoiView, 'filter'>[]): Record<MapFilterId, number> {
  const counts = Object.fromEntries(MAP_FILTERS.map((filter) => [filter.id, 0])) as Record<MapFilterId, number>;
  for (const poi of pois) counts[poi.filter] += 1;
  return counts;
}

/* -------------------------------------------------------------------------------------------
 * Search
 * ---------------------------------------------------------------------------------------- */

/** Everyday words people type, mapped to words that appear in names and labels. */
const SYNONYMS: Record<string, readonly string[]> = {
  toilet: ['loo', 'restroom', 'washroom', 'wc', 'bathroom', 'lavatory'],
  tandas: ['loo', 'restroom', 'washroom', 'wc', 'bathroom'],
  prayer: ['pray', 'mosque', 'musolla', 'musalla', 'solat', 'masjid'],
  surau: ['pray', 'mosque', 'musolla', 'musalla', 'solat', 'masjid'],
  lounge: ['vip', 'business', 'premium'],
  gate: ['gates', 'boarding', 'pier'],
  check: ['checkin', 'counter', 'kaunter', 'bag drop', 'bagdrop'],
  baggage: ['luggage', 'bags', 'belt', 'carousel', 'bagasi'],
  train: ['aerotrain', 'rail', 'tren', 'skytrain'],
  bus: ['coach', 'bas'],
  information: ['info', 'help', 'desk', 'pertanyaan'],
  lift: ['elevator', 'lif'],
  hotel: ['sleep', 'nap', 'transit hotel'],
  atm: ['cash', 'money', 'bank', 'wang'],
  // Round 11 floor plans: the published categories people search for by another word.
  money: ['currency', 'exchange', 'forex', 'bureau', 'pengurup', 'tukar'],
  clinic: ['doctor', 'medical', 'klinik', 'nurse', 'pharmacy', 'chemist', 'farmasi'],
  food: ['dine', 'eat', 'restaurant', 'cafe', 'coffee', 'drink', 'kopi', 'restoran'],
  shop: ['shopping', 'store', 'duty', 'kedai', 'beli', 'souvenir', 'cenderamata'],
  car: ['rental', 'hire', 'sewa'],
  sim: ['phone', 'mobile', 'data', 'telefon'],
};

export function normalise(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Every searchable word for a point: name, type, filter label, level, zone and facility type. */
export function searchText(parts: readonly (string | undefined)[]): string {
  return normalise(parts.filter(Boolean).join(' '));
}

function expandToken(token: string): string[] {
  const out = [token];
  for (const [word, synonyms] of Object.entries(SYNONYMS)) {
    if (synonyms.some((synonym) => synonym === token || synonym.startsWith(token))) out.push(word);
  }
  return out;
}

/**
 * Score a point against a query: 0 means no match. Every word of the query must start a word
 * of the point's text (directly or through a synonym); matches at the start of the name score
 * highest.
 */
export function scoreMatch(query: string, name: string, haystack: string): number {
  const tokens = normalise(query).split(' ').filter(Boolean);
  if (tokens.length === 0) return 0;
  const words = haystack.split(' ');
  const nameNorm = normalise(name);
  let score = 1;
  for (const token of tokens) {
    const options = expandToken(token);
    if (!options.some((option) => words.some((word) => word.startsWith(option)) || haystack.includes(` ${option}`) || haystack.startsWith(option))) return 0;
    if (nameNorm.startsWith(token)) score += 3;
    else if (nameNorm.split(' ').some((word) => word.startsWith(token))) score += 2;
  }
  return score;
}

/* -------------------------------------------------------------------------------------------
 * Pan and zoom
 * ---------------------------------------------------------------------------------------- */

export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  /**
   * Redesign three: the extent of the level's places (no padding). The first view frames the
   * places rather than the whole drawing, so a wide level on a phone is not a thin strip in the
   * middle of an empty frame.
   */
  focus?: { minX: number; minY: number; maxX: number; maxY: number; count?: number };
}

/** `k` is the zoom factor over "fit the level"; `cx`, `cy` the centre in map units. */
export interface ViewState {
  k: number;
  cx: number;
  cy: number;
}

export interface FrameSize {
  width: number;
  height: number;
}

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 8;
/** Server render and first paint assume the map's own aspect ratio. */
export const DEFAULT_FRAME: FrameSize = { width: 1000, height: 600 };

/** The drawn extent of a level: its zones and points, padded. */
export function levelBounds(view: Pick<MapView, 'zones' | 'pois'>, levelId: string, padding = 36): Bounds {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const zone of view.zones) {
    if (zone.level !== levelId) continue;
    if (zone.shape.type === 'rect') {
      xs.push(zone.shape.x, zone.shape.x + zone.shape.width);
      ys.push(zone.shape.y, zone.shape.y + zone.shape.height);
    } else {
      for (const [x, y] of zone.shape.points) {
        xs.push(x);
        ys.push(y);
      }
    }
  }
  for (const poi of view.pois) {
    if (poi.level !== levelId) continue;
    xs.push(poi.x);
    ys.push(poi.y);
  }
  if (xs.length === 0) return { minX: 0, minY: 0, maxX: 1000, maxY: 600 };
  const px: number[] = [];
  const py: number[] = [];
  for (const poi of view.pois) {
    if (poi.level !== levelId) continue;
    px.push(poi.x);
    py.push(poi.y);
  }
  return {
    minX: Math.min(...xs) - padding,
    minY: Math.min(...ys) - padding,
    maxX: Math.max(...xs) + padding,
    maxY: Math.max(...ys) + padding,
    ...(px.length > 0 ? { focus: { minX: Math.min(...px), minY: Math.min(...py), maxX: Math.max(...px), maxY: Math.max(...py), count: px.length } } : {}),
  };
}

/** Room kept around the places in the first view, in screen pixels: a marker and the start of its label. */
export const FOCUS_MARGIN = 30;

/**
 * The first view of a level (zoom 1): the whole drawing where it fits the frame, otherwise its
 * places, with the centre kept as close to the drawing's centre as the places allow.
 */
export function fitView(bounds: Bounds, frame: FrameSize = DEFAULT_FRAME): ViewState {
  const centre = { x: (bounds.minX + bounds.maxX) / 2, y: (bounds.minY + bounds.maxY) / 2 };
  const focus = bounds.focus;
  if (!focus) return { k: 1, cx: centre.x, cy: centre.y };
  const scale = baseScale(bounds, frame);
  const margin = FOCUS_MARGIN / scale;
  const axis = (mid: number, low: number, high: number, half: number) => {
    // The visible half-width or half-height in map units; keep [low, high] (plus margin) inside it.
    const from = high + margin - half;
    const to = low - margin + half;
    return from <= to ? Math.min(to, Math.max(from, mid)) : (low + high) / 2;
  };
  return { k: 1, cx: axis(centre.x, focus.minX, focus.maxX, frame.width / scale / 2), cy: axis(centre.y, focus.minY, focus.maxY, frame.height / scale / 2) };
}

/**
 * Pixels per map unit at zoom 1. Redesign three: at least "contain" (the whole drawing fits);
 * where the level's places fill less of the frame than that (a phone, or a level with a few
 * places), up to the scale at which the places fill the frame (polish 0: their box plus 15 %).
 */
export function baseScale(bounds: Bounds, frame: FrameSize): number {
  const width = bounds.maxX - bounds.minX;
  const height = bounds.maxY - bounds.minY;
  const contain = Math.min(frame.width / width, frame.height / height);
  const focus = bounds.focus;
  if (!focus) return contain;
  // Polish 0 (critique 11-0, blocker 2): the first view frames the level's places, their box plus
  // 15 % (and at least `FOCUS_MIN` map units, so one place is not blown up), never less than the
  // whole drawing and never more than `FOCUS_ZOOM_CAP` times it. A level with a few places in a
  // large hall opens on its places, not on an empty hall with markers at one wall.
  const span = (low: number, high: number, least: number) => Math.max((high - low) * FOCUS_PAD, least);
  // On a sparse level (every name drawn) `FOCUS_MARGIN` pixels stay free at each edge: room for
  // the outer places' names.
  const room = (focus.count ?? 0) < SPARSE_LEVEL ? FOCUS_MARGIN : 0;
  const across = Math.max(frame.width - 2 * room, 1) / span(focus.minX, focus.maxX, FOCUS_MIN.width);
  const down = Math.max(frame.height - 2 * room, 1) / span(focus.minY, focus.maxY, FOCUS_MIN.height);
  // On a tall frame (a phone) a crowded level's wide band of places would be a strip: it opens
  // larger, filling more of the height, and is panned sideways (critique 11-0, issue 1).
  const tall = frame.height > frame.width * 1.05 && (focus.count ?? 0) >= CROWDED_LEVEL;
  const places = tall ? Math.min(down, across * PORTRAIT_BOOST) : Math.min(across, down);
  return Math.max(contain, Math.min(contain * FOCUS_ZOOM_CAP, places));
}

/** The places' box is framed with this much room: 15 %. */
export const FOCUS_PAD = 1.15;
/** The smallest stretch of plan the first view shows, in map units (one place, or a short row). */
export const FOCUS_MIN = { width: 420, height: 200 } as const;
/** The first view is never more than this many times the whole drawing's scale. */
export const FOCUS_ZOOM_CAP = 2.4;
/** On a tall frame, a crowded level (`CROWDED_LEVEL` places or more) opens up to this much larger than its places' width allows. */
export const PORTRAIT_BOOST = 1.6;
export const CROWDED_LEVEL = 12;

export function clampView(view: ViewState, bounds: Bounds): ViewState {
  const k = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, view.k));
  return {
    k,
    cx: Math.min(bounds.maxX, Math.max(bounds.minX, view.cx)),
    cy: Math.min(bounds.maxY, Math.max(bounds.minY, view.cy)),
  };
}

/** The SVG viewBox for a view, plus the pixels-per-unit scale. */
export function viewBoxFor(view: ViewState, bounds: Bounds, frame: FrameSize): { x: number; y: number; width: number; height: number; scale: number } {
  const scale = baseScale(bounds, frame) * view.k;
  const width = frame.width / scale;
  const height = frame.height / scale;
  return { x: view.cx - width / 2, y: view.cy - height / 2, width, height, scale };
}

/** Zoom by `factor`, keeping the map point under `anchor` (map units) where it is. */
export function zoomAround(view: ViewState, factor: number, anchor: { x: number; y: number }, bounds: Bounds): ViewState {
  const k = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, view.k * factor));
  const ratio = view.k / k;
  return clampView({ k, cx: anchor.x - (anchor.x - view.cx) * ratio, cy: anchor.y - (anchor.y - view.cy) * ratio }, bounds);
}

/** Move the view by a number of screen pixels. */
export function panByPixels(view: ViewState, dx: number, dy: number, scale: number, bounds: Bounds): ViewState {
  return clampView({ ...view, cx: view.cx + dx / scale, cy: view.cy + dy / scale }, bounds);
}

/* -------------------------------------------------------------------------------------------
 * Label placement (greedy, in screen pixels)
 * ---------------------------------------------------------------------------------------- */

export interface LabelCandidate {
  id: string;
  /** Marker centre on screen. */
  x: number;
  y: number;
  text: string;
  /** Higher places first. */
  priority: number;
}

export type LabelSide = 'right' | 'left' | 'below' | 'above';

interface Box {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const overlaps = (a: Box, b: Box): boolean => a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2;

/**
 * Place as many labels as fit without overlapping each other, the markers or the frame edge.
 * Returns the chosen side for each placed label.
 */
/** A line segment in screen pixels (a piece of the drawn route). */
export type Segment = readonly [number, number, number, number];

/** Whether a segment crosses a box (Liang-Barsky clipping). */
export function segmentHitsBox([x1, y1, x2, y2]: Segment, box: Box): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const edges: [number, number][] = [
    [-dx, x1 - box.x1],
    [dx, box.x2 - x1],
    [-dy, y1 - box.y1],
    [dy, box.y2 - y1],
  ];
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) return false;
      continue;
    }
    const r = q / p;
    if (p < 0) t0 = Math.max(t0, r);
    else t1 = Math.min(t1, r);
    if (t0 > t1) return false;
  }
  return true;
}

export function placeLabels(
  candidates: readonly LabelCandidate[],
  frame: FrameSize,
  options: {
    radius: number;
    charWidth?: number;
    height?: number;
    gap?: number;
    margin?: number;
    reserved?: readonly Box[];
    /**
     * Redesign three (critique-redesign2 item 5): the drawn route, in screen pixels. A label is not
     * placed across it ("Rows F and G" sat under the line); only the route's own start and end
     * (priority 90 and up) may cross it when no other side is free.
     */
    segments?: readonly Segment[];
    /** Half the route's drawn width with its halo, in pixels. */
    segmentPad?: number;
  },
): Map<string, LabelSide> {
  const { radius, charWidth = 6.9, height = 18, gap = 6, margin = 4, segments = [], segmentPad = 8 } = options;
  const crossesRoute = (box: Box) => {
    const padded = { x1: box.x1 - segmentPad, y1: box.y1 - segmentPad, x2: box.x2 + segmentPad, y2: box.y2 + segmentPad };
    return segments.some((segment) => segmentHitsBox(segment, padded));
  };
  const obstacles: Box[] = [
    ...(options.reserved ?? []),
    ...candidates.map((c) => ({ x1: c.x - radius, y1: c.y - radius, x2: c.x + radius, y2: c.y + radius })),
  ];
  const placed = new Map<string, LabelSide>();
  const ordered = [...candidates].sort((a, b) => b.priority - a.priority || a.id.localeCompare(b.id));
  for (const c of ordered) {
    const width = c.text.length * charWidth + 4;
    const boxes: [LabelSide, Box][] = [
      ['right', { x1: c.x + radius + gap, y1: c.y - height / 2, x2: c.x + radius + gap + width, y2: c.y + height / 2 }],
      ['left', { x1: c.x - radius - gap - width, y1: c.y - height / 2, x2: c.x - radius - gap, y2: c.y + height / 2 }],
      ['below', { x1: c.x - width / 2, y1: c.y + radius + 2, x2: c.x + width / 2, y2: c.y + radius + 2 + height }],
      ['above', { x1: c.x - width / 2, y1: c.y - radius - 2 - height, x2: c.x + width / 2, y2: c.y - radius - 2 }],
    ];
    const own = { x1: c.x - radius, y1: c.y - radius, x2: c.x + radius, y2: c.y + radius };
    const free = (box: Box) =>
      box.x1 >= margin && box.y1 >= margin && box.x2 <= frame.width - margin && box.y2 <= frame.height - margin && !obstacles.some((other) => !(other.x1 === own.x1 && other.y1 === own.y1) && overlaps(box, other));
    const choice = boxes.find(([, box]) => free(box) && !crossesRoute(box)) ?? (c.priority >= 90 ? boxes.find(([, box]) => free(box)) : undefined);
    if (!choice) continue;
    placed.set(c.id, choice[0]);
    obstacles.push(choice[1]);
  }
  return placed;
}

/* -------------------------------------------------------------------------------------------
 * Floor-plan density (round 11): markers, dots and labels by zoom
 * ---------------------------------------------------------------------------------------- */

/**
 * How much a kind matters on the drawing: the higher, the sooner it is a full marker with a label.
 * Gates, transport, checkpoints and the places people look for first win over shops and food.
 */
export const KIND_PRIORITY: Partial<Record<MapPoiKind, number>> = {
  gate: 9,
  train: 8,
  'check-in': 7,
  'baggage-reclaim': 7,
  security: 6,
  immigration: 6,
  lounge: 6,
  'prayer-room': 6,
  information: 6,
  customs: 5,
  'calm-room': 5,
  bus: 5,
  hotel: 5,
  'meeting-point': 5,
  lift: 5,
  toilet: 5,
  'accessible-toilet': 5,
  'nursing-room': 5,
  clinic: 4,
  pharmacy: 4,
  entrance: 4,
  taxi: 4,
  parking: 4,
  shuttle: 4,
  'lost-property': 4,
  other: 4,
  'money-changer': 3,
  atm: 3,
  'car-rental': 3,
  dine: 2,
  shop: 2,
};

export function kindPriority(kind: MapPoiKind): number {
  return KIND_PRIORITY[kind] ?? 3;
}

/** A point on screen competing for a full marker. */
export interface MarkerCandidate {
  id: string;
  x: number;
  y: number;
  priority: number;
}

/**
 * Which points are drawn as full markers (an icon in a disc, a button with a label) and which as
 * small dots, at the current zoom. Greedy by priority: a point gets a full marker when no marker
 * already placed is within `spacing` pixels (centre to centre), so markers never overlap; the
 * rest are dots until the plan is zoomed in far enough. Ties break on id, so the choice is stable.
 */
export function declutterMarkers(candidates: readonly MarkerCandidate[], spacing: number): Set<string> {
  const ordered = [...candidates].sort((a, b) => b.priority - a.priority || a.id.localeCompare(b.id));
  const placed: MarkerCandidate[] = [];
  const limit = spacing * spacing;
  for (const candidate of ordered) {
    if (placed.some((other) => (other.x - candidate.x) ** 2 + (other.y - candidate.y) ** 2 < limit)) continue;
    placed.push(candidate);
  }
  return new Set(placed.map((item) => item.id));
}

/**
 * Whether a full marker may carry a label at zoom `k`. Polish 0 (critique 11-0, issue 1): every
 * place is named wherever its short name fits (`placeLabels` decides, the places people look for
 * first winning the room), from the first view: the client asked to see "all the shops", and at
 * zoom 1 shops and food had no names at all. Was: shops, food and money only from zoom 1.4.
 */
export const LABEL_ZOOM = 1;
export function labelAllowed(priority: number, k: number): boolean {
  return priority >= 4 || k >= LABEL_ZOOM;
}

/** A level with fewer places than this is drawn as a labelled row: every marker full, every name drawn. */
export const SPARSE_LEVEL = 6;
/** The label priority of a place on a sparse level: above every kind, below the route's own ends. */
export const SPARSE_PRIORITY = 85;

/** Two touches on screen: their midpoint and the distance between them, in pixels. */
export interface PinchFrame {
  mid: { x: number; y: number };
  distance: number;
}

export function pinchFrame(a: { x: number; y: number }, b: { x: number; y: number }): PinchFrame {
  return { mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) };
}

/**
 * The view during a pinch: the zoom follows the change in finger spread, and the map point that
 * was under the fingers' midpoint at the start stays under their midpoint now (so two fingers pan
 * as well as zoom). `startBox` is the viewBox at the start; positions are relative to the frame.
 */
export function pinchView(start: ViewState, startBox: { x: number; y: number; scale: number }, frame: FrameSize, from: PinchFrame, to: PinchFrame, bounds: Bounds): ViewState {
  const k = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, start.k * (to.distance / from.distance)));
  const anchor = { x: startBox.x + from.mid.x / startBox.scale, y: startBox.y + from.mid.y / startBox.scale };
  const scale = startBox.scale * (k / start.k);
  return clampView({ k, cx: anchor.x - to.mid.x / scale + frame.width / scale / 2, cy: anchor.y - to.mid.y / scale + frame.height / scale / 2 }, bounds);
}

/** Same-level points of a list, sorted for reading: by zone (in drawing order), then name. */
export function sortForList<T extends { name: string; zoneName?: string }>(items: readonly T[], zoneOrder: readonly string[]): T[] {
  const rank = (zone: string | undefined) => {
    const index = zone ? zoneOrder.indexOf(zone) : -1;
    return index < 0 ? zoneOrder.length : index;
  };
  return [...items].sort((a, b) => rank(a.zoneName) - rank(b.zoneName) || a.name.localeCompare(b.name));
}

/* -------------------------------------------------------------------------------------------
 * Route steps
 * ---------------------------------------------------------------------------------------- */

export type Conveyance = 'lift' | 'escalator' | 'stairs' | 'travelator' | 'train' | 'bus';

export interface RouteStep {
  key: string;
  /** `through`: a walkway that changes level, named for where it leads; `checkpoint`: immigration, customs or security. */
  kind: 'start' | 'walk' | 'through' | 'checkpoint' | 'change-level' | 'ride' | 'arrive';
  conveyance?: Conveyance;
  direction?: 'up' | 'down';
  /** Level where the step starts. */
  level: string;
  /** Level where the step ends, when it changes level. */
  toLevel?: string;
  /** The named place the step reaches (or starts at, for `start`). */
  place?: string;
  /** For a walk that ends at an unnamed lift, escalator or stairs. */
  approach?: 'lift' | 'escalator' | 'stairs';
  /** Named places passed on the way (at most three). */
  via: string[];
  /** For `through`: up or down, by the levels' order. */
  levelDirection?: 'up' | 'down';
  /** For `through` on a step-free route: the level change is step-free (a lift or a ramp). */
  stepFree?: boolean;
  metres: number;
  minutes: Record<WalkProfile, number>;
  note?: string;
  /** Node ids covered, in order (for drawing the step). */
  nodes: string[];
}

export interface StepContext {
  /** Point names by walk-graph node id. */
  placeByNode: ReadonlyMap<string, string>;
  levelOrder: ReadonlyMap<string, number>;
  edgeNotes?: Readonly<Record<string, string>>;
  /** Nodes that are immigration, customs or security points: each gets its own named step (C-08). */
  checkpoints?: ReadonlySet<string>;
  /** The route was asked for step-free: level changes say so (C-08). */
  stepFree?: boolean;
}

/** Map point kinds that are controls the traveller must pass, named as their own route step. */
export const CHECKPOINT_KINDS: readonly MapPoiKind[] = ['immigration', 'customs', 'security'];

const CONVEYANCES: readonly MapEdge['kind'][] = ['lift', 'escalator', 'stairs'];

function stepMinutes(edges: readonly MapEdge[]): Record<WalkProfile, number> {
  return {
    standard: edges.reduce((sum, edge) => sum + edgeMinutes(edge, 'standard'), 0),
    reduced: edges.reduce((sum, edge) => sum + edgeMinutes(edge, 'reduced'), 0),
  };
}

/** Whole minutes for a route at both walking profiles (rounded up, like `shortestPath`). */
export function routeMinutes(path: Pick<PathResult, 'legs'>): Record<WalkProfile, number> {
  const exact = stepMinutes(path.legs.map((leg) => leg.edge));
  const round = (value: number) => (value <= 0 ? 0 : Math.ceil(value - 1e-9));
  return { standard: round(exact.standard), reduced: round(exact.reduced) };
}

/**
 * Turn a `shortestPath` result into the written directions: a start, then walks merged per
 * level, level changes merged per lift or escalator run, rides, and the arrival.
 */
export function buildRouteSteps(path: PathResult, context: StepContext): RouteStep[] {
  const { placeByNode, levelOrder, edgeNotes = {}, checkpoints = new Set<string>(), stepFree = false } = context;
  const direction = (from: string, to: string): 'up' | 'down' => ((levelOrder.get(to) ?? 0) > (levelOrder.get(from) ?? 0) ? 'up' : 'down');
  const first = path.nodes[0];
  const last = path.nodes[path.nodes.length - 1];
  const steps: RouteStep[] = [
    { key: 'start', kind: 'start', level: first.level, place: placeByNode.get(first.id), via: [], metres: 0, minutes: { standard: 0, reduced: 0 }, nodes: [first.id] },
  ];
  const legs = path.legs;
  let index = 0;
  while (index < legs.length) {
    const leg = legs[index];
    const kind = leg.edge.kind;
    const sameLevel = leg.from.level === leg.to.level;

    if (kind === 'walk' && sameLevel) {
      let end = index;
      // A walk stops at a checkpoint, so immigration and customs are steps of their own (C-08).
      while (
        !checkpoints.has(legs[end].to.id) &&
        end + 1 < legs.length &&
        legs[end + 1].edge.kind === 'walk' &&
        legs[end + 1].from.level === leg.from.level &&
        legs[end + 1].to.level === leg.from.level
      )
        end += 1;
      const run = legs.slice(index, end + 1);
      const target = run[run.length - 1].to;
      const next = legs[end + 1];
      // An unnamed corner before a walkway to another level: fold it into that level change
      // rather than "Walk on" (C-08).
      if (!placeByNode.has(target.id) && !checkpoints.has(target.id) && next && next.edge.kind === 'walk' && next.from.level !== next.to.level) {
        const metres = run.reduce((sum, item) => sum + item.edge.metres, 0) + next.edge.metres;
        steps.push({
          key: `through-${index}`,
          kind: checkpoints.has(next.to.id) ? 'checkpoint' : 'through',
          level: leg.from.level,
          toLevel: next.to.level,
          levelDirection: direction(leg.from.level, next.to.level),
          stepFree,
          place: placeByNode.get(next.to.id),
          via: [],
          metres,
          minutes: stepMinutes([...run.map((item) => item.edge), next.edge]),
          nodes: [leg.from.id, ...run.map((item) => item.to.id), next.to.id],
        });
        index = end + 2;
        continue;
      }
      const via = run
        .slice(0, -1)
        .map((item) => placeByNode.get(item.to.id))
        .filter((name): name is string => Boolean(name))
        .slice(0, 3);
      const approach = !placeByNode.has(target.id) && next && CONVEYANCES.includes(next.edge.kind) ? (next.edge.kind as RouteStep['approach']) : undefined;
      steps.push({
        key: `walk-${index}`,
        kind: checkpoints.has(target.id) ? 'checkpoint' : 'walk',
        level: leg.from.level,
        place: placeByNode.get(target.id),
        approach,
        via,
        metres: run.reduce((sum, item) => sum + item.edge.metres, 0),
        minutes: stepMinutes(run.map((item) => item.edge)),
        nodes: [leg.from.id, ...run.map((item) => item.to.id)],
      });
      index = end + 1;
      continue;
    }

    if (kind === 'walk') {
      steps.push({
        key: `through-${index}`,
        kind: checkpoints.has(leg.to.id) ? 'checkpoint' : 'through',
        level: leg.from.level,
        toLevel: leg.to.level,
        levelDirection: direction(leg.from.level, leg.to.level),
        stepFree,
        place: placeByNode.get(leg.to.id),
        via: [],
        metres: leg.edge.metres,
        minutes: stepMinutes([leg.edge]),
        nodes: [leg.from.id, leg.to.id],
      });
      index += 1;
      continue;
    }

    if (CONVEYANCES.includes(kind)) {
      let end = index;
      while (end + 1 < legs.length && legs[end + 1].edge.kind === kind) end += 1;
      const run = legs.slice(index, end + 1);
      const to = run[run.length - 1].to;
      const up = (levelOrder.get(to.level) ?? 0) > (levelOrder.get(leg.from.level) ?? 0);
      steps.push({
        key: `level-${index}`,
        kind: 'change-level',
        conveyance: kind as Conveyance,
        direction: up ? 'up' : 'down',
        level: leg.from.level,
        toLevel: to.level,
        place: placeByNode.get(to.id),
        via: [],
        metres: run.reduce((sum, item) => sum + item.edge.metres, 0),
        minutes: stepMinutes(run.map((item) => item.edge)),
        nodes: [leg.from.id, ...run.map((item) => item.to.id)],
      });
      index = end + 1;
      continue;
    }

    steps.push({
      key: `ride-${index}`,
      kind: 'ride',
      conveyance: kind as Conveyance,
      level: leg.from.level,
      toLevel: leg.to.level !== leg.from.level ? leg.to.level : undefined,
      place: placeByNode.get(leg.to.id),
      via: [],
      metres: leg.edge.metres,
      minutes: stepMinutes([leg.edge]),
      note: edgeNotes[edgeKey(leg.edge.from, leg.edge.to)],
      nodes: [leg.from.id, leg.to.id],
    });
    index += 1;
  }
  steps.push({ key: 'arrive', kind: 'arrive', level: last.level, place: placeByNode.get(last.id), via: [], metres: 0, minutes: { standard: 0, reduced: 0 }, nodes: [last.id] });
  return steps;
}

/* -------------------------------------------------------------------------------------------
 * Deep links
 * ---------------------------------------------------------------------------------------- */

/** The map's URL state: `?t=T1&level=L5&poi=…&from=…&to=…&sf=1&category=gates,prayer` (`cat` is read too). */
export interface MapQuery {
  terminal?: string;
  level?: string;
  poi?: string;
  from?: string;
  to?: string;
  /** Step-free routing (`sf=1`). */
  stepFree: boolean;
  filters: MapFilterId[];
  /** A flight's gate (`gate=C12`), as the journey timeline links it: see `gatePlaceId`. */
  gate?: string;
}

export const EMPTY_MAP_QUERY: MapQuery = { stepFree: false, filters: [] };

export function parseMapQuery(params: { get(name: string): string | null }): MapQuery {
  const value = (name: string) => params.get(name)?.trim() || undefined;
  // Round 11: `?category=` is the floor plan's own parameter; `?cat=` (earlier links) still works.
  const filters = (params.get('category') ?? params.get('cat') ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(isMapFilterId);
  return {
    terminal: value('t'),
    level: value('level'),
    poi: value('poi'),
    from: value('from'),
    to: value('to'),
    stepFree: params.get('sf') === '1',
    filters: [...new Set(filters)],
    gate: value('gate'),
  };
}

/**
 * The place drawn for a gate: the gate itself (`…-gate-c12`) when the map has it, otherwise its
 * gate area (`…-gates-c`). Same rule as `poiForGate` in `@/lib/map`, on the client-side view.
 */
export function gatePlaceId(pois: readonly Pick<PoiView, 'id' | 'kind'>[], gate: string): string | undefined {
  const gates = pois.filter((poi) => poi.kind === 'gate');
  const wanted = gate.trim().toLowerCase();
  const exact = gates.find((poi) => poi.id.endsWith(`-gate-${wanted}`));
  if (exact) return exact.id;
  const prefix = wanted.match(/^[a-z]+/)?.[0];
  return prefix ? gates.find((poi) => poi.id.endsWith(`-gates-${prefix}`))?.id : undefined;
}

/** A query patch: `null` removes the parameter. */
export type QueryPatch = Partial<Record<'t' | 'level' | 'poi' | 'from' | 'to' | 'sf' | 'cat' | 'category' | 'gate', string | null>>;

export function applyQueryPatch(search: string, patch: QueryPatch): string {
  const params = new URLSearchParams(search);
  for (const [key, value] of Object.entries(patch)) {
    if (value === null || value === undefined || value === '') params.delete(key);
    else params.set(key, value);
  }
  const text = params.toString();
  return text ? `?${text}` : '';
}
