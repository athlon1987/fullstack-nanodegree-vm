import { expect, test, type Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
import { MORNING } from './support/round14-b';
import { SAMPLE_FLIGHT, SAMPLE_OUTLET } from './support/round15';

/**
 * Round 15, stream B, step B4 (docs/design/round15-spec.md 3.6 to 3.9, 4.5; mockups transport-*):
 * the section template and every section.
 *
 * - PG-T5: every section page has one h1 equal to its label (EN and MS), no eyebrow, no photo band.
 * - BU-T9 (PG-5b): the answer (`[data-answer]`) starts on the first screen: top < 600 px at 390, < 700
 *   px at 1440.
 * - BU-T13 (BU-6i): at most 6 visible h2 in main, the Sources and dates disclosure not counted.
 * - HO-5 (PG-5g): one Sources and dates disclosure, closed, with "What the labels mean" and the
 *   airport's gaps link.
 * - PG-T7 Parking, PG-T9 Facilities, PG-T10 flight detail, PG-T11 Transport, PG-T12 Lounges.
 * - Transit at KLIA (planner), Kota Kinabalu and Kuching (facts), Penang (short page, noindex).
 * - The board's one Filter (sheet on phones, popover on desktop), Pause as an icon, Meeting someone?
 *   on Arrivals (PG-T6's board half).
 * - The map's side panel and the closed "Not on the plan"; the outlet page.
 * - Round-14 leftovers fixed in this step: the round airline mark on the phone plate, "Gates A and B"
 *   at the start of a tile line, dates kept on one line on the operations lines.
 *
 * Run against a production build, both projects.
 */

const LABELS: Record<string, { en: string; ms: string }> = {
  flights: { en: 'Flights', ms: 'Penerbangan' },
  map: { en: 'Terminal map', ms: 'Peta terminal' },
  facilities: { en: 'Facilities', ms: 'Kemudahan' },
  lounges: { en: 'Lounges', ms: 'Ruang menunggu' },
  transit: { en: 'Transit', ms: 'Transit' },
  transport: { en: 'Transport', ms: 'Pengangkutan' },
  parking: { en: 'Parking', ms: 'Parkir' },
};

/** The section pages of B4 with their section (the shops directory is B2's). */
const SECTION_PAGES: readonly [string, string][] = [
  ['/kul/flights', 'flights'],
  ['/kul/map', 'map'],
  ['/kul/facilities', 'facilities'],
  ['/kul/lounges', 'lounges'],
  ['/kul/transit', 'transit'],
  ['/kul/transport', 'transport'],
  ['/kul/parking', 'parking'],
  ['/pen/transport', 'transport'],
  ['/pen/map', 'map'],
  ['/bki/transit', 'transit'],
  ['/kch/transit', 'transit'],
];

const isPhone = (name: string) => name.includes('phone');

async function settle(page: Page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => window.scrollTo(0, 0));
}

test.describe('PG-T5, BU-T9, BU-T13, HO-5: the section template', () => {
  for (const [path, section] of SECTION_PAGES) {
    test(`${path}: h1 is the label, the answer starts on the first screen, at most 6 h2, one Sources disclosure`, async ({ page }, info) => {
      for (const lang of ['en', 'ms'] as const) {
        await page.goto(`/${lang}${path}`);
        await settle(page);
        const main = page.locator('main');
        const h1 = main.locator('h1');
        await expect(h1).toHaveCount(1);
        expect((await h1.textContent())?.replace(/­/g, '').trim()).toBe(LABELS[section][lang]);
        await expect(main.locator('.type-eyebrow')).toHaveCount(0);
        await expect(page.locator('[data-place-band]')).toHaveCount(0);

        const answer = main.locator('[data-answer]').first();
        await expect(answer).toBeAttached();
        const top = await answer.evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
        expect(top, `${lang}${path} answer top`).toBeLessThan(isPhone(info.project.name) ? 600 : 700);

        const h2 = await main.evaluate((element) =>
          [...element.querySelectorAll('h2')].filter((heading) => !heading.closest('[data-sources]') && heading.getClientRects().length > 0 && getComputedStyle(heading).visibility !== 'hidden').map((heading) => heading.textContent?.trim()),
        );
        expect(h2.length, `${lang}${path} visible h2: ${h2.join(' | ')}`).toBeLessThanOrEqual(6);
      }
      // One closed Sources and dates disclosure, with the labels and the airport's gaps link (HO-5).
      // The board has none (spec 3.8 board blocks 1 to 8: its Demo line says what the data is).
      if (section === 'flights') return;
      await page.goto(`/en${path}`);
      await settle(page);
      const sources = page.locator('main [data-sources]');
      await expect(sources).toHaveCount(1);
      await expect(sources).not.toHaveAttribute('open', '');
      await expect(sources.locator('a[href="/en/about-this-prototype#labels"]')).toHaveCount(1);
      await expect(sources.locator('a[href^="/en/about-this-prototype#gaps"]')).toHaveCount(1);
    });
  }
});

test.describe('PG-T11: Transport', () => {
  test('KLIA: the answer card, the one scam rule, rows with record ids, and the only copy of the terminal change', async ({ page }, info) => {
    await page.goto('/en/kul/transport');
    await settle(page);
    const answer = page.locator('[data-block="transport-answer"]');
    await expect(answer).toContainText('To KL Sentral');
    await expect(answer).toContainText('28 min');
    await expect(answer).toContainText('RM 55');
    await expect(answer).toContainText('Until 31 Dec 2026');
    await expect(answer).toContainText('RM 65');
    await expect(answer).toContainText('From 1 Jan 2027');
    await expect(answer.locator('[data-tag]')).toHaveCount(1);
    // The scam rule once, before the options.
    await expect(page.locator('main').getByText('Book taxis only at the coupon counters', { exact: false })).toHaveCount(1);
    await expect(page.locator('[data-block="scam-rule"] a')).toHaveAttribute('href', '/en/help/scams#scam-touts');
    // Every option's row keeps its record id and opens to its details.
    for (const id of ['kul-klia-ekspres', 'kul-t1-buses', 'kul-coupon-taxi', 'kul-e-hailing', 'kul-klia-transit', 'kul-ltcp-shuttle']) {
      await expect(page.locator(`details#transport-${id}`)).toHaveCount(1);
    }
    const row = page.locator('details#transport-kul-klia-ekspres');
    await row.locator('summary').click();
    await expect(row).toHaveAttribute('open', '');
    await expect(row.locator('.sec-row-body')).toBeVisible();
    // Between the terminals: one warning line, the train, the shuttle and the Aerotrain.
    const between = page.locator('#between-the-terminals');
    await expect(between).toContainText('Changing terminals means leaving the secure area');
    await expect(between.locator('details[id^="transport-kul-inter-terminal-"]')).toHaveCount(2);
    await expect(between.locator('#transport-kul-t1-aerotrain')).toContainText('Inside Terminal 1');
    // Driving? Parking at KLIA.
    await expect(page.locator('main a[href="/en/kul/parking"]').filter({ hasText: 'Parking at KLIA' })).toHaveCount(1);
    // Phone controls read "To"; desktop "Going to" and "Sort" (accepted mockup deviation 4).
    const prefix = page.locator('.sec-select-prefix').first();
    await expect(prefix).toContainText(isPhone(info.project.name) ? 'To' : 'Going to');
  });

  test('the warning text is on Transport only (Transit links to it)', async ({ request }) => {
    const transport = await (await request.get('/en/kul/transport')).text();
    const transit = await (await request.get('/en/kul/transit')).text();
    expect(transport).toContain('id="between-the-terminals"');
    expect(transit).not.toContain('Changing terminals means leaving the secure area');
  });

  test('the sort menu reorders the rows and the URL keeps the choice', async ({ page }) => {
    await page.goto('/en/kul/transport');
    await settle(page);
    const select = page.locator('.sec-select select').last();
    await select.selectOption('time');
    await expect(page).toHaveURL(/by=time/);
    await expect(page.locator('details[id^="transport-"]').first()).toHaveAttribute('id', 'transport-kul-klia-ekspres');
  });

  test('/en/pen/transport#transport-pen-car-rental lands on Penang’s car-rental row (spec 2.10)', async ({ page }) => {
    await page.goto('/en/pen/transport#transport-pen-car-rental');
    await settle(page);
    await page.evaluate(() => document.getElementById('transport-pen-car-rental')?.scrollIntoView());
    await expect(page.locator('#transport-pen-car-rental')).toBeInViewport();
    // Penang has no scheduled fare for its first place: the options are the answer.
    await expect(page.locator('[data-block="transport-options"][data-answer]')).toHaveCount(1);
  });
});

test.describe('PG-T7: Parking', () => {
  test('phones: the 1 / 3 / 7-day switch changes the price, each row opens to Space now with its Demo label; desktop: one table', async ({ page }, info) => {
    await page.goto('/en/kul/parking');
    await settle(page);
    // Each rate is shown once on the page (the two renderings are never both shown; the closed
    // "What our sources say" and Sources disclosures are not shown).
    const shown = await page.locator('main').evaluate((main) => {
      const found: string[] = [];
      const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement;
        if (parent?.checkVisibility() && /RM\s?32(?!\d)/.test(node.textContent ?? '')) found.push(node.textContent ?? '');
      }
      return found;
    });
    expect(shown).toHaveLength(1);
    if (isPhone(info.project.name)) {
      const firstRow = page.locator('[data-parking-answer-r15] .switch-group details').first();
      const visiblePrice = () => firstRow.locator('.park-row-price').filter({ visible: true }).innerText();
      const one = await visiblePrice();
      await page.locator('.park-switch-option').nth(1).click();
      const three = await visiblePrice();
      expect(three).not.toBe(one);
      await firstRow.locator('summary').click();
      await expect(firstRow).toContainText('Space now');
      await expect(firstRow.locator('[data-tag]')).toHaveCount(1);
      // "Other dates" opens the estimate form in place.
      await page.locator('.park-switch-option').nth(3).click();
      await expect(page.locator('.park-other form')).toBeVisible();
    } else {
      const table = page.locator('table.park-table');
      await expect(table).toBeVisible();
      await expect(table.locator('tbody tr')).toHaveCount(4);
      await expect(table.locator('thead [data-tag]')).toHaveCount(1);
      await page.locator('.park-other-button').click();
      await expect(page.locator('.park-other-button')).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('[data-parking-answer-r15] form').last()).toBeVisible();
    }
    await expect(page.locator('main').getByText('Rates not verified: check the official page before you park.')).toHaveCount(1);
  });

  test('"Where I parked" opens its sheet; Escape closes it and returns focus', async ({ page }) => {
    await page.goto('/en/kul/parking');
    await settle(page);
    const chip = page.locator('[data-where-parked]');
    await chip.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(chip).toBeFocused();
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('the switch still changes the shown price and "Other dates" is hidden (phones)', async ({ page }, info) => {
      test.skip(!isPhone(info.project.name), 'the switch is the phone rendering');
      await page.goto('/en/kul/parking');
      const firstRow = page.locator('[data-parking-answer-r15] .switch-group details').first();
      const one = await firstRow.locator('.park-row-price').filter({ visible: true }).innerText();
      await page.locator('.park-switch-option').nth(2).click();
      const seven = await firstRow.locator('.park-row-price').filter({ visible: true }).innerText();
      expect(seven).not.toBe(one);
      await expect(page.locator('.park-switch-option.park-switch-js')).toBeHidden();
    });
  });
});

test.describe('PG-T9: Facilities', () => {
  test('one list of kinds, a row for every kind present (Calm rooms, Other and Fast Track included); places say terminal and side', async ({ page }) => {
    await page.goto('/en/kul/facilities');
    await settle(page);
    const kinds = page.locator('details[data-kind]');
    expect(await kinds.count()).toBeGreaterThanOrEqual(12);
    for (const kind of ['prayer-room', 'calm-room', 'other', 'fast-track', 'atm', 'money-changer']) await expect(page.locator(`details[data-kind="${kind}"]`)).toHaveCount(1);
    await expect(kinds.first()).toHaveAttribute('data-kind', 'prayer-room');
    const money = page.locator('details[data-kind="money-changer"]');
    await money.locator('summary').click();
    const entry = money.locator('[data-entry]').first();
    await expect(entry).toBeVisible();
    await expect(entry).toContainText(/T1|T2/);
    await expect(entry).toContainText(/security|Side not published/);
    // Toilets: one line that says who to ask (AP-FA6).
    await expect(page.locator('main')).toContainText('ask at an information counter');
  });

  test('the side switch hides the other side’s places, and the counts follow it', async ({ page }) => {
    await page.goto('/en/kul/facilities');
    await settle(page);
    const kind = page.locator('details[data-kind="money-changer"]');
    const count = kind.locator('.sec-line-count');
    const all = Number(await count.innerText());
    await page.locator('.fac-switch .park-switch-option').nth(1).click();
    const after = Number(await count.innerText());
    expect(after).toBeLessThanOrEqual(all);
    await kind.locator('summary').click();
    await expect(kind.locator('[data-switch-show="1 3"]').first()).toBeHidden();
  });

  test('/en/kul/facilities?t=T1#kul-t1-fast-track opens the Fast Track row in view (spec 2.10)', async ({ page }) => {
    await page.goto('/en/kul/facilities?t=T1#kul-t1-fast-track');
    await settle(page);
    await expect(page.locator('details[data-kind="fast-track"]')).toHaveAttribute('open', '');
    await page.locator('#kul-t1-fast-track').scrollIntoViewIfNeeded();
    await expect(page.locator('#kul-t1-fast-track')).toBeInViewport();
    await expect(page.locator('#kul-t1-fast-track a[data-handoff="fast-track-booking"]')).toHaveCount(1);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('the side switch still hides the other side’s place rows', async ({ page }) => {
      await page.goto('/en/kul/facilities');
      const kind = page.locator('details[data-kind="money-changer"]');
      await kind.locator('summary').click();
      const landside = kind.locator('[data-switch-show="1 3"]');
      const airside = kind.locator('[data-switch-show="2 3"]');
      if ((await landside.count()) === 0 || (await airside.count()) === 0) test.skip(true, 'this kind lists one side only');
      await page.locator('.fac-switch .park-switch-option').nth(1).click();
      await expect(landside.first()).toBeHidden();
      await expect(airside.first()).toBeVisible();
    });
  });
});

test.describe('PG-T12: Lounges', () => {
  test('one list: every name of both of round 14’s lists once, no "Also described above", the four extra entries placed', async ({ page }) => {
    await page.goto('/en/kul/lounges');
    await settle(page);
    const main = page.locator('main');
    await expect(main.getByText('Also described above')).toHaveCount(0);
    await expect(main.locator('[data-place-listing]')).toHaveCount(0);
    for (const name of [
      'Plaza Premium Lounge',
      'Plaza Premium First',
      'Malaysia Airlines Golden Lounge (Satellite)',
      'Malaysia Airlines Golden Lounge (Regional)',
      'Malaysia Airlines Golden Lounge (Domestic)',
      'Travel Club Lounge',
      'Kepler',
      'DaySleeper',
      'KLIA Global Lounge',
      'Travel Club Lounge & Bar',
      'Malaysia Healthcare Concierge & Lounge',
      'Sama-Sama Express',
    ]) {
      await expect(main.locator('h3').filter({ hasText: new RegExp(`^${name.replace(/[()&]/g, '\\$&')}$`) }), name).toHaveCount(1);
    }
    await expect(main.locator('[data-block="lounge-group"]')).toHaveCount(4);
    await expect(main).toContainText('Access and prices are set by each lounge');
    await expect(main.getByText('Rest airside or landside?')).toHaveCount(0);
    await expect(main.locator('a[href="/en/kul/transit#rest-airside-or-landside"]')).toHaveCount(1);
  });

  test('T-T5 kept: lounge plates set their name at 12 px or more and keep a margin inside the tile at 320, 390 and 1440', async ({ page }) => {
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/en/kul/lounges');
      const sizes = await page.locator('main .lounge-plate span').evaluateAll((spans) => spans.filter((span) => (span.textContent ?? '').trim()).map((span) => Number.parseFloat(getComputedStyle(span).fontSize)));
      expect(sizes.length).toBeGreaterThan(0);
      expect(Math.min(...sizes), `at ${width}`).toBeGreaterThanOrEqual(12);
      const inset = await page.locator('main .lounge-tile').evaluateAll((tiles) =>
        Math.min(
          ...tiles.map((tile) => {
            const plate = tile.querySelector('.lounge-plate');
            if (!plate) return Infinity;
            const outer = tile.getBoundingClientRect();
            const inner = plate.getBoundingClientRect();
            return Math.min(inner.left - outer.left, outer.right - inner.right);
          }),
        ),
      );
      expect(inset, `plate inset at ${width}`).toBeGreaterThanOrEqual(8);
    }
  });

  test('"Rest airside or landside?" lives on KLIA’s Transit page', async ({ request }) => {
    expect(await (await request.get('/en/kul/transit')).text()).toContain('Rest airside or landside?');
  });
});

test.describe('Transit (spec 3.8, 3.9)', () => {
  test('KLIA: the planner, a long layover, the explainer, a late first flight; no verdict summary above the form', async ({ page }) => {
    await page.goto('/en/kul/transit');
    await settle(page);
    await expect(page.locator('[data-block="transit-planner"] form')).toHaveCount(1);
    await expect(page.locator('[data-verdict-summary]')).toHaveCount(0);
    for (const id of ['transit-rest', 'rest-airside-or-landside', 'transit-late']) await expect(page.locator(`#${id}`)).toHaveCount(1);
  });

  test('a plan that changes terminals links to Transport’s Between the terminals', async ({ page }) => {
    await page.goto('/en/kul/transit?from=T1&to=T2&ticket=self&arr=intl&dep=intl&layover=240');
    await settle(page);
    await expect(page.locator('a[data-change-terminals]').first()).toHaveAttribute('href', '/en/kul/transport#between-the-terminals');
  });

  for (const slug of ['bki', 'kch']) {
    test(`${slug}: the transfer facts as rows with their tags, no planner`, async ({ page }) => {
      await page.goto(`/en/${slug}/transit`);
      await settle(page);
      const rows = page.locator('[data-block="transit-facts"] details');
      expect(await rows.count()).toBeGreaterThan(0);
      for (const row of await rows.all()) await expect(row.locator('summary [data-tag]')).toHaveCount(1);
      await expect(page.locator('form')).toHaveCount(0);
      await expect(page.locator('[data-block="transit-basics"]')).not.toHaveAttribute('open', '');
    });
  }

  test('Penang (not offered): one honest line, Connecting at KLIA, noindex', async ({ page, request }) => {
    const html = await (await request.get('/en/pen/transit')).text();
    expect(html).toMatch(/<meta name="robots" content="noindex, follow"/);
    await page.goto('/en/pen/transit');
    await expect(page.locator('main')).toContainText('We have no verified transfer information for Penang yet.');
    await expect(page.locator('main a[href="/en/kul/transit"]')).toHaveCount(1);
  });
});

test.describe('The board: one Filter, Pause as an icon, Meeting someone? on Arrivals', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(MORNING);
  });

  test('the status chips are inside Filter (a sheet on phones, a popover on desktop); Escape closes it and returns focus', async ({ page }, info) => {
    await page.goto('/en/kul/flights');
    await settle(page);
    await expect(page.locator('main [aria-pressed]').filter({ hasText: /On time|Boarding/ })).toHaveCount(0);
    const filter = page.locator('[data-board-filter]');
    await filter.click();
    const panel = page.locator('[data-board-filter-panel]');
    await expect(panel).toBeVisible();
    if (isPhone(info.project.name)) await expect(page.getByRole('dialog')).toBeVisible();
    await expect(panel.locator('input[type="radio"]')).toHaveCount(3);
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
    await expect(filter).toBeFocused();
    const pause = page.locator('[data-board-pause]').filter({ visible: true });
    await expect(pause).toHaveAttribute('aria-label', /Pause/);
    await expect(page.locator('main')).not.toContainText('Refreshes every 30 seconds');
  });

  test('choosing a terminal in Filter writes it to the URL and the local nav names it', async ({ page }) => {
    await page.goto('/en/kul/flights');
    await settle(page);
    await page.locator('[data-board-filter]').click();
    await page.locator('[data-board-filter-panel] label').filter({ hasText: 'Terminal 1' }).click();
    await expect(page).toHaveURL(/t=T1/);
  });

  test('Arrivals at KLIA shows "Meeting someone?"; Kuching does not', async ({ page }) => {
    await page.goto('/en/kul/flights?dir=a');
    await settle(page);
    await expect(page.locator('[data-board-meeting]')).toHaveAttribute('href', '/en/kul/meeting');
    await page.goto('/en/kul/flights?dir=d');
    await settle(page);
    await expect(page.locator('[data-board-meeting]')).toHaveCount(0);
    await page.goto('/en/kch/flights?dir=a');
    await settle(page);
    await expect(page.locator('[data-board-meeting]')).toHaveCount(0);
  });

  test('a round mark (AirAsia) carries the airline’s name on the phone plate', async ({ page }, info) => {
    test.skip(!isPhone(info.project.name), 'the stacked plate is the phone row');
    await page.goto('/en/kul/flights');
    await settle(page);
    const plate = page.locator('[data-airline-plate="AK"]').first();
    if ((await plate.count()) === 0) test.skip(true, 'no AirAsia flight in this view');
    await expect(plate.locator('[data-plate-round]')).toBeVisible();
    const img = await plate.locator('img').boundingBox();
    expect(img?.height ?? 0).toBeGreaterThanOrEqual(16);
  });
});

test.describe('Terminal map', () => {
  test('desktop: the list of places is a fixed-height panel that scrolls inside itself; "Not on the plan" is closed', async ({ page }, info) => {
    await page.goto('/en/kul/map');
    await settle(page);
    const unplaced = page.locator('[data-block="not-on-plan"]');
    await expect(unplaced).toHaveCount(1);
    await expect(unplaced).not.toHaveAttribute('open', '');
    await expect(unplaced.locator('summary')).toContainText('Not on the plan');
    await expect(page.locator('[data-map-key]')).not.toHaveAttribute('open', '');
    if (!isPhone(info.project.name)) {
      const list = page.locator('#map-places');
      const box = await list.boundingBox();
      expect(box?.height ?? 0).toBeLessThanOrEqual(46 * 16 + 1);
      expect(await list.evaluate((element) => getComputedStyle(element).overflowY)).toBe('auto');
    }
    // Penang's long unplaced list is one closed row too (AP-PN).
    await page.goto('/en/pen/map');
    await settle(page);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(height).toBeLessThan(6000);
  });

  test('Directions are one button until asked for; the X closes them and focus returns; a route in the address opens them', async ({ page }) => {
    await page.goto('/en/kul/map');
    await settle(page);
    const toggle = page.locator('[data-directions-open]');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#map-route-from')).toBeHidden();
    await toggle.click();
    await expect(page.locator('#map-route-from')).toBeVisible();
    await expect(page.locator('#map-route-from')).toBeFocused();
    await page.getByRole('main').getByRole('button', { name: 'Close directions' }).click();
    await expect(page.locator('#map-route-from')).toBeHidden();
    await expect(toggle).toBeFocused();
    // A deep link's route: the fields are shown from the first paint.
    await page.goto('/en/kul/map?from=l5-kerb&to=g-gates-c', { waitUntil: 'commit' });
    await expect(page.locator('[data-directions]')).toHaveAttribute('data-open', 'true');
    await expect(page.locator('#map-route-from')).toBeVisible();
    await expect(toggle).toBeHidden();
  });

  test('a link to #map-unplaced-title opens the group', async ({ page }) => {
    await page.goto('/en/kul/map#map-unplaced-title');
    await settle(page);
    await expect(page.locator('[data-block="not-on-plan"]')).toHaveAttribute('open', '');
  });
});

test.describe('PG-T10: the flight page', () => {
  // The sample flight is on the board of this morning (the browser clock decides the board's day).
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(MORNING);
  });

  test('local nav and "‹ Flights"; step 1 links the Departing guide; queues only in the security step with one Demo label; no airline block', async ({ page }) => {
    await page.goto(`/en${SAMPLE_FLIGHT}`);
    await page.waitForSelector('[data-step="security"]', { timeout: 20000 });
    await expect(page.locator('[data-local-nav]')).toHaveCount(1);
    await expect(page.locator('[data-back-link]')).toContainText('Flights');
    await page.locator('[data-show-all-steps]').click();
    await expect(page.locator('a[data-step-action="departing-guide"]')).toHaveAttribute('href', '/en/guides/departing');
    const queues = page.locator('[data-queue-estimates]');
    await expect(queues).toHaveCount(1);
    await expect(page.locator('[data-step="security"] [data-queue-estimates]')).toHaveCount(1);
    await expect(queues.locator('[data-demo-marker]')).toHaveCount(1);
    await expect(page.locator('main')).not.toContainText('Malaysia Airlines at KLIA');
    await expect(page.locator('[data-personalise]')).not.toHaveAttribute('open', '');
    await expect(page.locator('[data-needs-link]')).toHaveCount(0);
    await expect(page.locator('[data-disruption-line] a')).toHaveAttribute('href', '/en/help/flights');
    await expect(page.locator('main [data-sources]')).toHaveCount(1);
  });

  test('the next two steps are open, the rest one line until "Show all steps"', async ({ page }) => {
    await page.goto(`/en${SAMPLE_FLIGHT}`);
    await page.waitForSelector('[data-step]', { timeout: 20000 });
    const folded = page.locator('[data-step][data-folded]');
    const before = await folded.count();
    expect(before).toBeGreaterThan(0);
    await page.locator('[data-show-all-steps]').click();
    await expect(folded).toHaveCount(0);
  });
});

test.describe('The outlet page', () => {
  test('"‹ Shops and food", one meta line, a plate of about 120 px, Where and Hours only', async ({ page }) => {
    await page.goto(`/en${SAMPLE_OUTLET}`);
    await settle(page);
    await expect(page.locator('main .sec-back')).toHaveAttribute('href', '/en/kul/shop-dine');
    const plate = await page.locator('.outlet-card-plate').boundingBox();
    expect(plate?.width ?? 0).toBeLessThanOrEqual(130);
    await expect(page.locator('[data-outlet-facts] [data-fact]')).toHaveCount(2);
    await expect(page.locator('main [data-sources]')).not.toHaveAttribute('open', '');
  });
});

test.describe('Round-14 leftovers', () => {
  test('a plate line that starts with the gates is shown with a capital ("Gates A and B")', async ({ page }) => {
    await page.goto('/en/kul/shop-dine');
    const line = page.locator('[data-plate-code]').filter({ hasText: /^gates /i }).first();
    await expect(line).toBeAttached();
    expect(await line.evaluate((element) => getComputedStyle(element, '::first-letter').textTransform)).toBe('uppercase');
  });
});

test.describe('AX-T1 (B4 pages): axe at the top of each page', () => {
  for (const path of ['/en/kul/transport', '/en/kul/parking', '/en/kul/facilities', '/en/kul/lounges', '/en/kul/transit', '/en/bki/transit', '/ms/kul/transport', `/en${SAMPLE_OUTLET}`]) {
    test(path, async ({ page }) => {
      await page.goto(path);
      await settle(page);
      await expectNoAxeViolations(page);
    });
  }
});

/* ------------------------------------------------------------------------------------------------
 * Round 15, stream B, steps B2 and B5 (spec 3.8 Shops and food, 3.9, 3.10; D-2, J4, J6, D-10).
 * ---------------------------------------------------------------------------------------------- */

const SHOPS = '/en/kul/shop-dine';
/** Tiles drawn on screen (not inside the closed `hidden="until-found"` group). */
const visibleTiles = (page: Page) =>
  page.locator('[data-outlet-tile]').evaluateAll((tiles) => tiles.filter((tile) => tile.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true })).length);

test.describe('PG-T8: the shops directory (first 24, "Show all", Category beside Kind, Area)', () => {
  test('h1 "Shops and food" (EN, MS), the answer on the first screen, one Sources disclosure, no glance panel, chip or coverage block', async ({ page }, info) => {
    for (const [lang, label] of [['en', 'Shops and food'], ['ms', 'Kedai dan makanan']] as const) {
      await page.goto(`/${lang}/kul/shop-dine`);
      await settle(page);
      const main = page.locator('main');
      await expect(main.locator('h1')).toHaveText(label);
      await expect(main.locator('.type-eyebrow')).toHaveCount(0);
      const top = await main.locator('[data-answer]').first().evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
      expect(top).toBeLessThan(isPhone(info.project.name) ? 600 : 700);
      await expect(main.locator('[data-sources]')).toHaveCount(1);
      await expect(main.locator('#coverage-title, [data-listing-note]')).toHaveCount(0);
      await expect(main.getByText(/^At a glance$/)).toHaveCount(0);
      await expect(main.getByRole('link', { name: /Lounges and rest/ })).toHaveCount(0);
    }
  });

  test('the first view shows 24 tiles; every one of the 214 tile links is in the server HTML', async ({ page, request }) => {
    const html = await (await request.get(SHOPS)).text();
    expect(html.match(/data-tile-link=""/g)?.length).toBe(214);
    expect(html).toMatch(/<div[^>]*hidden="until-found"[^>]*>|<div[^>]*data-reveal-group=""[^>]*hidden="until-found"/i);
    await page.goto(SHOPS);
    await settle(page);
    expect(await visibleTiles(page)).toBe(24);
    await expect(page.locator('[data-reveal-button] button')).toHaveText(/Show all 214, A to Z/);
  });

  test('"Show all 214" reveals the rest with no shift above it, and focus moves to tile 25', async ({ page }) => {
    // Reduced motion: the tiles' scroll reveal (a 24 px rise) would move what is measured.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(SHOPS);
    await settle(page);
    const button = page.locator('[data-reveal-button] button');
    await button.scrollIntoViewIfNeeded();
    const last = page.locator('[data-outlet-tile]').nth(23);
    const before = await last.evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
    await button.click();
    await expect(page.locator('[data-reveal-group]')).not.toHaveAttribute('hidden', /.*/);
    const after = await last.evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
    expect(after).toBe(before);
    expect(await visibleTiles(page)).toBe(214);
    await expect(page.locator('[data-reveal-button]')).toHaveCount(0);
    const focused = await page.evaluate(() => document.activeElement?.closest('[data-outlet-tile]')?.getAttribute('data-outlet-tile') ?? null);
    const tile25 = await page.locator('[data-outlet-tile]').nth(24).getAttribute('data-outlet-tile');
    expect(focused).toBe(tile25);
  });

  test('without JavaScript every tile is shown and the button is not', async ({ browser }, info) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: isPhone(info.project.name) ? { width: 390, height: 844 } : { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(SHOPS);
    expect(await visibleTiles(page)).toBe(214);
    await expect(page.locator('[data-reveal-button]')).toBeHidden();
    await context.close();
  });

  test('a letter in the jump bar, and a link to a letter, open the rest of the directory (Chromium)', async ({ page }) => {
    await page.goto(SHOPS);
    await settle(page);
    await page.locator('[data-az-bar] a[href="#az-m"]').click();
    await expect(page.locator('#az-m')).toBeVisible();
    await expect(page.locator('[data-reveal-group]')).not.toHaveAttribute('hidden', /.*/);
    await expect(page.locator('#az-m')).toBeInViewport();
    await page.goto(`${SHOPS}#az-p`);
    await expect(page.locator('#az-p')).toBeVisible();
    await expect(page.locator('#az-p')).toBeInViewport();
  });

  test('Category sits beside Kind: chips from 64rem, one select below; a category keeps the first view of its own list', async ({ page }, info) => {
    await page.goto(SHOPS);
    await settle(page);
    const chips = page.locator('[data-category-chips]');
    const select = page.locator('select[data-category-select]');
    if (isPhone(info.project.name)) {
      await expect(select).toBeVisible();
      await expect(chips).toBeHidden();
      await select.selectOption('cafes');
    } else {
      await expect(chips).toBeVisible();
      await expect(select).toBeHidden();
      // On the same row as Kind.
      const kind = await page.locator('.dir-kind').boundingBox();
      const row = await chips.boundingBox();
      expect(Math.abs((kind?.y ?? 0) - (row?.y ?? 0))).toBeLessThan(24);
      await chips.getByText('Cafes', { exact: true }).click();
    }
    await expect(page).toHaveURL(/cat=cafes/);
    await expect(page.locator('[data-reveal-button] button')).toHaveText(/Show all 37, A to Z/);
    expect(await visibleTiles(page)).toBe(24);
  });

  test('Filters hold terminal, area, side of security, open now, halal and order; an area narrows the list and writes `in=`', async ({ page }) => {
    await page.goto(SHOPS);
    await settle(page);
    await page.locator('[data-filters-button]').click();
    const sheet = page.locator('dialog[open]');
    await expect(sheet).toBeVisible();
    const area = sheet.locator('[data-area-filter]');
    await expect(area).toBeVisible();
    await expect(area.getByText('T1 · Satellite Building, C gates')).toBeVisible();
    await expect(area.getByText('T2 · Area not published')).toBeVisible();
    await expect(sheet.getByText('Side of security')).toBeVisible();
    await expect(sheet.getByRole('combobox', { name: 'Order' })).toBeVisible();
    // Category is beside Kind now, not in Filters.
    await expect(sheet.getByText('Category', { exact: true })).toHaveCount(0);
    const option = area.locator('label', { hasText: 'T1 · Satellite Building, C gates' });
    const count = Number(await option.locator('.type-data-sm').textContent());
    expect(count).toBeGreaterThan(24);
    await option.click();
    await expect(page).toHaveURL(/in=T1-satellite/);
    await sheet.getByRole('button', { name: /Show \d+ places/ }).click();
    await expect(page.locator('[data-directory-count]')).toHaveText(new RegExp(`^${count} of 214 places`));
    // Every match is shown (no first view while a filter narrows the list).
    await expect(page.locator('[data-reveal-button]')).toHaveCount(0);
    expect(await visibleTiles(page)).toBe(count);
  });

  test('AX-T1: axe on the first view and after "Show all 214"', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(SHOPS);
    await settle(page);
    await expectNoAxeViolations(page);
    await page.locator('[data-reveal-button] button').click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expectNoAxeViolations(page);
  });
});

test.describe('Short transit pages (spec 3.9): Penang, Langkawi, Subang', () => {
  for (const slug of ['pen', 'lgk', 'szb']) {
    test(`/en/${slug}/transit: h1 Transit, one honest line, Connecting at KLIA, noindex`, async ({ page, request }) => {
      const html = await (await request.get(`/en/${slug}/transit`)).text();
      expect(html).toMatch(/<meta name="robots" content="noindex, follow"/);
      await page.goto(`/en/${slug}/transit`);
      await expect(page.locator('main h1')).toHaveText('Transit');
      await expect(page.locator('main').getByText(/We have no verified transfer information for/)).toBeVisible();
      await expect(page.locator('main a[href="/en/kul/transit"]')).toBeVisible();
    });
  }
});

test.describe('PG-T6, PG-9: Meeting someone', () => {
  test('KLIA: "‹ Flights", h1 "Meeting someone", the rows in order with their tags; every row link answers 200', async ({ page, request }) => {
    await page.goto('/en/kul/meeting');
    await settle(page);
    const main = page.locator('main');
    await expect(main.locator('h1')).toHaveText('Meeting someone');
    await expect(main.locator('a.sec-back')).toHaveAttribute('href', '/en/kul/flights');
    const rows = main.locator('[data-answer] li');
    await expect(rows).toHaveCount(7);
    await expect(rows.nth(0)).toContainText('Is the flight in?');
    await expect(rows.nth(1)).toContainText('KLIA Ekspres from KL Sentral, 28 min');
    await expect(rows.nth(6)).toContainText('Help is booked through the airline');
    for (const row of await rows.all()) expect(await row.locator('[data-tag]').count()).toBeLessThanOrEqual(1);
    const hrefs = await main.locator('[data-answer] a[href]').evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
    for (const href of new Set(hrefs)) expect((await request.get(href)).status(), href).toBe(200);
    await expect(main.locator('[data-sources]')).toHaveCount(1);
    await page.goto('/ms/kul/meeting');
    await expect(page.locator('main h1')).toHaveText('Menjemput seseorang');
  });

  test('Penang and Kota Kinabalu have the page; Pangkor and Kuching answer the designed 404, linked from nowhere', async ({ request }) => {
    for (const slug of ['pen', 'bki']) expect((await request.get(`/en/${slug}/meeting`)).status(), slug).toBe(200);
    for (const slug of ['pkg', 'kch']) {
      const response = await request.get(`/en/${slug}/meeting`);
      expect(response.status(), slug).toBe(404);
      expect(await response.text()).toMatch(/Page not found/);
      const hub = await (await request.get(`/en/${slug}`)).text();
      expect(hub).not.toContain(`/en/${slug}/meeting`);
    }
  });

  test('AX-T1: axe on /en/kul/meeting', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en/kul/meeting');
    await settle(page);
    await expectNoAxeViolations(page);
  });
});

/* ------------------------------------------------------------------------------------------------
 * Round 15, stream B, step B6: AX-T1 on every listed page of stream B (spec 8 "Listed pages"), at
 * the project's width (390 phone, 1440 desktop), in the light and the dark theme, with reduced
 * motion (the site setting and the media query), the page at the top and every overlay closed.
 * ---------------------------------------------------------------------------------------------- */

/** Stream B's listed pages (spec 8): the hubs, every section page, the pickers and /airports. */
const B_LISTED_PAGES = [
  '/en/kul', '/ms/kul', '/en/pen', '/en/bki', '/en/kch', '/en/pkg',
  '/en/kul/flights', `/en${SAMPLE_FLIGHT}`, '/en/kul/map', '/en/pen/map', '/en/kul/facilities', '/en/kul/transport',
  '/en/pen/transport', '/en/kul/parking', '/en/kul/shop-dine', '/ms/kul/shop-dine', `/en${SAMPLE_OUTLET}`,
  '/en/kul/lounges', '/en/kul/transit', '/en/bki/transit', '/en/kch/transit', '/en/pen/transit', '/en/kul/meeting',
  '/en/pkg/meeting', '/en/pen/shop-dine', '/en/map', '/en/transit', '/en/shop-dine', '/en/flights', '/en/airports',
] as const;

test.describe('AX-T1 (B6): every listed page of stream B, light and dark, reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const path of B_LISTED_PAGES) {
    test(path, async ({ page }) => {
      test.setTimeout(90_000);
      // The board and the flight page read the clock: the suite's busy morning, so the rows are stable.
      if (path.includes('/flights')) await page.clock.setFixedTime(MORNING);
      for (const theme of ['light', 'dark'] as const) {
        await page.addInitScript((mode) => {
          try {
            localStorage.setItem('ma:preferences:v1', JSON.stringify({ theme: mode, textSize: 100, highContrast: false, reducedMotion: true }));
          } catch {
            // Storage blocked: the defaults apply.
          }
        }, theme);
        await page.goto(path);
        await settle(page);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expectNoAxeViolations(page);
      }
    });
  }
});

/* ------------------------------------------------------------------------------------------------
 * Round 15, stream B, step B6: budget fixes (BU-1 Lounges, Transit) and the parking link's dates.
 * ---------------------------------------------------------------------------------------------- */

test.describe('B6: say it once on Lounges and Transit', () => {
  test('a lounge tile does not repeat its kind under a name that already says it (P6)', async ({ page }) => {
    await page.goto('/en/kul/lounges');
    const tile = (id: string) => page.locator(`main [data-lounge-tile]#${id}`);
    // "Plaza Premium Lounge" says Lounge: no second line. "Plaza Premium First" does not: it keeps "Lounge".
    await expect(tile('kul-t1-plaza-premium-lounge').locator('.lounge-tile-head p')).toHaveCount(0);
    await expect(tile('kul-t1-plaza-premium-first').locator('.lounge-tile-head p')).toHaveText('Lounge');
  });

  test('Transit: "Confirm the minimum connection time" in view, "How we estimate it" one closed row (spec 3.8 Transit block 3)', async ({ page }) => {
    await page.goto('/en/kul/transit');
    await settle(page);
    await expect(page.locator('main').getByText(/^Confirm the minimum connection time with your airline/)).toBeVisible();
    const estimate = page.locator('main details#transit-estimate');
    await expect(estimate).not.toHaveAttribute('open', '');
    await expect(estimate.locator('summary')).toContainText('How we estimate it');
    await expect(estimate.locator('summary [data-tag]')).toHaveCount(1);
    await estimate.locator('summary').click();
    await expect(estimate.getByRole('table')).toBeVisible();
  });
});

/* ------------------------------------------------------------------------------------------------
 * Round 15, stream B, step B6: replacement for ask-round4.spec.ts:63 (stream A's), which read the
 * hand-off in round 14's price matrix (`[data-parking-matrix]`, gone in B4, spec 3.8 Parking).
 * ---------------------------------------------------------------------------------------------- */

test.describe('B6: the parking answer keeps the measured hand-off (6.1.9)', () => {
  test('"Official parking information" in the answer is the parking-booking hand-off with its campaign', async ({ page, context }) => {
    await context.route('https://airports.malaysiaairports.com.my/**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>stub</title>' }));
    await page.goto('/en/kul/parking');
    const link = page.locator('main [data-block="parking-answer"]').getByRole('link', { name: /Official parking information/ });
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('data-handoff', 'parking-booking');
    // The measurement starts once the page has hydrated; a click before then opens the plain link.
    await expect(async () => {
      const [popup] = await Promise.all([context.waitForEvent('page', { timeout: 5000 }), link.click({ timeout: 3000 })]);
      const url = popup.url();
      await popup.close();
      expect(url).toContain('utm_campaign=parking-booking');
    }).toPass({ timeout: 30_000 });
  });
});

/* ------------------------------------------------------------------------------------------------
 * Round 15, stream B, step B6: replacement for ask-round4.spec.ts:33 (stream A's), which read the
 * Long Term Car Park's rate line in round 14's price matrix and car-park card (both gone in B4). The
 * rate line is now said once, in Parking's "What our sources say"; the concierge says the same.
 * ---------------------------------------------------------------------------------------------- */

test.describe('B6: one fact, one answer for the Long Term Car Park (6.1.3)', () => {
  test('Parking\'s "What our sources say" and the concierge give the same not-verified rate line', async ({ page }) => {
    await page.goto('/en/kul/parking');
    // "What our sources say" is inside Sources and dates since integration (spec 3.8 Parking block 2).
    const said = page.locator('main [data-sources] [data-sources-say]');
    const ltcp = said.locator('[data-rate-line]').filter({ hasText: /daily maximum of RM\s32/ });
    await expect(ltcp).toHaveCount(1);
    const pageLine = (await ltcp.textContent())!.trim();
    expect(pageLine).toMatch(/^Rates not verified: our sources give a daily maximum of RM\s32/);

    await page.goto('/en/concierge');
    const field = page.getByRole('textbox', { name: 'Your question' });
    const question = 'How much does parking cost at KLIA?';
    const log = page.getByRole('log', { name: /Conversation/ });
    await expect(async () => {
      await field.fill(question, { timeout: 3000 });
      await page.getByRole('button', { name: 'Ask', exact: true }).click({ timeout: 3000 });
      await expect(log.getByRole('heading', { level: 3, name: question })).toBeVisible({ timeout: 5000 });
    }).toPass({ timeout: 45_000 });
    const turn = log.locator('ol > li').filter({ has: page.getByRole('heading', { level: 3, name: question }) });
    await expect(turn.locator('[data-rate-line]').first()).toHaveText(pageLine);
  });
});
