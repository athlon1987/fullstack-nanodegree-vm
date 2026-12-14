import type { ReactNode } from 'react';
import type { Translator } from '@/lib/i18n';
import { LocaleLink } from '@/components/common/locale-link';
import { NotPublished } from '@/components/common/not-published';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { Icon } from '@/components/ui/icon';
import type { OutletView } from './commerce-view';

/*
 * The outlet page's location line (round 14, spec 6.5; round 15 keeps Where and Hours on the page,
 * B4: the six-fact list and the per-page sources went, I2). Server Component (the page passes its
 * translator).
 */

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
