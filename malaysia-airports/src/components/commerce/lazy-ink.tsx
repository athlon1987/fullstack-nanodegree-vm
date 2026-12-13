'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';

/**
 * A one-ink mark in a directory tile, fetched only when the tile comes near the window (polish X2,
 * shop-dine weight: the 214-tile page asked for every one-ink mark's file at load, as a CSS mask,
 * before the reader scrolled to any of them). Nothing in the static HTML names the file except a
 * `<noscript>` copy of the mask, so without JavaScript every mark is drawn as before (spec 7.5 rule 2),
 * and with it the mask's URL is set once the tile is within a window's height of the view.
 *
 * One `IntersectionObserver` serves every tile. Where there is none, the mask is set at once.
 */
let observer: IntersectionObserver | null = null;
const waiting = new Map<Element, () => void>();

function watch(element: Element, show: () => void): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    show();
    return () => {};
  }
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        waiting.get(entry.target)?.();
        waiting.delete(entry.target);
        observer?.unobserve(entry.target);
      }
    },
    { rootMargin: '100% 0px' },
  );
  waiting.set(element, show);
  observer.observe(element);
  return () => {
    waiting.delete(element);
    observer?.unobserve(element);
  };
}

export function LazyInk({ src }: { src: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || near) return;
    return watch(element, () => setNear(true));
  }, [near]);
  const mask = { '--logo-mask': `url(${src})` } as CSSProperties;
  return (
    <>
      {/* The ink only with its mask: without one it would be a solid block of the text colour. */}
      <span ref={ref} data-logo-ink="" className={near ? 'logo-ink absolute inset-0' : 'absolute inset-0'} style={near ? mask : undefined} />
      <noscript>
        <span className="logo-ink absolute inset-0" style={mask} />
      </noscript>
    </>
  );
}
