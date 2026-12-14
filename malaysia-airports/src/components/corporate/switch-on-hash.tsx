'use client';

import { useEffect } from 'react';

/**
 * Round 15 (spec 3.26, Leadership): the radio switch (`.switch-group`, S0) shows one panel at a time
 * without JavaScript. When the address names something inside the hidden panel ("Also on the Board"
 * links to `#board-…`, a committee member, a search result), this checks that panel's radio so the
 * target is shown, on arrival and when the fragment changes. Renders nothing.
 */
export function SwitchOnHash() {
  useEffect(() => {
    const show = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const target = document.getElementById(id);
      const panel = target?.closest<HTMLElement>('[data-switch-show]');
      const group = panel?.closest('.switch-group');
      const option = panel?.dataset.switchShow?.split(/\s+/)[0];
      if (!group || !option) return;
      const radio = group.querySelector<HTMLInputElement>(`input[data-switch-option="${option}"]`);
      if (radio && !radio.checked) {
        radio.checked = true;
        requestAnimationFrame(() => target?.scrollIntoView({ block: 'start' }));
      }
    };
    show();
    window.addEventListener('hashchange', show);
    window.addEventListener('popstate', show);
    return () => {
      window.removeEventListener('hashchange', show);
      window.removeEventListener('popstate', show);
    };
  }, []);
  return null;
}
