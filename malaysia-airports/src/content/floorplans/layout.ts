/**
 * Polish 0 (critique round 11-0, blocker 2): where the floor plans put a published place inside its
 * published area. Malaysia Airports publishes an area (and often a lot number) for each place, never a
 * position, so a place is drawn on an evenly spaced grid centred in its area, at least `margin` (48)
 * map units from the walls, never from a corner; an area with five places or fewer has them on its
 * centre line, as one labelled row. Points already drawn in the area (gates, checkpoints, places near
 * a published landmark) are kept clear.
 *
 * Used when a plan is built (`candidates.ts`) and, once, by the script that rewrote the coordinates
 * of `kul-t1.ts` and `kul-t2.ts` (see docs/qa/fixes/round11.md, "Polish 0").
 */

export type LayoutShape =
  | { type: 'rect'; x: number; y: number; width: number; height: number }
  | { type: 'polygon'; points: readonly (readonly [number, number])[] };

export interface LayoutPoint {
  x: number;
  y: number;
}

/** At most this many places in an area are drawn as one row on its centre line. */
export const ROW_LIMIT = 5;
/** Room kept between a place and the area's walls, in map units. */
export const LAYOUT_MARGIN = 48;
/** Grid cells are this much wider than tall: names are written beside the markers. */
const CELL_RATIO = 2.4;
/** The widest gap between two places in a row. */
const ROW_GAP = 210;
/** Distance kept from a point already drawn in the area. */
const CLEAR = 30;

function bounds(shape: LayoutShape): { minX: number; minY: number; maxX: number; maxY: number } {
  if (shape.type === 'rect') return { minX: shape.x, minY: shape.y, maxX: shape.x + shape.width, maxY: shape.y + shape.height };
  const xs = shape.points.map(([x]) => x);
  const ys = shape.points.map(([, y]) => y);
  return { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys) };
}

/** Whether a point lies inside the shape and at least `margin` from every wall. */
export function insideWithMargin(shape: LayoutShape, point: LayoutPoint, margin: number): boolean {
  if (shape.type === 'rect') {
    return point.x >= shape.x + margin - 1e-6 && point.x <= shape.x + shape.width - margin + 1e-6 && point.y >= shape.y + margin - 1e-6 && point.y <= shape.y + shape.height - margin + 1e-6;
  }
  const pts = shape.points;
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > point.y !== yj > point.y && point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  if (!inside) return false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [ax, ay] = pts[j];
    const [bx, by] = pts[i];
    const length = Math.hypot(bx - ax, by - ay) || 1;
    const t = Math.max(0, Math.min(1, ((point.x - ax) * (bx - ax) + (point.y - ay) * (by - ay)) / (length * length)));
    if (Math.hypot(point.x - (ax + t * (bx - ax)), point.y - (ay + t * (by - ay))) < margin - 1e-6) return false;
  }
  return true;
}

/** The middle of the area: the centre of its box (the zones are symmetric). */
function centre(shape: LayoutShape): LayoutPoint {
  const box = bounds(shape);
  return { x: (box.minX + box.maxX) / 2, y: (box.minY + box.maxY) / 2 };
}

const clear = (point: LayoutPoint, fixed: readonly LayoutPoint[], distance = CLEAR) => fixed.every((other) => Math.hypot(other.x - point.x, other.y - point.y) >= distance);

/** One row of `count` places on the area's centre line (or the nearest free line), evenly spaced. */
function row(shape: LayoutShape, count: number, fixed: readonly LayoutPoint[]): LayoutPoint[] | undefined {
  const box = bounds(shape);
  const mid = centre(shape);
  for (const margin of [LAYOUT_MARGIN, 32, 16]) {
    for (const shift of [0, 44, -44, 88, -88, 132, -132]) {
      const y = mid.y + shift;
      // The free stretch of this line inside the margins.
      let low = Infinity;
      let high = -Infinity;
      for (let x = box.minX; x <= box.maxX; x += 2) {
        if (!insideWithMargin(shape, { x, y }, margin)) continue;
        low = Math.min(low, x);
        high = Math.max(high, x);
      }
      if (low > high) continue;
      const span = count > 1 ? Math.min(high - low, (count - 1) * ROW_GAP) : 0;
      const points = Array.from({ length: count }, (_, index) => ({ x: Math.round(count > 1 ? mid.x - span / 2 + (index * span) / (count - 1) : mid.x), y: Math.round(y) }));
      if (count > 1 && span / (count - 1) < 24) continue;
      if (points.every((point) => insideWithMargin(shape, point, margin) && clear(point, fixed))) return points;
    }
  }
  return undefined;
}

/** An evenly spaced grid centred in the area, as widely spaced as `count` places allow. */
function grid(shape: LayoutShape, count: number, fixed: readonly LayoutPoint[]): LayoutPoint[] {
  const box = bounds(shape);
  const mid = centre(shape);
  for (const margin of [LAYOUT_MARGIN, 36, 24, 12]) {
    for (let sy = 80; sy >= 20; sy -= 1) {
      const sx = Math.max(sy * CELL_RATIO, 24);
      const cols = Math.floor((box.maxX - box.minX) / sx) + 1;
      const rows = Math.floor((box.maxY - box.minY) / sy) + 1;
      const cells: LayoutPoint[] = [];
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const point = { x: Math.round(mid.x + (i - (cols - 1) / 2) * sx), y: Math.round(mid.y + (j - (rows - 1) / 2) * sy) };
          if (insideWithMargin(shape, point, margin) && clear(point, fixed)) cells.push(point);
        }
      }
      if (cells.length < count) continue;
      // The `count` cells nearest the middle, so a part-filled grid stays centred; then in reading order.
      const chosen = [...cells]
        .sort((a, b) => ((a.x - mid.x) / sx) ** 2 + ((a.y - mid.y) / sy) ** 2 - (((b.x - mid.x) / sx) ** 2 + ((b.y - mid.y) / sy) ** 2) || a.y - b.y || a.x - b.x)
        .slice(0, count)
        .sort((a, b) => a.y - b.y || a.x - b.x);
      return chosen;
    }
  }
  throw new Error(`No room for ${count} places`);
}

/**
 * Positions for `count` places in one area, in reading order (left to right, top to bottom), clear
 * of the points already drawn there. Five or fewer are one row on the centre line.
 */
export function layoutArea(shape: LayoutShape, count: number, fixed: readonly LayoutPoint[] = []): LayoutPoint[] {
  if (count === 0) return [];
  if (count <= ROW_LIMIT) {
    const line = row(shape, count, fixed);
    if (line) return line;
  }
  return grid(shape, count, fixed);
}

/**
 * Where a place published as "near <landmark>" goes when the landmark is itself a drawn place: the
 * free spot nearest the landmark place (36 to 54 units away, at least 22 from every other point).
 */
export function besideAnchor(anchor: LayoutPoint, others: readonly LayoutPoint[], shape: LayoutShape): LayoutPoint {
  const offsets: [number, number][] = [];
  for (const distance of [36, 42, 48, 54]) {
    for (let step = 0; step < 16; step++) {
      const angle = Math.PI / 2 + (step * Math.PI) / 8;
      offsets.push([Math.round(Math.cos(angle) * distance), Math.round(Math.sin(angle) * distance)]);
    }
  }
  for (const [dx, dy] of offsets) {
    const point = { x: anchor.x + dx, y: anchor.y + dy };
    if (insideWithMargin(shape, point, 16) && clear(point, others, 22)) return point;
  }
  return { x: anchor.x, y: anchor.y + 30 };
}
