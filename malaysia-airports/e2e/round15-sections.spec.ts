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
