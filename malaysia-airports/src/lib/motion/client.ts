/**
 * The motion gateway for Client Components (round 14, spec 7.1; A4). Everything in `@/lib/motion`
 * except `Reveal`. Measured in the A4 builds: a Client Component that imports the main barrel ships
 * `Reveal` and its engine (about 5 KB gzip) whether it renders one or not (Turbopack keeps that
 * re-export), so the flights board, the directory and any other Client Component import from here.
 * Server Components keep importing from `@/lib/motion` (their client references are per component).
 */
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
