/**
 * Round 15 (spec 3.8, B4): the section pages' server models read the content records as they are:
 * Transport's answer card, the facilities list of kinds and the merged lounges list.
 */
import { describe, expect, it } from 'vitest';
import { getAirportContent } from '@/content';
import { getT } from '@/lib/i18n';
import { loungePlaces } from '@/components/facilities/facility-places.server';
import { facilityKinds } from '@/components/facilities/facility-kinds.server';
import { loungeGroups } from '@/components/commerce/lounge-groups.server';
import { transportPageModel } from '@/components/transport/transport-data.server';
import { splitName } from './section-frame';
import { citedIds, sourceSupports } from './section-sources';

const kul = getAirportContent('kul')!;
const t = getT('en');
const words = { open24: 'Open 24 hours', daily: (open: string, close: string) => `${open} to ${close}`, fastTrack: 'Fast Track' };

describe('Transport answer card (spec 3.8 Transport block 2)', () => {
  it('is KLIA Ekspres to KL Sentral with its journey time, both fares and the dates that change them, and the record’s tag', () => {
    const answer = transportPageModel(kul, 'en').answer;
    expect(answer).toMatchObject({ optionId: 'kul-klia-ekspres', place: 'KL Sentral', minutes: 28, provenance: kul.transport.find((option) => option.id === 'kul-klia-ekspres')!.provenance });
    expect(answer?.fares).toEqual([
      { amount: 55, until: '2026-12-31' },
      { amount: 65, from: '2027-01-01' },
    ]);
  });

  it('builds the scam link with faqHref (no 308 hop) and only where the touts answer applies', () => {
    expect(transportPageModel(kul, 'en').context.touts?.helpHref).toBe('/help/scams#scam-touts');
    expect(transportPageModel(getAirportContent('pen')!, 'en').context.touts).toBeUndefined();
  });

  it('has no answer card where no scheduled option publishes a fare or a time for the first place (Penang)', () => {
    expect(transportPageModel(getAirportContent('pen')!, 'en').answer).toBeUndefined();
  });

  it('splits an option name into its title and second line', () => {
    expect(splitName('KLIA Ekspres (non-stop train to KL Sentral)')).toEqual(['KLIA Ekspres', 'Non-stop train to KL Sentral']);
    expect(splitName('Buses and coaches')).toEqual(['Buses and coaches', undefined]);
  });
});

describe('Facilities: one list of kinds (spec 3.8 Facilities, PG-T9)', () => {
  const model = facilityKinds(kul, 'en', words);
  const ids = model.kinds.map((kind) => kind.id);

  it('starts with the most looked-for kinds and keeps a row for every kind present, Calm rooms and Other included', () => {
    expect(ids[0]).toBe('prayer-room');
    expect(ids).toEqual(expect.arrayContaining(['calm-room', 'other', 'fast-track']));
    for (const facility of kul.facilities.filter((item) => !['lounge', 'hotel', 'rest', 'shower'].includes(item.category))) {
      expect(model.kinds.some((kind) => kind.entries.some((entry) => entry.id === facility.id)), facility.id).toBe(true);
    }
  });

  it('keeps the two Fast Track records, with their ids and the booking site, in their own row', () => {
    const fast = model.kinds.find((kind) => kind.id === 'fast-track');
    expect(fast?.entries.map((entry) => entry.id)).toEqual(['kul-t1-fast-track', 'kul-t2-fast-track']);
    expect(fast?.entries.every((entry) => entry.bookingUrl)).toBe(true);
  });

  it('gives every place its terminal and, where published, its side of security', () => {
    const entries = model.kinds.flatMap((kind) => kind.entries);
    expect(entries.every((entry) => entry.terminal.length > 0)).toBe(true);
    expect(entries.some((entry) => entry.side === 'airside')).toBe(true);
    expect(entries.some((entry) => entry.side === 'landside')).toBe(true);
  });
});

describe('Lounges: one merged list (spec 3.8 Lounges, PG-T12)', () => {
  const groups = loungeGroups(kul, 'en', (kind) => kind);
  const names = groups.flatMap((group) => group.entries.map((entry) => entry.name));

  it('places the four entries only Malaysia Airports lists, once each', () => {
    for (const name of ['KLIA Global Lounge', 'Travel Club Lounge & Bar', 'Malaysia Healthcare Concierge & Lounge', 'Sama-Sama Express']) {
      expect(names.filter((item) => item === name), name).toHaveLength(1);
    }
  });

  it('lists every record and every place of both lists by name', () => {
    for (const facility of kul.facilities.filter((item) => ['lounge', 'hotel', 'rest', 'shower'].includes(item.category))) expect(names).toContain(facility.name.en);
    for (const place of loungePlaces(kul)) expect(names.some((name) => name === place.name.en || name.startsWith(place.name.en) || place.name.en.startsWith(name))).toBe(true);
  });

  it('groups by terminal and side: T1 after security (8), T1 not confirmed (2), T2 after security (2), T2 before security as listed (1)', () => {
    expect(groups.map((group) => [group.terminal, group.side, group.entries.length, group.listingOnly])).toEqual([
      ['T1', 'airside', 8, false],
      ['T1', 'unknown', 2, false],
      ['T2', 'airside', 2, false],
      ['T2', 'landside', 1, true],
    ]);
  });

  it('says where Malaysia Airports lists Plaza Premium Lounge when it puts it on the other side', () => {
    const plaza = groups.flatMap((group) => group.entries).find((entry) => entry.id === 'kul-t1-plaza-premium-lounge');
    expect(plaza?.listedSide).toBe('landside');
  });

  // I2 (CM-T8): a listing place folded into a record on the same side keeps its location and lot.
  it('keeps the lots of the listing places folded into a record (Travel Club Lounge, KLIA Terminal 2)', () => {
    const t2 = groups.filter((group) => group.terminal === 'T2').flatMap((group) => group.entries);
    const listed = t2.flatMap((entry) => entry.listedAt ?? []).join(' | ');
    expect(listed).toContain('S3-2-A06');
    expect(listed).toContain('S6-3-ATH01a');
  });
});

describe('Sources helpers', () => {
  it('names each item a source supports once, in order', () => {
    expect(sourceSupports([{ name: 'A', ids: ['s1', 's2'] }, { name: 'B', ids: ['s1'] }, { name: 'A', ids: ['s1'] }])).toEqual({ s1: ['A', 'B'], s2: ['A'] });
    expect(citedIds([{ name: 'A', ids: ['s1', 's2'] }, { name: 'B', ids: ['s2', 's3'] }])).toEqual(['s1', 's2', 's3']);
    expect(t('transportPages.r15.allOptions')).toBe('All options');
  });
});
