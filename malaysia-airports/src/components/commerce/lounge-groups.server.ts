/**
 * Round 15 (spec 3.8 Lounges, PG-T12): one list of lounges, hotels and places to rest, grouped by
 * terminal and side of security. Server only.
 *
 * Round 14 showed the curated records and then Malaysia Airports' own list, whose cards said "Also
 * described above". Now the listing's entries that match no record join the groups by name (at
 * KLIA: KLIA Global Lounge, Travel Club Lounge & Bar, Malaysia Healthcare Concierge & Lounge and
 * Sama-Sama Express at Terminal 2), the matching ones were copies and go, and where the two disagree
 * on the side of security the record keeps its location and says how Malaysia Airports lists it.
 * Nothing is dropped: every name of both lists is on the page once.
 */
import { pick, terminalLabel, type AirportContent, type Lang, type Provenance, type TerminalId } from '@/content';
import { loungePlaces, matchingFacility } from '@/components/facilities/facility-places.server';
import { hoursView, restViews } from './commerce-view.server';
import type { HoursView } from './commerce-view';

export type LoungeSide = 'airside' | 'landside' | 'unknown';

export interface LoungeEntry {
  id: string;
  name: string;
  /** "Lounge", "Hotel", "Rest service". */
  kind: string;
  where?: string;
  hours?: HoursView;
  description?: string;
  access?: string;
  operator?: string;
  operatorUrl?: string;
  bookingUrl?: string;
  mapHref?: string;
  /** False when the place is listed without a position on the plan. */
  drawn?: boolean;
  /** Where Malaysia Airports' list puts it on the other side of security ("Malaysia Airports lists it before security"). */
  listedSide?: 'airside' | 'landside';
  /** The listing's own words for the location, when they differ ("CIP 21"). */
  listedAs?: string;
  /**
   * Where Malaysia Airports' list places a copy of this record on the same side of security, with its
   * lot ("Level 2, gate L, lot S3-2-A06"): the listing's places are folded into the record, so their
   * locations stay on the page (I2, CM-T8).
   */
  listedAt?: string[];
  provenance: Provenance;
  sourceIds: string[];
}

export interface LoungeGroup {
  id: string;
  terminal: TerminalId;
  side: LoungeSide;
  /** True when every entry comes from Malaysia Airports' list alone ("as Malaysia Airports lists it"). */
  listingOnly: boolean;
  /** "KLIA Terminal 1", or nothing at a single-terminal airport. */
  terminalName?: string;
  entries: LoungeEntry[];
}

const SIDE_ORDER: readonly LoungeSide[] = ['airside', 'landside', 'unknown'];

export function loungeGroups(content: AirportContent, lang: Lang, kindLabel: (kind: string) => string): LoungeGroup[] {
  const records = restViews(content, lang);
  const lounges = content.facilities.filter((facility) => facility.category === 'lounge' || facility.category === 'hotel');
  const entries: { terminal: TerminalId; side: LoungeSide; fromListing: boolean; entry: LoungeEntry }[] = [];
  const byRecord = new Map<string, LoungeEntry>();

  for (const record of records) {
    const side: LoungeSide = record.zone === 'airside' || record.zone === 'both' ? 'airside' : record.zone === 'landside' ? 'landside' : 'unknown';
    const entry: LoungeEntry = {
      id: record.id,
      name: record.name,
      kind: record.categoryLabel,
      description: record.description,
      provenance: record.provenance,
      sourceIds: record.sources.map((source) => source.id),
    };
    const where = [record.levelName, record.locationNote].filter(Boolean).join(', ');
    if (where) entry.where = where;
    if (record.hours) entry.hours = record.hours;
    if (record.access) entry.access = record.access;
    if (record.operator) entry.operator = record.operator;
    if (record.operatorUrl) entry.operatorUrl = record.operatorUrl;
    if (record.bookingUrl) entry.bookingUrl = record.bookingUrl;
    if (record.mapHref) {
      entry.mapHref = record.mapHref;
      entry.drawn = true;
    }
    byRecord.set(record.id, entry);
    entries.push({ terminal: record.terminal, side, fromListing: false, entry });
  }

  for (const place of loungePlaces(content)) {
    const match = matchingFacility(place, lounges);
    const record = match ? byRecord.get(match.id) : undefined;
    if (record) {
      // A copy of a record: say where the listing puts it when that is the other side of security.
      const recordSide = entries.find((item) => item.entry === record)?.side;
      if (place.side && recordSide && recordSide !== 'unknown' && place.side !== recordSide) {
        record.listedSide = place.side;
        if (place.asPublished?.location) record.listedAs = place.asPublished.location;
      } else {
        const at = pick(place.location, lang);
        if (at && !record.where?.includes(at) && !record.listedAt?.includes(at)) (record.listedAt ??= []).push(at);
      }
      if (!record.mapHref && place.drawn) {
        record.mapHref = place.mapHref;
        record.drawn = true;
      }
      continue;
    }
    const entry: LoungeEntry = {
      id: `place-${place.id}`,
      name: pick(place.name, lang),
      kind: kindLabel(place.kind),
      where: [place.level ? pick(place.level.name, lang).split(':')[0].trim() : undefined, pick(place.location, lang)].filter(Boolean).join(', '),
      mapHref: place.mapHref,
      drawn: place.drawn,
      provenance: place.provenance,
      sourceIds: place.sources,
    };
    const hours = hoursView(place.hours, lang);
    if (hours) entry.hours = hours;
    entries.push({ terminal: place.terminal, side: place.side ?? 'unknown', fromListing: true, entry });
  }

  const multi = content.airport.terminals.length > 1;
  const groups: LoungeGroup[] = [];
  for (const terminal of content.airport.terminals) {
    for (const side of SIDE_ORDER) {
      const members = entries.filter((item) => item.terminal === terminal.id && item.side === side);
      if (members.length === 0) continue;
      const group: LoungeGroup = {
        id: `lounges-${terminal.id.toLowerCase()}-${side}`,
        terminal: terminal.id,
        side,
        listingOnly: members.every((item) => item.fromListing),
        entries: members.map((item) => item.entry),
      };
      if (multi) group.terminalName = terminalLabel(content.airport, terminal.id, lang);
      groups.push(group);
    }
  }
  return groups;
}
