'use client';

import { Suspense, useId, useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react';
import { terminalLabel } from '@/content/airports';
import type { Airport, TerminalId } from '@/content/types';
import type { FlightDirection } from '@/lib/flights';
import { useLang, useT } from '@/lib/i18n/client';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { retryableLazy } from '@/lib/retrying-import';
import { FilterChip } from '@/components/ui/filter-chip';
import { SearchField } from '@/components/ui/search-field';
import { STATUS_GROUPS, readQueryKind, type StatusGroupId } from './board-model';

export interface BoardToolbarProps {
  airport: Airport;
  direction: FlightDirection;
  /** The query the board shows (it follows the field in a transition). */
  query: string;
  /**
   * The field's starting text. The field keeps its own text, so a keystroke re-renders only the
   * field (performance-02); change `searchKey` to reset it from outside (Clear search).
   */
  initialQuery: string;
  searchKey?: number;
  onQueryChange: (query: string) => void;
  terminal: TerminalId | undefined;
  onTerminalChange: (terminal: TerminalId | undefined) => void;
  groups: readonly StatusGroupId[];
  onGroupsChange: (groups: StatusGroupId[]) => void;
  /** Flights per status group for the current search, or `null` while loading. */
  counts: Partial<Record<StatusGroupId, number>> | null;
  /**
   * Round 14: phones only, the board's own controls, so the board needs no header row there
   * (its 92 px rows would otherwise leave three rows on the first screen, F-T13).
   * `phoneSearchAction` sits after the search field ("Earlier"), `phoneFilterAction` after the
   * status chips ("Pause"). Pass them already hidden from `sm` up.
   */
  phoneSearchAction?: ReactNode;
  phoneFilterAction?: ReactNode;
}

/**
 * Search within the board and the status filters. The KLIA terminal is chosen with the terminal
 * chips in the airport header (they write `?t=`); when one is chosen it shows here as a pressed
 * chip that clears it. Every control is a real form control or toggle button; nothing depends
 * on colour alone.
 */
export function BoardToolbar({ airport, direction, query, initialQuery, searchKey = 0, onQueryChange, terminal, onTerminalChange, groups, onGroupsChange, counts, phoneSearchAction, phoneFilterAction }: BoardToolbarProps) {
  const t = useT();
  const id = useId();
  const statusLabelId = `${id}-status`;
  const reading = readQueryKind(query);
  // Round 6 (G8 item 9): when the window has no flights at all (at night), the chips keep their
  // room, invisible, so the strip and the search beside it do not move when the feed answers (the
  // strip shrank to its label and the search grew: CLS 0.023 en, 0.041 ms at 1440 px).
  const noFlights = Boolean(counts) && STATUS_GROUPS[direction].every((group) => (counts?.[group.id] ?? 0) === 0) && groups.length === 0;
  // Redesign round one: no chips until the feed answers (the strip keeps its size: a fixed width
  // beside the search, a fixed height when stacked), then only the statuses that have flights, so
  // nothing that was painted moves (round 6 kept invisible chips for that; with a red-eye band the
  // night board has flights, and the chips that remained jumped 330 px: CLS 0.013 en, 0.25 ms).
  const visibleGroups = counts ? STATUS_GROUPS[direction].filter((group) => (counts[group.id] ?? 0) > 0 || groups.includes(group.id)) : [];

  const toggle = (group: StatusGroupId, pressed: boolean) => {
    const next = pressed ? [...groups, group] : groups.filter((item) => item !== group);
    // Keep the life-cycle order in the URL, whatever order they were pressed in.
    onGroupsChange(STATUS_GROUPS[direction].map((item) => item.id).filter((item) => next.includes(item)));
  };

  return (
    // Round 4 (re-review 6.1.6): on wide screens the search and the status chips share a row, so
    // the first board row is above the fold at 1440 x 900 in English and Malay. Round 6 (review-3
    // 9.1 item 9): "wide" is measured in rem on the toolbar itself, so with the device's text at
    // 200% they stack again instead of squeezing the chips off the page (12 px at 1280 px).
    <div className="@container">
      <div className="flex flex-wrap items-center gap-2 sm:gap-x-4 sm:gap-y-3 @[70rem]:gap-x-5">
        <div className="flex min-w-0 flex-1 basis-56 flex-wrap items-end gap-3 max-sm:flex-nowrap max-sm:items-center max-sm:gap-2 @[70rem]:min-w-64">
          <form role="search" aria-label={t('flightPages.board.searchLabel')} className="min-w-0 flex-1 basis-80 max-sm:basis-0" onSubmit={(event: FormEvent) => event.preventDefault()}>
            <BoardSearchField key={searchKey} initial={initialQuery} onQueryChange={onQueryChange} />
          </form>
          {phoneSearchAction}
        </div>

        {/* Round 15 (spec 3.8 Flights board block 4, AP-FB4): the status chips and the terminal
            choice move inside one Filter (a sheet on phones, a popover on desktop); Pause is an
            icon button at the end of the row on phones and in the board header on desktop. */}
        <div className="flex min-w-0 items-center gap-2 @[70rem]:flex-none">
          <BoardFilter
            airport={airport}
            direction={direction}
            terminal={terminal}
            onTerminalChange={onTerminalChange}
            groups={groups}
            onGroupsChange={onGroupsChange}
            counts={counts}
            visibleGroups={visibleGroups}
            toggle={toggle}
            statusLabelId={statusLabelId}
            noFlights={noFlights}
          />
          {phoneFilterAction}
        </div>

        {reading ? (
          <p className="type-body-sm flex flex-wrap items-center gap-x-2.5 gap-y-1 text-ink-2 @[70rem]:basis-full">
            <span className="inline-flex items-center gap-1.5">
              {t('flightPages.board.readingAs')}
              <span className="type-data-xs rounded-xs border border-line-control px-1.5 py-0.5 font-semibold text-ink uppercase">{t(`flightPages.board.kinds.${reading}`)}</span>
            </span>
            <span>{t('flightPages.board.searchScope')}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}

/** The search field with its own text: typing re-renders this field only; the board follows. */
function BoardSearchField({ initial, onQueryChange }: { initial: string; onQueryChange: (query: string) => void }) {
  const t = useT();
  const [text, setText] = useState(initial);
  const change = (value: string) => {
    setText(value);
    onQueryChange(value);
  };
  return (
    <SearchField
      label={t('flightPages.board.searchLabel')}
      hideLabel
      value={text}
      onValueChange={change}
      onClear={() => change('')}
      placeholder={t('flightPages.board.searchPlaceholder')}
      placeholderShort={t('flightPages.board.searchPlaceholderShort')}
      name="q"
      inputMode="search"
      autoComplete="off"
    />
  );
}

/** The popover and sheet (Radix) load on the first press of Filter, or when the pointer or focus reaches it. */
const loadFilterShell = () => import('./board-filter-shell').then((module) => module.BoardFilterShell);
const BoardFilterShell = retryableLazy(loadFilterShell);
const preloadFilterShell = () => {
  void loadFilterShell();
};

const WIDE = '(min-width: 48rem)';
function subscribeWide(callback: () => void) {
  const query = window.matchMedia(WIDE);
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
}

interface BoardFilterProps {
  airport: Airport;
  direction: FlightDirection;
  terminal: TerminalId | undefined;
  onTerminalChange: (terminal: TerminalId | undefined) => void;
  groups: readonly StatusGroupId[];
  onGroupsChange: (groups: StatusGroupId[]) => void;
  counts: Partial<Record<StatusGroupId, number>> | null;
  visibleGroups: readonly (typeof STATUS_GROUPS)[FlightDirection][number][];
  toggle: (group: StatusGroupId, pressed: boolean) => void;
  statusLabelId: string;
  noFlights: boolean;
}

/**
 * Round 15 (spec 3.8 Flights board block 4): one "Filter" button (with the number of filters in
 * use) that opens the status filters and, at an airport with more than one terminal, the terminal
 * choice: a modal sheet on phones (Radix: focus trapped, Escape and the close button return focus to
 * the button), a popover on desktop (no trap; Escape and an outside click close it). The chosen
 * terminal is written to the URL as before (`?t=`), which the local nav shows as "T1".
 */
function BoardFilter({ airport, direction, terminal, onTerminalChange, groups, onGroupsChange, counts, visibleGroups, toggle, statusLabelId, noFlights }: BoardFilterProps) {
  const t = useT();
  const lang = useLang();
  const [open, setOpen] = useState(false);
  // Until the first press the button is plain; then the Radix shell takes it over as its trigger.
  const [armed, setArmed] = useState(false);
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false);
  const active = groups.length + (terminal ? 1 : 0);
  const multi = airport.terminals.length > 1;
  const name = `board-terminal-${direction}`;

  const body = (
    <div className="flex flex-col gap-5" data-board-filter-panel="">
      <div role="group" aria-labelledby={statusLabelId}>
        <p id={statusLabelId} className="type-body-sm mb-2 font-semibold text-ink">
          {t('flightPages.r15.status')}
        </p>
        <div className="flex flex-wrap gap-2">
          {!counts ? (
            <span className="type-body-sm text-ink-2">{t('common.labels.loading')}</span>
          ) : noFlights ? (
            <span className="type-body-sm text-ink-2">–</span>
          ) : (
            visibleGroups.map((group) => (
              <FilterChip key={group.id} pressed={groups.includes(group.id)} onPressedChange={(pressed) => toggle(group.id, pressed)} icon={group.icon} count={counts[group.id] ?? 0}>
                {t(group.labelKey)}
              </FilterChip>
            ))
          )}
        </div>
      </div>
      {multi ? (
        <fieldset className="min-w-0">
          <legend className="type-body-sm mb-2 font-semibold text-ink">{t('flightPages.r15.terminal')}</legend>
          <div className="flex flex-wrap gap-2">
            {[undefined, ...airport.terminals.map((item) => item.id)].map((value) => (
              <label key={value ?? 'all'} className="board-filter-option">
                <input type="radio" name={name} checked={terminal === value} onChange={() => onTerminalChange(value)} />
                <span>{value ? terminalLabel(airport, value, lang) : t('flightPages.r15.allTerminals')}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <Button
          variant="quiet"
          size="sm"
          iconStart="x"
          disabled={active === 0}
          onClick={() => {
            onGroupsChange([]);
            if (terminal) onTerminalChange(undefined);
          }}
        >
          {t('flightPages.r15.clear')}
        </Button>
        <Button variant="primary" size="sm" onClick={() => setOpen(false)}>
          {t('flightPages.r15.done')}
        </Button>
      </div>
    </div>
  );

  const label = (
    <>
      <Icon name="sliders-horizontal" size="sm" />
      <span>{t('flightPages.r15.filter')}</span>
      {active > 0 ? (
        <span className="board-filter-count" aria-label={t('flightPages.r15.filterCount', { count: active })}>
          {active}
        </span>
      ) : null}
    </>
  );
  const trigger = (
    <button type="button" className="board-filter-button" aria-haspopup="dialog" aria-expanded={open} data-board-filter="">
      {label}
    </button>
  );

  if (!armed) {
    // The same button, before the shell has loaded: its first press loads it and opens the panel.
    return (
      <button
        type="button"
        className="board-filter-button"
        aria-haspopup="dialog"
        aria-expanded={false}
        data-board-filter=""
        onPointerEnter={preloadFilterShell}
        onFocus={preloadFilterShell}
        onClick={() => {
          setArmed(true);
          setOpen(true);
        }}
      >
        {label}
      </button>
    );
  }
  return (
    <Suspense fallback={trigger}>
      <BoardFilterShell wide={wide} open={open} onOpenChange={setOpen} title={t('flightPages.r15.filterTitle')} trigger={trigger}>
        {body}
      </BoardFilterShell>
    </Suspense>
  );
}
