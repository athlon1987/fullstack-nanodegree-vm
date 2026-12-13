'use client';

import { useEffect } from 'react';
import { PAGE_ATTRIBUTE, PAGE_TYPE_MARKER, hasLocalNav } from '@/components/common/page-type-store';
import { idleScrollChrome, initialTracker, nextScrollChrome, type ScrollChromeMode, type ScrollTracker } from './scroll-chrome-state';

/** Below this window height, or at 112% and 125% text, the fixed chrome gives way while reading. */
const SHORT_WINDOW = '(max-height: 40rem)';
const LARGE_TEXT = new Set(['112', '125']);
/** A root font size from this many pixels (the device's or browser's text size, 112.5% and up) compacts the chrome too. */
const DEVICE_LARGE_TEXT_PX = 18;
/** Round 13: up to 125 % text (20 px), the compact bar keeps its labels. */
const LABELS_MAX_PX = 20.5;
/** Compact mode: after scrolling stops, the bottom bar comes back. */
const IDLE_MS = 700;
/** A scroll the reader did not make (focus, a same-page link) is over once no scroll event came for this long. */
const PROGRAMMATIC_SETTLE_MS = 160;
/** ...or after this long at the most (a long smooth scroll). */
const PROGRAMMATIC_MAX_MS = 1500;

/** The chrome that brings the header back when focus moves into it. */
const CHROME = '[data-site-header], [data-mobile-bar], [data-local-nav]';

/**
 * The fixed chrome while scrolling. Sets attributes on `<html>` that `globals.css` reads (transforms
 * only, so nothing ever shifts the page):
 *
 * - `data-compact-chrome` (A-11, round 13): the window is under 40rem high, or text is at 112 or
 *   125 %. `'true'` (a short window, or text above 125 %): the bottom bar drops its labels to a 44 px
 *   icon row; `'labels'` (text at 112 or 125 % in a window of 40rem or more): it keeps them.
 * - `data-scroll-chrome` = `top` | `hidden` | `revealed` (round 15, spec 2.4 LN-1b; the rules are in
 *   `scroll-chrome-state.ts`). Present in two modes:
 *   - local-nav mode, on pages whose type has a sticky local nav (`<html data-page>` is `airport`,
 *     `directory` or `corporate`, written by `PageType`): the header scrolls away above the sticky
 *     local nav and slides back in after 48 px up; the bottom bar stays fixed;
 *   - compact mode, on any page when `data-compact-chrome` is set (it wins): header and bar slide
 *     away while scrolling down, the header returns on the way up, the bar once scrolling stops.
 *   Removed on every other page, where the header simply stays sticky.
 *
 * Focus moving into the header, the local nav or the bar always brings the header back. A scroll
 * caused by focus moving elsewhere or by a same-page link changes nothing. Mounted once by `MobileBar`.
 * The mode follows `data-page` as the reader navigates (a `MutationObserver`), so a page only has to
 * render `<PageType>`; nothing here lists paths.
 */
export function ScrollChrome() {
  useEffect(() => {
    const html = document.documentElement;
    const query = window.matchMedia(SHORT_WINDOW);
    let mode: ScrollChromeMode = null;
    let tracker: ScrollTracker | null = null;
    let frame = 0;
    let idle: ReturnType<typeof setTimeout> | undefined;
    let programmatic = false;
    let settle: ReturnType<typeof setTimeout> | undefined;
    let settleMax: ReturnType<typeof setTimeout> | undefined;

    /** Where the header's natural position ends: the strips above it (they scroll away) and its own height. */
    const limit = (): number => {
      const header = document.querySelector<HTMLElement>('[data-site-header]');
      if (!header) return 64;
      const above = document.querySelector('[data-concept-banner]') ?? header.previousElementSibling;
      const top = above ? Math.max(0, above.getBoundingClientRect().bottom + window.scrollY) : 0;
      return top + header.offsetHeight;
    };
    const write = (next: ScrollTracker | null) => {
      tracker = next;
      if (!next) {
        if (html.hasAttribute('data-scroll-chrome')) delete html.dataset.scrollChrome;
      } else if (html.dataset.scrollChrome !== next.state) html.dataset.scrollChrome = next.state;
    };
    const endProgrammatic = () => {
      programmatic = false;
      clearTimeout(settle);
      clearTimeout(settleMax);
      if (tracker) tracker = { ...tracker, lastY: window.scrollY, upTravel: 0 };
    };
    const startProgrammatic = () => {
      programmatic = true;
      clearTimeout(settle);
      clearTimeout(settleMax);
      settle = setTimeout(endProgrammatic, PROGRAMMATIC_SETTLE_MS * 2);
      settleMax = setTimeout(endProgrammatic, PROGRAMMATIC_MAX_MS);
    };

    const evaluate = () => {
      // Round 6 (review-3 9.1 item 9): text enlarged by the device or browser (a root font size
      // above 18 px), not only by this site's setting, also gets the compact chrome: at 200% the
      // bottom bar's labels overlapped and its last item was pushed off a 390 px screen.
      const rootSize = parseFloat(getComputedStyle(html).fontSize) || 16;
      const compact = query.matches || LARGE_TEXT.has(html.dataset.textSize ?? '') || rootSize >= DEVICE_LARGE_TEXT_PX;
      // Round 13: at 112 and 125 % text (a root of 18 to 20 px) the bar keeps its short labels.
      if (compact) html.dataset.compactChrome = query.matches || rootSize > LABELS_MAX_PX ? 'true' : 'labels';
      else delete html.dataset.compactChrome;
      // The page type: `data-page` once a page has claimed one; before that (the shell hydrates first)
      // the marker in the server HTML, which is reliable then because no hidden route exists yet.
      const type = html.getAttribute(PAGE_ATTRIBUTE) ?? document.querySelector(`[${PAGE_TYPE_MARKER}]`)?.getAttribute(PAGE_TYPE_MARKER);
      const next: ScrollChromeMode = compact ? 'compact' : hasLocalNav(type) ? 'local-nav' : null;
      if (next === mode && (tracker || !next)) return;
      mode = next;
      write(next ? initialTracker(window.scrollY, limit()) : null);
    };
    const onScroll = () => {
      if (!mode || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!mode || !tracker) return;
        if (programmatic) {
          clearTimeout(settle);
          settle = setTimeout(endProgrammatic, PROGRAMMATIC_SETTLE_MS);
        }
        write(nextScrollChrome(mode, tracker, window.scrollY, limit(), { programmatic }));
        clearTimeout(idle);
        idle = setTimeout(() => {
          if (tracker) write(idleScrollChrome(mode, tracker));
        }, IDLE_MS);
      });
    };
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as Element | null;
      if (!mode || !tracker) return;
      if (target?.closest(CHROME)) {
        // Into the header, local nav or bar: bring the header back (and, compact, the bar too).
        if (tracker.state === 'hidden' || (mode === 'compact' && tracker.state === 'revealed')) write({ ...tracker, state: mode === 'compact' ? 'top' : 'revealed', upTravel: 0 });
        return;
      }
      startProgrammatic();
    };
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest('a[href]');
      if (!(link instanceof HTMLAnchorElement)) return;
      if (link.hash && link.pathname === window.location.pathname && link.search === window.location.search) startProgrammatic();
    };

    evaluate();
    // The text size is an attribute the display settings change at any time, and the page type
    // changes as the reader navigates.
    const observer = new MutationObserver(evaluate);
    observer.observe(html, { attributes: true, attributeFilter: ['data-text-size', PAGE_ATTRIBUTE] });
    query.addEventListener('change', evaluate);
    // A device text size changed while the page is open reaches the root font size; a resize
    // event follows most such changes, and it is cheap to re-check then.
    window.addEventListener('resize', evaluate);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', startProgrammatic);
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('click', onClick, { capture: true });
    return () => {
      observer.disconnect();
      query.removeEventListener('change', evaluate);
      window.removeEventListener('resize', evaluate);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', startProgrammatic);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('click', onClick, { capture: true });
      cancelAnimationFrame(frame);
      clearTimeout(idle);
      clearTimeout(settle);
      clearTimeout(settleMax);
      write(null);
      delete html.dataset.compactChrome;
    };
  }, []);
  return null;
}
