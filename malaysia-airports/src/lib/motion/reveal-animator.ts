/**
 * Motion's animator for `Reveal`, loaded when it is first needed (round 14, step A5).
 *
 * `Reveal` animates with `animate` from `motion/mini`: Motion's Web Animations animator, the same
 * function that `useAnimate` of `motion/react-mini` wraps in a scope (`animateMini`). In A5's first
 * build it came in through `useAnimate`, so every page with a reveal carried it in its first-load
 * JavaScript: the reveal cost a route 5.5 to 6.7 KB gzip, which took 14 routes past spec 7.3's
 * "round-13 baseline + 6 KB". Here it is its own chunk (5.9 KB gzip; the reveal's first-load cost
 * fell to 2.1 to 3.5 KB), requested once the first block on a page is hidden: never on a page
 * where nothing is below the fold, never under reduced motion. It has
 * long arrived by the time a visitor scrolls a hidden block into view; if it has not, the engine
 * waits a moment for it and otherwise shows the block without animation (`reveal-engine.ts`).
 */
import type { RevealAnimate, RevealAnimator } from './reveal-engine';

let loaded: RevealAnimate | null = null;
let loading: Promise<RevealAnimate | null> | null = null;

export const revealAnimator: RevealAnimator = {
  current: () => loaded,
  load() {
    loading ??= import('motion/mini').then(
      (module) => (loaded = module.animate as unknown as RevealAnimate),
      () => {
        // A failed chunk (offline, a deploy in between): blocks are shown without animation, and
        // the next block that hides asks again.
        loading = null;
        return null;
      },
    );
    return loading;
  },
};
