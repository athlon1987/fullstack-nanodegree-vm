import { describe, expect, it } from 'vitest';
import { AIRPORTS, getAirportContent, getNotices } from '@/content';
import { getT } from '@/lib/i18n';
import { offeredSections } from '@/components/shell/sections.server';
import { PARKING_FIGURE_PROVENANCE, rateFacts } from '@/lib/parking';
import type { CarPark, Provenance } from '@/content/types';
import { HUB_FACTS_MAX, HUB_FACT_SPECS, hubFacts, shortName, type HubFactRecord } from './hub-facts';

/** The text with its no-break spaces as plain spaces (`formatCurrency` keeps "RM" and the amount together). */
const plain = (text: string): string => text.replace(/\u00a0/g, ' ');

/** The record a row names, looked up in the airport's own content module (HO-3 rule 1). */
function recordOf(slug: string, record: HubFactRecord) {
  const content = getAirportContent(slug);
  if (!content) return undefined;
  switch (record.kind) {
    case 'transport':
      return content.transport.find((item) => item.id === record.id);
    case 'car-park':
      return content.carParks.find((item) => item.id === record.id);
    case 'note':
      return content.guidesNotes.find((item) => item.id === record.id);
    case 'notice':
      return getNotices(slug).find((item) => item.id === record.id && item.airport === slug);
  }
}

/**
 * Round 15 verify (V2-05): the tag the page that owns a fact gives it. The Parking page heads every
 * figure "The most a stay can cost [Estimated]" (`parking-answer.tsx`, `PARKING_FIGURE_PROVENANCE`),
 * whatever the car park record's provenance; the other pages tag a record with its own provenance.
 */
function ownerTag(record: HubFactRecord, found: { provenance: Provenance } | undefined): Provenance | undefined {
  return record.kind === 'car-park' ? PARKING_FIGURE_PROVENANCE : found?.provenance;
}

describe('hubFacts (spec 3.3 block 5, HO-3, HO-T4)', () => {
  it('KLIA: the three rows of the spec, from their records, in English and Malay', () => {
    expect(hubFacts('kul', getT('en')).map((fact) => plain(fact.text))).toEqual([
      'KL Sentral in 28 min by KLIA Ekspres: RM 55, RM 65 from 1 Jan 2027',
      'Long Term Car Park: at most RM 32 a day (not verified)',
      'Changing terminals means leaving the secure area',
    ]);
    const ms = hubFacts('kul', getT('ms')).map((fact) => plain(fact.text));
    expect(ms[0]).toBe('KL Sentral dalam 28 minit dengan KLIA Ekspres: RM 55, RM 65 mulai 1 Jan 2027');
    expect(ms[1]).toBe('Tempat Letak Kereta Jangka Panjang: paling banyak RM 32 sehari (belum disahkan)');
    expect(ms[2]).toBe('Bertukar terminal bermakna keluar dari kawasan udara');
  });

  it('KLIA: each row links to the page that owns the fact; the terminal change to its place on Transport', () => {
    expect(hubFacts('kul', getT('en')).map((fact) => fact.href)).toEqual(['/kul/transport', '/kul/parking', '/kul/transport#between-the-terminals']);
  });

  it('the KLIA Ekspres row keeps the date of its fare change, read from the fare notice (HO-3 rule 3)', () => {
    const [fare] = hubFacts('kul', getT('en'));
    expect(fare.also).toEqual([{ kind: 'notice', id: 'kul-klia-ekspres-fare-rise-2027' }]);
    const notice = getNotices('kul').find((item) => item.id === 'kul-klia-ekspres-fare-rise-2027');
    expect(notice?.appliesFrom).toBe('2027-01-01T00:00:00+08:00');
    expect(fare.text).toContain('from 1 Jan 2027');
    // Both fares are the option's own published figures.
    const option = getAirportContent('kul')?.transport.find((item) => item.id === 'kul-klia-ekspres');
    expect(option?.destinations.map((destination) => destination.fare?.amount)).toEqual([55, 65]);
    expect(option?.destinations[0].durationMinutes).toBe(28);
  });

  it('Penang and Kota Kinabalu: their own facts (the 401E, the parking figure; the airport bus, the Sabah immigration check)', () => {
    expect(hubFacts('pen', getT('en')).map((fact) => plain(fact.text))).toEqual(['Bus 401E to George Town and Balik Pulau', 'Premium Parking: at most RM 76 a day']);
    expect(hubFacts('bki', getT('en')).map((fact) => [plain(fact.text), fact.href])).toEqual([
      ['KK Sentral bus terminal by BAS.MY bus S07: RM 1.40', '/bki/transport'],
      ['Flying from Peninsular Malaysia? Sabah has its own immigration check', '/bki/transit'],
    ]);
  });

  it('every row resolves to a record of its airport, and its tag is the one the owning page gives it (HO-T4, V2-05)', () => {
    for (const slug of Object.keys(HUB_FACT_SPECS)) {
      for (const lang of ['en', 'ms'] as const) {
        const facts = hubFacts(slug, getT(lang));
        expect(facts.length, `${slug} has rows`).toBeGreaterThan(0);
        for (const fact of facts) {
          const record = recordOf(slug, fact.record);
          expect(record, `${slug}: ${fact.record.kind} ${fact.record.id}`).toBeDefined();
          expect(fact.provenance, `${slug}: ${fact.id}`).toBe(ownerTag(fact.record, record));
          expect(fact.id).toBe(fact.record.id);
          for (const extra of fact.also) expect(recordOf(slug, extra), `${slug}: ${extra.id}`).toBeDefined();
          // Its sources are the records' own (Sources and dates lists them).
          expect(fact.sources.length).toBeGreaterThan(0);
          for (const source of record?.sources ?? []) expect(fact.sources).toContain(source);
          // No simulated value is a Good to know fact (a Demo value would need its label).
          expect(fact.provenance).not.toBe('demo');
        }
      }
    }
  });

  // Round 15 verify (V2-05): the hub labelled KLIA's RM 32 "Official" (the record's provenance) while
  // the Parking page labels it "Estimated" and "(not verified)".
  it('a parking figure carries the Parking page’s tag, and its "(not verified)" when the rates are not verified', () => {
    for (const slug of Object.keys(HUB_FACT_SPECS)) {
      for (const lang of ['en', 'ms'] as const) {
        for (const fact of hubFacts(slug, getT(lang)).filter((item) => item.record.kind === 'car-park')) {
          const carPark = recordOf(slug, fact.record) as CarPark;
          expect(fact.provenance, `${slug} ${fact.id}`).toBe('estimated');
          const qualified = /\((not verified|belum disahkan)\)$/.test(fact.text);
          expect(qualified, `${slug} ${lang} ${fact.text}`).toBe(!rateFacts(carPark).verified);
        }
      }
    }
    // Penang's Premium Parking publishes its tariff (as announced): no qualifier, still Estimated.
    expect(plain(hubFacts('pen', getT('en'))[1].text)).toBe('Premium Parking: at most RM 76 a day');
  });

  it('at most 3 rows, each linking into a section the airport offers, never twice to the same record', () => {
    for (const airport of AIRPORTS) {
      const facts = hubFacts(airport.slug, getT('en'));
      expect(facts.length).toBeLessThanOrEqual(HUB_FACTS_MAX);
      expect(new Set(facts.map((fact) => fact.id)).size).toBe(facts.length);
      const offered = offeredSections(airport.slug);
      for (const fact of facts) {
        const [, slug, section] = fact.href.split(/[?#]/)[0].split('/');
        expect(slug).toBe(airport.slug);
        expect(offered).toContain(section);
      }
    }
  });

  it('only the full hubs have rows (short and directory-only hubs have no Good to know block)', () => {
    const withRows = AIRPORTS.filter((airport) => hubFacts(airport.slug, getT('en')).length > 0).map((airport) => airport.slug);
    expect(withRows.sort()).toEqual(['bki', 'kul', 'pen']);
    for (const slug of withRows) expect(offeredSections(slug).length).toBeGreaterThanOrEqual(3);
  });

  it('a notice used as a fact is a standing `info` notice, so the hub never also shows it in its status line', () => {
    for (const [slug, specs] of Object.entries(HUB_FACT_SPECS)) {
      for (const spec of specs) {
        if (spec.kind !== 'notice') continue;
        expect(getNotices(slug).find((item) => item.id === spec.notice)?.severity).toBe('info');
      }
    }
  });

  it('shortName drops one trailing parenthesis only', () => {
    expect(shortName('KLIA Ekspres (non-stop train to KL Sentral)')).toBe('KLIA Ekspres');
    expect(shortName('KL Sentral (fare until 31 December 2026)')).toBe('KL Sentral');
    expect(shortName('Bus 401E to George Town and Balik Pulau')).toBe('Bus 401E to George Town and Balik Pulau');
    expect(shortName('(only)')).toBe('(only)');
  });
});
