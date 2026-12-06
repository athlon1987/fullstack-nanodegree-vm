'use client';

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useHydrated } from '@/lib/hooks/use-store';
import { useT } from '@/lib/i18n/client';
import { MAP_ROUTE_STRIP_SCRIPT } from '@/lib/inline-scripts-map';
import { Icon } from '@/components/ui/icon';
import { IconButton } from '@/components/ui/icon-button';
import {
  DEFAULT_FRAME,
  MAX_ZOOM,
  MIN_ZOOM,
  clampView,
  doorways,
  gateFrontages,
  kindPriority,
  NAME_PAD,
  markerSizes,
  panByPixels,
  planLayout,
  SPARSE_LEVEL,
  SPARSE_PRIORITY,
  pinchFrame,
  pinchView,
  toneFor,
  TONE_FILL,
  viewBoxFor,
  zoomAround,
  type Bounds,
  type FrameSize,
  type LevelView,
  type MapFilterId,
  type MapView,
  type NamePlacement,
  type PinchFrame,
  type PoiView,
  type Segment,
  type ViewState,
  type ZoneView,
} from './map-logic';

export interface RouteLine {
  key: string;
  points: [number, number][];
  ride: boolean;
  active: boolean;
}

export interface RouteConnector {
  key: string;
  x: number;
  y: number;
  toLevel: string;
  label: string;
  direction: 'up' | 'down';
}

export interface MapCanvasProps {
  map: MapView;
  level: LevelView;
  /** Points drawn on this level (filters already applied). */
  pois: readonly PoiView[];
  selectedId?: string;
  fromId?: string;
  toId?: string;
  /** A place highlighted from the list (hover or focus): drawn as a full marker with its label. */
  highlightId?: string;
  routeLines: readonly RouteLine[];
  connectors: readonly RouteConnector[];
  /** Whether a route step is highlighted (dims the rest of the line). */
  stepActive: boolean;
  view: ViewState;
  /** Round 12: the level's first view, where "Reset view" and zero return to. */
  home: ViewState;
  bounds: Bounds;
  onViewChange: (next: ViewState, animate: boolean) => void;
  onSelect: (id: string) => void;
  onLevelChange: (id: string) => void;
  onEscape: () => void;
  /** The level switcher, in the card's top bar. */
  toolbar?: ReactNode;
  /** Round 12: an extra button in the map controls (on a phone, "Find a place"). */
  controlsExtra?: ReactNode;
  /** The words of the honesty chip ("Schematic floor plan, not to scale"). */
  label: string;
  /** The drawing's size in pixels, whenever it changes (the explorer frames each level's first view for it). */
  onFrameChange?: (frame: FrameSize) => void;
  /** Shown over the drawing while another terminal's plan loads (or failed to). */
  overlay?: ReactNode;
  /** The last row of the card on phones: the handle of the list sheet. */
  footer?: ReactNode;
}

type Gesture =
  | {
      kind: 'pan';
      pointer: number;
      x: number;
      y: number;
      view: ViewState;
      moved: boolean;
    }
  | {
      kind: 'pinch';
      from: PinchFrame;
      view: ViewState;
      box: { x: number; y: number; scale: number };
    };

/**
 * The drawn floor plan of one level: areas (public, passenger-only, checkpoints, kerbs), corridors,
 * places and the route, with zoom and pan by buttons, keyboard (arrow keys, plus, minus, zero),
 * mouse drag, one-finger drag and two-finger pinch on touch, and Ctrl or Cmd with the scroll wheel.
 *
 * Round 11 (floor plans): with up to 100 places on a level, places are full markers (an icon in a
 * disc of their category's colour, a button with a label where it fits) only where they do not
 * crowd each other at the current zoom; the rest are small dots until the plan is zoomed in
 * (`declutterMarkers`). The markers are one tab stop: arrow keys move between them. The list of
 * places offers every place as text, so the dots need no buttons of their own.
 */
export function MapCanvas({
  map,
  level,
  pois,
  selectedId,
  fromId,
  toId,
  highlightId,
  routeLines,
  connectors,
  stepActive,
  view,
  home,
  bounds,
  onViewChange,
  onSelect,
  onLevelChange,
  onEscape,
  toolbar,
  controlsExtra,
  label,
  onFrameChange,
  overlay,
  footer,
}: MapCanvasProps) {
  const t = useT();
  // Closing fix: false in the server HTML and while hydrating (the strip's placeholder), true after.
  const hydrated = useHydrated();
  const instructionsId = useId();
  const patternId = `map${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const frameRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLParagraphElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const panRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<(() => void) | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [frame, setFrame] = useState<FrameSize>(DEFAULT_FRAME);
  const [hover, setHover] = useState<string | null>(null);
  const [roving, setRoving] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const gesture = useRef<Gesture | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const suppressClick = useRef(false);
  const frameChange = useRef(onFrameChange);
  useEffect(() => {
    frameChange.current = onFrameChange;
  });

  // Round 12: the frame's size and what lies over it: on a phone the honesty chip and the map
  // controls take a band at the top (an inset: the first view frames the places below it); on a
  // desktop the chip covers a corner (no place, name or count is drawn under it).
  useEffect(() => {
    const element = frameRef.current;
    if (!element) return;
    const measure = () => {
      const rect = element.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const chip = chipRef.current?.getBoundingClientRect();
      const controls = controlsRef.current?.getBoundingClientRect();
      const panPad = panRef.current?.getBoundingClientRect();
      const next: FrameSize = {
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      };
      // Below 1024 px the chip and the controls lie over the drawing's top: a band the first view frames below.
      if (!window.matchMedia('(min-width: 64rem)').matches) {
        const bottom = Math.max(...[chip, controls].map((box) => (box && box.width > 0 ? box.bottom - rect.top : 0)));
        if (bottom > 0) next.inset = { top: Math.round(bottom + 4) };
      }
      // From 640 px the pan buttons cover the bottom right corner: nothing is drawn under them.
      if (panPad && panPad.width > 0)
        next.occluded = [
          {
            x1: Math.round(panPad.left - rect.left - 4),
            y1: Math.round(panPad.top - rect.top - 4),
            x2: Math.round(panPad.right - rect.left + 4),
            y2: Math.round(panPad.bottom - rect.top + 4),
          },
        ];
      setFrame(next);
      frameChange.current?.(next);
    };
    measureRef.current = measure;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const part of [chipRef.current, controlsRef.current, panRef.current]) if (part) observer.observe(part);
    return () => observer.disconnect();
  }, []);
  // The pan buttons move beside a chosen place's card: measure again when it opens or closes.
  const cardOpen = Boolean(selectedId);
  useEffect(() => {
    measureRef.current?.();
  }, [cardOpen]);

  const { radius, icon: iconSize, font } = markerSizes(frame);
  const hot = hover ?? highlightId ?? null;

  // The route in screen pixels: names keep off it (critique-redesign2 item 5, V6 item 4).
  const layoutBox = viewBoxFor(view, bounds, frame);
  const segments = useMemo(() => {
    const out: Segment[] = [];
    for (const line of routeLines) {
      for (let index = 1; index < line.points.length; index++) {
        const [ax, ay] = line.points[index - 1];
        const [bx, by] = line.points[index];
        out.push([(ax - layoutBox.x) * layoutBox.scale, (ay - layoutBox.y) * layoutBox.scale, (bx - layoutBox.x) * layoutBox.scale, (by - layoutBox.y) * layoutBox.scale]);
      }
    }
    return out;
  }, [routeLines, layoutBox.x, layoutBox.y, layoutBox.scale]);

  // Polish 0 (critique 11-0, blocker 2): a level with fewer than six places is a labelled row.
  const levelCount = useMemo(() => map.pois.filter((poi) => poi.level === level.id).length, [map.pois, level.id]);
  const sparse = levelCount < SPARSE_LEVEL;
  const emphasis = (id: string) => (id === selectedId ? 100 : id === toId || id === fromId ? 90 : id === hot ? 80 : sparse ? SPARSE_PRIORITY : 0);
  const zones = map.zones.filter((zone) => zone.level === level.id);
  const islands = map.pois.filter((poi) => poi.level === level.id && poi.kind === 'check-in');
  // A check-in row's letters, written in its island's top end: names keep off them.
  const islandWords = islands.map((poi) => {
    const x = (poi.x - layoutBox.x) * layoutBox.scale;
    const top = (poi.y - ISLAND_HALF - layoutBox.y) * layoutBox.scale;
    return { x1: x - 12, y1: top - 2, x2: x + 12, y2: top + 34 };
  });
  // Round 12 (critique 11-1, issues 3 and 4): markers, dots, names, area names and the counts of
  // unnamed places, laid out together (`planLayout`, shared with the unit tests).
  const plan = planLayout({
    zones,
    pois,
    sparse,
    view,
    bounds,
    frame,
    radius,
    font,
    emphasis: (id) => (id === selectedId ? 100 : id === toId || id === fromId ? 90 : id === hot ? 80 : 0),
    segments,
    reserved: islandWords,
    badgeTexts: (counts, total, byKind) => {
      const plain = t('mapPages.canvas.morePlaces', { count: total });
      if (!byKind) return [plain];
      const key: Partial<Record<MapFilterId, 'mapPages.canvas.groupShops' | 'mapPages.canvas.groupFood'>> = {
        shops: 'mapPages.canvas.groupShops',
        food: 'mapPages.canvas.groupFood',
      };
      const named = counts.filter((item) => key[item.filter]).slice(0, 2);
      const rest = total - named.reduce((sum, item) => sum + item.count, 0);
      const words = [...named.map((item) => t.count(key[item.filter]!, item.count)), ...(rest > 0 ? [t.count('mapPages.canvas.groupOther', rest)] : [])];
      return named.length > 0 ? [words.join(' · '), plain] : [plain];
    },
  });
  const box = plan.box;
  const u = 1 / box.scale;
  const toScreen = (x: number, y: number) => ({
    x: (x - box.x) * box.scale,
    y: (y - box.y) * box.scale,
  });
  const { markers, dots, zoneLabels, names, badges } = plan;
  // A landmark's words (map units, centred) are drawn only where no place's name lies.
  const clearOfNames = (x: number, y: number, width: number) => {
    const sx = (x - box.x) * box.scale;
    const sy = (y - box.y) * box.scale;
    return ![...names.values()].some(({ box: b }) => b.x1 < sx + width / 2 && sx - width / 2 < b.x2 && b.y1 < sy + 9 && sy - 9 < b.y2);
  };
  const trackNamed = (zone: ZoneView) =>
    zone.shape.type === 'rect' && clearOfNames(zone.shape.x + zone.shape.width + 6 * u + (zone.name.length * 8) / 2 / box.scale, zone.shape.y + zone.shape.height / 2, zone.name.length * 8 + 4);

  // Ctrl or Cmd + wheel (and trackpad pinch) zooms around the pointer; a plain wheel scrolls the page.
  const latest = useRef({ view, bounds, box, frame, onViewChange });
  useEffect(() => {
    latest.current = { view, bounds, box, frame, onViewChange };
  });
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const { view: current, bounds: currentBounds, box: currentBox, onViewChange: change } = latest.current;
      const rect = svg.getBoundingClientRect();
      const anchor = {
        x: currentBox.x + (event.clientX - rect.left) / currentBox.scale,
        y: currentBox.y + (event.clientY - rect.top) / currentBox.scale,
      };
      change(zoomAround(current, Math.exp(-event.deltaY * 0.01), anchor, currentBounds), false);
    };
    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onWheel);
  }, []);

  const zoomToZone = (zone: ZoneView) => {
    const xs = zone.shape.type === 'rect' ? [zone.shape.x, zone.shape.x + zone.shape.width] : zone.shape.points.map(([x]) => x);
    const ys = zone.shape.type === 'rect' ? [zone.shape.y, zone.shape.y + zone.shape.height] : zone.shape.points.map(([, y]) => y);
    const base = box.scale / view.k;
    const fit = Math.min(frame.width / ((Math.max(...xs) - Math.min(...xs)) * 0.75), frame.height / ((Math.max(...ys) - Math.min(...ys)) * 0.75));
    const k = Math.min(MAX_ZOOM, Math.max(view.k * 1.6, fit / base));
    onViewChange(
      clampView(
        {
          k,
          cx: (Math.min(...xs) + Math.max(...xs)) / 2,
          cy: (Math.min(...ys) + Math.max(...ys)) / 2,
        },
        bounds,
      ),
      true,
    );
  };

  // The walkways between areas. Round 11: the walk graph's spokes to each published shop and
  // service, and dead ends to unpublished lift cores, are routing only, not drawn. Round 12
  // (critique 11-1, issue 4): the walk graph is drawn only under a route; otherwise the building
  // shows its doorways, where a walkway crosses from one area to another.
  const showWalks = routeLines.length > 0;
  const { corridors, doors } = useMemo(() => {
    const nodes = new Map(map.nodes.map((node) => [node.id, node]));
    const places = new Set(map.pois.map((poi) => poi.node));
    const published = new Set(map.pois.filter((poi) => poi.precision).map((poi) => poi.node));
    const walks = map.edges.filter((edge) => {
      const a = nodes.get(edge.from);
      const b = nodes.get(edge.to);
      return edge.kind === 'walk' && a?.level === level.id && b?.level === level.id;
    });
    const degree = new Map<string, number>();
    for (const edge of walks) for (const id of [edge.from, edge.to]) degree.set(id, (degree.get(id) ?? 0) + 1);
    let d = '';
    for (const edge of walks) {
      if (published.has(edge.from) || published.has(edge.to)) continue;
      if (![edge.from, edge.to].every((id) => places.has(id) || (degree.get(id) ?? 0) >= 2)) continue;
      const a = nodes.get(edge.from)!;
      const b = nodes.get(edge.to)!;
      d += `M${a.x} ${a.y}L${b.x} ${b.y}`;
    }
    const levelZones = map.zones.filter((zone) => zone.level === level.id);
    return {
      corridors: d,
      doors: doorways(
        walks.map((edge) => [nodes.get(edge.from)!, nodes.get(edge.to)!] as const),
        levelZones,
      ),
    };
  }, [map.nodes, map.edges, map.pois, map.zones, level.id]);

  // Round 12: the published landmarks the zone data has, drawn as named shapes: check-in rows as
  // islands (`islands`, above), gate frontages along the piers, the Aerotrain's track. Positions stay schematic.
  const frontages = gateFrontages(
    zones,
    map.pois.filter((poi) => poi.level === level.id && poi.kind === 'gate'),
    bounds,
    (letters) => t('mapPages.canvas.gates', { gates: letters.join(' · ') }),
  );

  // Round 11 verification: a pan or zoom step (keys and buttons) starts from where the previous step
  // is heading while its 280 ms animation runs, not from the frame being shown, so pressing + three
  // times quickly zooms three whole steps (it lost part of each step, `floor-plan-round11.spec.ts`
  // "keyboard: the plan zooms...").
  const aim = useRef<{ view: ViewState; at: number } | null>(null);
  const stepFrom = () => (aim.current && performance.now() - aim.current.at < 320 ? aim.current.view : view);
  const step = (next: ViewState) => {
    aim.current = { view: next, at: performance.now() };
    onViewChange(next, true);
  };
  const pan = (dx: number, dy: number) => {
    const from = stepFrom();
    step(panByPixels(from, dx, dy, box.scale * (from.k / view.k), bounds));
  };
  const zoom = (factor: number) => {
    const from = stepFrom();
    step(zoomAround(from, factor, { x: from.cx, y: from.cy }, bounds));
  };
  const reset = () => step(home);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const step = event.shiftKey ? 0.4 : 0.18;
    const actions: Record<string, () => void> = {
      ArrowUp: () => pan(0, -frame.height * step),
      ArrowDown: () => pan(0, frame.height * step),
      ArrowLeft: () => pan(-frame.width * step, 0),
      ArrowRight: () => pan(frame.width * step, 0),
      '+': () => zoom(1.5),
      '=': () => zoom(1.5),
      '-': () => zoom(1 / 1.5),
      _: () => zoom(1 / 1.5),
      '0': reset,
      Escape: onEscape,
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };

  /* ----- pointer: drag to pan (mouse, one finger), pinch to zoom (two fingers) ----- */

  const local = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  const startPinch = () => {
    const [a, b] = [...pointers.current.values()];
    gesture.current = {
      kind: 'pinch',
      from: pinchFrame(a, b),
      view,
      box: { x: box.x, y: box.y, scale: box.scale },
    };
    suppressClick.current = true;
  };
  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (pointers.current.size === 0) suppressClick.current = false;
    const point = local(event);
    pointers.current.set(event.pointerId, point);
    if (pointers.current.size === 1)
      gesture.current = {
        kind: 'pan',
        pointer: event.pointerId,
        x: point.x,
        y: point.y,
        view,
        moved: false,
      };
    else if (pointers.current.size === 2) startPinch();
  };
  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    const point = local(event);
    pointers.current.set(event.pointerId, point);
    const current = gesture.current;
    if (!current) return;
    if (current.kind === 'pinch') {
      if (pointers.current.size < 2) return;
      const [a, b] = [...pointers.current.values()];
      onViewChange(pinchView(current.view, current.box, frame, current.from, pinchFrame(a, b), bounds), false);
      return;
    }
    if (current.pointer !== event.pointerId) return;
    const dx = point.x - current.x;
    const dy = point.y - current.y;
    if (!current.moved) {
      if (Math.hypot(dx, dy) < 5) return;
      current.moved = true;
      suppressClick.current = true;
      setDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    onViewChange(panByPixels(current.view, -dx, -dy, box.scale, bounds), false);
  };
  const endPointer = (event: PointerEvent<SVGSVGElement>) => {
    if (!pointers.current.delete(event.pointerId)) return;
    if (pointers.current.size === 1 && gesture.current?.kind === 'pinch') {
      // One finger left after a pinch: it pans on from where the view is now.
      const [[id, point]] = [...pointers.current.entries()];
      gesture.current = {
        kind: 'pan',
        pointer: id,
        x: point.x,
        y: point.y,
        view: latest.current.view,
        moved: true,
      };
      return;
    }
    if (pointers.current.size === 0) {
      gesture.current = null;
      setDragging(false);
    }
  };

  /* ----- markers: one tab stop, arrow keys move between them ----- */

  // The places' one tab stop: the chosen place, else the most important one, the highest first.
  const tabStop = markers.some((poi) => poi.id === roving)
    ? roving
    : (markers.find((poi) => poi.id === selectedId) ?? [...markers].sort((a, b) => kindPriority(b.kind) - kindPriority(a.kind) || a.y - b.y || a.id.localeCompare(b.id))[0])?.id;

  const moveFocus = (fromPoi: PoiView, key: string) => {
    const origin = toScreen(fromPoi.x, fromPoi.y);
    const direction = {
      ArrowRight: [1, 0],
      ArrowLeft: [-1, 0],
      ArrowDown: [0, 1],
      ArrowUp: [0, -1],
    }[key];
    if (!direction) return false;
    let best: { id: string; score: number } | null = null;
    for (const poi of markers) {
      if (poi.id === fromPoi.id) continue;
      const point = toScreen(poi.x, poi.y);
      if (point.x < 0 || point.y < 0 || point.x > frame.width || point.y > frame.height) continue;
      const dx = point.x - origin.x;
      const dy = point.y - origin.y;
      const along = dx * direction[0] + dy * direction[1];
      if (along <= 0) continue;
      const across = Math.abs(dx * direction[1] - dy * direction[0]);
      const score = along + across * 2;
      if (!best || score < best.score) best = { id: poi.id, score };
    }
    if (!best) return true;
    setRoving(best.id);
    const element = svgRef.current?.querySelector(`[data-poi="${CSS.escape(best.id)}"]`);
    if (element instanceof SVGElement) element.focus();
    return true;
  };

  const markerLabel = (poi: PoiView) => {
    const base = t('mapPages.canvas.marker', {
      name: poi.name,
      kind: poi.kindLabel,
      level: level.name,
    });
    if (poi.id === fromId) return `${t('mapPages.canvas.markerStart')}: ${base}`;
    if (poi.id === toId) return `${t('mapPages.canvas.markerEnd')}: ${base}`;
    return base;
  };

  const ordered = [...markers].sort((a, b) => emphasis(a.id) - emphasis(b.id));

  return (
    <div
      data-plan-card=""
      className={cn(
        'grid grid-cols-1 overflow-hidden border-line bg-surface lg:rounded-3xl lg:border lg:shadow-md',
        // Round 12 (critique 11-1, issue 1): on a phone the card runs edge to edge and is the height
        // of the screen between the sticky bars; the drawing takes all of it under the level tabs.
        'max-lg:-mx-gutter max-lg:h-[calc(100svh-8rem)] max-lg:min-h-[30rem] max-lg:grid-rows-[auto_minmax(0,1fr)] max-lg:border-y',
      )}
    >
      {/* The card's top edge: the level tabs, the honesty chip and the zoom controls. From 1024 px
          they share the bar; on a phone the chip and the controls sit over the drawing's top
          corners (positioned from this bar), so the drawing starts right under the tabs. */}
      <div className="relative flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-2 py-1 lg:px-3 lg:py-2">
        <div className="min-w-0 flex-1">{toolbar}</div>
        {/* Round 4 (6.1.6): the honesty chip is never over a place. Round 11: it names the floor
            plan. Round 12 (critique 11-1, issue 1): it is inside the drawing's top edge, the
            drawing framing its places below it on a phone (`FrameSize.inset`). */}
        <p
          ref={chipRef}
          data-map-disclaimer=""
          className="type-caption z-10 inline-flex min-w-0 items-center gap-1.5 rounded-2xl bg-fill px-3 py-1.5 font-medium text-ink-2 max-lg:pointer-events-none max-lg:absolute max-lg:top-[calc(100%+0.5rem)] max-lg:left-2 max-lg:max-w-[calc(100%-11.5rem)] max-lg:bg-surface/95 max-lg:shadow-sm max-lg:ring-1 max-lg:ring-line"
        >
          <Icon name="flask-conical" size="xs" strokeWidth={2} className="shrink-0" />
          {label}
        </p>
        <div
          ref={controlsRef}
          role="group"
          aria-label={t('mapPages.canvas.controls')}
          className="z-10 flex shrink-0 items-center justify-center gap-0.5 rounded-2xl bg-page-subtle p-1 max-lg:absolute max-lg:top-[calc(100%+0.5rem)] max-lg:right-2 max-lg:bg-surface/95 max-lg:shadow-md"
        >
          {controlsExtra}
          <IconButton size="sm" icon="zoom-out" label={t('map.zoomOut')} onClick={() => zoom(1 / 1.6)} disabled={view.k <= MIN_ZOOM + 0.001} />
          <IconButton size="sm" icon="zoom-in" label={t('map.zoomIn')} onClick={() => zoom(1.6)} disabled={view.k >= MAX_ZOOM - 0.001} />
          <IconButton size="sm" icon="locate-fixed" label={t('map.resetView')} onClick={reset} />
        </div>
      </div>
      <div
        ref={frameRef}
        data-plan-frame=""
        onKeyDown={onKeyDown}
        className={cn(
          // Round 12: from 1024 px the drawing is the card's full width and min(72vh, 46rem) tall.
          'relative min-h-0 w-full overflow-hidden border-t border-line bg-surface-sunken lg:h-[min(72vh,46rem)] lg:min-h-[26rem]',
          'has-[[data-map-surface]:focus-visible]:focus-ring-inset',
        )}
      >
        {/* Closing fix (VA6 item 5): the skip link comes before the drawing and shows over its corner. */}
        <a
          href="#map-places"
          onKeyDown={(event) => event.stopPropagation()}
          className="type-body-sm sr-only rounded-pill bg-ink px-4 py-2.5 font-semibold text-page shadow-lg focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-20 focus:px-4 focus:py-2.5 focus-visible:focus-ring"
        >
          {t('mapPages.canvas.skipToList')}
        </a>
        <p id={instructionsId} className="sr-only">
          {t('mapPages.canvas.instructions')}
        </p>
        <svg
          ref={svgRef}
          data-map-surface=""
          role="group"
          aria-label={t('mapPages.canvas.label', { level: level.name })}
          aria-describedby={instructionsId}
          tabIndex={0}
          viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
          preserveAspectRatio="xMidYMid meet"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          onDoubleClick={(event) => {
            if ((event.target as Element).closest('[data-poi]')) return;
            const rect = event.currentTarget.getBoundingClientRect();
            onViewChange(
              zoomAround(
                view,
                1.6,
                {
                  x: box.x + (event.clientX - rect.left) / box.scale,
                  y: box.y + (event.clientY - rect.top) / box.scale,
                },
                bounds,
              ),
              true,
            );
          }}
          className={cn('absolute inset-0 size-full touch-none outline-none select-none', dragging ? 'cursor-grabbing' : 'cursor-grab')}
        >
          <defs>
            <pattern id={`${patternId}-dots`} width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" className="fill-line-strong" />
            </pattern>
            <pattern id={`${patternId}-hatch`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="12" className="stroke-primary-ink" strokeWidth="1.5" strokeOpacity="0.14" />
            </pattern>
            <pattern id={`${patternId}-control`} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
              <line x1="0" y1="0" x2="0" y2="10" className="stroke-gold-ink" strokeWidth="3" strokeOpacity="0.22" />
            </pattern>
          </defs>
          <rect x={-2000} y={-2000} width={5000} height={4600} fill={`url(#${patternId}-dots)`} opacity={0.55} />

          <g aria-hidden="true">
            {/* The building's footprint: a soft shadow under the halls and piers. */}
            {zones
              .filter((zone) => zone.kind !== 'kerb' && zone.kind !== 'link')
              .map((zone) => (
                <ZoneShape key={`${zone.id}-shadow`} zone={zone} className="fill-line" transform={`translate(${3 * u} ${4 * u})`} />
              ))}
            {zones.map((zone) => (zone.track ? <Track key={zone.id} zone={zone} u={u} named={trackNamed(zone)} /> : <Zone key={zone.id} zone={zone} patternId={patternId} />))}
            {/* Round 12: doorways where a walkway crosses from one area to another (kerb doors among them). */}
            {doors.map((door) => (
              <g key={door.key} data-doorway="">
                <line
                  x1={door.x - door.dx * 8 * u}
                  y1={door.y - door.dy * 8 * u}
                  x2={door.x + door.dx * 8 * u}
                  y2={door.y + door.dy * 8 * u}
                  className="stroke-surface"
                  strokeWidth={4}
                  vectorEffect="non-scaling-stroke"
                />
                {[-1, 1].map((end) => (
                  <line
                    key={end}
                    x1={door.x + door.dx * 8 * u * end - door.dy * 4 * u}
                    y1={door.y + door.dy * 8 * u * end + door.dx * 4 * u}
                    x2={door.x + door.dx * 8 * u * end + door.dy * 4 * u}
                    y2={door.y + door.dy * 8 * u * end - door.dx * 4 * u}
                    className="stroke-ink-2"
                    strokeWidth={1.5}
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </g>
            ))}
            {/* Round 12: published landmarks. Check-in rows (as Malaysia Airlines publishes them) as islands. */}
            {islands.map((poi) => {
              const letters = rowLetters(poi.name).split(' ').filter(Boolean);
              return (
                <g key={poi.id} data-landmark="check-in">
                  <rect x={poi.x - 8} y={poi.y - ISLAND_HALF} width={16} height={ISLAND_HALF * 2} rx={4} className="fill-ink-2 stroke-surface" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
                  {letters.map((letter, index) => (
                    <text key={letter} x={poi.x} y={poi.y - ISLAND_HALF + (14 + index * 14) * u} textAnchor="middle" fontSize={12 * u} className="fill-surface font-sans font-bold">
                      {letter}
                    </text>
                  ))}
                </g>
              );
            })}
            {/* Round 12: the gates along each pier, as the zone or the gate's own record publishes them. */}
            {frontages.map((band) => (
              <g key={band.key} data-landmark="gates">
                <rect
                  x={band.x1}
                  y={band.y - 5 * u}
                  width={band.x2 - band.x1}
                  height={10 * u}
                  rx={5 * u}
                  className="fill-primary-soft stroke-primary"
                  strokeWidth={1.5}
                  vectorEffect="non-scaling-stroke"
                />
                {band.text &&
                (band.x2 - band.x1) * box.scale > band.text.length * 7.4 + 16 &&
                clearOfNames((band.x1 + band.x2) / 2, band.y + (band.outward > 0 ? 18 : -16) * u, band.text.length * 7.4 + 8) ? (
                  <text
                    x={(band.x1 + band.x2) / 2}
                    y={band.y + (band.outward > 0 ? 22 : -12) * u}
                    textAnchor="middle"
                    fontSize={11 * u}
                    letterSpacing={0.6 * u}
                    strokeWidth={3.5 * u}
                    strokeLinejoin="round"
                    className="fill-primary-ink stroke-surface font-sans font-bold uppercase [paint-order:stroke]"
                  >
                    {band.text}
                  </text>
                ) : null}
              </g>
            ))}
            {showWalks ? (
              <path d={corridors} className="fill-none stroke-line-control" strokeOpacity={0.55} strokeWidth={2} strokeDasharray="1 5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            ) : null}
            {zoneLabels.map((item) => (
              <text
                key={item.id}
                x={item.x}
                y={item.y}
                textAnchor={item.anchor}
                fontSize={10.5 * u}
                letterSpacing={0.9 * u}
                strokeWidth={3.5 * u}
                strokeLinejoin="round"
                className="fill-ink-2 stroke-surface font-sans font-semibold uppercase [paint-order:stroke]"
              >
                {item.text}
              </text>
            ))}
          </g>

          <g aria-hidden="true">
            {routeLines.map((line) => {
              const points = line.points.map(([x, y]) => `${x},${y}`).join(' ');
              const dim = stepActive && !line.active;
              return (
                // Round 10 (motion): a walked leg draws itself from its start (`route-draw`); a ride fades in.
                <g key={line.key} className={cn('transition-opacity duration-base', line.ride && 'animate-fade-in', dim && 'opacity-35')}>
                  <polyline
                    points={points}
                    pathLength={line.ride ? undefined : 1}
                    className={cn('fill-none stroke-surface', !line.ride && 'route-draw')}
                    strokeWidth={line.active ? 16 : 13}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  <polyline
                    points={points}
                    pathLength={line.ride ? undefined : 1}
                    className={cn('fill-none stroke-primary', !line.ride && 'route-draw')}
                    strokeWidth={line.active ? 9 : 6.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={line.ride ? '0.1 11' : undefined}
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              );
            })}
          </g>

          {/* Places too close together to show at this zoom: dots. A click zooms in on one. */}
          <g aria-hidden="true">
            {dots.map((poi) => (
              <circle
                key={poi.id}
                data-dot={poi.id}
                cx={poi.x}
                cy={poi.y}
                r={4.5 * u}
                strokeWidth={1.5 * u}
                className={cn('cursor-zoom-in stroke-surface', TONE_FILL[toneFor(poi.filter)])}
                onClick={() => {
                  if (suppressClick.current) return;
                  onViewChange(zoomAround(view, 2, { x: poi.x, y: poi.y }, bounds), true);
                }}
              />
            ))}
          </g>

          {/* Polish 0, round 12: an area's places without a name at this zoom, counted under the
              area's name (by kind on the piers and the satellite); a tap zooms in on the area. */}
          <g aria-hidden="true">
            {badges.map((badge) => (
              <g
                key={badge.zone.id}
                data-zone-badge={badge.zone.id}
                transform={`translate(${box.x + badge.x / box.scale} ${box.y + badge.y / box.scale}) scale(${u})`}
                className="cursor-zoom-in"
                onClick={() => {
                  if (!suppressClick.current) zoomToZone(badge.zone);
                }}
              >
                <rect x={0} y={-12} width={badge.width} height={24} rx={12} className="fill-surface stroke-line-strong" strokeWidth={1} />
                <text x={10} y={4.5} fontSize={12} className="fill-ink-2 font-sans font-semibold">
                  {badge.text}
                </text>
              </g>
            ))}
          </g>

          <g>
            {ordered.map((poi) => {
              const selected = poi.id === selectedId;
              const isEnd = poi.id === toId;
              const isStart = poi.id === fromId;
              const emphasised = selected || isEnd || isStart;
              const name = names.get(poi.id);
              return (
                <g
                  key={poi.id}
                  data-poi={poi.id}
                  role="button"
                  tabIndex={poi.id === tabStop ? 0 : -1}
                  aria-label={markerLabel(poi)}
                  aria-pressed={selected}
                  transform={`translate(${poi.x} ${poi.y}) scale(${u})`}
                  className="group/marker cursor-pointer outline-none"
                  onClick={() => {
                    if (!suppressClick.current) onSelect(poi.id);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      event.stopPropagation();
                      onSelect(poi.id);
                      return;
                    }
                    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
                    if (moveFocus(poi, event.key)) {
                      event.preventDefault();
                      event.stopPropagation();
                    }
                  }}
                  onPointerEnter={() => setHover(poi.id)}
                  onPointerLeave={() => setHover((current) => (current === poi.id ? null : current))}
                  onFocus={() => {
                    setRoving(poi.id);
                    setHover(poi.id);
                  }}
                  onBlur={() => setHover((current) => (current === poi.id ? null : current))}
                >
                  {/* The name's pill is drawn first, so the disc sits on its end. */}
                  {name ? <NamePill text={poi.short} placement={name} x={toScreen(poi.x, poi.y).x} y={toScreen(poi.x, poi.y).y} radius={radius} font={font} strong={emphasised} /> : null}
                  <Marker poi={poi} radius={radius} iconSize={iconSize} variant={isEnd ? 'end' : isStart ? 'start' : selected ? 'selected' : poi.id === hot ? 'hot' : 'default'} />
                </g>
              );
            })}
          </g>
        </svg>
        {/* Round 11: on a phone the plan pans by dragging, by a tap on a dot (which zooms in on it) or
            from the list; from 640 px these four buttons pan it too (and the arrow keys everywhere).
            Round 12: in the drawing's bottom right corner, where no place is drawn under them. */}
        <div
          ref={panRef}
          role="group"
          aria-label={t('mapPages.canvas.panControls')}
          className={cn(
            'absolute right-2 bottom-2 z-10 flex items-center gap-0.5 rounded-2xl bg-surface/95 p-1 shadow-md ring-1 ring-line max-sm:hidden',
            // A chosen place's card is docked at the right from 768 px (under it, at the foot): the buttons keep clear of it.
            selectedId && 'max-md:hidden md:right-[23.75rem]',
          )}
        >
          <IconButton size="sm" icon="arrow-left" label={t('mapPages.canvas.panLeft')} onClick={() => pan(-frame.width * 0.25, 0)} />
          <IconButton size="sm" icon="arrow-up" label={t('mapPages.canvas.panUp')} onClick={() => pan(0, -frame.height * 0.25)} />
          <IconButton size="sm" icon="arrow-down" label={t('mapPages.canvas.panDown')} onClick={() => pan(0, frame.height * 0.25)} />
          <IconButton size="sm" icon="arrow-right" label={t('mapPages.canvas.panRight')} onClick={() => pan(frame.width * 0.25, 0)} />
        </div>
        {overlay}
      </div>

      {/* Polish (critique-redesign2 item 4): where the route changes level, as buttons in a strip
          under the drawing, never floating over a place or its label. */}
      {connectors.length > 0 ? (
        <div data-route-connectors="" className={STRIP_CLASSES}>
          <span className={STRIP_LABEL_CLASSES}>{t('mapPages.canvas.continues')}</span>
          {connectors.map((connector) => (
            <button key={connector.key} type="button" onClick={() => onLevelChange(connector.toLevel)} className={STRIP_BUTTON_CLASSES}>
              <Icon name={connector.direction === 'up' ? 'arrow-up' : 'arrow-down'} size="xs" strokeWidth={2.25} />
              {t('mapPages.canvas.toLevel', { level: connector.label })}
            </button>
          ))}
        </div>
      ) : !hydrated ? (
        <>
          {/* Closing fix: the strip's room, held from the first paint when the address has a route
              that will show it (see `MAP_ROUTE_STRIP_SCRIPT`). Hidden in the HTML, gone once hydrated. */}
          <div
            data-route-strip-placeholder=""
            data-terminal={map.terminal}
            data-levels={JSON.stringify(Object.fromEntries(map.pois.map((poi) => [poi.id, poi.level])))}
            hidden
            aria-hidden="true"
            suppressHydrationWarning
            className={cn(STRIP_CLASSES, '[&>*]:invisible')}
          >
            <span className={STRIP_LABEL_CLASSES}>{t('mapPages.canvas.continues')}</span>
            <span className={STRIP_BUTTON_CLASSES}>
              <Icon name="arrow-down" size="xs" strokeWidth={2.25} />
              {t('mapPages.canvas.toLevel', {
                level: map.levels[0]?.label ?? '',
              })}
            </span>
          </div>
          <script suppressHydrationWarning type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'} dangerouslySetInnerHTML={{ __html: MAP_ROUTE_STRIP_SCRIPT }} />
        </>
      ) : null}
      {footer ? <div className="lg:hidden">{footer}</div> : null}
    </div>
  );
}

/** The "route continues" strip, its words and its buttons (shared with its placeholder). */
const STRIP_CLASSES = 'col-span-full flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-line bg-surface px-4 py-2.5';
const STRIP_LABEL_CLASSES = 'type-body-sm text-ink-2 max-sm:w-full';
const STRIP_BUTTON_CLASSES =
  'type-caption inline-flex min-h-8 items-center gap-1 rounded-pill bg-primary px-3 font-semibold whitespace-nowrap text-on-primary shadow-sm hover:bg-primary-hover focus-visible:focus-ring touch:min-h-11';

function ZoneShape({ zone, className, transform, fill, ...rest }: { zone: ZoneView; className?: string; transform?: string; fill?: string; strokeWidth?: number; strokeDasharray?: string }) {
  const shared = {
    className,
    transform,
    fill,
    vectorEffect: 'non-scaling-stroke' as const,
    ...rest,
  };
  if (zone.shape.type === 'rect') return <rect x={zone.shape.x} y={zone.shape.y} width={zone.shape.width} height={zone.shape.height} rx={8} {...shared} />;
  return <polygon points={zone.shape.points.map(([x, y]) => `${x},${y}`).join(' ')} strokeLinejoin="round" {...shared} />;
}

/**
 * One area of the plan. Public areas are white halls with walls; passenger-only areas (piers,
 * the satellite) are tinted and hatched; an area with a security, immigration or customs point is
 * a control area, striped in gold with a dashed gold line; kerbs are roads with a centre line;
 * transport areas and links are quieter. Every fill also has a pattern or line, so the key does
 * not rest on colour alone.
 */
function Zone({ zone, patternId }: { zone: ZoneView; patternId: string }) {
  if (zone.checkpoint) {
    return (
      <g>
        <ZoneShape zone={zone} className="fill-gold-soft stroke-gold-ink" strokeWidth={2} strokeDasharray="7 4" />
        <ZoneShape zone={zone} fill={`url(#${patternId}-control)`} />
      </g>
    );
  }
  if (zone.kind === 'kerb' && zone.shape.type === 'rect') {
    const { x, y, width, height } = zone.shape;
    const horizontal = width >= height;
    return (
      <g>
        <ZoneShape zone={zone} className="fill-fill stroke-line-control" strokeWidth={1.25} />
        <line
          x1={horizontal ? x + 12 : x + width / 2}
          y1={horizontal ? y + height / 2 : y + 12}
          x2={horizontal ? x + width - 12 : x + width / 2}
          y2={horizontal ? y + height / 2 : y + height - 12}
          className="stroke-surface"
          strokeWidth={2}
          strokeDasharray="10 8"
          vectorEffect="non-scaling-stroke"
        />
      </g>
    );
  }
  if (zone.tone === 'airside') {
    return (
      <g>
        <ZoneShape zone={zone} className="fill-primary-soft stroke-line-control" strokeWidth={1.75} />
        <ZoneShape zone={zone} fill={`url(#${patternId}-hatch)`} />
      </g>
    );
  }
  if (zone.tone === 'link') return <ZoneShape zone={zone} className="fill-page-subtle stroke-line-control" strokeWidth={1.25} strokeDasharray="5 4" />;
  return <ZoneShape zone={zone} className="fill-surface stroke-line-control" strokeWidth={1.75} />;
}

function Marker({ poi, radius, iconSize, variant }: { poi: PoiView; radius: number; iconSize: number; variant: 'default' | 'hot' | 'selected' | 'start' | 'end' }) {
  const illustrative = poi.provenance === 'demo';
  const tone = TONE_FILL[toneFor(poi.filter)];
  if (variant === 'end') {
    const r = radius + 2;
    const cy = -(r + 10);
    return (
      <>
        <circle cy={cy} r={r + 7} className="fill-none stroke-focus opacity-0 group-focus-visible/marker:opacity-100" strokeWidth={3} />
        <path
          d={`M0 0 C${-r * 0.35} ${-r * 0.6} ${-r} ${cy + r * 0.55} ${-r} ${cy} A${r} ${r} 0 1 1 ${r} ${cy} C${r} ${cy + r * 0.55} ${r * 0.35} ${-r * 0.6} 0 0 Z`}
          className="fill-primary stroke-surface"
          strokeWidth={2}
        />
        <g transform={`translate(${-iconSize / 2} ${cy - iconSize / 2})`}>
          <Icon name={poi.kind} className="text-on-primary" width={iconSize} height={iconSize} style={{ width: iconSize, height: iconSize }} strokeWidth={2} />
        </g>
      </>
    );
  }
  const strong = variant === 'selected' || variant === 'start';
  const r = strong ? radius + 2 : variant === 'hot' ? radius + 1 : radius;
  const gate = poi.kind === 'gate';
  return (
    <>
      <circle r={r + 8} className="fill-none stroke-focus opacity-0 group-focus-visible/marker:opacity-100" strokeWidth={3} />
      {strong ? <circle r={r + 9} className="fill-ink/15" /> : null}
      {strong ? <circle r={r + 4} className={cn('fill-none', variant === 'start' ? 'stroke-leaf' : 'stroke-ink')} strokeWidth={3} /> : null}
      {/* An illustrative position (no source places it) has a dashed ring. */}
      {illustrative && !strong ? <circle r={r + 3.5} className="fill-none stroke-ink" strokeWidth={1.5} strokeDasharray="3 2.4" /> : null}
      {gate ? (
        <rect x={-r} y={-r} width={r * 2} height={r * 2} rx={5} className={cn(tone, 'stroke-surface')} strokeWidth={2} />
      ) : (
        <circle r={r} className={cn(tone, 'stroke-surface transition-[r] duration-fast group-hover/marker:stroke-ink')} strokeWidth={2} />
      )}
      <g transform={`translate(${-iconSize / 2} ${-iconSize / 2})`}>
        <Icon name={poi.kind} className="text-surface" width={iconSize} height={iconSize} style={{ width: iconSize, height: iconSize }} strokeWidth={2} />
      </g>
    </>
  );
}

/** Half a check-in island's length, in map units. */
const ISLAND_HALF = 56;

/** The letters of a check-in row from its name ("Check-in Row B", "Rows F and G", "Barisan F dan G"). */
function rowLetters(name: string): string {
  const match = /\b([A-Z])\b(?:\s+(?:and|dan)\s+([A-Z])\b)?/.exec(name);
  return match ? [match[1], match[2]].filter(Boolean).join(' ') : '';
}

/** The Aerotrain's track: rails along its published link, with its name beside it. */
function Track({ zone, u, named }: { zone: ZoneView; u: number; named: boolean }) {
  if (zone.shape.type !== 'rect') return null;
  const { x, y, width, height } = zone.shape;
  const tall = height >= width;
  const rails = tall ? [x + width * 0.3, x + width * 0.7] : [y + height * 0.3, y + height * 0.7];
  return (
    <g data-landmark="track">
      <rect x={x} y={y} width={width} height={height} rx={4} className="fill-page-subtle stroke-line-control" strokeWidth={1.25} vectorEffect="non-scaling-stroke" />
      {rails.map((at) => (
        <line key={at} x1={tall ? at : x} y1={tall ? y : at} x2={tall ? at : x + width} y2={tall ? y + height : at} className="stroke-ink-2" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      ))}
      {named ? (
        <text
          x={tall ? x + width + 6 * u : x + width / 2}
          y={tall ? y + height / 2 + 4 * u : y - 6 * u}
          textAnchor={tall ? 'start' : 'middle'}
          fontSize={10.5 * u}
          letterSpacing={0.9 * u}
          strokeWidth={3.5 * u}
          strokeLinejoin="round"
          className="fill-ink-2 stroke-surface font-sans font-semibold uppercase [paint-order:stroke]"
        >
          {zone.name}
        </text>
      ) : null}
    </g>
  );
}

/**
 * Round 12 (critique 11-1, issue 3): a place's name as a pill joined to its icon. Beside the icon
 * the pill runs under the disc, so icon and name read as one capsule; above, below or at a corner
 * it sits 3 px off the disc. Drawn in the marker's own pixels (the marker group is scaled by 1/scale).
 */
function NamePill({ text, placement, x, y, radius, font, strong }: { text: string; placement: NamePlacement; x: number; y: number; radius: number; font: number; strong: boolean }) {
  const { side, box } = placement;
  const x1 = side === 'right' ? 0 : box.x1 - x;
  const x2 = side === 'left' ? 0 : box.x2 - x;
  const top = box.y1 - y;
  // The name hugs its icon: written from the disc outwards on either side, centred above and below.
  const anchor = side === 'above' || side === 'below' ? 'middle' : side.endsWith('left') ? 'end' : 'start';
  const textX = anchor === 'middle' ? (box.x1 + box.x2) / 2 - x : anchor === 'end' ? (side === 'left' ? -radius : box.x2 - x) - NAME_PAD : (side === 'right' ? radius : box.x1 - x) + NAME_PAD;
  return (
    <g aria-hidden="true">
      <rect x={x1} y={top} width={x2 - x1} height={box.y2 - box.y1} rx={(box.y2 - box.y1) / 2} className={cn('fill-surface', strong ? 'stroke-ink' : 'stroke-line-strong')} strokeWidth={strong ? 1.5 : 1} />
      <text x={textX} y={top + (box.y2 - box.y1) / 2 + font * 0.36} textAnchor={anchor} fontSize={font} className={cn('fill-ink font-sans', strong ? 'font-bold' : 'font-semibold')}>
        {text}
      </text>
    </g>
  );
}
