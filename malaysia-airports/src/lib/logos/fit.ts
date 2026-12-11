/**
 * Optical sizing of logos (round 14, spec 8.4, requirement L-4).
 *
 * Logos come in every shape, from a 1:1 disc (AirAsia, illy) to a 20:1 wordmark (The Coffee Bean &
 * Tea Leaf). Fitting each to the same width or the same height makes discs huge and wordmarks
 * hairlines. `fitLogo` gives every mark the same *area* instead: a 1:1 mark is a `k × box height`
 * square and a mark of aspect `r` is that square stretched to `√r` wide and `1 / √r` tall. Wide
 * wordmarks are then held at a legible minimum height, up to the box's usable width; a mark that
 * still cannot reach the minimum height returns `null`, and the caller shows the typographic plate
 * (the name in the site font) in the same box.
 *
 * Every box keeps its proportions (the board plates are fixed in rem, the tile and outlet plates
 * are 3:2), so a fit is computed once at the box's reference size and rendered as a percentage of
 * the box's width (`fitPercent`), with the height following the image's own ratio.
 *
 * Pure and dependency-free: safe in Server and Client Components and in unit tests.
 */

/** A logo box: its reference size in CSS px and the sizing constants (spec 8.4). */
export interface LogoBox {
  /** Reference width of the box (px). */
  w: number;
  /** Reference height of the box (px). */
  h: number;
  /** A 1:1 mark is a square of side `k × h`. */
  k: number;
  /** The mark is never wider than `maxW × w`. */
  maxW: number;
  /** The mark is never taller than `maxH × h`. */
  maxH: number;
  /** A wide wordmark is never shorter than this (px); below it the box shows the typographic plate. */
  minH: number;
}

/**
 * The four boxes a logo appears in (spec 8.4), tuned by eye on the round-14 contact sheet
 * (docs/qa/fixes/round14-b.md, B0). The board plates' `k` is higher than the spec's starting values
 * (0.8 and 0.7): at those, a 3:1 mark (Qatar Airways) was 10 px tall on the phone plate and 15 px on
 * the wide one, its name unreadable and the plate looking half empty beside the typographic plates.
 * At 1.15 and 0.95 a 1:1 disc reaches the plate's usable height (18 and 28 px), a 3:1 mark is
 * 15 and 20 px tall, and the widest airline wordmarks still stop at 90 % of the plate.
 *
 *
 * Round 15 (owner: "AirAsia looks undersized"): a 1:1 disc cannot grow past the plate's usable
 * height, so at 1.15 and 0.95 every wider mark carried about twice a disc's area (640 and 1,170 px²
 * against 325 and 788). `k` is now 0.97 and 0.86, the geometric mean of the old `k` and `maxH`:
 * wider marks carry 455 and 959 px², closer to the disc, while a 3:1 mark (Qatar Airways) stays
 * above 12 px tall on the phone plate and 18 px on the wide one.
 *
 * - `boardStacked`: the white plate on a phone board row, 7rem × 1.375rem (2 px inner padding).
 * - `boardWide`: the white plate on a wide board row, 7.5rem × 2.25rem.
 * - `tile`: the directory tile's 3:2 plate at its minimum width (10.5rem → about 150 px at 320 px).
 *   Tuned by eye in B5 (`k` 0.42 → 0.5) once the first shop marks were built: at 0.42 a 1:1 mark
 *   (Burger King, McDonald's) was 42 px in a 100 px plate and a 3:1 wordmark (KFC) 24 px tall, both
 *   reading small beside the typographic plates' 17 px names; now a disc is half the plate's height
 *   (its `maxH`), KFC 89 × 28 and Subway 108 × 22 (its usable width).
 * - `outletPage`: the 3:2 plate at the top of a curated outlet's page (20rem wide from `md`).
 */
export const BOXES = {
  boardStacked: { w: 112, h: 22, k: 0.97, maxW: 0.92, maxH: 0.82, minH: 8 },
  boardWide: { w: 120, h: 36, k: 0.86, maxW: 0.9, maxH: 0.78, minH: 9 },
  tile: { w: 150, h: 100, k: 0.5, maxW: 0.72, maxH: 0.5, minH: 10 },
  outletPage: { w: 320, h: 213, k: 0.42, maxW: 0.72, maxH: 0.5, minH: 14 },
} as const satisfies Record<string, LogoBox>;

export type LogoBoxName = keyof typeof BOXES;

export const LOGO_BOX_NAMES = Object.keys(BOXES) as LogoBoxName[];

/** A mark's size in px at the box's reference size. */
export interface LogoSize {
  w: number;
  h: number;
}

/**
 * Size a mark of aspect `ratio` (width / height) inside a box so a 1:1 disc and a 10:1 wordmark
 * look equally heavy. Returns `null` when the mark cannot be shown at the box's minimum height
 * (the caller then uses the typographic plate in the same box).
 */
export function fitLogo(ratio: number, box: LogoBox): LogoSize | null {
  if (!(ratio > 0) || !Number.isFinite(ratio)) return null;
  const { w: bw, h: bh, k, maxW, maxH, minH } = box;
  const side = k * bh; // a 1:1 mark is a k × box-height square (equal area)
  let w = side * Math.sqrt(ratio);
  let h = side / Math.sqrt(ratio);
  if (h < minH) {
    // Wide wordmarks are kept legible …
    h = minH;
    w = h * ratio;
  }
  if (w > maxW * bw) {
    // … up to the box's usable width.
    w = maxW * bw;
    h = w / ratio;
  }
  if (h > maxH * bh) {
    h = maxH * bh;
    w = h * ratio;
  }
  // A hair of tolerance so a mark that lands exactly on the minimum is not lost to rounding.
  return h < minH - 1e-9 ? null : { w, h };
}

/** A fit as percentages of the box (width of the box's width, height of the box's height), to 0.1. */
export interface LogoPercent {
  width: number;
  height: number;
}

const tenth = (value: number) => Math.round(value * 10) / 10;

/** `fitLogo` as percentages of the box, for `style={{ width: `${width}%` }}` with the height auto. */
export function fitPercent(ratio: number, box: LogoBox): LogoPercent | null {
  const size = fitLogo(ratio, box);
  if (!size) return null;
  return { width: tenth((size.w / box.w) * 100), height: tenth((size.h / box.h) * 100) };
}

/** `fitPercent` for every box at once, keyed by box name (`null` where the mark does not fit). */
export function fitAllBoxes(ratio: number): Record<LogoBoxName, LogoPercent | null> {
  return Object.fromEntries(LOGO_BOX_NAMES.map((name) => [name, fitPercent(ratio, BOXES[name])])) as Record<LogoBoxName, LogoPercent | null>;
}
