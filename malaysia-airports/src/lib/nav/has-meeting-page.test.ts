import { describe, expect, it } from 'vitest';
import { AIRPORTS, getAirportContent } from '@/content';
import { offeredSections } from '@/components/shell/sections.server';
import { MEETING_MIN_ROWS, MEETING_ROW_IDS, hasMeetingPage, meetingAirports, meetingRowFacts } from './has-meeting-page';
import { navData } from './site-tree.server';

/** Spec 3.10 (J6, D-10, PG-T6): a Meeting someone page where at least 4 of the 7 rows have airport facts. */
describe('hasMeetingPage', () => {
  it('is true at KLIA, Penang and Kota Kinabalu only', () => {
    expect(meetingAirports()).toEqual(['kul', 'pen', 'bki']);
    for (const airport of AIRPORTS) expect(hasMeetingPage(airport.slug), airport.slug).toBe(['kul', 'pen', 'bki'].includes(airport.slug));
    expect(hasMeetingPage('KUL')).toBe(true);
    expect(hasMeetingPage('zzz')).toBe(false);
    expect(navData().meeting).toEqual(['kul', 'pen', 'bki']);
  });

  it('counts the rows with facts about the airport', () => {
    expect(MEETING_ROW_IDS).toHaveLength(7);
    expect(MEETING_MIN_ROWS).toBe(4);
    const rows = (slug: string) => meetingRowFacts(getAirportContent(slug)!, offeredSections(slug));
    // KLIA: all 7, the food row from the directory's places before security (I1).
    expect(rows('kul')).toEqual([...MEETING_ROW_IDS]);
    expect(rows('pen')).toEqual(['flight', 'getting-there', 'short-stay-parking', 'where-to-wait', 'facilities']);
    expect(rows('bki')).toEqual(['flight', 'getting-there', 'short-stay-parking', 'facilities']);
    expect(rows('kch')).toEqual(['flight']);
    expect(rows('pkg')).toEqual([]);
  });
});
