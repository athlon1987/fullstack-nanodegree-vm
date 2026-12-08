'use client';

/**
 * The Motion components other files may use, through `@/lib/motion` only (spec 7.1: one gateway),
 * for Client Components inside `<RouteMotion>`: `m`, `AnimatePresence` and `LayoutGroup`.
 *
 * `m` is built here from named imports of `motion/react-m`, one per element, instead of taken from
 * `motion/react` (round 14, A4 measurement). `motion/react` defines its `m` and `motion` exports as
 * `const m = fm.m; const motion = fm.motion` over `import * as fm from 'framer-motion'`, and Turbopack
 * keeps both: a route that used `m` from there shipped the whole `motion` component with every
 * feature (drag, layout, gestures) in its first load, +59 KB gzip instead of the shell's few KB. The
 * named imports below are each one `createMotionComponent(tag)`, so a route carries only the shell.
 * Need another element? Add it here and to `M_ELEMENTS` in `eslint.config.mjs` (Stream B: ask A).
 */
import { a, article, button, div, figure, h2, h3, img, li, ol, p, section, span, time, ul } from 'motion/react-m';

export { AnimatePresence, LayoutGroup } from 'motion/react';

/** `m.li`, `m.div`, ...: the minimal motion components (features come from `RouteMotion`). Never `motion.*`. */
export const m = { a, article, button, div, figure, h2, h3, img, li, ol, p, section, span, time, ul };
