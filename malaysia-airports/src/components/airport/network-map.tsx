import type { CSSProperties, ReactNode } from 'react';
import { AIRPORTS, CLASSIFICATION_LABELS, localizeAirport } from '@/content/airports';
import type { Airport, Lang } from '@/content/types';
import { pick } from '@/content/values';
import { LocaleLink } from '@/components/common/locale-link';
import { cn } from '@/lib/cn';

/**
 * The network map in two panels (Peninsular Malaysia; Sabah, Sarawak and Labuan) at one shared
 * scale, with every airport plotted from the registry coordinates.
 *
 * Round 10 (client request 1, docs/qa/fixes/round10-brand-map.md): the coastlines are Natural
 * Earth 1:10m (public domain), with Malaysia's islands, so every island airport stands on real
 * land, and the neighbouring land drawn faintly for context. They are precomputed by
 * `scripts/art/build-network-map.mjs` into the static file `network-map-coast.svg`, which the
 * server-only `NetworkMapBackdrop` (passed in as `backdrops`) points `<use>` elements at: neither
 * the browser bundle nor the page's HTML holds the coastlines, only the markers, labels and the
 * hub lines below.
 *
 * Registry positions are rounded (`coordinates.approximate`): the caption must say so wherever
 * the map is shown. With `lang`, every marker carries a `<title>` (its name and kind, a pointer
 * tooltip). With `linkMarkers` (the airports directory), a pointer layer over each drawing makes
 * every marker a link to its airport that shows its code and name on hover; it is hidden from
 * assistive technology and out of the tab order, because the directory beside the map is the
 * accessible control with the same links (WCAG 2.5.8's equivalent-control exception).
 *
 * Polish 1 (critique round 10, blockers 1 and 2): a STOLport diamond is a path with no
 * `transform` attribute (a CSS `transform-origin` also re-centres an SVG transform attribute, so
 * the marker pop moved every rotated square to twice its coordinates), and the hub lines scale
 * with the drawing (no `non-scaling-stroke`, whose screen-pixel dashes left `pathLength="1"` lines
 * at 1/scale of their length); their width comes from the panel's width band (`--nm-px`).
 *
 * Motion (round 10, docs/qa/fixes/round10-motion.md; static without it, and only where motion is
 * allowed): the root is a `reveal-scope`, so once the map scrolls into view the markers pop in
 * (hub first, then by kind, west to east by `--marker-i`; labels never fade) and the hub lines
 * draw out of KUL. The hooks:
 * - `.network-route` paths, KUL to each other international airport, with `pathLength="1"`, so
 *   `stroke-dasharray: 1; stroke-dashoffset: 1 -> 0` draws them from KUL outwards. A route to
 *   Borneo is cut at the edge of each panel: `data-leg="out"` in the peninsular panel, then
 *   `data-leg="in"` in the Borneo panel. `--route-index` (0 to 3) is there for a stagger.
 * - `.network-hub-ring`: the two rings around KUL, for a slow pulse.
 * - `.network-marker` groups, `data-kind` = hub, international, domestic or stolport.
 */

/** Drawing units per degree: both panels share it, so distances compare across them. */
export const SCALE = 46;

export type PanelId = 'peninsular' | 'borneo';

interface Panel {
  id: PanelId;
  /** West, east, south and north edges in degrees (the same in scripts/art/build-network-map.mjs). */
  west: number;
  east: number;
  south: number;
  north: number;
}

/** Both panels span the same latitudes, so side by side their routes meet across the gap. */
export const PANELS: readonly Panel[] = [
  { id: 'peninsular', west: 99.2, east: 104.8, south: 0.6, north: 7.5 },
  { id: 'borneo', west: 109.2, east: 119.7, south: 0.6, north: 7.5 },
];

/** The hub: the lines start here. */
const HUB = 'kul';
/** Drawing units between the panels when the routes are laid out (about the gap on a desktop). */
const ROUTE_GAP = 48;

const x = (panel: Panel, lon: number): number => Math.round((lon - panel.west) * SCALE * 10) / 10;
const y = (panel: Panel, lat: number): number => Math.round((panel.north - lat) * SCALE * 10) / 10;

function panelOf(airport: Airport): Panel {
  return airport.region === 'peninsular' ? PANELS[0] : PANELS[1];
}

const panelWidth = (panel: Panel): number => Math.round((panel.east - panel.west) * SCALE * 10) / 10;
const panelHeight = (panel: Panel): number => Math.round((panel.north - panel.south) * SCALE * 10) / 10;

/* ------------------------------------------------------------------------------------------ */
/* Width bands (round 11)                                                                     */

/**
 * Round 11 (docs/qa/fixes/round11.md, "Map and network pages"): the drawing's text is sized by the
 * width band of its panel. Each panel's frame is a size container (`.network-frame` in
 * globals.css); in the band whose lower edge is `b` px, codes are 10 px and gateway labels 12 px
 * on screen at that edge (and under 12.5 and 15 px at its upper edge, where the next band takes
 * over), so they are 10 W / b and 12 W / b drawing units, W the panel's width in drawing units.
 * Every label and code below is placed and checked at every band its panel is drawn at, which
 * shows each domestic and STOLport code wherever it has room at that size: on the directory, the
 * network pages and the home alike, and on a phone as on a desktop.
 */
export const BANDS = [128, 160, 200, 250, 312, 390, 488, 610, 762, 952] as const;
/**
 * The smallest band each panel is drawn at: the peninsula is never under 136 px wide (`minmax(8.5rem,
 * 50%)` on a phone) and Borneo never under 200 px (a 320 px phone).
 */
const MIN_BAND: Readonly<Record<PanelId, number>> = { peninsular: 128, borneo: 200 };
/** The bands a panel is drawn at. */
export const bandsOf = (panel: Panel): number[] => BANDS.filter((band) => band >= MIN_BAND[panel.id]);
export const codeSizeAt = (panel: Panel, band: number): number => (10 * panelWidth(panel)) / band;
export const labelSizeAt = (panel: Panel, band: number): number => (12 * panelWidth(panel)) / band;

/**
 * Round 11: on a small panel the domestic and STOLport markers grow by 0.85 W / b, never below their
 * drawn size (`--nm-grow` in globals.css), so on a phone they are about 9 and 6 px across instead of
 * 5 and 4. Their codes move out with them. The hub and the gateways keep their size.
 */
export const GROW = 0.85;
export function growAt(airport: Airport, band: number): number {
  const kind = markerKind(airport);
  return kind === 'domestic' || kind === 'stolport' ? Math.max(1, (GROW * panelWidth(panelOf(airport))) / band) : 1;
}

type Box = readonly [number, number, number, number];
export type TextAnchor = 'start' | 'middle' | 'end';
/** Which edge of a text's capitals is at its origin: `top` hangs from it, `bottom` stands on it, `middle` is centred on it. */
export type TextEdge = 'top' | 'middle' | 'bottom';
/** The point a label or code is scaled about (`transform-origin`), so it grows away from its marker. */
export interface TextOrigin {
  x: number;
  y: number;
  anchor: TextAnchor;
  edge: TextEdge;
}

/** The box of `text` at `size` drawing units from its origin: left, top, right, bottom (capitals and the halo). */
export function textBox(at: TextOrigin, text: string, size: number): Box {
  const width = text.length * size * 0.62 + 2;
  const left = at.anchor === 'start' ? at.x : at.anchor === 'end' ? at.x - width : at.x - width / 2;
  const top = at.edge === 'top' ? at.y : at.edge === 'bottom' ? at.y - 0.9 * size : at.y - 0.45 * size;
  return [left, top - 0.6, left + width, top + 0.9 * size + 0.6];
}

/** The baseline of a text set at 13 units (`.network-label`, `.network-code`) whose capitals sit at its origin as `edge` says. */
const baselineOf = (at: TextOrigin): number => Math.round((at.y + (at.edge === 'top' ? 10.1 : at.edge === 'middle' ? 4.3 : -1.6)) * 10) / 10;

const overlaps = (a: Box, b: Box): boolean => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const hitsCircle = (box: Box, cx: number, cy: number, r: number): boolean =>
  Math.hypot(cx - Math.min(Math.max(cx, box[0]), box[2]), cy - Math.min(Math.max(cy, box[1]), box[3])) < r;
const insidePanel = (box: Box, width: number, height: number): boolean => box[0] >= 1 && box[1] >= 1 && box[2] <= width - 1 && box[3] <= height - 1;

/* ------------------------------------------------------------------------------------------ */
/* Gateway labels                                                                             */

/** Label type size in drawing units at 1:1, for the round 5 checks (`labelWidth`). */
const LABEL_SIZE = 11;
/** Gap between a marker's centre and its label. */
const LABEL_GAP = 9;
/** Labels drawn to the right of their marker by preference; the rest go to the left. */
const LABEL_RIGHT = new Set(['kch']);
/**
 * Where a label's capitals sit against its marker's centre (drawing units down), and which of their
 * edges stays there as the label grows. Round 11: KUL's label hangs under the hub's rings (`top`),
 * so it grows downwards, away from them; Langkawi's stands on its marker's centre line (`bottom`),
 * so it grows upwards, clear of Alor Setar's marker at every size.
 */
const LABEL_DROP: Readonly<Record<string, number>> = { kul: 14, lgk: -0.5 };
const LABEL_EDGE: Readonly<Record<string, TextEdge>> = { kul: 'top', lgk: 'bottom' };
/**
 * Labels that hang under their marker, ending this far right of its centre: KUL's is about centred
 * under the hub's rings on a desktop and grows to the left on a phone, away from Melaka's marker.
 */
const LABEL_UNDER: Readonly<Record<string, number>> = { kul: 10 };

type MarkerKind = 'hub' | Airport['classification'];
const markerKind = (airport: Airport): MarkerKind => (airport.slug === HUB ? 'hub' : airport.classification);
/** Radius of each marker's solid shape, without its halo. */
const MARKER_RADIUS: Readonly<Record<MarkerKind, number>> = { hub: 5.4, international: 4.4, domestic: 3.3, stolport: 2.8 };

/** A marker's centre and radius in drawing units, for checks. */
export function markerCircle(airport: Airport): { x: number; y: number; r: number } {
  const panel = panelOf(airport);
  return { x: x(panel, airport.coordinates.lon), y: y(panel, airport.coordinates.lat), r: MARKER_RADIUS[markerKind(airport)] };
}

/** A label's width in drawing units at 1:1: the data face's monospaced advance (about 0.6 em) plus room for its halo. */
export const labelWidth = (text: string): number => text.length * LABEL_SIZE * 0.62 + 2;

export interface LabelPlacement {
  slug: string;
  text: string;
  /** The anchor and the baseline at 1:1 (`LABEL_SIZE`), for the round 5 checks. */
  x: number;
  y: number;
  anchor: TextAnchor;
  /** Round 11: the point the label is scaled about, for the checks at each band. */
  origin: TextOrigin;
  /** The panel's drawing size, for checks. */
  panelWidth: number;
  panelHeight: number;
}

/**
 * Where an international airport's code label goes. Round 5: a label that would cross an edge goes
 * to the other side of its marker (LGK was clipped at the west edge). Round 11: the side is chosen
 * at the label's largest size (its panel's smallest band), and the label is scaled about the edge
 * of its capitals next to the marker, so it stays inside the drawing and off its marker at every
 * width.
 */
export function labelPlacement(airport: Airport): LabelPlacement {
  const panel = panelOf(airport);
  const width = panelWidth(panel);
  const height = panelHeight(panel);
  const cx = x(panel, airport.coordinates.lon);
  const cy = y(panel, airport.coordinates.lat);
  const big = labelSizeAt(panel, MIN_BAND[panel.id]);
  const size = airport.code.length * big * 0.62 + 2;
  let anchor: TextAnchor = LABEL_RIGHT.has(airport.slug) ? 'start' : 'end';
  if (anchor === 'end' && cx - LABEL_GAP - size < 0) anchor = 'start';
  else if (anchor === 'start' && cx + LABEL_GAP + size > width) anchor = 'end';
  const under = LABEL_UNDER[airport.slug];
  if (under !== undefined) anchor = 'end';
  const edge = LABEL_EDGE[airport.slug] ?? 'middle';
  const origin: TextOrigin = { x: under !== undefined ? cx + under : anchor === 'start' ? cx + LABEL_GAP : cx - LABEL_GAP, y: cy + (LABEL_DROP[airport.slug] ?? 0), anchor, edge };
  // Inside the drawing at the largest size: move the origin in from the top or bottom edge.
  const box = textBox(origin, airport.code, big);
  origin.y += Math.max(0, 1 - box[1]) - Math.max(0, box[3] - (height - 1));
  return {
    slug: airport.slug,
    text: airport.code,
    x: origin.x,
    y: Math.round((origin.y + (edge === 'top' ? 0.78 : edge === 'middle' ? 0.33 : -0.12) * LABEL_SIZE) * 10) / 10,
    anchor,
    origin,
    panelWidth: width,
    panelHeight: height,
  };
}

/* ------------------------------------------------------------------------------------------ */
/* Codes of the other airports (polish 2, round 11)                                           */

/**
 * Polish 2 (critique round 10-2, item 6): the code of every domestic airport and STOLport, drawn
 * beside its marker where it fits: the first of eight places around its marker that stays inside
 * its panel and clear of every marker, every gateway label and every code already placed (domestic
 * airports first, then STOLports, each kind north to south). Round 11: placed at every band its
 * panel is drawn at, from the smallest (a phone) up: a code keeps the place it found where room
 * is tightest, and one with no room there tries again at the next band (`bands`: 28 codes at
 * 390 px, all 34 from 1280 px). A code with no room at a band is named while its marker is lit
 * (its chip, its pointer link) and in its marker's `<title>`.
 */
export interface CodePlacement extends TextOrigin {
  slug: string;
  /** Indexes into `BANDS` of the bands at which the code is drawn. */
  bands: number[];
}

/** The halo drawn around a marker when it is lit, and around the hub and gateways always. */
const haloRadius = (airport: Airport): number => (markerKind(airport) === 'hub' ? 13 : markerKind(airport) === 'international' ? 7.4 : MARKER_RADIUS[markerKind(airport)] + 1.6);

/** A code's box at a band: its marker grows (`growAt`), and the code's offset from the marker with it. */
export function codeBoxAt(airport: Airport, code: TextOrigin, band: number): Box {
  const own = markerCircle(airport);
  const grow = growAt(airport, band);
  return textBox({ ...code, x: own.x + grow * (code.x - own.x), y: own.y + grow * (code.y - own.y) }, airport.code, codeSizeAt(panelOf(airport), band));
}

/** The boxes that every code at a band must keep clear of, besides the other codes: each marker's halo, grown. */
export function clearOfMarkers(box: Box, panel: Panel, band: number): boolean {
  return AIRPORTS.every((other) => panelOf(other) !== panel || !hitsCircle(box, x(panel, other.coordinates.lon), y(panel, other.coordinates.lat), haloRadius(other) * growAt(other, band)));
}

function placeCodes(): ReadonlyMap<string, CodePlacement> {
  const placements = new Map<string, CodePlacement>();
  for (const panel of PANELS) {
    const width = panelWidth(panel);
    const height = panelHeight(panel);
    const inPanel = AIRPORTS.filter((airport) => panelOf(airport) === panel);
    const order = inPanel
      .filter((airport) => airport.classification !== 'international')
      .sort((a, b) => Number(a.classification === 'stolport') - Number(b.classification === 'stolport') || b.coordinates.lat - a.coordinates.lat);
    const chosen = new Map<string, TextOrigin>();
    const bands = new Map<string, number[]>(order.map((airport) => [airport.slug, []]));
    const options = (airport: Airport): TextOrigin[] => {
      const cx = x(panel, airport.coordinates.lon);
      const cy = y(panel, airport.coordinates.lat);
      const gap = MARKER_RADIUS[markerKind(airport)] + 2.4;
      return [
        { x: cx + gap, y: cy, anchor: 'start', edge: 'middle' },
        { x: cx - gap, y: cy, anchor: 'end', edge: 'middle' },
        { x: cx, y: cy - gap, anchor: 'middle', edge: 'bottom' },
        { x: cx, y: cy + gap, anchor: 'middle', edge: 'top' },
        { x: cx + gap * 0.8, y: cy - gap * 0.6, anchor: 'start', edge: 'bottom' },
        { x: cx - gap * 0.8, y: cy - gap * 0.6, anchor: 'end', edge: 'bottom' },
        { x: cx + gap * 0.8, y: cy + gap * 0.6, anchor: 'start', edge: 'top' },
        { x: cx - gap * 0.8, y: cy + gap * 0.6, anchor: 'end', edge: 'top' },
      ];
    };
    for (const band of bandsOf(panel)) {
      const taken: Box[] = inPanel.filter((airport) => airport.classification === 'international').map((airport) => textBox(labelPlacement(airport).origin, airport.code, labelSizeAt(panel, band)));
      for (const airport of order) {
        const fixed = chosen.get(airport.slug);
        for (const code of fixed ? [fixed] : options(airport)) {
          const box = codeBoxAt(airport, code, band);
          if (insidePanel(box, width, height) && taken.every((other) => !overlaps(box, other)) && clearOfMarkers(box, panel, band)) {
            chosen.set(airport.slug, code);
            taken.push(box);
            bands.get(airport.slug)!.unshift(BANDS.indexOf(band as (typeof BANDS)[number]));
            break;
          }
        }
      }
    }
    for (const airport of order) placements.set(airport.slug, { slug: airport.slug, ...(chosen.get(airport.slug) ?? options(airport)[0]), bands: bands.get(airport.slug)! });
  }
  return placements;
}

/** Where each domestic airport's and STOLport's code goes, and at which bands it is drawn. */
export const CODE_PLACEMENTS = placeCodes();

/* ------------------------------------------------------------------------------------------ */
/* Pointer targets (polish 2, round 11)                                                       */

/**
 * The radius, in drawing units, of the invisible disc over a marker that carries its `<title>`:
 * half the distance to its nearest neighbour in the same panel (so no two overlap), at most 12.
 */
export function targetRadius(airport: Airport): number {
  const own = markerCircle(airport);
  const nearest = Math.min(
    ...AIRPORTS.filter((other) => other.slug !== airport.slug && panelOf(other) === panelOf(airport)).map((other) => {
      const circle = markerCircle(other);
      return Math.hypot(circle.x - own.x, circle.y - own.y);
    }),
  );
  return Math.min(nearest / 2, 12);
}

/**
 * Round 11 (the Kelabit highlands: five overlapping pairs of pointer links at 390 px): the points
 * of a marker's panel nearer to it than to any other marker (its Voronoi cell), as a polygon in
 * drawing units. The airports directory clips each pointer link to its cell, so no two links
 * overlap at any width, and a link in a cluster still takes all the room its neighbours leave.
 */
export function targetCell(airport: Airport): Point[] {
  const panel = panelOf(airport);
  const own = markerCircle(airport);
  let cell: Point[] = [
    [0, 0],
    [panelWidth(panel), 0],
    [panelWidth(panel), panelHeight(panel)],
    [0, panelHeight(panel)],
  ];
  for (const other of AIRPORTS) {
    if (other.slug === airport.slug || panelOf(other) !== panel) continue;
    const far = markerCircle(other);
    // Keep the half-plane on this marker's side of the perpendicular bisector.
    const side = (p: Point) => (p[0] - (own.x + far.x) / 2) * (far.x - own.x) + (p[1] - (own.y + far.y) / 2) * (far.y - own.y);
    cell = cell.flatMap((p, i) => {
      const q = cell[(i + 1) % cell.length];
      const [sp, sq] = [side(p), side(q)];
      const kept: Point[] = sp <= 0 ? [p] : [];
      return sp * sq < 0 ? [...kept, lerp(p, q, sp / (sp - sq))] : kept;
    });
  }
  return cell;
}

/* ------------------------------------------------------------------------------------------ */
/* Hub lines                                                                                  */

type Point = readonly [number, number];

export interface RouteLeg {
  /** `kul-pen`, `kul-kch`... */
  route: string;
  panel: PanelId;
  /** `whole` inside one panel; a route to Borneo is an `out` leg, then an `in` leg. */
  leg: 'whole' | 'out' | 'in';
  /** The quadratic curve, in the panel's drawing units. */
  d: string;
  /** The two airports at the ends of the whole route. */
  from: string;
  to: string;
  index: number;
}

/** Both panels laid side by side with ROUTE_GAP between them (where the routes are drawn). */
function joint(airport: Airport): Point {
  const panel = panelOf(airport);
  const offset = panel.id === 'peninsular' ? 0 : panelWidth(PANELS[0]) + ROUTE_GAP;
  return [x(panel, airport.coordinates.lon) + offset, y(panel, airport.coordinates.lat)];
}

const lerp = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const fmt = (value: number): string => String(Math.round(value * 10) / 10);
const quad = (p0: Point, p1: Point, p2: Point, dx = 0): string =>
  `M${fmt(p0[0] - dx)} ${fmt(p0[1])}Q${fmt(p1[0] - dx)} ${fmt(p1[1])} ${fmt(p2[0] - dx)} ${fmt(p2[1])}`;

/** The t at which the curve's x reaches `target` (x rises monotonically along these routes). */
function solveX(p0: Point, p1: Point, p2: Point, target: number): number {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const at = lerp(lerp(p0, p1, mid), lerp(p1, p2, mid), mid)[0];
    if (at < target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * Polish 3 (critique round 10-3, issue 3): how far each hub line bows, as a share of its length.
 * The lines to Penang and Langkawi passed 1 unit from Pangkor's centre and the out-leg to Kota
 * Kinabalu 5 units from Kuantan's, so they read as lines to those airports. The west-coast arcs
 * now swing out over the Strait of Malacca and the Borneo arcs rise higher, every line at least
 * 10 drawing units from every marker that is not one of its ends (`network-map-codes.test.ts`).
 */
const ROUTE_BOW: Readonly<Record<string, number>> = { pen: 0.42, lgk: 0.46, bki: 0.38, kch: 0.4 };

/**
 * The hub lines: KUL to every other international airport, as arcs bowed to the left of the
 * direction of travel (north of an eastbound line, like a great circle up here; west, over the
 * Strait, of the lines up the west coast). They show which airports are joined to the hub on
 * this drawing, not flight routes or schedules.
 */
export function hubRoutes(airports: readonly Airport[] = AIRPORTS): RouteLeg[] {
  const hub = airports.find((airport) => airport.slug === HUB);
  if (!hub) return [];
  const legs: RouteLeg[] = [];
  const destinations = airports.filter((airport) => airport.classification === 'international' && airport.slug !== HUB);
  destinations.forEach((airport, index) => {
    const p0 = joint(hub);
    const p2 = joint(airport);
    const dx = p2[0] - p0[0];
    const dy = p2[1] - p0[1];
    const length = Math.hypot(dx, dy);
    const bow = ROUTE_BOW[airport.slug] ?? (length > 200 ? 0.16 : 0.22);
    const p1: Point = [(p0[0] + p2[0]) / 2 + (dy / length) * length * bow, (p0[1] + p2[1]) / 2 - (dx / length) * length * bow];
    const route = `${hub.slug}-${airport.slug}`;
    const base = { route, from: hub.slug, to: airport.slug, index };
    if (airport.region === 'peninsular') {
      legs.push({ ...base, panel: 'peninsular', leg: 'whole', d: quad(p0, p1, p2) });
      return;
    }
    // Cut where the curve leaves the peninsular panel and where it enters the Borneo panel (a
    // little past each edge, so the line runs right up to it), and keep the two outer pieces.
    const edge = panelWidth(PANELS[0]);
    const t1 = solveX(p0, p1, p2, edge + 2);
    const t2 = solveX(p0, p1, p2, edge + ROUTE_GAP - 2);
    const at = (t: number) => lerp(lerp(p0, p1, t), lerp(p1, p2, t), t);
    legs.push({ ...base, panel: 'peninsular', leg: 'out', d: quad(p0, lerp(p0, p1, t1), at(t1)) });
    legs.push({ ...base, panel: 'borneo', leg: 'in', d: quad(at(t2), lerp(p1, p2, t2), p2, edge + ROUTE_GAP) });
  });
  return legs;
}

const ROUTES = hubRoutes();

/* ------------------------------------------------------------------------------------------ */

export interface NetworkMapProps {
  /** Panel titles, in page order: Peninsular Malaysia, then Sabah, Sarawak and Labuan. */
  titles: { peninsular: string; borneo: string };
  /** Text alternative for each panel's drawing. */
  alt: string;
  /** Slugs to draw at full strength; the rest are dimmed. Omit to show all. */
  highlight?: ReadonlySet<string>;
  /**
   * How the airports outside `highlight` are drawn. Round 11 (critique round 10-4, issue 6): text
   * never fades. `filter` (the directory's filters): their marks at `dimOpacity` and their codes
   * hidden; `soon` (the network pages: not ready yet): a dashed outline of their mark in the
   * secondary ink, every code at full strength.
   */
  dim?: 'filter' | 'soon';
  /** The dimmed marks' opacity with `dim="filter"` (default 0.22). */
  dimOpacity?: number;
  /**
   * The sea, land and graticule of each panel, drawn on the server (`NetworkMapBackdrop`), so the
   * coastlines never enter the browser bundle. Without them the markers stand on the plain panel.
   */
  backdrops?: Partial<Record<PanelId, ReactNode>>;
  /** Names every marker (`<title>`, name and kind) in this language. */
  lang?: Lang;
  /** Pointer links from each marker to its airport, over the drawing (the airports directory). */
  linkMarkers?: boolean;
  /**
   * Polish 2 and round 11: `all` (the default) draws the code of every airport where it has room
   * at the panel's size (`CODE_PLACEMENTS`); `lit` draws only the gateways' codes, and another
   * airport's code while its marker is lit (its chip or its pointer link hovered).
   */
  codes?: 'all' | 'lit';
  className?: string;
}

const MARKER_HALO = 'stroke-midnight';
/** Two decimals of a share of the panel, as a CSS percentage. */
const pct = (value: number, of: number): string => `${Math.round((value / of) * 10000) / 100}%`;

/** The network map. Pair it with a caption that names the source and says positions are rounded. */
export function NetworkMap({ titles, alt, highlight, dim: dimStyle = 'filter', dimOpacity = 0.22, backdrops, lang, linkMarkers, codes = 'all', className }: NetworkMapProps) {
  const dim = (slug: string) => (highlight ? !highlight.has(slug) : false);
  const nameOf = (airport: Airport): string | undefined => {
    if (!lang) return undefined;
    const kind = pick(CLASSIFICATION_LABELS[airport.classification], lang);
    // "International airport" reads "international airport" after the name; "STOLport" stays as it is.
    const inline = /^.[A-Z]/.test(kind) ? kind : kind.charAt(0).toLowerCase() + kind.slice(1);
    return `${localizeAirport(airport, lang).name}, ${inline}`;
  };
  return (
    // Round 10 (motion): `reveal-scope` plays the map once it scrolls into view (globals.css).
    // Round 11: on a phone the panels are stacked, Borneo (26 of the 39 airports) across the whole
    // column and the peninsula at half of it under its title, so Borneo is the wider and the
    // taller panel and both are at about one scale; from `sm` they stand side by side at one
    // shared scale, as before.
    <div
      data-network-map=""
      data-codes={codes}
      style={{ '--nm-dim': dimOpacity } as CSSProperties}
      className={cn('reveal-scope grid gap-x-8 gap-y-5 sm:grid-cols-[minmax(0,0.533fr)_minmax(0,1fr)] sm:items-end', className)}
    >
      {/* Polish 2 (critique round 10-2, item 5): pointing at a marker's link lights that marker
          (a ring, a larger mark and its code; `.network-marker` in globals.css). No script. */}
      {linkMarkers ? <style>{AIRPORTS.map((airport) => `[data-network-map]:has([data-slug="${airport.slug}"].network-link:hover) .network-marker[data-slug="${airport.slug}"]`).join(',') + '{--nm-lit:1}'}</style> : null}
      {PANELS.map((panel) => {
        const width = panelWidth(panel);
        const height = panelHeight(panel);
        const airports = AIRPORTS.filter((airport) => panelOf(airport) === panel)
          // Smallest marks first, so the hub and the international airports are drawn on top.
          .sort((a, b) => MARKER_RADIUS[markerKind(a)] - MARKER_RADIUS[markerKind(b)]);
        const routes = ROUTES.filter((route) => route.panel === panel.id);
        // West to east, for the markers' stagger as the map plays.
        const sweep = new Map([...airports].sort((a, b) => a.coordinates.lon - b.coordinates.lon).map((airport, index) => [airport.slug, index]));
        const peninsular = panel.id === 'peninsular';
        return (
          <div
            key={panel.id}
            data-panel={panel.id}
            className="network-panel min-w-0"
          >
            {/* Polish 0 (critique 11-0, blocker 3): on a phone the peninsula's title stands above its
                half-width panel, as Borneo's does; beside it, "Semenanjung" broke mid-word at 360 px
                and 125 % text. */}
            <p className="type-eyebrow mb-2 text-ink-2">{titles[panel.id]}</p>
            {/* Round 11: the frame, not the panel, is the size container, so on a phone the
                peninsula's half column sets its type sizes (`.network-frame` in globals.css). */}
            <div className={cn('network-frame relative', peninsular && 'max-sm:w-1/2 max-sm:min-w-[8.5rem]')}>
              <svg
                viewBox={`0 0 ${width} ${height}`}
                role="img"
                aria-label={`${alt} ${titles[panel.id]}.`}
                className="block h-auto w-full overflow-hidden rounded-2xl"
                focusable="false"
                style={{ '--nm-units': width } as CSSProperties}
              >
                {backdrops?.[panel.id] ?? <rect width={width} height={height} className="fill-[color-mix(in_srgb,var(--color-midnight-2)_70%,transparent)]" />}
                <g fill="none" strokeLinecap="round">
                  {routes.map((route) => (
                    <path
                      key={`${route.route}-${route.leg}`}
                      d={route.d}
                      pathLength={1}
                      data-route={route.route}
                      data-leg={route.leg}
                      style={{ '--route-index': route.index } as CSSProperties}
                      className="network-route stroke-gold-bright transition-opacity duration-base"
                      strokeWidth={1.25}
                      opacity={dim(route.from) || dim(route.to) ? 0.14 : 0.6}
                    />
                  ))}
                </g>
                {airports.map((airport) => {
                  const cx = x(panel, airport.coordinates.lon);
                  const cy = y(panel, airport.coordinates.lat);
                  const kind = markerKind(airport);
                  const label = kind === 'hub' || kind === 'international' ? labelPlacement(airport) : undefined;
                  const code = CODE_PLACEMENTS.get(airport.slug);
                  const r = MARKER_RADIUS[kind];
                  const dimmed = dim(airport.slug);
                  // Round 11: an airport whose page is not ready yet, on a network page.
                  const soon = dimmed && dimStyle === 'soon';
                  return (
                    <g
                      key={airport.slug}
                      data-kind={kind}
                      data-slug={airport.slug}
                      data-dim={dimmed ? dimStyle : undefined}
                      className="network-marker"
                      style={{ '--marker-i': sweep.get(airport.slug) ?? 0 } as CSSProperties}
                    >
                      {lang ? <title>{nameOf(airport)}</title> : null}
                      {/* Round 11: the pointer target that carries the title, half the way to the
                          nearest marker, so no two overlap however much the marks grow. */}
                      <circle cx={cx} cy={cy} r={Math.round(targetRadius(airport) * 10) / 10} className="network-hit" />
                      {/* Polish 2: the gold ring of a lit marker (hidden until then). */}
                      <circle cx={cx} cy={cy} r={kind === 'hub' ? 16 : kind === 'international' ? 10 : r * 1.9 + 3} className="network-ring fill-none stroke-gold-bright" strokeWidth={1.2} />
                      {soon ? (
                        // Round 11 (critique round 10-4, issue 6): not ready is a dashed outline of
                        // the mark in the secondary ink on a midnight knockout, not a faded mark,
                        // so ready and coming soon differ in shape as well as colour, and the code
                        // beside it keeps its full contrast.
                        <>
                          <circle cx={cx} cy={cy} r={r + 2.6} className="network-shape fill-midnight" />
                          {kind === 'stolport' ? (
                            <path d={diamond(cx, cy, r * 1.3)} pathLength={8} className="network-shape network-soon fill-midnight stroke-ink-2" strokeWidth={1.2} strokeDasharray="0.6 0.4" />
                          ) : (
                            <circle cx={cx} cy={cy} r={kind === 'domestic' ? r : r + 0.4} pathLength={8} className="network-shape network-soon fill-midnight stroke-ink-2" strokeWidth={1.3} strokeDasharray="0.6 0.4" />
                          )}
                        </>
                      ) : (
                        <>
                          {kind === 'hub' ? (
                            <>
                              <circle cx={cx} cy={cy} r={13} className="network-hub-ring fill-none stroke-gold-bright" strokeOpacity={0.22} strokeWidth={1} />
                              <circle cx={cx} cy={cy} r={8.6} className="network-hub-ring fill-[color-mix(in_srgb,var(--color-gold)_18%,transparent)] stroke-gold-bright" strokeOpacity={0.5} strokeWidth={1} />
                            </>
                          ) : kind === 'international' ? (
                            <circle cx={cx} cy={cy} r={7.4} className="fill-[color-mix(in_srgb,var(--color-gold)_14%,transparent)] stroke-gold-bright" strokeOpacity={0.4} strokeWidth={0.9} />
                          ) : null}
                          {/* Polish 3 (critique round 10-3, issue 3): every marker stands in a midnight
                              knockout about 2 drawing units wide, so a hub line that passes near it
                              stops short of it instead of running through it (the stroke is painted
                              under the fill: [paint-order:stroke]). A domestic marker's white ring is
                              its own stroke, so its knockout is a disc behind it. */}
                          {kind === 'hub' || kind === 'international' ? (
                            <circle cx={cx} cy={cy} r={r} className={cn('network-shape fill-gold-bright [paint-order:stroke]', MARKER_HALO)} strokeWidth={4} />
                          ) : kind === 'domestic' ? (
                            <>
                              <circle cx={cx} cy={cy} r={r + 2.75} className="network-shape fill-midnight" />
                              <circle cx={cx} cy={cy} r={r} className="network-shape fill-midnight stroke-ink" strokeWidth={1.5} />
                            </>
                          ) : (
                            <path d={diamond(cx, cy, r * 1.06)} className={cn('network-shape fill-ink-2 [paint-order:stroke]', MARKER_HALO)} strokeWidth={4} strokeLinejoin="round" />
                          )}
                        </>
                      )}
                      {label ? (
                        <text
                          x={label.origin.x}
                          y={baselineOf(label.origin)}
                          textAnchor={label.anchor}
                          data-anchor={label.anchor}
                          // Round 11: scaled about the edge of its capitals next to the marker.
                          style={{ transformOrigin: `${label.origin.x}px ${Math.round(label.origin.y * 10) / 10}px` }}
                          className="network-label fill-ink font-mono font-semibold [paint-order:stroke] stroke-midnight [stroke-linejoin:round]"
                          strokeWidth={3}
                        >
                          {label.text}
                        </text>
                      ) : code ? (
                        // Polish 2 and round 11: the code of a domestic airport or STOLport, drawn at
                        // the bands where it has room (`data-b`, indexes into BANDS) and while its
                        // marker is lit; it moves out as its marker grows (`--dx`, `--dy`).
                        <text
                          x={Math.round(code.x * 10) / 10}
                          y={baselineOf(code)}
                          textAnchor={code.anchor}
                          data-anchor={code.anchor}
                          data-b={code.bands.join(' ') || undefined}
                          style={
                            {
                              transformOrigin: `${Math.round(code.x * 10) / 10}px ${Math.round(code.y * 10) / 10}px`,
                              '--dx': Math.round((code.x - cx) * 10) / 10,
                              '--dy': Math.round((code.y - cy) * 10) / 10,
                            } as CSSProperties
                          }
                          className="network-code fill-ink font-mono font-semibold [paint-order:stroke] stroke-midnight [stroke-linejoin:round]"
                          strokeWidth={2.6}
                        >
                          {airport.code}
                        </text>
                      ) : null}
                    </g>
                  );
                })}
              </svg>
              {linkMarkers ? (
                <div aria-hidden="true" className="network-links absolute inset-0">
                  {airports.flatMap((airport) => {
                    const kind = markerKind(airport);
                    const left = pct(x(panel, airport.coordinates.lon), width);
                    const top = pct(y(panel, airport.coordinates.lat), height);
                    return [
                      // Round 11: each link covers its marker's Voronoi cell (`targetCell`, a clip
                      // path over the whole drawing), and only a 24 px disc of it on the marker
                      // takes the pointer, so no two links overlap at any width.
                      <LocaleLink
                        key={airport.slug}
                        href={`/${airport.slug}`}
                        tabIndex={-1}
                        prefetch={false}
                        data-slug={airport.slug}
                        className="network-link pointer-events-none absolute inset-0"
                        style={{ clipPath: `polygon(${targetCell(airport).map(([px, py]) => `${pct(px, width)} ${pct(py, height)}`).join(',')})` }}
                      >
                        <span className="network-target pointer-events-auto absolute size-6 -translate-1/2 rounded-full" style={{ left, top }} />
                      </LocaleLink>,
                      <span
                        key={`${airport.slug}-tip`}
                        className={cn(
                          'network-tip pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+0.75rem)] whitespace-nowrap rounded-md bg-midnight px-2 py-1 text-xs text-ink shadow-md ring-1 ring-line-strong',
                          kind === 'hub' || kind === 'international' ? 'font-semibold' : '',
                        )}
                        style={{ left, top }}
                      >
                        <span className="font-mono text-gold-bright">{airport.code}</span> {nameOf(airport) ?? airport.name}
                      </span>,
                    ];
                  })}
                </div>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** A STOLport's diamond: a square turned 45 degrees, drawn as a path with no transform (polish 1). */
const diamond = (cx: number, cy: number, s: number): string =>
  `M${fmt(cx)} ${fmt(cy - s)}L${fmt(cx + s)} ${fmt(cy)}L${fmt(cx)} ${fmt(cy + s)}L${fmt(cx - s)} ${fmt(cy)}Z`;

/** The marker shapes, for the legend: international, domestic, STOLport. */
export function MapMarker({ kind, className }: { kind: Airport['classification']; className?: string }) {
  return (
    <svg viewBox="0 0 14 14" aria-hidden="true" focusable="false" className={cn('size-3.5 shrink-0', className)}>
      {kind === 'international' ? (
        <>
          <circle cx={7} cy={7} r={6.2} className="fill-[color-mix(in_srgb,var(--color-gold)_14%,transparent)] stroke-gold-bright" strokeOpacity={0.45} strokeWidth={0.9} />
          <circle cx={7} cy={7} r={3.8} className="fill-gold-bright" />
        </>
      ) : kind === 'domestic' ? (
        <circle cx={7} cy={7} r={3.6} className="fill-midnight stroke-ink" strokeWidth={1.6} />
      ) : (
        <rect x={4.6} y={4.6} width={4.8} height={4.8} transform="rotate(45 7 7)" className="fill-ink-2" />
      )}
    </svg>
  );
}

/**
 * Round 11: the network pages' key for an airport whose page is not ready yet, the dashed outline
 * its marker takes (`dim="soon"`); a ready airport is keyed with the gateway's mark (`MapMarker`).
 */
export function MapSoonKey({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" aria-hidden="true" focusable="false" className={cn('size-3.5 shrink-0', className)}>
      <circle cx={7} cy={7} r={4.8} pathLength={8} className="fill-none stroke-ink-2" strokeWidth={1.4} strokeDasharray="0.6 0.4" />
    </svg>
  );
}

/** The hub line, for the legend. */
export function MapRouteKey({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 22 14" aria-hidden="true" focusable="false" className={cn('h-3.5 w-5.5 shrink-0', className)}>
      <path d="M1 11Q11 1 21 7" fill="none" className="stroke-gold-bright" strokeOpacity={0.75} strokeWidth={1.4} strokeLinecap="round" />
    </svg>
  );
}
