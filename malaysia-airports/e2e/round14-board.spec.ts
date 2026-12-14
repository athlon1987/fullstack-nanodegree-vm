import { expect, test, type Page } from '@playwright/test';
import { MORNING, NIGHT, boardRows, layoutShift, ownClientAddress, preferences, rowIds, runningAnimations, scrollDown, watchLayoutShift } from './support/round14-b';

/**
 * Round 14, the flights board (docs/design/round14-spec.md section 5 and 10.4): one DOM row per
 * flight with two layouts of fixed height, the airline plate, and the replacements for the tests
 * in Stream A's files that read the round-13 table (spec 9.1: A removes the old ones in A7).
 *
 * Steps B1 and B2 (docs/qa/fixes/round14-b.md): F-T1, F-T2, F-T3, F-T4, F-T15. Steps B3 and B4: the
 * seamless scroll and the board's motion, F-T5 to F-T14 and F-T16 to F-T18.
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
        // Polish F1: Emirates, Etihad and Royal Brunei show their names on the small (phone) plate.
        const nameOnSmall = isMobile && ['EK', 'EY', 'BI'].includes(row.plate.code);
        if (nameOnSmall) {
          expect(row.plate.img, row.id).toBeNull();
          expect(row.plate.nameCut, row.id).toBe(false);
        } else if (row.plate.kind === 'logo') {
          withMark.add(row.plate.code);
          expect(row.plate.img, row.id).not.toBeNull();
          expect(row.plate.img!.src, row.id).toMatch(/^\/_next\/static\/media\/[^/]+\.(svg|png)$/);
          expect(row.plate.img!.alt, row.id).toBe('');
          // Polish F1: compact marks fill 80 to 85 % of the plate's height; long wordmarks reach across it.
          const img = row.plate.img!;
          if (['AK', 'D7', 'TR', 'KL', 'EK'].includes(row.plate.code)) {
            expect(img.height / row.plate.height, `${row.id} compact mark height`).toBeGreaterThanOrEqual(0.8);
            expect(img.height / row.plate.height, `${row.id} compact mark height`).toBeLessThanOrEqual(0.86);
          }
          if (['SQ', 'BA', 'CI'].includes(row.plate.code)) expect(img.width / row.plate.width, `${row.id} wordmark width`).toBeGreaterThanOrEqual(0.82);
          expect(img.width, `${row.id} inside its plate`).toBeLessThanOrEqual(row.plate.width - 2);
          expect(img.height, `${row.id} inside its plate`).toBeLessThanOrEqual(row.plate.height - 2);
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
        // The board itself (the demonstration banner above it is a `.surface-board` too).
        const board = document.querySelector('main [data-board-list]')!.closest('.surface-board')!;
        const counts: number[] = [];
        const end = board.getBoundingClientRect().bottom + scrollY;
        for (let y = 0; y < end - innerHeight / 2; y += Math.round(innerHeight / 2)) {
          window.scrollTo(0, y);
          await new Promise((resolve) => setTimeout(resolve, 250));
          // Integration (round 14): the airport section pill bar sticks under the header from md up and
          // sits inside <main>; what is under it is covered too. Round 15 (B1): so does the local nav. With the alert strip above the page,
          // the board's banner ends 10 px below the header and under the bar at one scroll position.
          const cover = Math.max(0, ...[...document.querySelectorAll('header, [data-airport-chrome], [data-airport-tabs], [data-local-nav]')].filter((el) => (el.matches('[data-airport-tabs], [data-local-nav]') || !main.contains(el)) && ['sticky', 'fixed'].includes(getComputedStyle(el).position)).map((el) => el.getBoundingClientRect().bottom));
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
  // Round 15 (spec 3.2 block 1, intended change): the home has one search, "Find a flight"; its results
  // list departures and arrivals as demo-labelled rows that read in full.
  test('the home flight search lists demo-labelled rows that read in full', async ({ page }) => {
    await page.goto('/en');
    const search = page.getByRole('main').getByRole('search', { name: 'Find a flight' });
    await search.getByRole('searchbox', { name: 'Find a flight' }).fill('MH');
    const desk = search.locator('xpath=../..');
    const results = desk.getByRole('list', { name: 'Departures' });
    await expect(results.getByRole('link', { name: /^MH \d+, Malaysia Airlines, to .+ \([A-Z]{3}\), / }).first()).toBeVisible();
    // One Demo line over the results (its short word on a phone, "Demonstration data" in a wide panel).
    await expect(desk.getByText(/^(Demo|Demonstration data)$/).filter({ visible: true })).toHaveCount(1);
    await expect(results.locator('[data-flight-row] [data-airline-plate="MH"]').first()).toBeVisible();
  });

  // polish2-round10.spec.ts:93 (F-T14): "an appended row animates once and never replays after a layout switch".
  test('an appended row animates once and never replays after a layout switch', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the window is resized');
    await preferences(page, { reducedMotion: false });
    // Every animation started on a board row, by flight (an entry is 240 ms, so it may be over
    // before a check that polls for the rows could see it running).
    await page.addInitScript(() => {
      const w = window as unknown as { __rowAnimations: string[] };
      w.__rowAnimations = [];
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (this: Element, ...args: Parameters<Element['animate']>) {
        const row = this.closest('[data-flight-row]');
        if (row && this === row) w.__rowAnimations.push((row as HTMLElement).dataset.flightId ?? '');
        return animate.apply(this, args);
      };
    });
    const rowAnimations = () => page.evaluate(() => [...(window as unknown as { __rowAnimations: string[] }).__rowAnimations]);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/en/kul/flights?dir=d');
    await page.locator('main [data-flight-row]').first().waitFor();
    // The first rows are the first screen: nothing on them moves.
    expect(await runningAnimations(page, '[data-flight-row]')).toBe(0);
    // Motion's features arrive once the browser is idle (2 s at most, a little more on a busy machine).
    await page.waitForTimeout(4_000);
    const before = await rowIds(page);
    await page.getByRole('main').getByRole('button', { name: /^Show 30 more \(\d+ left today\)$/ }).click();
    // The pointer off the board, so no row's hover colour changes under it when the layout switches.
    await page.mouse.move(1, 1);
    await expect.poll(() => page.locator('main [data-flight-row]').count()).toBe(before.length + 30);
    // The first 8 rows of the new page ease in (opacity and a 12 px rise), once each, none of the old rows...
    const added = (await rowIds(page)).slice(before.length);
    const animated = await rowAnimations();
    expect(animated, 'entry animations: the first rows of the new page, once each').toEqual(added.slice(0, 8));
    // ...and settle.
    await expect.poll(() => runningAnimations(page, '[data-flight-row]'), { timeout: 5_000 }).toBe(0);
    const after = await rowIds(page);
    for (const width of [800, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(150);
      expect(await runningAnimations(page, '[data-flight-row]'), `after the switch to ${width} px`).toBe(0);
    }
    // The same elements: a layout switch is a restyle, not a remount, and nothing played again.
    expect(await rowIds(page)).toEqual(after);
    expect(await rowAnimations()).toEqual(animated);
    expect(await page.locator('main [data-flight-row]').evaluateAll((rows) => rows.filter((row) => getComputedStyle(row).opacity !== '1').length)).toBe(0);
  });

  // Polish F2 (F-T12): the sentinel adds a page only while it is wholly below the window, so those
  // rows mount out of view: they do not ease in (their layers made the page's long tasks).
  test('a page added by scrolling mounts below the window and starts no row animation', async ({ page, isMobile }) => {
    test.skip(isMobile, 'measured once, on the desktop board');
    await preferences(page, { reducedMotion: false });
    await page.addInitScript(() => {
      const w = window as unknown as { __rowAnimations: string[] };
      w.__rowAnimations = [];
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (this: Element, ...args: Parameters<Element['animate']>) {
        const row = this.closest('[data-flight-row]');
        if (row && this === row) w.__rowAnimations.push((row as HTMLElement).dataset.flightId ?? '');
        return animate.apply(this, args);
      };
    });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/en/kul/flights?dir=d');
    await page.locator('main [data-flight-row]').first().waitFor();
    await page.waitForTimeout(4_000);
    const before = await rowIds(page);
    await page.evaluate(() => {
      const sentinel = document.querySelector('[data-board-sentinel]')!;
      window.scrollBy(0, sentinel.getBoundingClientRect().top - window.innerHeight - 1300);
    });
    await page.waitForTimeout(500);
    await page.evaluate(() => window.scrollBy(0, 200));
    await expect.poll(() => page.locator('main [data-board-list] [data-flight-row]').count()).toBe(before.length + 30);
    const added = (await rowIds(page)).slice(before.length);
    const firstTop = await page.locator(`main [data-flight-id="${added[0]}"]`).evaluate((row) => row.getBoundingClientRect().top - window.innerHeight);
    expect(firstTop, 'the first added row is below the window').toBeGreaterThan(0);
    expect(await page.evaluate(() => (window as unknown as { __rowAnimations: string[] }).__rowAnimations)).toEqual([]);
  });

  // screens-round13.spec.ts:75 reads "Show earlier flights" (now "Show earlier flights today (n)", a toggle).
  test('the phone board keeps Earlier beside the search and Pause after the chips (en, ms)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const [lang, earlier, pause] of [
      ['en', /^Show earlier flights today \(\d+\)$/, 'Pause live updates'],
      ['ms', /^Tunjuk penerbangan lebih awal hari ini \(\d+\)$/, 'Jeda kemas kini langsung'],
    ] as const) {
      await openBoard(page, `/${lang}/kul/flights`);
      const button = page.getByRole('main').getByRole('button', { name: earlier });
      await expect(button).toBeVisible();
      await expect(button).toHaveAttribute('aria-pressed', 'false');
      await expect(page.getByRole('main').getByRole('button', { name: pause })).toBeVisible();
    }
  });
});

/*
 * B3: the seamless scroll (spec 5.5 to 5.9, F-T5 to F-T13, F-T16, F-T17).
 */
test.describe('F-T5, F-T6, F-T7: a seamless scroll through the day', () => {
  test('F-T5: 30 rows, the next 30 as the end nears (no click), the count read out, then the end of today and the footer', async ({ page }) => {
    await page.goto('/en/kul/flights?dir=d');
    const rows = page.locator('main [data-board-list] [data-flight-row]');
    await expect(rows.first()).toBeVisible({ timeout: 30_000 });
    expect(await rows.count()).toBe(30);
    // Scroll until the last row is on screen: by then the next page is there, without a click.
    await scrollDown(page, async () => (await rows.count()) > 30 || (await rows.last().evaluate((row) => row.getBoundingClientRect().top < innerHeight)));
    await expect.poll(() => rows.count(), { timeout: 2_000 }).toBeGreaterThanOrEqual(60);
    const status = page.locator('[role="status"][aria-live="polite"]').filter({ hasText: /^Showing \d+ of \d+ departures today$/ });
    await expect(status).toHaveText(/^Showing (60|90|\d+) of \d+ departures today$/, { timeout: 3_000 });
    // On to the end of today: the list stops and offers tomorrow; the footer can be reached.
    const end = page.getByRole('main').getByText('End of today’s departures.');
    await scrollDown(page, () => end.isVisible());
    await expect(end).toBeVisible();
    await expect(page.getByRole('main').getByRole('button', { name: /^Show tomorrow’s departures \(\d+\)$/ })).toBeVisible({ timeout: 10_000 });
    expect(await page.getByRole('main').getByRole('button', { name: /^Show \d+ more/ }).count()).toBe(0);
    await scrollDown(page, async () => (await page.getByRole('contentinfo').boundingBox().then((box) => box !== null && box.y < (page.viewportSize()?.height ?? 0))));
    const footer = (await page.getByRole('contentinfo').boundingBox())!;
    expect(footer.y, 'the site footer is in the window').toBeLessThan(page.viewportSize()!.height);
    // Nothing loads past the day boundary on its own.
    const total = await rows.count();
    await page.waitForTimeout(800);
    expect(await rows.count()).toBe(total);
    expect(await rows.evaluateAll((all) => all.every((row) => (row as HTMLElement).dataset.flightId!.includes('-20261118-')))).toBe(true);
  });

  test('F-T6: keyboard only: "Show 30 more" adds 30 rows, keeps focus, and Tab from the last old row reaches the first new one', async ({ page }) => {
    await page.goto('/en/kul/flights?dir=d');
    const rows = page.locator('main [data-board-list] [data-flight-row]');
    await expect(rows.first()).toBeVisible({ timeout: 30_000 });
    // The skip link before the first hour is the keyboard's way to the block after the list.
    await rows.first().getByRole('link').focus();
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator(':focus')).toHaveText('Skip to the end of the list');
    await page.keyboard.press('Enter');
    const more = page.getByRole('main').getByRole('button', { name: /^Show 30 more \(\d+ left today\)$/ });
    await expect(more).toBeFocused();
    const before = await rowIds(page);
    expect(before).toHaveLength(30);
    await page.keyboard.press('Enter');
    await expect.poll(() => rows.count()).toBeGreaterThanOrEqual(60);
    await expect(more).toBeFocused();
    const after = await rowIds(page);
    expect(after.slice(0, 30)).toEqual(before);
    // From the last old row's last stop (its save button), Tab reaches the first new row's link.
    await rows.nth(29).getByRole('button').focus();
    await page.keyboard.press('Tab');
    await expect(rows.nth(30).getByRole('link')).toBeFocused();
  });

  test('F-T7: no layout shift through the whole scroll, two refreshes, and a jump to the bottom', async ({ page }) => {
    await watchLayoutShift(page);
    await page.clock.install({ time: MORNING });
    await page.goto('/en/kul/flights?dir=d');
    const rows = page.locator('main [data-board-list] [data-flight-row]');
    await expect(rows.first()).toBeVisible({ timeout: 30_000 });
    const atLoad = (await layoutShift(page)).total;
    // Two 30-second refreshes with the clock moved on (statuses change; rows update in place).
    for (let refresh = 0; refresh < 2; refresh += 1) {
      await page.clock.runFor(31_000);
      await page.waitForTimeout(1_000);
    }
    // The whole day, scrolled.
    const end = page.getByRole('main').getByText('End of today’s departures.');
    await scrollDown(page, () => end.isVisible());
    await expect(end).toBeVisible();
    const shifts = await layoutShift(page);
    expect(shifts.total - atLoad, JSON.stringify(shifts.entries)).toBeLessThanOrEqual(0.01);

    // A jump to the end of the list with no input: nothing is appended while the end is in view.
    const fresh = await page.context().newPage();
    await watchLayoutShift(fresh);
    await fresh.clock.setFixedTime(MORNING);
    await fresh.goto('/en/kul/flights?dir=d');
    const freshRows = fresh.locator('main [data-board-list] [data-flight-row]');
    await expect(freshRows.first()).toBeVisible({ timeout: 30_000 });
    const beforeJump = (await layoutShift(fresh)).total;
    // One step: the block after the list to the middle of the window (on a phone the site footer is
    // taller than the window, so the bottom of the page would show only the footer).
    await fresh.evaluate(() => {
      const end = document.querySelector('[data-board-end]')!.getBoundingClientRect();
      window.scrollTo(0, window.scrollY + end.top - window.innerHeight / 2);
    });
    await fresh.waitForTimeout(1_200);
    expect(await freshRows.count(), 'no rows appended under the reader').toBe(30);
    await expect(fresh.getByRole('main').getByRole('button', { name: /^Show 30 more/ })).toBeInViewport();
    expect((await layoutShift(fresh)).total - beforeJump).toBeLessThanOrEqual(0.01);
    await fresh.close();
  });
});

test.describe('F-T8: refreshes never add, remove or move a row', () => {
  test('the updates pill holds the changes, moves nothing, and applies them once pressed', async ({ page }) => {
    test.setTimeout(180_000);
    // Reduced motion: Motion times the pill's fades from the faked clock while the browser runs
    // them on its real timeline, so with motion they would never finish here (they do in a browser).
    await preferences(page);
    await page.clock.install({ time: MORNING });
    await page.goto('/en/kul/flights?dir=d');
    const rows = page.locator('main [data-board-list] [data-flight-row]');
    await expect(rows.first()).toBeVisible({ timeout: 30_000 });
    // Keep the pointer and focus off the rows (they hold the updates, WCAG 2.2.2).
    await page.mouse.move(1, 1);
    const snapshot = () =>
      rows.evaluateAll((all) =>
        all.map((row) => ({
          id: (row as HTMLElement).dataset.flightId!,
          group: row.closest('ol')!.getAttribute('aria-labelledby'),
          top: Math.round(row.getBoundingClientRect().top + window.scrollY),
          values: `${row.querySelector('[data-row-time]')?.textContent}|${row.querySelector('[data-status]')?.getAttribute('data-status')}`,
        })),
      );
    const before = await snapshot();
    const pill = page.locator('[data-board-updates]');
    let changedValues = 0;
    // A departure sets a row aside in the default view, so a refresh that sees one has an update.
    for (let minute = 0; minute < 40 && !(await pill.isVisible()); minute += 1) {
      await page.clock.runFor(60_000);
      await page.waitForTimeout(400);
    }
    await expect(pill).toBeVisible();
    await expect(pill).toHaveText(/^\d+ updates? · Refresh list$/);
    const during = await snapshot();
    // Same rows, same order, same hour groups, same places: the pill floats.
    expect(during.map((row) => row.id)).toEqual(before.map((row) => row.id));
    expect(during.map((row) => row.group)).toEqual(before.map((row) => row.group));
    expect(during.map((row) => row.top)).toEqual(before.map((row) => row.top));
    changedValues = during.filter((row, index) => row.values !== before[index].values).length;
    expect(changedValues, 'rows updated in place').toBeGreaterThan(0);
    // The pill's count names the changes; pressing it applies them and says so once.
    const count = Number((await pill.textContent())!.match(/^\d+/)![0]);
    await pill.click();
    // The pill fades out (160 ms) on the installed clock.
    await page.clock.runFor(1_000);
    await expect(pill).toHaveCount(0);
    const after = await rowIds(page);
    const removed = before.filter((row) => !after.includes(row.id)).length;
    expect(removed).toBeGreaterThan(0);
    expect(removed).toBeLessThanOrEqual(count);
    await expect(page.locator('[role="status"]').filter({ hasText: /^List updated\.$/ })).toHaveCount(1);
    expect(await page.locator('main [data-board-list] [data-row-time]').count()).toBeGreaterThan(0);
  });
});

test.describe('F-T9, F-T17: dividers, landmarks, the skip link, focus clear of the sticky parts', () => {
  test('F-T9: every hour divider is sticky with a demo label, and every view at 390 px shows one', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openBoard(page, '/en/kul/flights?dir=d');
    await page.getByRole('main').getByRole('button', { name: /^Show 30 more/ }).click();
    await expect.poll(() => page.locator('main [data-board-list] [data-flight-row]').count()).toBeGreaterThanOrEqual(60);
    const dividers = page.locator('main [data-board-group] > h3');
    expect(await dividers.count()).toBeGreaterThan(5);
    expect(await dividers.evaluateAll((all) => all.filter((divider) => getComputedStyle(divider).position !== 'sticky').length)).toBe(0);
    expect(await dividers.evaluateAll((all) => all.filter((divider) => !divider.querySelector('[data-demo-marker]')).length)).toBe(0);
    const views = await page.evaluate(async () => {
      const main = document.querySelector('main')!;
      // The board itself (the demonstration banner above it is a `.surface-board` too).
        const board = document.querySelector('main [data-board-list]')!.closest('.surface-board')!;
      const counts: number[] = [];
      const end = board.getBoundingClientRect().bottom + scrollY;
      for (let y = 0; y < end - innerHeight / 2; y += Math.round(innerHeight / 3)) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 200));
        const cover = Math.max(0, ...[...document.querySelectorAll('header, [data-airport-chrome], [data-local-nav]')].filter((el) => (el.matches('[data-local-nav]') || !main.contains(el)) && ['sticky', 'fixed'].includes(getComputedStyle(el).position)).map((el) => el.getBoundingClientRect().bottom));
        counts.push(
          [...main.querySelectorAll('[data-demo-marker]')].filter((e) => {
            const b = e.getBoundingClientRect();
            return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== 'hidden' && b.bottom > cover + 2 && b.top < innerHeight;
          }).length,
        );
      }
      return counts;
    });
    expect(views.length, 'views measured').toBeGreaterThan(10);
    expect(Math.min(...views), JSON.stringify(views)).toBeGreaterThanOrEqual(1);
  });

  test('F-T17: no landmark per hour, dividers are h3, the skip link leads past the list, a focused row is clear of the sticky parts', async ({ page }) => {
    await openBoard(page, '/en/kul/flights?dir=d');
    const board = page.locator('main .surface-board');
    expect(await board.locator('section, [role="region"]').count()).toBe(0);
    expect(await board.locator('[data-board-group]').evaluateAll((groups) => groups.filter((group) => group.firstElementChild?.tagName !== 'H3').length)).toBe(0);
    await expect(board.getByRole('heading', { level: 3, name: /^Now · \d\d:\d\d/ })).toHaveCount(1);
    // The skip link: visible on focus, and Enter moves focus to the block after the list.
    const rows = page.locator('main [data-board-list] [data-flight-row]');
    await rows.first().getByRole('link').focus();
    await page.keyboard.press('Shift+Tab');
    const skip = page.getByRole('link', { name: 'Skip to the end of the list' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main').getByRole('button', { name: /^Show 30 more/ })).toBeFocused();
    // Put the tenth row under the sticky header, then Tab to it from the ninth: it scrolls clear.
    const tenth = rows.nth(9);
    await tenth.evaluate((row) => window.scrollTo(0, row.getBoundingClientRect().top + window.scrollY - 40));
    await rows.nth(8).getByRole('button').focus();
    await page.keyboard.press('Tab');
    await expect(tenth.getByRole('link')).toBeFocused();
    const clear = await tenth.evaluate((row) => {
      const header = document.querySelector('[data-site-header]')!.getBoundingClientRect();
      const stuck = [...document.querySelectorAll('main [data-board-group] > h3')]
        .map((divider) => divider.getBoundingClientRect())
        .filter((box) => box.top <= header.bottom + 1 && box.bottom > header.bottom);
      const cover = Math.max(header.bottom, ...stuck.map((box) => box.bottom));
      return { top: row.getBoundingClientRect().top, cover };
    });
    expect(clear.top, JSON.stringify(clear)).toBeGreaterThanOrEqual(clear.cover - 1);
  });
});

test.describe('F-T10, F-T11: the way back from a flight page and the URL', () => {
  test('F-T10: #flight-id on load renders pages until the row exists, centres it and focuses its link', async ({ page }) => {
    // A flight far down the day: page three.
    await openBoard(page, '/en/kul/flights?dir=d');
    const more = page.getByRole('main').getByRole('button', { name: /^Show 30 more/ });
    await more.click();
    await expect.poll(() => page.locator('main [data-board-list] [data-flight-row]').count()).toBeGreaterThanOrEqual(60);
    await more.click();
    await expect.poll(() => page.locator('main [data-board-list] [data-flight-row]').count()).toBeGreaterThanOrEqual(70);
    const target = (await rowIds(page))[66];
    const fresh = await page.context().newPage();
    await fresh.clock.setFixedTime(MORNING);
    await fresh.goto(`/en/kul/flights?dir=d#${target}`);
    const row = fresh.locator(`main [data-board-list] [data-flight-id="${target}"]`);
    await expect(row.getByRole('link')).toBeFocused({ timeout: 30_000 });
    const box = (await row.boundingBox())!;
    const height = fresh.viewportSize()!.height;
    expect(box.y).toBeGreaterThan(0);
    expect(box.y + box.height).toBeLessThan(height);
    expect(Math.abs(box.y + box.height / 2 - height / 2), 'near the centre').toBeLessThan(height / 4);
    await fresh.close();

    // From a flight page: "‹ Flights" carries the fragment back (round 15: the page also has the
    // local nav, whose Flights pill goes to the board without a fragment).
    await page.goto('/en/kul/flights/mh2626-20261118-d');
    const back = page.locator('main [data-back-link]');
    await expect(back).toHaveAttribute('href', '/en/kul/flights?dir=d#mh2626-20261118-d');
    await back.click();
    await expect(page.locator('main [data-board-list] [data-flight-id="mh2626-20261118-d"]').getByRole('link')).toBeFocused({ timeout: 30_000 });
  });

  test('F-T11: ?dir, ?t, ?q, ?s and ?date restore the same list after a reload; a day off the board opens today with a note', async ({ page }) => {
    for (const path of ['/en/kul/flights?dir=a&t=T1&s=delayed', '/en/kul/flights?dir=d&q=MH', '/en/kul/flights?dir=d&s=boarding,delayed']) {
      await page.goto(path);
      const rows = page.locator('main [data-board-list] [data-flight-row]');
      await expect(rows.first()).toBeVisible({ timeout: 30_000 });
      const before = await rowIds(page);
      await page.reload();
      await expect(rows.first()).toBeVisible({ timeout: 30_000 });
      expect(await rowIds(page), path).toEqual(before);
    }
    // A later day the reader opened is in the URL and comes back with it.
    await page.goto('/en/kul/flights?dir=d');
    const end = page.getByRole('main').getByText('End of today’s departures.');
    await scrollDown(page, () => end.isVisible());
    await page.getByRole('main').getByRole('button', { name: /^Show tomorrow’s departures \(\d+\)$/ }).click();
    await expect(page).toHaveURL(/[?&]date=2026-11-19(&|$)/);
    const span = page.getByRole('main').getByText(/^From \d\d:\d\d to the end of tomorrow$/);
    await expect(span).toBeAttached();
    // The board's own footer line (the polite status region says the same after a page).
    // Polish X1: the line is drawn twice in one cell (with and without "Updates wait…", one of
    // them invisible, so it keeps its height); the visible one.
    const footer = page.locator('main .surface-board strong').filter({ hasText: /^Showing \d+ of \d+ flights$/, visible: true });
    const total = (await footer.textContent())!.match(/of (\d+)/)![1];
    await page.reload();
    await expect(page.locator('main [data-board-list] [data-flight-row]').first()).toBeVisible({ timeout: 30_000 });
    await expect(span).toBeAttached();
    await expect(footer).toHaveText(new RegExp(`^Showing \\d+ of ${total} flights$`));
    // Before today or beyond a week: today's list and a one-line note.
    for (const date of ['2026-11-10', '2026-12-30']) {
      await page.goto(`/en/kul/flights?dir=d&date=${date}`);
      await expect(page.getByRole('main').getByText('That day is not on the board; showing today.')).toBeVisible({ timeout: 30_000 });
      await expect(page.getByRole('main').getByText(/^From \d\d:\d\d to the end of the day$/)).toBeAttached();
    }
  });
});

test.describe('F-T12: performance at 4x CPU', () => {
  test('no long task over 50 ms while a page is added; INP at most 200 ms for "Show 30 more" and a status chip', async ({ page, browserName, isMobile }) => {
    test.skip(browserName !== 'chromium' || isMobile, 'CPU throttling through CDP, measured once on the desktop project');
    await page.addInitScript(() => {
      const w = window as unknown as { __long: { at: number; duration: number }[]; __events: { name: string; duration: number; id: number }[] };
      w.__long = [];
      w.__events = [];
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) w.__long.push({ at: Math.round(entry.startTime), duration: Math.round(entry.duration) });
      }).observe({ type: 'longtask', buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { interactionId?: number })[]) if (entry.interactionId) w.__events.push({ name: entry.name, duration: Math.round(entry.duration), id: entry.interactionId });
      }).observe({ type: 'event', durationThreshold: 16, buffered: true } as PerformanceObserverInit);
    });
    await openBoard(page, '/en/kul/flights?dir=d');
    await page.waitForTimeout(2_500);
    const session = await page.context().newCDPSession(page);
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const read = () =>
      page.evaluate(() => {
        const w = window as unknown as { __long: { at: number; duration: number }[]; __events: { name: string; duration: number; id: number }[] };
        return { long: [...w.__long], events: [...w.__events] };
      });
    const rows = page.locator('main [data-board-list] [data-flight-row]');
    const now = () => page.evaluate(() => performance.now());
    // A page added by scrolling: put the sentinel just past its 1,200 px margin, let the page settle,
    // then one more step of scrolling brings it in.
    await page.evaluate(() => {
      const sentinel = document.querySelector('[data-board-sentinel]')!;
      window.scrollBy(0, sentinel.getBoundingClientRect().top - window.innerHeight - 1300);
    });
    await page.waitForTimeout(1_500);
    const scrollMark = await now();
    await page.evaluate(() => window.scrollBy(0, 200));
    await expect.poll(() => rows.count(), { timeout: 10_000 }).toBeGreaterThanOrEqual(60);
    await page.waitForTimeout(1_500);
    const scrollEnd = await now();
    // A page added by the button.
    const more = page.getByRole('main').getByRole('button', { name: /^Show 30 more/ });
    await more.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1_500);
    const count = await rows.count();
    const buttonMark = await now();
    await more.click();
    await expect.poll(() => rows.count(), { timeout: 10_000 }).toBeGreaterThanOrEqual(count + 30);
    await page.waitForTimeout(1_500);
    const buttonEnd = await now();
    const paging = await read();
    const pagingLong = paging.long.filter((task) => (task.at >= scrollMark && task.at < scrollEnd) || (task.at >= buttonMark && task.at < buttonEnd));
    // A status chip. Round 15 (spec 3.8 Board block 4): the chips are inside the one Filter button (a
    // popover here); opening it and pressing a chip are both interactions INP counts.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);
    await page.getByRole('main').locator('[data-board-filter]').click();
    await page.locator('[data-board-filter-panel]').getByRole('group', { name: 'Status' }).getByRole('button', { name: /^Delayed/ }).click();
    await expect(page).toHaveURL(/s=delayed/);
    await page.waitForTimeout(1_000);
    const all = await read();
    await session.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const inp = new Map<number, number>();
    for (const event of all.events) inp.set(event.id, Math.max(inp.get(event.id) ?? 0, event.duration));
    console.log('F-T12 long tasks while paging (ms):', JSON.stringify(pagingLong), 'interactions (ms):', JSON.stringify([...inp.values()]));
    test.info().annotations.push({ type: 'F-T12', description: JSON.stringify({ pagingLong, interactions: [...inp.values()] }) });
    expect(pagingLong.filter((task) => task.duration > 50), 'long tasks over 50 ms while adding pages').toEqual([]);
    expect(Math.max(0, ...inp.values()), 'INP').toBeLessThanOrEqual(200);
  });
});

test.describe('F-T13: the first screen of the phone board', () => {
  test('four complete rows above the bottom bar without an alert, three with the demonstration alert (en, ms)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const lang of ['en', 'ms'] as const) {
      for (const alert of [false, true]) {
        const tab = await page.context().newPage();
        await tab.clock.setFixedTime(MORNING);
        await tab.setViewportSize({ width: 390, height: 844 });
        await preferences(tab);
        // A-T3: the "no alert" geometry hides the strip before navigation (a plain block at the top).
        if (!alert) await tab.addInitScript(() => document.addEventListener('DOMContentLoaded', () => document.head.insertAdjacentHTML('beforeend', '<style>[data-alert-strip]{display:none!important}</style>')));
        await tab.goto(`/${lang}/kul/flights`);
        const rows = tab.locator('main [data-board-list] [data-flight-row]');
        await expect(rows.nth(3)).toBeVisible({ timeout: 30_000 });
        const strip = await tab.locator('[data-alert-strip]').count();
        if (alert && strip === 0) {
          test.info().annotations.push({ type: 'F-T13', description: 'no alert strip on this build (A3 not merged): the three-row case is not measured' });
          await tab.close();
          continue;
        }
        const bar = (await tab.locator('[data-mobile-bar]').boundingBox())!;
        const wanted = alert ? 3 : 4;
        const last = (await rows.nth(wanted - 1).boundingBox())!;
        expect(last.y + last.height, `${lang}, ${alert ? 'with' : 'without'} the alert: row ${wanted} ends above the bar at ${bar.y}`).toBeLessThanOrEqual(bar.y + 1);
        await tab.close();
      }
    }
  });
});

test.describe('F-T16: a quiet night', () => {
  test('the first render holds tomorrow under its divider, the list ends with the end-of-day block, and the footer is reachable', async ({ page }) => {
    await page.clock.setFixedTime(NIGHT);
    await page.goto('/en/pen/flights?dir=d');
    const main = page.getByRole('main');
    const rows = main.locator('[data-board-list] [data-flight-row]');
    await expect(rows.first()).toBeVisible({ timeout: 30_000 });
    await expect(main.getByText(/^(No more departures today|Only \d+ more departures? today); tomorrow’s follow\.$/)).toBeVisible();
    await expect(main.getByRole('heading', { level: 3, name: /^Tomorrow · Thursday,? 19 November/ })).toHaveCount(1);
    expect(await rows.count()).toBeLessThanOrEqual(30);
    const end = main.getByText('End of the departures for tomorrow.');
    await scrollDown(page, () => end.isVisible());
    await expect(end).toBeVisible();
    await expect(main.getByRole('button', { name: /^Show the departures for Friday,? 20 November \(\d+\)$/ })).toBeVisible({ timeout: 10_000 });
    await scrollDown(page, async () => (await page.getByRole('contentinfo').boundingBox().then((box) => box !== null && box.y < (page.viewportSize()?.height ?? 0))));
    expect((await page.getByRole('contentinfo').boundingBox())!.y).toBeLessThan(page.viewportSize()!.height);
  });
});

test.describe('F-T18: a route kept by <Activity>', () => {
  test('back to the board by client navigation: the same rows in the same order, nothing animating', async ({ page }) => {
    await preferences(page, { reducedMotion: false });
    await openBoard(page, '/en/kul/flights?dir=d');
    await page.waitForTimeout(2_500);
    await page.getByRole('main').getByRole('button', { name: /^Show 30 more/ }).click();
    await expect.poll(() => page.locator('main [data-board-list] [data-flight-row]').count()).toBeGreaterThanOrEqual(60);
    await expect.poll(() => runningAnimations(page), { timeout: 5_000 }).toBe(0);
    const before = await rowIds(page);
    // Away by a client navigation (the first row's link), and back with the browser.
    await page.locator('main [data-board-list] [data-flight-row]').first().getByRole('link').click();
    await expect(page).toHaveURL(/\/en\/kul\/flights\/[a-z0-9]+-\d{8}-d$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    // The pointer off the board, so no row's hover colour is changing.
    await page.mouse.move(1, 1);
    await page.goBack();
    await expect(page).toHaveURL(/\/en\/kul\/flights\?dir=d$/);
    await expect(page.locator('main [data-board-list] [data-flight-row]').first()).toBeVisible();
    expect(await rowIds(page)).toEqual(before);
    await page.waitForTimeout(150);
    expect(await runningAnimations(page), 'rows and reveals running an animation after the return').toBe(0);
    expect(await page.locator('main [data-flight-row], main [data-reveal]').evaluateAll((all) => all.filter((element) => getComputedStyle(element).opacity !== '1').length)).toBe(0);
  });
});

/*
 * Polish X1 (docs/qa/fixes/round14-fix-board.md): the board's footer line, its order, its wide rows,
 * "Show 30 more" on tall windows, the night divider, the header at load, the weave and the preview's
 * gate column.
 */
test.describe('polish X1: the board', () => {
  /** Every row of the list: "Show 30 more" until the end of today's list. */
  async function renderEveryRow(page: Page) {
    const more = page.locator('main [data-board-end="more"] button');
    for (let page30 = 0; page30 < 10 && (await more.count()) > 0; page30 += 1) {
      const before = await page.locator('main [data-board-list] [data-flight-row]').count();
      await more.click();
      await expect.poll(() => page.locator('main [data-board-list] [data-flight-row]').count()).toBeGreaterThan(before);
      await page.waitForTimeout(800);
    }
    await expect(page.locator('main [data-board-end="end"]')).toBeAttached();
  }

  test('F-T7: the pointer entering and leaving a row moves nothing (the footer line keeps its height), en and ms, 390, 768 and 1440 px', async ({ page, isMobile }, testInfo) => {
    test.skip(isMobile, 'a mouse pointer; the sizes are set per test');
    test.setTimeout(240_000);
    let block = 230;
    for (const lang of ['en', 'ms'] as const)
      for (const width of [390, 768, 1440]) {
        const tab = await page.context().newPage();
        // A client address per tab, so the pages' feed requests never meet the rate limits.
        await ownClientAddress(tab, testInfo, (block += 1));
        await tab.clock.setFixedTime(MORNING);
        await tab.setViewportSize({ width, height: width < 800 ? 844 : 900 });
        await watchLayoutShift(tab);
        await tab.goto(`/${lang}/kul/flights?dir=a`);
        await expect(tab.locator('main [data-board-list] [data-flight-row]').first()).toBeVisible({ timeout: 30_000 });
        await renderEveryRow(tab);
        const rows = tab.locator('main [data-board-list] [data-flight-row]');
        const last = rows.last();
        await last.evaluate((row) => row.scrollIntoView({ block: 'center' }));
        await tab.mouse.move(2, 2);
        await tab.waitForTimeout(1_000);
        const footer = () => tab.locator('main [data-board-list]').evaluate((list) => list.closest('.surface-board')!.lastElementChild!.getBoundingClientRect().height);
        const before = (await layoutShift(tab)).total;
        const heights = [await footer()];
        for (let cycle = 0; cycle < 3; cycle += 1) {
          const box = (await last.boundingBox())!;
          await tab.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
          await tab.waitForTimeout(400);
          heights.push(await footer());
          await tab.mouse.move(box.x + box.width / 2, box.y + box.height / 2 + 260, { steps: 4 });
          await tab.waitForTimeout(400);
          heights.push(await footer());
        }
        const shifts = await layoutShift(tab);
        expect(shifts.total - before, `${lang} at ${width} px: ${JSON.stringify(shifts.entries.slice(-3))}`).toBeLessThanOrEqual(0.01);
        expect(Math.max(...heights) - Math.min(...heights), `${lang} at ${width} px: the footer line's height`).toBeLessThanOrEqual(0.5);
        // While the pointer rests on a row the line says so (WCAG 2.2.2), from the same cell.
        const box = (await last.boundingBox())!;
        await tab.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await expect(tab.locator('main .surface-board p:visible').filter({ hasText: lang === 'en' ? 'Updates wait while you are on a flight row.' : 'Kemas kini menunggu semasa anda berada pada baris penerbangan.' })).toHaveCount(1);
        await tab.close();
      }
  });

  test('the list as built is in the order of the time each row shows (60 rows, en and ms, both directions), and a refresh moves no row', async ({ page }, testInfo) => {
    test.setTimeout(240_000);
    let block = 230;
    for (const lang of ['en', 'ms'] as const)
      for (const dir of ['d', 'a'] as const) {
        const tab = await page.context().newPage();
        await ownClientAddress(tab, testInfo, (block += 1));
        await tab.clock.install({ time: MORNING });
        await preferences(tab);
        await tab.goto(`/${lang}/kul/flights?dir=${dir}`);
        const rows = tab.locator('main [data-board-list] [data-flight-row]');
        await expect(rows.first()).toBeVisible({ timeout: 30_000 });
        await tab.locator('main [data-board-end="more"] button').click();
        await expect.poll(() => rows.count()).toBe(60);
        const read = () =>
          rows.evaluateAll((all) =>
            all.map((row) => {
              const time = row.querySelector('[data-row-time] > span:not([data-row-day])')!.textContent!;
              const day = row.querySelector('[data-row-day]')?.textContent ?? '';
              const [hours, minutes] = time.split(':').map(Number);
              return {
                id: (row as HTMLElement).dataset.flightId!,
                group: row.closest('ol')!.getAttribute('aria-labelledby'),
                shown: `${time}${day}`,
                minutes: hours * 60 + minutes + (day === '+1' ? 1440 : day === '−1' ? -1440 : 0),
              };
            }),
          );
        const built = await read();
        const backwards = built.filter((row, index) => index > 0 && row.minutes < built[index - 1].minutes).map((row) => `${row.id} ${row.shown}`);
        expect(backwards, `${lang} ${dir}: rows shown earlier than the row above`).toEqual([]);
        // Two 30-second refreshes with the clock moved on: rows update in place, none moves.
        await tab.mouse.move(1, 1);
        for (let refresh = 0; refresh < 2; refresh += 1) {
          await tab.clock.runFor(31_000);
          await tab.waitForTimeout(800);
        }
        const after = await read();
        expect(after.map((row) => row.id), `${lang} ${dir}: order after refreshes`).toEqual(built.map((row) => row.id));
        expect(after.map((row) => row.group), `${lang} ${dir}: hour groups after refreshes`).toEqual(built.map((row) => row.group));
        await tab.close();
      }
  });

  test('at 1440 px no row repeats a visible text (no airline name beside a name plate), en and ms, both directions', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the wide row');
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const path of BOARDS) {
      await openBoard(page, path);
      const repeats = await page.locator('main [data-board-list] [data-flight-row]').evaluateAll((rows) =>
        rows.flatMap((row) => {
          const texts: string[] = [];
          for (const element of row.querySelectorAll<HTMLElement>('*')) {
            if (element.children.length > 0 || element.getClientRects().length === 0 || getComputedStyle(element).visibility === 'hidden') continue;
            const text = (element.textContent ?? '').replace(/^·\s*/, '').trim();
            if (text) texts.push(text);
          }
          const seen = new Set<string>();
          const repeated = texts.filter((text) => (seen.has(text) ? true : (seen.add(text), false)));
          // The plate's name and the airline column ("Batik Air" and "Batik Air Malaysia").
          const plate = row.querySelector<HTMLElement>('[data-plate-name]');
          const column = row.querySelector<HTMLElement>('.br-aw');
          const plateShown = plate && plate.getClientRects().length > 0 ? plate.textContent!.trim() : null;
          const columnShown = column && column.getClientRects().length > 0 ? column.textContent!.trim() : null;
          if (plateShown && columnShown) repeated.push(`${plateShown} / ${columnShown}`);
          return repeated.length ? [`${(row as HTMLElement).dataset.flightId}: ${repeated.join(' | ')}`] : [];
        }),
      );
      expect(repeats, path).toEqual([]);
      // Airlines whose wide plate shows a logo keep their name in the airline column.
      expect(await page.locator('main [data-board-list] .br-aw:visible').count(), `${path}: airline column`).toBeGreaterThan(0);
    }
  });

  for (const [width, height] of [
    [1920, 1080],
    [1680, 1050],
  ] as const) {
    test(`"Show 30 more" on a ${width} x ${height} window: the list's height is final at once, no shift after the input window`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'a large desktop window');
      await preferences(page, { reducedMotion: false });
      await watchLayoutShift(page);
      await page.setViewportSize({ width, height });
      await page.goto('/en/kul/flights');
      await expect(page.locator('main [data-board-list] [data-flight-row]').first()).toBeVisible({ timeout: 30_000 });
      // Rows ease in once the browser has been idle (2 s at most).
      await page.waitForTimeout(3_500);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(1_000);
      const more = page.locator('main [data-board-end="more"] button');
      await expect(more).toBeInViewport();
      const before = (await layoutShift(page)).total;
      // On a tall window the sentinel may already have added the second page at load.
      const rows = await page.locator('main [data-board-list] [data-flight-row]').count();
      const box = (await more.boundingBox())!;
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      // (The sentinel, 1,200 px below the window, may add the page after it too, out of view.)
      await expect.poll(() => page.locator('main [data-board-list] [data-flight-row]').count()).toBeGreaterThanOrEqual(rows + 30);
      await page.waitForTimeout(1_500);
      const shifts = await layoutShift(page);
      // `watchLayoutShift` leaves out shifts within 500 ms of input, as CLS does.
      expect(shifts.total - before, JSON.stringify(shifts.entries)).toBeLessThanOrEqual(0.01);
      // The first 8 new rows rose; every row is in place and visible now.
      expect(await page.locator('main [data-board-pending]').count()).toBe(0);
    });
  }

  test('the first divider reads "Now · {time}" at night, also when the first flights are in a later hour (en, ms, both directions)', async ({ page }, testInfo) => {
    test.setTimeout(240_000);
    let block = 230;
    const cases = [
      { at: NIGHT, time: '23:30', airports: ['kul', 'pen'] },
      { at: new Date('2026-11-18T01:40:00+08:00'), time: '01:40', airports: ['kul', 'pen'] },
    ];
    const seen: string[] = [];
    for (const { at, time, airports } of cases)
      for (const airport of airports)
        for (const lang of ['en', 'ms'] as const)
          for (const dir of ['d', 'a'] as const) {
            const tab = await page.context().newPage();
            await ownClientAddress(tab, testInfo, (block += 1));
            await tab.clock.setFixedTime(at);
            await tab.goto(`/${lang}/${airport}/flights?dir=${dir}`);
            const rows = tab.locator('main [data-board-list] [data-flight-row]');
            await expect(rows.first()).toBeVisible({ timeout: 30_000 });
            const divider = tab.locator('main [data-board-group] > h3').first();
            const first = (await divider.innerText()).split('\n')[0];
            // The divider's id names its group's day: `board-d-2026-11-18-2`.
            const groupDay = (await divider.getAttribute('id'))!.split('-').slice(2, 5).join('-');
            const tomorrow = lang === 'en' ? /^Tomorrow · / : /^Esok · /;
            const now = new RegExp(`^${lang === 'en' ? 'Now' : 'Kini'} · ${time}`);
            const label = `${airport} ${lang} ${dir} at ${time}`;
            // Never "From 02:00" on the first divider; a quiet night with nothing left today opens on tomorrow.
            if (groupDay === '2026-11-18') expect(first, label).toMatch(now);
            else expect(first, label).toMatch(tomorrow);
            seen.push(`${label}: ${first}`);
            await tab.close();
          }
    // The cases that read "From 02:00" and "From 22:00" before polish X1.
    expect(seen.find((line) => line.startsWith('kul en d at 01:40'))).toMatch(/: Now · 01:40/);
    expect(seen.find((line) => line.startsWith('kul ms d at 01:40'))).toMatch(/: Kini · 01:40/);
    expect(seen.find((line) => line.startsWith('pen en a at 23:30'))).toMatch(/: Now · 23:30/);
    console.log('First dividers at night:', JSON.stringify(seen));
  });

  for (const width of [390, 1440]) {
    test(`the board's header keeps its geometry when the boards answer: no layout shift at load (${width} px, en and ms)`, async ({ page, isMobile }, testInfo) => {
      test.skip(isMobile, 'the sizes are set per test');
      let block = 230;
      for (const lang of ['en', 'ms'] as const) {
        const tab = await page.context().newPage();
        await ownClientAddress(tab, testInfo, (block += 1));
        await tab.clock.setFixedTime(MORNING);
        await tab.setViewportSize({ width, height: width < 800 ? 844 : 900 });
        // Shifts whose moved elements are in the page's main content (the board): the site header's
        // own early shift, seen now and then on this build, is the shell's (see the fix log).
        await tab.addInitScript(() => {
          const w = window as unknown as { __mainShifts: { value: number; sources: string[] }[] };
          w.__mainShifts = [];
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean; sources?: { node?: Node | null }[] })[]) {
              const nodes = (entry.sources ?? []).map((source) => source.node).filter((node): node is Element => node instanceof Element);
              if (entry.hadRecentInput || !nodes.some((node) => node.closest('main'))) continue;
              w.__mainShifts.push({ value: entry.value, sources: nodes.map((node) => `${node.tagName.toLowerCase()}.${[...node.classList].slice(0, 3).join('.')}`) });
            }
          }).observe({ type: 'layout-shift', buffered: true });
        });
        await tab.goto(`/${lang}/kul/flights?dir=d`);
        await expect(tab.locator('main [data-board-list] [data-flight-row]').first()).toBeVisible({ timeout: 30_000 });
        await tab.waitForTimeout(1_500);
        const shifts = await tab.evaluate(() => (window as unknown as { __mainShifts: { value: number; sources: string[] }[] }).__mainShifts);
        expect(shifts.reduce((sum, entry) => sum + entry.value, 0), `${lang} at ${width} px: ${JSON.stringify(shifts)}`).toBe(0);
        await tab.close();
      }
    });
  }

  test('wide rows: "Gate" on one line in the home preview and the board, the codeshare pill inside the flight cell, no weave under the board (1024 and 1440 px)', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the wide row');
    for (const width of [1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ['/en', '/en/kul/flights?dir=d']) {
        await page.goto(path);
        await expect(page.locator('main [data-flight-row]').first()).toBeVisible({ timeout: 30_000 });
        const facts = await page.locator('main [data-flight-row]').evaluateAll((rows) =>
          rows.map((row) => {
            const stand = row.querySelector('[data-row-stand]')!;
            const word = [...stand.children].find((child) => child.classList.contains('br-gw'))!;
            const flight = row.querySelector('[data-row-flight]')!.getBoundingClientRect();
            const pill = row.querySelector('[data-row-codeshares]');
            const place = row.querySelector('.br-d')!.getBoundingClientRect();
            return {
              id: (row as HTMLElement).dataset.flightId,
              gate: Math.round(word.getBoundingClientRect().left),
              pill: pill && pill.getClientRects().length > 0 ? { right: pill.getBoundingClientRect().right, cell: flight.right, gap: place.left - pill.getBoundingClientRect().right } : null,
            };
          }),
        );
        expect(new Set(facts.map((fact) => fact.gate)).size, `${path} at ${width} px: "Gate" x positions ${JSON.stringify(facts.map((fact) => fact.gate))}`).toBe(1);
        for (const fact of facts.filter((item) => item.pill)) {
          expect(fact.pill!.right, `${fact.id}: pill inside the flight cell`).toBeLessThanOrEqual(fact.pill!.cell + 0.5);
          expect(fact.pill!.gap, `${fact.id}: room before the place`).toBeGreaterThanOrEqual(9.5);
        }
        expect(await page.locator('main .surface-board .pattern-weave').count(), `${path}: weave`).toBe(0);
      }
    }
  });

  test('the Malay search placeholder fits the field at 360 and 390 px', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the sizes are set per test');
    for (const width of [360, 390]) {
      await page.setViewportSize({ width, height: 800 });
      for (const lang of ['en', 'ms'] as const) {
        await openBoard(page, `/${lang}/kul/flights`);
        const placeholder = await page.locator('main form[role="search"]').evaluate((form) => {
          const box = form.querySelector<HTMLElement>('span[aria-hidden="true"].truncate')!;
          const shown = [...box.children].find((child) => child.getClientRects().length > 0) ?? box;
          return { text: shown.textContent, scroll: box.scrollWidth, client: box.clientWidth };
        });
        expect(placeholder.scroll, `${lang} at ${width} px: "${placeholder.text}" cut`).toBeLessThanOrEqual(placeholder.client);
      }
    }
  });
});
