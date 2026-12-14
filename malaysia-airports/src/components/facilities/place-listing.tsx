import type { Lang } from '@/content/types';
import { formatAsOf } from '@/content/values';
import { getT } from '@/lib/i18n';
import { LocaleLink } from '@/components/common/locale-link';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { Icon } from '@/components/ui/icon';
import type { PlaceGroupView, PlaceRow } from './facility-places.server';
import { Reveal } from '@/lib/motion';

export interface PlaceListingProps {
  lang: Lang;
  id: string;
  title: string;
  lead: string;
  groups: readonly PlaceGroupView[];
  /** When the plans read the listing (`YYYY-MM-DD`). */
  asOf?: string;
  /** Open every group (a short list, such as the lounges). */
  open?: boolean;
}

/**
 * Round 13 ("Places"): what Malaysia Airports' listing and facilities pages publish, read from the
 * place model, as one group per kind with its count. Server-rendered `<details>`: compact on a phone
 * (a row per kind until opened), complete without JavaScript, and no client code.
 */
export function PlaceListing({ lang, id, title, lead, groups, asOf, open = false }: PlaceListingProps) {
  const t = getT(lang);
  const total = groups.reduce((sum, group) => sum + group.rows.length, 0);
  if (total === 0) return null;
  return (
    <section aria-labelledby={id} data-place-listing="" className="min-w-0">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 id={id} className="type-title-lg text-ink">
          {title}
        </h2>
        <span className="type-data-sm text-ink-3">{total}</span>
      </div>
      <p className="type-body mt-2 max-w-reading text-ink-2">{lead}</p>
      <p className="type-caption mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-2">
        <ProvenanceTag provenance="official" length="short" />
        <span>{asOf ? t('mapPages.places.sourceDated', { date: formatAsOf(asOf, lang) }) : t('mapPages.places.source')}</span>
      </p>
      <Reveal stagger className="mt-5 divide-y divide-line rounded-2xl border border-line bg-surface shadow-xs">
        {groups.map((group) => (
          <details key={group.kind} open={open} data-place-kind={group.kind} className="group/place min-w-0">
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 py-3 focus-visible:focus-ring sm:px-5 [&::-webkit-details-marker]:hidden">
              <span className="type-title-sm min-w-0 flex-1 text-ink">{group.label}</span>
              <span className="type-data-sm text-ink-2">{group.rows.length}</span>
              <Icon name="chevron-down" size="sm" className="shrink-0 text-ink-2 transition-transform duration-fast group-open/place:rotate-180" />
            </summary>
            {/* A link to an element inside a closed <details> opens it (the quick finds use `#places-<kind>`). */}
            {/* Round 14 (spec 4.4 grid 9): every place of a group the same size. */}
            <ul id={`places-${group.kind}`} data-proportion="place-list" className="grid-uniform gap-3 px-4 pb-4 sm:grid-cols-2 sm:px-5 xl:grid-cols-3">
              {group.rows.map((row) => (
                <Row key={row.id} row={row} lang={lang} />
              ))}
            </ul>
          </details>
        ))}
      </Reveal>
    </section>
  );
}

/**
 * One published place (round 14, spec 4.4 grid 9): its name is listing data and clamps to two lines
 * (`clamp-2`, `data-clamp="listing"`): the floor plan, the link's target, shows it in full and the
 * link's accessible name carries the whole name. Terminal, level and side and the hours are never
 * clamped and keep their reserved lines, "Hours not published" included; the location, never
 * clamped either, follows them.
 */
function Row({ row, lang }: { row: PlaceRow; lang: Lang }) {
  const t = getT(lang);
  const hours = row.hours
    ? row.hours.kind === '24h'
      ? t('common.labels.open24Hours')
      : row.hours.kind === 'daily'
        ? t('commercePages.hoursDaily', { open: row.hours.open, close: row.hours.close })
        : row.hours.text[lang] ?? row.hours.text.en
    : t('commercePages.card.hoursNotPublished');
  // The verbatim string, unless the location already quotes it ("As published: CIP 21").
  const listedAs = row.asPublished && !row.location.includes(row.asPublished) ? row.asPublished : undefined;
  // Round 13: lean markup (each row is in the HTML and in the RSC payload): no icons, short classes.
  return (
    <li id={`place-${row.id}`} className="card-uniform min-w-0 rounded-xl border border-line bg-page-subtle p-3.5 type-body-sm text-ink-2">
      <p data-clamp="listing" className="type-body clamp-2 font-semibold text-ink">
        {row.name}
      </p>
      <p className="type-caption slot-3 min-[24rem]:slot-2">
        {[row.terminal, row.level, row.side ? t(`commercePages.card.zone.${row.side}`) : undefined].filter(Boolean).join(' · ')}
      </p>
      <p className={`type-body-sm mt-1 ${PLACE_SLOTS.hours} ${row.hours ? 'text-ink' : ''}`}>{hours}</p>
      {/* The card's one free-length text comes last, so its length moves nothing above it and the
          links stay at the foot (`mt-auto`); the grid keeps every card of the group the same size. */}
      <p className="type-body-sm mt-1 text-ink">
        {row.location}
        {listedAs ? (
          <span className="type-caption block text-ink-2">
            {t('commercePages.card.published.listedAs')} “<span lang="en">{listedAs}</span>”
          </span>
        ) : null}
      </p>
      <p className="type-body-sm mt-auto flex flex-wrap gap-x-4 pt-1">
        <LocaleLink href={row.mapHref} className="link-action inline-flex min-h-6 items-center">
          {t(row.drawn ? 'commercePages.card.published.showOnPlan' : 'mapPages.places.planList')}
          <span className="sr-only"> ({row.name})</span>
        </LocaleLink>
        {row.alsoId ? (
          <a href={`#${row.alsoId}`} className="link-action inline-flex min-h-6 items-center">
            {t('mapPages.places.alsoAbove')}
            <span className="sr-only"> ({row.name})</span>
          </a>
        ) : null}
      </p>
    </li>
  );
}

/** Reservations in lines (spec 4.2), measured in English and Malay at 320, 390 and 1440 px (fix log, A6). */
const PLACE_SLOTS = { hours: 'slot-1' };
