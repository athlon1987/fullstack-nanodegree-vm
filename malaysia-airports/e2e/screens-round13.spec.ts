import { expect, test, type Page } from '@playwright/test';
import { hideAlertStrip } from './support/alert-strip';
import { expectNoAxeViolations } from './support/axe';

/**
 * Round 13, "First screens and polish" (docs/qa/fixes/round13.md): the phone board's compact header,
 * board times under WCAG 1.4.12 spacing, the flight page's next step as labelled facts, larger text
 * (200 % headings, the leadership grid, the bottom bar's labels at 112 and 125 %), the floor plans'
 * small items, the notices' "Coming up" count, and axe on the pages changed, in both themes.
 */

const KL_MORNING = new Date('2026-12-07T09:40:00+08:00');
const MH2626_MORNING = new Date('2026-11-18T09:40:00+08:00');

async function preferences(page: Page, { textSize = 100, theme = 'light' }: { textSize?: 100 | 112 | 125; theme?: 'light' | 'dark' } = {}) {
  await page.addInitScript(
    ([size, mode]) => {
      try {
        localStorage.setItem('ma:preferences:v1', JSON.stringify({ theme: mode, textSize: size, highContrast: false, reducedMotion: true }));
      } catch {
        /* storage blocked */
      }
    },
    [textSize, theme] as const,
  );
}

/** Device text at 200 % (a root font size twice the default), as review five measured it. */
async function deviceText200(page: Page) {
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      const style = document.createElement('style');
      style.textContent = 'html{font-size:200%!important}';
      document.head.append(style);
    });
  });
}

/** Words in the matched elements that are split over two lines (a break after a hyphen is allowed). */
async function splitWords(page: Page, selector: string): Promise<string[]> {
  return page.evaluate((sel) => {
    const out: string[] = [];
    for (const element of document.querySelectorAll(sel)) {
      if (element.getClientRects().length === 0) continue;
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const text = node.textContent ?? '';
        for (const match of text.matchAll(/\S+/g)) {
          if (/[-/–]/.test(match[0])) continue;
          const range = document.createRange();
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          const tops = new Set([...range.getClientRects()].filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top)));
          if (tops.size > 1) out.push(match[0]);
        }
      }
    }
    return out;
  }, selector);
}

test.describe('phone board: a compact header (review five, flight lift)', () => {
  for (const lang of ['en', 'ms'] as const) {
    test(`${lang}: four rows above the bottom bar at 390 x 844, and a row on the first screen at 125 % text`, async ({ page }) => {
      // Round 14 (spec 3.3, A-T3; F-T13): four rows is the rule with no alert, so the demonstration
      // strip is hidden before first paint (`e2e/support/alert-strip.ts`); with it, F-T13 asks for
      // three, which Stream B's round14-board spec checks. On the context: the 125 % check opens a second page.
      await hideAlertStrip(page.context());
      await page.clock.setFixedTime(KL_MORNING);
      await page.setViewportSize({ width: 390, height: 844 });
      await preferences(page);
      await page.goto(`/${lang}/kul/flights`);
      const rows = page.locator('main [data-flight-id]').filter({ visible: true });
      await expect(rows.nth(3)).toBeVisible({ timeout: 30_000 });
      const bar = (await page.locator('[data-mobile-bar]').boundingBox())!;
      const fourth = (await rows.nth(3).boundingBox())!;
      expect(fourth.y + fourth.height, `${lang}: the fourth row ends above the bar`).toBeLessThanOrEqual(bar.y + 1);
      // The time window is read out; "Earlier" and "Pause" share the header's one row.
      await expect(page.getByRole('main').getByRole('button', { name: lang === 'en' ? 'Show earlier flights' : 'Tunjuk penerbangan lebih awal' })).toBeVisible();
      await expect(page.getByRole('main').getByRole('button', { name: lang === 'en' ? 'Pause live updates' : 'Jeda kemas kini langsung' })).toBeVisible();

      const larger = await page.context().newPage();
      await larger.clock.setFixedTime(KL_MORNING);
      await larger.setViewportSize({ width: 390, height: 844 });
      await preferences(larger, { textSize: 125 });
      await larger.goto(`/${lang}/kul/flights`);
      const first = larger.locator('main [data-flight-id]').filter({ visible: true }).first();
      await expect(first).toBeVisible({ timeout: 30_000 });
      const barLarger = (await larger.locator('[data-mobile-bar]').boundingBox())!;
      const firstBox = (await first.boundingBox())!;
      expect(firstBox.y + firstBox.height, `${lang} 125 %: the first row ends above the bar`).toBeLessThanOrEqual(barLarger.y + 1);
      await larger.close();
    });
  }

  for (const width of [390, 360]) {
    test(`board times stay on one line under WCAG 1.4.12 text spacing (${width} px)`, async ({ page }) => {
      await page.clock.setFixedTime(KL_MORNING);
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/ms/kul/flights');
      await expect(page.locator('main [data-flight-id]').first()).toBeVisible({ timeout: 30_000 });
      await page.addStyleTag({ content: '*{line-height:1.5!important;letter-spacing:0.12em!important;word-spacing:0.16em!important}p{margin-bottom:2em!important}' });
      const wrapped = await page.locator('main [data-flight-id] .type-data-lg').evaluateAll((times) =>
        times.filter((time) => time.getClientRects().length > 0 && time.getClientRects().length !== 1).map((time) => time.textContent),
      );
      expect(wrapped).toEqual([]);
      const split = await page.locator('main [data-flight-id] .type-data-lg').evaluateAll((times) =>
        times.filter((time) => {
          const range = document.createRange();
          range.selectNodeContents(time);
          return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size > 1;
        }).length,
      );
      expect(split).toBe(0);
    });
  }
});

test("the flight page's next step is labelled facts, not a dot-joined line", async ({ page }) => {
  await page.clock.setFixedTime(MH2626_MORNING);
  await page.goto('/en/kul/flights/mh2626-20261118-d');
  const summary = page.locator('[data-flight-summary]:not([data-pending]) p').first();
  await expect(summary).toContainText('Status: Delayed, now 12:00', { timeout: 30_000 });
  await expect(summary).toContainText('Check-in closes: 11:00');
  await expect(summary).toContainText('Boarding: 11:15');
  await expect(summary).not.toContainText('·');
  // Nothing is cut off by the paragraph's fixed number of lines.
  expect(await summary.evaluate((p) => p.scrollHeight <= p.clientHeight + 1)).toBe(true);
  await page.goto('/ms/kul/flights/mh2626-20261118-d');
  await expect(page.locator('[data-flight-summary]:not([data-pending]) p').first()).toContainText('Status: Lewat, kini 12:00', { timeout: 30_000 });
});

test.describe('larger text (review five, inclusion D)', () => {
  test('200 % text: the Malay home h1 and the leadership names keep every word whole; one column of leaders', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await deviceText200(page);
    await page.goto('/ms');
    expect(await splitWords(page, 'main h1')).toEqual([]);
    await page.goto('/ms/corporate/leadership');
    const cards = page.locator('#board article');
    await expect(cards.first()).toBeVisible();
    const lefts = new Set(await cards.evaluateAll((articles) => articles.map((article) => Math.round(article.getBoundingClientRect().left))));
    expect(lefts.size, 'one column').toBe(1);
    expect(await splitWords(page, 'main article h3')).toEqual([]);
    await page.goto('/ms/accessibility');
    expect(await splitWords(page, 'main h1')).toEqual([]);
  });

  // Round 15 (spec 3.20, C1 decision 6; I2): the Board grid is 4 columns at 1280 and wider, not 6.
  test('100 % text: the leadership grid keeps its columns (2 on a phone, 4 at 1440)', async ({ page }) => {
    const size = page.viewportSize()!;
    await page.goto('/en/corporate/leadership');
    const cards = page.locator('#board article');
    await expect(cards.first()).toBeVisible();
    const lefts = new Set(await cards.evaluateAll((articles) => articles.map((article) => Math.round(article.getBoundingClientRect().left))));
    expect(lefts.size).toBe(size.width < 768 ? 2 : size.width >= 1280 ? 4 : lefts.size);
  });

  for (const lang of ['en', 'ms'] as const) {
    test(`${lang}: the bottom bar keeps short visible labels at 112 and 125 % text`, async ({ page }) => {
      for (const textSize of [112, 125] as const) {
        const tab = await page.context().newPage();
        await tab.setViewportSize({ width: 360, height: 800 });
        await preferences(tab, { textSize });
        await tab.goto(`/${lang}/kul/parking`);
        await expect(tab.locator('html')).toHaveAttribute('data-compact-chrome', 'labels');
        const labels = await tab.locator('[data-mobile-bar] [data-bar-label]').evaluateAll((spans) =>
          spans.map((span) => {
            const box = span.getBoundingClientRect();
            const item = span.closest('a, button')!.getBoundingClientRect();
            return { text: span.textContent, visible: box.width > 2 && box.height > 2, inside: box.left >= item.left - 0.5 && box.right <= item.right + 0.5 };
          }),
        );
        expect(labels).toHaveLength(5);
        for (const label of labels) {
          expect(label.visible, `${lang} ${textSize}: ${label.text}`).toBe(true);
          expect(label.inside, `${lang} ${textSize}: ${label.text} fits its item`).toBe(true);
        }
        await tab.close();
      }
    });
  }
});

test.describe('floor plan small items (review five, ux and inclusion lifts)', () => {
  test('klia2 opens on its departure level (Level 3, not the mezzanine above it)', async ({ page }) => {
    await page.goto('/en/kul/map?t=T2');
    await expect(page.getByRole('main').getByRole('group', { name: /^Schematic map: Level 3: departures/ })).toBeVisible({ timeout: 30_000 });
    await page.goto('/ms/kul/map?t=T2');
    await expect(page.getByRole('main').getByRole('group', { name: /^Peta skematik: Aras 3: berlepas/ })).toBeVisible({ timeout: 30_000 });
  });

  test('demonstration positions say so in From and To and in the plan buttons’ names', async ({ page }) => {
    await page.goto('/en/kul/map');
    const from = page.locator('#map-route-from');
    await expect(from).toBeAttached({ timeout: 30_000 });
    const lifts = await from.locator('option').evaluateAll((options) => options.map((option) => option.textContent ?? '').filter((text) => text.startsWith('Lifts to Levels 3 and 1')));
    expect(lifts.length).toBeGreaterThan(0);
    for (const text of lifts) expect(text).toContain('(illustrative position)');
    await expect(page.getByRole('main').getByRole('button', { name: /^Lifts to Levels 3 and 1 \(illustrative position\)\. Lift\./ }).first()).toBeAttached();
    await page.goto('/ms/kul/map');
    const fromMs = page.locator('#map-route-from');
    await expect(fromMs).toBeAttached({ timeout: 30_000 });
    expect(await fromMs.locator('option').evaluateAll((options) => options.some((option) => (option.textContent ?? '').includes('(kedudukan ilustrasi)')))).toBe(true);
  });

  test('on a phone the chosen level tab is scrolled into view', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/en/kul/map?t=T2&level=L1');
    await expect(page.getByRole('main').getByRole('group', { name: /^Schematic map: Level 1/ })).toBeVisible({ timeout: 30_000 });
    const inView = await page.evaluate(() => {
      const checked = [...document.querySelectorAll<HTMLInputElement>('main input[type="radio"]:checked')].find((input) => /^Level/.test(input.closest('label')?.textContent?.trim() ?? ''));
      const label = checked?.closest('label');
      const row = label?.parentElement;
      if (!label || !row) return false;
      const box = label.getBoundingClientRect();
      const edge = row.getBoundingClientRect();
      return box.left >= edge.left - 1 && box.right <= edge.right + 1;
    });
    expect(inView).toBe(true);
  });
});

// Round 15 (spec 3.17 HC-NO2, I2): the status card and its "Coming up" count are gone; the fare's own
// row says it is announced, not in effect (round15-content checks the same row's state attribute).
test('notices: the announced 2027 fare reads as coming up on its row, not "In effect now"', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-22T06:40:00+08:00'));
  await page.goto('/en/notices');
  await expect(page.locator('[data-notices-status]')).toHaveCount(0);
  const row = page.locator('li[data-notice-id="kul-klia-ekspres-fare-rise-2027"]');
  await expect(row.locator('[data-notice-state]')).toHaveAttribute('data-notice-state', 'announced', { timeout: 30_000 });
  await expect(row).not.toContainText('In effect now');
});

test.describe('axe on the pages changed in round 13, light and dark', () => {
  test.describe.configure({ timeout: 240_000 });
  const PAGES = [
    '/en',
    '/ms',
    '/en/kul/flights',
    '/ms/kul/flights',
    '/en/kul/flights/mh2626-20261118-d',
    '/ms/kul/flights/mh2626-20261118-d',
    '/en/accessibility',
    '/ms/accessibility',
    '/en/notices',
    '/ms/notices',
    '/en/credits',
    '/ms/credits',
    '/en/corporate/leadership',
    '/ms/corporate/leadership',
    '/en/kul/map?t=T2',
    '/ms/kul/map?t=T2',
    '/ms/help',
  ];
  for (const theme of ['light', 'dark'] as const) {
    test(`${theme}: 0 violations`, async ({ page }) => {
      await page.clock.setFixedTime(theme === 'light' ? KL_MORNING : MH2626_MORNING);
      await page.emulateMedia({ colorScheme: theme });
      await preferences(page, { theme });
      for (const path of PAGES) {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        await expectNoAxeViolations(page);
      }
    });
  }
});
