'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * The corporate tabs' row (polish X3): one line that scrolls sideways when the tabs are wider than
 * the band (Malay at 1280 and 1440 px wrapped to a second row holding "Hubungi" alone). The tabs are
 * the server-rendered children; this only watches the overflow. While more tabs lie past an edge,
 * that edge fades (`scroll-fade-x`, not drawn in forced colours); the current tab is scrolled fully
 * into view at load, inside the row, without moving the page. A tab reached by Tab is kept clear of
 * the fades by the row's scroll padding. The fades are set on the element's style, so scrolling
 * re-renders nothing. Without JavaScript the row still scrolls, with no fade.
 */
export function TabsScroller({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = ref.current;
    if (!row) return;
    const measure = () => {
      row.style.setProperty('--fade-start', row.scrollLeft > 2 ? '2.5rem' : '0px');
      row.style.setProperty('--fade-end', row.scrollLeft + row.clientWidth < row.scrollWidth - 2 ? '2.5rem' : '0px');
    };
    const current = row.querySelector<HTMLElement>('[aria-current="page"]');
    if (current && row.scrollWidth > row.clientWidth) {
      const box = row.getBoundingClientRect();
      const tab = current.getBoundingClientRect();
      const pad = 40;
      if (tab.right > box.right - pad) row.scrollLeft += tab.right - (box.right - pad);
      else if (tab.left < box.left + pad) row.scrollLeft -= box.left + pad - tab.left;
    }
    // A ResizeObserver reports once when it starts, so the fades are set at load too.
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    row.addEventListener('scroll', measure, { passive: true });
    return () => {
      observer.disconnect();
      row.removeEventListener('scroll', measure);
    };
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
