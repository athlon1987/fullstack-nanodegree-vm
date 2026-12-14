/**
 * Round 15 (spec 3.8 Facilities, PG-T9): the facilities page as one list of kinds. Server only:
 * it reads the facility records and the places Malaysia Airports lists, in the page language, and
 * hands the client a small serialisable model.
 *
 * Every `FACILITY_CATEGORIES` value present for the airport (in the records or the places) gets a
 * row, the most looked-for first (prayer rooms, accessibility and assistance, toilets, baby care,
 * information counters), then the rest in the spec's order; Fast Track (the two `*-fast-track`
 * records, ids kept) is a row of its own. Lounges, hotels, rest and shower **records** live on the
 * Lounges page (their ids are linked there by search), so they are not repeated here; the places
 * Malaysia Airports lists as rest areas and showers are.
 */
import { FACILITY_CATEGORIES, FACILITY_CATEGORY_META, pick, terminalLabel, type AirportContent, type FacilityCategory, type Lang, type Provenance } from '@/content';
import { mapPointHref } from '@/components/map/map-view.server';
import { facilityPlaces } from './facility-places.server';

/** The most looked-for kinds first (spec 3.8 Facilities block 2), then the rest. */
const KIND_ORDER: readonly FacilityCategory[] = [
  'prayer-room',
  'assistance',
  'accessible-toilet',
  'toilet',
  'nursing-room',
  'information',
  'atm',
  'money-changer',
  'sim',
  'baggage',
  'shower',
  'rest',
  'calm-room',
  'clinic',
  'pharmacy',
  'lost-property',
  'smoking',
  'charging',
  'porter',
  'viewing',
  'wifi',
  'water',
  'play-area',
  'other',
];

/** Records of these categories are described on the Lounges page. */
const LOUNGE_RECORDS: readonly FacilityCategory[] = ['lounge', 'hotel', 'rest', 'shower'];

/** One place in a kind's list: a facility record or a place Malaysia Airports lists. */
export interface KindEntry {
  /** The row's id: the record's id (anchors, `#kul-t1-fast-track`) or `place-{id}`. */
  id: string;
  name: string;
  /** "T1", "Main terminal". */
  terminal: string;
  /** Side of security: shown and used by the switch; undefined when not published. */
  side?: 'landside' | 'airside' | 'both';
  /** "Level 5, near gate C1". */
  where?: string;
  hours?: string;
  description?: string;
  access?: string;
  /** Locale-free link to the place on the floor plan. */
  mapHref?: string;
  /** False when the plan lists the place without a position (the link goes to the plan's list). */
  drawn?: boolean;
  bookingUrl?: string;
  /** The hand-off name when `bookingUrl` is a commercial site (it is then a booking site). */
  handoff?: string;
  provenance: Provenance;
  sourceIds: string[];
}

export interface FacilityKind {
  /** A facility category, or `fast-track`. */
  id: string;
  label: string;
  icon: string;
  entries: KindEntry[];
}

export interface FacilityKindsModel {
  kinds: FacilityKind[];
  /** Expected kinds with nothing published: one line each that says who to ask (BU-6h). */
  /** Kinds with nothing published; `before` is the listed kind the line goes in front of. */
  askAt: { id: FacilityCategory; label: string; before?: string }[];
  /** Whether the airport has lounge, hotel or rest records (the "Lounges and hotel ›" row). */
  hasLounges: boolean;
  /** Every source the entries cite, by kind (for Sources and dates). */
  cited: { name: string; ids: string[] }[];
}

/** Kinds every traveller expects: when neither a record nor a place publishes one, the row says to ask at an information counter. */
const EXPECTED: readonly FacilityCategory[] = ['toilet', 'nursing-room', 'prayer-room'];

function hoursText(hours: { kind: '24h' } | { kind: 'daily'; open: string; close: string } | { kind: 'text'; text: { en: string; ms?: string } } | undefined, lang: Lang, open24: string, daily: (open: string, close: string) => string): string | undefined {
  if (!hours) return undefined;
  if (hours.kind === '24h') return open24;
  if (hours.kind === 'daily') return daily(hours.open, hours.close);
  return pick(hours.text, lang);
}

export function facilityKinds(
  content: AirportContent,
  lang: Lang,
  words: { open24: string; daily: (open: string, close: string) => string; fastTrack: string },
): FacilityKindsModel {
  const byKind = new Map<string, KindEntry[]>();
  const push = (kind: string, entry: KindEntry) => byKind.set(kind, [...(byKind.get(kind) ?? []), entry]);
  // "T1 · After security · Level 5, near gate C1" (spec 3.8 Facilities block 2): at a multi-terminal
  // airport the terminal's code; elsewhere its short name ("Main terminal").
  const terminal = (id: string) => (content.airport.terminals.length > 1 && /^T\d+$/.test(id) ? id : terminalLabel(content.airport, id as never, lang, { short: true }));

  for (const facility of content.facilities) {
    if (LOUNGE_RECORDS.includes(facility.category)) continue;
    const kind = facility.id.endsWith('-fast-track') ? 'fast-track' : facility.category;
    const level = facility.level ? content.airport.terminals.find((item) => item.id === facility.terminal)?.levels.find((item) => item.id === facility.level) : undefined;
    const where = [level ? pick(level.name, lang).split(':')[0].trim() : undefined, facility.locationNote ? pick(facility.locationNote, lang) : undefined].filter(Boolean).join(', ');
    const entry: KindEntry = {
      id: facility.id,
      name: pick(facility.name, lang),
      terminal: terminal(facility.terminal),
      description: pick(facility.description, lang),
      provenance: facility.provenance,
      sourceIds: facility.sources,
    };
    if (facility.zone === 'landside' || facility.zone === 'airside' || facility.zone === 'both') entry.side = facility.zone;
    if (where) entry.where = where;
    const hours = hoursText(facility.hours as never, lang, words.open24, words.daily);
    if (hours) entry.hours = hours;
    if (facility.access) entry.access = pick(facility.access, lang);
    const href = facility.mapPoint ? mapPointHref(content, facility.mapPoint) : undefined;
    if (href) {
      entry.mapHref = href;
      entry.drawn = true;
    }
    if (facility.bookingUrl) {
      entry.bookingUrl = facility.bookingUrl;
      // E-17 (round 4): a commercial site is a measured hand-off; an official page that sells nothing
      // (Lost & Found) is a plain link to the official site.
      if (kind === 'fast-track') entry.handoff = 'fast-track-booking';
      else if (facility.category === 'shower') entry.handoff = 'shower-booking';
    }
    push(kind, entry);
  }

  for (const place of facilityPlaces(content)) {
    const kind = (FACILITY_CATEGORIES as readonly string[]).includes(place.kind) ? place.kind : 'other';
    const entry: KindEntry = {
      id: `place-${place.id}`,
      name: pick(place.name, lang),
      terminal: terminal(place.terminal),
      where: [place.level ? pick(place.level.name, lang).split(':')[0].trim() : undefined, pick(place.location, lang)].filter(Boolean).join(', '),
      mapHref: place.mapHref,
      drawn: place.drawn,
      provenance: 'official',
      sourceIds: place.sources ?? [],
    };
    if (place.side) entry.side = place.side;
    const hours = hoursText(place.hours as never, lang, words.open24, words.daily);
    if (hours) entry.hours = hours;
    push(kind, entry);
  }

  const kinds: FacilityKind[] = [];
  for (const kind of KIND_ORDER) {
    const entries = byKind.get(kind);
    if (entries?.length) kinds.push({ id: kind, label: pick(FACILITY_CATEGORY_META[kind].label, lang), icon: kind, entries });
  }
  const fastTrack = byKind.get('fast-track');
  if (fastTrack?.length) kinds.push({ id: 'fast-track', label: words.fastTrack, icon: 'ticket-check', entries: fastTrack });

  const present = new Set(kinds.map((kind) => kind.id));
  // Each "ask at an information counter" line sits where its kind would (spec: Toilets third).
  const askAt = EXPECTED.filter((kind) => !present.has(kind)).map((id) => {
    const after = KIND_ORDER.slice(KIND_ORDER.indexOf(id) + 1);
    return { id, label: pick(FACILITY_CATEGORY_META[id].label, lang), before: kinds.find((kind) => after.includes(kind.id as FacilityCategory))?.id };
  });
  const hasLounges = content.facilities.some((facility) => facility.category === 'lounge' || facility.category === 'hotel' || facility.category === 'rest');
  // Sources name the kind they support ("Prayer room (surau)"), not each of the 78 places.
  const cited = kinds.map((kind) => ({ name: kind.label, ids: [...new Set(kind.entries.flatMap((entry) => entry.sourceIds))] })).filter((item) => item.ids.length > 0);
  return { kinds, askAt, hasLounges, cited };
}
