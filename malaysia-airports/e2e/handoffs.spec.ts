import { expect, test } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';

/**
 * Round 2: the cross-package hand-offs that kept backlog items partial (verification section 4,
 * item 6), the density pass (A-14) and the measurement switch (E-17). One test per hand-off,
 * named by its backlog id.
 */

test.describe('round 2 hand-offs', () => {
  // Round 15 (spec 4.4, 3.3; I2): the hub's "Services now" block went; a notice in effect shows on the
  // hub's one status line, and the service lines stay where they act: the transit planner's gate step
  // (D-08 below) and the flight page's security step (queue estimates, round15-sections PG-T10).
  test('B-01: the KLIA hub and the home show no service status block; the service lines stay in the steps', async ({ page }) => {
    await page.goto('/en/kul');
    const main = page.getByRole('main');
    await expect(main.getByRole('region', { name: 'Services now' })).toHaveCount(0);
    await expect(main.locator('[data-ops-service]')).toHaveCount(0);
    await expect(main.getByText('Status not available', { exact: false })).toHaveCount(0);

    await expectNoAxeViolations(page);
    // Round 15 (spec 4.2 SH-H2d): the home's "Services at KLIA now" row said nothing a passenger could
    // act on and is gone; the service lines stay on the airport (above), and a notice in effect shows
    // on the hub's status line.
    await page.goto('/en');
    await expect(page.getByRole('main').getByText('Services at KLIA now', { exact: false })).toHaveCount(0);
    await expect(page.getByRole('main').locator('[data-ops-service]')).toHaveCount(0);
  });

  // Round 15 (spec 3.8 Facilities, 4.4; I2): "Services you can book" left the hub; Fast Track is a row
  // of Facilities with one place per terminal (the ids the old links used) and its booking site.
  test('D-02: Facilities lists Fast Track per terminal with its booking site, and the hub has no booking block', async ({ page }) => {
    await page.goto('/en/kul');
    await expect(page.getByRole('main').getByRole('region', { name: 'Services you can book' })).toHaveCount(0);
    await page.goto('/en/kul/facilities#kul-t1-fast-track');
    const main = page.getByRole('main');
    for (const id of ['kul-t1-fast-track', 'kul-t2-fast-track']) {
      const place = main.locator(`[id="${id}"]`);
      await expect(place, id).toHaveCount(1);
      await expect(place.locator('a[href="https://www.myairportfasttrack.com/"]'), id).toHaveCount(1);
    }
    await expect(main.locator('#kul-t1-fast-track')).toBeVisible();
  });

  // Round 15 (spec HO-4, HO-T5; I2): the one line became the Sources and dates disclosure's second link,
  // "What we have not checked at KLIA ›", to the same single list.
  test('D-05: parking, facilities and transport point to the single list of gaps from their one Sources disclosure', async ({ page }) => {
    for (const section of ['parking', 'facilities', 'transport']) {
      await page.goto(`/en/kul/${section}`);
      const main = page.getByRole('main');
      await expect(main.locator('[data-sources]')).toHaveCount(1);
      await expect(main.locator('[data-sources] a[href="/en/about-this-prototype#gaps-kul"]')).toHaveCount(1);
      await expect(main.locator('[data-sources] a[href="/en/about-this-prototype#gaps-kul"]')).toHaveText(/What we have not checked at KLIA/);
      // The long note itself lives only on About this prototype.
      await expect(main.getByText('What this prototype has not verified at KLIA', { exact: true })).toHaveCount(0);
    }
  });

  // Round 15 (spec 3.8 Transit block 3, AP-TS4; I2): "Your plan" keeps its steps and drops the status
  // box, so the gate step no longer carries a live Aerotrain service line; the step itself still says how
  // to reach the C gates and what to do when the Aerotrain is closed.
  test('D-08: the transit gate step for Terminal 1 tells the Aerotrain route, with no status box', async ({ page }) => {
    await page.goto('/en/kul/transit?from=T2&to=T1&ticket=protected&arr=intl&dep=intl&layover=180');
    const main = page.getByRole('main');
    const step = main.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'Go to your gate' }) }).first();
    await expect(step).toContainText(/Take the Aerotrain from the Main Terminal Building to the Satellite Building/);
    await expect(step).toContainText(/If the Aerotrain is closed, follow the signs to the bus/);
    await expect(main.locator('[data-ops-service]')).toHaveCount(0);
  });

  test('D-09: Malay pages name the airport in Malay', async ({ page }) => {
    await page.goto('/ms/pen');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Lapangan Terbang Antarabangsa Pulau Pinang');
    await expect(page).toHaveTitle(/Lapangan Terbang Antarabangsa Pulau Pinang/);
    // Round 15 (spec 2.4): the local nav names the place in Malay.
    await expect(page.locator('[data-local-nav]').getByRole('link', { name: 'Pulau Pinang', exact: true })).toBeVisible();
    await page.goto('/ms/pen/transport');
    await expect(page).toHaveTitle(/Pulau Pinang/);
    // Round 15 (spec 3.13, D-9; I2): All 39 airports' tiles name the place, in Malay.
    await page.goto('/ms/airports');
    await expect(page.getByRole('main').getByRole('link', { name: /^Pulau Pinang/ }).first()).toBeVisible();
    // Verification round two: the board preview named the airport in English on /ms. Round 15: the
    // hub's departures preview (B1) names it in Malay; cited English source titles may still contain
    // the English name.
    await page.goto('/ms/pen');
    const preview = page.getByRole('main').locator('[data-block="departures-preview"]');
    await expect(preview.getByRole('link', { name: /Pulau Pinang/ }).first()).toBeVisible();
    await expect(preview.getByText('Penang International Airport', { exact: false })).toHaveCount(0);
  });

  // Round 15 (spec 4.2 SH-H5): the home's sample timeline is gone (the real one is on every flight
  // page and on My journey, built from the same rule, ARRIVAL_TIME_RULE). The rule's words live on the
  // Departing guide, which `src/content/content.test.ts` keeps equal to the rule's figures.
  test('D-13: the arrive-by rule reads on the Departing guide, and the home has no sample timeline', async ({ page }) => {
    await page.goto('/en/guides/departing');
    await expect(page.getByRole('main').getByText('at least 3 hours before an international flight and at least 2 hours before a domestic flight', { exact: false }).first()).toBeAttached();
    await page.goto('/en');
    await expect(page.getByRole('main').getByText('About 3 hours before an international flight', { exact: false })).toHaveCount(0);
  });

  test('B-09: the home flight search says so when the flight feed fails, with a retry', async ({ page }) => {
    // Closing fix (verification VA6 item 7), a test change: the feed comes back when "Try again" is
    // pressed, not when the test removes its failing route. Before, a refresh that landed between
    // `unroute` and the click (the 30-second one, about 1 run in 100) loaded the flights first, so
    // the error notice the test was about to click had already become a stale-data notice and the
    // click missed. Every request before the click still fails, so the notices cannot change under
    // the test; every assertion is as before.
    await page.route('**/flights/feed?**', async (route) => {
      const back = await page.evaluate(() => (window as unknown as { __feedBack?: boolean }).__feedBack === true).catch(() => false);
      return back ? route.fallback() : route.fulfill({ status: 503, body: 'unavailable' });
    });
    await page.goto('/en');
    // Round 15 (spec 3.2): the hero's one field, "Find a flight".
    const search = page.getByRole('search', { name: 'Find a flight' });
    await expect.poll(() => page.evaluate(() => Boolean((window as Window & { __maHydrated?: boolean }).__maHydrated))).toBe(true);
    await search.getByRole('searchbox').fill('MH');
    // Round 3 (E-03): the home's departures preview reads the same feed and says so too, so the
    // search's notice is looked up in the results the search box controls.
    await expect(search.getByRole('searchbox')).toHaveAttribute('aria-controls', /.+/);
    const results = page.locator(`[id="${await search.getByRole('searchbox').getAttribute('aria-controls')}"]`);
    const notice = results.locator('[data-feed-state="error"]');
    await expect(notice).toBeVisible({ timeout: 10_000 });
    await expect(notice).toContainText('We could not load flight information.');
    // The feed is back from the moment "Try again" is pressed (a document capture listener runs
    // before the page's own click handler, so the retry's request already finds it back).
    await page.evaluate(() =>
      document.addEventListener(
        'click',
        (event) => {
          const button = event.target instanceof Element ? event.target.closest('button') : null;
          if (button?.textContent?.trim() === 'Try again') (window as unknown as { __feedBack?: boolean }).__feedBack = true;
        },
        { capture: true },
      ),
    );
    await notice.getByRole('button', { name: 'Try again' }).click();
    await expect(results.locator('ul[aria-label="Departures"] > li').first()).toBeVisible({ timeout: 10_000 });
    await expect(results.locator('[data-feed-state="error"]')).toHaveCount(0);
  });

  test('B-15: the phone Search sheet offers the concierge', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'The Search sheet opens from the phone bar');
    await page.goto('/en');
    await page.getByRole('navigation', { name: 'Quick navigation' }).getByRole('button', { name: 'Search' }).click();
    await expect(page.getByRole('dialog').getByRole('option', { name: /Ask the concierge/ })).toBeVisible();
  });

  // Round 15 (spec 4.2 SH-H7): the home's shop strip is gone; its filters belong to the directory,
  // where they already are, and the Shops and food tile leads straight to it.
  test('C-05: the home has no shop filters; the Shops and food tile leads to the directory', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('ma:airport:v1', JSON.stringify({ airport: 'kul', terminal: 'T1' })));
    await page.goto('/en');
    await expect(page.getByRole('main').getByRole('group', { name: 'Filter food and shops' })).toHaveCount(0);
    await expect(page.locator('[data-block="explore"]').getByRole('link', { name: 'Shops and food' })).toHaveAttribute('href', '/en/kul/shop-dine');
  });

  // Round 15 (spec HO-3, HO-4, D-14; I2): "Official unless marked otherwise" lines went with round 2's
  // density pass; every fact keeps its own tag, at most one per row (BU-6b).
  test('A-14: facilities give every place exactly one tag, and no "unless marked otherwise" line', async ({ page }) => {
    await page.goto('/en/kul/facilities');
    const main = page.getByRole('main');
    await expect(main.getByText('unless marked otherwise', { exact: false })).toHaveCount(0);
    const counts = await main.locator('[data-entry]').evaluateAll((entries) => entries.map((entry) => entry.querySelectorAll('[data-tag]').length));
    expect(counts.length).toBeGreaterThan(20);
    expect(counts.every((count) => count === 1), counts.join(',')).toBe(true);
  });

  test('E-17: the privacy page describes the measurement and the switch turns it off', async ({ page }) => {
    await page.goto('/en/privacy#measurement');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { name: 'What we measure, and how to turn it off' })).toBeVisible();
    const toggle = main.getByRole('switch', { name: 'Count my visits in the anonymous totals' });
    await expect(toggle).toBeChecked();
    await toggle.click();
    await expect(toggle).not.toBeChecked();
    expect(await page.evaluate(() => localStorage.getItem('ma:measurement:v1'))).toContain('off');
    await expect(main.getByText('ma:measurement:v1').first()).toBeAttached();
  });
});
