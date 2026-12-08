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
  test('an airport without a map says so and points elsewhere', async ({ page }) => {
    await page.goto('/en/bki/map');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Terminal map' })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'No map for Kota Kinabalu International Airport yet' })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Open the facilities directory' })).toHaveAttribute('href', '/en/bki/facilities');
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

test.describe('facilities directory', () => {
  test.describe.configure({ timeout: 120_000 });

  test('filters by type and area, and links to the map', async ({ page }) => {
    await page.goto('/en/kul/facilities');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Facilities' })).toBeVisible();
    // 22 since D-02 added the two Fast Track records (kul-t1-fast-track, kul-t2-fast-track).
    await expect(main.getByText('22 facilities')).toBeVisible();

    const toggle = main.getByRole('button', { name: 'Filter facilities' });
    if (await toggle.isVisible()) await toggle.click();
    await expect(async () => {
      await main.getByRole('button', { name: /^Lounge 6$/ }).click();
      await expect(page).toHaveURL(/cat=lounge/, { timeout: 2_000 });
    }).toPass();
    await expect(main.getByText('6 facilities')).toBeVisible();
    await main.getByRole('button', { name: 'Passenger-only area (airside)' }).click();
    await expect(page).toHaveURL(/area=airside/);
    await expect(main.getByText('6 facilities')).toBeVisible();
    // The filter clicks leave the page scrolled so that a chip can straddle the sticky header at
    // that instant, which axe's target-size rule counts as obscured. Check from the top of the page.
    await page.evaluate(() => window.scrollTo(0, 0));
    // Round 14: the filtered cards in the window settle into place (A5's `Reveal`); axe reads text
    // mid-fade at a lower contrast, so check once every block in the window has settled.
    await expect
      .poll(() => page.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter((block) => { const box = block.getBoundingClientRect(); return box.bottom > 0 && box.top < innerHeight && block.getAttribute('data-reveal') !== 'done'; }).length))
      .toBe(0);
    await expectNoAxeViolations(page);

    await main.getByRole('button', { name: 'Clear filters' }).first().click();
    await expect(main.getByText('22 facilities')).toBeVisible();
    // Round 14: clearing the filters draws the groups again and they settle into place as they enter
    // the window (A5's `Reveal`); a click on a card that is still being replaced is lost, so click
    // again until the map opens (the link and its target are what this checks).
    await expect(async () => {
      if (/\/kul\/facilities/.test(page.url())) await main.getByRole('link', { name: 'Show on map: Calm Room' }).click({ timeout: 3_000 });
      await expect(page).toHaveURL(/\/en\/kul\/map\?t=T1&poi=l5-calm-room/, { timeout: 3_000 });
    }).toPass({ timeout: 30_000 });
    await expect(main.getByRole('region', { name: 'Calm Room' })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test('a parent reaches the nursing-room answer in two interactions (C-07)', async ({ page }) => {
    await page.goto('/en/kul/facilities');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Facilities' })).toBeVisible();
    // Unfiltered, the unpublished categories are listed at the end.
    const unpublished = main.getByRole('region', { name: 'Not published yet' });
    await expect(unpublished.getByRole('article', { name: 'Accessible toilet' })).toBeVisible();
    // Round 13 ("Places"), changed on purpose: the floor plans publish baby care rooms in both
    // terminals, so they are no longer "not published" (round13.md, Places). The parent's way in is
    // the quick find, which opens their group in Malaysia Airports' list with each room's published
    // location. Verification, round 13: the group must open and come into view, not only the address.
    await expect(unpublished.getByRole('article', { name: 'Nursing and baby care room' })).toHaveCount(0);
    await main.getByRole('region', { name: 'Most looked for' }).getByRole('link', { name: /Nursing and baby care room/ }).click();
    await expect(page).toHaveURL(/\/en\/kul\/facilities#places-nursing-room$/);
    const rooms = page.locator('#places-nursing-room > li');
    await expect(rooms).toHaveCount(4);
    await expect(rooms.first()).toBeVisible();
    await expect(rooms.first()).toBeInViewport();
    await expect(main.getByRole('heading', { name: 'No facilities match these filters' })).toHaveCount(0);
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
