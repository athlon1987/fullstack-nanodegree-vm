import { expect, test, type Page } from '@playwright/test';
import { MORNING, boardRows, ownClientAddress, preferences } from './support/round14-b';

/**
 * Round 14, the flights board (docs/design/round14-spec.md section 5 and 10.4): one DOM row per
 * flight with two layouts of fixed height, the airline plate, and the replacements for the tests
 * in Stream A's files that read the round-13 table (spec 9.1: A removes the old ones in A7).
 *
 * Steps B1 and B2 (docs/qa/fixes/round14-b.md): F-T1, F-T2, F-T3, F-T4, F-T15. The seamless scroll
 * (F-T5 onwards) comes with B3.
 */

test.beforeEach(async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  await ownClientAddress(page, testInfo);
  await page.clock.setFixedTime(MORNING);
});

/** Open a board and wait for its rows (and their airline marks above the fold). */
async function openBoard(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('main [data-flight-row]').first()).toBeVisible({ timeout: 30_000 });
  // Measure the rows at rest: wait for their entry animation (a one-off; the live ring of a
  // boarding status repeats for ever and is left alone), then a frame.
  await page.evaluate(async () => {
    const entries = document
      .getAnimations()
      .filter((animation) => animation.effect instanceof KeyframeEffect && animation.effect.target instanceof Element && animation.effect.target.closest('[data-flight-row]') && Number.isFinite(animation.effect.getComputedTiming().iterations ?? 1));
    await Promise.all(entries.map((animation) => animation.finished.catch(() => undefined)));
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

const BOARDS = ['/en/kul/flights?dir=d', '/en/kul/flights?dir=a', '/ms/kul/flights?dir=d', '/ms/kul/flights?dir=a'] as const;

test.describe('F-T1, F-T3: one row per flight, every row the same height', () => {
  test.skip(({ isMobile }) => isMobile, 'sizes are set per test; the desktop project covers them');

  for (const [width, expected] of [
    [320, 92],
    [360, 92],
    [390, 92],
    [768, 92],
    [1024, 64],
    [1440, 64],
  ] as const) {
    test(`${expected} px rows at ${width} px, en and ms, departures and arrivals`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const path of BOARDS) {
        await openBoard(page, path);
        const rows = await boardRows(page);
        expect(rows.length, path).toBeGreaterThan(20);
        const off = rows.filter((row) => Math.abs(row.height - expected) > 0.5).map((row) => `${row.id} ${row.height}`);
        expect(off, `${path} at ${width} px: rows not ${expected} px`).toEqual([]);
        // Every line is one line and nothing in a row sits on anything else (spec 5.2).
        expect(rows.filter((row) => row.overlaps.length || row.outside.length).map((row) => `${row.id} ${row.overlaps.join(' ')} ${row.outside.join(' ')}`), `${path} at ${width} px`).toEqual([]);
        // F-T3: each flight in exactly one row element, and no second copy of the list (no table).
        const ids = rows.map((row) => row.id);
        expect(new Set(ids).size, path).toBe(ids.length);
        expect(await page.locator('main [data-flight-id]').count(), path).toBe(ids.length);
        expect(await page.locator('main .surface-board table').count(), path).toBe(0);
        if (width === 1024) {
          // F-T1: at 1024 no demo destination is cut.
          expect(rows.filter((row) => row.cityCut).map((row) => row.city), `${path}: cut places at 1024 px`).toEqual([]);
        }
      }
    });
  }
});

test.describe('F-T2: larger text and 200 % zoom', () => {
  test.skip(({ isMobile }) => isMobile, 'sizes are set per test; the desktop project covers them');

  test('no demo place is cut at 390 px in either language; those cut at 320 px are listed', async ({ page }, testInfo) => {
    const cutAt: Record<string, string[]> = {};
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      for (const path of BOARDS) {
        await openBoard(page, path);
        const cut = (await boardRows(page)).filter((row) => row.cityCut).map((row) => row.city);
        if (width === 390) expect(cut, `${path}: places cut at 390 px`).toEqual([]);
        else cutAt[`${path} @320`] = [...new Set(cut)];
      }
    }
    testInfo.annotations.push({ type: 'cut at 320 px', description: JSON.stringify(cutAt) });
    console.log('Places cut at 320 px (allowed, spec 5.2):', JSON.stringify(cutAt));
  });

  test('at 125 % text the rows are 115 px stacked at 390 px (three lines) and 80 px wide at 1440 px, all equal; cut places are listed', async ({ page }, testInfo) => {
    await preferences(page, { textSize: 125 });
    const cutAt: Record<string, string[]> = {};
    for (const [width, expected] of [
      [390, 115],
      // 1440 px at 125 %: a 66rem board (the page's max width grows with the text), so wide rows.
      [1440, 80],
    ] as const) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ['/en/kul/flights?dir=d', '/ms/kul/flights?dir=a']) {
        await openBoard(page, path);
        const rows = await boardRows(page);
        const heights = rows.map((row) => row.height);
        expect(Math.max(...heights) - Math.min(...heights), `${path} at ${width} px, 125 %: rows equal`).toBeLessThanOrEqual(0.5);
        expect(Math.abs(heights[0] - expected), `${path} at ${width} px, 125 %: ${heights[0]} px`).toBeLessThanOrEqual(0.5);
        expect(rows.filter((row) => row.overlaps.length || row.outside.length).map((row) => `${row.id} ${row.overlaps.join(' ')} ${row.outside.join(' ')}`), `${path} at ${width} px, 125 %`).toEqual([]);
        cutAt[`${path} @${width}`] = [...new Set(rows.filter((row) => row.cityCut).map((row) => row.city))];
      }
    }
    testInfo.annotations.push({ type: 'cut at 125 %', description: JSON.stringify(cutAt) });
    console.log('Places cut at 125 % text:', JSON.stringify(cutAt));
  });

  test('at 200 % zoom (a 195 px window) the rows take the narrow layout, all the same height, nothing sideways', async ({ page }) => {
    await page.setViewportSize({ width: 195, height: 422 });
    for (const path of ['/en/kul/flights?dir=d', '/ms/kul/flights?dir=a']) {
      await openBoard(page, path);
      const rows = await boardRows(page);
      const heights = rows.map((row) => row.height);
      expect(Math.max(...heights) - Math.min(...heights), `${path}: narrow rows equal`).toBeLessThanOrEqual(0.5);
      // The narrow layout: taller than the stacked row, the plate set aside, the city on a line of its own.
      expect(heights[0], path).toBeGreaterThan(92.5);
      expect(rows.every((row) => row.plate.width === 0), `${path}: no plate in the narrow layout`).toBe(true);
      expect(rows.filter((row) => row.overlaps.length || row.outside.length).map((row) => `${row.id} ${row.overlaps.join(' ')} ${row.outside.join(' ')}`), `${path}: narrow`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
    }
  });
});

test.describe('F-T4, F-T15: the airline plate', () => {
  test('every row has a plate of one size; marks are static images with alt=""; MH, OD and CX show their names; the link names the airline and the place', async ({ page, isMobile }) => {
    const expected = isMobile ? { width: 112, height: 22 } : { width: 120, height: 36 };
    const withMark = new Set<string>();
    for (const path of BOARDS) {
      await openBoard(page, path);
      const rows = await boardRows(page);
      for (const row of rows) {
        expect(Math.abs(row.plate.width - expected.width), `${row.id} plate width`).toBeLessThanOrEqual(0.5);
        expect(Math.abs(row.plate.height - expected.height), `${row.id} plate height`).toBeLessThanOrEqual(0.5);
        if (['MH', 'OD', 'CX'].includes(row.plate.code)) expect(row.plate.kind, row.id).toBe('name');
        if (row.plate.kind === 'logo') {
          withMark.add(row.plate.code);
          expect(row.plate.img, row.id).not.toBeNull();
          expect(row.plate.img!.src, row.id).toMatch(/^\/_next\/static\/media\/[^/]+\.svg$/);
          expect(row.plate.img!.alt, row.id).toBe('');
        } else {
          expect(row.plate.img, row.id).toBeNull();
        }
        // The name reads the whole row and contains the place the link shows (WCAG 2.5.3).
        expect(row.name, row.id).toContain(row.city);
        expect(row.name, row.id).toMatch(new RegExp(`^${row.plate.code} \\d+, [^,]+, `));
      }
    }
    // The plates of the first rows are loaded at once (spec 5.9) and draw.
    const first = await page.locator('main [data-flight-row] [data-airline-plate] img').first();
    await expect.poll(() => first.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    expect(withMark.size, `airlines with a mark on the board: ${[...withMark].join(', ')}`).toBeGreaterThanOrEqual(4);
    console.log('Airlines shown with their mark:', [...withMark].sort().join(', '));
  });

  test('the airline name is in each link and the visible cells are hidden from assistive technology', async ({ page }) => {
    await openBoard(page, '/en/kul/flights?dir=d');
    const row = page.locator('main [data-flight-row]').first();
    const name = (await row.getByRole('link').getAttribute('aria-label')) ?? '';
    expect(name).toMatch(/^[A-Z0-9]{2} \d+, [A-Za-z ]+, to [^,]+ \([A-Z]{3}\), \d\d:\d\d/);
    // Only the link and the save button are exposed; the plate, times and gate are aria-hidden.
    const tree = await row.ariaSnapshot();
    expect(tree).not.toMatch(/img/);
    expect(tree.split('\n').filter((line) => /- (link|button)/.test(line)).length).toBe(2);
  });

  test('F-T15: no plate name overflows its plate at 320, 390, 1024 and 1440 px, 100 % and 125 % text', async ({ page, isMobile }) => {
    test.skip(isMobile, 'sizes are set per test; the desktop project covers them');
    for (const textSize of [100, 125] as const) {
      const sized = await page.context().newPage();
      await sized.clock.setFixedTime(MORNING);
      await preferences(sized, { textSize });
      for (const width of [320, 390, 1024, 1440]) {
        await sized.setViewportSize({ width, height: 900 });
        for (const path of ['/en/kul/flights?dir=d', '/ms/kul/flights?dir=a']) {
          await openBoard(sized, path);
          const rows = await boardRows(sized);
          const names = rows.filter((row) => row.plate.kind === 'name');
          expect(names.length, `${path} ${width} px: name plates`).toBeGreaterThan(0);
          expect(rows.filter((row) => row.plate.nameCut).map((row) => row.plate.code), `${path} ${width} px ${textSize} %`).toEqual([]);
        }
      }
      await sized.close();
    }
  });
});

/*
 * Replacements for tests in Stream A's files that read the round-13 table, the "View flight" link
 * name or the CSS flip (spec 9.1 and F-T14; the old ones are listed in round14-b.md as expected
 * failures until A7).
 */
test.describe('replacements for round-13 board tests', () => {
  // access-round6.spec.ts:159 and trust.spec.ts:132.
  for (const lang of ['en', 'ms'] as const) {
    test(`five board rows above a 900 px desktop fold, the first well above it (${lang})`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'a desktop fold');
      await page.setViewportSize({ width: 1440, height: 900 });
      await openBoard(page, `/${lang}/kul/flights`);
      const rows = page.locator('main [data-flight-row]');
      const fifth = (await rows.nth(4).boundingBox())!;
      expect(fifth.y + fifth.height).toBeLessThanOrEqual(900);
    });
  }

  // access-round6.spec.ts:170.
  for (const width of [390, 1440]) {
    test(`one Demo marker in every view of a filtered board (${width} px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: width < 800 ? 844 : 900 });
      await openBoard(page, '/en/kul/flights?q=penang');
      await expect(page.getByRole('main').getByRole('link', { name: /, to Penang \(PEN\), / }).first()).toBeVisible();
      const views = await page.evaluate(async () => {
        const main = document.querySelector('main')!;
        const shown = (e: Element) => {
          const b = e.getBoundingClientRect();
          return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== 'hidden';
        };
        const board = document.querySelector('.surface-board')!;
        const counts: number[] = [];
        const end = board.getBoundingClientRect().bottom + scrollY;
        for (let y = 0; y < end - innerHeight / 2; y += Math.round(innerHeight / 2)) {
          window.scrollTo(0, y);
          await new Promise((resolve) => setTimeout(resolve, 250));
          const cover = Math.max(0, ...[...document.querySelectorAll('header, [data-airport-chrome]')].filter((el) => !main.contains(el) && ['sticky', 'fixed'].includes(getComputedStyle(el).position)).map((el) => el.getBoundingClientRect().bottom));
          counts.push([...main.querySelectorAll('[data-demo-marker]')].filter((e) => shown(e) && e.getBoundingClientRect().bottom > cover + 2 && e.getBoundingClientRect().top < innerHeight).length);
        }
        return counts;
      });
      expect(Math.max(...views)).toBe(1);
      expect(Math.min(...views)).toBe(1);
    });
  }

  // access-round6.spec.ts:292.
  test('a Malay board row names Pulau Pinang and opens its flight page', async ({ page }) => {
    await openBoard(page, '/ms/kul/flights?q=penang');
    const link = page.getByRole('main').getByRole('link', { name: /, ke Pulau Pinang \(PEN\), / }).first();
    await expect(link).toBeVisible();
    await link.click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('ke Pulau Pinang');
  });

  // smoke.spec.ts:101.
  test('the home flight search lists demo-labelled rows that read in full', async ({ page }) => {
    await page.goto('/en');
    const desk = page.getByRole('main').getByRole('region', { name: 'Flight search' });
    await desk.getByRole('searchbox', { name: 'Search flights' }).fill('MH');
    const results = desk.getByRole('list', { name: 'Matching flights' });
    await expect(results.getByRole('link', { name: /^MH \d+, Malaysia Airlines, to .+ \([A-Z]{3}\), / }).first()).toBeVisible();
    await expect(desk.getByText('Demo', { exact: true })).toBeVisible();
    await expect(results.locator('[data-flight-row] [data-airline-plate="MH"]').first()).toBeVisible();
  });

  // polish2-round10.spec.ts:93 (F-T14): one element per flight, so a layout switch replays nothing.
  test('board rows animate once and never replay after a layout switch', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the window is resized');
    await page.clock.install({ time: new Date('2026-12-05T09:10:00+08:00') });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/en/kul/flights');
    await page.locator('main [data-flight-row]').first().waitFor();
    // One-off animations on the rows (a boarding status's live ring repeats for ever, by design).
    const running = () =>
      page.evaluate(
        () =>
          document
            .getAnimations()
            .filter(
              (animation) =>
                animation.playState === 'running' &&
                animation.effect instanceof KeyframeEffect &&
                animation.effect.target instanceof Element &&
                animation.effect.target.closest('[data-flight-row]') &&
                Number.isFinite(animation.effect.getComputedTiming().iterations ?? 1),
            ).length,
      );
    await expect.poll(running, { timeout: 10_000 }).toBe(0);
    const before = await page.locator('main [data-flight-row]').evaluateAll((rows) => rows.map((row) => (row as HTMLElement).dataset.flightId));
    await page.setViewportSize({ width: 800, height: 900 });
    await page.waitForTimeout(100);
    expect(await running()).toBe(0);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(100);
    expect(await running()).toBe(0);
    // The same elements: a layout switch is a restyle, not a remount.
    expect(await page.locator('main [data-flight-row]').evaluateAll((rows) => rows.map((row) => (row as HTMLElement).dataset.flightId))).toEqual(before);
  });
});
