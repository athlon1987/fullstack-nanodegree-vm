'use client';

import { useRouter } from 'next/navigation';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { getAirport, localName } from '@/content/airports';
import { cn } from '@/lib/cn';
import { formatFlightNumber, placeCity, type Flight } from '@/lib/flights';
import { useAirportContext } from '@/lib/hooks';
import { useLang, useT } from '@/lib/i18n/client';
import { localeHref } from '@/lib/locale';
import type { SearchDocType } from '@/lib/search/engine';
import { formatTime } from '@/lib/time';
import { AirportCode } from '@/components/common/airport-code';
import { FlightStatusChip } from '@/components/common/flight-status-chip';
import { LocaleLink } from '@/components/common/locale-link';
import { DemoTag } from '@/components/common/demo-tag';
import { flightHref } from '@/components/flights/flight-row';
import { closeOverlay, overlays, useOverlayDialog } from '@/components/shell/overlay-store';
import { useNavData } from '@/lib/nav/nav-data-context';
import { nodeHref, nodeLabel, type NodeId } from '@/lib/nav/site-tree';
import { Button } from '@/components/ui/button';
import { Icon, type IconKey } from '@/components/ui/icon';
import { IconButton } from '@/components/ui/icon-button';
import { Kbd } from '@/components/ui/kbd';
import { focusDestination } from './focus-destination';
import { Highlight } from './highlight';
import { readsAsQuestion } from './question';
import { clearRecentSearches, loadSearchIndex, rememberSearch, useRecentSearches, useSiteSearch } from './site-search';

type Item =
  | { kind: 'recent'; id: string; query: string }
  /**
   * Round 15 (spec 2.1, 2.8): the concierge left the header; the palette's first row opens its
   * panel, and a question typed here ends its results with "Ask the concierge: '…'" (`question`).
   */
  | { kind: 'concierge'; id: string; label: string; question?: string }
  | { kind: 'link'; id: string; href: string; label: string; meta?: string; icon: IconKey }
  | { kind: 'flight'; id: string; href: string; flight: Flight }
  | { kind: 'all'; id: string; href: string; label: string };

interface Group {
  id: string;
  title: string;
  /** Shown beside the title: the demonstration tag. Never interactive (it sits inside the listbox). */
  aside?: ReactNode;
  items: Item[];
}

/**
 * The active option is marked by more than its tint (1.03:1 to 1.22:1 against its neighbours):
 * a 2 px focus-colour outline and a 4 px inset bar on the leading edge, both at least 3:1 in every
 * theme (WCAG 1.4.11), because DOM focus stays in the combobox.
 */
const OPTION =
  'relative flex min-h-13 w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-left text-ink outline-none ' +
  'aria-selected:bg-primary-soft aria-selected:text-primary-ink aria-selected:outline-2 aria-selected:outline-solid aria-selected:-outline-offset-2 aria-selected:outline-focus aria-selected:shadow-[inset_4px_0_0_0_var(--color-focus)] ' +
  'forced-colors:aria-selected:outline-[Highlight]';

/**
 * The command palette: one search over the whole site. Opens from the header, the phone bottom
 * bar, the `/` key and Ctrl or Cmd + K. A combobox with a grouped listbox: arrow keys move, Enter
 * opens, Escape closes. Flight matches come from the demo provider and carry the demonstration tag.
 */
export function CommandPalette() {
  const t = useT();
  const lang = useLang();
  const router = useRouter();
  const dialog = useOverlayDialog('search');
  const nav = useNavData();
  const { airport, selection } = useAirportContext();
  const recent = useRecentSearches();
  const baseId = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [everywhere, setEverywhere] = useState(false);
  const [wasOpen, setWasOpen] = useState(false);

  // Start fresh each time the palette opens (it stays mounted so focus can return on close).
  if (dialog.open !== wasOpen) {
    setWasOpen(dialog.open);
    if (dialog.open) {
      setQuery(dialog.payload.query ?? '');
      setActive(0);
    }
  }

  const scoped = airport && !everywhere ? airport.slug : undefined;
  const results = useSiteSearch(lang, query, { airport: scoped, limit: 4, flightLimit: 4, enabled: dialog.open });
  const text = results.query;
  const searching = text.length >= 2;

  const groups: Group[] = [];
  if (!searching) {
    // Round 15 (spec 2.8, NV-T8): six quick links, "Ask the concierge" first, labelled and linked from
    // the site tree (sections under the network rule: into the remembered airport where it offers
    // the section, else the national picker). Recent searches follow them.
    const quick = (id: NodeId, icon: IconKey): Item => ({ kind: 'link', id: `quick-${id}`, href: nodeHref(id, { nav, selection }) ?? '/', label: nodeLabel(id, t, 'menu'), icon });
    groups.push({
      id: 'quick',
      title: t('search.quickLinks'),
      items: [
        { kind: 'concierge', id: 'quick-concierge', label: nodeLabel('concierge', t) },
        quick('find-flight', 'plane-takeoff'),
        quick('map', 'map'),
        quick('transport', 'train-front'),
        quick('parking', 'square-parking'),
        quick('notices', 'megaphone'),
      ],
    });
    if (recent.length > 0) {
      groups.push({
        id: 'recent',
        title: t('search.recent'),
        items: recent.map((item, index) => ({ kind: 'recent', id: `recent-${index}`, query: item })),
      });
    }
  } else {
    const flights: Group | null =
      results.flights.length > 0
        ? {
            id: 'flights',
            title: t('search.types.flight'),
            aside: <DemoTag size="md" />,
            items: results.flights.map((flight) => ({ kind: 'flight', id: `flight-${flight.airport}-${flight.id}`, href: flightHref(flight), flight })),
          }
        : null;
    const content: Group[] = results.groups.map((group) => ({
      id: group.type,
      title: t(`search.types.${group.type}` as `search.types.${SearchDocType}`),
      items: group.hits.map((hit) => ({
        kind: 'link',
        id: `hit-${hit.id.replace(/[^a-zA-Z0-9_-]/g, '-')}`,
        href: hit.href,
        label: hit.title,
        meta: hit.airport ? localName(hit.airport, lang) : undefined,
        icon: hit.type,
      })),
    }));
    if (flights && results.flightShaped) groups.push(flights);
    groups.push(...content);
    if (flights && !results.flightShaped) groups.push(flights);
    // A question ends the results with the concierge (spec 2.8).
    if (readsAsQuestion(text)) {
      groups.push({
        id: 'ask',
        title: t('concierge.title'),
        items: [{ kind: 'concierge', id: 'ask-concierge', label: t('shellPages.search.askConcierge', { query: text }), question: text }],
      });
    }
  }
  // The palette always ends with the search page, carrying the typed text (spec 2.8): two taps on a phone.
  const openPage: Item = { kind: 'all', id: 'open-search-page', href: searching ? `/search?q=${encodeURIComponent(text)}` : '/search', label: t('shellPages.search.openPage') };

  const items = [...groups.flatMap((group) => group.items), openPage];
  const flightsListed = searching && results.flights.length > 0;
  const current = items[Math.min(active, items.length - 1)];
  const optionId = (item: Item): string => `${baseId}-${item.id}`;
  const found = searching ? results.total : 0;

  useEffect(() => {
    if (!current) return;
    document.getElementById(`${baseId}-${current.id}`)?.scrollIntoView({ block: 'nearest' });
  }, [baseId, current]);

  const leave = () => {
    if (searching) rememberSearch(text);
    closeOverlay('search');
  };

  /** Where focus goes once the palette has closed: the chosen page, not the button that opened it. */
  const destination = useRef<string | null>(null);
  const go = (href: string) => {
    destination.current = localeHref(lang, href);
    leave();
  };

  const activate = (item: Item) => {
    if (item.kind === 'recent') {
      setQuery(item.query);
      setActive(0);
      return;
    }
    if (item.kind === 'concierge') {
      // One overlay at a time: the palette gives way to the concierge panel, which takes focus.
      if (searching) rememberSearch(text);
      overlays.openConcierge(item.question);
      return;
    }
    go(item.href);
    router.push(localeHref(lang, item.href));
  };

  // Round 6 (A-05 residual, WCAG 2.4.3): after a selection, focus moves to the destination (its
  // `#anchor` target, or the page's `h1`) instead of returning to the Search button or `<body>`.
  const onCloseAutoFocus = (event: Event) => {
    const href = destination.current;
    destination.current = null;
    if (!href) {
      dialog.onCloseAutoFocus(event);
      return;
    }
    event.preventDefault();
    focusDestination(href);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (items.length === 0) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((index) => (Math.min(index, items.length - 1) + step + items.length) % items.length);
    } else if (event.key === 'Home' && items.length > 0 && event.ctrlKey) {
      event.preventDefault();
      setActive(0);
    } else if (event.key === 'End' && items.length > 0 && event.ctrlKey) {
      event.preventDefault();
      setActive(items.length - 1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (current) activate(current);
    }
  };

  const status =
    results.status === 'error'
      ? t('search.failed')
      : searching
        ? results.status !== 'ready' && found === 0
          ? t('search.loading')
          : found === 0
            ? t('search.noResults', { query: text })
            : t.count('search.resultsCount', found)
        : '';

  const renderOption = (item: Item) => {
    const selected = current?.id === item.id;
    const index = items.indexOf(item);
    const common = {
      id: optionId(item),
      role: 'option' as const,
      'aria-selected': selected,
      tabIndex: -1,
      onMouseMove: () => setActive(index),
      className: OPTION,
    };
    if (item.kind === 'recent') {
      return (
        <div key={item.id} {...common} onClick={() => activate(item)}>
          <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-fill text-ink-2">
            <Icon name="history" size="sm" />
          </span>
          <span className="min-w-0 flex-1">{item.query}</span>
        </div>
      );
    }
    if (item.kind === 'concierge') {
      return (
        <div key={item.id} {...common} onClick={() => activate(item)}>
          <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-fill text-ink-2">
            <Icon name="sparkles" size="sm" />
          </span>
          <span className="min-w-0 flex-1 font-medium">{item.label}</span>
          <Icon name="arrow-right" size="sm" strokeWidth={1.75} className={cn('shrink-0 text-ink-3', !selected && 'opacity-0')} />
        </div>
      );
    }
    if (item.kind === 'flight') {
      const { flight } = item;
      const boardAirport = getAirport(flight.airport);
      return (
        <LocaleLink key={item.id} {...common} href={item.href} onClick={() => go(item.href)}>
          <span className="type-data-md w-12 shrink-0">{formatTime(flight.estimated)}</span>
          <span className="min-w-0 flex-1">
            <span className="type-title-sm block">
              <span className="type-data-md mr-2">{formatFlightNumber(flight)}</span>
              {t('flights.detail.route', { origin: placeCity(flight.origin, lang), destination: placeCity(flight.destination, lang) })}
            </span>
            <span className="type-caption block text-ink-2">{flight.airline.name}</span>
          </span>
          {boardAirport ? <AirportCode code={boardAirport.code} name={boardAirport.name} size="sm" className="text-ink-2 max-sm:hidden" /> : null}
          <FlightStatusChip status={flight.status} size="sm" />
          {/* Round 15 (HO-2): one Demo tag, on the flights group, not one per row. */}
        </LocaleLink>
      );
    }
    // Redesign stage two: a type icon on a soft tile, the query's words marked in the title, and an
    // honest "not published" answer marked as such (a dashed tile in gold, never an error colour).
    const gap = item.kind === 'link' && item.icon === 'unpublished';
    return (
      <LocaleLink key={item.id} {...common} href={item.href} onClick={() => go(item.href)}>
        <span
          aria-hidden="true"
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-lg',
            gap ? 'border border-dashed border-gold bg-gold-soft text-gold-ink' : 'bg-fill text-ink-2',
          )}
        >
          <Icon name={item.kind === 'all' ? 'search' : item.icon} size="sm" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="font-medium">{item.kind === 'link' && searching ? <Highlight text={item.label} query={text} /> : item.label}</span>
        </span>
        {item.kind === 'link' && item.meta ? <span className="type-caption shrink-0 text-ink-2">{item.meta}</span> : null}
        <Icon name="arrow-right" size="sm" strokeWidth={1.75} className={cn('shrink-0 text-ink-3', !selected && 'opacity-0')} />
      </LocaleLink>
    );
  };

  return (
    <DialogPrimitive.Root open={dialog.open} onOpenChange={dialog.onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-board/60 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onCloseAutoFocus={onCloseAutoFocus}
          className={cn(
            'fixed inset-0 z-50 flex flex-col bg-surface-raised text-ink shadow-lg outline-none data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in',
            'sm:inset-x-auto sm:top-[9vh] sm:bottom-auto sm:left-1/2 sm:max-h-[min(42rem,82vh)] sm:w-[min(44rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:overflow-hidden sm:rounded-3xl sm:border sm:border-line sm:shadow-xl',
          )}
        >
          <DialogPrimitive.Title className="sr-only">{t('search.title')}</DialogPrimitive.Title>

          {/* DOM focus lives in the text field: its row shows the standard focus ring (WCAG 2.4.7). */}
          <div className="flex items-center gap-1 border-b border-line py-2 pr-2 pl-5 has-[input:focus-visible]:focus-ring-inset">
            <Icon name="search" className="shrink-0 text-ink-2" />
            <input
              role="combobox"
              type="text"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              autoFocus
              aria-label={t('search.label')}
              aria-expanded="true"
              aria-controls={`${baseId}-listbox`}
              aria-autocomplete="list"
              aria-activedescendant={current ? optionId(current) : undefined}
              placeholder={t('shellPages.search.placeholder')}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              className="h-13 min-w-0 flex-1 bg-transparent px-2 text-base text-ink outline-none placeholder:text-ink-3 sm:text-lg"
            />
            <Kbd className="max-sm:hidden">Esc</Kbd>
            <DialogPrimitive.Close asChild>
              <IconButton icon="x" label={t('common.actions.close')} />
            </DialogPrimitive.Close>
          </div>

          {airport ? (
            <div role="group" aria-label={t('search.scopeLabel')} className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2">
              <span className="type-caption text-ink-2">{t('search.scopeLabel')}</span>
              {[
                { everywhere: false, label: airport.shortName },
                { everywhere: true, label: t('search.everywhere') },
              ].map((option) => (
                <button
                  key={option.label}
                  type="button"
                  aria-pressed={everywhere === option.everywhere}
                  onClick={() => {
                    setEverywhere(option.everywhere);
                    setActive(0);
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-pill border border-line-control px-3 text-sm font-medium text-ink transition-colors duration-fast hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-page touch:h-11"
                >
                  {everywhere === option.everywhere ? <Icon name="check" size="sm" strokeWidth={2.25} /> : null}
                  {option.label}
                </button>
              ))}
            </div>
          ) : null}

          <p role="status" className="sr-only">
            {status}
          </p>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
            <div id={`${baseId}-listbox`} role="listbox" aria-label={t('search.title')}>
              {groups.map((group) =>
              group.items.length > 0 ? (
                <div key={group.id} role="group" aria-labelledby={`${baseId}-group-${group.id}`} className="pb-2">
                  <div className="flex min-h-9 items-center justify-between gap-3 px-3">
                    <p id={`${baseId}-group-${group.id}`} role="presentation" className="type-eyebrow text-ink-2">
                      {group.title}
                    </p>
                    {group.aside}
                  </div>
                  {group.items.map(renderOption)}
                </div>
              ) : null,
              )}
              <div className="mt-1 border-t border-line pt-2">{renderOption(openPage)}</div>
            </div>

            {searching && results.status === 'error' ? (
              <div className="m-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-page-subtle p-4">
                <p className="type-body-sm text-ink">{t('search.failed')}</p>
                <Button variant="secondary" size="sm" iconStart="refresh-cw" onClick={() => loadSearchIndex(lang)}>
                  {t('common.actions.retry')}
                </Button>
              </div>
            ) : null}
            {searching && results.status === 'ready' && found === 0 ? (
              <div className="m-2 rounded-2xl bg-page-subtle p-5">
                <p className="type-body font-semibold text-ink">{t('search.noResults', { query: text })}</p>
                <p className="type-body-sm mt-1 text-ink-2">{t('search.noResultsHint')}</p>
                <Button variant="secondary" size="sm" iconStart="sparkles" className="mt-3" onClick={() => overlays.openConcierge(text)}>
                  {t('concierge.open')}
                </Button>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line px-4 py-2.5 max-sm:pb-[calc(0.625rem+env(safe-area-inset-bottom))]">
            <p className="type-caption text-ink-2 max-sm:hidden">{t('search.keyboardHint')}</p>
            {/* Round 15 (spec 2.8, HO-2): the demonstration footnote only when a flight result is listed. */}
            {!searching && recent.length > 0 ? (
              <Button variant="quiet" size="sm" onClick={() => clearRecentSearches()}>
                {t('search.clearRecent')}
              </Button>
            ) : flightsListed ? (
              <p data-flights-footnote="" className="type-caption text-ink-2">
                {t('search.flightsDemo')}
              </p>
            ) : null}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
