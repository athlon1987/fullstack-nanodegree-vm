import { expect, test, type Page, type TestInfo } from '@playwright/test';

/**
 * Round 6, package "access" (docs/qa/fixes/round6-access.md; review-3 section 9.1 items 1, 3, 5,
 * 7, 8, 9 and 10): resilience of lazy parts with a saved flight, focus for in-page links, the
 * overview and board hierarchy, one Demo marker per board view, the map route, the filter
 * strip's overflow cue, Fast Track in the flight summary, Malay words kept whole, device text at
 * 200% and the night board's layout shift. Every test sends its own client address (as A-03).
 */

const MORNING = new Date('2026-11-18T09:40:00+08:00');
const NIGHT = new Date('2026-11-18T23:30:00+08:00');
const MH2626 = { id: 'mh2626-20261118-d', airport: 'kul', number: 'MH2626', direction: 'd', date: '2026-11-18', route: 'Kuala Lumpur to Singapore', savedAt: '2026-11-18T01:00:00.000Z' };

async function ownClientAddress(page: Page, testInfo: TestInfo) {
  const key = `${testInfo.project.name}|${testInfo.titlePath.join('|')}|${testInfo.repeatEachIndex}|${testInfo.retry}`;
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  await page.setExtraHTTPHeaders({ 'x-e2e-client-ip': `10.206.${(hash >>> 8) % 250}.${(hash % 250) + 1}` });
}

async function withSavedFlight(page: Page) {
  await page.addInitScript((saved) => {
    localStorage.setItem('ma:airport:v1', JSON.stringify({ airport: 'kul' }));
    localStorage.setItem('ma:journey:v1', JSON.stringify({ flights: [saved], places: [], parkedCar: null }));
  }, MH2626);
}

/**
 * Make every script the page's own HTML does not name fail (the lazily loaded parts), until
 * `failing` is cleared or `backOn()` (when set) says the connection is back.
 */
async function failLazyChunks(page: Page, path: string) {
  const html = await (await page.request.get(path)).text();
  const named = new Set([...html.matchAll(/\/_next\/static\/chunks\/[^"'\s)\\]+\.js/g)].map((match) => match[0]));
  const state: { failing: boolean; failed: number; backOn?: () => Promise<boolean> } = { failing: true, failed: 0 };
  await page.route('**/_next/static/chunks/**/*.js', async (route) => {
    const pathname = new URL(route.request().url()).pathname;
    if (!state.failing || named.has(pathname) || (state.backOn && (await state.backOn()))) return route.continue();
    state.failed += 1;
    return route.abort('internetdisconnected');
  });
  return state;
}

test.describe('item 1: a script that cannot be fetched, with a saved flight (P8)', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    await ownClientAddress(page, testInfo);
    await page.clock.setFixedTime(MORNING);
    await withSavedFlight(page);
  });

  for (const lang of ['en', 'ms'] as const) {
    const retry = lang === 'en' ? 'Try again' : 'Cuba lagi';
    const broken = lang === 'en' ? 'Something went wrong' : 'Ada sesuatu yang tidak kena';

    test(`the home keeps its content, and "Try again" brings the saved flight (${lang})`, async ({ page }) => {
      const chunks = await failLazyChunks(page, `/${lang}`);
      await page.goto(`/${lang}`, { waitUntil: 'load' });
      const slot = page.locator('[data-saved-flight-slot]');
      // The card's place says what is happening, with its own "Try again"; the page stays.
      await expect(slot.getByRole('button', { name: retry })).toBeVisible({ timeout: 20_000 });
      expect(chunks.failed).toBeGreaterThan(0);
      await expect(page.getByRole('main').getByText(broken)).toHaveCount(0);
      await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
      expect((await page.getByRole('main').innerText()).length).toBeGreaterThan(2000);
      // The connection comes back with the click: "Try again" fetches the card afresh (not the
      // failed import). The part also tries again by itself, on a timer (5 s, then 10 s and 20 s:
      // src/lib/retrying-import.ts). With the connection restored before the click, a timer that
      // fired in between loaded the card first and took the button away under the click (the
      // load-dependent failure seen since round 13: 3 of 24 runs at three workers in round 14's I2).
      // Now the chunks keep failing until the page has seen the click on "Try again": a capture
      // listener marks it before React's handler starts the import, and the route lets chunks
      // through once the page is marked.
      await page.evaluate(() => {
        document.addEventListener(
          'click',
          (event) => {
            if ((event.target as Element | null)?.closest('[data-saved-flight-slot] [data-part-message] button')) (window as Window & { __e2eBackOnline?: boolean }).__e2eBackOnline = true;
          },
          { capture: true },
        );
      });
      chunks.backOn = () => page.evaluate(() => (window as Window & { __e2eBackOnline?: boolean }).__e2eBackOnline === true).catch(() => false);
      await slot.getByRole('button', { name: retry }).click();
      await expect(slot.locator('#saved-flight-title')).toBeVisible({ timeout: 20_000 });
      await expect(slot).toContainText('MH 2626');
      await expect(page.getByRole('main').getByText(broken)).toHaveCount(0);
    });

    test(`My journey keeps its content, and its clear control arrives when the connection returns (${lang})`, async ({ page, context }) => {
      const chunks = await failLazyChunks(page, `/${lang}/journey`);
      await page.goto(`/${lang}/journey`, { waitUntil: 'load' });
      const main = page.getByRole('main');
      await expect(main.getByRole('link', { name: lang === 'en' ? 'MH 2626 to Singapore' : 'MH 2626 ke Singapura' }).first()).toBeVisible({ timeout: 20_000 });
      await expect(main.getByRole('button', { name: retry })).toBeVisible({ timeout: 20_000 });
      expect(chunks.failed).toBeGreaterThan(0);
      await expect(main.getByText(broken)).toHaveCount(0);
      // Back online (the browser says so): the control is fetched again by itself.
      chunks.failing = false;
      await context.setOffline(true);
      await context.setOffline(false);
      const clear = main.getByRole('button', { name: lang === 'en' ? 'Clear my journey' : 'Kosongkan perjalanan saya' });
      await expect(main.getByRole('button', { name: retry })).toHaveCount(0, { timeout: 20_000 });
      // The real control (it opens a confirmation), not the placeholder shown while it loads.
      await expect(clear).toHaveAttribute('aria-haspopup', 'dialog', { timeout: 20_000 });
      await clear.click();
      await expect(page.getByRole('alertdialog').or(page.getByRole('dialog'))).toBeVisible();
    });
  }

  test('the "You are offline" notice does not wait for the runtime script', async ({ page, context }) => {
    await failLazyChunks(page, '/en');
    await page.goto('/en', { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    await context.setOffline(true);
    await expect(page.getByRole('status').filter({ hasText: /You are offline/ })).toBeVisible();
    await context.setOffline(false);
    await expect(page.getByRole('status').filter({ hasText: 'Back online' })).toBeVisible();
  });
});

test.describe('item 2: a link to a part of the same page moves focus there', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    await ownClientAddress(page, testInfo);
  });

  // Round 15 (spec 3.7 block 6; PG-T10): the flight page's "My needs" link and its section became one
  // closed "Personalise these steps" disclosure in the page's own flow (My needs itself lives on My
  // journey). There is no same-page link to follow any more: the disclosure opens from the keyboard
  // and the next Tab goes into the needs control.
  test('"Personalise these steps" on the flight page opens from the keyboard, and Tab goes into the needs control', async ({ page }) => {
    await page.clock.setFixedTime(MORNING);
    await page.goto('/en/kul/flights/mh2626-20261118-d');
    await expect(page.getByRole('main').locator('[data-needs-link]')).toHaveCount(0);
    const personalise = page.locator('#needs-control[data-personalise]');
    await expect(personalise).not.toHaveAttribute('open', '');
    const summary = personalise.locator('summary');
    await expect(summary).toHaveText('Personalise these steps');
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(personalise).toHaveAttribute('open', '');
    const wheelchair = personalise.getByRole('button', { name: 'Wheelchair' });
    await expect(wheelchair).toBeVisible();
    await page.keyboard.press('Tab');
    await expect.poll(() => page.evaluate(() => document.activeElement?.closest('#needs-control') !== null && document.activeElement?.tagName !== 'SUMMARY')).toBe(true);
  });

  for (const [lang, name, id] of [
    ['en', 'Accessibility statement', 'statement'],
    ['ms', 'Penyata kebolehcapaian', 'statement'],
    ['en', 'Not published yet', 'not-published'],
  ] as const) {
    test(`the accessibility hub's contents: ${name}`, async ({ page }) => {
      await page.goto(`/${lang}/accessibility`);
      await page.getByRole('navigation', { name: lang === 'en' ? 'On this page' : 'Di halaman ini' }).getByRole('link', { name }).click();
      await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe(id);
      await expect(page.locator(`#${id}`)).toBeInViewport();
    });
  }

  test('the statement says so, dated after round six, in both languages', async ({ page }) => {
    await page.goto('/en/accessibility');
    await expect(page.locator('#statement')).toContainText('A link to another part of the same page');
    // Round 13: re-checked and re-dated against the build after round thirteen (intended change).
    await expect(page.locator('#statement')).toContainText('Last reviewed 6 December 2026');
    await page.goto('/ms/accessibility');
    await expect(page.locator('#statement')).toContainText('Pautan ke bahagian lain dalam halaman yang sama');
  });
});

test.describe('item 3: hierarchy and density', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    await ownClientAddress(page, testInfo);
    await page.clock.setFixedTime(MORNING);
  });

  // Round 15 (spec 3.3, 4.4; PG-T2, PG-T4): the hub has no flight search and no notices block any more
  // (Find a flight is the Flights tile and picker; notices are the status line and Help). What item 3
  // asked for, the way to flights first and on the first phone screen, is the tile grid: Flights is its
  // first tile, above the departures preview, wholly on the first screen.
  test('the hub puts the Flights tile first, on the first phone screen, with no search or notices block', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/en/kul');
    await expect(page.locator('#airport-search-title')).toHaveCount(0);
    await expect(page.locator('#airport-notices-title')).toHaveCount(0);
    const grid = page.locator('main [data-block="hub-grid"]');
    const first = grid.locator('a').first();
    await expect(first).toHaveAttribute('href', '/en/kul/flights');
    const tile = await first.boundingBox();
    const preview = await page.locator('main [data-block="departures-preview"]').boundingBox();
    expect(tile && preview && tile.y < preview.y).toBe(true);
    expect(tile && tile.y + tile.height).toBeLessThan(844);
  });

  // Round 14 (spec 5.1, D-12; F-T14): the board is one list row per flight, so "five board rows
  // above a 900 px desktop fold" and "one Demo marker in every view of a filtered board" read the
  // round-13 table and moved to `round14-board.spec.ts` ("replacements for round-13 board tests").

  // Round 15 (spec 3.8 Board block 4): the status chips left the board's face for the one Filter
  // button; on a phone it opens a sheet where the chips wrap, so there is no sideways strip whose
  // overflow needs a cue. Every chip is inside the window, none needs a swipe.
  test('on a phone the status filters sit in the Filter sheet and wrap: no sideways strip', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/en/kul/flights');
    await expect(page.getByRole('main').getByRole('group', { name: 'Status' })).toHaveCount(0);
    await page.locator('[data-board-filter]').click();
    const strip = page.getByRole('dialog').getByRole('group', { name: 'Status' });
    const chips = strip.getByRole('button');
    await expect(chips.first()).toBeVisible();
    expect(await chips.count()).toBeGreaterThan(2);
    expect(await strip.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0);
    for (const box of await chips.evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().toJSON() as DOMRect))) {
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(390);
    }
  });

  // Round 15 (spec 3.7 block 7; PG-T10): Fast Track left the next-step summary for its own optional step
  // in the timeline, still a measured hand-off to the booking site.
  test('an international departure offers Fast Track as an optional step, as a measured hand-off', async ({ page }) => {
    await page.goto('/en/kul/flights/mh2626-20261118-d');
    await expect(page.locator('[data-summary-fast-track]')).toHaveCount(0);
    const step = page.locator('[data-step="fast-track"]');
    await expect(step).toBeAttached({ timeout: 20_000 });
    await page.locator('[data-show-all-steps]').click();
    await expect(step).toContainText('Optional');
    await expect(step.locator('a[data-handoff="fast-track-booking"]')).toHaveAttribute('href', /myairportfasttrack\.com/);
  });

  test('on a phone the map brings a chosen route into view, and no route chip covers a label', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/en/kul/map', { waitUntil: 'networkidle' });
    // Choices made before hydration are not kept: choose until the page has the start in its URL.
    // Round 15 (spec 3.8 Terminal map block 6): with no place chosen the directions are one button.
    await expect(async () => {
      const open = page.locator('[data-directions-open]');
      if (await open.isVisible()) await open.click();
      await page.locator('#map-route-from').selectOption('l5-kerb', { timeout: 1000 });
      await expect(page).toHaveURL(/from=l5-kerb/, { timeout: 1000 });
    }).toPass({ timeout: 15_000 });
    await page.locator('#map-route-to').selectOption('g-gates-c');
    const drawing = page.locator('[data-map-disclaimer]').locator('..');
    await expect(drawing).toBeInViewport({ ratio: 0.9 });
    const strip = page.locator('[data-route-connectors]');
    await expect(strip.getByRole('button', { name: 'To Gates' })).toBeVisible();
    // The chip is outside the drawing: nothing floats over a place or its label.
    await expect(page.locator('[data-map-disclaimer] ~ div button.absolute')).toHaveCount(0);
  });

  // Round 15 (spec 1.2 BU-1, 3.8 Transport; PG-T11): every option is one row that opens (`<details>`),
  // closed at both widths: a list closed on the phone is closed on the desktop (no page shows more on
  // desktop). Round 14's phone-only "more" disclosures are gone with the cards.
  test('long pages keep secondary detail behind disclosures, closed on a phone and on a desktop alike', async ({ page }) => {
    for (const [width, height] of [[390, 844], [1440, 900]] as const) {
      await page.setViewportSize({ width, height });
      // The rows are drawn again once the page reads its address (`?to=`, `?by=`): open one after that.
      await page.goto('/en/kul/transport', { waitUntil: 'networkidle' });
      await expect(page.locator('details[data-more-on-phones]')).toHaveCount(0);
      const rows = page.locator('[data-block="transport-options"] details[data-row]');
      expect(await rows.count()).toBeGreaterThan(3);
      expect(await rows.evaluateAll((list) => list.filter((row) => (row as HTMLDetailsElement).open).length), `${width}`).toBe(0);
      const row = page.locator('details#transport-kul-klia-ekspres');
      await row.locator('summary').click();
      await expect(row).toHaveAttribute('open', '');
      await expect(row.locator('a[data-handoff]').first()).toBeVisible();
    }
  });

  for (const width of [390, 1440]) {
    test(`at most 8 type sizes on the home with a saved flight (${width} px)`, async ({ page }) => {
      await withSavedFlight(page);
      await page.setViewportSize({ width, height: width < 800 ? 844 : 900 });
      await page.goto('/en');
      await expect(page.locator('#saved-flight-title')).toBeVisible();
      const sizes = await page.evaluate(() => {
        const main = document.querySelector('main')!;
        const shown = (e: Element) => {
          const b = e.getBoundingClientRect();
          return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== 'hidden';
        };
        return [...new Set([...main.querySelectorAll('*')].filter((e) => shown(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim())).map((e) => getComputedStyle(e).fontSize))];
      });
      expect(sizes.length).toBeLessThanOrEqual(8);
    });
  }
});

test.describe('items 8 and 9: Malay words stay whole, and device text at 200%', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    await ownClientAddress(page, testInfo);
  });

  test('no word of a segmented control is broken at 360 px and 125% text (transit, Malay)', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.addInitScript(() => localStorage.setItem('ma:preferences:v1', JSON.stringify({ theme: 'light', textSize: 125, highContrast: false, reducedMotion: true })));
    await page.goto('/ms/kul/transit');
    const split = await page.evaluate(() => {
      const out: string[] = [];
      for (const label of document.querySelectorAll('main fieldset label')) {
        const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          for (const match of (node.textContent ?? '').matchAll(/[A-Za-z]{4,}/g)) {
            const range = document.createRange();
            range.setStart(node, match.index!);
            range.setEnd(node, match.index! + match[0].length);
            if (new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top))).size > 1) out.push(match[0]);
          }
        }
      }
      return out;
    });
    expect(split).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });

  // Round 14: "a Malay flight page names Pulau Pinang as the board does" read the round-13 link
  // name ("Lihat penerbangan …"); its replacement, "a Malay board row names Pulau Pinang and opens
  // its flight page", is in `round14-board.spec.ts` with the row's new name (spec 5.7).

  for (const [width, height] of [
    [390, 844],
    [1280, 800],
  ] as const) {
    test(`header and bottom bar survive 200% device text (${width} px)`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript(() => {
        localStorage.setItem('ma:airport:v1', JSON.stringify({ airport: 'kul' }));
        document.addEventListener('DOMContentLoaded', () => {
          const style = document.createElement('style');
          style.textContent = 'html{font-size:200%!important}';
          document.head.append(style);
        });
      });
      await page.goto('/ms');
      await expect(page.locator('html')).toHaveAttribute('data-compact-chrome', 'true');
      const result = await page.evaluate(() => {
        const offscreen = [...document.querySelectorAll('header button, header a, [data-mobile-bar] a, [data-mobile-bar] button')]
          .filter((e) => {
            const b = e.getBoundingClientRect();
            return b.width > 0 && getComputedStyle(e).visibility !== 'hidden' && (b.right > innerWidth + 1 || b.left < -1);
          })
          .map((e) => e.textContent?.trim());
        return { overflow: document.documentElement.scrollWidth - innerWidth, offscreen };
      });
      expect(result.overflow).toBeLessThanOrEqual(0);
      expect(result.offscreen).toEqual([]);
    });
  }
});

test.describe('item 10: the night board does not shift on a desktop', () => {
  for (const lang of ['en', 'ms'] as const) {
    test(`CLS 0.01 or less at 1440 px (${lang})`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'measured on the desktop project');
      await ownClientAddress(page, testInfo);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.clock.setFixedTime(NIGHT);
      await page.addInitScript(() => {
        (window as unknown as { __shift: number }).__shift = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!entry.hadRecentInput) (window as unknown as { __shift: number }).__shift += entry.value;
        }).observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(`/${lang}/kul/flights`, { waitUntil: 'networkidle' });
      // Redesign round one (critique item 1), intended change: KLIA's board now carries a red-eye
      // band of long-haul flights (00:00 to 02:30), so at 23:30 it shows rows instead of the empty
      // state. The measurement is the same: the night board, once the feed has answered.
      await expect(page.locator('main .surface-board a[href*="/flights/"]').filter({ visible: true }).first()).toBeVisible();
      await page.waitForTimeout(1000);
      expect(await page.evaluate(() => (window as unknown as { __shift: number }).__shift)).toBeLessThanOrEqual(0.01);
    });
  }
});
