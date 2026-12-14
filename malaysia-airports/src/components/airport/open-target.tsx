'use client';

import { useEffect } from 'react';

/**
 * Round 15 (spec 2.10, PG-T9, CM-T7): a link to a row inside a closed disclosure
 * (`/kul/facilities?t=T1#kul-t1-fast-track`, `/kul/lounges#kul-plaza-premium-lounge`) opens every
 * `<details>` around the target, and the target itself when it is one, then brings it into view,
 * on load and on later in-page links, in browsers that do not do so themselves. A target the current
 * width does not display (a phone list on desktop) hands over to the element that names it in
 * `data-anchor` (the desktop table's row). Renders nothing.
 */
export function OpenTarget() {
  useEffect(() => {
    const open = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      let target: HTMLElement | null = document.getElementById(id);
      if (target && target.getClientRects().length === 0) {
        const alias = [...document.querySelectorAll<HTMLElement>(`[data-anchor="${CSS.escape(id)}"]`)].find((element) => element.getClientRects().length > 0);
        if (alias) target = alias;
      }
      if (!target) return;
      let changed = false;
      if (target instanceof HTMLDetailsElement && !target.open) {
        target.open = true;
        changed = true;
      }
      for (let details = target.parentElement?.closest('details'); details; details = details.parentElement?.closest('details')) {
        if (!details.open) {
          details.open = true;
          changed = true;
        }
      }
      if (changed || target !== document.getElementById(id)) target.scrollIntoView({ block: 'start' });
    };
    open();
    // A list that renders again once the address is read (Transport's options, after its Suspense
    // fallback) replaces the row: open the new one too, for the first seconds after load.
    let last = document.getElementById(decodeURIComponent(window.location.hash.slice(1)) || '\u0000');
    const observer = new MutationObserver(() => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const current = id ? document.getElementById(id) : null;
      if (current && current !== last) {
        last = current;
        open();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const stop = window.setTimeout(() => observer.disconnect(), 5000);
    window.addEventListener('hashchange', open);
    return () => {
      observer.disconnect();
      window.clearTimeout(stop);
      window.removeEventListener('hashchange', open);
    };
  }, []);
  return null;
}
