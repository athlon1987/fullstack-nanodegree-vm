import { expect, test, type Page } from '@playwright/test';
import { layoutShift, ownClientAddress, preferences, runningAnimations, watchLayoutShift } from './support/round14-b';

/**
 * Round 14, the shops directory and the lounges page (docs/design/round14-spec.md sections 6 and 7.4,
 * acceptance tests 10.5): equal 3:2 logo tiles, A to Z groups under a sticky jump bar, the filters,
 * the floor-plan and outlet links, and the directory's motion (`RouteMotion features="layout"`).
 *
 * Steps B5 and B6 (docs/qa/fixes/round14-b.md): S-T1 to S-T7, S-T9 to S-T11, and the motion checks
 * (glide or crossfade, M-T9 and M-T12 for the directory, plays once after `<Activity>`).
 */

/** Noon at KLIA: most places with daily hours are open, a few are closed (the status lines). */
const NOON = new Date('2026-12-07T12:00:00+08:00');

test.beforeEach(async ({ page }, testInfo) => {
  test.setTimeout(150_000);
  await ownClientAddress(page, testInfo, 215);
  await page.clock.setFixedTime(NOON);
});

/** Open the directory and wait for it to hydrate: the status lines read the clock then ("Open · until 23:00"). */
async function openDirectory(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('main [data-outlet-tile]').first()).toBeVisible({ timeout: 30_000 });
  await expect.poll(() => page.locator('main [data-tile-status="hours"]').count(), { timeout: 15_000 }).toBe(0);
}

const tiles = (page: Page) => page.locator('main [data-outlet-tile]');

/** KLIA tiles that show a brand's mark (polish F1; logos.test.ts prints how many entries fit the tile). */
const MARKED_TILES = 62;

/**
 * Choose an option of a segmented control: its radio is visually hidden inside the label, so the
 * label is what a reader clicks.
 */
async function choose(page: Page, name: RegExp) {
  await page.getByRole('main').getByRole('radio', { name }).locator('xpath=..').click();
  await expect(page.getByRole('main').getByRole('radio', { name })).toBeChecked();
}

/**
 * Elements of the directory in the window with an opacity below 1, leaving out what is meant to be
 * so: a one-ink mark's colour image (shown on hover) and, with motion allowed, blocks the reveal still
 * holds below the fold.
 */
function hiddenInView(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('main [data-directory-groups], main [data-directory-groups] *')]
      .filter((element) => {
        if (element.closest('[data-logo-plate] img')) return false;
        const box = element.getBoundingClientRect();
        if (box.bottom <= 0 || box.top >= window.innerHeight || box.width === 0) return false;
        return Number(getComputedStyle(element).opacity) < 1;
      })
      .map((element) => element.getAttribute('data-outlet-tile') ?? element.tagName),
  );
}
const countLine = (page: Page) => page.locator('main [data-directory-count]');

/** Every tile's box, name, plate and its three lines (category, location, status) as the geometry checks see them. */
function tileFacts(page: Page) {
  return tiles(page).evaluateAll((elements) =>
    elements.map((element) => {
      const box = element.getBoundingClientRect();
      const status = element.querySelector<HTMLElement>('[data-tile-status]')!;
      const text = status.querySelector<HTMLElement>('span:last-child')!;
      const line = Number.parseFloat(getComputedStyle(text).lineHeight);
      /** A reserved line slot (polish F1): its text, the lines it takes, the lines it reserves, and whether anything is cut. */
      const slot = (selector: string) => {
        const el = element.querySelector<HTMLElement>(selector)!;
        const style = getComputedStyle(el);
        const lh = Number.parseFloat(style.lineHeight);
        // Lines of text: the distinct tops of the text nodes' line boxes (elements' own boxes left out).
        const tops: number[] = [];
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const rect of range.getClientRects()) if (rect.width > 0 && !tops.some((top) => Math.abs(top - rect.top) < lh / 2)) tops.push(rect.top);
        }
        const used = tops.length;
        return {
          text: (el.textContent ?? '').trim(),
          lines: used,
          reserved: Math.round(Number.parseFloat(style.minHeight) / lh),
          // Taller than its reservation (it would make this tile taller than others), or cut.
          over: el.getBoundingClientRect().height > Number.parseFloat(style.minHeight) + 0.5,
          cut: el.scrollWidth > el.clientWidth + 0.5 || el.scrollHeight > el.clientHeight + 0.5 || style.textOverflow === 'ellipsis' || style.webkitLineClamp !== 'none',
        };
      };
      const plateEl = element.querySelector<HTMLElement>('[data-logo-plate]')!;
      const plateBox = plateEl.getBoundingClientRect();
      const wordmark = plateEl.querySelector<HTMLElement>('[data-wordmark]');
      const wordmarkStyle = wordmark ? getComputedStyle(wordmark) : null;
      // Text in the tile outside the plate: the name must not be repeated there (polish F1).
      const outside = [...element.querySelectorAll<HTMLElement>('p')].filter((p) => !plateEl.contains(p)).map((p) => (p.textContent ?? '').trim());
      // Where the lines sit (polish F1): the category's first line hangs from the plate, the
      // location's last line sits on the status line, whatever their lengths.
      const textBox = (el: Element) => {
        const rects: DOMRect[] = [];
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const range = document.createRange();
          range.selectNodeContents(node);
          rects.push(...[...range.getClientRects()].filter((rect) => rect.width > 0));
        }
        return { top: Math.min(...rects.map((rect) => rect.top)), bottom: Math.max(...rects.map((rect) => rect.bottom)) };
      };
      const underPlate = textBox(element.querySelector('[data-tile-category]')!).top - plateBox.bottom;
      const aboveStatus = status.getBoundingClientRect().top - textBox(element.querySelector('[data-tile-location]')!).bottom;
      return {
        id: element.getAttribute('data-outlet-tile') ?? '',
        group: element.closest('[data-directory-group]')?.getAttribute('data-directory-group') ?? '',
        name: element.getAttribute('data-tile-name') ?? '',
        width: box.width,
        height: box.height,
        x: Math.round(box.left),
        statusText: status.textContent ?? '',
        statusLines: Math.round(text.getBoundingClientRect().height / line),
        statusCut: text.scrollWidth > text.clientWidth + 0.5,
        plate: plateEl.getAttribute('data-logo-plate') ?? '',
        plateRatio: plateBox.width / plateBox.height,
        plateCut: plateEl.scrollHeight > plateEl.clientHeight + 0.5 || plateEl.scrollWidth > plateEl.clientWidth + 0.5,
        wordmark: wordmark
          ? {
              step: wordmark.getAttribute('data-wordmark') ?? '',
              size: Number.parseFloat(wordmarkStyle!.fontSize),
              lines: Math.round(wordmark.getBoundingClientRect().height / Number.parseFloat(wordmarkStyle!.lineHeight)),
              clamped: wordmarkStyle!.webkitLineClamp !== 'none' || wordmarkStyle!.textOverflow === 'ellipsis',
              plateShare: Number.parseFloat(wordmarkStyle!.fontSize) / plateBox.width,
            }
          : null,
        category: slot('[data-tile-category]'),
        location: slot('[data-tile-location]'),
        outside,
        underPlate,
        aboveStatus,
      };
    }),
  );
}

const spread = (values: number[]) => Math.max(...values) - Math.min(...values);

test.describe('S-T1, S-T10: every tile the same size; every status line one line', () => {
  test.skip(({ isMobile }) => isMobile, 'sizes are set per test; the desktop project covers them');

  for (const width of [320, 390, 1440]) {
    test(`equal tiles across the whole directory and one-line status lines at ${width} px, en and ms`, async ({ page }) => {
      await preferences(page);
      await page.setViewportSize({ width, height: 900 });
      for (const path of ['/en/kul/shop-dine', '/ms/kul/shop-dine']) {
        await openDirectory(page, path);
        const facts = await tileFacts(page);
        expect(facts.length, path).toBe(214);
        expect(spread(facts.map((fact) => fact.width)), `${path} at ${width}: tile widths`).toBeLessThanOrEqual(1);
        expect(spread(facts.map((fact) => fact.height)), `${path} at ${width}: tile heights`).toBeLessThanOrEqual(1);
        const wrapped = facts.filter((fact) => fact.statusLines !== 1 || fact.statusCut).map((fact) => `${fact.name}: ${fact.statusText}`);
        expect(wrapped, `${path} at ${width}: status lines that wrap or are cut`).toEqual([]);
        // Polish F1: the category and the location fit their reserved lines and are never cut.
        for (const key of ['category', 'location'] as const) {
          const bad = facts.filter((fact) => fact[key].over || fact[key].cut || fact[key].lines > fact[key].reserved).map((fact) => `${fact.name}: "${fact[key].text}" ${fact[key].lines}/${fact[key].reserved}`);
          expect(bad, `${path} at ${width}: ${key} lines past their reservation or cut`).toEqual([]);
        }
        // One anatomy: the category starts the same distance under every plate, and the location
        // ends the same distance above every status line (a tile's spare lines fall between them).
        expect(spread(facts.map((fact) => fact.underPlate)), `${path} at ${width}: category under the plate`).toBeLessThanOrEqual(1);
        expect(spread(facts.map((fact) => fact.aboveStatus)), `${path} at ${width}: location above the status`).toBeLessThanOrEqual(1);
        // The plate carries the name; no line under it repeats it.
        expect(facts.filter((fact) => fact.outside.includes(fact.name)).map((fact) => fact.name), `${path} at ${width}: names repeated under the plate`).toEqual([]);
        // The wordmark: one size for every name (a share of the plate), one step down for very long
        // names only, at most three lines, never clamped; no plate taller than 3:2 or clipping.
        const marks = facts.flatMap((fact) => (fact.wordmark ? [{ name: fact.name, ...fact.wordmark }] : []));
        expect(new Set(marks.filter((mark) => mark.step === 'base').map((mark) => mark.size.toFixed(1))).size, `${path} at ${width}: base wordmark sizes`).toBe(1);
        expect(marks.filter((mark) => mark.step === 'small').length, `${path} at ${width}: small wordmarks`).toBeLessThanOrEqual(4);
        expect(marks.filter((mark) => mark.lines > 3 || mark.clamped).map((mark) => `${mark.name}: ${mark.lines}`), `${path} at ${width}: wordmarks over three lines or clamped`).toEqual([]);
        expect(facts.filter((fact) => fact.plateCut || Math.abs(fact.plateRatio - 1.5) > 0.02).map((fact) => fact.name), `${path} at ${width}: plates cut or not 3:2`).toEqual([]);
        // Phones: two columns (spec 6.2: 2 at 320 to 480 px).
        if (width < 480) expect(new Set(facts.map((fact) => fact.x)).size, `${path} at ${width}: columns`).toBe(2);
      }
    });
  }

  test('at the 125 % text setting tiles are equal within each letter group', async ({ page }) => {
    await preferences(page, { textSize: 125 });
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await openDirectory(page, '/ms/kul/shop-dine');
      const facts = await tileFacts(page);
      const groups = Map.groupBy(facts, (fact) => fact.group);
      for (const [group, members] of groups) {
        expect(spread(members.map((fact) => fact.height)), `group ${group} at ${width}`).toBeLessThanOrEqual(1);
        expect(spread(members.map((fact) => fact.width)), `group ${group} at ${width}`).toBeLessThanOrEqual(1);
      }
    }
  });

  test('?sort=suggested opens in A to Z order with no dropped-filter note; a saved terminal changes no tile', async ({ page }) => {
    await preferences(page);
    // The visitor chose KLIA Terminal 2 in the header (the airport switcher's store).
    await page.addInitScript(() => localStorage.setItem('ma:airport:v1', JSON.stringify({ airport: 'kul', terminal: 'T2' })));
    const html = await (await page.request.get('/en/kul/shop-dine?sort=suggested')).text();
    const staticTiles = html.match(/data-outlet-tile="/g)?.length ?? 0;
    await openDirectory(page, '/en/kul/shop-dine?sort=suggested');
    const main = page.getByRole('main');
    await expect(main.getByRole('combobox', { name: 'Sort by' })).toHaveValue('name');
    await expect(main.locator('[data-dropped-filters]')).toHaveCount(0);
    await expect(main.getByRole('heading', { level: 3, name: /^A\b/ })).toBeVisible();
    // The hydrated directory lists what the static HTML listed: both terminals, until the reader chooses.
    expect(staticTiles).toBe(214);
    await expect(tiles(page)).toHaveCount(214);
    await expect(main.getByRole('radio', { name: /Both/ })).toBeChecked();
    // Offered, never applied: "Yours" under T2.
    await expect(main.getByRole('radio', { name: /Terminal 2\s*Yours/ })).not.toBeChecked();
  });
});

test.describe('S-T2: A to Z groups and the jump bar', () => {
  for (const lang of ['en', 'ms'] as const) {
    test(`groups in A to Z order, a link per letter with places, focus lands under the sticky bars (${lang})`, async ({ page }) => {
      await preferences(page);
      await openDirectory(page, `/${lang}/kul/shop-dine`);
      const main = page.getByRole('main');
      const order = await main.locator('[data-directory-group]').evaluateAll((groups) => groups.map((group) => group.getAttribute('data-directory-group') ?? ''));
      const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '#'];
      expect(order).toEqual(letters.filter((letter) => order.includes(letter)));
      expect(order.at(-1)).toBe('#');
      // Inside a group: alphabetical in the page language.
      const names = await main.locator('[data-directory-group="B"] [data-outlet-tile]').evaluateAll((tiles) => tiles.map((tile) => tile.getAttribute('data-tile-name') ?? ''));
      expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, lang, { sensitivity: 'base', numeric: true })));

      const bar = main.getByRole('navigation', { name: lang === 'en' ? 'Jump to letter' : 'Lompat ke huruf' });
      await expect(bar.getByRole('link')).toHaveCount(order.length);
      // Letters without places: shown, not focusable, hidden from assistive technology.
      await expect(bar.locator('li[aria-hidden="true"]')).toHaveCount(27 - order.length);
      await expect(bar.locator('li[aria-hidden="true"] a')).toHaveCount(0);
      // No region landmark per letter: the directory is the one region.
      await expect(main.locator('[data-directory-groups]').getByRole('region')).toHaveCount(0);
      await expect(main.locator('[data-directory-groups] h3')).toHaveCount(order.length);

      for (const letter of ['M', '#']) {
        await bar.getByRole('link', { name: letter, exact: true }).click();
        const id = letter === '#' ? 'az-hash' : `az-${letter.toLowerCase()}`;
        await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe(id);
        await page.waitForTimeout(300);
        const geometry = await page.evaluate((target) => {
          const heading = document.getElementById(target)!.getBoundingClientRect();
          const barBox = document.querySelector('[data-az-bar]')!.getBoundingClientRect();
          const header = document.querySelector('[data-site-header]')?.getBoundingClientRect();
          return { top: heading.top, bottom: heading.bottom, barBottom: barBox.bottom, headerBottom: header ? Math.max(0, header.bottom) : 0, viewport: window.innerHeight };
        }, id);
        expect(geometry.top, `${letter}: under the jump bar`).toBeGreaterThanOrEqual(geometry.barBottom - 0.5);
        expect(geometry.top, `${letter}: under the header`).toBeGreaterThanOrEqual(geometry.headerBottom - 0.5);
        expect(geometry.bottom, `${letter}: in view`).toBeLessThanOrEqual(geometry.viewport);
      }
    });
  }
});

test.describe('S-T3: marks, typographic plates and the tiles’ link names', () => {
  test('a place whose brand has a mark that fits shows it; every other place its name in type', async ({ page }) => {
    await openDirectory(page, '/en/kul/shop-dine');
    const facts = await tileFacts(page);
    // Every brand mark that fits the tile (polish F1: 33 brands built, from SVG originals or Commons'
    // PNG renders). The Coffee Bean & Tea Leaf (not built: 20:1), Charles & Keith (14:1) and Ralph
    // Lauren (13.6:1) are too wide for the tile and keep the typographic plate.
    const branded =
      /^(burger king|mcdonald|mccaf|kfc|subway|dunkin|krispy kreme|jollibee|hard rock cafe|starbucks|illy|%? ?arabica|zus coffee|tealive|kopi kenangan|7-?eleven|family ?mart|wh ?smith|heinemann|sony|hugo boss|boss|bvlgari|bulgari|coach|michael kors|tory burch|bath & body ?works?|victoria.s secret|dior|lanc[oô]me|furla|giordano|charlotte tilbury)/i;
    const marked = facts.filter((fact) => fact.plate === 'mark');
    expect(marked.map((fact) => fact.name).filter((name) => !branded.test(name)), 'marks on places of other brands').toEqual([]);
    expect(facts.filter((fact) => branded.test(fact.name) && fact.plate !== 'mark').map((fact) => fact.name), 'branded places without their mark').toEqual([]);
    expect(marked.length).toBe(MARKED_TILES);
    console.log(`S-T3: ${marked.length} of ${facts.length} tiles show a mark`);
    // Every plate image is decorative; one-ink marks are masks of the same file, colour marks images.
    const plates = await page.locator('main [data-logo-plate="mark"]').evaluateAll((elements) =>
      elements.map((plate) => ({
        imgs: [...plate.querySelectorAll('img')].map((img) => ({ alt: img.getAttribute('alt'), src: new URL(img.src).pathname })),
        ink: plate.querySelector('.logo-ink') !== null,
      })),
    );
    for (const plate of plates) {
      for (const img of plate.imgs) {
        expect(img.alt).toBe('');
        expect(img.src).toMatch(/^\/_next\/static\/media\/.+\.(svg|png)$/);
      }
      expect(plate.ink || plate.imgs.length > 0).toBe(true);
    }
    expect(plates.filter((plate) => plate.ink).length, 'one-ink marks (KFC, Subway)').toBeGreaterThan(0);
    // Typographic plates are hidden from assistive technology (the name below is the real text).
    await expect(page.locator('main [data-logo-plate="type"] > span[aria-hidden="true"]').first()).toBeAttached();
    // Link names: "{name}, {category}, {terminal}", and ", show on floor plan" for a listing place.
    const names = await page
      .locator('main [data-tile-link]')
      .evaluateAll((links) => links.map((link) => ({ text: link.getAttribute('aria-label') ?? '', visible: link.closest('[data-outlet-tile]')?.getAttribute('data-tile-name') ?? '', href: link.getAttribute('href') ?? '' })));
    for (const link of names) {
      // The name the plate shows starts the link's name (WCAG 2.5.3); a listing lot code is said after a
      // comma, as the plate shows it under the name ("Hard Rock Cafe, SAT-M-A16"), not in brackets.
      const spoken = link.visible.replace(/\s*\(([A-Z0-9]+(?:-[A-Za-z0-9]+)+)\)$/, ', $1');
      expect(link.text.startsWith(`${spoken}, `), link.text).toBe(true);
      expect(link.text, link.href).toMatch(/^.+, .+, (Terminal 1|Terminal 2)(, show on floor plan)?$/);
      expect(link.text.endsWith(', show on floor plan'), link.text).toBe(link.href.includes('/map?'));
    }
    await expect(page.getByRole('main').getByRole('link', { name: /^Starbucks, Cafes, Terminal 1, show on floor plan$/ }).first()).toBeVisible();
  });
});

test.describe('S-T4: filters change the count, write the URL and survive a reload', () => {
  test.skip(({ isMobile }) => isMobile, 'the rail; phones use the sheet (S-T6)');

  test('kind, terminal, category, side of security, open now, halal and search', async ({ page }) => {
    await preferences(page);
    /** Record what the count region says, from now on (after each load). */
    const listen = () =>
      page.evaluate(() => {
        const w = window as unknown as { __said: string[] };
        w.__said = [];
        const region = document.querySelector('main [data-outlet-directory] p[role="status"]')!;
        new MutationObserver(() => w.__said.push(region.textContent ?? '')).observe(region, { subtree: true, childList: true, characterData: true });
      });
    await openDirectory(page, '/en/kul/shop-dine');
    await listen();
    const main = page.getByRole('main');
    const steps: { name: string; act: () => Promise<unknown>; url: RegExp; check: () => Promise<unknown> }[] = [
      // First, while the whole directory is listed: at noon a few places with daily hours are closed.
      { name: 'open now', act: () => main.getByRole('switch', { name: 'Open now' }).click(), url: /open=1/, check: () => expect(main.getByRole('switch', { name: 'Open now' })).toBeChecked() },
      { name: 'kind', act: () => choose(page, /^Shops/), url: /kind=shop/, check: () => expect(main.getByRole('radio', { name: /^Shops/ })).toBeChecked() },
      { name: 'terminal', act: () => choose(page, /Terminal 1/), url: /t=T1/, check: () => expect(main.getByRole('radio', { name: /Terminal 1/ })).toBeChecked() },
      { name: 'category', act: () => main.getByRole('checkbox', { name: /^Fashion, accessories and apparel/ }).check(), url: /cat=fashion/, check: () => expect(main.getByRole('checkbox', { name: /^Fashion, accessories/ })).toBeChecked() },
      { name: 'security', act: () => main.getByRole('button', { name: /^After security/ }).click(), url: /area=airside/, check: () => expect(main.getByRole('button', { name: /^After security/ })).toHaveAttribute('aria-pressed', 'true') },
    ];
    for (const step of steps) {
      const before = await countLine(page).textContent();
      const said = 0;
      await step.act();
      await expect(page, step.name).toHaveURL(step.url);
      await expect(countLine(page), step.name).not.toHaveText(before ?? '');
      const after = await countLine(page).textContent();
      // Announced once, half a second after the change, with the count line's words.
      await page.waitForTimeout(900);
      const announcements = await page.evaluate((from) => (window as unknown as { __said: string[] }).__said.slice(from), said);
      expect(announcements, step.name).toEqual([after]);
      await page.reload();
      await expect.poll(() => page.locator('main [data-tile-status="hours"]').count()).toBe(0);
      await expect(countLine(page), `${step.name} after a reload`).toHaveText(after ?? '');
      await step.check();
      // Nothing is announced on load: only the reader's own changes are.
      await page.waitForTimeout(700);
      expect(await page.locator('main [data-outlet-directory] p[role="status"]').textContent(), `${step.name}: silent after a reload`).toBe('');
      await listen();
    }
    expect(await countLine(page).textContent()).toMatch(/^\d+ of 214 places$/);

    // Halal (one certified place) and search, from a clean directory.
    await page.goto('/en/kul/shop-dine');
    await main.getByRole('switch', { name: 'Halal certified' }).click();
    await expect(page).toHaveURL(/halal=1/);
    await expect(countLine(page)).toHaveText('1 of 214 places');
    await expect(main.getByRole('link', { name: /^PAUL Le Cafe,/ })).toBeVisible();
    await page.reload();
    await expect(countLine(page)).toHaveText('1 of 214 places');
    await page.goto('/en/kul/shop-dine');
    await main.getByRole('searchbox', { name: 'Search shops, food and services' }).fill('coffee');
    await expect(page).toHaveURL(/q=coffee/);
    await expect(countLine(page)).toContainText(/of 214 places for “coffee”/);
    const text = await countLine(page).textContent();
    await page.reload();
    await expect(countLine(page)).toHaveText(text ?? '');
    await expect(main.getByRole('searchbox', { name: 'Search shops, food and services' })).toHaveValue('coffee');
  });
});

test.describe('S-T5: where a tile leads', () => {
  test('a curated outlet opens its page; a listing place opens the floor plan with its details card', async ({ page }) => {
    await openDirectory(page, '/en/kul/shop-dine');
    const main = page.getByRole('main');
    await main.getByRole('link', { name: /^Charlotte Tilbury,/ }).click();
    await expect(page).toHaveURL(/\/en\/kul\/shop-dine\/charlotte-tilbury/, { timeout: 30_000 });
    await expect(page.getByRole('main').getByRole('heading', { level: 1, name: 'Charlotte Tilbury' })).toBeVisible();
    await page.goBack();
    const starbucks = page.getByRole('main').getByRole('link', { name: /^Starbucks, Cafes, Terminal 1, show on floor plan$/ }).first();
    const href = await starbucks.getAttribute('href');
    expect(href).toMatch(/^\/en\/kul\/map\?t=T1&level=[A-Z0-9]+&poi=starbucks-/);
    await starbucks.click();
    await expect(page).toHaveURL(/\/en\/kul\/map\?/, { timeout: 30_000 });
    await expect(page.getByRole('main').getByRole('region', { name: /^Starbucks/ })).toBeVisible({ timeout: 20_000 });
  });
});

test.describe('S-T6: phones', () => {
  test('two columns at 360 and 390, the filter sheet closes with Escape, nothing scrolls sideways at 320', async ({ page }) => {
    await preferences(page);
    for (const width of [360, 390]) {
      await page.setViewportSize({ width, height: 800 });
      await openDirectory(page, '/en/kul/shop-dine');
      const xs = await tiles(page).evaluateAll((elements) => elements.slice(0, 8).map((element) => Math.round(element.getBoundingClientRect().left)));
      expect(new Set(xs).size, `columns at ${width}`).toBe(2);
      const open = page.getByRole('main').getByRole('button', { name: /^Filters/ });
      await open.click();
      const sheet = page.getByRole('dialog', { name: 'Filters' });
      await expect(sheet).toBeVisible();
      await sheet.getByRole('checkbox', { name: /^Cafes/ }).check();
      await expect(page).toHaveURL(/cat=cafes/);
      await page.keyboard.press('Escape');
      await expect(sheet).toBeHidden();
      await expect(open).toBeFocused();
      await expect(open).toHaveText(/Filters \(1\)/);
    }
    await page.setViewportSize({ width: 320, height: 800 });
    await openDirectory(page, '/ms/kul/shop-dine');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe('S-T7, S-T11: performance at 4x CPU', () => {
  test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'CPU throttling through CDP, measured once on the desktop project');

  test('filter changes with motion allowed: CLS at most 0.01 and INP at most 200 ms with all 114 T1 tiles; no long task while idle', async ({ page }) => {
    await preferences(page, { reducedMotion: false });
    await watchLayoutShift(page);
    await page.addInitScript(() => {
      const w = window as unknown as { __long: { at: number; duration: number }[]; __events: { duration: number; id: number }[] };
      w.__long = [];
      w.__events = [];
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) w.__long.push({ at: Math.round(entry.startTime), duration: Math.round(entry.duration) });
      }).observe({ type: 'longtask', buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { interactionId?: number })[]) if (entry.interactionId) w.__events.push({ duration: Math.round(entry.duration), id: entry.interactionId });
      }).observe({ type: 'event', durationThreshold: 16, buffered: true } as PerformanceObserverInit);
    });
    // The features chunk (Motion's layout code) arrives once the browser is idle: wait for it, so the
    // idle window below is the directory at rest.
    let features = false;
    page.on('response', async (response) => {
      if (/\/_next\/static\/chunks\/.+\.js$/.test(new URL(response.url()).pathname) && (await response.text().catch(() => '')).includes('layoutScroll')) features = true;
    });
    await openDirectory(page, '/en/kul/shop-dine?t=T1');
    await expect(tiles(page)).toHaveCount(114);
    await expect.poll(() => features, { timeout: 20_000 }).toBe(true);
    await page.waitForTimeout(1_500);
    const session = await page.context().newCDPSession(page);
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const now = () => page.evaluate(() => performance.now());
    const read = () => page.evaluate(() => {
      const w = window as unknown as { __long: { at: number; duration: number }[]; __events: { duration: number; id: number }[] };
      return { long: [...w.__long], events: [...w.__events] };
    });
    // Idle: nothing runs on its own (the clock is read by the minute, per tile).
    const idleFrom = await now();
    await page.waitForTimeout(4_000);
    const idleTo = await now();
    const main = page.getByRole('main');
    await choose(page, /^Dining/);
    await expect(page).toHaveURL(/kind=dine/);
    await page.waitForTimeout(1_200);
    await main.getByRole('checkbox', { name: /^Cafes/ }).check();
    await expect(page).toHaveURL(/cat=cafes/);
    await page.waitForTimeout(1_200);
    await choose(page, /^All/);
    await page.waitForTimeout(1_200);
    await main.getByRole('button', { name: /^Before security/ }).click();
    await page.waitForTimeout(1_200);
    const all = await read();
    await session.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const inp = new Map<number, number>();
    for (const event of all.events) inp.set(event.id, Math.max(inp.get(event.id) ?? 0, event.duration));
    const idleLong = all.long.filter((task) => task.at >= idleFrom && task.at < idleTo);
    const shift = await layoutShift(page);
    console.log('S-T7 interactions (ms):', JSON.stringify([...inp.values()]), 'CLS:', shift.total.toFixed(4), 'idle long tasks:', JSON.stringify(idleLong));
    test.info().annotations.push({ type: 'S-T7', description: JSON.stringify({ interactions: [...inp.values()], cls: shift.total, idleLong }) });
    expect(Math.max(0, ...inp.values()), 'INP').toBeLessThanOrEqual(200);
    expect(shift.total, JSON.stringify(shift.entries)).toBeLessThanOrEqual(0.01);
    expect(idleLong.filter((task) => task.duration > 50), 'long tasks while idle').toEqual([]);
  });
});

test.describe('S-T9: forced colours', () => {
  test.skip(({ isMobile }) => isMobile, 'emulated once on the desktop project');

  test('every one-ink mark stays visible: its pixels differ from the plate', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await openDirectory(page, '/en/kul/shop-dine');
    const inks = page.locator('main [data-logo-plate="mark"] .logo-ink');
    const count = await inks.count();
    expect(count).toBeGreaterThan(0);
    for (let index = 0; index < count; index += 1) {
      const ink = inks.nth(index);
      await ink.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      const colours = await ink.evaluate((element) => {
        const plate = element.closest('[data-logo-plate]')!;
        return { mark: getComputedStyle(element).backgroundColor, plate: getComputedStyle(plate).backgroundColor, adjust: getComputedStyle(element).forcedColorAdjust };
      });
      expect(colours.adjust).toBe('none');
      expect(colours.mark, 'the mark is drawn in a colour of its own').not.toBe(colours.plate);
      // And on screen: the plate's pixels are not all one colour.
      const shot = await ink.locator('xpath=ancestor::*[@data-logo-plate]').screenshot();
      const distinct = await page.evaluate(async (png) => {
        const image = new Image();
        image.src = `data:image/png;base64,${png}`;
        await image.decode();
        const canvas = new OffscreenCanvas(image.width, image.height);
        const context = canvas.getContext('2d')!;
        context.drawImage(image, 0, 0);
        const data = context.getImageData(0, 0, image.width, image.height).data;
        const seen = new Set<string>();
        for (let i = 0; i < data.length; i += 16) seen.add(`${data[i]},${data[i + 1]},${data[i + 2]}`);
        return seen.size;
      }, shot.toString('base64'));
      expect(distinct).toBeGreaterThan(2);
    }
  });
});

test.describe('Directory motion (B6, spec 7.4)', () => {
  test.skip(({ isMobile }) => isMobile, 'measured once on the desktop project');

  test('a small result glides; a large one crossfades; both end at rest with nothing hidden', async ({ page }) => {
    await preferences(page, { reducedMotion: false });
    await openDirectory(page, '/en/kul/shop-dine?q=coffee');
    await page.waitForTimeout(3_000);
    const small = await tiles(page).count();
    expect(small).toBeLessThanOrEqual(48);
    // Watch the tiles' list items for a frame-by-frame transform (Motion's layout glide).
    const glide = page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let moving = 0;
          const end = performance.now() + 600;
          const frame = () => {
            for (const item of document.querySelectorAll<HTMLElement>('main [data-directory-groups] li')) {
              const transform = getComputedStyle(item).transform;
              if (transform !== 'none' && !new DOMMatrix(transform).isIdentity) moving += 1;
            }
            if (performance.now() < end) requestAnimationFrame(frame);
            else resolve(moving);
          };
          requestAnimationFrame(frame);
        }),
    );
    await choose(page, /Terminal 1/);
    expect(await glide, 'tiles that stay glide to their new places').toBeGreaterThan(0);
    await page.waitForTimeout(1_000);
    expect(await runningAnimations(page, '[data-directory-groups]')).toBe(0);
    // A change of more than 48 tiles: no glide, the grid crossfades (one opacity animation on the groups).
    await page.goto('/en/kul/shop-dine');
    await expect.poll(() => page.locator('main [data-tile-status="hours"]').count()).toBe(0);
    await page.waitForTimeout(3_000);
    await choose(page, /^Shops/);
    const fades = await page.evaluate(() => document.querySelector('main [data-directory-groups]')!.getAnimations().length);
    expect(fades).toBe(1);
    await page.waitForTimeout(600);
    expect(await hiddenInView(page)).toEqual([]);
  });

  test('M-T12: with the features chunk blocked, a filter still updates the list and nothing stays hidden', async ({ page }) => {
    await preferences(page, { reducedMotion: false });
    // Block every script chunk the page's HTML does not name (the features chunk loads after hydration).
    const html = await (await page.request.get('/en/kul/shop-dine?q=coffee')).text();
    const initial = new Set(html.match(/\/_next\/static\/chunks\/[^"']+\.js/g) ?? []);
    const blocked: string[] = [];
    await page.route('**/_next/static/chunks/**', (route) => {
      const path = new URL(route.request().url()).pathname;
      if (initial.has(path)) return route.continue();
      blocked.push(path);
      return route.abort();
    });
    await openDirectory(page, '/en/kul/shop-dine?q=coffee');
    await page.waitForTimeout(3_000);
    expect(blocked.length, 'the features chunk was asked for, and blocked').toBeGreaterThan(0);
    const before = await tiles(page).count();
    await choose(page, /Terminal 2/);
    await expect.poll(() => tiles(page).count()).toBeLessThan(before);
    await page.waitForTimeout(500);
    expect(await hiddenInView(page)).toEqual([]);
  });

  test('M-T9: the layout features chunk is requested after DOMContentLoaded, on the directory', async ({ page }) => {
    await preferences(page, { reducedMotion: false });
    const html = await (await page.request.get('/en/kul/shop-dine')).text();
    const initial = [...new Set(html.match(/\/_next\/static\/chunks\/[^"']+\.js/g) ?? [])];
    // In the page's own timeline: when DOMContentLoaded fired and when each script chunk was requested.
    await page.addInitScript(() => {
      const w = window as unknown as { __dcl: number; __chunks: { name: string; start: number }[] };
      w.__chunks = [];
      document.addEventListener('DOMContentLoaded', () => (w.__dcl = performance.now()));
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) if (/\/_next\/static\/chunks\/.+\.js$/.test(new URL(entry.name).pathname)) w.__chunks.push({ name: new URL(entry.name).pathname, start: entry.startTime });
      }).observe({ type: 'resource', buffered: true });
    });
    await openDirectory(page, '/en/kul/shop-dine');
    await page.waitForTimeout(3_000);
    const timing = await page.evaluate(() => {
      const w = window as unknown as { __dcl: number; __chunks: { name: string; start: number }[] };
      return { dcl: w.__dcl, chunks: w.__chunks };
    });
    // The layout features (`domMax`): the late chunks with Motion's projection code in them.
    const late = timing.chunks.filter((chunk) => !initial.includes(chunk.name));
    const features: typeof late = [];
    for (const chunk of late) if ((await (await page.request.get(chunk.name)).text()).includes('layoutScroll')) features.push(chunk);
    expect(features.length, 'the features chunk was requested').toBeGreaterThan(0);
    for (const chunk of features) expect(chunk.start, chunk.name).toBeGreaterThan(timing.dcl);
    console.log('M-T9 features chunks (ms after DOMContentLoaded):', JSON.stringify(features.map((chunk) => [chunk.name, Math.round(chunk.start - timing.dcl)])));
  });

  test('plays once: back from a tile’s page, no tile or reveal is animating and none is hidden', async ({ page }) => {
    await preferences(page, { reducedMotion: false });
    await openDirectory(page, '/en/kul/shop-dine?q=coffee');
    await page.waitForTimeout(3_000);
    const main = page.getByRole('main');
    await choose(page, /Terminal 1/);
    await page.waitForTimeout(1_000);
    const ids = await tiles(page).evaluateAll((elements) => elements.map((element) => element.getAttribute('data-outlet-tile')));
    await main.getByRole('link', { name: /show on floor plan$/ }).first().click();
    await expect(page).toHaveURL(/\/map\?/, { timeout: 30_000 });
    await page.goBack();
    await expect(tiles(page).first()).toBeVisible();
    // Away from the tiles: a hovered tile's own lift is a CSS transition, not a replay.
    await page.mouse.move(1, 1);
    await page.waitForTimeout(400);
    expect(await tiles(page).evaluateAll((elements) => elements.map((element) => element.getAttribute('data-outlet-tile')))).toEqual(ids);
    expect(await runningAnimations(page, '[data-directory-groups]')).toBe(0);
    expect(await hiddenInView(page)).toEqual([]);
  });

  test('reduced motion: a filter change starts no animation', async ({ page }) => {
    await preferences(page, { reducedMotion: true });
    await openDirectory(page, '/en/kul/shop-dine?q=coffee');
    await page.waitForTimeout(3_000);
    await page.mouse.move(1, 1);
    await choose(page, /Terminal 1/);
    await page.mouse.move(1, 1);
    // Nothing in the directory animates or is moved by a transform, frame by frame.
    const moving = await page.evaluate(
      () =>
        new Promise<string[]>((resolve) => {
          const seen = new Set<string>();
          const end = performance.now() + 500;
          const frame = () => {
            for (const animation of document.getAnimations()) {
              const target = animation.effect instanceof KeyframeEffect ? animation.effect.target : null;
              // The site's reduced-motion rule turns every transition into 0.01 ms: instant, not motion.
              if (Number(animation.effect?.getTiming().duration ?? 0) < 1) continue;
              if (target instanceof Element && target.closest('main [data-directory-groups]')) seen.add(`animation ${target.tagName}`);
            }
            for (const item of document.querySelectorAll<HTMLElement>('main [data-directory-groups] li, main [data-directory-group]')) {
              const transform = getComputedStyle(item).transform;
              if (transform !== 'none' && !new DOMMatrix(transform).isIdentity) seen.add(`transform ${item.tagName}`);
            }
            if (performance.now() < end) requestAnimationFrame(frame);
            else resolve([...seen]);
          };
          requestAnimationFrame(frame);
        }),
    );
    expect(moving).toEqual([]);
  });
});

test.describe('Lounges: the tile’s plate on equal cards (spec 4.4 grid 7, 6.6)', () => {
  test('every lounge card in a grid is the same size, with "All details" below the grid', async ({ page }) => {
    await preferences(page);
    for (const path of ['/en/kul/lounges', '/ms/kul/lounges', '/en/pen/lounges']) {
      await page.goto(path);
      const main = page.getByRole('main');
      const grids = main.locator('ul:has(> li > [data-lounge-card])');
      const count = await grids.count();
      expect(count, path).toBeGreaterThan(0);
      for (let index = 0; index < count; index += 1) {
        const boxes = await grids.nth(index).locator('[data-lounge-card]').evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect()).map((box) => ({ width: box.width, height: box.height })));
        expect(spread(boxes.map((box) => box.height)), `${path} grid ${index}`).toBeLessThanOrEqual(1);
        expect(spread(boxes.map((box) => box.width)), `${path} grid ${index}`).toBeLessThanOrEqual(1);
      }
      await expect(main.locator('[data-lounge-card] [data-logo-plate="type"]').first()).toBeVisible();
      const details = main.locator('[data-lounge-details]').first();
      await details.locator(':scope > summary').click();
      await expect(details.locator(':scope > div p').first()).toBeVisible();
    }
  });
});

test.describe('Polish F2: a link with filters in it (round14.md open item 4)', () => {
  test('the static, unfiltered list is never shown: its place holds a note until the filtered list is in (en, ms)', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'checkVisibility and the layout-shift entries');
    await preferences(page);
    await watchLayoutShift(page);
    // What the page shows while it parses, and in every frame while the list is held: no tile of the
    // static list is ever visible (React reveals the list's segment with its own script, then the
    // directory filters it after hydration).
    await page.addInitScript(() => {
      const w = window as unknown as { __parsed: { marked: boolean; note: boolean; shownWhileHeld: boolean; held: boolean } };
      w.__parsed = { marked: false, note: false, shownWhileHeld: false, held: false };
      document.addEventListener('DOMContentLoaded', () => {
        const html = document.documentElement;
        const note = document.querySelector<HTMLElement>('main [data-directory-pending]');
        w.__parsed.marked = html.hasAttribute('data-directory-filtered');
        w.__parsed.note = note ? note.checkVisibility() : false;
        const sample = () => {
          if (!html.hasAttribute('data-directory-filtered')) return;
          w.__parsed.held = true;
          if ([...document.querySelectorAll('main [data-outlet-tile]')].some((tile) => tile.checkVisibility())) w.__parsed.shownWhileHeld = true;
          requestAnimationFrame(sample);
        };
        sample();
      });
    });
    for (const [lang, applying, count] of [
      ['en', 'Applying the filters in the link…', /^\d+ of 214 places$/],
      ['ms', 'Menggunakan penapis dalam pautan…', /^\d+ daripada 214 tempat$/],
    ] as const) {
      await page.goto(`/${lang}/kul/shop-dine?kind=dine`);
      await expect(page.locator('main [data-directory-pending]')).toHaveText(applying);
      // Then the filtered list, and the mark and the note are gone.
      await expect(page.locator('main [data-outlet-tile]').first()).toBeVisible({ timeout: 30_000 });
      await expect(page.locator('html')).not.toHaveAttribute('data-directory-filtered');
      const parsed = await page.evaluate(() => (window as unknown as { __parsed: unknown }).__parsed);
      expect(parsed, `${lang}: while the HTML parsed and the list was held`).toEqual({ marked: true, note: true, shownWhileHeld: false, held: true });
      await expect(page.locator('main [data-directory-pending]')).toBeHidden();
      await expect(countLine(page)).toHaveText(count);
      const shown = await tiles(page).count();
      expect(shown, lang).toBeLessThan(214);
      await page.waitForTimeout(1_000);
      const shift = await layoutShift(page);
      expect(shift.total, `${lang}: ${JSON.stringify(shift.entries)}`).toBeLessThanOrEqual(0.01);
    }
    // Without filters (or with a sort that keeps the A to Z list) nothing is held.
    for (const path of ['/en/kul/shop-dine', '/en/kul/shop-dine?sort=suggested']) {
      await page.goto(path);
      await expect(page.locator('main [data-outlet-tile]').first()).toBeVisible({ timeout: 30_000 });
      expect(await page.evaluate(() => (window as unknown as { __parsed: unknown }).__parsed), path).toEqual({ marked: false, note: false, shownWhileHeld: false, held: false });
    }
  });
});
