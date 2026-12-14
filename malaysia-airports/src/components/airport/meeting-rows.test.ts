import { describe, expect, it } from 'vitest';
import { AIRPORTS, getAirportContent } from '@/content';
import { getPlaces } from '@/content/places';
import { getT } from '@/lib/i18n';
import { MEETING_MIN_ROWS, MEETING_ROW_IDS, hasMeetingPage, meetingAirports, meetingRowFacts } from '@/lib/nav/has-meeting-page';
import { offeredSections } from '@/components/shell/sections.server';
import { meetingRows, type MeetingRecord } from './meeting-rows.server';

/** Spec 3.10, PG-9, PG-T6, HO-T4 and the I1 checklist ("the meeting predicate and meetingRows agree"). */
function recordOf(slug: string, record: MeetingRecord) {
  const content = getAirportContent(slug)!;
  switch (record.kind) {
    case 'section':
      return offeredSections(slug).includes(record.id as never) ? record : undefined;
    case 'transport':
      return content.transport.find((item) => item.id === record.id);
    case 'car-park':
      return content.carParks.find((item) => item.id === record.id);
    case 'note':
      return content.guidesNotes.find((item) => item.id === record.id);
    case 'outlet':
      return content.outlets.find((item) => item.id === record.id);
    case 'place':
      return getPlaces(slug).find((item) => item.id === record.id);
    case 'facility':
      return content.facilities.find((item) => item.id === record.id);
  }
}

describe('meetingRows (spec 3.10)', () => {
  it('agrees with hasMeetingPage for all 39 airports: the counted rows are meetingRowFacts', () => {
    for (const airport of AIRPORTS) {
      const content = getAirportContent(airport.slug);
      const rows = meetingRows(airport.slug, getT('en'));
      const counted = rows.filter((row) => row.counts).map((row) => row.id);
      const facts = content ? meetingRowFacts(content, offeredSections(airport.slug)) : [];
      expect(counted, airport.slug).toEqual(facts);
      expect(counted.length >= MEETING_MIN_ROWS, airport.slug).toBe(hasMeetingPage(airport.slug));
    }
    expect(meetingAirports()).toEqual(['kul', 'pen', 'bki']);
  });

  it('keeps the page order and leaves out a row whose fact is missing; the assistance row shows everywhere', () => {
    for (const slug of meetingAirports()) {
      const ids = meetingRows(slug, getT('en')).map((row) => row.id);
      expect(ids, slug).toEqual(MEETING_ROW_IDS.filter((id) => ids.includes(id)));
      expect(ids.at(-1), slug).toBe('assistance');
    }
    expect(meetingRows('kul', getT('en')).map((row) => row.id)).toEqual(['flight', 'getting-there', 'short-stay-parking', 'where-to-wait', 'food', 'facilities', 'assistance']);
    expect(meetingRows('bki', getT('en')).map((row) => row.id)).toEqual(['flight', 'getting-there', 'short-stay-parking', 'facilities', 'assistance']);
  });

  it('every row resolves to records of its airport; a row stating a fact carries that record’s provenance (HO-T4)', () => {
    for (const slug of meetingAirports()) {
      for (const row of meetingRows(slug, getT('en'))) {
        for (const record of row.records) expect(recordOf(slug, record), `${slug} ${row.id} ${record.kind}:${record.id}`).toBeDefined();
        const first = row.records[0];
        if (row.provenance) {
          const source = first ? recordOf(slug, first) : undefined;
          // Round 15 verify (V2-05): a parking figure carries the Parking page's tag (Estimated, the
          // heading of every figure there), whatever the car park record says.
          const parking = first?.kind === 'car-park';
          expect(parking ? 'estimated' : source && 'provenance' in source ? source.provenance : undefined, `${slug} ${row.id}`).toBe(row.provenance);
        }
      }
    }
  });

  // Round 15 verify (V2-05): the meeting page printed "Terminal 1 Car Park: at most RM 52 a day" without
  // the Parking page's "(not verified)".
  it('KLIA: the short-stay figure says "(not verified)", as the Parking page does, in both languages', () => {
    const en = meetingRows('kul', getT('en')).find((row) => row.id === 'short-stay-parking');
    const ms = meetingRows('kul', getT('ms')).find((row) => row.id === 'short-stay-parking');
    expect(en?.text.replace(/\u00a0/g, ' ')).toBe('Terminal 1 Car Park: at most RM 52 a day (not verified)');
    expect(ms?.text.replace(/\u00a0/g, ' ')).toMatch(/\(belum disahkan\)$/);
    expect(en?.provenance).toBe('estimated');
  });

  it('KLIA: the words of the spec, drawn from the records (English and Malay)', () => {
    const rows = Object.fromEntries(meetingRows('kul', getT('en')).map((row) => [row.id, row]));
    expect(rows.flight.text).toBe('Arrivals at KLIA');
    expect(rows.flight.href).toBe('/kul/flights?dir=a');
    expect(rows['getting-there'].text).toBe('KLIA Ekspres from KL Sentral, 28 min');
    expect(rows['getting-there'].href).toBe('/kul/transport');
    expect(rows['where-to-wait'].text).toBe('The arrival hall is on Level 3');
    expect(rows['where-to-wait'].href).toBe('/kul/map?t=T1');
    expect(rows.food.href).toBe('/kul/shop-dine?kind=dine&area=landside');
    expect(rows.food.provenance).toBeUndefined();
    // I1 (stream B's request): the directory's places to eat before security count, so KLIA's food row
    // is one of the 7 facts behind its page.
    expect(rows.food.counts).toBe(true);
    expect(meetingRows('kul', getT('en')).filter((row) => row.counts)).toHaveLength(7);
    expect(rows.facilities.text).toMatch(/^Prayer room/);
    expect(rows.facilities.text.split(', ')).toHaveLength(3);
    expect(rows.assistance.href).toBe('/accessibility');
    const ms = Object.fromEntries(meetingRows('kul', getT('ms')).map((row) => [row.id, row.text]));
    expect(ms.flight).toBe('Ketibaan di KLIA');
    expect(ms['getting-there']).toBe('KLIA Ekspres dari KL Sentral, 28 min');
  });

  it('an airport without a page still has rows, never a published page (Kuching: the board and the assistance line)', () => {
    expect(meetingRows('kch', getT('en')).map((row) => row.id)).toEqual(['flight', 'assistance']);
    expect(meetingRows('zzz', getT('en'))).toEqual([]);
  });
});
