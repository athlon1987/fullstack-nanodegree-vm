/**
 * Round 13: the published places of the floor plans as one read-only list, built once on the
 * server. Site search (`buildSearchDocuments`) and the concierge knowledge pack both read it, so
 * the two cannot disagree with each other or with the plans (fifth review: the concierge said
 * "not published" for Caring Pharmacy while the plan and search listed it).
 *
 * `publishedPlaces()` adapts the shared place model (`@/content/places`, `getPlaces`) to the
 * serialisable `PlaceRecord` the engine reads, and adds the plans' gate areas, which anchor
 * "near gate" ranking. `PlaceRecord` and the pure helpers in `./place-query` stay the same
 * whatever the model holds.
 */
import { airportsWithContent, getAirportContent, type LocalizedText, type MapModel } from '@/content';
import { getPlaces, type Place } from '@/content/places';
import { gateLettersOf, type PlaceRecord } from './place-query';

export type { PlaceRecord } from './place-query';

/** The level's short name: "Level 3" from "Level 3: departures". */
function shortLevel(name: LocalizedText | undefined): LocalizedText | undefined {
  if (!name) return undefined;
  const cut = (value: string) => value.split(':')[0].trim();
  return { en: cut(name.en), ...(name.ms ? { ms: cut(name.ms) } : {}) };
}

function fromPlace(place: Place, map: MapModel): PlaceRecord {
  return {
    id: place.id,
    map: map.id,
    airport: place.airport,
    terminal: place.terminal,
    name: place.name,
    brand: place.brand,
    kind: place.kind,
    category: place.category,
    side: place.side,
    location: place.location,
    published: place.asPublished?.location,
    level: place.level?.id,
    levelName: shortLevel(place.level?.name),
    zone: place.area?.id,
    area: place.area?.name,
    gates: place.gates.length > 0 ? [...place.gates] : undefined,
    lots: place.lots.length > 0 ? [...place.lots] : undefined,
    hours: place.hours,
    provenance: place.provenance,
    sources: [...place.sources],
    href: place.mapHref,
    drawn: place.drawn,
  };
}

/** The plans' gate areas ("Gates C (Satellite Building)"): not places to visit, but where a gate is. */
function gateRecords(slug: string, map: MapModel): PlaceRecord[] {
  return map.pois
    .filter((poi) => poi.kind === 'gate' && poi.provenance !== 'demo')
    .map((poi) => {
      const zone = map.zones.find((item) => item.id === poi.zone);
      const gates = gateLettersOf([poi.name.en, zone?.name.en ?? '', ...(zone?.published ?? [])].join(' '));
      return {
        id: poi.id,
        map: map.id,
        airport: slug,
        terminal: map.terminal,
        name: poi.name,
        kind: poi.kind,
        location: zone?.name ?? poi.name,
        level: poi.level,
        levelName: shortLevel(map.levels.find((level) => level.id === poi.level)?.name),
        zone: poi.zone,
        area: zone?.name,
        gates: gates.length > 0 ? gates : undefined,
        provenance: poi.provenance,
        sources: poi.sources ?? map.sources ?? [],
        href: `/${slug}/map?t=${map.terminal}&level=${encodeURIComponent(poi.level)}&poi=${encodeURIComponent(poi.id)}`,
        drawn: true,
      };
    });
}

let cache: readonly PlaceRecord[] | undefined;

/**
 * Every published place on every airport's floor plans, drawn or only listed, plus the gate areas.
 * Built once per process; the records are plain data, safe to serialise into the knowledge pack.
 */
export function publishedPlaces(): readonly PlaceRecord[] {
  cache ??= airportsWithContent().flatMap((slug) => {
    const maps = getAirportContent(slug)?.maps ?? [];
    const mapOf = new Map<string, MapModel>();
    for (const map of maps) for (const item of [...map.pois, ...(map.unplaced ?? [])]) mapOf.set(`${map.terminal}:${item.id}`, map);
    const places = getPlaces(slug).flatMap((place) => {
      const map = mapOf.get(`${place.terminal}:${place.id}`);
      return map ? [fromPlace(place, map)] : [];
    });
    return [...places, ...maps.flatMap((map) => gateRecords(slug, map))];
  });
  return cache;
}
