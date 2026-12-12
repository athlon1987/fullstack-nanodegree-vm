import { expect, test, type Page } from '@playwright/test';

/**
 * Round 11, page defects (docs/qa/fixes/round11.md, "Page defects"). Boards are read on a Kuala
 * Lumpur morning: the demonstration board is empty late at night.
 */
const MORNING = new Date('2026-12-05T09:10:00+08:00');

/** Every status chip on the home's board preview is inside the board, and nothing scrolls sideways. */
async function expectBoardFits(page: Page, label: string) {
  // The preview's board is the board surface with flight statuses on it.
  const board = page.locator('.surface-board').filter({ has: page.locator('[data-status]') }).first();
  await expect(board.locator('[data-status]:visible').first()).toBeVisible();
  const result = await page.evaluate(() => {
    const surface = [...document.querySelectorAll('.surface-board')].find((element) => element.querySelector('[data-status]'))!;
    const box = surface.getBoundingClientRect();
    const regions = [...surface.querySelectorAll('[role="region"]')].filter((region) => region.getClientRects().length > 0);
    const chips = [...surface.querySelectorAll('[data-status]')].filter((chip) => chip.getClientRects().length > 0);
    return {
      regions: regions.map((region) => ({ scroll: region.scrollWidth, client: region.clientWidth })),
      chips: chips.length,
      cut: chips
        .map((chip) => ({ text: chip.textContent ?? '', rect: chip.getBoundingClientRect(), over: chip.scrollWidth - chip.clientWidth }))
        .filter(({ rect, over }) => rect.left < box.left - 0.5 || rect.right > box.right + 0.5 || over > 1)
        .map(({ text }) => text),
      page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  expect(result.chips, `${label}: chips`).toBeGreaterThan(0);
  for (const region of result.regions) expect(region.scroll, `${label}: the preview scrolls sideways`).toBeLessThanOrEqual(region.client);
  expect(result.cut, `${label}: chips cut`).toEqual([]);
  expect(result.page, `${label}: the page scrolls sideways`).toBeLessThanOrEqual(0);
}

test.describe('home board preview (item 1)', () => {
  for (const lang of ['en', 'ms'] as const) {
    test(`${lang}: every status chip fits, at every width`, async ({ page }, testInfo) => {
      await page.clock.install({ time: MORNING });
      const widths = testInfo.project.name === 'desktop' ? [1024, 1280, 1440, 1920] : [page.viewportSize()!.width];
      for (const width of widths) {
        if (testInfo.project.name === 'desktop') await page.setViewportSize({ width, height: 900 });
        await page.goto(`/${lang}`);
        await page.locator('.surface-board').filter({ has: page.locator('[data-status]') }).first().scrollIntoViewIfNeeded();
        await expectBoardFits(page, `${lang} at ${width}`);
        // The longest Malay labels ("Daftar masuk ditutup", "Panggilan terakhir") on every row.
        // Polish X1: into the status word itself (`data-status-label`), not the status dot.
        const written = await page.evaluate(() => {
          let index = 0;
          for (const label of document.querySelectorAll('.surface-board [data-status] > [data-status-label]')) label.textContent = ['Daftar masuk ditutup', 'Panggilan terakhir', 'Dalam penerbangan'][index++ % 3];
          return index;
        });
        expect(written, `${lang} at ${width}: status words written`).toBeGreaterThan(0);
        await expectBoardFits(page, `${lang} at ${width}, longest labels`);
      }
    });
  }
});

test.describe('page defects (round 11)', () => {
  test('an airport code in capitals redirects to the lower-case page, keeping the path and query (item 7)', async ({ request }) => {
    for (const [from, to] of [
      ['/en/KUL', '/en/kul'],
      ['/en/KUL/parking?t=T1', '/en/kul/parking?t=T1'],
      ['/ms/Kch/transit?x=1', '/ms/kch/transit?x=1'],
      ['/en/kUl/flights', '/en/kul/flights'],
    ]) {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status(), from).toBe(308);
      expect(new URL(response.headers().location, 'http://localhost').pathname + new URL(response.headers().location, 'http://localhost').search, from).toBe(to);
    }
    expect((await request.get('/en/kul', { maxRedirects: 0 })).status()).toBe(200);
  });

  test('the KLIA fares figure reads the same in the server HTML and after hydration (item 6)', async ({ browser }) => {
    const texts: string[] = [];
    for (const javaScriptEnabled of [false, true]) {
      const context = await browser.newContext({ javaScriptEnabled, viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      if (javaScriptEnabled) await page.clock.install({ time: MORNING });
      await page.goto('/en/kul/transport');
      const figure = page.locator('[data-glance-figure]').first();
      await expect(figure).toContainText('RM 55');
      if (javaScriptEnabled) await expect(page.locator('[data-transport-glance]')).toContainText('Today, until');
      texts.push((await figure.innerText()).replace(/\s+/g, ' ').trim());
      await context.close();
    }
    expect(texts[1]).toBe(texts[0]);
    expect(texts[0]).toContain('from RM 55');
  });

  test('Kuching lists Transit as ready in the section bar and under "Ready now" (item 4)', async ({ page }) => {
    await page.goto('/en/kch/parking');
    const transit = page.locator('a[href$="/kch/transit"]').filter({ hasText: 'Transit' });
    await expect(page.locator('#ready-now').getByRole('link', { name: 'Transit' })).toBeVisible();
    for (const link of await transit.all()) expect(await link.getAttribute('data-coming-soon'), 'Transit is not marked coming soon').toBeNull();
  });

  test('island and remote airports promise the right kinds of connection (item 3)', async ({ page }) => {
    await page.goto('/en/lbu/transport');
    await expect(page.getByRole('heading', { name: 'To and from the island' })).toBeVisible();
    await expect(page.getByRole('main')).not.toContainText('Bus, taxi, e-hailing');
    await page.goto('/ms/mzv/transport');
    await expect(page.getByRole('heading', { name: 'Melalui udara, sungai dan jalan raya' })).toBeVisible();
  });

  test('"Ready now" for an overview-only airport is a composed panel, beside the ready cards on desktop (item 5)', async ({ page }, testInfo) => {
    await page.goto('/en/bbn/parking');
    const ready = page.locator('#ready-now');
    await ready.scrollIntoViewIfNeeded();
    const background = await ready.evaluate((element) => getComputedStyle(element).backgroundColor);
    expect(background).not.toBe('rgba(0, 0, 0, 0)');
    if (testInfo.project.name === 'desktop') {
      const elsewhere = page.locator('section[aria-labelledby="coming-soon-elsewhere"]');
      const [a, b] = [(await ready.boundingBox())!, (await elsewhere.boundingBox())!];
      expect(a.x + a.width, 'side by side').toBeLessThanOrEqual(b.x);
      expect(Math.abs(a.y - b.y), 'tops aligned').toBeLessThan(40);
    }
  });

  test('a focused skip link keeps its padding (item 11)', async ({ page }) => {
    await page.goto('/en/about-this-prototype');
    await page.keyboard.press('Tab');
    const link = page.getByRole('link', { name: 'Skip to main content' });
    await expect(link).toBeFocused();
    const box = await link.evaluate((element) => ({ left: parseFloat(getComputedStyle(element).paddingLeft), height: element.getBoundingClientRect().height }));
    expect(box.left).toBeGreaterThanOrEqual(16);
    expect(box.height).toBeGreaterThanOrEqual(44);
  });

  test('About this prototype: the status chips fit the phone screen (item 9)', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'phone', 'phone layout');
    await page.goto('/en/about-this-prototype');
    const table = page.locator('#data table');
    await table.scrollIntoViewIfNeeded();
    const result = await table.evaluate((element) => {
      const region = element.closest('[role="region"]')!;
      const edge = region.getBoundingClientRect().right;
      return { scroll: region.scrollWidth, client: region.clientWidth, past: [...element.querySelectorAll('td > span')].filter((chip) => chip.getBoundingClientRect().right > edge + 0.5).map((chip) => chip.textContent) };
    });
    expect(result.scroll).toBeLessThanOrEqual(result.client);
    expect(result.past).toEqual([]);
  });

  test('the airport chooser shows a region\'s results without cutting the last line (item 9)', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'desktop dialog');
    await page.goto('/en/airports?then=transport');
    await page.locator('[data-airport-switcher="header"]').first().click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('searchbox').fill('sabah');
    await expect(dialog.getByRole('heading', { name: '7 airports match' })).toBeVisible();
    const body = dialog.locator('div.overflow-y-auto').first();
    const { scroll, client } = await body.evaluate((element) => ({ scroll: element.scrollHeight, client: element.clientHeight }));
    expect(scroll).toBeLessThanOrEqual(client);
  });

  test('the offline notice leaves the end of the page clear (item 8)', async ({ page, context }) => {
    await page.goto('/en/offline');
    await expect(page.getByText('You are online', { exact: true })).toBeVisible();
    await context.setOffline(true);
    const notice = page.getByRole('status').filter({ hasText: 'You are offline:' });
    await expect(notice).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(200);
    const covered = await page.evaluate(() => {
      const toast = [...document.querySelectorAll('[role="status"]')].find((node) => node.textContent?.includes('You are offline:'))!.firstElementChild!.getBoundingClientRect();
      const footer = document.querySelector('[data-site-footer]')!;
      const texts = [...footer.querySelectorAll('a, p, li')].filter((node) => {
        const rect = node.getBoundingClientRect();
        return rect.height > 0 && rect.bottom > toast.top && rect.top < toast.bottom && rect.right > toast.left && rect.left < toast.right;
      });
      return texts.map((node) => node.textContent?.trim());
    });
    expect(covered).toEqual([]);
    await context.setOffline(false);
  });
});
