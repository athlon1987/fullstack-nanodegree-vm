import { expect, test, type Page } from '@playwright/test';

/**
 * Round 14, proportion (spec 4 and 10.3, step A6): every box of a listed grid is the same size as its
 * neighbours, whatever the length of its words and in both languages. The grids of spec 4.4 in
 * Stream A's files carry `data-proportion="<name>"`; each card is a stack of reserved slots
 * (`slot-N`, `N` lines of the slot's own line height, possibly per breakpoint: the reservation in force
 * is read from the computed `min-height`) and the grid is `grid-uniform` (`grid-auto-rows: 1fr`), so
 * anything that still grows (125 % text, WCAG 1.4.12 spacing) grows every box of the grid with it.
 *
 *   P-T1  equal height and width (±1 px) at 390 and 1440 px, English and Malay (and 320 px)
 *   P-T2  the same at the 125 % text setting
 *   P-T3  no `slot-N` taller than its reservation at 320, 390 and 1440 px in both languages; every
 *         `clamp-N` carries `data-clamp="listing"`
 *   P-T4  no `align-items: start` on a listed grid; every listed grid has `grid-auto-rows: 1fr`
 *   P-T5  WCAG 1.4.12 text spacing: no `slot-N` clips, boxes still equal; a clamped listing name's
 *         card links to its full text
 *   P-T6  a clamped name is whole in the DOM and in its card link's accessible name; titles never clamp
 *   P-T7  essential values (times, prices, e-mail addresses, phone numbers) are never clamped or cut,
 *         on the listed grids and the flights board, at 320, 390 and 1440 px and at 125 % text
 *
 * The board and the shops directory are Stream B's (their tests are `round14-board` and
 * `round14-directory`); P-T7 reads the board too, as spec 10.3 asks. Reduced motion is on so that no
 * reveal is mid-flight while boxes are measured. Runs once, in the desktop project: it sets its own
 * viewports.
 */

interface Listed {
  path: string;
  /** The `data-proportion` names this page must show at every width. */
  grids: string[];
  /** Spec 4.4 numbers, for the report. */
  specGrids: string;
  prepare?: (page: Page) => Promise<void>;
}


/**
 * Round 15 (I2, spec 4 and 3.x): most round-14 listed grids left their pages with the calm redesign:
 * car-park, transit, transfer and facility cards became one card of rows (PG-T7, PG-T9, Transit,
 * PG-T11 in `round15-sections`), the help centre's, Company overview's, hubs' and Sections' grids are
 * S0's equal `TileGrid` (PG-T3; `round15-airport` "LG-T3 and WCAG 1.4.12 on the hubs and sections: text spacing
 * and 125 % text" (round 15 verify, V1-06); `round15-content`),
 * the guides' and corporate cards are tiles and rows (`round15-content` "C1/C2 text spacing"), and the
 * lounges are tiles checked for equal heights in `round14-directory`. The grids that remain listed:
 */
const LISTED: Listed[] = [
  // Round 15 (spec 3.2): the gateways left the home; its grid of six equal airport tiles ("Choose your
  // airport") is listed instead. The nine tiles are the shared TileGrid (round15-home, PG-T1).
  { path: '', grids: ['home-airports'], specGrids: 'the home airport tiles' },
  // Round 15 (C2): the Board and Management grids stay; the committees became rows in the biographies.
  // The two grids are the panels of one Board / Management switch (I2), so each is measured with its
  // option chosen. Grid 18 (the map's "Not on the plan" cards) left: spec 3.8 Terminal map block 5 makes
  // it a closed group of rows ("Location as published").
  { path: '/corporate/leadership', grids: ['leadership-board'], specGrids: '14 (Board)' },
  {
    path: '/corporate/leadership',
    grids: ['leadership-management'],
    specGrids: '14 (Management)',
    prepare: async (page) => {
      // The switch option's label, as a visitor chooses it (a DOM click: the sticky corporate local nav
      // can sit over the label once the page has scrolled).
      await page.locator('label.corp-switch-option', { has: page.locator('input[name="leaders"][data-switch-option="2"]') }).evaluate((label: HTMLElement) => label.click());
      await expect(page.locator('[data-proportion="leadership-management"]')).toBeVisible();
    },
  },
  // Integration (round 14, A7): Stream B's grid 8, each letter group of the directory a grid.
  { path: '/kul/shop-dine', grids: ['directory'], specGrids: '8' },
];

const LANGS = ['en', 'ms'] as const;
/** The board's rows: `data-flight-row` once Stream B's one-row board (B2) is merged, `data-flight-id` before. */
const BOARD_ROWS = '[data-flight-row], main [data-flight-id]';
const PREFERENCES = 'ma:preferences:v1';

/** WCAG 1.4.12 (the text-spacing bookmarklet's values). */
const TEXT_SPACING = `*{line-height:1.5!important;letter-spacing:0.12em!important;word-spacing:0.16em!important}p{margin-bottom:2em!important}`;

async function open(page: Page, lang: string, item: Listed, width: number, options: { textSize?: 125; spacing?: boolean } = {}) {
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  if (options.textSize) await page.addInitScript((value) => localStorage.setItem('ma:preferences:v1', JSON.stringify({ textSize: value })), options.textSize);
  await page.goto(`/${lang}${item.path}`);
  if (options.textSize) await expect(page.locator('html')).toHaveAttribute('data-text-size', String(options.textSize));
  if (item.prepare) await item.prepare(page);
  if (options.spacing) await page.addStyleTag({ content: TEXT_SPACING });
  // Every expected grid is on the page; hydration has settled (the parked car, simulated space).
  for (const grid of item.grids) await expect(page.locator(`[data-proportion="${grid}"]`).first(), `${item.path}: ${grid}`).toBeAttached();
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.waitForTimeout(300);
}

interface GridReport {
  grid: string;
  boxes: number;
  heightSpread: number;
  widthSpread: number;
  autoRows: string;
  alignItems: string;
  /** `slot-N` elements taller than their reservation: "N < lines: text". */
  over: string[];
  /** `slot-N` elements that clip (overflow or a line clamp). */
  clipped: string[];
  /** `clamp-N` elements without `data-clamp="listing"`. */
  unmarked: string[];
  /** Clamped names whose card has no link naming them in full. */
  orphanClamps: string[];
  /** Headings with a line clamp or cut text. */
  clampedTitles: string[];
}

/** Measures every visible listed grid on the page (each `data-proportion` element, in document order). */
function measureGrids(page: Page): Promise<GridReport[]> {
  return page.evaluate(() => {
    const visible = (element: Element) => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden';
    const reports: GridReport[] = [];
    for (const grid of document.querySelectorAll<HTMLElement>('[data-proportion]')) {
      if (!visible(grid)) continue;
      const boxes = [...grid.children].filter((child) => child.getBoundingClientRect().height > 0);
      const heights = boxes.map((box) => box.getBoundingClientRect().height);
      const widths = boxes.map((box) => box.getBoundingClientRect().width);
      const style = getComputedStyle(grid);
      const report: GridReport = {
        grid: grid.dataset.proportion!,
        boxes: boxes.length,
        heightSpread: boxes.length ? Math.max(...heights) - Math.min(...heights) : 0,
        widthSpread: boxes.length ? Math.max(...widths) - Math.min(...widths) : 0,
        autoRows: style.gridAutoRows,
        alignItems: style.alignItems,
        over: [],
        clipped: [],
        unmarked: [],
        orphanClamps: [],
        clampedTitles: [],
      };
      for (const element of grid.querySelectorAll<HTMLElement>('*')) {
        if (!visible(element)) continue;
        const classes = [...element.classList];
        const text = (element.textContent ?? '').replace(/\s+/g, ' ').trim();
        const computed = getComputedStyle(element);
        if (classes.some((name) => /(^|:)slot-\d+$/.test(name))) {
          const lineHeight = parseFloat(computed.lineHeight);
          const reserved = Math.round(parseFloat(computed.minHeight) / lineHeight);
          if (reserved > 0 && element.clientHeight > reserved * lineHeight + 1) report.over.push(`${reserved} < ${(element.clientHeight / lineHeight).toFixed(2)}: ${text.slice(0, 60)}`);
          const clamp = computed.getPropertyValue('-webkit-line-clamp');
          if ((clamp && clamp !== 'none') || computed.overflowX !== 'visible' || computed.overflowY !== 'visible') report.clipped.push(text.slice(0, 60));
        }
        if (classes.some((name) => /(^|:)clamp-\d+$/.test(name))) {
          if (element.dataset.clamp !== 'listing') report.unmarked.push(text.slice(0, 60));
          // P-T6: where the clamp cuts text, the card's link names the whole text (visible words or a
          // screen-reader suffix). Integration (B's grids 7 and 8): a clamp that cuts nothing hides
          // nothing ("Rest area" on a lounge card without a link), and a one-line meta made of listing
          // data ("Cafe · T1 · After security", a `clamp-1` of parts joined by " · ") is exempt: spec 4.3
          // lets it clamp because each part is repeated on the link's target.
          const cut = element.scrollHeight > element.clientHeight + 1 || element.scrollWidth > element.clientWidth + 1;
          const meta = classes.some((name) => /(^|:)clamp-1$/.test(name)) && text.includes(' · ');
          const card = [...grid.children].find((child) => child.contains(element));
          const links = card ? [...card.querySelectorAll('a')] : [];
          const named = links.some((link) => `${link.textContent ?? ''} ${link.getAttribute('aria-label') ?? ''}`.replace(/\s+/g, ' ').includes(text));
          if (cut && !named && !meta) report.orphanClamps.push(text.slice(0, 60));
        }
        // Curated titles never clamp (spec 4.3); a heading that is a listing name from Malaysia Airports'
        // listing (`data-clamp="listing"`, the lounge cards of grid 7) may, under the rule above.
        if (/^H[1-6]$/.test(element.tagName) && element.dataset.clamp !== 'listing') {
          const clamp = computed.getPropertyValue('-webkit-line-clamp');
          if ((clamp && clamp !== 'none') || (computed.textOverflow === 'ellipsis' && element.scrollWidth > element.clientWidth + 1)) report.clampedTitles.push(text.slice(0, 60));
        }
      }
      reports.push(report);
    }
    return reports;
  });
}

/**
 * P-T7: elements whose text holds a time, a price, an e-mail address or a phone number and that have
 * a line clamp, or an ellipsis with text that does not fit, inside `root` (a CSS selector).
 */
function cutEssentials(page: Page, root: string): Promise<string[]> {
  return page.evaluate((selector) => {
    // An e-mail address is "name@domain.tld"; a place name such as "gateway@klia2" (a mall's own
    // spelling, listing data) is not one (integration: the shops directory, grid 8).
    const essential = /\b\d{1,2}:\d{2}\b|\bRM\s?\d|[\w.+-]+@[\w-]+\.[\w.-]+|\+?\d[\d -]{6,}\d/;
    const found: string[] = [];
    for (const scope of document.querySelectorAll(selector)) {
      for (const element of [scope, ...scope.querySelectorAll<HTMLElement>('*')] as HTMLElement[]) {
        if (!element.getClientRects().length) continue;
        const text = (element.textContent ?? '').replace(/\s+/g, ' ').trim();
        if (!essential.test(text)) continue;
        const computed = getComputedStyle(element);
        const clamp = computed.getPropertyValue('-webkit-line-clamp');
        const clamped = Boolean(clamp && clamp !== 'none');
        const ellipsis = computed.textOverflow === 'ellipsis' && element.scrollWidth > element.clientWidth + 1;
        if (clamped || ellipsis) found.push(`${clamped ? 'line clamp' : 'ellipsis'}: ${text.slice(0, 80)}`);
      }
    }
    return found;
  }, root);
}

test.describe('round 14 proportion (spec 4, 10.3)', () => {
  test.describe.configure({ timeout: 240_000 });
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'sets its own viewports (320, 390 and 1440 px)');
  });

  for (const item of LISTED) {
    test(`P-T1, P-T3, P-T4, P-T6, P-T7 on ${item.path} (grids ${item.specGrids})`, async ({ page }) => {
      for (const lang of LANGS) {
        for (const width of [320, 390, 1440]) {
          await open(page, lang, item, width);
          const reports = await measureGrids(page);
          const where = `/${lang}${item.path} at ${width} px`;
          // Every expected grid is shown, with at least one box.
          for (const grid of item.grids) expect(reports.some((report) => report.grid === grid && report.boxes > 0), `${where}: ${grid} shown`).toBe(true);
          for (const report of reports) {
            const label = `${where}, ${report.grid}`;
            // P-T1 (390 and 1440, and 320 too): every box of a grid the same height and width.
            expect(report.heightSpread, `${label}: heights`).toBeLessThanOrEqual(1);
            expect(report.widthSpread, `${label}: widths`).toBeLessThanOrEqual(1);
            // P-T3: no reserved slot is outgrown at the default text size; every clamp is a listing name.
            expect(report.over, `${label}: slots over their reservation`).toEqual([]);
            expect(report.unmarked, `${label}: clamps without data-clamp="listing"`).toEqual([]);
            expect(report.clipped, `${label}: slots that clip`).toEqual([]);
            // P-T6: a clamped name is whole in its card link's name; titles never clamp.
            expect(report.orphanClamps, `${label}: clamped names no link names in full`).toEqual([]);
            expect(report.clampedTitles, `${label}: clamped titles`).toEqual([]);
            // P-T4: equal rows, never `items-start`.
            expect(report.autoRows, `${label}: grid-auto-rows`).toBe('1fr');
            expect(report.alignItems, `${label}: align-items`).not.toMatch(/^(start|flex-start)$/);
          }
          // P-T7: no essential value is clamped or cut.
          expect(await cutEssentials(page, '[data-proportion]'), `${where}: essential values cut`).toEqual([]);
        }
      }
    });

    test(`P-T2 and P-T7 at 125 % text on ${item.path} (grids ${item.specGrids})`, async ({ page }) => {
      for (const lang of LANGS) {
        for (const width of [390, 1440]) {
          await open(page, lang, item, width, { textSize: 125 });
          const where = `/${lang}${item.path} at ${width} px, 125 % text`;
          for (const report of await measureGrids(page)) {
            // Taller is fine; unequal is not.
            expect(report.heightSpread, `${where}, ${report.grid}: heights`).toBeLessThanOrEqual(1);
            expect(report.widthSpread, `${where}, ${report.grid}: widths`).toBeLessThanOrEqual(1);
          }
          expect(await cutEssentials(page, '[data-proportion]'), `${where}: essential values cut`).toEqual([]);
        }
      }
    });

    test(`P-T5 text spacing (WCAG 1.4.12) on ${item.path} (grids ${item.specGrids})`, async ({ page }) => {
      for (const lang of LANGS) {
        for (const width of [390, 1440]) {
          await open(page, lang, item, width, { spacing: true });
          const where = `/${lang}${item.path} at ${width} px, 1.4.12 spacing`;
          for (const report of await measureGrids(page)) {
            const label = `${where}, ${report.grid}`;
            expect(report.clipped, `${label}: slots that clip`).toEqual([]);
            expect(report.heightSpread, `${label}: heights`).toBeLessThanOrEqual(1);
            expect(report.widthSpread, `${label}: widths`).toBeLessThanOrEqual(1);
            // A clamped listing name may be cut here, but its card's link carries it whole.
            expect(report.orphanClamps, `${label}: clamped names no link names in full`).toEqual([]);
          }
        }
      }
    });
  }

  // Round 15 (I2): the airport quick actions left the hub (spec 4.4); its tiles are S0's TileGrid,
  // equal at every width in round15-airport LG-T3.
  test('polish X3: the home airport tiles are equal at 768 px too (en, ms)', async ({ page }) => {
    for (const lang of LANGS) {
      for (const [path, grid] of [['', 'home-airports']] as const) {
        await open(page, lang, { path, grids: [grid], specGrids: '' }, 768);
        const report = (await measureGrids(page)).find((item) => item.grid === grid)!;
        const where = `/${lang}${path} at 768 px, ${grid}`;
        expect(report.boxes, where).toBeGreaterThan(1);
        expect(report.heightSpread, `${where}: heights`).toBeLessThanOrEqual(1);
        expect(report.widthSpread, `${where}: widths`).toBeLessThanOrEqual(1);
        expect(report.autoRows, `${where}: grid-auto-rows`).toBe('1fr');
        // No card alone on the last row (the third gateway sat alone at 768 with two columns).
        const rows = await page.locator(`[data-proportion="${grid}"]`).evaluate((list) => {
          const tops = [...list.children].map((child) => Math.round(child.getBoundingClientRect().top));
          return { columns: tops.filter((top) => top === tops[0]).length, count: tops.length };
        });
        if (grid === 'home-airports') expect(rows.count % rows.columns, `${where}: a card alone on its row`).toBe(0);
      }
    }
  });

  test('P-T7 on the flights board: no time, gate or price is clamped or cut (320, 390, 1440 px and 125 % text)', async ({ page }) => {
    for (const lang of LANGS) {
      for (const [width, textSize] of [[320, undefined], [390, undefined], [1440, undefined], [390, 125], [1440, 125]] as const) {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(`/${lang}/kul/flights`);
        // The text setting for this view only (set, or cleared, then the page is read again).
        await page.evaluate(
          ([key, value]) => (value ? localStorage.setItem(key, JSON.stringify({ textSize: value })) : localStorage.removeItem(key)),
          [PREFERENCES, textSize ?? 0] as const,
        );
        await page.reload();
        if (textSize) await expect(page.locator('html')).toHaveAttribute('data-text-size', String(textSize));
        await expect(page.locator(BOARD_ROWS).filter({ visible: true }).first()).toBeVisible();
        expect(await cutEssentials(page, BOARD_ROWS), `/${lang}/kul/flights at ${width} px${textSize ? `, ${textSize} %` : ''}`).toEqual([]);
      }
    }
  });
});
