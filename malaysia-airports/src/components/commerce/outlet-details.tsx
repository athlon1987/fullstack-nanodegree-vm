import type { ReactNode } from 'react';
import type { Source } from '@/content/types';
import type { Translator } from '@/lib/i18n';
import { locationNamesLevel } from '@/lib/format';
import { cn } from '@/lib/cn';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { NotPublished } from '@/components/common/not-published';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { SourceNote } from '@/components/common/source-note';
import { Icon } from '@/components/ui/icon';
import type { OutletView } from './commerce-view';
import { AsOfText, HoursText } from './fact-rows';

/*
 * The body of an outlet page (round 14, spec 6.5): the fact list and the sources. Server
 * Components (the page passes its translator); the few interactive or clock-reading leaves inside
 * (`NotPublished`, `HoursText`, `SourceNote`) are Client Components of their own.
 */

interface Fact {
  key: 'where' | 'level' | 'hours' | 'halal' | 'price' | 'side';
  label: string;
  /** Undefined when the sources do not publish it: the row says "Not published". */
  value?: ReactNode;
}

export interface OutletFactsProps {
  outlet: OutletView;
  t: Translator;
  /** Locale-free link to the airport's terminal map, for a place the floor plan does not draw yet. */
  mapPageHref?: string;
  className?: string;
}

/**
 * Where, Level, Hours, Halal, Price and Side of security, always in that order and always all six
 * (spec 6.5): a missing fact says "Not published" in its own row, so every outlet page reads the
 * same and a reader learns where to look. One `dl`, one row per fact, a hairline between rows,
 * the label in `ink-2` and the value in `ink` at the same size. Values are never clamped: a long
 * location note wraps and its row grows.
 *
 * The level is not "Not published" when the location note names the floor itself ("Level 5
 * departure hall"): the row then points to the location (review six).
 */
export function OutletFacts({ outlet, t, mapPageHref, className }: OutletFactsProps) {
  const facts: Fact[] = [
    { key: 'where', label: t('commercePages.outlet.where'), value: <OutletWhere outlet={outlet} t={t} mapPageHref={mapPageHref} /> },
    {
      key: 'level',
      label: t('commercePages.outlet.level'),
      value: outlet.levelName ?? (locationNamesLevel(outlet.locationNote) ? <span className="text-ink-2">{t('commercePages.outlet.levelInWhere')}</span> : undefined),
    },
    { key: 'hours', label: t('commercePages.outlet.hours'), value: outlet.hours ? <HoursText hours={outlet.hours} /> : undefined },
    {
      key: 'halal',
      label: t('commercePages.outlet.halal'),
      value: outlet.halal ? (
        <span className="inline-flex items-center gap-1.5">
          <Icon name={outlet.halal === 'non-halal' ? 'info' : 'badge-check'} size="sm" className="shrink-0" />
          {t(`commercePages.card.halal.${outlet.halal}`)}
        </span>
      ) : undefined,
    },
    { key: 'price', label: t('commercePages.outlet.price'), value: outlet.priceBand ? t(`commercePages.filters.band${outlet.priceBand}`) : undefined },
    { key: 'side', label: t('commercePages.outlet.side'), value: outlet.zone !== 'unknown' ? t(`commercePages.card.zone.${outlet.zone}`) : undefined },
  ];
  return (
    <dl data-outlet-facts="" className={cn('border-t border-line', className)}>
      {facts.map((fact) => (
        <div
          key={fact.key}
          data-fact={fact.key}
          className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] items-baseline gap-x-5 border-b border-line py-4 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] sm:gap-x-8"
        >
          <dt className="type-body text-ink-2">{fact.label}</dt>
          <dd className="type-body min-w-0 break-words text-ink">{fact.value ?? <NotPublished />}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A lot code ("SAT-M-A17", "CPBB-2-L01"): capitals and digits joined by hyphens. */
const LOT_CODE = /([A-Z0-9]+(?:-[A-Z0-9]+)+)/;

/** Text with its lot codes kept on one line: a hyphen is a line-break opportunity, and "SAT-" / "M-A17" reads as two codes. */
function keepCodes(text: string): ReactNode {
  return text.split(LOT_CODE).map((part, index) => (index % 2 === 1 ? <span key={index} className="whitespace-nowrap">{part}</span> : part));
}

/** The location in words, the listing's own wording when the floor plan draws it, or a pointer to the plan. */
export function OutletWhere({ outlet, t, mapPageHref }: { outlet: OutletView; t: Translator; mapPageHref?: string }) {
  return (
    <>
      {outlet.locationNote ? <span className="block">{keepCodes(outlet.locationNote)}</span> : <NotPublished />}
      {/* Round 12, part 2: the location's source, Malaysia Airports' listing, as the floor plan has it. */}
      {outlet.published ? (
        <span className="type-body-sm mt-2 flex flex-col gap-1 text-ink-2">
          {outlet.published.other ? <span>{t('commercePages.card.published.other', { note: outlet.published.other })}</span> : null}
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <ProvenanceTag provenance="official" length="short" />
            <span className="min-w-0">
              {t('commercePages.card.published.source')}
              {' · '}
              {t('commercePages.card.published.listedAs')} “<span lang="en">{keepCodes(outlet.published.asPublished)}</span>”
            </span>
          </span>
        </span>
      ) : null}
      {!outlet.mapHref ? (
        <span className="type-body-sm mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-ink-2">
          <span className="inline-flex items-center gap-1.5">
            <Icon name="circle-dashed" size="sm" className="shrink-0" />
            {t('commercePages.outlet.notOnMap')}
          </span>
          {mapPageHref ? (
            <LocaleLink href={mapPageHref} className="link-action">
              {t('commercePages.outlet.openMap')}
            </LocaleLink>
          ) : null}
        </span>
      ) : null}
    </>
  );
}

export interface OutletSourcesProps {
  outlet: OutletView;
  sources: Source[];
  /** Official page to check hours and location: the directory for its type, or the airport page. */
  officialUrl: string;
  t: Translator;
  className?: string;
}

/** Who says so (as before round 14): the provenance, the sources behind the page, and where to check. */
export function OutletSources({ outlet, sources, officialUrl, t, className }: OutletSourcesProps) {
  return (
    <aside aria-labelledby="outlet-sources-title" className={cn('flex min-w-0 flex-col gap-4', className)}>
      <div className="rounded-3xl border border-line bg-surface p-5 shadow-md sm:p-6">
        <h2 id="outlet-sources-title" className="type-title-md text-ink">
          {t('commercePages.outlet.sourcesTitle')}
        </h2>
        <div className="mt-3 flex flex-col gap-2">
          <ProvenanceTag provenance={outlet.provenance} className="self-start" />
          <p className="type-body-sm text-ink-2">{outlet.provenance === 'official' ? t('commercePages.outlet.provenanceOfficial') : t('commercePages.outlet.provenanceEstimated')}</p>
        </div>
        <SourceNote sources={sources} defaultOpen className="mt-3" />
        {outlet.asOf ? <AsOfText value={outlet.asOf} /> : null}
      </div>
      <div className="rounded-2xl bg-page-subtle p-5">
        <p className="type-body-sm text-ink-2">{t('commercePages.outlet.checkOfficial')}</p>
        <ExternalLink href={officialUrl} variant="action" className="type-body-sm mt-2">
          {t('commercePages.partial.officialTitle')}
        </ExternalLink>
      </div>
    </aside>
  );
}
