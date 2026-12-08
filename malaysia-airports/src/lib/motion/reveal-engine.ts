/**
 * The scroll reveal's decisions and its shared observers (round 14, spec 7.2 item 1 and 7.5). `Reveal`
 * (`./reveal.tsx`) renders the element and hands it here from an effect; everything that decides
 * whether, when and how a block is hidden and shown lives in this module, so it is unit-tested
 * (`reveal.test.tsx`, jsdom) without a browser.
 *
 * The life of one block, as `data-reveal` on its element shows it:
 *
 *   ""        server HTML and hydration: no inline style, nothing hidden, ever.
 *   "hidden"  the observer's first report found the block wholly below the window, so its targets were
 *             set to `opacity: 0; transform: translateY(24px)` (transform only where text sits over a
 *             photograph or a midnight band: `.on-media` never fades).
 *   "playing" 12 % of it entered the window (or, for a block taller than the window, it came 12 % of
 *             the window's height into view): its targets animate to their place, 700 ms, 60 ms apart.
 *   "done"    final: the inline styles are gone (put back as they were). Set at once instead of hiding
 *             when any part of the block was in view (or above it) at the first report, under reduced
 *             motion (either setting), without IntersectionObserver or the Web Animations API, and
 *             when a block that was shown once is mounted again (a route kept by `<Activity>`).
 *
 * Every path that hides has a path that shows: keyboard focus inside a hidden block, `beforeprint`,
 * reduced motion switching on, an `animate()` that throws or whose promise rejects, Motion's
 * animator not loading in time (`./reveal-animator.ts`: it is requested when the first block hides),
 * a block scrolled past in one jump, a safety timer, and unmounting (or an `<Activity>` hiding the
 * route) all end in "done" at once.
 */
import { DUR, EASE_OUT, EASE_SETTLE, PHOTO_ZOOM, REVEAL_AT, RISE, STAGGER, STAGGER_CAP, type CubicBezier, type revealPhoto } from './tokens';
import { prefersReducedMotion, subscribeReducedMotion } from './use-site-reduced-motion';

/** `data-reveal` values after the server's empty one. */
export type RevealState = 'hidden' | 'playing' | 'done';

export interface RevealOptions {
  /** Animate the element's children one after another (a grid or a list) instead of the element as one. */
  stagger: boolean;
  /** Also fade up every `[data-reveal-photo]` inside from midnight, scaling 1.06 → 1 over 1.1 s. */
  photo: boolean;
  /** How far the targets rise, in px (24; the notices list uses 16). */
  rise: number;
}

/** What one `animate()` call returns, as the engine uses it (Motion's `AnimationPlaybackControls`). */
export interface RevealAnimation {
  readonly finished: PromiseLike<unknown>;
  cancel(): void;
}

/** `animate` of `motion/mini` (Motion's WAAPI animator), or a stand-in in tests. */
export type RevealAnimate = (
  target: Element,
  keyframes: Record<string, string[]>,
  options: { duration: number; delay: number; ease: CubicBezier },
) => RevealAnimation;

/** Where the engine gets `animate` (`revealAnimator` in ./reveal-animator.ts: loaded on demand). */
export interface RevealAnimator {
  /** The animator if it has arrived. */
  current(): RevealAnimate | null;
  /** Asks for it (once; again after a failure). Resolves to null if it cannot be loaded. */
  load(): Promise<RevealAnimate | null>;
}

/**
 * How long a block that comes into view before Motion's animator has arrived waits for it, in ms;
 * then it is shown without animation. (Seen only on a slow connection with a scroll within moments
 * of hydration: the chunk is requested when the first block hides.)
 */
export const ANIMATOR_WAIT = 400;

/** The attribute that marks a photograph for `photo` reveals (`revealPhoto` in `./tokens`). */
export const REVEAL_PHOTO_ATTRIBUTE = 'data-reveal-photo' satisfies keyof typeof revealPhoto;

/* ---- Pure decisions --------------------------------------------------------------------------- */

/**
 * The first report decides (spec 7.2, M-5 rule 1): hide only a block whose top is at or below the
 * window's bottom edge. A block in view by one pixel, or above the window, is never hidden.
 */
export function shouldHide(top: number, viewportHeight: number): boolean {
  return top >= viewportHeight;
}

/** The delay of the `index`th target, in seconds: 60 ms apart, the sixth and later sharing the sixth's. */
export function staggerDelay(index: number): number {
  return Math.min(Math.max(index, 0), STAGGER_CAP - 1) * STAGGER;
}

/** Whether a target may fade: not when it is, or holds, text over media (`.on-media`, M-5 rule 5). */
export function mayFade(target: Element): boolean {
  return !target.closest('.on-media') && !target.querySelector('.on-media');
}

/** The elements that move: the block itself, or its element children for a staggered block. */
export function revealTargets(root: Element, stagger: boolean): StyledElement[] {
  if (!stagger) return [root as StyledElement];
  return Array.from(root.children).filter(isStyled);
}

/** The photographs of a `photo` reveal. */
export function revealPhotos(root: Element): StyledElement[] {
  return Array.from(root.querySelectorAll(`[${REVEAL_PHOTO_ATTRIBUTE}]`)).filter(isStyled);
}

/** Whether this browser can reveal at all; without either API every block is simply shown. */
export function motionSupported(): boolean {
  return typeof IntersectionObserver === 'function' && typeof Element === 'function' && typeof Element.prototype.animate === 'function';
}

type StyledElement = Element & ElementCSSInlineStyle;

function isStyled(element: Element): element is StyledElement {
  return 'style' in element && typeof (element as StyledElement).style?.setProperty === 'function';
}

/* ---- One block -------------------------------------------------------------------------------- */

const MOVED = ['opacity', 'transform', 'transition'] as const;

/** One registered block. Closures rather than a class: the minifier shortens every name inside. */
interface Controller {
  /** "pending" until the first report. */
  state(): 'pending' | RevealState;
  hide(): void;
  play(): void;
  settle(): void;
  /** Final state at once, from any state. */
  finish(): void;
  /** Unmounted, or its route hidden by `<Activity>`: a hidden block is shown; a pending one is let go. */
  release(): void;
}

function createController(root: HTMLElement, { stagger, photo, rise }: RevealOptions, animator: RevealAnimator): Controller {
  let state: 'pending' | RevealState = 'pending';
  let targets: [element: StyledElement, fades: boolean][] = [];
  let photos: StyledElement[] = [];
  let running: RevealAnimation[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** Each moved element's own inline values of MOVED, and whether it had a style attribute at all. */
  const saved = new Map<StyledElement, [values: string[], attribute: boolean]>();
  const from = `translateY(${rise}px)`;
  const photoFrom = `scale(${PHOTO_ZOOM})`;

  const mark = (next: RevealState) => {
    state = next;
    root.setAttribute('data-reveal', next);
  };
  const set = (element: StyledElement, opacity: boolean, transform: string) => {
    if (!saved.has(element)) saved.set(element, [MOVED.map((name) => element.style.getPropertyValue(name)), element.hasAttribute('style')]);
    // `transition: none` while hidden: a card's own hover transition must not animate the hiding,
    // nor (where a browser takes the before-change style without the animation) the hand-over at the end.
    element.style.setProperty('transition', 'none');
    if (opacity) element.style.setProperty('opacity', '0');
    element.style.setProperty('transform', transform);
  };
  const detach = () => {
    unobserve(root);
    root.removeEventListener('focusin', finish);
    clearTimeout(timer);
    if (controllers.get(root) === controller) controllers.delete(root);
    if (controllers.size === 0) uninstall();
  };
  const settle = () => {
    mark('done');
    detach();
  };
  /** Starts the targets' animations (the block is "playing"). */
  const run = (animate: RevealAnimate) => {
    let longest = 0;
    const start = (element: StyledElement, keyframes: Record<string, string[]>, duration: number, ease: CubicBezier, delay: number) => {
      longest = Math.max(longest, delay + duration);
      running.push(animate(element, keyframes, { duration, ease, delay }));
    };
    try {
      targets.forEach(([element, fades], index) =>
        start(element, fades ? { opacity: ['0', '1'], transform: [from, 'none'] } : { transform: [from, 'none'] }, DUR.reveal, EASE_OUT, staggerDelay(index)),
      );
      for (const element of photos) {
        start(element, { opacity: ['0', '1'], transform: [photoFrom, 'none'] }, DUR.photo, EASE_SETTLE, staggerDelay(targets.findIndex(([target]) => target.contains(element))));
      }
    } catch {
      return finish();
    }
    Promise.all(running.map((animation) => animation.finished)).then(finish, finish);
    // If a promise never settles (a browser that drops an animation), the block is still shown.
    timer = setTimeout(finish, Math.ceil((longest + 0.5) * 1000));
  };
  function finish() {
    if (state === 'done') return;
    for (const animation of running) {
      try {
        animation.cancel();
      } catch {
        // Already finished or detached: the styles below are what matters.
      }
    }
    running = [];
    for (const [element, [values, attribute]] of saved) {
      MOVED.forEach((name, i) => (values[i] ? element.style.setProperty(name, values[i]) : element.style.removeProperty(name)));
      // Leave the element as the server sent it: no empty `style=""` where there was no attribute.
      if (!attribute && element.style.length === 0) {
        // Read it first (integration, round 14; M-T6): Chromium writes a changed inline style into the
        // attribute lazily, so `removeAttribute` alone can find nothing to remove, and the next read
        // then writes back an empty `style=""` (seen once Motion's `onfinish` sets the final values).
        element.getAttribute('style');
        element.removeAttribute('style');
      }
    }
    saved.clear();
    settle();
  }

  const controller: Controller = {
    state: () => state,
    settle,
    finish,
    hide() {
      targets = revealTargets(root, stagger).map((element) => [element, mayFade(element)]);
      photos = photo ? revealPhotos(root) : [];
      if (targets.length === 0) return settle();
      for (const [element, fades] of targets) set(element, fades, from);
      for (const element of photos) set(element, true, photoFrom);
      mark('hidden');
      root.addEventListener('focusin', finish);
      observers().line.observe(root);
      // Motion's animator is needed from now on: ask for it while the visitor reads the first screen.
      void animator.load();
    },
    play() {
      if (state !== 'hidden') return;
      mark('playing');
      unobserve(root);
      const animate = animator.current();
      if (animate) return run(animate);
      // Not here yet: wait a moment for it, then show the block as it is rather than keep it hidden.
      timer = setTimeout(finish, ANIMATOR_WAIT);
      void animator.load().then((late) => {
        if (state !== 'playing' || running.length > 0) return;
        clearTimeout(timer);
        if (late) run(late);
        else finish();
      });
    },
    release() {
      if (state === 'hidden' || state === 'playing') finish();
      else detach();
    },
  };
  return controller;
}

/* ---- The shared observers and listeners -------------------------------------------------------- */

const controllers = /* @__PURE__ */ new Map<Element, Controller>();
let shared: { sight: IntersectionObserver; line: IntersectionObserver } | null = null;
let stopListening: (() => void) | null = null;

/**
 * Two observers for every block on the page. `sight` (the window, thresholds 0 and 12 %) makes the
 * first-report decision and plays a block once 12 % of it is in view. `line` (the window less its
 * bottom 12 %) plays a hidden block once its top has risen 12 % of the window's height into view, which
 * comes first for a block taller than about the window.
 */
function observers(): { sight: IntersectionObserver; line: IntersectionObserver } {
  return (shared ??= {
    sight: new IntersectionObserver(onReports, { threshold: [0, REVEAL_AT] }),
    line: new IntersectionObserver(onReports, { rootMargin: `0px 0px -${Math.round(REVEAL_AT * 100)}% 0px`, threshold: 0 }),
  });
}

function unobserve(element: Element): void {
  shared?.sight.unobserve(element);
  shared?.line.unobserve(element);
}

/** The observers' callback. Reads only the entries' own numbers (no layout read, spec 7.2). */
function onReports(entries: IntersectionObserverEntry[], observer: IntersectionObserver): void {
  const viewportHeight = window.innerHeight;
  const fromSight = observer === shared?.sight;
  let reduced: boolean | undefined;
  for (const { target, boundingClientRect, isIntersecting, intersectionRatio } of entries) {
    const controller = controllers.get(target);
    const state = controller?.state();
    if (state === 'pending' && fromSight) {
      reduced ??= prefersReducedMotion();
      if (!reduced && shouldHide(boundingClientRect.top, viewportHeight)) controller!.hide();
      else controller!.settle();
    } else if (state === 'hidden') {
      if (boundingClientRect.bottom <= 0) controller!.finish();
      else if (isIntersecting && (!fromSight || intersectionRatio >= REVEAL_AT)) controller!.play();
    }
  }
}

function finishAll(): void {
  for (const controller of [...controllers.values()]) {
    if (controller.state() !== 'pending') controller.finish();
  }
}

function install(): void {
  if (stopListening) return;
  const unsubscribe = subscribeReducedMotion(() => {
    if (prefersReducedMotion()) finishAll();
  });
  addEventListener('beforeprint', finishAll);
  stopListening = () => {
    unsubscribe();
    removeEventListener('beforeprint', finishAll);
  };
}

function uninstall(): void {
  stopListening?.();
  stopListening = null;
}

/**
 * Starts the reveal of one block (from `Reveal`'s effect). Returns the clean-up for the effect.
 * A block already "done" stays done (an `<Activity>` route shown again re-runs its effects).
 */
export function registerReveal(root: HTMLElement, options: Partial<RevealOptions>, animator: RevealAnimator): () => void {
  if (root.getAttribute('data-reveal') === 'done') return noop;
  if (!motionSupported() || prefersReducedMotion()) {
    root.setAttribute('data-reveal', 'done');
    return noop;
  }
  controllers.get(root)?.release();
  const controller = createController(root, { stagger: false, photo: false, rise: RISE, ...options }, animator);
  controllers.set(root, controller);
  install();
  observers().sight.observe(root);
  return controller.release;
}

function noop(): void {}

/** Tests only: forget the shared observers so each test starts clean. */
export function resetRevealEngine(): void {
  for (const controller of [...controllers.values()]) controller.release();
  controllers.clear();
  shared?.sight.disconnect();
  shared?.line.disconnect();
  shared = null;
  uninstall();
}
