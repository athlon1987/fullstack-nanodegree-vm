/**
 * The motion gateway (round 14, spec 7.1 and 7.2). Every file outside `src/lib/motion/**` imports
 * motion from here or from `@/lib/motion/client`; `motion/*` and `framer-motion` themselves are
 * imported only inside this folder (ESLint `no-restricted-imports`, `eslint.config.mjs`).
 *
 *   `@/lib/motion`         Server Components (and Client Components that render `Reveal`): `Reveal`,
 *                          the tokens and the reduced-motion store.
 *   `@/lib/motion/client`  Client Components that do not render `Reveal`, and everything interactive:
 *                          `RouteMotion`, `useMotionReady`, `m`, `AnimatePresence`, `LayoutGroup`.
 *
 * Integration (round 14, measured): this barrel no longer re-exports `RouteMotion` or `./components`.
 * Once the board and the directory used them, every page that imported this barrel for `Reveal`
 * listed `route-motion.tsx` and `components.ts` among its client references, and Turbopack put their
 * code (the idle loader, `m`, `AnimatePresence`, part of motion-dom) into those pages' first load:
 * +11.7 KB gzip on `/help`, every corporate page and the other Reveal pages (fix log, round14-a.md, I1).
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
 *   (from `@/lib/motion/client`) RouteMotion: LazyMotion + MotionConfig, features loaded after
 *   hydration (board, directory); useMotionReady; m, AnimatePresence, LayoutGroup inside RouteMotion
 *   only (`m` offers the elements in ./components.ts)
 */
export { Reveal, type RevealElement, type RevealProps } from './reveal';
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
