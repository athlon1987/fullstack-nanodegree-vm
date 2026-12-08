'use client';

import type { Source } from '@/content/types';
import { cn } from '@/lib/cn';
import { formatCurrency, formatDuration, formatList } from '@/lib/format';
import { useLang, useT } from '@/lib/i18n/client';
import type { ParkingAvailability } from '@/lib/providers';
import { ExternalLink } from '@/components/common/external-link';
import { NotPublished } from '@/components/common/not-published';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { SourceNote } from '@/components/common/source-note';
import { TerminalBadge } from '@/components/common/terminal-badge';
import { Icon } from '@/components/ui/icon';
import { sourcesFor, type NoteView } from '@/components/transport/transport-types';
import { AsOf, Fact } from '@/components/transport/transport-values';
import { AvailabilityValue, baysText, rateBandText, walkText, YesNo } from './car-park-values';
import type { CarParkView } from './parking-types';
import { hostOf } from './host-of';

export interface CarParkCardProps {
  carPark: CarParkView;
  sources: Readonly<Record<string, Source>>;
  timezone: string;
  /** Simulated space: `undefined` hides it, `null` while the clock is read. */
  availability?: ParkingAvailability | null;
  showTerminal: boolean;
  /** Advice for premium car parks, shown as a warning band on them. */
  premiumWarning?: NoteView;
  /** The list states this provenance once (`ProvenanceDefault`): no tag of its own when it matches (A-14). */
  defaultProvenance?: CarParkView['provenance'];
  /** The list gives one source list for all its cards (`SectionSourceList`): no source toggle of its own (round 5, A-14). */
  groupedSources?: boolean;
  /**
   * Round 14 (spec 4.3): the reservation of "Getting to the terminal", the same for every card of the
   * list. `long` when a car park of the list describes the way in a sentence or two (Penang's run to
   * 150 characters, four or five lines on a phone); KLIA's fit two lines.
   */
  walkSlot?: 'short' | 'long';
}

const WALK_SLOT = { short: 'slot-2', long: 'slot-5 min-[24rem]:slot-4' } as const;
/** Longer than this, a list's "Getting to the terminal" reserves `WALK_SLOT.long`. */
export const WALK_SHORT_MAX = 60;

/**
 * One car park, summarised (round 14, spec 4.2 and 4.4 grid 1): name, kind and terminal, then three
 * key facts in fixed slots: simulated space, getting to the terminal and the rate line (the one
 * sentence the price matrix, the concierge and the help FAQ use, round 4 6.1.3, which states the
 * daily maximum wherever a source gives one), and a footer with the official page. Every car park
 * of a grid is the same size whatever it publishes: a missing fact says "Not published" in its slot.
 * The rest (bays, accessible bays, EV charging, payment, features, rate bands and what our sources
 * say) is in `CarParkDetails`, in the "All details" disclosure below the grid.
 */
export function CarParkCard({ carPark, sources, timezone, availability, showTerminal, premiumWarning, defaultProvenance, groupedSources = false, walkSlot = 'short' }: CarParkCardProps) {
  const t = useT();
  const titleId = `car-park-${carPark.id}-title`;
  const premium = carPark.type === 'preferred';
  const walk = walkText(carPark, t);
  const notVerified = carPark.rateStatus !== 'published';
  const booking = carPark.bookingUrl && carPark.bookingUrl !== carPark.officialUrl ? carPark.bookingUrl : undefined;
  const row = 'grid gap-x-6 gap-y-1 py-3 first:pt-0 @md:grid-cols-[minmax(0,10.5rem)_minmax(0,1fr)]';

  return (
    <article
      id={`car-park-${carPark.id}`}
      aria-labelledby={titleId}
      className={cn(
        // Redesign stage two: an elegant card (24 px corners, hairline, soft shadow); the premium car
        // park keeps a faint amber edge (full in high contrast) and its warning above the footer.
        '@container card-uniform min-w-0 scroll-mt-32 overflow-hidden rounded-2xl border bg-surface shadow-sm',
        premium ? 'border-warning-border/50 hc:border-warning-border' : 'border-line',
      )}
    >
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          {/* The same mark on every car park: decoration only, so a phone gives its width to the name. */}
          <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary-ink max-sm:hidden">
            <Icon name="square-parking" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 id={titleId} className="type-title-lg slot-3 sm:slot-2 text-ink">
              {carPark.name}
            </h3>
            <p className="type-body-sm slot-2 sm:slot-1 mt-0.5 flex flex-wrap items-center gap-x-2 text-ink-2">
              {t(`transportPages.parking.types.${carPark.type}`)}
              {showTerminal && carPark.terminal ? <TerminalBadge terminal={carPark.terminal} size="sm" /> : null}
            </p>
          </div>
        </div>

        <dl className="divide-y divide-line border-t border-line pt-4">
          <div className={row}>
            <dt className="type-body-sm text-ink-2">{t('transportPages.availability.simulatedTitle')}</dt>
            {/* A chip, not a line of text: its own fixed height is the reservation. */}
            <dd className="min-h-chip min-w-0">
              <AvailabilityValue availability={availability} />
            </dd>
          </div>
          <div className={row}>
            <dt className="type-body-sm text-ink-2">{t('transportPages.parking.fields.access')}</dt>
            <dd className={cn('type-body-sm min-w-0', WALK_SLOT[walkSlot], walk ? 'text-ink' : 'text-ink-2')}>{walk ?? <NotPublished />}</dd>
          </div>
          <div className={row}>
            <dt className="type-body-sm text-ink-2">{t('transportPages.parking.fields.rates')}</dt>
            <dd className="type-body-sm slot-4 sm:slot-3 flex min-w-0 items-start gap-2">
              {/* One fact, one answer (round 4, 6.1.3): the same sentence as the price table, the concierge and the help FAQ. */}
              <Icon name={notVerified ? 'circle-alert' : 'badge-check'} size="sm" className={cn('mt-0.5 shrink-0', notVerified ? 'text-warning-fg' : 'text-positive-fg')} />
              <span className="font-semibold text-ink" data-rate-line="">
                {carPark.rateLine}
              </span>
            </dd>
          </div>
        </dl>
      </div>

      {premium ? (
        <p className="type-body-sm mt-auto flex items-start gap-2.5 border-t border-warning-border/40 bg-warning-bg px-5 py-3 font-semibold text-warning-fg hc:border-warning-border sm:px-6">
          <Icon name="triangle-alert" size="sm" strokeWidth={2} className="mt-0.5 shrink-0" />
          {premiumWarning?.title ?? t('transportPages.parking.longStayCheck')}
        </p>
      ) : null}
      <div className={cn('flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line px-5 py-2.5 sm:px-6', premium ? null : 'mt-auto')}>
        <ExternalLink href={carPark.officialUrl} variant="action" className="type-body-sm">
          {notVerified ? t('transportPages.calculator.officialLink') : t('transportPages.parking.officialPage')}
        </ExternalLink>
        {booking ? (
          <ExternalLink href={booking} variant="action" className="type-body-sm [overflow-wrap:anywhere]" data-handoff="parking-booking">
            {t('transportPages.parking.bookAction', { host: hostOf(booking) })}
          </ExternalLink>
        ) : null}
        <span className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-1">
          {carPark.provenance !== defaultProvenance ? <ProvenanceTag provenance={carPark.provenance} length="short" /> : null}
          {groupedSources ? null : <SourceNote sources={sourcesFor(carPark.sourceIds, sources)} />}
          {carPark.asOf ? <AsOf value={carPark.asOf} timeZone={timezone} /> : null}
        </span>
      </div>
    </article>
  );
}

/**
 * Everything a car park publishes beyond its card (round 14, spec 4.2.7): bays, getting to the
 * terminal, accessible bays, EV charging, payment, features, then its rates (bands and free period
 * when published, what our sources say when not). One entry of the "All details" disclosure below
 * the cards; not an `article`, so the cards stay the list's only articles.
 */
export function CarParkDetails({ carPark }: { carPark: CarParkView }) {
  const t = useT();
  const lang = useLang();
  const bays = baysText(carPark, lang);
  const walk = walkText(carPark, t);
  const notVerified = carPark.rateStatus !== 'published';
  const missing = [
    bays ? undefined : t('transportPages.parking.missingNames.bays'),
    walk ? undefined : t('transportPages.parking.missingNames.access'),
    carPark.accessibleBays === undefined ? t('transportPages.parking.missingNames.accessibleBays') : undefined,
    carPark.evCharging === undefined ? t('transportPages.parking.missingNames.ev') : undefined,
    carPark.payment?.length ? undefined : t('transportPages.parking.missingNames.payment'),
  ].filter((item): item is string => item !== undefined);
  const titleId = `car-park-details-${carPark.id}`;

  return (
    <section aria-labelledby={titleId} data-car-park-details={carPark.id} className="@container min-w-0 py-5 first:pt-0 last:pb-0">
      <h3 id={titleId} className="type-title-sm text-ink">
        {carPark.name}
      </h3>
      <dl className="mt-3 grid grid-cols-1 gap-x-8 gap-y-4 @md:grid-cols-2 @4xl:grid-cols-3">
        {bays ? (
          <Fact label={t('transportPages.parking.fields.bays')}>
            <span className="type-data-md text-ink">{bays}</span>
          </Fact>
        ) : null}
        {walk ? (
          <Fact label={t('transportPages.parking.fields.access')}>
            <span className="type-body-sm text-ink">{walk}</span>
          </Fact>
        ) : null}
        {carPark.accessibleBays !== undefined ? (
          <Fact label={t('transportPages.parking.fields.accessibleBays')}>
            <YesNo value={carPark.accessibleBays} icon="accessibility" />
          </Fact>
        ) : null}
        {carPark.evCharging !== undefined ? (
          <Fact label={t('transportPages.parking.fields.ev')}>
            <YesNo value={carPark.evCharging} icon="plug-zap" />
          </Fact>
        ) : null}
        {carPark.payment?.length ? (
          <Fact label={t('transportPages.parking.fields.payment')}>
            <span className="type-body-sm text-ink">{formatList(carPark.payment, lang)}</span>
          </Fact>
        ) : null}
        {carPark.features.length > 0 ? (
          <Fact label={t('transportPages.parking.fields.features')}>
            <ul className="flex flex-col gap-1">
              {carPark.features.map((feature) => (
                <li key={feature} className="type-body-sm flex items-start gap-2 text-ink">
                  <Icon name="check" size="sm" className="mt-0.5 shrink-0 text-ink-2" />
                  {feature}
                </li>
              ))}
            </ul>
          </Fact>
        ) : null}
        {carPark.dailyMax !== undefined && !notVerified ? (
          <Fact label={t('transportPages.parking.fields.dailyMax')}>
            <span className="type-data-md text-ink">{formatCurrency(carPark.dailyMax, lang)}</span>
          </Fact>
        ) : null}
        {!notVerified && carPark.rates.length > 0 ? (
          <Fact label={t('transportPages.parking.fields.rates')}>
            <ul className="flex flex-col gap-1">
              {carPark.rates.map((band) => (
                <li key={`${band.fromMinute}-${band.kind}`} className="type-body-sm text-ink">
                  {rateBandText(band, lang, t)}
                </li>
              ))}
            </ul>
            {carPark.graceMinutes ? (
              <p className="type-body-sm mt-1 text-ink-2">
                {t('transportPages.parking.fields.grace')}: {formatDuration(carPark.graceMinutes, lang)}
              </p>
            ) : null}
          </Fact>
        ) : null}
        {carPark.description ? (
          <Fact label={t('transportPages.parking.fields.whatSourcesSay')} className="@md:col-span-2 @4xl:col-span-3">
            <p className="type-body-sm max-w-reading text-ink-2">{carPark.description}</p>
          </Fact>
        ) : null}
      </dl>
      {missing.length > 0 ? <NotPublished className="mt-3" label={t('transportPages.fields.missing', { facts: formatList(missing, lang) })} /> : null}
    </section>
  );
}
