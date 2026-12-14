import { expect, test, type Locator, type Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
import { AIRPORT_SLUGS, BOARD_AIRPORTS, SAMPLE_FLIGHT, SAMPLE_OUTLET } from './support/round15';

/**
 * Round 15, stream B, steps B1 and B3 (docs/design/round15-spec.md 2.4, 2.5, 3.3 to 3.5, 8.2, 8.3):
 * the airport local nav and its Sections panel on every page under an airport, and the three hub
 * templates.
 *
 * - LN-T1: one local nav on every airport page (3 items at 1440, 2 at 390), the name to the hub, no
 *   code chip, round 14's band and tab strip gone, no Sections button where nothing is offered.
 * - LN-T2: the Sections panel lists exactly the hub's tiles and Meeting row, plus Overview and Change
 *   airport; no terminal switch, no notices tile, no "Not at" line; the current page marked; at most
 *   12 choices; keyboard (focus in, Escape out and back), modal on phones, a flyout on desktop.
 * - LN-T3: on an airport page the header scrolls away above the sticky local nav and returns on an
 *   upward scroll (the corporate half is stream C's, C2).
 * - LN-T4 (airport part): a directory letter group and an anchor on a hub land below the sticky stack.
 * - LN-T6: no tile or Sections entry leads to a page the airport does not offer; not-offered pages are
 *   `noindex` and out of the sitemap; each hub with missing sections names them once, plain text, one
 *   link to the gaps list.
 * - PG-T2: every hub (39, both languages): its tiles are the offered sections in display order, the
 *   Meeting row exactly at KUL, PEN, BKI, all of them on the first screen at 390 (a status line too)
 *   and 1440; directory-only hubs have no grid and no empty section.
 * - PG-T4 (hubs): the blocks in the order of spec 3.3; Good to know at most 3 rows with one tag each,
 *   tiles with none (HO-T3); one departures preview with one Demo label, on hubs only (BU-6g).
 * - CLS-T2 and RM-T1 for the Sections panel; LG-T3 for the hub's tiles and the local nav.
 *
 * The offered lists are spec 2.5's (`offeredSections`, LN-T5 proves them in a unit test), as the
 * budget script encodes them. Run against a production build, both projects.
 */

const OFFERED: Record<string, readonly string[]> = {
  kul: ['flights', 'map', 'facilities', 'shop-dine', 'lounges', 'transit', 'transport', 'parking'],
  pen: ['flights', 'map', 'facilities', 'lounges', 'transport', 'parking'],
  bki: ['flights', 'facilities', 'lounges', 'transit', 'transport', 'parking'],
  kch: ['flights', 'transit'],
};
const offered = (slug: string): readonly string[] => OFFERED[slug] ?? (BOARD_AIRPORTS.includes(slug) ? ['flights'] : []);
const MEETING = ['kul', 'pen', 'bki'];
const SECTIONS = ['flights', 'map', 'facilities', 'shop-dine', 'lounges', 'transit', 'transport', 'parking'];

/** Every page under an airport the spec lists (8.2 LN-T1 "sample: every listed airport page"). */
const AIRPORT_PAGES = [
  '/en/kul',
  '/ms/kul',
  '/en/pen',
  '/en/bki',
  '/en/kch',
  '/en/pkg',
  '/en/kul/flights',
  `/en${SAMPLE_FLIGHT}`,
  '/en/kul/map',
  '/en/pen/map',
  '/en/kul/facilities',
  '/en/kul/transport',
  '/en/pen/transport',
  '/en/kul/parking',
  '/en/kul/shop-dine',
  '/ms/kul/shop-dine',
  `/en${SAMPLE_OUTLET}`,
  '/en/kul/lounges',
  '/en/kul/transit',
  '/en/bki/transit',
  '/en/kch/transit',
  '/en/pen/transit',
  '/en/pen/shop-dine',
  '/en/pkg/map',
];

async function settle(page: Page) {
  await page.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
}

/** The interactive items of the local nav a visitor can see (its closed panel's links are hidden). */
function navItems(page: Page): Locator {
  return page.locator('[data-local-nav] :is(a[href], button)').filter({ visible: true });
}

/** A path without its locale. */
const unlocalised = (href: string | null) => (href ?? '').replace(/^\/(en|ms)(?=\/|$)/, '') || '/';

const isDesktop = (name: string) => name === 'desktop';

/** Animations and transitions running on the local nav, its Sections panel or anything inside them. */
function panelAnimations(page: Page) {
  return page.evaluate(() =>
    document
      .getAnimations()
      .filter((animation) => {
        const target = (animation.effect as KeyframeEffect | null)?.target;
        return target instanceof Element && Boolean(target.closest('[data-local-nav]'));
      })
      .map((animation) => (animation as CSSTransition).transitionProperty ?? (animation as CSSAnimation).animationName ?? 'animation'),
  );
}

test.describe('LN-T1: one local nav on every airport page', () => {
  for (const path of AIRPORT_PAGES) {
    test(`${path}`, async ({ page }, info) => {
      const response = await page.goto(path);
      expect(response?.status(), 'the page answers').toBeLessThan(400);
      await settle(page);
      const nav = page.locator('[data-local-nav]');
      await expect(nav).toHaveCount(1);
      await expect(nav).toBeVisible();
      const slug = unlocalised(new URL(page.url()).pathname).split('/')[1];
      // The name links to the hub; no code chip (the IATA code is not a separate item in the bar).
      const name = nav.locator('a[href]').first();
      expect(unlocalised(await name.getAttribute('href'))).toBe(`/${slug}`);
      expect((await nav.innerText()).split(/\s+/)).not.toContain(slug.toUpperCase());
      // Round 14's band and tab strip are gone.
      await expect(page.locator('[data-airport-chrome], [data-airport-tabs]')).toHaveCount(0);
      const hasSections = offered(slug).length > 0;
      await expect(nav.locator('button[aria-expanded]')).toHaveCount(hasSections ? 1 : 0);
      const expected = !hasSections ? 1 : isDesktop(info.project.name) ? 3 : 2;
      await expect(navItems(page)).toHaveCount(expected);
      // 48 px on phones, 52 px from 48rem (BU-5), sticky.
      const box = await nav.boundingBox();
      expect(Math.round(box!.height)).toBe(isDesktop(info.project.name) ? 52 : 48);
      expect(await nav.evaluate((element) => getComputedStyle(element).position)).toBe('sticky');
      await expect(page.locator('html')).toHaveAttribute('data-page', /airport|directory/);
    });
  }

  test('the name is the current page on the hub; the Flights pill is filled on the board (desktop)', async ({ page }, info) => {
    test.skip(!isDesktop(info.project.name), 'the pill is a desktop item');
    await page.goto('/en/kul');
    const name = page.locator('[data-local-nav] a[href="/en/kul"]').filter({ visible: true });
    await expect(name).toHaveAttribute('aria-current', 'page');
    await page.goto('/en/kul/flights');
    const pill = page.locator('[data-local-nav] a[href="/en/kul/flights"]').filter({ visible: true });
    await expect(pill).toHaveAttribute('aria-current', 'page');
    await expect(name).not.toHaveAttribute('aria-current', /.*/);
  });

  test('the terminal follows the name as plain text when the URL sets one', async ({ page }) => {
    await page.goto('/en/kul/flights?t=T1');
    await settle(page);
    const terminal = page.locator('[data-local-nav-terminal]');
    await expect(terminal).toHaveText(/T1/);
    await expect(terminal.locator('a, button')).toHaveCount(0);
  });
});

/** The hub grid's links and its Meeting row, in order. */
async function hubLinks(page: Page): Promise<string[]> {
  const grid = page.locator('[data-block="hub-grid"]');
  return (await grid.locator('a[href]').evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))).map(unlocalised);
}

async function openSections(page: Page) {
  const button = page.locator('[data-local-nav] button[aria-expanded]');
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  const panel = page.locator('[data-sections-panel]');
  await expect(panel).toBeVisible();
  return { button, panel };
}

test.describe('LN-T2: the Sections panel', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const slug of ['kul', 'pen', 'bki', 'kch']) {
    test(`${slug}: lists exactly the hub's tiles and Meeting row, plus Overview and Change airport`, async ({ page }) => {
      await page.goto(`/en/${slug}`);
      await settle(page);
      const grid = await hubLinks(page);
      expect(grid.slice(0, offered(slug).length)).toEqual(offered(slug).map((section) => `/${slug}/${section}`));
      const { panel } = await openSections(page);
      const links = (await panel.locator('a[href]').evaluateAll((items) => items.map((item) => item.getAttribute('href') ?? ''))).map(unlocalised);
      // Overview first, the hub's grid and Meeting row link for link, then Change airport.
      expect(links[0]).toBe(`/${slug}`);
      expect(links.slice(1, -1)).toEqual(grid.filter((href) => !href.startsWith('/about-this-prototype')));
      expect(links.at(-1)).toBe('/airports');
      expect(links.length, 'BU-4: at most 12 choices').toBeLessThanOrEqual(12);
      if (slug === 'kul') expect(links.length, 'KLIA: 11').toBe(11);
      expect(links.some((href) => href.endsWith('/meeting'))).toBe(MEETING.includes(slug));
      // No terminal switch, no Travel notices tile, no "Not at X yet" line.
      await expect(panel.locator('a[href*="?t="], a[href*="/notices"]')).toHaveCount(0);
      expect(await panel.innerText()).not.toMatch(/Not at|Not in this prototype/);
      // Tiles state no facts: no tag inside the panel.
      await expect(panel.locator('[data-tag]')).toHaveCount(0);
    });
  }

  test('the current page is marked; the same list on a section page and on a flight detail page', async ({ page }) => {
    await page.goto('/en/kul/transport');
    await settle(page);
    let { panel } = await openSections(page);
    await expect(panel.locator('a[aria-current="page"]')).toHaveCount(1);
    await expect(panel.locator('a[aria-current="page"]')).toHaveAttribute('href', '/en/kul/transport');
    await page.goto(`/en${SAMPLE_FLIGHT}`);
    await settle(page);
    ({ panel } = await openSections(page));
    expect(await panel.locator('[data-section]').count()).toBe(8);
  });

  test('keyboard: focus moves in, Escape closes and returns focus to Sections; a link closes it', async ({ page }) => {
    await page.goto('/en/kul');
    await settle(page);
    const button = page.locator('[data-local-nav] button[aria-expanded]');
    await button.focus();
    await page.keyboard.press('Enter');
    const panel = page.locator('[data-sections-panel]');
    await expect(panel).toBeVisible();
    await expect(panel.locator('a[href]').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press(' ');
    await expect(panel).toBeVisible();
    await panel.locator('[data-section="transport"]').click();
    await page.waitForURL('**/en/kul/transport');
    await expect(page.locator('[data-sections-panel]').filter({ visible: true })).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('phones: a modal sheet (the rest of the page inert); desktop: a flyout without a focus trap', async ({ page }, info) => {
    await page.goto('/en/kul');
    await settle(page);
    const { panel, button } = await openSections(page);
    if (isDesktop(info.project.name)) {
      await expect(panel).not.toHaveAttribute('aria-modal', /.*/);
      expect(await page.evaluate(() => document.querySelectorAll('[inert]').length)).toBe(0);
      // Tab past the last link leaves the panel and closes it.
      await panel.locator('a[href]').last().focus();
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await expect(panel).toBeHidden();
      // A click outside closes it too.
      await openSections(page);
      await page.mouse.click(700, 20);
      await expect(panel).toBeHidden();
    } else {
      await expect(panel).toHaveAttribute('aria-modal', 'true');
      expect(await page.locator('[data-site-header]').evaluate((element) => Boolean(element.closest('[inert]')))).toBe(true);
      expect(await page.locator('[data-mobile-bar]').evaluate((element) => Boolean(element.closest('[inert]')))).toBe(true);
      expect(await page.locator('[data-local-nav]').evaluate((element) => Boolean(element.closest('[inert]')))).toBe(false);
      // The dim closes it and the page comes back.
      await page.mouse.click(195, 800);
      await expect(panel).toBeHidden();
      expect(await page.evaluate(() => document.querySelectorAll('[inert]').length)).toBe(0);
      await expect(button).toBeFocused();
    }
  });

  test('opening and closing moves nothing on the page and runs no animation under reduced motion (CLS-T2, RM-T1)', async ({ page }) => {
    await page.goto('/en/kul');
    await settle(page);
    await page.evaluate(() => {
      (window as unknown as { shifts: number }).shifts = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!entry.hadRecentInput) (window as unknown as { shifts: number }).shifts += entry.value;
      }).observe({ type: 'layout-shift', buffered: false });
    });
    const before = await page.locator('h1').boundingBox();
    const { button, panel } = await openSections(page);
    expect(await panelAnimations(page)).toEqual([]);
    expect(await page.locator('h1').boundingBox()).toEqual(before);
    await button.click();
    await expect(panel).toBeHidden();
    expect(await panelAnimations(page)).toEqual([]);
    expect(await page.locator('h1').boundingBox()).toEqual(before);
    expect(await page.evaluate(() => (window as unknown as { shifts: number }).shifts)).toBe(0);
  });

  // Round 15 verify (L-9, V2-12): the hub clock's placeholder ("UTC+8") was wider than the time that
  // replaced it, so " airport time" moved at load, at 390 and at 1440 (and failed the test above under
  // load). The slot now keeps the time's width: nothing in the hub's title block moves while it loads,
  // even at 6x CPU. (The header's "Choose airport" → "Change" is stream A's half of L-9.)
  test('the hub clock moves nothing at load (L-9), at 6x CPU', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { titleShifts: { value: number; nodes: string[] }[] };
      w.titleShifts = [];
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean; sources?: { node?: Node | null }[] }[]) {
          if (entry.hadRecentInput) continue;
          const nodes = (entry.sources ?? []).map((source) => source.node).filter((node): node is Node => Boolean(node));
          const inTitle = nodes.filter((node) => (node instanceof Element ? node : node.parentElement)?.closest('[data-block="hub-title"]'));
          if (inTitle.length > 0) w.titleShifts.push({ value: entry.value, nodes: inTitle.map((node) => node.textContent?.trim().slice(0, 40) ?? node.nodeName) });
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    const session = await page.context().newCDPSession(page);
    await session.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    await page.goto('/en/kul');
    await expect(page.locator('[data-block="hub-title"] time')).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(1_500);
    await session.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    expect(await page.evaluate(() => (window as unknown as { titleShifts: unknown[] }).titleShifts)).toEqual([]);
  });

  // Round 15 verify (lead decision L-8; polish2-round10:42): without JavaScript the local nav is in
  // the page (it was an empty frame: the layout's Suspense boundary was outlined), and Sections is a
  // link to the hub's sections grid in place of the button, which cannot open its panel.
  test('without JavaScript: the local nav names the airport and Sections links to the hub’s sections grid', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    for (const lang of ['en', 'ms'] as const) {
      await page.goto(`/${lang}/kul/transport`);
      const nav = page.locator('[data-local-nav]');
      await expect(nav.locator(`a[href="/${lang}/kul"]`).filter({ visible: true })).toHaveCount(1);
      await expect(nav.locator('button.local-nav-sections')).toBeHidden();
      const fallback = nav.locator('a[data-sections-fallback]');
      await expect(fallback).toBeVisible();
      await expect(fallback).toHaveAttribute('href', `/${lang}/kul#hub-everything`);
      await fallback.click();
      await expect(page).toHaveURL(new RegExp(`/${lang}/kul#hub-everything$`));
      await expect(page.locator('main [data-tile-grid] a[href$="/kul/transport"]')).toBeVisible();
    }
    await context.close();
  });

  test('with JavaScript the Sections button opens its panel and no fallback link shows', async ({ page }) => {
    await page.goto('/en/kul/transport');
    await settle(page);
    await expect(page.locator('[data-local-nav] a[data-sections-fallback]')).toHaveCount(0);
    await expect(page.locator('[data-local-nav] button.local-nav-sections')).toBeVisible();
  });

  test('Pangkor-type airports have no Sections button and no panel', async ({ page }) => {
    await page.goto('/en/pkg');
    await expect(page.locator('[data-local-nav] button')).toHaveCount(0);
    await expect(page.locator('[data-sections-panel]')).toHaveCount(0);
  });
});

test.describe('LN-T3: the header scrolls away above the local nav on an airport page', () => {
  test.use({ reducedMotion: 'reduce' });

  test('600 px down: header out of view, local nav at the top; 100 px up: header back above it', async ({ page }, info) => {
    await page.goto('/en/kul');
    await settle(page);
    await page.mouse.wheel(0, 600);
    await expect(page.locator('html')).toHaveAttribute('data-scroll-chrome', 'hidden');
    await expect.poll(() => page.locator('[data-local-nav]').evaluate((element) => Math.round(element.getBoundingClientRect().top))).toBe(0);
    expect(await page.locator('[data-site-header]').evaluate((element) => element.getBoundingClientRect().bottom)).toBeLessThanOrEqual(0);
    await page.mouse.wheel(0, -100);
    await expect(page.locator('html')).toHaveAttribute('data-scroll-chrome', 'revealed');
    const header = await page.locator('[data-site-header]').evaluate((element) => element.getBoundingClientRect().toJSON());
    expect(Math.round(header.top)).toBe(0);
    await expect.poll(() => page.locator('[data-local-nav]').evaluate((element) => Math.round(element.getBoundingClientRect().top))).toBe(Math.round(header.height));
    if (!isDesktop(info.project.name)) expect(await page.locator('[data-mobile-bar]').evaluate((element) => Math.round(element.getBoundingClientRect().bottom))).toBe(844);
  });
});

test.describe('LN-T4 (airport pages): anchors land below the sticky stack', () => {
  test('a directory letter group and the hub\'s sources land fully below the local nav (and the A to Z bar)', async ({ page }) => {
    await page.goto('/en/kul/shop-dine');
    await settle(page);
    await expect(page.locator('html')).toHaveAttribute('data-page', 'directory');
    const href = await page.locator('[data-az-bar] a[href^="#"]').nth(2).getAttribute('href');
    const letter = href!.slice(1);
    await page.goto(`/en/kul/shop-dine#${letter}`);
    await settle(page);
    const covered = await page.evaluate((id) => {
      const target = document.getElementById(id)!.getBoundingClientRect();
      const bars = [...document.querySelectorAll('[data-site-header], [data-local-nav], [data-az-bar], [data-jump-bar]')]
        .filter((element) => ['sticky', 'fixed'].includes(getComputedStyle(element).position))
        .map((element) => element.getBoundingClientRect())
        .filter((box) => box.bottom > 0 && box.top < 200);
      return Math.max(0, ...bars.map((box) => box.bottom)) - target.top;
    }, letter!);
    expect(covered, 'the target starts below every sticky bar').toBeLessThanOrEqual(0);

    await page.goto('/en/kul#hub-sources');
    await settle(page);
    const top = await page.locator('#hub-sources').evaluate((element) => element.getBoundingClientRect().top);
    const nav = await page.locator('[data-local-nav]').evaluate((element) => element.getBoundingClientRect().bottom);
    expect(top).toBeGreaterThanOrEqual(nav);
  });
});

test.describe('LN-T6: nothing leads to a page the airport does not offer', () => {
  test('hub tiles and Sections entries of every airport are offered sections (or the Meeting page)', async ({ request }) => {
    for (const slug of AIRPORT_SLUGS) {
      const html = await (await request.get(`/en/${slug}`)).text();
      const hrefs = [...html.matchAll(/href="\/en\/([a-z]{3})\/([a-z-]+)(?:[?#"])/g)].filter((match) => match[1] === slug).map((match) => match[2]);
      for (const segment of hrefs) {
        if (!SECTIONS.includes(segment)) {
          expect(['meeting'], `${slug}: /${segment}`).toContain(segment);
          expect(MEETING, `${slug}: meeting link`).toContain(slug);
        } else expect(offered(slug), `${slug}: /${segment}`).toContain(segment);
      }
    }
  });

  test('not-offered pages are noindex and out of the sitemap', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    for (const path of ['/pen/shop-dine', '/pen/transit', '/lgk/transit', '/szb/transit', '/bki/map', '/pkg/map', '/kch/parking']) {
      const html = await (await request.get(`/en${path}`)).text();
      expect(html, `${path} is noindex`).toMatch(/<meta name="robots" content="noindex/);
      expect(sitemap, `${path} is not in the sitemap`).not.toContain(`/en${path}<`);
    }
  });

  test('each hub with missing sections names them once, as plain text with one link to its gaps', async ({ page }) => {
    for (const [slug, words, anchor] of [
      ['pen', 'shops and food, transit', '#gaps-pen'],
      ['bki', 'terminal map, shops and food', '#gaps-bki'],
      ['kch', 'terminal map, facilities, shops and food, lounges, transport, parking', '#gaps'],
    ] as const) {
      await page.goto(`/en/${slug}`);
      const line = page.locator('[data-block="not-yet"]');
      await expect(line).toHaveCount(1);
      await expect(line).toContainText(`Not in this prototype yet: ${words}.`);
      await expect(line.locator('a')).toHaveCount(1);
      expect(await line.locator('a').getAttribute('href')).toMatch(new RegExp(`/about-this-prototype${anchor === '#gaps' ? '#gaps(-kch)?$' : `${anchor}$`}`));
    }
    await page.goto('/en/kul');
    await expect(page.locator('[data-block="not-yet"]')).toHaveCount(0);
  });
});

test.describe('PG-T2: every hub shows its sections on the first screen', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const lang of ['en', 'ms'] as const) {
    test(`all 39 hubs (${lang})`, async ({ page }, info) => {
      test.setTimeout(240_000);
      const desktop = isDesktop(info.project.name);
      for (const slug of AIRPORT_SLUGS) {
        await page.goto(`/${lang}/${slug}`, { waitUntil: 'domcontentloaded' });
        const sections = offered(slug);
        const grid = page.locator('[data-block="hub-grid"]');
        if (sections.length === 0) {
          // Directory only: no tile grid, and no empty <section> in <main> (round 14's Pangkor bug).
          await expect(page.locator('main [data-tile-grid]')).toHaveCount(0);
          const empty = await page.locator('main section').evaluateAll((items) => items.filter((item) => item.textContent?.trim() === '').length);
          expect(empty, `${slug}: empty sections`).toBe(0);
          continue;
        }
        const tiles = (await grid.locator('[data-tile-grid] a').evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))).map(unlocalised);
        expect(tiles, `${slug} tiles`).toEqual(sections.map((section) => `/${slug}/${section}`));
        await expect(grid.locator('[data-meeting-row]'), `${slug} meeting row`).toHaveCount(MEETING.includes(slug) ? 1 : 0);
        // Fully on the first screen (above the phone bar), with room for a status line.
        await page.evaluate(() => {
          const title = document.querySelector('[data-block="hub-title"] h1')?.parentElement;
          if (title && !title.querySelector('[data-hub-status]')) {
            const line = document.createElement('p');
            line.setAttribute('data-test-status', '');
            line.className = 'type-body-sm mt-3';
            line.textContent = 'A status line of about one sentence, as long as the longest notice title.';
            title.append(line);
          }
        });
        const last = grid.locator('[data-meeting-row], [data-tile-grid] li').last();
        const bottom = await last.evaluate((element) => element.getBoundingClientRect().bottom);
        const limit = desktop ? 900 : await page.locator('[data-mobile-bar]').evaluate((element) => element.getBoundingClientRect().top);
        expect(bottom, `${slug}: last tile or row above ${limit}`).toBeLessThanOrEqual(limit);
      }
    });
  }

  test('tiles are equal and two lines at most in Malay at 320, 390 and 1440 px; local nav labels are not cut (LG-T3)', async ({ browser }) => {
    for (const width of [320, 390, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await context.newPage();
      for (const path of ['/ms/kul', '/en/kul', '/ms/bki']) {
        await page.goto(path, { waitUntil: 'domcontentloaded' });
        const report = await page.locator('[data-block="hub-grid"] .tile').evaluateAll((tiles) =>
          tiles.map((tile) => {
            const name = tile.querySelector('.tile-name > span') as HTMLElement;
            const line = parseFloat(getComputedStyle(name).lineHeight);
            return { h: Math.round(tile.getBoundingClientRect().height), lines: Math.round(name.getBoundingClientRect().height / line), cut: tile.scrollWidth > tile.clientWidth + 1 };
          }),
        );
        expect(new Set(report.map((tile) => tile.h)).size, `${path} at ${width}: equal tiles`).toBe(1);
        for (const tile of report) {
          expect(tile.lines, `${path} at ${width}: two lines at most`).toBeLessThanOrEqual(2);
          expect(tile.cut).toBe(false);
        }
        const navCut = await page.locator('[data-local-nav] :is(a, button)').filter({ visible: true }).evaluateAll((items) => items.filter((item) => item.scrollWidth > item.clientWidth + 1).length);
        expect(navCut, `${path} at ${width}: local nav`).toBe(0);
      }
      await context.close();
    }
  });
});

test.describe('PG-T4 and HO-T3: the hub templates', () => {
  test('full hub (KLIA): the blocks in order, Good to know with one tag a row, tiles untagged, one departures preview', async ({ page }) => {
    await page.goto('/en/kul');
    await settle(page);
    const blocks = await page.locator('main [data-block]').evaluateAll((items) => items.map((item) => item.getAttribute('data-block')));
    const order = ['hub-title', 'hub-grid', 'departures-preview', 'good-to-know', 'closers'].map((name) => blocks.indexOf(name));
    expect(order.every((index) => index >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    await expect(page.locator('h1')).toHaveText('Kuala Lumpur International Airport');
    // Good to know: at most 3 rows, each one fact (the link) and exactly one tag.
    const rows = page.locator('[data-block="good-to-know"] li');
    expect(await rows.count()).toBeLessThanOrEqual(3);
    expect(await rows.count()).toBeGreaterThan(0);
    for (const row of await rows.all()) {
      await expect(row.locator('[data-tag]')).toHaveCount(1);
      await expect(row.locator('a[href]')).toHaveCount(1);
    }
    await expect(page.locator('[data-block="good-to-know"] a[href="/en/kul/transport#between-the-terminals"]')).toHaveCount(1);
    // Tiles state no facts.
    await expect(page.locator('[data-tile-grid] [data-tag]')).toHaveCount(0);
    // One departures preview, with one Demo label and its link to the board (BU-6g, HO-2).
    const preview = page.locator('[data-block="departures-preview"]');
    await expect(preview).toHaveCount(1);
    await expect(preview.locator('[data-tag]')).toHaveCount(1);
    await expect(preview.locator('a[href="/en/kul/flights"]')).toHaveCount(1);
    await expect(preview.locator('[data-flight-row]')).toHaveCount(5, { timeout: 15_000 });
    // About and Sources closed; one Sources disclosure with the labels and gaps links (HO-5).
    await expect(page.locator('[data-block="closers"] [data-about]')).not.toHaveAttribute('open', /.*/);
    await expect(page.locator('[data-sources]')).toHaveCount(1);
    await expect(page.locator('[data-sources]')).not.toHaveAttribute('open', /.*/);
    await expect(page.locator('[data-sources] a[href="/en/about-this-prototype#labels"]')).toHaveCount(1);
    await expect(page.locator('[data-sources] a[href="/en/about-this-prototype#gaps-kul"]')).toHaveCount(1);
    // Gone from round 14's hub (section 4.4).
    for (const gone of ['At a glance', 'Services now', 'Explore KLIA', 'What do you need at KLIA', 'Services you can book', 'Notices for KLIA']) {
      await expect(page.getByRole('heading', { name: gone })).toHaveCount(0);
    }
    await expect(page.locator('main input[type="search"], main [role="search"]')).toHaveCount(0);
  });

  // Round 15 verify (V2-05): the hub tagged KLIA's RM 32 "Official" while the Parking page labels the
  // same figure "Estimated" and "(not verified)". One figure, one tag, on every page (HO-3).
  test('KLIA: the Long Term Car Park’s RM 32 carries the same tag on the hub (EN, MS) as on the Parking page', async ({ page }) => {
    const hubRow = async (path: string) => {
      await page.goto(path);
      const row = page.locator('[data-block="good-to-know"] li').filter({ has: page.locator('a[href$="/kul/parking"]') });
      await expect(row).toHaveCount(1);
      return { text: (await row.innerText()).replace(/\s+/g, ' '), tag: (await row.locator('[data-tag]').innerText()).trim() };
    };
    const en = await hubRow('/en/kul');
    expect(en.text).toContain('RM 32');
    expect(en.text).toContain('(not verified)');
    const ms = await hubRow('/ms/kul');
    expect(ms.text).toContain('(belum disahkan)');
    await page.goto('/en/kul/parking');
    // The Parking page heads its figures "The most a stay can cost" with one tag (one per rendering).
    const parkingTag = (await page.locator('[data-parking-answer-r15] h2 + [data-tag], [data-parking-answer-r15] h2 ~ [data-tag]').filter({ visible: true }).first().innerText()).trim();
    expect(parkingTag).toBe('Estimated');
    expect(en.tag).toBe(parkingTag);
    expect(ms.tag).toBe('Anggaran');
  });

  test('Penang: the not-yet line follows the departures (one About this prototype link on the first screen)', async ({ page }) => {
    await page.goto('/en/pen');
    const blocks = await page.locator('main [data-block]').evaluateAll((items) => items.map((item) => item.getAttribute('data-block')));
    expect(blocks.filter((name) => ['hub-grid', 'departures-preview', 'not-yet', 'good-to-know', 'closers'].includes(name!))).toEqual(['hub-grid', 'departures-preview', 'not-yet', 'good-to-know', 'closers']);
  });

  test('short hub (Kuching): tiles, departures, the not-yet line, About; no Good to know', async ({ page }) => {
    await page.goto('/en/kch');
    const blocks = await page.locator('main [data-block]').evaluateAll((items) => items.map((item) => item.getAttribute('data-block')));
    expect(blocks.filter((name) => ['hub-title', 'hub-grid', 'departures-preview', 'not-yet', 'closers'].includes(name!))).toEqual(['hub-title', 'hub-grid', 'departures-preview', 'not-yet', 'closers']);
    await expect(page.locator('[data-block="good-to-know"]')).toHaveCount(0);
    await expect(page.locator('[data-block="hub-grid"] [data-tile-grid] li')).toHaveCount(2);
  });

  // Round 15 verify (V5-14): a one-section hub showed one third-width Flights tile beside two empty
  // cells, right above the departures. One or two tiles fill the row, at 390 and 1440.
  test('short hubs with one or two sections: the tiles fill the row (Langkawi 1, Kuching 2)', async ({ page }) => {
    for (const [path, count] of [
      ['/en/lgk', 1],
      ['/en/kch', 2],
    ] as const) {
      await page.goto(path);
      const grid = page.locator('main [data-tile-grid]');
      const tiles = grid.locator('.tile');
      await expect(tiles).toHaveCount(count);
      const box = (await grid.boundingBox())!;
      const boxes = await tiles.evaluateAll((items) => items.map((item) => item.getBoundingClientRect()).map((rect) => ({ left: rect.left, right: rect.right, top: rect.top })));
      const left = Math.min(...boxes.map((item) => item.left));
      const right = Math.max(...boxes.map((item) => item.right));
      expect(Math.abs(left - box.x), `${path}: tiles start at the grid's edge`).toBeLessThanOrEqual(16);
      expect(Math.abs(right - (box.x + box.width)), `${path}: tiles reach the grid's other edge`).toBeLessThanOrEqual(16);
      expect(new Set(boxes.map((item) => Math.round(item.top))).size, `${path}: one row`).toBe(1);
    }
  });

  test('directory-only hub (Pangkor): the honest sentence, where to check, the full guides, About; nothing else', async ({ page }) => {
    await page.goto('/en/pkg');
    await expect(page.locator('h1')).toHaveText('Pangkor Airport');
    await expect(page.locator('main')).toContainText('This prototype has this airport’s name, code and location only.');
    await expect(page.locator('[data-block="directory-only"] [data-where-to-check] a')).toHaveCount(2);
    const guides = (await page.locator('[data-block="directory-only"] [data-full-guides] a').evaluateAll((links) => links.map((link) => link.getAttribute('href')))).map(unlocalised);
    expect(guides.sort()).toEqual(['/bki', '/kul', '/pen']);
    await expect(page.locator('[data-block="departures-preview"], [data-block="good-to-know"], [data-block="hub-grid"]')).toHaveCount(0);
    await expect(page.locator('main [data-coming-soon]')).toHaveCount(0);
  });

  test('the departures preview is on hubs only, never on a section page (BU-6g)', async ({ page }) => {
    for (const path of ['/en/kul/flights', '/en/kul/transport', '/en/kch/transit']) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('[data-block="departures-preview"]')).toHaveCount(0);
    }
  });

  test('desktop: a full hub sits on its still photograph (no video, no Pause), with its credit line', async ({ page }, info) => {
    test.skip(!isDesktop(info.project.name), 'the photograph is a desktop element');
    await page.goto('/en/kul');
    await settle(page);
    const title = page.locator('[data-block="hub-title"]');
    expect(Math.round((await title.boundingBox())!.height)).toBe(400);
    expect(await title.locator('img').evaluate((image: HTMLImageElement) => image.currentSrc)).toContain('klia-approach');
    await expect(page.locator('main video')).toHaveCount(0);
    await expect(page.locator('main [data-page-credits]')).toContainText('Meandkancil2020 (CC BY-SA 4.0)');
  });

  test('phones: the hub title shows no photograph (its <img> keeps the empty pixel; the desktop source does not match)', async ({ page }, info) => {
    test.skip(isDesktop(info.project.name), 'phone only');
    await page.goto('/en/kul');
    await settle(page);
    const title = page.locator('[data-block="hub-title"]');
    expect(await title.locator('img').evaluate((image: HTMLImageElement) => image.currentSrc)).toMatch(/^data:image\/gif/);
    expect(await title.locator('source').evaluate((source: HTMLSourceElement) => matchMedia(source.media).matches)).toBe(false);
    await expect(title.locator('img')).toBeHidden();
    await expect(page.locator('main [data-page-credits]')).toBeHidden();
  });
});

test.describe('AX-T1 (airport part): axe on the hubs and with the Sections panel open', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const path of ['/en/kul', '/ms/kul', '/en/pen', '/en/bki', '/en/kch', '/en/pkg']) {
    test(`${path}`, async ({ page }) => {
      await page.goto(path);
      await settle(page);
      await expectNoAxeViolations(page);
    });
  }

  test('the Sections panel open on a section page', async ({ page }) => {
    await page.goto('/en/kul/transport');
    await settle(page);
    await openSections(page);
    await expectNoAxeViolations(page, { include: '[data-local-nav]' });
  });

  test('landmarks: the local nav is named "{airport} sections" and is the only nav of that name (AX-T2)', async ({ page }) => {
    await page.goto('/en/kul');
    await expect(page.getByRole('navigation', { name: 'KLIA sections' })).toHaveCount(1);
  });
});

/* ------------------------------------------------------------------------------------------------
 * Round 15, stream B, step B5 (spec 3.11 to 3.13; J1, RT-7): the national pickers, the one
 * coming-soon template and All 39 airports.
 * ---------------------------------------------------------------------------------------------- */

const PICKERS: Record<string, { label: string; airports: readonly string[]; rest: number }> = {
  map: { label: 'Terminal map', airports: ['kul', 'pen'], rest: 37 },
  facilities: { label: 'Facilities', airports: ['kul', 'pen', 'bki'], rest: 36 },
  'shop-dine': { label: 'Shops and food', airports: ['kul'], rest: 38 },
  lounges: { label: 'Lounges', airports: ['kul', 'pen', 'bki'], rest: 36 },
  transit: { label: 'Transit', airports: ['kul', 'bki', 'kch'], rest: 36 },
  transport: { label: 'Transport', airports: ['kul', 'pen', 'bki'], rest: 36 },
  parking: { label: 'Parking', airports: ['kul', 'pen', 'bki'], rest: 36 },
};

test.describe('PG-11: the national pickers', () => {
  for (const [section, expected] of Object.entries(PICKERS)) {
    test(`/en/${section}: h1, "Choose an airport.", the offering airports as equal tiles on the first screen, one sentence for the rest`, async ({ page, request }) => {
      await page.goto(`/en/${section}`);
      await page.waitForLoadState('networkidle');
      const main = page.locator('main');
      await expect(main.locator('h1')).toHaveText(expected.label);
      await expect(main.getByText('Choose an airport.', { exact: true })).toBeVisible();
      const tiles = main.locator('[data-picker] a[data-picker-airport]');
      expect(await tiles.evaluateAll((links) => links.map((link) => link.getAttribute('data-picker-airport')))).toEqual(expected.airports);
      const viewport = page.viewportSize()!;
      const sizes: { width: number; height: number }[] = [];
      for (const tile of await tiles.all()) {
        const box = (await tile.boundingBox())!;
        expect(box.y + box.height, 'tile on the first screen').toBeLessThanOrEqual(viewport.height - (viewport.width < 768 ? 64 : 0));
        await expect(tile.locator('[data-picker-value]')).toHaveText(/\S/);
        await expect(tile.locator('[data-tag]')).toHaveCount(0);
        sizes.push({ width: Math.round(box.width), height: Math.round(box.height) });
      }
      expect(new Set(sizes.map((size) => `${size.width}x${size.height}`)).size, 'equal tiles').toBe(1);
      for (const slug of expected.airports) expect((await request.get(`/en/${slug}/${section}`)).status()).toBe(200);
      await expect(main.locator('[data-picker-rest]')).toHaveText(`Not yet at the other ${expected.rest} airports.`);
      await expect(page.locator('main video, main [aria-label*="Pause"], main img')).toHaveCount(0);
      // A picker offered at one airport (Shops and food) is `noindex, follow`; the others keep the site's default.
      const html = await (await request.get(`/en/${section}`)).text();
      if (section === 'shop-dine') expect(html).toMatch(/<meta name="robots" content="noindex, follow"/);
      else expect(html).not.toMatch(/<meta name="robots" content="noindex, follow"/);
    });
  }

  test('/en/flights: the flight field first, the six main airports as tiles, 15 rows, "No board yet at 18 airports."', async ({ page }) => {
    await page.goto('/en/flights');
    await page.waitForLoadState('networkidle');
    const main = page.locator('main');
    await expect(main.locator('h1')).toHaveText('Flights');
    await expect(main.locator('#flight-search input[type="search"]')).toBeVisible();
    expect(await main.locator('[data-picker] a[data-picker-airport]').evaluateAll((links) => links.map((link) => link.getAttribute('data-picker-airport')))).toEqual(['kul', 'pen', 'bki', 'kch', 'lgk', 'szb']);
    await expect(main.locator('.picker-rows a[data-picker-airport]')).toHaveCount(15);
    // Round 15 verify (lead amendment L-1, BU-2): the 15 rows are one closed disclosure, one choice on
    // the first screen; opening it shows every row.
    const more = main.locator('details[data-block="picker-rows"]');
    await expect(more).not.toHaveAttribute('open', /.*/);
    await expect(main.locator('.picker-rows a[data-picker-airport]').first()).toBeHidden();
    await more.locator('summary').click();
    await expect(main.locator('.picker-rows a[data-picker-airport]').last()).toBeVisible();
    await expect(main.locator('[data-picker-rest]')).toHaveText('No board yet at 18 airports.');
    // The field alone: no scope sentence or example searches before the reader types.
    await expect(main.locator('[data-flight-scope]')).toHaveCount(0);
  });

  // Round 15 verify (V5-17): picker tiles were 128 px tall at 1440 with about 50 px empty under two
  // lines, and the Flights tiles showed only a code. Tiles size to their content (equal per row), and
  // every Flights tile has a value line besides its code.
  test('picker tiles are as tall as their content, and every Flights tile has a value line', async ({ page }) => {
    for (const path of ['/en/transport', '/en/flights', '/en/parking']) {
      await page.goto(path);
      const tiles = page.locator('main [data-picker] a[data-picker-airport]');
      expect(await tiles.count()).toBeGreaterThan(0);
      const blank = await tiles.evaluateAll((links) =>
        links.map((link) => {
          const box = link.getBoundingClientRect();
          const style = getComputedStyle(link);
          const inner = [...link.querySelectorAll('.picker-name, .picker-value')].map((child) => child.getBoundingClientRect());
          const content = Math.max(...inner.map((rect) => rect.bottom)) - Math.min(...inner.map((rect) => rect.top));
          return Math.round(box.height - content - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom));
        }),
      );
      // Equal heights per row can add a line's height to a shorter tile; never a fixed empty band.
      for (const extra of blank) expect(extra, `${path}: empty space inside a tile`).toBeLessThanOrEqual(24);
    }
    await page.goto('/en/flights');
    const values = await page.locator('main [data-picker] [data-picker-value]').allTextContents();
    expect(values).toHaveLength(6);
    for (const value of values) expect(value).toMatch(/^Departures and arrivals · [A-Z]{3}$/);
  });

  // Round 15 verify (L-6): the field is a lazy chunk; its server fallback (a plain search form, what a
  // reader without JavaScript gets) has the field's own box, so nothing moves when the field takes its place.
  test('/flights: the field and its no-JavaScript form are the same size, and the form searches the site', async ({ browser }, info) => {
    const width = info.project.name === 'phone' ? 390 : 1440;
    const box = async (javaScriptEnabled: boolean) => {
      const context = await browser.newContext({ javaScriptEnabled, viewport: { width, height: 900 } });
      const page = await context.newPage();
      await page.goto('/en/flights', { waitUntil: 'load' });
      if (javaScriptEnabled) await page.waitForLoadState('networkidle');
      const field = page.locator('main #flight-search');
      await expect(field.locator('input[type="search"]')).toBeVisible();
      const rect = (await field.boundingBox())!;
      const tile = (await page.locator('main [data-picker] a').first().boundingBox())!;
      if (!javaScriptEnabled) {
        await field.locator('input[type="search"]').fill('MH');
        await field.locator('button[type="submit"]').click();
        await expect(page).toHaveURL(/\/en\/search\?q=MH$/);
      }
      await context.close();
      return { height: Math.round(rect.height), tile: Math.round(tile.y) };
    };
    const live = await box(true);
    const plain = await box(false);
    expect(Math.abs(live.height - plain.height), 'field height with and without JavaScript').toBeLessThanOrEqual(1);
    expect(Math.abs(live.tile - plain.tile), 'the first tile does not move').toBeLessThanOrEqual(1);
  });

  test('choosing an airport on a picker remembers it and goes to that section there', async ({ page }) => {
    await page.goto('/en/parking');
    await page.locator('[data-picker] a[data-picker-airport="pen"]').click();
    await expect(page).toHaveURL(/\/en\/pen\/parking$/);
    const stored = await page.evaluate(() => Object.entries(localStorage).find(([key]) => /airport/i.test(key))?.[1] ?? '');
    expect(stored).toContain('pen');
  });

  test('Malay: the h1 and the line', async ({ page }) => {
    await page.goto('/ms/transit');
    await expect(page.locator('main h1')).toHaveText('Transit');
    await expect(page.locator('main').getByText('Pilih lapangan terbang.', { exact: true })).toBeVisible();
    await expect(page.locator('main [data-picker-rest]')).toHaveText('Belum ada di 36 lapangan terbang yang lain.');
  });

  test('AX-T1: axe on /en/map and /en/flights', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const path of ['/en/map', '/en/flights']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await expectNoAxeViolations(page);
    }
  });
});

test.describe('PG-10: the one coming-soon template', () => {
  test('/en/pen/shop-dine: h1 and one sentence, "Ready at: KLIA", where to check today; no photograph; noindex; not linked by the airport', async ({ page, request }) => {
    const html = await (await request.get('/en/pen/shop-dine')).text();
    expect(html).toMatch(/<meta name="robots" content="noindex, follow"/);
    await page.goto('/en/pen/shop-dine');
    const main = page.locator('main');
    await expect(main.locator('h1')).toHaveText('Shops and food at Penang');
    await expect(main.getByText('Not in this prototype yet.', { exact: true })).toBeVisible();
    await expect(main.locator('[data-block="ready-at"] a[href="/en/kul/shop-dine"]')).toHaveText(/KLIA/);
    const check = main.locator('[data-where-to-check] li');
    await expect(check).toHaveCount(3);
    await expect(check.last().locator('a')).toHaveAttribute('href', '/en/concierge');
    await expect(main.locator('img, video, [data-coming-soon]')).toHaveCount(0);
    await expect(page.locator('[data-local-nav]')).toHaveCount(1);
    const hub = await (await request.get('/en/pen')).text();
    expect(hub).not.toContain('href="/en/pen/shop-dine"');
  });

  // Round 15 verify (V2-06): Kota Kinabalu's map page rendered round 14's "No map for … yet" (h1
  // "Terminal map", no [data-answer]) instead of the one template.
  for (const lang of ['en', 'ms'] as const) {
    test(`/${lang}/bki/map is the one coming-soon template, noindex, as /${lang}/kch/map is`, async ({ page, request }) => {
      for (const path of [`/${lang}/bki/map`, `/${lang}/kch/map`]) {
        const html = await (await request.get(path)).text();
        expect(html, path).toMatch(/<meta name="robots" content="noindex, follow"/);
        await page.goto(path);
        const main = page.locator('main');
        await expect(main.locator('h1')).toHaveCount(1);
        await expect(main.getByText(lang === 'en' ? 'Not in this prototype yet.' : /^Belum ada dalam prototaip ini\.?$/, { exact: true })).toBeVisible();
        await expect(main.locator('[data-block="ready-at"]')).toHaveCount(1);
        await expect(main.locator('[data-where-to-check] li').first()).toBeVisible();
        await expect(main.locator('img, video, [data-coming-soon]')).toHaveCount(0);
      }
      const h1 = async (path: string) => {
        await page.goto(path);
        return (await page.locator('main h1').innerText()).replace(/\s+/g, ' ');
      };
      // The same frame of words on both: "{Section} at/of {Airport}".
      expect((await h1(`/${lang}/bki/map`)).replace(/Kota Kinabalu.*$/, '')).toBe((await h1(`/${lang}/kch/map`)).replace(/Kuching.*$/, ''));
    });
  }

  test('a flights coming-soon page names the main airports first and the rest as one link to the picker', async ({ page }) => {
    await page.goto('/en/pkg/flights');
    const ready = page.locator('main [data-block="ready-at"]');
    await expect(ready.locator('a').first()).toHaveText(/KLIA/);
    await expect(ready.locator('a').last()).toHaveAttribute('href', '/en/flights');
    await expect(ready.locator('a').last()).toHaveText(/and 15 more/);
  });
});

test.describe('PG-12: All 39 airports', () => {
  test('h1 and the search under it; Filter; 5 photo tiles (KLIA one airport), 17 rows with one badge each, the STOLports closed', async ({ page }) => {
    await page.goto('/en/airports');
    await page.waitForLoadState('networkidle');
    const main = page.locator('main');
    await expect(main.locator('h1')).toHaveText('All 39 airports');
    const search = main.locator('[data-airports-search] input[type="search"]');
    await expect(search).toBeVisible();
    const h1Box = (await main.locator('h1').boundingBox())!;
    const searchBox = (await search.boundingBox())!;
    expect(searchBox.y - (h1Box.y + h1Box.height)).toBeLessThan(80);
    const filter = main.locator('[data-airports-filter-button]');
    await expect(filter).toHaveAttribute('aria-expanded', 'false');
    await expect(main.locator('#airports-filter')).toBeHidden();
    await filter.click();
    await expect(filter).toHaveAttribute('aria-expanded', 'true');
    await expect(main.locator('#airports-filter')).toBeVisible();
    await expect(main.locator('#airports-filter select')).toBeVisible();

    const international = main.locator('[data-block="airports-international"] li[data-airport]');
    await expect(international).toHaveCount(5);
    await expect(international.first()).toContainText('Terminals 1 and 2');
    await expect(main.locator('[data-block="airports-international"]').getByText(/Terminal 1$|Terminal 2$/)).toHaveCount(0);
    const domestic = main.locator('[data-block="airports-domestic"] li[data-airport]');
    await expect(domestic).toHaveCount(17);
    for (const row of await domestic.all()) await expect(row.locator('[data-depth]')).toHaveCount(1);
    const stol = main.locator('details[data-block="airports-stolports"]');
    await expect(stol).not.toHaveAttribute('open', /.*/);
    await expect(stol.locator('li[data-airport]')).toHaveCount(17);
    await expect(main.getByText(/^Start with$/)).toHaveCount(0);
  });

  test('the map is the page’s own: closed on phones ("Show on a map"), beside the lists on desktop', async ({ page }, info) => {
    await page.goto('/en/airports');
    await page.waitForLoadState('networkidle');
    const map = page.locator('details[data-airports-map]');
    if (info.project.name.includes('phone')) {
      await expect(map).not.toHaveAttribute('open', /.*/);
      await map.locator('summary').click();
      await expect(map.locator('figure')).toBeVisible();
    } else {
      await expect(map).toHaveAttribute('open', '');
      await expect(map.locator('summary')).toBeHidden();
      const figure = (await map.locator('figure').boundingBox())!;
      const lists = (await page.locator('.airports-lists').boundingBox())!;
      expect(figure.x).toBeGreaterThan(lists.x + lists.width - 1);
    }
  });

  test('a search narrows the lists and the STOLports open to show their matches', async ({ page }) => {
    await page.goto('/en/airports');
    await page.waitForLoadState('networkidle');
    await page.locator('[data-airports-search] input[type="search"]').fill('Pangkor');
    const stol = page.locator('details[data-block="airports-stolports"]');
    await expect(stol).toHaveAttribute('open', '');
    await expect(stol.locator('li[data-airport]')).toHaveCount(1);
  });

  test('AX-T1: axe on /en/airports', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en/airports');
    await page.waitForLoadState('networkidle');
    await expectNoAxeViolations(page);
  });
});

/* ------------------------------------------------------------------------------------------------
 * Round 15 verify (V4-01; SU-T5, CLS-T4): on 412 to 470 px phones the board's toolbar wrapped onto
 * two rows in the server HTML (the Pause placeholder was 80 px, the button 44) and one after
 * hydration, so the board jumped 52 px (CLS 0.22, Lighthouse performance 73). No CLS test ran at
 * those widths. Here: the Filter control and the board stay where the server put them, at 412 × 839
 * (Pixel 7) and 430 × 932, before and after hydration, and the load's CLS stays at most 0.01 at 4x CPU.
 * ---------------------------------------------------------------------------------------------- */

test.describe('V4-01: the board does not move at hydration on 412 to 430 px phones', () => {
  // Its own phone contexts at the two widths: run once, from the desktop project.
  test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'CPU throttling through CDP; own phone contexts');
  for (const viewport of [
    { width: 412, height: 839 },
    { width: 430, height: 932 },
  ]) {
    test(`${viewport.width} × ${viewport.height}: the toolbar's rows are the same before and after hydration, CLS ≤ 0.01 at 4x CPU`, async ({ browser }) => {
      const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 1, extraHTTPHeaders: { 'x-e2e-client-ip': `10.9.4.${viewport.width % 250}` } });
      const page = await context.newPage();
      // Before hydration: the page's scripts held.
      let release!: () => void;
      const gate = new Promise<void>((resolve) => (release = resolve));
      await page.route(/\/_next\/static\/chunks\/.*\.js/, async (route) => {
        await gate;
        await route.continue().catch(() => {});
      });
      await page.goto('/en/kul/flights', { waitUntil: 'domcontentloaded' });
      const filter = page.locator('main [data-board-filter]').first();
      await expect(filter).toBeVisible();
      const before = await filter.boundingBox();
      release();
      await expect(page.locator('main [data-board-pause]').filter({ visible: true }).first()).toBeVisible({ timeout: 30_000 });
      await page.waitForLoadState('networkidle');
      const after = await filter.boundingBox();
      expect(Math.round(after!.y), 'the Filter control stays on its row').toBe(Math.round(before!.y));
      await context.close();

      // The whole load at 4x CPU, scripts free: CLS at most 0.01.
      const throttled = await browser.newContext({ viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 1, extraHTTPHeaders: { 'x-e2e-client-ip': `10.9.5.${viewport.width % 250}` } });
      const slow = await throttled.newPage();
      await slow.addInitScript(() => {
        const w = window as unknown as { cls: number };
        w.cls = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!entry.hadRecentInput) w.cls += entry.value;
        }).observe({ type: 'layout-shift', buffered: true });
      });
      const session = await throttled.newCDPSession(slow);
      await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await slow.goto('/en/kul/flights');
      await expect(slow.locator('main [data-board-pause]').filter({ visible: true }).first()).toBeVisible({ timeout: 30_000 });
      await slow.waitForTimeout(3_000);
      await session.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      expect(await slow.evaluate(() => (window as unknown as { cls: number }).cls)).toBeLessThanOrEqual(0.01);
      await throttled.close();
    });
  }
});

/* ------------------------------------------------------------------------------------------------
 * Round 15 verify (V1-06; LG-T3, WCAG 1.4.12): round14-proportion's P-T2 (125 % text) and P-T5 (text
 * spacing) covered the hubs and sections; round 15 removed them there and pointed at tests of this
 * file that did not exist. These are those tests, on both projects (390 and 1440): with the text-spacing
 * style and with 125 % text, no page scrolls sideways, no text is cut, and a tile grid's tiles stay
 * equal. Cut text follows round14-proportion's rules (spec 4.3): a scroll container cuts nothing (its
 * content scrolls); a name may be cut where its card's link names it whole (P-T5, P-T6: the airline
 * plates and the lounge plates, both `aria-hidden`); a time, a price, an e-mail address or a phone
 * number is never cut (P-T7). The plan's card on the map pages is left out: the drawing and the phone's
 * level strip are scroll containers by design (round 12).
 * ---------------------------------------------------------------------------------------------- */

const TEXT_SPACING = `*{line-height:1.5!important;letter-spacing:0.12em!important;word-spacing:0.16em!important}p{margin-bottom:2em!important}`;

test.describe('LG-T3 and WCAG 1.4.12 on the hubs and sections: text spacing and 125 % text', () => {
  test.use({ reducedMotion: 'reduce' });
  const PATHS = ['/en/kul', '/ms/pen', '/en/kch', '/ms/pkg', '/en/kul/parking', '/ms/kul/transit', '/ms/kul/transport', '/en/kul/facilities', '/ms/kul/lounges', '/en/kul/map', '/ms/pen/parking', '/en/pen/facilities', '/ms/bki/transit'];
  for (const [path, mode] of PATHS.flatMap((item) => [[item, 'spacing'], [item, '125']] as const)) {
    test(`${path} (${mode === 'spacing' ? 'text spacing' : '125 % text'}): no sideways scroll, no clipped text, equal tiles`, async ({ page }) => {
      if (mode === '125') await page.addInitScript(() => localStorage.setItem('ma:preferences:v1', JSON.stringify({ textSize: 125 })));
      await page.goto(path);
      await settle(page);
      if (mode === '125') await expect(page.locator('html')).toHaveAttribute('data-text-size', '125');
      else await page.addStyleTag({ content: TEXT_SPACING });
      await page.waitForTimeout(250);
      const report = await page.evaluate(() => {
        const shown = (element: Element) => element.getClientRects().length > 0;
        const norm = (text: string | null) => (text ?? '').replace(/\s+/g, ' ').trim();
        const essential = /\b\d{1,2}:\d{2}\b|\bRM\s?\d|[\w.+-]+@[\w-]+\.[\w.-]+|\+?\d[\d -]{6,}\d/;
        // P-T5, P-T6: the card's link (the element's own, or its row's or tile's first) names it whole.
        const named = (element: Element, text: string) => {
          const link = element.closest('a') ?? element.closest('li, tr, article')?.querySelector('a');
          return link ? norm(link.getAttribute('aria-label') ?? link.textContent).includes(text) : false;
        };
        const ownText = (element: Element) => [...element.childNodes].some((child) => child.nodeType === 3 && child.textContent?.trim());
        const clipped: string[] = [];
        for (const node of document.querySelectorAll<HTMLElement>('main *')) {
          if (!shown(node) || !node.textContent?.trim()) continue;
          if (node.closest('[data-plan-card], .sr-only') || node.closest('details:not([open]) > :not(summary)')) continue;
          if (['IMG', 'VIDEO', 'svg', 'INPUT', 'TEXTAREA', 'SELECT'].includes(node.tagName)) continue;
          // Visually hidden by a variant (`@max-lg:sr-only`, `max-lg:[&_label_.type-body-sm]:sr-only`): a 1 px box.
          const own = node.getBoundingClientRect();
          if (own.width <= 1 && own.height <= 1) continue;
          const style = getComputedStyle(node);
          if (/auto|scroll/.test(`${style.overflowX} ${style.overflowY}`)) continue;
          const clips = style.overflowX !== 'visible' || style.overflowY !== 'visible' || (style.webkitLineClamp !== '' && style.webkitLineClamp !== 'none');
          if (!clips || (node.scrollHeight <= node.clientHeight + 1 && node.scrollWidth <= node.clientWidth + 1)) continue;
          // What is cut: the text that runs past the box, or the element's own text (a clamp, an ellipsis).
          const box = node.getBoundingClientRect();
          const outside = [...node.querySelectorAll('*')].filter((child) => {
            if (!shown(child) || !ownText(child) || child.closest('.sr-only')) return false;
            const rect = child.getBoundingClientRect();
            if (rect.width <= 1 && rect.height <= 1) return false;
            return rect.right > box.right + 1 || rect.bottom > box.bottom + 1 || rect.left < box.left - 1 || rect.top < box.top - 1;
          });
          for (const element of outside.length > 0 ? outside : [node]) {
            const text = norm(element.textContent);
            if (!text || (!essential.test(text) && named(element, text))) continue;
            clipped.push(`${element.tagName}.${element.className}: ${text.slice(0, 40)}`);
          }
        }
        const grids = [...document.querySelectorAll('main [data-tile-grid]')].map((grid) => [...grid.querySelectorAll('.tile')].filter(shown).map((tile) => Math.round(tile.getBoundingClientRect().height)));
        return { clipped, grids, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
      });
      expect(report.overflow, 'page scrolls sideways').toBeLessThanOrEqual(0);
      expect(report.clipped).toEqual([]);
      for (const heights of report.grids) expect(new Set(heights).size, `tiles: ${heights.join(', ')}`).toBeLessThanOrEqual(1);
    });
  }
});
