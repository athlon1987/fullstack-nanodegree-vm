'use client';

import { useRouter } from 'next/navigation';
import { useDeferredValue, useEffect, useEffectEvent, useId, useMemo, useRef, useState, type FocusEvent, type FormEvent, type KeyboardEvent } from 'react';
import { cn } from '@/lib/cn';
import { parseFlightQuery, searchFlights, type Flight, type FlightDirection } from '@/lib/flights';
import { useAirportContext } from '@/lib/hooks';
import { useLang, useT } from '@/lib/i18n/client';
import { localeHref } from '@/lib/locale';
import { useFlightFeed, type FeedRequest } from '@/lib/providers/use-flight-feed';
import { dateKey } from '@/lib/time';
import { DemoDataBanner } from '@/components/common/demo-data-banner';
import { LocaleLink } from '@/components/common/locale-link';
import { FeedNotice } from '@/components/flights/feed-notice';
import { FlightRow, flightHref, rowDayLabel } from '@/components/flights/flight-row';
import { hasSection } from '@/components/shell/sections';
import { useSectionAvailability } from '@/components/shell/shell-context';
import { Icon } from '@/components/ui/icon';

/** Rows the results show at most: departures first, then arrivals. */
const SHOWN = 6;
/** With arrivals to show too, departures take at most this many rows. */
const DEPARTURES_WITH_ARRIVALS = 4;

/**
 * Round 15 (spec 3.2 block 1; mockups `home-phone.png`, `home-desktop.png`): the home's one field.
 * "Flight number, city or airline" finds departures and arrivals at once: results list departures
 * first, then arrivals, under one Demo line (HO-2); there is no "Search arrivals instead" and no
 * scope sentence. The field follows the remembered airport, and searches every airport with a
 * demonstration board when none is chosen.
 *
 * The results open under the field as a panel over the page (nothing below moves) while the field
 * or the panel has focus; Escape closes them, and a second Escape clears the field. Enter opens the
 * one flight a flight number matches, else the search page for the words (`/search?q=`). Without
 * JavaScript the form is a plain GET to the search page.
 *
 * My journey uses the same field on the page's light ground (`tone="page"`, spec 3.20: one search
 * field per page, the same box everywhere a flight is found).
 *
 * The input is uncontrolled: text typed before hydration stays and is read on the next input or
 * focus, so nothing typed early is lost.
 */
export function HomeFlightField({ className, tone = 'media' }: { className?: string; /** `media` over the home hero's photograph; `page` on a light page (My journey). */ tone?: 'media' | 'page' }) {
  const t = useT();
  const lang = useLang();
  const router = useRouter();
  const { selection } = useAirportContext();
  const sections = useSectionAvailability();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const id = useId();
  const inputId = `${id}-q`;
  const panelId = `${id}-results`;

  const text = query.trim();
  const deferred = useDeferredValue(text);
  const searching = deferred.length >= 2;

  // The remembered airport when it has a board; otherwise every airport with one.
  const networkBoards = useMemo(() => Object.keys(sections).filter((slug) => hasSection(sections, slug, 'flights')), [sections]);
  const scope = selection?.airport && hasSection(sections, selection.airport, 'flights') ? selection.airport : undefined;
  const boards = useMemo(() => (scope ? [scope] : networkBoards), [scope, networkBoards]);

  // Both directions, asked for only while words are typed (the feed is not part of the first load).
  const feed = useFlightFeed((at): FeedRequest[] =>
    searching ? boards.flatMap((slug) => (['d', 'a'] as const).map((direction) => ({ airport: slug, date: dateKey(at), direction }))) : [],
  );
  const provider = feed.provider;

  const results = useMemo(() => {
    if (!provider || !searching) return null;
    const match = (direction: FlightDirection): Flight[] =>
      searchFlights(
        boards.flatMap((slug) => provider.listFlightsSync({ airport: slug, direction })),
        deferred,
        { now: provider.now, limit: 40 },
      );
    const departures = match('d');
    const arrivals = match('a');
    const shownDepartures = departures.slice(0, arrivals.length > 0 ? DEPARTURES_WITH_ARRIVALS : SHOWN);
    return { departures: shownDepartures, arrivals: arrivals.slice(0, SHOWN - shownDepartures.length), total: departures.length + arrivals.length, all: [...departures, ...arrivals] };
  }, [provider, searching, boards, deferred]);

  const showPanel = open && text.length >= 2;
  const settled = results !== null && deferred === text;

  const readField = () => setQuery(inputRef.current?.value ?? '');

  // Text typed before hydration (A-09): the input kept it, but no handler saw it. Adopt it once, and
  // open the results when the field still has focus.
  const adoptEarlyText = useEffectEvent(() => {
    const input = inputRef.current;
    if (!input?.value) return;
    setQuery(input.value);
    if (document.activeElement === input) setOpen(true);
  });
  useEffect(() => adoptEarlyText(), []);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const value = (inputRef.current?.value ?? '').trim();
    if (!value) {
      inputRef.current?.focus();
      return;
    }
    // One exact flight-number match opens that flight; anything else opens the search page.
    if (parseFlightQuery(value).kind === 'flight-number' && settled && results.all.length === 1) {
      router.push(localeHref(lang, flightHref(results.all[0])));
      return;
    }
    router.push(localeHref(lang, `/search?q=${encodeURIComponent(value)}`));
  };

  const clear = () => {
    if (inputRef.current) inputRef.current.value = '';
    setQuery('');
    inputRef.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    if (showPanel) {
      event.preventDefault();
      setOpen(false);
      inputRef.current?.focus();
    } else if (query) {
      event.preventDefault();
      clear();
    }
  };

  // The panel stays open while focus is anywhere in the field or the results.
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
  };

  // A feed that failed says so in the panel, with a retry (`FeedNotice`, B-09); the count line then stays quiet.
  const failed = feed.status === 'error' && results === null;
  const status = !searching || failed ? '' : results === null ? t('homePages.field.loading') : results.total === 0 ? t('homePages.field.none', { query: deferred }) : t.count('homePages.field.count', results.total);

  const rows = (list: readonly Flight[], label: string) =>
    list.length > 0 ? (
      <>
        <p className="type-body-sm border-b border-line px-4 pt-3 pb-2 font-semibold text-ink">{label}</p>
        <ul aria-label={label}>
          {list.map((flight) => (
            <FlightRow key={`${flight.airport}-${flight.id}`} flight={flight} showAirport={!scope} day={provider ? rowDayLabel(flight, provider.now, t) : undefined} onNavigate={() => setOpen(false)} />
          ))}
        </ul>
      </>
    ) : null;

  return (
    <div className={cn('relative', className)} onFocus={() => setOpen(true)} onBlur={onBlur} onKeyDown={onKeyDown} data-home-field="">
      <form role="search" action={localeHref(lang, '/search')} method="get" onSubmit={onSubmit} aria-label={t('homePages.field.label')} className={cn('home-field', tone === 'page' && 'home-field-page')}>
        <label htmlFor={inputId} className="sr-only">
          {t('homePages.field.label')}
        </label>
        <Icon name="search" strokeWidth={1.75} className="home-field-icon" />
        <span className="home-field-box">
          <input
            ref={inputRef}
            id={inputId}
            name="q"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            inputMode="search"
            // A single space keeps `:placeholder-shown` working; the visible placeholder is the span below.
            placeholder=" "
            aria-controls={panelId}
            onInput={readField}
            onFocus={readField}
            className="home-field-input peer"
          />
          <span aria-hidden="true" className="home-field-placeholder">
            <span className="home-field-long">{t('homePages.field.placeholder')}</span>
            <span className="home-field-short">{t('homePages.field.placeholderShort')}</span>
          </span>
        </span>
        {query ? (
          <button type="button" onClick={clear} aria-label={t('homePages.field.clear')} className="home-field-clear">
            <Icon name="x" size="sm" strokeWidth={2} />
          </button>
        ) : null}
        <button type="submit" className="home-field-go" aria-label={t('homePages.field.submit')}>
          <span className="home-field-go-text" aria-hidden="true">
            {t('homePages.field.submit')}
          </span>
          <Icon name="arrow-right" size="sm" strokeWidth={2} />
        </button>
      </form>

      {/* Always mounted, so each new count is announced once (polite). */}
      <p role="status" className="sr-only">
        {showPanel ? status : ''}
      </p>

      <div id={panelId} hidden={!showPanel} aria-label={t('homePages.field.results', { query: text })} role="region" className="home-field-panel">
        {/* One Demo line over every result (HO-2). */}
        <DemoDataBanner compact attached className="rounded-t-2xl" />
        <div className="surface-board @container/board overflow-clip border border-t-0 border-line">
          {/* Last-known flights with their age, or nothing loaded, each with a retry (B-09). */}
          <FeedNotice feed={feed} className="p-3 empty:hidden" />
          {results && results.total > 0 ? (
            <>
              {rows(results.departures, t('homePages.field.departures'))}
              {rows(results.arrivals, t('homePages.field.arrivals'))}
            </>
          ) : failed ? null : (
            <p className="type-body px-4 py-5 text-ink-2">{status}</p>
          )}
        </div>
        <LocaleLink href={`/search?q=${encodeURIComponent(text)}`} className="home-field-all" onClick={() => setOpen(false)}>
          {t('homePages.field.allResults', { query: text })}
          <Icon name="chevron-right" size="sm" strokeWidth={2} />
        </LocaleLink>
      </div>
    </div>
  );
}
