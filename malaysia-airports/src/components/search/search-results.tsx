'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { getAirport } from '@/content/airports';
import { useAirportContext } from '@/lib/hooks';
import { useLang, useT } from '@/lib/i18n/client';
import type { SearchDocType } from '@/lib/search/engine';
import { DemoTag } from '@/components/common/demo-tag';
import { EmptyState } from '@/components/common/empty-state';
import { LocaleLink } from '@/components/common/locale-link';
import { FlightRow } from '@/components/flights/flight-row';
import { overlays } from '@/components/shell/overlay-store';
import { Button } from '@/components/ui/button';
import { Card, CardLink } from '@/components/ui/card';
import { FilterChip } from '@/components/ui/filter-chip';
import { Badge } from '@/components/ui/badge';
import { Icon, type IconKey } from '@/components/ui/icon';
import { useNavData } from '@/lib/nav/nav-data-context';
import { nodeHref, nodeLabel, type NodeId } from '@/lib/nav/site-tree';
import { SearchField } from '@/components/ui/search-field';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/cn';
import { Highlight } from './highlight';
import { carriesFlightNumber, parseFlightNumber } from '@/lib/search/flight-number';
import { loadSearchIndex, rememberSearch, useSiteSearch } from './site-search';

/** Round 15 (spec 2.8, 3.21): the palette's empty state, the same six destinations in the same order. */
const QUICK_LINKS: readonly { id: NodeId; icon: IconKey }[] = [
  { id: 'find-flight', icon: 'plane-takeoff' },
  { id: 'map', icon: 'map' },
  { id: 'transport', icon: 'train-front' },
  { id: 'parking', icon: 'square-parking' },
  { id: 'notices', icon: 'megaphone' },
];

/**
 * Round 15 (spec 3.21): while the field is empty, the search palette's six quick links: "Ask the
 * concierge" first (it opens the concierge panel, and is a link to `/concierge` without
 * JavaScript), then Find a flight, Terminal map, Transport, Parking and Travel notices, labelled and
 * linked from the site tree (sections under the network rule).
 */
/**
 * The page before the query is read (the Suspense fallback, also the server HTML): the field's box and
 * the six quick links, the empty page's real content, so the first paint is the page and nothing moves
 * when the results component takes over (no reserved blank band, lead amendment L-1).
 */
export function SearchFallback() {
  return (
    <div className="flex flex-col gap-8">
      <Skeleton className="h-14 w-full rounded-pill sm:h-16" />
      <QuickLinks />
    </div>
  );
}

function QuickLinks() {
  const t = useT();
  const nav = useNavData();
  const { selection } = useAirportContext();
  return (
    <section aria-labelledby="search-quick" data-block="quick-links">
      <h2 id="search-quick" className="type-title-lg mb-4 text-ink">
        {t('search.quickLinks')}
      </h2>
      <ul className="answer-list" data-layout="list" aria-labelledby="search-quick">
        <li>
          <LocaleLink
            href="/concierge"
            className="answer-row"
            onClick={(event) => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              overlays.openConcierge();
            }}
          >
            <span className="answer-row-fact inline-flex items-center gap-3">
              <Icon name="sparkles" size="sm" className="shrink-0 text-primary-ink" />
              {nodeLabel('concierge', t)}
            </span>
            <Icon name="chevron-right" strokeWidth={2} className="answer-row-chevron size-[1.125rem]" />
          </LocaleLink>
        </li>
        {QUICK_LINKS.map((link) => (
          <li key={link.id}>
            <LocaleLink href={nodeHref(link.id, { nav, selection }) ?? '/'} className="answer-row">
              <span className="answer-row-fact inline-flex items-center gap-3">
                <Icon name={link.icon} size="sm" className="shrink-0 text-primary-ink" />
                {nodeLabel(link.id, t, 'menu')}
              </span>
              <Icon name="chevron-right" strokeWidth={2} className="answer-row-chevron size-[1.125rem]" />
            </LocaleLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The body of `/search`: the same engine as the command palette, with every match. The query
 * lives in the URL (`?q=`), so results can be shared and the back button works. Empty, it offers
 * the palette's quick links (round 15, spec 3.21).
 *
 * It reads `useSearchParams`, so the page wraps it in `<Suspense>`.
 */
export function SearchResults() {
  const t = useT();
  const lang = useLang();
  const params = useSearchParams();
  const query = params.get('q') ?? '';
  const { airport } = useAirportContext();
  const [everywhere, setEverywhere] = useState(false);
  const scoped = airport && !everywhere ? airport.slug : undefined;
  const results = useSiteSearch(lang, query, { airport: scoped, limit: 30, flightLimit: 8 });
  const text = results.query;
  const searching = text.length >= 2;

  const setQuery = (value: string) => {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set('q', value);
    else next.delete('q');
    const suffix = next.toString();
    // `replaceState` is integrated with the router: `useSearchParams` follows it without a round trip.
    window.history.replaceState(null, '', `${window.location.pathname}${suffix ? `?${suffix}` : ''}`);
  };

  // V5-03: a whole flight number ("MH 1") that no listed flight carries is answered plainly first,
  // before the near numbers the type-ahead finds (or alone, with the way to the boards).
  const asked = parseFlightNumber(text);
  const missing = asked !== null && results.status === 'ready' && !results.flights.some((flight) => carriesFlightNumber(flight, asked));
  const notFound = missing ? (
    <p data-flight-not-found="" className="type-body flex flex-wrap items-baseline gap-x-2 px-1 text-ink">
      <span className="font-semibold">{t('search.flightNotFound', { flight: asked.display })}</span>
      {results.flights.length > 0 ? (
        <span className="text-ink-2">{t('search.flightSimilar')}</span>
      ) : (
        <LocaleLink href="/flights" className="link-action">
          {t('search.flightFind')}
          <Icon name="chevron-right" size="sm" strokeWidth={2} />
        </LocaleLink>
      )}
    </p>
  ) : null;
  // V5-03 (V5-15): departures and arrivals under their own headings, as in the home field's list.
  const byDirection = (['d', 'a'] as const).map((direction) => ({ direction, list: results.flights.filter((flight) => flight.direction === direction) })).filter((group) => group.list.length > 0);
  const flights =
    results.flights.length > 0 ? (
      <section aria-labelledby="search-flights" className="min-w-0">
        {/* Round 15 (HO-2, spec 3.21): one Demo tag on the flight group, as in the palette. */}
        <h2 id="search-flights" className="type-title-lg mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-ink">
          {t('search.types.flight')}
          <span className="type-data-sm inline-flex h-6 min-w-6 items-center justify-center rounded-pill bg-fill px-2 text-ink-2">{results.flights.length}</span>
          <DemoTag size="md" />
        </h2>
        <div className="flex flex-col gap-4">
          {byDirection.map(({ direction, list }) => {
            const label = t(direction === 'd' ? 'common.labels.departures' : 'common.labels.arrivals');
            return (
              <div key={direction} data-flight-direction={direction}>
                <h3 className="type-title-sm mb-2 px-1 text-ink">{label}</h3>
                <div className="surface-board @container/board overflow-hidden rounded-lg border border-line">
                  <ul aria-label={label}>
                    {list.map((flight) => (
                      <FlightRow key={`${flight.airport}-${flight.id}`} flight={flight} showAirport={!scoped} onNavigate={() => rememberSearch(text)} />
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
        {/* The demonstration footnote, only while flights are listed (spec 2.8). */}
        <p data-flights-footnote="" className="type-body-sm mt-2 text-ink-2">
          {t('search.flightsDemo')}
        </p>
      </section>
    ) : null;

  return (
    <div className="flex flex-col gap-8">
      <form
        role="search"
        aria-label={t('search.label')}
        onSubmit={(event) => {
          event.preventDefault();
          rememberSearch(text);
        }}
        className="flex flex-col gap-3"
      >
        {/* Polish (critique-redesign2 item 11): with a query the visitor came to read the results, so
            the field is not focused on arrival (its focus ring was the first thing seen). */}
        <SearchField
          label={t('search.label')}
          size="lg"
          value={query}
          onValueChange={setQuery}
          placeholder={t('search.placeholder')}
          placeholderShort={t('search.title')}
          name="q"
          autoFocus={query === ''}
        />
        {/* The airport scope applies to results, so it shows with a query only: the empty page is the
            field and the six quick links (spec 3.21; BU-2 with KLIA chosen was 20 of 18; A8). */}
        {airport && searching ? (
          <div role="group" aria-label={t('search.scopeLabel')} className="flex flex-wrap items-center gap-2 px-1">
            <span className="type-body-sm text-ink-2">{t('search.scopeLabel')}</span>
            <FilterChip pressed={!everywhere} onPressedChange={() => setEverywhere(false)}>
              {airport.shortName}
            </FilterChip>
            <FilterChip pressed={everywhere} onPressedChange={() => setEverywhere(true)}>
              {t('search.everywhere')}
            </FilterChip>
          </div>
        ) : null}
      </form>

      {searching ? null : <QuickLinks />}

      <p role="status" className={cn('type-body px-1 text-ink-2', !searching && 'sr-only')}>
        {!searching
          ? ''
          : results.status === 'error'
            ? t('search.failed')
            : results.status !== 'ready'
              ? t('search.loading')
              : `${t('search.resultsFor', { query: text })}: ${t.count('search.resultsCount', results.total)}`}
      </p>

      {searching && results.status === 'error' ? (
        <div>
          <Button variant="secondary" iconStart="refresh-cw" onClick={() => loadSearchIndex(lang)}>
            {t('common.actions.retry')}
          </Button>
        </div>
      ) : null}

      {searching && results.status === 'loading' ? (
        <div className="flex flex-col gap-3" aria-hidden="true">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : null}

      {searching && results.flightShaped ? (
        <>
          {notFound}
          {flights}
        </>
      ) : null}

      {results.groups.map((group) => (
        <section key={group.type} aria-labelledby={`search-${group.type}`} className="min-w-0">
          {/* Polish (critique-redesign2 item 18): a list with hierarchy, one column, the type's icon on
              the group heading instead of on every result, summaries kept to two lines, the airport
              at the right. */}
          <h2 id={`search-${group.type}`} className="type-title-lg mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-ink">
            <span aria-hidden="true" className={cn('flex size-9 shrink-0 items-center justify-center rounded-xl', group.type === 'unpublished' ? 'bg-gold-soft text-gold-ink' : 'bg-primary-soft text-primary-ink')}>
              <Icon name={group.type} size="sm" />
            </span>
            {t(`search.types.${group.type}` as `search.types.${SearchDocType}`)}
            <span className="type-data-sm inline-flex h-6 min-w-6 items-center justify-center rounded-pill bg-fill px-2 text-ink-2">{group.total}</span>
          </h2>
          <ul className="grid gap-3">
            {group.hits.map((hit) => {
              const place = hit.airport ? getAirport(hit.airport) : undefined;
              const gap = hit.type === 'unpublished';
              return (
                <Card
                  as="li"
                  key={hit.id}
                  interactive
                  padding="sm"
                  // An honest "not published" answer (its title says so) is styled as help, not as an
                  // error: a dashed edge and a soft gold tile; its link leads to the official place to ask.
                  className={cn('flex min-w-0 items-start gap-4 rounded-2xl sm:px-5 sm:py-4', gap && 'border-dashed border-line-strong bg-surface')}
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="type-title-sm text-ink">
                      <CardLink href={hit.href} onClick={() => rememberSearch(text)}>
                        <Highlight text={hit.title} query={text} />
                      </CardLink>
                    </h3>
                    {hit.summary ? (
                      <p className="type-body-sm mt-1 line-clamp-2 text-ink-2">
                        <Highlight text={hit.summary} query={text} />
                      </p>
                    ) : null}
                  </div>
                  {place ? (
                    <Badge size="sm" variant="label" className="mt-0.5">
                      {place.shortName}
                    </Badge>
                  ) : null}
                  <Icon name="arrow-right" size="sm" className="mt-1 shrink-0 text-ink-3 transition-transform duration-fast group-hover/card:translate-x-0.5 group-hover/card:text-ink" />
                </Card>
              );
            })}
          </ul>
          {group.total > group.hits.length ? (
            <p className="type-caption mt-2 text-ink-2">
              {t.count('search.moreOfType', group.total - group.hits.length, { type: t(`search.types.${group.type}` as `search.types.${SearchDocType}`) })}
            </p>
          ) : null}
        </section>
      ))}

      {searching && !results.flightShaped ? (
        <>
          {notFound}
          {flights}
        </>
      ) : null}

      {searching && results.status === 'ready' && results.total === 0 ? (
        <EmptyState
          icon="search-x"
          title={t('search.noResults', { query: text })}
          headingLevel={2}
          action={
            <Button variant="secondary" iconStart="sparkles" onClick={() => overlays.openConcierge(text)}>
              {t('concierge.open')}
            </Button>
          }
        >
          {t('search.noResultsHint')}
        </EmptyState>
      ) : null}
    </div>
  );
}
