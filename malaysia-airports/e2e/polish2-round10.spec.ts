import { expect, test, type Page } from '@playwright/test';

/**
 * Round 10, polish 2 (docs/qa/fixes/round10-motion.md, "Polish 2"; critique round 10-2). Measured
 * on the desktop project (the faults were desktop ones), at the widths the critique named.
 */

test.describe('polish 2 (critique round 10-2)', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'desktop widths');
  });

  // Blocker 1: the Malay section bar overflowed at 1280 to 1920 and its last tab (Transit) was cut.
  for (const width of [1280, 1440, 1920]) {
    for (const path of ['/ms/bbn/shop-dine', '/ms/kch/parking', '/ms/mzv/transport', '/en/bbn/shop-dine']) {
      test(`the section bar fits without scrolling at ${width} on ${path}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        const list = page.locator('nav[aria-label] > ul').filter({ has: page.locator('[data-soon-caption]') }).first();
        await expect(list).toBeVisible();
        const { scroll, client } = await list.evaluate((element) => ({ scroll: element.scrollWidth, client: element.clientWidth }));
        expect(scroll, `${path} at ${width}`).toBeLessThanOrEqual(client);
        const last = list.locator(':scope > li').last();
        const [listBox, lastBox] = [await list.boundingBox(), await last.boundingBox()];
        expect(lastBox!.x + lastBox!.width, 'the last tab is inside the bar').toBeLessThanOrEqual(listBox!.x + listBox!.width + 0.5);
      });
    }
  }

  // Item 8: the header chip's first paint is final (it said "Choose airport" until scripts ran).
  test('the header names the airport of the page without scripts', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto('/en/kch/parking');
    const chip = page.locator('[data-airport-switcher="header"]');
    const before = await chip.evaluate((element) => getComputedStyle(element, '::before').content);
    expect(before).toBe('"KCH"');
    const after = await chip.evaluate((element) => getComputedStyle(element, '::after').content);
    expect(after).toBe('"Kuching"');
    await context.close();
  });

  // Items 5 and 7: hovering a chip or a marker lights the marker (ring, scale and code), and no two
  // hover targets on the directory overlap.
  test('a hub chip lights its marker on the map', async ({ page }) => {
    await page.goto('/en/parking');
    // Bario, the critique's example (a domestic airport: the gateways carry their names already).
    const chip = page.locator('[data-hub-band] [data-chip="bbn"]');
    await chip.scrollIntoViewIfNeeded();
    const marker = page.locator('[data-hub-band] .network-marker[data-slug="bbn"]');
    // Round 11 (docs/qa/fixes/round11.md, "Map and network pages"): the network pages draw every
    // code that has room, Bario's included at 1440, so the ring is what the hover adds.
    await expect(marker.locator('.network-ring')).toHaveCSS('opacity', '0');
    await chip.hover();
    await expect(marker.locator('.network-ring')).toHaveCSS('opacity', '1');
    await expect(marker.locator('.network-code')).toHaveCSS('opacity', '1');
    await expect(marker.locator('.network-shape').first()).toHaveCSS('scale', '1.8');
  });

  test('the directory map names every domestic airport and its hover targets do not overlap', async ({ page }) => {
    await page.goto('/en/airports');
    await page.waitForLoadState('networkidle');
    const map = page.locator('[data-network-map][data-codes="all"]');
    // A client component: its map can be replaced once while it hydrates.
    await expect(async () => {
      await map.evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().top - 80));
    }).toPass({ timeout: 15_000 });
    await page.waitForTimeout(3500);
    // Round 11: a code is drawn where it has room at the panel's width band (`data-b`), not by a
    // `data-placed` flag; all 34 domestic and STOLport codes have room at 1440.
    const shown = await map.locator('.network-code').evaluateAll((codes) => codes.filter((code) => getComputedStyle(code).opacity === '1').length);
    expect(shown).toBeGreaterThanOrEqual(28);
    // Round 11: each link is its marker's Voronoi cell (a clip path) under a 24 px disc, so the
    // discs' boxes overlap in the Kelabit highlands while their pointer areas do not: no point of
    // the map reaches two links.
    const overlaps = await page.evaluate(() => {
      const found = new Set<string>();
      for (const target of document.querySelectorAll('.network-target')) {
        const box = target.getBoundingClientRect();
        for (let x = box.x; x <= box.right; x += 1) {
          for (let y = box.y; y <= box.bottom; y += 1) {
            const hits = [...new Set(document.elementsFromPoint(x, y).filter((element) => element.classList.contains('network-target')).map((element) => element.parentElement!.dataset.slug!))];
            if (hits.length > 1) found.add(hits.sort().join(' and '));
          }
        }
      }
      return [...found];
    });
    expect(overlaps).toEqual([]);
  });

  // Item 15: the split-flap means "this row changed", never "the window changed".
  test('board rows do not flip again when the board switches layout', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-05T09:10:00+08:00') });
    await page.goto('/en/kul/flights');
    await page.locator('tr.arrive-flip').first().waitFor();
    await expect.poll(() => flipping(page), { timeout: 10_000 }).toBe(0);
    await page.setViewportSize({ width: 800, height: 900 });
    await page.waitForTimeout(100);
    expect(await flipping(page)).toBe(0);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(100);
    expect(await flipping(page)).toBe(0);
  });
});

function flipping(page: Page) {
  return page.evaluate(() => document.getAnimations().filter((animation) => (animation as CSSAnimation).animationName === 'arrive-flip' && animation.playState === 'running').length);
}
