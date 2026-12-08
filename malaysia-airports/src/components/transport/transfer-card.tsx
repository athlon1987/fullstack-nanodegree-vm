import type { ReactNode } from 'react';
import { pick, TRANSPORT_MODE_LABELS } from '@/content/values';
import type { Lang, TransportOption } from '@/content/types';
import { cn } from '@/lib/cn';
import { formatCurrency, formatList } from '@/lib/format';
import type { Translator } from '@/lib/i18n/translate';
import { formatDate, zonedDateTime } from '@/lib/time';
import { ExternalLink } from '@/components/common/external-link';
import { NotPublished } from '@/components/common/not-published';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { TerminalBadge } from '@/components/common/terminal-badge';
import { Chip } from '@/components/ui/chip';
import { Icon } from '@/components/ui/icon';
import { officialSourceUrl, ticketChannel, type TransportContext } from './transport-types';

/*
 * Round 14 (spec 4.4 grids 2 and 6): the ways between terminals, summarised, on the transport and
 * the transit page. Server Components (the page's translator and language come in as props), so the
 * cards add no client code to either page: the transit page had no transport client code to share,
 * and a client version cost it 4.2 KB of first-load JavaScript, over spec 7.3's +6 KB.
 */

export interface TransferCardProps {
  option: TransportOption;
  context: TransportContext;
  t: Translator;
  lang: Lang;
  headingLevel?: 3 | 4;
  /** The list states this provenance once (`ProvenanceDefault`): no tag of its own when it matches (A-14). */
  defaultProvenance?: TransportOption['provenance'];
  /**
   * Reservation of the summary, in lines (spec 4.2: `slot-N` classes, per breakpoint), set by the
   * grid so that the longest summary of that grid fits at every width it is tested at.
   */
  summarySlot?: string;
}

/** The fare of the option's first destination in words: "RM 2", "Free", or nothing when unpublished. */
function fareText(option: TransportOption, lang: Lang, t: Translator): string | undefined {
  const fare = option.destinations.find((destination) => destination.fare)?.fare;
  if (!fare) return undefined;
  return fare.amount === 0 ? t('common.labels.free') : formatCurrency(fare, lang);
}

/** How often it runs: the published words or interval. */
function frequencyText(option: TransportOption, lang: Lang, t: Translator): string | undefined {
  if (option.frequency) return pick(option.frequency, lang);
  if (option.frequencyMinutes !== undefined) return t('transportPages.fare.everyMinutes', { minutes: option.frequencyMinutes });
  return undefined;
}

/** "As of 1 Oct 2026" from a date key in airport time, or the source's own wording. */
function asOfText(value: string, lang: Lang, t: Translator, timeZone: string): string {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? formatDate(zonedDateTime(value, 720, timeZone), lang, 'medium', timeZone) : value;
  return t('freshness.asOf', { date });
}

/**
 * A way between terminals, summarised: who runs it, its name, one sentence, fare and frequency in
 * fixed slots, and the official page in the footer. Its description, the fare's note, hours,
 * boarding points, payment and accessibility are in `TransferDetails`, below the grid.
 */
export function TransferCard({ option, context, t, lang, headingLevel = 3, defaultProvenance, summarySlot = 'slot-2' }: TransferCardProps) {
  const Heading = `h${headingLevel}` as 'h3' | 'h4';
  const titleId = `transport-${option.id}-title`;
  const fare = fareText(option, lang, t);
  const frequency = frequencyText(option, lang, t);
  const official = officialSourceUrl(option.sources, context.sources);
  const tickets = ticketChannel(option, context.sources);
  const summary = option.summary ?? option.description;
  const row = 'grid gap-x-6 gap-y-1 py-3 first:pt-0 last:pb-0 @sm:grid-cols-[minmax(0,8rem)_minmax(0,1fr)]';

  return (
    <article id={`transport-${option.id}`} aria-labelledby={titleId} className="@container card-uniform min-w-0 scroll-mt-32 overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary-ink max-sm:hidden">
            <Icon name={option.mode} />
          </span>
          <div className="min-w-0 flex-1">
            {/* Every card of the grid is a way between terminals, so the line names who runs it. */}
            <p className="type-body-sm slot-1 text-ink-2">{option.operator ?? pick(TRANSPORT_MODE_LABELS[option.mode], lang)}</p>
            <Heading id={titleId} className="type-title-lg slot-3 sm:slot-2 mt-0.5 text-ink">
              {pick(option.name, lang)}
            </Heading>
          </div>
        </div>
        {summary ? <p className={cn('type-body-sm text-ink-2', summarySlot)}>{pick(summary, lang)}</p> : null}
        <dl className="divide-y divide-line border-t border-line pt-3">
          <div className={row}>
            <dt className="type-body-sm text-ink-2">{t('transportPages.fields.fare')}</dt>
            <dd className={cn('type-body-sm slot-1 min-w-0 font-semibold', fare ? 'text-ink' : 'text-ink-2')}>{fare ?? <NotPublished />}</dd>
          </div>
          <div className={row}>
            <dt className="type-body-sm text-ink-2">{t('transportPages.fields.frequency')}</dt>
            <dd className={cn('type-body-sm slot-6 min-[24rem]:slot-5 xl:slot-4 min-w-0', frequency ? 'text-ink' : 'text-ink-2')}>{frequency ?? <NotPublished />}</dd>
          </div>
        </dl>
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line px-5 py-2.5 sm:px-6">
        {tickets ? (
          <ExternalLink href={tickets} variant="action" className="type-body-sm" data-handoff={`${option.mode}-tickets`}>
            {t('transportPages.planner.tickets')}
          </ExternalLink>
        ) : null}
        {official && official !== tickets ? (
          <ExternalLink href={official} variant="action" className="type-body-sm">
            {t('common.actions.openOfficialSite')}
          </ExternalLink>
        ) : null}
        <span className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-1">
          {option.provenance !== defaultProvenance ? <ProvenanceTag provenance={option.provenance} length="short" /> : null}
          {option.asOf ? <span className="type-caption py-2 text-ink-2">{asOfText(option.asOf, lang, t, context.timezone)}</span> : null}
        </span>
      </div>
    </article>
  );
}

/** A labelled fact in the details. */
function Fact({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('min-w-0', className)}>
      <dt className="type-eyebrow text-ink-3">{label}</dt>
      <dd className="type-body-sm mt-1.5 min-w-0 text-ink">{children}</dd>
    </div>
  );
}

/**
 * Everything a transfer publishes beyond its card (spec 4.2.7): the full description, the fare's
 * note, hours, where to board, payment and step-free access, "Not published" where a source does
 * not say. One entry of the "All details" disclosure below the cards; a `section`, not an `article`.
 */
export function TransferDetails({ option, context, t, lang }: { option: TransportOption; context: TransportContext; t: Translator; lang: Lang }) {
  const titleId = `transport-details-${option.id}`;
  const notes = option.destinations.flatMap((destination) => (destination.note ? [pick(destination.note, lang)] : []));
  const hours = option.hours;
  const stepFree = option.accessibility?.stepFree;
  const multi = context.terminals.length > 1;
  return (
    <section aria-labelledby={titleId} data-transfer-details={option.id} className="@container min-w-0 py-5 first:pt-0 last:pb-0">
      <h3 id={titleId} className="type-title-sm text-ink">
        {pick(option.name, lang)}
      </h3>
      {option.description ? <p className="type-body-sm mt-2 max-w-reading text-ink-2">{pick(option.description, lang)}</p> : null}
      <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 @md:grid-cols-2">
        {notes.length > 0 ? <Fact label={t('transportPages.fields.fare')}>{formatList(notes, lang)}</Fact> : null}
        <Fact label={t('transportPages.fields.hours')}>
          {hours ? (
            <>
              {hours.kind === 'text' ? pick(hours.text, lang) : hours.kind === '24h' ? t('transportPages.fare.open24') : `${hours.open}–${hours.close}`}
              {hours.kind !== 'text' && hours.note ? <span className="type-caption mt-0.5 block text-ink-2">{pick(hours.note, lang)}</span> : null}
            </>
          ) : (
            <NotPublished label={t('transportPages.fare.hoursNotPublished')} />
          )}
        </Fact>
        <Fact label={t('transportPages.fields.payment')}>
          {option.payment?.length ? formatList(option.payment.map((method) => pick(method, lang)), lang) : <NotPublished label={t('transportPages.fare.paymentNotPublished')} />}
        </Fact>
        <Fact label={t('transportPages.fields.accessibility')}>
          <span className="flex flex-col items-start gap-1">
            {stepFree === true ? (
              <Chip tone="positive" icon="accessibility">
                {t('transportPages.access.stepFree')}
              </Chip>
            ) : stepFree === false ? (
              <Chip tone="warning" icon="ban">
                {t('transportPages.access.notStepFree')}
              </Chip>
            ) : (
              <Chip tone="neutral" icon="circle-help">
                {t('transportPages.access.unknown')}
              </Chip>
            )}
            {option.accessibility?.note ? <span className="type-caption text-ink-2">{pick(option.accessibility.note, lang)}</span> : null}
          </span>
        </Fact>
        <Fact label={t('transportPages.fields.boarding')} className="@md:col-span-2">
          {option.boarding.length === 0 ? (
            <NotPublished label={t('transportPages.boarding.none')} />
          ) : (
            <ul className="flex flex-col gap-3">
              {option.boarding.map((point, index) => {
                const level = point.level ? (context.terminals.find((item) => item.id === point.terminal)?.levels[point.level] ?? point.level) : undefined;
                return (
                  <li key={`${point.terminal}-${index}`} className="flex min-w-0 items-start gap-2.5">
                    {multi ? <TerminalBadge terminal={point.terminal} size="sm" className="mt-0.5 shrink-0" /> : null}
                    <span className="min-w-0">
                      {level ? <span className="block font-semibold text-ink">{level}</span> : null}
                      <span className="block text-ink-2">{pick(point.note, lang)}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Fact>
      </dl>
    </section>
  );
}
