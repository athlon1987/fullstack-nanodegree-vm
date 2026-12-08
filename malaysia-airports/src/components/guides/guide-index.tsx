'use client';

import { useState } from 'react';
import { useT } from '@/lib/i18n/client';
import { cn } from '@/lib/cn';
import { EmptyState } from '@/components/common/empty-state';
import { SectionHeading } from '@/components/common/section-heading';
import { FilterChip } from '@/components/ui/filter-chip';
import { GuideCard } from './guide-card';
import { SCOPE_ICONS, SCOPE_LABEL_KEYS, START_HERE_GUIDE, type GuideGroupId } from './guide-meta';
import { GUIDE_SCOPES, type GuideScope } from './guide-scopes';
import type { GuideCardView } from './guide-views.server';
import { Reveal } from '@/lib/motion';

export interface GuideIndexProps {
  groups: readonly { id: GuideGroupId; cards: readonly GuideCardView[] }[];
}

const GROUP_TITLE = { before: 'guidePages.hub.groups.before', borders: 'guidePages.hub.groups.borders', care: 'guidePages.hub.groups.care' } as const;
const GROUP_LEAD = { before: 'guidePages.hub.groupLeads.before', borders: 'guidePages.hub.groupLeads.borders', care: 'guidePages.hub.groupLeads.care' } as const;

/**
 * The guide hub: an "applies to" filter over guide cards grouped by stage of the trip. Every card
 * is in the server HTML; without JavaScript the filter simply does nothing.
 */
export function GuideIndex({ groups }: GuideIndexProps) {
  const t = useT();
  const [scope, setScope] = useState<GuideScope | null>(null);
  const visible = groups
    .map((group) => ({ ...group, cards: scope ? group.cards.filter((card) => card.scopes.includes(scope)) : group.cards }))
    .filter((group) => group.cards.length > 0);
  const count = visible.reduce((sum, group) => sum + group.cards.length, 0);

  return (
    <div className="flex flex-col gap-16 sm:gap-20">
      {/* The filter sits on a white pill tray: one row on wide screens, wrapping on phones. */}
      <div className="flex flex-col gap-3 rounded-3xl bg-surface p-3 shadow-sm ring-1 ring-line sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:rounded-pill sm:py-2.5 sm:pr-6 sm:pl-3">
        {/* Polish (critique-redesign2 item 10d): on a phone the chips are one swipeable row (they
            stacked one per row: two never fit side by side in the tray), the scroll inside the tray. */}
        <div
          role="group"
          aria-label={t('guidePages.hub.filterLabel')}
          className="flex flex-wrap items-center gap-2 max-sm:-mx-3 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-3 max-sm:py-0.5 max-sm:[scrollbar-width:none]"
        >
          <span aria-hidden="true" className="type-body-sm mr-1 pl-2 font-medium text-ink-2 max-sm:hidden">
            {t('guidePages.hub.filterLabel')}
          </span>
          <FilterChip pressed={scope === null} onPressedChange={() => setScope(null)}>
            {t('guidePages.hub.filterAll')}
          </FilterChip>
          {GUIDE_SCOPES.map((item) => (
            <FilterChip key={item} icon={SCOPE_ICONS[item]} pressed={scope === item} onPressedChange={(on) => setScope(on ? item : null)}>
              {t(SCOPE_LABEL_KEYS[item])}
            </FilterChip>
          ))}
        </div>
        <p role="status" className="type-body-sm pl-2 font-semibold text-ink sm:pl-0">
          {t.count('guidePages.hub.count', count)}
        </p>
      </div>

      {visible.length === 0 ? <EmptyState title={t('guidePages.hub.noMatch')} /> : null}

      {visible.map((group) => {
        // Round 14 (spec 4.4 grid 15): every guide card on the hub the same size, in every group: no wide
        // feature card, and the same three columns whatever the group's count (a group of two left
        // two 590 px cards with 393 px pictures beside the others' 390 px cards).
        const columns = 'sm:grid-cols-2 lg:grid-cols-3';
        return (
          <section key={group.id} aria-labelledby={`guides-${group.id}`}>
            <SectionHeading id={`guides-${group.id}`} title={t(GROUP_TITLE[group.id])} lead={t(GROUP_LEAD[group.id])} />
            <Reveal as="ul" stagger photo data-proportion="guides-hub" className={cn('grid-uniform gap-5 lg:gap-6', columns)}>
              {group.cards.map((card) => (
                <GuideCard key={card.slug} guide={card} emphasis={card.slug === START_HERE_GUIDE} />
              ))}
            </Reveal>
          </section>
        );
      })}
    </div>
  );
}
