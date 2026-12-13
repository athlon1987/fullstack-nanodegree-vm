// @vitest-environment jsdom
/**
 * Round 15 (S0.3, spec 2.4 LN-1b, LN-T3): `ScrollChrome` writes `data-scroll-chrome` on `<html>`
 * from the page type (`data-page`, written by `PageType`) and the scroll position: local-nav mode on
 * airport, directory and corporate pages, compact mode on short windows and at large text, nothing
 * elsewhere. jsdom has no layout: the scroll position, the frame and the header's size are stubbed.
 */
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installMatchMedia, type FakeMatchMedia } from '@/lib/testing/dom';
import { resetPageTypeClaims } from '@/components/common/page-type-store';
import { ScrollChrome } from './scroll-chrome';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const html = document.documentElement;
let host: HTMLDivElement;
let root: Root;
let media: FakeMatchMedia;
let y = 0;

/** Scrolls to `to` and runs the frame the scroll handler asked for. */
async function scrollTo(to: number) {
  y = to;
  await act(async () => {
    window.dispatchEvent(new Event('scroll'));
  });
}

async function setPage(type: string | null) {
  await act(async () => {
    if (type === null) html.removeAttribute('data-page');
    else html.setAttribute('data-page', type);
    // The MutationObserver reports on a microtask.
    await Promise.resolve();
  });
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  media = installMatchMedia(false);
  y = 0;
  Object.defineProperty(window, 'scrollY', { configurable: true, get: () => y });
  // The frame runs at once; it returns 0 so the handler's "frame pending" flag is clear afterwards.
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0);
    return 0;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  // The concept banner (32 px) above a 60 px header: the header's natural position ends at 92 px.
  document.body.innerHTML = '<div data-concept-banner></div><header data-site-header></header><div id="host"></div>';
  const banner = document.querySelector('[data-concept-banner]') as HTMLElement;
  banner.getBoundingClientRect = () => ({ bottom: 32 - y }) as DOMRect;
  Object.defineProperty(document.querySelector('[data-site-header]'), 'offsetHeight', { configurable: true, value: 60 });
  host = document.getElementById('host') as HTMLDivElement;
  root = createRoot(host);
  html.removeAttribute('data-page');
  html.removeAttribute('data-scroll-chrome');
  html.removeAttribute('data-compact-chrome');
  html.removeAttribute('data-text-size');
});

afterEach(() => {
  act(() => root.unmount());
  vi.useRealTimers();
  vi.unstubAllGlobals();
  media.uninstall();
  resetPageTypeClaims();
  html.removeAttribute('data-page');
  document.body.innerHTML = '';
});

describe('ScrollChrome', () => {
  it('writes no page type of its own, and no scroll state on a plain page', () => {
    act(() => root.render(<ScrollChrome />));
    expect(html.hasAttribute('data-page')).toBe(false);
    expect(html.hasAttribute('data-scroll-chrome')).toBe(false);
  });

  it('before any page has claimed a type (the shell hydrates first), the marker in the server HTML decides', () => {
    document.body.insertAdjacentHTML('beforeend', '<span hidden data-page-type="corporate"></span>');
    act(() => root.render(<ScrollChrome />));
    expect(html.getAttribute('data-scroll-chrome')).toBe('top');
  });

  it('on an airport page: top, hidden after scrolling down, revealed after 48 px up, hidden again', async () => {
    html.setAttribute('data-page', 'airport');
    act(() => root.render(<ScrollChrome />));
    expect(html.getAttribute('data-scroll-chrome')).toBe('top');
    await scrollTo(600);
    expect(html.getAttribute('data-scroll-chrome')).toBe('hidden');
    await scrollTo(500);
    expect(html.getAttribute('data-scroll-chrome')).toBe('revealed');
    await scrollTo(700);
    expect(html.getAttribute('data-scroll-chrome')).toBe('hidden');
    await scrollTo(40);
    expect(html.getAttribute('data-scroll-chrome')).toBe('top');
  });

  it('follows the page type as the reader navigates: corporate on, help off, directory on', async () => {
    act(() => root.render(<ScrollChrome />));
    expect(html.hasAttribute('data-scroll-chrome')).toBe(false);
    await setPage('corporate');
    expect(html.getAttribute('data-scroll-chrome')).toBe('top');
    await setPage('page');
    expect(html.hasAttribute('data-scroll-chrome')).toBe(false);
    y = 800;
    await setPage('directory');
    // A page that opens mid-way (a fragment) starts hidden.
    expect(html.getAttribute('data-scroll-chrome')).toBe('hidden');
  });

  it('home and notices keep the plain sticky header (no state)', async () => {
    act(() => root.render(<ScrollChrome />));
    for (const type of ['home', 'notices']) {
      await setPage(type);
      await scrollTo(900);
      expect(html.hasAttribute('data-scroll-chrome')).toBe(false);
    }
  });

  it('focus moving into the header brings it back; focus moving elsewhere does not reveal it', async () => {
    html.setAttribute('data-page', 'airport');
    document.body.insertAdjacentHTML('beforeend', '<main><a id="far" href="#x">far</a></main>');
    act(() => root.render(<ScrollChrome />));
    await scrollTo(900);
    expect(html.getAttribute('data-scroll-chrome')).toBe('hidden');
    // Focus moves to a link higher up the page: the browser scrolls up 400 px; the header stays away.
    act(() => document.getElementById('far')?.dispatchEvent(new FocusEvent('focusin', { bubbles: true })));
    await scrollTo(500);
    expect(html.getAttribute('data-scroll-chrome')).toBe('hidden');
    // Into the header: it comes back.
    act(() => document.querySelector('[data-site-header]')?.dispatchEvent(new FocusEvent('focusin', { bubbles: true })));
    expect(html.getAttribute('data-scroll-chrome')).toBe('revealed');
  });

  it('compact mode (a short window) wins on any page, and stopping brings the bar back', async () => {
    media.set(true);
    act(() => root.render(<ScrollChrome />));
    expect(html.getAttribute('data-compact-chrome')).toBe('true');
    expect(html.getAttribute('data-scroll-chrome')).toBe('top');
    await scrollTo(600);
    expect(html.getAttribute('data-scroll-chrome')).toBe('hidden');
    await scrollTo(580);
    expect(html.getAttribute('data-scroll-chrome')).toBe('revealed');
    act(() => vi.advanceTimersByTime(800));
    expect(html.getAttribute('data-scroll-chrome')).toBe('top');
    media.set(false);
    expect(html.hasAttribute('data-compact-chrome')).toBe(false);
    expect(html.hasAttribute('data-scroll-chrome')).toBe(false);
  });

  it('removes its attributes when unmounted', () => {
    html.setAttribute('data-page', 'airport');
    act(() => root.render(<ScrollChrome />));
    expect(html.hasAttribute('data-scroll-chrome')).toBe(true);
    act(() => root.render(<div />));
    expect(html.hasAttribute('data-scroll-chrome')).toBe(false);
  });
});
