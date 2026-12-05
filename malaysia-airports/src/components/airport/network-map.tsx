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

/**
 * Label type size in drawing units, for the placement checks (11 px at 1:1). Polish 0 (critique
 * round 10, item 2): on screen the codes no longer scale with the drawing. `.network-label`
 * (globals.css) sets their size from the panel's rendered width (a size container) and its width
 * in drawing units (`--nm-units`), so they read at 12 to 15 px whether the drawing is a 250 px
 * phone panel or the full-width desktop map.
 */
const LABEL_SIZE = 11;
/** Gap between a marker's centre and its label. */
const LABEL_GAP = 9;
/** Labels drawn to the right of their marker by preference; the rest go to the left. */
const LABEL_RIGHT = new Set(['kch', 'kul']);
/** Baseline below the marker's centre (default 4, centred on it): KUL sits under its marker, LGK clear of Alor Setar's. */
const LABEL_DROP: Readonly<Record<string, number>> = { kul: 15, lgk: 1 };

type MarkerKind = 'hub' | Airport['classification'];
const markerKind = (airport: Airport): MarkerKind => (airport.slug === HUB ? 'hub' : airport.classification);
/** Radius of each marker's solid shape, without its halo. */
const MARKER_RADIUS: Readonly<Record<MarkerKind, number>> = { hub: 5.4, international: 4.4, domestic: 3.3, stolport: 2.8 };

/** A marker's centre and radius in drawing units, for checks. */
export function markerCircle(airport: Airport): { x: number; y: number; r: number } {
  const panel = panelOf(airport);
  return { x: x(panel, airport.coordinates.lon), y: y(panel, airport.coordinates.lat), r: MARKER_RADIUS[markerKind(airport)] };
}

/** A label's width in drawing units: the data face's monospaced advance (about 0.6 em) plus room for its halo. */
export const labelWidth = (text: string): number => text.length * LABEL_SIZE * 0.62 + 2;

export interface LabelPlacement {
  slug: string;
  text: string;
  x: number;
  y: number;
  anchor: 'start' | 'end';
  /** The panel's drawing size, for checks. */
  panelWidth: number;
  panelHeight: number;
}

/**
 * Where an international airport's code label goes. Round 5: "LGK" was drawn to the left of
 * Langkawi, which sits 24 units from the panel's west edge, so 4 units of it fell outside the
 * drawing and were clipped at every width and zoom (the drawing scales as a whole). A label that
 * would cross an edge now goes to the other side of its marker, and its baseline stays inside.
 */
export function labelPlacement(airport: Airport): LabelPlacement {
  const panel = panelOf(airport);
  const width = panelWidth(panel);
  const height = panelHeight(panel);
  const cx = x(panel, airport.coordinates.lon);
  const cy = y(panel, airport.coordinates.lat);
  const size = labelWidth(airport.code);
  let anchor: LabelPlacement['anchor'] = LABEL_RIGHT.has(airport.slug) ? 'start' : 'end';
  if (anchor === 'end' && cx - LABEL_GAP - size < 0) anchor = 'start';
  else if (anchor === 'start' && cx + LABEL_GAP + size > width) anchor = 'end';
  const baseline = cy + (LABEL_DROP[airport.slug] ?? 4);
  return {
    slug: airport.slug,
    text: airport.code,
    x: anchor === 'start' ? cx + LABEL_GAP : cx - LABEL_GAP,
    y: Math.min(Math.max(baseline, LABEL_SIZE), height - 3),
    anchor,
    panelWidth: width,
    panelHeight: height,
  };
}

/* ------------------------------------------------------------------------------------------ */
/* Codes of the other airports (polish 2)                                                     */

/**
 * Polish 2 (critique round 10-2, item 6): the code of every domestic airport and STOLport, drawn
 * beside its marker where it fits. Sizes are in drawing units at the scale the airports directory
 * draws them from 1280 px (about 11 px on screen, `.network-code` in globals.css): a code takes
 * the first of eight places around its marker that stays inside its panel and clear of every
 * marker, every international code and every code already placed (domestic airports first, then
 * STOLports, each kind north to south). Codes with no room are named on hover only.
 */
const CODE_SIZE = 8.3;
/** The international codes' size at that scale, for their boxes. */
const LABEL_SIZE_SHOWN = 10;
/**
 * Polish 3: the same sizes on the airports directory from 1024 to 1279 px, where each panel is in
 * its next smaller width band (`.network-panel svg` in globals.css): codes 10 px and gateway labels
 * 12 px over the band's lower edge, in the larger of the two panels' drawing units.
 */
const CODE_SIZE_MD = 10.4;
const LABEL_SIZE_MD = 12.4;

export interface CodePlacement {
  slug: string;
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
  /** False when every place collides: the code is shown only while its marker is lit. */
  placed: boolean;
  /**
   * Polish 3 (critique round 10-3, issue 7): true when the code, at the same place, also fits at
   * the size the airports directory draws it from 1024 to 1279 px (`CODE_SIZE_MD`), where the
   * drawing is smaller and the same 11 px are more drawing units. Shown there; the rest from 1280.
   */
  placedMd: boolean;
}

type Box = readonly [number, number, number, number];

/** The box of a code, in drawing units: left, top, right, bottom (capitals and the halo). */
export function codeBox(code: { x: number; y: number; anchor: CodePlacement['anchor'] }, text: string, size = CODE_SIZE): Box {
  const width = text.length * size * 0.62 + 2;
  const left = code.anchor === 'start' ? code.x : code.anchor === 'end' ? code.x - width : code.x - width / 2;
  return [left, code.y - size * 0.78 - 0.6, left + width, code.y + size * 0.12 + 0.6];
}

const overlaps = (a: Box, b: Box): boolean => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const hitsCircle = (box: Box, cx: number, cy: number, r: number): boolean =>
  Math.hypot(cx - Math.min(Math.max(cx, box[0]), box[2]), cy - Math.min(Math.max(cy, box[1]), box[3])) < r;
/** The ring drawn around a marker when it is lit, and around the hub and gateways always. */
const haloRadius = (airport: Airport): number => (markerKind(airport) === 'hub' ? 13 : markerKind(airport) === 'international' ? 7.4 : MARKER_RADIUS[markerKind(airport)] + 1.6);

function placeCodes(): ReadonlyMap<string, CodePlacement> {
  const placements = new Map<string, CodePlacement>();
  for (const panel of PANELS) {
    const width = panelWidth(panel);
    const height = panelHeight(panel);
    const inPanel = AIRPORTS.filter((airport) => panelOf(airport) === panel);
    const taken: Box[] = inPanel
      .filter((airport) => markerKind(airport) === 'hub' || markerKind(airport) === 'international')
      .map((airport) => codeBox(labelPlacement(airport), airport.code, LABEL_SIZE_SHOWN));
    const order = inPanel
      .filter((airport) => airport.classification !== 'international')
      .sort((a, b) => Number(a.classification === 'stolport') - Number(b.classification === 'stolport') || b.coordinates.lat - a.coordinates.lat);
    for (const airport of order) {
      const cx = x(panel, airport.coordinates.lon);
      const cy = y(panel, airport.coordinates.lat);
      const gap = MARKER_RADIUS[markerKind(airport)] + 2.4;
      const mid = cy + CODE_SIZE * 0.33;
      const candidates: Omit<CodePlacement, 'slug' | 'placed' | 'placedMd'>[] = [
        { x: cx + gap, y: mid, anchor: 'start' },
        { x: cx - gap, y: mid, anchor: 'end' },
        { x: cx, y: cy - gap, anchor: 'middle' },
        { x: cx, y: cy + gap + CODE_SIZE * 0.78, anchor: 'middle' },
        { x: cx + gap * 0.8, y: cy - gap * 0.6, anchor: 'start' },
        { x: cx - gap * 0.8, y: cy - gap * 0.6, anchor: 'end' },
        { x: cx + gap * 0.8, y: cy + gap * 0.6 + CODE_SIZE * 0.78, anchor: 'start' },
        { x: cx - gap * 0.8, y: cy + gap * 0.6 + CODE_SIZE * 0.78, anchor: 'end' },
      ];
      const fits = (candidate: (typeof candidates)[number]) => {
        const box = codeBox(candidate, airport.code);
        return box[0] >= 1 && box[1] >= 1 && box[2] <= width - 1 && box[3] <= height - 1;
      };
      const free = candidates.find((candidate) => {
        const box = codeBox(candidate, airport.code);
        return fits(candidate) && taken.every((other) => !overlaps(box, other)) && inPanel.every((other) => !hitsCircle(box, x(panel, other.coordinates.lon), y(panel, other.coordinates.lat), haloRadius(other)));
      });
      const chosen = free ?? candidates.find(fits) ?? candidates[0];
      if (free) taken.push(codeBox(free, airport.code));
      placements.set(airport.slug, { slug: airport.slug, ...chosen, placed: Boolean(free), placedMd: false });
    }
    // Polish 3: which placed codes still fit, where they are, at the 1024 px size (same order).
    const takenMd: Box[] = inPanel
      .filter((airport) => markerKind(airport) === 'hub' || markerKind(airport) === 'international')
      .map((airport) => codeBox(labelPlacement(airport), airport.code, LABEL_SIZE_MD));
    for (const airport of order) {
      const placement = placements.get(airport.slug)!;
      if (!placement.placed) continue;
      const box = codeBox(placement, airport.code, CODE_SIZE_MD);
      const inside = box[0] >= 1 && box[1] >= 1 && box[2] <= width - 1 && box[3] <= height - 1;
      const clear = takenMd.every((other) => !overlaps(box, other)) && inPanel.every((other) => !hitsCircle(box, x(panel, other.coordinates.lon), y(panel, other.coordinates.lat), haloRadius(other)));
      if (inside && clear) {
        takenMd.push(box);
        placement.placedMd = true;
      }
    }
  }
  return placements;
}

/** The code size at the 1024 px directory, for checks. */
export const CODE_SIZE_AT_1024 = CODE_SIZE_MD;

/** Where each domestic airport's and STOLport's code goes (`placed` false: hover only). */
export const CODE_PLACEMENTS = placeCodes();

/**
 * The radius, in drawing units, of the pointer target over a marker on the airports directory:
 * half the distance to its nearest neighbour in the same panel, so no two targets overlap (the
 * Kelabit highlands put five pairs of 24 px targets 14 to 22 px apart). On screen the target is
 * this diameter, at least 12 px and at most 24 px.
 */
export function targetRadius(airport: Airport): number {
  const own = markerCircle(airport);
  const nearest = Math.min(
    ...AIRPORTS.filter((other) => other.slug !== airport.slug && panelOf(other) === panelOf(airport)).map((other) => {
      const circle = markerCircle(other);
      return Math.hypot(circle.x - own.x, circle.y - own.y);
    }),
  );
  return nearest / 2;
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
  /** The dimmed markers' opacity (default 0.22). */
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
   * Polish 2: `all` draws the code of every airport that has room for it (`CODE_PLACEMENTS`) from
   * 1280 px, the airports directory's size there; otherwise only the gateways' codes show, and
   * another airport's code appears while its marker is lit (its chip or its pointer link hovered).
   */
  codes?: 'all';
  className?: string;
}

const MARKER_HALO = 'stroke-midnight';

/** The network map. Pair it with a caption that names the source and says positions are rounded. */
export function NetworkMap({ titles, alt, highlight, dimOpacity = 0.22, backdrops, lang, linkMarkers, codes, className }: NetworkMapProps) {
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
    <div data-network-map="" data-codes={codes} className={cn('reveal-scope grid gap-x-8 gap-y-6 sm:grid-cols-[minmax(0,0.53fr)_minmax(0,1fr)] sm:items-end', className)}>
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
        return (
          <div key={panel.id} className={cn('network-panel min-w-0', panel.id === 'peninsular' && 'max-sm:max-w-72')}>
            <p className="type-eyebrow mb-2 text-ink-2">{titles[panel.id]}</p>
            <div className="relative">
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
                  return (
                    <g
                      key={airport.slug}
                      data-kind={kind}
                      data-slug={airport.slug}
                      className="network-marker transition-opacity duration-base"
                      opacity={dim(airport.slug) ? dimOpacity : 1}
                      style={{ '--marker-i': sweep.get(airport.slug) ?? 0 } as CSSProperties}
                    >
                      {lang ? <title>{nameOf(airport)}</title> : null}
                      {/* Polish 2: the gold ring of a lit marker (hidden until then). */}
                      <circle cx={cx} cy={cy} r={kind === 'hub' ? 16 : kind === 'international' ? 10 : r * 1.9 + 3} className="network-ring fill-none stroke-gold-bright" strokeWidth={1.2} />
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
                      {label ? (
                        <text
                          x={label.x}
                          y={label.y}
                          textAnchor={label.anchor}
                          data-anchor={label.anchor}
                          // Verification round ten: the label is scaled about its anchor (globals.css).
                          style={{ transformOrigin: `${label.x}px ${label.y}px` }}
                          className="network-label fill-ink font-mono font-semibold [paint-order:stroke] stroke-midnight [stroke-linejoin:round]"
                          strokeWidth={3}
                        >
                          {label.text}
                        </text>
                      ) : code ? (
                        // Polish 2 (critique round 10-2, item 6): the code of a domestic airport or
                        // STOLport, shown while the marker is lit and, on the directory from 1280 px,
                        // wherever it has room (`data-placed`).
                        <text
                          x={code.x}
                          y={code.y}
                          textAnchor={code.anchor}
                          data-anchor={code.anchor}
                          data-placed={code.placed ? '' : undefined}
                          data-placed-md={code.placedMd ? '' : undefined}
                          style={{ transformOrigin: `${code.x}px ${code.y}px` }}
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
                  {airports.map((airport) => {
                    const kind = markerKind(airport);
                    // Polish 2 (critique round 10-2, item 7): each target is as wide as the space to
                    // its nearest neighbour (12 to 24 px), so none hides another.
                    const size = `clamp(0.75rem, ${Math.round(((targetRadius(airport) * 2) / width) * 10000) / 100}%, 1.5rem)`;
                    return (
                      <LocaleLink
                        key={airport.slug}
                        href={`/${airport.slug}`}
                        tabIndex={-1}
                        prefetch={false}
                        data-slug={airport.slug}
                        className="network-link group/mk absolute aspect-square -translate-1/2 rounded-full"
                        style={{ left: `${(x(panel, airport.coordinates.lon) / width) * 100}%`, top: `${(y(panel, airport.coordinates.lat) / height) * 100}%`, width: size }}
                      >
                        <span
                          className={cn(
                            'pointer-events-none absolute bottom-full left-1/2 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-midnight px-2 py-1 text-xs text-ink shadow-md ring-1 ring-line-strong group-hover/mk:block',
                            kind === 'hub' || kind === 'international' ? 'font-semibold' : '',
                          )}
                        >
                          <span className="font-mono text-gold-bright">{airport.code}</span> {nameOf(airport) ?? airport.name}
                        </span>
                      </LocaleLink>
                    );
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

/** The hub line, for the legend. */
export function MapRouteKey({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 22 14" aria-hidden="true" focusable="false" className={cn('h-3.5 w-5.5 shrink-0', className)}>
      <path d="M1 11Q11 1 21 7" fill="none" className="stroke-gold-bright" strokeOpacity={0.75} strokeWidth={1.4} strokeLinecap="round" />
    </svg>
  );
}
