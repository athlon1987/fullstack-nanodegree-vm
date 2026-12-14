'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { AIRPORTS, CLASSIFICATION_LABELS, localizeAirport } from '@/content/airports';
import { AIRPORT_CLASSIFICATIONS, pick } from '@/content/values';
import type { Airport, AirportClassification } from '@/content/types';
import { useAirportContext } from '@/lib/hooks';
import { useLang, useT } from '@/lib/i18n/client';
import type { TKey } from '@/lib/i18n/translate';
import { getSection, hasSection, isAirportSection, sectionHref, type AirportSectionId } from '@/components/shell/sections';
import { useSectionAvailability } from '@/components/shell/shell-context';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import { Card, CardLink } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { NativeSelect } from '@/components/ui/native-select';
import { SearchField } from '@/components/ui/search-field';
import { SegmentedControl } from '@/components/ui/segmented-control';
import type { MediaImage } from '@/components/ui/media';
import { Photo } from '@/components/ui/photo';
import { AirportVignette } from '@/components/art/airport-vignette';
import { MapMarker, NetworkMap, type PanelId } from './network-map';
import { airportName } from '@/lib/nav/site-tree';
import { DEPTH_COPY, airportDepthLabel } from './airport-depth';

type TypeFilter = 'all' | AirportClassification;

const GROUP_TITLES: Record<AirportClassification, TKey> = {
  international: 'airportSwitcher.international',
  domestic: 'airportSwitcher.domestic',
  stolport: 'airportSwitcher.stolports',
};

const normalise = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');


export interface AirportDirectoryViewProps {
  /** The section to continue to after choosing (`?then=`), when there is one. */
  then?: AirportSectionId;
  /**
   * Photographs of airports that have their own in the photo library, by slug (redesign round
   * one), resolved on the server (`src/content/images.ts` stays out of the browser bundle).
   */
  photos?: Readonly<Record<string, MediaImage>>;
  /**
   * Round 10: each map panel's coastlines, drawn on the server (`NetworkMapBackdrop`), so the
   * Natural Earth geometry stays out of this Client Component's bundle.
   */
  mapBackdrops?: Partial<Record<PanelId, ReactNode>>;
  /** Round 15: the page's own words, passed from the server's dictionary (a scoped namespace, so not read here). */
  labels?: { filter: string; showMap: string; klia: string };
}

/** The type filter's short labels (the legend and the group headings keep the full names). */
const SHORT_TYPE_LABELS = {
  international: { en: 'International', ms: 'Antarabangsa' },
  domestic: { en: 'Domestic', ms: 'Domestik' },
  stolport: { en: 'STOLport', ms: 'STOLport' },
} as const;

/**
 * The airport chooser and directory: all 39 airports grouped by Malaysia Airports' own
 * classification, with a search, a state filter and a type filter, beside a schematic map.
 * Choosing an airport remembers it and goes to its home, or straight to the `then` section.
 */
export function AirportDirectoryView({ then, photos = {}, mapBackdrops, labels }: AirportDirectoryViewProps) {
  const t = useT();
  const lang = useLang();
  const availability = useSectionAvailability();
  const { set } = useAirportContext();
  const [query, setQuery] = useState('');
  const [state, setState] = useState('');
  const [type, setType] = useState<TypeFilter>('all');

  // Names, cities and states in the page language (D-09 hand-off, round 2); the search also
  // matches the English forms.
  const { airports, states, english } = useMemo(() => {
    const local = AIRPORTS.map((airport) => localizeAirport(airport, lang));
    return {
      airports: local,
      states: [...new Set(local.map((airport) => airport.state))].sort((a, b) => a.localeCompare(b, lang)),
      english: new Map(AIRPORTS.map((airport) => [airport.slug, [airport.name, airport.shortName, airport.city, airport.state].join(' ')])),
    };
  }, [lang]);
  const terms = normalise(query).split(/\s+/).filter(Boolean);
  const shown = airports.filter((airport) => {
    if (state && airport.state !== state) return false;
    if (type !== 'all' && airport.classification !== type) return false;
    const haystack = normalise([airport.name, airport.shortName, airport.city, airport.state, english.get(airport.slug) ?? '', airport.code, airport.icao ?? ''].join(' '));
    return terms.every((term) => haystack.includes(term));
  });
  const highlight = new Set(shown.map((airport) => airport.slug));
  const filtered = Boolean(query || state || type !== 'all');
  const target: AirportSectionId = then ?? 'overview';
  const targetLabel = then && then !== 'overview' ? t(getSection(then).labelKey) : null;

  const reset = () => {
    setQuery('');
    setState('');
    setType('all');
  };

  /** What every entry shares: the link and its one badge (what this site has for it). The lead tile names the airport in full; the others by the place, as the menus and the chooser do. */
  const parts = (airport: Airport, full = false) => {
    const reachable = hasSection(availability, airport.slug, target);
    const depth = airportDepthLabel(availability, airport.slug);
    // Round 15 (D-9): KLIA is one airport; choosing it keeps the terminal on All.
    const link = (
      <CardLink
        href={sectionHref(target, airport.slug, availability)}
        onClick={() => set({ airport: airport.slug })}
        aria-label={targetLabel && reachable ? t('airportsPage.goToSection', { section: targetLabel, airport: airport.name }) : undefined}
      >
        {full ? airport.name : airportName(airport.slug, lang)}
      </CardLink>
    );
    const badge = (
      /* One badge per airport, set in 14 px ink like the line above it (BU-6a: no 12 px run per row). */
      <span data-depth={depth} className="type-body-sm inline-flex max-w-full items-center gap-1.5 rounded-pill bg-fill px-2.5 py-0.5 font-medium text-ink">
        <Icon name={DEPTH_COPY[depth].icon} size="xs" strokeWidth={1.75} />
        <span className="min-w-0">{t(DEPTH_COPY[depth].label)}</span>
      </span>
    );
    return { depth, link, badge };
  };

  /** The line under a name: "Terminals 1 and 2" for KLIA (one airport, D-9), else its place. */
  const lineOf = (airport: Airport) => (airport.slug === 'kul' && labels?.klia ? labels.klia : airport.city === airport.state ? airport.city : `${airport.city}, ${airport.state}`);

  /** An international airport: a photo tile (its own photograph, or its line drawing on midnight). */
  const photoTile = (airport: Airport, lead: boolean) => {
    const { link, badge } = parts(airport, lead);
    const photo = photos[airport.slug];
    return (
      <Card
        as="li"
        key={airport.slug}
        interactive
        variant="midnight"
        data-airport={airport.slug}
        className={cn('airports-photo group/media isolate flex min-w-0 flex-col justify-end overflow-hidden rounded-2xl border-0 p-0', lead && 'airports-photo-lead')}
      >
        <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden rounded-[inherit]">
          {photo ? (
            <Photo
              image={photo}
              alt=""
              sizes={lead ? '(min-width: 64rem) 40vw, 100vw' : '(min-width: 64rem) 20vw, 50vw'}
              quality={60}
              priority={lead}
              className="object-cover transition-[scale] duration-slower ease-out motion-ok:group-hover/media:scale-[1.04]"
            />
          ) : (
            <AirportVignette code={airport.code} ground="sunken" className="absolute top-3 -right-4 w-[85%] bg-transparent text-on-midnight-dim opacity-40" />
          )}
        </div>
        <div className="scrim-behind flex flex-col gap-1.5 rounded-b-[inherit] p-4 pt-6 [--scrim-behind-fade:3rem] sm:p-5 sm:pt-8">
          <h3 className={cn('text-ink', lead ? 'type-title-lg' : 'type-title-md')}>{link}</h3>
          <p className="type-body-sm text-ink">{lineOf(airport)}</p>
          <div className="mt-1">{badge}</div>
        </div>
      </Card>
    );
  };

  /** A domestic airport or a STOLport: one row, its name, place and one badge. */
  const row = (airport: Airport) => {
    const { link, badge } = parts(airport);
    return (
      <li
        key={airport.slug}
        data-airport={airport.slug}
        className="group/card relative grid min-w-0 grid-cols-[minmax(0,1fr)_auto] content-start items-center gap-x-3 gap-y-0.5 rounded-xl px-3 py-2 transition-colors duration-fast hover:bg-page-subtle has-[[data-card-link]:focus-visible]:focus-ring"
      >
        {/* The name and its badge share the first line; the place takes the whole second line, so a
            long Malay badge never pushes the row to three lines. */}
        <h3 className="type-body col-start-1 row-start-1 font-semibold text-ink">{link}</h3>
        <p className="type-body-sm col-span-2 row-start-2 text-ink">{lineOf(airport)}</p>
        <div className="col-start-2 row-start-1 justify-self-end">{badge}</div>
      </li>
    );
  };

  const groupOf = (classification: AirportClassification) => shown.filter((airport) => airport.classification === classification);
  const international = groupOf('international');
  const domestic = groupOf('domestic');
  const stolports = groupOf('stolport');
  const heading = (classification: AirportClassification, count: number) => (
    <h2 id={`airports-${classification}`} className="type-display-sm mb-4 flex items-center gap-3 text-ink">
      {t(GROUP_TITLES[classification])}
      <span className="type-body-sm rounded-pill bg-fill px-2.5 py-0.5 font-semibold text-ink">{count}</span>
    </h2>
  );
  const [filterOpen, setFilterOpen] = useState(false);
  const filterCount = (state ? 1 : 0) + (type !== 'all' ? 1 : 0);

  const map = (
    <figure className="on-media surface-midnight relative isolate min-w-0 overflow-clip rounded-3xl p-4 text-ink shadow-lg sm:p-6">
      <NetworkMap
        titles={{ peninsular: t('airportsPage.map.peninsular'), borneo: t('airportsPage.map.borneo') }}
        alt={t('airportsPage.map.altMap', { count: AIRPORTS.length })}
        highlight={filtered ? highlight : undefined}
        backdrops={mapBackdrops}
        lang={lang}
        codes="lit"
      />
      <figcaption className="mt-4 border-t border-line-strong pt-3">
        <ul className="type-body-sm flex flex-wrap gap-x-5 gap-y-1.5 text-ink">
          {AIRPORT_CLASSIFICATIONS.map((classification) => (
            <li key={classification} className="flex items-center gap-1.5">
              <MapMarker kind={classification} />
              {pick(CLASSIFICATION_LABELS[classification], lang)}
            </li>
          ))}
        </ul>
        <p className="type-caption mt-2 text-ink-2">{t('airportsPage.map.captionSources')}</p>
      </figcaption>
    </figure>
  );

  return (
    <div className="airports-layout">
      <div className="airports-lists flex min-w-0 flex-col gap-8">
        {targetLabel ? (
          <Callout tone="info" icon="arrow-right">
            {t('airportsPage.thenBanner', { section: targetLabel })}
          </Callout>
        ) : null}

        {/* Round 15 (spec 3.13): the search directly under the h1, state and type in one Filter. */}
        <form role="search" aria-label={t('airportsPage.filtersLabel')} onSubmit={(event) => event.preventDefault()} className="flex min-w-0 flex-col gap-3" data-airports-search="">
          <div className="flex min-w-0 items-end gap-2">
            <SearchField
              label={t('shell.switcher.searchLabel')}
              placeholder={t('airportSwitcher.searchPlaceholder')}
              placeholderShort={t('shell.switcher.searchLabel')}
              value={query}
              onValueChange={setQuery}
              fieldClassName="min-w-0 flex-1"
            />
            <Button
              type="button"
              variant="secondary"
              iconStart="sliders-horizontal"
              aria-expanded={filterOpen}
              aria-controls="airports-filter"
              onClick={() => setFilterOpen((open) => !open)}
              className="shrink-0"
              data-airports-filter-button=""
            >
              {labels?.filter ?? t('airportsPage.filtersLabel')}
              {filterCount > 0 ? ` (${filterCount})` : null}
            </Button>
          </div>
          <div id="airports-filter" hidden={!filterOpen} className="grid gap-4 rounded-2xl bg-surface p-4 shadow-sm sm:grid-cols-2">
            <NativeSelect label={t('airportsPage.state')} value={state} onChange={(event) => setState(event.target.value)} iconStart="map-pin">
              <option value="">{t('airportsPage.allStates')}</option>
              {states.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </NativeSelect>
            <SegmentedControl<TypeFilter>
              label={t('airportsPage.type')}
              showLabel
              block
              value={type}
              onValueChange={setType}
              options={[
                { value: 'all', label: t('common.labels.all') },
                ...AIRPORT_CLASSIFICATIONS.map((classification) => ({ value: classification, label: SHORT_TYPE_LABELS[classification][lang] })),
              ]}
            />
          </div>
          {filtered ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p role="status" className="type-body-sm font-semibold text-ink">
                {t.count('airportsPage.shown', shown.length)}
              </p>
              <Button variant="quiet" size="sm" iconStart="x" onClick={reset}>
                {t('flights.filters.clearFilters')}
              </Button>
            </div>
          ) : null}
        </form>

        {international.length > 0 ? (
          <section aria-labelledby="airports-international" data-block="airports-international">
            {heading('international', international.length)}
            <ul className="airports-photos">{international.map((airport, index) => photoTile(airport, index === 0))}</ul>
          </section>
        ) : null}

        {domestic.length > 0 ? (
          <section aria-labelledby="airports-domestic" data-block="airports-domestic">
            {heading('domestic', domestic.length)}
            <ul className="airports-rows">{domestic.map(row)}</ul>
          </section>
        ) : null}

        {stolports.length > 0 ? (
          // Closed at both widths (spec 3.13); open while a search or filter narrows the list to them.
          <details className="airports-stol sec-more" data-block="airports-stolports" open={filtered ? true : undefined} key={filtered ? 'open' : 'closed'}>
            <summary>
              <h2 id="airports-stolport" className="type-title-md flex items-center gap-2 text-ink">
                {t(GROUP_TITLES.stolport)}
                <span className="sec-more-count">({stolports.length})</span>
              </h2>
            </summary>
            <ul className="airports-rows airports-rows-inset">{stolports.map(row)}</ul>
          </details>
        ) : null}

        {shown.length === 0 ? (
          <div className="rounded-lg border border-line bg-page-subtle p-6">
            <p className="type-body font-semibold text-ink">{t('airportSwitcher.noMatch')}</p>
            <Button variant="secondary" size="sm" className="mt-3" onClick={reset}>
              {t('flights.filters.clearFilters')}
            </Button>
          </div>
        ) : null}
      </div>

      {/* The Malaysia map's one home on the site (spec 3.13): closed on phones ("Show on a map"); on
          desktop it sits beside the lists, opened while the page parses (no shift after hydration). */}
      <details className="airports-map" data-airports-map="">
        <summary className="airports-map-summary">
          <Icon name="map" size="md" />
          <span>{labels?.showMap ?? t('airportsPage.map.peninsular')}</span>
          <Icon name="chevron-down" size="sm" className="airports-map-chevron" />
        </summary>
        {map}
      </details>
      <OpenOnWide />
    </div>
  );
}

/**
 * Opens the map's disclosure on wide screens while the HTML parses (`(min-width: 64rem)`), so the
 * desktop map is there at first paint. Plain text on the client, so React never creates a script
 * element after hydration (Next.js notes, section 4); React leaves the `open` it did not set alone.
 */
function OpenOnWide() {
  const script = "(function(){try{var d=document.querySelector('[data-airports-map]');if(d&&matchMedia('(min-width: 64rem)').matches)d.open=true}catch(e){}})()";
  return <script suppressHydrationWarning type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'} dangerouslySetInnerHTML={{ __html: script }} />;
}

/**
 * Reads `?then=` and hands it to the directory once the page has hydrated. Round 11 (speed): it is
 * the only part that reads `useSearchParams`, so it alone sits in a Suspense boundary that the
 * browser renders (it draws nothing). Before, the whole directory was that boundary: its static
 * HTML was the fallback, and the browser built every card and the map again and swapped them in
 * after the scripts loaded (one 100 ms render task and a 90 ms restyle and relayout of the page at
 * full speed, four times that on Lighthouse's phone).
 */
function ThenParam({ onChange }: { onChange: (then: AirportSectionId | undefined) => void }) {
  const raw = useSearchParams().get('then');
  const then = isAirportSection(raw) ? raw : undefined;
  useEffect(() => onChange(then), [then, onChange]);
  return null;
}

/**
 * The directory, hydrated from its static HTML (the same directory without the continuation,
 * which is also what visitors without JavaScript get); `?then=` applies after hydration.
 */
export function AirportDirectory({ photos, mapBackdrops, labels }: Pick<AirportDirectoryViewProps, 'photos' | 'mapBackdrops' | 'labels'>) {
  const [then, setThen] = useState<AirportSectionId>();
  return (
    <>
      <Suspense fallback={null}>
        <ThenParam onChange={setThen} />
      </Suspense>
      {/* With `?then=` (rare: the "choose an airport first" step), the directory is drawn afresh
          with its banner, as before round 11. Inserting the banner above the hydrated cards would
          push them down the screen (layout shift 0.04 to 0.07); a new tree replaces them instead. */}
      <AirportDirectoryView key={then ?? ''} then={then} photos={photos} mapBackdrops={mapBackdrops} labels={labels} />
    </>
  );
}
