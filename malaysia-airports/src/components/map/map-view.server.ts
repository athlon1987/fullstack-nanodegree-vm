/**
 * Server-only builders for the map and facilities pages: they read the content layer, pick the
 * page language and resolve sources, so Client Components receive small, serialisable props and
 * never import `@/content`.
 */
import {
  FACILITY_CATEGORY_META,
  MAP_PRECISION_LABELS,
  facilityCategoryLabel,
  getSource,
  hasTranslation,
  isMultiTerminal,
  mapPoiKindLabel,
  pick,
  resolveSources,
  terminalLabel,
  type AirportContent,
  type Facility,
  type Hours,
  type Lang,
  type LocalizedText,
  type MapModel,
  type Source,
} from '@/content';
import type { FacilityView, HoursView } from '@/components/facilities/facility-view';
import { getT } from '@/lib/i18n';
import { CHECKPOINT_KINDS, doorways, edgeKey, filterForKind, gateFrontages, levelBounds, shortName, sideFor, splitLevelName, zoneTone, type LevelDrawing, type MapView } from './map-logic';

const PASSENGER_SITE = 'https://airports.malaysiaairports.com.my/';

function hoursView(hours: Hours | undefined, lang: Lang): HoursView | undefined {
  if (!hours) return undefined;
  if (hours.kind === 'text') return { kind: 'text', text: pick(hours.text, lang) };
  const note = hours.note ? pick(hours.note, lang) : undefined;
  if (hours.kind === '24h') return note ? { kind: '24h', note } : { kind: '24h' };
  return note ? { kind: 'daily', open: hours.open, close: hours.close, note } : { kind: 'daily', open: hours.open, close: hours.close };
}

function optional(text: LocalizedText | undefined, lang: Lang): string | undefined {
  return text ? pick(text, lang) : undefined;
}

/** Locale-free link to a point on the airport's map, with the terminal filter on multi-terminal airports. */
export function mapPointHref(content: AirportContent, poiId: string): string | undefined {
  const map = content.maps.find((model) => model.pois.some((poi) => poi.id === poiId));
  if (!map) return undefined;
  const terminal = isMultiTerminal(content.airport) ? `t=${map.terminal}&` : '';
  return `/${content.airport.slug}/map?${terminal}poi=${encodeURIComponent(poiId)}`;
}

/** One facility for the directory or the map's details panel. */
export function facilityView(facility: Facility, content: AirportContent, lang: Lang): FacilityView {
  const terminal = content.airport.terminals.find((item) => item.id === facility.terminal);
  const level = facility.level ? terminal?.levels.find((item) => item.id === facility.level) : undefined;
  return {
    id: facility.id,
    name: pick(facility.name, lang),
    category: facility.category,
    categoryLabel: facilityCategoryLabel(facility.category, lang),
    icon: facility.category,
    terminal: facility.terminal,
    terminalLabel: terminalLabel(content.airport, facility.terminal, lang, { short: true }),
    zone: facility.zone,
    levelName: level ? pick(level.name, lang) : undefined,
    locationNote: optional(facility.locationNote, lang),
    hours: hoursView(facility.hours, lang),
    description: pick(facility.description, lang),
    access: optional(facility.access, lang),
    operator: facility.operator,
    accessible: facility.accessible,
    bookingUrl: facility.bookingUrl,
    provenance: facility.provenance,
    asOf: facility.asOf,
    sourceIds: facility.sources,
    mapHref: facility.mapPoint ? mapPointHref(content, facility.mapPoint) : undefined,
  };
}

/** Every facility of an airport, in category order then authoring order. */
export function facilityViews(content: AirportContent, lang: Lang): FacilityView[] {
  const order = Object.keys(FACILITY_CATEGORY_META);
  return content.facilities
    .map((facility, index) => ({ view: facilityView(facility, content, lang), index }))
    .sort((a, b) => order.indexOf(a.view.category) - order.indexOf(b.view.category) || a.index - b.index)
    .map(({ view }) => view);
}

/** The highest level whose English name names departures ("Level 3: departures"), if any. */
function departureLevel(model: MapModel): string | undefined {
  return [...model.levels].sort((a, b) => b.order - a.order).find((level) => /\bdepartures?\b/i.test(pick(level.name, 'en')))?.id;
}

/** The localised view of one schematic map. */
export function buildMapView(model: MapModel, content: AirportContent, lang: Lang): MapView {
  const facilities = new Map(content.facilities.map((facility) => [facility.id, facility]));
  const zones = new Map(model.zones.map((zone) => [zone.id, zone]));
  const levels = model.levels
    .map((level) => {
      const name = pick(level.name, lang);
      const { label, hint } = splitLevelName(name);
      return { id: level.id, name, label, hint, order: level.order, note: optional(level.note, lang) };
    })
    .sort((a, b) => b.order - a.order);
  const levelNames = new Map(levels.map((level) => [level.id, level.name]));
  const checkpointZones = new Set(model.pois.filter((poi) => poi.zone && CHECKPOINT_KINDS.includes(poi.kind)).map((poi) => poi.zone as string));

  const view: MapView = {
    id: model.id,
    airport: model.airport,
    terminal: model.terminal,
    terminalLabel: terminalLabel(content.airport, model.terminal, lang),
    name: pick(model.name, lang),
    note: pick(model.note, lang),
    levels,
    zones: model.zones.map((zone) => ({
      id: zone.id,
      level: zone.level,
      name: pick(zone.name, lang),
      tone: zoneTone(zone.kind),
      kind: zone.kind,
      // Round 11: a zone with a security, immigration or customs point is drawn as a control area.
      ...(checkpointZones.has(zone.id) ? { checkpoint: true } : {}),
      // Round 12 (critique 11-1, issue 4): the gates a zone's published name gives ("LEVEL 1A - GATE J",
      // "Level 3 - GATE P and Q"), drawn as the pier's gate frontage; and the Aerotrain's track.
      ...gateLetters(zone.published),
      ...(zone.kind === 'link' && /aerotrain/i.test(zone.id) ? { track: true } : {}),
      shape: zone.shape,
    })),
    pois: model.pois.map((poi) => {
      const facility = poi.ref?.type === 'facility' ? facilities.get(poi.ref.id) : undefined;
      const zone = poi.zone ? zones.get(poi.zone) : undefined;
      const name = pick(poi.name, lang);
      return {
        id: poi.id,
        level: poi.level,
        x: poi.x,
        y: poi.y,
        node: poi.node,
        name,
        short: shortName(name),
        kind: poi.kind,
        kindLabel: mapPoiKindLabel(poi.kind, lang),
        filter: filterForKind(poi.kind),
        zoneName: zone ? pick(zone.name, lang) : levelNames.get(poi.level),
        side: sideFor(poi.kind, zone?.kind, facility?.zone),
        provenance: poi.provenance,
        sourceIds: poi.sources ?? [],
        facility: facility ? facilityView(facility, content, lang) : undefined,
        // Round 11 floor plans: what Malaysia Airports publishes about the place, and how precise
        // the drawn position is ("Approximate position within <zone>").
        ...(poi.precision
          ? {
              precision: poi.precision,
              positionNote: pick(MAP_PRECISION_LABELS[poi.precision], lang).replace('{place}', poi.precision === 'landmark' && poi.landmark ? pick(poi.landmark, lang) : (zone ? pick(zone.name, lang) : '')),
            }
          : {}),
        ...(poi.location ? { location: pick(poi.location, lang) } : {}),
        // Round 12: Malaysia Airports' own zone and location strings, verbatim (the same in both languages).
        ...(poi.asPublished ? { asPublished: poi.asPublished } : {}),
        ...(poi.category ? { category: pick(poi.category, lang) } : {}),
        ...(poi.lots?.length ? { lots: poi.lots } : {}),
        ...(poi.hours ? { hours: hoursView(poi.hours, lang) } : {}),
        ...(poi.brand ? { brand: true } : {}),
        ...(poi.note ? { note: pick(poi.note, lang) } : {}),
        ...(poi.asOf ? { asOf: poi.asOf } : {}),
      };
    }),
    unplaced: (model.unplaced ?? []).map((item) => ({
      id: item.id,
      name: pick(item.name, lang),
      kind: item.kind,
      kindLabel: mapPoiKindLabel(item.kind, lang),
      filter: filterForKind(item.kind),
      ...(item.level ? { level: item.level } : {}),
      location: pick(item.location, lang),
      ...(item.asPublished ? { asPublished: item.asPublished } : {}),
      ...(item.category ? { category: pick(item.category, lang) } : {}),
      ...(item.hours ? { hours: hoursView(item.hours, lang) } : {}),
      sourceIds: item.sources,
    })),
    ...(model.basis ? { basis: pick(model.basis, lang) } : {}),
    // Round 13 (review five, ux lift): the plan opens on its departure level, the highest level
    // whose (English) name says "departures" (klia2: Level 3, not the mezzanine above it).
    ...(departureLevel(model) ? { defaultLevel: departureLevel(model) } : {}),
    nodes: model.nodes,
    edges: model.edges.map((edge) => ({ from: edge.from, to: edge.to, metres: edge.metres, accessible: edge.accessible, kind: edge.kind, ...(edge.fixedMinutes !== undefined ? { fixedMinutes: edge.fixedMinutes } : {}) })),
    edgeNotes: Object.fromEntries(model.edges.filter((edge) => edge.note).map((edge) => [edgeKey(edge.from, edge.to), pick(edge.note as LocalizedText, lang)])),
    sourceIds: model.sources,
    asOf: model.asOf,
  };
  const gatesLabel = getT(lang);
  view.levels = view.levels.map((level) => ({ ...level, drawing: levelDrawing(view, level.id, (letters) => gatesLabel('mapPages.canvas.gates', { gates: letters.join(' · ') })) }));
  return view;
}

/** The letters of a check-in row from its name ("Check-in Row B", "Rows F and G", "Barisan F dan G"). */
function rowLetters(name: string): string[] {
  const match = /\b([A-Z])\b(?:\s+(?:and|dan)\s+([A-Z])\b)?/.exec(name);
  return match ? [match[1], match[2]].filter((letter): letter is string => Boolean(letter)) : [];
}

/**
 * Round 12, part 2 (map bytes): a level's drawn landmarks, moved from the canvas to the server
 * unchanged. The walkways (drawn only under a route): the walk graph's edges on the level, less the
 * spokes to published places and dead ends to unpublished lift cores. The doorways where a walkway
 * crosses from one area to another (`doorways`), the gate frontages (`gateFrontages`) and the
 * check-in islands with their row letters.
 */
function levelDrawing(view: MapView, levelId: string, gatesLabel: (letters: readonly string[]) => string): LevelDrawing {
  const nodes = new Map(view.nodes.map((node) => [node.id, node]));
  const places = new Set(view.pois.map((poi) => poi.node));
  const published = new Set(view.pois.filter((poi) => poi.precision).map((poi) => poi.node));
  const walks = view.edges.filter((edge) => {
    const a = nodes.get(edge.from);
    const b = nodes.get(edge.to);
    return edge.kind === 'walk' && a?.level === levelId && b?.level === levelId;
  });
  const degree = new Map<string, number>();
  for (const edge of walks) for (const id of [edge.from, edge.to]) degree.set(id, (degree.get(id) ?? 0) + 1);
  let corridors = '';
  for (const edge of walks) {
    if (published.has(edge.from) || published.has(edge.to)) continue;
    if (![edge.from, edge.to].every((id) => places.has(id) || (degree.get(id) ?? 0) >= 2)) continue;
    const a = nodes.get(edge.from)!;
    const b = nodes.get(edge.to)!;
    corridors += `M${a.x} ${a.y}L${b.x} ${b.y}`;
  }
  const zones = view.zones.filter((zone) => zone.level === levelId);
  const pois = view.pois.filter((poi) => poi.level === levelId);
  return {
    corridors,
    doors: doorways(
      walks.map((edge) => [nodes.get(edge.from)!, nodes.get(edge.to)!] as const),
      zones,
    ),
    frontages: gateFrontages(
      zones,
      pois.filter((poi) => poi.kind === 'gate'),
      levelBounds(view, levelId),
      gatesLabel,
    ),
    islands: pois.filter((poi) => poi.kind === 'check-in').map((poi) => ({ id: poi.id, x: poi.x, y: poi.y, letters: rowLetters(poi.name) })),
  };
}

/** Sources referenced by a set of ids, as a lookup the client can read. */
export function sourceLookup(ids: Iterable<string>): Record<string, Source> {
  const unique = [...new Set(ids)];
  return Object.fromEntries(resolveSources(unique).map((source) => [source.id, source]));
}

/** All source ids a map view and its facilities refer to. */
export function mapSourceIds(views: readonly MapView[]): string[] {
  return views.flatMap((view) => [
    ...view.sourceIds,
    ...view.pois.flatMap((poi) => [...poi.sourceIds, ...(poi.facility?.sourceIds ?? [])]),
    ...view.unplaced.flatMap((item) => item.sourceIds),
  ]);
}

/**
 * Where to send visitors for the airport's own maps: an official map page when the content
 * layer has one, otherwise the airport's official page, otherwise the passenger website.
 */
export function officialPages(content: AirportContent): { map?: Source; airport: string } {
  const mapSource = content.maps
    .flatMap((model) => resolveSources(model.sources))
    .find((source) => source.kind === 'official' && /map/i.test(source.title));
  const gaps = content.guidesNotes.find((note) => note.id === `${content.airport.slug}-content-gaps`);
  const candidates = [...resolveSources(content.airport.sources), ...resolveSources(gaps?.sources)];
  const airportPage = candidates.find(
    (source) => source.kind === 'official' && source.url.startsWith(PASSENGER_SITE) && source.url.length > PASSENGER_SITE.length,
  );
  return { map: mapSource, airport: airportPage?.url ?? getSource('mahb-airports-site')?.url ?? PASSENGER_SITE };
}

/** True when some of the given texts fall back to English on a Malay page. */
export function needsTranslationNotice(texts: readonly (LocalizedText | undefined)[], lang: Lang): boolean {
  return lang !== 'en' && texts.some((text) => text !== undefined && !hasTranslation(text, lang));
}

/** The gate letters in a zone's published names ("LEVEL 1A - GATE J" gives J; "GATE P and Q" gives P and Q). */
function gateLetters(published: readonly string[] | undefined): { gates?: string[] } {
  const letters = new Set<string>();
  for (const name of published ?? []) {
    const match = /\bGATES? ([A-Z])\b(?:\s+(?:and|&)\s+([A-Z])\b)?/i.exec(name);
    if (match) for (const letter of match.slice(1)) if (letter) letters.add(letter.toUpperCase());
  }
  return letters.size > 0 ? { gates: [...letters] } : {};
}
