import { expect, test, type Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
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
  // Round 15 (D-2): the directory opens on its first 24 tiles; these round-14 checks are about the
  // whole list, so they open the rest first ("Show all 214"). The first view is PG-T8's.
  const reveal = page.locator('main [data-reveal-button] button');
  if (await reveal.count()) {
    await reveal.click();
    await expect(page.locator('main [data-reveal-group]')).not.toHaveAttribute('hidden');
  }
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
 * Round 15 (spec 3.8 Shops and food block 3): Kind and Category stay on the face; Terminal, Area, Side of
 * security, Open now, Halal and Order are in the one Filters sheet at both widths (round 14: the rail on
 * desktops). `openFilters` opens it and returns it; `closeFilters` closes it with Escape. The sheet is
 * "Filters" in English and "Penapis" in Malay.
 */
const FILTERS_SHEET = /^(Filters|Penapis)$/;
async function openFilters(page: Page) {
  await page.locator('main [data-filters-button]').click();
  const sheet = page.getByRole('dialog', { name: FILTERS_SHEET });
  await expect(sheet).toBeVisible();
  return sheet;
}
async function closeFilters(page: Page) {
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: FILTERS_SHEET })).toBeHidden();
}
/** Choose a terminal in the sheet (its segmented control: the radio is inside the label). */
async function chooseTerminal(page: Page, name: RegExp) {
  const sheet = page.getByRole('dialog', { name: FILTERS_SHEET });
  await sheet.getByRole('radio', { name }).locator('xpath=..').click();
  await expect(sheet.getByRole('radio', { name })).toBeChecked();
}
/** Choose a category beside Kind: a chip from 64rem (desktop), the select below. */
async function chooseCategory(page: Page, key: string, label: string) {
  const chips = page.locator('main [data-category-chips]');
  if (await chips.isVisible()) await chips.locator('label', { hasText: new RegExp(`^${label}`) }).click();
  else await page.locator('main select[data-category-select]').selectOption(key);
  await expect(page).toHaveURL(new RegExp(`cat=${key}`));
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
        // "Below the fold" is below the reveal's line, the window less its bottom 12 % (reveal-engine
        // `REVEAL_AT`): a row whose top peeks 1 px into the window is held there by design (I4).
        if (box.bottom <= 0 || box.top >= window.innerHeight * 0.88 || box.width === 0) return false;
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
        statusKind: status.getAttribute('data-tile-status') ?? '',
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
        // Round 15 (BU-6h): a tile whose hours are not published leaves its status line empty (its
        // height is kept, so the tiles above stay equal); every other status is one line, never cut.
        expect(facts.filter((fact) => fact.statusText.trim() === '' && fact.statusKind !== 'none').map((fact) => fact.name), `${path}: empty status lines`).toEqual([]);
        const wrapped = facts.filter((fact) => fact.statusKind !== 'none' && (fact.statusLines !== 1 || fact.statusCut)).map((fact) => `${fact.name}: ${fact.statusText}`);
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
    await expect(main.locator('[data-dropped-filters]')).toHaveCount(0);
    await expect(main.getByRole('heading', { level: 3, name: /^A\b/ })).toBeVisible();
    // The hydrated directory lists what the static HTML listed: both terminals, until the reader chooses.
    expect(staticTiles).toBe(214);
    await expect(tiles(page)).toHaveCount(214);
    // Round 15: the order and the terminal are in Filters.
    const sheet = await openFilters(page);
    await expect(sheet.getByRole('combobox', { name: 'Order' })).toHaveValue('name');
    await expect(sheet.getByRole('radio', { name: /Both/ })).toBeChecked();
    // Offered, never applied: "Yours" under T2.
    await expect(sheet.getByRole('radio', { name: /Terminal 2\s*Yours/ })).not.toBeChecked();
    await closeFilters(page);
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
        // Polish X2: a one-ink mark's element (its mask is set once the tile comes near the window).
        ink: plate.querySelector('[data-logo-ink]') !== null,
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
      // comma, as the plate shows it under the name ("Hard Rock Cafe, SAT-M-A16"), not in brackets;
      // polish X2: so is the plate's other small line ("Starbucks, gates G and H, Cafes, ...").
      const spoken = link.visible.replace(/\s*\(([A-Z0-9]+(?:-[A-Za-z0-9]+)+)\)$/, ', $1');
      expect(link.text.startsWith(`${spoken}, `), link.text).toBe(true);
      expect(link.text, link.href).toMatch(/^.+, .+, (Terminal 1|Terminal 2)(, show on floor plan)?$/);
      expect(link.text.endsWith(', show on floor plan'), link.text).toBe(link.href.includes('/map?'));
    }
    await expect(page.getByRole('main').getByRole('link', { name: /^Starbucks, gates G and H, Cafes, Terminal 1, show on floor plan$/ })).toBeVisible();
  });
});

test.describe('S-T4: filters change the count, write the URL and survive a reload', () => {
  test.skip(({ isMobile }) => isMobile, 'measured once on the desktop project; phones use the same sheet (S-T6)');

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
    /** Run `act` inside the Filters sheet and close it again. */
    const inSheet = async (act: (sheet: ReturnType<Page['getByRole']>) => Promise<unknown>) => {
      const sheet = await openFilters(page);
      await act(sheet);
      await closeFilters(page);
    };
    const steps: { name: string; act: () => Promise<unknown>; url: RegExp; check: () => Promise<unknown> }[] = [
      // First, while the whole directory is listed: at noon a few places with daily hours are closed.
      { name: 'open now', act: () => inSheet((sheet) => sheet.getByRole('switch', { name: 'Open now' }).click()), url: /open=1/, check: () => inSheet((sheet) => expect(sheet.getByRole('switch', { name: 'Open now' })).toBeChecked()) },
      { name: 'kind', act: () => choose(page, /^Shops/), url: /kind=shop/, check: () => expect(main.getByRole('radio', { name: /^Shops/ })).toBeChecked() },
      { name: 'terminal', act: () => inSheet(() => chooseTerminal(page, /Terminal 1/)), url: /t=T1/, check: () => inSheet((sheet) => expect(sheet.getByRole('radio', { name: /Terminal 1/ })).toBeChecked()) },
      { name: 'category', act: () => chooseCategory(page, 'fashion', 'Fashion, accessories and apparel'), url: /cat=fashion/, check: () => expect(main.locator('[data-category-chips] input[value^="fashion"]')).toBeChecked() },
      { name: 'security', act: () => inSheet((sheet) => sheet.getByRole('button', { name: /^After security/ }).click()), url: /area=airside/, check: () => inSheet((sheet) => expect(sheet.getByRole('button', { name: /^After security/ })).toHaveAttribute('aria-pressed', 'true')) },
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
    await inSheet((sheet) => sheet.getByRole('switch', { name: 'Halal certified' }).click());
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
    // Polish X2: a name listed more than once says where it is, after the name.
    const starbucks = page.getByRole('main').getByRole('link', { name: /^Starbucks, gates G and H, Cafes, Terminal 1, show on floor plan$/ });
    const href = await starbucks.getAttribute('href');
    expect(href).toMatch(/^\/en\/kul\/map\?t=T1&level=[A-Z0-9]+&poi=starbucks-/);
    await starbucks.click();
    await expect(page).toHaveURL(/\/en\/kul\/map\?/, { timeout: 30_000 });
    await expect(page.getByRole('main').getByRole('region', { name: /^Starbucks/ })).toBeVisible({ timeout: 20_000 });
  });
});

test.describe('S-T6: phones', () => {
  // Round 15 (spec 3.8 block 3), intended change: Category is one select beside Kind on phones (round 14:
  // checkboxes in the sheet); the Filters sheet holds the rest. Its count names what it holds.
  test('two columns at 360 and 390, the filter sheet closes with Escape, nothing scrolls sideways at 320', async ({ page }) => {
    await preferences(page);
    for (const width of [360, 390]) {
      await page.setViewportSize({ width, height: 800 });
      await openDirectory(page, '/en/kul/shop-dine');
      const xs = await tiles(page).evaluateAll((elements) => elements.slice(0, 8).map((element) => Math.round(element.getBoundingClientRect().left)));
      expect(new Set(xs).size, `columns at ${width}`).toBe(2);
      await page.locator('main select[data-category-select]').selectOption('cafes');
      await expect(page).toHaveURL(/cat=cafes/);
      const open = page.getByRole('main').getByRole('button', { name: /^Filters/ });
      await open.click();
      const sheet = page.getByRole('dialog', { name: 'Filters' });
      await expect(sheet).toBeVisible();
      await sheet.getByRole('button', { name: /^After security/ }).click();
      await expect(page).toHaveURL(/area=airside/);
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
    // Polish X2: with 114 tiles no change can glide, so Motion's layout code is not fetched (it was,
    // on every visit, once the browser was idle); the idle window below is the directory at rest.
    let features = false;
    page.on('response', async (response) => {
      if (/\/_next\/static\/chunks\/.+\.js$/.test(new URL(response.url()).pathname) && (await response.text().catch(() => '')).includes('layoutScroll')) features = true;
    });
    await openDirectory(page, '/en/kul/shop-dine?t=T1');
    await expect(tiles(page)).toHaveCount(114);
    await page.waitForTimeout(3_000);
    expect(features, 'no layout features for a result too large to glide').toBe(false);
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
    await choose(page, /^Dining/);
    await expect(page).toHaveURL(/kind=dine/);
    await page.waitForTimeout(1_200);
    // Round 15: Category is a chip beside Kind; the side of security is in Filters (the sheet).
    await chooseCategory(page, 'cafes', 'Cafes');
    await page.waitForTimeout(1_200);
    // Kind's "All 114", not Category's "All categories 114" chip beside it (round 15).
    await choose(page, /^All(?! categories)/);
    await page.waitForTimeout(1_200);
    const sheet = await openFilters(page);
    await sheet.getByRole('button', { name: /^Before security/ }).click();
    await page.waitForTimeout(1_200);
    await closeFilters(page);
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
    // Polish X2: a one-ink mark's mask is set once its tile comes near the window (`LazyInk`).
    const inks = page.locator('main [data-logo-plate="mark"] [data-logo-ink]');
    const count = await inks.count();
    expect(count).toBeGreaterThan(0);
    for (let index = 0; index < count; index += 1) {
      const ink = inks.nth(index);
      await ink.scrollIntoViewIfNeeded();
      await expect(ink).toHaveClass(/logo-ink/);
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
    // Round 15: the terminal is in Filters; open the sheet first, so the glide is measured from the choice.
    await openFilters(page);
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
    await chooseTerminal(page, /Terminal 1/);
    expect(await glide, 'tiles that stay glide to their new places').toBeGreaterThan(0);
    await closeFilters(page);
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
    await openFilters(page);
    await chooseTerminal(page, /Terminal 2/);
    await closeFilters(page);
    await expect.poll(() => tiles(page).count()).toBeLessThan(before);
    await page.waitForTimeout(500);
    expect(await hiddenInView(page)).toEqual([]);
  });

  test('M-T9: the layout features chunk is requested after DOMContentLoaded, on the directory, and only for a result small enough to glide', async ({ page }) => {
    await preferences(page, { reducedMotion: false });
    const html = await (await page.request.get('/en/kul/shop-dine')).text();
    const initial = [...new Set(html.match(/\/_next\/static\/chunks\/[^"']+\.js/g) ?? [])];
    // In the page's own timeline: when DOMContentLoaded fired and when each script chunk was requested.
    await page.addInitScript(() => {
      const w = window as unknown as { __dcl: number; __chunks: { name: string; start: number }[] };
      w.__chunks = [];
      // Polish X2: DOMContentLoaded from the navigation entry, in the resource entries' own timeline
      // (`page.clock` fakes `performance.now()` and empties `performance.getEntriesByType` in this
      // suite; an observer still receives the real entries).
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) w.__dcl = (entry as PerformanceNavigationTiming).domContentLoadedEventStart;
      }).observe({ type: 'navigation', buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) if (/\/_next\/static\/chunks\/.+\.js$/.test(new URL(entry.name).pathname)) w.__chunks.push({ name: new URL(entry.name).pathname, start: entry.startTime });
      }).observe({ type: 'resource', buffered: true });
    });
    // Polish X2: the whole directory (214 tiles) cannot glide: nothing of Motion's layout code is fetched.
    await openDirectory(page, '/en/kul/shop-dine');
    await page.waitForTimeout(3_000);
    const large = await page.evaluate(() => (window as unknown as { __chunks: { name: string }[] }).__chunks.map((chunk) => chunk.name));
    for (const name of large.filter((chunk) => !initial.includes(chunk))) expect((await (await page.request.get(name)).text()).includes('layoutScroll'), `${name} on the whole directory`).toBe(false);
    // A small result (20 places for "coffee") can glide: the glide and the features follow, after DOMContentLoaded.
    await openDirectory(page, '/en/kul/shop-dine?q=coffee');
    await page.waitForTimeout(3_000);
    const timing = await page.evaluate(() => {
      const w = window as unknown as { __dcl: number; __chunks: { name: string; start: number }[] };
      return { dcl: w.__dcl, chunks: w.__chunks };
    });
    expect(timing.dcl, 'DOMContentLoaded read from the navigation entry').toBeGreaterThan(0);
    // The layout features (`domMax`): the late chunks with Motion's projection code in them (polish
    // X2: `resolveTargetDelta`; `layoutScroll` is also in the glide's own chunk, Motion's components,
    // which is fetched once the result is read, possibly while the long document still parses).
    const late = timing.chunks.filter((chunk) => !initial.includes(chunk.name));
    const features: typeof late = [];
    for (const chunk of late) if ((await (await page.request.get(chunk.name)).text()).includes('resolveTargetDelta')) features.push(chunk);
    expect(features.length, 'the features chunk was requested').toBeGreaterThan(0);
    for (const chunk of features) expect(chunk.start, chunk.name).toBeGreaterThan(timing.dcl);
    console.log('M-T9 features chunks (ms after DOMContentLoaded):', JSON.stringify(features.map((chunk) => [chunk.name, Math.round(chunk.start - timing.dcl)])));
  });

  test('plays once: back from a tile’s page, no tile or reveal is animating and none is hidden', async ({ page }) => {
    await preferences(page, { reducedMotion: false });
    await openDirectory(page, '/en/kul/shop-dine?q=coffee');
    await page.waitForTimeout(3_000);
    const main = page.getByRole('main');
    await openFilters(page);
    await chooseTerminal(page, /Terminal 1/);
    await closeFilters(page);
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
    await openFilters(page);
    await chooseTerminal(page, /Terminal 1/);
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
  // Round 15 (spec 3.8 Lounges; PG-T12), intended change: the cards are tiles in groups by terminal and
  // side (`[data-lounge-tile]`), each with its own "Details" (round 14: "All details" below the grid).
  // Side by side (from 48rem) every tile of a grid is the same size; on a phone each is its own height.
  test('every lounge tile in a grid is the same size where tiles sit side by side, each with its own Details', async ({ page }, info) => {
    await preferences(page);
    for (const path of ['/en/kul/lounges', '/ms/kul/lounges', '/en/pen/lounges']) {
      await page.goto(path);
      const main = page.getByRole('main');
      const grids = main.locator('ul.lounge-grid');
      const count = await grids.count();
      expect(count, path).toBeGreaterThan(0);
      for (let index = 0; index < count; index += 1) {
        const boxes = await grids.nth(index).locator('[data-lounge-tile]').evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect()).map((box) => ({ width: box.width, height: box.height })));
        if (info.project.name !== 'phone') expect(spread(boxes.map((box) => box.height)), `${path} grid ${index}`).toBeLessThanOrEqual(1);
        expect(spread(boxes.map((box) => box.width)), `${path} grid ${index}`).toBeLessThanOrEqual(1);
      }
      await expect(main.locator('[data-lounge-tile] [data-logo-plate="type"]').first()).toBeVisible();
      const details = main.locator('[data-lounge-tile] details.lounge-more').first();
      await details.locator(':scope > summary').click();
      await expect(details.locator('p').first()).toBeVisible();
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

/* ------------------------------------------------------------------------------------------------
 * Polish X2 (docs/qa/fixes/round14-fix-directory.md): the directory without JavaScript, a `#az-m`
 * link, type sizes, the lounge plates, tiles that looked alike, the replay after Back, the filter
 * rails and the jump bar at the page's end.
 * ---------------------------------------------------------------------------------------------- */

/**
 * The longest run of screenshot rows, inside `[top, bottom)` (CSS px of the page), in which every
 * sampled pixel is one colour: a blank band of the page (M-T4).
 */
async function longestBlankBand(page: Page, png: Buffer, top: number, bottom: number): Promise<number> {
  return page.evaluate(
    async ({ data, from, to }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const scale = image.width / document.documentElement.clientWidth;
      const canvas = new OffscreenCanvas(image.width, image.height);
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      let run = 0;
      let longest = 0;
      for (let y = Math.max(0, Math.round(from * scale)); y < Math.min(image.height, Math.round(to * scale)); y += 1) {
        const row = context.getImageData(0, y, image.width, 1).data;
        let uniform = true;
        for (let x = 4; x < row.length; x += 16) {
          if (Math.abs(row[x] - row[0]) + Math.abs(row[x + 1] - row[1]) + Math.abs(row[x + 2] - row[2]) > 12) {
            uniform = false;
            break;
          }
        }
        run = uniform ? run + 1 : 0;
        longest = Math.max(longest, run);
      }
      return longest / scale;
    },
    { data: png.toString('base64'), from: top, to: bottom },
  );
}

test.describe('Polish X2: the directory without JavaScript (M-T4, spec 7.5 rule 2)', () => {
  test.use({ javaScriptEnabled: false });
  test.skip(({ isMobile }) => isMobile, 'measured once on the desktop project');

  test('every tile is in the page: more than 200 visible tiles, no blank band, en and ms', async ({ page }) => {
    for (const path of ['/en/kul/shop-dine', '/ms/kul/shop-dine']) {
      await page.goto(path);
      const visible = await page.locator('main [data-outlet-tile]').evaluateAll((elements) => elements.filter((element) => element.checkVisibility() && element.getBoundingClientRect().height > 0).length);
      expect(visible, path).toBeGreaterThan(200);
      // Nothing of the list is held in a hidden segment for a script to move into place. Round 15
      // (D-2): tiles 25 to 214 sit in the one `hidden="until-found"` group, which shows without scripts.
      expect(await page.locator('div[hidden]:not([data-reveal-group]) [data-outlet-tile]').count(), path).toBe(0);
      expect(await page.locator('[data-reveal-group]').getAttribute('hidden'), path).toBe('until-found');
      const list = await page.locator('main [data-directory-groups]').evaluate((element) => {
        const box = element.getBoundingClientRect();
        return { top: box.top + window.scrollY, bottom: box.bottom + window.scrollY };
      });
      expect(list.bottom - list.top, `${path}: the list's height`).toBeGreaterThan(10_000);
      const shot = await page.screenshot({ fullPage: true });
      expect(await longestBlankBand(page, shot, list.top, list.bottom), `${path}: the longest blank band in the list (px)`).toBeLessThan(160);
    }
  });

  test('a link to a letter lands on its heading, under the sticky bars (1440 and 390 px)', async ({ page }) => {
    for (const [width, height] of [[1440, 900], [390, 844]] as const) {
      await page.setViewportSize({ width, height });
      await page.goto('/en/kul/shop-dine#az-m');
      await page.waitForTimeout(1_000);
      const geometry = await page.evaluate(() => {
        const heading = document.getElementById('az-m')!.getBoundingClientRect();
        const bar = document.querySelector('[data-az-bar]')!.getBoundingClientRect();
        return { top: heading.top, bottom: heading.bottom, barBottom: bar.bottom, viewport: window.innerHeight, scrollY: window.scrollY };
      });
      expect(geometry.scrollY, `${width}: scrolled to the letter`).toBeGreaterThan(1_000);
      expect(geometry.top, `${width}: under the jump bar`).toBeGreaterThanOrEqual(geometry.barBottom - 0.5);
      expect(geometry.bottom, `${width}: in view`).toBeLessThanOrEqual(geometry.viewport);
    }
  });

  // Round 15 (spec 3.8 Outlet, Lounges): the outlet page's "More in" row of four tiles is one link now, and
  // the lounge cards are tiles; both pages are complete without scripts.
  test('an outlet page and the lounges page are complete too', async ({ page }) => {
    await page.goto('/en/kul/shop-dine/kapten-batik');
    await expect(page.locator('main [data-block="outlet-card"] [data-logo-plate]')).toBeVisible();
    await expect(page.locator('main [data-outlet-facts] [data-fact]').first()).toBeVisible();
    await expect(page.locator('main a[href^="/en/kul/shop-dine?cat="]')).toBeVisible();
    await page.goto('/en/kul/lounges');
    const cards = page.locator('main [data-lounge-tile]');
    expect(await cards.count()).toBeGreaterThan(0);
    for (const card of await cards.all()) await expect(card).toBeVisible();
    const main = await page.locator('main').evaluate((element) => {
      const box = element.getBoundingClientRect();
      return { top: box.top + window.scrollY, bottom: box.bottom + window.scrollY };
    });
    expect(await longestBlankBand(page, await page.screenshot({ fullPage: true }), main.top, main.bottom)).toBeLessThan(320);
  });
});

test.describe('Polish X2: a link to a letter', () => {
  for (const [width, height] of [[1440, 900], [390, 844]] as const) {
    test(`/en/kul/shop-dine#az-m lands with the M heading in view under the sticky bars (${width} px, reduced motion)`, async ({ page }) => {
      await preferences(page);
      await page.setViewportSize({ width, height });
      await page.goto('/en/kul/shop-dine#az-m');
      await expect(page.locator('main [data-outlet-tile]').first()).toBeVisible();
      await page.waitForTimeout(1_500);
      const geometry = await page.evaluate(() => {
        const heading = document.getElementById('az-m')!.getBoundingClientRect();
        const bar = document.querySelector('[data-az-bar]')!.getBoundingClientRect();
        const header = document.querySelector('[data-site-header]')?.getBoundingClientRect();
        return { top: heading.top, bottom: heading.bottom, barBottom: bar.bottom, headerBottom: header ? Math.max(0, header.bottom) : 0, viewport: window.innerHeight, scrollY: window.scrollY };
      });
      expect(geometry.scrollY, 'scrolled to the letter').toBeGreaterThan(1_000);
      expect(geometry.top, 'under the jump bar').toBeGreaterThanOrEqual(geometry.barBottom - 0.5);
      expect(geometry.top, 'under the header').toBeGreaterThanOrEqual(geometry.headerBottom - 0.5);
      expect(geometry.bottom, 'in view').toBeLessThanOrEqual(geometry.viewport);
    });
  }
});

/** The distinct computed font sizes of visible elements in `main` with their own text (scripts/qa/type-sizes.mjs's method). */
function typeSizes(page: Page) {
  return page.evaluate(() => {
    const main = document.querySelector('main')!;
    const shown = (element: Element) => {
      const box = element.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && getComputedStyle(element).visibility !== 'hidden';
    };
    return [
      ...new Set(
        [...main.querySelectorAll('*')]
          .filter((element) => shown(element) && [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent!.trim()))
          .map((element) => Number.parseFloat(getComputedStyle(element).fontSize)),
      ),
    ].sort((a, b) => a - b);
  });
}

test.describe('Polish X2: type sizes (T-T4, A-14) and the lounge plates (T-T5)', () => {
  test.skip(({ isMobile }) => isMobile, 'sizes are set per test; the desktop project covers them');

  test('shop-dine and an outlet page use at most 8 type sizes at 390 and 1440 px, every one a step of the scale', async ({ page }) => {
    await preferences(page);
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ['/en/kul/shop-dine', '/ms/kul/shop-dine', '/en/kul/shop-dine/kapten-batik']) {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        const sizes = await typeSizes(page);
        expect(sizes.length, `${path} at ${width}: ${sizes.join(' ')}`).toBeLessThanOrEqual(8);
        // The plates' wordmarks and small lines are steps of the scale, never a share of the plate.
        const plates = await page.locator('main [data-wordmark], main [data-plate-code]').evaluateAll((elements) => [...new Set(elements.map((element) => Number.parseFloat(getComputedStyle(element).fontSize)))]);
        expect(plates.filter((size) => !Number.isInteger(size)), `${path} at ${width}: fractional plate sizes`).toEqual([]);
      }
    }
  });

  test('lounge plates set the name at 12 px or more at 320, 390 and 1440 px, and it grows at 125 % text', async ({ page }) => {
    const plateSizes = () => page.locator('main [data-lounge-tile] [data-logo-plate] span').evaluateAll((spans) => spans.filter((span) => (span.textContent ?? '').trim()).map((span) => Number.parseFloat(getComputedStyle(span).fontSize)));
    await preferences(page);
    const base = new Map<string, number>();
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ['/en/kul/lounges', '/ms/kul/lounges', '/en/pen/lounges']) {
        await page.goto(path);
        const sizes = await plateSizes();
        expect(sizes.length, path).toBeGreaterThan(0);
        expect(Math.min(...sizes), `${path} at ${width}`).toBeGreaterThanOrEqual(12);
        base.set(`${path}|${width}`, Math.min(...sizes));
        expect((await typeSizes(page)).length, `${path} at ${width}: type sizes`).toBeLessThanOrEqual(8);
      }
    }
    await preferences(page, { textSize: 125 });
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto('/en/kul/lounges');
    expect(Math.min(...(await plateSizes())), 'at 125 % text').toBeGreaterThan(base.get('/en/kul/lounges|390')!);
  });
});

test.describe('Polish X2: no two tiles look the same', () => {
  test('every tile differs from every other in what it shows and in its link name (en, ms)', async ({ page }) => {
    for (const lang of ['en', 'ms'] as const) {
      await openDirectory(page, `/${lang}/kul/shop-dine`);
      const facts = await tiles(page).evaluateAll((elements) =>
        elements.map((tile) => {
          const plate = tile.querySelector('[data-logo-plate]')!;
          // A one-ink mark's file: on its mask once the tile has come near the window, in the
          // `<noscript>` copy before that (polish X2, `LazyInk`); a colour mark's on its image.
          const ink = plate.querySelector<HTMLElement>('.logo-ink')?.style.getPropertyValue('--logo-mask');
          const fallback = /url\(([^)]+)\)/.exec(plate.querySelector('noscript')?.textContent ?? '')?.[1];
          const image = plate.querySelector('img:not([data-mark-colour])');
          const mark = ink || fallback || (image?.getAttribute('src') ?? '');
          const text = [...plate.querySelectorAll('[data-wordmark], [data-plate-code]')].map((element) => (element.textContent ?? '').trim()).join(' | ');
          const lines = [...tile.querySelectorAll('[data-tile-category], [data-tile-location]')].map((element) => (element.textContent ?? '').trim()).join(' / ');
          return { name: tile.getAttribute('data-tile-name') ?? '', look: `${mark}#${text}#${lines}`, link: tile.querySelector('[data-tile-link]')?.getAttribute('aria-label') ?? '' };
        }),
      );
      const twice = (key: 'look' | 'link') => facts.filter((fact, index) => facts.findIndex((other) => other[key] === fact[key]) !== index).map((fact) => `${fact.name}: ${fact[key]}`);
      expect(twice('look'), `${lang}: tiles that look like another`).toEqual([]);
      expect(twice('link'), `${lang}: repeated link names`).toEqual([]);
    }
    // The small line, in the link's name after the name (label in name, WCAG 2.5.3).
    const main = page.getByRole('main');
    await expect(main.getByRole('link', { name: 'Old Town White Coffee, Aras 1A, pintu J, Kafe, Terminal 2, tunjuk pada pelan lantai' })).toHaveCount(1);
    await openDirectory(page, '/en/kul/shop-dine');
    await expect(main.getByRole('link', { name: 'Old Town White Coffee, Level 1A, gate K, Cafes, Terminal 2, show on floor plan' })).toHaveCount(1);
    // % Arabica is named and filed under "#"; McCafé says its own name under the Golden Arches.
    await expect(main.locator('[data-directory-group="#"] [data-tile-name="ARABICA"] [data-wordmark]')).toHaveText('% Arabica');
    await expect(main.locator('[data-directory-group="A"] [data-tile-name="ARABICA"]')).toHaveCount(0);
    await expect(main.locator('[data-tile-name="McCafé"] [data-plate-code]')).toHaveText('McCafé');
  });
});

test.describe('Polish X2: plays once after Back (spec 7.5 rule 6, M-T14)', () => {
  test.skip(({ isMobile }) => isMobile, 'measured once on the desktop project');

  test('glide, go to another page, Back: no tile animates and every tile is at opacity 1 in every frame; the terminal choice holds', async ({ page }) => {
    await preferences(page, { reducedMotion: false });
    await openDirectory(page, '/en/kul/shop-dine');
    await page.waitForTimeout(1_500);
    // Round 15: Category beside Kind, the terminal in Filters.
    await chooseCategory(page, 'cafes', 'Cafes');
    await page.waitForTimeout(1_500);
    await openFilters(page);
    await chooseTerminal(page, /Terminal 1/);
    await page.waitForTimeout(900);
    await chooseTerminal(page, /Terminal 2/);
    await page.waitForTimeout(900);
    await closeFilters(page);
    const ids = await tiles(page).evaluateAll((elements) => elements.map((element) => element.getAttribute('data-outlet-tile')));
    expect(ids.length).toBeLessThanOrEqual(48);
    // The choices as the directory's radios hold them (kind and category on the face), before leaving;
    // the terminal is in the closed Filters sheet (round 15), so it is read from the address.
    const choices = await page.evaluate(() => [...document.querySelectorAll<HTMLInputElement>('main [data-outlet-directory] input[type="radio"]:checked')].map((radio) => radio.value).join('|'));
    expect(choices).toContain('cafes');
    await expect(page).toHaveURL(/[?&]t=T2(&|$)/);
    // Tiles in the window, then away by a client navigation (the route stays mounted, hidden).
    await page.locator('main [data-directory-groups]').evaluate((element) => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - 200));
    // The pointer off the tiles: a hovered tile's own lift is a CSS transition, not a replay.
    await page.mouse.move(1, 1);
    await page.waitForTimeout(600);
    // Round 15: away by the local nav's Flights pill (the directory's lounges chip is gone).
    await page.evaluate(() => document.querySelector<HTMLAnchorElement>('main [data-local-nav] a[href$="/kul/flights"]')!.click());
    await expect(page).toHaveURL(/\/kul\/flights$/);
    await page.waitForTimeout(1_200);
    await page.evaluate(() => {
      const w = window as unknown as { __frames: { checked: string; hidden: number; moved: number; animations: number }[] };
      w.__frames = [];
      const started = performance.now();
      const frame = () => {
        const directory = document.querySelector('main [data-outlet-directory]');
        if (directory?.checkVisibility()) {
          let hidden = 0;
          let moved = 0;
          for (const item of document.querySelectorAll<HTMLElement>('main [data-directory-groups] li')) {
            const style = getComputedStyle(item);
            if (Number(style.opacity) < 1) hidden += 1;
            if ((style.transform !== 'none' && !new DOMMatrix(style.transform).isIdentity) || (style.scale !== 'none' && style.scale !== '1')) moved += 1;
          }
          const animations = document.getAnimations().filter((animation) => {
            const target = animation.effect instanceof KeyframeEffect ? animation.effect.target : null;
            return target instanceof Element && target.closest('main [data-directory-groups]') && !target.closest('[data-logo-plate]');
          }).length;
          const checked = [...directory.querySelectorAll<HTMLInputElement>('input[type="radio"]:checked')].map((radio) => radio.value).join('|');
          w.__frames.push({ checked, hidden, moved, animations });
        }
        if (performance.now() - started < 1_800) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
    await page.goBack();
    await expect(page).toHaveURL(/shop-dine\?.*\bt=T2\b/);
    await page.waitForTimeout(2_000);
    const frames = await page.evaluate(() => (window as unknown as { __frames: { checked: string; hidden: number; moved: number; animations: number }[] }).__frames);
    expect(frames.length, 'frames sampled with the directory shown').toBeGreaterThan(20);
    expect(frames.filter((frame) => frame.hidden || frame.moved || frame.animations), 'frames with a tile hidden, moved or animating').toEqual([]);
    expect([...new Set(frames.map((frame) => frame.checked))], 'the kind, category and terminal choices in every frame').toEqual([choices]);
    expect(await tiles(page).evaluateAll((elements) => elements.map((element) => element.getAttribute('data-outlet-tile')))).toEqual(ids);
  });
});

test.describe('Polish X2: the filter rails and the jump bar at the end', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop sizes');

  // Polish X2: a filter rail taller than the window said more filters follow and ended whole. Round 15
  // (spec 3.8 Shops and food block 3, Facilities block 1), intended change: the rails are gone; the
  // directory's filters are one sheet (the facilities page has the side switch only). The sheet fits the
  // window, scrolls inside itself, and its last control, reached by focus, is inside its visible part
  // with "Show N places" still in view.
  for (const [width, height] of [[1440, 900], [1280, 720]] as const) {
    test(`the Filters sheet fits the window and its last control is reachable (${width} x ${height})`, async ({ page }) => {
      await preferences(page);
      await page.setViewportSize({ width, height });
      for (const path of ['/en/kul/shop-dine', '/ms/kul/shop-dine']) {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        await expect(page.locator('main aside[aria-labelledby="outlet-filters-title"], main [data-rail-cue]')).toHaveCount(0);
        const sheet = await openFilters(page);
        const box = (await sheet.boundingBox())!;
        expect(box.y, `${path}: the sheet's top`).toBeGreaterThanOrEqual(-0.5);
        expect(box.y + box.height, `${path}: the sheet ends inside the window`).toBeLessThanOrEqual(height + 0.5);
        const last = sheet.locator('input, button, select').filter({ visible: true }).last();
        await last.focus();
        await page.waitForTimeout(300);
        const lastBox = (await last.boundingBox())!;
        expect(lastBox.y + lastBox.height, `${path}: the focused control is in the window`).toBeLessThanOrEqual(height + 0.5);
        expect(lastBox.y, `${path}: the focused control is in the window`).toBeGreaterThanOrEqual(0);
        await expect(sheet.getByRole('button', { name: /^(Show \d+ places|Tunjukkan \d+ tempat)$/ })).toBeInViewport();
        await closeFilters(page);
      }
    });
  }

  test('at the page end with motion allowed the jump bar rests over no source link: axe finds nothing (1440, light and dark, en and ms)', async ({ page }) => {
    for (const theme of ['light', 'dark'] as const) {
      await page.context().clearCookies();
      await preferences(page, { reducedMotion: false, theme });
      for (const path of ['/en/kul/shop-dine', '/ms/kul/shop-dine']) {
        await page.setViewportSize({ width: 1440, height: 900 });
        await openDirectory(page, path);
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await page.waitForTimeout(1_500);
        // The bar's sticky container ends with the list: the bar is above what follows it (round 15:
        // the one Sources disclosure; round 14 had the listing note's links there).
        const overlap = await page.evaluate(() => {
          const bar = document.querySelector('[data-az-bar]')!.getBoundingClientRect();
          return [...document.querySelectorAll('main .sec-sources summary, main .sec-sources a')].filter((link) => {
            if (!link.checkVisibility()) return false;
            const box = link.getBoundingClientRect();
            return box.bottom > bar.top && box.top < bar.bottom;
          }).length;
        });
        expect(overlap, `${path} ${theme}: links under the jump bar`).toBe(0);
        // Round 15 (B6): past the list's end the bar is hidden rather than half covered by the sticky
        // local nav (axe target-size); a list that still reaches the bar's resting line keeps it shown.
        const ended = await page.evaluate(() => {
          const bar = document.querySelector<HTMLElement>('[data-az-bar]')!;
          const resting = Number.parseFloat(getComputedStyle(bar).top) + bar.offsetHeight;
          return bar.parentElement!.getBoundingClientRect().bottom < resting - 0.5;
        });
        if (ended) await expect(page.locator('[data-az-bar]')).toBeHidden();
        else await expect(page.locator('[data-az-bar]')).toBeVisible();
        await expectNoAxeViolations(page);
      }
    }
  });
});
