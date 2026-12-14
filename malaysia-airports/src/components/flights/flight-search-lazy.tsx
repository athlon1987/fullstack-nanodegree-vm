'use client';

import { lazy, Suspense } from 'react';
import { cn } from '@/lib/cn';
import { useLang, useT } from '@/lib/i18n/client';
import { localeHref } from '@/lib/locale';
import { Icon } from '@/components/ui/icon';
import type { FlightSearchBoxProps } from './flight-search-box';

/**
 * Round 15 verify (lead decision L-6, SU-T4): the Flights picker's field, loaded lazily. The field
 * (`FlightSearchBox`, with the flight search, the feed and the result rows) is its own chunk, fetched
 * after the page's first load instead of in it: the picker was 24.7 KB of first-load JavaScript (gzip)
 * over the other pickers, all of it the field. The server still renders the whole field in the page's
 * HTML (React resolves the lazy import while it prerenders), and React hydrates it as soon as its chunk
 * arrives; text typed before that stays in the input and is adopted (`SearchField`).
 *
 * The fallback is a plain search form with the same frame, used only where the field's HTML is not
 * there yet: it submits to the site search, as the field itself does without JavaScript. It reads no
 * scoped dictionary words (the page scopes the home namespace for the field itself; i18n.test.ts
 * lists the files that may read it).
 */
const FlightSearchBox = lazy(() => import('./flight-search-box').then((module) => ({ default: module.FlightSearchBox })));

export function LazyFlightSearchBox(props: FlightSearchBoxProps) {
  return (
    <Suspense fallback={<PlainFlightSearch id={props.id} className={props.className} />}>
      <FlightSearchBox {...props} />
    </Suspense>
  );
}

function PlainFlightSearch({ id, className }: { id?: string; className?: string }) {
  const t = useT();
  const lang = useLang();
  const inputId = id ? `${id}-input` : undefined;
  return (
    <section id={id} aria-label={t('flights.search.label')} className={cn('relative scroll-mt-24', className)}>
      <div className="relative overflow-hidden rounded-3xl border border-line bg-surface shadow-xl">
        <div className="flex flex-col gap-2 p-2.5 sm:gap-3 sm:p-4">
          {/* The same box as the field (its label is read, not shown), so nothing moves when the field replaces it. */}
          <form role="search" action={localeHref(lang, '/search')} method="get" aria-label={t('flights.search.label')}>
            <label htmlFor={inputId} className="sr-only">
              {t('flights.search.label')}
            </label>
            <div className="relative flex min-h-14 items-center rounded-2xl border border-line-control bg-surface shadow-md sm:min-h-16">
              <Icon name="search" className="pointer-events-none absolute left-4 text-ink-2 sm:left-5" />
              <input id={inputId} type="search" name="q" inputMode="search" className="h-14 w-full bg-transparent pr-16 pl-12 text-base font-medium sm:h-16 sm:pl-14 sm:text-lg" />
              <button type="submit" aria-label={t('flights.search.submit')} className="absolute right-1.5 inline-flex size-11 items-center justify-center rounded-full bg-primary text-on-primary">
                <Icon name="arrow-right" strokeWidth={1.75} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
