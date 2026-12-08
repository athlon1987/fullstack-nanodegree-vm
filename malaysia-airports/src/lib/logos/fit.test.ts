import { describe, expect, it } from 'vitest';
import { BOXES, fitAllBoxes, fitLogo, fitPercent, type LogoBox } from './fit';

const area = (size: { w: number; h: number } | null) => (size ? size.w * size.h : 0);

describe('fitLogo (spec 8.4)', () => {
  it('makes a 1:1 disc fill the usable height of the board plates (18 and 28 px) and 50 px in a tile', () => {
    expect(fitLogo(1, BOXES.boardStacked)!.h).toBeCloseTo(0.82 * 22, 5);
    expect(fitLogo(1, BOXES.boardWide)!.h).toBeCloseTo(0.78 * 36, 5);
    expect(fitLogo(1, BOXES.tile)!.h).toBeCloseTo(50, 5);
    expect(fitLogo(1, BOXES.tile)!.w).toBeCloseTo(50, 5);
  });

  it("sizes Singapore Airlines' 9.8:1 wordmark 79 × 8 on the phone board and 107 × 11 wide", () => {
    const phone = fitLogo(9.8, BOXES.boardStacked)!;
    expect(phone.h).toBeCloseTo(8.08, 2);
    expect(Math.round(phone.w)).toBe(79);
    const wide = fitLogo(9.8, BOXES.boardWide)!;
    expect(wide.h).toBeCloseTo(10.92, 2);
    expect(Math.round(wide.w)).toBe(107);
  });

  it('holds a very wide wordmark at the minimum height, then at the usable width', () => {
    const phone = fitLogo(12, BOXES.boardStacked)!;
    expect(phone.h).toBe(8);
    expect(phone.w).toBe(96);
    const wide = fitLogo(12, BOXES.boardWide)!;
    expect(wide.w).toBeCloseTo(108, 6);
    expect(wide.h).toBeCloseTo(9, 6);
    expect(fitLogo(12.5, BOXES.boardWide)).toBeNull();
  });

  it('gives marks of moderate ratio the same area (equal optical weight)', () => {
    for (const box of Object.values(BOXES)) {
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
    for (const box of Object.values(BOXES)) {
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
    expect(fitPercent(9.8, BOXES.boardStacked)).toEqual({ width: 70.7, height: 36.7 });
    expect(fitPercent(20, BOXES.tile)).toBeNull();
  });

  it('covers every box', () => {
    const all = fitAllBoxes(3);
    expect(Object.keys(all).sort()).toEqual(Object.keys(BOXES).sort());
    for (const value of Object.values(all)) expect(value).not.toBeNull();
  });
});
