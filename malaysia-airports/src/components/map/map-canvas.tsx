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
  declutterMarkers,
  fitView,
  kindPriority,
  labelAllowed,
  panByPixels,
  SPARSE_LEVEL,
  SPARSE_PRIORITY,
  pinchFrame,
  pinchView,
  placeLabels,
  segmentHitsBox,
  toneFor,
  TONE_FILL,
  viewBoxFor,
  zoomAround,
  type Bounds,
  type FrameSize,
  type LabelCandidate,
  type LabelSide,
  type LevelView,
  type MapView,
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
  bounds: Bounds;
  onViewChange: (next: ViewState, animate: boolean) => void;
  onSelect: (id: string) => void;
  onLevelChange: (id: string) => void;
  onEscape: () => void;
  /** The terminal and level switchers, in the card's top bar. */
  toolbar?: ReactNode;
  /** The words of the honesty chip ("Schematic floor plan, not to scale"). */
  label: string;
  /** The drawing's size in pixels, whenever it changes (the explorer frames each level's first view for it). */
  onFrameChange?: (frame: FrameSize) => void;
  /** Shown over the drawing while another terminal's plan loads (or failed to). */
  overlay?: ReactNode;
  /** The last row of the card on phones: the handle of the list sheet. */
  footer?: ReactNode;
}

/** Rounded estimate of label width in pixels for the 12.5 px semibold label face. */
const CHAR_WIDTH = 6.9;
const ZONE_CHAR_WIDTH = 7.2;
/** Markers further than this outside the frame are not drawn (pixels). */
const CULL = 48;

type Gesture =
  | { kind: 'pan'; pointer: number; x: number; y: number; view: ViewState; moved: boolean }
  | { kind: 'pinch'; from: PinchFrame; view: ViewState; box: { x: number; y: number; scale: number } };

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
  bounds,
  onViewChange,
  onSelect,
  onLevelChange,
  onEscape,
  toolbar,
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

  useEffect(() => {
    const element = frameRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) {
        setFrame({ width, height });
        frameChange.current?.({ width, height });
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const box = viewBoxFor(view, bounds, frame);
  const u = 1 / box.scale;
  const radius = frame.width < 520 ? 12 : 14;
  const iconSize = radius === 12 ? 14 : 16;
  const hot = hover ?? highlightId ?? null;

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
      const anchor = { x: currentBox.x + (event.clientX - rect.left) / currentBox.scale, y: currentBox.y + (event.clientY - rect.top) / currentBox.scale };
      change(zoomAround(current, Math.exp(-event.deltaY * 0.01), anchor, currentBounds), false);
    };
    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onWheel);
  }, []);

  const toScreen = (x: number, y: number) => ({ x: (x - box.x) * box.scale, y: (y - box.y) * box.scale });

  // The route in screen pixels: labels keep off it (critique-redesign2 item 5, V6 item 4).
  const segments = useMemo(() => {
    const out: Segment[] = [];
    for (const line of routeLines) {
      for (let index = 1; index < line.points.length; index++) {
        const [ax, ay] = line.points[index - 1];
        const [bx, by] = line.points[index];
        out.push([(ax - box.x) * box.scale, (ay - box.y) * box.scale, (bx - box.x) * box.scale, (by - box.y) * box.scale]);
      }
    }
    return out;
  }, [routeLines, box.x, box.y, box.scale]);

  // Which places are full markers at this zoom, and which are dots (round 11).
  // Polish 0 (critique 11-0, blocker 2): a level with fewer than six places is a labelled row:
  // every place a full marker with its name.
  const sparse = useMemo(() => map.pois.filter((poi) => poi.level === level.id).length < SPARSE_LEVEL, [map.pois, level.id]);
  const emphasis = (id: string) => (id === selectedId ? 100 : id === toId || id === fromId ? 90 : id === hot ? 80 : sparse ? SPARSE_PRIORITY : 0);
  const visible = pois.filter((poi) => {
    if (emphasis(poi.id) > 0) return true;
    const screen = toScreen(poi.x, poi.y);
    return screen.x > -CULL && screen.y > -CULL && screen.x < frame.width + CULL && screen.y < frame.height + CULL;
  });
  const full = sparse
    ? new Set(visible.map((poi) => poi.id))
    : declutterMarkers(
        visible.map((poi) => ({ id: poi.id, ...toScreen(poi.x, poi.y), priority: emphasis(poi.id) || kindPriority(poi.kind) })),
        radius * 2 + 6,
      );
  const markers = visible.filter((poi) => full.has(poi.id));
  const dots = visible.filter((poi) => !full.has(poi.id));

  const zoneLabels = (() => {
    const out: { id: string; x: number; y: number; anchor: 'start' | 'middle'; text: string; screen: { x1: number; y1: number; x2: number; y2: number } }[] = [];
    for (const zone of map.zones) {
      if (zone.level !== level.id) continue;
      const width = zone.name.length * ZONE_CHAR_WIDTH + 8;
      if (zone.shape.type === 'rect') {
        const sw = zone.shape.width * box.scale;
        const sh = zone.shape.height * box.scale;
        if (sw < width + 24 || sh < 30) continue;
        const sx = (zone.shape.x - box.x) * box.scale + 12;
        const sy = (zone.shape.y - box.y) * box.scale + 20;
        out.push({ id: zone.id, x: zone.shape.x + 12 / box.scale, y: zone.shape.y + 20 / box.scale, anchor: 'start', text: zone.name, screen: { x1: sx, y1: sy - 12, x2: sx + width, y2: sy + 4 } });
      } else {
        const xs = zone.shape.points.map(([x]) => x);
        const ys = zone.shape.points.map(([, y]) => y);
        const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
        const top = Math.min(...ys);
        const sx = (cx - box.x) * box.scale;
        const sy = (top - box.y) * box.scale - 10;
        if (sy < 40) continue;
        out.push({ id: zone.id, x: cx, y: top - 10 / box.scale, anchor: 'middle', text: zone.name, screen: { x1: sx - width / 2, y1: sy - 12, x2: sx + width / 2, y2: sy + 4 } });
      }
    }
    return out.filter(
      (item) =>
        item.screen.x1 >= 4 &&
        item.screen.y1 >= 4 &&
        item.screen.x2 < frame.width - 4 &&
        !markers.some((poi) => {
          const m = toScreen(poi.x, poi.y);
          return item.screen.x1 < m.x + radius + 4 && m.x - radius - 4 < item.screen.x2 && item.screen.y1 < m.y + radius + 4 && m.y - radius - 4 < item.screen.y2;
        }) &&
        !segments.some((segment) => segmentHitsBox(segment, { x1: item.screen.x1 - 6, y1: item.screen.y1 - 6, x2: item.screen.x2 + 6, y2: item.screen.y2 + 6 })),
    );
  })();

  const labelSides = (() => {
    const candidates: LabelCandidate[] = [];
    for (const poi of markers) {
      const boost = emphasis(poi.id);
      const priority = boost || kindPriority(poi.kind);
      if (!boost && !labelAllowed(priority, view.k)) continue;
      candidates.push({ id: poi.id, ...toScreen(poi.x, poi.y), text: poi.short, priority });
    }
    const reserved = [...zoneLabels.map((item) => item.screen), ...markers.filter((poi) => !candidates.some((c) => c.id === poi.id)).map((poi) => {
      const m = toScreen(poi.x, poi.y);
      return { x1: m.x - radius, y1: m.y - radius, x2: m.x + radius, y2: m.y + radius };
    })];
    return placeLabels(candidates, frame, { radius: radius + 2, charWidth: CHAR_WIDTH, reserved, segments, segmentPad: 9 });
  })();

  // Polish 0 (critique 11-0, issue 1): in each area, the places with no name at this zoom (dots,
  // and markers whose name has no room) are counted in one badge at the foot of the area; a tap
  // zooms in on the area. Like the dots it is a pointer convenience: the list names every place.
  const badges = (() => {
    if (sparse) return [];
    const taken: { x1: number; y1: number; x2: number; y2: number }[] = [
      ...zoneLabels.map((item) => item.screen),
      ...markers.map((poi) => {
        const m = toScreen(poi.x, poi.y);
        return { x1: m.x - radius, y1: m.y - radius, x2: m.x + radius, y2: m.y + radius };
      }),
      ...markers.flatMap((poi) => {
        const side = labelSides.get(poi.id);
        if (!side) return [];
        const m = toScreen(poi.x, poi.y);
        const width = poi.short.length * CHAR_WIDTH + 4;
        const gap = radius + 6;
        if (side === 'right') return [{ x1: m.x + gap, y1: m.y - 9, x2: m.x + gap + width, y2: m.y + 9 }];
        if (side === 'left') return [{ x1: m.x - gap - width, y1: m.y - 9, x2: m.x - gap, y2: m.y + 9 }];
        if (side === 'below') return [{ x1: m.x - width / 2, y1: m.y + radius + 2, x2: m.x + width / 2, y2: m.y + radius + 20 }];
        return [{ x1: m.x - width / 2, y1: m.y - radius - 20, x2: m.x + width / 2, y2: m.y - radius - 2 }];
      }),
    ];
    const out: { id: string; x: number; y: number; width: number; text: string; zone: ZoneView }[] = [];
    for (const zone of map.zones) {
      if (zone.level !== level.id) continue;
      const unnamed = visible.filter((poi) => poi.zoneName === zone.name && !labelSides.has(poi.id)).length;
      if (unnamed < 3) continue;
      const text = t('mapPages.canvas.morePlaces', { count: unnamed });
      const width = text.length * 6.6 + 18;
      const ys = zone.shape.type === 'rect' ? [zone.shape.y, zone.shape.y + zone.shape.height] : zone.shape.points.map(([, y]) => y);
      const xs = zone.shape.type === 'rect' ? [zone.shape.x, zone.shape.x + zone.shape.width] : zone.shape.points.map(([x]) => x);
      const mid = toScreen((Math.min(...xs) + Math.max(...xs)) / 2, 0).x;
      const bottom = toScreen(0, Math.max(...ys)).y;
      const top = toScreen(0, Math.min(...ys)).y;
      // The foot of the area (a polygon's lowest corner is narrow: a little higher), else its head,
      // else just outside it, above or below.
      // A rectangle's top-right corner (its name is top-left) is tried first.
      const inset = zone.shape.type === 'rect' ? 16 : 34;
      const right = toScreen(Math.max(...xs), 0).x - width / 2 - 12;
      const spots: [number, number][] = [
        ...(zone.shape.type === 'rect' ? ([[right, top + 20], [right, bottom - inset]] as [number, number][]) : []),
        [mid, bottom - inset],
        [mid, top + inset],
        [mid, top - 16],
        [mid, bottom + 16],
      ];
      for (const [x, y] of spots) {
        const pill = { x1: x - width / 2 - 2, y1: y - 13, x2: x + width / 2 + 2, y2: y + 13 };
        const inside = pill.x1 >= 4 && pill.y1 >= 4 && pill.x2 <= frame.width - 4 && pill.y2 <= frame.height - 4;
        if (!inside || taken.some((box) => pill.x1 < box.x2 && box.x1 < pill.x2 && pill.y1 < box.y2 && box.y1 < pill.y2)) continue;
        out.push({ id: zone.id, x, y, width, text, zone });
        taken.push(pill);
        break;
      }
    }
    return out;
  })();
  const zoomToZone = (zone: ZoneView) => {
    const xs = zone.shape.type === 'rect' ? [zone.shape.x, zone.shape.x + zone.shape.width] : zone.shape.points.map(([x]) => x);
    const ys = zone.shape.type === 'rect' ? [zone.shape.y, zone.shape.y + zone.shape.height] : zone.shape.points.map(([, y]) => y);
    const base = box.scale / view.k;
    const fit = Math.min(frame.width / ((Math.max(...xs) - Math.min(...xs)) * 0.75), frame.height / ((Math.max(...ys) - Math.min(...ys)) * 0.75));
    const k = Math.min(MAX_ZOOM, Math.max(view.k * 1.6, fit / base));
    onViewChange(clampView({ k, cx: (Math.min(...xs) + Math.max(...xs)) / 2, cy: (Math.min(...ys) + Math.max(...ys)) / 2 }, bounds), true);
  };

  // The walkways between areas. Round 11: the walk graph's spokes to each published shop and
  // service, and dead ends to unpublished lift cores, are routing only, not drawn: they are not
  // corridors anyone has published, and a fan of 60 dotted lines buried the plan.
  const corridors = useMemo(() => {
    const nodes = new Map(map.nodes.map((node) => [node.id, node]));
    const places = new Set(map.pois.map((poi) => poi.node));
    const published = new Set(map.pois.filter((poi) => poi.precision).map((poi) => poi.node));
    const walks = map.edges.filter((edge) => {
      const a = nodes.get(edge.from);
      const b = nodes.get(edge.to);
      return edge.kind === 'walk' && a?.level === level.id && b?.level === level.id && !published.has(edge.from) && !published.has(edge.to);
    });
    const degree = new Map<string, number>();
    for (const edge of walks) for (const id of [edge.from, edge.to]) degree.set(id, (degree.get(id) ?? 0) + 1);
    let d = '';
    for (const edge of walks) {
      if (![edge.from, edge.to].every((id) => places.has(id) || (degree.get(id) ?? 0) >= 2)) continue;
      const a = nodes.get(edge.from)!;
      const b = nodes.get(edge.to)!;
      d += `M${a.x} ${a.y}L${b.x} ${b.y}`;
    }
    return d;
  }, [map.nodes, map.edges, map.pois, level.id]);

  const zones = map.zones.filter((zone) => zone.level === level.id);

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
  const reset = () => step(fitView(bounds, frame));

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
    gesture.current = { kind: 'pinch', from: pinchFrame(a, b), view, box: { x: box.x, y: box.y, scale: box.scale } };
    suppressClick.current = true;
  };
  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (pointers.current.size === 0) suppressClick.current = false;
    const point = local(event);
    pointers.current.set(event.pointerId, point);
    if (pointers.current.size === 1) gesture.current = { kind: 'pan', pointer: event.pointerId, x: point.x, y: point.y, view, moved: false };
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
      gesture.current = { kind: 'pan', pointer: id, x: point.x, y: point.y, view: latest.current.view, moved: true };
      return;
    }
    if (pointers.current.size === 0) {
      gesture.current = null;
      setDragging(false);
    }
  };

  /* ----- markers: one tab stop, arrow keys move between them ----- */

  const tabStop = markers.some((poi) => poi.id === roving) ? roving : (markers.find((poi) => poi.id === selectedId) ?? [...markers].sort((a, b) => kindPriority(b.kind) - kindPriority(a.kind) || a.id.localeCompare(b.id))[0])?.id;

  const moveFocus = (fromPoi: PoiView, key: string) => {
    const origin = toScreen(fromPoi.x, fromPoi.y);
    const direction = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[key];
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
    const base = t('mapPages.canvas.marker', { name: poi.name, kind: poi.kindLabel, level: level.name });
    if (poi.id === fromId) return `${t('mapPages.canvas.markerStart')}: ${base}`;
    if (poi.id === toId) return `${t('mapPages.canvas.markerEnd')}: ${base}`;
    return base;
  };

  const ordered = [...markers].sort((a, b) => emphasis(a.id) - emphasis(b.id));

  return (
    <div
      className={cn(
        'grid grid-cols-[minmax(0,1fr)_auto] overflow-hidden rounded-3xl border border-line bg-surface shadow-md',
        // Round 11 (phones first): the card is the height of the screen between the sticky bars,
        // the drawing taking what the bars above it leave.
        'max-lg:h-[calc(100svh-8rem)] max-lg:min-h-[30rem] max-lg:grid-rows-[auto_auto_minmax(0,1fr)]',
      )}
    >
      {toolbar ? <div className="col-span-full min-w-0 px-3 pt-2.5 pb-0.5">{toolbar}</div> : null}
      {/* Round 4 (6.1.6): the honesty chip is a strip above the drawing, never an overlay on it.
          Round 11: it names the floor plan ("Schematic floor plan, not to scale") and shares its
          row with the zoom and pan buttons from 640 px. */}
      <p
        data-map-disclaimer=""
        className="type-caption mx-3 my-2 inline-flex min-w-0 items-center gap-1.5 self-center justify-self-start rounded-2xl bg-fill px-3 py-1 font-medium text-ink-2"
      >
        <Icon name="flask-conical" size="xs" strokeWidth={2} className="shrink-0" />
        {label}
      </p>
      <div
        role="group"
        aria-label={t('mapPages.canvas.controls')}
        className="my-1.5 mr-2 flex items-center justify-center gap-0.5 self-center rounded-2xl bg-page-subtle p-1"
      >
        {/* Round 11: on a phone the plan pans by dragging, by a tap on a dot (which zooms in on it)
            or from the list; the four pan buttons stay from 640 px and on the keyboard everywhere. */}
        <IconButton size="sm" icon="arrow-left" label={t('mapPages.canvas.panLeft')} onClick={() => pan(-frame.width * 0.25, 0)} className="max-sm:hidden" />
        <IconButton size="sm" icon="arrow-up" label={t('mapPages.canvas.panUp')} onClick={() => pan(0, -frame.height * 0.25)} className="max-sm:hidden" />
        <IconButton size="sm" icon="arrow-down" label={t('mapPages.canvas.panDown')} onClick={() => pan(0, frame.height * 0.25)} className="max-sm:hidden" />
        <IconButton size="sm" icon="arrow-right" label={t('mapPages.canvas.panRight')} onClick={() => pan(frame.width * 0.25, 0)} className="max-sm:hidden" />
        <span aria-hidden="true" className="mx-1 h-6 w-px bg-line max-sm:hidden" />
        <IconButton size="sm" icon="zoom-out" label={t('map.zoomOut')} onClick={() => zoom(1 / 1.6)} disabled={view.k <= MIN_ZOOM + 0.001} />
        <IconButton size="sm" icon="zoom-in" label={t('map.zoomIn')} onClick={() => zoom(1.6)} disabled={view.k >= MAX_ZOOM - 0.001} />
        <IconButton size="sm" icon="locate-fixed" label={t('map.resetView')} onClick={reset} />
      </div>
      <div
        ref={frameRef}
        onKeyDown={onKeyDown}
        className={cn(
          'relative col-span-full min-h-0 w-full overflow-hidden border-t border-line bg-surface-sunken lg:h-[min(calc(100dvh-30rem),42rem)] lg:min-h-[24rem]',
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
            onViewChange(zoomAround(view, 1.6, { x: box.x + (event.clientX - rect.left) / box.scale, y: box.y + (event.clientY - rect.top) / box.scale }, bounds), true);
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
            {zones.map((zone) => (
              <Zone key={zone.id} zone={zone} patternId={patternId} />
            ))}
            <path d={corridors} className="fill-none stroke-line-control" strokeOpacity={0.55} strokeWidth={2} strokeDasharray="1 5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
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

          {/* Polish 0: an area's places without a name at this zoom, counted; a tap zooms in on the area. */}
          <g aria-hidden="true">
            {badges.map((badge) => (
              <g
                key={badge.id}
                data-zone-badge={badge.id}
                transform={`translate(${box.x + badge.x / box.scale} ${box.y + badge.y / box.scale}) scale(${u})`}
                className="cursor-zoom-in"
                onClick={() => {
                  if (!suppressClick.current) zoomToZone(badge.zone);
                }}
              >
                <rect x={-badge.width / 2} y={-12} width={badge.width} height={24} rx={12} className="fill-surface stroke-line-strong" strokeWidth={1} />
                <text y={4.5} textAnchor="middle" fontSize={12} className="fill-ink-2 font-sans font-semibold">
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
              const side = labelSides.get(poi.id);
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
                  <Marker poi={poi} radius={radius} iconSize={iconSize} variant={isEnd ? 'end' : isStart ? 'start' : selected ? 'selected' : poi.id === hot ? 'hot' : 'default'} />
                  {side ? <MarkerLabel text={poi.short} side={side} radius={radius} strong={emphasised} /> : null}
                </g>
              );
            })}
          </g>
        </svg>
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
              {t('mapPages.canvas.toLevel', { level: map.levels[0]?.label ?? '' })}
            </span>
          </div>
          <script
            suppressHydrationWarning
            type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
            dangerouslySetInnerHTML={{ __html: MAP_ROUTE_STRIP_SCRIPT }}
          />
        </>
      ) : null}
      {footer ? <div className="col-span-full lg:hidden">{footer}</div> : null}
    </div>
  );
}

/** The "route continues" strip, its words and its buttons (shared with its placeholder). */
const STRIP_CLASSES = 'col-span-full flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-line bg-surface px-4 py-2.5';
const STRIP_LABEL_CLASSES = 'type-body-sm text-ink-2 max-sm:w-full';
const STRIP_BUTTON_CLASSES =
  'type-caption inline-flex min-h-8 items-center gap-1 rounded-pill bg-primary px-3 font-semibold whitespace-nowrap text-on-primary shadow-sm hover:bg-primary-hover focus-visible:focus-ring touch:min-h-11';

function ZoneShape({ zone, className, transform, fill, ...rest }: { zone: ZoneView; className?: string; transform?: string; fill?: string; strokeWidth?: number; strokeDasharray?: string }) {
  const shared = { className, transform, fill, vectorEffect: 'non-scaling-stroke' as const, ...rest };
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

function MarkerLabel({ text, side, radius, strong }: { text: string; side: LabelSide; radius: number; strong: boolean }) {
  const gap = radius + 6;
  const position: Record<LabelSide, { x: number; y: number; anchor: 'start' | 'end' | 'middle' }> = {
    right: { x: gap, y: 4.5, anchor: 'start' },
    left: { x: -gap, y: 4.5, anchor: 'end' },
    below: { x: 0, y: radius + 15, anchor: 'middle' },
    above: { x: 0, y: -radius - 7, anchor: 'middle' },
  };
  const { x, y, anchor } = position[side];
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={12.5}
      strokeWidth={4}
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('fill-ink stroke-surface font-sans [paint-order:stroke]', strong ? 'font-bold' : 'font-semibold')}
    >
      {text}
    </text>
  );
}
