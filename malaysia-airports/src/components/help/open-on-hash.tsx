'use client';

import { useEffect } from 'react';

/**
 * Opens the `<details>` the address names (`/help/flights#flight-delay-care`), on arrival and when
 * the fragment changes, so a link to a question shows its answer. Renders nothing; without
 * JavaScript the question is still in view, closed, one tap from its answer.
 *
 * `prefixes` (round 15, `/credits`): also handles any fragment that starts with one of them, for
 * targets that sit inside a closed group (`#credit-penang-bridge` inside "Penang · 8 photographs"):
 * every closed `<details>` around the target opens, then the target is brought into view (Chromium
 * opens such groups by itself on a fragment; other browsers did not).
 */
export function OpenOnHash({ ids = [], prefixes = [] }: { ids?: readonly string[]; prefixes?: readonly string[] }) {
  useEffect(() => {
    const known = new Set(ids);
    const open = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id || (!known.has(id) && !prefixes.some((prefix) => id.startsWith(prefix)))) return;
      const element = document.getElementById(id);
      if (!element) return;
      if (element instanceof HTMLDetailsElement && !element.open) element.open = true;
      let revealed = false;
      for (let node = element.parentElement; node; node = node.parentElement) {
        if (node instanceof HTMLDetailsElement && !node.open) {
          node.open = true;
          revealed = true;
        }
      }
      if (revealed) element.scrollIntoView({ block: 'start' });
    };
    open();
    window.addEventListener('hashchange', open);
    window.addEventListener('popstate', open);
    return () => {
      window.removeEventListener('hashchange', open);
      window.removeEventListener('popstate', open);
    };
  }, [ids, prefixes]);
  return null;
}
