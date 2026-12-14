import { describe, expect, it } from 'vitest';
import { carriesFlightNumber, flightNumberKey, parseFlightNumber } from './flight-number';

describe('flight number queries (V5-03)', () => {
  it('reads a complete flight number, with or without a space and leading zeros', () => {
    expect(parseFlightNumber('MH 1')).toMatchObject({ airline: 'MH', digits: '1', key: 'MH1', display: 'MH 1' });
    expect(parseFlightNumber('mh1773')).toMatchObject({ key: 'MH1773', display: 'MH 1773' });
    expect(parseFlightNumber(' AK 06336 ')).toMatchObject({ key: 'AK6336' });
    expect(parseFlightNumber('OD2')).toMatchObject({ key: 'OD2' });
    expect(parseFlightNumber('9W 12')).toMatchObject({ key: '9W12' });
  });

  it('is not a flight number when it is a route, a city, a code alone or too long', () => {
    for (const query of ['KUL-PEN', 'Penang', 'MH', 'KUL', '2312', 'MH 12345', 'prayer room', 'MH 1 MH 2']) expect(parseFlightNumber(query)).toBeNull();
  });

  it('compares stored and printed numbers, codeshares included', () => {
    expect(flightNumberKey('MH2610')).toBe('MH2610');
    expect(flightNumberKey('QR 5441')).toBe('QR5441');
    const asked = parseFlightNumber('MH 1')!;
    expect(carriesFlightNumber({ number: 'MH1773' }, asked)).toBe(false);
    expect(carriesFlightNumber({ number: 'MH185' }, asked)).toBe(false);
    expect(carriesFlightNumber({ number: 'MH1' }, asked)).toBe(true);
    expect(carriesFlightNumber({ number: 'QR8461', codeshares: ['MH 1'] }, asked)).toBe(true);
  });
});
