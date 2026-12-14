import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { AXE_TAGS as SHARED_AXE_TAGS } from './support/axe';

/**
 * Smoke journeys for the application shell, the home page and the airport pages.
 *
 * Conventions (see docs/engineering/handoffs/shell.md):
 * - Locate with `getByRole`: Next.js 16 keeps up to three earlier routes mounted but hidden, and
 *   role queries ignore hidden copies where `locator()` or `getByLabel` could match them.
 * - Each test gets a fresh browser context, so storage (airport, mode, preferences) starts empty.
 * - The strings below are the English (and a few Malay) dictionary values. If you change copy in
 *   `src/lib/i18n/*.ts`, update the matching expectation here.
 */

/** wcag21a was missing, which hid a Level A failure (A-02). E publishes the shared list in e2e/support/axe.ts (E-06). */
const AXE_TAGS = [...SHARED_AXE_TAGS];

/**
 * `@axe-core/playwright` is typed against a newer `playwright-core` than the one `@playwright/test`
 * bundles, so the two `Page` types differ by a few new methods. The runtime object is the same.
 */
type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page: page as unknown as AxePage }).withTags(AXE_TAGS).analyze();
  const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
  expect(summary, 'axe violations').toEqual([]);
}

async function expectNoHorizontalOverflow(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth, 'page scrolls sideways').toBeLessThanOrEqual(clientWidth);
}

test.describe('home', () => {
  test('renders in English and in Bahasa Malaysia', async ({ page }) => {
    await page.goto('/en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    // Round 13 (review five, ui lift), intended change: the English h1 is a task too, matching the Malay.
    await expect(page.getByRole('heading', { level: 1, name: 'Check your flight, plan your journey.' })).toBeVisible();
    await expect(page).toHaveTitle(/Malaysia Airports/);

    await page.goto('/ms');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ms');
    // Round 4 (re-review 6.1.10), intended change: a task-based Malay h1, not a translation of the English line.
    await expect(page.getByRole('heading', { level: 1, name: 'Semak penerbangan, rancang perjalanan anda.' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Tindakan pantas' })).toBeVisible();
  });

  test('first screen holds search, modes, airport selector, notice and quick actions', async ({ page }) => {
    await page.goto('/en');
    const main = page.getByRole('main');
    await expect(main.getByRole('searchbox', { name: 'Search flights' })).toBeInViewport();
    // The airport is chosen once, in the header (A-17); the search card no longer repeats it.
    // Round 15 (spec 2.3, AX-T10): named by its visible words, "Choose airport" (WCAG 2.5.3).
    await expect(page.getByRole('banner').getByRole('button', { name: 'Choose airport', exact: true })).toBeInViewport({ ratio: 1 });
    await expect(main.getByRole('button', { name: /Airport or terminal/ })).toHaveCount(0);
    const actions = main.getByRole('list', { name: 'Quick actions' });
    await expect(actions).toBeInViewport({ ratio: 1 });
    await expect(actions.getByRole('link')).toHaveCount(6);
    // Round 13 (review five, ui lift), intended change: at most four blocks over the moving picture
    // (headline, search, "Departing now", the quick actions). The journey modes and the notice strip
    // are in the band that starts where the hero ends.
    const hero = page.locator('[data-hero-under-header]');
    const band = page.locator('[data-home-band]');
    await expect(hero.getByRole('group', { name: 'What are you doing today?' })).toHaveCount(0);
    await expect(hero.getByRole('link', { name: /^Details:/ })).toHaveCount(0);
    await expect(band.getByRole('group', { name: 'What are you doing today?' })).toBeVisible();
    await expect(band.getByRole('link', { name: /^Details:/ })).toBeVisible();
    const heroBox = (await hero.boundingBox())!;
    const bandBox = (await band.boundingBox())!;
    expect(Math.abs(bandBox.y - (heroBox.y + heroBox.height))).toBeLessThanOrEqual(1);
  });

  test('also fits the first screen at 1280 by 720', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop size only');
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/en');
    const main = page.getByRole('main');
    await expect(main.getByRole('searchbox', { name: 'Search flights' })).toBeInViewport();
    // Round 13: the notice strip moved to the band below the hero; the hero's blocks still fit.
    await expect(main.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
    await expect(main.getByRole('list', { name: 'Quick actions' })).toBeInViewport({ ratio: 1 });
  });

  test('a journey mode switches the board direction and reorders the quick actions', async ({ page }) => {
    await page.goto('/en');
    const main = page.getByRole('main');
    await main.getByRole('radio', { name: /^Arriving/ }).check();
    // The mode drives the search direction; one small link switches it (A-17).
    await expect(main.locator('[data-flight-scope]')).toContainText('arrivals');
    await expect(main.getByRole('button', { name: 'Search departures instead' })).toBeVisible();
    // Tiles are titled with the section noun (A-21); the mode wording moved to the hint.
    await expect(main.getByRole('list', { name: 'Quick actions' })).toHaveAttribute('data-journey-mode', 'arriving');
    await expect(main.getByRole('list', { name: 'Quick actions' }).getByRole('link').first()).toHaveAccessibleName(/^Flights/);
    await expect(main.getByRole('group', { name: 'What are you doing today?' }).getByRole('status')).toContainText('Arriving selected');
  });

  test('flight search shows demo-labelled results inline', async ({ page }) => {
    await page.goto('/en');
    const desk = page.getByRole('main').getByRole('region', { name: 'Flight search' });
    // Results appear as you type; Enter now opens the site search (A-03), covered in shell.spec.ts.
    await desk.getByRole('searchbox', { name: 'Search flights' }).fill('MH');
    const results = desk.getByRole('list', { name: 'Matching flights' });
    // Round 14 (spec 5.7): a result is a board row whose link reads the whole row, flight first.
    await expect(results.getByRole('link', { name: /^MH \d+, Malaysia Airlines, to .+ \([A-Z]{3}\), / }).first()).toBeVisible();
    await expect(desk.getByText('Demo', { exact: true })).toBeVisible();
    // Round 2 (B-09 hand-off): the search reads the flight feed, so the desk also holds the feed's
    // (empty) status region; the results count is the status that names the flights found.
    await expect(desk.getByRole('status').filter({ hasText: 'flights found' })).toBeVisible();
  });
});

test.describe('airport context', () => {
  // Round 15 (spec 2.3, D-7, D-9): KLIA is one choice, and choosing an airport anywhere goes there.
  test('choosing an airport goes to it and is remembered', async ({ page }) => {
    await page.goto('/en');
    await page.getByRole('banner').getByRole('button', { name: 'Choose airport', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Go to an airport' });
    await expect(dialog.getByRole('button', { name: /^KUL KLIA · Terminals 1 and 2/ })).toBeVisible();
    await expect(dialog.getByRole('button', { name: /KLIA Terminal [12]/ })).toHaveCount(0);
    await dialog.getByRole('searchbox', { name: 'Search airports' }).fill('penang');
    await dialog.getByRole('button', { name: /^PEN Penang/ }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/en\/pen$/);

    // On an airport page the button is a quiet "Change"; elsewhere it names the airport (A-02:
    // each name starts with, or holds, the visible words).
    const change = page.getByRole('banner').getByRole('button', { name: 'Change airport' });
    await expect(change).toBeVisible();
    await expect(change).toContainText('Change');
    await page.goto('/en/help');
    const current = page.getByRole('banner').getByRole('button', { name: 'Penang: sections and change airport' });
    await expect(current).toBeVisible();
    await page.reload();
    await expect(current).toBeVisible();

    // The remembered choice is marked in the chooser next time.
    await current.click();
    await expect(page.getByRole('dialog').getByRole('button', { name: /^PEN Penang/ })).toHaveAttribute('aria-current', 'true');
  });

  test('choosing from an airport page keeps the section', async ({ page }) => {
    await page.goto('/en/kul');
    await expect(page.getByRole('heading', { level: 1, name: 'Kuala Lumpur International Airport' })).toBeVisible();
    await page.getByRole('banner').getByRole('button', { name: 'Change airport' }).click();
    await expect(page.getByRole('dialog', { name: 'Choose an airport' })).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: /^PEN Penang/ }).click();
    await expect(page).toHaveURL(/\/en\/pen$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Penang International Airport' })).toBeVisible();
  });

  test('the directory honours ?then= and sends the visitor to that section', async ({ page }) => {
    await page.goto('/en/airports?then=parking');
    await expect(page.getByRole('note').filter({ hasText: 'continue to Parking' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Go to Parking at Kuala Lumpur International Airport' })).toHaveAttribute('href', '/en/kul/parking');
  });

  // Redesign 1c: the directory's first screen is the airports' photographs, above the search and
  // the filters, and the search still narrows every group, that one included.
  test('the directory opens with photographs above the filters, and the search still narrows them', async ({ page }) => {
    await page.goto('/en/airports');
    const height = page.viewportSize()?.height ?? 0;
    const group = page.getByRole('main').getByRole('region', { name: /^International airports/ });
    const firstPhoto = group.locator('img').first();
    const filters = page.getByRole('search', { name: 'Filter airports' });
    await expect(firstPhoto).toBeVisible();
    await expect(filters).toBeVisible();
    // Measured once the directory has hydrated (its tree is replaced once, so retry the reading).
    await expect(async () => {
      const photo = (await firstPhoto.boundingBox())?.y ?? Infinity;
      const form = (await filters.boundingBox())?.y ?? -Infinity;
      expect(photo, 'a photograph in the first screen').toBeLessThan(height);
      expect(photo, 'the photographs come before the filters').toBeLessThan(form);
    }).toPass();
    await expect(group.locator('[data-airport]')).toHaveCount(5);
    const search = page.getByRole('search', { name: 'Filter airports' }).getByRole('searchbox');
    // The field listens once the page has hydrated: retry the typing until it is heard.
    await expect(async () => {
      await search.fill('');
      await search.fill('Penang');
      await expect(group.locator('[data-airport]')).toHaveCount(1, { timeout: 1_000 });
    }).toPass();
    await expect(group.locator('[data-airport="pen"]')).toBeVisible();
    await search.fill('Ipoh');
    await expect(group).toHaveCount(0);
    await expect(page.getByRole('main').locator('[data-airport="iph"]')).toBeVisible();
  });
});

test.describe('shell', () => {
  test('the language switch keeps the page', async ({ page, isMobile }) => {
    await page.goto('/en/kul');
    if (isMobile) {
      await page.getByRole('navigation', { name: 'Quick navigation' }).getByRole('button', { name: 'Menu' }).click();
      await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: /Bahasa Malaysia/ }).click();
    } else {
      // The concept banner's switch comes first (round 15); the footer carries a second one.
      await page.getByRole('group', { name: 'Language' }).first().getByRole('link', { name: /Bahasa Malaysia/ }).click();
    }
    await expect(page).toHaveURL(/\/ms\/kul$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ms');
  });

  test('the search palette opens with the keyboard and finds flights and places', async ({ page }) => {
    await page.goto('/en');
    const dialog = page.getByRole('dialog', { name: 'Search' });
    // The shortcut listens once the page has hydrated: retry the key press until it is heard.
    // Ctrl+K only: the single-key "/" shortcut was removed (WCAG 2.1.4, A-23).
    await expect(async () => {
      await page.keyboard.press('Control+K');
      await expect(dialog).toBeVisible({ timeout: 1_000 });
    }).toPass({ timeout: 15_000 });
    const box = dialog.getByRole('combobox', { name: 'Search the site' });
    await expect(box).toBeFocused();
    await box.fill('prayer');
    await expect(dialog.getByRole('option', { name: /Prayer room/ }).first()).toBeVisible();
    await box.fill('MH 2');
    await expect(dialog.getByRole('group', { name: 'Flights' })).toBeVisible();
    await expect(dialog.getByText('Flights are demonstration data')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    await page.keyboard.press('ControlOrMeta+k');
    await expect(page.getByRole('dialog', { name: 'Search' })).toBeVisible();
  });

  test('the search page answers ?q= with the same engine', async ({ page }) => {
    await page.goto('/en/search?q=prayer');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: /Prayer room/ }).first()).toBeVisible();
  });

  test('there is no horizontal overflow at 360 px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    for (const path of ['/en', '/ms', '/en/kul', '/en/iph', '/en/airports', '/en/notices', '/en/search?q=klia']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expectNoHorizontalOverflow(page);
    }
  });

  test('unknown pages answer 404 and bare paths redirect to a locale', async ({ request }) => {
    expect((await request.get('/en/zzz')).status()).toBe(404);
    expect((await request.get('/en/nothing/here')).status()).toBe(404);
    const bare = await request.get('/', { maxRedirects: 0 });
    expect(bare.status()).toBe(307);
    expect(bare.headers().location).toMatch(/\/en$/);
    const malay = await request.get('/kul', { maxRedirects: 0, headers: { 'Accept-Language': 'ms-MY,ms;q=0.9,en;q=0.5' } });
    expect(malay.headers().location).toMatch(/\/ms\/kul$/);
  });
});

test.describe('accessibility', () => {
  test('home has no axe violations', async ({ page }) => {
    await page.goto('/en');
    await expect(page.getByRole('table').or(page.getByRole('list', { name: 'Quick actions' })).first()).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('an airport page has no axe violations', async ({ page }) => {
    await page.goto('/en/kul');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('a directory-only airport page has no axe violations', async ({ page }) => {
    await page.goto('/ms/iph');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoAxeViolations(page);
  });
});
