import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Browser, type BrowserContext, type Locator, type Page } from '@playwright/test';
import { getSource } from '../src/content';
import { getT } from '../src/lib/i18n';
import { CORPORATE_NODES, GUIDE_NODES, HELP_TOPIC_NODES, SECTION_DISPLAY_ORDER, footerModel, nodeHref, phoneMenuModel, siteMenuModels, type NavData, type NavLink } from '../src/lib/nav/site-tree';
import { expectNoAxeViolations } from './support/axe';
import { LANGS, OFFERED, contextOptions, localised, prepareContext, type Lang, type Width } from './support/round15';

/**
 * Round 15, stream A, steps A1 and A2 (docs/design/round15-spec.md 2.1, 2.2, 2.6; acceptance 8.2,
 * 8.6, 8.8): the concept banner, the header with its four disclosure menus and the phone Menu sheet.
 *
 *   NV-T1  four `<button aria-expanded aria-controls>`, no ARIA menu; click, Enter, Space; hover after
 *          150 ms and never on touch; Escape, a click outside and Tab past the last item close and
 *          return focus; switching swaps without a close; the panel follows its button
 *   NV-T2  without JavaScript every item is an `<a href>` that answers (one 308 at most); network links
 *   NV-T3  the airport swap after hydration (KLIA, Penang), panels keep their shape, CLS 0
 *   NV-T4  the menus equal the site tree (per language); every guide, topic and corporate page once
 *   NV-T5  the Menu sheet: level 1's 9 controls on one screen, level 2's header row and 48 px rows,
 *          focus to the heading and back, trapped focus, an inert page, Escape, every footer link
 *   NV-T10 the display order in the At the airport menu and the Menu's level 2
 *   AX-T3  focus order from the top; AX-T4 keyboard; AX-T5 WCAG 1.4.13 hover panels
 *   CLS-T2 opening and closing a menu moves nothing
 *   plus the banner (BM / EN, no utility links), the header's sizes (BU-4), the language-specific
 *   breakpoints (LG-T2), labels that fit (LG-T3), axe with each menu and level open (AX-T1), and the
 *   header scrolling away on airport and corporate pages (spec LN-1b, wired here; the local navs are
 *   B1's and C2's).
 *
 * Runs in the desktop project only: it opens its own 390 and 1440 contexts (contextOptions).
 */

/** What the server knows about each airport, as far as the network links go (LN-T5's figures). */
const NAV: NavData = { offered: OFFERED as NavData['offered'], meeting: ['kul', 'pen', 'bki'] };
const ROOT = join(__dirname, '..');
/** The official site, from the source registry (the Menu's and the footer's last Malaysia Airports row). */
const OFFICIAL_SITE = getSource('mahb-airports-site')?.url;
/** Routes stream B builds (B5): until their files exist, their links answer 404, and only they may. */
const PENDING_ROUTES: { file: string; paths: RegExp }[] = [
  { file: 'src/app/[lang]/transit/page.tsx', paths: /^\/(en|ms)\/transit$/ },
  { file: 'src/app/[lang]/[airport]/meeting/page.tsx', paths: /^\/(en|ms)\/[a-z]{3}\/meeting$/ },
];

const MENU_IDS = ['flights', 'at-airport', 'guides', 'help'] as const;

async function newPage(browser: Browser, width: Width, options: { airport?: string | null; javaScriptEnabled?: boolean; height?: number } = {}): Promise<{ context: BrowserContext; page: Page }> {
  const base = contextOptions(width);
  const context = await browser.newContext({ ...base, ...(options.height ? { viewport: { width, height: options.height } } : {}), ...(options.javaScriptEnabled === false ? { javaScriptEnabled: false } : {}) });
  await prepareContext(context, { airport: options.airport ?? null });
  return { context, page: await context.newPage() };
}

/** React has attached its handlers to this element (a click before that does nothing). */
async function hydrated(locator: Locator): Promise<void> {
  await expect(locator).toBeVisible();
  await expect.poll(() => locator.evaluate((element) => Object.keys(element).some((key) => key.startsWith('__reactProps')))).toBe(true);
}

const header = (page: Page) => page.locator('[data-site-header]');
const menuButton = (page: Page, id: string) => header(page).locator(`[data-site-menu-button="${id}"]`);
const panel = (page: Page, id: string) => page.locator(`#site-menu-${id}`);

async function openDesktop(browser: Browser, lang: Lang, path = '/', options: { airport?: string | null } = {}) {
  const { context, page } = await newPage(browser, 1440, options);
  await page.goto(localised(path, lang));
  await hydrated(menuButton(page, 'flights'));
  return { context, page };
}

async function openSheet(browser: Browser, lang: Lang, height = 844, path = '/') {
  const { context, page } = await newPage(browser, 390, { height });
  await page.goto(localised(path, lang));
  const opener = page.locator('[data-mobile-bar] button').last();
  await hydrated(opener);
  await opener.click();
  const dialog = page.locator('dialog[data-menu-sheet]');
  await expect(dialog).toHaveAttribute('open', '');
  return { context, page, dialog, opener };
}

/** The rendered entries of a list, as `label=href` (the Meeting row: `label | airport=href …`). */
async function entries(list: Locator): Promise<string[]> {
  return list.locator(':scope > li').evaluateAll((items) =>
    items.map((item) => {
      const text = (element: Element) => (element.textContent ?? '').replace(/\s+/g, ' ').trim();
      const links = [...item.querySelectorAll('a[href]')];
      if (links.length > 1) return `${text(item.firstElementChild as Element)} | ${links.map((link) => `${text(link)}=${link.getAttribute('href')}`).join(' ')}`;
      return `${text(links[0]).replace(/\s*\((opens in a new tab|dibuka dalam tab baharu)\)$/i, '')}=${links[0].getAttribute('href')}`;
    }),
  );
}

function expectedEntries(links: NavLink[], lang: Lang): string[] {
  const href = (path: string) => (/^https?:/.test(path) ? path : `/${lang}${path === '/' ? '' : path}`);
  return links.map((link) => (link.links && link.links.length > 1 ? `${link.label} | ${link.links.map((entry) => `${entry.label}=${href(entry.href)}`).join(' ')}` : `${link.label}=${href(link.href)}`));
}

test.describe('round 15 shell: banner, header, menus and Menu sheet', () => {
  test.describe.configure({ timeout: 120_000 });
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'opens its own 390 and 1440 contexts');
  });

  /* ---- Banner and header (spec 2.1) -------------------------------------------------------- */

  for (const lang of LANGS) {
    test(`banner: 32 px, the concept text and BM / EN only; header: 4 menus and 3 tools at 1440, logo and airport button at 390 (${lang})`, async ({ browser }) => {
      for (const width of [1440, 390] as const) {
        const { context, page } = await newPage(browser, width);
        await page.goto(localised('/help', lang));
        const banner = page.locator('[data-concept-banner]');
        expect((await banner.boundingBox())?.height, `${width}: banner height`).toBe(32);
        await expect(banner.getByRole('link', { name: lang === 'en' ? /Concept prototype/ : /Prototaip konsep/ })).toHaveAttribute('href', `/${lang}/about-this-prototype`);
        // The language switch is the banner's only other control (Assistance, the corporate site and
        // the display settings left it); phones show only the language to switch to.
        const visible = await banner.locator('a[href], button').evaluateAll((elements) => elements.filter((element) => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden').map((element) => element.textContent?.trim()));
        const other = lang === 'en' ? 'BM' : 'EN';
        expect(visible.slice(1), `${width}: banner controls`).toEqual(width === 390 ? [other] : ['EN', 'BM']);
        const box = await header(page).boundingBox();
        expect(box?.height, `${width}: header height`).toBe(width === 390 ? 56 : 60);
        const controls = await header(page).evaluate((root) =>
          [...root.querySelectorAll('a[href], button')].filter((element) => element.getClientRects().length > 0 && !element.closest('[data-site-menu-panel]')).map((element) => element.getAttribute('aria-label') || element.textContent?.trim()),
        );
        if (width === 1440) {
          expect(controls.length, 'logo, 4 menus, airport button, Search, My journey').toBe(8);
          await expect(header(page).locator('button[aria-controls][aria-expanded]')).toHaveCount(4);
        } else {
          expect(controls.length, 'phone header: logo and airport button (BU-4)').toBe(2);
        }
        // The concierge left the header (spec 2.1): it is the search palette's first row and a Help item.
        await expect(header(page).getByRole('button', { name: lang === 'en' ? 'Ask the concierge' : 'Tanya Kami' })).toHaveCount(0);
        await context.close();
      }
    });
  }

  for (const [lang, from] of [['en', 960], ['ms', 1120]] as const) {
    test(`LG-T2: the four menus show from ${from} px in ${lang}, the Menu button below; no overflow at 125 % text`, async ({ browser }) => {
      const { context, page } = await newPage(browser, 1440);
      await page.goto(localised('/', lang));
      const menus = header(page).locator('[data-site-menus]');
      const menu = header(page).getByRole('button', { name: lang === 'en' ? 'Open menu' : 'Buka menu' });
      await page.setViewportSize({ width: from, height: 800 });
      await expect(menus).toBeVisible();
      await expect(menu).toBeHidden();
      await page.setViewportSize({ width: from - 1, height: 800 });
      await expect(menus).toBeHidden();
      await expect(menu).toBeVisible();
      // At the site's 125 % text setting the header switches to the Menu button instead of overflowing.
      await page.evaluate(() => document.documentElement.setAttribute('data-text-size', '125'));
      for (const width of [from, from + 200]) {
        await page.setViewportSize({ width, height: 800 });
        const overflow = await header(page).evaluate((root) => {
          const row = root.querySelector('div > div') as HTMLElement;
          return { row: row.scrollWidth - row.clientWidth, page: document.documentElement.scrollWidth - document.documentElement.clientWidth };
        });
        expect(overflow, `${width} px at 125 %`).toEqual({ row: 0, page: 0 });
      }
      await context.close();
    });
  }

  /* ---- NV-T1: the disclosure menus ---------------------------------------------------------- */

  test('NV-T1: four disclosure buttons, no ARIA menu; click, Enter and Space open; the panel follows its button', async ({ browser }) => {
    const { context, page } = await openDesktop(browser, 'en');
    const nav = header(page).getByRole('navigation', { name: 'Main' });
    await expect(nav.locator('button[aria-expanded][aria-controls]')).toHaveCount(4);
    await expect(page.locator('[role="menu"], [role="menuitem"], [role="menubar"]')).toHaveCount(0);
    for (const id of MENU_IDS) {
      const order = await menuButton(page, id).evaluate((button) => button.nextElementSibling?.id === button.getAttribute('aria-controls'));
      expect(order, `${id}: the panel follows its button`).toBe(true);
    }
    // Click opens and closes.
    await menuButton(page, 'flights').click();
    await expect(menuButton(page, 'flights')).toHaveAttribute('aria-expanded', 'true');
    await expect(panel(page, 'flights')).toBeVisible();
    await menuButton(page, 'flights').click();
    await expect(panel(page, 'flights')).toBeHidden();
    // Enter and Space.
    for (const key of ['Enter', ' ']) {
      await menuButton(page, 'guides').focus();
      await page.keyboard.press(key);
      await expect(panel(page, 'guides'), `${key === ' ' ? 'Space' : key} opens`).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(panel(page, 'guides')).toBeHidden();
      await expect(menuButton(page, 'guides')).toBeFocused();
    }
    await context.close();
  });

  test('NV-T1: Escape, a click outside and Tab past the last item close and return focus to the button', async ({ browser }) => {
    const { context, page } = await openDesktop(browser, 'en');
    // Escape from inside the panel.
    await menuButton(page, 'help').click();
    await panel(page, 'help').getByRole('link').first().focus();
    await page.keyboard.press('Escape');
    await expect(panel(page, 'help')).toBeHidden();
    await expect(menuButton(page, 'help')).toBeFocused();
    // A click on the dimmed page.
    await menuButton(page, 'at-airport').click();
    await expect(page.locator('[data-menu-backdrop]')).toBeVisible();
    await page.mouse.click(720, 800);
    await expect(panel(page, 'at-airport')).toBeHidden();
    await expect(menuButton(page, 'at-airport')).toBeFocused();
    // Tab past the last item.
    await menuButton(page, 'flights').focus();
    await page.keyboard.press('Enter');
    const count = await panel(page, 'flights').locator('a[href]').count();
    for (let index = 0; index < count; index++) await page.keyboard.press('Tab');
    await expect(panel(page, 'flights').locator('a[href]').last()).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(panel(page, 'flights')).toBeHidden();
    await expect(menuButton(page, 'flights')).toBeFocused();
    // The next Tab goes on to the next menu: no trap.
    await page.keyboard.press('Tab');
    await expect(menuButton(page, 'at-airport')).toBeFocused();
    await context.close();
  });

  test('NV-T1: moving to another button swaps the panels without closing in between', async ({ browser }) => {
    const { context, page } = await openDesktop(browser, 'en');
    await menuButton(page, 'flights').click();
    await expect(panel(page, 'flights')).toBeVisible();
    await page.evaluate(() => {
      const backdrop = document.querySelector('[data-menu-backdrop]') as HTMLElement;
      (window as unknown as { hides: number }).hides = 0;
      new MutationObserver(() => {
        if (backdrop.hidden) (window as unknown as { hides: number }).hides++;
      }).observe(backdrop, { attributes: true, attributeFilter: ['hidden'] });
    });
    for (const id of ['at-airport', 'guides', 'help'] as const) {
      await menuButton(page, id).click();
      await expect(panel(page, id)).toBeVisible();
      for (const other of MENU_IDS.filter((candidate) => candidate !== id)) await expect(panel(page, other)).toBeHidden();
    }
    expect(await page.evaluate(() => (window as unknown as { hides: number }).hides), 'the page behind never shows between two menus').toBe(0);
    await context.close();
  });

  test('NV-T1, AX-T5: a mouse opens a menu after resting 150 ms; the panel stays while the pointer moves into it, closes on Escape without moving, never opens on touch', async ({ browser }) => {
    const { context, page } = await openDesktop(browser, 'en');
    await page.evaluate(() => {
      const button = document.querySelector('[data-site-menu-button="guides"]') as HTMLElement;
      const record = window as unknown as { entered?: number; opened?: number };
      button.addEventListener('pointerenter', () => (record.entered = performance.now()));
      new MutationObserver(() => {
        if (button.getAttribute('aria-expanded') === 'true' && record.opened === undefined) record.opened = performance.now();
      }).observe(button, { attributes: true });
    });
    const box = (await menuButton(page, 'guides').boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect(panel(page, 'guides')).toBeVisible();
    const delay = await page.evaluate(() => {
      const record = window as unknown as { entered: number; opened: number };
      return record.opened - record.entered;
    });
    expect(delay, 'hover intent delay').toBeGreaterThanOrEqual(145);
    // Into the panel and over its items: it stays (and keeps staying while hovered).
    await page.mouse.move(box.x + box.width / 2, box.y + box.height + 60, { steps: 8 });
    await page.mouse.move(400, 300, { steps: 6 });
    await page.waitForTimeout(1200);
    await expect(panel(page, 'guides')).toBeVisible();
    // Escape without moving the pointer.
    await page.keyboard.press('Escape');
    await expect(panel(page, 'guides')).toBeHidden();
    // Leaving the button and panel closes a hover-opened menu after a short grace.
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.move(box.x + box.width / 2 + 5, box.y + box.height / 2);
    await page.mouse.move(1300, 800, { steps: 4 });
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect(panel(page, 'guides')).toBeVisible();
    await page.mouse.move(1300, 850, { steps: 4 });
    await expect(panel(page, 'guides')).toBeHidden();
    // Touch: a pointer of type touch resting on the button never opens it.
    await page.evaluate(() => {
      const button = document.querySelector('[data-site-menu-button="help"]') as HTMLElement;
      for (const type of ['pointerover', 'pointerenter']) button.dispatchEvent(new PointerEvent(type, { pointerType: 'touch', bubbles: type === 'pointerover' }));
    });
    await page.waitForTimeout(500);
    await expect(panel(page, 'help')).toBeHidden();
    await context.close();
  });

  /* ---- NV-T2: links in the server HTML ------------------------------------------------------- */

  for (const lang of LANGS) {
    test(`NV-T2: without JavaScript every menu item is a link, network links with nothing chosen, and every link answers (${lang})`, async ({ browser, request }) => {
      const { context, page } = await newPage(browser, 1440, { javaScriptEnabled: false });
      await page.goto(localised('/', lang));
      const items = page.locator('[data-site-menu-panel] li');
      const total = await items.count();
      expect(total).toBeGreaterThan(40);
      expect(await items.evaluateAll((elements) => elements.filter((element) => !element.querySelector('a[href]')).length), 'every item is a link').toBe(0);
      const hrefs = [...new Set(await page.locator('[data-site-menu-panel] a[href]').evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? '')))];
      for (const path of ['/flights', '/accessibility#settings', '/map', '/facilities', '/kul/shop-dine', '/lounges', '/transit', '/transport', '/parking']) expect(hrefs, path).toContain(`/${lang}${path}`);
      for (const href of hrefs) {
        const path = href.split('#')[0];
        const response = await request.get(path, { maxRedirects: 0 });
        const pending = PENDING_ROUTES.find((route) => route.paths.test(path) && !existsSync(join(ROOT, route.file)));
        if (pending) {
          expect(response.status(), `${path}: its route (${pending.file}) is stream B's, not built yet`).toBe(404);
          continue;
        }
        if (response.status() === 308) {
          const next = await request.get(new URL(response.headers().location, 'http://x').pathname, { maxRedirects: 0 });
          expect(next.status(), `${path} -> one 308 to a 200`).toBe(200);
        } else expect(response.status(), path).toBe(200);
      }
      await context.close();
    });
  }

  /* ---- NV-T3: the airport swap ----------------------------------------------------------------- */

  test('NV-T3: with KLIA chosen every section item points into /kul; with Penang the panels keep their shape; CLS 0', async ({ browser }) => {
    const shapes: Record<string, number[]> = {};
    for (const airport of [null, 'kul', 'pen'] as const) {
      const { context, page } = await newPage(browser, 1440, { airport });
      await page.addInitScript(() => {
        const record = window as unknown as { cls: number; menuShifts: number };
        record.cls = 0;
        record.menuShifts = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean; sources: { node?: Node }[] })[]) {
            if (entry.hadRecentInput) continue;
            record.cls += entry.value;
            if (entry.sources.some((source) => source.node instanceof Element && source.node.closest('[data-site-menus]'))) record.menuShifts++;
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(localised('/', 'en'));
      await hydrated(menuButton(page, 'flights'));
      const atAirport = panel(page, 'at-airport');
      if (airport) await expect(atAirport.locator('a[href^="/en/' + airport + '/"]').first()).toBeAttached();
      shapes[airport ?? 'none'] = await page.locator('[data-site-menu-panel] ul').evaluateAll((lists) => lists.map((list) => list.querySelectorAll(':scope > li').length));
      const sections = await atAirport.locator('ul').nth(1).locator('a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
      const gettingHere = await atAirport.locator('ul').nth(2).locator('a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
      if (airport === 'kul') {
        expect([...sections, ...gettingHere]).toEqual(['/en/kul/map', '/en/kul/facilities', '/en/kul/shop-dine', '/en/kul/lounges', '/en/kul/transit', '/en/kul/transport', '/en/kul/parking']);
        await expect(menuButton(page, 'at-airport')).toBeAttached();
        await expect(page.locator('#site-menu-flights')).toContainText('Your airport');
      }
      if (airport === 'pen') {
        expect(sections).toEqual(['/en/pen/map', '/en/pen/facilities', '/en/kul/shop-dine', '/en/pen/lounges', '/en/transit']);
        expect(gettingHere).toEqual(['/en/pen/transport', '/en/pen/parking']);
        // A column is titled "At Penang" only when Penang offers every item in it.
        await expect(atAirport.getByText('In the terminal', { exact: true })).toBeAttached();
        await expect(atAirport.getByText('At Penang', { exact: true })).toBeAttached();
      }
      // The swap itself moves nothing (the menus and their panels never shift); the page as a whole
      // stays within CLS-T1. (The airport button's own label, A4's, changes width as the airport loads.)
      const { cls, menuShifts } = await page.evaluate(() => {
        const record = window as unknown as { cls: number; menuShifts: number };
        return { cls: record.cls, menuShifts: record.menuShifts };
      });
      expect(menuShifts, `the menus shift with ${airport ?? 'nothing'} chosen`).toBe(0);
      expect(cls, `CLS with ${airport ?? 'nothing'} chosen`).toBeLessThanOrEqual(0.01);
      await context.close();
    }
    expect(shapes.kul, 'KLIA: same shape').toEqual(shapes.none);
    expect(shapes.pen, 'Penang: same shape').toEqual(shapes.none);
  });

  /* ---- NV-T4: the menus equal the site tree ------------------------------------------------- */

  for (const lang of LANGS) {
    test(`NV-T4: the four menus equal the site tree; every guide, topic and corporate page once; no About this site in them (${lang})`, async ({ browser }) => {
      const { context, page } = await newPage(browser, 1440, { javaScriptEnabled: false });
      await page.goto(localised('/', lang));
      const t = getT(lang);
      for (const menu of siteMenuModels({ t, nav: NAV })) {
        await expect(menuButton(page, menu.id)).toHaveText(menu.label);
        const lists = panel(page, menu.id).locator('ul');
        await expect(lists).toHaveCount(menu.columns.length);
        for (const [index, column] of menu.columns.entries()) {
          const list = lists.nth(index);
          await expect(page.locator(`#${await list.getAttribute('aria-labelledby')}`)).toHaveText(column.title);
          expect(await entries(list), `${menu.id} / ${column.id}`).toEqual(expectedEntries(column.items, lang));
        }
      }
      const hrefs = await page.locator('[data-site-menu-panel] a[href]').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
      expect(new Set(hrefs).size, 'one home menu per destination').toBe(hrefs.length);
      for (const id of [...GUIDE_NODES, ...HELP_TOPIC_NODES, ...CORPORATE_NODES]) expect(hrefs).toContain(`/${lang}${nodeHref(id, { nav: NAV })}`);
      for (const path of ['/about-this-prototype', '/privacy', '/terms', '/accessibility/statement', '/credits', '/offline', '/design-system']) expect(hrefs).not.toContain(`/${lang}${path}`);
      await context.close();
    });
  }

  /* ---- NV-T10: one display order ------------------------------------------------------------- */

  test('NV-T10: the At the airport menu and the Menu sheet list sections in the display order', async ({ browser }) => {
    const order = SECTION_DISPLAY_ORDER.filter((id) => id !== 'flights');
    const t = getT('en');
    const labels: string[] = order.map((id) => t(`siteNav.labels.${id === 'shop-dine' ? 'shopDine' : id}` as Parameters<typeof t>[0]));
    const desk = await openDesktop(browser, 'en');
    const menuLabels = await panel(desk.page, 'at-airport').locator('ul').nth(1).or(panel(desk.page, 'at-airport').locator('ul').nth(2)).locator('a').allTextContents();
    expect(menuLabels.map((text) => text.trim())).toEqual(labels);
    await desk.context.close();
    const phone = await openSheet(browser, 'en');
    await phone.dialog.locator('[data-menu-level="at-airport"]').click();
    const rows = (await phone.page.locator('#menu-level-at-airport a').allTextContents()).map((text) => text.trim()).filter((text) => labels.includes(text));
    expect(rows).toEqual(labels);
    await phone.context.close();
  });

  /* ---- NV-T5: the Menu sheet ------------------------------------------------------------------ */

  for (const lang of LANGS) {
    for (const height of [844, 664]) {
      test(`NV-T5: level 1's 9 controls and every level 2 fit one screen at 390 x ${height}; 52 px header row and 48 px rows (${lang})`, async ({ browser }) => {
        const { context, page, dialog } = await openSheet(browser, lang, height);
        const fits = (selector: string) =>
          page.evaluate((query) => {
            const root = document.querySelector(query) as HTMLElement;
            return { overflow: root.scrollHeight - root.clientHeight, bottom: Math.round(root.getBoundingClientRect().bottom), height: innerHeight };
          }, selector);
        const level1 = dialog.locator('[data-menu-level-1]');
        const controls = await level1.locator('a[href], button').evaluateAll((elements) => elements.filter((element) => element.getClientRects().length > 0).map((element) => element.getAttribute('aria-label') || element.textContent?.trim()));
        expect(controls, 'close, airport, 4 groups, More, About this site, language').toHaveLength(9);
        expect((await fits('[data-menu-level-1]')).overflow, 'level 1 is one screen').toBeLessThanOrEqual(0);
        const ids = await level1.locator('[data-menu-level]').evaluateAll((rows) => rows.map((row) => row.getAttribute('data-menu-level') as string));
        expect(ids).toEqual(['flights', 'at-airport', 'guides', 'help', 'more', 'about-site']);
        for (const id of ids) {
          await level1.locator(`[data-menu-level="${id}"]`).click();
          const level = page.locator(`#menu-level-${id}`);
          await expect(level).toBeVisible();
          // Focus moves to the level's heading.
          await expect(page.locator(`#menu-level-${id}-title`)).toBeFocused();
          const head = level.locator(':scope > div').first();
          expect((await head.boundingBox())?.height, `${id}: one 52 px header row`).toBe(52);
          await expect(head.getByRole('button', { name: 'Menu', exact: true })).toBeVisible();
          await expect(head.getByRole('button', { name: lang === 'en' ? 'Close menu' : 'Tutup menu' })).toBeVisible();
          const rows = await level.locator('ul > li').evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().height)));
          expect(rows.length, `${id}: at most 12 rows`).toBeLessThanOrEqual(12);
          for (const row of rows) expect(row, `${id}: rows of 48 px (the Meeting row two)`).toBeGreaterThanOrEqual(48);
          const lefts = await level.locator('ul > li').evaluateAll((items) => [...new Set(items.map((item) => Math.round(item.getBoundingClientRect().left)))]);
          expect(lefts, `${id}: single column`).toHaveLength(1);
          expect((await fits(`#menu-level-${id}`)).overflow, `${id}: one screen at ${height}`).toBeLessThanOrEqual(0);
          // "‹ Menu" returns focus to the row that opened the level.
          await head.getByRole('button', { name: 'Menu', exact: true }).click();
          await expect(level1.locator(`[data-menu-level="${id}"]`)).toBeFocused();
        }
        await context.close();
      });
    }
  }

  test('NV-T5, AX-T4: the sheet traps focus, the page behind is inert, Escape closes it and focus returns to Menu', async ({ browser }) => {
    const { context, page, dialog, opener } = await openSheet(browser, 'en');
    const inside = () => page.evaluate(() => Boolean(document.activeElement?.closest('dialog[data-menu-sheet]')));
    for (let index = 0; index < 14; index++) {
      await page.keyboard.press('Tab');
      expect(await inside(), `Tab ${index + 1} stays in the sheet`).toBe(true);
    }
    for (let index = 0; index < 4; index++) {
      await page.keyboard.press('Shift+Tab');
      expect(await inside(), `Shift+Tab ${index + 1} stays in the sheet`).toBe(true);
    }
    // The page behind cannot take focus or a click.
    const focusable = await page.evaluate(() => {
      const link = document.querySelector('main a[href]') as HTMLElement;
      link.focus();
      return document.activeElement === link;
    });
    expect(focusable, 'the page behind is inert').toBe(false);
    await page.keyboard.press('Escape');
    await expect(dialog).not.toHaveAttribute('open', '');
    await expect(opener).toBeFocused();
    // Keyboard only: open from the bar's Menu with Enter, into a level and out with Escape.
    await opener.press('Enter');
    await expect(dialog).toHaveAttribute('open', '');
    await dialog.locator('[data-menu-level="help"]').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#menu-level-help-title')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).not.toHaveAttribute('open', '');
    await expect(opener).toBeFocused();
    await context.close();
  });

  for (const lang of LANGS) {
    test(`NV-T5: every footer link but Search is reachable through the Menu, and the levels equal the site tree (${lang})`, async ({ browser }) => {
      const { context, page, dialog } = await openSheet(browser, lang);
      const t = getT(lang);
      const groups = phoneMenuModel({ t, nav: NAV, officialSiteUrl: OFFICIAL_SITE });
      for (const group of groups) expect(await entries(page.locator(`#menu-level-${group.id} ul`)), group.id).toEqual(expectedEntries(group.rows, lang));
      const hrefs = new Set(await dialog.locator('a[href]').evaluateAll((links) => links.map((link) => link.getAttribute('href'))));
      for (const link of footerModel({ t, nav: NAV, officialSiteUrl: OFFICIAL_SITE }).flatMap((column) => column.items).filter((item) => item.node !== 'search')) {
        for (const href of link.links ? link.links.map((entry) => entry.href) : [link.href]) expect(hrefs, link.label).toContain(link.external ? href : `/${lang}${href}`);
      }
      await context.close();
    });
  }

  /* ---- AX-T3: focus order --------------------------------------------------------------------- */

  for (const [path, strip] of [['/', true], ['/help', false]] as const) {
    test(`AX-T3: focus order from the top on ${path}: skip link, ${strip ? 'alert Details, ' : ''}banner, EN and BM, logo, 4 menus, airport, Search, My journey, then the page`, async ({ browser }) => {
      const { context, page } = await openDesktop(browser, 'en', path);
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      const sequence: string[] = [];
      for (let index = 0; index < (strip ? 14 : 13); index++) {
        await page.keyboard.press('Tab');
        sequence.push(
          await page.evaluate(() => {
            const element = document.activeElement as HTMLElement;
            if (element.closest('main')) return 'main';
            if (element.closest('[data-alert-strip]')) return 'alert';
            if (element.closest('[data-concept-banner]')) return element.closest('[role="group"]') ? `lang:${element.textContent?.trim()}` : 'banner';
            if (element.matches('[data-site-menu-button]')) return `menu:${element.getAttribute('data-site-menu-button')}`;
            if (element.matches('[data-logo-tab]')) return 'logo';
            if (element.matches('[data-airport-switcher]')) return 'airport';
            if (element.getAttribute('href')?.endsWith('/journey')) return 'journey';
            if (element.getAttribute('aria-keyshortcuts')) return 'search';
            if (element.textContent?.trim() && element.getAttribute('href') === '#main') return 'skip';
            return element.tagName.toLowerCase();
          }),
        );
      }
      expect(sequence).toEqual([
        'skip',
        ...(strip ? ['alert'] : []),
        'banner',
        'lang:EN',
        'lang:BM',
        'logo',
        'menu:flights',
        'menu:at-airport',
        'menu:guides',
        'menu:help',
        'airport',
        'search',
        'journey',
        'main',
      ]);
      await context.close();
    });
  }

  /* ---- CLS-T2: nothing moves ------------------------------------------------------------------- */

  test('CLS-T2: opening and closing each menu moves no page content', async ({ browser }) => {
    const { context, page } = await openDesktop(browser, 'en');
    await page.evaluate(() => {
      (window as unknown as { shifts: number }).shifts = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { hadRecentInput: boolean })[]) if (!entry.hadRecentInput) (window as unknown as { shifts: number }).shifts++;
      }).observe({ type: 'layout-shift' });
    });
    // Where the page's content starts (its height may still grow as the home loads its board).
    const origin = async () => page.locator('main').evaluate((main) => {
      const box = main.getBoundingClientRect();
      const heading = main.querySelector('h1')?.getBoundingClientRect();
      return { x: box.x, y: box.y, width: box.width, h1: heading ? [heading.x, heading.y] : null };
    });
    const before = await origin();
    for (const id of MENU_IDS) {
      await menuButton(page, id).click();
      await expect(panel(page, id)).toBeVisible();
      expect(await origin(), `${id} open: the page has not moved`).toEqual(before);
      await page.keyboard.press('Escape');
      await expect(panel(page, id)).toBeHidden();
    }
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => (window as unknown as { shifts: number }).shifts)).toBe(0);
    expect(await origin()).toEqual(before);
    await context.close();
  });

  /* ---- LG-T3: labels fit ------------------------------------------------------------------------ */

  for (const lang of LANGS) {
    test(`LG-T3: no menu label or Menu row is cut at 1440 and at 320 / 390 (${lang})`, async ({ browser }) => {
      const desk = await openDesktop(browser, lang);
      for (const id of MENU_IDS) {
        await menuButton(desk.page, id).click();
        const cut = await panel(desk.page, id).locator('a, p').evaluateAll((elements) => elements.filter((element) => element.scrollWidth > element.clientWidth + 1 || getComputedStyle(element).textOverflow === 'ellipsis').map((element) => element.textContent));
        expect(cut, `${id}`).toEqual([]);
      }
      await desk.context.close();
      for (const width of [390, 320]) {
        const phone = await openSheet(browser, lang, 844);
        await phone.page.setViewportSize({ width, height: 844 });
        for (const id of ['', 'flights', 'at-airport', 'guides', 'help', 'more', 'about-site']) {
          if (id) await phone.dialog.locator(`[data-menu-level="${id}"]`).click();
          const root = id ? phone.page.locator(`#menu-level-${id}`) : phone.dialog.locator('[data-menu-level-1]');
          const cut = await root.locator('a, button, h2, span').evaluateAll((elements) => elements.filter((element) => !element.matches('.sr-only') && element.getClientRects().length > 0 && element.scrollWidth > element.clientWidth + 1 && getComputedStyle(element).overflow !== 'visible').map((element) => element.textContent));
          expect(cut, `${width} ${id || 'level 1'}`).toEqual([]);
          const sideways = await root.evaluate((element) => element.scrollWidth - element.clientWidth);
          expect(sideways, `${width} ${id || 'level 1'}: no sideways scroll`).toBeLessThanOrEqual(0);
          if (id) await phone.page.locator(`#menu-level-${id}`).getByRole('button', { name: 'Menu', exact: true }).click();
        }
        await phone.context.close();
      }
    });
  }

  /* ---- AX-T1 (shell states): axe with each menu and level open ---------------------------- */

  for (const lang of LANGS) {
    test(`AX-T1: no axe violation with each menu open and each Menu level open (${lang})`, async ({ browser }) => {
      const desk = await openDesktop(browser, lang, '/help');
      for (const id of MENU_IDS) {
        await menuButton(desk.page, id).click();
        await expect(panel(desk.page, id)).toBeVisible();
        await expectNoAxeViolations(desk.page, { include: '[data-site-header]' });
      }
      await desk.context.close();
      const phone = await openSheet(browser, lang, 844, '/help');
      await expectNoAxeViolations(phone.page, { include: 'dialog[data-menu-sheet]' });
      for (const id of ['flights', 'at-airport', 'guides', 'help', 'more', 'about-site']) {
        await phone.dialog.locator(`[data-menu-level="${id}"]`).click();
        await expect(phone.page.locator(`#menu-level-${id}`)).toBeVisible();
        await expectNoAxeViolations(phone.page, { include: 'dialog[data-menu-sheet]' });
        await phone.page.locator(`#menu-level-${id}`).getByRole('button', { name: 'Menu', exact: true }).click();
      }
      await phone.context.close();
    });
  }

  /* ---- LN-1b wiring: the header on airport and corporate pages -------------------------------- */

  test('LN-1b: on a page that claims the corporate or airport type the header scrolls away and returns on the way up; an open menu closes as it goes', async ({ browser }) => {
    for (const type of ['corporate', 'airport']) {
      const { context, page } = await openDesktop(browser, 'en', '/help');
      // Until B1 and C2 render their local navs and `<PageType>`, claim the type the way PageType does.
      await page.evaluate((value) => document.documentElement.setAttribute('data-page', value), type);
      await menuButton(page, 'help').click();
      await expect(panel(page, 'help')).toBeVisible();
      await page.mouse.move(720, 500);
      await page.mouse.wheel(0, 600);
      await expect(page.locator('html')).toHaveAttribute('data-scroll-chrome', 'hidden');
      await expect(panel(page, 'help'), `${type}: the menu closes with the header`).toBeHidden();
      await expect.poll(async () => (await header(page).boundingBox())!.y + 60, { message: `${type}: header out of view` }).toBeLessThanOrEqual(0);
      await page.mouse.wheel(0, -100);
      await expect(page.locator('html')).toHaveAttribute('data-scroll-chrome', 'revealed');
      await expect.poll(async () => Math.round((await header(page).boundingBox())!.y)).toBe(0);
      await context.close();
    }
    // Any other page: the header simply stays at the top.
    const { context, page } = await openDesktop(browser, 'en', '/help');
    await page.mouse.move(720, 500);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(400);
    expect(Math.round((await header(page).boundingBox())!.y)).toBe(0);
    await expect(page.locator('html')).not.toHaveAttribute('data-scroll-chrome', /.+/);
    await context.close();
  });
});

/**
 * Round 15, stream A, steps A3, A4 and A5 (spec 2.3, 2.7, 2.8; acceptance NV-T6, NV-T7, NV-T8, AX-T1,
 * AX-T4, AX-T10, CLS-T2): the footer directory and its breadcrumb, the airport chooser and the header's
 * airport button, the search palette and the concierge panel.
 */
test.describe('round 15 shell: footer, chooser, search palette and concierge panel', () => {
  test.describe.configure({ timeout: 120_000 });
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'opens its own 390 and 1440 contexts');
  });

  const footer = (page: Page) => page.locator('[data-site-footer]');
  const SECTION_SEGMENTS = new Set(['flights', 'map', 'facilities', 'shop-dine', 'lounges', 'transit', 'transport', 'parking']);

  /** Footer links that lead into an airport section the airport does not offer (LN-T6, NV-T7). */
  async function notOffered(page: Page, lang: Lang): Promise<string[]> {
    const hrefs = await footer(page).locator('a[href]').evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
    return hrefs.filter((href) => {
      const [first, slug, section] = href.split(/[?#]/)[0].split('/').filter(Boolean);
      // An airport is a three-letter slug (`/en/help/flights` is a help topic, not an airport section).
      return first === lang && /^[a-z]{3}$/.test(slug ?? '') && section && SECTION_SEGMENTS.has(section) && !(OFFERED as Record<string, readonly string[]>)[slug]?.includes(section);
    });
  }

  /* ---- NV-T7: the footer directory ----------------------------------------------------------- */

  for (const lang of LANGS) {
    test(`NV-T7: one directory per width, equal to the site tree; six closed headings on the phone; heights; the legal paragraph the only small print (${lang})`, async ({ browser }) => {
      const t = getT(lang);
      const columns = footerModel({ t, nav: NAV, officialSiteUrl: OFFICIAL_SITE });
      for (const width of [1440, 390] as const) {
        const { context, page } = await newPage(browser, width);
        await page.goto(localised('/help', lang));
        const rendering = width === 1440 ? 'columns' : 'folded';
        const directory = page.locator(`[data-footer-directory="${rendering}"]`);
        await hydrated(directory);
        const visible = await page.locator('[data-footer-directory]').evaluateAll((elements) => elements.filter((element) => element.getClientRects().length > 0).map((element) => element.getAttribute('data-footer-directory')));
        expect(visible, `${width}: exactly one rendering shows`).toEqual([rendering]);
        await expect(directory).toHaveAttribute('aria-label', t('siteNav.footer.label'));
        const lists = directory.locator('ul');
        await expect(lists).toHaveCount(6);
        for (const [index, column] of columns.entries()) expect(await entries(lists.nth(index)), `${width}: ${column.id}`).toEqual(expectedEntries(column.items, lang));
        const hrefs = await directory.locator('a[href]').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
        expect(hrefs, 'Offline access has its first link here').toContain(`/${lang}/offline`);
        for (const airport of ['kul', 'pen', 'bki']) expect(hrefs, 'the Meeting row names its three airports').toContain(`/${lang}/${airport}/meeting`);
        expect(await footer(page).locator('a[href*="/design-system"]').count(), 'no Design system link (D-15)').toBe(0);
        const height = (await footer(page).boundingBox())!.height;
        if (width === 390) {
          await expect(directory.locator('details')).toHaveCount(6);
          await expect(directory.locator('details[open]')).toHaveCount(0);
          expect(height, 'the phone footer, folded (BU-1)').toBeLessThanOrEqual(lang === 'en' ? 700 : 760);
        } else {
          expect(height, 'the desktop footer (BU-1)').toBeLessThanOrEqual(680);
        }
        // The one legal paragraph is the footer's only text under 14 px (BU-6a).
        const small = await footer(page).evaluate((root) => {
          const found: string[] = [];
          for (const element of root.querySelectorAll<HTMLElement>('*')) {
            if (!element.getClientRects().length || element.closest('[data-legal]')) continue;
            const own = [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent?.trim());
            if (own && parseFloat(getComputedStyle(element).fontSize) < 14) found.push(element.textContent?.trim() ?? '');
          }
          return found;
        });
        expect(small, `${width}: small print outside [data-legal]`).toEqual([]);
        const legal = footer(page).locator('[data-legal]');
        await expect(legal).toHaveCount(1);
        await expect(legal).toHaveText(`${t('footer.disclaimer')} ${t('footer.trademark')} ${t('footer.logoTrademarks')}`);
        expect(await legal.evaluate((element) => getComputedStyle(element).fontSize)).toBe('12px');
        await context.close();
      }
    });
  }

  test('NV-T7: with Penang chosen no footer link leads to a page Penang does not offer; with KLIA chosen the sections point into /kul; the swap keeps the footer height', async ({ browser }) => {
    const heights: number[] = [];
    for (const airport of [null, 'pen', 'kul']) {
      const { context, page } = await newPage(browser, 1440, { airport });
      await page.goto('/en/help');
      const columns = page.locator('[data-footer-directory="columns"]');
      await hydrated(columns);
      const link = (name: string) => columns.getByRole('link', { name, exact: true });
      if (airport === 'pen') {
        await expect(link('Transport')).toHaveAttribute('href', '/en/pen/transport');
        await expect(link('Shops and food'), 'one airport offers it: straight there').toHaveAttribute('href', '/en/kul/shop-dine');
        await expect(link('Transit'), 'Penang offers no transit: the picker').toHaveAttribute('href', '/en/transit');
        await expect(link('Meeting someone at Penang')).toHaveAttribute('href', '/en/pen/meeting');
      } else if (airport === 'kul') {
        await expect(link('Transport')).toHaveAttribute('href', '/en/kul/transport');
        for (const [name, section] of [['Terminal map', 'map'], ['Facilities', 'facilities'], ['Lounges', 'lounges'], ['Transit', 'transit'], ['Parking', 'parking']]) {
          await expect(link(name)).toHaveAttribute('href', `/en/kul/${section}`);
        }
      } else {
        await expect(link('Transport')).toHaveAttribute('href', '/en/transport');
      }
      expect(await notOffered(page, 'en'), `${airport ?? 'none'}: links to sections not offered`).toEqual([]);
      heights.push((await footer(page).boundingBox())!.height);
      await context.close();
    }
    expect(new Set(heights).size, `footer heights ${heights.join(', ')}`).toBe(1);
  });

  test('NV-T7: a closed heading holds its links for find-in-page; the headings open with the keyboard; axe on the phone footer with one open (AX-T1, AX-T4)', async ({ browser }) => {
    const { context, page } = await newPage(browser, 390);
    // A page whose own text does not say "Lost property": the only match is in the folded footer.
    await page.goto('/en/terms');
    const help = page.locator('[data-footer-directory="folded"] details[data-footer-column="help"]');
    await hydrated(page.locator('[data-footer-directory="folded"]'));
    expect(await help.evaluate((element) => (element as HTMLDetailsElement).open)).toBe(false);
    expect(await help.locator('ul').textContent()).toContain('Lost property');
    // Chromium's find-in-page searches closed <details> (and opens the one it lands in, Chromium 97+);
    // `window.find` uses the same search and finds the words while the heading is closed.
    expect(await page.evaluate(() => (window as unknown as { find: (text: string) => boolean }).find('Lost property'))).toBe(true);
    const summary = help.locator('summary');
    await summary.focus();
    await page.keyboard.press('Enter');
    expect(await help.evaluate((element) => (element as HTMLDetailsElement).open)).toBe(true);
    await page.keyboard.press('Tab');
    await expect(help.getByRole('link', { name: 'Help centre' })).toBeFocused();
    await expectNoAxeViolations(page);
    await summary.focus();
    await page.keyboard.press('Space');
    expect(await help.evaluate((element) => (element as HTMLDetailsElement).open)).toBe(false);
    await context.close();
  });

  test('footer breadcrumb: Home › KLIA › Transport at the top of the desktop footer, the page last and current; none on the home page or on phones', async ({ browser }) => {
    const { context, page } = await newPage(browser, 1440);
    await page.goto('/en/kul/transport');
    const crumb = footer(page).getByRole('navigation', { name: 'Breadcrumb' });
    await expect(crumb).toBeVisible();
    await expect(crumb.locator('li')).toHaveText(['Home', 'KLIA', 'Transport']);
    await expect(crumb.getByRole('link', { name: 'KLIA' })).toHaveAttribute('href', '/en/kul');
    await expect(crumb.locator('[aria-current="page"]')).toHaveText('Transport');
    const [crumbBox, columnsBox] = await Promise.all([crumb.boundingBox(), page.locator('[data-footer-directory="columns"]').boundingBox()]);
    expect(crumbBox!.y, 'above the columns').toBeLessThan(columnsBox!.y);
    await page.goto('/en');
    await expect(footer(page).locator('[data-footer-breadcrumb]')).toHaveCount(0);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/en/kul/transport');
    await expect(footer(page).locator('[data-footer-breadcrumb]')).toBeHidden();
    await context.close();
  });

  /* ---- NV-T6, AX-T10: the chooser and the airport button ------------------------------------- */

  const airportButton = (page: Page) => header(page).locator('[data-airport-switcher="header"]');

  for (const width of [1440, 390] as const) {
    test(`NV-T6: KLIA is one choice; 6 main airports, the others as rows, the STOLports closed; All 39 airports; axe with the chooser open (${width})`, async ({ browser }) => {
      const { context, page } = await newPage(browser, width);
      await page.goto('/en/help');
      await hydrated(airportButton(page));
      // The name is the visible "Choose airport" (WCAG 2.5.3; the fix log records why not "Choose an airport").
      await expect(airportButton(page)).toHaveAccessibleName('Choose airport');
      await airportButton(page).click();
      const dialog = page.getByRole('dialog', { name: 'Go to an airport' });
      await expect(dialog).toBeVisible();
      const main = dialog.locator('[data-airport-group="main"] [data-airport-option]');
      await expect(main).toHaveCount(6);
      expect(await main.evaluateAll((rows) => rows.map((row) => row.getAttribute('data-airport-option')))).toEqual(['kul', 'pen', 'bki', 'kch', 'lgk', 'szb']);
      await expect(main.first()).toContainText('KLIA · Terminals 1 and 2');
      await expect(dialog.locator('[data-airport-option^="kul-"]')).toHaveCount(0);
      await expect(dialog.locator('[data-airport-group="other"] [data-airport-option]').first()).toBeVisible();
      const stolports = dialog.locator('details[data-airport-group="stolports"]');
      await expect(stolports.locator('summary')).toHaveText('Show 17 STOLports');
      await expect(stolports.locator('[data-airport-option]')).toHaveCount(17);
      await expect(stolports.locator('[data-airport-option]').first()).toBeHidden();
      await expect(dialog.getByRole('link', { name: 'All 39 airports' })).toHaveAttribute('href', '/en/airports');
      await expectNoAxeViolations(page);
      await stolports.locator('summary').click();
      await expect(stolports.locator('[data-airport-option]').first()).toBeVisible();
      // A search reaches every airport, STOLports included, as one list.
      await dialog.getByRole('searchbox').fill('klia2');
      await expect(dialog.locator('[data-airport-option]')).toHaveCount(1);
      await dialog.getByRole('searchbox').fill('pangkor');
      await expect(dialog.locator('[data-airport-option="pkg"]')).toBeVisible();
      await context.close();
    });
  }

  for (const [from, to] of [
    ['/en/kul/transport', '/en/pen/transport'],
    ['/en/kul/shop-dine', '/en/pen'],
    ['/en/help', '/en/pen'],
    ['/en/parking', '/en/pen/parking'],
  ] as const) {
    test(`NV-T6 (D-7): choosing Penang from ${from} goes to ${to}, terminal All`, async ({ browser }) => {
      const { context, page } = await newPage(browser, 1440);
      await page.goto(from);
      await hydrated(airportButton(page));
      await airportButton(page).click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toHaveAccessibleName(from.startsWith('/en/kul') ? 'Choose an airport' : 'Go to an airport');
      await dialog.locator('[data-airport-option="pen"]').click();
      await expect(page).toHaveURL(new RegExp(`${to}$`));
      expect(await page.evaluate(() => JSON.parse(localStorage.getItem('ma:airport:v1') ?? 'null'))).toEqual({ airport: 'pen' });
      await context.close();
    });
  }

  test('AX-T10: the airport button is "Choose airport", "Change airport" on airport pages (quiet, opens the chooser), "KLIA: sections and change airport" elsewhere with KLIA chosen (opens the Sections sheet)', async ({ browser }) => {
    {
      const { context, page } = await newPage(browser, 1440, { airport: 'kul' });
      await page.goto('/en/kul/transport');
      await hydrated(airportButton(page));
      await expect(airportButton(page)).toHaveAccessibleName('Change airport');
      await expect(airportButton(page)).toHaveAttribute('data-airport-state', 'change');
      expect(await airportButton(page).evaluate((element) => [...element.querySelectorAll('span')].filter((span) => span.getClientRects().length).map((span) => span.textContent))).toEqual(['Change']);
      // Quiet: 36 px, no gold edge, no chevron (the mockups' `.apt.quiet`).
      expect(Math.round((await airportButton(page).boundingBox())!.height)).toBe(36);
      await expect(airportButton(page).locator('[data-airport-chevron]')).toBeHidden();
      await airportButton(page).click();
      await expect(page.getByRole('dialog', { name: 'Choose an airport' })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(airportButton(page)).toBeFocused();
      await context.close();
    }
    {
      const { context, page } = await newPage(browser, 1440, { airport: 'kul' });
      await page.goto('/en/help');
      await hydrated(airportButton(page));
      await expect(airportButton(page)).toHaveAccessibleName('KLIA: sections and change airport');
      await expect(airportButton(page)).toHaveAttribute('aria-expanded', 'false');
      expect(await airportButton(page).evaluate((element) => [...element.querySelectorAll('span')].filter((span) => span.getClientRects().length).map((span) => span.textContent))).toEqual(['KLIA']);
      // I1 (spec 2.3, NV-T6): off airport pages, with an airport chosen, the button opens B's Sections
      // sheet for that airport, hanging from the header, which ends with "Change airport" (the chooser).
      await airportButton(page).click();
      const sheet = header(page).locator('[data-sections-panel]');
      await expect(sheet).toBeVisible();
      await expect(sheet).toHaveAccessibleName('KLIA sections');
      await expect(airportButton(page)).toHaveAttribute('aria-expanded', 'true');
      await expect(airportButton(page)).toHaveAttribute('aria-controls', (await sheet.getAttribute('id'))!);
      expect(await sheet.locator('[data-section]').evaluateAll((tiles) => tiles.map((tile) => tile.getAttribute('href')))).toEqual(['/en/kul/flights', '/en/kul/map', '/en/kul/facilities', '/en/kul/shop-dine', '/en/kul/lounges', '/en/kul/transit', '/en/kul/transport', '/en/kul/parking']);
      await expect(sheet.getByRole('link').last()).toHaveText('Change airport');
      // Escape closes it and returns focus to the button.
      await page.keyboard.press('Escape');
      await expect(sheet).toBeHidden();
      await expect(airportButton(page)).toBeFocused();
      await expect(airportButton(page)).toHaveAttribute('aria-expanded', 'false');
      // "Change airport" closes the sheet and opens the chooser ("Go to an airport" off airport pages).
      await airportButton(page).click();
      await sheet.getByRole('link', { name: 'Change airport' }).click();
      await expect(sheet).toBeHidden();
      await expect(page.getByRole('dialog', { name: 'Go to an airport' })).toBeVisible();
      await page.keyboard.press('Escape');
      await airportButton(page).click();
      await expect(sheet).toBeVisible();
      await expectNoAxeViolations(page);
      await context.close();
    }
    {
      // The phone Menu's airport row reads "KLIA · Sections" there and opens the same sheet (spec 2.6).
      const { context, page } = await newPage(browser, 390, { airport: 'kul' });
      await page.goto('/en/help');
      await hydrated(airportButton(page));
      await page.locator('[data-mobile-bar] button').last().click();
      const row = page.locator('[data-menu-airport]');
      await expect(row).toHaveText('KLIA · Sections');
      await row.click();
      const sheet = header(page).locator('[data-sections-panel]');
      await expect(sheet).toBeVisible();
      await expect(sheet).toHaveAttribute('aria-modal', 'true');
      await expect(page.locator('[data-menu-sheet]')).toBeHidden();
      await expect(sheet.locator('a[href]').first()).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(sheet).toBeHidden();
      await page.goto('/en/kul/transport');
      await hydrated(airportButton(page));
      await page.locator('[data-mobile-bar] button').last().click();
      await expect(page.locator('[data-menu-airport]')).toHaveText('Change airport');
      await context.close();
    }
  });

  test('CLS-T2: opening and closing the chooser moves no page content', async ({ browser }) => {
    const { context, page } = await newPage(browser, 1440);
    await page.goto('/en/help');
    await hydrated(airportButton(page));
    await page.evaluate(() => {
      (window as Window & { __shifts?: number[] }).__shifts = [];
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!entry.hadRecentInput) (window as Window & { __shifts?: number[] }).__shifts!.push(entry.value);
      }).observe({ type: 'layout-shift', buffered: false });
    });
    await airportButton(page).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => (window as Window & { __shifts?: number[] }).__shifts)).toEqual([]);
    await context.close();
  });

  /* ---- NV-T8: the search palette --------------------------------------------------------------- */

  async function openPalette(page: Page): Promise<Locator> {
    const opener = header(page).getByRole('button', { name: 'Open search' });
    await hydrated(opener);
    await opener.click();
    const dialog = page.getByRole('dialog', { name: 'Search' });
    await expect(dialog).toBeVisible();
    return dialog;
  }

  test('NV-T8: the empty palette is six quick links, "Ask the concierge" first, and ends with "Open the search page"', async ({ browser }) => {
    const { context, page } = await newPage(browser, 1440);
    await page.goto('/en/help');
    const dialog = await openPalette(page);
    await expect(dialog.getByRole('combobox')).toHaveAttribute('placeholder', 'Search flights, places and help');
    const options = dialog.getByRole('option');
    await expect(options).toHaveText(['Ask the concierge', 'Find a flight', 'Terminal map', 'Transport', 'Parking', 'Travel notices', 'Open the search page']);
    await expect(options.nth(1)).toHaveAttribute('href', '/en/flights');
    await expect(options.nth(3)).toHaveAttribute('href', '/en/transport');
    await expect(options.last()).toHaveAttribute('href', '/en/search');
    await expect(dialog.locator('[data-flights-footnote]'), 'no flight results, no footnote').toHaveCount(0);
    await context.close();
  });

  test('NV-T8: flight results carry one Demo tag and the footnote; other results have neither; the last row carries the text; a question ends with "Ask the concierge: …"', async ({ browser }) => {
    const { context, page } = await newPage(browser, 1440);
    await page.goto('/en/help');
    const dialog = await openPalette(page);
    const field = dialog.getByRole('combobox');
    await field.fill('MH');
    await expect(dialog.getByRole('option', { name: /MH \d+/ }).first()).toBeVisible({ timeout: 20_000 });
    await expect(dialog.locator('[data-tag]'), 'one Demo tag, on the flights group').toHaveCount(1);
    await expect(dialog.locator('[data-flights-footnote]')).toHaveText('Flights are demonstration data');
    await expect(dialog.getByRole('option').last()).toHaveAttribute('href', '/en/search?q=MH');
    await field.fill('surau');
    await expect(dialog.getByRole('option', { name: /Prayer/ }).first()).toBeVisible({ timeout: 20_000 });
    await expect(dialog.locator('[data-flights-footnote]')).toHaveCount(0);
    await expect(dialog.getByRole('option').last()).toHaveText('Open the search page');
    await expect(dialog.getByRole('option').last()).toHaveAttribute('href', '/en/search?q=surau');
    await expect(dialog.getByRole('option', { name: /^Ask the concierge/ })).toHaveCount(0);
    await field.fill('where can I pray');
    const ask = dialog.getByRole('option', { name: 'Ask the concierge: “where can I pray”' });
    await expect(ask).toBeVisible({ timeout: 20_000 });
    const names = await dialog.getByRole('option').allTextContents();
    expect(names.at(-2), 'the last result row').toBe('Ask the concierge: “where can I pray”');
    expect(names.at(-1)).toBe('Open the search page');
    await ask.click();
    const panel = page.getByRole('dialog', { name: 'Concierge' });
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('log').getByRole('heading', { name: /where can I pray/i })).toBeVisible({ timeout: 30_000 });
    await context.close();
  });

  /* ---- Spec 2.8: the concierge panel ------------------------------------------------------------ */

  for (const lang of LANGS) {
    test(`the concierge panel: 4 suggested questions, one privacy line with Privacy, Open full page (${lang})`, async ({ browser }) => {
      const { context, page } = await newPage(browser, 390);
      await page.goto(localised('/help', lang));
      const opener = page.locator('[data-mobile-bar] button').filter({ hasText: lang === 'en' ? 'Search' : 'Cari' }).first();
      await hydrated(opener);
      await opener.click();
      await page.getByRole('dialog').getByRole('option').first().click();
      const panel = page.getByRole('dialog', { name: lang === 'en' ? 'Concierge' : 'Tanya Kami' });
      await expect(panel.getByRole('textbox')).toBeVisible({ timeout: 20_000 });
      const examples = panel.getByRole('region', { name: lang === 'en' ? 'Try asking' : 'Cuba tanya' }).getByRole('button');
      await expect(examples).toHaveCount(4);
      const privacy = panel.locator('[data-concierge-privacy]');
      await expect(privacy).toContainText(lang === 'en' ? 'Nothing you type is stored.' : 'Apa yang anda taip tidak disimpan.');
      await expect(privacy.getByRole('link')).toHaveAttribute('href', `/${lang}/privacy`);
      await expect(panel.getByRole('link', { name: lang === 'en' ? 'Open full page' : 'Buka halaman penuh' })).toHaveAttribute('href', `/${lang}/concierge`);
      await expectNoAxeViolations(page);
      await context.close();
    });
  }
});

/**
 * Round 15 verify, stream A's findings (docs/qa/fixes/round15-verify.md, FX-AC): focus after the
 * Sections panel's "Change airport" (V4-02, AX-T4), the first paint's airport button and alert strip
 * (L-9, V4-03, V4-08), reduced motion with no transition objects at all (V4-07, RM-T1), the phone
 * Menu's close target (V4-09, AX-T7), the footer's separators (V5-05), the cheap flight 404's notices
 * (V3-09, HO-T1) and the search answer for a flight number that is not on the boards (V5-03).
 */
test.describe('round 15 verify: shell (FX-AC)', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'opens its own 390 and 1440 contexts');
  });

  for (const width of [390, 1440] as const) {
    test(`V4-02 AX-T4: Sections › Change airport › Escape returns focus to the control that opened the flow (${width})`, async ({ browser }) => {
      // The airport's local nav on an airport page.
      {
        const { context, page } = await newPage(browser, width);
        await page.goto('/en/kul/transport');
        const sections = page.locator('[data-local-nav] button[aria-controls]').first();
        await hydrated(sections);
        await sections.focus();
        await page.keyboard.press('Enter');
        const change = page.locator('[data-sections-panel]').filter({ visible: true }).getByRole('link', { name: /Change airport/ });
        await expect(change).toBeVisible();
        await change.focus();
        await page.keyboard.press('Enter');
        await expect(page.getByRole('dialog').last()).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.getByRole('dialog')).toHaveCount(0);
        await expect.poll(() => page.evaluate(() => document.activeElement?.closest('[data-local-nav]') !== null && document.activeElement?.tagName === 'BUTTON')).toBe(true);
        await context.close();
      }
      // The header's airport button (KLIA chosen) on a page outside /[airport].
      {
        const { context, page } = await newPage(browser, width, { airport: 'kul' });
        await page.goto('/en/help');
        const button = header(page).locator('[data-airport-switcher="header"]');
        await expect(button).toHaveAttribute('data-airport-state', 'sections');
        await hydrated(button);
        await button.focus();
        await page.keyboard.press('Enter');
        const change = page.locator('[data-sections-panel]').filter({ visible: true }).getByRole('link', { name: /Change airport/ });
        await expect(change).toBeVisible();
        await change.focus();
        await page.keyboard.press('Enter');
        await expect(page.getByRole('dialog').last()).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.getByRole('dialog')).toHaveCount(0);
        await expect.poll(() => page.evaluate(() => (document.activeElement as HTMLElement | null)?.getAttribute('data-airport-switcher'))).toBe('header');
        await context.close();
      }
    });
  }

  test('L-9, V4-03, V4-08: the first paint has the final airport button and alert strip (scripts held back)', async ({ browser }) => {
    const hold = async (page: Page) => page.route(/\/_next\/static\/chunks\/.*\.js/, () => {});
    // An airport page: "Change" before any script of the page has run.
    for (const width of [390, 1440] as const) {
      const { context, page } = await newPage(browser, width);
      await hold(page);
      await page.goto('/en/kul', { waitUntil: 'domcontentloaded' });
      const button = header(page).locator('[data-airport-switcher="header"]');
      await expect(button.locator('[data-airport-label="change"]')).toBeVisible();
      await expect(button.locator('[data-airport-label="choose"]')).toBeHidden();
      await context.close();
    }
    // KLIA remembered, a page outside /[airport]: the name, not "Choose airport".
    {
      const { context, page } = await newPage(browser, 1440, { airport: 'kul' });
      await hold(page);
      await page.goto('/en/help', { waitUntil: 'domcontentloaded' });
      const button = header(page).locator('[data-airport-switcher="header"]');
      await expect(button.locator('[data-airport-label="choose"]')).toBeHidden();
      const named = button.locator('[data-airport-label="sections"]');
      await expect(named).toBeVisible();
      expect(await named.evaluate((element) => getComputedStyle(element, '::before').content)).toBe('"KLIA"');
      await context.close();
    }
    // The home: <html data-page="home"> before the strip is parsed, so the demonstration strip is in the first paint.
    {
      const { context, page } = await newPage(browser, 1440);
      await hold(page);
      await page.goto('/en', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('html')).toHaveAttribute('data-page', 'home');
      await expect(page.locator('[data-alert-strip]').first()).toBeVisible();
      await context.close();
    }
    // After hydration the script's attributes are gone, and a client navigation keeps the right label.
    {
      const { context, page } = await newPage(browser, 1440);
      await page.goto('/en/kul');
      const button = header(page).locator('[data-airport-switcher="header"]');
      await hydrated(button);
      await expect(page.locator('html')).not.toHaveAttribute('data-airport-path', /.*/);
      await expect(button).toHaveAttribute('data-airport-state', 'change');
      await context.close();
    }
  });

  for (const source of ['media', 'setting'] as const) {
    test(`V4-07 RM-T1: with reduced motion (${source}) opening and swapping menus, the chooser and the Sections sheet start no animation or transition`, async ({ browser }) => {
      const context = await browser.newContext({ ...contextOptions(1440), reducedMotion: source === 'media' ? 'reduce' : 'no-preference' });
      await context.addInitScript((setting) => {
        try {
          localStorage.setItem('ma:preferences:v1', JSON.stringify({ theme: 'light', textSize: 100, highContrast: false, reducedMotion: setting }));
          localStorage.setItem('ma:airport:v1', JSON.stringify({ airport: 'kul' }));
        } catch {
          // Storage can be unavailable.
        }
      }, source === 'setting');
      const page = await context.newPage();
      await page.goto('/en/help');
      await hydrated(menuButton(page, 'flights'));
      const running = () => page.evaluate(() => document.getAnimations().filter((animation) => animation.playState === 'running' || animation.pending).map((animation) => `${animation.constructor.name} ${(animation as CSSTransition).transitionProperty ?? ''} ${(animation.effect?.getComputedTiming().duration ?? '')}`));
      await menuButton(page, 'flights').click();
      expect(await running(), 'open a menu').toEqual([]);
      await menuButton(page, 'guides').click();
      expect(await running(), 'swap menus').toEqual([]);
      await page.keyboard.press('Escape');
      const airport = header(page).locator('[data-airport-switcher="header"]');
      await airport.click();
      await expect(page.locator('[data-sections-panel]').filter({ visible: true })).toBeVisible();
      expect(await running(), 'the Sections sheet').toEqual([]);
      await page.locator('[data-sections-panel]').filter({ visible: true }).getByRole('link', { name: /Change airport/ }).click();
      await expect(page.getByRole('dialog').last()).toBeVisible();
      expect(await running(), 'the chooser').toEqual([]);
      await context.close();
    });
  }

  test('V4-09 AX-T7: the phone Menu\'s "Close menu" is a 44 x 44 target', async ({ browser }) => {
    for (const lang of LANGS) {
      const { context, dialog } = await openSheet(browser, lang);
      const close = dialog.getByRole('button', { name: lang === 'en' ? 'Close menu' : /Tutup/ }).first();
      const box = (await close.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      await context.close();
    }
  });

  test('V5-05: in the footer a separator never starts a line ("Penang ·", not "· Kota Kinabalu")', async ({ browser }) => {
    for (const lang of LANGS) {
      const { context, page } = await newPage(browser, 1440);
      await page.goto(localised('/help', lang));
      const starts = await page.locator('[data-site-footer] [data-separator]').evaluateAll((separators) =>
        separators.filter((separator) => {
          const before = separator.previousElementSibling;
          return before ? Math.abs(before.getBoundingClientRect().top - separator.getBoundingClientRect().top) > 4 : true;
        }).length,
      );
      expect(starts).toBe(0);
      await context.close();
    }
  });

  test('V3-09 HO-T1: an unknown flight id answers 404 with the concept banner and the trademark credit', async ({ request }) => {
    for (const lang of LANGS) {
      const response = await request.get(`/${lang}/kul/flights/zz9999-20261118-d`);
      expect(response.status()).toBe(404);
      const html = await response.text();
      expect(html).toContain('data-concept-banner=""');
      expect(html).toContain(`href="/${lang}/about-this-prototype"`);
      expect(html).toContain('data-legal=""');
      expect(html.length).toBeLessThan(30_000);
    }
  });

  test('V5-03: a whole flight number not on the boards is answered first; flights are grouped by direction', async ({ browser }) => {
    const { context, page } = await newPage(browser, 1440);
    await page.goto('/en/search?q=MH%201');
    const main = page.getByRole('main');
    await expect(main.locator('[data-flight-not-found]')).toContainText('No flight MH 1 on today’s demonstration boards.', { timeout: 15_000 });
    const flights = main.locator('#search-flights').locator('..');
    if ((await flights.count()) > 0) {
      await expect(main.locator('[data-flight-not-found]')).toContainText('Similar numbers:');
      const headings = await main.locator('[data-flight-direction] > h3').allInnerTexts();
      expect(headings.length).toBeGreaterThan(0);
      for (const heading of headings) expect(['Departures', 'Arrivals']).toContain(heading.trim());
    }
    await page.goto('/en/search?q=MH%209999');
    await expect(main.locator('[data-flight-not-found]')).toContainText('No flight MH 9999', { timeout: 15_000 });
    await expect(main.locator('[data-flight-not-found] a[href="/en/flights"]')).toBeVisible();
    await context.close();
  });
});
