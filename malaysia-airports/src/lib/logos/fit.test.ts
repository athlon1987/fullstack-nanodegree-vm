import { describe, expect, it } from 'vitest';
import { BOXES, fitAllBoxes, fitLogo, fitPercent, type LogoBox } from './fit';

const area = (size: { w: number; h: number } | null) => (size ? size.w * size.h : 0);

describe('fitLogo (spec 8.4)', () => {
  it('makes a compact mark 84 % of a board plate’s height (polish F1: 18.5 and 30 px) and 50 px in a tile', () => {
    for (const ratio of [0.75, 1, 1.45, 2.2]) {
      expect(fitLogo(ratio, BOXES.boardStacked)!.h, `${ratio}`).toBeCloseTo(0.84 * 22, 5);
      expect(fitLogo(ratio, BOXES.boardWide)!.h, `${ratio}`).toBeCloseTo(0.84 * 36, 5);
    }
    expect(fitLogo(1, BOXES.tile)!.h).toBeCloseTo(50, 5);
    expect(fitLogo(1, BOXES.tile)!.w).toBeCloseTo(50, 5);
  });

  it('tapers wider marks on the board plates by (2.2 / ratio)^0.45: JAL 54 × 14.6 and 89 × 23.9', () => {
    const phone = fitLogo(3.71, BOXES.boardStacked)!;
    expect(phone.h).toBeCloseTo(0.84 * 22 * (2.2 / 3.71) ** 0.45, 6);
    expect(Math.round(phone.w)).toBe(54);
    const wide = fitLogo(3.71, BOXES.boardWide)!;
    expect(Math.round(wide.w)).toBe(89);
    expect(wide.h).toBeCloseTo(23.9, 1);
  });

  it('lets a long wordmark reach the usable width of the board plates (90 %): Singapore Airlines 96 × 9.1 and 108 × 10.3', () => {
    const phone = fitLogo(10.52, BOXES.boardStacked)!;
    expect(Math.round(phone.w)).toBe(96);
    expect(phone.h).toBeCloseTo(9.1, 1);
    const wide = fitLogo(10.52, BOXES.boardWide)!;
    expect(wide.w).toBeCloseTo(0.9 * 120, 6);
    expect(wide.h).toBeCloseTo(108 / 10.52, 6);
    // Wider still: held at the usable width until the minimum height.
    expect(fitLogo(12.5, BOXES.boardStacked)!.w).toBeCloseTo(0.9 * 112, 6);
    expect(fitLogo(12.7, BOXES.boardStacked)).toBeNull();
    expect(fitLogo(12, BOXES.boardWide)!.h).toBeCloseTo(9, 6);
    expect(fitLogo(12.5, BOXES.boardWide)).toBeNull();
  });

  it('never makes a wider mark on a board plate narrower or taller than a less wide one', () => {
    for (const box of [BOXES.boardStacked, BOXES.boardWide]) {
      let previous = fitLogo(0.5, box)!;
      for (let ratio = 0.6; ratio <= 12; ratio += 0.1) {
        const size = fitLogo(ratio, box);
        if (!size) break;
        expect(size.w).toBeGreaterThanOrEqual(previous.w - 1e-9);
        expect(size.h).toBeLessThanOrEqual(previous.h + 1e-9);
        previous = size;
      }
    }
  });

  it('gives tile marks of moderate ratio the same area (equal optical weight)', () => {
    for (const box of [BOXES.tile, BOXES.outletPage] as LogoBox[]) {
      // The area of an unclamped 1:1 mark: a k × box-height square.
      const square = (box.k * box.h) ** 2;
      let unclamped = 0;
      for (const ratio of [0.75, 1.5, 2, 3, 4, 6]) {
        const size = fitLogo(ratio, box)!;
        // Unless a clamp applies, the area is exactly the square's.
        if (size.h > box.minH && size.w < box.maxW * box.w - 1e-9 && size.h < box.maxH * box.h - 1e-9) {
          expect(area(size)).toBeCloseTo(square, 5);
          unclamped += 1;
        }
      }
      expect(unclamped, 'some ratios are sized by area alone').toBeGreaterThan(0);
    }
  });

  it('never exceeds the usable width or height of the box and keeps the ratio', () => {
    for (const box of Object.values(BOXES) as LogoBox[]) {
      for (let ratio = 0.5; ratio <= 25; ratio += 0.25) {
        const size = fitLogo(ratio, box);
        if (!size) continue;
        expect(size.w).toBeLessThanOrEqual(box.maxW * box.w + 1e-9);
        expect(size.h).toBeLessThanOrEqual(box.maxH * box.h + 1e-9);
        expect(size.h).toBeGreaterThanOrEqual(box.minH - 1e-9);
        expect(size.w / size.h).toBeCloseTo(ratio, 6);
      }
    }
  });

  it('returns null for wordmarks wider than about 10.8:1 in a tile, so they use the typographic plate', () => {
    expect(fitLogo(10.5, BOXES.tile)).not.toBeNull();
    expect(fitLogo(10.8, BOXES.tile)).not.toBeNull();
    expect(fitLogo(11, BOXES.tile)).toBeNull();
    expect(fitLogo(13.8, BOXES.tile)).toBeNull(); // Ralph Lauren
    expect(fitLogo(15, BOXES.tile)).toBeNull(); // Charles & Keith
    expect(fitLogo(20, BOXES.tile)).toBeNull(); // The Coffee Bean & Tea Leaf
  });

  it('caps tall marks by the box height', () => {
    const box: LogoBox = BOXES.tile;
    const tall = fitLogo(0.5, box)!;
    expect(tall.h).toBeCloseTo(box.maxH * box.h, 6);
    expect(tall.w).toBeCloseTo(25, 6);
  });

  it('rejects nonsense ratios', () => {
    expect(fitLogo(0, BOXES.tile)).toBeNull();
    expect(fitLogo(-2, BOXES.tile)).toBeNull();
    expect(fitLogo(Number.NaN, BOXES.tile)).toBeNull();
    expect(fitLogo(Number.POSITIVE_INFINITY, BOXES.tile)).toBeNull();
  });
});

describe('fitPercent and fitAllBoxes', () => {
  it('expresses a fit as percentages of the box, to a tenth', () => {
    expect(fitPercent(1, BOXES.tile)).toEqual({ width: 33.3, height: 50 });
    expect(fitPercent(1, BOXES.boardStacked)).toEqual({ width: 16.5, height: 84 });
    expect(fitPercent(10.52, BOXES.boardWide)).toEqual({ width: 90, height: 28.5 });
    expect(fitPercent(20, BOXES.tile)).toBeNull();
  });

  it('covers every box', () => {
    const all = fitAllBoxes(3);
    expect(Object.keys(all).sort()).toEqual(Object.keys(BOXES).sort());
    for (const value of Object.values(all)) expect(value).not.toBeNull();
  });
});
