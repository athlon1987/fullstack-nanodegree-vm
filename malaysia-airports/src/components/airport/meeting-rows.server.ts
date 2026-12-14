/**
 * Round 15 (spec 3.10, PG-9, J6, D-10; HO-3, HO-T4): the rows of the Meeting someone page
 * (`/[a]/meeting`), in the order the person waiting needs them: is the flight in, getting there,
 * short-stay parking, where to wait, food while you wait, facilities, and help if they need it.
 *
 * Each row is a one-line answer drawn from the content module of the page it links to (HO-3 rule 1:
 * no copy and no number of its own) with that record's provenance as its one tag; a row that states
 * no fact (a pointer to the board, the shops or Facilities) carries none. A row whose fact the
 * airport does not have is left out. The rows that count towards publishing the page are exactly
 * S0's `meetingRowFacts` (`counts: true`), so `meetingRows` agrees with `hasMeetingPage` by
 * construction (I1 checklist, PG-T6); the assistance row's network answer ("Help is booked through
 * the airline") shows on every page and counts only where the airport has its own assistance fact.
 *
 * Server only: it reads the content layer.
 */
import 'server-only';
import { getAirportContent } from '@/content';
import { getPlaces } from '@/content/places';
import { pick } from '@/content/values';
import { facilityKinds } from '@/components/facilities/facility-kinds.server';
import type { AirportContent, FacilityCategory, Lang, Provenance } from '@/content/types';
import { formatCurrency } from '@/lib/format';
import type { Translator } from '@/lib/i18n/translate';
import { calculateParking } from '@/lib/parking';
import { MEETING_ROW_IDS, meetingRowFacts, type MeetingRowId } from '@/lib/nav/has-meeting-page';
import { airportName } from '@/lib/nav/site-tree';
import { offeredSections } from '@/components/shell/sections.server';
import { sectionPath } from '@/components/shell/sections';
import { shortName } from './hub-facts';

/** The content record a row reads. */
export type MeetingRecord =
  | { kind: 'section'; id: string }
  | { kind: 'transport'; id: string }
  | { kind: 'car-park'; id: string }
  | { kind: 'note'; id: string }
  | { kind: 'outlet'; id: string }
  | { kind: 'place'; id: string }
  | { kind: 'facility'; id: string };

export interface MeetingRow {
  id: MeetingRowId;
  /** The row's question ("Getting there"). */
  lead: string;
  /** The one-line answer, in the page language. */
  text: string;
  /** The page that owns the answer (no locale). */
  href: string;
  /** The record's provenance when the row states a fact about the airport: its one tag. */
  provenance?: Provenance;
  /** The records the answer reads (each resolves to a record of this airport's content, HO-T4). */
  records: MeetingRecord[];
  /** Source ids of those records, for the page's Sources and dates. */
  sources: string[];
  /** True when the row is one of the airport's facts that publish the page (`meetingRowFacts`). */
  counts: boolean;
}

/** Facility kinds the Facilities row names, in this order, where the airport lists them. */
const FACILITY_KINDS: readonly FacilityCategory[] = ['prayer-room', 'nursing-room', 'atm'];

function gettingThere(content: AirportContent, t: Translator, lang: Lang): Omit<MeetingRow, 'id' | 'lead' | 'counts'> | null {
  const options = content.transport.filter((option) => option.mode !== 'inter-terminal');
  // The first option with a published journey time to a place; else the first option, by its name.
  const timed = options.find((option) => option.destinations.some((destination) => destination.durationMinutes !== undefined));
  const option = timed ?? options[0];
  if (!option) return null;
  const name = shortName(pick(option.name, lang));
  const destination = timed?.destinations.find((item) => item.durationMinutes !== undefined);
  const text =
    destination?.durationMinutes !== undefined
      ? t('comingSoonPages.r15.meeting.gettingThere.trip', { option: name, place: shortName(pick(destination.name, lang)), minutes: destination.durationMinutes })
      : t('comingSoonPages.r15.meeting.gettingThere.name', { option: pick(option.name, lang) });
  return { text, href: sectionPath(content.airport.slug, 'transport'), provenance: option.provenance, records: [{ kind: 'transport', id: option.id }], sources: [...option.sources] };
}

function shortStay(content: AirportContent, t: Translator, lang: Lang): Omit<MeetingRow, 'id' | 'lead' | 'counts'> | null {
  const carPark = content.carParks.find((item) => item.type === 'terminal') ?? content.carParks[0];
  if (!carPark) return null;
  const name = shortName(pick(carPark.name, lang));
  const hour = calculateParking(carPark, 60);
  const reported = (carPark.reportedDailyMax ?? []).filter((figure) => carPark.sources.includes(figure.source)).map((figure) => figure.amount);
  const dailyMax = carPark.dailyMax ?? (reported.length > 0 ? Math.max(...reported) : undefined);
  const text = !hour.unavailable
    ? t('comingSoonPages.r15.meeting.parking.hour', { carPark: name, amount: formatCurrency(hour.total, lang) })
    : dailyMax !== undefined
      ? t('comingSoonPages.r15.meeting.parking.dailyMax', { carPark: name, amount: formatCurrency(dailyMax, lang) })
      : name;
  // A figure from a rate card we could not verify (a source's quoted daily maximum) is an estimate,
  // as on the Parking page ("The most a stay can cost", Estimated), whatever the car park record says.
  const provenance = carPark.rateStatus === 'published' ? carPark.provenance : 'estimated';
  return { text, href: sectionPath(content.airport.slug, 'parking'), provenance, records: [{ kind: 'car-park', id: carPark.id }], sources: [...carPark.sources] };
}

function whereToWait(content: AirportContent, t: Translator, lang: Lang, hasMap: boolean): Omit<MeetingRow, 'id' | 'lead' | 'counts'> | null {
  const slug = content.airport.slug;
  const meeting = content.guidesNotes.find((note) => note.topic === 'meeting' && note.provenance !== 'suggestion');
  const landing = content.guidesNotes.find((note) => note.topic === 'landing' && note.provenance !== 'suggestion');
  const note = meeting ?? (hasMap ? undefined : landing);
  if (note) {
    // The arrival hall's level on the terminal map where the map is offered; else the Arriving guide.
    const terminal = note.appliesTo?.terminal;
    const href = hasMap ? `${sectionPath(slug, 'map')}${terminal && content.airport.terminals.length > 1 ? `?t=${terminal}` : ''}` : '/guides/arriving';
    return { text: pick(note.title, lang), href, provenance: note.provenance, records: [{ kind: 'note', id: note.id }], sources: [...note.sources] };
  }
  if (hasMap) return { text: t('comingSoonPages.r15.meeting.wait.map'), href: sectionPath(slug, 'map'), records: [{ kind: 'section', id: 'map' }], sources: [] };
  return null;
}

/**
 * The Meeting someone rows of an airport, in page order. Empty for an airport without content.
 *
 * @example meetingRows('kul', getT('en')).map((row) => row.text)
 *   // ['Arrivals at KLIA', 'KLIA Ekspres from KL Sentral, 28 min', 'Terminal 1 Car Park: at most RM 52 a day', …]
 */
export function meetingRows(slug: string, t: Translator): MeetingRow[] {
  const content = getAirportContent(slug);
  if (!content) return [];
  const lang = t.lang;
  const offered = offeredSections(content.airport.slug);
  const facts = new Set(meetingRowFacts(content, offered));
  const name = airportName(content.airport.slug, lang);
  const rows: MeetingRow[] = [];
  const add = (id: MeetingRowId, row: Omit<MeetingRow, 'id' | 'lead' | 'counts'> | null, lead: string) => {
    if (row) rows.push({ id, lead, counts: facts.has(id), ...row });
  };
  for (const id of MEETING_ROW_IDS) {
    // The assistance line shows everywhere; food wherever the directory lists places to eat before
    // security; every other row only where it is one of the airport's facts.
    if (id !== 'assistance' && id !== 'food' && !facts.has(id)) continue;
    switch (id) {
      case 'flight':
        add(id, { text: t('comingSoonPages.r15.meeting.flight.fact', { airport: name }), href: `${sectionPath(content.airport.slug, 'flights')}?dir=a`, records: [{ kind: 'section', id: 'flights' }], sources: [] }, t('comingSoonPages.r15.meeting.flight.lead'));
        break;
      case 'getting-there':
        add(id, gettingThere(content, t, lang), t('comingSoonPages.r15.meeting.gettingThere.lead'));
        break;
      case 'short-stay-parking':
        add(id, shortStay(content, t, lang), t('comingSoonPages.r15.meeting.parking.lead'));
        break;
      case 'where-to-wait':
        add(id, whereToWait(content, t, lang, offered.includes('map')), t('comingSoonPages.r15.meeting.wait.lead'));
        break;
      case 'food': {
        // Places to eat before security: the curated outlets and the places Malaysia Airports' listing
        // puts there (the directory's own records). S0's rule counts the curated outlets only, so at
        // KLIA the row shows without counting towards the page (request in the fix log).
        const outlets = content.outlets.filter((outlet) => outlet.kind === 'dine' && (outlet.zone === 'landside' || outlet.zone === 'both'));
        const places = offered.includes('shop-dine') ? getPlaces(content.airport.slug).filter((place) => place.group === 'dine' && place.side === 'landside' && !place.outlet) : [];
        const records: MeetingRecord[] = [...outlets.map((outlet) => ({ kind: 'outlet' as const, id: outlet.id })), ...places.map((place) => ({ kind: 'place' as const, id: place.id }))];
        // The directory, filtered to places to eat before security (`?kind=dine&area=landside`).
        const href = offered.includes('shop-dine') ? `${sectionPath(content.airport.slug, 'shop-dine')}?kind=dine&area=landside` : sectionPath(content.airport.slug, 'overview');
        add(id, records.length > 0 ? { text: t('comingSoonPages.r15.meeting.food.fact'), href, records, sources: [] } : null, t('comingSoonPages.r15.meeting.food.lead'));
        break;
      }
      case 'facilities': {
        // The kinds the Facilities page lists, the ones a person waiting looks for first (prayer rooms,
        // baby care, ATMs), then the page's own order; three at most, in the page's words.
        const kinds = facilityKinds(content, lang, { open24: '', daily: () => '', fastTrack: '' }).kinds;
        const ordered = [...FACILITY_KINDS.flatMap((kind) => kinds.filter((item) => item.id === kind)), ...kinds.filter((item) => !FACILITY_KINDS.includes(item.id as FacilityCategory))].slice(0, 3);
        const text = ordered.length > 0 ? ordered.map((kind) => kind.label).join(', ') : t('comingSoonPages.r15.meeting.facilities.lead');
        const records: MeetingRecord[] = ordered.flatMap((kind) => kind.entries.filter((entry) => content.facilities.some((facility) => facility.id === entry.id)).map((entry) => ({ kind: 'facility' as const, id: entry.id })));
        add(id, { text, href: sectionPath(content.airport.slug, 'facilities'), records, sources: [] }, t('comingSoonPages.r15.meeting.facilities.lead'));
        break;
      }
      case 'assistance':
        add(id, { text: t('comingSoonPages.r15.meeting.assistance.fact'), href: '/accessibility', records: [], sources: [] }, t('comingSoonPages.r15.meeting.assistance.lead'));
        break;
    }
  }
  return rows;
}
