import { expect, test, type Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';

/**
 * Round 14, motion foundation (spec 7.2 and 7.5; step A4). `Reveal` from `@/lib/motion` is checked on
 * the design-system page's live specimen (`#ds-reveal`, a staggered grid of three cards in the
 * Layout section, far below the fold): server HTML carries no hidden state; it stays hidden-free when
 * any part of it is in view at the first report; it fades and rises into place when scrolled to and
 * leaves no inline style; both reduced-motion settings keep it static; focus and print show it at
 * once. The site-wide uses arrive with A5 and are covered there (M-T2, M-T5 on every listed page).
 * Runs on both projects (1440 x 900 and 390 x 844).
 */

const PAGE = '/en/design-system';
const SPECIMEN = '#ds-reveal';

/** Records every `data-reveal` value the specimen takes, from before hydration. */
async function recordStates(page: Page) {
  await page.addInitScript(() => {
    const seen: string[] = [];
    (window as unknown as { __revealStates: string[] }).__revealStates = seen;
    new MutationObserver((records) => {
      for (const record of records) {
        const target = record.target as HTMLElement;
        if (target.id === 'ds-reveal' && record.attributeName === 'data-reveal') seen.push(target.getAttribute('data-reveal') ?? '');
      }
    }).observe(document, { attributes: true, subtree: true, attributeFilter: ['data-reveal'] });
  });
}

const states = (page: Page) => page.evaluate(() => (window as unknown as { __revealStates: string[] }).__revealStates);
const decided = (page: Page) => page.waitForFunction((selector) => document.querySelector<HTMLElement>(selector)?.dataset.reveal !== '', SPECIMEN);

/** Each card's computed opacity and transform, and whether it carries a style attribute. */
const cards = (page: Page) =>
  page.locator(`${SPECIMEN} > li`).evaluateAll((items) =>
    items.map((item) => ({ opacity: getComputedStyle(item).opacity, transform: getComputedStyle(item).transform, style: item.getAttribute('style') })),
  );

/** Reveal-started animations (WAAPI, not CSS) on the specimen's cards. */
const revealAnimations = (page: Page) =>
  page.evaluate((selector) => {
    const items = new Set(document.querySelectorAll(`${selector} > li`));
    return document
      .getAnimations()
      .filter((animation) => !(animation instanceof CSSAnimation) && !(animation instanceof CSSTransition))
      .filter((animation) => items.has((animation.effect as KeyframeEffect | null)?.target as Element))
      .map((animation) => ({ properties: Object.keys((animation.effect as KeyframeEffect).getKeyframes()[0] ?? {}), state: animation.playState }));
  }, SPECIMEN);

test.describe('Reveal (round 14 motion foundation)', () => {
  test('server HTML: data-reveal only, no inline style, nothing hidden', async ({ request }) => {
    const html = await (await request.get(PAGE)).text();
    const open = html.match(/<ul[^>]*id="ds-reveal"[^>]*>/)?.[0] ?? '';
    expect(open).toContain('data-reveal=""');
    expect(open).not.toContain('style=');
    const specimen = html.slice(html.indexOf(open), html.indexOf('</ul>', html.indexOf(open)));
    expect(specimen).toContain('Fade and rise');
    expect(specimen).not.toMatch(/style=|opacity|translate/);
  });

  test('below the fold: hidden after hydration, then fades and rises into place when scrolled to', async ({ page }) => {
    await recordStates(page);
    await page.goto(PAGE);
    await decided(page);
    expect(await page.locator(SPECIMEN).getAttribute('data-reveal')).toBe('hidden');
    for (const card of await cards(page)) {
      expect(card.opacity).toBe('0');
      expect(card.transform).toBe('matrix(1, 0, 0, 1, 0, 24)');
    }

    await page.locator(SPECIMEN).evaluate((element) => element.scrollIntoView({ block: 'center' }));
    await page.waitForFunction((selector) => document.querySelector<HTMLElement>(selector)?.dataset.reveal !== 'hidden', SPECIMEN, { polling: 'raf' });
    const started = Date.now();
    const running = await revealAnimations(page);
    expect(running.length, 'opacity and transform on each card').toBeGreaterThanOrEqual(3);
    expect(running.flatMap((animation) => animation.properties)).toEqual(expect.arrayContaining(['opacity', 'transform']));

    await page.waitForFunction((selector) => document.querySelector<HTMLElement>(selector)?.dataset.reveal === 'done', SPECIMEN, { timeout: 2_000 });
    expect(Date.now() - started, 'finished within 1 s of starting (700 ms + 120 ms stagger)').toBeLessThan(1_200);
    for (const card of await cards(page)) expect(card).toEqual({ opacity: '1', transform: 'none', style: null });
    expect(await revealAnimations(page)).toEqual([]);
    expect(await states(page)).toEqual(['hidden', 'playing', 'done']);

    // Plays once: scrolling away and back does not hide or animate it again.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator(SPECIMEN).evaluate((element) => element.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(300);
    expect(await revealAnimations(page)).toEqual([]);
    expect(await states(page)).toEqual(['hidden', 'playing', 'done']);
  });

  test('in view at the first report, even by one pixel: never hidden', async ({ browser, page }) => {
    // Where is the specimen? Measured once with motion reduced (nothing moves).
    const probe = await browser.newContext({ viewport: page.viewportSize()!, reducedMotion: 'reduce' });
    const probePage = await probe.newPage();
    await probePage.goto(PAGE);
    const top = await probePage.locator(SPECIMEN).evaluate((element) => Math.ceil(element.getBoundingClientRect().top + window.scrollY));
    await probe.close();

    // A window one pixel shorter than that top: the specimen is wholly below, so it is hidden (the
    // control that shows the next check is not passing by accident).
    const { width } = page.viewportSize()!;
    const short = await browser.newContext({ viewport: { width, height: top - 1 } });
    const shortPage = await short.newPage();
    await recordStates(shortPage);
    await shortPage.goto(PAGE);
    await decided(shortPage);
    expect(await states(shortPage)).toEqual(['hidden']);
    await short.close();

    // A window exactly one pixel taller than the specimen's top: its first row of pixels is in view.
    const tall = await browser.newContext({ viewport: { width, height: top + 1 } });
    const tallPage = await tall.newPage();
    await recordStates(tallPage);
    await tallPage.goto(PAGE);
    await tallPage.waitForLoadState('load');
    await decided(tallPage);
    await tallPage.waitForTimeout(100);
    expect(await states(tallPage)).toEqual(['done']);
    for (const card of await cards(tallPage)) expect(card).toEqual({ opacity: '1', transform: 'none', style: null });
    await tall.close();

    // Opened at the specimen (the browser scrolls to it before hydration): never hidden either.
    await recordStates(page);
    await page.goto(`${PAGE}#ds-reveal`);
    await decided(page);
    await page.waitForTimeout(100);
    expect(await states(page)).toEqual(['done']);
  });

  test('nothing in the first viewport starts invisible (M-T2, this page)', async ({ page }) => {
    await page.goto(PAGE);
    await page.waitForLoadState('load');
    await decided(page);
    await page.waitForTimeout(100);
    const faded = await page.evaluate(() => {
      const out: string[] = [];
      for (const element of document.querySelectorAll<HTMLElement>('body *')) {
        const own = [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim());
        if (!own) continue;
        const rect = element.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0 || rect.bottom <= 0 || rect.top >= innerHeight) continue;
        for (let node: HTMLElement | null = element; node; node = node.parentElement) {
          if (Number(getComputedStyle(node).opacity) < 1 && getComputedStyle(node).visibility !== 'hidden') {
            out.push(`${element.tagName} "${element.textContent!.trim().slice(0, 30)}" via ${node.tagName}.${node.className.toString().slice(0, 40)}`);
            break;
          }
          if (node.style.transform && node.hasAttribute('data-reveal')) out.push(`${element.tagName} moved by Reveal`);
        }
      }
      return out;
    });
    expect(faded).toEqual([]);
  });

  for (const source of ['system setting', 'site setting (ma:preferences:v1)'] as const) {
    test(`reduced motion, ${source}: static, no animation after scrolling to it`, async ({ browser, page }) => {
      const context = await browser.newContext({ viewport: page.viewportSize()!, reducedMotion: source === 'system setting' ? 'reduce' : 'no-preference' });
      const reduced = await context.newPage();
      if (source !== 'system setting') {
        await reduced.addInitScript(() => localStorage.setItem('ma:preferences:v1', JSON.stringify({ theme: 'light', textSize: 100, highContrast: false, reducedMotion: true })));
      }
      await recordStates(reduced);
      await reduced.goto(PAGE);
      await decided(reduced);
      expect(await states(reduced)).toEqual(['done']);
      await reduced.locator(SPECIMEN).evaluate((element) => element.scrollIntoView({ block: 'center' }));
      await reduced.waitForTimeout(400);
      expect(await revealAnimations(reduced)).toEqual([]);
      for (const card of await cards(reduced)) expect(card).toEqual({ opacity: '1', transform: 'none', style: null });
      await context.close();
    });
  }

  test('focus inside a hidden block shows it at once (M-T8)', async ({ page }) => {
    await page.goto(PAGE);
    await decided(page);
    expect(await page.locator(SPECIMEN).getAttribute('data-reveal')).toBe('hidden');
    const opacity = await page.locator(`${SPECIMEN} > li`).first().evaluate((item) => {
      item.tabIndex = -1;
      item.focus({ preventScroll: true });
      return getComputedStyle(item).opacity; // read synchronously, before the next frame
    });
    expect(opacity).toBe('1');
    expect(await page.locator(SPECIMEN).getAttribute('data-reveal')).toBe('done');
  });

  test('axe: the specimen once played, and under reduced motion', async ({ browser, page }) => {
    await page.goto(PAGE);
    await decided(page);
    await page.locator(SPECIMEN).evaluate((element) => element.scrollIntoView({ block: 'center' }));
    await page.waitForFunction((selector) => document.querySelector<HTMLElement>(selector)?.dataset.reveal === 'done', SPECIMEN);
    await expectNoAxeViolations(page, { include: SPECIMEN });
    const context = await browser.newContext({ viewport: page.viewportSize()!, reducedMotion: 'reduce' });
    const reduced = await context.newPage();
    await reduced.goto(PAGE);
    await decided(reduced);
    await expectNoAxeViolations(reduced, { include: SPECIMEN });
    await context.close();
  });

  test('printing shows a block that has not played (M-T7)', async ({ page }) => {
    await page.goto(PAGE);
    await decided(page);
    await page.evaluate(() => window.scrollTo(0, 600)); // a partial scroll: the specimen is still below
    expect(await page.locator(SPECIMEN).getAttribute('data-reveal')).toBe('hidden');
    await page.emulateMedia({ media: 'print' }); // print emulation fires no beforeprint: the CSS rule does it
    for (const card of await cards(page)) expect([card.opacity, card.transform]).toEqual(['1', 'none']);
    await page.emulateMedia({ media: 'screen' });
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    expect(await page.locator(SPECIMEN).getAttribute('data-reveal')).toBe('done');
    for (const card of await cards(page)) expect(card).toEqual({ opacity: '1', transform: 'none', style: null });
  });
});
