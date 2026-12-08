import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { AXE_TAGS as SHARED_AXE_TAGS } from './support/axe';

/**
 * Commerce journeys: shop and dine discovery, an outlet page, and lounges and rest.
 *
 * Conventions follow e2e/smoke.spec.ts: `getByRole` locators (Next.js keeps earlier routes
 * mounted but hidden), a fresh context per test, and the English dictionary values from
 * `src/lib/i18n/features/commerce.ts`. Outlet names come from `src/content/airports/kul.ts`.
 * The dev server compiles pages on first visit, so navigation waits are generous.
 */

const AXE_TAGS = [...SHARED_AXE_TAGS];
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

/**
 * Round 14: on phones the filters other than kind and terminal are in a sheet (a dialog outside
 * `main`); on desktops they are in the rail. Returns where to find them.
 */
async function filterScope(page: Page, isMobile: boolean) {
  if (!isMobile) return page.getByRole('main');
  await page.getByRole('main').getByRole('button', { name: /^Filters/ }).click();
  const sheet = page.getByRole('dialog', { name: 'Filters' });
  await expect(sheet).toBeVisible();
  return sheet;
}

/** Close the phone filter sheet (Escape), so `main` is reachable again. */
async function closeFilters(page: Page, isMobile: boolean) {
  if (!isMobile) return;
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Filters' })).toBeHidden();
}

/** Choose a kind: the radio is visually hidden inside its label, so the label is what a reader clicks. */
async function chooseKind(page: Page, name: RegExp) {
  const radio = page.getByRole('main').getByRole('group', { name: 'Show' }).getByRole('radio', { name });
  await radio.locator('xpath=..').click();
  await expect(radio).toBeChecked();
}

/** The directory's count line ("214 places · 120 shops · 94 places to eat"). */
const countLine = (page: Page) => page.getByRole('main').locator('[data-directory-count]');

test.describe.configure({ timeout: 120_000 });

test.describe('shop and dine', () => {
  // Round 14 (spec 6, intended change): the directory is a store directory of equal logo tiles in
  // A to Z groups with no "Show more" (was: six cards, then "Show more", per terminal); the listing
  // note sits after the groups.
  test('discovery lists every place A to Z with an honest note and the official directory', async ({ page, isMobile }) => {
    await page.goto('/en/kul/shop-dine', { timeout: 90_000 });
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Shops and food' })).toBeVisible();
    await expect(page).toHaveTitle(/Shops and food: KLIA/);
    // On phones the compact airport bar replaces the one-item breadcrumb (package A, A-01).
    if (!isMobile) await expect(main.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'KLIA' })).toBeVisible();
    await expect(main.getByRole('heading', { level: 2, name: 'All shops and restaurants' })).toBeVisible();

    // Round 13 ("Places"): every shop and restaurant in Malaysia Airports' listing, dated, with the official directory.
    const note = main.getByRole('complementary', { name: 'Every shop and restaurant Malaysia Airports lists' });
    await expect(note).toContainText('From Malaysia Airports’ listing');
    await expect(note).toContainText('208 shops and restaurants');
    await expect(note.getByRole('link', { name: /Restaurants and cafes/ })).toHaveAttribute('href', /klia1\/shop-dine-services\/dine/);

    await expect(countLine(page)).toHaveText('214 places · 120 shops · 94 places to eat');
    // No "Show more" in A to Z order: every group renders, every place has a tile.
    await expect(main.getByRole('button', { name: /^Show \d+ more/ })).toHaveCount(0);
    await expect(main.locator('[data-outlet-tile]')).toHaveCount(214);
    await expect(main.locator('[data-directory-group]').first()).toHaveAttribute('data-directory-group', 'A');
    await expect(main.locator('[data-directory-group="C"] h3')).toContainText(/^C\s*\d+ places$/);
    await expect(main.getByRole('link', { name: /^Charlotte Tilbury,/ })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'What the sources tell us' })).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('search, kind and halal narrow the list and live in the URL', async ({ page, isMobile }) => {
    await page.goto('/en/kul/shop-dine', { timeout: 90_000 });
    const main = page.getByRole('main');
    const search = main.getByRole('searchbox', { name: 'Search shops, food and services' });
    await expect(async () => {
      await search.fill('satellite');
      await expect(page).toHaveURL(/q=satellite/, { timeout: 1_000 });
    }).toPass();
    await expect(main.getByRole('link', { name: /^Eraman Chocolate and Liquor Duty Free,/ })).toBeVisible();
    // Round 12, part 2: Kapten Batik carries its published location (Satellite Building), so
    // "satellite" finds it; gateway@klia2, at Terminal 2, does not.
    await expect(main.getByRole('link', { name: /^Kapten Batik,/ })).toBeVisible();
    await expect(main.getByRole('link', { name: /^gateway@klia2,/ })).toHaveCount(0);
    await expect(countLine(page)).toContainText(/^\d+ of 214 places for “satellite”/);

    await search.fill('');
    await chooseKind(page, /^Dining/);
    await expect(page).toHaveURL(/kind=dine/);
    await expect(main.getByRole('link', { name: /^PAUL Le Cafe,/ })).toBeVisible();
    await expect(main.getByRole('link', { name: /^Charlotte Tilbury,/ })).toHaveCount(0);

    await chooseKind(page, /^All/);
    const filters = await filterScope(page, isMobile);
    await filters.getByRole('switch', { name: 'Halal certified' }).click();
    await expect(page).toHaveURL(/halal=1/);
    await closeFilters(page, isMobile);
    await expect(main.getByRole('link', { name: /^PAUL Le Cafe,/ })).toBeVisible();
    await expect(main.getByRole('link', { name: /^Eraman Duty-Free Mall,/ })).toHaveCount(0);
  });

  // Round 13 ("Places"), behaviour changed on purpose: Malaysia Airports' listing publishes hours for
  // most places, so "Open now" is offered and applied on the Kuala Lumpur clock (was: dropped with
  // the reason, C-05). A place without published hours never counts as open.
  test('honours the home page filters, with "open now" from published hours on the Kuala Lumpur clock', async ({ page, isMobile }) => {
    await page.clock.setFixedTime(new Date('2026-12-07T09:00:00+08:00'));
    await page.goto('/en/kul/shop-dine?filters=open-now,airside', { timeout: 90_000 });
    const main = page.getByRole('main');
    await expect(main.getByText(/^Showing every outlet/)).toHaveCount(0);
    // Hours not published: never "open now".
    await expect(main.getByRole('link', { name: /^Eraman Chocolate and Liquor Duty Free,/ })).toHaveCount(0);
    await expect(main.getByRole('link', { name: /^gateway@klia2,/ })).toHaveCount(0);
    // Round 14: the tile's status line (spec 6.2).
    await expect(main.locator('[data-outlet-tile]').filter({ has: page.getByRole('link', { name: /^PAUL Le Cafe,/ }) })).toContainText('Open 24 hours');
    // The count line counts what is shown: never "0 of 214 places".
    await expect(countLine(page)).toHaveText(/^[1-9]\d* of 214 places/);
    const filters = await filterScope(page, isMobile);
    await expect(filters.getByRole('switch', { name: 'Open now' })).toBeChecked();
    await expect(filters.getByText('Not offered yet')).toHaveCount(0);
    await expect(filters.getByRole('button', { name: /After security/ })).toHaveAttribute('aria-pressed', 'true');
  });

  // Round 13 ("Places"): the flight page's near-gate link (gate P16 at Terminal 2) opens the places in
  // the gate's published area ("LEVEL 1A - GATE P", "Level 3 - GATE P and Q"), labelled Estimated.
  test('a gate from a flight link filters to the places in the gate’s published area', async ({ page }) => {
    await page.goto('/en/kul/shop-dine?gate=T2-P16&near=1&t=T2', { timeout: 90_000 });
    const main = page.getByRole('main');
    await expect(countLine(page)).toHaveText(/^9 of 214 places/);
    const near = main.getByRole('region', { name: /^Near your gate area/ });
    await expect(near.getByText('Estimated').first()).toBeVisible();
    // Round 14: the tile opens the place on the floor plan, where its published location is.
    await expect(near.getByRole('link', { name: /^Ahh Yum, .*show on floor plan$/ }).first()).toHaveAttribute('href', '/en/kul/map?t=T2&level=L1A&poi=ahh-yum-s5-1a-a03');
    await expectNoAxeViolations(page);
  });

  test('near your gate groups outlets by schematic proximity, labelled as an estimate', async ({ page, isMobile }) => {
    await page.goto('/en/kul/shop-dine', { timeout: 90_000 });
    const main = page.getByRole('main');
    const filters = await filterScope(page, isMobile);
    const panel = filters.getByRole('region', { name: 'Near your gate' });
    await expect(async () => {
      await panel.getByRole('combobox', { name: 'Your gate area' }).selectOption({ label: 'Gates C, international' });
      await expect(page).toHaveURL(/gate=kul-t1-c/, { timeout: 1_000 });
    }).toPass();
    await closeFilters(page, isMobile);
    const near = main.getByRole('region', { name: /^Near your gate area/ });
    await expect(near.getByRole('link', { name: /^Eraman Chocolate and Liquor Duty Free,/ })).toBeVisible();
    await expect(near.getByText('Estimated').first()).toBeVisible();
    await expect(main.getByRole('combobox', { name: 'Sort by' })).toHaveValue('gate');
    await expect(main.getByRole('region', { name: /^On your way to your gate/ }).getByRole('link', { name: /^Eraman Duty-Free Mall,/ })).toBeVisible();
    // The jump bar belongs to A to Z order only.
    await expect(main.getByRole('navigation', { name: 'Jump to letter' })).toHaveCount(0);
    await expectNoAxeViolations(page);
  });

  test('fits a 360 pixel screen without sideways scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto('/ms/kul/shop-dine', { timeout: 90_000 });
    await expect(page.getByRole('main').getByRole('heading', { level: 1, name: 'Kedai dan makanan' })).toBeVisible();
    await expect(page.getByRole('main').getByRole('heading', { level: 2, name: 'Semua kedai dan restoran' })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  // Round 12, part 2 (README observation 16): the page agrees with the floor plan. PAUL Le Cafe's
  // page shows the location Malaysia Airports' listing gives (as the plan has it) and opens the plan
  // on it; the directory links to the plans' list of every published shop and restaurant.
  // Round 14: the tile opens the outlet's page (was: the card carried the location and the plan link).
  test('PAUL Le Cafe shows its published location and opens the floor plan on it', async ({ page }) => {
    await page.goto('/en/kul/shop-dine', { timeout: 90_000 });
    const main = page.getByRole('main');
    await expect(main.getByRole('link', { name: /Terminal 1: 110 shops and restaurants$/ })).toHaveAttribute('href', '/en/kul/map?t=T1&category=shops,food');
    const tile = main.getByRole('link', { name: /^PAUL Le Cafe,/ });
    await expect(tile).toHaveAttribute('href', '/en/kul/shop-dine/paul-le-cafe');
    await tile.click();
    await expect(page).toHaveURL(/\/en\/kul\/shop-dine\/paul-le-cafe$/, { timeout: 30_000 });
    const outlet = page.getByRole('main');
    await expect(outlet).toContainText('Satellite Building, mezzanine, lot SAT-M-A17');
    await expect(outlet).toContainText('SATELLITE BUILDING MEZZANINE, SAT-M-A17');
    await expect(outlet).toContainText('Malaysia Airports’ shop and dine listing');
    const link = outlet.getByRole('link', { name: 'Show on map' }).first();
    await expect(link).toHaveAttribute('href', '/en/kul/map?t=T1&level=SATM&poi=paul-le-cafe-sat-m-a17');
    await link.click();
    await expect(page).toHaveURL(/\/en\/kul\/map\?t=T1&level=SATM&poi=paul-le-cafe-sat-m-a17$/, { timeout: 30_000 });
    const place = page.getByRole('main').getByRole('region', { name: 'Paul Le Cafe' });
    await expect(place).toBeVisible();
    await expect(place).toContainText('SAT-M-A17');
    await expect(page.locator('[data-list-poi="paul-le-cafe-sat-m-a17"]')).toHaveAttribute('aria-current', 'true');
  });
});

test.describe('outlet page', () => {
  test('shows where, hours or "not published", sources and related outlets, and saves to my journey', async ({ page }) => {
    await page.goto('/en/kul/shop-dine/paul-le-cafe', { timeout: 90_000 });
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'PAUL Le Cafe' })).toBeVisible();
    await expect(page).toHaveTitle(/PAUL Le Cafe, KLIA Terminal 1/);
    // Round 2: phones keep an outlet's "< Shops and food" back link; only the one-item trail of a
    // section page gives way to the compact airport bar (package A, A-01).
    await expect(main.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Shops and food' })).toBeVisible();
    await expect(main.getByRole('heading', { level: 2, name: 'Where to find it' })).toBeVisible();
    await expect(main.getByText('Not published').first()).toBeVisible();
    await expect(main.getByText('Halal certified').first()).toBeVisible();
    await expect(main.getByRole('heading', { level: 2, name: 'Sources' })).toBeVisible();
    await expect(main.getByRole('link', { name: /KLIA Terminal 1 homepage/ })).toBeVisible();
    await expect(main.getByRole('heading', { level: 2, name: 'Also at KLIA' })).toBeVisible();

    const save = main.getByRole('button', { name: 'Save to my journey' });
    await expect(save).toBeEnabled();
    await save.click();
    await expect(main.getByRole('button', { name: 'Saved to my journey' })).toHaveAttribute('aria-pressed', 'true');
    await expectNoAxeViolations(page);
  });

  test('is published in Bahasa Malaysia too', async ({ page }) => {
    await page.goto('/ms/kul/shop-dine/gateway-klia2', { timeout: 90_000 });
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'gateway@klia2' })).toBeVisible();
    await expect(main.getByRole('heading', { level: 2, name: 'Di mana untuk mencarinya' })).toBeVisible();
  });
});

test.describe('lounges and rest', () => {
  // Round 14 (spec 4.4 grid 7): every card has the price slot, which says "Not published" (C-11).
  test('says once per card that price is not published (C-11)', async ({ page }) => {
    await page.goto('/en/kul/lounges', { timeout: 90_000 });
    const card = page.getByRole('main').getByRole('article', { name: 'Plaza Premium Lounge' }).first();
    await expect(card).toBeVisible();
    const price = card.locator('dt', { hasText: /^Price$/ });
    await expect(price).toHaveCount(1);
    await expect(price.locator('xpath=following-sibling::dd[1]')).toHaveText('Not published');
  });

  test('lists lounges by terminal and side of security, with the transit explainer', async ({ page }) => {
    await page.goto('/en/kul/lounges', { timeout: 90_000 });
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Lounges' })).toBeVisible();
    await expect(main.getByRole('heading', { level: 2, name: 'KLIA Terminal 1' })).toBeVisible();
    await expect(main.getByRole('heading', { level: 2, name: 'KLIA Terminal 2' })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'Plaza Premium Lounge', exact: true })).toBeVisible();
    await expect(main.getByRole('heading', { level: 2, name: 'Rest airside or landside?' })).toBeVisible();
    await expect(main.getByText('Suggestion', { exact: true })).toBeVisible();
    await expectNoAxeViolations(page);

    await page.goto('/en/kul/lounges?t=T2', { timeout: 90_000 });
    await expect(main.getByRole('heading', { level: 2, name: 'KLIA Terminal 2' })).toBeVisible();
    await expect(main.getByRole('heading', { level: 2, name: 'KLIA Terminal 1' })).toHaveCount(0);
    await expect(main.getByRole('heading', { name: 'Travel Club Lounge' })).toBeVisible();
  });

  test('works for a single-terminal airport with operator links', async ({ page }) => {
    await page.goto('/en/pen/lounges', { timeout: 90_000 });
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Lounges' })).toBeVisible();
    await expect(main.getByRole('link', { name: /Operator’s page/ }).first()).toHaveAttribute('href', /plazapremiumlounge\.com/);
    await expectNoAxeViolations(page);
  });
});
