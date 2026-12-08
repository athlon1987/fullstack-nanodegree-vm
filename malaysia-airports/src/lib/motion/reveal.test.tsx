// @vitest-environment jsdom
/**
 * `Reveal`'s decisions (spec 7.2 item 1, 7.5; M-T2, M-T3, M-T5, M-T7, M-T8, M-T14 at unit level).
 * jsdom has no IntersectionObserver and no Web Animations: the observer is a hand-driven fake
 * (`@/lib/testing/dom`) and Motion's `animate` is a recording stand-in, so each test decides exactly
 * what the browser reports and when an animation ends.
 */
import { Activity, act, StrictMode, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeIntersectionObserver, installMatchMedia, type FakeMatchMedia, type ReportInit } from '@/lib/testing/dom';
import { ANIMATOR_WAIT, mayFade, resetRevealEngine, shouldHide, staggerDelay } from './reveal-engine';
import { Reveal } from './reveal';
import { DUR, EASE_OUT, EASE_SETTLE, revealPhoto } from './tokens';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/* ---- Motion stand-in: every animate() call is recorded and ends when the test says so ---------- */

interface Call {
  target: Element;
  keyframes: Record<string, string[]>;
  options: { duration: number; delay: number; ease: readonly number[] };
  resolve: () => void;
  reject: (error: unknown) => void;
  cancelled: boolean;
}
const calls: Call[] = [];
let animateThrows = false;

const fakeAnimate = vi.fn((target: Element, keyframes: Call['keyframes'], options: Call['options']) => {
  if (animateThrows) throw new Error('WAAPI failed');
  let resolve!: () => void;
  let reject!: (error: unknown) => void;
  const finished = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  const call: Call = { target, keyframes, options, resolve, reject, cancelled: false };
  calls.push(call);
  return {
    finished,
    cancel: () => {
      call.cancelled = true;
    },
  };
});

/**
 * Motion's animator, loaded on demand (`./reveal-animator.ts`): here it is always there unless a test
 * says otherwise (`animatorState`), and every request for it is counted.
 */
const animatorState = { ready: true, pending: null as null | { resolve: (animate: typeof fakeAnimate | null) => void }, loads: 0 };
vi.mock('./reveal-animator', () => ({
  revealAnimator: {
    current: () => (animatorState.ready ? fakeAnimate : null),
    load: () => {
      animatorState.loads += 1;
      if (animatorState.ready) return Promise.resolve(fakeAnimate);
      return new Promise((resolve) => (animatorState.pending = { resolve }));
    },
  },
}));

/* ---- Rendering --------------------------------------------------------------------------------- */

let media: FakeMatchMedia;
let host: HTMLDivElement;
let root: Root;
const VIEWPORT = window.innerHeight; // 768 in jsdom

beforeEach(() => {
  media = installMatchMedia(false);
  FakeIntersectionObserver.install();
  Element.prototype.animate = vi.fn() as unknown as Element['animate'];
  document.documentElement.removeAttribute('data-motion');
  calls.length = 0;
  animateThrows = false;
  fakeAnimate.mockClear();
  animatorState.ready = true;
  animatorState.pending = null;
  animatorState.loads = 0;
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  resetRevealEngine();
  FakeIntersectionObserver.uninstall();
  media.uninstall();
  Reflect.deleteProperty(Element.prototype, 'animate');
  vi.useRealTimers();
});

async function render(node: ReactNode): Promise<HTMLElement> {
  await act(async () => root.render(node));
  return host.querySelector('[data-reveal]') as HTMLElement;
}

/** The shared observers: `sight` (thresholds 0 and 12 %) and `line` (the window less its bottom 12 %). */
function observers() {
  const sight = FakeIntersectionObserver.instances.find((o) => o.thresholds.length === 2);
  const line = FakeIntersectionObserver.instances.find((o) => o.rootMargin.includes('-12%'));
  return { sight, line };
}

async function report(which: 'sight' | 'line', target: Element, init: ReportInit): Promise<void> {
  await act(async () => observers()[which]?.report(target, init));
}

const BELOW: ReportInit = { top: VIEWPORT + 40 };
const grid = (count: number, extra?: ReactNode) => (
  <Reveal as="ul" stagger className="grid">
    {Array.from({ length: count }, (_, i) => (
      <li key={i}>Card {i + 1}</li>
    ))}
    {extra}
  </Reveal>
);
const items = (element: Element) => Array.from(element.children) as HTMLElement[];
const finishAll = () => act(async () => calls.forEach((call) => call.resolve()));

/* ---- Pure decisions ---------------------------------------------------------------------------- */

describe('decisions', () => {
  it('hides only what is wholly below the window: one pixel in view is never hidden', () => {
    expect(shouldHide(VIEWPORT, VIEWPORT)).toBe(true);
    expect(shouldHide(VIEWPORT + 300, VIEWPORT)).toBe(true);
    expect(shouldHide(VIEWPORT - 1, VIEWPORT)).toBe(false);
    expect(shouldHide(0, VIEWPORT)).toBe(false);
    expect(shouldHide(-500, VIEWPORT)).toBe(false);
  });

  it('staggers 60 ms apart, the sixth and later sharing the sixth delay', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 11].map(staggerDelay).map((s) => Math.round(s * 1000))).toEqual([0, 60, 120, 180, 240, 300, 300, 300]);
  });

  it('never fades text over media', () => {
    document.body.innerHTML = '<div class="on-media"><p id="a">x</p></div><div id="b"><span class="on-media">y</span></div><div id="c">z</div>';
    expect(mayFade(document.getElementById('a')!)).toBe(false);
    expect(mayFade(document.getElementById('b')!)).toBe(false);
    expect(mayFade(document.getElementById('c')!)).toBe(true);
    document.body.innerHTML = '';
  });
});

/* ---- Server HTML ------------------------------------------------------------------------------- */

describe('server HTML', () => {
  it('carries data-reveal only: no inline style, nothing hidden', () => {
    const html = renderToStaticMarkup(
      <Reveal as="section" stagger photo aria-labelledby="t" className="grid">
        <h2 id="t">Title</h2>
        <p>Body</p>
      </Reveal>,
    );
    expect(html).toBe('<section aria-labelledby="t" class="grid" data-reveal=""><h2 id="t">Title</h2><p>Body</p></section>');
    expect(html).not.toMatch(/style=|opacity|translate/);
  });
});

/* ---- Static paths ------------------------------------------------------------------------------ */

describe('stays static', () => {
  it("under the site's Reduce motion setting", async () => {
    document.documentElement.setAttribute('data-motion', 'reduce');
    const element = await render(grid(3));
    expect(element.dataset.reveal).toBe('done');
    expect(observers().sight?.targets.size ?? 0).toBe(0);
    expect(element.outerHTML).not.toContain('style=');
  });

  it("under the operating system's reduced-motion setting", async () => {
    media.set(true);
    const element = await render(grid(3));
    expect(element.dataset.reveal).toBe('done');
    expect(element.outerHTML).not.toContain('style=');
  });

  it('without IntersectionObserver or the Web Animations API', async () => {
    FakeIntersectionObserver.uninstall();
    let element = await render(grid(2));
    expect(element.dataset.reveal).toBe('done');
    await act(async () => root.unmount());
    root = createRoot(host);
    FakeIntersectionObserver.install();
    Reflect.deleteProperty(Element.prototype, 'animate');
    element = await render(grid(2));
    expect(element.dataset.reveal).toBe('done');
    expect(element.outerHTML).not.toContain('style=');
  });

  it('when any part is in view at the first report, even one pixel, or above the window', async () => {
    for (const top of [0, VIEWPORT - 1, -900]) {
      const element = await render(grid(3));
      await report('sight', element, { top, isIntersecting: top > -200, intersectionRatio: 0.01 });
      expect(element.dataset.reveal, `top ${top}`).toBe('done');
      expect(element.outerHTML).not.toContain('style=');
      expect(observers().sight?.targets.has(element)).toBe(false);
      await act(async () => root.unmount());
      root = createRoot(host);
    }
  });

  it('decides on the first report of the whole-window observer only', async () => {
    const element = await render(grid(2));
    await report('line', element, BELOW); // not observed by `line` yet: nothing happens
    expect(element.dataset.reveal).toBe('');
    await report('sight', element, { top: 10, isIntersecting: true, intersectionRatio: 1 });
    expect(element.dataset.reveal).toBe('done');
  });
});

/* ---- Hiding below the fold and playing --------------------------------------------------------- */

describe('below the fold', () => {
  it('hides each child of a staggered block (opacity 0, 24 px lower), never the block itself', async () => {
    const element = await render(grid(3));
    await report('sight', element, BELOW);
    expect(element.dataset.reveal).toBe('hidden');
    expect(element.getAttribute('style')).toBeNull();
    for (const item of items(element)) {
      expect(item.style.opacity).toBe('0');
      expect(item.style.transform).toBe('translateY(24px)');
      expect(item.style.transition).toBe('none');
    }
  });

  it('hides a block as one, and rises by the given distance', async () => {
    const element = await render(
      <Reveal as="section" rise={16}>
        <p>Notice</p>
      </Reveal>,
    );
    await report('sight', element, BELOW);
    expect(element.style.opacity).toBe('0');
    expect(element.style.transform).toBe('translateY(16px)');
  });

  it('moves text over media without fading it', async () => {
    const element = await render(
      grid(
        1,
        <li key="media" className="on-media">
          Over a photograph
        </li>,
      ),
    );
    await report('sight', element, BELOW);
    const [plain, overMedia] = items(element);
    expect(plain.style.opacity).toBe('0');
    expect(overMedia.style.opacity).toBe('');
    expect(overMedia.style.transform).toBe('translateY(24px)');
  });

  it('plays once 12 % of it is in view, 700 ms with EASE_OUT, 60 ms apart and capped at the sixth', async () => {
    const element = await render(grid(8));
    await report('sight', element, BELOW);
    await report('sight', element, { top: VIEWPORT - 20, isIntersecting: true, intersectionRatio: 0.05 });
    expect(calls).toHaveLength(0);
    await report('sight', element, { top: VIEWPORT - 60, isIntersecting: true, intersectionRatio: 0.12 });
    expect(element.dataset.reveal).toBe('playing');
    expect(calls).toHaveLength(8);
    expect(calls.map((call) => Math.round(call.options.delay * 1000))).toEqual([0, 60, 120, 180, 240, 300, 300, 300]);
    for (const call of calls) {
      expect(call.options.duration).toBe(DUR.reveal);
      expect(call.options.ease).toEqual(EASE_OUT);
      expect(call.keyframes).toEqual({ opacity: ['0', '1'], transform: ['translateY(24px)', 'none'] });
    }
    await finishAll();
    expect(element.dataset.reveal).toBe('done');
    for (const item of items(element)) expect(item.getAttribute('style')).toBeNull();
  });

  it('plays a tall block once it has come 12 % of the window into view (the second observer)', async () => {
    const element = await render(grid(3));
    await report('sight', element, { ...BELOW, height: 6000 });
    expect(observers().line?.targets.has(element)).toBe(true);
    await report('line', element, { top: VIEWPORT - 100, height: 6000, isIntersecting: true, intersectionRatio: 0.002 });
    expect(element.dataset.reveal).toBe('playing');
    expect(calls).toHaveLength(3);
  });

  it('puts back inline styles the children had before', async () => {
    const element = await render(
      <Reveal as="ul" stagger>
        <li style={{ opacity: 0.5, transform: 'rotate(2deg)' }}>Tilted</li>
      </Reveal>,
    );
    await report('sight', element, BELOW);
    const [item] = items(element);
    expect(item.style.opacity).toBe('0');
    await report('sight', element, { top: 100, isIntersecting: true, intersectionRatio: 1 });
    await finishAll();
    expect(item.style.opacity).toBe('0.5');
    expect(item.style.transform).toBe('rotate(2deg)');
    expect(item.style.transition).toBe('');
  });

  it('fades photographs up from midnight with their card (1.1 s, EASE_SETTLE, scale 1.06)', async () => {
    const element = await render(
      <Reveal as="ul" stagger photo>
        <li>No photo</li>
        <li>
          {/* Any element can be the photograph (next/image renders an <img>). */}
          <span className="photo" {...revealPhoto} />
        </li>
      </Reveal>,
    );
    await report('sight', element, BELOW);
    const image = element.querySelector<HTMLElement>('.photo')!;
    expect(image.style.opacity).toBe('0');
    expect(image.style.transform).toBe('scale(1.06)');
    await report('sight', element, { top: 100, isIntersecting: true, intersectionRatio: 0.5 });
    const photoCall = calls.find((call) => call.target === image)!;
    expect(photoCall.options).toMatchObject({ duration: DUR.photo, ease: EASE_SETTLE, delay: 0.06 });
    expect(photoCall.keyframes).toEqual({ opacity: ['0', '1'], transform: ['scale(1.06)', 'none'] });
    await finishAll();
    expect(image.getAttribute('style')).toBeNull();
  });

  it('never replays: a revealed block mounted again (an <Activity> route shown again) stays done', async () => {
    const element = await render(<Activity mode="visible">{grid(2)}</Activity>);
    await report('sight', element, BELOW);
    await report('sight', element, { top: 100, isIntersecting: true, intersectionRatio: 1 });
    await finishAll();
    expect(element.dataset.reveal).toBe('done');
    await act(async () => root.render(<Activity mode="hidden">{grid(2)}</Activity>));
    await act(async () => root.render(<Activity mode="visible">{grid(2)}</Activity>));
    expect(host.querySelector('[data-reveal]')).toBe(element);
    expect(element.dataset.reveal).toBe('done');
    expect(observers().sight?.targets.has(element)).toBe(false);
    expect(calls).toHaveLength(2);
  });

  it('a route hidden by <Activity> while its block waits below shows the block for good', async () => {
    const element = await render(<Activity mode="visible">{grid(2)}</Activity>);
    await report('sight', element, BELOW);
    await act(async () => root.render(<Activity mode="hidden">{grid(2)}</Activity>));
    expect(element.dataset.reveal).toBe('done');
    for (const item of items(element)) expect(item.getAttribute('style')).toBeNull();
  });

  it('survives development double effects (Strict Mode) and still decides once', async () => {
    const element = await render(<StrictMode>{grid(2)}</StrictMode>);
    expect(observers().sight?.targets.has(element)).toBe(true);
    await report('sight', element, BELOW);
    expect(element.dataset.reveal).toBe('hidden');
  });
});

/* ---- Every path that hides has a path that shows ----------------------------------------------- */

describe('shows at once', () => {
  async function hiddenGrid(): Promise<HTMLElement> {
    const element = await render(
      <Reveal as="ul" stagger>
        <li>
          <a href="#one">One</a>
        </li>
        <li>Two</li>
      </Reveal>,
    );
    await report('sight', element, BELOW);
    expect(element.dataset.reveal).toBe('hidden');
    return element;
  }
  const isShown = (element: HTMLElement) => element.dataset.reveal === 'done' && items(element).every((item) => item.getAttribute('style') === null);

  it('when keyboard focus lands inside, before the next frame', async () => {
    const element = await hiddenGrid();
    element.querySelector('a')!.focus();
    expect(isShown(element)).toBe(true);
  });

  it('before printing', async () => {
    const element = await hiddenGrid();
    window.dispatchEvent(new Event('beforeprint'));
    expect(isShown(element)).toBe(true);
  });

  it('when reduced motion switches on while it waits (site setting)', async () => {
    const element = await hiddenGrid();
    await act(async () => document.documentElement.setAttribute('data-motion', 'reduce'));
    expect(isShown(element)).toBe(true);
  });

  it('when reduced motion switches on mid-animation (system setting)', async () => {
    const element = await hiddenGrid();
    await report('sight', element, { top: 100, isIntersecting: true, intersectionRatio: 1 });
    expect(element.dataset.reveal).toBe('playing');
    media.set(true);
    expect(isShown(element)).toBe(true);
    expect(calls.every((call) => call.cancelled)).toBe(true);
  });

  it('when animate() throws', async () => {
    const element = await hiddenGrid();
    animateThrows = true;
    await report('sight', element, { top: 100, isIntersecting: true, intersectionRatio: 1 });
    expect(isShown(element)).toBe(true);
  });

  it("when the animation's promise rejects", async () => {
    const element = await hiddenGrid();
    await report('sight', element, { top: 100, isIntersecting: true, intersectionRatio: 1 });
    await act(async () => calls[0].reject(new Error('cancelled')));
    expect(isShown(element)).toBe(true);
  });

  it('when a promise never settles (safety timer)', async () => {
    vi.useFakeTimers();
    const element = await hiddenGrid();
    await report('sight', element, { top: 100, isIntersecting: true, intersectionRatio: 1 });
    expect(element.dataset.reveal).toBe('playing');
    await act(async () => vi.advanceTimersByTime(1300));
    expect(isShown(element)).toBe(true);
  });

  it('when it is scrolled past in one jump (no animation for a block above the window)', async () => {
    const element = await hiddenGrid();
    await report('sight', element, { top: -900, height: 300 });
    expect(isShown(element)).toBe(true);
    expect(calls).toHaveLength(0);
  });

  it('when it unmounts', async () => {
    const element = await hiddenGrid();
    const [first] = items(element);
    await act(async () => root.render(<p>Gone</p>));
    expect(first.getAttribute('style')).toBeNull();
    expect(element.dataset.reveal).toBe('done');
  });
});

/* ---- Motion's animator, loaded on demand (A5) -------------------------------------------------- */

describe("Motion's animator", () => {
  it('is asked for only once a block hides: never for a block in view, never under reduced motion', async () => {
    let element = await render(grid(2));
    await report('sight', element, { top: 10, isIntersecting: true, intersectionRatio: 1 });
    expect(element.dataset.reveal).toBe('done');
    expect(animatorState.loads).toBe(0);
    await act(async () => root.unmount());
    root = createRoot(host);

    media.set(true);
    element = await render(grid(2));
    expect(element.dataset.reveal).toBe('done');
    expect(animatorState.loads).toBe(0);
    await act(async () => root.unmount());
    root = createRoot(host);

    media.set(false);
    element = await render(grid(2));
    await report('sight', element, BELOW);
    expect(element.dataset.reveal).toBe('hidden');
    expect(animatorState.loads).toBe(1);
  });

  it('arriving late: the block waits for it and then plays', async () => {
    animatorState.ready = false;
    const element = await render(grid(2));
    await report('sight', element, BELOW);
    await report('sight', element, { top: 100, isIntersecting: true, intersectionRatio: 1 });
    expect(element.dataset.reveal).toBe('playing');
    expect(calls).toHaveLength(0);
    expect(items(element)[0].style.opacity).toBe('0');
    await act(async () => animatorState.pending!.resolve(fakeAnimate));
    expect(calls.map((call) => call.target)).toEqual(items(element));
    await finishAll();
    expect(element.dataset.reveal).toBe('done');
    expect(items(element).every((item) => item.getAttribute('style') === null)).toBe(true);
  });

  it(`not there within ${ANIMATOR_WAIT} ms, or not loadable: the block is shown without animation`, async () => {
    vi.useFakeTimers();
    animatorState.ready = false;
    let element = await render(grid(2));
    await report('sight', element, BELOW);
    await report('sight', element, { top: 100, isIntersecting: true, intersectionRatio: 1 });
    await act(async () => vi.advanceTimersByTime(ANIMATOR_WAIT));
    expect(element.dataset.reveal).toBe('done');
    expect(items(element).every((item) => item.getAttribute('style') === null)).toBe(true);
    // It arrives after all: nothing plays any more.
    await act(async () => animatorState.pending!.resolve(fakeAnimate));
    expect(calls).toHaveLength(0);
    await act(async () => root.unmount());
    root = createRoot(host);

    element = await render(grid(2));
    await report('sight', element, BELOW);
    await report('sight', element, { top: 100, isIntersecting: true, intersectionRatio: 1 });
    await act(async () => animatorState.pending!.resolve(null)); // the chunk failed
    expect(element.dataset.reveal).toBe('done');
    expect(items(element).every((item) => item.getAttribute('style') === null)).toBe(true);
    expect(calls).toHaveLength(0);
  });
});
