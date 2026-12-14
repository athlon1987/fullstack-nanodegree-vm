// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { clientDictionary, getT } from '@/lib/i18n';
import { I18nProvider } from '@/lib/i18n/client';
import { HOME_GRID, homeGridModel, type NavData } from '@/lib/nav/site-tree';
import { homeVideoAllowed, homeVideoServerSnapshot } from './hero-video-gate';

/**
 * Round 15 (spec 3.2, D-3, RM-T3, PG-T1): the home hero's clip gate and the Explore grid's model.
 * The browser behaviour (no `<video>` on phones or under reduced motion, the tiles' swap after
 * hydration) is `e2e/round15-home.spec.ts`'s.
 */

/** A `matchMedia` answering each query from a table. */
function stubMedia(answers: Record<string, boolean>) {
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({ matches: answers[query] ?? false, media: query, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  delete document.documentElement.dataset.motion;
});

describe('the home clip gate (D-3, RM-T3)', () => {
  it('never allows a clip in the prerendered HTML', () => {
    expect(homeVideoServerSnapshot()).toBe(false);
  });

  it('allows the clip from 48rem with motion allowed, and not below', () => {
    stubMedia({ '(min-width: 48rem)': true });
    expect(homeVideoAllowed()).toBe(true);
    stubMedia({ '(min-width: 48rem)': false, '(max-width: 47.99rem)': true });
    expect(homeVideoAllowed()).toBe(false);
  });

  it('refuses it under either reduced-motion source, Save-Data and 2G', () => {
    stubMedia({ '(min-width: 48rem)': true, '(prefers-reduced-motion: reduce)': true });
    expect(homeVideoAllowed()).toBe(false);
    stubMedia({ '(min-width: 48rem)': true });
    document.documentElement.dataset.motion = 'reduce';
    expect(homeVideoAllowed()).toBe(false);
    delete document.documentElement.dataset.motion;
    vi.stubGlobal('navigator', { ...navigator, connection: { saveData: true, effectiveType: '4g' } });
    expect(homeVideoAllowed()).toBe(false);
    vi.stubGlobal('navigator', { ...navigator, connection: { saveData: false, effectiveType: '2g' } });
    expect(homeVideoAllowed()).toBe(false);
  });
});

describe('the Explore grid (D-12, PG-T1, NV-T2)', () => {
  const nav: NavData = { offered: { kul: ['flights', 'map', 'facilities', 'shop-dine', 'lounges', 'transit', 'transport', 'parking'], pen: ['flights', 'map', 'facilities', 'lounges', 'transport', 'parking'] }, meeting: ['kul', 'pen', 'bki'] };

  it('has nine tiles in display order with network links in the server model', () => {
    const tiles = homeGridModel({ t: getT('en'), nav });
    expect(tiles).toHaveLength(9);
    expect(tiles.map((tile) => tile.key)).toEqual(HOME_GRID.map((id) => `node:${id}`));
    expect(tiles.map((tile) => tile.href)).toEqual(['/flights', '/map', '/facilities', '/kul/shop-dine', '/lounges', '/transport', '/parking', '/guides', '/help']);
  });

  it('renders the same nine tiles in Malay, the long words with soft hyphens and the names without', async () => {
    const tiles = homeGridModel({ t: getT('ms'), nav });
    expect(tiles.some((tile) => tile.label.includes('­'))).toBe(true);
    for (const tile of tiles) expect(tile.name).toBe(tile.label.replace(/­/g, ''));
    // The grid renders without the nav data provider (network links) and keeps every tile.
    const { HomeExplore } = await import('./home-explore');
    const host = document.createElement('div');
    const root = createRoot(host);
    await act(async () =>
      root.render(
        <I18nProvider lang="ms" dictionary={clientDictionary('ms')}>
          <HomeExplore tiles={tiles} heading="Teroka" />
        </I18nProvider>,
      ),
    );
    expect(host.querySelectorAll('a.tile')).toHaveLength(9);
    expect([...host.querySelectorAll('a.tile')].map((link) => link.getAttribute('href'))).toEqual(['/ms/flights', '/ms/map', '/ms/facilities', '/ms/kul/shop-dine', '/ms/lounges', '/ms/transport', '/ms/parking', '/ms/guides', '/ms/help']);
    expect(host.querySelector('h2')?.className).toContain('sr-only');
    await act(async () => root.unmount());
  });
});
