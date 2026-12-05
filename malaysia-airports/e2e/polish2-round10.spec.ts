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
    await expect(marker.locator('.network-code')).toHaveCSS('opacity', '0');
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
    const shown = await map.locator('.network-code[data-placed]').evaluateAll((codes) => codes.filter((code) => getComputedStyle(code).opacity === '1').length);
    expect(shown).toBeGreaterThanOrEqual(28);
    const boxes = await map.locator('.network-link').evaluateAll((links) =>
      links.map((link) => {
        const box = link.getBoundingClientRect();
        return { slug: link.closest('[data-slug]')?.getAttribute('data-slug') ?? link.getAttribute('data-slug'), x: box.x, y: box.y, r: box.width / 2 };
      }),
    );
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const [a, b] = [boxes[i], boxes[j]];
        const distance = Math.hypot(a.x + a.r - b.x - b.r, a.y + a.r - b.y - b.r);
        expect(distance, `${a.slug} and ${b.slug}`).toBeGreaterThanOrEqual(a.r + b.r - 0.5);
      }
    }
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
