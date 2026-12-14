import { expect, test, type Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';

/**
 * Round 13 (fifth review): the concierge answers place questions from the floor plans (location,
 * side of security, published hours read on the page clock, "Show on the floor plan"), answers in
 * the question's language, names queue estimates in its Demo label; search puts food before car
 * parks; a deep link to a place sets the header's terminal (gallery observation 22).
 */

/** A Kuala Lumpur morning: Caring Pharmacy (07:00 to 23:00) is open. */
const MORNING = new Date('2026-12-07T09:00:00+08:00');

test.beforeEach(async ({ page }, info) => {
  // One client address per test, so the concierge's rate limit never couples tests.
  const seed = [...`${info.title}${info.project.name}${info.retry}`].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 13);
  await page.setExtraHTTPHeaders({ 'x-e2e-client-ip': `10.213.${(seed >>> 8) % 250}.${(seed % 250) + 1}` });
  await page.clock.setFixedTime(MORNING);
});

const conversation = (page: Page) => page.getByRole('log', { name: /Conversation|Perbualan/ });

async function askTurn(page: Page, question: string, lang: 'en' | 'ms' = 'en') {
  const field = page.getByRole('textbox', { name: lang === 'en' ? 'Your question' : 'Soalan anda' });
  await expect(async () => {
    await field.fill(question, { timeout: 3000 });
    await field.press('Enter');
    await expect(conversation(page).getByRole('heading', { level: 3, name: question })).toBeVisible({ timeout: 5000 });
  }).toPass({ timeout: 45_000 });
  const turn = conversation(page).locator('ol > li').filter({ has: page.getByRole('heading', { level: 3, name: question }) });
  await expect(turn.locator('p.type-body-lg')).toBeVisible({ timeout: 30_000 });
  return turn;
}

test.describe('round 13: concierge grounded in the floor plans', () => {
  test('en: Caring Pharmacy leads with its lot, side of security and hours, open on the page clock', async ({ page }) => {
    await page.goto('/en/concierge');
    const turn = await askTurn(page, 'Where is Caring Pharmacy?');
    await expect(turn.locator('p.type-body-lg')).toHaveText(/^Caring Pharmacy is in KLIA Terminal 2: .*S2-3-A42, after security\. 07:00 to 23:00, open now by the published hours\./);
    await expect(turn.getByText('Open now', { exact: true }).first()).toBeVisible();
    const plan = turn.getByRole('link', { name: 'Show on the floor plan: Caring Pharmacy' });
    await expect(plan).toHaveAttribute('href', /\/en\/kul\/map\?t=T2&level=L3&poi=caring-pharmacy-s2-3-a42$/);
    await expectNoAxeViolations(page);
  });

  test('a Malay question on the English page is answered in Malay, marked lang="ms"', async ({ page }) => {
    await page.goto('/en/concierge');
    const turn = await askTurn(page, 'Di mana Kapten Batik?');
    const lead = turn.locator('p.type-body-lg');
    await expect(lead).toHaveText(/^Kapten Batik terletak di KLIA Terminal 1: .*SAT-P-A10/);
    await expect(lead).toHaveAttribute('lang', 'ms');
  });

  test('ms: the lift question says positions are not published and links the step-free route', async ({ page }) => {
    await page.goto('/ms/concierge');
    const turn = await askTurn(page, 'Adakah lif di pintu C?', 'ms');
    await expect(turn.locator('p.type-body-lg')).toHaveText(/^Kedudukan lif tidak diterbitkan oleh Malaysia Airports/);
    await expect(turn.locator('p.type-body-lg')).not.toHaveAttribute('lang', /./);
  });

  test('the queue answer\'s Demo label names queue estimates, not flight data', async ({ page }) => {
    await page.goto('/en/concierge');
    const turn = await askTurn(page, 'What is the queue at immigration at KLIA right now?');
    await expect(turn.getByText('This answer includes simulated queue estimates', { exact: false })).toBeVisible();
    await expect(turn.getByText('simulated flight data', { exact: false })).toHaveCount(0);
  });
});

test.describe('round 13: search and deep links', () => {
  test('"nasi lemak" leads with a place to eat, not car parks', async ({ page }) => {
    await page.goto('/en/search?q=nasi%20lemak');
    const first = page.locator('main section[aria-labelledby^="search-"]').first();
    await expect(first).toBeVisible({ timeout: 30_000 });
    await expect(first).toHaveAttribute('aria-labelledby', /^search-(outlet|place)$/);
  });

  test('a search result on the other terminal’s plan sets the header to that terminal (observation 22)', async ({ page }) => {
    await page.goto('/en/kul/map?t=T2');
    // Round 15 (spec 2.3): on airport pages the header's button is a quiet "Change" and names no
    // terminal; the page's own terminal switch shows the terminal (and the local nav will, B1).
    const switcher = page.locator('main input[type="radio"][value="T2"]').first();
    await expect(switcher).toBeChecked({ timeout: 30_000 });
    // The palette navigates inside the airport layout (a client navigation), as answer cards do.
    const dialog = page.getByRole('dialog', { name: 'Search' });
    await expect(async () => {
      await page.getByRole('button', { name: 'Search' }).first().click({ timeout: 3000 });
      await expect(dialog).toBeVisible({ timeout: 2000 });
    }).toPass({ timeout: 20_000 });
    await dialog.getByRole('combobox').fill('Kapten Batik');
    await dialog.getByRole('option', { name: /Kapten Batik/ }).first().click();
    await expect(page).toHaveURL(/t=T1.*poi=kapten-batik/);
    await expect(page.locator('main input[type="radio"][value="T1"]').first()).toBeChecked({ timeout: 15_000 });
  });
});
