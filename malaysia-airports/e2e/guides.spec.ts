import { expect, test, type Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';

/**
 * Journeys for the guides feature: Plan your journey guides, the transit planner, the help
 * centre and the accessibility hub. Conventions follow e2e/smoke.spec.ts: role locators, a fresh
 * context per test, English dictionary strings from src/lib/i18n/features/guides.ts.
 * The dev server compiles pages on first visit, so the first navigation can be slow.
 */

// The shared WCAG 2.2 AA scan (e2e/support/axe.ts) replaces this spec's own tag list.

async function expectNoHorizontalOverflow(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth, 'page scrolls sideways').toBeLessThanOrEqual(clientWidth);
}

test.describe.configure({ timeout: 120_000 });

// Round 15 (spec 3.18, 3.19, steps C4): the Travel guides index is the h1, one line and 12 equal tiles
// under 4 headings (no filter); a guide is "‹ Travel guides", its one label as h1, numbered steps with
// one tag each, "At specific airports" closed by airport, the "For your airport" and "Related" lines,
// and one Sources and dates.
test.describe('guides', () => {
  test('the index names every guide at a glance under 4 headings', async ({ page }) => {
    await page.goto('/en/guides');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Travel guides' })).toBeVisible();
    for (const heading of ['Before you fly', 'Borders and arriving', 'Extra needs', 'Changing planes']) await expect(main.getByRole('heading', { level: 2, name: heading })).toBeVisible();
    // Each tile is named by its words: the guide's label, then its step count.
    await expect(main.getByRole('link', { name: 'First time flying 10 steps', exact: true })).toHaveAttribute('href', '/en/guides/first-time');
    // D-18: the guide "Baggage" is "Packing and bags"; no tile is named "Baggage".
    await expect(main.getByRole('link', { name: /^Packing and bags \d+ steps$/ })).toHaveAttribute('href', '/en/guides/baggage');
    await expect(main.getByRole('link', { name: /^Baggage\b/ })).toHaveCount(0);
    await expect(main.getByRole('link', { name: 'Transit at KLIA', exact: true })).toHaveAttribute('href', '/en/kul/transit');
    await expect(main.getByRole('link', { name: 'Departing 6 steps', exact: true })).toHaveAttribute('href', '/en/guides/departing');
    await expect(main.getByRole('group')).toHaveCount(0);
    await expectNoAxeViolations(page);
    await expectNoHorizontalOverflow(page);
  });

  test('a guide shows ordered steps with one tag each, "Applies to" once, and its airport notes closed', async ({ page }) => {
    await page.goto('/en/guides/immigration-customs');
    const main = page.getByRole('main');
    await expect(main.getByRole('link', { name: 'Back to Travel guides' })).toHaveAttribute('href', '/en/guides');
    await expect(main.getByRole('heading', { level: 1, name: 'Immigration and customs' })).toBeVisible();
    const borneo = main.getByRole('list', { name: 'Steps: Flying between Peninsular Malaysia, Sabah and Sarawak' });
    await expect(borneo.getByRole('heading', { name: 'Arriving in Sabah: immigration applies' })).toBeVisible();
    // Every step of the section is for the Sabah and Sarawak rules: said once, under the heading.
    const section = main.getByRole('region', { name: 'Flying between Peninsular Malaysia, Sabah and Sarawak' });
    await expect(section.locator('[data-applies-to]')).toHaveCount(1);
    await expect(section.locator('[data-applies-to]')).toHaveText('Applies to: Domestic flights, Sabah and Sarawak rules');
    await expect(borneo.locator('[data-applies-to]')).toHaveCount(0);
    await expect(main.getByText('Official').first()).toBeVisible();
    await expect(main.getByText('Estimated').first()).toBeVisible();
    for (const step of await borneo.locator(':scope > li').all()) await expect(step.locator('[data-tag]')).toHaveCount(1);
    await expect(main.getByRole('heading', { name: 'At specific airports' })).toBeVisible();
    await expect(main.locator('details.guide-airport')).not.toHaveCount(0);
    for (const row of await main.locator('details.guide-airport').all()) await expect(row).not.toHaveAttribute('open', '');
    await expectNoAxeViolations(page);

    await page.goto('/ms/guides/immigration-customs');
    await expect(page.getByRole('heading', { level: 1, name: 'Imigresen dan kastam' })).toBeVisible();
  });

  test('an unknown guide is not found', async ({ page }) => {
    await page.goto('/en/guides/no-such-guide');
    await expect(page).toHaveTitle(/not found/i);
  });
});

test.describe('transit planner', () => {
  test('changing terminals switches to the landside steps and grades the time', async ({ page }) => {
    await page.goto('/en/kul/transit');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Transit and connections at KLIA' })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'You stay in the secure area' })).toBeVisible();

    await expect(async () => {
      await main.getByRole('group', { name: 'Your next flight leaves from' }).getByRole('radio', { name: 'Terminal 2' }).check({ force: true });
      await expect(main.getByRole('heading', { name: 'You change terminals: leave, travel and check in again' })).toBeVisible();
    }).toPass();
    const steps = main.getByRole('list', { name: 'Steps for your connection' });
    await expect(steps.getByRole('heading', { name: 'Travel to Terminal 2' })).toBeVisible();
    await expect(steps.getByRole('heading', { name: 'Check in again and drop your bags' })).toBeVisible();
    await expect(page).toHaveURL(/to=T2/);

    await main.getByRole('combobox', { name: /Time between flights/ }).selectOption('45');
    // The verdict heading; the planner's live status line repeats the words for screen readers.
    await expect(main.getByRole('heading', { name: 'Very tight' })).toBeVisible();
    await expect(main.getByText(/Confirm the minimum connection time with your airline/)).toBeVisible();
    await expect(main.getByRole('heading', { name: 'Changing terminals at KLIA' })).toBeVisible();
    await expectNoAxeViolations(page);
    await expectNoHorizontalOverflow(page);
  });

  test('a shared plan opens from the URL', async ({ page }) => {
    await page.goto('/en/kul/transit?from=T1&to=T1&ticket=self&arr=intl&dep=dom&layover=360');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { name: 'You leave the secure area and check in again' })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'With a long layover' })).toBeVisible();
  });

  test('another airport gets an honest page', async ({ page }) => {
    await page.goto('/en/pen/transit');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Transit and connections at Penang' })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'No verified transfer information for Penang yet' })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Open the KLIA transit planner' })).toBeVisible();
    await expectNoAxeViolations(page);
  });
});

// Round 15 (spec 3.14 to 3.16, step C1): the help centre is a title, one search, 9 topic tiles,
// 6 common questions and one contact row; each answer is a native disclosure that opens on its link.
test.describe('help centre', () => {
  test('search finds an answer and topics link through', async ({ page }) => {
    await page.goto('/en/help');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: /^(Help|How can we help\?)$/ })).toBeVisible();
    // A result names the question and where it lives (the moved Assistance questions: their new page).
    const result = main.locator('a.help-result', { hasText: 'How do I ask for a wheelchair?' });
    await expect(async () => {
      await main.getByRole('searchbox', { name: 'Search help' }).fill('wheelchair');
      await expect(result).toBeVisible();
    }).toPass();
    await expect(result).toHaveAccessibleName(/^How do I ask for a wheelchair\?\s*Assistance and accessibility$/);
    await expect(result).toHaveAttribute('href', '/en/accessibility#wheelchair-request');
    await main.getByRole('searchbox', { name: 'Search help' }).fill('');
    const topics = main.getByRole('list', { name: 'Help topics' });
    await expect(topics.getByRole('link', { name: 'Scam alerts' })).toHaveAttribute('href', '/en/help/scams');
    await expect(topics.getByRole('link', { name: 'Contact Malaysia Airports' })).toHaveAttribute('href', '/en/help/contact');
    // Clearing the search moves the common questions back into view: let their rise-in finish first
    // (a row mid-fade is not a contrast failure).
    await expect(page.locator('[data-reveal="playing"]')).toHaveCount(0);
    await expectNoAxeViolations(page);
    await expectNoHorizontalOverflow(page);
  });

  test('a deep link opens its answer', async ({ page }) => {
    await page.goto('/en/help/flights#flight-delay-refund');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Flights and disruption' })).toBeVisible();
    const item = main.locator('details#flight-delay-refund');
    await expect(item).toHaveAttribute('open', '');
    await expect(item.locator('summary')).toHaveText('Can I get a refund if my flight is delayed by five hours or more?');
    await expect(item.getByText(/Malaysian Aviation Commission \(Mavcom\) says airlines must offer/)).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('feedback topic shows the escalation steps, and its answer links the official feedback site', async ({ page }) => {
    await page.goto('/en/help/feedback');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { name: 'If it is not resolved' })).toBeVisible();
    // The step's "Read the answer" opens the answer that names the official channel.
    await main.getByRole('region', { name: 'If it is not resolved' }).getByRole('link', { name: 'Read the answer' }).first().click();
    await expect(main.locator('details#airport-feedback')).toHaveAttribute('open', '');
    await expect(main.locator('details#airport-feedback').getByRole('link', { name: /Malaysia Airports feedback site/ })).toBeVisible();
  });
});

// Round 15 (spec 3.27, step C5): the short assistance hub. The Butterfly Effect's steps live in the
// hidden-disabilities guide only; the statement has its own page; My needs lives on My journey.
test.describe('accessibility hub', () => {
  test('assistance, the guides, facilities, display settings and the statement row', async ({ page }) => {
    await page.goto('/en/accessibility');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Assistance and accessibility' })).toBeVisible();
    await expect(main.getByRole('heading', { level: 2, name: 'Ask for assistance' })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Autism, ADHD and other hidden disabilities' })).toHaveAttribute('href', '/en/guides/neurodivergent');
    await expect(main.getByRole('heading', { level: 2, name: 'Display settings' })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Accessibility statement' })).toHaveAttribute('href', '/en/accessibility/statement');
    await expect(main.getByRole('heading', { name: 'Hidden disabilities: the Butterfly Effect' })).toHaveCount(0);
    await expectNoAxeViolations(page);

    await expect(async () => {
      await main.getByRole('group', { name: 'Text size' }).getByRole('radio', { name: 'Largest' }).check({ force: true });
      await expect(page.locator('html')).toHaveAttribute('data-text-size', '125');
    }).toPass();
    await expectNoHorizontalOverflow(page);
  });
});

test.describe('fix round D', () => {
  // Round 15 (spec 3.14 replaces D-15): the phone's first screen is the search and the 9 topics, one
  // of them "Contact Malaysia Airports"; the number is the first row of that page, a tap target, and
  // the help centre's contact row (`#contacts`) follows the common questions.
  test('Help reaches a tappable Malaysia Airports number from the first phone screen (D-15, spec 3.14)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/en/help');
    const tile = page.getByRole('main').getByRole('list', { name: 'Help topics' }).getByRole('link', { name: 'Contact Malaysia Airports' });
    const tileBox = (await tile.boundingBox())!;
    expect(tileBox.y + tileBox.height, 'the Contact tile is in the first screen').toBeLessThanOrEqual(844);
    await expect(page.locator('#contacts').getByRole('link', { name: '+60 3 8777 0000' })).toHaveAttribute('href', 'tel:+60387770000');
    await expectNoAxeViolations(page);
    await expectNoHorizontalOverflow(page);
    await tile.click();
    await expect(page).toHaveURL(/\/en\/help\/contact$/);
    const link = page.locator('#contact-malaysia-airports > li').first().getByRole('link');
    await expect(link).toHaveAttribute('href', 'tel:+60387770000');
    const box = (await link.boundingBox())!;
    expect(box.y + box.height, 'number is in the first screen').toBeLessThanOrEqual(844);
    expect(box.height, 'tap target').toBeGreaterThanOrEqual(44);
    await expectNoAxeViolations(page);
  });

  // Round 15 (spec 3.27, HC-AC5): the toilets row says who to ask; the list of what is missing has one
  // home, About this prototype #gaps-kul (it was copied word for word on /accessibility).
  test('accessibility hub: no map link while toilets are unpublished; what is missing is listed once, on About this prototype (D-04, D-11)', async ({ page }) => {
    await page.goto('/en/accessibility');
    const main = page.getByRole('main');
    await expect(main.getByRole('link', { name: 'Show on the map' })).toHaveCount(0);
    await expect(main.getByText('Accessible toilets: ask at an information counter')).toBeVisible();
    await expect(main.getByRole('link', { name: /Official special assistance page/ })).toHaveAttribute('href', /special-assistance/);
    await expect(main.getByRole('heading', { level: 2, name: 'Not published yet' })).toHaveCount(0);
    await expect(main.getByText(/including AirAsia, AirAsia X and Batik Air/)).toHaveCount(0);
    await expectNoAxeViolations(page);

    await page.goto('/en/about-this-prototype#gaps-kul');
    const kul = page.locator('#gaps-kul');
    await expect(kul).toHaveAttribute('open', '');
    await expect(kul.getByText(/including AirAsia, AirAsia X and Batik Air/)).toBeVisible();
    await expect(kul.getByText('CARE live chat hours: not published in our sources.')).toBeVisible();
    await expectNoAxeViolations(page);
  });

  // Round 15 (spec 3.19): the airport notes are closed rows by airport ("At KLIA (2)"); open KLIA's first.
  test('departing guide shows the passport-control note for Malaysian citizens; Malay sources are in Malay (D-03, D-07)', async ({ page }) => {
    await page.goto('/en/guides/departing');
    await page.getByRole('main').locator('details#guide-at-kul > summary').click();
    await expect(page.getByRole('main').getByRole('heading', { name: 'Leaving Malaysia: passport control for Malaysian citizens' })).toBeVisible();
    await page.goto('/ms/guides/departing');
    const main = page.getByRole('main');
    await main.locator('details#guide-at-kul > summary').click();
    await expect(main.getByRole('heading', { name: 'Meninggalkan Malaysia: kawalan pasport bagi warganegara Malaysia' })).toBeVisible();
    const html = await main.innerHTML();
    expect(html).not.toContain('(as summarised in search results)');
    expect(html).not.toContain('Source undated');
    expect(html).not.toContain('This prototype (not an official source)');
    expect(html).toContain('Prototaip ini (bukan sumber rasmi)');
  });

  // Round 15 (spec 3.29 item 5): one closed row per airport, opened by its fragment.
  test('About this prototype lists what is not verified, once per airport (D-05)', async ({ page }) => {
    await page.goto('/en/about-this-prototype#gaps-kul');
    const kul = page.locator('#gaps-kul');
    await expect(kul).toHaveAttribute('open', '');
    await expect(kul.getByRole('heading', { name: 'What this prototype has not verified at KLIA' })).toBeVisible();
    // Round 11 (floor plans: data): the KLIA note was re-checked when the floor plans were added.
    await expect(kul.getByText(/Checked against this site on 5 December 2026/)).toBeVisible();
    await expect(page.locator('#gaps-pen')).toBeAttached();
    await expectNoAxeViolations(page);
  });

  test('KLIA facilities list Fast Track with its booking link (D-02)', async ({ page }) => {
    await page.goto('/en/kul/facilities');
    const main = page.getByRole('main');
    // Intended change (redesign three, phone page length): below 768 px each group shows its first
    // card and keeps the rest behind "Show N more"; Fast Track is the second card of "Other".
    // The server HTML shows two cards per group; a phone moves the second into the disclosure once
    // loaded, so wait for that summary rather than sampling it once.
    if (page.viewportSize()!.width < 768) await main.locator('summary', { hasText: 'Show 2 more: Other' }).click();
    await expect(main.getByRole('heading', { name: 'Fast Track' }).first()).toBeVisible();
    // Round 14 (spec 4.2.7, intended change): the card shows the description's first sentence; the
    // whole description, with what is not published, is in the group's "All details" below its cards.
    // The directory is drawn again once it has read the URL (its filters), which replaces the
    // disclosure: open it until its text shows.
    const details = main.locator('[data-facility-details="kul-t1-fast-track"]').getByText(/Not published in our sources: what it includes/);
    await expect(async () => {
      if (!(await details.isVisible())) await main.locator('summary', { hasText: 'All details: Other' }).click({ timeout: 3_000 });
      await expect(details).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 30_000 });
  });
});
