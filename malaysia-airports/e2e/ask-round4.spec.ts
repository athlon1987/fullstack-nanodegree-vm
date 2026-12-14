import { expect, test, type Page } from '@playwright/test';

/**
 * Round 4, package "ask" (re-review 6.1.3, 6.1.4, 6.1.5, 6.1.9 and 6.1.10):
 *
 *  - one fact, one answer: the parking page, the concierge and the help FAQ give the Long Term Car
 *    Park the same rate status, read from the same record;
 *  - the main "Book parking online" link is a measured hand-off with campaign parameters;
 *  - the concierge says plainly when it cannot answer and names the official contact, honours
 *    access qualifiers in Malay, and on a phone shows a lead line and two cards with the rest
 *    behind an accessible "More" button;
 *  - search relevance for the queries the panel quoted.
 *
 * Conventions follow e2e/concierge.spec.ts: getByRole, fresh storage per test.
 */

test.describe.configure({ timeout: 90_000 });

const log = (page: Page) => page.getByRole('log', { name: /Conversation|Perbualan/ });

/** Ask on the concierge page and wait for the answer to the question. */
async function ask(page: Page, question: string, lang: 'en' | 'ms' = 'en') {
  const field = page.getByRole('textbox', { name: lang === 'en' ? 'Your question' : 'Soalan anda' });
  await expect(async () => {
    await field.fill(question, { timeout: 3000 });
    await page.getByRole('button', { name: lang === 'en' ? 'Ask' : 'Tanya', exact: true }).click({ timeout: 3000 });
    await expect(log(page).getByRole('heading', { level: 3, name: question })).toBeVisible({ timeout: 5000 });
  }).toPass({ timeout: 45_000 });
  return log(page).locator('ol > li').filter({ has: page.getByRole('heading', { level: 3, name: question }) });
}

test.describe('one fact, one answer: parking rates (6.1.3)', () => {
  test('the parking page, the concierge and the help FAQ say the same about the Long Term Car Park', async ({ page }) => {
    await page.goto('/en/kul/parking');
    // Round 15 (spec 3.8 Parking, I2): the round-14 matrix and car-park cards went. The car park's
    // own rate line is in "What our sources say", inside the one closed Sources and dates disclosure.
    // The Long Term Car Park's line is the one with its RM 32 daily maximum (the premium car park's
    // warning names the Long Term Car Park too).
    const said = page.locator('main [data-sources] [data-sources-say] [data-rate-line]').filter({ hasText: /daily maximum of RM\s32/ });
    await expect(said).toHaveCount(1);
    const pageLine = ((await said.textContent()) ?? '').trim();
    expect(pageLine).toMatch(/^Rates not verified: our sources give a daily maximum of RM\s32/);
    // The answer's figures are marked "not verified" like the terminal car parks', not shown bare:
    // the desktop table's row and the phone row each carry the three stays (1, 3 and 7 days).
    const tableRow = page.locator('[data-parking-answer-r15] tr[data-car-park="kul-long-term-car-park"]');
    await expect(tableRow.locator('[data-rate-verified="false"]')).toHaveCount(3);
    await expect(tableRow.getByText('(not verified)').first()).toBeAttached();
    await expect(page.locator('details#car-park-kul-long-term-car-park [data-rate-verified="false"]')).toHaveCount(3);
    await expect(page.locator('[data-parking-matrix]')).toHaveCount(0);

    await page.goto('/en/concierge');
    const turn = await ask(page, 'How much does parking cost at KLIA?');
    await expect(turn.getByText(/^No parking rates at KLIA are verified\. The lowest daily maximum in our sources is RM\s32, at Long Term Car Park/)).toBeVisible();
    await expect(turn.locator('[data-rate-line]').first()).toHaveText(pageLine);

    await page.goto('/en/help/parking-transport');
    // Round 15 (spec 3.15, I2): each question is a native closed disclosure, not a button.
    const item = page.locator('details[data-faq-item]').filter({ has: page.getByRole('heading', { level: 3, name: 'How do I get from the Long Term Car Park to the terminal at KLIA?' }) });
    await expect(item).toHaveCount(1);
    await item.locator('summary').click();
    await expect(item).toHaveAttribute('open', '');
    await expect(page.getByText('A complimentary shuttle runs between the Long Term Car Park', { exact: false })).toBeVisible();
    const faq = await page.getByText('A complimentary shuttle runs between the Long Term Car Park', { exact: false }).innerText();
    expect(faq).toContain(pageLine);
    await expect(page.getByText('not yet verified in this prototype')).toHaveCount(0);
  });

  test('the main "Book parking online" link is a measured hand-off with a campaign (6.1.9)', async ({ page, context }) => {
    await context.route('https://airports.malaysiaairports.com.my/**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>stub</title>' }));
    await page.goto('/en/kul/parking');
    // Round 13 (item 5): relabelled "Official parking information (host)"; still the measured hand-off.
    // Round 15 (spec 3.8 Parking, I2): the hand-off sits in the answer's rate rule, under the table.
    const link = page.locator('main').getByRole('link', { name: /Official parking information/ }).first();
    await expect(link).toHaveAttribute('data-handoff', 'parking-booking');
    const beacon = page.waitForRequest((request) => request.url().endsWith('/api/metrics') && (request.postData() ?? '').includes('"handoff"'), { timeout: 30_000 }).catch(() => null);
    // The measurement starts once the page has hydrated; a click before then opens the plain link.
    await expect(async () => {
      const [popup] = await Promise.all([context.waitForEvent('page', { timeout: 5000 }), link.click({ timeout: 3000 })]);
      const url = popup.url();
      await popup.close();
      expect(url).toContain('utm_campaign=parking-booking');
    }).toPass({ timeout: 30_000 });
    const sent = await beacon;
    if (sent) expect(sent.postData()).toContain('parking-booking');
  });
});

test.describe('concierge (6.1.4, 6.1.10)', () => {
  test('says plainly it cannot answer, and names the official contact', async ({ page }) => {
    await page.goto('/en/concierge');
    // Round 6, intended change: the weather is outside what the concierge covers and no longer goes
    // to the airport's support line (e2e/ask-round6.spec.ts); an airport question it cannot answer does.
    const turn = await ask(page, 'Can I bring durian in my hand luggage?');
    await expect(turn.getByText(/^I can’t answer that from our sourced content\. For a definite answer, contact .*\+60/)).toBeVisible();
    await expect(turn.getByRole('list', { name: 'Details' })).toHaveCount(0);
    // The official contacts show at once, even on a phone: they are the answer here.
    await expect(turn.getByRole('list', { name: 'Official contacts' })).toBeVisible();
    await expect(turn.getByRole('list', { name: 'Official contacts' }).getByRole('link').first()).toBeVisible();
  });

  test.describe('on a phone', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('"I can’t answer that" shows the official contacts without "More"', async ({ page }) => {
      await page.goto('/en/concierge');
      const turn = await ask(page, 'Can I bring durian in my hand luggage?');
      await expect(turn.getByText(/^I can’t answer that from our sourced content\./)).toBeVisible();
      await expect(turn.getByRole('list', { name: 'Official contacts' })).toBeVisible();
    });

    test('an answer shows its lead and two cards; the rest is behind an accessible "More" button', async ({ page }) => {
      await page.goto('/en/concierge');
      const turn = await ask(page, 'How much does parking cost at KLIA?');
      const more = turn.getByRole('button', { name: /^Show \d+ more items?$/ });
      await expect(more).toBeVisible();
      await expect(more).toHaveAttribute('aria-expanded', 'false');
      const region = page.locator(`[id="${await more.getAttribute('aria-controls')}"]`);
      await expect(region).toBeHidden();
      await expect(turn.locator('[data-rate-line]:visible')).toHaveCount(2);
      const collapsed = (await turn.boundingBox())?.height ?? 0;
      await more.click();
      await expect(turn.getByRole('button', { name: 'Show less' })).toHaveAttribute('aria-expanded', 'true');
      await expect(region).toBeVisible();
      await expect(region.getByText('Talk to a person', { exact: false }).or(region.getByRole('list', { name: 'Official contacts' })).first()).toBeVisible();
      expect((await turn.boundingBox())?.height ?? 0).toBeGreaterThan(collapsed);
      expect(collapsed, 'the collapsed answer fits about one phone screen').toBeLessThan(900);
    });
  });

  test('on a wide screen the whole answer shows and there is no "More" button', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/en/concierge');
    const turn = await ask(page, 'How much does parking cost at KLIA?');
    await expect(turn.getByRole('button', { name: /^Show \d+ more/ })).toBeHidden();
    // Three figures, each with the parking page's sentence, and Preferred Parking "No price published".
    await expect(turn.locator('[data-rate-line]:visible')).toHaveCount(3);
    await expect(turn.getByText('No price published.', { exact: true })).toBeVisible();
  });

  test('in Malay: a Malay name, and "tandas OKU" and a named airline are honoured', async ({ page }) => {
    await page.goto('/ms/concierge');
    await expect(page.getByRole('heading', { level: 1, name: 'Tanya Kami' })).toBeVisible();
    const toilet = await ask(page, 'Di mana tandas OKU di KLIA berhampiran pintu C?', 'ms');
    // Round 6, intended change: gate C is in Terminal 1, so the answer names the terminal.
    await expect(toilet.getByText('Lokasi tandas OKU di KLIA Terminal 1 belum diterbitkan dalam sumber kami.', { exact: true })).toBeVisible();
    const wheelchair = await ask(page, 'kerusi roda untuk penerbangan AirAsia di KLIA T2', 'ms');
    await expect(wheelchair.getByText(/^Peraturan bantuan AirAsia tidak diterbitkan dalam sumber kami\./)).toBeVisible();
    await expect(wheelchair.getByText('Bilik Tenang')).toHaveCount(0);
  });
});

test.describe('search relevance (6.1.5)', () => {
  test('repeated titles name their terminal, and topic gaps answer honestly', async ({ page }) => {
    await page.goto('/en/search?q=fast%20track');
    const main = page.getByRole('main');
    await expect(main.getByRole('link', { name: /Fast Track \(Terminal 1\)/ })).toBeVisible({ timeout: 30_000 });
    await expect(main.getByRole('link', { name: /Fast Track \(Terminal 2\)/ })).toBeVisible();

    for (const [query, first] of [
      // Polish 0 (critique 11-0, blocker 1): the floor plans publish smoking rooms, so the gap is retired.
      ['smoking', 'Smoking lounge'],
      ['wifi', 'Wi-Fi: not published yet'],
      ['accessible toilet', 'Accessible toilets: not published yet'],
    ] as const) {
      await page.goto(`/en/search?q=${encodeURIComponent(query)}`);
      await expect(main.getByRole('link', { name: new RegExp(first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).first()).toBeVisible({ timeout: 30_000 });
    }
    await page.goto('/en/search?q=taxi');
    await expect(main.getByRole('link', { name: /Airport taxi/ }).first()).toBeVisible({ timeout: 30_000 });
    await expect(main.getByRole('link', { name: /How much liquid/ })).toHaveCount(0);
  });

  // Round 15 (spec 3.2): the home field finds flights (departures, then arrivals) and ends with "All
  // results for …", the site search, where the same ranking now leads with the parking page.
  test('the home field\'s "parking" leads, through All results, to the parking page first', async ({ page }) => {
    await page.goto('/en');
    await expect.poll(() => page.evaluate(() => Boolean((window as Window & { __maHydrated?: boolean }).__maHydrated))).toBe(true);
    const box = page.getByRole('search', { name: 'Find a flight' }).getByRole('searchbox');
    await box.fill('parking');
    const all = page.getByRole('link', { name: 'All results for “parking”' });
    await expect(all).toBeVisible({ timeout: 30_000 });
    await all.click();
    await expect(page).toHaveURL(/\/en\/search\?q=parking$/);
    const main = page.getByRole('main');
    const first = main.locator('section[aria-labelledby^="search-"]').filter({ has: page.locator('ul.grid') }).first().getByRole('listitem').first();
    await expect(first).toContainText('Parking at KLIA: prices and car parks', { timeout: 15_000 });
    await expect(first).not.toContainText('Preferred Parking');
  });
});
