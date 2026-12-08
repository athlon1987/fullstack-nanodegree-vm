/**
 * The motion gateway (round 14, spec 7.1 and 7.2). Every file outside `src/lib/motion/**` imports
 * motion from here or from `@/lib/motion/client`; `motion/*` and `framer-motion` themselves are
 * imported only inside this folder (ESLint `no-restricted-imports`, `eslint.config.mjs`).
 *
 *   `@/lib/motion`         Server Components (and Client Components that render `Reveal`): everything.
 *   `@/lib/motion/client`  Client Components that do not render `Reveal`: everything else. Through this
 *                          barrel a Client Component would also ship `Reveal` (about 5 KB, A4 builds).
 *
 * A file in a Client Component's graph that needs only a token, and renders no `Reveal` (the cards in
 * src/components/ui, `revealPhoto`), imports `@/lib/motion/tokens`: a plain module, nothing else.
 *
 * Site-wide (Server or Client Components):
 *   Reveal               scroll reveal for content below the fold (Motion's WAAPI `animate` of
 *                        `motion/mini`, loaded once a block hides: ./reveal-animator.ts)
 *   revealPhoto          marks a photograph inside `<Reveal photo>`
 *   tokens               EASE_OUT, EASE_SETTLE, DUR, RISE, RISE_ROW, PHOTO_ZOOM, STAGGER, LIST_STAGGER, SPRING_LAYOUT, ...
 *
 * Client Components only:
 *   useSiteReducedMotion the OS setting OR the site's "Reduce motion" (true on the server)
 *   prefersReducedMotion the same, read once (event handlers, effects)
 *   RouteMotion          LazyMotion + MotionConfig, features loaded after hydration (board, directory)
 *   useMotionReady       true once RouteMotion's features work and motion is allowed
 *   m, AnimatePresence, LayoutGroup   inside RouteMotion only (`m` offers the elements in ./components.ts)
 */
export { Reveal, type RevealElement, type RevealProps } from './reveal';
export { RouteMotion, useMotionReady, type MotionFeatures, type RouteMotionProps } from './route-motion';
export { AnimatePresence, LayoutGroup, m } from './components';
export { REDUCED_MOTION_QUERY, prefersReducedMotion, subscribeReducedMotion, useSiteReducedMotion } from './use-site-reduced-motion';
export {
  DUR,
  EASE_OUT,
  EASE_SETTLE,
  LIST_STAGGER,
  PHOTO_ZOOM,
  REVEAL_AT,
  RISE,
  RISE_ROW,
  SPRING_LAYOUT,
  STAGGER,
  STAGGER_CAP,
  revealPhoto,
  type CubicBezier,
} from './tokens';
