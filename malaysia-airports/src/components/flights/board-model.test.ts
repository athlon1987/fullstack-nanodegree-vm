import { describe, expect, it } from 'vitest';
import { FLIGHT_STATUSES, statusesForDirection } from '@/lib/flights';
import { PEN, SIN, makeFlight } from '@/lib/testing/fixtures';
import {
  STATUS_GROUPS,
  boardQueryString,
  boardRange,
  countByGroup,
  datesInRange,
  flightAvailability,
  isSearching,
  readBoardParams,
  readQueryKind,
  sameFlightOn,
  searchRange,
  selectBoardFlights,
  setAsideFinished,
  statusGroupOf,
} from './board-model';
import { flightIdFromHash, headHours, hourKey, hourKeyAtOrAfter, lateInDay, laterDays, listChanges, selectDayList, sortByAppliedTime } from './board-list';

const ZONE = 'Asia/Kuala_Lumpur';
const NOW = '2026-11-17T10:00:00+08:00';

describe('status groups', () => {
  it('put every status of a board in exactly one group', () => {
    for (const direction of ['d', 'a'] as const) {
      for (const status of statusesForDirection(direction)) {
        const groups = STATUS_GROUPS[direction].filter((group) => group.statuses.includes(status));
        expect(groups, `${direction} ${status}`).toHaveLength(1);
      }
    }
  });

  it('only use statuses that exist', () => {
    const all = new Set<string>(FLIGHT_STATUSES);
    for (const groups of Object.values(STATUS_GROUPS)) for (const group of groups) for (const status of group.statuses) expect(all.has(status)).toBe(true);
  });

  it('count flights per group', () => {
    const flights = [
      makeFlight({ digits: '1', status: 'boarding' }),
      makeFlight({ digits: '2', status: 'final-call' }),
      makeFlight({ digits: '3', status: 'delayed' }),
      makeFlight({ digits: '4', status: 'landed' }),
    ];
    expect(countByGroup(flights, 'd')).toEqual({ boarding: 2, delayed: 1 });
    expect(statusGroupOf('baggage', 'a')).toBe('landed');
    expect(statusGroupOf('boarding', 'a')).toBeUndefined();
  });
});

describe('URL filters', () => {
  it('read valid values and drop the rest', () => {
    const params = new URLSearchParams('dir=a&t=t2&q=MH%20123&s=landed,boarding,landed');
    expect(readBoardParams(params, ['T1', 'T2'])).toEqual({ direction: 'a', terminal: 'T2', q: 'MH 123', groups: ['landed'] });
  });

  it('ignore the terminal at a single-terminal airport and an unknown direction', () => {
    const params = new URLSearchParams('dir=x&t=T1&s=delayed');
    expect(readBoardParams(params, ['MAIN'])).toEqual({ direction: undefined, terminal: undefined, q: '', groups: ['delayed'] });
  });

  it('validate status groups against the fallback direction when the URL has none', () => {
    expect(readBoardParams(new URLSearchParams('s=boarding,landed'), ['MAIN'], 'a').groups).toEqual(['landed']);
  });

  it('write a stable query string', () => {
    expect(boardQueryString({ direction: 'd', terminal: 'T1', q: '  London ', groups: ['delayed', 'cancelled'] })).toBe('?dir=d&t=T1&q=London&s=delayed%2Ccancelled');
    expect(boardQueryString({})).toBe('');
  });
});

describe('time window', () => {
  // Intended change (B-16, ux-frequent-10): departures open 10 minutes back, not 45.
  it('starts 10 minutes back for departures, 45 for arrivals, 6 hours ahead, and moves in 3-hour steps', () => {
    const base = boardRange(NOW);
    expect(base.from.toISOString()).toBe('2026-11-17T01:50:00.000Z');
    expect(base.to.toISOString()).toBe('2026-11-17T08:00:00.000Z');
    expect(boardRange(NOW, 0, 0, 'a').from.toISOString()).toBe('2026-11-17T01:15:00.000Z');
    const moved = boardRange(NOW, 1, 2);
    expect(moved.from.toISOString()).toBe('2026-11-16T22:50:00.000Z');
    expect(moved.to.toISOString()).toBe('2026-11-17T14:00:00.000Z');
  });

  it('sets departed departures and completed arrivals aside in the default view', () => {
    const gone = makeFlight({ status: 'departed' });
    const leaving = makeFlight({ digits: '7', status: 'boarding' });
    expect(setAsideFinished([gone, leaving], 'd')).toEqual({ shown: [leaving], finished: 1 });
    const done = makeFlight({ direction: 'a', status: 'completed' });
    const landed = makeFlight({ direction: 'a', digits: '9', status: 'landed' });
    expect(setAsideFinished([done, landed], 'a')).toEqual({ shown: [landed], finished: 1 });
  });

  it('lists the local dates a window touches, with the day before just after midnight', () => {
    expect(datesInRange(boardRange(NOW), ZONE)).toEqual(['2026-11-17']);
    expect(datesInRange(searchRange(NOW, ZONE), ZONE)).toEqual(['2026-11-16', '2026-11-17', '2026-11-18']);
  });

  it('caps the steps', () => {
    expect(boardRange(NOW, 99, 99)).toEqual(boardRange(NOW, 4, 6));
    expect(boardRange(NOW, -3, -1)).toEqual(boardRange(NOW));
  });

  it('searches the whole of today and tomorrow in airport time', () => {
    const range = searchRange(NOW, ZONE);
    expect(range.from.toISOString()).toBe('2026-11-16T16:00:00.000Z');
    expect(range.to.toISOString()).toBe('2026-11-18T16:00:00.000Z');
  });
});

describe('selecting flights', () => {
  const pool = [
    makeFlight({ digits: '3', time: '16:00', remote: SIN, status: 'delayed' }),
    makeFlight({ digits: '1', time: '09:00', status: 'boarding' }),
    makeFlight({ code: 'AK', digits: '2', time: '11:00', remote: PEN, status: 'scheduled' }),
  ];

  it('sorts by scheduled time without a search or filter', () => {
    expect(selectBoardFlights(pool, { q: '', groups: [], direction: 'd' }).map((flight) => flight.number)).toEqual(['MH1', 'AK2', 'MH3']);
  });

  it('applies the search, then status groups, and keeps time order', () => {
    expect(selectBoardFlights(pool, { q: 'MH', groups: [], direction: 'd', now: NOW }).map((flight) => flight.number)).toEqual(['MH1', 'MH3']);
    expect(selectBoardFlights(pool, { q: 'MH', groups: ['delayed'], direction: 'd' }).map((flight) => flight.number)).toEqual(['MH3']);
    expect(selectBoardFlights(pool, { q: 'Penang', groups: [], direction: 'd' }).map((flight) => flight.number)).toEqual(['AK2']);
  });

  it('ignores one-character searches', () => {
    expect(isSearching('M')).toBe(false);
    expect(selectBoardFlights(pool, { q: 'M', groups: [], direction: 'd' })).toHaveLength(3);
  });

  it('says how a query is read', () => {
    expect(readQueryKind('MH 2610')).toBe('flightNumber');
    expect(readQueryKind('KUL-PEN')).toBe('route');
    expect(readQueryKind('London')).toBe('text');
    expect(readQueryKind('a')).toBeNull();
  });
});

describe('flight availability', () => {
  it('keeps yesterday to a week ahead', () => {
    expect(flightAvailability('2026-11-16', NOW, ZONE)).toBe('current');
    expect(flightAvailability('2026-11-15', NOW, ZONE)).toBe('expired');
    expect(flightAvailability('2026-11-24', NOW, ZONE)).toBe('current');
    expect(flightAvailability('2026-11-25', NOW, ZONE)).toBe('future');
  });

  it('finds the same flight number on another date', () => {
    expect(sameFlightOn('mh2610-20261115-d', '2026-11-17')).toBe('mh2610-20261117-d');
    expect(sameFlightOn('not-an-id', '2026-11-17')).toBeNull();
  });
});

describe('the day list (round 14, spec 5.5)', () => {
  const at = (time: string, date = '2026-11-17') => `${date}T${time}:00+08:00`;
  const start = boardRange(NOW).from; // 09:50 local
  const pool = [
    // Yesterday's last departure, delayed past midnight and past the start: still to leave.
    makeFlight({ digits: '90', date: '2026-11-16', time: '23:50', estimated: at('10:05'), status: 'delayed' }),
    makeFlight({ digits: '1', time: '08:00', status: 'departed' }),
    // Scheduled before the start, delayed after it: in.
    makeFlight({ digits: '2', time: '09:30', estimated: at('10:20'), status: 'delayed' }),
    // Left within the last ten minutes: set aside in the default view.
    makeFlight({ digits: '3', time: '09:55', status: 'departed' }),
    makeFlight({ digits: '4', time: '12:00', status: 'scheduled' }),
    // Scheduled today, delayed into tomorrow: today's list, shown with "+1".
    makeFlight({ digits: '5', time: '23:40', estimated: at('00:30', '2026-11-18'), status: 'delayed' }),
    makeFlight({ digits: '6', date: '2026-11-18', time: '06:00' }),
    makeFlight({ digits: '7', date: '2026-11-19', time: '07:00' }),
    makeFlight({ direction: 'a', digits: '8', time: '12:00' }),
  ];
  const base = { direction: 'd' as const, timeZone: ZONE, q: '', groups: [], now: NOW };

  it('runs from the anchored start to the end of today, in the order of the time that applies, finished flights set aside', () => {
    const list = selectDayList(pool, { ...base, dates: ['2026-11-17'], start, setAside: true });
    expect(list.flights.map((flight) => flight.number)).toEqual(['MH90', 'MH2', 'MH4', 'MH5']);
    expect(list.perDate).toEqual([4]);
    expect(list.finished).toBe(1);
  });

  it('shows the whole of today without a start (earlier flights), nothing set aside', () => {
    const list = selectDayList(pool, { ...base, dates: ['2026-11-17'], setAside: false });
    // Polish X1 (spec 5.6): by the time that applies, so yesterday's 23:50, now leaving at 10:05,
    // follows today's 09:55, and today's 09:30, now 10:20, follows it.
    expect(list.flights.map((flight) => flight.number)).toEqual(['MH1', 'MH3', 'MH90', 'MH2', 'MH4', 'MH5']);
  });

  it('sorts by the time that applies: the expected time, or the scheduled one when cancelled', () => {
    const flights = [
      makeFlight({ digits: '11', time: '09:45', estimated: at('11:35'), status: 'delayed' }),
      makeFlight({ digits: '12', time: '09:50' }),
      makeFlight({ digits: '13', time: '10:15', estimated: at('12:00'), status: 'delayed' }),
      makeFlight({ digits: '14', time: '10:20', estimated: at('13:00'), status: 'cancelled' }),
    ];
    expect(sortByAppliedTime(flights).map((flight) => flight.number)).toEqual(['MH12', 'MH14', 'MH11', 'MH13']);
    // A row's hour follows the same time.
    expect(hourKey(flights[0], ZONE)).toBe('2026-11-17T11');
    expect(hourKey(flights[3], ZONE)).toBe('2026-11-17T10');
  });

  it('adds whole later days after today, counted per day', () => {
    const list = selectDayList(pool, { ...base, dates: ['2026-11-17', '2026-11-18', '2026-11-19'], start, setAside: true });
    expect(list.flights.map((flight) => flight.number)).toEqual(['MH90', 'MH2', 'MH4', 'MH5', 'MH6', 'MH7']);
    expect(list.perDate).toEqual([4, 1, 1]);
  });

  it('applies the search and the status groups over the whole span', () => {
    expect(selectDayList(pool, { ...base, dates: ['2026-11-17', '2026-11-18'], q: 'MH6', setAside: false }).flights.map((flight) => flight.number)).toEqual(['MH6']);
    expect(selectDayList(pool, { ...base, dates: ['2026-11-17'], start, groups: ['delayed'], setAside: false }).flights.map((flight) => flight.number)).toEqual(['MH90', 'MH2', 'MH5']);
  });

  it('counts a rebuilt list’s changes against the frozen one', () => {
    expect(listChanges(['a', 'b', 'c'], ['a', 'b', 'c'])).toBe(0);
    expect(listChanges(['a', 'b', 'c'], ['b', 'c'])).toBe(1);
    expect(listChanges(['a', 'b'], ['a', 'b', 'd'])).toBe(1);
    expect(listChanges(['a', 'b'], ['c', 'b', 'd'])).toBe(3);
    // Polish X1: a move counts once (the rows outside the longest run kept in order).
    expect(listChanges(['a', 'b', 'c'], ['a', 'c', 'b'])).toBe(1);
    expect(listChanges(['a', 'b', 'c', 'd', 'e', 'f'], ['b', 'c', 'd', 'e', 'f', 'a'])).toBe(1);
    expect(listChanges(['a', 'b', 'c', 'd'], ['d', 'c', 'b', 'a'])).toBe(3);
    expect(listChanges(['a', 'b', 'c'], ['c', 'a', 'x'])).toBe(3);
  });

  it('compares hour keys across days', () => {
    expect(hourKeyAtOrAfter('2026-11-18T9', '2026-11-18T9')).toBe(true);
    expect(hourKeyAtOrAfter('2026-11-18T10', '2026-11-18T9')).toBe(true);
    expect(hourKeyAtOrAfter('2026-11-18T2', '2026-11-18T10')).toBe(false);
    expect(hourKeyAtOrAfter('2026-11-19T0', '2026-11-18T23')).toBe(true);
    expect(hourKeyAtOrAfter('2026-11-17T23', '2026-11-18T0')).toBe(false);
  });

  it('reads the later day a URL opened, within a week', () => {
    expect(laterDays('2026-11-17', undefined)).toEqual({ days: 0, valid: true });
    expect(laterDays('2026-11-17', '2026-11-17')).toEqual({ days: 0, valid: true });
    expect(laterDays('2026-11-17', '2026-11-18')).toEqual({ days: 1, valid: true });
    expect(laterDays('2026-11-17', '2026-11-24')).toEqual({ days: 7, valid: true });
    expect(laterDays('2026-11-17', '2026-11-25')).toEqual({ days: 0, valid: false });
    expect(laterDays('2026-11-17', '2026-11-16')).toEqual({ days: 0, valid: false });
  });

  it('keeps ?date in the URL filters and drops a malformed one', () => {
    expect(readBoardParams(new URLSearchParams('date=2026-11-18'), ['T1']).date).toBe('2026-11-18');
    expect(readBoardParams(new URLSearchParams('date=tomorrow'), ['T1']).date).toBeUndefined();
    expect(boardQueryString({ direction: 'd', date: '2026-11-18' })).toBe('?dir=d&date=2026-11-18');
    expect(boardQueryString({ direction: 'd', date: 'nope' })).toBe('?dir=d');
  });

  it('reads the flight a board URL’s fragment names', () => {
    expect(flightIdFromHash('#mh2626-20261118-d')).toBe('mh2626-20261118-d');
    expect(flightIdFromHash('#MH2626-20261118-D')).toBe('mh2626-20261118-d');
    expect(flightIdFromHash('#board-end-d')).toBeNull();
    expect(flightIdFromHash('')).toBeNull();
  });

  it('fetches tomorrow with today in the last six hours of the day', () => {
    expect(lateInDay(at('17:59'), ZONE)).toBe(false);
    expect(lateInDay(at('18:00'), ZONE)).toBe(true);
    expect(lateInDay(at('23:30'), ZONE)).toBe(true);
  });
});

describe('the first divider (round 14, F-T13)', () => {
  const hour = (time: string, digits: string, date = '2026-11-18') => makeFlight({ digits, time, date });

  it('covers whole following hours until it holds five flights', () => {
    const flights = [hour('09:30', '1'), hour('09:45', '2'), hour('09:50', '3'), hour('10:05', '4'), hour('10:20', '5'), hour('11:00', '6')];
    expect(headHours(flights, ZONE)).toEqual(['2026-11-18T9', '2026-11-18T10']);
  });

  it('is one hour when that hour already holds five', () => {
    const flights = [hour('09:30', '1'), hour('09:35', '2'), hour('09:45', '3'), hour('09:50', '4'), hour('09:55', '6'), hour('10:05', '5')];
    expect(headHours(flights, ZONE)).toEqual(['2026-11-18T9']);
    // Four are not enough (polish X1: five rows above the desktop fold).
    expect(headHours(flights.filter((flight) => flight.number !== 'MH6'), ZONE)).toEqual(['2026-11-18T9', '2026-11-18T10']);
  });

  it('counts a delayed flight under the hour of its new time', () => {
    const flights = [hour('09:30', '1'), hour('09:45', '2'), makeFlight({ digits: '3', time: '09:50', date: '2026-11-18', estimated: '2026-11-18T10:40:00+08:00', status: 'delayed' }), hour('10:05', '4'), hour('11:00', '5')];
    // 09:30, 09:45, 10:05, 10:40 (the 09:50 delayed), then 11:00: four in the first two hours.
    expect(headHours(sortByAppliedTime(flights), ZONE)).toEqual(['2026-11-18T9', '2026-11-18T10', '2026-11-18T11']);
  });

  it('never runs into the next day', () => {
    const flights = [hour('23:30', '1'), hour('06:00', '2', '2026-11-19'), hour('06:10', '3', '2026-11-19')];
    expect(headHours(flights, ZONE)).toEqual(['2026-11-18T23']);
    expect(headHours([], ZONE)).toEqual([]);
  });
});
