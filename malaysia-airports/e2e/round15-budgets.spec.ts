import { expect, test, type Browser, type Page } from '@playwright/test';
import {
  LANGS,
  WIDTHS,
  checkPage,
  checkPair,
  contextOptions,
  failedChecks,
  listedPages,
  localised,
  measurePage,
  prepareContext,
  resolvePath,
  type BudgetCheck,
  type Measurement,
  type Width,
} from './support/round15';

/**
 * Round 15 budgets (docs/design/round15-spec.md 1.2 and 8.1, written in step S0.1): every listed page
 * of spec 8 and every guide, at 390 x 844 (touch) and 1440 x 900, in English and Malay, nothing
 * chosen and (English) KLIA chosen before load, light theme, reduced motion on, MA_DEMO_ALERT at its
 * default (`home`; run with MA_DEMO_ALERT=on in the environment of this test run to check BU-T4's
 * second case against a build made with `on`).
 *
 * The page is measured once per width by `measurePage` from scripts/qa/round15-budgets.mjs, the same
 * code the budget script prints its table with, and every BU check of the script is asserted here,
 * grouped by the acceptance test it belongs to:
 *
 *   BU-T1  page height (BU-1 row by page type, English and Malay limits), the phone footer, the 1440
 *          limits (home 3,300, hubs 2,600, footer 680), at most 10 % taller at 1440, no <details> closed
 *          at 390 open at 1440
 *   BU-T2  first-screen choices by page type, both widths, nothing chosen and KLIA chosen
 *   BU-T3  at most 4 groups and one search field besides the header's on any first screen
 *   BU-T4  chrome on the first screen and after scrolling 600 px down (BU-5 columns)
 *   BU-T5  small print per screen (one 12 px run, two 14 px secondary runs), one tag per row, three on
 *          the first screen
 *   BU-T6  no legend blocks, no "N sources" toggles, at most one Sources disclosure, at most 3 visible
 *          links to About this prototype
 *   BU-T7  no path linked twice in <main>'s first screen, no two first-screen controls opening one
 *          panel, the departures preview only on the home and hubs, no notice twice
 *   BU-T8  navigation sizes: 4 header menus at 1440, local nav items (3 / 2), corporate local nav 2;
 *          the menus, the phone Menu levels and the Sections panel in their own tests below
 *   BU-T9  the answer ([data-answer]) starts above 600 px at 390 and 700 px at 1440 on section pages
 *   BU-T10 "Not published" at most 3 times, each with who to ask
 *   BU-T11 video only on the home at 768 px and wider, at most one Pause control, no photograph on a
 *          section page's first screen (and the same without reduced motion, below)
 *   BU-T12 at most 8 type sizes (binding); 6 on hubs and pickers (should: logged as an annotation)
 *   BU-T13 at most 6 visible h2 on a section page
 *
 * Almost all of these fail on the round-14 design (S0.1 ran them on HEAD 93494fd's build to prove they
 * execute; the counts are in docs/qa/fixes/round15-s0.md, "S0.1 baseline"). They are expected to pass
 * from integration (I4), each page once its stream has rebuilt it. BU-T8's attribute checks
 * (data-site-menu, data-local-nav, data-sections-panel) can pass only once A1, A2 and B1 land.
 *
 * Runs once, in the desktop project: it opens its own 390 and 1440 contexts.
 */

const DEMO_ALERT = process.env.MA_DEMO_ALERT === 'on' ? 'on' : 'home';

/** Which acceptance test each script check belongs to. */
const ACCEPTANCE: Record<string, string> = {
  'BU-1': 'BU-T1', 'BU-1f': 'BU-T1', 'BU-1r': 'BU-T1', 'BU-1d': 'BU-T1', 'BU-1s': 'BU-T1', 'BU-1b': 'BU-T1',
  'BU-2': 'BU-T2', 'BU-2a': 'BU-T3', 'BU-2b': 'BU-T3',
  'BU-5': 'BU-T4', 'BU-5s': 'BU-T4', 'BU-5a': 'BU-T4',
  'BU-6a': 'BU-T5', 'BU-6b': 'BU-T5',
  'BU-6c': 'BU-T6', 'BU-6d': 'BU-T6',
  'BU-6e': 'BU-T7', 'BU-6f': 'BU-T7', 'BU-6g': 'BU-T7',
  'BU-4': 'BU-T8',
  'BU-T9': 'BU-T9',
  'BU-6h': 'BU-T10',
  'BU-7a': 'BU-T11', 'BU-7b': 'BU-T11',
  'BU-8': 'BU-T12', 'BU-8s': 'BU-T12',
  'BU-6i': 'BU-T13',
};
const FIRST_SCREEN_IDS = ['BU-2', 'BU-2a', 'BU-2b', 'BU-6e'];
/** The designed 404 in the listed pages (PG-T6 checks it; it has no budget). */
const DESIGNED_404 = new Set(['/pkg/meeting']);

async function measure(browser: Browser, path: string, width: Width, airport: string | null = null): Promise<Measurement> {
  const context = await browser.newContext(contextOptions(width));
  try {
    await prepareContext(context, { airport });
    const page = await context.newPage();
    return await measurePage(page, { path, width, airport });
  } finally {
    await context.close();
  }
}

/** Soft-assert the failed binding checks per acceptance test, and log the "should" ones. */
function assertChecks(label: string, checks: BudgetCheck[]): void {
  const byTest = new Map<string, BudgetCheck[]>();
  for (const check of checks) {
    const id = ACCEPTANCE[check.id] ?? check.id;
    byTest.set(id, [...(byTest.get(id) ?? []), check]);
  }
  for (const [id, list] of [...byTest.entries()].sort()) {
    expect.soft(failedChecks(list), `${id} on ${label}`).toEqual([]);
    for (const check of list.filter((item) => item.should && !item.pass)) test.info().annotations.push({ type: `${id} (should)`, description: `${label}: ${check.label} ${check.value}/${check.max}` });
  }
}

test.describe('round 15 budgets per page (BU-T1 to BU-T13)', () => {
  test.describe.configure({ timeout: 180_000 });
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'opens its own 390 and 1440 contexts');
  });

  for (const path of listedPages()) {
    for (const lang of LANGS) {
      const title = localised(path, lang);
      test(`${title}`, async ({ browser }, testInfo) => {
        // The listed "one flight detail" is a departure a few hours ahead (resolvePath).
        const url: string = await resolvePath(title, String(testInfo.project.use.baseURL ?? ''));
        const results = {} as Record<Width, Measurement>;
        for (const width of WIDTHS) results[width] = await measure(browser, url, width);
        if (DESIGNED_404.has(path)) {
          // PG-T6: the designed 404; nothing to budget.
          expect(results[390].status, `${url} answers the designed 404`).toBe(404);
          return;
        }
        // Every listed page answers (/kul/meeting, /transit and /accessibility/statement are new routes:
        // expected to pass from I1).
        for (const width of WIDTHS) expect.soft(results[width].status, `${url} at ${width} answers 200`).toBe(200);
        const checks: BudgetCheck[] = [];
        for (const width of WIDTHS) checks.push(...checkPage(results[width], { demoAlert: DEMO_ALERT }).map((check) => ({ ...check, label: `${check.label} @${width}` })));
        checks.push(...checkPair(results[390], results[1440]));
        if (lang === 'en') {
          // BU-T2, BU-T3, BU-T7 again with KLIA chosen before load (the menus', grid's and footer's
          // airport swap happens after hydration).
          for (const width of WIDTHS) {
            const chosen = await measure(browser, url, width, 'kul');
            checks.push(...checkPage(chosen, { demoAlert: DEMO_ALERT }).filter((check) => FIRST_SCREEN_IDS.includes(check.id)).map((check) => ({ ...check, label: `${check.label} @${width} KLIA chosen` })));
          }
        }
        assertChecks(url, checks);
      });
    }
  }
});

test.describe('round 15 media without reduced motion (BU-T11)', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'opens its own 390 and 1440 contexts');
  });
  test.describe.configure({ timeout: 300_000 });

  for (const width of WIDTHS) {
    test(`at most one video (home, 768 px and wider) and one Pause control per page, ${width} px`, async ({ browser }) => {
      const context = await browser.newContext({ ...contextOptions(width), reducedMotion: 'no-preference' });
      const page = await context.newPage();
      const problems: string[] = [];
      for (const path of listedPages()) {
        const url = localised(path, 'en');
        const response = await page.goto(url, { waitUntil: 'load' });
        if (!response || response.status() >= 400) continue;
        await page.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => {});
        const media = await page.evaluate(() => ({
          videos: document.querySelectorAll('video').length,
          // Rendered controls only (I2, as round15-budgets.mjs counts BU-7a): the board places its one
          // Pause in the phone or the desktop toolbar, and the other layout's copy is display: none.
          pauses: [...document.querySelectorAll('button, [role=button]')].filter((el) => el.getClientRects().length > 0 && /\b(pause|jeda)\b/i.test(el.getAttribute('aria-label') || (el as HTMLElement).innerText || '')).length,
        }));
        const videoAllowed = path === '/' && width >= 768 ? 1 : 0;
        if (media.videos > videoAllowed) problems.push(`${url}: ${media.videos} video (at most ${videoAllowed})`);
        if (media.pauses > 1) problems.push(`${url}: ${media.pauses} Pause controls`);
      }
      await context.close();
      expect(problems, 'BU-T11 (BU-7a)').toEqual([]);
    });
  }
});

/**
 * BU-T8: the navigation surfaces' sizes. These read the round-15 attributes (spec 7.3) and pass only
 * once A1 (menus, data-site-menu), A2 (the phone Menu sheet) and B1 (the Sections panel,
 * data-local-nav, data-sections-panel) have landed: expected to pass from I1.
 */
test.describe('round 15 navigation sizes (BU-T8)', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'opens its own contexts');
  });

  for (const lang of LANGS) {
    test(`header: 4 menu buttons and 3 tools at 1440; every menu panel at most 3 columns of at most 9 items (${lang})`, async ({ browser }) => {
      const context = await browser.newContext(contextOptions(1440));
      await prepareContext(context);
      const page = await context.newPage();
      await page.goto(localised('/', lang));
      const header = page.locator('[data-site-header]');
      const menus = header.locator('button[aria-controls][aria-expanded]');
      await expect(menus, 'BU-4: 4 menu buttons in the header').toHaveCount(4);
      const tools = await header.evaluate((root) => {
        const shown = (el: Element) => {
          const box = el.getBoundingClientRect();
          return box.width > 1 && box.height > 1 && getComputedStyle(el).visibility !== 'hidden';
        };
        return [...root.querySelectorAll('a[href], button')].filter((el) => shown(el) && !el.matches('[aria-controls][aria-expanded]') && !el.closest('[aria-label][data-logo-tab], [data-site-menu-panel]') && !el.matches('[data-logo-tab]')).length;
      });
      expect(tools, 'BU-4: airport button, Search, My journey').toBe(3);
      for (let index = 0; index < 4; index++) {
        const button = menus.nth(index);
        await button.click();
        const panelId = await button.getAttribute('aria-controls');
        const sizes = await page.evaluate((id) => {
          const panel = id ? document.getElementById(id) : null;
          if (!panel) return null;
          const lists = [...panel.querySelectorAll('ul, ol')].filter((list) => !list.parentElement?.closest('ul, ol'));
          return { columns: lists.length, items: lists.map((list) => list.querySelectorAll(':scope > li').length) };
        }, panelId);
        expect(sizes, `menu ${index + 1} has a panel`).not.toBeNull();
        expect(sizes!.columns, `menu ${index + 1}: at most 3 columns`).toBeLessThanOrEqual(3);
        for (const count of sizes!.items) expect(count, `menu ${index + 1}: at most 9 items per column`).toBeLessThanOrEqual(9);
        await page.keyboard.press('Escape');
      }
      await context.close();
    });

    for (const height of [844, 664]) {
      test(`phone Menu: level 1 at most 10 controls and one screen, each level 2 one screen with at most 12 rows, at 390 x ${height} (${lang})`, async ({ browser }) => {
        const options = contextOptions(390);
        const context = await browser.newContext({ ...options, viewport: { width: 390, height } });
        await prepareContext(context);
        const page = await context.newPage();
        await page.goto(localised('/', lang));
        await page.locator('[data-mobile-bar] button').last().click();
        const sheet = page.getByRole('dialog');
        await expect(sheet).toBeVisible();
        const level1 = await countControls(page);
        expect(level1.controls, 'BU-4: phone Menu level 1, at most 10 controls').toBeLessThanOrEqual(10);
        expect(level1.overflow, 'phone Menu level 1 fits one screen').toBeLessThanOrEqual(0);
        const groups = await sheet.locator('button[aria-expanded="false"], button[data-menu-level]').count();
        for (let index = 0; index < groups; index++) {
          const row = sheet.locator('button[aria-expanded="false"], button[data-menu-level]').nth(index);
          if (!(await row.isVisible())) continue;
          await row.click();
          const level2 = await countControls(page);
          expect(level2.rows, `level 2 #${index + 1}: at most 12 rows`).toBeLessThanOrEqual(12);
          expect(level2.overflow, `level 2 #${index + 1} fits one screen`).toBeLessThanOrEqual(0);
          await page.getByRole('button', { name: /^(‹\s*)?(Menu)$/ }).first().click().catch(() => {});
        }
        await context.close();
      });
    }

    test(`Sections panel at KLIA: at most 12 choices, at 390 (${lang})`, async ({ browser }) => {
      const context = await browser.newContext(contextOptions(390));
      await prepareContext(context);
      const page = await context.newPage();
      await page.goto(localised('/kul', lang));
      await page.locator('[data-local-nav] button[aria-expanded]').first().click();
      const panel = page.locator('[data-sections-panel]');
      await expect(panel).toBeVisible();
      const choices = await panel.evaluate((root) => new Set([...root.querySelectorAll('a[href], button')].filter((el) => el.getBoundingClientRect().height > 1).map((el) => (el as HTMLAnchorElement).href || (el as HTMLElement).innerText)).size);
      expect(choices, 'BU-4: Sections panel at most 12 choices (KLIA: 11)').toBeLessThanOrEqual(12);
      await context.close();
    });
  }
});

/** Controls and rows visible in the open dialog, and how far its content overflows the window. */
async function countControls(page: Page): Promise<{ controls: number; rows: number; overflow: number }> {
  return page.evaluate(() => {
    const dialog = [...document.querySelectorAll('[role=dialog]')].find((el) => el.getBoundingClientRect().height > 1) as HTMLElement | undefined;
    if (!dialog) return { controls: 0, rows: 0, overflow: 999 };
    const shown = [...dialog.querySelectorAll('a[href], button, select, input')].filter((el) => {
      const box = el.getBoundingClientRect();
      return box.width > 1 && box.height > 1 && box.bottom > 0 && getComputedStyle(el).visibility !== 'hidden';
    });
    const scroller = [dialog, ...dialog.querySelectorAll<HTMLElement>('*')].find((el) => el.scrollHeight > el.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(el).overflowY));
    // A row is a list item holding a link (I1, stream A's request): a level's title link in its 52 px
    // header row is not a row (spec 2.6: Help is 12 rows and a title link to /help), and the Meeting
    // row with three airport links is one row.
    const rows = new Set(shown.filter((el) => el.matches('a[href]')).map((el) => el.closest('li')).filter(Boolean));
    return {
      controls: shown.length,
      rows: rows.size,
      overflow: scroller ? scroller.scrollHeight - scroller.clientHeight : Math.max(0, dialog.getBoundingClientRect().bottom - innerHeight),
    };
  });
}
