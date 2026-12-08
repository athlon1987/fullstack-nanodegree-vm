'use client';

/**
 * `<Reveal>`: the site-wide scroll reveal (round 14, spec 7.2 item 1, 7.4 and 7.5). Content wholly
 * below the fold when the page has hydrated fades in and rises 24 px as it scrolls into view, once.
 * It wraps server-rendered children, which stay Server Components:
 *
 *   <Reveal as="ul" stagger className="grid ...">{cards}</Reveal>   // the children in turn, 60 ms apart
 *   <Reveal as="section" aria-labelledby="...">{...}</Reveal>         // the block as one
 *   <Reveal as="ul" stagger photo>{cards with <Image data-reveal-photo />}</Reveal>
 *
 * Server HTML carries `data-reveal` only (no inline style, nothing hidden); with JavaScript off, under
 * either reduced-motion setting, in print and without IntersectionObserver or the Web Animations API
 * the content is simply there. Nothing in view at first paint is ever hidden. The decisions are in
 * `./reveal-engine.ts`; the animation is `useAnimate` from `motion/react-mini` (WAAPI, about 4 KB).
 *
 * Do not nest one `Reveal` inside another, and do not put it on the `h1`, the hero or the LCP element.
 */
import { useCallback, useEffect, useRef, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { useAnimate } from 'motion/react-mini';
import { registerReveal, type RevealAnimate } from './reveal-engine';
import { RISE } from './tokens';

/** The elements a reveal may render as. */
export type RevealElement = 'div' | 'section' | 'article' | 'aside' | 'header' | 'footer' | 'nav' | 'figure' | 'ul' | 'ol' | 'dl' | 'li' | 'p';

export interface RevealProps extends HTMLAttributes<HTMLElement> {
  /** The element to render (default `div`). */
  as?: RevealElement;
  /** Reveal the children one after another (60 ms apart, the sixth and later together) instead of the block as one. */
  stagger?: boolean;
  /** Also fade every `[data-reveal-photo]` inside up from midnight while it scales from 1.06 to 1 (1.1 s). */
  photo?: boolean;
  /** How far the content rises, in px (default 24, the `RISE` token). */
  rise?: number;
  /** The rendered element, for a parent that needs it. */
  ref?: Ref<HTMLElement>;
  children?: ReactNode;
}

export function Reveal({ as: Element = 'div', stagger = false, photo = false, rise = RISE, ref, children, ...rest }: RevealProps) {
  // Only `animate` is used: the engine passes elements, never selectors, so the scope is not needed.
  const [, animate] = useAnimate();
  const elementRef = useRef<HTMLElement | null>(null);

  const setElement = useCallback(
    (element: HTMLElement | null) => {
      elementRef.current = element;
      if (typeof ref === 'function') ref(element);
      else if (ref) (ref as { current: HTMLElement | null }).current = element;
    },
    [ref],
  );

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;
    return registerReveal(element, { stagger, photo, rise }, animate as unknown as RevealAnimate);
  }, [animate, stagger, photo, rise]);

  return (
    <Element {...rest} ref={setElement} data-reveal="">
      {children}
    </Element>
  );
}
