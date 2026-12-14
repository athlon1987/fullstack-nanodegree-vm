'use client';

import { useId, useMemo, useState, useSyncExternalStore } from 'react';
import { formatCurrency } from '@/lib/format';
import { useNow } from '@/lib/hooks';
import { useLang, useT } from '@/lib/i18n/client';
import type { Translator } from '@/lib/i18n/translate';
import { getParkingAvailabilityProvider } from '@/lib/providers/operations';
import type { ParkingAvailability } from '@/lib/providers/types';
import { DemoTag } from '@/components/common/demo-tag';
import { ExternalLink } from '@/components/common/external-link';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { Icon } from '@/components/ui/icon';
import { AvailabilityValue, walkText } from './car-park-values';
import { MATRIX_DAYS, priceRow, type PriceCell } from './parking-logic';
import { ParkingCalculator, type CalculatorInitial } from './parking-calculator';
import { stampFromIso } from './parking-logic';
import type { CarParkView, ParkingPageData } from './parking-types';

const REFRESH_MS = 60_000;

/**
 * Round 15 (spec 3.8 Parking blocks 2 and 3; PG-T7): the answer, printed once per width.
 *
 * - **Phones**: "The most a stay can cost [Estimated]", a segmented switch **1 day / 3 days / 7
 *   days / Other dates** (radio inputs in a `.switch-group`, so the three fixed lengths work without
 *   JavaScript: the shared `:has()` rule shows the chosen length's price in every row), then one row
 *   per car park with that price; each row opens to "To the terminal" and "Space now" with its Demo
 *   label. "Other dates" needs JavaScript (hidden when scripting is off) and opens the estimate form
 *   in place.
 * - **Desktop**: one table, the car parks against 1 / 3 / 7 days, To terminal, and a Space now
 *   column headed with the Demo label, and an "Other dates" button that opens the same form.
 *
 * Then the one line "Rates not verified: check the official page before you park. Official parking
 * information ↗" (replacing a note per row, per estimate and per card). Each rate comes from
 * `priceRow` (a tariff's estimate, a daily maximum's ceiling, or the range the sources' daily
 * maximums give), as round 14's matrix did; the two renderings show the same figures, and only one
 * of them is displayed at a width.
 */
/**
 * B6 (B-13, round 4): journey and flight pages link here with the dates of the trip
 * (`?from=<ISO>&to=<ISO>`). Such a link opens "Other dates" with the dates filled in: during HTML
 * parsing an inline script chooses the switch's fourth option (phones) or shows the form (desktop), so
 * the form is in place from the first paint; once hydrated, the form reads the dates. The address is
 * read with `useSyncExternalStore` (the server snapshot is empty), so the page stays static.
 */
const OTHER_DATES_SCRIPT = `(function(){try{if(!/[?&]from=/.test(location.search))return;var s=document.currentScript,w=s&&s.parentElement;if(!w)return;var i=w.querySelector('input[data-switch-option="4"]');if(i)i.checked=true;var d=w.querySelector('[data-other-dates]');if(d)d.removeAttribute('hidden');var b=w.querySelector('[data-other-dates-button]');if(b)b.setAttribute('aria-expanded','true')}catch(e){}})()`;

/** Runs during HTML parsing; plain text after hydration, so React never adds a script element. */
function InlineScript({ script }: { script: string }) {
  return <script suppressHydrationWarning type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'} dangerouslySetInnerHTML={{ __html: script }} />;
}

const noSubscription = () => () => {};

/** The entry and exit a link carries, in airport time (as round 14's `ParkingCalculatorFromUrl`). */
function linkDates(search: string, timeZone: string): CalculatorInitial {
  const params = new URLSearchParams(search);
  const entry = stampFromIso(params.get('from'), timeZone);
  const exit = stampFromIso(params.get('to'), timeZone);
  const initial: CalculatorInitial = {};
  if (entry) initial.entry = entry;
  if (entry && exit) initial.exit = exit;
  return initial;
}

export function ParkingAnswer({ data }: { data: ParkingPageData }) {
  const t = useT();
  const lang = useLang();
  const id = useId();
  const now = useNow(REFRESH_MS);
  const search = useSyncExternalStore(noSubscription, () => window.location.search, () => '');
  const initial = useMemo(() => linkDates(search, data.timezone), [search, data.timezone]);
  const fromLink = Boolean(initial.entry);
  // A new link means new dates: remount the form rather than keep the dates typed for the last one.
  const formKey = `${initial.entry?.date}${initial.entry?.time}${initial.exit?.date}${initial.exit?.time}`;
  const [desktopChoice, setDesktopChoice] = useState<boolean | null>(null);
  const desktopOther = desktopChoice ?? fromLink;
  const provider = useMemo(() => (now === null ? null : getParkingAvailabilityProvider(now)), [now]);
  const availability = useMemo(() => {
    if (!provider) return null;
    const rows = provider.getAvailabilitySync({ airport: data.slug, carParks: data.carParks.map((carPark) => ({ id: carPark.id, bays: carPark.bays })) });
    return new Map<string, ParkingAvailability>(rows.map((row) => [row.carParkId, row]));
  }, [provider, data.slug, data.carParks]);
  const spaceFor = (carParkId: string): ParkingAvailability | null => availability?.get(carParkId) ?? null;
  const rows = data.carParks.map((carPark) => ({ carPark, cells: priceRow(carPark) }));
  const allPublished = rows.every(({ cells }) => cells.every((cell) => cell.kind === 'estimate'));
  const money = (amount: number) => formatCurrency(amount, lang, { alwaysShowSen: !Number.isInteger(amount) });
  const days = (count: number) => t.count('common.units.days', count);
  const label = allPublished ? t('transportPages.r15.parking.worked') : t('transportPages.r15.parking.atMost');

  return (
    <div data-answer="" data-block="parking-answer" data-parking-answer-r15="">
      {/* Phones: the switch and the rows. */}
      <section aria-labelledby={`${id}-phone`} className="switch-group md:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id={`${id}-phone`} className="type-body-sm font-semibold text-ink-2">
            {label}
          </h2>
          <ProvenanceTag provenance="estimated" length="short" />
        </div>
        <fieldset className="park-switch">
          <legend className="sr-only">{t('transportPages.r15.parking.stay')}</legend>
          {MATRIX_DAYS.map((count, index) => (
            <label key={count} className="park-switch-option">
              <input type="radio" name={`${id}-stay`} data-switch-option={index + 1} defaultChecked={index === 0} />
              <span>{days(count)}</span>
            </label>
          ))}
          <label className="park-switch-option park-switch-js">
            <input type="radio" name={`${id}-stay`} data-switch-option={4} />
            <span>{t('transportPages.r15.parking.otherDates')}</span>
          </label>
        </fieldset>
        <ul className="sec-list mt-3" data-switch-show="1 2 3">
          {rows.map(({ carPark, cells }) => (
            <li key={carPark.id}>
              <details id={`car-park-${carPark.id}`} className="sec-row-details" data-row="">
                <summary className="park-row">
                  <span className="park-row-name">
                    <span className="sec-row-title">{carPark.name}</span>
                    <span className="sec-row-sub">{t(`transportPages.parking.types.${carPark.type}`)}</span>
                    <Warning carPark={carPark} data={data} />
                  </span>
                  {cells.map((cell, index) => (
                    <span key={MATRIX_DAYS[index]} className="park-row-price tabular" data-switch-show={index + 1}>
                      <PriceText cell={cell} money={money} t={t} />
                    </span>
                  ))}
                  <Icon name="chevron-down" strokeWidth={2} className="sec-row-chev size-[1.125rem]" />
                </summary>
                <div className="park-row-body">
                  <dl className="sec-facts">
                    <div className="sec-fact">
                      <dt className="type-body-sm font-semibold text-ink">{t('transportPages.r15.parking.toTerminal')}</dt>
                      <dd className="type-body-sm mt-0.5 text-ink-2">{walkText(carPark, t) ?? carPark.features[0] ?? '–'}</dd>
                    </div>
                    <div className="sec-fact">
                      <dt className="type-body-sm flex items-center gap-2 font-semibold text-ink">
                        {t('transportPages.r15.parking.spaceNow')} <DemoTag />
                      </dt>
                      <dd className="mt-1">
                        <AvailabilityValue availability={spaceFor(carPark.id)} />
                      </dd>
                    </div>
                  </dl>
                </div>
              </details>
            </li>
          ))}
        </ul>
        {/* "Other dates": the estimate form in place (it needs JavaScript; hidden with scripting off). */}
        {/* Always in the page, shown by the switch's fourth option (CSS), so a link's dates show it at once. */}
        <div data-switch-show="4" className="park-other mt-3">
          <ParkingCalculator key={formKey} data={data} initial={initial} />
        </div>
      </section>

      {/* Desktop: one table. */}
      <section aria-labelledby={`${id}-desk`} className="max-md:hidden">
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 id={`${id}-desk`} className="type-body font-semibold text-ink-2">
            {label}
          </h2>
          <ProvenanceTag provenance="estimated" length="short" />
        </div>
        <div className="park-table-card">
          <table className="park-table">
            <caption className="sr-only">{t('transportPages.r15.parking.tableCaption', { airport: data.airportName })}</caption>
            <thead>
              <tr>
                <th scope="col">{t('transportPages.parking.carPark')}</th>
                {MATRIX_DAYS.map((count) => (
                  <th key={count} scope="col" className="park-num">
                    {days(count)}
                  </th>
                ))}
                <th scope="col">{t('transportPages.r15.parking.toTerminal')}</th>
                <th scope="col">
                  <span className="inline-flex items-center gap-2">
                    {t('transportPages.r15.parking.spaceNow')} <DemoTag />
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ carPark, cells }) => (
                <tr key={carPark.id} data-car-park={carPark.id} data-anchor={`car-park-${carPark.id}`} >
                  <th scope="row">
                    <span className="block font-semibold text-ink">{carPark.name}</span>
                    <span className="type-body-sm block text-ink-2">{t(`transportPages.parking.types.${carPark.type}`)}</span>
                    <Warning carPark={carPark} data={data} />
                  </th>
                  {cells.map((cell, index) => (
                    <td key={MATRIX_DAYS[index]} className="park-num tabular">
                      <PriceText cell={cell} money={money} t={t} />
                    </td>
                  ))}
                  <td className="type-body-sm text-ink-2">{walkText(carPark, t) ?? carPark.features[0] ?? '–'}</td>
                  <td>
                    <AvailabilityValue availability={spaceFor(carPark.id)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="park-table-foot park-switch-js">
            <button type="button" className="park-other-button" aria-expanded={desktopOther} aria-controls={`${id}-other`} onClick={() => setDesktopChoice(!desktopOther)} data-other-dates-button="">
              <Icon name="calendar-days" size="sm" />
              {t('transportPages.r15.parking.otherDates')}
            </button>
          </div>
        </div>
        <div id={`${id}-other`} hidden={!desktopOther} className="mt-4" data-other-dates="">
          <ParkingCalculator key={formKey} data={data} initial={initial} />
        </div>
      </section>
      <InlineScript script={OTHER_DATES_SCRIPT} />

      <p className="sec-rule type-body-sm text-ink-2">
        <Icon name="info" size="sm" className="mt-0.5 shrink-0 text-ink-2" />
        <span>
          {allPublished ? t('transportPages.r15.parking.ratesLineVerified') : t('transportPages.r15.parking.ratesLine')}{' '}
          <ExternalLink href={data.officialUrl} className="font-semibold text-primary-ink" data-handoff="parking-booking">
            {t('transportPages.r15.parking.official')}
          </ExternalLink>
        </span>
      </p>
    </div>
  );
}

/** A price cell: "RM 52", "≤ RM 32", "≤ RM 52–60" or "–", the qualifier read out in words. */
function PriceText({ cell, money, t }: { cell: PriceCell; money: (amount: number) => string; t: Translator }) {
  if (cell.kind === 'none') {
    return (
      <>
        <span aria-hidden="true">–</span>
        <span className="sr-only">{t('transportPages.matrix.none')}</span>
      </>
    );
  }
  if (cell.kind === 'estimate') return <>{money(cell.amount)}</>;
  const figure = cell.kind === 'ceiling' ? money(cell.amount) : cell.min === cell.max ? money(cell.max) : `${money(cell.min)}–${money(cell.max)}`;
  return (
    <span data-rate-verified="false">
      <span aria-hidden="true">≤ </span>
      <span className="sr-only">{t('transportPages.matrix.atMost')} </span>
      {figure}
      <span className="sr-only"> ({t('transportPages.matrix.notVerified')})</span>
    </span>
  );
}

/**
 * The premium car park's warning ("Staying more than a day? Use the Long Term Car Park"), under the
 * car park's name in the phone row (visible while the row is closed) and in the desktop table.
 * A span, so it can sit inside the row's `<summary>`.
 */
function Warning({ carPark, data }: { carPark: CarParkView; data: ParkingPageData }) {
  const warning = carPark.type === 'preferred' ? data.premiumWarning : undefined;
  if (!warning) return null;
  return (
    <span className="type-body-sm mt-1 flex items-start gap-1.5 text-warning-fg" data-park-warning="">
      <Icon name="triangle-alert" size="sm" className="mt-0.5 shrink-0" />
      <span>{warning.title}</span>
    </span>
  );
}
