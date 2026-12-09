import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { Lang, Provenance } from '@/content/types';
import { getT } from '@/lib/i18n';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { SourceNote } from '@/components/common/source-note';
import { Icon } from '@/components/ui/icon';
import type { RestView } from './commerce-view.server';
import { AsOfText, HoursText } from './fact-rows';
import { LogoPlate } from './logo-plate';

export interface LoungeCardProps {
  item: RestView;
  lang: Lang;
  showTerminal: boolean;
  headingLevel?: 3 | 4;
  /** The provenance the card's group states once; the card shows its own tag only when it differs. */
  defaultProvenance?: Provenance;
}

/**
 * A lounge, hotel, rest service or shower as a uniform card (round 14, spec 4.4 grid 7 and 6.6):
 * the directory's 3:2 plate (typographic: no lounge has a usable Commons mark; it names the operator
 * when there is one), 8rem wide beside the name (three lines below 1024 px, two from there, clamped:
 * listing data whose full text is in "All details"; two lines at 320 px cut "(Satellite)" off three
 * Golden Lounges) and one meta line (category, side of security, terminal, level), then four facts in
 * reserved slots: where (two lines), hours (one), who may use it (two), price (one; no operator
 * publishes one here). Missing values say so in `ink-2`, never a gap. The links (floor plan,
 * operator, booking) close the card. The description, notes, prose hours and sources are in the
 * group's "All details" below the grid (`LoungeDetails`), so every card in a grid is the same size.
 */
export function LoungeCard({ item, lang, showTerminal, headingLevel = 4, defaultProvenance }: LoungeCardProps) {
  const t = getT(lang);
  const Heading = headingLevel === 3 ? 'h3' : 'h4';
  const zone =
    item.zone === 'airside' || item.zone === 'landside' ? t(`commercePages.directory.zone.${item.zone}`) : item.zone === 'both' ? t('commercePages.directory.zone.both') : undefined;
  const meta = [item.categoryLabel, zone, showTerminal ? item.terminalLabel : undefined, item.levelName].filter(Boolean).join(' · ');
  const hours = item.hours ? item.hours.kind === 'text' ? t('commercePages.lounges.hoursInDetails') : <HoursText hours={{ ...item.hours, note: undefined }} /> : undefined;
  return (
    <article
      id={item.id}
      aria-labelledby={`${item.id}-title`}
      data-lounge-card=""
      data-lounge-side={item.zone}
      className="card-uniform min-w-0 scroll-mt-32 rounded-2xl border border-line bg-surface p-4 shadow-sm target:border-ink target:shadow-lg sm:p-5"
    >
      {/* The plate (3:2, at most 8rem) beside the name: a card-wide 3:2 plate was 520 x 347 px of empty
          ground at 1440. It narrows with the card (30 %, at least 5rem), so at 320 px and 125 % text the
          name and the provenance tag keep their room. */}
      <div className="grid grid-cols-[clamp(5rem,30%,8rem)_minmax(0,1fr)] items-center gap-4">
        <LogoPlate box="tile" size="badge" name={item.operator ?? item.name} className="bg-page" />
        <div className="min-w-0">
          {/* Integration (round 14, spec 4.3): a listing name clamps only where the card's link reaches the
              full name (the floor-plan link's label carries it). A card without that link (Kepler,
              DaySleeper, Travel Club) reserves the same lines and shows its name whole. */}
          {item.mapHref ? (
            <Heading id={`${item.id}-title`} data-clamp="listing" className="type-title-md clamp-3 text-ink lg:clamp-2">
              {item.name}
            </Heading>
          ) : (
            <Heading id={`${item.id}-title`} className="type-title-md slot-3 text-ink lg:slot-2">
              {item.name}
            </Heading>
          )}
          {/* A provenance that differs from the group's leads the meta line, so no card gains a row. */}
          <div className="mt-1 flex min-w-0 items-center gap-2">
            {item.provenance !== defaultProvenance ? <ProvenanceTag provenance={item.provenance} length="short" className="shrink-0" /> : null}
            <p data-clamp="listing" className="type-body-sm clamp-1 min-w-0 text-ink-2">
              {meta}
            </p>
          </div>
        </div>
      </div>
      <dl className="mt-4 flex flex-col gap-3 border-t border-line pt-4">
        {/* Integration (round 14): "where" and "who may use it" reserve three lines below lg. On a phone
            and in the two columns from md, "Contact Pier, International Departures, Level 2, near Gate G"
            and the Malay "access not published" line take three (round14-proportion.spec.ts, P-T3). */}
        <Fact label={t('commercePages.lounges.location')} lines={2} narrowLines={3} missing={t('commercePages.card.locationNotPublished')}>
          {item.locationNote}
        </Fact>
        <Fact label={t('commercePages.lounges.hours')} lines={1} missing={t('commercePages.card.hoursNotPublished')}>
          {hours}
        </Fact>
        <Fact label={t('commercePages.lounges.access')} lines={2} narrowLines={3} missing={t('commercePages.lounges.accessNotPublished')}>
          {item.access}
        </Fact>
        {/* No operator publishes prices here yet (C-11, OOS-04). */}
        <Fact label={t('commercePages.lounges.price')} lines={1} missing={t('common.labels.notPublished')} />
      </dl>
      <div className="mt-auto flex min-h-11 flex-wrap items-center gap-x-5 gap-y-1 pt-3">
        {item.mapHref ? (
          <LocaleLink href={item.mapHref} aria-label={`${t('commercePages.outlet.showOnMap')}: ${item.name}`} className="link-action type-body-sm inline-flex items-center gap-1.5">
            <Icon name="map" size="sm" />
            {t('commercePages.outlet.showOnMap')}
          </LocaleLink>
        ) : null}
        {/* E-17 (round 4): the operator's page is a commercial hand-off too (where lounge access is sold). */}
        {item.operatorUrl ? (
          <ExternalLink href={item.operatorUrl} variant="action" className="type-body-sm" data-handoff="lounge-operator">
            {t('commercePages.lounges.operatorPage')}
          </ExternalLink>
        ) : null}
        {item.bookingUrl ? (
          <ExternalLink href={item.bookingUrl} variant="action" className="type-body-sm" data-handoff="lounge-booking">
            {t('commercePages.lounges.book')}
          </ExternalLink>
        ) : null}
        {!item.mapHref && !item.operatorUrl && !item.bookingUrl ? <span className="type-body-sm text-ink-2">{t('commercePages.outlet.notOnMap')}</span> : null}
      </div>
    </article>
  );
}

/**
 * One fact in a reserved slot of `lines` lines of its own line height (never clamped: spec 4.2);
 * `narrowLines` is the reservation below lg, where a long location needs one more line.
 */
function Fact({ label, lines, narrowLines, missing, children }: { label: string; lines: 1 | 2; narrowLines?: 3; missing: string; children?: ReactNode }) {
  const present = children !== undefined && children !== null && children !== '';
  return (
    <div className="min-w-0">
      <dt className="type-caption text-ink-2">{label}</dt>
      <dd className={cn('type-body-sm mt-0.5', narrowLines ? 'slot-3 lg:slot-2' : lines === 2 ? 'slot-2' : 'slot-1', present ? 'font-medium text-ink' : 'text-ink-2')}>{present ? children : missing}</dd>
    </div>
  );
}

/**
 * "All details" under a group of lounge cards (spec 4.2 item 7: what a summary card leaves out goes
 * to a disclosure below the grid): each place's description, notes, hours as published and sources.
 */
export function LoungeDetails({ items, lang }: { items: readonly RestView[]; lang: Lang }) {
  const t = getT(lang);
  return (
    <details data-lounge-details="" className="group/details mt-6 rounded-2xl border border-line bg-surface">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-3 focus-visible:focus-ring [&::-webkit-details-marker]:hidden">
        <span className="type-body-sm font-semibold text-ink">{t.count('commercePages.lounges.allDetails', items.length)}</span>
        <Icon name="chevron-down" size="sm" className="shrink-0 text-ink-2 transition-transform duration-fast group-open/details:rotate-180" />
      </summary>
      <div className="divide-y divide-line border-t border-line px-5">
        {items.map((item) => (
          <div key={item.id} className="py-5">
            <p className="type-title-sm text-ink">{item.name}</p>
            <p className="type-body mt-1.5 max-w-reading text-ink-2">{item.description}</p>
            <dl className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-[10rem_minmax(0,1fr)]">
              {item.locationNote ? <DetailRow label={t('commercePages.lounges.location')}>{item.locationNote}</DetailRow> : null}
              {item.hours ? (
                <DetailRow label={t('commercePages.lounges.hours')}>
                  <HoursText hours={item.hours} />
                </DetailRow>
              ) : null}
              {item.access ? <DetailRow label={t('commercePages.lounges.access')}>{item.access}</DetailRow> : null}
              {item.operator ? <DetailRow label={t('commercePages.lounges.operator')}>{item.operator}</DetailRow> : null}
            </dl>
            <div className="mt-2 flex flex-wrap items-center gap-x-4">
              <ProvenanceTag provenance={item.provenance} length="short" />
              <SourceNote sources={item.sources} />
              {item.asOf ? <AsOfText value={item.asOf} /> : null}
            </div>
          </div>
        ))}
      </div>
    </details>
  );
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="type-body-sm text-ink-2">{label}</dt>
      <dd className="type-body-sm min-w-0 text-ink">{children}</dd>
    </>
  );
}
