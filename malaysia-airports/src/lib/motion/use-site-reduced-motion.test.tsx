// @vitest-environment jsdom
/**
 * The reduced-motion store (spec 7.2 item 3): the operating system's setting OR the site's own
 * "Reduce motion" preference (`ma:preferences:v1`, written onto `<html>` as `data-motion`).
 */
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_PREFERENCES, PREFERENCES_INIT_SCRIPT, PREFERENCES_STORAGE_KEY, applyPreferences } from '@/lib/preferences';
import { prefersReducedMotion, siteSettingReduces, subscribeReducedMotion, useSiteReducedMotion } from './use-site-reduced-motion';
import { installMatchMedia, type FakeMatchMedia } from '@/lib/testing/dom';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let media: FakeMatchMedia;

beforeEach(() => {
  media = installMatchMedia(false);
  document.documentElement.removeAttribute('data-motion');
  localStorage.clear();
});

afterEach(() => {
  media.uninstall();
  document.documentElement.removeAttribute('data-motion');
});

/** MutationObserver callbacks run as microtasks. */
const settle = () => act(async () => {});

describe('prefersReducedMotion', () => {
  it('is false when neither setting asks for less motion', () => {
    expect(prefersReducedMotion()).toBe(false);
    document.documentElement.setAttribute('data-motion', 'normal');
    expect(prefersReducedMotion()).toBe(false);
  });

  it("honours the site's setting on <html> (reduce, and the older reduced)", () => {
    expect(siteSettingReduces('reduce')).toBe(true);
    expect(siteSettingReduces('reduced')).toBe(true);
    expect(siteSettingReduces('normal')).toBe(false);
    expect(siteSettingReduces(null)).toBe(false);
    document.documentElement.setAttribute('data-motion', 'reduce');
    expect(prefersReducedMotion()).toBe(true);
  });

  it("honours the operating system's setting", () => {
    media.set(true);
    expect(prefersReducedMotion()).toBe(true);
    expect(media.queries).toContain('(prefers-reduced-motion: reduce)');
  });

  it('works where matchMedia does not exist', () => {
    media.uninstall();
    expect(prefersReducedMotion()).toBe(false);
    document.documentElement.setAttribute('data-motion', 'reduce');
    expect(prefersReducedMotion()).toBe(true);
  });

  it('reads the stored preference (ma:preferences:v1) through the first-paint script', () => {
    expect(PREFERENCES_STORAGE_KEY).toBe('ma:preferences:v1');
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify({ ...DEFAULT_PREFERENCES, reducedMotion: true }));
    new Function(PREFERENCES_INIT_SCRIPT)();
    expect(document.documentElement.getAttribute('data-motion')).toBe('reduce');
    expect(prefersReducedMotion()).toBe(true);

    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify({ ...DEFAULT_PREFERENCES, reducedMotion: false }));
    new Function(PREFERENCES_INIT_SCRIPT)();
    expect(prefersReducedMotion()).toBe(false);
  });
});

describe('subscribeReducedMotion', () => {
  it('notifies when the site setting or the system setting changes, until unsubscribed', async () => {
    let calls = 0;
    const stop = subscribeReducedMotion(() => calls++);
    applyPreferences({ ...DEFAULT_PREFERENCES, reducedMotion: true });
    await settle();
    expect(calls).toBe(1);
    media.set(true);
    expect(calls).toBe(2);
    stop();
    applyPreferences({ ...DEFAULT_PREFERENCES, reducedMotion: false });
    media.set(false);
    await settle();
    expect(calls).toBe(2);
    expect(media.listenerCount()).toBe(0);
  });

  it('shares one media listener between subscribers and removes it with the last', () => {
    const a = subscribeReducedMotion(() => {});
    const b = subscribeReducedMotion(() => {});
    expect(media.listenerCount()).toBe(1);
    a();
    expect(media.listenerCount()).toBe(1);
    b();
    expect(media.listenerCount()).toBe(0);
  });
});

function Probe() {
  return <output>{String(useSiteReducedMotion())}</output>;
}

describe('useSiteReducedMotion', () => {
  it('is true in server HTML (nothing animates before hydration)', () => {
    expect(renderToString(<Probe />)).toBe('<output>true</output>');
  });

  it('follows both settings in the browser', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    await act(async () => root.render(<Probe />));
    expect(host.textContent).toBe('false');

    await act(async () => applyPreferences({ ...DEFAULT_PREFERENCES, reducedMotion: true }));
    await settle();
    expect(host.textContent).toBe('true');

    await act(async () => applyPreferences({ ...DEFAULT_PREFERENCES, reducedMotion: false }));
    await settle();
    expect(host.textContent).toBe('false');

    await act(async () => media.set(true));
    expect(host.textContent).toBe('true');

    await act(async () => root.unmount());
    host.remove();
    expect(media.listenerCount()).toBe(0);
  });
});
