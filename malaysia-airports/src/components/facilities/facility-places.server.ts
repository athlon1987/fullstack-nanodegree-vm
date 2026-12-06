/**
 * Round 13 ("Places"): the services and facilities Malaysia Airports publishes on its listing and
 * facilities pages, read from the place model (`@/content/places`), for the facilities and lounges
 * pages and the airport overview's counts. Server only. A place that stands for a facility record
 * (`ref`, or a facility's `mapPoint`) is that record, so it is not listed twice.
 */
import { pick, type AirportContent, type Facility, type FacilityCategory, type Lang, type MapPoiKind } from '@/content';
import { FACILITY_CATEGORIES, FACILITY_CATEGORY_META, terminalLabel } from '@/content';
import { getPlaces, type Place } from '@/content/places';

const normal = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Places of the facility group (pharmacy, money changers, SIM, prayer rooms…) not already a facility record. */
export function facilityPlaces(content: AirportContent): Place[] {
  return getPlaces(content.airport.slug).filter((place) => place.group === 'facility' && !place.facility);
}

/** The facility record a lounge place names (same terminal, same name), when there is one. */
export function matchingFacility(place: Place, facilities: readonly Facility[]): Facility | undefined {
  const name = normal(place.name.en);
  return facilities.find((facility) => {
    if (facility.terminal !== place.terminal) return false;
    const other = normal(facility.name.en);
    return other === name || other.startsWith(`${name} `) || name.startsWith(`${other} `);
  });
}

/** Lounges and the transit hotel Malaysia Airports lists (the lounges page's listing section). */
export function loungePlaces(content: AirportContent): Place[] {
  return getPlaces(content.airport.slug).filter((place) => place.group === 'lounge');
}

/** Categories the facilities directory must not call "not published", because a plan publishes them. */
export function publishedFacilityCategories(content: AirportContent): FacilityCategory[] {
  const kinds = new Set<MapPoiKind>(getPlaces(content.airport.slug).map((place) => place.kind));
  return FACILITY_CATEGORIES.filter((category) => kinds.has(category));
}

/** How many facilities and lounges the site lists for an airport: records plus places that are not records. */
export function placeSectionCounts(content: AirportContent): { facilities: number; lounges: number } {
  const lounges = content.facilities.filter((facility) => facility.category === 'lounge' || facility.category === 'hotel');
  return {
    facilities: content.facilities.length + facilityPlaces(content).length,
    lounges: lounges.length + loungePlaces(content).filter((place) => !matchingFacility(place, lounges)).length,
  };
}

export interface PlaceRow {
  id: string;
  name: string;
  terminal: string;
  level?: string;
  location: string;
  asPublished?: string;
  hours?: Place['hours'];
  side?: 'landside' | 'airside';
  mapHref: string;
  drawn: boolean;
  /** The facility card on the page this place is also described by, when there is one. */
  alsoId?: string;
}

export interface PlaceGroupView {
  kind: FacilityCategory;
  label: string;
  rows: PlaceRow[];
}

/** Places grouped by kind in the facility categories' order, localised for a page. */
export function placeGroups(places: readonly Place[], content: AirportContent, lang: Lang, facilities: readonly Facility[] = []): PlaceGroupView[] {
  const groups = new Map<FacilityCategory, PlaceRow[]>();
  for (const place of places) {
    const kind = (FACILITY_CATEGORIES as readonly string[]).includes(place.kind) ? (place.kind as FacilityCategory) : 'other';
    const also = matchingFacility(place, facilities);
    const row: PlaceRow = {
      id: place.id,
      name: pick(place.name, lang),
      terminal: terminalLabel(content.airport, place.terminal, lang, { short: true }),
      location: pick(place.location, lang),
      mapHref: place.mapHref,
      drawn: place.drawn,
    };
    if (place.level) row.level = pick(place.level.name, lang);
    if (place.asPublished) row.asPublished = place.asPublished.location;
    if (place.hours) row.hours = place.hours;
    if (place.side) row.side = place.side;
    if (also) row.alsoId = also.id;
    groups.set(kind, [...(groups.get(kind) ?? []), row]);
  }
  return FACILITY_CATEGORIES.filter((kind) => groups.has(kind)).map((kind) => ({ kind, label: pick(FACILITY_CATEGORY_META[kind].label, lang), rows: groups.get(kind)! }));
}
