'use client';

/**
 * Motion for the full flights board (round 14, B4; spec 7.2 item 2, 7.4 and 7.5). Only
 * `flight-board-explorer.tsx` imports this module, so the home and airport previews, search
 * results and My journey, which list the same rows, carry none of it.
 *
 * - `BoardRowItem` is the row's `<li>` (`FlightRow`'s `item`). A row that enters in a batch ("Show
 *   30 more", the next day, a refresh, a new list after a filter) eases in once: appended rows
 *   rise 12 px and fade in, 240 ms, 30 ms apart (the first 8 of the page); a new list fades in,
 *   160 ms, 15 ms apart (its first 12 rows). The choice is made when the row mounts and kept, so
 *   nothing replays: not on refresh, not after the board switches between its wide and stacked
 *   layouts (the same element restyled), not when a route kept by `<Activity>` is shown again. The
 *   first rows (the first screen) do not move, nor does any row under reduced motion or before the
 *   browser has been idle once after hydration (`useBoardMotionReady`; the explorer provides
 *   entries only then). Polish F2: a page added by scrolling does not move either. The sentinel
 *   adds it only while it is wholly below the window, so its rows mount out of view and their rise
 *   could not be seen, while the composited layers of eight rising rows made the frames that add
 *   the page's rows the board's long tasks at 4x CPU (F-T12).
 * - When a refresh changes a row's time, status or gate, the new value fades in from 0.4 to 1 over
 *   200 ms and the row's background flashes the accent at 10 % to nothing over 1.2 s, once. Web
 *   Animations on the row's own cells (no second copy of a value is laid over an ellipsised cell);
 *   both settings of reduced motion skip it.
 * - `UpdatesPill` drops 12 px and fades in (240 ms) when a refresh has changes, and fades out
 *   (160 ms) once they are applied: `AnimatePresence` inside `RouteMotion features="animation"`,
 *   in a chunk of its own (`board-updates-pill.tsx`, polish X1) loaded once the list exists.
 *
 * Polish X1 (M-T9, the board's first-load JavaScript): this module and the explorer import no
 * Motion component. The rows animate with Web Animations (B4, decision 5), so `RouteMotion`
 * (`LazyMotion`, `MotionConfig`), `AnimatePresence` and `m.div` served only the updates pill; they
 * now travel with the pill's own chunk, never in the board's first load. Readiness for the rows is
 * `useBoardMotionReady`: motion allowed in both settings, after the browser's first idle moment
 * (2 s at most), as `RouteMotion` decided it before.
 */
import { Suspense, createContext, lazy, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { DUR, EASE_OUT, LIST_STAGGER, RISE_ROW } from '@/lib/motion/tokens';
import { prefersReducedMotion, useSiteReducedMotion } from '@/lib/motion/use-site-reduced-motion';
import type { FlightRowItemProps } from './flight-row';

/**
 * True once motion may start on the board: neither reduced-motion setting is on, and the browser
 * has been idle once since hydration (at most 2 s later; 200 ms where there is no
 * `requestIdleCallback`). False on the server and during hydration. Called once, by the explorer.
 */
export function useBoardMotionReady(): boolean {
  const reduced = useSiteReducedMotion();
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    if (idle) return;
    if (typeof window.requestIdleCallback === 'function') {
      const handle = window.requestIdleCallback(() => setIdle(true), { timeout: 2000 });
      return () => window.cancelIdleCallback(handle);
    }
    const timer = setTimeout(() => setIdle(true), 200);
    return () => clearTimeout(timer);
  }, [idle]);
  return idle && !reduced;
}

/** The rows of the latest batch and their place in it. */
export interface RowEntries {
  /** `append`: a page added below (or rows a reader's action added); `replace`: a new list after a filter change. */
  kind: 'append' | 'replace';
  order: ReadonlyMap<string, number>;
}

/** Provided by the explorer around the board: which rows ease in when they mount (`null` until motion is ready, and under reduced motion). */
export const RowEntryContext = createContext<RowEntries | null>(null);

/** Rows of a batch that animate: the first 8 of an appended page, the first 12 of a new list (spec 7.4). */
export const APPEND_ANIMATED = 8;
export const REPLACE_ANIMATED = 12;
/** The step between the rows of a new list, in seconds (spec 7.4: 15 ms). */
const REPLACE_STAGGER = 0.015;

/** The entries of a batch, in order, limited to the rows that animate. */
export function rowEntries(kind: RowEntries['kind'], ids: readonly string[]): RowEntries {
  const limit = kind === 'append' ? APPEND_ANIMATED : REPLACE_ANIMATED;
  return { kind, order: new Map(ids.slice(0, limit).map((id, index) => [id, index])) };
}

/**
 * How long the animated rows of an appended batch take to settle, in ms: the last one's delay plus
 * the rise (7 x 30 + 240 = 450 ms for a page). Polish F2 (F-T12): the explorer adds the rows after
 * them only once they have settled, so no frame both starts row layers and lays out new rows (at
 * 4x CPU those frames were the page's long tasks). 0 when nothing in the batch animates.
 */
export function entryHoldMs(entries: RowEntries | null): number {
  if (!entries || entries.kind !== 'append' || entries.order.size === 0) return 0;
  return Math.round(((entries.order.size - 1) * LIST_STAGGER + DUR.base) * 1000);
}

export function BoardRowItem({ flightId, values, className, children, ...data }: FlightRowItemProps) {
  const entries = useContext(RowEntryContext);
  // Decided once, when the row mounts (spec 7.5 rule 6: plays once).
  const [entry] = useState(() => {
    const index = entries ? entries.order.get(flightId) : undefined;
    return index === undefined || !entries ? null : { kind: entries.kind, index };
  });
  const ref = useRef<HTMLLIElement>(null);
  /*
   * Web Animations with a per-row flag rather than `m.li`: Motion resets an element's animation
   * state when `<Activity>` hides the route (its animation feature unmounts) and replays `initial`
   * to `animate` when the route is shown again (measured in B4: 8 rows faded in again after Back).
   * The flag survives the hide, so a row eases in once in its life; nothing is left inline after.
   */
  const played = useRef(false);
  useLayoutEffect(() => {
    if (!entry || played.current) return;
    played.current = true;
    const row = ref.current;
    if (!row || typeof row.animate !== 'function') return;
    const append = entry.kind === 'append';
    row.animate(append ? [{ opacity: 0, transform: `translateY(${RISE_ROW}px)` }, { opacity: 1, transform: 'none' }] : [{ opacity: 0 }, { opacity: 1 }], {
      duration: (append ? DUR.base : DUR.crossfade) * 1000,
      delay: entry.index * (append ? LIST_STAGGER : REPLACE_STAGGER) * 1000,
      easing: `cubic-bezier(${EASE_OUT.join(', ')})`,
      fill: 'backwards',
    });
  }, [entry]);
  useChangeCue(ref, values);
  return (
    // Round 15 verify (V3-11): the row carries the flight's id as its element id too, so the flight
    // page's way back (`/kul/flights?dir=d#mh2074-20261215-d`) names an element once the board has
    // rendered the row (the board still finds it by `data-flight-id` and centres and focuses it).
    <li ref={ref} id={flightId} className={className} data-flight-row={data['data-flight-row']} data-flight-id={data['data-flight-id']}>
      {children}
    </li>
  );
}

/** The cells a refresh can change, by their place in `FlightRowItemProps.values`. */
const VALUE_CELLS = ['[data-row-time]', '[data-status]', '[data-row-stand]'] as const;

/**
 * When a refresh changes a row's values: the changed cells fade up from 0.4 and the row flashes the
 * accent once (motion allowed only). Both settings are read when a value changes, not on every
 * render of every row (a `matchMedia` call per row per render was 13 ms of a page's scripting).
 */
function useChangeCue(ref: RefObject<HTMLLIElement | null>, values: string) {
  const previous = useRef(values);
  useEffect(() => {
    const before = previous.current;
    previous.current = values;
    const row = ref.current;
    if (before === values || !row || typeof row.animate !== 'function' || prefersReducedMotion()) return;
    const old = before.split('|');
    const now = values.split('|');
    VALUE_CELLS.forEach((selector, index) => {
      if (old[index] === now[index]) return;
      for (const cell of row.querySelectorAll<HTMLElement>(selector)) cell.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
    });
    const accent = getComputedStyle(row).getPropertyValue('--color-board-accent').trim();
    if (accent) {
      row.animate([{ backgroundColor: `color-mix(in srgb, ${accent} 10%, transparent)` }, { backgroundColor: 'transparent' }], {
        duration: DUR.flash * 1000,
        easing: 'ease-out',
      });
    }
  }, [values, ref]);
}

export interface UpdatesPillProps {
  /** Changes waiting; the pill shows while there are any. */
  count: number;
  /** "3 updates · Refresh list": the button's whole name, count included. */
  label: string;
  onApply: () => void;
  icon?: ReactNode;
}

/** The pill's button: 36 px tall (44 px on touch), with a shadow. */
export function UpdatesPillButton({ label, onApply, icon }: Omit<UpdatesPillProps, 'count'>) {
  return (
    <button
      type="button"
      data-board-updates=""
      onClick={onApply}
      className="type-body-sm pointer-events-auto inline-flex h-9 items-center gap-2 rounded-pill bg-ink px-4 font-semibold text-page shadow-lg outline-none focus-visible:focus-ring touch:h-11"
    >
      {icon}
      {label}
    </button>
  );
}

/** Where the pill sits in its zero-height sticky anchor: centred, 8 px below it. */
export const PILL_FRAME = 'pointer-events-none absolute inset-x-0 top-2 flex justify-center px-4';

/** The pill without motion: while its chunk loads, or for good if it cannot be fetched. */
export function StaticUpdatesPill({ count, ...button }: UpdatesPillProps) {
  return count > 0 ? (
    <div className={PILL_FRAME}>
      <UpdatesPillButton {...button} />
    </div>
  ) : null;
}

/* The pill with its motion (`RouteMotion`, `AnimatePresence`, `m.div`), in its own chunk. A failed
   fetch keeps the static pill: the board never depends on the chunk. */
const MotionUpdatesPill = lazy(() => import('./board-updates-pill').catch(() => ({ default: StaticUpdatesPill })));

/**
 * The floating "{n} updates · Refresh list" button (spec 5.6). Its parent is a zero-height sticky
 * anchor, so the pill moves nothing when it appears.
 */
export function UpdatesPill(props: UpdatesPillProps) {
  return (
    <Suspense fallback={<StaticUpdatesPill {...props} />}>
      <MotionUpdatesPill {...props} />
    </Suspense>
  );
}
