import type { Lang } from '@/content/types';
import { getT } from '@/lib/i18n';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { ProvenanceLegend } from '@/components/common/provenance-legend';
import { Icon } from '@/components/ui/icon';
import type { OfficialLink } from './commerce-view.server';

export interface PartialNoteProps {
  lang: Lang;
  airportName: string;
  count: number;
  links: readonly OfficialLink[];
  terminalLabels: Readonly<Record<string, string>>;
  /** Round 12, part 2: the airport's floor plans with published shops and restaurants (`floorPlanListings`). */
  floorPlans?: readonly { terminal: string; href: string; count: number }[];
}

/**
 * The honest note at the top of the results: the directory is partial in this prototype, and
 * the official directory is one tap away.
 */
export function PartialNote({ lang, airportName, count, links, terminalLabels, floorPlans = [] }: PartialNoteProps) {
  const t = getT(lang);
  const directory = links.filter((link) => link.key !== 'airportPage');
  const airportPage = links.find((link) => link.key === 'airportPage');
  return (
    <aside aria-labelledby="partial-note-title" className="mb-6 flex gap-4 rounded-xl border border-line-strong bg-page-subtle p-4 sm:p-5">
      <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface text-ink-2 max-xs:hidden">
        <Icon name="circle-dashed" />
      </span>
      <div className="min-w-0">
        <p className="type-eyebrow text-gold-ink">{t('commercePages.partial.eyebrow')}</p>
        <h2 id="partial-note-title" className="type-title-sm mt-1 text-ink">
          {t('commercePages.partial.title')}
        </h2>
        <p className="type-body-sm mt-1.5 max-w-reading text-ink-2">{t('commercePages.partial.body', { count, airport: airportName })}</p>
        {/* Round 12, part 2 (README observation 16): the floor plans list every shop and restaurant in
            Malaysia Airports' own listing; the counts are the plans' own. */}
        {floorPlans.length > 0 ? (
          <div className="mt-3 flex flex-col gap-1">
            <p className="type-caption font-semibold text-ink-2">{t('commercePages.partial.floorPlanTitle')}</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-0">
              {floorPlans.map((plan) => (
                <li key={plan.href}>
                  <LocaleLink href={plan.href} className="link-action type-body-sm inline-flex min-h-6 items-center gap-1.5">
                    <Icon name="map" size="sm" />
                    {t.count('commercePages.partial.floorPlanLink', plan.count, { terminal: plan.terminal })}
                  </LocaleLink>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="mt-3 flex flex-col gap-1">
          <p className="type-caption font-semibold text-ink-2">
            {t('commercePages.partial.officialTitle')}
            {directory[0]?.terminal ? ` · ${terminalLabels[directory[0].terminal] ?? directory[0].terminal}` : null}
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-0">
            {directory.map((link) => (
              <li key={link.key}>
                <ExternalLink href={link.url} variant="action" className="type-body-sm">
                  {t(`commercePages.partial.${link.key as 'dine' | 'shop' | 'services'}`)}
                </ExternalLink>
              </li>
            ))}
            {airportPage ? (
              <li>
                <ExternalLink href={airportPage.url} variant="action" className="type-body-sm">
                  {t('commercePages.partial.airportPage')}
                </ExternalLink>
              </li>
            ) : null}
          </ul>
        </div>
      </div>
    </aside>
  );
}

export interface ListingNoteProps extends Omit<PartialNoteProps, 'airportName' | 'count'> {
  /** Shops and restaurants in Malaysia Airports' listing (curated ones merged included). */
  listed: number;
  /** Curated outlets the listing does not name. */
  curated: number;
  /** When the listing was read, formatted. */
  date: string;
}

/**
 * Round 13 ("Places"): the note at the top of a directory built from Malaysia Airports' own listing:
 * what it holds, when it was read, what it does not publish, and the official directory and plans.
 */
export function ListingNote({ lang, listed, curated, date, links, terminalLabels, floorPlans = [] }: ListingNoteProps) {
  const t = getT(lang);
  const directory = links.filter((link) => link.key !== 'airportPage');
  return (
    <aside aria-labelledby="listing-note-title" data-listing-note="" className="mb-6 flex gap-4 rounded-xl border border-line-strong bg-page-subtle p-4 sm:p-5">
      <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface text-ink-2 max-xs:hidden">
        <Icon name="badge-check" />
      </span>
      <div className="min-w-0">
        <p className="type-eyebrow text-gold-ink">{t('commercePages.listing.eyebrow')}</p>
        <h2 id="listing-note-title" className="type-title-sm mt-1 text-ink">
          {t('commercePages.listing.title')}
        </h2>
        <p className="type-body-sm mt-1.5 max-w-reading text-ink-2">{t('commercePages.listing.body', { listed, curated, date })}</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-0">
          {floorPlans.map((plan) => (
            <li key={plan.href}>
              <LocaleLink href={plan.href} className="link-action type-body-sm inline-flex min-h-6 items-center gap-1.5">
                <Icon name="map" size="sm" />
                {t.count('commercePages.partial.floorPlanLink', plan.count, { terminal: plan.terminal })}
              </LocaleLink>
            </li>
          ))}
          {directory.map((link) => (
            <li key={link.key}>
              <ExternalLink href={link.url} variant="action" className="type-body-sm">
                {t(`commercePages.partial.${link.key as 'dine' | 'shop' | 'services'}`)}
                {link.terminal ? ` · ${terminalLabels[link.terminal] ?? link.terminal}` : null}
              </ExternalLink>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

export interface CoverageProps {
  lang: Lang;
  stats: { total: number; location: number; hours: number; halal: number; price: number };
}

/**
 * How much of each detail the sources publish. It explains why "Open now" and price filters
 * find little, and shows what discovery will do once the official data is connected.
 */
export function Coverage({ lang, stats }: CoverageProps) {
  const t = getT(lang);
  const rows = [
    { key: 'location', value: stats.location },
    { key: 'hours', value: stats.hours },
    { key: 'halal', value: stats.halal },
    { key: 'price', value: stats.price },
  ] as const;
  return (
    <section aria-labelledby="coverage-title" className="mt-16">
      <div className="grid gap-x-10 gap-y-3 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
        <h2 id="coverage-title" className="type-title-lg text-ink">
          {t('commercePages.coverage.title')}
        </h2>
        <p className="type-body max-w-reading text-ink-2">{t('commercePages.coverage.lead')}</p>
      </div>
      <dl className="mt-8 grid gap-px overflow-hidden rounded-xl border border-line-strong bg-line sm:grid-cols-2 lg:grid-cols-5">
        <div className="min-w-0 bg-surface p-5">
          <dt className="type-body-sm text-ink-2">{t('commercePages.coverage.outlets')}</dt>
          <dd className="type-data-xl mt-2 text-ink">{stats.total}</dd>
        </div>
        {rows.map((row) => {
          const share = stats.total > 0 ? Math.round((row.value / stats.total) * 100) : 0;
          return (
            <div key={row.key} className="min-w-0 bg-surface p-5">
              <dt className="type-body-sm text-ink-2">{t(`commercePages.coverage.${row.key}`)}</dt>
              <dd className="mt-2">
                <span className="type-data-md text-ink">{t('commercePages.coverage.of', { count: row.value, total: stats.total })}</span>
                <span aria-hidden="true" className="mt-3 block h-1.5 overflow-hidden rounded-pill bg-line">
                  <span className="block h-full rounded-pill bg-ink" style={{ width: `${share}%` }} />
                </span>
              </dd>
            </div>
          );
        })}
      </dl>
      <div className="mt-10 grid gap-x-10 gap-y-4 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
        <div className="min-w-0">
          <h3 className="type-title-md text-ink">{t('commercePages.howTitle')}</h3>
          <p className="type-body-sm mt-2 text-ink-2">{t('commercePages.howBody')}</p>
        </div>
        <ProvenanceLegend kinds={['official', 'estimated', 'demo']} headingLevel={null} className="max-w-narrow" />
      </div>
    </section>
  );
}
