import { describe, expect, it } from 'vitest';
import { addressPieces } from './address-text';
import { noBreak } from './no-break';

describe('addressPieces (polish X3)', () => {
  it('breaks after @ and /, and before a dot, but keeps the ending whole', () => {
    expect(addressPieces('info@malaysiaairports.com.my')).toEqual(['info@', 'malaysiaairports', '.com.my']);
    expect(addressPieces('care.malaysiaairports.com.my/chat')).toEqual(['care', '.malaysiaairports', '.com.my/', 'chat']);
    expect(addressPieces('aduan@malaysiaairports.com.my')).toEqual(['aduan@', 'malaysiaairports', '.com.my']);
    expect(addressPieces('www.example.com/a/b')).toEqual(['www', '.example', '.com/', 'a/', 'b']);
    expect(addressPieces('MYairports')).toEqual(['MYairports']);
  });

  it('loses no character', () => {
    for (const value of ['info@malaysiaairports.com.my', 'care.malaysiaairports.com.my/chat', 'a.b.c', '@x/']) expect(addressPieces(value).join('')).toBe(value);
  });
});

describe('noBreak', () => {
  it('joins a date with no-break spaces', () => {
    expect(noBreak('26 February 2025')).toBe('26 February 2025');
    expect(noBreak('5 Dec 2026')).not.toContain(' ');
  });
});
