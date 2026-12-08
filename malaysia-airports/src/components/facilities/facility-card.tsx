'use client';

import type { Source } from '@/content/types';
import { useSavedJourney } from '@/lib/hooks';
import { cn } from '@/lib/cn';
import { lede, locationNamesLevel } from '@/lib/format';
import { useT } from '@/lib/i18n/client';
import { NotPublished } from '@/components/common/not-published';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { SourceNote } from '@/components/common/source-note';
import { Icon } from '@/components/ui/icon';
import { IconButton } from '@/components/ui/icon-button';
import { AccessibleValue, AreaValue, AsOf, FactList, HoursValue, sourcesFor } from './facility-values';
import type { FacilityView } from './facility-view';

export interface FacilityCardProps {
  facility: FacilityView;
  sources: Readonly<Record<string, Source>>;
  showTerminal: boolean;
  /** Airport slug: shows a toggle that saves the facility to My journey's saved places. */
  airport?: string;
  /** The list states this provenance once (`ProvenanceDefault`): no tag of its own when it matches (A-14). */
  defaultProvenance?: FacilityView['provenance'];
  /** The section shows the sources once (round 4: always, with what each supports): none on the card (A-14). */
  groupedSources?: boolean;
  /** With `groupedSources`: keep the card's own "As of" date (the section's cards differ). */
  showAsOf?: boolean;
  /** Round 14: the group has hours in words, so every card of its grid reserves their longer slot. */
  longHours?: boolean;
  /** Round 14: the reservation of "Location", the same for every card of the group, by its longest (`whereSlotFor`). */
  whereSlot?: 'short' | 'medium' | 'long';
  /**
   * Round 14 (integration): the footer's two rows, reserved for every card of a group when any card
   * of the group has them (`footerRowsFor`). On phones a group shows its first card and keeps the
   * rest behind "Show N more" in a grid of their own; without the reservation a card with a map
   * link (a 44 px row) and one without stood 24 px apart across the two grids (fix log A6).
   */
  footerRows?: { actions: boolean; meta: boolean };
}

/** The location line of a facility: level (unless the location names it) and the published note. */
export function whereText(facility: FacilityView): string {
  return [facility.levelName && !locationNamesLevel(facility.locationNote) ? facility.levelName : undefined, facility.locationNote].filter(Boolean).join(' · ');
}

/** The "Location" reservation of a group of facilities, from its longest location (measured, fix log A6). */
export function whereSlotFor(items: readonly FacilityView[]): 'short' | 'medium' | 'long' {
  const longest = Math.max(0, ...items.map((item) => whereText(item).length));
  return longest <= 30 ? 'short' : longest <= 60 ? 'medium' : 'long';
}

/**
 * The reservations of a facility card's slots, in lines of each slot's own type (spec 4.2), measured
 * in English and Malay at 320, 390 and 1440 px (fix log, A6). Never clamped: authored copy and
 * essential values (hours) show in full; the reservation is the longest text's line count.
 */
const SLOTS = {
  title: 'slot-5 min-[24rem]:slot-3',
  meta: 'slot-2 min-[24rem]:slot-1',
  lede: 'slot-5 min-[24rem]:slot-4',
  /** Where, by the longest location of the group (`whereSlot`): up to 30 characters, up to 60, longer. */
  where: { short: 'slot-1', medium: 'slot-3 min-[24rem]:slot-2', long: 'slot-4 min-[24rem]:slot-3 lg:slot-4' },
  hours: 'slot-2 min-[24rem]:slot-1',
  /** A group whose hours a source gives in words ("Sources differ: ... 07:00 to 19:00 ...") reserves this instead. */
  hoursLong: 'slot-10 min-[24rem]:slot-8 lg:slot-7',
};

/**
 * One facility, summarised (round 14, spec 4.4 grid 10): name, kind and terminal, the description's
 * first sentence, then where, when and accessibility in fixed slots ("Not published" in its slot when
 * a source does not say), and the map and booking links in the footer. Every card of a group is the
 * same size whatever it publishes. The whole description, who can use it, the area and the operator
 * are in `FacilityDetails`, in the "All details" disclosure below the group.
 */
/** The footer rows a group's cards reserve: links (map, booking) and the meta line (tag, "As of"). */
export function footerRowsFor(items: readonly FacilityView[], options: { defaultProvenance?: FacilityView['provenance']; showAsOf: boolean }): { actions: boolean; meta: boolean } {
  return {
    actions: items.some((item) => Boolean(item.mapHref || item.bookingUrl)),
    meta: items.some((item) => item.provenance !== options.defaultProvenance || (options.showAsOf && Boolean(item.asOf))),
  };
}

export function FacilityCard({ facility, sources, showTerminal, airport, defaultProvenance, groupedSources = false, showAsOf = false, longHours = false, whereSlot = 'long', footerRows }: FacilityCardProps) {
  const t = useT();
  const where = whereText(facility);
  const row = 'grid gap-x-4 gap-y-0.5 py-2 @sm:grid-cols-[7.5rem_minmax(0,1fr)]';
  return (
    <article
      id={facility.id}
      aria-labelledby={`${facility.id}-title`}
      className="@container card-uniform min-w-0 scroll-mt-32 rounded-2xl border border-line bg-surface p-4 shadow-sm target:border-ink target:shadow-lg sm:p-6"
    >
      {/* Round 6 (review-3 9.1 item 8): the title is never narrower than its longest word
          ("ketidakupayaan" broke at 360 px and 125% text); the save button moves under it instead.
          Round 14: no kind mark beside it (the kind is the line under the name, and the group's
          heading), so the name has the card's width. */}
      <div className="flex flex-wrap items-start gap-3">
        <h3 id={`${facility.id}-title`} className={cn('type-title-lg flex-1 basis-0 [overflow-wrap:normal] text-ink', SLOTS.title)}>
          {facility.name}
        </h3>
        {airport ? <SaveFacility airport={airport} facility={facility} /> : null}
      </div>
      <p className={cn('type-body-sm mt-1 text-ink-2', SLOTS.meta)}>
        {facility.categoryLabel}
        {showTerminal ? ` · ${facility.terminalLabel}` : null}
      </p>
      <p className={cn('type-body-sm mt-3 text-ink', SLOTS.lede)}>{lede(facility.description)}</p>

      <dl className="mt-3 divide-y divide-line rounded-xl bg-page-subtle px-4">
        <div className={row}>
          <dt className="type-body-sm text-ink-2">{t('mapPages.details.location')}</dt>
          <dd className={cn('type-body-sm min-w-0 font-medium text-ink', SLOTS.where[whereSlot])}>{where || <NotPublished />}</dd>
        </div>
        <div className={row}>
          <dt className="type-body-sm text-ink-2">{t('mapPages.details.hours')}</dt>
          <dd className={cn('type-body-sm min-w-0 font-medium text-ink', longHours ? SLOTS.hoursLong : SLOTS.hours)}>
            <HoursValue hours={facility.hours} withNote={false} />
          </dd>
        </div>
        <div className={row}>
          <dt className="type-body-sm text-ink-2">{t('mapPages.details.accessibility')}</dt>
          <dd className="type-body-sm slot-2 min-[24rem]:slot-1 min-w-0 font-medium text-ink">
            <AccessibleValue accessible={facility.accessible} />
          </dd>
        </div>
      </dl>

      {/* Below md (where a group's later cards sit behind "Show N more") two rows, each reserved when
          the group has it; from md one wrapped row, as before (the inner rows are `contents`). */}
      <div className="mt-auto flex flex-col gap-y-1 pt-3 sm:pt-4 md:flex-row md:flex-wrap md:items-center md:gap-x-5">
        <div className={cn('flex flex-wrap items-center gap-x-5 gap-y-1 md:contents', footerRows?.actions ? 'max-md:min-h-11' : 'max-md:empty:hidden')}>
          {facility.mapHref ? (
            <LocaleLink
              href={facility.mapHref}
              aria-label={`${t('mapPages.facilities.showOnMap')}: ${facility.name}`}
              className="link-action type-body-sm inline-flex items-center gap-1.5"
            >
              <Icon name="map" size="sm" />
              {t('mapPages.facilities.showOnMap')}
            </LocaleLink>
          ) : null}
          {facility.bookingUrl ? (
            // E-17 (round 4): commercial sites are measured hand-offs with campaign parameters (named like the
            // overview's Fast Track link); official airport pages such as Lost & Found are not.
            <ExternalLink
              href={facility.bookingUrl}
              variant="action"
              className="type-body-sm"
              data-handoff={handoffName(facility)}
            >
              {t('common.actions.openOfficialSite')}
            </ExternalLink>
          ) : null}
        </div>
        <div className={cn('flex flex-wrap items-center gap-x-5 gap-y-1 md:contents', footerRows?.meta ? 'max-md:min-h-8' : 'max-md:empty:hidden')}>
          {/* Round 4 (A-16): a tag only where it differs from the section's, never clipped. */}
          {facility.provenance !== defaultProvenance ? <ProvenanceTag provenance={facility.provenance} className="md:ml-auto" /> : null}
          {groupedSources && showAsOf && facility.asOf ? <AsOf value={facility.asOf} className="py-0" /> : null}
        </div>
      </div>
      {groupedSources ? null : (
        <div className="mt-1 flex flex-wrap items-center gap-x-4">
          <SourceNote sources={sourcesFor(facility.sourceIds, sources)} />
          {facility.asOf ? <AsOf value={facility.asOf} /> : null}
        </div>
      )}
    </article>
  );
}

/**
 * Everything a facility card leaves out (spec 4.2.7): the whole description, who can use it, the
 * area and the operator, each "Not published" where no source says. One entry of a group's "All
 * details" disclosure; a `section`, not an `article`, so the cards stay the group's only articles.
 */
export function FacilityDetails({ facility }: { facility: FacilityView }) {
  const t = useT();
  return (
    <section aria-labelledby={`${facility.id}-details`} data-facility-details={facility.id} className="min-w-0 py-5 first:pt-0 last:pb-0">
      <h3 id={`${facility.id}-details`} className="type-title-sm text-ink">
        {facility.name}
      </h3>
      <p className="type-body-sm mt-2 max-w-reading text-ink-2">{facility.description}</p>
      <FactList
        className="mt-3"
        facts={[
          { label: t('mapPages.details.hours'), value: facility.hours ? <HoursValue hours={facility.hours} /> : undefined },
          { label: t('mapPages.details.access'), value: facility.access },
          { label: t('mapPages.details.area'), value: facility.zone !== 'unknown' ? <AreaValue side={facility.zone} /> : undefined },
          { label: t('mapPages.details.operator'), value: facility.operator },
        ]}
      />
    </section>
  );
}

/** Save the facility to "Saved places" on My journey (this device only), or remove it. */
function SaveFacility({ airport, facility }: { airport: string; facility: FacilityView }) {
  const t = useT();
  const { isPlaceSaved, savePlace, removePlace, hydrated } = useSavedJourney();
  const saved = hydrated && isPlaceSaved('facility', facility.id);
  return (
    <IconButton
      icon={saved ? 'bookmark-check' : 'bookmark'}
      label={`${t('common.actions.save')}: ${facility.name}`}
      pressed={saved}
      disabled={!hydrated}
      className="shrink-0"
      onClick={() =>
        saved
          ? removePlace('facility', facility.id)
          : savePlace({ id: facility.id, type: 'facility', airport, title: facility.name, href: `/${airport}/facilities#${facility.id}` })
      }
    />
  );
}

/** Facilities whose booking link sells something: a measured hand-off (E-17). */
const COMMERCIAL: ReadonlySet<FacilityView['category']> = new Set<FacilityView['category']>(['lounge', 'hotel', 'rest', 'shower']);

function handoffName(facility: FacilityView): string | undefined {
  if (facility.id.endsWith('-fast-track')) return 'fast-track-booking';
  return COMMERCIAL.has(facility.category) ? `${facility.category}-booking` : undefined;
}
