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
  /**
   * `area` (the default, spec 8.4): every mark gets the same area, then the clamps below.
   * `plate` (the board plates, round 14 polish F1): a compact mark (up to `compact`:1, a disc or a
   * square) is `maxH` of the plate's height; a wider mark is shorter by `(compact / ratio) ^ taper`,
   * so its width grows almost as fast as its ratio and a long wordmark reaches the plate's usable
   * width (`maxW`), where it stops. `k` is not used.
   */
  mode?: 'area' | 'plate';
  /** `plate` mode: the widest ratio still sized as a compact mark. */
  compact?: number;
  /** `plate` mode: how fast a wider mark gets shorter (0: never, 0.5: equal area). */
  taper?: number;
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
 * (docs/qa/fixes/round14-b.md, B0, and round14-polish.md, F1).
 *
 * - `boardStacked`: the white plate on a phone board row, 7rem × 1.375rem.
 * - `boardWide`: the white plate on a wide board row, 7.5rem × 2.25rem.
 *   Both plates use the `plate` rule (polish F1, the lead's: compact marks at 80 to 85 % of the
 *   plate's height, wide wordmarks across its width, so every row's mark reads at the same size): a
 *   mark up to 2.2:1 is 84 % of the plate's height (a disc 18.5 px on the phone plate, 30 px on the
 *   wide one); a wider one is shorter by (2.2 / ratio)^0.45, so JAL (3.7:1) is 54 × 14.6 and
 *   89 × 23.9 and Singapore Airlines (10.5:1) 96 × 9.1 and 108 × 10.3 (the usable width, 90 %).
 *   The area rule of B0 (`k` 1.15 and 0.95) left a disc at 16 to 18 px on the phone plate beside
 *   wordmarks that filled it.
 * - `tile`: the directory tile's 3:2 plate at its minimum width (10.5rem → about 150 px at 320 px).
 *   Tuned by eye in B5 (`k` 0.42 → 0.5) once the first shop marks were built: at 0.42 a 1:1 mark
 *   (Burger King, McDonald's) was 42 px in a 100 px plate and a 3:1 wordmark (KFC) 24 px tall, both
 *   reading small beside the typographic plates' 17 px names; now a disc is half the plate's height
 *   (its `maxH`), KFC 89 × 28 and Subway 108 × 22 (its usable width).
 * - `outletPage`: the 3:2 plate at the top of a curated outlet's page (20rem wide from `md`).
 */
export const BOXES = {
  boardStacked: { mode: 'plate', w: 112, h: 22, k: 1, maxW: 0.9, maxH: 0.84, minH: 8, compact: 2.2, taper: 0.45 },
  boardWide: { mode: 'plate', w: 120, h: 36, k: 1, maxW: 0.9, maxH: 0.84, minH: 9, compact: 2.2, taper: 0.45 },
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
  if (box.mode === 'plate') {
    // Compact marks fill maxH of the plate's height; wider ones taper, up to the usable width.
    const compact = box.compact ?? 2.2;
    const h0 = maxH * bh * (ratio > compact ? (compact / ratio) ** (box.taper ?? 0.5) : 1);
    const w = Math.min(maxW * bw, h0 * ratio);
    const h = w / ratio;
    return h < minH - 1e-9 ? null : { w, h };
  }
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
