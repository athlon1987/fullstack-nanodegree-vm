'use client';

/**
 * `<RouteMotion>`: interactive motion for one route (round 14, spec 7.2 item 2). Stream B wraps the
 * flights board (`features="animation"`) and the shops directory (`features="layout"`) in it and uses
 * `m.*`, `AnimatePresence` and `LayoutGroup` from `@/lib/motion` inside.
 *
 * - `LazyMotion strict`: only `m.*` renders; a `motion.*` component throws.
 * - The feature bundle (`domAnimation` about 29 KB, `domMax` about 45 KB gzip) is its own chunk,
 *   requested after hydration once the browser is idle (2 s at most), so it is never first-load
 *   JavaScript and does not compete with the board's feed or the first rows. Until it arrives, and
 *   for good if it cannot be fetched, every `m` element renders as a plain element, static.
 * - Either reduced-motion setting: `MotionConfig reducedMotion="always"` with a zero-duration
 *   transition, so every change is instant (opacity included).
 *
 * The trap: an `m` element mounted with `initial={{ opacity: 0 }}` before the features arrive (or
 * after their chunk failed) stays at opacity 0, because without features nothing animates it to
 * `animate`. So entry animations ask `useMotionReady()` first:
 *
 *   const ready = useMotionReady();
 *   <m.li initial={ready ? { opacity: 0, y: RISE_ROW } : false} animate={{ opacity: 1, y: 0 }} />
 *
 * and server-rendered `m` elements always use `initial={false}` (spec 7.2: no hidden state in HTML).
 */
import { createContext, startTransition, useContext, useState, type ReactNode } from 'react';
import { LazyMotion, MotionConfig, type FeatureBundle } from 'motion/react';
import { useSiteReducedMotion } from './use-site-reduced-motion';

export type MotionFeatures = 'animation' | 'layout';

export interface RouteMotionProps {
  /** `animation` (the board: entries, exits, presence) or `layout` (the directory: plus layout glides). */
  features: MotionFeatures;
  children?: ReactNode;
}

/** Resolves once the browser is idle (at most `timeout` ms later; 200 ms where there is no `requestIdleCallback`). */
export function whenIdle(timeout = 2000): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(() => resolve(), { timeout });
    else setTimeout(resolve, 200);
  });
}

/* Module scope stays free of calls (only declarations and literals), so a bundler that infers side
   effects can drop this module from pages that import something else from `@/lib/motion`. */
const pending: Partial<Record<MotionFeatures, Promise<FeatureBundle>>> = {};

/**
 * The feature bundle, shared by every `RouteMotion` of the visit. A failed fetch leaves this route
 * static (the promise never settles, so nothing throws) and is tried again on the next mount.
 */
function loadFeatures(features: MotionFeatures): Promise<FeatureBundle> {
  return (pending[features] ??= whenIdle()
    .then(() => (features === 'layout' ? import('./features-layout') : import('./features-animation')))
    .then(
      (module) => module.default,
      () => {
        delete pending[features];
        return new Promise<never>(() => {});
      },
    ));
}

const ReadyContext = /* @__PURE__ */ createContext(false);

/**
 * True inside `RouteMotion` once its features have loaded and motion is allowed (both settings): the
 * moment an `m` element may start hidden for an entry animation. False on the server, during
 * hydration, before the chunk arrives, if it never does, and under reduced motion.
 */
export function useMotionReady(): boolean {
  return useContext(ReadyContext);
}

export function RouteMotion({ features, children }: RouteMotionProps) {
  const reduced = useSiteReducedMotion();
  const [loaded, setLoaded] = useState(false);
  // `LazyMotion` calls this once, from its mount effect (after hydration). "Ready" is set a task
  // later, after `LazyMotion` has installed the features, so nothing mounts hidden before they work.
  const [load] = useState(() => () =>
    loadFeatures(features).then((bundle) => {
      setTimeout(() => startTransition(() => setLoaded(true)), 0);
      return bundle;
    }),
  );

  return (
    <LazyMotion strict features={load}>
      <MotionConfig reducedMotion={reduced ? 'always' : 'never'} transition={reduced ? { duration: 0 } : undefined}>
        <ReadyContext.Provider value={loaded && !reduced}>{children}</ReadyContext.Provider>
      </MotionConfig>
    </LazyMotion>
  );
}
