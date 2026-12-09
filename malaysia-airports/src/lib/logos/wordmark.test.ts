import { describe, expect, it } from 'vitest';
import { getAirportContent } from '@/content';
import { directoryEntries } from '@/components/commerce/commerce-view.server';
import { WORDMARK, WORDMARK_LINE, wordmarkLines, wordmarkParts, wordmarkStep } from './wordmark';

/**
 * The typographic plate's wordmark (round 14 polish F1): one size for every name, one step down
 * only for very long names, never more than three lines, never a word wider than a line.
 */

const kul = getAirportContent('kul')!;
const { places, outlets } = directoryEntries(kul);
/** Every name the KLIA directory shows (its tiles and the curated outlets' pages), in both languages. */
const NAMES = [...new Set([...places.flatMap((place) => [place.name.en, place.name.ms]), ...outlets.map((outlet) => outlet.name)].filter((name): name is string => Boolean(name)))];

describe('wordmarkParts', () => {
  it('sets a listing lot code apart from the name, and leaves other brackets alone', () => {
    expect(wordmarkParts('Hard Rock Cafe (SAT-M-A16)')).toEqual({ mark: 'Hard Rock Cafe', code: 'SAT-M-A16' });
    expect(wordmarkParts('Heinemann Duty Free (S5-1a-01a)')).toEqual({ mark: 'Heinemann Duty Free', code: 'S5-1a-01a' });
    expect(wordmarkParts('WHSmith (S6-2-A08)')).toEqual({ mark: 'WHSmith', code: 'S6-2-A08' });
    expect(wordmarkParts('A&W')).toEqual({ mark: 'A&W' });
    expect(wordmarkParts('Kopi (Original)')).toEqual({ mark: 'Kopi (Original)' });
  });
});

describe('wordmarkStep', () => {
  it('fits every directory name in three lines at its size, no word wider than a line', () => {
    expect(NAMES.length).toBeGreaterThan(150);
    const small: string[] = [];
    for (const name of NAMES) {
      const step = wordmarkStep(name);
      const { mark } = wordmarkParts(name);
      const size = step === 'base' ? WORDMARK.base : WORDMARK.small;
      expect(wordmarkLines(mark, size, WORDMARK_LINE), `${name} at ${size} px`).toBeLessThanOrEqual(WORDMARK.lines);
      if (step === 'small') small.push(name);
    }
    // Very long names only (recorded in docs/qa/fixes/round14-polish.md, F1).
    console.info(`wordmark: ${small.length} of ${NAMES.length} names one size down: ${small.join(' | ')}`);
    expect(small.length).toBeLessThanOrEqual(4);
    expect(small).toContain('Dimensi Beauty Perfumes & Cosmetics');
  });

  it('steps down exactly the names that do not fit at the base size', () => {
    for (const name of NAMES) {
      const fits = wordmarkLines(wordmarkParts(name).mark, WORDMARK.base, WORDMARK_LINE) <= WORDMARK.lines;
      expect(wordmarkStep(name), name).toBe(fits ? 'base' : 'small');
    }
    // A word wider than the line (13 letters at 17 px in a 112 px line) cannot be set whole.
    expect(wordmarkLines('Confectionery', WORDMARK.base, WORDMARK_LINE)).toBe(Number.POSITIVE_INFINITY);
    expect(wordmarkStep('Chocolate & Confectionery')).toBe('small');
    expect(wordmarkStep('A&W')).toBe('base');
  });

  it('measures the narrowest plate: a 138 px tile less 8 px a side, 92 % of it', () => {
    expect(WORDMARK_LINE).toBeCloseTo((138 - 16) * 0.92, 6);
  });
});
