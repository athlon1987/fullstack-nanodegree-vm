import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { AXE_TAGS as SHARED_AXE_TAGS } from './support/axe';

/**
 * Journeys for the ground transport planner (`/[lang]/[airport]/transport`) and parking
 * (`/[lang]/[airport]/parking`). Conventions as in `smoke.spec.ts`: role locators, a fresh context
 * per test, English dictionary values from `src/lib/i18n/features/transport.ts`.
 *
 * The browser clock is fixed, because which KLIA Ekspres fare applies depends on the date: the
 * content publishes RM 55 until 31 December 2026 and RM 65 from 1 January 2027.
 */

const AXE_TAGS = [...SHARED_AXE_TAGS];
const BEFORE_RISE = new Date('2026-11-17T10:00:00+08:00');
const AFTER_RISE = new Date('2027-01-02T10:00:00+08:00');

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

test.beforeEach(() => {
  test.setTimeout(120_000);
});

/**
 * Round 15 (spec 3.8 Transport; PG-T11), intended change: the page answers first with one card ("To KL
 * Sentral": KLIA Ekspres, 28 min, RM 55 until 31 Dec 2026, RM 65 from 1 Jan 2027), the scam rule once,
 * then "All options" as one card of rows that open (`<details id="transport-{record id}">`), sorted
 * by a select ("Going to", "Sort") kept in `?to=` and `?by=`; options that do not list the chosen
 * place follow with where they go. Round 14's planner cards, its table view, its "Not listed for"
 * region, the touting line in every taxi row and the "Not covered here yet" block are gone.
 */
const optionRows = (page: Page) => page.locator('main [data-block="transport-options"] details[data-row]');
const row = (page: Page, id: string) => page.locator(`main details#transport-${id}`);
async function openRow(page: Page, id: string) {
  const details = row(page, id);
  await details.locator('summary').click();
  await expect(details).toHaveAttribute('open', '');
  return details;
}

test.describe('transport planner', () => {
  test('ranks options for KL Sentral on today’s fare, shows the coming change, and passes axe', async ({ page }) => {
    await page.clock.setFixedTime(BEFORE_RISE);
    await page.goto('/en/kul/transport', { waitUntil: 'networkidle' });
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Transport' })).toBeVisible();
    await expect(main.getByRole('combobox', { name: 'Going to' })).toHaveValue('KL Sentral');
    await expect(main.getByRole('combobox', { name: 'Sort the options' })).toHaveValue('price');

    // The answer: the train, its time and both dated fares.
    const answer = main.locator('[data-block="transport-answer"]');
    await expect(answer.getByRole('heading', { level: 2, name: 'To KL Sentral' })).toBeVisible();
    await expect(answer).toContainText('KLIA Ekspres, non-stop train');
    await expect(answer).toContainText('28 min');
    await expect(answer).toContainText('Until 31 Dec 2026');
    await expect(answer).toContainText('RM 55');
    await expect(answer).toContainText('From 1 Jan 2027');
    await expect(answer).toContainText('RM 65');

    const list = main.getByRole('list', { name: /Ways to travel between KLIA and KL Sentral/ });
    await expect(list.locator('details[data-row]').first()).toHaveAttribute('id', 'transport-kul-klia-ekspres');
    await expect(list.locator('details[data-row]').first().locator('summary')).toContainText('RM 55');
    // An option with no published fare says who sets it (BU-6h), never "Not published".
    await expect(row(page, 'kul-t1-buses').locator('summary')).toContainText('Fare set by the operator');
    await expect(main.getByText('Not published', { exact: true })).toHaveCount(0);
    await expectNoHorizontalOverflow(page);
    await expectNoAxeViolations(page);
  });

  test('uses the new fare once it applies', async ({ page }) => {
    await page.clock.setFixedTime(AFTER_RISE);
    await page.goto('/en/kul/transport', { waitUntil: 'networkidle' });
    const first = optionRows(page).first();
    await expect(first).toHaveAttribute('id', 'transport-kul-klia-ekspres');
    await expect(first.locator('summary')).toContainText('RM 65');
    await expect(first.locator('summary')).not.toContainText('RM 55');
  });

  test('keeps choices in the URL and lists the options that do not serve a place after the others', async ({ page }) => {
    await page.clock.setFixedTime(BEFORE_RISE);
    await page.goto('/en/kul/transport', { waitUntil: 'networkidle' });
    const main = page.getByRole('main');
    const status = main.locator('[data-block="transport-options"] [role="status"]');
    await expect(status).toHaveText('4 options for KL Sentral, by lowest price.');

    await main.getByRole('combobox', { name: 'Sort the options' }).selectOption('convenience');
    await expect(page).toHaveURL(/by=convenience/);
    await expect(status).toHaveText('4 options for KL Sentral, by least effort.');
    // Round 14's table view is gone with the cards: `?view=table` is dropped from the address.
    await expect(main.getByRole('table')).toHaveCount(0);

    await main.getByRole('combobox', { name: 'Going to' }).selectOption('Salak Tinggi');
    await expect(page).toHaveURL(/to=Salak\+Tinggi/);
    await expect(status).toHaveText('3 options for Salak Tinggi, by least effort.');
    // The options that do not list Salak Tinggi follow the three that do, each saying where it goes.
    const ids = await optionRows(page).evaluateAll((rows) => rows.map((element) => element.id));
    expect(ids.indexOf('transport-kul-klia-ekspres')).toBeGreaterThanOrEqual(3);
    await expect(row(page, 'kul-klia-ekspres').locator('summary')).toContainText('Goes to KL Sentral');

    await page.reload({ waitUntil: 'networkidle' });
    await expect(main.getByRole('combobox', { name: 'Going to' })).toHaveValue('Salak Tinggi');
    await expect(main.getByRole('combobox', { name: 'Sort the options' })).toHaveValue('convenience');
    await expectNoAxeViolations(page);
  });

  test('explains changing terminals at KLIA: train fare, free shuttle stops, no airside link', async ({ page }) => {
    await page.goto('/en/kul/transport', { waitUntil: 'networkidle' });
    const section = page.getByRole('region', { name: 'Between the terminals' });
    // The one warning line, closed; it opens to the record's words.
    const warning = section.locator(':scope > details').first();
    await expect(warning.locator('summary')).toContainText('Changing terminals means leaving the secure area');
    await warning.locator('summary').click();
    await expect(warning).toContainText('There is no airside link between Terminal 1 and Terminal 2');
    await expect(row(page, 'kul-inter-terminal-train').locator('summary')).toContainText('RM 2');
    await expect(row(page, 'kul-inter-terminal-shuttle').locator('summary')).toContainText('Free');
    const shuttle = await openRow(page, 'kul-inter-terminal-shuttle');
    await expect(shuttle).toContainText('Bay A10, Level 1, Transportation Hub');
    await expect(shuttle).toContainText('Door 4, Level 1, Main Terminal Building');
    await expect(row(page, 'kul-t1-aerotrain').locator('summary')).toContainText('Inside Terminal 1: Aerotrain');
  });

  test('renders in Bahasa Malaysia', async ({ page }) => {
    await page.goto('/ms/kul/transport');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ms');
    await expect(page.getByRole('heading', { level: 1, name: 'Pengangkutan' })).toBeVisible();
    // C-02: the anti-touting rule is at the top in Malay too, with the Help answer.
    const rule = page.locator('main [data-block="scam-rule"]');
    await expect(rule).toContainText('Tempah teksi hanya di kaunter kupon');
    await expect(rule.getByRole('link', { name: /Amaran penipuan/ })).toHaveAttribute('href', '/ms/help/scams#scam-touts');
  });

  // C-02: the touting rule is said once, before the options (round 15, PG-T11: "the taxi scam rule appears
  // once on Transport"; round 14 also repeated it in the taxi and e-hailing cards).
  test('warns against touts once, before the options, lists the coupon taxi for KL Sentral and links to official tickets (C-02)', async ({ page }) => {
    await page.clock.setFixedTime(BEFORE_RISE);
    await page.goto('/en/kul/transport', { waitUntil: 'networkidle' });
    const main = page.getByRole('main');
    const rule = main.locator('[data-block="scam-rule"]');
    await expect(rule).toContainText('Book taxis only at the coupon counters.');
    await expect(rule.getByRole('link', { name: /Scam alerts/ })).toHaveAttribute('href', '/en/help/scams#scam-touts');
    await expect(main.getByText(/Book taxis only at the coupon counters/)).toHaveCount(1);
    const ruleBox = await rule.boundingBox();
    const optionsBox = await main.getByRole('heading', { name: 'All options' }).boundingBox();
    expect(ruleBox!.y).toBeLessThan(optionsBox!.y);

    const taxi = await openRow(page, 'kul-coupon-taxi');
    await expect(taxi.locator('summary')).toContainText('Airport taxi');
    await expect(taxi.locator('summary')).toContainText('Fare at the coupon counter');
    await expect(taxi).toContainText('Coupon counters: International Arrival Hall');
    const hailing = await openRow(page, 'kul-e-hailing');
    await expect(hailing).toContainText('meet your driver at the e-hailing pick-up area');
    // KLIA Transit does not stop at KL Sentral: it follows the others and says so.
    await expect(row(page, 'kul-klia-transit').locator('summary')).toContainText('Does not list KL Sentral');

    const ekspres = await openRow(page, 'kul-klia-ekspres');
    await expect(ekspres.getByRole('link', { name: /Tickets on the operator’s website/ })).toHaveAttribute('href', 'https://kliaekspres.com/');
    await page.evaluate(() => window.scrollTo(0, 0));
    await expectNoAxeViolations(page);
  });

  test('puts each section heading before its sub-headings (C-10)', async ({ page }) => {
    await page.goto('/en/kul/transport');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toBeVisible();
    const levels = await main.locator('h1, h2, h3, h4').evaluateAll((nodes) => nodes.filter((node) => (node as HTMLElement).offsetParent !== null).map((node) => Number(node.tagName.slice(1))));
    // No heading skips a level on the way down (an h3 right after an h1 would).
    for (let index = 1; index < levels.length; index += 1) expect(levels[index] - levels[index - 1], `heading ${index}`).toBeLessThanOrEqual(1);
    // Round 15: the three visible blocks, each an h2 under the h1 (BU-6i; "Not covered here yet" went).
    expect(levels).toEqual([1, 2, 2, 2]);
    await expect(main.getByRole('region', { name: 'Not covered here yet' })).toHaveCount(0);
  });
});

/**
 * Round 15 (spec 3.8 Parking; PG-T7), intended change: the answer is a 1 / 3 / 7 days / Other dates
 * switch with one row per car park on phones, and one table on desktops (round 14: "Prices at a
 * glance", the "Estimate your stay" calculator always open, four car-park cards and the inline "Where I
 * parked" form). The rate lines moved into the closed "What our sources say"; "Other dates" opens the
 * same estimate form in place (a journey link opens it with its dates); "Where I parked" is a sheet.
 */
const isPhone = (name: string) => name === 'phone';

test.describe('parking', () => {
  test('leads with the prices for 1, 3 and 7 days, keeps the warning in its row, estimates only a ceiling, and passes axe', async ({ page }, info) => {
    await page.clock.setFixedTime(BEFORE_RISE);
    await page.goto('/en/kul/parking', { waitUntil: 'networkidle' });
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Parking' })).toBeVisible();
    const answer = main.locator('[data-block="parking-answer"]');
    if (isPhone(info.project.name)) {
      // Long Term Car Park: published daily maximum, so "at most" RM 32, 96 and 224, one length at a time.
      const ltcp = answer.locator('details#car-park-kul-long-term-car-park > summary');
      await expect(ltcp).toContainText('RM 32');
      await answer.locator('label', { hasText: /^3 days$/ }).click();
      await expect(ltcp).toContainText('RM 96');
      await answer.locator('label', { hasText: /^7 days$/ }).click();
      await expect(ltcp).toContainText('RM 224');
      // Preferred Parking: its warning in its own row.
      await expect(answer.locator('details#car-park-kul-t1-preferred-parking > summary')).toContainText('Staying more than a day? Use the Long Term Car Park');
      // Each row opens to "Space now" with its Demo label.
      const row = answer.locator('details#car-park-kul-long-term-car-park');
      await row.locator('summary').click();
      await expect(row.locator('[data-demo-marker]')).toBeVisible();
    } else {
      const table = answer.getByRole('table', { name: /Car parks at KLIA: the most 1, 3 and 7 days can cost/ });
      await expect(table.getByRole('columnheader', { name: '7 days' })).toBeVisible();
      const ltcp = table.locator('tr[data-car-park="kul-long-term-car-park"]');
      await expect(ltcp).toContainText('RM 32');
      await expect(ltcp).toContainText('RM 96');
      await expect(ltcp).toContainText('RM 224');
      // Preferred Parking: no price, and its warning in its own row (D-06 states it as a rule).
      const preferred = table.locator('tr[data-car-park="kul-t1-preferred-parking"]');
      await expect(preferred).toContainText('No price published');
      await expect(preferred).toContainText('Staying more than a day? Use the Long Term Car Park');
      // Simulated space: one Demo label, in the "Space now" header.
      await expect(table.getByRole('columnheader', { name: /Space now/ }).locator('[data-demo-marker]')).toBeVisible();
    }
    // One line under the answer, with Malaysia Airports' parking page (round 13 item 5: not a booking page).
    await expect(main.getByText('Rates not verified: check the official page before you park.')).toBeVisible();
    await expect(main.getByRole('link', { name: /Official parking information/ })).toHaveAttribute('href', /malaysiaairports\.com\.my/);
    // Round 4 (6.1.3): every car park's rate status in the sentence the concierge and help FAQ use, now
    // in "What our sources say", inside the closed Sources and dates (spec 3.8 Parking block 2, I1).
    await expect(main.locator('[data-sources]')).not.toHaveAttribute('open', '');
    await expect(main.locator('details[data-block="sources-say"]')).toHaveCount(0);
    const said = main.locator('[data-sources] [data-sources-say]');
    await expect(said).toContainText('Rates not verified: klia.info (undated) gives RM 52 a day.');
    await expect(said).toContainText('Rates not verified: our sources give a daily maximum of RM 32; the hourly rates are not confirmed.');

    // "Other dates": the estimate form, which estimates only a ceiling.
    if (isPhone(info.project.name)) await answer.locator('label', { hasText: /^Other dates$/ }).click();
    else await answer.getByRole('button', { name: 'Other dates' }).click();
    await expect(main.getByRole('combobox', { name: 'Car park' }).first()).toHaveValue('kul-long-term-car-park');
    await expect(main.getByRole('status').filter({ hasText: 'At most RM 32' })).toBeVisible();
    await main.getByRole('button', { name: '3 days' }).click();
    await expect(main.getByRole('status').filter({ hasText: 'At most RM 96' })).toBeVisible();
    await expect(main.getByText(/^Your dates: .+ to .+\. Enter them on the official site/).filter({ visible: true })).toBeVisible();
    // A car park without a daily maximum gets no figure at all.
    await main.getByRole('combobox', { name: 'Car park' }).first().selectOption('kul-t1-car-park');
    await expect(main.getByRole('status').filter({ hasText: 'No estimate: rates not verified' })).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expectNoAxeViolations(page);
  });

  test('shows the prices in the first phone screen; the estimate form waits for "Other dates" (C-01)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/en/kul/parking', { waitUntil: 'networkidle' });
    const answer = page.getByRole('main').locator('[data-block="parking-answer"]');
    const first = answer.locator('details#car-park-kul-t1-car-park > summary');
    await expect(first).toBeVisible();
    const box = await first.boundingBox();
    // It starts inside the first screen, above the phone bar.
    expect(box!.y + box!.height).toBeLessThan(844 - 60);
    await expect(page.getByRole('main').getByRole('heading', { name: 'Estimate your stay' })).toBeHidden();
    await expectNoHorizontalOverflow(page);
  });

  test('opens "Other dates" with the dates a journey link carries (B-13, C-01)', async ({ page }) => {
    await page.clock.setFixedTime(BEFORE_RISE);
    await page.goto('/en/kul/parking?t=T1&from=2026-11-20T08%3A00%3A00%2B08%3A00&to=2026-11-23T08%3A00%3A00%2B08%3A00');
    const main = page.getByRole('main');
    // One estimate form is drawn at each width (the phone switch's, or the desktop table's).
    await expect(main.getByText('Dates filled in from your flight. Change them if your plans differ.').filter({ visible: true })).toBeVisible();
    await expect(main.getByLabel('Entry date').filter({ visible: true })).toHaveValue('2026-11-20');
    await expect(main.getByLabel('Exit date').filter({ visible: true })).toHaveValue('2026-11-23');
    await expect(main.getByRole('status').filter({ hasText: 'At most RM 96' })).toBeVisible();
  });

  test('remembers where I parked and shows it on My journey', async ({ page }) => {
    await page.goto('/en/kul/parking', { waitUntil: 'networkidle' });
    const main = page.getByRole('main');
    const chip = main.locator('[data-where-parked]');
    await chip.click();
    const form = page.getByRole('form', { name: 'Where I parked' });
    await expect(form).toBeVisible();
    await expect(async () => {
      await form.getByRole('combobox', { name: 'Car park' }).selectOption('kul-long-term-car-park');
      await form.getByRole('textbox', { name: /^Level/ }).fill('2');
      await form.getByRole('textbox', { name: /^Zone or bay/ }).fill('B-114');
      await form.getByRole('button', { name: 'Save where I parked' }).click();
      await expect(page.getByText('Saved on this device. You will find it in My journey.')).toBeVisible({ timeout: 2_000 });
    }).toPass();
    await expect(page.getByRole('heading', { name: 'Your saved note' })).toBeVisible();
    await expect(page.getByText('B-114')).toBeVisible();

    await page.getByRole('link', { name: 'Open My journey' }).click();
    await expect(page).toHaveURL(/\/en\/journey/);
    // Next.js keeps the parking page mounted but hidden; role queries skip it.
    await expect(page.getByRole('main').getByRole('definition').filter({ hasText: 'B-114' })).toBeVisible();
  });
});

test.describe('transit planner verdict (C-03)', () => {
  test('puts the verdict card under the form and before the steps, within one phone screen, and announces changes', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 664 });
    await page.goto('/en/kul/transit?from=T1&to=T2&ticket=self&arr=intl&dep=intl&layover=180');
    const main = page.getByRole('main');
    const verdict = main.getByRole('region', { name: 'Tight' });
    await expect(verdict).toBeVisible();
    await expect(verdict).toContainText('Your time sits inside our estimate');
    await expect(verdict).toContainText('Our estimate');
    await expect(verdict.getByRole('link', { name: /If it is tight: what to do/ })).toHaveAttribute('href', '#transit-late');

    const form = main.getByRole('form', { name: 'Plan your connection' });
    const last = await form.getByRole('combobox').last().boundingBox();
    const card = await verdict.boundingBox();
    const steps = await main.getByRole('heading', { name: /steps/i }).first().boundingBox();
    expect(card!.y).toBeGreaterThan(last!.y);
    expect(card!.y - (last!.y + last!.height)).toBeLessThan(664);
    expect(steps!.y).toBeGreaterThan(card!.y);

    // A change is announced politely with the new verdict.
    await form.getByRole('combobox').last().selectOption('720');
    await expect(main.getByRole('region', { name: 'Looks workable' })).toBeVisible();
    await expect(form.getByRole('status')).toContainText('Looks workable.');
  });
});
