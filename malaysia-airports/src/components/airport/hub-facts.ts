/**
 * Round 15 (spec 3.3 block 5, J2, HO-3, HO-T4): the "Good to know at KLIA" rows of a full airport
 * hub. At most 3 rows, each one fact with its provenance tag, the fact itself the link to the page
 * that owns it.
 *
 * HO-3, rule 1: a fact comes only from the content module of the page it links to: no copy and no
 * number of its own. Each row is named here by the record it reads (`HUB_FACT_SPECS`); its words
 * are the record's own (a name, a fare, a time, a daily maximum, a note's or notice's title) set in a
 * sentence frame from the dictionary (`airportPages.facts`). Its tag is the record's provenance, except
 * a parking figure's, which carries the tag the Parking page gives every figure (`PARKING_FIGURE_PROVENANCE`,
 * with "(not verified)" where the rates are not verified; round 15 verify, V2-05).
 * Rule 3: a date that changes a fact's meaning stays beside it ("RM 55, RM 65 from 1 Jan 2027"; the
 * date is the fare notice's `appliesFrom`). A row whose record is missing, or whose page the airport
 * does not offer, is left out, so the block never links to an empty page.
 *
 * Server only: it reads the content layer (the hub page calls it while it renders).
 */
import 'server-only';
import { getAirportContent, getNotices } from '@/content';
import { pick } from '@/content/values';
import type { AirportContent, Lang, Notice, Provenance } from '@/content/types';
import { formatCurrency } from '@/lib/format';
import { PARKING_FIGURE_PROVENANCE, rateFacts } from '@/lib/parking';
import type { Translator } from '@/lib/i18n/translate';
import { formatDate } from '@/lib/time';
import { offeredSections } from '@/components/shell/sections.server';
import { sectionPath } from '@/components/shell/sections';

/** The content record a row reads. */
export type HubFactRecord = { kind: 'transport'; id: string } | { kind: 'car-park'; id: string } | { kind: 'note'; id: string } | { kind: 'notice'; id: string };

/** One row of Good to know. */
export interface HubFact {
  /** The record's id (unique on the page). */
  id: string;
  /** The fact, in the page language. */
  text: string;
  /** The page that owns it (no locale; a fragment where the fact has its own place there). */
  href: string;
  /** The row's one tag: the tag the owning page gives the fact (the record's provenance; for a parking figure, `PARKING_FIGURE_PROVENANCE`). */
  provenance: Provenance;
  /** The record the row reads. */
  record: HubFactRecord;
  /** Records whose figures the sentence also uses (the fare change notice behind "from 1 Jan 2027"). */
  also: HubFactRecord[];
  /** Source ids of the records, for the page's one Sources and dates disclosure. */
  sources: string[];
}

/** How a row is built from its record. */
export type HubFactSpec =
  /** A transport option: "{destination} in {n} min by {option}: {fare}", or its name where no fare is published. */
  | { kind: 'trip'; option: string; later?: { notice: string } }
  /** A car park's published daily maximum. */
  | { kind: 'daily-max'; carPark: string }
  /** A guide note's title, linking to where the page states it. */
  | { kind: 'note'; note: string; href: string }
  /** A standing notice's title (an `info` notice: never the hub's status line, so never shown twice). */
  | { kind: 'notice'; notice: string; href: string };

/**
 * The rows per full hub (spec 3.3: KLIA's three; Penang: the bus 401E and the parking figure; Kota
 * Kinabalu: the airport bus and the Sabah immigration check). Short and directory-only hubs have no
 * Good to know block.
 */
export const HUB_FACT_SPECS: Readonly<Record<string, readonly HubFactSpec[]>> = {
  kul: [
    { kind: 'trip', option: 'kul-klia-ekspres', later: { notice: 'kul-klia-ekspres-fare-rise-2027' } },
    { kind: 'daily-max', carPark: 'kul-long-term-car-park' },
    { kind: 'note', note: 'kul-inter-terminal-landside', href: '/kul/transport#between-the-terminals' },
  ],
  pen: [
    { kind: 'trip', option: 'pen-bus-401e' },
    { kind: 'daily-max', carPark: 'pen-premium-parking' },
  ],
  bki: [
    { kind: 'trip', option: 'bki-bus-s07' },
    { kind: 'notice', notice: 'bki-sabah-immigration-from-peninsular', href: '/bki/transit' },
  ],
};

/** At most this many rows (spec 3.3, J2). */
export const HUB_FACTS_MAX = 3;

/** A name without its trailing parenthesis: "KLIA Ekspres (non-stop train to KL Sentral)" → "KLIA Ekspres". */
export function shortName(text: string): string {
  return text.replace(/\s*\([^()]*\)\s*$/, '').trim() || text;
}

/** The section a fact's link leads to (`/kul/transport#…` → `transport`). */
function sectionOf(href: string): string | undefined {
  return href.split(/[?#]/)[0].split('/').filter(Boolean)[1];
}

function buildFact(spec: HubFactSpec, content: AirportContent, notices: readonly Notice[], t: Translator, lang: Lang): HubFact | null {
  const slug = content.airport.slug;
  const zone = content.airport.timezone;
  switch (spec.kind) {
    case 'trip': {
      const option = content.transport.find((item) => item.id === spec.option);
      if (!option) return null;
      const name = pick(option.name, lang);
      const priced = option.destinations.filter((destination) => destination.fare !== undefined);
      const first = priced[0];
      let text = name;
      const also: HubFactRecord[] = [];
      if (first?.fare) {
        let fares = formatCurrency(first.fare, lang);
        const notice = spec.later ? notices.find((item) => item.id === spec.later?.notice) : undefined;
        const later = priced.find((destination) => destination.fare && destination.fare.amount !== first.fare?.amount);
        if (notice?.appliesFrom && later?.fare) {
          fares = `${fares}, ${t('airportPages.facts.fareFrom', { fare: formatCurrency(later.fare, lang), date: formatDate(notice.appliesFrom, lang, 'medium', zone) })}`;
          also.push({ kind: 'notice', id: notice.id });
        }
        const destination = shortName(pick(first.name, lang));
        const vehicle = shortName(name);
        text =
          first.durationMinutes !== undefined
            ? t('airportPages.facts.trip', { destination, minutes: first.durationMinutes, option: vehicle, fares })
            : t('airportPages.facts.tripNoTime', { destination, option: vehicle, fares });
      }
      const noticeSources = also.flatMap((record) => notices.find((item) => item.id === record.id)?.sources ?? []);
      return {
        id: option.id,
        text,
        href: sectionPath(slug, 'transport'),
        provenance: option.provenance,
        record: { kind: 'transport', id: option.id },
        also,
        sources: [...new Set([...option.sources, ...noticeSources])],
      };
    }
    case 'daily-max': {
      const carPark = content.carParks.find((item) => item.id === spec.carPark);
      if (!carPark || carPark.dailyMax === undefined) return null;
      const fact = t('airportPages.facts.dailyMax', { carPark: shortName(pick(carPark.name, lang)), amount: formatCurrency(carPark.dailyMax, lang) });
      // Round 15 verify (V2-05): the tag and qualifier the Parking page gives the same figure
      // ("Estimated", "(not verified)"), not the car park record's own provenance.
      return {
        id: carPark.id,
        text: rateFacts(carPark).verified ? fact : t('airportPages.facts.notVerified', { fact }),
        href: sectionPath(slug, 'parking'),
        provenance: PARKING_FIGURE_PROVENANCE,
        record: { kind: 'car-park', id: carPark.id },
        also: [],
        sources: [...carPark.sources],
      };
    }
    case 'note': {
      const note = content.guidesNotes.find((item) => item.id === spec.note);
      if (!note) return null;
      return { id: note.id, text: pick(note.title, lang), href: spec.href, provenance: note.provenance, record: { kind: 'note', id: note.id }, also: [], sources: [...note.sources] };
    }
    case 'notice': {
      const notice = notices.find((item) => item.id === spec.notice);
      if (!notice) return null;
      return { id: notice.id, text: pick(notice.title, lang), href: spec.href, provenance: notice.provenance, record: { kind: 'notice', id: notice.id }, also: [], sources: [...notice.sources] };
    }
  }
}

/**
 * The Good to know rows of an airport hub, in the page language: at most 3, each from one record,
 * each linking to a section the airport offers. Empty for an airport without rows.
 *
 * @example hubFacts('kul', getT('en')).map((fact) => fact.text)
 *   // ['KL Sentral in 28 min by KLIA Ekspres: RM 55, RM 65 from 1 Jan 2027',
 *   //  'Long Term Car Park: at most RM 32 a day', 'Changing terminals means leaving the secure area']
 */
export function hubFacts(slug: string, t: Translator): HubFact[] {
  const content = getAirportContent(slug);
  const specs = HUB_FACT_SPECS[slug];
  if (!content || !specs) return [];
  const offered = offeredSections(slug);
  const notices = getNotices(slug);
  return specs
    .map((spec) => buildFact(spec, content, notices, t, t.lang))
    .filter((fact): fact is HubFact => fact !== null && offered.includes(sectionOf(fact.href) as (typeof offered)[number]))
    .slice(0, HUB_FACTS_MAX);
}
