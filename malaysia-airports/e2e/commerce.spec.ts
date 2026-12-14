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

/**
 * axe reads the page at rest (round 15, B6): a letter group that "Show all" reveals rises into view with
 * `Reveal` (700 ms, staggered) when motion is allowed, and axe's colour-contrast rule read the plates' lot
 * codes half faded (the round-14 flake on Facilities had the same cause). A repeating animation (a live
 * ring) never fades text and is not waited for.
 */
async function atRest(page: Page) {
  await page.waitForFunction(() =>
    document.getAnimations().every((animation) => animation.playState !== 'running' || animation.effect?.getComputedTiming().iterations === Infinity),
  );
}

async function expectNoAxeViolations(page: Page) {
  await atRest(page);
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
 * Round 15 (spec 3.8 Shops and food block 3): Kind and Category sit above the tiles on every screen;
 * everything else (terminal, area, side of security, open now, halal, order, your gate) is in the one
 * Filters sheet at both widths (round 14: a rail on desktops, a sheet on phones). Returns the sheet.
 */
async function filterScope(page: Page) {
  await page.getByRole('main').locator('[data-filters-button]').click();
  const sheet = page.getByRole('dialog', { name: 'Filters' });
  await expect(sheet).toBeVisible();
  return sheet;
}

/** Close the filter sheet (Escape), so `main` is reachable again. */
async function closeFilters(page: Page) {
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
  // A to Z groups. Round 15 (spec 3.8, D-2, 4.5; PG-T8), intended change: the first 24 tiles, then
  // "Show all 214, A to Z" (the other 190 are in the page, in one `hidden="until-found"` group); the
  // honest listing note and "What the sources tell us" moved into the one Sources disclosure; the
  // breadcrumb left the page (the local nav names the airport, the footer carries the trail).
  test('discovery lists every place A to Z: the first 24, then "Show all 214"; the listing is in Sources', async ({ page }) => {
    await page.goto('/en/kul/shop-dine', { timeout: 90_000, waitUntil: 'networkidle' });
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Shops and food' })).toBeVisible();
    await expect(page).toHaveTitle(/Shops and food: KLIA/);
    await expect(main.getByRole('navigation', { name: 'Breadcrumb' })).toHaveCount(0);
    await expect(page.locator('[data-local-nav]').getByRole('link', { name: 'KLIA', exact: true })).toHaveAttribute('href', '/en/kul');
    await expect(main.getByRole('heading', { level: 2, name: 'All shops and restaurants' })).toBeAttached();

    // Round 13 ("Places"): every shop and restaurant in Malaysia Airports' listing, dated, with the official
    // directory: now each terminal's listing is a line of the Sources disclosure.
    await expect(main.getByRole('complementary', { name: 'Every shop and restaurant Malaysia Airports lists' })).toHaveCount(0);
    const sources = main.locator('[data-sources]');
    await expect(sources).toHaveCount(1);
    await expect(sources).not.toHaveAttribute('open', '');
    await expect(sources).toContainText('108 shops and restaurants as listed, read 5 Dec 2026');
    await expect(sources).toContainText('98 shops and restaurants as listed, read 5 Dec 2026');
    await expect(sources.getByRole('link', { name: /Shop, Dine & Services: KLIA Terminal 1/, includeHidden: true }).first()).toHaveAttribute('href', /klia1\/shop-dine-services\/all/);
    await expect(main.getByRole('heading', { name: 'What the sources tell us' })).toHaveCount(0);

    await expect(countLine(page)).toHaveText('214 places · 120 shops · 94 places to eat');
    // Every place has a tile in the page; the first view shows 24 of them in their letter groups.
    await expect(main.locator('[data-outlet-tile]')).toHaveCount(214);
    await expect(main.locator('[data-directory-group]').first()).toHaveAttribute('data-directory-group', 'A');
    await expect(main.locator('[data-directory-group="C"] h3').first()).toContainText(/^C\s*\d+ places$/);
    const charlotte = main.getByRole('link', { name: /^Charlotte Tilbury,/, includeHidden: true });
    await expect(charlotte).toBeAttached();
    await expect(charlotte).toBeHidden();
    await main.locator('[data-reveal-button] button').click();
    await expect(charlotte).toBeVisible();
    await expect(main.locator('[data-reveal-button]')).toHaveCount(0);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expectNoAxeViolations(page);
  });

  test('search, kind and halal narrow the list and live in the URL', async ({ page }) => {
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
    // Round 15 (D-2): Kind alone keeps the first view of its own list (24 tiles, then "Show all 94").
    await expect(main.locator('[data-reveal-button] button')).toHaveText(/Show all 94, A to Z/);
    await expect(main.getByRole('link', { name: /^PAUL Le Cafe,/, includeHidden: true })).toBeAttached();
    await expect(main.getByRole('link', { name: /^Charlotte Tilbury,/, includeHidden: true })).toHaveCount(0);

    await chooseKind(page, /^All/);
    const filters = await filterScope(page);
    await filters.getByRole('switch', { name: 'Halal certified' }).click();
    await expect(page).toHaveURL(/halal=1/);
    await closeFilters(page);
    await expect(main.getByRole('link', { name: /^PAUL Le Cafe,/ })).toBeVisible();
    await expect(main.getByRole('link', { name: /^Eraman Duty-Free Mall,/ })).toHaveCount(0);
  });

  // Round 13 ("Places"), behaviour changed on purpose: Malaysia Airports' listing publishes hours for
  // most places, so "Open now" is offered and applied on the Kuala Lumpur clock (was: dropped with
  // the reason, C-05). A place without published hours never counts as open.
  test('honours the home page filters, with "open now" from published hours on the Kuala Lumpur clock', async ({ page }) => {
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
    const filters = await filterScope(page);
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

  test('near your gate groups outlets by schematic proximity, labelled as an estimate', async ({ page }) => {
    await page.goto('/en/kul/shop-dine', { timeout: 90_000 });
    const main = page.getByRole('main');
    const filters = await filterScope(page);
    const panel = filters.getByRole('region', { name: 'Near your gate' });
    await expect(async () => {
      await panel.getByRole('combobox', { name: 'Your gate area' }).selectOption({ label: 'Gates C, international' });
      await expect(page).toHaveURL(/gate=kul-t1-c/, { timeout: 1_000 });
    }).toPass();
    await closeFilters(page);
    const near = main.getByRole('region', { name: /^Near your gate area/ });
    await expect(near.getByRole('link', { name: /^Eraman Chocolate and Liquor Duty Free,/ })).toBeVisible();
    await expect(near.getByText('Estimated').first()).toBeVisible();
    // Round 15: the order is in Filters ("Order"), set to the gate's.
    await expect((await filterScope(page)).getByRole('combobox', { name: 'Order' })).toHaveValue('gate');
    await closeFilters(page);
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
  // on it. Round 14: the tile opens the outlet's page. Round 15 (spec 4.5, AP-SD glance panel): the
  // panel's "Terminal 1: 110 shops and restaurants" link to the plan's list left with the panel; the
  // Terminal map is one tap away in the Sections panel.
  test('PAUL Le Cafe shows its published location and opens the floor plan on it', async ({ page }) => {
    await page.goto('/en/kul/shop-dine', { timeout: 90_000, waitUntil: 'networkidle' });
    const main = page.getByRole('main');
    await expect(main.getByRole('link', { name: /Terminal 1: 110 shops and restaurants$/ })).toHaveCount(0);
    const tile = main.getByRole('link', { name: /^PAUL Le Cafe,/, includeHidden: true });
    await expect(tile).toHaveAttribute('href', '/en/kul/shop-dine/paul-le-cafe');
    await main.locator('[data-reveal-button] button').click();
    await tile.click();
    await expect(page).toHaveURL(/\/en\/kul\/shop-dine\/paul-le-cafe$/, { timeout: 30_000 });
    const outlet = page.getByRole('main');
    await expect(outlet).toContainText('Satellite Building, mezzanine, lot SAT-M-A17');
    await expect(outlet).toContainText('SATELLITE BUILDING MEZZANINE, SAT-M-A17');
    await expect(outlet).toContainText('Malaysia Airports’ shop and dine listing');
    // Round 14 (spec 6.5): the page's primary action, "Show on floor plan", opens the plan on the place.
    const link = outlet.getByRole('link', { name: 'Show on floor plan', exact: true });
    await expect(link).toHaveAttribute('href', '/en/kul/map?t=T1&level=SATM&poi=paul-le-cafe-sat-m-a17');
    await link.click();
    await expect(page).toHaveURL(/\/en\/kul\/map\?t=T1&level=SATM&poi=paul-le-cafe-sat-m-a17$/, { timeout: 30_000 });
    const place = page.getByRole('main').getByRole('region', { name: 'Paul Le Cafe' });
    await expect(place).toBeVisible();
    await expect(place).toContainText('SAT-M-A17');
    await expect(page.locator('[data-list-poi="paul-le-cafe-sat-m-a17"]')).toHaveAttribute('aria-current', 'true');
  });
});

/**
 * Round 14 (spec 6.5): an outlet's page. Round 15 (spec 3.8 Outlet, 4.5; the outlet test in
 * `round15-sections.spec.ts`), intended change: "‹ Shops and food", the h1 and one meta line (category ·
 * terminal · side of security, and the open status); one card with the plate (about 120 px), the
 * tag, the description and the actions; Details with Where and Hours only (the four rows that said
 * "Not published" are gone, BU-6h); the official directory line; "More in {category} (n) ›" as one
 * link (the row of four tiles is gone); Sources closed.
 */
test.describe('outlet page', () => {
  test('shows the meta line, the plate in its card, Where and Hours, sources and more in its category, and saves to my journey', async ({ page }) => {
    await page.goto('/en/kul/shop-dine/paul-le-cafe', { timeout: 90_000 });
    const main = page.getByRole('main');
    const h1 = main.getByRole('heading', { level: 1, name: 'PAUL Le Cafe' });
    await expect(h1).toBeVisible();
    await expect(page).toHaveTitle(/PAUL Le Cafe, KLIA Terminal 1/);
    // The way back is the page's own "‹ Shops and food" (no breadcrumb in the page).
    await expect(main.getByRole('navigation', { name: 'Breadcrumb' })).toHaveCount(0);
    await expect(main.locator('a.sec-back')).toHaveAttribute('href', '/en/kul/shop-dine');
    await expect(main.locator('a.sec-back')).toContainText('Shops and food');
    await expect(main.getByText('Cafe · KLIA Terminal 1 · After security', { exact: true })).toBeVisible();
    // The listing's hours, as on PAUL's directory tile (the page reads the same merged record).
    await expect(main.locator('[data-tile-status]').first()).toHaveText('Open 24 hours');

    // The card: the plate (the name in type, the halal chip in its corner) and the record's tag.
    const card = main.locator('[data-block="outlet-card"]');
    await expect(card).toHaveAttribute('data-answer', '');
    const plate = card.locator('[data-logo-plate]');
    await expect(plate).toHaveAttribute('data-logo-plate', 'type');
    await expect(plate).toContainText('PAUL Le Cafe');
    await expect(plate).toContainText('Halal');
    await expect(card.locator('[data-provenance="official"]')).toBeVisible();
    const plateBox = (await plate.boundingBox())!;
    const h1Box = (await h1.boundingBox())!;
    expect(plateBox.width, 'about 120 px').toBeLessThanOrEqual(130);
    expect(plateBox.y, 'under the h1').toBeGreaterThan(h1Box.y + h1Box.height);

    // Details: Where and Hours only, the published values.
    const facts = main.locator('[data-outlet-facts]');
    await expect(facts.locator('dt')).toHaveText(['Where', 'Hours']);
    await expect(facts.locator('[data-fact="where"] dd')).toContainText('Satellite Building, mezzanine, lot SAT-M-A17');
    await expect(facts.locator('[data-fact="hours"] dd')).toHaveText('Open 24 hours');
    await expect(main.getByText('Not published', { exact: true })).toHaveCount(0);

    // One Sources disclosure, closed, with the homepage the description comes from.
    const sources = main.locator('[data-sources]');
    await expect(sources).toHaveCount(1);
    await expect(sources).not.toHaveAttribute('open', '');
    await expect(sources.getByRole('link', { name: /KLIA Terminal 1 homepage/, includeHidden: true })).toBeAttached();

    // More in Cafes: one link to the directory filtered to the category, with its count.
    await expect(main.locator('[data-outlet-tile]')).toHaveCount(0);
    const more = main.getByRole('link', { name: /^More in Cafes/ });
    await expect(more).toHaveAttribute('href', '/en/kul/shop-dine?cat=cafes');
    await expect(more).toContainText(/\(\d+\)/);

    const save = main.getByRole('button', { name: 'Save to my journey' });
    await expect(save).toBeEnabled();
    await save.click();
    await expect(main.getByRole('button', { name: 'Saved to my journey' })).toHaveAttribute('aria-pressed', 'true');
    await expectNoHorizontalOverflow(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expectNoAxeViolations(page);
  });

  test('says where the place is not confirmed, and points to the plan when the place is not drawn', async ({ page }) => {
    await page.goto('/en/kul/shop-dine/7-eleven-cafe', { timeout: 90_000 });
    const main = page.getByRole('main');
    await expect(main.getByText('Convenience · KLIA Terminal 1', { exact: true })).toBeVisible();
    // I4 (spec 3.9 outlet: one meta line, "Open until 00:00" only where hours are known): the missing
    // hours are said once, in the Hours row, not again as a status in the meta line.
    await expect(main.locator('[data-tile-status]')).toHaveCount(0);
    // No point on the floor plan: no "Show on floor plan"; the Where row says so and links the plan.
    await expect(main.getByRole('link', { name: 'Show on floor plan', exact: true })).toHaveCount(0);
    const facts = main.locator('[data-outlet-facts]');
    await expect(facts.locator('dt')).toHaveText(['Where', 'Hours']);
    await expect(facts.locator('[data-fact="where"] dd')).toContainText('Not confirmed.');
    await expect(facts.locator('[data-fact="where"] dd')).toContainText('Not on the floor plan yet.');
    await expect(facts.locator('[data-fact="where"]').getByRole('link', { name: 'Open the terminal map' })).toHaveAttribute('href', '/en/kul/map?t=T1');
    // Hours not published, with where to check them in the same row (BU-6h, I4).
    await expect(facts.locator('[data-fact="hours"] dd')).toContainText('Not published');
    await expect(facts.locator('[data-fact="hours"]').getByRole('link', { name: /Official directory/ })).toHaveAttribute('href', /malaysiaairports\.com\.my/);
    // A mark the pipeline has not built yet: the name in type (the 7-Eleven file is still pending).
    await expect(main.locator('[data-block="outlet-card"] [data-logo-plate]')).toHaveAttribute('data-logo-plate', /^(type|mark)$/);
  });

  test('is published in Bahasa Malaysia too', async ({ page }) => {
    await page.goto('/ms/kul/shop-dine/gateway-klia2', { timeout: 90_000 });
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'gateway@klia2' })).toBeVisible();
    await expect(main.getByRole('heading', { level: 2, name: 'Butiran' })).toBeVisible();
    await expect(main.locator('[data-outlet-facts] dt')).toHaveText(['Lokasi', 'Waktu']);
    // Hours not published: said once, in the Hours row, with the official directory to check in that row.
    await expect(main.getByText('Tidak diterbitkan', { exact: true })).toHaveCount(1);
    await expect(main.locator('[data-fact="hours"] dd')).toContainText('Tidak diterbitkan');
    await expect(main.locator('[data-fact="hours"] dd a[href*="malaysiaairports.com.my"]')).toHaveCount(1);
    // The only shopping mall: no "More in" link, the way back to the directory instead.
    await expect(main.getByRole('link', { name: /^Lagi dalam/ })).toHaveCount(0);
    await expect(main.locator('a.sec-back')).toHaveAttribute('href', '/ms/kul/shop-dine');
    await expect(main.locator('a.sec-back')).toContainText('Kedai dan makanan');
    await expectNoAxeViolations(page);
  });
});

test.describe('lounges and rest', () => {
  // Round 14 (spec 4.4 grid 7): every card had a price slot saying "Not published" (C-11). Round 15
  // (spec 3.8 Lounges, BU-6h; PG-T12), intended change: one line above the list says it once for every
  // lounge, with who to ask, and no tile repeats it.
  test('says once, above the list, that access and prices are set by each lounge (C-11)', async ({ page }) => {
    await page.goto('/en/kul/lounges', { timeout: 90_000 });
    const main = page.getByRole('main');
    await expect(main.getByText('Access and prices are set by each lounge; check with your airline or the lounge.', { exact: true })).toHaveCount(1);
    const tile = main.locator('[data-lounge-tile]').filter({ has: page.getByRole('heading', { name: 'Plaza Premium Lounge', exact: true }) }).first();
    await expect(tile).toBeVisible();
    await expect(tile.locator('dt', { hasText: /^Price$/ })).toHaveCount(0);
    await expect(main.getByText('Not published', { exact: true })).toHaveCount(0);
  });

  // Round 15 (spec 3.8 Lounges; PG-T12), intended change: one list in groups by terminal and side of
  // security ("KLIA Terminal 1 · After security (8)"); the transit explainer moved to KLIA's Transit page
  // (its one home), linked from here; the list shows every terminal (the `?t=` filter went with the
  // terminal switch of round 14's page).
  test('lists lounges by terminal and side of security, and links the transit explainer', async ({ page }) => {
    await page.goto('/en/kul/lounges', { timeout: 90_000 });
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Lounges' })).toBeVisible();
    await expect(main.getByRole('heading', { level: 2, name: /^KLIA Terminal 1 · After security/ })).toBeVisible();
    await expect(main.getByRole('heading', { level: 2, name: /^KLIA Terminal 2 · After security/ })).toBeVisible();
    await expect(main.getByRole('heading', { level: 2, name: /^KLIA Terminal 2 · Before security/ })).toBeAttached();
    await expect(main.getByRole('heading', { name: 'Plaza Premium Lounge', exact: true })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'Travel Club Lounge', exact: true })).toBeAttached();
    await expect(main.getByRole('heading', { level: 2, name: 'Rest airside or landside?' })).toHaveCount(0);
    await expect(main.locator('a[href="/en/kul/transit#rest-airside-or-landside"]')).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('works for a single-terminal airport with operator links', async ({ page }) => {
    await page.goto('/en/pen/lounges', { timeout: 90_000 });
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Lounges' })).toBeVisible();
    await expect(main.getByRole('link', { name: /Operator’s page/ }).first()).toHaveAttribute('href', /plazapremiumlounge\.com/);
    await expectNoAxeViolations(page);
  });
});
