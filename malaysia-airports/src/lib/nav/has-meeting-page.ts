/**
 * Round 15 (spec 3.10, J6, D-10): which airports have a "Meeting someone" page (`/[a]/meeting`).
 *
 * The page answers the person waiting for a flight in 7 rows, each drawn from the page that owns
 * the fact. It is published only where at least 4 of the 7 rows have facts **about that airport**
 * (KUL, PEN and BKI today); every other airport's `/meeting` answers the designed 404 and is never
 * linked. `MEETING_ROW_IDS` and `meetingRowFacts` are the row rule; stream B's `meetingRows` (the
 * rows the page shows) must agree with it (I1 checklist, PG-T6).
 *
 * Server only: it reads the content layer. Client Components get the list through
 * `NavData.meeting` (`navData()` in `site-tree.server.ts`, `useNavData()` on the client).
 */
import 'server-only';
import { AIRPORTS, getAirportContent } from '@/content';
import { getPlaces } from '@/content/places';
import type { AirportContent } from '@/content/types';
import { offeredSections } from '@/components/shell/sections.server';
import type { SectionId } from './section-order';

/** The 7 rows of the Meeting someone page, in page order (spec 3.10, block 3). */
export const MEETING_ROW_IDS = ['flight', 'getting-there', 'short-stay-parking', 'where-to-wait', 'food', 'facilities', 'assistance'] as const;
export type MeetingRowId = (typeof MEETING_ROW_IDS)[number];

/** Rows needed before an airport gets the page. */
export const MEETING_MIN_ROWS = 4;

type MeetingContent = Pick<AirportContent, 'airport' | 'outlets' | 'facilities' | 'guidesNotes'>;

/**
 * The directory's places to eat before security (the floor plans' `dine` places on the landside
 * that are not a curated outlet), where the airport offers Shops and food: the records the Meeting
 * page's food row links (`?kind=dine&area=landside`). I1, stream B's request: KLIA's directory lists
 * them in both terminals while its curated outlets are all after security.
 */
export function dinePlacesBeforeSecurity(content: Pick<AirportContent, 'airport'>, offered: readonly SectionId[]) {
  return offered.includes('shop-dine') ? getPlaces(content.airport.slug).filter((place) => place.group === 'dine' && place.side === 'landside' && !place.outlet) : [];
}

/**
 * The rows that have a fact about this airport:
 *
 * | Row                | Fact about the airport                                                        |
 * |--------------------|-------------------------------------------------------------------------------|
 * | flight             | it offers Flights (an arrivals board)                                         |
 * | getting-there      | it offers Transport                                                           |
 * | short-stay-parking | it offers Parking                                                             |
 * | where-to-wait      | a `meeting` or `landing` note that is not a suggestion, or a published map    |
 * | food               | a restaurant or café before security: a curated `dine` outlet (zone          |
 * |                    | `landside` or `both`), or a directory place (`dinePlacesBeforeSecurity`)     |
 * | facilities         | it offers Facilities                                                          |
 * | assistance         | an `assistance` facility, or an `assistance` note that is not a suggestion    |
 *
 * The assistance row's network answer ("Help is booked through the airline") shows everywhere, but
 * it only counts towards the threshold where the airport has its own assistance fact.
 */
export function meetingRowFacts(content: MeetingContent, offered: readonly SectionId[]): MeetingRowId[] {
  const note = (topics: readonly string[]) => content.guidesNotes.some((item) => topics.includes(item.topic) && item.provenance !== 'suggestion');
  const has: Record<MeetingRowId, boolean> = {
    flight: offered.includes('flights'),
    'getting-there': offered.includes('transport'),
    'short-stay-parking': offered.includes('parking'),
    'where-to-wait': note(['meeting', 'landing']) || offered.includes('map'),
    food: content.outlets.some((outlet) => outlet.kind === 'dine' && (outlet.zone === 'landside' || outlet.zone === 'both')) || dinePlacesBeforeSecurity(content, offered).length > 0,
    facilities: offered.includes('facilities'),
    assistance: content.facilities.some((facility) => facility.category === 'assistance') || note(['assistance']),
  };
  return MEETING_ROW_IDS.filter((id) => has[id]);
}

/** True when the airport gets a Meeting someone page (at least `MEETING_MIN_ROWS` rows with facts). */
export function hasMeetingPage(slugOrCode: string): boolean {
  const content = getAirportContent(slugOrCode);
  if (!content) return false;
  return meetingRowFacts(content, offeredSections(content.airport.slug)).length >= MEETING_MIN_ROWS;
}

/**
 * Slugs of the airports with a Meeting someone page, in registry order (KUL, PEN, BKI today).
 * Also the `generateStaticParams` source for `src/app/[lang]/[airport]/meeting/page.tsx`.
 */
export function meetingAirports(): string[] {
  return AIRPORTS.filter((airport) => hasMeetingPage(airport.slug)).map((airport) => airport.slug);
}
