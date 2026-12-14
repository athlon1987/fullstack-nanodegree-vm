'use client';

import { memo, type CSSProperties, type ReactNode } from 'react';
import type { Provenance } from '@/content/types';
import { cn } from '@/lib/cn';
import { useT } from '@/lib/i18n/client';
import { Reveal } from '@/lib/motion';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import type { OutletView } from './commerce-view';
import { OutletTile } from './outlet-tile';

/**
 * The directory's letter (or terminal, or proximity) groups, shared by the static list
 * (`PlainGroups`, every result) and the gliding one (`directory-glide.tsx`, results of at most
 * `GLIDE_LIMIT` tiles, loaded only then: polish X2).
 */
export interface Group {
  id: string;
  headingId: string;
  title: string;
  items: OutletView[];
  /** Gate proximity groups: a titled section with the "Estimated" tag (round 13). */
  estimated?: boolean;
  /** Round 15 (D-2): the rest of a letter group cut by the first view, continuing without its heading. */
  continued?: boolean;
}

export interface GroupsProps {
  groups: readonly Group[];
  showTerminal: boolean;
  defaultProvenance?: Provenance;
}

/** A tile's list item: focus by Tab lands below the sticky header and jump bar (spec 6.3, WCAG 2.4.11). */
export const TILE_ITEM_CLASS = 'min-w-0 scroll-mt-[calc(var(--spacing-sticky)+3.5rem)]';

/** One group's grid of equal tiles (spec 6.2): 2 columns on phones, 4 to 5 beside the rail. */
// I4 (BU-1, the first view at 390): rows 10 px apart on phones, columns 12.
export const GRID_CLASS = 'relative grid grid-uniform grid-cols-[repeat(auto-fill,minmax(min(var(--size-tile-min),calc(50%-0.375rem)),1fr))] gap-x-3 gap-y-2.5 sm:gap-4';

/** Proximity groups are titled sections (round 13); letter and terminal groups are plain blocks (no 27 region landmarks). */
export function GroupFrame({ group, children }: { group: Group; children: ReactNode }) {
  return group.estimated ? <section aria-labelledby={group.headingId}>{children}</section> : <>{children}</>;
}

export function GroupHeading({ group }: { group: Group }) {
  const t = useT();
  return (
    <h3
      id={group.headingId}
      tabIndex={-1}
      className={cn(
        'mb-3 flex scroll-mt-[calc(var(--spacing-sticky)+3.5rem)] flex-wrap items-baseline gap-x-3 gap-y-1 rounded-md text-ink outline-none focus-visible:focus-ring',
        group.estimated ? 'type-title-md' : 'type-display-sm',
      )}
    >
      {group.title}
      <span className="type-body-sm font-normal text-ink">{t.count('commercePages.directory.groupCount', group.items.length)}</span>
      {group.estimated ? <ProvenanceTag provenance="estimated" length="short" className="ml-auto" /> : null}
    </h3>
  );
}

/**
 * The groups and their tiles as plain elements: the static HTML (every tile, in the document's
 * first bytes: polish X2, so the list is complete without JavaScript and a `#az-m` link finds its
 * heading), and every result too large to glide. No Motion component is mounted, measured or kept
 * for an exit. Memoised, so a change re-renders it only in the deferred render.
 */
export const PlainGroups = memo(function PlainGroups({ groups, showTerminal, defaultProvenance }: GroupsProps) {
  return (
    <div className="flex flex-col gap-8 sm:gap-10">
      {groups.map((group) => (
        // Round 15 verify (L-7, S-T7): `--tiles` sizes the group's placeholder while the browser skips
        // its style and layout off screen (`content-visibility`, r15-b.css).
        <div key={group.id} data-directory-group={group.id} data-continued={group.continued ? '' : undefined} className="relative" style={{ '--tiles': group.items.length } as CSSProperties}>
          <GroupFrame group={group}>
            {group.continued ? null : <GroupHeading group={group} />}
            {/* Integration (round14-a.md, A6 request 2): the proportion spec reads every letter group. */}
            <Reveal as="ul" stagger data-proportion="directory" className={GRID_CLASS}>
              {group.items.map((item) => (
                <li key={item.id} className={TILE_ITEM_CLASS}>
                  <OutletTile outlet={item} showTerminal={showTerminal} defaultProvenance={defaultProvenance} />
                </li>
              ))}
            </Reveal>
          </GroupFrame>
        </div>
      ))}
    </div>
  );
});
