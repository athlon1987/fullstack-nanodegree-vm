import { expect, test } from '@playwright/test';

/**
 * Round 10, polish 2 (docs/qa/fixes/round10-motion.md, "Polish 2"; critique round 10-2). Measured
 * on the desktop project (the faults were desktop ones), at the widths the critique named.
 */

test.describe('polish 2 (critique round 10-2)', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'desktop widths');
  });

  // Blocker 1: the Malay section bar overflowed at 1280 to 1920 and its last tab (Transit) was cut.
  // Round 15 (spec 2.4, LN-1; LG-T3), intended change: the tab strip is gone; each airport page has one
  // local nav (the airport's name, Sections, the Flights pill). It fits at every width, in both
  // languages, with nothing cut.
  for (const width of [1280, 1440, 1920]) {
    for (const path of ['/ms/bbn/shop-dine', '/ms/kch/parking', '/ms/mzv/transport', '/en/bbn/shop-dine']) {
      test(`the local nav fits without scrolling or cutting a label at ${width} on ${path}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await expect(page.locator('[data-soon-caption]')).toHaveCount(0);
        const nav = page.locator('[data-local-nav]');
        await expect(nav).toHaveCount(1);
        const { scroll, client, cut } = await nav.evaluate((element) => ({
          scroll: element.scrollWidth,
          client: element.clientWidth,
          cut: [...element.querySelectorAll('a, button')].filter((item) => (item as HTMLElement).checkVisibility() && item.scrollWidth > item.clientWidth + 0.5).map((item) => item.textContent?.trim()),
        }));
        expect(scroll, `${path} at ${width}`).toBeLessThanOrEqual(client);
        expect(cut, `${path} at ${width}`).toEqual([]);
        const items = await nav.locator('a, button').filter({ visible: true }).evaluateAll((elements) => elements.filter((element) => !element.closest('[data-sections-panel]')).map((element) => element.getBoundingClientRect().right));
        const right = (await nav.boundingBox())!;
        for (const edge of items) expect(edge, 'inside the bar').toBeLessThanOrEqual(right.x + right.width + 0.5);
      });
    }
  }

  // Item 8: the header chip's first paint was final (it said "Choose airport" until scripts ran).
  // Round 15 (spec 2.3, 2.4; LN-T1), intended change: the local nav names the page's airport, in the server
  // HTML, without scripts (the header's button no longer does: it is "Change" on airport pages).
  test('the local nav names the airport of the page without scripts', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    // An offered, prerendered page (the coming-soon pages are not destinations).
    await page.goto('/en/kch/transit');
    const name = page.locator('[data-local-nav] a[href="/en/kch"]').filter({ visible: true });
    await expect(name).toHaveCount(1);
    await expect(name).toHaveText('Kuching');
    await context.close();
  });

  // Items 5 and 7: hovering a hub chip lit its marker on the network map of `/parking`. Round 15 (spec
  // 3.12, D-3; PG-11), intended change: a picker is one screen of airport tiles, with no map and no chips;
  // the map's only home is `/airports` (`map-round11.spec.ts`, "the map has one home").
  test('the parking picker offers its airports as tiles, with no map and no hub chips', async ({ page }) => {
    await page.goto('/en/parking');
    await expect(page.locator('[data-hub-band], [data-chip], [data-network-map]')).toHaveCount(0);
    const tiles = page.locator('main [data-picker-airport]');
    await expect(tiles).toHaveCount(3);
    await expect(tiles.first()).toBeVisible();
    await expect(page.getByRole('main')).toContainText(/Not yet at the other \d+ airports\./);
  });

  // Round 11: the directory map named every domestic airport and no two hover targets overlapped. Round 15
  // (spec 3.13; PG-12), intended change: the map draws the lit codes only and no marker is a link (the
  // lists are the links); every one of the 39 airports is still named, by its dot's title.
  test('the directory map draws the lit codes and names every airport by its dot', async ({ page }) => {
    await page.goto('/en/airports');
    await page.waitForLoadState('networkidle');
    const map = page.locator('[data-network-map][data-codes="lit"]');
    await expect(map).toHaveCount(1);
    const shown = await map.locator('svg text').evaluateAll((codes) => codes.filter((code) => parseFloat(getComputedStyle(code).fontSize) > 0 && code.getBoundingClientRect().width > 0 && getComputedStyle(code).opacity === '1').map((code) => code.textContent));
    expect(shown.sort()).toEqual(['BKI', 'KCH', 'KUL', 'LGK', 'PEN']);
    await expect(map.locator('.network-target')).toHaveCount(0);
    const titles = await map.locator('.network-marker > title').allTextContents();
    expect(new Set(titles).size).toBe(39);
    expect(titles).toContain('Bario Airport, STOLport');
  });

  // Item 15 ("board rows do not flip again when the board switches layout") read the round-10
  // `arrive-flip` rows, which spec 7.6 removed; its replacement (F-T14) is "an appended row animates
  // once and never replays after a layout switch" in `round14-board.spec.ts`.
});
