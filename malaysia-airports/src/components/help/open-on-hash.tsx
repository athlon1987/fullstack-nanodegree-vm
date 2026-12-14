'use client';

import { useEffect } from 'react';

/**
 * Opens the `<details>` the address names (`/help/flights#flight-delay-care`), on arrival and when
 * the fragment changes, so a link to a question shows its answer. Renders nothing; without
 * JavaScript the question is still in view, closed, one tap from its answer.
 */
export function OpenOnHash({ ids }: { ids: readonly string[] }) {
  useEffect(() => {
    const known = new Set(ids);
    const open = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!known.has(id)) return;
      const element = document.getElementById(id);
      if (element instanceof HTMLDetailsElement && !element.open) element.open = true;
    };
    open();
    window.addEventListener('hashchange', open);
    window.addEventListener('popstate', open);
    return () => {
      window.removeEventListener('hashchange', open);
      window.removeEventListener('popstate', open);
    };
  }, [ids]);
  return null;
}
