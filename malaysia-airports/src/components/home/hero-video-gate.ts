/**
 * Round 15 (spec 3.2 block 1, D-3, BU-7a, RM-T3): whether the home hero may carry its clip. The clip
 * (and its Pause control) exist only at 48rem and wider, and never under either reduced-motion source
 * (the system setting, or the site's Display setting written on `<html data-motion>`), Save-Data or a
 * 2G-class connection (`videoBlocked`, round 11). Below 48rem
 * the hero is a still photograph with no Pause; under reduced motion it is the poster still, with no
 * `<video>` element and no Pause control at all.
 *
 * A tiny external store, read with `useSyncExternalStore`: the server snapshot is `false`, so the
 * static HTML never holds a `<video>` (a phone would otherwise count one, BU-T11); the browser's
 * answer follows the window's width and both motion settings as they change.
 */

import { readMotionEnvironment, videoBlocked } from '@/components/ui/hero-motion-rules';

/** From 48rem the hero shows its clip (the breakpoint of `md`). */
export const HOME_VIDEO_QUERY = '(min-width: 48rem)';
const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * The answer in the browser: wide enough, and the round-11 rules allow a clip at all (neither motion
 * setting asks for less, no Save-Data, no 2G-class connection). Where the clip may not load, the hero
 * is its still: no `<video>`, and no Pause control with nothing to pause.
 */
export function homeVideoAllowed(): boolean {
  return matchMedia(HOME_VIDEO_QUERY).matches && !videoBlocked(readMotionEnvironment());
}

export function subscribeHomeVideo(listener: () => void): () => void {
  const wide = matchMedia(HOME_VIDEO_QUERY);
  const reduced = matchMedia(REDUCED_QUERY);
  wide.addEventListener('change', listener);
  reduced.addEventListener('change', listener);
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
  return () => {
    wide.removeEventListener('change', listener);
    reduced.removeEventListener('change', listener);
    observer.disconnect();
  };
}

/** Prerendered HTML: no clip, no Pause control. */
export const homeVideoServerSnapshot = (): boolean => false;
