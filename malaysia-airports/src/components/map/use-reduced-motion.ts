/**
 * Moved to the motion library in round 14 (spec 7.2 item 3): the reduced-motion store is
 * `useSiteReducedMotion` / `prefersReducedMotion` in `@/lib/motion`. This file keeps the floor plan's
 * and the transport planner's imports working. It imports the store's own module, the smallest path
 * (A4 builds): through the main barrel these two pages also shipped `Reveal` (+6.6 KB gzip on the
 * floor plan), through `@/lib/motion/client` RouteMotion's two chunk loaders (+0.3 KB).
 */
export { prefersReducedMotion, useSiteReducedMotion as useReducedMotion } from '@/lib/motion/use-site-reduced-motion';
