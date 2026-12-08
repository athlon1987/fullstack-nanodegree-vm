'use client';

import { memo, startTransition, useEffect, useState } from 'react';
import { brandIdForName } from '@/content/brand-marks';
import type { Provenance } from '@/content/types';
import { useT } from '@/lib/i18n/client';
import { brandMark, type BrandBox, type MarkImage } from '@/lib/logos/marks';
import { cn } from '@/lib/cn';
import { getTicker } from '@/lib/time-store';
import { LocaleLink } from '@/components/common/locale-link';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { Icon } from '@/components/ui/icon';
import { outletStatus, type HoursView, type OutletView } from './commerce-view';
import { LogoPlate } from './logo-plate';

const MARKS = new Map<string, MarkImage<BrandBox> | undefined>();

/** The brand mark a place shows (by its name, `brand-marks.ts`), looked up once per name. */
export function markForName(name: string): MarkImage<BrandBox> | undefined {
  if (!MARKS.has(name)) MARKS.set(name, brandMark(brandIdForName(name)));
  return MARKS.get(name);
}

/** The first of a place's categories ("Restaurants · Cafes" gives "Restaurants"): the tile names one. */
export function tileCategory(outlet: Pick<OutletView, 'categoryLabel' | 'cuisine'>): string {
  return outlet.cuisine ?? outlet.categoryLabel.split(' · ')[0];
}

export interface OutletTileProps {
  outlet: OutletView;
  /** Both terminals are listed, so the meta line names the place's terminal (spec 6.2). */
  showTerminal: boolean;
  /** The provenance the directory states once ("Official unless marked otherwise"); a tile that differs shows its own tag. */
  defaultProvenance?: Provenance;
}

/**
 * One place in the store directory (round 14, spec 6.2): the 3:2 logo plate (the brand's one-ink
 * mark, or its name in type), then the name (17/600, two lines, clamped: listing data whose full
 * text is on the target and in the link's name), the meta line ("Cafes · T1 · After security", one
 * line, clamped) and the status line (one line, never cut: it carries a time).
 *
 * The whole tile is one link, the name's, stretched over it: a curated outlet opens its page (an
 * arrow at the end of the meta line), a listing place opens the floor plan with its details card
 * (a map pin; the link's name ends "show on floor plan"). The link's name is "{name}, {category},
 * {terminal}". Hover and focus lift the tile 2 px and shadow the plate; a press scales it to 0.98
 * (motion allowed only). Every tile in a grid is the same size: the slots reserve their lines and
 * only the clamped ones can be longer than that.
 *
 * Memoised: the directory re-renders on every filter change, a tile only when its place changes.
 */
export const OutletTile = memo(function OutletTile({ outlet, showTerminal, defaultProvenance }: OutletTileProps) {
  const t = useT();
  const href = outlet.href ?? outlet.mapHref;
  const category = tileCategory(outlet);
  const zone = outlet.zone === 'airside' || outlet.zone === 'landside' || outlet.zone === 'both' ? t(`commercePages.directory.zone.${outlet.zone}`) : undefined;
  const meta = [category, showTerminal ? outlet.terminal : undefined, zone].filter(Boolean).join(' · ');
  const halal = outlet.halal;
  return (
    <div
      data-outlet-tile={outlet.id}
      className="group/tile card-uniform relative transition-[translate,scale] duration-base ease-out motion-ok:hover:-translate-y-0.5 motion-ok:active:scale-[0.98]"
    >
      <LogoPlate
        mark={markForName(outlet.name)}
        box="tile"
        name={outlet.name}
        className="shadow-xs transition-shadow duration-base group-hover/tile:shadow-md group-focus-within/tile:shadow-md"
        corner={
          halal ? (
            <span
              className={cn(
                'type-caption rounded-pill px-2 py-0.5 font-semibold',
                halal === 'non-halal' ? 'bg-fill text-ink' : 'bg-positive-bg text-positive-fg',
                'forced-colors:border forced-colors:border-[CanvasText]',
              )}
            >
              {t(`commercePages.directory.halal.${halal}`)}
            </span>
          ) : undefined
        }
        cornerEnd={outlet.provenance !== defaultProvenance ? <ProvenanceTag provenance={outlet.provenance} length="short" /> : undefined}
      />
      <p data-clamp="listing" className="type-title-sm clamp-2 mt-3 text-ink">
        {href ? (
          <LocaleLink
            href={href}
            data-tile-link=""
            // The visible name first (WCAG 2.5.3), then what the meta line and the icon say. A label rather
            // than read-out-only text: Chromium put a space before the comma of a separate span.
            aria-label={`${outlet.name}, ${category}, ${outlet.terminalLabel}${outlet.href ? '' : `, ${t('commercePages.directory.onPlan')}`}`}
            className="outline-none after:absolute after:-inset-1.5 after:rounded-[1.5rem] after:content-[''] focus-visible:after:focus-ring"
          >
            {outlet.name}
          </LocaleLink>
        ) : (
          outlet.name
        )}
      </p>
      <p aria-hidden="true" className="mt-0.5 flex items-center gap-1.5">
        <span data-clamp="listing" className="type-body-sm clamp-1 min-w-0 flex-1 text-ink-2">
          {meta}
        </span>
        {href ? <Icon name={outlet.href ? 'arrow-right' : 'map-pin'} size="sm" className="shrink-0 text-ink-2" /> : null}
      </p>
      <TileStatus hours={outlet.hours} />
    </div>
  );
});

/** Set once a tile has read the clock: tiles that mount later (after a change) read it at once. */
let clockRead = false;

/**
 * The minute clock for the status lines, delivered in a transition. `useNow`'s
 * `useSyncExternalStore` re-renders all 214 lines in one synchronous task after hydration (their
 * server text has no time); a transition renders them in slices between frames (S-T11). The
 * server HTML and hydration see `null`, like `useNow`.
 */
function useTileClock(): number | null {
  const ticker = getTicker(60_000);
  const [now, setNow] = useState<number | null>(() => (clockRead ? ticker.getSnapshot() : null));
  useEffect(() => {
    const read = () => startTransition(() => setNow(ticker.getSnapshot()));
    const unsubscribe = ticker.subscribe(read);
    clockRead = true;
    read();
    return unsubscribe;
  }, [ticker]);
  return now;
}

/**
 * "Open · until 23:00", "Closed · opens 06:00", "Open 24 hours" or "Hours not published": one line
 * that is never cut (spec 6.2, S-T10). Before the clock is read (the server HTML, hydration) a
 * place with daily hours shows them ("06:00–23:00"), so the line keeps its height when the client
 * fills it in. Re-rendered by the minute on its own, not with the whole directory. The dot is always
 * in the DOM (hidden when there is no state to show), so filling in the time inserts no element.
 */
function TileStatus({ hours }: { hours: HoursView | undefined }) {
  const t = useT();
  const now = useTileClock();
  const status = outletStatus(hours, now);
  const text =
    status.kind === 'open'
      ? t('commercePages.directory.status.open', { time: status.until })
      : status.kind === 'closed'
        ? t('commercePages.directory.status.closed', { time: status.opens })
        : status.kind === 'hours'
          ? t('commercePages.directory.status.hours', { open: status.open, close: status.close })
          : t(`commercePages.directory.status.${status.kind}`);
  const open = status.kind === 'open' || status.kind === 'allDay';
  return (
    <p data-tile-status={status.kind} className={cn('type-body-sm slot-1 mt-0.5 flex items-center gap-1', open || status.kind === 'closed' ? 'text-ink' : 'text-ink-2')}>
      <span
        aria-hidden="true"
        className={cn(
          'size-1.5 shrink-0 rounded-full',
          open ? 'bg-positive-fg forced-colors:bg-[CanvasText]' : status.kind === 'closed' ? 'border-[1.5px] border-ink-3 forced-colors:border-[CanvasText]' : 'hidden',
        )}
      />
      <span className="min-w-0">{text}</span>
    </p>
  );
}
