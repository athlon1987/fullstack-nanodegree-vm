import { cn } from '@/lib/cn';
import type { Translator } from '@/lib/i18n';
import type { FactView } from './corporate-data.server';
import { FactMeta } from './fact-meta';

export interface FactListProps {
  facts: readonly FactView[];
  t: Translator;
  /**
   * `figures`: big tabular numbers in a grid (key figures).
   * `grid`: label over value in a grid.
   * `rows`: label beside value, one fact per row (ownership, agreements).
   */
  layout?: 'figures' | 'grid' | 'rows';
  className?: string;
}

/** Reservations of a fact card, in lines (spec 4.2), measured in English and Malay at 320, 390 and 1440 px (fix log, A6). */
const SLOTS = { label: 'slot-2', figure: 'slot-2', value: 'slot-4 min-[24rem]:slot-3', note: 'slot-3 lg:slot-4' };

/** Sourced facts as a description list: label, value, note, then provenance, date and sources. */
export function FactList({ facts, t, layout = 'grid', className }: FactListProps) {
  if (layout === 'rows') {
    return (
      <dl className={cn('divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-sm', className)}>
        {facts.map((fact) => (
          <div key={fact.id} className="grid gap-x-10 gap-y-1.5 px-5 py-5 sm:px-7 sm:py-6 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
            <dt className="type-body-sm font-semibold text-ink-2">{fact.label}</dt>
            <dd className="min-w-0">
              <p className="type-body-lg text-ink">{fact.value}</p>
              {fact.note ? <p className="type-body-sm mt-1.5 max-w-reading text-ink-2">{fact.note}</p> : null}
              <FactMeta className="mt-2.5" provenance={fact.provenance} dateLabel={t('corporatePages.common.asOf', { date: fact.asOf })} sources={fact.sources} />
            </dd>
          </div>
        ))}
      </dl>
    );
  }
  const figures = layout === 'figures';
  // Round 14 (spec 4.4 grid 17): every fact the same size: the figure (never clamped), the label and
  // the note in reserved lines (measured in English and Malay at 320, 390 and 1440 px, fix log A6),
  // the provenance and sources at the foot.
  return (
    <dl data-proportion="corporate-facts" className={cn('grid-uniform gap-4 sm:grid-cols-2 lg:gap-5', figures ? 'lg:grid-cols-4' : 'lg:grid-cols-3', className)}>
      {facts.map((fact) => (
        // Redesign stage two: each fact is a card. Round 14 (spec 2.6): a key figure is a `type-display-sm`
        // number with its label under it, and no gold rule between them.
        <div key={fact.id} className="flex min-w-0 flex-col gap-2 rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
          <dt className={cn(figures ? 'type-body-sm text-ink-2' : 'type-caption font-semibold text-ink-2', SLOTS.label)}>{fact.label}</dt>
          <dd className={cn('text-ink', figures ? cn('type-display-sm tabular order-first pb-1', SLOTS.figure) : cn('type-title-md', SLOTS.value))}>{fact.value}</dd>
          <dd className={cn('type-body-sm text-ink-2', SLOTS.note)}>{fact.note}</dd>
          <dd className="mt-auto pt-1">
            <FactMeta provenance={fact.provenance} dateLabel={t('corporatePages.common.asOf', { date: fact.asOf })} sources={fact.sources} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
