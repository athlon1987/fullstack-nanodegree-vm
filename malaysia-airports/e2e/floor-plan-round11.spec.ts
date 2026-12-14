import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { AXE_TAGS } from './support/axe';

/**
 * Round 11 (floor plans: interface): the detailed floor plans of KLIA Terminals 1 and 2 and of
 * Penang. Level and terminal switching (each terminal's plan loads on its own), category filters,
 * search, deep links, keyboard zoom and the markers' single tab stop, the list and the plan kept in
 * step, the hand-off to the route planner, the phone sheet, and axe in both languages and themes.
 */

type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];

async function axe(page: Page) {
  const results = await new AxeBuilder({ page: page as unknown as AxePage }).withTags([...AXE_TAGS]).analyze();
  return results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

/** Choose an option of a segmented control (a radio inside its label) by clicking its label. */
async function choose(page: Page, name: string | RegExp) {
  await page.getByRole('main').locator('label').filter({ has: page.getByRole('radio', { name }) }).filter({ visible: true }).first().click();
}

/** The list of places: the side list on a desktop, a sheet opened from its handle on a phone. */
async function openList(page: Page, isMobile: boolean) {
  const list = page.locator('#map-places');
  if (!isMobile) return list;
  await expect(async () => {
    await page.getByRole('main').getByRole('button', { name: /^List of places/ }).click();
    await expect(list).toBeVisible({ timeout: 2_000 });
  }).toPass();
  return list;
}

test.describe('floor plans (round 11)', () => {
  test.describe.configure({ timeout: 120_000 });

  test('the terminal switcher loads Terminal 2 on its own, and the level tabs switch its levels', async ({ page, request }) => {
    // The page carries Terminal 1's plan only; Terminal 2's is its own static JSON.
    const html = await (await request.get('/en/kul/map')).text();
    expect(html).toContain('kul-t1-schematic');
    expect(html).not.toContain('t2-l3-security');
    const plan = await request.get('/en/kul/map/plan/T2');
    expect(plan.status()).toBe(200);
    expect(((await plan.json()) as { map: { id: string } }).map.id).toBe('kul-t2-floor-plan');
    expect((await request.get('/en/kul/map/plan/T9')).status()).toBe(404);

    await page.goto('/en/kul/map');
    const main = page.getByRole('main');
    const loaded = page.waitForResponse((response) => response.url().endsWith('/en/kul/map/plan/T2'));
    await expect(async () => {
      await choose(page, 'KLIA Terminal 2');
      await expect(page).toHaveURL(/t=T2/, { timeout: 2_000 });
    }).toPass();
    expect((await loaded).status()).toBe(200);
    // Round 13 (review five, ux lift), intended change: klia2 opens on its departure level, Level 3
    // (it opened on the mezzanine, Level 3A, which shows 3 places).
    await expect(main.getByRole('group', { name: /Schematic map: Level 3: departures/ })).toBeVisible();
    await expect(main.getByRole('status').filter({ hasText: 'Loading the' })).toHaveCount(0);
    await choose(page, /^Level 2/);
    await expect(page).toHaveURL(/level=L2/);
    await expect(main.getByRole('group', { name: /Schematic map: Level 2/ })).toBeVisible();
    // Back to Terminal 1 (in the page): no fetch, its first level.
    await choose(page, 'KLIA Terminal 1');
    await expect(main.getByRole('group', { name: /Schematic map: Level 5/ })).toBeVisible();
    await expect(page).not.toHaveURL(/level=/);
  });

  test('a category filter keeps only its places on the plan and in the list, and is in the address', async ({ page, isMobile }) => {
    await page.goto('/en/kul/map?level=GATES');
    const main = page.getByRole('main');
    const list = await openList(page, isMobile);
    const chip = main.getByRole('button', { name: /^Money and exchange \d+$/ });
    await expect(async () => {
      await chip.click();
      await expect(page).toHaveURL(/category=money/, { timeout: 2_000 });
    }).toPass();
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
    const items = list.locator('[data-list-poi]');
    await expect.poll(async () => (await items.evaluateAll((nodes) => nodes.map((node) => node.querySelector('p.type-body-sm')?.textContent ?? ''))).every((text) => /money|atm|bureau|banking|exchange|cash/i.test(text))).toBe(true);
    // Every place left on the plan and in the list is a money changer or an ATM.
    const ids = await page.locator('svg [data-poi], svg [data-dot]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-poi') ?? node.getAttribute('data-dot')));
    expect(ids.length).toBeGreaterThan(3);
    expect(await items.count()).toBe(ids.length);
    expect(new Set(await items.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-list-poi'))))).toEqual(new Set(ids));
    // A deep link with the category gives the same.
    await page.goto('/en/kul/map?level=GATES&category=money');
    await expect(page.locator('svg [data-poi], svg [data-dot]')).toHaveCount(ids.length);
  });

  test('search finds a shop by its published category, and its card gives the published details, source and date', async ({ page }) => {
    await page.goto('/en/kul/map');
    const main = page.getByRole('main');
    const search = main.getByRole('searchbox', { name: 'Search this map' });
    await expect(async () => {
      await search.fill('');
      await search.fill('starbucks cafes');
      await expect(main.getByRole('listitem').getByRole('button', { name: /^Starbucks/ }).first()).toBeVisible({ timeout: 2_000 });
    }).toPass();
    await main.getByRole('listitem').getByRole('button', { name: /^Starbucks Food and drink · Gates/ }).click();
    await expect(page).toHaveURL(/poi=starbucks-cpi-4-a03/);
    await expect(page).toHaveURL(/level=GATES/);
    const card = main.getByRole('region', { name: 'Starbucks' });
    await expect(card).toBeVisible();
    await expect(card).toContainText('Cafes');
    await expect(card).toContainText('CPI-4-A03');
    await expect(card).toContainText('Approximate position within Contact Pier, international area: gates G and H.');
    await expect(card.locator('[data-source-read]')).toHaveText('From Malaysia Airports Holdings Berhad, read 5 December 2026');
    await expect(card.locator('[data-position]')).toHaveAttribute('data-position', 'zone');
    // The place is drawn in full and pressed on the plan, and marked in the list.
    await expect(main.getByRole('button', { name: /^Starbucks\. Food and drink\./ })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-list-poi="starbucks-cpi-4-a03"]')).toHaveAttribute('aria-current', 'true');
  });

  test('deep links open the level, the place and the filter; the route hand-off writes the steps', async ({ page, isMobile }) => {
    await page.goto('/en/kul/map?poi=l5-calm-room&category=lounges,information');
    const main = page.getByRole('main');
    const card = main.getByRole('region', { name: 'Calm Room' });
    await expect(card).toContainText('Approximate position, near Din by Din Tai Fung as published.');
    await expect(main.getByRole('radio', { name: /^Level 5/ })).toBeChecked();
    await openList(page, isMobile);
    await expect(main.getByRole('button', { name: /^Lounges and hotels \d+$/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(main.getByRole('button', { name: /^Information \d+$/ })).toHaveAttribute('aria-pressed', 'true');
    // The earlier `cat` parameter still works.
    await page.goto('/en/kul/map?level=GATES&cat=gates');
    await openList(page, isMobile);
    await expect(main.getByRole('button', { name: /^Gates 5$/ })).toHaveAttribute('aria-pressed', 'true');

    // "Route here" from a published shop's card: the planner takes it as the destination.
    await page.goto('/en/kul/map?poi=starbucks-cpi-4-a03');
    await main.getByRole('region', { name: 'Starbucks' }).getByRole('button', { name: 'Route here', exact: true }).click();
    await expect(page).toHaveURL(/to=starbucks-cpi-4-a03/);
    const directions = main.getByRole('region', { name: 'Your route' });
    await expect(directions.getByRole('listitem').first()).toContainText('Start at');
    await expect(directions.getByText('Arrive at Starbucks')).toBeVisible();
  });

  test('keyboard: the plan zooms with plus and minus, and the places are one tab stop moved by the arrow keys', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard');
    await page.goto('/en/kul/map?level=GATES');
    const main = page.getByRole('main');
    const surface = main.getByRole('group', { name: /Schematic map: Gates/ });
    const zoomOut = main.getByRole('button', { name: 'Zoom out' });
    // Round 12: the Gates plan itself (the server's HTML draws the first level until the address is read).
    await expect(surface).toBeVisible();
    await expect(zoomOut).toBeDisabled();
    // The dot nearest the middle of the drawing (crowded places are dots at the first view).
    await expect.poll(async () => page.locator('svg [data-dot]').count()).toBeGreaterThan(0);
    const middle = await page.evaluate(() => {
      const svg = document.querySelector('[data-map-surface]')!.getBoundingClientRect();
      const dots = [...document.querySelectorAll('svg [data-dot]')].map((dot) => {
        const box = dot.getBoundingClientRect();
        return { id: dot.getAttribute('data-dot')!, distance: Math.hypot(box.x + box.width / 2 - (svg.x + svg.width / 2), box.y + box.height / 2 - (svg.y + svg.height / 2)) };
      });
      return dots.sort((a, b) => a.distance - b.distance)[0].id;
    });
    await surface.focus();
    await expect(async () => {
      await page.keyboard.press('+');
      await expect(zoomOut).toBeEnabled({ timeout: 1_000 });
    }).toPass();
    await page.keyboard.press('+');
    await page.keyboard.press('+');
    // Zoomed in, the crowded place has room: it is a full marker, a button with its name.
    await expect(page.locator(`svg [data-poi="${middle}"]`)).toHaveAttribute('role', 'button');
    await page.keyboard.press('0');
    await expect(zoomOut).toBeDisabled();
    // One tab stop for the places: Tab from the drawing lands on one marker; an arrow key moves to another.
    expect(await page.locator('svg [data-poi][tabindex="0"]').count()).toBe(1);
    await page.keyboard.press('Tab');
    const first = await page.evaluate(() => document.activeElement?.getAttribute('data-poi'));
    expect(first).toBeTruthy();
    await page.keyboard.press('ArrowRight');
    const second = await page.evaluate(() => document.activeElement?.getAttribute('data-poi'));
    expect(second).toBeTruthy();
    expect(second).not.toBe(first);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`poi=${second}`));
  });

  test('the list and the plan stay in step: a place under the pointer in the list is drawn in full', async ({ page, isMobile }) => {
    test.skip(isMobile, 'hover');
    await page.goto('/en/kul/map?level=GATES');
    const list = page.locator('#map-places');
    // Round 12: the Gates plan itself (the server's HTML draws the first level until the address is read).
    await expect(page.getByRole('main').getByRole('group', { name: /Schematic map: Gates/ })).toBeVisible();
    // A shop drawn as a dot at the first view becomes a full marker with its label while its list row is hovered.
    const dot = await page.locator('svg [data-dot]').first().getAttribute('data-dot');
    expect(dot).toBeTruthy();
    await list.locator(`[data-list-poi="${dot}"]`).hover();
    await expect(page.locator(`svg [data-poi="${dot}"]`)).toHaveCount(1);
    await list.locator(`[data-list-poi="${dot}"]`).getByRole('button', { name: /^Show on map:/ }).click();
    await expect(page).toHaveURL(new RegExp(`poi=${dot}`));
    await expect(page.locator(`svg [data-poi="${dot}"]`)).toBeFocused();
    // "All levels" lists every place of the plan.
    await choose(page, 'All levels');
    expect(await list.locator('[data-list-poi]').count()).toBeGreaterThan(190);
  });

  test('on a phone the list and filters are a sheet over the plan that takes and returns focus', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phone sheet');
    await page.goto('/en/kul/map');
    const main = page.getByRole('main');
    const handle = main.getByRole('button', { name: /^List of places/ });
    const list = page.locator('#map-places');
    await expect(list).toBeHidden();
    await expect(handle).toHaveAttribute('aria-expanded', 'false');
    await openList(page, true);
    await expect(handle).toHaveAttribute('aria-expanded', 'true');
    await expect(list).toBeFocused();
    // The sheet lies over the plan's card, inside it.
    const card = (await page.locator('[data-map-surface]').boundingBox())!;
    const sheet = (await list.boundingBox())!;
    expect(sheet.y).toBeGreaterThan(card.y - 200);
    await main.getByRole('button', { name: 'Back to the plan' }).click();
    await expect(list).toBeHidden();
    await expect(handle).toBeFocused();
    // Round 12 (critique 11-1, issue 9): Escape closes the sheet from anywhere in it, the list that
    // takes focus when it opens included, and focus goes back to the handle.
    await openList(page, true);
    await expect(list).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(list).toBeHidden();
    await expect(handle).toBeFocused();
    await openList(page, true);
    await list.getByRole('button', { name: /^Shops \d+$/ }).focus();
    await page.keyboard.press('Escape');
    await expect(list).toBeHidden();
    await expect(handle).toBeFocused();
    // Showing a place from the list closes the sheet and shows its card on the plan.
    await openList(page, true);
    await list.locator('[data-list-poi]').first().getByRole('button', { name: /^Show on map:/ }).click();
    await expect(list).toBeHidden();
    await expect(page.locator('[data-place-card]')).toBeVisible();
  });

  test('on a phone the handle names the filters on in a pill that never wraps alone (round 12)', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phone sheet');
    for (const path of ['/en/kul/map?level=GATES&category=money', '/ms/kul/map?level=GATES&category=money,shops']) {
      await page.goto(path);
      const handle = page.locator('[data-sheet-handle]');
      const pill = handle.locator('[data-sheet-filters]');
      await expect(pill).toHaveText(path.startsWith('/en') ? '1 filter on' : '2 penapis aktif');
      // One line box for the pill (its words never break), and it shares its line with the handle's title.
      const lines = await pill.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return new Set([...range.getClientRects()].filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top))).size;
      });
      expect(lines, path).toBe(1);
      const [title, count] = [(await handle.locator('.type-body').first().boundingBox())!, (await pill.boundingBox())!];
      expect(Math.abs(title.y + title.height / 2 - (count.y + count.height / 2)), path).toBeLessThan(8);
    }
  });

  // Round 15 (spec 3.8 Terminal map block 5, AP-MP8), intended change: the 13 places Malaysia Airports
  // lists without a position are rows inside one closed "Not on the plan (13)" (round 14: 13 open cards
  // in a region of their own); each row still gives its location as published.
  test('published places without a position are listed with their published location', async ({ page }) => {
    await page.goto('/en/kul/map', { waitUntil: 'networkidle' });
    const main = page.getByRole('main');
    await expect(main.getByRole('region', { name: 'Published, without a position on the plan' })).toHaveCount(0);
    const group = main.locator('details[data-block="not-on-plan"]');
    await expect(group).not.toHaveAttribute('open', '');
    await expect(group.locator('summary')).toHaveText(/^Not on the plan\s*\(13\)$/);
    await group.locator('summary').click();
    const rows = group.getByRole('listitem');
    await expect(rows).toHaveCount(13);
    await expect(rows.first()).toBeVisible();
    await expect(rows.first()).toContainText('Location as published:');
    await expect(main.getByText('How this plan is drawn').first()).toBeVisible();
  });

  test('Penang has its floor plan', async ({ page }) => {
    await page.goto('/en/pen/map?level=L1');
    const main = page.getByRole('main');
    await expect(main.locator('[data-map-disclaimer]')).toHaveText('Schematic floor plan, not to scale');
    await expect(main.getByRole('button', { name: /^Prayer room \(arrival concourse\)\. Prayer room \(surau\)\./ })).toBeVisible();
    await expect(main.getByRole('button', { name: /^Clinic\. / })).toBeVisible();
  });

  for (const [lang, theme] of [
    ['en', 'light'],
    ['ms', 'dark'],
    ['en', 'dark'],
    ['ms', 'light'],
  ] as const) {
    test(`axe: the plans in ${lang}, ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      for (const path of [`/${lang}/kul/map?level=GATES&poi=starbucks-cpi-4-a03`, `/${lang}/kul/map?t=T2&level=L2`, `/${lang}/pen/map`]) {
        await page.goto(path);
        await expect(page.getByRole('main').locator('[data-map-surface]')).toBeVisible();
        if (path.includes('t=T2')) await expect(page.getByRole('main').getByRole('group', { name: /: (Level|Aras) 2/ })).toBeVisible();
        if (path.includes('poi=')) await expect(page.locator('[data-place-card]')).toBeVisible();
        expect(await axe(page), path).toEqual([]);
      }
    });
  }
});
