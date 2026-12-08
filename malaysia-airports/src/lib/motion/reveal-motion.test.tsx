// @vitest-environment jsdom
/**
 * `Reveal` with Motion's real animator (`animate` of `motion/mini`, loaded on demand by
 * `./reveal-animator.ts` exactly as in the browser; not a stand-in): what reaches the
 * Web Animations API (keyframes, milliseconds, the cubic-bezier, `fill: both`), and the hand-over at
 * the end (Motion commits the final values, `Reveal` then removes them so the stylesheet rules again).
 * jsdom has no `Element.prototype.animate`; a recording stand-in plays the browser's part.
 */
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FakeIntersectionObserver, installMatchMedia, type FakeMatchMedia } from '@/lib/testing/dom';
import { resetRevealEngine } from './reveal-engine';
import { revealAnimator } from './reveal-animator';
import { Reveal } from './reveal';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

interface WaapiCall {
  element: Element;
  keyframes: Record<string, unknown>;
  options: KeyframeAnimationOptions;
  animation: { onfinish: (() => void) | null; cancelled: boolean };
}
const waapi: WaapiCall[] = [];

function fakeAnimate(this: Element, keyframes: Record<string, unknown>, options: KeyframeAnimationOptions) {
  const animation = {
    onfinish: null as (() => void) | null,
    cancelled: false,
    currentTime: 0,
    playState: 'running',
    effect: { getComputedTiming: () => ({ duration: Number(options.duration) }) },
    cancel() {
      animation.cancelled = true;
    },
    play() {},
    pause() {},
    finish() {
      animation.onfinish?.();
    },
    commitStyles() {},
  };
  waapi.push({ element: this, keyframes, options, animation });
  return animation;
}

let media: FakeMatchMedia;
let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  media = installMatchMedia(false);
  FakeIntersectionObserver.install();
  Element.prototype.animate = fakeAnimate as unknown as Element['animate'];
  waapi.length = 0;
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
});

describe('Reveal on Motion (motion/mini, on demand)', () => {
  it('drives WAAPI with the tokens and leaves no inline style behind', async () => {
    await act(async () =>
      root.render(
        <Reveal as="ul" stagger>
          <li>One</li>
          <li>Two</li>
        </Reveal>,
      ),
    );
    const element = host.querySelector('ul')!;
    const sight = FakeIntersectionObserver.instances.find((o) => o.thresholds.length === 2)!;
    expect(revealAnimator.current(), 'not loaded before a block hides').toBeNull();
    await act(async () => sight.report(element, { top: window.innerHeight + 10 }));
    // Hiding asked for Motion's animator (a dynamic import): it has arrived before the scroll.
    await act(async () => {
      await revealAnimator.load();
    });
    expect(revealAnimator.current()).toBeTypeOf('function');
    await act(async () => sight.report(element, { top: 200, isIntersecting: true, intersectionRatio: 0.5 }));

    // One WAAPI animation per property per child: opacity and transform.
    expect(waapi).toHaveLength(4);
    const second = waapi.filter((call) => call.element === element.children[1]);
    expect(second.map((call) => Object.keys(call.keyframes)[0]).sort()).toEqual(['opacity', 'transform']);
    for (const call of second) {
      expect(call.options).toMatchObject({ duration: 700, delay: 60, fill: 'both', easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
    expect(second.find((call) => 'transform' in call.keyframes)?.keyframes.transform).toEqual(['translateY(24px)', 'none']);
    expect(element.dataset.reveal).toBe('playing');

    // The browser finishes every animation: Motion commits the end values, then Reveal removes them.
    await act(async () => waapi.forEach((call) => call.animation.onfinish?.()));
    expect(element.dataset.reveal).toBe('done');
    for (const item of Array.from(element.children)) expect(item.getAttribute('style')).toBeNull();
  });
});
