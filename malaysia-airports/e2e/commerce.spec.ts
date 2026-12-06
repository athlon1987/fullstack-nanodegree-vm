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

/** On phones the filter panel is folded behind a button. */
async function openFilters(page: Page, isMobile: boolean) {
  if (isMobile) await page.getByRole('main').getByRole('button', { name: /^Filters/ }).click();
}

test.describe.configure({ timeout: 120_000 });

test.describe('shop and dine', () => {
  test('discovery lists published outlets with an honest note and the official directory', async ({ page, isMobile }) => {
    await page.goto('/en/kul/shop-dine', { timeout: 90_000 });
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Shops and food' })).toBeVisible();
    await expect(page).toHaveTitle(/Shops and food: KLIA/);
    // On phones the compact airport bar replaces the one-item breadcrumb (package A, A-01).
    if (!isMobile) await expect(main.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'KLIA' })).toBeVisible();

    // Round 13 ("Places"): the directory is every shop and restaurant in Malaysia Airports' listing
    // (was: "Partial directory", the 8 outlets named sources confirm), dated, with the official directory.
    const note = main.getByRole('complementary', { name: 'Every shop and restaurant Malaysia Airports lists' });
    await expect(note).toContainText('From Malaysia Airports’ listing');
    await expect(note).toContainText('208 shops and restaurants');
    await expect(note.getByRole('link', { name: /Restaurants and cafes/ })).toHaveAttribute('href', /klia1\/shop-dine-services\/dine/);

    await expect(main.getByText(/^214 places$/)).toBeVisible();
    // Phone pages stay usable: a few cards per terminal, with "Show more" and the count.
    await expect(main.getByText('Showing 6 of 114')).toBeVisible();
    await expect(main.getByRole('link', { name: 'Charlotte Tilbury' })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'What the sources tell us' })).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('search, type and halal filters narrow the list and live in the URL', async ({ page, isMobile }) => {
    await page.goto('/en/kul/shop-dine', { timeout: 90_000 });
    const main = page.getByRole('main');
    const search = main.getByRole('searchbox', { name: 'Search shops, food and services' });
    await expect(async () => {
      await search.fill('satellite');
      await expect(page).toHaveURL(/q=satellite/, { timeout: 1_000 });
    }).toPass();
    await expect(main.getByRole('link', { name: 'Eraman Chocolate and Liquor Duty Free' })).toBeVisible();
    // Round 12, part 2: Kapten Batik now carries its published location (Satellite Building, passenger
    // level), so "satellite" finds it (was: not found); gateway@klia2, at Terminal 2, still is not.
    await expect(main.getByRole('link', { name: 'Kapten Batik' })).toBeVisible();
    await expect(main.getByRole('link', { name: 'gateway@klia2' })).toHaveCount(0);
    await expect(main.getByText(/of \d+ places for “satellite”/)).toBeVisible();

    await search.fill('');
    await main.getByRole('group', { name: 'Type' }).getByRole('button', { name: /^Dine/ }).click();
    await expect(page).toHaveURL(/kind=dine/);
    await expect(main.getByRole('link', { name: 'PAUL Le Cafe' })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Charlotte Tilbury' })).toHaveCount(0);

    await main.getByRole('group', { name: 'Type' }).getByRole('button', { name: /^All/ }).click();
    await openFilters(page, isMobile);
    await main.getByRole('switch', { name: 'Halal certified' }).click();
    await expect(page).toHaveURL(/halal=1/);
    await expect(main.getByRole('link', { name: 'PAUL Le Cafe' })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Eraman Duty-Free Mall' })).toHaveCount(0);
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
    await expect(main.getByRole('link', { name: 'Eraman Chocolate and Liquor Duty Free' })).toHaveCount(0);
    await expect(main.getByRole('link', { name: 'gateway@klia2' })).toHaveCount(0);
    await expect(main.getByRole('article', { name: 'PAUL Le Cafe' })).toContainText('Open 24 hours');
    // The result line counts what is shown: never "0 of 214 places".
    await expect(main.getByText(/^[1-9]\d* of 214 places$/)).toBeVisible();
    await openFilters(page, isMobile);
    await expect(main.getByRole('switch', { name: 'Open now' })).toBeChecked();
    await expect(main.getByText('Not offered yet')).toHaveCount(0);
    await expect(main.getByRole('button', { name: /After security/ })).toHaveAttribute('aria-pressed', 'true');
  });

  // Round 13 ("Places"): the flight page's near-gate link (gate P16 at Terminal 2) opens the places in
  // the gate's published area ("LEVEL 1A - GATE P", "Level 3 - GATE P and Q"), labelled Estimated.
  test('a gate from a flight link filters to the places in the gate’s published area', async ({ page }) => {
    await page.goto('/en/kul/shop-dine?gate=T2-P16&near=1&t=T2', { timeout: 90_000 });
    const main = page.getByRole('main');
    await expect(main.getByText(/^9 of 214 places$/)).toBeVisible();
    const near = main.getByRole('region', { name: /^Near your gate area/ });
    await expect(near.getByText('Estimated').first()).toBeVisible();
    await expect(near.getByRole('article', { name: 'Ahh Yum' })).toContainText('LEVEL 1A - GATE P, S5-1a-A03');
    await expect(near.getByRole('article', { name: 'Ahh Yum' }).getByRole('link', { name: 'Show on the floor plan' })).toHaveAttribute('href', '/en/kul/map?t=T2&level=L1A&poi=ahh-yum-s5-1a-a03');
    await expectNoAxeViolations(page);
  });

  test('near your gate groups outlets by schematic proximity, labelled as an estimate', async ({ page }) => {
    await page.goto('/en/kul/shop-dine', { timeout: 90_000 });
    const main = page.getByRole('main');
    const panel = main.getByRole('region', { name: 'Near your gate' });
    await expect(async () => {
      await panel.getByRole('combobox', { name: 'Your gate area' }).selectOption({ label: 'Gates C, international' });
      await expect(page).toHaveURL(/gate=kul-t1-c/, { timeout: 1_000 });
    }).toPass();
    const near = main.getByRole('region', { name: /^Near your gate area/ });
    await expect(near.getByRole('link', { name: 'Eraman Chocolate and Liquor Duty Free' })).toBeVisible();
    await expect(near.getByText('Estimated').first()).toBeVisible();
    await expect(main.getByRole('combobox', { name: 'Sort by' })).toHaveValue('gate');
    await expect(main.getByRole('region', { name: /^On your way to your gate/ }).getByRole('link', { name: 'Eraman Duty-Free Mall' })).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('fits a 360 pixel screen without sideways scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto('/ms/kul/shop-dine', { timeout: 90_000 });
    await expect(page.getByRole('main').getByRole('heading', { level: 1, name: 'Kedai dan makanan' })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  // Round 12, part 2 (README observation 16): the page agrees with the floor plan. PAUL Le Cafe shows
  // the location Malaysia Airports' listing gives (as the plan has it), labelled Official, and its
  // card opens the plan on it; the page links to the plans' list of every published shop and restaurant.
  test('PAUL Le Cafe shows its published location and opens the floor plan on it', async ({ page }) => {
    await page.goto('/en/kul/shop-dine', { timeout: 90_000 });
    const main = page.getByRole('main');
    const card = main.getByRole('article', { name: 'PAUL Le Cafe' });
    await expect(card).toContainText('Satellite Building, mezzanine, lot SAT-M-A17');
    await expect(card.locator('[data-published-location]')).toHaveText('SATELLITE BUILDING MEZZANINE, SAT-M-A17');
    await expect(card).toContainText('Malaysia Airports’ shop and dine listing');
    await expect(card).not.toContainText('Location not published');
    await expect(main.getByRole('article', { name: 'Kapten Batik' })).toContainText('Satellite Building, passenger level, lot SAT-P-A10');
    await expect(main.getByRole('link', { name: /Terminal 1: 110 shops and restaurants$/ })).toHaveAttribute('href', '/en/kul/map?t=T1&category=shops,food');
    const link = card.getByRole('link', { name: 'Show on the floor plan' });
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
  test('says once per card that price is not published (C-11)', async ({ page }) => {
    await page.goto('/en/kul/lounges', { timeout: 90_000 });
    const card = page.getByRole('main').getByRole('article', { name: 'Plaza Premium Lounge' }).first();
    await expect(card).toBeVisible();
    await expect(card.getByText(/price$/)).toHaveCount(1);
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
