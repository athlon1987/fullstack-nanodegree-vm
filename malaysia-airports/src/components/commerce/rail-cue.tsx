'use client';

import { useEffect, useRef } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from '@/components/ui/icon';

/**
 * The end of a sticky filter rail that is taller than the window (polish X2: the shops directory's
 * and the facilities directory's rails ended in a hard cut through a row, with nothing to say that
 * more filters followed). Rendered as the rail's last child; the rail is its scroll container.
 *
 * While more of the rail is below its visible end, the rail carries `data-rail-more` and the cue,
 * pinned to the visible end (`sticky`, over the rail's 4 px padding too, overlapping the content
 * above it, so it takes no room), shows
 * a fade into the ground behind the filters and a chevron. Scrolled to the end, the cue is invisible
 * and the rail's last row (or its card's rounded bottom) is whole, inside the window. Pointer events
 * pass through it. A control reached by Tab is scrolled clear of it (the rail's `scroll-pb-14`).
 * Hidden from assistive technology: the filters themselves are all in the rail. In forced colours,
 * where the fade is not drawn, a line in the system text colour marks the visible end.
 *
 * Phones and tablets use the filter sheet; the cue is shown only from `lg`.
 */
export function RailCue({ tone = 'page' }: { tone?: 'page' | 'surface' }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cue = ref.current;
    const rail = cue?.parentElement;
    if (!cue || !rail) return;
    // A DOM attribute, not React state: scrolling the rail re-renders nothing.
    const check = () => rail.toggleAttribute('data-rail-more', rail.scrollHeight - rail.scrollTop - rail.clientHeight > 4);
    rail.addEventListener('scroll', check, { passive: true });
    // Also called once at the start (a ResizeObserver reports every element it begins to observe).
    const observer = new ResizeObserver(check);
    observer.observe(rail);
    for (const child of rail.children) if (child !== cue) observer.observe(child);
    return () => {
      rail.removeEventListener('scroll', check);
      observer.disconnect();
      rail.removeAttribute('data-rail-more');
    };
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-rail-cue=""
      className={cn(
        'pointer-events-none sticky -bottom-1 z-10 -mt-14 flex h-14 items-end justify-center pb-1 text-ink-2 opacity-0 transition-opacity duration-fast max-lg:hidden [[data-rail-more]>&]:opacity-100',
        'forced-colors:border-b-2 forced-colors:border-[CanvasText]',
        tone === 'page' ? 'bg-[linear-gradient(to_top,var(--color-page)_40%,transparent)]' : 'bg-[linear-gradient(to_top,var(--color-surface)_40%,transparent)]',
      )}
    >
      <Icon name="chevron-down" size="sm" />
    </div>
  );
}
