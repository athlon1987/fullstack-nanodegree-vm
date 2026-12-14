import { expect, test, type Browser, type Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';

/**
 * Round 11, client request 2 ("The homepage, main image need to be a motion rather than a still
 * frame. In fact do so for all key sites pages"; docs/qa/fixes/round11.md, "Hero motion"). The
 * poster paints first; the clip is attached only after the load, in view, and never under reduced
 * motion (system or Display setting), Save-Data or 2G; it pauses out of view and in a hidden tab; a
 * visible, named Pause/Play button stops it, remembered for the session; no sound. Round 15 narrows
 * it to the home hero at 48rem and wider (below). Runs on both projects (1440 and 390).
 */

/**
 * Round 15 (spec 1.2 BU-7a, 3.2, 6 RT-6, D-3; A8): the home hero is the one moving picture left. Its
 * clip plays from 48rem only, and the browser creates the `<video>` there (the static HTML has none,
 * so a phone has none, BU-T11); phones and every reduced-motion, Save-Data or 2G visitor get the poster
 * still with no Pause. The hubs, national pages and corporate pages lost their clips and drift (RT-6):
 * stream B and C rebuild those pages, so the checks on them (`STILL_PAGES`) pass from integration.
 */
const VIDEO_PAGES = ['/en', '/ms'];
const STILL_PAGES = ['/en/kul', '/en/lgk', '/en/flights', '/en/pen', '/en/kch', '/en/kul/transport', '/en/parking', '/en/corporate'];
const VIDEO_FILE = /\/video\/[^/]+\.(webm|mp4)(\?|$)/;
/** The project's width shows the clip (desktop, 1440) or the still (phone, 390). */
const wide = (page: Page) => (page.viewportSize()?.width ?? 1440) >= 768;

/** The hero's visible Pause/Play button (the place band is drawn twice, one per screen size). */
const toggle = (page: Page) => page.locator('[data-hero-toggle]:visible').first();
const heroVideo = (page: Page) => page.locator('[data-hero-motion] video[data-hero-video]:visible').first();

/** Records when the window's load fired and when the first clip file was requested. */
function watchRequests(page: Page) {
  const times: { load?: number; video?: number; urls: string[] } = { urls: [] };
  page.on('load', () => (times.load ??= Date.now()));
  page.on('request', (request) => {
    if (!VIDEO_FILE.test(request.url())) return;
    times.video ??= Date.now();
    times.urls.push(request.url());
  });
  return times;
}

async function driftState(page: Page) {
  return page.evaluate(() =>
    document
      .getAnimations()
      .filter((animation) => animation instanceof CSSAnimation && animation.animationName === 'hero-drift')
      .filter((animation) => {
        const target = (animation.effect as KeyframeEffect | null)?.target as HTMLElement | null;
        return Boolean(target && target.offsetParent !== null);
      })
      .map((animation) => animation.playState),
  );
}

async function newPage(browser: Browser, page: Page, options: Parameters<Browser['newContext']>[0] = {}) {
  const context = await browser.newContext({ viewport: page.viewportSize()!, isMobile: (page.viewportSize()?.width ?? 1440) < 600, hasTouch: (page.viewportSize()?.width ?? 1440) < 600, ...options });
  return context;
}

test.describe('the home hero moves from 48rem; every other picture is still (round 11, round 15)', () => {
  test.describe.configure({ timeout: 90_000 });

  test('the static HTML has the poster and the h1, and no clip element (the browser adds it from 48rem)', async ({ request }) => {
    for (const path of VIDEO_PAGES) {
      const html = await (await request.get(path)).text();
      expect(html, path).toContain('data-hero-motion="video"');
      expect(html, path).toMatch(/<h1[\s>]/);
      expect(html, path).not.toContain('<video');
      // The poster: the hero's preloaded, high-priority photograph is the clip's first frame.
      expect(html, path).toMatch(/<img[^>]*fetchPriority="high"[^>]*%2Fvideo%2F[^>]*\.jpg|<img[^>]*%2Fvideo%2F[^"]*\.jpg[^>]*fetchPriority="high"/);
    }
  });

  test('every other key page shows a still: no clip, no drift, no Pause (RT-6; passes from integration)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const moving: string[] = [];
    for (const path of STILL_PAGES) {
      await page.goto(path, { waitUntil: 'load' });
      await page.waitForTimeout(800);
      const state = { videos: await page.locator('video').count(), toggles: await page.locator('[data-hero-toggle]').count(), drift: (await driftState(page)).length };
      if (state.videos || state.toggles || state.drift) moving.push(`${path}: ${JSON.stringify(state)}`);
    }
    expect(moving).toEqual([]);
  });

  for (const path of VIDEO_PAGES) {
    test(`${path}: from 48rem the clip is attached only after the load, plays muted, and has no sound; a phone keeps the still`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const times = watchRequests(page);
      await page.goto(path, { waitUntil: 'load' });
      if (!wide(page)) {
        // D-3: a still photograph on phones: no video element, no file, no Pause.
        await page.waitForTimeout(2500);
        await expect(page.locator('video')).toHaveCount(0);
        await expect(page.locator('[data-hero-toggle]')).toHaveCount(0);
        expect(times.video).toBeUndefined();
        return;
      }
      const video = heroVideo(page);
      await expect(video).toHaveAttribute('data-ready', '', { timeout: 20_000 });
      expect(times.load, 'load fired').toBeDefined();
      expect(times.video, 'clip requested').toBeDefined();
      expect(times.video!).toBeGreaterThanOrEqual(times.load!);
      // One rendition only: the desktop one, VP9 in Chromium.
      expect(new Set(times.urls.map((url) => new URL(url).pathname)).size).toBe(1);
      expect(times.urls[0]).toMatch(/\/video\/[^/]+(?<!-phone|-band)\.webm/);
      const state = await video.evaluate((element: HTMLVideoElement) => ({
        paused: element.paused,
        muted: element.muted,
        loop: element.loop,
        hidden: element.getAttribute('aria-hidden'),
        audioBytes: (element as HTMLVideoElement & { webkitAudioDecodedByteCount?: number }).webkitAudioDecodedByteCount ?? 0,
      }));
      expect(state).toEqual({ paused: false, muted: true, loop: true, hidden: 'true', audioBytes: 0 });
    });
  }

  test('no clip and no Pause under reduced motion (system or Display setting), Save-Data or 2G (RM-T3)', async ({ page, browser }) => {
    test.skip(!wide(page), 'phones never have the clip');
    const cases: { name: string; options: Parameters<Browser['newContext']>[0]; init?: string }[] = [
      { name: 'system reduced motion', options: { reducedMotion: 'reduce' } },
      { name: 'Display setting', options: { reducedMotion: 'no-preference' }, init: `localStorage.setItem('ma:preferences:v1', JSON.stringify({ reducedMotion: true }))` },
      { name: 'Save-Data', options: { reducedMotion: 'no-preference' }, init: `Object.defineProperty(navigator, 'connection', { value: { saveData: true, effectiveType: '4g', addEventListener() {} } })` },
      { name: '2G', options: { reducedMotion: 'no-preference' }, init: `Object.defineProperty(navigator, 'connection', { value: { saveData: false, effectiveType: '2g', addEventListener() {} } })` },
    ];
    for (const { name, options, init } of cases) {
      const context = await newPage(browser, page, options);
      if (init) await context.addInitScript(init);
      const other = await context.newPage();
      const times = watchRequests(other);
      await other.goto(VIDEO_PAGES[0], { waitUntil: 'load' });
      await other.waitForTimeout(2500);
      expect(times.video, name).toBeUndefined();
      // Round 15 (RM-T3): the poster still, with no video element and no Pause control at all; nothing drifts.
      await expect(other.locator('video'), name).toHaveCount(0);
      await expect(other.locator('[data-hero-toggle]'), name).toHaveCount(0);
      expect(await driftState(other), name).toEqual([]);
      await context.close();
    }
  });

  test('Pause stops the clip, is named and announced, and holds for the session', async ({ page }) => {
    test.skip(!wide(page), 'phones never have the clip');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(VIDEO_PAGES[0]);
    const video = heroVideo(page);
    await expect(video).toHaveAttribute('data-ready', '', { timeout: 20_000 });
    const button = toggle(page);
    await expect(button).toHaveAccessibleName('Pause the background video');
    // Keyboard: the button is a native button in the tab order.
    await button.focus();
    await expect(button).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAccessibleName('Play the background video');
    await expect(page.getByRole('status').filter({ hasText: 'Background video paused' })).toHaveCount(1);
    expect(await video.evaluate((element: HTMLVideoElement) => element.paused)).toBe(true);
    // Round 15: the home's picture never drifts; only the clip moves, and it is paused.
    expect(await driftState(page)).toEqual([]);
    // Target size: at least 24 by 24 px (it is 40, 44 on touch).
    const box = (await button.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(40);

    // The home in the other language, later in this session, starts paused: its clip is not loaded.
    const times = watchRequests(page);
    await page.goto(VIDEO_PAGES[1]);
    await page.waitForTimeout(2500);
    await expect(toggle(page)).toHaveAccessibleName('Mainkan video latar');
    expect(times.video).toBeUndefined();
    await toggle(page).click();
    await expect(toggle(page)).toHaveAccessibleName('Jeda video latar');
    await expect(heroVideo(page)).toHaveAttribute('data-ready', '', { timeout: 20_000 });
  });

  test('the clip pauses out of view and in a hidden tab, and resumes', async ({ page }) => {
    test.skip(!wide(page), 'phones never have the clip');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(VIDEO_PAGES[0]);
    const video = heroVideo(page);
    await expect(video).toHaveAttribute('data-ready', '', { timeout: 20_000 });
    const paused = () => video.evaluate((element: HTMLVideoElement) => element.paused);
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await expect.poll(paused).toBe(true);
    expect(await driftState(page)).toEqual([]);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect.poll(paused).toBe(false);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect.poll(paused).toBe(true);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect.poll(paused).toBe(false);
  });

  test('no phone page requests a video file (D-3; every page but the home passes from integration)', async ({ page }) => {
    // Round 12 (critique 11-1, issue 5) capped a phone's clip at 720 px wide; round 15 (D-3) gives
    // phones no clip at all. Runs at 390 x 844 on both projects.
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 390, height: 844 });
    const urls: string[] = [];
    page.on('request', (request) => {
      if (VIDEO_FILE.test(request.url())) urls.push(`${page.url()} ${new URL(request.url()).pathname}`);
    });
    for (const path of [...VIDEO_PAGES, '/en/kul', '/en/lgk', '/en/flights']) {
      await page.goto(path, { waitUntil: 'load' });
      await page.waitForTimeout(1500);
    }
    expect(urls).toEqual([]);
  });

  for (const path of VIDEO_PAGES) {
    test(`${path}: the home's Pause button is on the first screen and the hero's first control (round 13)`, async ({ page }) => {
      test.skip(!wide(page), 'phones never have the clip, nor its Pause');
      // Checked at the project's size (1440 x 900) and at 1280 x 720. Round 15 (D-4): the clip's credit
      // left the picture for the end-of-page credits line.
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      for (const size of [page.viewportSize()!, { width: 1280, height: 720 }]) {
        await page.setViewportSize(size);
        await page.goto(path);
        const button = toggle(page);
        await expect(button).toBeVisible();
        const box = (await button.boundingBox())!;
        await expect(page.locator('[data-hero-under-header] p:visible').filter({ hasText: /^Video: / })).toHaveCount(0);
        await expect(page.locator('[data-credits-slot]')).toContainText(path === '/ms' ? /Kredit foto|kredit/i : /Photo credits for this page/);
        const first = await page.locator('[data-hero-under-header]').evaluate((hero) => {
          const focusable = [...hero.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter((element) => element.getClientRects().length > 0);
          return focusable[0]?.hasAttribute('data-hero-toggle') ?? false;
        });
        expect(first, `${path} ${size.width}: Pause is the hero's first control`).toBe(true);
        const where = `${path} ${size.width} x ${size.height}: Pause button`;
        expect(box.x, where).toBeGreaterThanOrEqual(0);
        expect(box.y, where).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width, where).toBeLessThanOrEqual(size.width);
        expect(box.y + box.height, where).toBeLessThanOrEqual(size.height);
      }
    });
  }

  test('Malay names the button in Malay', async ({ page }) => {
    test.skip(!wide(page), 'phones never have the clip');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/ms');
    await expect(toggle(page)).toHaveAccessibleName('Jeda video latar');
  });

  test('no layout shift while the clip arrives and plays', async ({ page }) => {
    test.skip(!wide(page), 'phones never have the clip');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.addInitScript(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
          if (!entry.hadRecentInput) (window as unknown as { __cls: number }).__cls += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    for (const path of VIDEO_PAGES) {
      await page.goto(path);
      await expect(heroVideo(page)).toHaveAttribute('data-ready', '', { timeout: 20_000 });
      await page.waitForTimeout(1000);
      expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls), path).toBeLessThanOrEqual(0.01);
    }
  });

  for (const path of [...VIDEO_PAGES, '/en/credits']) {
    test(`${path}: no accessibility violations with the hero moving`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto(path);
      if (VIDEO_PAGES.includes(path) && wide(page)) await expect(heroVideo(page)).toHaveAttribute('data-ready', '', { timeout: 20_000 });
      await expectNoAxeViolations(page);
    });
  }
});
