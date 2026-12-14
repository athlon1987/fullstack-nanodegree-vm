'use client';

import { type KeyboardEvent, useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useT } from '@/lib/i18n/client';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { HoursValue } from '@/components/facilities/facility-values';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { MAP_FILTERS, TONE_TEXT, placePosition, sortForList, toneFor, type LevelView, type MapFilterId, type PoiView } from './map-logic';

export type ListScope = 'level' | 'all';

export interface PlaceListProps {
  levels: readonly LevelView[];
  /** The level the plan shows: the list follows it unless "All levels" is chosen. */
  levelId: string;
  /** Points that pass the filters, all levels. */
  pois: readonly PoiView[];
  total: number;
  filters: readonly MapFilterId[];
  scope: ListScope;
  onScopeChange: (scope: ListScope) => void;
  /** Zone names in drawing order, for grouping a level's places. */
  zoneOrder: readonly string[];
  selectedId?: string;
  onShow: (id: string) => void;
  onRouteHere: (id: string) => void;
  onClearFilters: () => void;
  /** A place under the pointer or focus in the list: the plan draws it in full, with its label. */
  onHighlight: (id: string | null) => void;
  /** Above the list: the selected place's details and the category filters. */
  children?: ReactNode;
  /** The sheet's own bar on phones (its title and a way back to the plan). */
  header?: ReactNode;
  className?: string;
  /** Phones: whether the sheet is open (it is the side list from 1024 px, always shown). */
  open: boolean;
  /** Round 12 (critique 11-1, issue 9): keys anywhere in the list (on a phone, Escape closes the sheet). */
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
}

/**
 * Every place on the plan as text: the synchronised list beside the plan (a bottom sheet on
 * phones). It follows the plan's level, or lists every level; places are grouped by the part of
 * the terminal they are in, each with its category, published location and hours. The place
 * chosen on the plan is marked here and scrolled into view; a place under the pointer or focus
 * here is drawn in full on the plan. This is the screen-reader path to every place, and it works
 * without the drawing.
 */
export function PlaceList({
  levels,
  levelId,
  pois,
  total,
  filters,
  scope,
  onScopeChange,
  zoneOrder,
  selectedId,
  onShow,
  onRouteHere,
  onClearFilters,
  onHighlight,
  children,
  header,
  className,
  open,
  onKeyDown,
}: PlaceListProps) {
  const t = useT();
  const active = MAP_FILTERS.filter((filter) => filters.includes(filter.id));
  const shownLevels = scope === 'all' ? levels : levels.filter((level) => level.id === levelId);
  const shown = pois.filter((poi) => shownLevels.some((level) => level.id === poi.level));
  const elsewhere = pois.length - shown.length;
  const listRef = useRef<HTMLDivElement>(null);

  // A place chosen on the plan is scrolled into view in the list (within the list, not the page).
  useEffect(() => {
    const list = listRef.current;
    if (!selectedId || !list) return;
    const item = list.querySelector(`[data-list-poi="${CSS.escape(selectedId)}"]`);
    if (!(item instanceof HTMLElement)) return;
    const scroller = item.closest('[data-list-scroll]');
    if (!(scroller instanceof HTMLElement) || scroller.scrollHeight <= scroller.clientHeight) return;
    const top = item.offsetTop - scroller.offsetTop;
    if (top < scroller.scrollTop || top > scroller.scrollTop + scroller.clientHeight - 80) scroller.scrollTop = Math.max(0, top - 96);
  }, [selectedId, scope, levelId]);

  return (
    <section id="map-places" aria-labelledby="map-places-title" tabIndex={-1} data-sheet={open ? 'open' : 'closed'} onKeyDown={onKeyDown} className={cn('scroll-mt-28 outline-none', className)}>
      {header}
      <div data-list-scroll="" className="min-h-0 flex-1 max-lg:overflow-y-auto max-lg:overscroll-contain max-lg:px-4 max-lg:pb-6">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 max-lg:mt-3">
          <div className="min-w-0">
            <h2 id="map-places-title" className="type-title-md text-ink">
              {t('mapPages.list.title')}
            </h2>
            <p className="type-body-sm mt-1 max-w-reading text-ink-2">{t('mapPages.list.lead')}</p>
          </div>
          <p className="type-data-sm text-ink" aria-live="polite">
            {t.count('mapPages.list.count', shown.length)}
            {shown.length !== total ? ` / ${total}` : null}
          </p>
        </div>

        <div className="mt-4">{children}</div>
        <SegmentedControl
          label={t('mapPages.plan.scope')}
          value={scope}
          onValueChange={onScopeChange}
          className="mt-4"
          options={[
            { value: 'level', label: t('mapPages.plan.scopeLevel') },
            { value: 'all', label: t('mapPages.plan.scopeAll') },
          ]}
        />

        {active.length > 0 ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {active.map((filter) => (
              <span key={filter.id} className="type-body-sm inline-flex h-8 items-center gap-1.5 rounded-md border border-line-strong bg-surface px-2.5 text-ink">
                <Icon name={filter.icon} size="sm" />
                {t(filter.labelKey)}
              </span>
            ))}
            <Button variant="quiet" size="sm" iconStart="x" onClick={onClearFilters}>
              {t('mapPages.filters.showAll')}
            </Button>
          </div>
        ) : null}

        <div ref={listRef} className="mt-4 flex flex-col gap-6 @container">
          {shown.length === 0 ? <p className="type-body rounded-2xl border border-dashed border-line-strong p-5 text-ink-2">{t('mapPages.list.empty')}</p> : null}
          {shownLevels.map((level) => {
            const items = shown.filter((poi) => poi.level === level.id);
            if (items.length === 0) return null;
            // Round 4 (A-14): the tag most places on the level share. Round 15 verify (V3-08; HO-4): no
            // longer said in an "[Official] unless marked otherwise" line under the heading: a place whose
            // tag differs carries it in its row, and every place's own details carry its tag; the rule is
            // stated once in the page's Sources and dates ("Labels in the list").
            const shared = levelProvenance(items);
            const groups = new Map<string, PoiView[]>();
            for (const poi of sortForList(items, zoneOrder)) {
              const key = poi.zoneName ?? level.name;
              groups.set(key, [...(groups.get(key) ?? []), poi]);
            }
            return (
              <div key={level.id}>
                <h3 className="type-title-sm flex flex-wrap items-center gap-x-3 text-ink">
                  {level.name}
                  <span className="type-data-sm rounded-pill bg-fill px-2.5 py-0.5 text-ink-2">{items.length}</span>
                </h3>
                {[...groups].map(([zone, group]) => (
                  <div key={zone} className="mt-3">
                    {groups.size > 1 || zone !== level.name ? <h4 className="type-body-sm font-semibold text-ink">{zone}</h4> : null}
                    <ul className="mt-1.5 overflow-hidden rounded-2xl border border-line bg-surface px-3 shadow-xs sm:px-4">
                      {group.map((poi) => (
                        <PlaceItem key={poi.id} poi={poi} shared={shared} selected={poi.id === selectedId} onShow={onShow} onRouteHere={onRouteHere} onHighlight={onHighlight} />
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            );
          })}
          {scope === 'level' && elsewhere > 0 ? (
            <button type="button" onClick={() => onScopeChange('all')} className="link-action type-body-sm self-start">
              {t.count('mapPages.plan.otherLevels', elsewhere)}
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function PlaceItem({
  poi,
  shared,
  selected,
  onShow,
  onRouteHere,
  onHighlight,
}: {
  poi: PoiView;
  shared: PoiView['provenance'] | undefined;
  selected: boolean;
  onShow: (id: string) => void;
  onRouteHere: (id: string) => void;
  onHighlight: (id: string | null) => void;
}) {
  const t = useT();
  const kind = [poi.kindLabel, poi.category && poi.category !== poi.kindLabel ? poi.category : undefined, poi.side !== 'unknown' && placePosition(poi).area ? t(`mapPages.area.${poi.side}`) : undefined].filter(Boolean).join(' · ');
  return (
    <li
      data-list-poi={poi.id}
      aria-current={selected ? 'true' : undefined}
      onPointerEnter={() => onHighlight(poi.id)}
      onPointerLeave={() => onHighlight(null)}
      onFocus={() => onHighlight(poi.id)}
      onBlur={() => onHighlight(null)}
      className={cn('-mx-3 flex min-w-0 items-start gap-3 border-b border-line px-3 py-3 last:border-b-0 sm:-mx-4 sm:px-4', selected && 'bg-primary-soft')}
    >
      <span className={cn('mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-page-subtle', TONE_TEXT[toneFor(poi.filter)])}>
        <Icon name={poi.kind} size="sm" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="type-body font-semibold text-ink">{poi.name}</p>
        {/* Round 15 (BU-6a, I4): a row's facts in 14 px ink, as the lounge tiles and the facility rows
            set them; only notes and dates are secondary text. */}
        <p className="type-body-sm text-ink">{kind}</p>
        {poi.location ? <p className="type-body-sm text-ink">{poi.location}</p> : null}
        {poi.hours ? (
          <p className="type-body-sm inline-flex items-start gap-1.5 text-ink">
            <Icon name="clock" size="xs" className="mt-1 shrink-0" />
            <HoursValue hours={poi.hours} />
          </p>
        ) : null}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
          {poi.provenance !== shared ? <ProvenanceTag provenance={poi.provenance} length="short" /> : null}
          <button type="button" onClick={() => onShow(poi.id)} aria-label={`${t('mapPages.list.showOnMap')}: ${poi.name}`} className="link-action type-body-sm">
            {t('mapPages.list.showOnMap')}
          </button>
          <button type="button" onClick={() => onRouteHere(poi.id)} aria-label={`${t('mapPages.details.routeHere')}: ${poi.name}`} className="link-action type-body-sm">
            {t('mapPages.details.routeHere')}
          </button>
        </div>
      </div>
    </li>
  );
}

/**
 * The provenance most places on a level share (at least half, and more than one place). Unlike
 * `sharedProvenance`, "Demo" counts: here it marks an illustrative pin position, not simulated
 * flight data, and the map draws those pins with a dashed ring as well.
 */
function levelProvenance(items: readonly PoiView[]): PoiView['provenance'] | undefined {
  const counts = new Map<PoiView['provenance'], number>();
  for (const item of items) counts.set(item.provenance, (counts.get(item.provenance) ?? 0) + 1);
  const [top, count] = [...counts].sort((a, b) => b[1] - a[1])[0] ?? [];
  return top && count !== undefined && count > 1 && count * 2 >= items.length ? top : undefined;
}
