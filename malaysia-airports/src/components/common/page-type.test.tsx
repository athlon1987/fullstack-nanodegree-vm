// @vitest-environment jsdom
/**
 * Round 15 (S0.3, spec 7.3, LN-1c, HO-6): the page type on `<html data-page>`. A page declares it
 * with `<PageType>`; the visible page's claim wins, a page hidden by `<Activity>` (Next.js keeps
 * previous routes mounted that way) releases its claim, and the more specific type wins when a
 * layout and its page both declare one.
 */
import { Activity, act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PageType } from './page-type';
import { DEFAULT_PAGE_TYPE, LOCAL_NAV_PAGE_TYPES, PAGE_TYPES, activePageType, claimPageType, hasLocalNav, isPageType, resetPageTypeClaims, resolvePageType } from './page-type-store';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  resetPageTypeClaims();
  document.documentElement.removeAttribute('data-page');
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  resetPageTypeClaims();
  document.documentElement.removeAttribute('data-page');
});

describe('resolvePageType', () => {
  it('is "page" with nothing claimed, and the more specific type when several are', () => {
    expect(resolvePageType([])).toBe(DEFAULT_PAGE_TYPE);
    expect(resolvePageType(['home'])).toBe('home');
    expect(resolvePageType(['airport', 'directory'])).toBe('directory');
    expect(resolvePageType(['directory', 'airport'])).toBe('directory');
    expect(resolvePageType(['notices', 'corporate'])).toBe('corporate');
  });

  it('knows which types have a sticky local nav (the header scrolls away there, D-8)', () => {
    expect([...LOCAL_NAV_PAGE_TYPES].sort()).toEqual(['airport', 'corporate', 'directory']);
    for (const type of PAGE_TYPES) expect(hasLocalNav(type)).toBe(LOCAL_NAV_PAGE_TYPES.includes(type));
    expect(hasLocalNav('page')).toBe(false);
    expect(hasLocalNav(undefined)).toBe(false);
    expect(isPageType('airport')).toBe(true);
    expect(isPageType('hub-full')).toBe(false);
  });
});

describe('claims on <html data-page>', () => {
  it('writes the claim, and "page" again once it is released', () => {
    const release = claimPageType('airport');
    expect(activePageType()).toBe('airport');
    release();
    expect(activePageType()).toBe('page');
  });

  it('writes nothing before the first claim (a page can hydrate after the shell; CSS reads the marker meanwhile)', () => {
    expect(activePageType()).toBeUndefined();
    const release = claimPageType('notices');
    expect(activePageType()).toBe('notices');
    release();
    expect(activePageType()).toBe('page');
  });
});

describe('PageType', () => {
  it('renders a hidden marker in the server HTML (what CSS reads before hydration)', () => {
    expect(renderToStaticMarkup(<PageType type="corporate" />)).toBe('<span hidden="" data-page-type="corporate"></span>');
  });

  it('claims its type while mounted and releases it when unmounted', () => {
    act(() => root.render(<PageType type="home" />));
    expect(document.documentElement.getAttribute('data-page')).toBe('home');
    act(() => root.render(<div />));
    expect(document.documentElement.getAttribute('data-page')).toBe('page');
  });

  it('a layout and its page: the directory wins over the airport, and the airport returns when the page goes', () => {
    act(() =>
      root.render(
        <>
          <PageType type="airport" />
          <PageType type="directory" />
        </>,
      ),
    );
    expect(document.documentElement.getAttribute('data-page')).toBe('directory');
    act(() => root.render(<PageType type="airport" />));
    expect(document.documentElement.getAttribute('data-page')).toBe('airport');
  });

  it('a page hidden by <Activity> (a route Next.js keeps after navigating away) no longer counts', () => {
    const view = (visible: 'airport' | 'help') => (
      <>
        <Activity mode={visible === 'airport' ? 'visible' : 'hidden'}>
          <PageType type="airport" />
        </Activity>
        <Activity mode={visible === 'help' ? 'visible' : 'hidden'}>
          <p>Help</p>
        </Activity>
      </>
    );
    act(() => root.render(view('airport')));
    expect(document.documentElement.getAttribute('data-page')).toBe('airport');
    act(() => root.render(view('help')));
    // The airport page's marker is still in the DOM, hidden; the attribute says "page".
    expect(host.querySelector('[data-page-type="airport"]')).not.toBeNull();
    expect(document.documentElement.getAttribute('data-page')).toBe('page');
    act(() => root.render(view('airport')));
    expect(document.documentElement.getAttribute('data-page')).toBe('airport');
  });
});
