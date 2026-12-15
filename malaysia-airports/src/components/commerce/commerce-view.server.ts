/**
 * Server-only builders for the shop and dine and the lounges pages. They read the content layer,
 * pick the page language and resolve sources, so Client Components receive small, serialisable
 * props and never import `@/content`.
 */
import {
  facilityCategoryLabel,
  getSource,
  hasTranslation,
  isMultiTerminal,
  pick,
  resolveSources,
  terminalLabel,
  type AirportContent,
  type Facility,
  type Hours,
  type Lang,
  type LocalizedText,
  type Outlet,
  type Source,
  type TerminalId,
} from '@/content';
import { FLOOR_PLAN_CATEGORIES, type FloorPlanCategory } from '@/content/floorplans/shared';
import { getPlaces, type Place } from '@/content/places';
import type { TKey, Translator } from '@/lib/i18n/translate';
import { brandIdForName, normaliseBrandName } from '@/content/brand-marks';
import { wordmarkParts, wordmarkStep } from '@/lib/logos/wordmark';
import { formatList } from '@/lib/format';
import { SYMBOL_MARKS, brandDisplayName, tileMark } from './outlet-mark';
import { categoryKey, normalise, placeFromNote, type HoursView, type OutletPlace, type OutletView } from './commerce-view';

const PASSENGER_SITE = 'https://airports.malaysiaairports.com.my/';
const AUTHORITATIVE: ReadonlySet<Source['kind']> = new Set(['official', 'government', 'operator']);

/** Category names the dictionary translates; other categories keep the content's wording. */
const KNOWN_CATEGORIES = new Set([
  'duty-free',
  'beauty',
  'fashion',
  'cafe',
  'restaurant',
  'fast-food',
  'bar',
  'convenience',
  'shopping-mall',
  'pharmacy',
  'electronics',
  'books',
  'souvenirs',
]);

export function hoursView(hours: Hours | undefined, lang: Lang): HoursView | undefined {
  if (!hours) return undefined;
  if (hours.kind === 'text') return { kind: 'text', text: pick(hours.text, lang) };
  const note = hours.note ? pick(hours.note, lang) : undefined;
  if (hours.kind === '24h') return note ? { kind: '24h', note } : { kind: '24h' };
  return note ? { kind: 'daily', open: hours.open, close: hours.close, note } : { kind: 'daily', open: hours.open, close: hours.close };
}

function optional(text: LocalizedText | undefined, lang: Lang): string | undefined {
  return text ? pick(text, lang) : undefined;
}

/**
 * Outlets carry no provenance field: an outlet is `official` when an authoritative source
 * (Malaysia Airports, a government body or the operator) backs it, `estimated` otherwise.
 */
export function outletProvenance(outlet: Pick<Outlet, 'sources'>): 'official' | 'estimated' {
  return resolveSources(outlet.sources).some((source) => AUTHORITATIVE.has(source.kind)) ? 'official' : 'estimated';
}

/**
 * Locale-free link to a point on the airport's schematic map, with the terminal filter at KLIA.
 * Round 12, part 2: and the point's level, so the plan opens on it.
 */
export function mapPointHref(content: AirportContent, poiId: string | undefined): string | undefined {
  if (!poiId) return undefined;
  const map = content.maps.find((model) => model.pois.some((poi) => poi.id === poiId));
  const poi = map?.pois.find((item) => item.id === poiId);
  if (!map || !poi) return undefined;
  const terminal = isMultiTerminal(content.airport) ? `t=${map.terminal}&` : '';
  return `/${content.airport.slug}/map?${terminal}level=${encodeURIComponent(poi.level)}&poi=${encodeURIComponent(poiId)}`;
}

/**
 * Round 12, part 2: the published place an outlet's `mapPoint` names, when it is one of Malaysia
 * Airports' own listing records (Official, with its location as published).
 */
export function publishedPlace(content: AirportContent, poiId: string | undefined) {
  if (!poiId) return undefined;
  for (const map of content.maps) {
    const poi = map.pois.find((item) => item.id === poiId);
    if (poi) return poi.asPublished && poi.location && poi.provenance === 'official' ? poi : undefined;
  }
  return undefined;
}

/**
 * Round 12, part 2: published listing places on each of an airport's plans (shops and restaurants),
 * with the link that opens the plan's list on them.
 */
export function floorPlanListings(content: AirportContent, lang: Lang): { terminal: string; href: string; count: number }[] {
  return content.maps.flatMap((map) => {
    const count = map.pois.filter((poi) => (poi.kind === 'shop' || poi.kind === 'dine') && poi.asPublished && poi.provenance === 'official').length;
    if (count === 0) return [];
    const terminal = isMultiTerminal(content.airport) ? `t=${map.terminal}&` : '';
    return [{ terminal: terminalLabel(content.airport, map.terminal, lang), href: `/${content.airport.slug}/map?${terminal}category=shops,food`, count }];
  });
}

export function categoryLabel(category: string, t: Translator): string {
  const key = categoryKey(category);
  return KNOWN_CATEGORIES.has(key) ? t(`commercePages.categoryNames.${key}` as TKey) : category;
}

export function outletView(outlet: Outlet, content: AirportContent, lang: Lang, t: Translator): OutletView {
  const { airport } = content;
  const terminal = airport.terminals.find((item) => item.id === outlet.terminal);
  const level = outlet.level ? terminal?.levels.find((item) => item.id === outlet.level) : undefined;
  const label = categoryLabel(outlet.category, t);
  // Round 12, part 2: a place in Malaysia Airports' listing gives the location, as the floor plan has
  // it; another source's different wording stays beside it.
  const listed = publishedPlace(content, outlet.mapPoint);
  const ownNote = optional(outlet.locationNote, lang);
  const locationNote = listed?.location ? pick(listed.location, lang) : ownNote;
  const zone = outlet.zone === 'unknown' && (listed?.side === 'airside' || listed?.side === 'landside') ? listed.side : outlet.zone;
  const description = optional(outlet.description, lang);
  const termLabel = terminalLabel(airport, outlet.terminal, lang, { short: true });
  const view: OutletView = {
    id: outlet.id,
    slug: outlet.slug,
    href: `/${airport.slug}/shop-dine/${outlet.slug}`,
    name: outlet.name,
    kind: outlet.kind,
    categoryKey: categoryKey(outlet.category),
    categoryLabel: label,
    terminal: outlet.terminal,
    terminalLabel: termLabel,
    zone,
    provenance: outletProvenance(outlet),
    sourceIds: outlet.sources,
    place: placeFromNote(listed?.location ? listed.location.en : outlet.locationNote?.en, airport.slug, outlet.terminal),
    searchText: normalise(
      [
        outlet.name,
        outlet.category,
        label,
        outlet.cuisine ?? '',
        t(`commercePages.kindLabel.${outlet.kind}`),
        t(`commercePages.kinds.${outlet.kind}`),
        termLabel,
        zone !== 'unknown' ? t(`commercePages.card.zone.${zone}`) : '',
        locationNote ?? '',
        listed?.location?.en ?? outlet.locationNote?.en ?? '',
        listed?.asPublished?.location ?? '',
        description ?? '',
      ].join(' '),
    ),
  };
  if (wordmarkStep(outlet.name) === 'small') view.wordmark = 'small';
  const mark = tileMark(outlet.name);
  if (mark) view.mark = mark;
  if (outlet.cuisine) view.cuisine = outlet.cuisine;
  if (level) view.levelName = pick(level.name, lang);
  if (locationNote) view.locationNote = locationNote;
  if (listed?.asPublished) view.published = ownNote && ownNote !== locationNote ? { asPublished: listed.asPublished.location, other: ownNote } : { asPublished: listed.asPublished.location };
  const hours = hoursView(outlet.hours, lang);
  if (hours) view.hours = hours;
  if (outlet.priceBand) view.priceBand = outlet.priceBand;
  if (outlet.halal) view.halal = outlet.halal;
  if (description) view.description = description;
  if (outlet.asOf) view.asOf = outlet.asOf;
  const mapHref = mapPointHref(content, outlet.mapPoint);
  if (mapHref) view.mapHref = mapHref;
  return view;
}

/** Every outlet of an airport, in authoring order. */
export function outletViews(content: AirportContent, lang: Lang, t: Translator): OutletView[] {
  return content.outlets.map((outlet) => outletView(outlet, content, lang, t));
}

/* -------------------------------------------------------------------------------------------
 * Round 13 ("Places"): the directory is every shop and restaurant the place model holds (Malaysia
 * Airports' listing, as the floor plans draw it), with the curated outlets merged into their
 * listing records (`mapPoint`) and the curated outlets the listing does not name added once.
 * ---------------------------------------------------------------------------------------- */

const isRetail = (place: Place) => place.group === 'shop' || place.group === 'dine';

/** A curated category key in the listing's terms where they name the same thing ("Cafe" is "Cafes"). */
const LISTING_KEY: Readonly<Record<string, string>> = { cafe: 'cafes', restaurant: 'restaurants', bar: 'bars', souvenirs: 'gifts' };

/** The shops and restaurants of the directory: listing places (curated ones merged) and curated outlets the listing does not name. */
export function directoryEntries(content: AirportContent): { places: readonly Place[]; outlets: AirportContent['outlets'] } {
  const places = getPlaces(content.airport.slug).filter(isRetail);
  return { places: places.filter((place) => !place.outlet), outlets: content.outlets };
}

/** How many shops and restaurants the directory lists (the overview's count reads this). */
export function directoryCount(content: AirportContent): number {
  const { places, outlets } = directoryEntries(content);
  return places.length + outlets.length;
}

/** The plan's area as an outlet place, for the schematic "near your gate" (`gateProximity`). */
function outletPlaceOf(place: Place): OutletPlace {
  const text = `${place.area?.published.join(' ') ?? ''} ${place.area?.name.en ?? ''} ${place.asPublished?.zone ?? ''}`;
  const international = /international/i.test(text) ? true : /domestic|domesitic/i.test(text) ? false : undefined;
  const result: OutletPlace = { gates: [...place.gates] };
  if (place.building) result.building = place.building;
  if (international !== undefined) result.international = international;
  return result;
}

function categoryLabelOf(place: Place, lang: Lang): string {
  return place.category ? pick(place.category, lang) : mapKindFallback(place, lang);
}

function mapKindFallback(place: Place, lang: Lang): string {
  return lang === 'ms' ? (place.kind === 'dine' ? 'Makanan dan minuman' : 'Kedai') : place.kind === 'dine' ? 'Food and drink' : 'Shop';
}

/** A listing place as a directory card: published location, hours, side, Official, source and plan link. */
export function placeOutletView(place: Place, content: AirportContent, lang: Lang): OutletView {
  const view: OutletView = {
    id: place.id,
    name: pick(place.name, lang),
    kind: place.kind === 'dine' ? 'dine' : 'shop',
    categoryKey: place.categoryKeys[0] ?? place.kind,
    categoryLabel: categoryLabelOf(place, lang),
    terminal: place.terminal,
    terminalLabel: terminalLabel(content.airport, place.terminal, lang, { short: true }),
    zone: place.side ?? 'unknown',
    provenance: place.provenance,
    sourceIds: place.sources,
    mapHref: place.mapHref,
    place: outletPlaceOf(place),
  };
  if (wordmarkStep(view.name) === 'small') view.wordmark = 'small';
  const mark = tileMark(view.name);
  if (mark) view.mark = mark;
  if (place.categoryKeys.length > 1) view.categoryKeys = [...place.categoryKeys];
  // The level's name comes from the directory's level list on the client (`levels`), not per card.
  if (place.level) view.levelId = place.level.id;
  view.locationNote = pick(place.location, lang);
  if (place.asPublished) view.published = { asPublished: place.asPublished.location };
  const hours = hoursView(place.hours, lang);
  if (hours) view.hours = hours;
  if (place.halal) view.halal = place.halal;
  return view;
}

/**
 * Every shop and restaurant of the directory, curated outlets first (richer records), then the
 * listing in plan order. A curated outlet merged into its listing record takes the record's level,
 * categories, hours (when it has none) and plan area for the filters and "near your gate".
 */
export function directoryViews(content: AirportContent, lang: Lang, t: Translator): OutletView[] {
  const retail = getPlaces(content.airport.slug).filter(isRetail);
  const byOutlet = new Map(retail.flatMap((place) => (place.outlet ? [[place.outlet.id, place] as const] : [])));
  const curated = content.outlets.map((outlet) => {
    const view = outletView(outlet, content, lang, t);
    if (retail.length > 0) view.categoryKey = LISTING_KEY[view.categoryKey] ?? view.categoryKey;
    const place = byOutlet.get(outlet.id);
    if (!place) return view;
    if (place.level) {
      view.levelId = place.level.id;
      view.levelName = pick(place.level.name, lang);
    }
    if (place.categoryKeys.length > 0) view.categoryKeys = [...new Set([view.categoryKey, ...place.categoryKeys])];
    if (!view.hours) {
      const hours = hoursView(place.hours, lang);
      if (hours) view.hours = hours;
    }
    view.place = outletPlaceOf(place);
    return view;
  });
  const views = [...curated, ...retail.filter((place) => !place.outlet).map((place) => placeOutletView(place, content, lang))];
  const placeOf = new Map<string, Place>([...retail.map((place) => [place.id, place] as const), ...[...byOutlet].map(([id, place]) => [id, place] as const)]);
  const zones = zoneIndex(content);
  for (const view of views) {
    const area = areaKindOf(placeOf.get(view.id), view, zones);
    if (area) view.area = `${view.terminal}-${area}`;
  }
  return distinguishTiles(views, placeOf, lang);
}

/* -------------------------------------------------------------------------------------------
 * Round 15 (spec 3.8, PG-T8): the building area of each place, for the directory's Area filter:
 * the floor-plan zone the place is drawn in (`g-satellite` is the Satellite Building, a `pier` zone
 * a pier, the halls and levels of the main building its main terminal building), else the building
 * its location note names. Areas are offered per terminal only where at least 80 % of the
 * terminal's places have one; the others are listed under "Area not published".
 * ---------------------------------------------------------------------------------------- */

/** The building areas, in the order the filter lists them. */
export const AREA_KINDS = ['main', 'pier', 'satellite', 'hub'] as const;
export type AreaKind = (typeof AREA_KINDS)[number];

/** Share of a terminal's places that must have an area for the filter to offer that terminal's areas. */
export const AREA_COVERAGE = 0.8;

type ZoneIndex = ReadonlyMap<string, { kind: string; name: LocalizedText }>;

function zoneIndex(content: AirportContent): ZoneIndex {
  return new Map(content.maps.flatMap((map) => map.zones.map((zone) => [`${map.terminal}:${zone.id}`, { kind: zone.kind, name: zone.name }] as const)));
}

function areaOfZoneKind(kind: string | undefined): AreaKind | undefined {
  switch (kind) {
    case 'satellite':
      return 'satellite';
    case 'pier':
      return 'pier';
    case 'transport':
      return 'hub';
    case 'landside':
    case 'airside':
    case 'kerb':
    case 'link':
      return 'main';
    default:
      return undefined;
  }
}

function areaKindOf(place: Place | undefined, view: OutletView, zones: ZoneIndex): AreaKind | undefined {
  const zone = place?.area ? zones.get(`${place.terminal}:${place.area.id}`) : undefined;
  return areaOfZoneKind(zone?.kind) ?? view.place.building;
}

export interface DirectoryArea {
  /** The filter's value: `T1-satellite`, or `T1-none` for the terminal's places without an area. */
  value: string;
  terminal: TerminalId;
  /** "Satellite Building, C gates" (the gate letters are those of the area's places). */
  label: string;
  count: number;
}

/**
 * The Area filter's options, terminal by terminal (only terminals where at least 80 % of the places
 * have an area), each with how many places are in it, then "Area not published" for the rest.
 */
export function directoryAreas(views: readonly OutletView[], content: AirportContent, lang: Lang, t: Translator): DirectoryArea[] {
  const zones = zoneIndex(content);
  const placeOf = new Map(getPlaces(content.airport.slug).flatMap((place) => [[place.id, place] as const, ...(place.outlet ? [[place.outlet.id, place] as const] : [])]));
  const out: DirectoryArea[] = [];
  for (const terminal of content.airport.terminals) {
    const here = views.filter((view) => view.terminal === terminal.id);
    const placed = here.filter((view) => view.area);
    if (here.length === 0 || placed.length / here.length < AREA_COVERAGE) continue;
    for (const kind of AREA_KINDS) {
      const value = `${terminal.id}-${kind}`;
      const members = placed.filter((view) => view.area === value);
      if (members.length === 0) continue;
      out.push({ value, terminal: terminal.id, label: areaLabel(kind, members, placeOf, zones, lang, t), count: members.length });
    }
    if (placed.length < here.length) {
      out.push({ value: `${terminal.id}-none`, terminal: terminal.id, label: t('commercePages.r15.areaNone'), count: here.length - placed.length });
    }
  }
  return out;
}

/** Coverage of the areas per terminal (for the fix log and tests): places with an area, of all. */
export function areaCoverage(views: readonly OutletView[]): Record<string, { placed: number; total: number }> {
  const out: Record<string, { placed: number; total: number }> = {};
  for (const view of views) {
    const entry = (out[view.terminal] ??= { placed: 0, total: 0 });
    entry.total += 1;
    if (view.area) entry.placed += 1;
  }
  return out;
}

function areaLabel(kind: AreaKind, members: readonly OutletView[], placeOf: ReadonlyMap<string, Place>, zones: ZoneIndex, lang: Lang, t: Translator): string {
  if (kind === 'main' || kind === 'hub') return t(`commercePages.r15.areaNames.${kind}`);
  // A pier whose zones all share one name ("Contact Pier, domestic area: …") is called by it.
  const names = new Set<string>();
  for (const member of members) {
    const place = placeOf.get(member.id);
    const zone = place?.area ? zones.get(`${place.terminal}:${place.area.id}`) : undefined;
    if (zone) names.add(pick(zone.name, lang).split(/[,:]/)[0].trim());
  }
  const [only] = names;
  const name = kind === 'pier' && names.size === 1 && only && !/^(gate|pintu)\b/i.test(only) ? only : t(`commercePages.r15.areaNames.${kind}`);
  const gates = [...new Set(members.flatMap((member) => member.place.gates))].sort();
  return gates.length > 0 ? t('commercePages.r15.areaGates', { area: name, gates: formatList(gates, lang) }) : name;
}

/* -------------------------------------------------------------------------------------------
 * Polish X2: no two tiles look the same. The listing names many brands more than once (Burger
 * King six times, Old Town White Coffee four), in different casings ("Ahh Yum", "AHH YUM"), and a
 * mark can stand for an outlet named otherwise (McCafé shows the Golden Arches). On the plate's small
 * line (`OutletView.note`) each such tile says what tells it apart, and the plate shows one casing
 * per brand (`OutletView.display`). The listing's names are not changed: the link says each as listed.
 * ---------------------------------------------------------------------------------------- */

/** A name reduced to letters and digits ("7-ELEVEN", "7-Eleven" and "7Eleven" are one; "O'Briens" and "O’briens" too). */
function nameKey(name: string): string {
  return normaliseBrandName(name).replace(/[^a-z0-9]/g, '');
}

/** A name's casing key: the same letters, accents and punctuation (quotes straightened), any case. */
function caseKey(name: string): string {
  return name.normalize('NFC').replace(/[‘’ʼ]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
}

/**
 * The one casing a brand's spellings show (polish X2): never all capitals when another spelling is
 * not, then the most frequent, then the one with more capitals ("O'Briens" over "O'briens"), then the
 * first listed. Only the case changes: "7-Eleven" and "7Eleven" stay two spellings.
 */
function chooseCasing(spellings: readonly string[]): string {
  const counts = new Map<string, number>();
  for (const spelling of spellings) counts.set(spelling, (counts.get(spelling) ?? 0) + 1);
  const shouting = (text: string) => /[A-Za-z]/.test(text) && text === text.toUpperCase();
  const capitals = (text: string) => (text.match(/[A-Z]/g) ?? []).length;
  return [...counts.keys()].sort(
    (a, b) => Number(shouting(a)) - Number(shouting(b)) || counts.get(b)! - counts.get(a)! || capitals(b) - capitals(a) || spellings.indexOf(a) - spellings.indexOf(b),
  )[0];
}

/**
 * Where a place is, in the plan's own words and short enough for the plate's small line: the level
 * ("Level 1A", "Satellite mezzanine") and the gate or gates its area names ("gate J", "gates A and B",
 * "C gates"); on the pseudo-level of Terminal 1's gates, the gates alone or the building.
 */
function placeLabel(place: Place | undefined, lang: Lang): string | undefined {
  if (!place) return undefined;
  const level = place.level && place.level.id !== 'GATES' ? pick(place.level.name, lang).split(':')[0].trim() : undefined;
  const area = place.area ? pick(place.area.name, lang) : undefined;
  let gate: string | undefined;
  if (area) {
    const tail = area.includes(':') ? area.slice(area.indexOf(':') + 1).trim() : area;
    if (/\b(gates?|pintu)\b/i.test(tail)) gate = tail.replace(/^(Gates?|Pintu)\b/, (word) => word.toLowerCase());
  }
  if (gate) return level ? `${level}, ${gate}` : gate;
  return level ?? (area ? area.split(/[,:]/)[0].trim() : undefined);
}

/**
 * The words of an outlet's name that its mark's brand name does not say ("Duty Free Emporium" under
 * Heinemann's mark), or the whole name when they share no word ("McCafé" under the Golden Arches);
 * nothing when the name is only a spelling of the brand's ("Bath & Body Work": a word that shortens
 * one of the brand's counts as the brand's).
 */
function wordsBeyondBrand(name: string, brand: string): string {
  const brandWords = brand.split(/\s+/).map(nameKey).filter(Boolean);
  const words = name.split(/\s+/).filter((word) => nameKey(word) !== '');
  const rest = words.filter((word) => {
    const key = nameKey(word);
    return !brandWords.some((other) => other.startsWith(key) || key.startsWith(other));
  });
  if (rest.length === 0) return '';
  return rest.length === words.length ? name : rest.join(' ');
}

/** Polish X2: the plate's casing, small line and symbol flag for every tile of a directory (see above). */
export function distinguishTiles(views: OutletView[], placeOf: ReadonlyMap<string, Place>, lang: Lang): OutletView[] {
  // One casing per brand's spellings, on the typographic plates (a mark shows no name).
  const casings = new Map<string, string[]>();
  for (const view of views) {
    const mark = wordmarkParts(view.name).mark;
    casings.set(caseKey(mark), [...(casings.get(caseKey(mark)) ?? []), mark]);
  }
  // A mark that stands for outlets of different names: the less usual names say their own words.
  const byBrand = new Map<string, OutletView[]>();
  for (const view of views) {
    const brand = view.mark ? brandIdForName(view.name) : undefined;
    if (brand) byBrand.set(brand, [...(byBrand.get(brand) ?? []), view]);
  }
  const words = new Map<OutletView, string>();
  for (const [brand, members] of byBrand) {
    const keys = members.map((view) => nameKey(wordmarkParts(view.name).mark));
    if (new Set(keys).size < 2) continue;
    const usual = [...new Set(keys)].sort((a, b) => keys.filter((key) => key === b).length - keys.filter((key) => key === a).length)[0];
    const brandName = brandDisplayName(brand);
    members.forEach((view, index) => {
      const beyond = keys[index] === usual ? '' : wordsBeyondBrand(wordmarkParts(view.name).mark, brandName ?? '');
      if (beyond) words.set(view, beyond);
    });
  }
  // A name listed more than once: where each one is (the lot code when two share a place).
  const byName = new Map<string, OutletView[]>();
  for (const view of views) byName.set(nameKey(wordmarkParts(view.name).mark), [...(byName.get(nameKey(wordmarkParts(view.name).mark)) ?? []), view]);
  const where = new Map<OutletView, string>();
  for (const members of byName.values()) {
    if (members.length < 2) continue;
    for (const view of members) {
      const code = wordmarkParts(view.name).code;
      const label = code ?? placeLabel(placeOf.get(view.id), lang);
      if (label) where.set(view, label);
    }
    // Two in one terminal with the same label take their lot codes: the side of security tells them
    // apart on the tile, but not in the link's name ("Sony, Level 3, ..., Terminal 2" twice).
    const slot = (view: OutletView) => `${view.terminal}|${where.get(view) ?? ''}`;
    for (const view of members) {
      if (wordmarkParts(view.name).code || members.filter((other) => slot(other) === slot(view)).length < 2) continue;
      const lot = placeOf.get(view.id)?.lots[0];
      if (lot) where.set(view, lot);
    }
  }
  return views.map((view) => {
    const parts = wordmarkParts(view.name);
    const result: OutletView = { ...view };
    const casing = chooseCasing(casings.get(caseKey(parts.mark)) ?? [parts.mark]);
    const brand = view.mark ? brandIdForName(view.name) : undefined;
    if (brand && SYMBOL_MARKS.has(brand)) {
      result.display = brandDisplayName(brand) ?? casing;
      result.markNamed = true;
    } else if (casing !== parts.mark) result.display = casing;
    const note = [words.get(view), where.get(view) ?? parts.code].filter(Boolean).join(', ');
    if (note) result.note = note;
    if (result.display) {
      if (wordmarkStep(result.display) === 'small') result.wordmark = 'small';
      else delete result.wordmark;
    }
    return result;
  });
}

/** Labels of the listing's categories in the page language, for the directory's category filter. */
export function listingCategoryLabels(lang: Lang): Record<string, string> {
  return Object.fromEntries((Object.entries(FLOOR_PLAN_CATEGORIES) as [FloorPlanCategory, LocalizedText][]).map(([key, text]) => [key, pick(text, lang)]));
}

/** The listing's read date for an airport (the plans' `asOf`), when it has listing places. */
export function listingAsOf(content: AirportContent): string | undefined {
  return getPlaces(content.airport.slug).find((place) => isRetail(place) && place.asOf)?.asOf;
}

/** Sources referenced by a set of ids, as a lookup the client can read. */
export function sourceLookup(ids: Iterable<string>): Record<string, Source> {
  return Object.fromEntries(resolveSources([...new Set(ids)]).map((source) => [source.id, source]));
}

/** True when some of the given texts fall back to English on a Malay page. */
export function needsTranslationNotice(texts: readonly (LocalizedText | undefined)[], lang: Lang): boolean {
  return lang !== 'en' && texts.some((text) => text !== undefined && !hasTranslation(text, lang));
}

export interface OfficialLink {
  key: 'dine' | 'shop' | 'services' | 'airportPage';
  url: string;
  /** Terminal the page covers, when it covers one terminal of a multi-terminal airport. */
  terminal?: TerminalId;
}

/** Official directory pages per airport, as registered sources (URLs confirmed, content not read). */
const OFFICIAL_DIRECTORIES: Readonly<Record<string, readonly { key: OfficialLink['key']; source: string; terminal?: TerminalId }[]>> = {
  kul: [
    { key: 'dine', source: 'mahb-klia-t1-dine-directory', terminal: 'T1' },
    { key: 'shop', source: 'mahb-klia-t1-shop-directory', terminal: 'T1' },
    { key: 'services', source: 'mahb-klia-t1-services-directory', terminal: 'T1' },
  ],
};

/**
 * The airport's official directory pages as source ids (round 15 verify, V3-07): the Sources and dates of
 * Shops and food lists them all, so Malaysia Airports' services directory (no outlet cites it) stays
 * linked from the site as it was in round 14's "At a glance".
 */
export function officialDirectorySourceIds(slug: string): string[] {
  return (OFFICIAL_DIRECTORIES[slug] ?? []).map((entry) => entry.source).filter((id) => Boolean(getSource(id)));
}

/** The airport's own page on the passenger website, from its sources or its gaps note. */
export function officialAirportPage(content: AirportContent): string {
  const gaps = content.guidesNotes.find((note) => note.id === `${content.airport.slug}-content-gaps`);
  const candidates = [...resolveSources(content.airport.sources), ...resolveSources(gaps?.sources)];
  const page = candidates.find((source) => source.kind === 'official' && source.url.startsWith(PASSENGER_SITE) && source.url.length > PASSENGER_SITE.length);
  return page?.url ?? getSource('mahb-airports-site')?.url ?? PASSENGER_SITE;
}

/** Where to send visitors for the complete directory: the official directory pages, then the airport page. */
export function officialDirectory(content: AirportContent): OfficialLink[] {
  const links: OfficialLink[] = [];
  for (const entry of OFFICIAL_DIRECTORIES[content.airport.slug] ?? []) {
    const source = getSource(entry.source);
    if (source) links.push(entry.terminal ? { key: entry.key, url: source.url, terminal: entry.terminal } : { key: entry.key, url: source.url });
  }
  links.push({ key: 'airportPage', url: officialAirportPage(content) });
  return links;
}

/* -------------------------------------------------------------------------------------------
 * Lounges, hotels, rest and showers
 * ---------------------------------------------------------------------------------------- */

export const REST_CATEGORIES = ['lounge', 'hotel', 'rest', 'shower'] as const;
export type RestCategory = (typeof REST_CATEGORIES)[number];

export interface RestView {
  id: string;
  name: string;
  category: RestCategory;
  categoryLabel: string;
  terminal: TerminalId;
  terminalLabel: string;
  zone: Facility['zone'];
  levelName?: string;
  locationNote?: string;
  hours?: HoursView;
  description: string;
  access?: string;
  operator?: string;
  /** The operator's own page, when one of the item's sources is the operator speaking. */
  operatorUrl?: string;
  bookingUrl?: string;
  mapHref?: string;
  provenance: Facility['provenance'];
  asOf?: string;
  sources: Source[];
}

function isRestCategory(category: Facility['category']): category is RestCategory {
  return (REST_CATEGORIES as readonly string[]).includes(category);
}

export function restViews(content: AirportContent, lang: Lang): RestView[] {
  return content.facilities
    .map((facility, index) => ({ facility, index }))
    .filter((entry): entry is { facility: Facility & { category: RestCategory }; index: number } => isRestCategory(entry.facility.category))
    .sort((a, b) => REST_CATEGORIES.indexOf(a.facility.category) - REST_CATEGORIES.indexOf(b.facility.category) || a.index - b.index)
    .map(({ facility }) => {
      const terminal = content.airport.terminals.find((item) => item.id === facility.terminal);
      const level = facility.level ? terminal?.levels.find((item) => item.id === facility.level) : undefined;
      const sources = resolveSources(facility.sources);
      const operatorSource = facility.operator
        ? sources.find((source) => source.kind === 'operator' && normalise(source.publisher).includes(normalise(facility.operator ?? '')))
        : undefined;
      const view: RestView = {
        id: facility.id,
        name: pick(facility.name, lang),
        category: facility.category,
        categoryLabel: facilityCategoryLabel(facility.category, lang),
        terminal: facility.terminal,
        terminalLabel: terminalLabel(content.airport, facility.terminal, lang, { short: true }),
        zone: facility.zone,
        description: pick(facility.description, lang),
        provenance: facility.provenance,
        sources,
      };
      if (level) view.levelName = pick(level.name, lang);
      const locationNote = optional(facility.locationNote, lang);
      if (locationNote) view.locationNote = locationNote;
      const hours = hoursView(facility.hours, lang);
      if (hours) view.hours = hours;
      const access = optional(facility.access, lang);
      if (access) view.access = access;
      if (facility.operator) view.operator = facility.operator;
      if (operatorSource) view.operatorUrl = operatorSource.url;
      if (facility.bookingUrl) view.bookingUrl = facility.bookingUrl;
      const mapHref = mapPointHref(content, facility.mapPoint);
      if (mapHref) view.mapHref = mapHref;
      if (facility.asOf) view.asOf = facility.asOf;
      return view;
    });
}

/** The airport's official lounge listing, when the content layer cites one. */
export function officialLoungeListing(content: AirportContent): string | undefined {
  const ids = content.facilities.filter((facility) => facility.category === 'lounge').flatMap((facility) => facility.sources);
  return resolveSources([...new Set(ids)]).find((source) => source.kind === 'official' && /lounge/i.test(source.title))?.url;
}

/** The floor-plan levels that hold shops or restaurants, per terminal, top level first (the level filter). */
export function directoryLevels(content: AirportContent, lang: Lang): { value: string; terminal: TerminalId; label: string }[] {
  const retail = getPlaces(content.airport.slug).filter(isRetail);
  return content.maps.flatMap((map) =>
    [...map.levels]
      .sort((a, b) => b.order - a.order)
      .filter((level) => retail.some((place) => place.terminal === map.terminal && place.level?.id === level.id))
      .map((level) => ({ value: `${map.terminal}-${level.id}`, terminal: map.terminal, label: pick(level.name, lang) })),
  );
}

/** How many shops and restaurants Malaysia Airports' listing gives for an airport (curated ones merged included). */
export function listingCount(content: AirportContent): number {
  return getPlaces(content.airport.slug).filter(isRetail).length;
}
