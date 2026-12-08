// @vitest-environment jsdom
/**
 * `RouteMotion` (spec 7.2 item 2): the features load after hydration, once the browser is idle;
 * `useMotionReady()` turns true only then, and never under reduced motion; until then `m` elements
 * render as plain, static elements.
 */
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { installMatchMedia, type FakeMatchMedia } from '@/lib/testing/dom';
import { m } from './components';
import { RouteMotion, useMotionReady, whenIdle } from './route-motion';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function Probe() {
  const ready = useMotionReady();
  return (
    <m.p data-ready={String(ready)} initial={false} animate={{ opacity: 1 }}>
      Row
    </m.p>
  );
}

let media: FakeMatchMedia;
let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  media = installMatchMedia(false);
  document.documentElement.removeAttribute('data-motion');
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  media.uninstall();
  document.documentElement.removeAttribute('data-motion');
});

/** Waits for the idle callback (200 ms without `requestIdleCallback`), the chunk and the next task. */
const loadFeatures = () => act(async () => new Promise((resolve) => setTimeout(resolve, 400)));

describe('RouteMotion', () => {
  it('renders m elements as plain elements on the server, not ready, with no hidden state', () => {
    const html = renderToString(
      <RouteMotion features="animation">
        <Probe />
      </RouteMotion>,
    );
    // `initial={false}` renders the `animate` values as the first state: visible, never opacity 0 or moved.
    expect(html).toBe('<p data-ready="false" style="opacity:1">Row</p>');
    expect(html).not.toMatch(/opacity:0|translate/);
  });

  it('is ready only after the features have loaded', async () => {
    await act(async () =>
      root.render(
        <RouteMotion features="animation">
          <Probe />
        </RouteMotion>,
      ),
    );
    expect(host.querySelector('p')?.dataset.ready).toBe('false');
    await loadFeatures();
    expect(host.querySelector('p')?.dataset.ready).toBe('true');
  });

  it('is never ready under reduced motion (either setting)', async () => {
    document.documentElement.setAttribute('data-motion', 'reduce');
    await act(async () =>
      root.render(
        <RouteMotion features="layout">
          <Probe />
        </RouteMotion>,
      ),
    );
    await loadFeatures();
    expect(host.querySelector('p')?.dataset.ready).toBe('false');
    await act(async () => document.documentElement.removeAttribute('data-motion'));
    expect(host.querySelector('p')?.dataset.ready).toBe('true');
    await act(async () => media.set(true));
    expect(host.querySelector('p')?.dataset.ready).toBe('false');
  });

  it('waits for an idle moment before importing', async () => {
    let idle = false;
    const done = whenIdle().then(() => (idle = true));
    expect(idle).toBe(false);
    await done;
    expect(idle).toBe(true);
  });
});
