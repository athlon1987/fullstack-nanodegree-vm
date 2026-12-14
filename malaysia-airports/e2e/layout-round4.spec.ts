import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { hideAlertStrip } from './support/alert-strip';
import { expectNoAxeViolations } from './support/axe';

/**
 * Round 4, layout package (docs/qa/fixes/round4-layout.md): answer-first placement (6.1.6),
 * density (6.1.7, A-14), measurement hand-offs (6.1.9, E-17), the accessibility statement
 * (6.1.10) and the 404s that logged React error #419 (gallery notes).
 */

const phone = { width: 390, height: 844 };

async function isDevServer(request: APIRequestContext): Promise<boolean> {
  const response = await request.get('/en/offline');
  return (response.headers()['content-security-policy'] ?? '').includes('unsafe-eval');
}

/** Set the site's text size before the page loads (the preferences store). */
async function textSize(page: Page, size: 100 | 112 | 125) {
  await page.addInitScript((value) => localStorage.setItem('ma:preferences:v1', JSON.stringify({ textSize: value })), size);
}

test.describe('answer first and placement (6.1.6)', () => {
  // Round 15 (spec 3.8 Transport blocks 2 and 3; PG-T11): the answer card ("To KL Sentral": KLIA Ekspres,
  // its time and fares) replaces round 14's glance, and the touting warning is one line under it ("Book
  // taxis only at the coupon counters. Scam alerts ›"). Still: the fare first, on the first phone screen.
  test('transport: the KLIA Ekspres fare is on the first phone screen, above the touting warning', async ({ page }) => {
    await page.setViewportSize(phone);
    for (const lang of ['en', 'ms']) {
      await page.goto(`/${lang}/kul/transport`);
      await expect(page.locator('[data-transport-glance]')).toHaveCount(0);
      const answer = page.locator('main [data-block="transport-answer"]');
      await expect(answer).toHaveAttribute('data-answer', '');
      await expect(answer).toContainText('KLIA Ekspres');
      const fare = answer.getByText('RM 55', { exact: true }).first();
      const warning = page.locator('main [data-block="scam-rule"]');
      await expect(warning).toContainText(lang === 'en' ? 'Book taxis only at the coupon counters' : 'Tempah teksi hanya di kaunter kupon');
      await expect(fare).toBeVisible();
      await expect(warning).toBeVisible();
      // Measured after hydration (the fare row settles on today's fare once the clock is read).
      await expect.poll(async () => ((await fare.boundingBox())?.y ?? Infinity) < ((await warning.boundingBox())?.y ?? -Infinity), { message: 'fare above the warning' }).toBe(true);
      const fareBox = await fare.boundingBox();
      // Was 1,658 px (English) and 1,846 px (Malay) before round 4; inside the first 844 px screen.
      expect(fareBox!.y + fareBox!.height).toBeLessThan(phone.height);
    }
  });

  // Round 15 (spec 3.8 Transit block 2), intended change: the verdict summary above the form went; the
  // result follows the form. Changing the layover still changes the verdict at once, and on a phone the
  // verdict sits right under the form's last field.
  test('transit: the verdict follows the form and changes with the layover on a phone', async ({ page }) => {
    await page.setViewportSize(phone);
    await page.goto('/en/kul/transit', { waitUntil: 'networkidle' });
    await expect(page.locator('[data-verdict-summary]')).toHaveCount(0);
    const verdict = page.locator('main [data-transit-verdict]');
    await expect(verdict).toBeVisible();
    const layover = page.getByRole('combobox', { name: 'Time between flights' });
    await expect(async () => {
      await layover.selectOption({ index: 0 });
      await expect(verdict).toHaveAttribute('data-transit-verdict', 'very-tight', { timeout: 2000 });
    }).toPass({ timeout: 20_000 });
    await expect(verdict.locator('#transit-verdict-title')).toContainText('Very tight');
    const field = (await layover.boundingBox())!;
    const result = (await verdict.boundingBox())!;
    expect(result.y).toBeGreaterThan(field.y);
    expect(result.y - (field.y + field.height)).toBeLessThan(200);
  });

  // Intended change (critique-redesign2 item 4, polish round): on a phone the drawing now comes
  // first, on the first screen, with From and To right under it; round 4 had put the form first,
  // which left a deep link's route two screens down (y 1,173 at 390 x 844).
  test('map on a phone: the drawing is on the first screen, From and To follow it, and no chip covers the disclaimer', async ({ page }) => {
    // Round 14 (spec 3.3, A-T3): the y 300 rule is the first screen without an alert; the
    // demonstration strip is hidden before first paint (`e2e/support/alert-strip.ts`), not budgeted.
    await hideAlertStrip(page);
    await page.setViewportSize(phone);
    // Round 12 (critique 11-1, issue 1): on the plan's own page the drawing starts at or above y 300
    // and fills 60 % of the first screen above the phone bar (it started at y 555).
    await page.goto('/en/kul/map');
    const plan = (await page.getByRole('main').locator('[data-map-surface]').boundingBox())!;
    const phoneBar = await page.evaluate(() => [...document.querySelectorAll('nav')].find((nav) => getComputedStyle(nav).position === 'fixed' && nav.getBoundingClientRect().top > innerHeight / 2)?.getBoundingClientRect().top ?? innerHeight);
    // Round 15 (spec 2.4 LN-1a; I2): the 48 px local nav now sits above the h1, so round 12's y 300
    // becomes 300 + 48. Round 15 verify (V1-04): the share of the first screen is round 12's 60 % again
    // (I2 had lowered it to 50 % to fit a phone switch and level tabs that took two lines each because
    // their hints showed; they show one line again, in English and in Malay).
    for (const lang of ['en', 'ms'] as const) {
      await page.goto(`/${lang}/kul/map`);
      const surface = (await page.getByRole('main').locator('[data-map-surface]').boundingBox())!;
      expect(surface.y, `${lang}: the drawing's top`).toBeLessThanOrEqual(300 + 48);
      expect(Math.min(surface.y + surface.height, phoneBar) - surface.y, `${lang}: the drawing's share of the first screen`).toBeGreaterThanOrEqual(0.6 * phone.height);
    }
    expect(plan.y).toBeLessThanOrEqual(300 + 48);
    await page.goto('/en/kul/map?from=l5-kerb&to=g-gates-c');
    const main = page.getByRole('main');
    const from = main.getByRole('combobox', { name: 'From' });
    const disclaimer = main.locator('[data-map-disclaimer]');
    // Round 11 (floor plans): the plan's own honesty label.
    await expect(disclaimer).toHaveText('Schematic floor plan, not to scale');
    const fromBox = await from.boundingBox();
    const discBox = await disclaimer.boundingBox();
    const drawingBox = await main.locator('[data-map-surface]').boundingBox();
    // Round 12 (critique 11-1, issue 1): the chip sits inside the drawing's top left corner (it was a
    // strip above it), and the drawing still starts at or above y 300 with a route's strip under it.
    expect(discBox!.y).toBeGreaterThanOrEqual(drawingBox!.y);
    expect(discBox!.x).toBeGreaterThanOrEqual(drawingBox!.x);
    expect(discBox!.y + discBox!.height).toBeLessThanOrEqual(drawingBox!.y + 80);
    expect(drawingBox!.y).toBeLessThanOrEqual(300 + 48); // round 15: the local nav above (as above)
    expect(drawingBox!.y).toBeLessThan(fromBox!.y);
    await expect(main.getByRole('region', { name: 'Your route' })).toBeVisible();
    // Nothing on the drawing (no place, no button) lies under the chip.
    const overlaps = await page.evaluate(() => {
      const strip = document.querySelector('[data-map-disclaimer]')!.getBoundingClientRect();
      return [...document.querySelectorAll('main button, main [data-poi]')].filter((element) => {
        const box = element.getBoundingClientRect();
        return box.width > 0 && !(box.right <= strip.left || box.left >= strip.right || box.bottom <= strip.top || box.top >= strip.bottom);
      }).length;
    });
    expect(overlaps).toBe(0);
  });

  test('facilities at 320 px and 125% text: provenance chips wrap, none is clipped (A-16)', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await textSize(page, 125);
    await page.goto('/en/kul/facilities');
    await expect(page.locator('html')).toHaveAttribute('data-text-size', '125');
    const clipped = await page.evaluate(() =>
      [...document.querySelectorAll('main [data-provenance]')].filter((chip) => chip.getBoundingClientRect().width > 0 && chip.scrollWidth > chip.clientWidth + 1).length,
    );
    expect(clipped).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test('Malay at 360 px and 125% text: no word breaks mid-word on the home and the KLIA overview', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await textSize(page, 125);
    for (const path of ['/ms', '/ms/kul']) {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-text-size', '125');
      const broken = await page.evaluate(() => {
        const words: string[] = [];
        const walker = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const parent = node.parentElement;
          if (!parent || parent.closest('.sr-only, details:not([open]) > :not(summary)')) continue;
          const pattern = /[\p{L}\p{N}]{4,}/gu;
          const text = node.textContent ?? '';
          for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
            // Round 15 (spec 3 "Tiles", LG-T3): Malay tile words carry soft hyphens (U+00AD); a break
            // there is a designed hyphenated break ("Pener-" / "bangan"), not a word cut mid-word.
            if (text[match.index - 1] === '\u00AD' || text[match.index + match[0].length] === '\u00AD') continue;
            const range = document.createRange();
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            const tops = new Set([...range.getClientRects()].filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top)));
            if (tops.size > 1) words.push(match[0]);
          }
        }
        return words;
      });
      expect(broken, path).toEqual([]);
    }
  });

  test('at 400% zoom (320 x 256) sticky content follows the header and the concierge form does not stick', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 256 });
    await page.goto('/en/kul/flights');
    await expect(page.locator('html')).toHaveAttribute('data-compact-chrome', 'true');
    await expect(async () => {
      await page.mouse.wheel(0, 300);
      await expect(page.locator('html')).toHaveAttribute('data-scroll-chrome', 'hidden', { timeout: 1000 });
    }).toPass({ timeout: 15_000 });
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--spacing-sticky').trim())).toBe('0px');

    await page.goto('/en/concierge');
    const composer = page.locator('[data-sticky-bottom]');
    await expect(composer).toBeAttached();
    expect(await composer.evaluate((element) => getComputedStyle(element).position)).toBe('static');
  });
});

test.describe('density (6.1.7, A-14)', () => {
  const count = (page: Page, selector: string) =>
    page.evaluate((query) => [...document.querySelectorAll(`main ${query}`)].filter((element) => element.getBoundingClientRect().width > 0).length, selector);

  // Round 15 (spec 3.6 block 7, HO-5, BU-6c), intended change: one closed Sources and dates disclosure per
  // page (round 4: one source list per section); each of its entries still names what it supports.
  test('one Sources disclosure per page, each entry naming what it supports, and at most 8 type sizes', async ({ page }) => {
    await page.setViewportSize(phone);
    for (const [path, supports] of [
      ['/en/kul/facilities', 'Prayer room (surau)'],
      ['/en/kul/transport', 'KLIA Ekspres (non-stop train to KL Sentral)'],
      ['/en/kul/transit', 'Plan your connection'],
    ] as const) {
      await page.goto(path);
      const sources = page.locator('main [data-sources]');
      await expect(sources, path).toHaveCount(1);
      await expect(sources).not.toHaveAttribute('open', '');
      await expect(page.locator('main [data-section-sources]'), path).toHaveCount(0);
      expect(await count(page, 'summary[data-source-marker]'), path).toBe(0);
      await expect(sources, path).toContainText(supports);
      const sizes = await page.evaluate(() => {
        const found = new Set<string>();
        for (const element of document.querySelectorAll('main *')) {
          if (element.getBoundingClientRect().width === 0) continue;
          if (![...element.childNodes].some((child) => child.nodeType === 3 && child.textContent?.trim())) continue;
          found.add(getComputedStyle(element).fontSize);
        }
        return [...found];
      });
      expect(sizes.length, `${path}: ${sizes.join(', ')}`).toBeLessThanOrEqual(8);
    }
  });

  test('the map list states each level’s shared tag once instead of a tag per place', async ({ page, isMobile }) => {
    await page.goto('/en/kul/map');
    // Round 11 (floor plans): on a phone the list is a sheet over the plan, opened from its handle;
    // the list follows the plan's level (Level 5 here).
    if (isMobile) {
      await expect(async () => {
        await page.getByRole('main').getByRole('button', { name: /^List of places/ }).click();
        await expect(page.locator('#map-places')).toBeVisible({ timeout: 2_000 });
      }).toPass();
    }
    // Before: 42 tags in the place list, 18 of them "Demo".
    expect(await count(page, '#map-places [data-provenance]')).toBeLessThanOrEqual(24);
    // Round 15 verify (V3-08, V5-12; spec HO-4, BU-6c): the list no longer carries an "Official unless
    // marked otherwise" line; what an untagged place means is said once, in the page's Sources and dates.
    await expect(page.locator('#map-places [data-provenance-default]')).toHaveCount(0);
    await expect(page.locator('[data-sources] [data-sources-notes] #map-labels-note')).toHaveCount(1);
  });
});

test.describe('measurement hand-offs (6.1.9, E-17)', () => {
  for (const { path, selector, name, host } of [
    { path: '/en/kul/facilities', selector: '#kul-t1-fast-track a[data-handoff]', name: 'fast-track-booking', host: 'https://www.myairportfasttrack.com/**' },
    { path: '/en/kul/lounges', selector: 'a[data-handoff="lounge-operator"]', name: 'lounge-operator', host: 'https://www.malaysiaairlines.com/**' },
    { path: '/en/kul/transport', selector: 'a[data-handoff="rail-tickets"]', name: 'rail-tickets', host: 'https://kliaekspres.com/**' },
  ]) {
    test(`${path}: the ${name} link is a measured hand-off with a campaign`, async ({ page, context }) => {
      await context.route(host, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>stub</title>' }));
      // Intended change (redesign three): on phones the Fast Track card is behind its group's
      // "Show N more"; a link to the card opens that disclosure (as the overview's link does).
      // Round 15: the KLIA Ekspres tickets link is inside its row; a link to the row opens it.
      await page.goto(path === '/en/kul/facilities' ? `${path}#kul-t1-fast-track` : path === '/en/kul/transport' ? `${path}#transport-kul-klia-ekspres` : path);
      const link = page.locator(selector).first();
      await expect(link).toHaveAttribute('data-handoff', name);
      await expect(async () => {
        const [popup] = await Promise.all([context.waitForEvent('page', { timeout: 5000 }), link.click({ timeout: 3000 })]);
        const url = popup.url();
        await popup.close();
        expect(url).toContain(`utm_campaign=${name}`);
      }).toPass({ timeout: 30_000 });
    });
  }

  test('an official page that sells nothing is not marked as a hand-off', async ({ page }) => {
    await page.goto('/en/kul/facilities');
    // Round 15 (spec 3.8 Facilities): the places are rows of one list; the two Fast Track booking sites
    // are hand-offs, Lost & Found's official page is a plain link.
    await expect(page.locator('a[data-handoff="fast-track-booking"]')).toHaveCount(2);
    await expect(page.locator('main [data-entry][id*="lost"] a[href^="https://"]').first()).toBeAttached();
    await expect(page.locator('main [data-entry][id*="lost"] a[data-handoff]')).toHaveCount(0);
  });
});

test.describe('accessibility statement (6.1.10)', () => {
  test('describes focus, the test scope, the review date and the contact, in both languages', async ({ page }) => {
    // Round 15 (spec 3.28, C5; I2): the statement has its own page, /accessibility/statement; the hub's
    // `#statement` is now the row that links to it.
    await page.goto('/en/accessibility');
    await expect(page.locator('#statement a')).toHaveAttribute('href', '/en/accessibility/statement');
    await page.goto('/en/accessibility/statement');
    const statement = page.getByRole('main');
    // Round 13: re-checked and re-dated after the thirteenth round of fixes (the date is the intended
    // change), and it now covers the moving headings' Pause button and the terminal plans.
    await expect(statement).toContainText('Last reviewed 6 December 2026, against this build after the thirteenth round of fixes');
    await expect(statement).toContainText('visible Pause button');
    await expect(statement).toContainText('illustrative position');
    await expect(statement).toContainText('keyboard focus moves to that page');
    await expect(statement).toContainText('moves focus to that part');
    await expect(statement).toContainText('125 per cent browser zoom');
    await expect(statement).not.toContainText('focus stays where it was');
    await expect(statement).toContainText('200 and 400 per cent');
    await expect(statement).toContainText('Safari on iPhone and iPad (WebKit) has not been tested');
    await expect(statement.locator('[data-accessibility-contact]')).toContainText('does not publish an accessibility contact or a response time');
    await expect(statement.getByRole('link', { name: 'info@malaysiaairports.com.my' })).toHaveAttribute('href', /^mailto:/);
    await expectNoAxeViolations(page, { include: 'main' });

    await page.goto('/ms/accessibility/statement');
    const ms = page.getByRole('main');
    await expect(ms).toContainText('6 Disember 2026, berdasarkan binaan ini selepas pusingan pembaikan ketiga belas');
    await expect(ms).toContainText('butang Jeda yang kelihatan');
    await expect(ms).toContainText('memindahkan fokus ke bahagian itu');
    await expect(ms).toContainText('fokus papan kekunci berpindah ke tajuk utama');
    await expect(ms).toContainText('200 dan 400 peratus');
    await expect(ms.locator('[data-accessibility-contact]')).toContainText('tidak menerbitkan saluran kebolehcapaian');
  });
});

test.describe('404s without a client error (gallery note 1)', () => {
  for (const [path, title] of [
    ['/en/no-such-page', 'Page not found'],
    ['/ms/tiada-halaman', 'Halaman tidak ditemui'],
    ['/en/guides/no-such-guide', 'Page not found'],
  ] as const) {
    test(`${path}: the body is in the HTML, inside the site shell, with no failed boundary`, async ({ page, request }) => {
      const response = await request.get(path);
      if (!(await isDevServer(request))) expect(response.status()).toBe(404);
      const html = await response.text();
      expect(html).toContain(`<title>${title}`);
      expect(html).toContain(`${title}</h1>`);
      expect(html).toContain('data-site-header');
      // A boundary React could not finish on the server (`<!--$!-->`) is what the browser reported as #419.
      expect(html.replace(/<noscript[^>]*>[\s\S]*?<\/noscript>/g, '')).not.toContain('<!--$!-->');

      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error' && !/instant-shell-url-data|URL data during prerendering/.test(message.text())) errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
      await page.waitForTimeout(1000);
      expect(errors.filter((text) => !/Failed to load resource/.test(text))).toEqual([]);
    });
  }
});
