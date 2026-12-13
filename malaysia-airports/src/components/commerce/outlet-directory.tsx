'use client';

import { Suspense, lazy, startTransition, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from 'react';
import type { Source, TerminalId } from '@/content/types';
import { cn } from '@/lib/cn';
import { formatList } from '@/lib/format';
import { useAirportContext } from '@/lib/hooks';
import { notifyUrlChange, useUrlPathname, useUrlSearchParams } from '@/lib/hooks/use-url';
import { DIRECTORY_FILTERED_ATTRIBUTE, DIRECTORY_FILTER_FLAG_SCRIPT } from '@/lib/inline-scripts-directory';
import { useLang, useT } from '@/lib/i18n/client';
import { prefersReducedMotion, useSiteReducedMotion } from '@/lib/motion';
import { DUR, EASE_OUT } from '@/lib/motion/tokens';
import { getServerNow, getTicker } from '@/lib/time-store';
import { EmptyState } from '@/components/common/empty-state';
import { LocaleLink } from '@/components/common/locale-link';
import { ProvenanceDefault } from '@/components/common/provenance-tag';
import { sharedProvenance } from '@/components/common/shared-provenance';
import { Button } from '@/components/ui/button';
import { FilterChip } from '@/components/ui/filter-chip';
import { Icon } from '@/components/ui/icon';
import { NativeSelect } from '@/components/ui/native-select';
import { SearchField } from '@/components/ui/search-field';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Switch } from '@/components/ui/switch';
import {
  AZ_KEYS,
  EMPTY_OUTLET_FILTERS,
  OUTLET_KINDS,
  PROXIMITY_KINDS,
  activeFilterCount,
  azId,
  categoryOptions,
  compareLabels,
  effectiveSort,
  filterAvailability,
  filterOutlets,
  gateAreasFor,
  gateContextFor,
  gateProximity,
  groupAz,
  hasMachineHours,
  kindCounts,
  levelValue,
  parseOutletFilters,
  sortOutlets,
  withoutUnavailable,
  writeOutletFilters,
  type AzKey,
  type OutletFilters,
  type OutletKind,
  type OutletSort,
  type OutletView,
  type PriceBand,
  type UnavailableFilter,
} from './commerce-view';
import { PlainGroups, type Group, type GroupsProps } from './directory-groups';
import { FilterSheet } from './filter-sheet';
import { GatePanel } from './gate-panel';
import { RailCue } from './rail-cue';

/**
 * The glide (polish X2): its own chunk, fetched only when a result is small enough to glide. If the
 * chunk cannot be fetched, the plain groups stay (spec 7.5 rule 7: everything degrades to static).
 */
const DirectoryGlide = lazy(() =>
  import('./directory-glide').catch(() => ({ default: (props: GroupsProps) => <PlainGroups {...props} /> })),
);

export interface OutletDirectoryProps {
  airport: string;
  items: OutletView[];
  /** Round 13's card attribution; the round-14 tiles name no publisher (their targets do), so it is optional and unused. */
  sources?: Record<string, Source>;
  /** The airport's terminals; the terminal choice shows only when there is more than one. */
  terminals: { id: TerminalId; label: string }[];
  /** Link to the lounges page, when the airport has one (the "services" empty state points to it). */
  loungesHref?: string;
  /** The honest note on where the directory comes from, rendered on the server (after the groups). */
  notice?: ReactNode;
  /** Round 13: labels of the listing's category keys in the page language (`cafes`: "Cafes"). */
  categoryLabels?: Readonly<Record<string, string>>;
  /** Round 13: the floor-plan levels that hold places, per terminal, top level first. */
  levels?: readonly { value: string; terminal: TerminalId; label: string }[];
}

/**
 * Tiles glide to their new places only when the result has at most this many tiles both before and
 * after a change, counted over the whole directory (spec 7.4, revised). Above it Motion measures
 * nothing and the grid crossfades.
 */
export const GLIDE_LIMIT = 48;

/** The id of the directory's heading. */
const TITLE_ID = 'directory-title';

/**
 * The shops and restaurants of an airport as a store directory (round 14, spec 6 and 7.4): a wall
 * of equal 3:2 logo tiles in A to Z groups under a sticky A to Z jump bar, with search, kind and
 * terminal above the tiles and the other filters in a rail (a bottom sheet on phones). Every filter
 * lives in the URL and the static HTML lists every place; the URL is read through
 * `useUrlSearchParams`, so the static HTML hydrates in place (no Suspense fallback thrown away).
 *
 * Motion (B6): when a filter, the kind, the terminal or the search changes and the result has at
 * most `GLIDE_LIMIT` tiles before and after, tiles that stay glide to their new places (spring
 * 380/38), new tiles fade and scale in from 0.96 (200 ms) and leaving tiles fade out (150 ms);
 * otherwise the grid crossfades (160 ms). Letter groups below the fold rise into view with `Reveal`.
 * Nothing moves under either reduced-motion setting, before the glide's chunk has arrived or if it
 * never does. Polish X2: the glide (`directory-glide.tsx`, with `RouteMotion features="layout"`) is
 * fetched only once a result is small enough to glide; the static HTML holds every tile as plain
 * elements (`PlainGroups`), outside any Suspense boundary, so the list is complete without JavaScript.
 */
export function OutletDirectory(props: OutletDirectoryProps) {
  return <Directory {...props} />;
}

/** Write filters to the URL (replacing the entry: filtering is not navigation). */
function write(filters: OutletFilters) {
  const query = writeOutletFilters(new URLSearchParams(window.location.search), filters).toString();
  window.history.replaceState(window.history.state, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`);
  notifyUrlChange();
}

const NO_SUBSCRIBE = () => () => {};

/*
 * Whether DOMContentLoaded has fired (polish X2, M-T9). The directory's HTML is large, and React
 * hydrates while the browser still parses it, so a result read from the URL can be known before
 * the document is loaded: the glide (and Motion's layout features after it) waits for the event, so
 * it never competes with the document itself. `readyState` is not enough: it turns "interactive"
 * when parsing ends, but on a busy main thread the event fired seconds later. Set by the event (or
 * by the navigation entry, for a module first run after it; failing that, by the load event). False
 * on the server and during hydration.
 */
let contentLoaded = false;
const parsedListeners = new Set<() => void>();
function markContentLoaded() {
  if (contentLoaded) return;
  contentLoaded = true;
  for (const listener of [...parsedListeners]) listener();
}
if (typeof document !== 'undefined') {
  const entry = typeof performance.getEntriesByType === 'function' ? (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined) : undefined;
  if (document.readyState === 'complete' || (entry && entry.domContentLoadedEventStart > 0)) contentLoaded = true;
  else {
    document.addEventListener('DOMContentLoaded', markContentLoaded, { once: true });
    document.addEventListener('readystatechange', () => document.readyState === 'complete' && markContentLoaded());
  }
}
const subscribeParsed = (onChange: () => void) => {
  parsedListeners.add(onChange);
  return () => parsedListeners.delete(onChange);
};
const getParsed = () => contentLoaded;
const getServerParsed = () => false;

/**
 * The clock, by the minute, only while "Open now" is on: the rest of the time the directory never
 * re-renders on its own (spec S-T11: no long task while idle). Each tile's status line reads the
 * clock itself.
 */
function useClockWhen(active: boolean): number | null {
  const ticker = getTicker(60_000);
  return useSyncExternalStore(active ? ticker.subscribe : NO_SUBSCRIBE, active ? ticker.getSnapshot : getServerNow, getServerNow);
}

const PRICE_BANDS: readonly PriceBand[] = [1, 2, 3, 4];

/**
 * A value that follows `value` once the browser has painted the change that set it (a frame, then a
 * task), in a transition. The reader's tap shows at once (the pressed chip, the typed letter) and the
 * list, whose commit and layout are the long part, follows in the next frame: INP is the tap's own
 * work (S-T7). `useDeferredValue` alone measured 190 to 500 ms at 4x CPU, because React often
 * finished the deferred render and committed it before that first paint.
 */
function useAfterPaint<T>(value: T): T {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (Object.is(value, shown)) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const frame = requestAnimationFrame(() => {
      timer = setTimeout(() => startTransition(() => setShown(value)), 0);
    });
    return () => {
      cancelAnimationFrame(frame);
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [value, shown]);
  return shown;
}

/**
 * The page's query, held while the route is hidden (polish X2, spec 7.5 rule 6). Next.js keeps a
 * route mounted and hidden in `<Activity>` after the reader leaves it, and a hidden route still
 * re-renders (the URL store notifies it as the next page's URL is written): the directory re-read
 * the next page's empty query, dropped the reader's filters while out of sight, and when Back showed
 * it again it filtered once more, so tiles entered, glided and the terminal choice flashed "Both".
 * While the URL's path is not the directory's own, the query it last read on its own page is kept.
 */
function useOwnSearchParams(): URLSearchParams {
  const live = useUrlSearchParams();
  const path = useUrlPathname();
  const [ownPath, setOwnPath] = useState<string | null>(null);
  if (ownPath === null && path !== null) setOwnPath(path);
  const away = ownPath !== null && path !== null && path !== ownPath;
  const [held, setHeld] = useState(live);
  if (!away && held !== live) setHeld(live);
  return away ? held : live;
}

function Directory({ airport, items, terminals, loungesHref, notice, categoryLabels = {}, levels = [] }: OutletDirectoryProps) {
  const t = useT();
  const lang = useLang();
  const params = useOwnSearchParams();
  const multiTerminal = terminals.length > 1;

  const options = useMemo(
    () => ({
      categories: [...new Set(items.flatMap((item) => item.categoryKeys ?? [item.categoryKey]))],
      cuisines: [...new Set(items.flatMap((item) => (item.cuisine ? [item.cuisine] : [])))],
      terminals: terminals.map((terminal) => terminal.id),
      gateIds: gateAreasFor(airport).map((area) => area.id),
      levels: levels.map((level) => level.value),
    }),
    [items, terminals, airport, levels],
  );
  const available = useMemo(() => filterAvailability(items), [items]);
  // Filters the data cannot serve are dropped and named, so a link never lands on "0 of 8" (C-05).
  const { filters, dropped } = useMemo(() => {
    const result = withoutUnavailable(parseOutletFilters(params, options), available);
    // Round 13: "near your gate" needs a gate, and a gate area with published places in it.
    const context = gateContextFor(airport, result.filters.gate);
    if (result.filters.near && (!context || filterOutlets(items, { ...EMPTY_OUTLET_FILTERS, near: true }, null, context).length === 0)) {
      result.filters = { ...result.filters, near: false };
    }
    return result;
  }, [params, options, items, airport, available]);

  // The search field answers at once; the URL follows it, and a URL change (Back, a link) resets it.
  const [query, setQuery] = useState(filters.query);
  const [urlQuery, setUrlQuery] = useState(filters.query);
  if (filters.query !== urlQuery) {
    setUrlQuery(filters.query);
    setQuery(filters.query);
  }
  /*
   * INP (spec S-T7): a change answers at once (the control, the URL) and the list follows after the
   * next paint (`useAfterPaint`); everything the list and the counts show is computed from `current`,
   * the filters as the list shows them.
   */
  const urgent: OutletFilters = useMemo(() => ({ ...filters, query }), [filters, query]);
  const current = useAfterPaint(urgent);
  const deferredQuery = current.query;
  const now = useClockWhen(current.openNow);
  const urgentGate = useMemo(() => gateContextFor(airport, filters.gate), [airport, filters.gate]);
  const gate = useMemo(() => gateContextFor(airport, current.gate), [airport, current.gate]);
  const sort = effectiveSort(current, gate !== undefined);
  // Motion and announcements answer the reader's own changes, not the URL read after hydration.
  const [interacted, setInteracted] = useState(false);
  const commit = (next: OutletFilters) => {
    setInteracted(true);
    write(next);
  };
  const update = (patch: Partial<OutletFilters>) => commit({ ...filters, query, ...patch });

  const shown = useMemo(() => filterOutlets(items, current, now, gate), [items, current, now, gate]);
  // Counts for the controls, from the deferred filters and memoised, so a change's urgent render stays small.
  const counts = useMemo(() => {
    const result = new Map<string, number>();
    const add = (patch: Partial<OutletFilters>) => result.set(JSON.stringify(patch), filterOutlets(items, { ...current, ...patch }, now, gate).length);
    add({ kind: undefined, categories: [] });
    for (const kind of OUTLET_KINDS) add({ kind, categories: [] });
    for (const key of options.categories) add({ categories: [key] });
    for (const cuisine of options.cuisines) add({ cuisines: [cuisine] });
    for (const zone of ['landside', 'airside'] as const) add({ zone });
    for (const level of options.levels) add({ level });
    for (const band of PRICE_BANDS) add({ prices: [band] });
    if (gate) add({ near: true });
    return result;
  }, [items, current, now, gate, options]);
  const count = (patch: Partial<OutletFilters>) => counts.get(JSON.stringify(patch)) ?? 0;
  // The list's own facts come from the deferred filters too: the urgent render never touches it.
  const showTerminal = multiTerminal && !current.terminal;
  const defaultProvenance = useMemo(() => sharedProvenance(items), [items]);

  const groups: Group[] = useMemo(() => {
    if (sort === 'gate' && gate) {
      const sorted = sortOutlets(shown, 'gate', { gate, lang });
      return PROXIMITY_KINDS.map((kind) => ({
        id: `near-${kind}`,
        headingId: `outlet-group-${kind}`,
        title: t(`commercePages.gate.proximity.${kind}`),
        estimated: true,
        items: sorted.filter((item) => gateProximity(item, gate) === kind),
      })).filter((group) => group.items.length > 0);
    }
    if (sort === 'terminal' && multiTerminal) {
      const sorted = sortOutlets(shown, 'terminal', { lang });
      return terminals
        .map((terminal) => ({ id: `t-${terminal.id}`, headingId: `outlet-group-${terminal.id.toLowerCase()}`, title: terminal.label, items: sorted.filter((item) => item.terminal === terminal.id) }))
        .filter((group) => group.items.length > 0);
    }
    return groupAz(shown, lang).map((group) => ({ id: group.key, headingId: azId(group.key), title: group.key, items: group.items }));
  }, [sort, gate, shown, lang, t, multiTerminal, terminals]);
  const azMode = groups.length > 0 && sort !== 'gate' && !(sort === 'terminal' && multiTerminal);
  const present = useMemo(() => new Set<AzKey>(azMode ? groups.map((group) => group.id as AzKey) : []), [azMode, groups]);

  /*
   * Polish F2 (round14.md open item 4): a link with filters in it. `DIRECTORY_FILTER_FLAG_SCRIPT`
   * marked `<html>` while the page parsed, so the static, unfiltered list was held out of sight (with
   * a note in its place); the mark goes in the commit that shows the list the link asked for (the
   * URL has been read and the list has caught up with it).
   */
  const urlRead = params.toString() !== '';
  useLayoutEffect(() => {
    if (urlRead && current === urgent) document.documentElement.removeAttribute(DIRECTORY_FILTERED_ATTRIBUTE);
  }, [urlRead, current, urgent]);
  useEffect(() => () => document.documentElement.removeAttribute(DIRECTORY_FILTERED_ATTRIBUTE), []);

  /* ---- Motion: does this change glide (spec 7.4)? ---- */
  const resultKey = `${sort}|${JSON.stringify(current)}|${now === null ? '' : Math.floor(now / 60_000)}`;
  const [change, setChange] = useState({ key: resultKey, before: shown.length, after: shown.length, count: 0 });
  if (change.key !== resultKey) setChange({ key: resultKey, before: change.after, after: shown.length, count: change.count + 1 });
  // Either reduced-motion setting: nothing glides or fades (the variants' own durations would outlast RouteMotion's zero).
  const motionOk = !useSiteReducedMotion();
  const glide = motionOk && interacted && change.count > 0 && change.before <= GLIDE_LIMIT && change.after <= GLIDE_LIMIT;
  const groupsRef = useRef<HTMLDivElement>(null);
  const lastFaded = useRef(0);
  useLayoutEffect(() => {
    // A change too large to glide crossfades the grid instead (opacity only, 160 ms, motion allowed).
    if (!interacted || change.count === 0 || glide || lastFaded.current === change.count || prefersReducedMotion()) return;
    lastFaded.current = change.count;
    const element = groupsRef.current;
    if (!element || typeof element.animate !== 'function') return;
    element.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DUR.crossfade * 1000, easing: `cubic-bezier(${EASE_OUT.join(', ')})` });
  }, [change.count, glide, interacted]);

  /*
   * The tiles (polish X2). Plain elements, outside any Suspense boundary: round 14 had put them in a
   * boundary of their own so that React would hydrate them in slices, but React's server renderer
   * outlines a large completed boundary into a hidden segment at the end of the document (moved into
   * place by its inline `$RC` script), so without JavaScript the directory showed no tile at all and
   * a `#az-m` link found no heading. The page's hydration is a transition already (Next.js hydrates
   * in `startTransition`), so React still yields between slices of it. A result small enough to glide
   * (and motion allowed) loads the glide; until its chunk arrives, and if it never does, the plain
   * groups stand in. Memoised: a change re-renders the tiles only in the deferred render.
   */
  const parsed = useSyncExternalStore(subscribeParsed, getParsed, getServerParsed);
  const glideable = parsed && motionOk && shown.length <= GLIDE_LIMIT;
  const tiles = useMemo(() => {
    const plain = <PlainGroups groups={groups} showTerminal={showTerminal} defaultProvenance={defaultProvenance} />;
    return glideable ? (
      <Suspense fallback={plain}>
        <DirectoryGlide groups={groups} glide={glide} changeCount={change.count} showTerminal={showTerminal} defaultProvenance={defaultProvenance} />
      </Suspense>
    ) : (
      plain
    );
  }, [glideable, groups, glide, change.count, showTerminal, defaultProvenance]);

  /* ---- The count line, and what is announced, once, 500 ms after a change (spec 6.4) ---- */
  const kinds = kindCounts(shown);
  const placesText =
    shown.length === items.length
      ? t.count('commercePages.directory.count.places', shown.length)
      : t.count('commercePages.directory.count.placesOf', shown.length, { total: items.length });
  const kindParts = (['shop', 'dine', 'service'] as const).filter((kind) => kinds[kind] > 0);
  // "214 places · 120 shops · 94 places to eat"; "5 of 214 places for “satellite” · 3 shops · 2 places to eat".
  const countText = [
    placesText + (deferredQuery.trim() ? ` ${t('commercePages.resultsQuery', { query: deferredQuery.trim() })}` : ''),
    ...(kindParts.length > 1 ? kindParts.map((kind) => t.count(`commercePages.directory.count.${kind}`, kinds[kind])) : []),
  ].join(' · ');
  const statusRegion = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!interacted || change.count === 0) return;
    const timer = setTimeout(() => {
      if (statusRegion.current) statusRegion.current.textContent = countText;
    }, 500);
    return () => clearTimeout(timer);
  }, [change.count, countText, interacted]);

  /* ---- Filter options ---- */
  const categories = useMemo(() => categoryOptions(items, categoryLabels, lang), [items, categoryLabels, lang]);
  // The rail's structure follows the list (`current`), so a tap changes only the control it tapped in
  // its first frame (S-T7: that frame's layout was a whole-document layout of about 70 ms at 4x CPU).
  const visibleCategories = categories.filter((category) => !current.kind || category.kinds.has(current.kind) || current.categories.includes(category.key));
  const cuisines = useMemo(() => [...new Set(items.flatMap((item) => (item.cuisine ? [item.cuisine] : [])))].sort((a, b) => compareLabels(a, b, lang)), [items, lang]);
  const levelTerminal = current.terminal ?? (multiTerminal ? undefined : terminals[0]?.id);
  const visibleLevels = levels.filter((level) => level.terminal === levelTerminal && items.some((item) => levelValue(item) === level.value));
  const zones = (['landside', 'airside'] as const).filter((zone) => available[zone]);
  const unavailable = (['openNow', 'halal', 'landside', 'airside'] as const).filter((key) => !available[key]);
  const unavailableText = (keys: readonly UnavailableFilter[]) => formatList(keys.map((key) => t(`commercePages.filters.unavailableNames.${key}`)), lang);
  const withHours = useMemo(() => items.filter((item) => hasMachineHours(item.hours)).length, [items]);
  const terminalLabels = useMemo(() => Object.fromEntries(terminals.map((terminal) => [terminal.id, terminal.label])), [terminals]);
  const toggleList = <T,>(values: readonly T[], value: T, on: boolean): T[] => (on ? [...values, value] : values.filter((item) => item !== value));
  const nearCount = gate ? count({ near: true }) : 0;
  const active = activeFilterCount(filters);
  // Kind and terminal sit above the tiles on every screen; the sheet holds the rest.
  const sheetCount = active - (filters.kind ? 1 : 0) - (filters.terminal ? 1 : 0);
  const kindsOffered = OUTLET_KINDS.filter((kind) => filters.kind === kind || items.some((item) => item.kind === kind));

  // The visitor's own terminal (the airport chosen in the header, or the gate area): offered, never applied (spec 6.4).
  const { selection } = useAirportContext();
  const yourTerminal = multiTerminal && !filters.terminal ? ((selection?.airport === airport ? selection.terminal : undefined) ?? gate?.terminal) : undefined;

  const clearAll = () => {
    setQuery('');
    commit({ ...EMPTY_OUTLET_FILTERS, gate: filters.gate, sort: filters.sort });
  };

  const [sheetOpen, setSheetOpen] = useState(false);

  const servicesEmpty = filters.kind === 'service' && !items.some((item) => item.kind === 'service');

  const renderFilters = (prefix: string) => (
    <div className="flex flex-col divide-y divide-line">
      <fieldset className="min-w-0 pb-4">
        <legend className="type-body-sm mb-2 font-semibold text-ink">{t('commercePages.filters.category')}</legend>
        <ul className="-mx-1 flex flex-col">
          {visibleCategories.map((category) => (
            <li key={category.key}>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-1 transition-colors duration-fast hover:bg-page-subtle lg:min-h-9">
                <input
                  type="checkbox"
                  checked={filters.categories.includes(category.key)}
                  onChange={(event) => update({ categories: toggleList(filters.categories, category.key, event.target.checked) })}
                  className="size-[1.125rem] shrink-0 cursor-pointer accent-ink focus-visible:focus-ring"
                />
                <span className="type-body-sm min-w-0 flex-1 text-ink">{category.label}</span>
                <span className="type-data-sm text-ink-2">{count({ categories: [category.key] })}</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      {cuisines.length > 0 ? (
        <FilterGroup id={`${prefix}outlet-cuisine`} label={t('commercePages.filters.cuisine')}>
          {cuisines.map((cuisine) => (
            <FilterChip
              key={cuisine}
              pressed={filters.cuisines.includes(cuisine)}
              onPressedChange={(on) => update({ cuisines: toggleList(filters.cuisines, cuisine, on) })}
              count={count({ cuisines: [cuisine] })}
            >
              {cuisine}
            </FilterChip>
          ))}
        </FilterGroup>
      ) : null}

      {zones.length > 0 ? (
        <FilterGroup id={`${prefix}outlet-security`} label={t('commercePages.filters.security')}>
          {zones.map((zone) => (
            <FilterChip
              key={zone}
              icon={zone === 'airside' ? 'scan-line' : 'door-open'}
              pressed={filters.zone === zone}
              onPressedChange={(on) => update({ zone: on ? zone : undefined })}
              count={count({ zone })}
              className="h-auto min-h-9 max-w-full whitespace-normal py-1.5 text-left touch:min-h-11"
            >
              {t(`commercePages.card.zone.${zone}`)}
            </FilterChip>
          ))}
        </FilterGroup>
      ) : null}

      {available.halal || available.openNow || gate ? (
        <div className="flex flex-col gap-4 py-4">
          {available.openNow ? (
            <Switch
              label={t('commercePages.filters.openNow')}
              hint={t('commercePages.filters.openNowHint', { count: withHours, total: items.length })}
              checked={filters.openNow}
              onCheckedChange={(checked) => update({ openNow: checked })}
            />
          ) : null}
          {available.halal ? (
            <Switch label={t('commercePages.filters.halal')} hint={t('commercePages.filters.halalHint')} checked={filters.halal} onCheckedChange={(checked) => update({ halal: checked })} />
          ) : null}
          {gate ? (
            <Switch
              label={t('commercePages.filters.near')}
              hint={t('commercePages.filters.nearHint', { count: nearCount })}
              checked={filters.near}
              disabled={nearCount === 0 && !filters.near}
              onCheckedChange={(checked) => update({ near: checked })}
            />
          ) : null}
        </div>
      ) : null}

      {levels.length > 0 ? (
        <FilterGroup id={`${prefix}outlet-level`} label={t('commercePages.filters.level')}>
          {visibleLevels.length > 0 ? (
            visibleLevels.map((level) => (
              <FilterChip
                key={level.value}
                icon="layers"
                pressed={filters.level === level.value}
                onPressedChange={(on) => update({ level: on ? level.value : undefined })}
                count={count({ level: level.value })}
                className="h-auto min-h-9 max-w-full whitespace-normal py-1.5 text-left touch:min-h-11"
              >
                {level.label}
              </FilterChip>
            ))
          ) : (
            <p className="type-body-sm text-ink-2">{t('commercePages.filters.levelHint')}</p>
          )}
        </FilterGroup>
      ) : null}

      {available.price ? (
        <FilterGroup id={`${prefix}outlet-price`} label={t('commercePages.filters.price')}>
          {PRICE_BANDS.map((band) => (
            <FilterChip key={band} pressed={filters.prices.includes(band)} onPressedChange={(on) => update({ prices: toggleList(filters.prices, band, on) })} count={count({ prices: [band] })}>
              {t(`commercePages.filters.band${band}`)}
            </FilterChip>
          ))}
        </FilterGroup>
      ) : (
        <div className="py-4">
          <p className="type-body-sm font-semibold text-ink">{t('commercePages.filters.price')}</p>
          <p className="type-body-sm mt-1 text-ink-2">{t('commercePages.filters.priceNone')}</p>
        </div>
      )}

      {unavailable.length > 0 ? (
        // Filters the data cannot serve are not offered; say which and why (C-05).
        <div data-unavailable-filters="" className="py-4">
          <p className="type-body-sm font-semibold text-ink">{t('commercePages.filters.unavailableTitle')}</p>
          <p className="type-body-sm mt-1 text-ink-2">{t('commercePages.filters.unavailableBody', { list: unavailableText(unavailable) })}</p>
        </div>
      ) : null}

      <div className="pt-4">
        <GatePanel
          airport={airport}
          idPrefix={prefix}
          terminalLabels={terminalLabels}
          value={filters.gate}
          context={urgentGate}
          onChange={(value) => update({ gate: value, near: value ? filters.near : false, sort: value ? undefined : filters.sort === 'gate' ? undefined : filters.sort })}
        />
      </div>
    </div>
  );

  return (
    <section aria-labelledby={TITLE_ID} data-outlet-directory="" className="flex flex-col gap-5">
      <h2 id={TITLE_ID} className="type-display-md text-ink">
        {t('commercePages.directory.title')}
      </h2>

      <div className="grid gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
        {/* Search: the top of the rail on desktops, the top of the directory on phones (spec 6.4). */}
        <SearchField
          label={t('commercePages.search.label')}
          value={query}
          onValueChange={(value) => {
            setQuery(value);
            commit({ ...filters, query: value });
          }}
          onClear={() => {
            setQuery('');
            commit({ ...filters, query: '' });
          }}
          placeholder={t('commercePages.search.placeholder')}
          placeholderShort={t('commercePages.search.placeholderShort')}
          className="lg:self-end"
        />

        {/* Kind and terminal above the tiles on every screen (spec 6.4). */}
        <div className="flex min-w-0 flex-wrap items-end gap-3">
          <SegmentedControl<OutletKind | 'all'>
            label={t('commercePages.directory.kindLegend')}
            value={filters.kind ?? 'all'}
            onValueChange={(value) => update({ kind: value === 'all' ? undefined : value, categories: [] })}
            options={[
              { value: 'all', label: <Counted label={t('commercePages.directory.kinds.all')} count={count({ kind: undefined, categories: [] })} /> },
              ...(['shop', 'dine', 'service'] as const)
                .filter((kind) => kindsOffered.includes(kind))
                .map((kind) => ({ value: kind, label: <Counted label={t(`commercePages.directory.kinds.${kind}`)} count={count({ kind, categories: [] })} /> })),
            ]}
          />
          {multiTerminal ? (
            <SegmentedControl<TerminalId | 'both'>
              label={t('commercePages.directory.terminalLegend')}
              value={filters.terminal ?? 'both'}
              onValueChange={(value) => update({ terminal: value === 'both' ? undefined : value, level: undefined })}
              options={[
                // One line: Malay "Kedua-dua" broke at its hyphen in a narrow row.
                { value: 'both', label: <span className="whitespace-nowrap">{t('commercePages.directory.bothTerminals')}</span> },
                ...terminals.map((terminal) => ({
                  value: terminal.id,
                  // The visitor's own terminal is offered, never applied (spec 6.4): "Yours" under it, inside
                  // the segment's 44 px, so it appears after hydration without moving anything.
                  label: <Counted label={terminal.id} labelText={terminal.label} count={yourTerminal === terminal.id ? t('commercePages.directory.yours') : undefined} />,
                })),
              ]}
              className="shrink-0"
            />
          ) : null}
          {/* The order (spec 6.3). Its label is read out only: the icon and "A to Z" say what it is. Beside the
              terminal choice on phones when there is room, at the end of the row on desktops. */}
          <NativeSelect
            label={t('commercePages.sort.label')}
            hideLabel
            value={effectiveSort(filters, urgentGate !== undefined)}
            onChange={(event) => update({ sort: event.target.value as OutletSort })}
            iconStart="list-filter"
            fieldClassName="w-48 lg:ml-auto"
          >
            <option value="name">{t('commercePages.sort.name')}</option>
            {multiTerminal ? <option value="terminal">{t('commercePages.sort.terminal')}</option> : null}
            <option value="gate" disabled={!urgentGate}>
              {t('commercePages.sort.gate')}
            </option>
          </NativeSelect>
          {/* Phones and tablets: the other filters in a sheet. One row that never wraps (it scrolls sideways if it must). */}
          <div className="flex w-full min-w-0 gap-2 overflow-x-auto [scrollbar-width:none] lg:hidden">
            <Button variant="secondary" iconStart="sliders-horizontal" className="shrink-0" aria-haspopup="dialog" aria-expanded={sheetOpen} onClick={() => setSheetOpen(true)}>
              {t('commercePages.filters.toggle')}
              {sheetCount > 0 ? ` (${sheetCount})` : null}
            </Button>
            <FilterSheet
              open={sheetOpen}
              onClose={() => setSheetOpen(false)}
              title={t('commercePages.filters.title')}
              footer={
                <>
                  {active > 0 ? (
                    <Button variant="quiet" iconStart="x" onClick={clearAll}>
                      {t('commercePages.filters.clear')}
                    </Button>
                  ) : null}
                  <Button onClick={() => setSheetOpen(false)}>{t.count('commercePages.directory.showResults', shown.length)}</Button>
                </>
              }
            >
              {renderFilters('sheet-')}
            </FilterSheet>
            {active > 0 ? (
              <Button variant="quiet" iconStart="x" onClick={clearAll} className="shrink-0">
                {t('commercePages.filters.clear')}
              </Button>
            ) : null}
          </div>
        </div>

        {/* The rail (desktops): sticky, scrolling on its own when taller than the window (WCAG 2.4.7, 2.4.11). */}
        <aside
          aria-labelledby="outlet-filters-title"
          className="min-w-0 max-lg:hidden lg:sticky lg:top-[calc(var(--spacing-sticky)+1rem)] lg:-m-1 lg:max-h-[calc(100dvh-var(--spacing-sticky)-2rem)] lg:scroll-pb-14 lg:self-start lg:overflow-y-auto lg:overscroll-contain lg:p-1"
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 id="outlet-filters-title" className="type-title-sm text-ink">
              {t('commercePages.filters.title')}
            </h3>
            {/* Always laid out, hidden while there is nothing to clear: it appears without moving the rail. */}
            <Button variant="quiet" size="sm" iconStart="x" onClick={clearAll} className={cn(active > 0 ? undefined : 'invisible')}>
              {t('commercePages.filters.clear')}
            </Button>
          </div>
          {renderFilters('rail-')}
          {/* Polish X2: when the rail is taller than the window, its end fades and a chevron says more filters follow. */}
          <RailCue />
        </aside>

        <div className="min-w-0">
          {/* Polish F2: a link with filters holds the static list out of sight until it is filtered (see above). */}
          <DirectoryFilterFlag />
          <p data-directory-pending="" className="type-body-sm hidden py-1.5 text-ink-2">
            {t('commercePages.directory.applying')}
          </p>
          <div data-directory-results="">
            {dropped.length > 0 ? (
              <p data-dropped-filters="" className="type-body-sm mb-4 flex gap-2 rounded-lg border border-line-strong bg-page-subtle p-3 text-ink">
                <Icon name="info" size="sm" className="mt-0.5 shrink-0 text-ink-2" />
                <span>{t('commercePages.filters.dropped', { list: unavailableText(dropped) })}</span>
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <p data-directory-count="" className="type-body-sm tabular text-ink">
                {countText}
              </p>
              {defaultProvenance ? <ProvenanceDefault provenance={defaultProvenance} /> : null}
            </div>
            <p ref={statusRegion} role="status" aria-live="polite" aria-atomic="true" className="sr-only" />

            {/* Polish X2 (W-T2): the jump bar's sticky container ends with the last group, so at the
                page's end the bar scrolls away with the list and never rests over the listing note's
                source links below it. */}
            <div data-directory-list="">
            {azMode ? <AzJumpBar present={present} /> : null}

            {shown.length === 0 ? (
              <div className="mt-6">
                {servicesEmpty ? (
                  <EmptyState
                    icon="hand-helping"
                    headingLevel={3}
                    title={t('commercePages.empty.servicesTitle')}
                    action={
                      loungesHref ? (
                        <Button asChild variant="secondary" iconEnd="arrow-right">
                          <LocaleLink href={loungesHref}>{t('commercePages.loungesLink')}</LocaleLink>
                        </Button>
                      ) : undefined
                    }
                  >
                    {t('commercePages.empty.servicesBody')}
                  </EmptyState>
                ) : filters.openNow ? (
                  <EmptyState
                    icon="clock"
                    headingLevel={3}
                    title={t('commercePages.empty.openNowTitle')}
                    action={
                      <Button variant="secondary" iconStart="x" onClick={() => update({ openNow: false })}>
                        {t('commercePages.empty.turnOffOpenNow')}
                      </Button>
                    }
                  >
                    {t('commercePages.empty.openNowBody')}
                  </EmptyState>
                ) : (
                  <EmptyState
                    icon="search-x"
                    headingLevel={3}
                    title={t('commercePages.empty.title')}
                    action={
                      <Button variant="secondary" iconStart="x" onClick={clearAll}>
                        {t('commercePages.filters.clear')}
                      </Button>
                    }
                  >
                    {t('commercePages.empty.body')}
                  </EmptyState>
                )}
              </div>
            ) : (
              <div ref={groupsRef} data-directory-groups="" className="relative mt-6 @container">
                {tiles}
              </div>
            )}
            </div>

            {notice ? <div className="mt-12">{notice}</div> : null}
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Runs `DIRECTORY_FILTER_FLAG_SCRIPT` while the HTML parses, before the list. Plain text on the
 * client, so React never creates a script element after hydration (Next.js notes, section 4).
 */
function DirectoryFilterFlag() {
  return (
    <script
      suppressHydrationWarning
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      dangerouslySetInnerHTML={{ __html: DIRECTORY_FILTER_FLAG_SCRIPT }}
    />
  );
}

/**
 * A segment's label with a second line under it: a count in tabular figures ("Shops" over "120") or
 * "Yours". Two short lines fit the segment's 44 px and keep the three kinds on one row at 320 px in
 * Malay (one line each wrapped to two rows). `labelText` is what is read out when the visible label
 * is an abbreviation ("T1": "Terminal 1").
 */
function Counted({ label, labelText, count }: { label: string; labelText?: string; count?: number | string }) {
  return (
    <span className="flex flex-col items-center leading-tight">
      {labelText ? (
        <>
          <span aria-hidden="true">{label}</span>
          <span className="sr-only">{labelText}</span>
        </>
      ) : (
        <span>{label}</span>
      )}
      {count !== undefined ? <span className="type-caption tabular font-medium">{count}</span> : null}
    </span>
  );
}

/**
 * The A to Z jump bar (spec 6.3): sticky under the header, 27 places, letters with places as links
 * to their group (focus moves to the group's heading, which lands just under the bar; smooth only
 * when motion is allowed), letters without places dimmed and hidden from assistive technology.
 * Phones: one row that scrolls sideways, 44 px targets. Static where `ScrollChrome` compacts the
 * chrome (short windows, large text), like the board's dividers.
 */
function AzJumpBar({ present }: { present: ReadonlySet<AzKey> }) {
  const t = useT();
  const bar = useRef<HTMLElement>(null);
  const jump = (key: AzKey) => (event: MouseEvent<HTMLAnchorElement>) => {
    const heading = document.getElementById(azId(key));
    const element = bar.current;
    if (!heading || !element) return;
    event.preventDefault();
    const style = getComputedStyle(element);
    const stuck = style.position === 'sticky' ? (Number.parseFloat(style.top) || 0) + element.offsetHeight : 0;
    const top = heading.getBoundingClientRect().top + window.scrollY - stuck - 12;
    window.scrollTo({ top: Math.max(0, top), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    heading.focus({ preventScroll: true });
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}#${azId(key)}`);
  };
  return (
    <nav
      ref={bar}
      aria-label={t('commercePages.directory.jumpLabel')}
      data-az-bar=""
      className="sticky top-sticky z-20 -mx-1 mt-4 border-b border-line bg-page/95 px-1 [backdrop-filter:blur(8px)] [html[data-compact-chrome]_&]:static"
    >
      <ol className="flex h-11 snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] lg:overflow-visible">
        {AZ_KEYS.map((key) =>
          present.has(key) ? (
            <li key={key} className="flex min-w-11 flex-1 snap-start lg:min-w-0">
              <a
                href={`#${azId(key)}`}
                onClick={jump(key)}
                className="flex h-11 w-full items-center justify-center rounded-md text-sm font-semibold text-ink transition-colors duration-fast hover:bg-fill focus-visible:focus-ring-inset"
              >
                {key}
              </a>
            </li>
          ) : (
            <li key={key} aria-hidden="true" className="flex h-11 min-w-11 flex-1 snap-start items-center justify-center text-sm font-normal text-ink-3/60 lg:min-w-0">
              {key}
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}

function FilterGroup({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div role="group" aria-labelledby={`${id}-label`} className="py-4">
      <p id={`${id}-label`} className="type-body-sm mb-2.5 font-semibold text-ink">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
