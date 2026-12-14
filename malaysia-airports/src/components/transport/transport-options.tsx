'use client';

import { Suspense, useId, useMemo, useState, type ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { pick, TRANSPORT_MODE_LABELS } from '@/content/values';
import type { Lang, TransportOption } from '@/content/types';
import { formatCurrency, formatDuration, formatList } from '@/lib/format';
import { useNow } from '@/lib/hooks';
import { useLang, useT } from '@/lib/i18n/client';
import type { Translator } from '@/lib/i18n/translate';
import { dateKey } from '@/lib/time';
import { compareTransport, type TransportPriority } from '@/lib/transport';
import { ExternalLink } from '@/components/common/external-link';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { Icon } from '@/components/ui/icon';
import { splitName, withoutPlace } from '@/components/airport/section-frame';
import { fareInfo, isDoorToDoor, listedPlaces, optionsForDay, placeChoices, placeKey, withDoorToDoorEntries, type FareInfo } from './transport-logic';
import { officialSourceUrl, ticketChannel, type TransportContext } from './transport-types';
import { AccessValue, BoardingList, FrequencyValue, HoursValue, PaymentValue } from './transport-values';

export const SORTS: readonly TransportPriority[] = ['price', 'time', 'convenience', 'accessibility'];
const SORT_LABEL = {
  price: 'transport.priorityPrice',
  time: 'transport.priorityTime',
  convenience: 'transport.priorityConvenience',
  accessibility: 'transport.priorityAccessibility',
} as const;
const isSort = (value: string | null): value is TransportPriority => SORTS.includes(value as TransportPriority);

export interface TransportOptionsProps {
  context: TransportContext;
  options: TransportOption[];
  /** Marks the block as the page's answer (an airport with no answer card: the options are the answer, PG-5b). */
  answer?: boolean;
  /** The row after the list: "Driving? Parking at KLIA ›" (built by the page). */
  after?: ReactNode;
}

/**
 * Round 15 (spec 3.8 Transport blocks 4 and 5; mockup transport-*): "All options" with one
 * destination select and one sort menu, then every compared option as a row (mode, name, time,
 * fare, tag) that opens to its hours, boarding point, payment, step-free access and the operator's
 * site. Replaces round 14's planner cards, its "What matters most?" control, its view switch and
 * its sort explanation. Every option keeps its record id as its row id (`transport-{id}`, spec
 * 2.10: Penang's `transport-pen-car-rental`): options that do not list the chosen place follow the
 * ranked ones, with the places they do list, so every option is in the server HTML whatever is
 * chosen. The choices live in the URL (`?to=`, `?by=`), as before; without JavaScript the server
 * HTML shows the first place by lowest price.
 */
export function TransportOptions(props: TransportOptionsProps) {
  return (
    <Suspense fallback={<OptionsView {...props} place={undefined} sort="price" />}>
      <OptionsFromUrl {...props} />
    </Suspense>
  );
}

function OptionsFromUrl(props: TransportOptionsProps) {
  const params = useSearchParams();
  const [local, setLocal] = useState<{ place?: string; sort: TransportPriority } | null>(null);
  const by = params.get('by');
  const state = local ?? { place: params.get('to') ?? undefined, sort: isSort(by) ? by : 'price' };
  const change = (next: { place?: string; sort: TransportPriority }) => {
    setLocal(next);
    const query = new URLSearchParams(window.location.search);
    if (next.place) query.set('to', next.place);
    else query.delete('to');
    if (next.sort !== 'price') query.set('by', next.sort);
    else query.delete('by');
    query.delete('view');
    const suffix = query.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${suffix ? `?${suffix}` : ''}${window.location.hash}`);
  };
  return <OptionsView {...props} place={state.place} sort={state.sort} onChange={change} live />;
}

function OptionsView({
  context,
  options,
  answer = false,
  after,
  place: chosen,
  sort,
  onChange,
  live = false,
}: TransportOptionsProps & { place?: string; sort: TransportPriority; onChange?: (next: { place?: string; sort: TransportPriority }) => void; live?: boolean }) {
  const t = useT();
  const lang = useLang();
  const id = useId();
  const now = useNow(60_000);
  const day = now === null ? null : dateKey(now, context.timezone);
  const choices = useMemo(() => placeChoices(options), [options]);
  const place = choices.find((choice) => choice.value === chosen) ?? choices[0];
  const key = place ? placeKey(place.value) : undefined;

  const { ranked, unlisted } = useMemo(() => {
    const byId = new Map(options.map((option) => [option.id, option]));
    const scored = compareTransport(withDoorToDoorEntries(optionsForDay(options, day), place?.value), { priority: sort, destination: place?.value });
    return {
      ranked: scored.filter((row) => !row.labels.includes('destination-not-listed')).map((row) => byId.get(row.option.id) ?? row.option),
      unlisted: scored.filter((row) => row.labels.includes('destination-not-listed')).map((row) => byId.get(row.option.id) ?? row.option),
    };
  }, [options, day, place?.value, sort]);

  const placeLabel = place ? pick(place.name, lang) : '';
  const controls = (
    <div className="sec-controls" role="group" aria-label={t('transportPages.planner.controlsLabel')}>
      {choices.length > 1 ? (
        <label className="sec-select sec-select-grow">
          <span aria-hidden="true" className="sec-select-prefix">
            <span className="md:hidden">{t('transportPages.r15.to')}</span>
            <span className="max-md:hidden">{t('transportPages.r15.goingTo')}</span>
          </span>
          <span className="sr-only">{t('transportPages.r15.goingTo')}</span>
          <select value={place?.value ?? ''} disabled={!live} onChange={(event) => onChange?.({ place: event.target.value, sort })}>
            {choices.map((choice) => (
              <option key={choice.value} value={choice.value}>
                {pick(choice.name, lang)}
              </option>
            ))}
          </select>
          <Icon name="chevron-down" size="sm" strokeWidth={2} className="sec-select-chev" />
        </label>
      ) : null}
      <label className="sec-select">
        <Icon name="chevrons-up-down" size="sm" strokeWidth={2} className="text-ink-2" />
        <span aria-hidden="true" className="sec-select-prefix max-md:hidden">
          {t('transportPages.r15.sort')}
        </span>
        <span className="sr-only">{t('transportPages.r15.sortLabel')}</span>
        <select value={sort} disabled={!live} onChange={(event) => onChange?.({ place: place?.value, sort: event.target.value as TransportPriority })}>
          {SORTS.map((value) => (
            <option key={value} value={value}>
              {t(SORT_LABEL[value])}
            </option>
          ))}
        </select>
        <Icon name="chevron-down" size="sm" strokeWidth={2} className="sec-select-chev" />
      </label>
    </div>
  );

  return (
    <section aria-labelledby={`${id}-title`} data-block="transport-options" data-answer={answer ? '' : undefined} className="sec-block">
      <div className="sec-block-head">
        <h2 id={`${id}-title`} className="type-display-sm text-ink">
          {t('transportPages.r15.allOptions')}
        </h2>
        <div className="sec-block-aside">{controls}</div>
      </div>
      <p className="sr-only" role="status">
        {t.count('transportPages.planner.summary', ranked.length, { destination: placeLabel, priority: t(SORT_LABEL[sort]).toLocaleLowerCase(lang === 'ms' ? 'ms-MY' : 'en-GB') })}
      </p>
      <ul className="sec-list" aria-label={t('transportPages.planner.tableCaption', { airport: context.airportName, destination: placeLabel, priority: t(SORT_LABEL[sort]) })}>
        {ranked.map((option) => (
          <OptionRow key={option.id} option={option} info={fareInfo(option, key, day)} context={context} t={t} lang={lang} shownFor={placeLabel} />
        ))}
        {unlisted.map((option) => (
          <OptionRow key={option.id} option={option} info={fareInfo(option, undefined, day)} context={context} t={t} lang={lang} unlistedFor={placeLabel} />
        ))}
      </ul>
      {after}
    </section>
  );
}

/** The short phrase in the fare slot when no fare is published for the trip: who sets it, not "not published". */
function softFare(option: TransportOption, t: Translator): string {
  if (option.mode === 'bus' || option.mode === 'rail' || option.mode === 'shuttle') return t('transportPages.r15.soft.bus');
  if (option.mode === 'taxi') return option.id.includes('coupon') ? t('transportPages.r15.soft.coupon') : t('transportPages.r15.soft.taxi');
  if (option.mode === 'e-hailing') return t('transportPages.r15.soft.ehailing');
  if (option.mode === 'car-rental') return t('transportPages.r15.soft.carRental');
  return t('transportPages.r15.soft.other');
}

export interface OptionRowProps {
  option: TransportOption;
  info: FareInfo;
  context: TransportContext;
  t: Translator;
  lang: Lang;
  /** The option does not list the chosen place: its second line says where it does go. */
  unlistedFor?: string;
  /** A title of its own ("Inside Terminal 1: Aerotrain"). */
  title?: string;
  /** The place the list is shown for: the second line drops "to {place}", which the controls already say. */
  shownFor?: string;
}

/**
 * One option as a row that opens (`<details>`, so it works without JavaScript and find-in-page
 * opens it): icon, name and its second line, journey time, fare (or who sets it), the record's
 * provenance tag, and a chevron. Opened: what the option is, where it goes, how often, hours, where
 * to board, payment, step-free access and the ticket or operator site. The row's id is the record's
 * (`transport-{id}`), the anchor search results and legacy redirects land on.
 */
export function OptionRow({ option, info, context, t, lang, unlistedFor, title, shownFor }: OptionRowProps) {
  const [name, fullDetail] = splitName(pick(option.name, lang));
  const detail = withoutPlace(fullDetail, shownFor);
  const minutes = info.doorToDoor ? undefined : info.shown?.durationMinutes;
  const fare = info.doorToDoor ? undefined : info.shown?.fare;
  const places = listedPlaces(option, lang);
  const sub = unlistedFor
    ? places.length > 0
      ? t('transportPages.r15.goesTo', { places: formatList(places, lang) })
      : t('transportPages.planner.noPlaces')
    : (detail ?? [pick(TRANSPORT_MODE_LABELS[option.mode], lang), option.operator].filter(Boolean).join(' · '));
  const official = officialSourceUrl(option.sources, context.sources);
  const tickets = ticketChannel(option, context.sources);
  const note = info.doorToDoor ? undefined : (info.shown?.note ?? info.place?.periods[0]?.destination.note);
  const fareText = fare ? (fare.amount === 0 ? t('transportPages.fare.free') : formatCurrency(fare, lang, { alwaysShowSen: !Number.isInteger(fare.amount) })) : undefined;

  return (
    <li>
      <details id={`transport-${option.id}`} className="sec-row-details" data-row="">
        <summary className="sec-row">
          <span className="sec-row-icon">
            <Icon name={option.mode} size="md" />
          </span>
          <span className="sec-row-name">
            <span className="sec-row-title">{title ?? name}</span>
            {sub ? <span className="sec-row-sub">{title ? (detail ?? sub) : sub}</span> : null}
          </span>
          <span className="sec-row-time tabular">{minutes !== undefined ? formatDuration(minutes, lang) : null}</span>
          {fareText ? (
            <span className="sec-row-fare tabular">{fareText}</span>
          ) : title ? (
            <span className="sec-row-fare" data-soft="" />
          ) : (
            <span className="sec-row-fare" data-soft="">
              {unlistedFor ? t('transportPages.r15.noPlace', { place: unlistedFor }) : softFare(option, t)}
            </span>
          )}
          {/* The tag opens with the row (P5: details and estimates open on a tap; BU-6b, I4: a
              first screen shows at most 3 tags, and the answer card above already carries one). The
              empty cell keeps the desktop columns. */}
          <span className="sec-row-tag" />
          <Icon name="chevron-down" strokeWidth={2} className="sec-row-chev size-[1.125rem]" />
        </summary>
        <div className="sec-row-body">
          <p data-row-tag="">
            <ProvenanceTag provenance={option.provenance} length="short" />
          </p>
          {option.description ? <p className="type-body-sm max-w-reading text-ink-2">{pick(option.description, lang)}</p> : null}
          <dl className="sec-facts">
            {places.length > 0 && !isDoorToDoor(option) ? <Fact label={t('transportPages.r15.details.route')}>{formatList(places, lang)}</Fact> : null}
            {option.frequency !== undefined || option.frequencyMinutes !== undefined ? (
              <Fact label={t('transportPages.r15.details.frequency')}>
                <FrequencyValue option={option} />
              </Fact>
            ) : null}
            {option.hours ? (
              <Fact label={t('transportPages.r15.details.hours')}>
                <HoursValue hours={option.hours} />
              </Fact>
            ) : null}
            {option.payment?.length ? (
              <Fact label={t('transportPages.r15.details.payment')}>
                <PaymentValue option={option} />
              </Fact>
            ) : null}
            {option.accessibility ? (
              <Fact label={t('transportPages.r15.details.accessibility')}>
                <AccessValue option={option} />
              </Fact>
            ) : null}
            {option.boarding.length > 0 ? (
              <Fact label={t('transportPages.r15.details.boarding')} wide>
                <BoardingList option={option} context={context} />
              </Fact>
            ) : null}
            {note ? (
              <Fact label={t('transportPages.r15.details.note')} wide>
                {pick(note, lang)}
              </Fact>
            ) : null}
          </dl>
          {tickets || (official && official !== tickets) ? (
            <p className="flex flex-wrap gap-x-5 gap-y-1">
              {option.bookingUrl ? (
                <ExternalLink href={option.bookingUrl} variant="action" className="type-body-sm" data-handoff="transport-ticket">
                  {t('transportPages.planner.bookOnline')}
                </ExternalLink>
              ) : tickets ? (
                <ExternalLink href={tickets} variant="action" className="type-body-sm" data-handoff={`${option.mode}-tickets`}>
                  {t('transportPages.planner.tickets')}
                </ExternalLink>
              ) : null}
              {official && official !== tickets ? (
                <ExternalLink href={official} variant="action" className="type-body-sm">
                  {t('common.actions.openOfficialSite')}
                </ExternalLink>
              ) : null}
            </p>
          ) : null}
        </div>
      </details>
    </li>
  );
}

function Fact({ label, children, wide = false }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? 'sec-fact sec-fact-wide' : 'sec-fact'}>
      <dt className="type-body-sm font-semibold text-ink">{label}</dt>
      <dd className="type-body-sm mt-0.5 text-ink-2">{children}</dd>
    </div>
  );
}

/**
 * Round 15 (spec 3.8 Transport block 7): the rows of "Between the terminals" (train, shuttle) and
 * the one row inside a terminal (the Aerotrain), in the same row form as the options. `titles`
 * gives a row its own title ("Inside Terminal 1: Aerotrain"), built on the server.
 */
export function TransferRows({ options, context, titles = {} }: { options: TransportOption[]; context: TransportContext; titles?: Readonly<Record<string, string>> }) {
  const t = useT();
  const lang = useLang();
  const now = useNow(60_000);
  const day = now === null ? null : dateKey(now, context.timezone);
  return (
    <ul className="sec-list">
      {options.map((option) => (
        <OptionRow key={option.id} option={option} info={fareInfo(option, undefined, day)} context={context} t={t} lang={lang} title={titles[option.id]} />
      ))}
    </ul>
  );
}
