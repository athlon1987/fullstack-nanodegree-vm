'use client';

import { memo, startTransition, useEffect, useState } from 'react';
import type { Provenance } from '@/content/types';
import { useT } from '@/lib/i18n/client';
import { cn } from '@/lib/cn';
import { getTicker } from '@/lib/time-store';
import { LocaleLink } from '@/components/common/locale-link';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { Icon } from '@/components/ui/icon';
import { outletStatus, tileCategory, type HoursView, type OutletView } from './commerce-view';
import { LogoPlate } from './logo-plate';
import { wordmarkParts } from '@/lib/logos/wordmark-parts';

export interface OutletTileProps {
  outlet: OutletView;
  /** Both terminals are listed, so the location line names the place's terminal (spec 6.2). */
  showTerminal: boolean;
  /** The provenance the directory states once ("Official unless marked otherwise"); a tile that differs shows its own tag. */
  defaultProvenance?: Provenance;
}

/**
 * One place in the store directory (round 14, spec 6.2; anatomy revised in the polish step F1): the
 * 3:2 plate carries the place's identity (the brand's one-ink mark, or its name set as a wordmark),
 * and three lines under it, each with its own reserved height so every tile has one anatomy and the
 * same size:
 *
 * 1. the category ("Fast food"; a long one wraps inside its two lines, three in tiles narrower than
 *    10.5rem, at 320 and 360 px; never cut),
 * 2. the location ("T2 · After security", the terminal only while both are listed; one line, two at
 *    tile widths where the longest location does not fit, never cut), ending with a map pin (opens
 *    the floor plan) or an arrow (opens the outlet's page),
 * 3. the status ("Open until 23:00": one line, never cut; it carries a time).
 *
 * The name is not repeated under the plate: the plate shows it (or the mark), and the link's name is
 * "{name}, {category}, {terminal}" (+ ", show on floor plan"), with the plate's small line after the
 * name (polish X2: a lot code, "Level 1A, gate J" where the directory lists the name more than once,
 * an outlet's own words under a brand's mark). The link is the plate itself,
 * stretched over the whole tile; hover and focus lift the tile 2 px and shadow the plate; a press
 * scales it to 0.98 (motion allowed only).
 *
 * The reservations follow the tile's own width (a `tile` size container, in rem, so they scale with
 * the text setting) and, for the longer Malay words, the page language (`:lang(ms)`). At 320, 390 and
 * 1440 px the round14-directory spec checks that nothing in them wraps past its reservation or is cut.
 * Polish F2: the rules that only the tile has (its size container and the reservations that follow
 * it, the press, the link's ring 6 px outside the plate, the plate's shadow and the colour mark on
 * hover and focus) are one `dir-tile` utility in globals.css instead of a dozen variant classes.
 *
 * Memoised: the directory re-renders on every filter change, a tile only when its place changes.
 */
export const OutletTile = memo(function OutletTile({ outlet, showTerminal, defaultProvenance }: OutletTileProps) {
  const t = useT();
  const href = outlet.href ?? outlet.mapHref;
  const category = tileCategory(outlet);
  const zone = outlet.zone === 'airside' || outlet.zone === 'landside' || outlet.zone === 'both' ? t(`commercePages.directory.zone.${outlet.zone}`) : undefined;
  const location = [showTerminal ? outlet.terminal : undefined, zone].filter(Boolean).join(' · ') || outlet.terminalLabel;
  // The icon stays with the last word, so it never wraps onto a line of its own.
  const lastSpace = location.lastIndexOf(' ');
  const halal = outlet.halal;
  // The name as listed, then what the plate's small line says (a lot code, where it is, its own
  // words), after a comma rather than in brackets: the plate's text, in order, is in the link's name
  // (WCAG 2.5.3; label-in-name checks drop bracketed text). A line the name already says is not repeated.
  const parts = wordmarkParts(outlet.name);
  const line = outlet.note ?? parts.code;
  const spokenName = line && !parts.mark.toLowerCase().includes(line.toLowerCase()) ? `${parts.mark}, ${line}` : parts.mark;
  const plate = (
    <LogoPlate
      mark={outlet.mark}
      box="tile"
      name={outlet.display ?? outlet.name}
      note={line}
      named={outlet.markNamed}
      wordmark={outlet.wordmark}
      className="shadow-xs transition-shadow duration-base"
    />
  );
  // The halal chip and a provenance tag sit on the plate's corners but outside the link, so the
  // link's visible text is the plate's name alone (WCAG 2.5.3) and they are read as text of their own.
  const corners = (
    <>
      {halal ? (
        <span className="pointer-events-none absolute top-2 left-2 flex">
          <span
            className={cn(
              'type-caption rounded-pill px-2 py-0.5 font-semibold',
              halal === 'non-halal' ? 'bg-fill text-ink' : 'bg-positive-bg text-positive-fg',
              'forced-colors:border forced-colors:border-[CanvasText]',
            )}
          >
            {t(`commercePages.directory.halal.${halal}`)}
          </span>
        </span>
      ) : null}
      {outlet.provenance !== defaultProvenance ? (
        <span className="pointer-events-none absolute top-2 right-2 flex">
          <ProvenanceTag provenance={outlet.provenance} length="short" />
        </span>
      ) : null}
    </>
  );
  return (
    <div
      data-outlet-tile={outlet.id}
      data-tile-name={outlet.name}
      className="dir-tile card-uniform relative duration-base ease-out motion-ok:hover:-translate-y-0.5"
    >
      {href ? (
        <LocaleLink
          href={href}
          data-tile-link=""
          className="block rounded-xl outline-none after:absolute focus-visible:after:focus-ring"
          // The name the plate shows first (WCAG 2.5.3), then what the lines under it and the icon say.
          // A lot code is said as the plate shows it, after a comma rather than in brackets ("Hard
          // Rock Cafe, SAT-M-A16"): label-in-name checks drop bracketed text from the name.
          aria-label={`${spokenName}, ${category}, ${outlet.terminalLabel}${outlet.href ? '' : `, ${t('commercePages.directory.onPlan')}`}`}
        >
          {plate}
        </LocaleLink>
      ) : (
        plate
      )}
      {corners}
      <div aria-hidden="true" className="mt-2.5 mb-0.5 flex flex-col gap-0.5">
        {/* The category hangs from the plate (top of its reservation) and the location sits on the
            status line (bottom of its reservation), so a tile's spare lines are one space between
            the two, never a gap under the plate or above the status, and the location and status
            lines align across a row. */}
        <p data-tile-category="" className="type-body-sm slot-2 font-medium text-ink">
          {category}
        </p>
        {/* Round 15 (BU-6a): in ink, not the secondary colour: 24 tiles of 14 px muted lines made every
            screen of the directory small print. The category's weight keeps the order of the lines. */}
        <p data-tile-location="" className="type-body-sm slot-1 flex flex-col justify-end text-ink">
          <span>
            {href ? (
              <>
                {lastSpace > 0 ? `${location.slice(0, lastSpace)} ` : null}
                <span className="whitespace-nowrap">
                  {lastSpace > 0 ? location.slice(lastSpace + 1) : location}
                  <Icon name={outlet.href ? 'arrow-right' : 'map-pin'} size="xs" className="ms-1 inline-block align-[-0.1875rem]" />
                </span>
              </>
            ) : (
              location
            )}
          </span>
        </p>
      </div>
      {/* The footer line (spec 4.2): `mt-auto` instead of the line's own 2 px margin, which the block above gives. */}
      <StatusLine hours={outlet.hours} className="mt-auto" />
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
 *
 * `size="body"`: the outlet page's line under its `h1` (17 px, the same words and dot).
 */
export function StatusLine({ hours, size = 'sm', className }: { hours: HoursView | undefined; size?: 'sm' | 'body'; className?: string }) {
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
          : // Round 15 (BU-6h, PG-5f): a tile whose hours are not published says nothing rather than
            // "Hours not published" (it names no one to ask); the line keeps its height.
            status.kind === 'none' && size === 'sm'
            ? ''
            : t(`commercePages.directory.status.${status.kind}`);
  const open = status.kind === 'open' || status.kind === 'allDay';
  return (
    <p
      data-tile-status={status.kind}
      className={cn(
        size === 'body' ? 'type-body slot-1 flex items-center gap-1.5' : 'type-body-sm slot-1 mt-0.5 flex items-center gap-1',
        // Round 15 (BU-6a): the tile's line is always in ink; the outlet page keeps the secondary colour for hours it cannot read.
        open || status.kind === 'closed' || size === 'sm' ? 'text-ink' : 'text-ink-2',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          size === 'body' ? 'size-2 shrink-0 rounded-full' : 'size-1.5 shrink-0 rounded-full',
          open ? 'bg-positive-fg forced-colors:bg-[CanvasText]' : status.kind === 'closed' ? 'border-[1.5px] border-ink-3 forced-colors:border-[CanvasText]' : 'hidden',
        )}
      />
      <span className="min-w-0">{text}</span>
    </p>
  );
}
