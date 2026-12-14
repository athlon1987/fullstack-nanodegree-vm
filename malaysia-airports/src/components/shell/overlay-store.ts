'use client';

/**
 * The overlay store: one global overlay is open at a time (search palette, concierge panel,
 * display settings, airport switcher, menu). Any component can open one:
 *
 *   import { overlays } from '@/components/shell/overlay-store';
 *   <Button onClick={() => overlays.openConcierge('Where can I pray at KLIA Terminal 1?')}>…</Button>
 *
 * The overlays themselves are mounted once by `GlobalOverlays` in the root layout. Focus returns
 * to whatever had it when the overlay was opened.
 */
import { useSyncExternalStore } from 'react';
import type { AirportSectionId } from './sections';

/**
 * The overlays the shell owns. `sections`: the chosen airport's Sections sheet, opened from the
 * header's airport button off airport pages (and the phone Menu's airport row), round 15 spec 2.3.
 */
export type OverlayName = 'search' | 'concierge' | 'preferences' | 'airport' | 'menu' | 'sections';

/** Optional data for the overlay being opened. */
export interface OverlayPayload {
  /** Search palette: start with this query. */
  query?: string;
  /** Concierge: start with this question. */
  question?: string;
  /** Airport switcher: after choosing, continue to this section. */
  then?: AirportSectionId;
  /** Airport switcher: query string carried into that section (`filters=halal`), without `?`. */
  thenQuery?: string;
}

/** What is open right now. */
export interface OverlayState {
  open: OverlayName | null;
  payload: OverlayPayload;
}

const CLOSED: OverlayState = { open: null, payload: {} };

let state: OverlayState = CLOSED;
let returnFocusTo: HTMLElement | null = null;
const listeners = new Set<() => void>();

function emit(next: OverlayState): void {
  state = next;
  for (const listener of [...listeners]) listener();
}

/** Panels and sheets whose items can open an overlay as they close (Sections, the Menu sheet). */
const PANEL = '[data-sections-panel], [data-menu-sheet], [role="dialog"]';

/**
 * Where focus goes back to when an overlay opened from `active` closes. A control inside a panel that
 * closes as the overlay opens (Sections › Change airport) is hidden by then: focus returns to the
 * control that opened that panel (its `aria-controls` names the panel), so Escape never drops focus to
 * `<body>` (AX-T4, WCAG 2.4.3; V4-02).
 */
function returnTargetFor(active: HTMLElement | null): HTMLElement | null {
  const panel = active?.closest<HTMLElement>(PANEL);
  if (!active || !panel) return active;
  const trigger = panel.id ? document.querySelector<HTMLElement>(`[aria-controls="${CSS.escape(panel.id)}"]`) : null;
  if (trigger && !panel.contains(trigger)) return trigger;
  // A panel the store opened (the header's Sections sheet, the Menu sheet): the control that opened it.
  if (returnFocusTo && returnFocusTo.isConnected && !panel.contains(returnFocusTo)) return returnFocusTo;
  return active;
}

/** Open an overlay (closing any other). Call it from event handlers only. */
export function openOverlay(name: OverlayName, payload: OverlayPayload = {}): void {
  if (typeof document !== 'undefined' && state.open === null) {
    returnFocusTo = returnTargetFor(document.activeElement instanceof HTMLElement ? document.activeElement : null);
  }
  emit({ open: name, payload });
}

/** Close the open overlay; with a name, only if that one is open. */
export function closeOverlay(name?: OverlayName): void {
  if (state.open === null || (name && state.open !== name)) return;
  emit(CLOSED);
}

/** The overlay open right now (read in event handlers; components subscribe with the hooks below). */
export function currentOverlay(): OverlayName | null {
  return state.open;
}

/** Put focus back where it was before the overlay opened. Used by the dialogs' close handlers. */
export function restoreOverlayFocus(): void {
  const target = returnFocusTo;
  returnFocusTo = null;
  if (!target || !target.isConnected) return;
  // A target hidden since (its panel closed) cannot take focus: its panel's trigger can.
  const shown = typeof target.checkVisibility === 'function' ? target.checkVisibility() : target.getClientRects().length > 0;
  (shown ? target : (returnTargetFor(target) ?? target)).focus();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = (): OverlayState => state;
const getServerSnapshot = (): OverlayState => CLOSED;

/** Subscribe to the overlay state. Re-renders on every change: prefer `useOverlayOpen` for one overlay. */
export function useOverlayState(): OverlayState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * Is this one overlay open? Re-renders only when that answer changes, so opening the airport
 * switcher does not re-render every other trigger and panel (A-09: switcher open under 200 ms).
 */
export function useOverlayOpen(name: OverlayName): boolean {
  return useSyncExternalStore(
    subscribe,
    () => state.open === name,
    () => false,
  );
}

/**
 * Props for a Radix dialog that is driven by this store.
 *
 * @example const dialog = useOverlayDialog('preferences');
 *          <Sheet open={dialog.open} onOpenChange={dialog.onOpenChange}>
 *            <SheetContent onCloseAutoFocus={dialog.onCloseAutoFocus} …>
 */
export function useOverlayDialog(name: OverlayName) {
  // Only this dialog's state: other overlays opening and closing do not re-render it.
  const current = useSyncExternalStore(
    subscribe,
    () => (state.open === name ? state : CLOSED),
    getServerSnapshot,
  );
  return {
    open: current.open === name,
    payload: current.open === name ? current.payload : CLOSED.payload,
    onOpenChange: (next: boolean) => {
      if (next) openOverlay(name);
      else closeOverlay(name);
    },
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault();
      // Another overlay may have opened in the same tick (menu to airport switcher): keep focus there.
      if (state.open === null) restoreOverlayFocus();
    },
  };
}

/** The public API for features: open the search palette, the concierge, the settings and so on. */
export const overlays = {
  openSearch: (query?: string) => openOverlay('search', query ? { query } : {}),
  openConcierge: (question?: string) => openOverlay('concierge', question ? { question } : {}),
  openPreferences: () => openOverlay('preferences'),
  openAirportSwitcher: (then?: AirportSectionId, thenQuery?: string) => openOverlay('airport', then ? { then, ...(thenQuery ? { thenQuery } : {}) } : {}),
  openMenu: () => openOverlay('menu'),
  /** The chosen airport's Sections sheet, hanging from the site header (off airport pages only). */
  openSections: () => openOverlay('sections'),
  close: () => closeOverlay(),
};
