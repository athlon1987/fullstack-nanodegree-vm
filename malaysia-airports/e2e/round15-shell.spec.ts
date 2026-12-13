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
