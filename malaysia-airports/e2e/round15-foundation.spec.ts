import { expect, test, type Page } from '@playwright/test';

/**
 * Round 15, foundation stream S0 (docs/design/round15-spec.md 7.3, steps S0.3 and S0.5): the shared
 * machinery the streams build on, checked in the browser before any stream uses it.
 *
 * - HO-T7 (default `MA_DEMO_ALERT=home`): the demonstration strip shows on `/en`, `/ms` and the
 *   notices pages only, also after client navigation (Next.js keeps the previous route mounted but
 *   hidden), one 44 px line at 390 px in both languages (LG-T5) with the phone text, and without
 *   the severity word.
 * - The page type on `<html data-page>` and the scroll padding per page type (LN-1c).
 * - The header's scroll states on local-nav pages (LN-T3, CLS-T3, RM-T1), driven here by a stand-in
 *   local nav and page type because the airport and corporate local navs arrive with B1 and C2.
 * - Overlay enter and exit states (RT-5, RM-T1), the scripting-off reveal group (J4) and the radio
 *   switch, and the shared tiles (88 / 112 px, equal heights, the mockup's radius and shadow).
 *
 * Run against a production build with MA_DEMO_ALERT unset. The markup injected into pages is the
 * markup the shared parts render (src/components/common), so the global stylesheet is what is tested.
 */

const SHORT = { en: 'Critical alerts show here.', ms: 'Amaran kritikal di sini.' } as const;
const FULL = { en: 'Example only: a critical disruption would be announced here.', ms: 'Contoh sahaja: gangguan kritikal akan diumumkan di sini.' } as const;

/** The strip is in every page's HTML; this is whether it is shown. */
const stripShown = (page: Page) => page.locator('[data-alert-strip]').first().isVisible();

async function settle(page: Page) {
  await page.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
}

/** Waits until a wheel scroll (smooth in Chromium) has come to rest. */
async function scrolled(page: Page) {
  let last = -1;
  await expect
    .poll(async () => {
      const y = await page.evaluate(() => Math.round(window.scrollY));
      const still = y === last;
      last = y;
      return still;
    }, { intervals: [120] })
    .toBe(true);
}

/** The site's own reduced-motion setting, stored before the first paint (as the display panel stores it). */
async function siteReducedMotion(page: Page) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('ma:preferences:v1', JSON.stringify({ theme: 'light', textSize: 100, highContrast: false, reducedMotion: true }));
    } catch {
      /* storage blocked */
    }
  });
}

test.describe('HO-T7: the demonstration strip on the home and notices pages only', () => {
  for (const path of ['/en', '/ms', '/en/notices', '/ms/notices']) {
    test(`shown on ${path}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('[data-alert-strip]')).toBeVisible();
      await expect(page.locator('[data-alert-strip]')).toHaveAttribute('data-alert-pages', 'home');
    });
  }

  for (const path of ['/en/kul', '/en/kul/transport', '/en/help', '/ms/help', '/en/corporate', '/en/guides/departing', '/en/no-such-page']) {
    test(`hidden on ${path}`, async ({ page }) => {
      await page.goto(path);
      await settle(page);
      expect(await stripShown(page)).toBe(false);
    });
  }

  test('hidden before hydration too: the server HTML of an inner page shows no strip', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/en/help');
    expect(await stripShown(page)).toBe(false);
    await page.goto('/en');
    expect(await stripShown(page)).toBe(true);
    await context.close();
  });

  test('client navigation: away from home it goes, back home it returns', async ({ page }) => {
    await page.goto('/en');
    await settle(page);
    await expect(page.locator('html')).toHaveAttribute('data-page', 'home');
    expect(await stripShown(page)).toBe(true);
    // A client navigation to an inner page (the header's or the bottom bar's Flights).
    await page.locator('a[href="/en/flights"]:visible').first().click();
    await page.waitForURL('**/en/flights');
    await expect(page.locator('html')).toHaveAttribute('data-page', 'page');
    await expect.poll(() => stripShown(page)).toBe(false);
    await page.goBack();
    await page.waitForURL(/\/en$/);
    await expect(page.locator('html')).toHaveAttribute('data-page', 'home');
    await expect.poll(() => stripShown(page)).toBe(true);
  });

  test('one 44 px line at 390 px with the phone text, no severity word (LG-T5, HO-6)', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    for (const lang of ['en', 'ms'] as const) {
      await page.goto(`/${lang}`);
      await settle(page);
      const strip = page.locator('[data-alert-strip]');
      const box = await strip.boundingBox();
      expect(box?.height, lang).toBeLessThanOrEqual(44);
      await expect(strip.getByText(SHORT[lang], { exact: true })).toBeVisible();
      await expect(strip.getByText(FULL[lang], { exact: true })).toBeHidden();
      const line = await strip.locator('p').innerText();
      expect(line.trim().startsWith(SHORT[lang]), line).toBe(true);
      await expect(strip.locator('[data-provenance="demo"]')).toBeVisible();
    }
    await context.close();
  });

  test('the full example text at 1440 px', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto('/en');
    const strip = page.locator('[data-alert-strip]');
    await expect(strip.getByText(FULL.en, { exact: true })).toBeVisible();
    await expect(strip.getByText(SHORT.en, { exact: true })).toBeHidden();
    expect((await strip.boundingBox())?.height).toBeLessThanOrEqual(44);
    await context.close();
  });

  test('the notices page panel: two lines, its Demo label, the strip lands on it', async ({ page }) => {
    await page.goto('/en/notices#demo-critical-alert');
    const panel = page.locator('#demo-critical-alert');
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('heading', { level: 2 })).toHaveText('Example of a critical alert');
    await expect(panel.locator('[data-tag][data-provenance="demo"]')).toHaveCount(1);
    await expect(panel.locator('p')).toHaveCount(1);
  });
});

test.describe('page types and scroll padding (LN-1c)', () => {
  test('html[data-page] follows the visible page; scroll padding is the sticky stack plus 1rem', async ({ page }, info) => {
    const desktop = info.project.name === 'desktop';
    const header = desktop ? 60 : 56;
    const localNav = desktop ? 52 : 48;
    await page.goto('/en/help');
    await settle(page);
    const padding = () => page.evaluate(() => getComputedStyle(document.documentElement).scrollPaddingTop);
    // No page type claimed on a first load: nothing written (CSS reads the server markers).
    await expect(page.locator('html')).not.toHaveAttribute('data-page', /.*/);
    expect(await padding()).toBe(`${header + 16}px`);
    expect(Math.round((await page.locator('[data-site-header]').boundingBox())!.height)).toBe(header);
    await page.evaluate(() => document.documentElement.setAttribute('data-page', 'airport'));
    expect(await padding()).toBe(`${header + localNav + 16}px`);
    await page.evaluate(() => document.documentElement.setAttribute('data-scroll-chrome', 'hidden'));
    expect(await padding()).toBe(`${localNav + 16}px`);
    await page.evaluate(() => document.documentElement.setAttribute('data-page', 'directory'));
    expect(await padding()).toBe(`${localNav + 45 + 16}px`);
  });
});

/** A stand-in for B1's local nav: first in <main>, so it sticks for the whole page. */
async function addLocalNav(page: Page) {
  await page.evaluate(() => {
    const nav = document.createElement('nav');
    nav.setAttribute('data-local-nav', '');
    nav.setAttribute('aria-label', 'Test sections');
    nav.style.cssText = 'height: var(--local-nav-h); background: #fff; border-bottom: 1px solid #e2e5ec';
    nav.innerHTML = '<a href="#main">Sections</a>';
    document.querySelector('main')?.prepend(nav);
    document.documentElement.setAttribute('data-page', 'airport');
  });
}

const rect = (page: Page, selector: string) => page.evaluate((s) => {
  const box = document.querySelector(s)!.getBoundingClientRect();
  return { top: Math.round(box.top), bottom: Math.round(box.bottom), height: Math.round(box.height) };
}, selector);

test.describe('the header on local-nav pages (LN-T3, CLS-T3, RM-T1)', () => {
  test.use({ reducedMotion: 'reduce' });

  test('600 px down: header out of view, local nav at the top; 100 px up: header back above it', async ({ page }, info) => {
    const desktop = info.project.name === 'desktop';
    await page.goto('/en/help');
    await settle(page);
    await addLocalNav(page);
    await expect(page.locator('html')).toHaveAttribute('data-scroll-chrome', 'top');
    await page.mouse.wheel(0, 600);
    await scrolled(page);
    await expect(page.locator('html')).toHaveAttribute('data-scroll-chrome', 'hidden');
    expect((await rect(page, '[data-site-header]')).bottom).toBeLessThanOrEqual(0);
    expect((await rect(page, '[data-local-nav]')).top).toBe(0);
    // Under reduced motion nothing animates (RM-T1).
    expect(await page.evaluate(() => document.getAnimations().filter((animation) => (animation as CSSTransition).transitionProperty === 'transform').length)).toBe(0);
    await page.mouse.wheel(0, -100);
    await scrolled(page);
    await expect(page.locator('html')).toHaveAttribute('data-scroll-chrome', 'revealed');
    const header = await rect(page, '[data-site-header]');
    expect(header.top).toBe(0);
    expect((await rect(page, '[data-local-nav]')).top).toBe(header.height);
    if (!desktop) {
      // Phones: the bottom bar stays fixed in this mode.
      const bar = await rect(page, '[data-mobile-bar]');
      expect(bar.bottom).toBe(844);
    }
    // Back on a plain page type the state goes and the header simply stays sticky.
    await page.evaluate(() => document.documentElement.setAttribute('data-page', 'page'));
    await expect(page.locator('html')).not.toHaveAttribute('data-scroll-chrome', /.*/);
    await page.mouse.wheel(0, 600);
    await scrolled(page);
    expect((await rect(page, '[data-site-header]')).top).toBe(0);
  });
});

test.describe('the header on local-nav pages with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('slides with a transform transition and shifts nothing (CLS-T3)', async ({ page }) => {
    await page.goto('/en/help');
    await settle(page);
    await addLocalNav(page);
    await page.evaluate(() => {
      (window as unknown as { __shifts: number }).__shifts = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!entry.hadRecentInput) (window as unknown as { __shifts: number }).__shifts += entry.value;
      }).observe({ type: 'layout-shift', buffered: false });
    });
    const transitions = page.evaluate(
      () =>
        new Promise<string[]>((resolve) => {
          const seen: string[] = [];
          document.addEventListener('transitionrun', (event) => seen.push(`${(event.target as Element).hasAttribute('data-site-header') ? 'header' : (event.target as Element).hasAttribute('data-local-nav') ? 'nav' : 'other'}:${event.propertyName}`));
          setTimeout(() => resolve(seen), 1500);
        }),
    );
    await page.mouse.wheel(0, 600);
    await scrolled(page);
    await expect(page.locator('html')).toHaveAttribute('data-scroll-chrome', 'hidden');
    expect(await transitions).toEqual(expect.arrayContaining(['header:transform', 'nav:transform']));
    await page.mouse.wheel(0, -120);
    await scrolled(page);
    await expect(page.locator('html')).toHaveAttribute('data-scroll-chrome', 'revealed');
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => (window as unknown as { __shifts: number }).__shifts)).toBe(0);
  });

  test('the site setting alone (data-motion="reduce") also turns the transition off', async ({ page }) => {
    await siteReducedMotion(page);
    await page.goto('/en/help');
    await settle(page);
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');
    await addLocalNav(page);
    const transitions = page.evaluate(
      () =>
        new Promise<string[]>((resolve) => {
          const seen: string[] = [];
          document.addEventListener('transitionrun', (event) => {
            const target = event.target as Element;
            if (target.matches('[data-site-header], [data-local-nav]')) seen.push(event.propertyName);
          });
          setTimeout(() => resolve(seen), 1500);
        }),
    );
    await page.mouse.wheel(0, 600);
    await scrolled(page);
    await expect(page.locator('html')).toHaveAttribute('data-scroll-chrome', 'hidden');
    expect(await transitions).toEqual([]);
  });
});

test.describe('overlays: enter and exit states (RT-5, RM-T1)', () => {
  const OVERLAY = '<div id="t-menu" data-overlay="menu" hidden style="position:fixed;top:120px;left:0;right:0;height:200px;background:#fff">Menu</div>';

  test('opening fades and drops in, closing fades out, then it is gone', async ({ page }) => {
    await page.goto('/en/help');
    await page.evaluate((html) => document.body.insertAdjacentHTML('beforeend', html), OVERLAY);
    const menu = page.locator('#t-menu');
    await expect(menu).toBeHidden();
    const opened = await page.evaluate(() => {
      document.getElementById('t-menu')!.hidden = false;
      return document.getAnimations().map((animation) => (animation as CSSTransition).transitionProperty).sort();
    });
    expect(opened).toEqual(expect.arrayContaining(['opacity', 'translate']));
    await expect(menu).toBeVisible();
    await page.waitForTimeout(300);
    const closing = await page.evaluate(() => {
      document.getElementById('t-menu')!.hidden = true;
      const style = getComputedStyle(document.getElementById('t-menu')!);
      return { display: style.display, transitions: document.getAnimations().length };
    });
    // Still painted while it fades (display held by the discrete transition), then gone.
    expect(closing.display).not.toBe('none');
    expect(closing.transitions).toBeGreaterThan(0);
    await expect(menu).toBeHidden();
  });

  for (const source of ['system', 'site'] as const) {
    test(`no transition at all under reduced motion (${source} setting)`, async ({ browser }) => {
      const context = await browser.newContext(source === 'system' ? { reducedMotion: 'reduce', baseURL: test.info().project.use.baseURL } : { reducedMotion: 'no-preference', baseURL: test.info().project.use.baseURL });
      const page = await context.newPage();
      if (source === 'site') await siteReducedMotion(page);
      await page.goto('/en/help');
      await settle(page);
      await page.evaluate((html) => document.body.insertAdjacentHTML('beforeend', html), OVERLAY);
      const counts = await page.evaluate(() => {
        const menu = document.getElementById('t-menu')!;
        menu.hidden = false;
        const open = document.getAnimations().length;
        menu.hidden = true;
        return { open, close: document.getAnimations().length, display: getComputedStyle(menu).display };
      });
      expect(counts).toEqual({ open: 0, close: 0, display: 'none' });
      await context.close();
    });
  }
});

test.describe('static helpers: the reveal group and the radio switch', () => {
  test('a reveal group is shown with scripting off and hidden with it on (J4)', async ({ browser }) => {
    const group = '<ul id="t-group" data-reveal-group hidden="until-found"><li>Tile 25</li></ul>';
    const off = await browser.newContext({ javaScriptEnabled: false });
    const offPage = await off.newPage();
    await offPage.goto('/en/help');
    await offPage.evaluate((html) => document.querySelector('main')!.insertAdjacentHTML('afterbegin', html), group);
    await expect(offPage.getByText('Tile 25')).toBeVisible();
    await off.close();
    const on = await browser.newContext();
    const onPage = await on.newPage();
    await onPage.goto('/en/help');
    await onPage.evaluate((html) => document.querySelector('main')!.insertAdjacentHTML('afterbegin', html), group);
    await expect(onPage.getByText('Tile 25')).toBeHidden();
    await on.close();
  });

  test('the switch shows only the chosen option\'s rows, by CSS alone', async ({ page }) => {
    await page.goto('/en/help');
    await page.evaluate(() =>
      document.querySelector('main')!.insertAdjacentHTML(
        'afterbegin',
        `<div class="switch-group" id="t-switch">
          <label><input type="radio" name="t-days" data-switch-option="1" checked> 1 day</label>
          <label><input type="radio" name="t-days" data-switch-option="2"> 3 days</label>
          <p data-switch-show="1">RM 10</p><p data-switch-show="2">RM 30</p><p data-switch-show="1 2">Both</p><p>Always</p>
        </div>`,
      ),
    );
    const scope = page.locator('#t-switch');
    await expect(scope.getByText('RM 10')).toBeVisible();
    await expect(scope.getByText('RM 30')).toBeHidden();
    await scope.getByLabel('3 days').check();
    await expect(scope.getByText('RM 10')).toBeHidden();
    await expect(scope.getByText('RM 30')).toBeVisible();
    await expect(scope.getByText('Both')).toBeVisible();
    await expect(scope.getByText('Always')).toBeVisible();
  });
});

test.describe('shared tiles (the mockups\' tile)', () => {
  test('88 px phone tiles in 3 columns, 112 px desktop tiles in one row, equal heights, 16 px radius', async ({ page }, info) => {
    const desktop = info.project.name === 'desktop';
    await page.goto('/en/help');
    await settle(page);
    await page.evaluate(() => {
      const sprite = (document.querySelector('svg use')?.getAttribute('href') ?? '').split('#')[0];
      const names = ['Flights', 'Terminal map', 'Facilities', 'Shops and food', 'Lounges', 'Transport', 'Parking', 'Travel guides', 'Help'];
      const icons = ['plane-takeoff', 'map', 'map-pin', 'utensils', 'armchair', 'train-front', 'square-parking', 'route', 'circle-help'];
      const tiles = names
        .map((name, index) => `<li><a class="tile" href="/en/help"><svg class="shrink-0 tile-icon size-(--tile-icon)" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><use href="${sprite}#${icons[index]}"></use></svg><span class="tile-name"><span>${name}</span></span></a></li>`)
        .join('');
      document.querySelector('main')!.insertAdjacentHTML(
        'afterbegin',
        `<div class="mx-auto w-full max-w-page px-gutter py-6" id="t-tiles"><div class="tile-grid-box"><ul class="tile-grid" data-desktop="row" data-lines="2" style="--tile-cols-md:5;--tile-count:9">${tiles}</ul></div></div>`,
      );
    });
    const boxes = await page.locator('#t-tiles a.tile').evaluateAll((links) => links.map((link) => {
      const box = link.getBoundingClientRect();
      const style = getComputedStyle(link);
      return { top: Math.round(box.top), height: Math.round(box.height), width: Math.round(box.width), radius: style.borderTopLeftRadius, shadow: style.boxShadow };
    }));
    expect(boxes).toHaveLength(9);
    const expected = desktop ? 112 : 88;
    for (const box of boxes) expect(box.height).toBe(expected);
    expect(new Set(boxes.map((box) => box.width)).size).toBe(1);
    expect(boxes[0].radius).toBe('16px');
    expect(boxes[0].shadow).toContain('rgba(11, 18, 48, 0.05)');
    const rows = new Set(boxes.map((box) => box.top)).size;
    expect(rows).toBe(desktop ? 1 : 3);
    await page.locator('#t-tiles').screenshot({ path: test.info().outputPath(`tiles-${info.project.name}.png`) });
  });
});
