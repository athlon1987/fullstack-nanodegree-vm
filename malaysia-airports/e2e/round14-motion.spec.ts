import { expect, test, type Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';

/**
 * Round 14, motion foundation (spec 7.2 and 7.5; step A4). `Reveal` from `@/lib/motion` is checked on
 * the design-system page's live specimen (`#ds-reveal`, a staggered grid of three cards in the
 * Layout section, far below the fold): server HTML carries no hidden state; it stays hidden-free when
 * any part of it is in view at the first report; it fades and rises into place when scrolled to and
 * leaves no inline style; both reduced-motion settings keep it static; focus and print show it at
 * once. Runs on both projects (1440 x 900 and 390 x 844).
 *
 * Step A5 (spec 7.4 to 7.6) puts `Reveal` on the site's sections and card grids and adds the home
 * hero's scroll effect; the second half of this file checks M-T2, M-T3, M-T5, M-T6, M-T7, M-T8,
 * M-T10, M-T13 and M-T14 on the real pages (spec 10's listed pages where the test names them).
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
    // A5: hiding asked for Motion's animator (its own chunk); a reader takes longer than this to scroll.
    await page.waitForLoadState('networkidle');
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

/* ---- Step A5: Reveal across the site and the home hero's scroll effect ----------------------- */

/** Spec 10's listed pages. */
const LISTED = [
  '/en', '/ms', '/en/kul', '/en/pen', '/en/kul/flights', '/ms/kul/flights', '/en/kul/shop-dine', '/ms/kul/shop-dine',
  '/en/kul/shop-dine/charlotte-tilbury', '/en/kul/lounges', '/en/kul/facilities', '/en/kul/parking', '/en/kul/transit',
  '/en/help', '/en/corporate/leadership', '/en/guides', '/en/notices', '/en/credits', '/en/about-this-prototype',
];

/**
 * Listed pages with no reveal block: the board, an outlet and the credits (round 14), and since round 15
 * (spec 3.3, 3.8; B1, B4, I2) the hubs and the section pages, which are rows and closed disclosures with
 * no grid below the fold. Nothing on them starts hidden (M-T2's first checks). The directory has reveals
 * again since round 15 (B2: each A to Z group and the "Show all" group, `data-reveal-group`).
 */
const NO_REVEAL_PAGES = /\/(flights|shop-dine\/[^/]+|credits|kul|pen|kul\/(lounges|facilities|parking|transit))$/;

/** The site preferences store (`ma:preferences:v1`) with the site's own "Reduce motion" on. */
const SITE_REDUCED = JSON.stringify({ theme: 'light', textSize: 100, highContrast: false, reducedMotion: true });

/**
 * In the page: every element in the window with text of its own (decorative art, `aria-hidden`, and
 * text made invisible on purpose, `visibility: hidden`, aside) that is below opacity 1 on itself or an
 * ancestor, or that a reveal has moved (an inline transform inside a `[data-reveal]` block). M-T2.
 */
function installFadedProbe(): void {
  const faded = (): string[] => {
    const out: string[] = [];
    for (const element of document.querySelectorAll<HTMLElement>('body *')) {
      if (element.closest('[aria-hidden="true"]')) continue;
      const own = [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim());
      if (!own) continue;
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0 || rect.bottom <= 0 || rect.top >= innerHeight || rect.right <= 0 || rect.left >= innerWidth) continue;
      if (getComputedStyle(element).visibility === 'hidden') continue;
      const label = `${element.tagName} "${element.textContent!.trim().slice(0, 40)}"`;
      for (let node: HTMLElement | null = element; node; node = node.parentElement) {
        const opacity = Number(getComputedStyle(node).opacity);
        // Round 15 (A1): a design tint is not a hidden start. A static class below 1 (a filter chip's
        // count at 75 %) is left alone unless it is faint (under 0.5); anything a reveal or an inline
        // style fades still counts at any value.
        const motion = node.hasAttribute('data-reveal') || Boolean(node.style.opacity);
        if (opacity < 1 && (motion || opacity < 0.5)) {
          out.push(`${label} at opacity ${getComputedStyle(node).opacity} via ${node.tagName}[data-reveal=${node.getAttribute('data-reveal')}].${node.className.toString().slice(0, 50)}`);
          break;
        }
        if (node.style.transform && node.closest('[data-reveal]')) {
          out.push(`${label} moved by a reveal (${node.style.transform})`);
          break;
        }
      }
    }
    return out;
  };
  const w = window as unknown as { __faded: () => string[]; __firstFrames: string[]; __decisions: number };
  w.__faded = faded;
  w.__firstFrames = [];
  w.__decisions = 0;
  // The first frame after each reveal decision (hydration, and a lazily mounted block's own).
  let pending = false;
  new MutationObserver((records) => {
    if (!records.some((record) => (record.oldValue ?? '') === '')) return;
    w.__decisions += 1;
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      w.__firstFrames.push(...faded());
    });
  }).observe(document, { attributes: true, subtree: true, attributeFilter: ['data-reveal'], attributeOldValue: true });
}

/** Waits until every reveal on the page has taken its first decision (none left at the server's ""). */
const allDecided = (page: Page) => page.waitForFunction(() => document.querySelectorAll('[data-reveal=""]').length === 0, undefined, { timeout: 15_000 });

/**
 * Scrolls to the end in steps of most of a window (so every block passes through the window), or in
 * at most `steps` steps on a very long page (the credits list is about 60 windows tall on a phone).
 */
async function scrollToEnd(page: Page, pause = 120, steps = 200): Promise<void> {
  for (let step = 0; step < 400; step += 1) {
    const done = await page.evaluate((steps) => {
      const before = window.scrollY;
      window.scrollBy(0, Math.round(Math.max(innerHeight * 0.8, document.documentElement.scrollHeight / steps)));
      return window.scrollY === before && Math.ceil(window.scrollY + innerHeight) >= document.documentElement.scrollHeight - 1;
    }, steps);
    await page.waitForTimeout(pause);
    if (done) return;
  }
}

/** WAAPI animations (Reveal's and Motion's; CSS animations and transitions are not WAAPI) and scroll-driven ones. */
const motionAnimations = (page: Page) =>
  page.evaluate(() =>
    document.getAnimations().flatMap((animation) => {
      const effect = animation.effect as KeyframeEffect | null;
      const properties = [...new Set((effect?.getKeyframes() ?? []).flatMap((frame) => Object.keys(frame)))].filter((key) => !['offset', 'easing', 'composite', 'computedOffset'].includes(key));
      // A scroll or view timeline is any timeline that is not the document's clock.
      const scrollDriven = !!animation.timeline && !(animation.timeline instanceof DocumentTimeline);
      const waapi = !(animation instanceof CSSAnimation) && !(animation instanceof CSSTransition);
      const target = effect?.target as Element | null;
      const name = animation instanceof CSSAnimation ? animation.animationName : '';
      return [{ properties, scrollDriven, waapi, name, state: animation.playState, target: target ? `${target.tagName}.${target.className.toString().slice(0, 40)}` : '' }];
    }),
  );

test.describe('Reveal across the site (round 14, A5)', () => {
  for (const path of LISTED) {
    test(`M-T2 nothing in the first viewport starts invisible: ${path}`, async ({ browser, page }, testInfo) => {
      test.setTimeout(90_000);
      const { width, height } = page.viewportSize()!;
      // The project's window, and a short one (spec 10: 1440 x 700 and 390 x 600).
      for (const viewport of [{ width, height }, { width, height: testInfo.project.name === 'desktop' ? 700 : 600 }]) {
        const context = await browser.newContext({ viewport, ...(testInfo.project.name === 'phone' ? { isMobile: true, hasTouch: true, deviceScaleFactor: 1 } : {}) });
        const tab = await context.newPage();
        await tab.addInitScript(installFadedProbe);
        await tab.goto(path);
        await tab.waitForLoadState('load');
        await allDecided(tab);
        await tab.waitForTimeout(100);
        const atLoad = await tab.evaluate(() => (window as unknown as { __faded: () => string[] }).__faded());
        const firstFrames = await tab.evaluate(() => (window as unknown as { __firstFrames: string[] }).__firstFrames);
        const decisions = await tab.evaluate(() => (window as unknown as { __decisions: number }).__decisions);
        expect(atLoad, `${path} at ${viewport.width} x ${viewport.height}, load + 100 ms`).toEqual([]);
        expect(firstFrames, `${path} at ${viewport.width} x ${viewport.height}, the frame after each decision`).toEqual([]);
        // The other pages of the list have reveals (the probe watched them decide), and none is nested.
        if (!NO_REVEAL_PAGES.test(path)) expect(decisions, `${path}: reveals decided`).toBeGreaterThan(0);
        else expect(await tab.locator('[data-reveal]').count(), `${path}: no reveal block`).toBe(0);
        expect(await tab.locator('[data-reveal] [data-reveal]').count(), `${path}: no reveal inside another`).toBe(0);
        await context.close();
      }
    });
  }

  test('M-T3 server HTML of every sitemap page: reveals carry no style, nothing hidden by motion', async ({ request }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the server HTML is the same for every browser');
    test.setTimeout(300_000);
    const sitemap = await (await request.get('/sitemap.xml')).text();
    const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
    expect(paths.length).toBeGreaterThan(200);
    const failures: string[] = [];
    let reveals = 0;
    const queue = [...paths];
    await Promise.all(
      Array.from({ length: 4 }, async () => {
        for (let path = queue.shift(); path; path = queue.shift()) {
          const html = await (await request.get(path)).text();
          const tags = html.match(/<[a-z]+\b[^>]*\sdata-reveal=[^>]*>/g) ?? [];
          reveals += tags.length;
          for (const tag of tags) {
            if (!tag.includes('data-reveal=""') || /\sstyle=/.test(tag)) failures.push(`${path}: ${tag.slice(0, 120)}`);
          }
          // No inline hidden state from motion anywhere: no opacity 0 and no vertical translate or scale
          // in a style attribute. (The one inline opacity 0 the site has is not motion: the native input
          // a Radix control keeps for forms, `position:absolute;pointer-events:none;opacity:0;...
          // translateX(-100%)`, hidden from everyone; it is recognised by its pointer-events.)
          for (const style of html.match(/\sstyle="[^"]*"/g) ?? []) {
            const hiddenInput = /pointer-events:\s*none/.test(style) && /translateX\(-100%\)/.test(style);
            if ((/opacity:\s*0(?![.\d])/i.test(style) && !hiddenInput) || /translateY|translate3d|scale\(/i.test(style)) failures.push(`${path}: ${style.slice(0, 120)}`);
          }
        }
      }),
    );
    expect(failures).toEqual([]);
    // A5's build: 838 reveals over the 306 pages, so the check above read real ones. Round 15 (spec 3.3,
    // 3.8; I2): the hubs and the section pages have no reveal block, and 80 remain over the 300 pages
    // (notices, guides, About, help, leadership, the home, the directories); the check still reads them.
    expect(reveals, 'reveals in the server HTML of the sitemap pages').toBeGreaterThan(40);
  });

  for (const source of ['system setting', 'site setting (ma:preferences:v1)'] as const) {
    for (const path of LISTED) {
      test(`M-T5 reduced motion, ${source}: static after scrolling to the end of ${path}`, async ({ browser, page }) => {
        test.setTimeout(120_000);
        const context = await browser.newContext({ viewport: page.viewportSize()!, reducedMotion: source === 'system setting' ? 'reduce' : 'no-preference' });
        const tab = await context.newPage();
        if (source !== 'system setting') await tab.addInitScript((value) => localStorage.setItem('ma:preferences:v1', value), SITE_REDUCED);
        await tab.goto(path);
        await tab.waitForLoadState('load');
        await allDecided(tab);
        await scrollToEnd(tab, 60, 40);
        await tab.waitForTimeout(300);
        const animations = await motionAnimations(tab);
        expect(animations.filter((animation) => animation.waapi && animation.properties.some((key) => key === 'transform' || key === 'opacity')), 'Reveal or Motion animations').toEqual([]);
        // Scroll-driven animations: none that moves anything. (The board's Demo label is switched by a
        // view timeline, `board-demo-hidden`, which animates `visibility` only: a state, not motion.)
        expect(animations.filter((animation) => animation.scrollDriven && animation.properties.some((key) => key !== 'visibility')), 'scroll-driven motion').toEqual([]);
        const states = await tab.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('[data-reveal]')].flatMap((element) =>
            element.dataset.reveal !== 'done' || Number(getComputedStyle(element).opacity) < 1 || [...element.children].some((child) => Number(getComputedStyle(child).opacity) < 1)
              ? [`${element.tagName}[data-reveal=${element.dataset.reveal}].${element.className.slice(0, 40)}`]
              : [],
          ),
        );
        expect(states, 'every reveal done at opacity 1').toEqual([]);
        await context.close();
      });
    }
  }

  // Round 15 (I2): the help centre's contact list became one contact row and the hub's contact cards
  // left (spec 3.14, 4.4); the help centre's one grid now sits inside the first 900 px. The grids below
  // the fold that play are About this prototype's steps (C5) and the home's six airport tiles (A6).
  for (const [path, selector] of [
    ['/en/about-this-prototype', 'ol[data-reveal].legal-steps'],
    ['/en', 'ul[data-reveal][data-proportion="home-airports"]'],
  ] as const) {
    test(`M-T6 a grid below the fold plays when scrolled to and ends with no inline style: ${path}`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState('load');
      await allDecided(page);
      const grid = page.locator(selector).first();
      expect(await grid.getAttribute('data-reveal')).toBe('hidden');
      await page.waitForLoadState('networkidle'); // Motion's animator, requested when the first block hid
      // The page's own clock (not the test's round trips): when the grid starts playing and when it is done.
      await grid.evaluate((element) => {
        const times: Record<string, number> = {};
        (window as unknown as { __gridTimes: Record<string, number> }).__gridTimes = times;
        new MutationObserver(() => (times[element.getAttribute('data-reveal') ?? ''] ??= performance.now())).observe(element, { attributes: true, attributeFilter: ['data-reveal'] });
      });
      await grid.evaluate((element) => element.scrollIntoView({ block: 'center' }));
      await page.waitForFunction((element) => element!.getAttribute('data-reveal') !== 'hidden', await grid.elementHandle(), { polling: 'raf' });
      const running = await grid.evaluate((element) =>
        document
          .getAnimations()
          .filter((animation) => !(animation instanceof CSSAnimation) && !(animation instanceof CSSTransition))
          .filter((animation) => element.contains((animation.effect as KeyframeEffect | null)?.target as Element))
          .map((animation) => {
            const timing = (animation.effect as KeyframeEffect).getTiming();
            return { properties: Object.keys((animation.effect as KeyframeEffect).getKeyframes()[0] ?? {}), end: Number(timing.delay ?? 0) + Number(timing.duration) };
          }),
      );
      expect(running.length, 'an animation per card').toBeGreaterThan(0);
      expect(running.flatMap((animation) => animation.properties)).toEqual(expect.arrayContaining(['opacity', 'transform']));
      // As specified, the last card ends 1 s after the first starts at the most: 700 ms, 60 ms apart,
      // the sixth and later sharing the sixth's 300 ms delay.
      expect(Math.max(...running.map((animation) => animation.end)), 'the longest delay and duration').toBeLessThanOrEqual(1_000);
      await page.waitForFunction((element) => element!.getAttribute('data-reveal') === 'done', await grid.elementHandle(), { timeout: 2_000 });
      const times = await page.evaluate(() => (window as unknown as { __gridTimes: Record<string, number> }).__gridTimes);
      // Measured on the page's clock: the 1 s above, and the frame or two in which the browser settles
      // the animations' promises and the reveal hands the styles back.
      expect(times.done - times.playing, 'finished within 1 s of starting (and a frame or two)').toBeLessThan(1_100);
      const after = await grid.evaluate((element) => [element, ...element.children].map((node) => ({ opacity: getComputedStyle(node).opacity, transform: getComputedStyle(node).transform, style: node.getAttribute('style') })));
      for (const item of after) expect(item).toEqual({ opacity: '1', transform: 'none', style: null });
    });
  }

  test('M-T7 print after a partial scroll: every reveal at opacity 1 (/en)', async ({ page }) => {
    await page.goto('/en');
    await page.waitForLoadState('load');
    await allDecided(page);
    // Round 15 (spec 3.2): the home is about 2,800 px; half a window down leaves the airport tiles waiting.
    await page.evaluate(() => window.scrollTo(0, innerHeight * 0.5));
    await page.waitForTimeout(200);
    expect(await page.locator('[data-reveal="hidden"]').count(), 'blocks still waiting below').toBeGreaterThan(0);
    await page.emulateMedia({ media: 'print' });
    const notShown = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('[data-reveal]')].flatMap((element) =>
        [element, ...element.children, ...element.querySelectorAll('[data-reveal-photo]')].flatMap((node) => {
          const style = getComputedStyle(node);
          return Number(style.opacity) < 1 || style.transform !== 'none' ? [`${node.tagName}.${node.className.toString().slice(0, 40)}: ${style.opacity} ${style.transform}`] : [];
        }),
      ),
    );
    expect(notShown).toEqual([]);
    await page.emulateMedia({ media: 'screen' });
  });

  // Round 15 (I2): the hub has no reveal block (B1); the home's airport tiles are below the fold.
  test('M-T8 Tab into a block that has not played shows it before the next frame (/en)', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'keyboard');
    await page.goto('/en');
    await page.waitForLoadState('load');
    await allDecided(page);
    // The first link of a hidden block, and the focusable element just before it in the document.
    const prepared = await page.evaluate(() => {
      const focusable = [...document.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea')].filter((element) => element.getClientRects().length > 0 && !element.closest('[inert]'));
      const index = focusable.findIndex((element) => element.closest('[data-reveal="hidden"]'));
      if (index < 1) return null;
      const block = focusable[index].closest<HTMLElement>('[data-reveal]')!;
      block.setAttribute('data-e2e-block', '');
      focusable[index - 1].focus({ preventScroll: true });
      const w = window as unknown as { __onFocus: { state: string; opacity: string; inBlock: boolean } | null };
      w.__onFocus = null;
      document.addEventListener(
        'focusin',
        (event) => {
          const target = block.firstElementChild!;
          // Read synchronously in the event: before the next frame.
          w.__onFocus = { state: block.dataset.reveal ?? '', opacity: getComputedStyle(target).opacity, inBlock: block.contains(event.target as Node) };
        },
        { once: true },
      );
      return block.dataset.reveal;
    });
    expect(prepared).toBe('hidden');
    await page.keyboard.press('Tab');
    const seen = await page.evaluate(() => (window as unknown as { __onFocus: unknown }).__onFocus);
    expect(seen).toEqual({ state: 'done', opacity: '1', inBlock: true });
  });

  for (const path of ['/en', '/en/kul', '/en/parking']) {
    test(`M-T10 text over media never fades: ${path}`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.addInitScript(() => {
        const log: string[] = [];
        (window as unknown as { __mediaFades: string[] }).__mediaFades = log;
        const animate = Element.prototype.animate;
        const textOverMedia = (element: Element) => !!element.textContent?.trim() && (!!element.closest('.on-media') || !!element.querySelector('.on-media'));
        Element.prototype.animate = function (this: Element, keyframes, options) {
          const frames = Array.isArray(keyframes) ? keyframes : keyframes ? [keyframes] : [];
          const fades = frames.some((frame) => 'opacity' in (frame as object)) || (!Array.isArray(keyframes) && keyframes != null && 'opacity' in keyframes);
          if (fades && textOverMedia(this)) log.push(`WAAPI ${this.tagName}.${this.className.toString().slice(0, 50)}`);
          return animate.call(this, keyframes, options);
        };
      });
      await page.goto(path);
      await page.waitForLoadState('load');
      await allDecided(page);
      const cssFades = new Set<string>();
      for (let step = 0; step < 60; step += 1) {
        const [found, end] = await page.evaluate(() => {
          const hits = document.getAnimations().flatMap((animation) => {
            const effect = animation.effect as KeyframeEffect | null;
            const target = effect?.target as Element | null;
            if (!target || !(animation instanceof CSSAnimation)) return [];
            const fades = effect!.getKeyframes().some((frame) => 'opacity' in frame);
            return fades && target.textContent?.trim() && (target.closest('.on-media') || target.querySelector('.on-media')) ? [`CSS ${animation.animationName} on ${target.tagName}`] : [];
          });
          window.scrollBy(0, Math.round(innerHeight * 0.7));
          return [hits, Math.ceil(window.scrollY + innerHeight) >= document.documentElement.scrollHeight - 1] as const;
        });
        found.forEach((hit) => cssFades.add(hit));
        await page.waitForTimeout(150);
        if (end) break;
      }
      await page.waitForTimeout(1500);
      expect(await page.evaluate(() => (window as unknown as { __mediaFades: string[] }).__mediaFades)).toEqual([]);
      expect([...cssFades]).toEqual([]);
    });
  }

  test('M-T13 the home hero: identity at scroll 0, transformed as it scrolls out, never under reduced motion', async ({ browser, page }) => {
    // The identity, as the browser reports it: `none` with no animation (reduced motion), the identity
    // matrix while the scroll-driven animation holds its 0 % keyframe (`fill-mode: both`, spec 7.4).
    const IDENTITY = ['none', 'matrix(1, 0, 0, 1, 0, 0)'];
    const transforms = (target: Page) =>
      target.evaluate((identity) => ['[data-hero-picture]', '[data-hero-words]'].map((selector) => {
        const transform = getComputedStyle(document.querySelector(selector)!).transform;
        return identity.includes(transform) ? 'identity' : transform;
      }), IDENTITY);
    await page.goto('/en');
    await page.waitForLoadState('load');
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    expect(await transforms(page), 'at scroll 0 after load').toEqual(['identity', 'identity']);
    const hero = await page.locator('[data-hero-under-header]').boundingBox();
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(hero!.y + hero!.height * 0.6));
    await page.waitForTimeout(200);
    const [picture, words] = await transforms(page);
    // Under reduced motion there is no animation at all: `none` exactly (checked below).
    const scale = Number(/matrix\(([^,]+)/.exec(picture)?.[1]);
    const rise = Number(/matrix\((?:[^,]+,){5}\s*([^)]+)\)/.exec(words)?.[1]);
    expect(scale, `the picture grows (${picture})`).toBeGreaterThan(1.005);
    expect(scale).toBeLessThanOrEqual(1.06);
    expect(rise, `the words rise (${words})`).toBeLessThan(-1);
    expect(rise).toBeGreaterThanOrEqual(-32);
    // Text over the picture moves, never fades.
    expect(await page.locator('[data-hero-words]').evaluate((element) => getComputedStyle(element).opacity)).toBe('1');

    for (const source of ['system setting', 'site setting'] as const) {
      const context = await browser.newContext({ viewport: page.viewportSize()!, reducedMotion: source === 'system setting' ? 'reduce' : 'no-preference' });
      const reduced = await context.newPage();
      if (source === 'site setting') await reduced.addInitScript((value) => localStorage.setItem('ma:preferences:v1', value), SITE_REDUCED);
      await reduced.goto('/en');
      await reduced.waitForLoadState('load');
      const none = () => reduced.evaluate(() => ['[data-hero-picture]', '[data-hero-words]'].map((selector) => getComputedStyle(document.querySelector(selector)!).transform));
      expect(await none(), `${source}: at scroll 0`).toEqual(['none', 'none']);
      await reduced.evaluate((y) => window.scrollTo(0, y), Math.round(hero!.y + hero!.height * 0.6));
      await reduced.waitForTimeout(200);
      expect(await none(), `${source}: scrolled`).toEqual(['none', 'none']);
      const scrollDriven = await reduced.evaluate(() =>
        document
          .getAnimations()
          .filter((animation) => animation.timeline && !(animation.timeline instanceof DocumentTimeline))
          .map((animation) => (animation as CSSAnimation).animationName),
      );
      expect(scrollDriven.filter((name) => name.startsWith('hero-exit')), `${source}: no scroll-driven hero animation`).toEqual([]);
      await context.close();
    }
  });

  test('M-T13 on tall windows (polish X3): identity at scroll 0 where the hero ends above the window foot', async ({ browser }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'sets its own desktop window sizes');
    // The hero's view timeline used the page's scroll padding (header + 1rem) as its inset, so on a
    // window taller than the hero's foot the exit range had begun at scroll 0 (1.0004, -0.23 px).
    const IDENTITY = ['none', 'matrix(1, 0, 0, 1, 0, 0)'];
    for (const viewport of [{ width: 1920, height: 1080 }, { width: 1440, height: 1200 }, { width: 1280, height: 1400 }, { width: 2560, height: 1440 }, { width: 1440, height: 900 }]) {
      const context = await browser.newContext({ viewport, reducedMotion: 'no-preference' });
      const page = await context.newPage();
      await page.goto('/en');
      await page.waitForLoadState('load');
      await page.waitForTimeout(1200);
      const where = `${viewport.width} x ${viewport.height}`;
      const read = () => page.evaluate(() => ['[data-hero-picture]', '[data-hero-words]'].map((selector) => getComputedStyle(document.querySelector(selector)!).transform));
      expect(await page.evaluate(() => window.scrollY), where).toBe(0);
      const atTop = await read();
      expect(atTop.every((value) => IDENTITY.includes(value)), `${where}: at scroll 0 (${atTop.join(' | ')})`).toBe(true);
      // Once the hero passes under the header it moves: the effect is still there.
      const hero = await page.locator('[data-hero-under-header]').boundingBox();
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(hero!.y + hero!.height * 0.6));
      await page.waitForTimeout(200);
      const [picture] = await read();
      expect(Number(/matrix\(([^,]+)/.exec(picture)?.[1]), `${where}: the picture grows once scrolled (${picture})`).toBeGreaterThan(1.005);
      await context.close();
    }
  });

  test('M-T14 home, another page, back (client navigation): nothing replays, nothing left faded', async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto('/en');
    await page.waitForLoadState('load');
    await allDecided(page);
    // Part of the page seen (round 15: the home is about 2,800 px, so half a window down; the airport
    // tiles still waiting), then away by a client navigation.
    await page.evaluate(() => window.scrollTo(0, innerHeight * 0.5));
    await page.waitForTimeout(1500);
    expect(await page.locator('[data-reveal="hidden"]').count(), 'blocks still waiting below').toBeGreaterThan(0);
    const marked = await page.evaluate(() => {
      (window as unknown as { __sameDocument: boolean }).__sameDocument = true;
      return true;
    });
    expect(marked).toBe(true);
    // Round 15 (spec 2.7): on a phone the footer's links sit under closed headings; open Help as a visitor would.
    const help = page.locator('a[href="/en/help"]:visible');
    if ((await help.count()) === 0) await page.locator('[data-footer-directory="folded"] details[data-footer-column="help"] summary').click();
    await help.first().click();
    await page.waitForURL('**/en/help');
    await page.goBack();
    await page.waitForURL(/\/en$/);
    // The same document (a client navigation, the home kept by <Activity>), not a reload.
    expect(await page.evaluate(() => (window as unknown as { __sameDocument?: boolean }).__sameDocument)).toBe(true);
    await page.waitForTimeout(300);
    const problems = await page.evaluate(() => {
      const reveals = [...document.querySelectorAll<HTMLElement>('main [data-reveal]')].filter((element) => element.getClientRects().length > 0);
      const running = document.getAnimations().filter((animation) => !(animation instanceof CSSAnimation) && !(animation instanceof CSSTransition) && animation.playState === 'running');
      return reveals.flatMap((element) => {
        const out: string[] = [];
        if (element.dataset.reveal !== 'done') out.push(`${element.className.slice(0, 40)}: ${element.dataset.reveal}`);
        for (const node of [element, ...element.children]) if (Number(getComputedStyle(node).opacity) < 1) out.push(`${node.tagName}.${node.className.toString().slice(0, 40)} at ${getComputedStyle(node).opacity}`);
        if (running.some((animation) => element.contains((animation.effect as KeyframeEffect | null)?.target as Element))) out.push(`${element.className.slice(0, 40)}: animating`);
        return out;
      });
    });
    expect(problems).toEqual([]);
  });
});
