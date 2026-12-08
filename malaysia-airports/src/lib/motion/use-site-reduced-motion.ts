'use client';

/**
 * The reduced-motion store (round 14, spec 7.2 item 3): true when the visitor asks for less motion in
 * either place, the operating system (`prefers-reduced-motion: reduce`) or this site's own Display
 * setting ("Reduce motion").
 *
 * The site setting lives in `localStorage` under `ma:preferences:v1` (`reducedMotion: true`,
 * `@/lib/preferences`). `PREFERENCES_INIT_SCRIPT` writes it onto `<html>` as `data-motion="reduce"`
 * before first paint, and `usePreferencesSync` (mounted by the shell) keeps that attribute in step
 * with the store afterwards, including changes made in another tab. So this store reads the attribute
 * (the same contract the CSS `motion-ok` variant uses) and watches it with one `MutationObserver`; the
 * system setting is one `matchMedia` listener. Both are shared by every subscriber and removed with
 * the last one.
 *
 * The server snapshot is `true`: nothing animates in static HTML or during hydration.
 */
import { useSyncExternalStore } from 'react';

/** The operating system's setting. */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** The site's setting on `<html>` (`data-motion`), as the CSS reads it: `reduce` (and the older `reduced`). */
export function siteSettingReduces(value: string | null | undefined): boolean {
  return value === 'reduce' || value === 'reduced';
}

/** Whether motion should be avoided now. Browser only; `true` where there is no document. */
export function prefersReducedMotion(): boolean {
  if (typeof document === 'undefined') return true;
  if (siteSettingReduces(document.documentElement.getAttribute('data-motion'))) return true;
  return typeof window.matchMedia === 'function' && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

const listeners = /* @__PURE__ */ new Set<() => void>();
let stopWatching: (() => void) | null = null;

function notify(): void {
  for (const listener of [...listeners]) listener();
}

function watch(): () => void {
  const media = typeof window.matchMedia === 'function' ? window.matchMedia(REDUCED_MOTION_QUERY) : null;
  media?.addEventListener('change', notify);
  const observer = typeof MutationObserver === 'function' ? new MutationObserver(notify) : null;
  observer?.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
  return () => {
    media?.removeEventListener('change', notify);
    observer?.disconnect();
  };
}

/** Calls `onChange` whenever either setting may have changed. Returns the unsubscribe function. */
export function subscribeReducedMotion(onChange: () => void): () => void {
  if (typeof document === 'undefined') return () => {};
  listeners.add(onChange);
  if (!stopWatching) stopWatching = watch();
  return () => {
    listeners.delete(onChange);
    if (listeners.size === 0 && stopWatching) {
      stopWatching();
      stopWatching = null;
    }
  };
}

const serverSnapshot = (): boolean => true;

/**
 * True when motion should be avoided: the system setting or the site's "Reduce motion" setting.
 * `true` on the server and during hydration, then the real value.
 */
export function useSiteReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, serverSnapshot);
}
