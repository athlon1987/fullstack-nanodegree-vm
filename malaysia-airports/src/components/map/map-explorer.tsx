'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { MapNode, Source } from '@/content/types';
import { useUrlSearchParams } from '@/lib/hooks/use-url';
import { shortestPath } from '@/lib/map';
import { useLang, useT } from '@/lib/i18n/client';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { SourcesDisclosure } from '@/components/common/sources-disclosure';
import { HoursValue, sourcesFor } from '@/components/facilities/facility-values';
import { Button } from '@/components/ui/button';
import { FilterChip } from '@/components/ui/filter-chip';
import { cn } from '@/lib/cn';
import { Icon } from '@/components/ui/icon';
import { IconButton } from '@/components/ui/icon-button';
import { SearchField } from '@/components/ui/search-field';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { MapCanvas, type RouteConnector, type RouteLine } from './map-canvas';
import { MapLegend } from './map-legend';
import {
  MAP_FILTERS,
  TONE_TEXT,
  applyQueryPatch,
  buildRouteSteps,
  CHECKPOINT_KINDS,
  clampView,
  filterCounts,
  DEFAULT_FRAME,
  fitView,
  freeArea,
  levelBounds,
  levelHome,
  gatePlaceId,
  parseMapQuery,
  passesFilters,
  routeMinutes,
  routingModel,
  scoreMatch,
  searchText,
  viewBoxFor,
  viewShowing,
  type Box,
  type FrameSize,
  type MapFilterId,
  type MapQuery,
  type MapView,
  type QueryPatch,
  type RouteStep,
  type ViewState,
} from './map-logic';
import { DETAILS_HEADING_ID, PlaceDetails, PublishedText } from './place-details';
import { PlaceList, type ListScope } from './place-list';
import { ROUTE_FROM_ID, ROUTE_TO_ID, RoutePlanner } from './route-planner';
import { prefersReducedMotion } from './use-reduced-motion';
import { MAP_DIRECTIONS_OPEN_SCRIPT } from '@/lib/inline-scripts';

/** One terminal with a plan, for the switcher (its plan may not be loaded yet). */
export interface TerminalPlan {
  terminal: string;
  /** Full name ("KLIA Terminal 2"), read by screen readers. */
  label: string;
  /** Short name shown on the switcher ("Terminal 2"). */
  short: string;
}

export interface MapExplorerProps {
  /**
   * The plans in the page: the first terminal's (round 11: the others load on demand from
   * `/[lang]/[airport]/map/plan/[terminal]`, so the page carries one terminal's plan, not all).
   */
  maps: MapView[];
  /** Every terminal with a plan, in order. */
  terminals: TerminalPlan[];
  sources: Record<string, Source>;
  airportSlug: string;
  /** Terminal labels by id, for the "no map for this terminal" state. */
  terminalLabels: Record<string, string>;
  /** Locale-free path of the facilities directory, when the airport has one. */
  facilitiesHref?: string;
  officialMapUrl?: string;
  officialAirportUrl: string;
  /**
   * Round 12, part 2 (map bytes): the two inline scripts (`src/lib/inline-scripts-map.ts`), passed
   * by the server page so their text travels in the page, not in the map's JavaScript.
   */
  inlineScripts: { routeNames: string; routeStrip: string };
  /** Round 15 (spec HO-4): the airport's name and gaps link, for the page's one Sources and dates disclosure. */
  sourcesAirport?: { name: string; gapsHref: string };
}

/** Zoom used when a place is chosen from search, the list or a deep link. */
const FOCUS_ZOOM = 2.4;

type Loaded = Record<string, { map: MapView; sources: Record<string, Source> }>;

/**
 * The interactive floor plan. The URL holds the shareable state (`t`, `level`, `poi`, `from`,
 * `to`, `sf`, `category`); the static HTML is the default view, so the plan, the filters' results
 * and the list of places are there without JavaScript.
 */

/** Opens the directions during HTML parsing when the address holds a route or a place (round 15). */
const DIRECTIONS_OPEN_SCRIPT = MAP_DIRECTIONS_OPEN_SCRIPT;

/** An inline script that runs while the HTML is parsed and is plain text after hydration (as `RouteNamesScript`). */
function InlineScript({ script }: { script: string }) {
  return <script suppressHydrationWarning type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'} dangerouslySetInnerHTML={{ __html: script }} />;
}

export function MapExplorer(props: MapExplorerProps) {
  // No `<Suspense>` (round 2): the query comes from `useUrlSearchParams`, empty until hydration,
  // so the server map hydrates in place; a deep link's place, level or route is applied right after.
  const params = useUrlSearchParams();
  const query = useMemo(() => parseMapQuery(params), [params]);
  return <MapExplorerView {...props} query={query} />;
}

function MapExplorerView({ query, ...props }: MapExplorerProps & { query: MapQuery }) {
  const lang = useLang();
  const [loaded, setLoaded] = useState<Loaded>({});
  const [failed, setFailed] = useState<Record<string, number>>({});
  const [attempt, setAttempt] = useState(0);
  const wanted = query.terminal ?? props.terminals[0]?.terminal ?? props.maps[0]?.terminal;
  const plan = props.terminals.find((item) => item.terminal === wanted);
  const inPage = props.maps.find((item) => item.terminal === wanted);
  const available = inPage ?? (wanted ? loaded[wanted]?.map : undefined);
  const needsFetch = Boolean(plan && !available);
  const hasFailed = wanted !== undefined && failed[wanted] === attempt + 1;

  // Round 11: another terminal's plan is fetched once, when it is asked for.
  useEffect(() => {
    if (!needsFetch || !wanted) return;
    let cancelled = false;
    fetch(`/${lang}/${props.airportSlug}/map/plan/${encodeURIComponent(wanted)}`)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data: { map: MapView; sources: Record<string, Source> }) => {
        if (!cancelled) setLoaded((current) => ({ ...current, [wanted]: data }));
      })
      .catch(() => {
        if (!cancelled) setFailed((current) => ({ ...current, [wanted]: attempt + 1 }));
      });
    return () => {
      cancelled = true;
    };
  }, [needsFetch, wanted, lang, props.airportSlug, attempt]);

  if (!plan && query.terminal) return <TerminalWithoutMap terminal={query.terminal} {...props} />;
  const shown = available ?? props.maps[0];
  if (!shown) return null;
  const sources = wanted && loaded[wanted] ? { ...props.sources, ...loaded[wanted].sources } : props.sources;
  const pending = available
    ? undefined
    : {
        label: plan?.label ?? '',
        failed: hasFailed,
        retry: () => setAttempt((value) => value + 1),
      };
  return <MapWorkspace key={shown.id} {...props} map={shown} query={query} sources={sources} terminal={wanted ?? shown.terminal} pending={pending} />;
}

function TerminalWithoutMap({ terminal, terminals, airportSlug, terminalLabels, facilitiesHref, officialAirportUrl }: MapExplorerProps & { terminal: string }) {
  const t = useT();
  const label = terminalLabels[terminal] ?? terminal;
  const other = terminals[0];
  return (
    <div className="max-w-narrow rounded-2xl border border-line bg-surface shadow-sm p-6 sm:p-8">
      <span className="flex size-12 items-center justify-center rounded-lg bg-page-subtle text-ink-2">
        <Icon name="map" size="lg" />
      </span>
      <h2 className="type-title-md mt-4 text-ink">{t('mapPages.terminalNoMapTitle', { terminal: label })}</h2>
      <p className="type-body mt-2 text-ink-2">{t('mapPages.terminalNoMapBody')}</p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {other ? (
          <Button asChild iconStart="map">
            <LocaleLink href={`/${airportSlug}/map?t=${other.terminal}`}>{t('mapPages.showTerminalMap', { terminal: other.label })}</LocaleLink>
          </Button>
        ) : null}
        {facilitiesHref ? (
          <Button asChild variant="secondary" iconStart="map-pin">
            <LocaleLink href={`${facilitiesHref}?t=${terminal}`}>{t('mapPages.openFacilities')}</LocaleLink>
          </Button>
        ) : null}
        <ExternalLink href={officialAirportUrl} variant="action">
          {t('mapPages.officialAirportPage')}
        </ExternalLink>
      </div>
    </div>
  );
}

/**
 * Round 12 (critique 11-1, issue 1): the terminal switch, in the page's title row where the two
 * terminal chips were; each option carries its plan's levels and places (shown from 1024 px, read
 * on every screen). Choosing a terminal writes `t` (and clears the level, place and route).
 */
export function MapTerminalSwitch({ terminals }: { terminals: (TerminalPlan & { hint?: string })[] }) {
  const t = useT();
  const params = useUrlSearchParams();
  const current = parseMapQuery(params).terminal ?? terminals[0]?.terminal;
  return (
    <SegmentedControl
      label={t('mapPages.plan.terminal')}
      value={current}
      onValueChange={(next) => {
        if (next !== current) writeQuery({ t: next, level: null, poi: null, from: null, to: null, gate: null });
      }}
      // Round 14 (A2): the hint keeps to one line. In the round-14 type, KLIA's "5 levels · 135
      // places" broke before "places" at 1440 x 900: the switch grew to 63 px, the title row with it,
      // and only 475.8 px of the plan was left on the first screen (map.spec.ts asks for 480).
      // Round 15 verify (V1-04): the hint is `type-body-sm` since round 14's integration (it was
      // `type-caption`), so these selectors had stopped matching: on phones the switch showed its
      // "7 levels · 198 places" under each terminal, took two lines and its own row, and the plan
      // started 48 px lower (52.9 % of the first screen at 390, under round 12's 60 %).
      className="[&_label]:px-2 sm:[&_label]:px-4 max-lg:[&_label_.type-body-sm]:sr-only lg:[&_label_.type-body-sm]:whitespace-nowrap"
      options={terminals.map((item) => ({
        value: item.terminal,
        label: (
          <span className="whitespace-nowrap">
            {/* Integration (round 14): on phones the switch reads "T1 | T2", so it sits on the title's
                row and the plan starts 48 px higher (layout-round4.spec.ts: the drawing at or above
                y 300 at 390 x 844; with the 17 px body of round 14 it had slipped to 314). */}
            <span aria-hidden="true" className="sm:hidden">
              {item.terminal}
            </span>
            <span aria-hidden="true" className="max-sm:hidden">
              {item.short}
            </span>
            <span className="sr-only">{item.label}</span>
          </span>
        ),
        hint: item.hint,
      }))}
    />
  );
}

type PendingFocus = { type: 'marker'; id: string } | { type: 'details' } | { type: 'from' } | { type: 'to' } | { type: 'sheet' } | { type: 'handle' };

function writeQuery(patch: QueryPatch) {
  // Round 11: filters are written as `category` (the floor plan's parameter); `cat` is dropped.
  const search = applyQueryPatch(window.location.search, 'cat' in patch ? { ...patch, category: patch.cat, cat: null } : patch);
  window.history.replaceState(null, '', `${window.location.pathname}${search}${window.location.hash}`);
}

const isDesktop = () => window.matchMedia('(min-width: 64rem)').matches;

/**
 * Round 12 (critique 11-1, issue 1): the part of the drawing a chosen place's card leaves free, in
 * pixels: left of the 22rem card from 768 px (it is docked at the right), else the band above the
 * card at the foot of the plan (at most 62 % of its height).
 */
function cardFree(size: FrameSize): Box {
  const area = freeArea(size);
  // The card is docked at the right from 768 px (`md:` in the overlay's classes).
  const docked = typeof window !== 'undefined' && window.matchMedia('(min-width: 48rem)').matches;
  return docked ? { ...area, x2: Math.max(area.x1 + 120, size.width - 376) } : { ...area, y2: area.y1 + Math.max(60, (area.y2 - area.y1) * 0.36) };
}

/** The list sheet on phones: closed (the plan fills the card) or open over the plan. */
type Sheet = 'closed' | 'open';

function MapWorkspace({
  map,
  query,
  sources,
  pending,
  facilitiesHref,
  officialMapUrl,
  officialAirportUrl,
  inlineScripts,
  sourcesAirport,
}: MapExplorerProps & {
  map: MapView;
  query: MapQuery;
  terminal: string;
  pending?: { label: string; failed: boolean; retry: () => void };
}) {
  const t = useT();
  const poisById = useMemo(() => new Map(map.pois.map((poi) => [poi.id, poi])), [map]);
  const levelsById = useMemo(() => new Map(map.levels.map((level) => [level.id, level])), [map]);
  const nodesById = useMemo(() => new Map(map.nodes.map((node) => [node.id, node])), [map]);
  const routing = useMemo(() => routingModel(map), [map]);
  const zoneOrder = useMemo(() => map.zones.map((zone) => zone.name), [map]);
  const stepContext = useMemo(
    () => ({
      placeByNode: new Map(map.pois.map((poi) => [poi.node, poi.name])),
      levelOrder: new Map(map.levels.map((level) => [level.id, level.order])),
      edgeNotes: map.edgeNotes,
      checkpoints: new Set(map.pois.filter((poi) => CHECKPOINT_KINDS.includes(poi.kind)).map((poi) => poi.node)),
      stepFree: query.stepFree,
    }),
    [map, query.stepFree],
  );

  // `?gate=C12` (journey timeline): show the gate and make it the route's destination, then keep
  // only the standard parameters so later choices are not overridden.
  const gateId = query.gate ? gatePlaceId(map.pois, query.gate) : undefined;
  useEffect(() => {
    if (!query.gate || pending) return;
    writeQuery(
      gateId
        ? {
            gate: null,
            poi: query.poi ?? gateId,
            to: query.to ?? gateId,
            level: null,
          }
        : { gate: null },
    );
  }, [query.gate, query.poi, query.to, gateId, pending]);

  const selected = query.poi ? poisById.get(query.poi) : undefined;
  const from = query.from ? poisById.get(query.from) : undefined;
  const to = query.to ? poisById.get(query.to) : undefined;
  const level = (query.level ? levelsById.get(query.level) : undefined) ?? levelsById.get(selected?.level ?? from?.level ?? '') ?? levelsById.get(map.defaultLevel ?? '') ?? map.levels[0];
  const filters = query.filters;

  const route = useMemo(
    () =>
      from && to && from.id !== to.id
        ? shortestPath(routing, from.id, to.id, {
            accessibleOnly: query.stepFree,
          })
        : null,
    [routing, from, to, query.stepFree],
  );
  const steps = useMemo(() => (route ? buildRouteSteps(route, stepContext) : []), [route, stepContext]);
  const minutes = route ? routeMinutes(route) : null;

  const [search, setSearch] = useState('');
  const [views, setViews] = useState<Record<string, ViewState>>({});
  const [activeStep, setActiveStep] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  // Round 15 (spec 3.8 Terminal map block 6): the directions open when a place is chosen, "Route
  // here" is tapped, a route is in the address, or the Directions button is pressed.
  const [directionsAsked, setDirectionsAsked] = useState(false);
  const [directionsClosedFor, setDirectionsClosedFor] = useState<string | null>(null);
  const directionsToggle = useRef<HTMLButtonElement>(null);
  const directionsBody = useRef<HTMLDivElement>(null);
  const directionsOpen = Boolean(from || to) || directionsAsked || (Boolean(selected) && selected?.id !== directionsClosedFor);
  const openDirections = () => {
    // Shown at once, and focus moves straight from the button to "From" (before the button is hidden),
    // so a tap gives no focus ring and the keyboard keeps its own.
    flushSync(() => setDirectionsAsked(true));
    directionsBody.current?.querySelector<HTMLElement>('select')?.focus();
  };
  const closeDirections = () => {
    setDirectionsAsked(false);
    setDirectionsClosedFor(selected?.id ?? null);
    // Focus goes back to the button that opens them.
    requestAnimationFrame(() => directionsToggle.current?.focus());
  };
  const [centredOn, setCentredOn] = useState<string | undefined>(undefined);
  const [scope, setScope] = useState<ListScope>('level');
  const [sheet, setSheet] = useState<Sheet>('closed');
  const [highlight, setHighlight] = useState<string | null>(null);
  const activeStepKey = activeStep && steps.some((step) => step.key === activeStep) ? activeStep : null;

  const bounds = useMemo(() => levelBounds(map, level.id), [map, level.id]);
  // Redesign three: the drawing's size, reported by the canvas, frames each level's first view.
  const [frame, setFrame] = useState<FrameSize>(DEFAULT_FRAME);
  // Round 12 (critique 11-1, issue 3): the first view names as many places as it can (on a phone it
  // may open on the busiest part of a crowded level, zoomed in); "Reset view" returns to it.
  const levelZones = useMemo(() => map.zones.filter((zone) => zone.level === level.id), [map, level.id]);
  const levelAll = useMemo(() => map.pois.filter((poi) => poi.level === level.id), [map, level.id]);
  const levelShown = useMemo(() => levelAll.filter((poi) => passesFilters(poi, filters)), [levelAll, filters]);
  // With a route shown, the first view frames the whole level (the route's context), as choosing a route does.
  const routed = Boolean(route);
  const home = useMemo(
    () => (routed ? fitView(bounds, frame) : levelHome({ zones: levelZones, pois: levelShown, levelCount: levelAll.length, bounds, frame })),
    [routed, levelZones, levelShown, levelAll.length, bounds, frame],
  );
  const view = views[level.id] ?? home;
  const frameRef = useRef(frame);
  const homeRef = useRef({ level: level.id, view: home });
  useEffect(() => {
    frameRef.current = frame;
    homeRef.current = { level: level.id, view: home };
  }, [frame, home, level.id]);

  /**
   * Round 11, round 12 (critique 11-1, issue 1): the view that shows a place clear of its card. On
   * a desktop the card covers the right of the plan (22rem from a 600 px drawing), so the place sits
   * in the middle of what is left; on a phone the card covers up to 62 % of the plan's foot, so the
   * place sits in the free band above it.
   */
  const focusView = useCallback(
    (levelId: string, x: number, y: number, k: number, size: FrameSize = frameRef.current): ViewState => viewShowing({ x, y }, Math.max(k, FOCUS_ZOOM), levelBounds(map, levelId), size, cardFree(size)),
    [map],
  );

  // A selection that arrives through the URL (deep link, back or forward) is centred once, when
  // the drawing's size is known (round 11: the view depends on it).
  if (centredOn !== selected?.id && frame !== DEFAULT_FRAME) {
    setCentredOn(selected?.id);
    if (selected) {
      const target = selected;
      setViews((current) => ({
        ...current,
        [target.level]: focusView(target.level, target.x, target.y, current[target.level]?.k ?? 1, frame),
      }));
    }
  }

  const viewsRef = useRef(views);
  useEffect(() => {
    viewsRef.current = views;
  }, [views]);
  const animation = useRef(0);
  useEffect(() => () => cancelAnimationFrame(animation.current), []);

  const changeView = useCallback(
    (levelId: string, next: ViewState, animate: boolean) => {
      cancelAnimationFrame(animation.current);
      const start = viewsRef.current[levelId] ?? (homeRef.current.level === levelId ? homeRef.current.view : fitView(levelBounds(map, levelId), frameRef.current));
      if (!animate || prefersReducedMotion()) {
        setViews((current) => ({ ...current, [levelId]: next }));
        return;
      }
      const began = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - began) / 280);
        const eased = 1 - (1 - progress) ** 3;
        const step: ViewState = {
          k: start.k * (next.k / start.k) ** eased,
          cx: start.cx + (next.cx - start.cx) * eased,
          cy: start.cy + (next.cy - start.cy) * eased,
        };
        setViews((current) => ({ ...current, [levelId]: step }));
        if (progress < 1) animation.current = requestAnimationFrame(tick);
      };
      animation.current = requestAnimationFrame(tick);
    },
    [map],
  );

  // Move focus once the element it should land on has rendered.
  const pendingFocus = useRef<PendingFocus | null>(null);
  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    let element: Element | null = null;
    if (target.type === 'details') element = document.getElementById(DETAILS_HEADING_ID);
    else if (target.type === 'from') element = document.getElementById(ROUTE_FROM_ID);
    else if (target.type === 'to') element = document.getElementById(ROUTE_TO_ID);
    else if (target.type === 'sheet') element = document.getElementById('map-places');
    else if (target.type === 'handle') element = document.querySelector('[data-sheet-handle]');
    else element = document.querySelector(`[data-poi="${CSS.escape(target.id)}"]`);
    if (!(element instanceof HTMLElement || element instanceof SVGElement)) return;
    pendingFocus.current = null;
    if (target.type === 'marker')
      element.scrollIntoView({
        block: 'center',
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    // Round 11 (page defects, item 10): on a desktop, "Route here" moves focus to "From" with the
    // directions just under the sticky bars.
    const route = (target.type === 'from' || target.type === 'to') && isDesktop() ? element.closest('section') : null;
    element.focus({
      preventScroll: target.type === 'marker' || target.type === 'details' || route !== null,
    });
    route?.scrollIntoView({ block: 'start' });
  });

  const counts = useMemo(() => filterCounts(map.pois), [map]);
  const haystacks = useMemo(
    () =>
      new Map(
        map.pois.map((poi) => {
          const filter = MAP_FILTERS.find((item) => item.id === poi.filter);
          return [
            poi.id,
            searchText([
              poi.name,
              poi.kindLabel,
              filter ? t(filter.labelKey) : undefined,
              levelsById.get(poi.level)?.name,
              poi.zoneName,
              poi.facility?.categoryLabel,
              poi.category,
              poi.location,
              poi.lots?.join(' '),
            ]),
          ];
        }),
      ),
    [map, t, levelsById],
  );
  const results = useMemo(() => {
    const text = search.trim();
    if (!text) return [];
    return map.pois
      .map((poi) => ({
        poi,
        score: scoreMatch(text, poi.name, haystacks.get(poi.id) ?? ''),
      }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || a.poi.name.localeCompare(b.poi.name))
      .slice(0, 10)
      .map((item) => item.poi);
  }, [search, map, haystacks]);

  const filtered = useMemo(() => map.pois.filter((poi) => passesFilters(poi, filters)), [map, filters]);
  const keep = (id: string) => id === selected?.id || id === from?.id || id === to?.id;
  const onLevel = map.pois.filter((poi) => poi.level === level.id && (passesFilters(poi, filters) || keep(poi.id)));

  const { routeLines, connectors } = useMemo(() => {
    const lines: RouteLine[] = [];
    const links: RouteConnector[] = [];
    const order = (id: string) => levelsById.get(id)?.order ?? 0;
    for (const step of steps) {
      const nodes = step.nodes.map((id) => nodesById.get(id)).filter((node): node is MapNode => node !== undefined);
      let run: [number, number][] = [];
      const flush = () => {
        if (run.length > 1)
          lines.push({
            key: `${step.key}-${lines.length}`,
            points: run,
            ride: step.kind === 'ride',
            active: step.key === activeStepKey,
          });
        run = [];
      };
      for (const node of nodes) {
        if (node.level === level.id) run.push([node.x, node.y]);
        else flush();
      }
      flush();
      if (step.toLevel && step.toLevel !== step.level) {
        const up = order(step.toLevel) > order(step.level);
        const leave = [...nodes].reverse().find((node) => node.level === step.level);
        const arrive = nodes.find((node) => node.level === step.toLevel);
        if (step.level === level.id && leave) {
          links.push({
            key: `${step.key}-out`,
            x: leave.x,
            y: leave.y,
            toLevel: step.toLevel,
            label: levelsById.get(step.toLevel)?.label ?? step.toLevel,
            direction: up ? 'up' : 'down',
          });
        }
        if (step.toLevel === level.id && arrive) {
          links.push({
            key: `${step.key}-in`,
            x: arrive.x,
            y: arrive.y,
            toLevel: step.level,
            label: levelsById.get(step.level)?.label ?? step.level,
            direction: up ? 'down' : 'up',
          });
        }
      }
    }
    return { routeLines: lines, connectors: links };
  }, [steps, nodesById, levelsById, level.id, activeStepKey]);

  /* ----- actions ----- */

  const select = (id: string, origin: 'map' | 'search' | 'list') => {
    const poi = poisById.get(id);
    if (!poi) return;
    setCentredOn(id);
    writeQuery({ poi: id, level: poi.level });
    if (origin !== 'map') {
      const current = viewsRef.current[poi.level];
      changeView(poi.level, focusView(poi.level, poi.x, poi.y, current?.k ?? 1), poi.level === level.id);
      pendingFocus.current = origin === 'list' ? { type: 'marker', id } : { type: 'details' };
      // Round 12: the search is under the plan; the plan comes back into view with the place.
      if (origin === 'search') revealDrawing();
    } else {
      // Round 12 (critique 11-1, issue 1): the card never covers the place it is about: a place
      // chosen on the plan where its card will lie is moved into the part the card leaves free.
      const current = viewsRef.current[poi.level] ?? homeRef.current.view;
      const target = cardFree(frameRef.current);
      const levelBox = levelBounds(map, poi.level);
      const shown = viewBoxFor(current, levelBox, frameRef.current);
      const sx = (poi.x - shown.x) * shown.scale;
      const sy = (poi.y - shown.y) * shown.scale;
      if (sx < target.x1 + 24 || sx > target.x2 - 24 || sy < target.y1 + 24 || sy > target.y2 - 24) changeView(poi.level, viewShowing(poi, current.k, levelBox, frameRef.current, target), true);
      // The view stays where it is while the card is open (the first view is not worked out again).
      else if (!viewsRef.current[poi.level]) setViews((views) => ({ ...views, [poi.level]: current }));
    }
    // On a phone the list sheet gives way to the plan and the place's card.
    if (origin === 'list') setSheet('closed');
  };

  const clearSelection = () => {
    setCentredOn(undefined);
    writeQuery({ poi: null });
  };

  const changeLevel = (id: string) => {
    writeQuery({ level: id });
    // Round 12 (critique 11-1, issue 1): on a phone the chosen level's drawing comes into view.
    if (!isDesktop()) revealDrawing();
  };

  const setFilters = (next: MapFilterId[]) => {
    writeQuery({ cat: next.length > 0 ? next.join(',') : null });
    const shown = map.pois.filter((poi) => passesFilters(poi, next)).length;
    setStatus(t.count('mapPages.list.count', shown));
    if (!isDesktop()) revealDrawing();
  };

  const openSheet = () => {
    setSheet('open');
    pendingFocus.current = { type: 'sheet' };
  };
  const closeSheet = () => {
    setSheet('closed');
    pendingFocus.current = { type: 'handle' };
  };

  const describe = (fromId: string | undefined, toId: string | undefined, stepFree: boolean): string => {
    if (!fromId || !toId) return '';
    if (fromId === toId) return t('mapPages.route.same');
    const found = shortestPath(routing, fromId, toId, {
      accessibleOnly: stepFree,
    });
    if (!found) return stepFree ? t('mapPages.route.noRouteStepFree') : t('map.noRoute');
    return t('mapPages.route.found', {
      minutes: routeMinutes(found).standard,
      count: buildRouteSteps(found, stepContext).length,
    });
  };

  const setRoute = (next: { from?: string; to?: string; stepFree?: boolean }) => {
    const fromId = 'from' in next ? next.from : from?.id;
    const toId = 'to' in next ? next.to : to?.id;
    const stepFree = next.stepFree ?? query.stepFree;
    const startLevel = fromId ? poisById.get(fromId)?.level : undefined;
    const complete = Boolean(fromId && toId && fromId !== toId);
    writeQuery({
      from: fromId ?? null,
      to: toId ?? null,
      sf: stepFree ? '1' : null,
      ...(complete && startLevel ? { level: startLevel } : {}),
    });
    setActiveStep(null);
    if (complete && startLevel) changeView(startLevel, fitView(levelBounds(map, startLevel), frame), startLevel === level.id);
    setStatus(describe(fromId, toId, stepFree));
    if (complete) {
      setSheet('closed');
      revealDrawing();
    }
  };

  /*
   * Round 6 (review-3 9.1 item 7): on phones, once a route is complete the drawing is scrolled up
   * under the header, unless it is already in full view. A keyboard user's focused field is kept
   * in view (WCAG 2.4.7, 2.4.11).
   */
  const drawing = useRef<HTMLDivElement>(null);
  // Round 15: the last kind of input. A field focused by a script (the Directions button moves focus
  // to "From") matches :focus-visible after a tap too, so the keyboard case below also asks for a key.
  const lastInput = useRef<'pointer' | 'keyboard' | null>(null);
  useEffect(() => {
    const pointer = () => {
      lastInput.current = 'pointer';
    };
    const keyboard = () => {
      lastInput.current = 'keyboard';
    };
    document.addEventListener('pointerdown', pointer, true);
    document.addEventListener('keydown', keyboard, true);
    return () => {
      document.removeEventListener('pointerdown', pointer, true);
      document.removeEventListener('keydown', keyboard, true);
    };
  }, []);
  function revealDrawing() {
    requestAnimationFrame(() => {
      const element = drawing.current;
      if (!element) return;
      const box = element.getBoundingClientRect();
      // Round 12: the plan is in view when its top is under the sticky bars and in the upper part
      // of the screen (on a desktop the search and directions are under it, on a phone too).
      const sticky = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      if (box.top >= sticky - 2 && box.top <= window.innerHeight * 0.4) return;
      const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
      const active = document.activeElement;
      const keyboard = active instanceof HTMLElement && active !== document.body && !element.contains(active) && active.matches(':focus-visible') && lastInput.current !== 'pointer';
      if (!keyboard) {
        element.scrollIntoView({ block: 'start', behavior });
        return;
      }
      const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const delta = Math.min(box.top - top, box.bottom - window.innerHeight + 8, active.getBoundingClientRect().top - top);
      if (delta > 0) window.scrollBy({ top: delta, behavior });
    });
  }

  // Round 12 (critique 11-1, issue 1): a deep link to a place or a level brings the plan into view on a phone.
  const deepLinked = useRef(false);
  useEffect(() => {
    if (deepLinked.current || pending || !(query.poi || query.level)) return;
    deepLinked.current = true;
    if (!isDesktop()) revealDrawing();
  });

  const defaultOrigin = (destination: string): string | undefined => {
    const top = map.defaultLevel ?? map.levels[0]?.id;
    const candidates = map.pois.filter((poi) => poi.id !== destination);
    return (candidates.find((poi) => poi.level === top && poi.kind === 'entrance') ?? candidates.find((poi) => poi.kind === 'entrance') ?? candidates[0])?.id;
  };

  const routeHere = (id: string) => {
    setSheet('closed');
    if (from && from.id !== id) {
      setRoute({ to: id });
      return;
    }
    setRoute({ from: defaultOrigin(id), to: id });
    pendingFocus.current = { type: 'from' };
  };

  const routeFrom = (id: string) => {
    setRoute({ from: id, ...(to?.id === id ? { to: undefined } : {}) });
    if (!to || to.id === id) pendingFocus.current = { type: 'to' };
  };

  const selectStep = (step: RouteStep) => {
    const next = activeStepKey === step.key ? null : step.key;
    setActiveStep(next);
    if (!next) return;
    if (step.level !== level.id) writeQuery({ level: step.level });
    const points = step.nodes.map((id) => nodesById.get(id)).filter((node): node is MapNode => node !== undefined && node.level === step.level);
    if (points.length === 0) return;
    const xs = points.map((node) => node.x);
    const ys = points.map((node) => node.y);
    const current = viewsRef.current[step.level];
    changeView(
      step.level,
      clampView(
        {
          k: current?.k ?? 1,
          cx: (Math.min(...xs) + Math.max(...xs)) / 2,
          cy: (Math.min(...ys) + Math.max(...ys)) / 2,
        },
        levelBounds(map, step.level),
      ),
      step.level === level.id,
    );
  };

  // On a phone the level tabs scroll sideways: keep the chosen one in view (a deep link's level too).
  // Round 13 (review five, mobile lift): also when the terminal changes with the same level id (its
  // tabs are new), and once more after the fonts settle, which can widen the tabs before the row.
  const levelTabs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reveal = () => {
      const label = levelTabs.current?.querySelector('input:checked')?.closest('label');
      const row = label?.parentElement;
      if (!label || !row || row.scrollWidth <= row.clientWidth) return;
      const box = label.getBoundingClientRect();
      const edge = row.getBoundingClientRect();
      if (box.left >= edge.left && box.right <= edge.right) return;
      row.scrollLeft += box.left - edge.left - (row.clientWidth - box.width) / 2;
    };
    reveal();
    let live = true;
    document.fonts?.ready.then(() => live && reveal());
    return () => {
      live = false;
    };
  }, [level.id, map.id]);

  // Round 12: the "Find a place" button in the plan's controls goes to the search under the plan.
  const findPlace = () => {
    const input = document.querySelector<HTMLInputElement>('#map-search input');
    if (!input) return;
    input.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    input.focus({ preventScroll: true });
  };

  const routeLevels = new Set(route?.levels ?? []);
  const unmapped = MAP_FILTERS.filter((filter) => filter.id !== 'other' && counts[filter.id] === 0);
  const searching = search.trim().length > 0;
  const onThisLevel = filtered.filter((poi) => poi.level === level.id).length;
  const planLabel = map.basis ? t('mapPages.plan.label') : t('mapPages.schematicLabel');

  const routeProps = {
    map,
    namesScript: inlineScripts.routeNames,
    levelsById,
    fromId: from?.id,
    toId: to?.id,
    stepFree: query.stepFree,
    route,
    steps,
    minutes,
    activeStep: activeStepKey,
    onFromChange: (id: string | undefined) => setRoute({ from: id }),
    onToChange: (id: string | undefined) => setRoute({ to: id }),
    onSwap: () => setRoute({ from: to?.id, to: from?.id }),
    onStepFreeChange: (value: boolean) => setRoute({ stepFree: value }),
    onClear: () => {
      writeQuery({ from: null, to: null });
      setActiveStep(null);
      setStatus('');
    },
    onStepSelect: selectStep,
  };

  const overlay = (
    <>
      {selected ? (
        // Round 11: the chosen place's card floats over the plan (the right on a desktop, the foot on a
        // phone), so nothing on the page moves when a place is chosen or a deep link opens one.
        <div
          data-place-card=""
          className="absolute inset-x-2 bottom-2 z-10 max-h-[62%] overflow-y-auto overscroll-contain rounded-3xl shadow-xl md:inset-x-auto md:top-3 md:right-3 md:bottom-3 md:max-h-none md:w-[22rem]"
        >
          <PlaceDetails
            poi={selected}
            level={levelsById.get(selected.level)}
            sources={sources}
            facilitiesHref={facilitiesHref}
            isDestination={to?.id === selected.id}
            isStart={from?.id === selected.id}
            onClose={clearSelection}
            onRouteHere={() => routeHere(selected.id)}
            onRouteFrom={() => routeFrom(selected.id)}
          />
        </div>
      ) : null}
      {pending ? (
        <div role="status" className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-surface/90 p-6 text-center">
          {pending.failed ? (
            <>
              <p className="type-body max-w-reading text-ink">{t('mapPages.plan.loadFailed', { terminal: pending.label })}</p>
              <Button variant="secondary" iconStart="refresh-cw" onClick={pending.retry}>
                {t('mapPages.plan.retry')}
              </Button>
            </>
          ) : (
            <p className="type-body inline-flex items-center gap-2 font-semibold text-ink">
              <Icon name="loader-circle" size="sm" className="motion-ok:animate-spin" />
              {t('mapPages.plan.loading', { terminal: pending.label })}
            </p>
          )}
        </div>
      ) : null}
    </>
  );

  const filterChips = (
    <div role="group" aria-labelledby="map-filters-label">
      <p id="map-filters-label" className="type-body-sm mb-2 font-semibold text-ink">
        {t('mapPages.filters.label')}
      </p>
      {/* On a phone the chips are one row that scrolls sideways, so the list starts on the sheet's first screen. */}
      <div className="-mx-4 flex gap-2 px-4 max-lg:overflow-x-auto max-lg:pb-1 max-lg:[scrollbar-width:thin] lg:mx-0 lg:flex-wrap lg:px-0">
        {MAP_FILTERS.filter((filter) => counts[filter.id] > 0).map((filter) => (
          <FilterChip
            key={filter.id}
            count={counts[filter.id]}
            pressed={filters.includes(filter.id)}
            onPressedChange={(pressed) => setFilters(pressed ? [...filters, filter.id] : filters.filter((id) => id !== filter.id))}
          >
            {/* Round 11: the chip's icon in its markers' colour, so the chips are the colour key. */}
            {filters.includes(filter.id) ? null : <Icon name={filter.icon} size="sm" className={TONE_TEXT[filter.tone]} />}
            {t(filter.labelKey)}
          </FilterChip>
        ))}
        {filters.length > 0 ? (
          <Button variant="quiet" size="sm" iconStart="x" onClick={() => setFilters([])}>
            {t('mapPages.filters.showAll')}
          </Button>
        ) : null}
      </div>
      {unmapped.length > 0 ? (
        <div className="mt-3 rounded-lg border border-dashed border-line-strong p-3">
          <p className="type-body-sm font-semibold text-ink">{t('mapPages.filters.notMapped')}</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {unmapped.map((filter) => (
              <li key={filter.id} className="type-body-sm inline-flex items-center gap-1 rounded-sm bg-page-subtle px-2 py-1 text-ink">
                <Icon name="circle-dashed" size="xs" />
                {t(filter.labelKey)}
              </li>
            ))}
          </ul>
          {facilitiesHref ? (
            <LocaleLink href={facilitiesHref} className="link-action type-body-sm mt-1">
              {t('mapPages.filters.notMappedLink')}
            </LocaleLink>
          ) : null}
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Round 12 (critique 11-1, issue 1): the plan is the page. The drawing takes the content's
          full width (min(72vh, 46rem) tall from 1024 px; on a phone edge to edge and the height of
          the screen between the sticky bars), with the level tabs, the honesty chip and the map
          controls inside its top edge. Under it: the search, the filters and the list of places
          (on a phone, the filters and the list are a sheet over the plan, opened from its handle),
          and the directions. DOM order is the visual order. */}
      <div className="grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
        <div className="min-w-0 max-lg:col-start-1 max-lg:row-start-1 lg:col-span-2 lg:row-start-1">
          <div ref={drawing} data-answer="" className="scroll-mt-[var(--spacing-sticky)]">
            <MapCanvas
              label={planLabel}
              stripScript={inlineScripts.routeStrip}
              toolbar={
                <div className="flex flex-col gap-2">
                  <div ref={levelTabs} className="min-w-0">
                    <SegmentedControl
                      label={t('mapPages.levels.label')}
                      value={level.id}
                      onValueChange={changeLevel}
                      // The hints ("departures", "arrivals") are read with each tab but not shown. On a
                      // phone the tabs keep one row and scroll sideways (the chosen one is scrolled
                      // into view); from 640 px they wrap.
                      // Round 15 verify (V1-04): `type-body-sm`, the hint's class since round 14 (the old
                      // `type-caption` selector no longer matched, so every tab took two lines).
                      // Round 15 verify (V5-06): from 640 px the tabs wrap as this comment always said
                      // (the class kept one scrolling row at every width: at 1440 the fifth tab ran under
                      // the plan chip and the zoom buttons with nothing to say more tabs existed).
                      className="min-w-0 max-sm:[&>div]:flex-nowrap max-sm:[&>div]:overflow-x-auto max-sm:[&>div]:[scrollbar-width:none] sm:[&>div]:flex-wrap [&_label]:flex-none [&_label]:px-3 sm:[&_label]:text-sm [&_label_.type-body-sm]:sr-only"
                      // A level the route passes through carries a small dot (its room is kept on every tab).
                      options={map.levels.map((item) => ({
                        value: item.id,
                        label: (
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                            {item.label}
                            <span aria-hidden="true" className={cn('size-1.5 rounded-full', routeLevels.has(item.id) ? 'bg-current' : 'bg-transparent')} />
                          </span>
                        ),
                        hint: item.hint,
                      }))}
                    />
                  </div>
                </div>
              }
              map={map}
              level={level}
              pois={onLevel}
              selectedId={selected?.id}
              fromId={route ? from?.id : undefined}
              toId={route ? to?.id : undefined}
              highlightId={highlight ?? undefined}
              routeLines={routeLines}
              connectors={connectors}
              stepActive={activeStepKey !== null}
              view={view}
              home={home}
              bounds={bounds}
              onViewChange={(next, animate) => changeView(level.id, next, animate)}
              onSelect={(id) => select(id, 'map')}
              onLevelChange={changeLevel}
              onEscape={clearSelection}
              onFrameChange={setFrame}
              overlay={overlay}
              // From 1024 px the search is under the 46rem plan: a button in the plan's controls goes to it.
              controlsExtra={<IconButton size="sm" icon="search" label={t('mapPages.canvas.find')} onClick={findPlace} className="max-lg:hidden" />}
              footer={
                <button
                  type="button"
                  data-sheet-handle=""
                  aria-expanded={sheet === 'open'}
                  aria-controls="map-places"
                  onClick={openSheet}
                  className="flex min-h-14 w-full items-center gap-3 border-t border-line bg-surface px-4 py-2 text-left hover:bg-page-subtle focus-visible:focus-ring-inset"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-page-subtle text-ink">
                    <Icon name="list-filter" size="sm" />
                  </span>
                  <span className="min-w-0 flex-1">
                    {/* Round 12 (gallery note 20): the filter count is a pill on the title's line and never wraps alone. */}
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="type-body font-semibold text-ink">{t('mapPages.plan.sheetOpen')}</span>
                      {filters.length > 0 ? (
                        <span data-sheet-filters="" className="type-caption shrink-0 rounded-pill bg-primary-soft px-2 py-0.5 font-semibold whitespace-nowrap text-primary-ink">
                          {t.count('mapPages.plan.filtersOn', filters.length)}
                        </span>
                      ) : null}
                    </span>
                    <span className="type-body-sm block text-ink-2">
                      {t.count('mapPages.plan.sheetSummary', onThisLevel, {
                        level: level.label,
                      })}
                    </span>
                  </span>
                  <Icon name="chevron-up" size="sm" className="text-ink-2" />
                </button>
              }
            />
          </div>
          {/* Round 11: the level's note under the plan (above it, a deep link's level moved the plan down). */}
          {level.note ? (
            <p className="type-body-sm mt-3 flex gap-2 text-ink-2">
              <Icon name="info" size="sm" className="mt-0.5 shrink-0" />
              {level.note}
            </p>
          ) : null}
          {/* Round 15 (spec 3.8 Terminal map block 3): the key opens on a tap (it was 239 px under the plan). */}
          <details className="map-key" data-map-key="">
            <summary>
              <Icon name="info" size="sm" />
              {t('mapPages.r15.key')}
            </summary>
            <MapLegend
              showRoute={Boolean(route)}
              floorPlan={Boolean(map.basis)}
              checkpoint={map.zones.some((zone) => zone.level === level.id && zone.checkpoint)}
              kerb={map.zones.some((zone) => zone.level === level.id && zone.kind === 'kerb')}
            />
          </details>
        </div>

        {/* Round 15 (spec 3.8 Terminal map blocks 4 and 5): on a desktop the search, the list of
            places (a fixed-height panel that scrolls inside itself) and "Not on the plan" are one
            column; on a phone they keep their rows (the list is the sheet over the plan). */}
        <div className="flex min-w-0 flex-col gap-6 max-lg:contents lg:col-start-1 lg:row-start-2">
          <div id="map-search" className="min-w-0 max-lg:col-start-1 max-lg:row-start-2">
            {/* Round 15 verify (V4-10): the landmark is named, as the site's other search landmarks are. */}
            <div role="search" aria-label={t('mapPages.search.label')}>
              <SearchField
                label={t('mapPages.search.label')}
                value={search}
                onValueChange={setSearch}
                onClear={() => setSearch('')}
                placeholder={t('mapPages.search.placeholder')}
                placeholderShort={t('mapPages.search.placeholderShort')}
              />
              <p className={searching ? 'type-body-sm mt-2 text-ink-2' : 'sr-only'} aria-live="polite">
                {searching ? (results.length > 0 ? t.count('mapPages.search.results', results.length) : t('mapPages.search.noResults', { query: search.trim() })) : ''}
              </p>
              {searching && results.length === 0 ? <p className="type-body-sm text-ink-2">{t('mapPages.search.noResultsHint')}</p> : null}
              {results.length > 0 ? (
                <ul className="mt-2 overflow-hidden rounded-2xl border border-line bg-surface shadow-md">
                  {results.map((poi) => (
                    <li key={poi.id} className="border-b border-line last:border-b-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSearch('');
                          select(poi.id, 'search');
                        }}
                        className="flex min-h-14 w-full items-center gap-3 px-3 py-2 text-left transition-colors duration-fast hover:bg-page-subtle focus-visible:focus-ring-inset"
                      >
                        <span
                          className={cn('flex size-9 shrink-0 items-center justify-center rounded-md bg-page-subtle', TONE_TEXT[MAP_FILTERS.find((filter) => filter.id === poi.filter)?.tone ?? 'other'])}
                        >
                          <Icon name={poi.kind} size="sm" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="type-body block font-semibold text-ink">{poi.name}</span>
                          <span className="type-body-sm block text-ink-2">
                            {poi.kindLabel} · {levelsById.get(poi.level)?.label}
                            {poi.precision && poi.zoneName ? ` · ${poi.zoneName}` : null}
                          </span>
                        </span>
                        <Icon name="chevron-right" size="sm" className="text-ink-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>

          <PlaceList
            levels={map.levels}
            levelId={level.id}
            pois={filtered}
            total={map.pois.length}
            filters={filters}
            scope={scope}
            onScopeChange={setScope}
            zoneOrder={zoneOrder}
            selectedId={selected?.id}
            onShow={(id) => select(id, 'list')}
            onRouteHere={routeHere}
            onClearFilters={() => setFilters([])}
            onHighlight={setHighlight}
            open={sheet === 'open'}
            onKeyDown={(event) => {
              // Round 12 (critique 11-1, issue 9): Escape closes the phone sheet from anywhere in it.
              if (event.key !== 'Escape' || sheet !== 'open' || isDesktop()) return;
              event.stopPropagation();
              closeSheet();
            }}
            className={cn(
              // Round 15 (spec 3.8 Terminal map block 4): on desktop a fixed-height side panel that
              // scrolls inside itself (a 9,813 px column made the page 13,964 px).
              'min-w-0 lg:max-h-[min(72vh,46rem)] lg:overflow-y-auto lg:overscroll-contain lg:rounded-2xl lg:bg-surface lg:p-3 lg:shadow-[var(--shadow-tile)]',
              // Phones: a sheet over the foot of the plan (edge to edge, like it), opened from the handle under the drawing.
              'max-lg:z-30 max-lg:-mx-gutter max-lg:col-start-1 max-lg:row-start-1 max-lg:flex max-lg:max-h-[calc(max(100svh-8rem,30rem)*0.86)] max-lg:flex-col max-lg:self-end max-lg:overflow-hidden max-lg:rounded-t-3xl max-lg:border max-lg:border-line max-lg:bg-surface max-lg:shadow-xl',
              sheet === 'open' ? 'max-lg:animate-rise-in' : 'max-lg:hidden',
            )}
            header={
              <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2 lg:hidden">
                <span aria-hidden="true" className="h-1.5 w-10 rounded-full bg-line-strong" />
                <Button variant="quiet" size="sm" iconStart="map" onClick={closeSheet}>
                  {t('mapPages.plan.sheetClose')}
                </Button>
              </div>
            }
          >
            {filterChips}
          </PlaceList>
        {/* Round 15 (spec 3.8 Terminal map block 5, AP-MP8): "Not on the plan (13)", closed, at the end
            of the list: rows with each place's location as published (13 cards and 4,133 px before;
            Penang 6,262 px). The same places are on Facilities. A link to `#map-unplaced-title` opens it. */}
        {map.unplaced.length > 0 ? (
          <details className="sec-more map-unplaced max-lg:col-start-1 max-lg:row-start-4" data-block="not-on-plan" data-row="">
            <summary>
              <span id="map-unplaced-title">{t('mapPages.r15.notOnPlan')}</span>
              <span className="sec-more-count">({map.unplaced.length})</span>
            </summary>
            <div className="sec-more-body">
              <p className="type-body-sm text-ink-2">{t('mapPages.r15.notOnPlanLead')}</p>
              <ul data-proportion="map-unplaced" className="flex flex-col divide-y divide-line">
                {map.unplaced.map((item) => (
                  <li key={item.id} className="flex min-w-0 items-start gap-3 py-3">
                    <span className={cn('mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-page-subtle', TONE_TEXT[MAP_FILTERS.find((filter) => filter.id === item.filter)?.tone ?? 'other'])}>
                      <Icon name={item.kind} size="sm" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="type-body font-semibold text-ink">{item.name}</p>
                      <p className="type-body-sm text-ink-2">
                        {[item.kindLabel, item.category && item.category !== item.kindLabel ? item.category : undefined, item.level ? levelsById.get(item.level)?.label : undefined].filter(Boolean).join(' · ')}
                      </p>
                      <p className="type-body-sm text-ink-2">
                        <span className="font-semibold">{t('mapPages.r15.asPublished')}:</span> {item.asPublished ? <PublishedText value={item.asPublished} /> : item.location}
                      </p>
                      {item.hours ? (
                        <p className="type-body-sm text-ink">
                          <HoursValue hours={item.hours} />
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </details>
        ) : null}
        </div>

        <div className="flex min-w-0 flex-col gap-4 max-lg:contents lg:col-start-2 lg:row-start-2">
          {/* Round 15 (spec 3.8 Terminal map block 6): the directions open when a place is chosen,
              "Route here" is tapped or a route is in the address; until then one button. On a desktop
              they head the column beside the list, with "How this plan is drawn" and the sources under
              them; on a phone they are a row under the search. A deep link's route opens them before
              the first paint (the script after them), so nothing moves when the page hydrates. */}
          <div
            className="map-directions min-w-0 max-lg:col-start-1 max-lg:row-start-3"
            data-open={directionsOpen ? 'true' : 'false'}
            data-directions=""
          >
            <button
              ref={directionsToggle}
              type="button"
              className="map-directions-toggle"
              aria-expanded={directionsOpen}
              aria-controls="map-directions-body"
              onClick={openDirections}
              data-directions-open=""
            >
              <span className="map-directions-icon">
                <Icon name="route" size="sm" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="type-body block font-semibold text-ink">{t('mapPages.route.title')}</span>
                <span className="type-body-sm block text-ink-2">{t('mapPages.r15.directionsHint')}</span>
              </span>
              <Icon name="chevron-down" size="sm" className="text-ink-2" />
            </button>
            <div ref={directionsBody} id="map-directions-body" className="map-directions-body">
              <RoutePlanner part="controls" {...routeProps} onClose={closeDirections} />
              <div className="flex min-w-0 flex-col gap-4 empty:hidden">
                <RoutePlanner part="result" {...routeProps} />
              </div>
            </div>
            <InlineScript script={DIRECTIONS_OPEN_SCRIPT} />
          </div>
        {/* Round 15 (spec 3.8 Terminal map block 7): "How this plan is drawn" in a sentence and the
            official terminal map, then the page's one Sources and dates disclosure (the legend goes:
            "What the labels mean" is inside Sources). */}
        <div className="flex min-w-0 flex-col gap-3 max-lg:col-start-1 max-lg:row-start-5">
          <details className="sec-more map-about" data-block="map-about">
            <summary>
              <span id="map-about-title">{t('mapPages.r15.howDrawn')}</span>
            </summary>
            <div className="sec-more-body">
              {map.basis ? <p className="type-body-sm max-w-reading text-ink-2">{map.basis}</p> : null}
              <p className="type-body-sm max-w-reading text-ink-2">{map.note}</p>
              <p className="flex flex-wrap items-center gap-x-6 gap-y-2">
                {officialMapUrl ? (
                  <ExternalLink href={officialMapUrl} variant="action" className="type-body-sm">
                    {t('mapPages.r15.officialMap')}
                  </ExternalLink>
                ) : null}
                <ExternalLink href={officialAirportUrl} variant="action" className="type-body-sm">
                  {t('mapPages.officialAirportPage')}
                </ExternalLink>
              </p>
            </div>
          </details>
          <SourcesDisclosure
            t={t}
            airport={sourcesAirport}
            groups={[{ sources: sourcesFor([...new Set([...map.sourceIds, ...map.unplaced.flatMap((item) => item.sourceIds)])], sources) }]}
            notes={{ heading: t('mapPages.r15.labelsHeading'), id: 'map-labels-note', content: <p className="type-body-sm mt-1 text-ink-2">{t('mapPages.r15.labelsNote')}</p> }}
            id="map-sources"
          />
        </div>
        </div>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {status}
      </p>
    </div>
  );
}
