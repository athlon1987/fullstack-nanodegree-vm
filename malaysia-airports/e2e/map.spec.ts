import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { hideAlertStrip } from './support/alert-strip';
import { AXE_TAGS as SHARED_AXE_TAGS } from './support/axe';

/**
 * Terminal map, wayfinding and the facilities directory.
 *
 * Conventions follow e2e/smoke.spec.ts: role locators, English dictionary strings from
 * src/lib/i18n/features/map.ts, an axe scan on every page. The KLIA Terminal 1 schematic map is
 * the only map model today; Penang has facilities but no map.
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

test.describe('terminal map', () => {
  test.describe.configure({ timeout: 120_000 });

  test('search a place, read its details and get written directions to it', async ({ page }) => {
    await page.goto('/en/kul/map');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Terminal map' })).toBeVisible();
    // Round 11 (floor plans): the plan's own honesty label (it was "Schematic demonstration map, not a floor plan").
    await expect(main.getByText('Schematic floor plan, not to scale').first()).toBeVisible();
    await expect(main.getByRole('group', { name: 'Level', exact: true })).toBeVisible();
    await expect(main.getByRole('group', { name: /Schematic map: Level 5/ })).toBeVisible();

    const search = main.getByRole('searchbox', { name: 'Search this map' });
    // Typing before hydration does not reach React, so clear and type again until results show.
    await expect(async () => {
      await search.fill('');
      await search.fill('prayer');
      await expect(main.getByRole('listitem').getByRole('button', { name: /^Prayer room \(illustrative position\) Prayer room/ })).toBeVisible({ timeout: 2_000 });
    }).toPass();
    await main.getByRole('listitem').getByRole('button', { name: /^Prayer room \(illustrative position\) Prayer room/ }).click();

    const details = main.getByRole('region', { name: 'Prayer room (illustrative position)' });
    await expect(details).toBeVisible();
    await expect(details.getByText('Demo', { exact: false }).first()).toBeVisible();
    await expect(page).toHaveURL(/poi=l5-prayer-room/);

    await details.getByRole('button', { name: 'Route here', exact: true }).click();
    await expect(page).toHaveURL(/to=l5-prayer-room/);
    // Round 4 (6.1.6): the time and the steps are their own region under the map ("Your route").
    const directions = main.getByRole('region', { name: 'Your route' });
    await expect(directions.getByRole('heading', { name: 'Step by step' })).toBeVisible();
    await expect(directions.getByRole('listitem').first()).toContainText('Start at');
    await expect(directions.getByText('Typical walking pace')).toBeVisible();
    await expect(directions.getByText('Slower pace')).toBeVisible();

    await expectNoHorizontalOverflow(page);
    await expectNoAxeViolations(page);
  });

  test('with a route set, the drawing starts on the first screen (critique-redesign2 item 4)', async ({ page }, testInfo) => {
    // Round 14 (spec 3.3, A-T3): the first screen without an alert; the demonstration strip is
    // hidden before first paint (`e2e/support/alert-strip.ts`), not budgeted.
    await hideAlertStrip(page);
    await page.goto('/en/kul/map?from=l5-kerb&to=g-gates-c');
    await expect(page.getByRole('main').getByRole('region', { name: 'Your route' })).toBeVisible();
    const box = (await page.getByRole('main').locator('[data-map-surface]').boundingBox())!;
    const screen = page.viewportSize()!;
    // Was y 686 of 900 at 1440 (214 px of drawing) and y 1,173 at 390 x 844.
    expect(box.y, testInfo.project.name).toBeLessThan(screen.height);
    // Round 12 (critique 11-1, issue 1): from 1024 px the drawing is the content's full width and
    // min(72vh, 46rem) tall (it was 726 x 419 beside a side column, all of it on the first screen):
    // it now starts on the first screen with at least 480 px of it there, and the page scrolls to the rest.
    if (testInfo.project.name === 'desktop') {
      expect(box.width, 'the full content width at 1440').toBeGreaterThanOrEqual(1100);
      expect(box.height, 'min(72vh, 46rem) at 1440 x 900').toBeGreaterThanOrEqual(0.72 * screen.height - 2);
      expect(screen.height - box.y, 'at least 480 px of drawing on the first screen').toBeGreaterThanOrEqual(480);
    } else expect(box.y + 200, 'at least 200 px of drawing on a phone').toBeLessThan(screen.height);
  });

  test('deep link to a route across levels, with step-free routing and keyboard zoom', async ({ page }) => {
    await page.goto('/en/kul/map?from=l5-kerb&to=g-gates-c');
    const directions = page.getByRole('main').getByRole('region', { name: 'Your route' });
    const controls = page.getByRole('main').getByRole('region', { name: 'Directions' });
    await expect(directions.getByRole('button', { name: /Take the train to Aerotrain station \(Satellite Building\)/ })).toBeVisible();
    await expect(directions.getByText('Arrive at Gates C (Satellite Building)')).toBeVisible();

    await page.goto('/en/kul/map?from=l5-row-b&to=l3-toilets');
    await expect(directions.getByText('Includes an escalator or stairs')).toBeVisible();
    await controls.getByRole('switch', { name: 'Step-free route only' }).click();
    await expect(directions.getByText('Step-free', { exact: true })).toBeVisible();
    await expect(directions.getByRole('button', { name: /Take the lift down to Level 3/ })).toBeVisible();
    await expect(page).toHaveURL(/sf=1/);

    const surface = page.getByRole('group', { name: /Schematic map:/ });
    const zoomOut = page.getByRole('button', { name: 'Zoom out' });
    await expect(zoomOut).toBeDisabled();
    await surface.focus();
    await expect(async () => {
      await page.keyboard.press('+');
      await expect(zoomOut).toBeEnabled({ timeout: 1_000 });
    }).toPass();
    await page.getByRole('button', { name: 'Reset view' }).click();
    await expect(zoomOut).toBeDisabled();
    await expectNoAxeViolations(page);
  });

  test('filters apply to the map and to the list view', async ({ page, isMobile }) => {
    await page.goto('/en/kul/map?level=GATES');
    const main = page.getByRole('main');
    const list = main.getByRole('region', { name: 'All places on this map' });
    // Round 11 (floor plans): on a phone the list and its filters are a sheet over the plan, opened
    // from the handle under the drawing.
    if (isMobile) {
      await expect(async () => {
        await main.getByRole('button', { name: /^List of places/ }).click();
        await expect(list).toBeVisible({ timeout: 2_000 });
      }).toPass();
    }
    await expect(list).toBeVisible();
    await expect(async () => {
      await main.getByRole('button', { name: /^Gates 5$/ }).click();
      // Round 11: the filters are written as `category` (`cat` is still read).
      await expect(page).toHaveURL(/category=gates/, { timeout: 2_000 });
    }).toPass();
    await expect(list.getByText('5 places')).toBeVisible();
    await expect(list.getByRole('heading', { name: /Gates: Contact Pier and Satellite/ })).toBeVisible();
    await expect(list.getByRole('heading', { name: /Level 5: departures/ })).toHaveCount(0);
    await list.getByRole('button', { name: 'Show on map: Gates C (Satellite Building)' }).click();
    await expect(page).toHaveURL(/poi=g-gates-c/);
    await expect(main.getByRole('button', { name: /Gates C \(Satellite Building\)\. Gates\./ })).toBeFocused();
  });

  // Round 11 (floor plans): Penang's plan is switched on; Kota Kinabalu (facilities, no plan) says so.
  // Round 15 verify (V2-06; spec 3.9, 3.11), intended change: Kota Kinabalu's map page is the one
  // coming-soon template (round 14's own "No map for … yet" empty state is gone), noindex.
  test('an airport without a map says so with the coming-soon template and points elsewhere', async ({ page, request }) => {
    const html = await (await request.get('/en/bki/map')).text();
    expect(html).toMatch(/<meta name="robots" content="noindex, follow"/);
    await page.goto('/en/bki/map');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(/^Terminal map (at|of) Kota Kinabalu/);
    await expect(main.getByText('Not in this prototype yet.', { exact: true })).toBeVisible();
    await expect(main.locator('[data-block="ready-at"] a[href="/en/kul/map"]')).toHaveCount(1);
    await expect(main.locator('[data-where-to-check] li').first()).toBeVisible();
    await expect(main.getByText('No map for Kota Kinabalu International Airport yet')).toHaveCount(0);
    await expectNoAxeViolations(page);
  });

  test('an illustrative pin for an unpublished location claims no level or area (C-04)', async ({ page }) => {
    await page.goto('/en/kul/map?poi=l5-prayer-room');
    const details = page.getByRole('main').getByRole('region', { name: 'Prayer room (illustrative position)' });
    await expect(details).toBeVisible();
    await expect(details).toContainText('Position illustrative: level and area not published.');
    await expect(details).not.toContainText('Level 5: departures');
    await expect(details).not.toContainText('Public area (landside)');
    // A sourced place keeps its level.
    await page.goto('/en/kul/map?poi=l5-calm-room');
    await expect(page.getByRole('main').getByRole('region', { name: 'Calm Room' })).toContainText('Level 5: departures');
  });

  test('From and To options are unique, and a step-free arrival route names the level change, immigration and customs (C-08, C-09)', async ({ page }) => {
    await page.goto('/en/kul/map?from=g-gates-c&to=l3-kerb&sf=1');
    const directions = page.getByRole('main').getByRole('region', { name: 'Your route' });
    await expect(directions.getByText('Arrive at Arrivals pick-up')).toBeVisible();
    const controls = page.getByRole('main').getByRole('region', { name: 'Directions' });
    const labels = await controls.getByRole('combobox', { name: 'From' }).locator('option').allTextContents();
    const places = labels.filter((label) => label.includes(' · '));
    expect(places.length).toBeGreaterThan(30);
    expect(new Set(places).size, 'duplicate option labels').toBe(places.length);
    expect(places).toContain('Aerotrain station (Satellite Building) · Gates');

    const steps = directions.getByRole('listitem');
    await expect(steps.filter({ hasText: 'Go down to Level 3: arrivals, to Arrival immigration' })).toHaveCount(1);
    await expect(steps.filter({ hasText: 'Step-free: use a lift or ramp' })).toHaveCount(1);
    await expect(steps.filter({ hasText: 'Go through Customs' })).toHaveCount(1);
    await expect(steps.filter({ hasText: /^\s*\d*\s*Walk on/ })).toHaveCount(0);
    await expectNoAxeViolations(page);
  });

  test('renders in Bahasa Malaysia', async ({ page }) => {
    await page.goto('/ms/kul/map?poi=l5-calm-room');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Peta terminal' })).toBeVisible();
    await expect(main.getByRole('region', { name: 'Bilik Tenang' })).toBeVisible();
  });
});

/**
 * Round 15 (spec 3.8 Facilities; PG-T9), intended change: the facilities directory (filters, cards,
 * "Most looked for", the "Not published yet" region) became one list of kinds, each a row that opens to
 * its places (terminal, side of security, where; "Show on map"), with the Before security / After
 * security / Both switch above it. Lounges moved to their own page ("Lounges and hotel ›").
 */
test.describe('facilities: one list of kinds', () => {
  test.describe.configure({ timeout: 120_000 });

  test('a row per kind with its count, the side switch narrows the places, and a place links to the map', async ({ page }) => {
    await page.goto('/en/kul/facilities', { waitUntil: 'networkidle' });
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Facilities' })).toBeVisible();
    await expect(main.getByText(/^\d+ facilities$/)).toHaveCount(0);
    const rows = main.locator('details[data-kind]');
    expect(await rows.count()).toBeGreaterThanOrEqual(19);
    await expect(main.locator('details#kind-fast-track')).toHaveCount(1);
    await expect(main.getByRole('link', { name: /Lounges and hotel/ })).toHaveAttribute('href', '/en/kul/lounges');

    // Round 15 verify (V1-07): a kind whose count changes with the side, asserted strictly, so a dead
    // switch fails. KLIA lists 11 ATM entries: 8 before security, 2 after, and one with no side
    // published, which shows under each setting (9 before, 3 after).
    // (Prayer rooms are 4 before and 5 after security, 5 in all: they could not tell a dead switch.)
    const atm = main.locator('details#kind-atm');
    const atmCount = async () => Number(/(\d+)\s*$/.exec(await atm.locator('summary').innerText())?.[1] ?? 'NaN');
    const both = await atmCount();
    expect(both).toBe(11);
    await main.locator('label', { hasText: /^After security$/ }).click();
    await expect(main.locator('input[data-switch-option="2"]')).toBeChecked();
    await expect.poll(atmCount).toBe(3);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expectNoAxeViolations(page);
    await main.locator('label', { hasText: /^Before security$/ }).click();
    await expect.poll(atmCount).toBe(9);

    // Both again (every ATM back); the Calm Room's row opens to its place, which opens the floor plan on it.
    await main.locator('label', { hasText: /^Both$/ }).click();
    await expect.poll(atmCount).toBe(both);
    const calm = main.locator('details#kind-calm-room');
    await calm.locator('summary').click();
    await expect(calm).toHaveAttribute('open', '');
    await calm.getByRole('link', { name: /Show on map/ }).first().click();
    await expect(page).toHaveURL(/\/en\/kul\/map\?t=T1&poi=l5-calm-room/, { timeout: 30_000 });
    await expect(main.getByRole('region', { name: 'Calm Room' })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  // C-07: a parent reaches the nursing-room answer quickly. Round 15: one tap on the "Nursing and baby
  // care" row shows every room with its published place (round 13: a quick find into the list).
  test('a parent reaches the nursing-room answer in one interaction (C-07)', async ({ page }) => {
    await page.goto('/en/kul/facilities', { waitUntil: 'networkidle' });
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Facilities' })).toBeVisible();
    await expect(main.getByRole('region', { name: 'Not published yet' })).toHaveCount(0);
    const nursing = main.locator('details#kind-nursing-room');
    await expect(nursing.locator('summary')).toContainText('4');
    await nursing.locator('summary').click();
    const rooms = nursing.locator('li[data-entry]');
    await expect(rooms).toHaveCount(4);
    await expect(rooms.first()).toBeVisible();
    await expect(rooms.first()).toBeInViewport();
    await expect(rooms.first()).toContainText(/T[12] · /);
    await expectNoAxeViolations(page);
  });
});

/**
 * Closing fix (verification VA6 items 3 and 5): a route in the address no longer moves the controls
 * when it is applied (the From name was written after hydration and grew from one line to two or
 * three: CLS 0.044 in English and 0.052 in Malay at 1440 px), and on the 390 x 844 phone no
 * control on the first screen is cut by the fixed phone bar (the pan and zoom buttons were at y
 * 765 to 809, the bar starts at 785).
 */
test.describe('terminal map: closing fix', () => {
  for (const lang of ['en', 'ms'] as const) {
    test(`a route in the address moves nothing when it is applied (CLS 0.01 or less, ${lang})`, async ({ page, request }) => {
      const csp = (await request.get('/en/offline')).headers()['content-security-policy'] ?? '';
      test.skip(csp.includes('unsafe-eval'), 'layout shift is measured on a production build');
      await page.addInitScript(() => {
        const store = window as unknown as { __shift: number };
        store.__shift = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!entry.hadRecentInput) store.__shift += entry.value;
        }).observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(`/${lang}/kul/map?from=l5-kerb&to=g-gates-c`, { waitUntil: 'load' });
      // The full names are in the fields from the first paint, and stay after hydration.
      const from = lang === 'en' ? 'Departures drop-off · Level 5' : 'Kawasan menurunkan penumpang berlepas · Aras 5';
      const fields = page.getByRole('main').locator('[data-route-fields]');
      await expect(fields.locator('[data-place-select="from"] [data-place-shown]')).toHaveText(from);
      await expect(page.getByRole('main').getByRole('region', { name: lang === 'en' ? 'Your route' : /Laluan anda/ })).toBeVisible();
      await expect(fields.getByRole('combobox').first()).toHaveValue('l5-kerb');
      await page.waitForTimeout(1_500);
      expect(await page.evaluate(() => (window as unknown as { __shift: number }).__shift)).toBeLessThanOrEqual(0.01);
    });
  }

  test('on the first phone screen no map control is cut by the phone bar', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'the fixed phone bar is a phone layout');
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ['/en/kul/map', '/en/kul/map?from=l5-kerb&to=g-gates-c', '/ms/kul/map?from=l5-kerb&to=g-gates-c']) {
      await page.goto(path);
      const zoomIn = page.getByRole('main').getByRole('button', { name: /^(Zoom in|Zum masuk)$/ });
      await expect(zoomIn).toBeVisible();
      if (path.includes('from=')) await expect(page.locator('[data-route-connectors]')).toBeVisible();
      const cut = await page.evaluate(() => {
        const bar = [...document.querySelectorAll('nav')].find((nav) => getComputedStyle(nav).position === 'fixed' && nav.getBoundingClientRect().top > innerHeight / 2);
        const top = bar ? bar.getBoundingClientRect().top : innerHeight;
        // Round 11 (floor plans): the plan's card is the height of the screen between the sticky bars,
        // so on the first screen its drawing (one tab stop, scrolled into view when focused) runs on
        // under the phone bar by design; no other control may be cut (the card itself is checked below).
        return [...document.querySelectorAll('main a[href], main button, main select, main input, main [tabindex="0"]:not([data-map-surface])')]
          .filter((element) => {
            const box = element.getBoundingClientRect();
            return box.height > 0 && box.top < top - 0.5 && box.bottom > top + 0.5;
          })
          .map((element) => `${element.getAttribute('aria-label') ?? element.textContent?.trim().slice(0, 40)}`);
      });
      expect(cut, path).toEqual([]);
      // The pan and zoom buttons are all on the first screen, above the bar.
      const group = page.getByRole('main').getByRole('group', { name: /^(Map controls|Kawalan peta)$/ });
      for (const button of await group.getByRole('button').all()) await expect(button).toBeInViewport({ ratio: 1 });
      // Round 11: the plan's card fits the screen between the sticky header and the phone bar, so
      // scrolled to, the whole plan, its controls and its list handle are on one screen.
      // Round 12: the chip is inside the drawing now; the card is marked as such.
      const card = (await page.locator('[data-plan-card]').boundingBox())!;
      const room = await page.evaluate(() => innerHeight - 56 - 72);
      expect(card.height, path).toBeLessThanOrEqual(room);
      expect(card.height, path).toBeGreaterThan(room * 0.8);
    }
  });
});

test.describe('missing airport sections (C-06)', () => {
  // Status codes only behave for real on `next start` (docs/engineering/next16-notes.md, section 5):
  // the dev server always answers 200. Run against a production server, or set E2E_STATUS_CODES=1.
  test.skip(Boolean(process.env.PLAYWRIGHT_BASE_URL) && !process.env.E2E_STATUS_CODES, 'needs next start');
  test.describe.configure({ timeout: 600_000 });

  // Round 10 (client request 4): every known airport and section pair is a page. Where the
  // content layer has the section, its page (unchanged); otherwise its coming-soon page at the
  // same URL, marked as such and titled "...: coming soon". An unknown airport is still a 404.
  test('every airport and section pair answers 200 from the first and a repeat request: its content or its coming-soon page', async ({ request }) => {
    // The 39 airports, from the airport directory.
    const directory = await (await request.get('/en/airports')).text();
    const airports = [...new Set([...directory.matchAll(/href="\/en\/([a-z]{3})"/g)].map((match) => match[1]))];
    expect(airports).toHaveLength(39);
    // Airports with a content file (src/content/index.ts) get transit's simple page.
    const withContent = new Set(['kul', 'pen', 'bki', 'kch', 'lgk', 'szb']);
    const sections = ['flights', 'map', 'facilities', 'transport', 'parking', 'shop-dine', 'lounges', 'transit'] as const;
    const failures: string[] = [];
    let comingSoon = 0;
    for (const airport of airports) {
      const overview = await request.get(`/en/${airport}`, { maxRedirects: 0 });
      if (overview.status() !== 200) failures.push(`/en/${airport}: ${overview.status()}`);
      for (const section of sections) {
        const path = `/en/${airport}/${section}`;
        for (const attempt of ['first', 'repeat']) {
          const response = await request.get(path, { maxRedirects: 0 });
          if (response.status() !== 200) failures.push(`${path} (${attempt}): ${response.status()}, expected 200`);
          if (attempt === 'repeat') continue;
          const html = await response.text();
          const soon = html.includes(`data-coming-soon="${section}"`);
          if (soon) comingSoon += 1;
          if (soon && !/<title>[^<]*: coming soon/.test(html)) failures.push(`${path}: a coming-soon page without "coming soon" in its title`);
          if (!soon && html.includes('<title>Page not found')) failures.push(`${path}: not-found title`);
          if (section === 'transit' && withContent.has(airport) && soon) failures.push(`${path}: the simple transit page was replaced`);
        }
      }
    }
    expect(failures).toEqual([]);
    expect(comingSoon).toBeGreaterThan(200);
    for (const path of ['/en/zzz/parking', '/ms/zzz/transport']) expect((await request.get(path, { maxRedirects: 0 })).status(), path).toBe(404);
  });
});

/* ------------------------------------------------------------------------------------------------
 * Round 15 verify (V5-06, V4-11): the viewer bar's level tabs at 1440, and keyboard focus on the plan
 * at 390.
 * ---------------------------------------------------------------------------------------------- */
test.describe('round 15 verify: the plan’s level tabs and keyboard focus', () => {
  test.describe.configure({ timeout: 120_000 });

  // V5-06: at 1440 the seven KLIA level tabs ran in one scrolling row under the plan chip and the zoom
  // buttons ("Level 3 / arriv…" cut, no cue). From 640 px they wrap: every tab is whole and visible.
  test('at 1440 every level tab is whole and inside the bar, none under the plan chip or the zoom buttons', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/en/kul/map', { waitUntil: 'networkidle' });
    const group = page.getByRole('main').getByRole('group', { name: 'Level', exact: true });
    const tabs = group.locator('label');
    expect(await tabs.count()).toBeGreaterThanOrEqual(7);
    const { cut, covered } = await group.evaluate((element) => {
      const row = element.querySelector('div') ?? element;
      const rowBox = row.getBoundingClientRect();
      const blockers = [...document.querySelectorAll('main [data-map-disclaimer], main [role="group"][aria-label]')].filter((node) => !element.contains(node) && node !== element).map((node) => node.getBoundingClientRect());
      const labels = [...element.querySelectorAll('label')].map((label) => ({ text: label.textContent?.trim() ?? '', box: label.getBoundingClientRect() }));
      return {
        cut: labels.filter(({ box }) => box.left < rowBox.left - 0.5 || box.right > rowBox.right + 0.5).map(({ text }) => text),
        covered: labels.filter(({ box }) => blockers.some((other) => other.width > 0 && !(box.right <= other.left || box.left >= other.right || box.bottom <= other.top || box.top >= other.bottom))).map(({ text }) => text),
      };
    });
    expect(cut, 'tabs cut by the bar').toEqual([]);
    expect(covered, 'tabs under the chip or the controls').toEqual([]);
  });

  // V1-04 (one line each): on phones neither the terminal switch nor a level tab shows its hint, so each
  // takes one line ("T1 | T2", "Level 5"); the hints are still read with each option.
  test('at 390 the terminal switch and the level tabs take one line each, their hints read but not shown', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/en/kul/map', { waitUntil: 'networkidle' });
    const main = page.getByRole('main');
    for (const name of ['Terminal', 'Level']) {
      const group = main.getByRole('group', { name, exact: true });
      const heights = await group.locator('label').evaluateAll((labels) => labels.filter((label) => label.getClientRects().length > 0).map((label) => Math.round(label.getBoundingClientRect().height)));
      expect(heights.length, name).toBeGreaterThan(1);
      for (const height of heights) expect(height, `${name}: one line`).toBeLessThanOrEqual(48);
    }
  });

  // V4-11 (WCAG 2.4.7): a place on the plan reached from the keyboard was off the drawing (x −43 at 390)
  // and the plan did not move. Each focused place is now inside the drawing's frame.
  test('at 390 every place reached from the keyboard is inside the drawing', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en/kul/map', { waitUntil: 'networkidle' });
    const frame = page.locator('main [data-plan-frame]');
    const stop = page.locator('main [data-poi][tabindex="0"]');
    await stop.focus();
    const outside: string[] = [];
    for (let index = 0; index < 40; index += 1) {
      await page.waitForTimeout(60);
      const result = await page.evaluate(() => {
        const active = document.activeElement as Element | null;
        if (!active?.matches('[data-poi]')) return null;
        const mark = (active.querySelector('circle, rect') ?? active).getBoundingClientRect();
        const box = document.querySelector('main [data-plan-frame]')!.getBoundingClientRect();
        const inside = mark.right > box.left && mark.left < box.right && mark.bottom > box.top && mark.top < box.bottom;
        return { id: active.getAttribute('data-poi'), inside };
      });
      if (!result) break;
      if (!result.inside) outside.push(result.id ?? '?');
      await page.keyboard.press(index % 10 < 5 ? 'ArrowRight' : 'ArrowDown');
    }
    await expect(frame).toBeVisible();
    expect(outside, 'focused places outside the drawing').toEqual([]);
  });
});
