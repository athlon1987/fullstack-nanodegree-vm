import { describe, expect, it } from 'vitest';
import { getT } from '@/lib/i18n';
import { PEN, makeFlight } from '@/lib/testing/fixtures';
import { airlineMark, NAME_ON_PHONE_PLATE } from '@/lib/logos/marks';
import { AIRLINE_PLATE_NAMES } from '@/content/logos';
import { DEMO_AIRLINES } from '@/lib/providers/demo-routes';
import { flightRowName } from './flight-row';

/** Round 14, spec 5.7: a board row's link reads the whole row as one sentence. */
describe('flightRowName', () => {
  const en = getT('en');
  const ms = getT('ms');

  it('reads number, airline, place and code, time, terminal and gate, and status, in that order', () => {
    const flight = makeFlight({ code: 'MH', digits: '2626', time: '09:15', remote: PEN, gate: 'C12', status: 'boarding' });
    expect(flightRowName(flight, en)).toBe('MH 2626, Malaysia Airlines, to Penang (PEN), 09:15, Terminal 1 gate C12, Boarding');
    expect(flightRowName(flight, ms)).toBe('MH 2626, Malaysia Airlines, ke Pulau Pinang (PEN), 09:15, Terminal 1 pintu C12, Menaiki pesawat');
  });

  it('says how a moved time changed, and an arrival names its origin and belt', () => {
    const late = makeFlight({ digits: '2626', time: '09:15', remote: PEN, estimated: '2026-11-17T09:40:00+08:00', status: 'delayed' });
    expect(flightRowName(late, en)).toContain(', 09:15, delayed to 09:40, ');
    expect(flightRowName(late, ms)).toContain(', 09:15, lewat ke 09:40, ');
    const early = makeFlight({ digits: '1', time: '17:35', remote: PEN, direction: 'a', estimated: '2026-11-17T17:20:00+08:00', belt: '7', status: 'en-route' });
    expect(flightRowName(early, en)).toBe('MH 1, Malaysia Airlines, from Penang (PEN), 17:35, now 17:20, Terminal 1 belt 7, En route');
  });

  it('keeps a cancelled flight at its scheduled time, and says when no gate is assigned', () => {
    const cancelled = makeFlight({ time: '09:15', estimated: '2026-11-17T10:15:00+08:00', status: 'cancelled' });
    expect(flightRowName(cancelled, en)).toBe('MH 2610, Malaysia Airlines, to London (LHR), 09:15, Terminal 1, gate not yet assigned, Cancelled');
  });

  it('adds the day, the board airport in lists that span airports, and every codeshare', () => {
    const flight = makeFlight({ time: '01:10', gate: 'A4', codeshares: ['QR 8452', 'KL 4102'] });
    const name = flightRowName(flight, en, { day: 'Tomorrow', boardAirport: 'KLIA' });
    expect(name).toBe('MH 2610, Malaysia Airlines, to London (LHR), at KLIA, 01:10 tomorrow, Terminal 1 gate A4, Scheduled, and 2 codeshare flights: QR 8452, KL 4102');
    expect(flightRowName(flight, ms, { day: 'Esok' })).toContain(', 01:10 esok, ');
    expect(flightRowName(makeFlight({ codeshares: ['QR 5441'] }), ms)).toMatch(/, dan 1 penerbangan kongsi kod: QR 5441$/);
  });

  it('contains the city the link shows (WCAG 2.5.3)', () => {
    const flight = makeFlight({ remote: PEN });
    expect(flightRowName(flight, ms)).toContain('Pulau Pinang');
    expect(flightRowName(flight, en)).toContain('Penang');
  });
});

/** Round 14, spec 5.3 and F-T4: every demo airline has a plate (a mark or its name). */
describe('airline plates', () => {
  it('gives every demo airline a plate name, and MH, OD and CX the name plate', () => {
    for (const code of Object.keys(DEMO_AIRLINES)) {
      const mark = airlineMark(code);
      expect(mark.plateName, code).toBe(AIRLINE_PLATE_NAMES[code]);
      if (mark.image) {
        // Round 15: Emirates shows its name on the phone plate (NAME_ON_PHONE_PLATE).
        if (NAME_ON_PHONE_PLATE.has(code.toLowerCase())) expect(mark.image.fit.boardStacked, code).toBeNull();
        else expect(mark.image.fit.boardStacked, code).not.toBeNull();
        expect(mark.image.fit.boardWide, code).not.toBeNull();
      }
    }
    for (const code of ['MH', 'OD', 'CX']) expect(airlineMark(code).image, code).toBeUndefined();
  });
});
