import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { getT } from '../src/lib/i18n';
import { HOME_GRID, SECTION_DISPLAY_ORDER, homeGridModel, nodeLabel, stripSoftHyphens, type NavData } from '../src/lib/nav/site-tree';
import { expectNoAxeViolations } from './support/axe';
import { LANGS, OFFERED, checkPage, contextOptions, failedChecks, localised, measurePage, prepareContext, type Lang, type Width } from './support/round15';

/**
 * Round 15, stream A, steps A6 and A7 (docs/design/round15-spec.md 3.2, 3.20 to 3.23, 3.34; acceptance
 * 8.1, 8.3, 8.6 to 8.9): the home and the utility pages.
 *
 *   PG-T1  the nine Explore tiles on the first phone screen (EN and MS, 88 px each, above the bar with
 *          the demonstration strip shown), labels whole at 320 px, one row above the fold at 1440;
 *          with KLIA chosen the heading stays hidden, offered tiles point into /kul, no tile is added
 *          or removed; Penang chosen keeps the network link for what Penang lacks
 *   PG-T4  the home's blocks in the order of spec 3.2, and none of the round-14 blocks spec 4.2 removes
 *   BU-T1/T2/T3/T4/T7/T11 on the home (budget script), RM-T3 and D-3 (the clip only from 48rem,
 *          never under reduced motion, never on phones), CLS-T1 on the home with KLIA chosen
 *   the hero's one field (departures first, one Demo line, Escape, Enter), the departures preview's
 *   stub (one block, follows the airport), Choose your airport, the credits line, the home without
 *   JavaScript (it replaces access-round6's home "Try again" case: the saved flight left the home)
 *   /search, /concierge, /journey (#my-needs), /offline, the localised and the global 404
 *
 * Runs in the desktop project only: it opens its own 390 and 1440 contexts (contextOptions).
 */

const NAV: NavData = { offered: OFFERED as NavData['offered'], meeting: ['kul', 'pen', 'bki'] };

async function newPage(browser: Browser, width: Width | 320, options: { airport?: string | null; javaScriptEnabled?: boolean; motion?: 'reduce' | 'no-preference' } = {}): Promise<{ context: BrowserContext; page: Page }> {
  const base = contextOptions(width === 320 ? 390 : width);
  const context = await browser.newContext({
    ...base,
    ...(width === 320 ? { viewport: { width: 320, height: 640 } } : {}),
    ...(options.javaScriptEnabled === false ? { javaScriptEnabled: false } : {}),
    ...(options.motion ? { reducedMotion: options.motion } : {}),
  });
  if (options.motion === 'no-preference') {
    // The site's own motion setting off too (prepareContext sets it on).
    await context.addInitScript(() => {
      try {
        localStorage.setItem('ma:preferences:v1', JSON.stringify({ theme: 'light', textSize: 100, highContrast: false, reducedMotion: false }));
      } catch {}
    });
  } else {
    await prepareContext(context, { airport: options.airport ?? null });
  }
  return { context, page: await context.newPage() };
}

const tiles = (page: Page) => page.locator('[data-block="explore"] a.tile');
const hydrated = (page: Page) => expect.poll(() => page.evaluate(() => Boolean((window as Window & { __maHydrated?: boolean }).__maHydrated))).toBe(true);

test.describe('round 15 home and utility pages', () => {
  test.describe.configure({ timeout: 120_000 });
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'opens its own 390 and 1440 contexts');
  });

  /* ---- Home: Explore (PG-T1) ------------------------------------------------------------------ */

  for (const lang of LANGS) {
    test(`PG-T1 ${lang}: nine tiles in display order, 88 px, all above the bar on the first phone screen with the strip shown`, async ({ browser }) => {
      const { context, page } = await newPage(browser, 390);
      await page.goto(localised('/', lang));
      await expect(page.locator('[data-alert-strip]')).toBeVisible();
      await expect(tiles(page)).toHaveCount(9);
      const t = getT(lang);
      const expected = homeGridModel({ t, nav: NAV });
      expect(expected.map((tile) => tile.key)).toEqual(HOME_GRID.map((id) => `node:${id}`));
      // The display order: the seven sections (Transit left out, D-12), then Travel guides and Help.
      expect(expected.filter((tile) => tile.section).map((tile) => tile.section)).toEqual(SECTION_DISPLAY_ORDER.filter((id) => id !== 'transit'));
      const boxes = await tiles(page).evaluateAll((list) => list.map((tile) => ({ text: (tile.textContent ?? '').replace(/­/g, '').trim(), name: tile.getAttribute('aria-label') ?? (tile.textContent ?? '').trim(), height: Math.round(tile.getBoundingClientRect().height), bottom: tile.getBoundingClientRect().bottom })));
      expect(boxes.map((box) => box.text)).toEqual(expected.map((tile) => stripSoftHyphens(tile.label)));
      // AX-T10: the name is the visible label.
      expect(boxes.map((box) => box.name.replace(/­/g, ''))).toEqual(expected.map((tile) => tile.name));
      expect(new Set(boxes.map((box) => box.height))).toEqual(new Set([88]));
      const barTop = await page.locator('[data-mobile-bar]').evaluate((bar) => bar.getBoundingClientRect().top);
      for (const box of boxes) expect(box.bottom, box.text).toBeLessThanOrEqual(barTop);
      // The heading is "Explore", visually hidden, with no "Change" link.
      const heading = page.locator('#home-explore-title');
      await expect(heading).toHaveText(t('siteNav.home.explore'));
      expect(await heading.evaluate((element) => element.getBoundingClientRect().width <= 1)).toBe(true);
      await context.close();
    });
  }

  test('PG-T1: at 320 px no tile label overflows (Malay soft hyphens); at 1440 one row of nine above the fold', async ({ browser }) => {
    for (const lang of LANGS) {
      const { context, page } = await newPage(browser, 320);
      await page.goto(localised('/', lang));
      const cut = await tiles(page).evaluateAll((list) => list.filter((tile) => [tile, ...tile.querySelectorAll('span')].some((element) => element.scrollWidth > element.clientWidth + 1)).map((tile) => tile.textContent));
      expect(cut, `${lang} 320`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      await context.close();
    }
    const { context, page } = await newPage(browser, 1440);
    await page.goto('/en');
    const rows = await tiles(page).evaluateAll((list) => list.map((tile) => tile.getBoundingClientRect()));
    expect(new Set(rows.map((box) => Math.round(box.top))).size).toBe(1);
    for (const box of rows) expect(box.bottom).toBeLessThanOrEqual(900);
    await context.close();
  });

  test('PG-T1, NV-T2: the server HTML carries the network links; KLIA chosen points offered tiles into /kul; Penang keeps the rest national', async ({ browser }) => {
    // Without JavaScript: the pickers, Shops and food straight to the one airport, guides and help.
    const plain = await newPage(browser, 390, { javaScriptEnabled: false });
    await plain.page.goto('/en');
    const network = await tiles(plain.page).evaluateAll((list) => list.map((tile) => tile.getAttribute('href')));
    expect(network).toEqual(['/en/flights', '/en/map', '/en/facilities', '/en/kul/shop-dine', '/en/lounges', '/en/transport', '/en/parking', '/en/guides', '/en/help']);
    await plain.context.close();

    const kul = await newPage(browser, 390, { airport: 'kul' });
    await kul.page.goto('/en');
    await expect.poll(() => tiles(kul.page).evaluateAll((list) => list.map((tile) => tile.getAttribute('href')))).toEqual(['/en/kul/flights', '/en/kul/map', '/en/kul/facilities', '/en/kul/shop-dine', '/en/kul/lounges', '/en/kul/transport', '/en/kul/parking', '/en/guides', '/en/help']);
    await expect(tiles(kul.page)).toHaveCount(9);
    expect(await kul.page.locator('#home-explore-title').evaluate((element) => element.getBoundingClientRect().width <= 1)).toBe(true);
    await expect(kul.page.locator('[data-block="explore"]').getByRole('link', { name: /change/i })).toHaveCount(0);
    await kul.context.close();

    const pen = await newPage(browser, 390, { airport: 'pen' });
    await pen.page.goto('/en');
    await expect.poll(() => tiles(pen.page).evaluateAll((list) => list.map((tile) => tile.getAttribute('href')))).toEqual(['/en/pen/flights', '/en/pen/map', '/en/pen/facilities', '/en/kul/shop-dine', '/en/pen/lounges', '/en/pen/transport', '/en/pen/parking', '/en/guides', '/en/help']);
    await pen.context.close();
  });

  /* ---- Home: blocks (PG-T4) ------------------------------------------------------------------- */

  test('PG-T4: the home is the hero, Explore, the departures preview and Choose your airport, in that order; the round-14 blocks are gone', async ({ browser }) => {
    for (const width of [390, 1440] as const) {
      const { context, page } = await newPage(browser, width);
      await page.goto('/en');
      const blocks = await page.locator('main [data-block]').evaluateAll((list) => list.filter((element) => !element.parentElement?.closest('main [data-block]')).map((element) => element.getAttribute('data-block')));
      // Then the end-of-page credits line (spec 3.1, `CreditsSlot`), the last thing in <main>.
      expect(blocks, `${width}`).toEqual(['hero', 'explore', 'departures-preview', 'airports', 'credits']);
      // BU-6g: one departures preview.
      await expect(page.locator('[data-block="departures-preview"]')).toHaveCount(1);
      const main = page.getByRole('main');
      // Spec 4.2: the mode tabs, the notice band, "Departing now", the journey, concierge and shop sections, Discover Malaysia.
      await expect(main.getByRole('radio')).toHaveCount(0);
      await expect(main.getByRole('list', { name: 'Quick actions' })).toHaveCount(0);
      for (const gone of ['What are you doing today?', 'Departing now', 'Search arrivals instead', 'Discover Malaysia', 'Services at KLIA', 'Your journey, step by step', 'Ask in your own words', 'Shop and dine']) {
        await expect(main.getByText(gone, { exact: false }), gone).toHaveCount(0);
      }
      await expect(page.locator('[data-home-band], [data-saved-flight-slot], aside[aria-labelledby="home-departing-now"]')).toHaveCount(0);
      // One h1 (the task) and one search field besides the header's Search (BU-2b).
      await expect(main.getByRole('heading', { level: 1 })).toHaveText('Check your flight, plan your journey.');
      await expect(main.getByRole('searchbox')).toHaveCount(1);
      await context.close();
    }
  });

  /* ---- Home: budgets (BU-T1 to BU-T4, BU-T7, BU-T11) ----------------------------------------- */

  for (const lang of LANGS) {
    test(`budgets on /${lang}: height, first-screen choices and groups, one field, chrome, repetition, media`, async ({ browser }) => {
      const ids = ['BU-1', 'BU-1d', 'BU-1f', 'BU-1r', 'BU-2', 'BU-2a', 'BU-2b', 'BU-5', 'BU-5s', 'BU-6e', 'BU-6g', 'BU-7a', 'BU-7b'];
      for (const width of [390, 1440] as const) {
        for (const airport of [null, 'kul'] as const) {
          if (lang === 'ms' && airport) continue;
          const context = await browser.newContext(contextOptions(width));
          await prepareContext(context, { airport });
          const page = await context.newPage();
          const measurement = await measurePage(page, { path: localised('/', lang), width, airport });
          expect.soft(failedChecks(checkPage(measurement), ids), `/${lang} @${width}${airport ? ' KLIA chosen' : ''}`).toEqual([]);
          await context.close();
        }
      }
    });
  }

  /* ---- Home: the hero's media (D-3, BU-T11, RM-T3) -------------------------------------------- */

  test('D-3, BU-T11, RM-T3: the clip and its Pause only from 48rem with motion allowed; phones and reduced motion keep the still', async ({ browser }) => {
    const cases: { width: Width; motion: 'reduce' | 'no-preference'; videos: number }[] = [
      { width: 1440, motion: 'no-preference', videos: 1 },
      { width: 390, motion: 'no-preference', videos: 0 },
      { width: 1440, motion: 'reduce', videos: 0 },
    ];
    for (const { width, motion, videos } of cases) {
      const { context, page } = await newPage(browser, width, { motion });
      await page.goto('/en', { waitUntil: 'load' });
      await hydrated(page);
      await expect.poll(() => page.locator('video').count(), `${width} ${motion}`).toBe(videos);
      await expect(page.locator('[data-hero-toggle]'), `${width} ${motion}`).toHaveCount(videos);
      // The poster is the picture in every case (the page's LCP, preloaded).
      await expect(page.locator('[data-home-poster] img')).toHaveCount(1);
      if (videos) {
        // The hero's first control, top right.
        const first = await page.locator('[data-block="hero"]').evaluate((hero) => hero.querySelector('a[href], button, input')?.hasAttribute('data-hero-toggle') ?? false);
        expect(first).toBe(true);
        await expect(page.locator('[data-hero-toggle]')).toHaveAccessibleName('Pause the background video');
      }
      await context.close();
    }
    // The static HTML never holds a <video> (a phone would count one).
    const html = await (await browser.newContext()).request.get('/en');
    expect(await html.text()).not.toContain('<video');
  });

  /* ---- Home: the one field --------------------------------------------------------------------- */

  test('the hero field: departures first under one Demo line, Escape closes, Enter opens the search page; no JavaScript submits to /search', async ({ browser }) => {
    const { context, page } = await newPage(browser, 1440);
    await page.goto('/en');
    await hydrated(page);
    const field = page.locator('[data-block="hero"]').getByRole('searchbox', { name: 'Find a flight' });
    await field.fill('Penang');
    const panel = page.locator('[data-home-field] [role="region"]');
    await expect(panel).toBeVisible();
    await expect(panel.locator('[data-demo-banner]')).toHaveCount(1);
    await expect(panel.locator('[data-tag]')).toHaveCount(1);
    const groups = panel.locator('ul[aria-label]');
    await expect(groups.first()).toHaveAttribute('aria-label', 'Departures');
    if ((await groups.count()) > 1) await expect(groups.nth(1)).toHaveAttribute('aria-label', 'Arrivals');
    await expect(panel.getByRole('link', { name: /All results for/ })).toHaveAttribute('href', '/en/search?q=Penang');
    // Escape closes the panel and keeps the text; a second Escape clears it.
    await field.press('Escape');
    await expect(panel).toBeHidden();
    await expect(field).toHaveValue('Penang');
    await field.press('Escape');
    await expect(field).toHaveValue('');
    // Enter with words opens the search page for them.
    await field.fill('Langkawi');
    await field.press('Enter');
    await expect(page).toHaveURL(/\/en\/search\?q=Langkawi$/);
    await context.close();

    const plain = await newPage(browser, 390, { javaScriptEnabled: false });
    await plain.page.goto('/en');
    await plain.page.locator('[data-block="hero"] input[name="q"]').fill('Kuching');
    await plain.page.locator('[data-block="hero"] button[type="submit"]').click();
    await expect(plain.page).toHaveURL(/\/en\/search\?q=Kuching$/);
    await plain.context.close();
  });

  /* ---- Home: departures, airports, credits ---------------------------------------------------- */

  test('the departures preview names its airport and follows the chosen one; Choose your airport has six equal tiles and All 39 airports; the credits line', async ({ browser }) => {
    const { context, page } = await newPage(browser, 1440);
    await page.goto('/en');
    const preview = page.locator('[data-block="departures-preview"]');
    await expect(preview.getByRole('heading', { level: 2 })).toHaveText('Departures at KLIA');
    await expect(preview.locator('[data-demo-banner]')).toHaveCount(1);
    await expect(preview.getByRole('link', { name: 'All KLIA departures' })).toHaveAttribute('href', '/en/kul/flights');
    await expect(preview.locator('ol > li')).toHaveCount(5, { timeout: 15_000 });
    const airports = page.locator('[data-block="airports"]');
    await expect(airports.getByRole('heading', { level: 2 })).toHaveText('Choose your airport.');
    const links = airports.locator('ul a');
    expect(await links.evaluateAll((list) => list.map((link) => link.getAttribute('href')))).toEqual(['/en/kul', '/en/pen', '/en/bki', '/en/kch', '/en/lgk', '/en/szb']);
    const sizes = await links.evaluateAll((list) => list.map((link) => `${Math.round(link.getBoundingClientRect().width)}x${Math.round(link.getBoundingClientRect().height)}`));
    expect(new Set(sizes).size).toBe(1);
    const [w, h] = sizes[0].split('x').map(Number);
    expect(Math.abs(w / h - 1.5)).toBeLessThan(0.02);
    await expect(airports.getByRole('link', { name: 'All 39 airports' })).toHaveAttribute('href', '/en/airports');
    // HO-8, D-4: more than two credited assets, so one line to the page's group on /credits.
    await expect(page.locator('[data-credits-slot]').getByRole('link')).toHaveAttribute('href', '/en/credits#for-home');
    await context.close();

    const pen = await newPage(browser, 390, { airport: 'pen' });
    await pen.page.goto('/en');
    const penPreview = pen.page.locator('[data-block="departures-preview"]');
    await expect(penPreview.getByRole('heading', { level: 2 })).toHaveText('Departures at Penang');
    await expect(penPreview.getByRole('link', { name: 'All Penang departures' })).toHaveAttribute('href', '/en/pen/flights');
    await pen.context.close();
  });

  test('without JavaScript the home is complete: the h1, the field, nine tiles, the departures heading and six airports', async ({ browser }) => {
    const { context, page } = await newPage(browser, 390, { javaScriptEnabled: false });
    await page.goto('/ms');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Semak penerbangan, rancang perjalanan anda.');
    await expect(main.locator('form[role="search"]')).toHaveAttribute('action', '/ms/search');
    await expect(tiles(page)).toHaveCount(9);
    await expect(main.locator('[data-block="departures-preview"] h2')).toHaveText('Berlepas di KLIA');
    await expect(main.locator('[data-block="airports"] ul a')).toHaveCount(6);
    await context.close();
  });

  test('CLS-T1: the home with KLIA chosen before load shifts at most 0.01 (the tiles, menus and preview swap in place)', async ({ browser }) => {
    for (const width of [390, 1440] as const) {
      const { context, page } = await newPage(browser, width, { airport: 'kul' });
      await page.addInitScript(() => {
        (window as Window & { __cls?: number }).__cls = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!entry.hadRecentInput) (window as Window & { __cls?: number }).__cls! += entry.value;
        }).observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto('/en', { waitUntil: 'load' });
      await expect.poll(() => tiles(page).first().getAttribute('href')).toBe('/en/kul/flights');
      await page.waitForTimeout(1500);
      expect(await page.evaluate(() => (window as Window & { __cls?: number }).__cls ?? 0), `${width}`).toBeLessThanOrEqual(0.01);
      await context.close();
    }
  });

  test('AX-T1: axe on the home at 390 and 1440, and with the field\'s results open', async ({ browser }) => {
    for (const width of [390, 1440] as const) {
      const { context, page } = await newPage(browser, width);
      await page.goto('/en');
      await expectNoAxeViolations(page);
      await hydrated(page);
      await page.locator('[data-block="hero"]').getByRole('searchbox').fill('MH');
      await expect(page.locator('[data-home-field] [role="region"]')).toBeVisible();
      await expectNoAxeViolations(page);
      await context.close();
    }
  });

  /* ---- Utility pages (A7) ---------------------------------------------------------------------- */

  test('/search: the h1 and the field, the palette\'s six quick links while empty, flights under one Demo tag with the footnote only when listed', async ({ browser }) => {
    const { context, page } = await newPage(browser, 390);
    await page.goto('/en/search');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Search');
    await expect(main.getByRole('navigation', { name: 'Breadcrumb' })).toHaveCount(0);
    const quick = main.locator('[data-block="quick-links"] a');
    await expect(quick).toHaveText(['Ask the concierge', 'Find a flight', 'Terminal map', 'Transport', 'Parking', 'Travel notices']);
    expect(await quick.evaluateAll((list) => list.map((link) => link.getAttribute('href')))).toEqual(['/en/concierge', '/en/flights', '/en/map', '/en/transport', '/en/parking', '/en/notices']);
    await page.goto('/en/search?q=MH');
    await expect(main.locator('#search-flights')).toBeVisible({ timeout: 15_000 });
    await expect(main.locator('#search-flights [data-tag]')).toHaveCount(1);
    await expect(main.locator('[data-flights-footnote]')).toHaveText('Flights are demonstration data');
    await expect(main.locator('[data-block="quick-links"]')).toHaveCount(0);
    await page.goto('/en/search?q=prayer');
    await expect(main.getByRole('status')).toContainText('Results for', { timeout: 15_000 });
    await expect(main.locator('[data-flights-footnote]')).toHaveCount(0);
    await context.close();
  });

  test('/concierge: four suggestions and More questions (closed), How answers are put together (closed, with the labels link), one contact row; no legend or contacts card', async ({ browser }) => {
    const { context, page } = await newPage(browser, 1440);
    await page.goto('/en/concierge');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Ask the concierge');
    const examples = main.locator('[data-concierge-examples]');
    await expect(examples.locator('> ul > li')).toHaveCount(4, { timeout: 15_000 });
    const more = examples.locator('details');
    await expect(more).not.toHaveAttribute('open', '');
    await expect(more.locator('li')).toHaveCount(7);
    const how = main.locator('[data-block="how-answers"]');
    await expect(how).not.toHaveAttribute('open', '');
    await expect(how.locator('a[href="/en/about-this-prototype#labels"]')).toHaveCount(1);
    await expect(how.locator('a[href="/en/privacy"]')).toHaveCount(1);
    // V2-03 (L-1): the one contact row is the last row inside "How answers are put together"; the
    // opt-in to AI wording sits there too (lead amendment L-2).
    await expect(how.locator('[data-concierge-contact] a')).toHaveAttribute('href', '/en/help/contact');
    await expect(how.locator('[data-concierge-opt-in] button')).toHaveCount(1);
    await expect(main.locator('aside')).toHaveCount(0);
    await expect(main.getByRole('heading', { name: 'How sure we are' })).toHaveCount(0);
    await expect(main.getByRole('heading', { name: 'Speak to Malaysia Airports' })).toHaveCount(0);
    await expect(main.getByRole('heading', { name: 'Your privacy' })).toHaveCount(0);
    await expectNoAxeViolations(page);
    await context.close();
  });

  test('/journey: Find a flight, Saved flights, Where I parked, My needs at #my-needs, Saved places, then "Saved on this device only."', async ({ browser }) => {
    const { context, page } = await newPage(browser, 390);
    await page.goto('/en/journey#my-needs');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('My journey');
    const order = await main.locator('h2').evaluateAll((list) => list.map((heading) => (heading.textContent ?? '').trim()));
    expect(order.slice(0, 5)).toEqual(['Find a flight', 'Saved flights', 'Where I parked', 'My needs', 'Saved places']);
    const needs = page.locator('#my-needs');
    await expect(needs).toBeVisible();
    await expect(needs.getByRole('heading', { level: 2 })).toHaveText('My needs');
    await expect(needs.getByRole('button', { name: 'Wheelchair' })).toBeVisible();
    await expect(main.getByText('Saved on this device only.', { exact: true })).toBeVisible();
    await expect(main.getByRole('searchbox')).toHaveCount(1);
    await expectNoAxeViolations(page);
    await context.close();
  });

  test('/offline: the h1 and one line, the connection state, one merged list, four rows; linked from the footer', async ({ browser }) => {
    const { context, page } = await newPage(browser, 1440);
    await page.goto('/en/offline');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Offline access');
    await expect(main.locator('[data-block="works"] h2')).toHaveText(['Works without a connection', 'Needs a connection']);
    const rows = main.locator('[data-block="prepare"] a');
    expect(await rows.evaluateAll((list) => list.map((link) => link.getAttribute('href')))).toEqual(['/en/journey', '/en/airports', '/en/guides', '/en/help']);
    await expect(rows).toHaveText(['Your journey', 'Your airport', 'Travel guides', 'Help']);
    await expect(page.locator('[data-footer-directory="columns"] a[href="/en/offline"]')).toHaveCount(1);
    await expectNoAxeViolations(page);
    await context.close();
  });

  test('PG-33: the localised 404 keeps its message and gains the search field and the nine tiles; the global 404 has the banner and the legal paragraph', async ({ browser, request }) => {
    for (const lang of LANGS) {
      const response = await request.get(`/${lang}/no-such-page`);
      expect(response.status()).toBe(404);
      const { context, page } = await newPage(browser, 390);
      await page.goto(`/${lang}/no-such-page`);
      const t = getT(lang);
      await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(t('errors.notFoundTitle'));
      await expect(page.getByRole('main').locator('form[role="search"]')).toHaveAttribute('action', `/${lang}/search`);
      await expect(tiles(page)).toHaveCount(9);
      await expectNoAxeViolations(page);
      await context.close();
    }
    const response = await request.get('/no-such-file.txt');
    expect(response.status()).toBe(404);
    const html = await response.text();
    const en = getT('en');
    const ms = getT('ms');
    for (const text of [en('shell.prototypeMarker'), ms('shell.prototypeMarker')]) expect(html).toContain(text);
    const legal = html.slice(html.indexOf('data-legal'));
    expect(legal).toContain(en('footer.trademark'));
    expect(legal).toContain(ms('footer.trademark'));
    // The nine tiles in English, network links.
    for (const tile of homeGridModel({ t: en, nav: NAV })) expect(html).toContain(`href="/en${tile.href}"`);
    expect(nodeLabel('airports', en)).toBe('All 39 airports');
  });
});

export type { Lang };

/**
 * Round 15 verify, stream A's findings (docs/qa/fixes/round15-verify.md, FX-AC): no first-screen
 * spacers (lead amendment L-1; V2-01, V2-02, V5-02) and Offline access capped (V5-07).
 */
test.describe('round 15 verify: no first-screen spacers, Offline access (FX-AC)', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'opens its own 390 and 1440 contexts');
  });

  test('V2-02: on the phone the departures follow the tiles at the normal 40 px block gap', async ({ browser }) => {
    for (const lang of LANGS) {
      for (const airport of [null, 'kul'] as const) {
        const { context, page } = await newPage(browser, 390, { airport });
        await page.goto(localised('/', lang));
        const gap = await page.evaluate(() => {
          const grid = document.querySelector('[data-block="explore"]')!.getBoundingClientRect();
          const departures = document.querySelector('[data-block="departures-preview"]')!.getBoundingClientRect();
          return Math.round(departures.top - grid.bottom);
        });
        expect(gap, `${lang} ${airport ?? 'nothing chosen'}`).toBe(40);
        await context.close();
      }
    }
  });

  test('V2-01, V5-02: no box of <main> keeps a viewport-sized minimum height; short pages end at the normal gap above the footer', async ({ browser }) => {
    for (const width of [390, 1440] as const) {
      const { context, page } = await newPage(browser, width);
      for (const path of ['/search', '/concierge', '/help', '/corporate', '/does-not-exist']) {
        const measured = await measurePage(page, { path: localised(path, 'en'), width });
        expect(measured.viewportMinHeights, `${path} at ${width}`).toEqual([]);
        expect(measured.blankBeforeFooter ?? 0, `${path} at ${width}: blank band above the footer`).toBeLessThanOrEqual(128);
      }
      await context.close();
    }
  });

  test('V5-07: Offline access shows the two newest saved pages; the rest wait in one closed row, and the page stays within 2,300 px', async ({ browser }) => {
    const { context, page } = await newPage(browser, 390);
    await page.goto('/en/offline');
    const worker = await page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) return false;
      const registration = await Promise.race([navigator.serviceWorker.ready, new Promise((resolve) => setTimeout(() => resolve(null), 10_000))]);
      return Boolean(registration);
    });
    test.skip(!worker, 'no service worker in this browser');
    for (const path of ['/en', '/en/help', '/en/guides', '/en/kul', '/en/kul/transport', '/en/kul/parking', '/en/notices', '/en/corporate', '/en/search', '/en/journey', '/en/privacy', '/en/terms']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle').catch(() => {});
    }
    await page.goto('/en/offline');
    const shown = page.locator('[data-saved-pages] > li');
    await expect.poll(() => shown.count(), { timeout: 20_000 }).toBe(2);
    const more = page.locator('[data-saved-pages-more]');
    await expect(more).toHaveCount(1);
    await expect(more).not.toHaveAttribute('open', '');
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(height).toBeLessThanOrEqual(2300);
    await context.close();
  });
});
