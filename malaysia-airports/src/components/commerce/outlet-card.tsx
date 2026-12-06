'use client';

import { CategoryMedallion, KIND_ICONS } from './category-art';
import type { Source } from '@/content/types';
import { useT } from '@/lib/i18n/client';
import { cn } from '@/lib/cn';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { CardLink } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { Icon } from '@/components/ui/icon';
import { LocaleLink } from '@/components/common/locale-link';
import type { OutletView, ProximityKind } from './commerce-view';
import { OpenStatus } from './open-status';
import { HoursText } from './fact-rows';

// The icons live in a server-safe module, so Server Components read the values (not a client reference).
export { KIND_ICONS };

export interface OutletCardProps {
  outlet: OutletView;
  sources: Readonly<Record<string, Source>>;
  showTerminal: boolean;
  /** Schematic proximity to the passenger's gate, when a gate is set and the list is not grouped by it. */
  proximity?: ProximityKind;
  headingLevel?: 2 | 3;
  /** Round 13: the level's name when the view carries only its id (listing places). */
  levelName?: string;
}

/**
 * One outlet in the directory: what and where, the facts that matter at a glance (side of
 * security, halal status, open now), how sure we are and who says so. The whole card links to
 * the outlet page.
 */
export function OutletCard({ outlet, sources, showTerminal, proximity, headingLevel = 3, levelName = outlet.levelName }: OutletCardProps) {
  const t = useT();
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const cited = outlet.sourceIds.map((id) => sources[id]).filter((source): source is Source => source !== undefined);
  const lead = cited.find((source) => source.kind === 'official' || source.kind === 'operator') ?? cited[0];
  const attribution = lead
    ? cited.length > 1
      ? t('commercePages.card.viaMore', { publisher: lead.publisher, count: cited.length - 1 })
      : t('commercePages.card.via', { publisher: lead.publisher })
    : undefined;

  return (
    <article
      id={outlet.id}
      aria-labelledby={`${outlet.id}-name`}
      className="group/card relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition-[border-color,box-shadow,translate] duration-base hover:border-line-strong hover:shadow-lg motion-ok:hover:-translate-y-0.5 has-[[data-card-link]:focus-visible]:focus-ring"
    >
      {/* Polish (critique-redesign2 item 6): no picture slot (no outlet has a licensed photograph,
          and monogram art read as a missing image); the category's medallion leads the name. */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <CategoryMedallion tone={outlet.kind} icon={KIND_ICONS[outlet.kind]} />
          <div className="min-w-0 flex-1">
            <p className="type-caption text-ink-2">
              {outlet.categoryLabel}
              {showTerminal ? <span className="text-ink-3"> · </span> : null}
              {showTerminal ? outlet.terminalLabel : null}
            </p>
            <Heading id={`${outlet.id}-name`} className="type-title-lg mt-0.5 text-ink">
              {/* Round 13: a listing place has no page of its own; its link is "Show on the floor plan". */}
              {outlet.href ? <CardLink href={outlet.href}>{outlet.name}</CardLink> : outlet.name}
            </Heading>
          </div>
          {outlet.href ? (
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-line text-ink-2 transition-colors duration-fast group-hover/card:border-ink group-hover/card:text-ink"
            >
              <Icon name="arrow-right" size="sm" className="transition-transform duration-fast group-hover/card:translate-x-0.5" />
            </span>
          ) : null}
        </div>

        {outlet.zone === 'airside' || outlet.zone === 'landside' || outlet.zone === 'both' || outlet.halal || outlet.hours ? (
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            {outlet.zone === 'airside' ? <Chip icon="scan-line">{t('commercePages.card.zone.airside')}</Chip> : null}
            {outlet.zone === 'landside' ? <Chip icon="door-open">{t('commercePages.card.zone.landside')}</Chip> : null}
            {outlet.zone === 'both' ? <Chip icon="arrow-left-right">{t('commercePages.card.zone.both')}</Chip> : null}
            {outlet.halal ? (
              <Chip tone={outlet.halal === 'non-halal' ? 'neutral' : 'positive'} icon={outlet.halal === 'non-halal' ? 'info' : 'badge-check'}>
                {t(`commercePages.card.halal.${outlet.halal}`)}
              </Chip>
            ) : null}
            <OpenStatus hours={outlet.hours} />
          </div>
        ) : null}

        <p className={cn('type-body-sm mt-3 flex gap-2', outlet.locationNote ? 'text-ink' : 'text-ink-2')}>
          <Icon name={outlet.locationNote ? 'map-pin' : 'circle-dashed'} size="sm" className="mt-0.5 shrink-0 text-ink-2" />
          <span className="min-w-0">
            {levelName ? <span className="font-medium">{levelName}. </span> : null}
            {outlet.locationNote ?? t('commercePages.card.locationNotPublished')}
          </span>
        </p>
        {/* Round 13: the published hours on every card, or that they are not published (such a
            place never counts as open now). */}
        <p className={cn('type-body-sm mt-1.5 flex gap-2', outlet.hours ? 'text-ink' : 'text-ink-2')}>
          <Icon name={outlet.hours ? 'clock' : 'circle-dashed'} size="sm" className="mt-0.5 shrink-0 text-ink-2" />
          <span className="min-w-0">{outlet.hours ? <HoursText hours={outlet.hours} /> : t('commercePages.card.hoursNotPublished')}</span>
        </p>
        {/* Round 12, part 2 (README observation 16): the location as Malaysia Airports' listing gives
            it, the same record the floor plan draws, labelled Official, and a link to it on the plan
            (above the card's own link). */}
        {outlet.published ? (
          <div className="type-caption mt-1.5 flex flex-col gap-1.5 pl-6 text-ink-2">
            {outlet.published.other ? <p>{t('commercePages.card.published.other', { note: outlet.published.other })}</p> : null}
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {/* Round 13 (design review 5): one Official label per card; the footer carries it when the card is Official. */}
              {outlet.provenance === 'official' ? null : <ProvenanceTag provenance="official" length="short" />}
              <span className="min-w-0">
                {/* Round 13: a listing place's footer already names Malaysia Airports as its source. */}
                {outlet.href ? `${t('commercePages.card.published.source')} · ` : null}
                {t('commercePages.card.published.listedAs')} “
                <span lang="en" data-published-location="">
                  {outlet.published.asPublished}
                </span>
                ”
              </span>
            </p>
            {outlet.mapHref && outlet.href ? (
              <LocaleLink
                href={outlet.mapHref}
                // Named "Show on the floor plan" and described by the outlet's name (the card's heading):
                // the outlet's own link stays the only one named after it.
                aria-describedby={`${outlet.id}-name`}
                className="link-action type-body-sm relative z-[2] inline-flex min-h-6 items-center gap-1.5 self-start"
              >
                <Icon name="map" size="sm" />
                {t('commercePages.card.published.showOnPlan')}
              </LocaleLink>
            ) : null}
          </div>
        ) : null}

        {proximity && proximity !== 'unknown' ? (
          <p className="type-body-sm mt-2 flex gap-2 text-ink">
            <Icon name="navigation" size="sm" className="mt-0.5 shrink-0 text-ink-2" />
            <span className="min-w-0">
              <span className="font-medium">{t(`commercePages.gate.proximity.${proximity}`)}</span>
              <span className="text-ink-2"> · {t('provenance.estimated.short')}</span>
            </span>
          </p>
        ) : null}

        <div aria-hidden="true" className="min-h-4 flex-1" />
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-t border-line pt-3.5">
          <ProvenanceTag provenance={outlet.provenance} length="short" />
          {attribution ? <span className="type-caption min-w-0 text-ink-2">{attribution}</span> : null}
          {/* Round 13: a listing place has no page of its own; its one link opens it on the floor plan. */}
          {outlet.mapHref && !outlet.href ? (
            <LocaleLink
              href={outlet.mapHref}
              aria-describedby={`${outlet.id}-name`}
              className="link-action type-body-sm ml-auto inline-flex min-h-6 items-center gap-1.5"
            >
              <Icon name="map" size="sm" />
              {t('commercePages.card.published.showOnPlan')}
            </LocaleLink>
          ) : null}
        </div>
      </div>
    </article>
  );
}
