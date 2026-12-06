import { expect, test, type Browser, type Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';

/**
 * Round 11, client request 2 ("The homepage, main image need to be a motion rather than a still
 * frame. In fact do so for all key sites pages"; docs/qa/fixes/round11.md, "Hero motion"). The key
 * pages' heroes move: a licensed clip over its poster where there is one, else a slow drift of the
 * photograph. The poster paints first; the clip is attached only after the load, in view, and never
 * under reduced motion (system or Display setting), Save-Data or 2G; it pauses out of view and in a
 * hidden tab; a visible, named Pause/Play button stops it, remembered for the session; no sound.
 * Runs on both projects (1440 and 390).
 */

const VIDEO_PAGES = ['/en', '/en/kul', '/en/lgk', '/en/flights'];
const DRIFT_PAGES = ['/en/pen', '/en/kch', '/en/kul/transport', '/en/parking', '/en/corporate'];
const VIDEO_FILE = /\/video\/[^/]+\.(webm|mp4)(\?|$)/;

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

test.describe('key page heroes move (round 11, client request 2)', () => {
  test.describe.configure({ timeout: 90_000 });

  test('the static HTML has the poster, the h1 and a clip element with no source', async ({ request }) => {
    for (const path of VIDEO_PAGES) {
      const html = await (await request.get(path)).text();
      expect(html, path).toContain('data-hero-motion="video"');
      expect(html, path).toMatch(/<h1[\s>]/);
      const video = html.match(/<video[^>]*data-hero-video[^>]*>/)?.[0] ?? '';
      expect(video, path).not.toBe('');
      expect(video, path).not.toMatch(/\ssrc=/);
      expect(video, path).toContain('preload="none"');
      // The poster: the hero's preloaded, high-priority photograph is the clip's first frame.
      expect(html, path).toMatch(/<img[^>]*fetchPriority="high"[^>]*%2Fvideo%2F[^>]*\.jpg|<img[^>]*%2Fvideo%2F[^"]*\.jpg[^>]*fetchPriority="high"/);
    }
    for (const path of DRIFT_PAGES) {
      const html = await (await request.get(path)).text();
      expect(html, path).toContain('data-hero-motion="drift"');
      expect(html, path).not.toContain('data-hero-video');
    }
  });

  for (const path of VIDEO_PAGES) {
    test(`${path}: the clip is attached only after the load, plays muted, and has no sound`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const times = watchRequests(page);
      await page.goto(path);
      const video = heroVideo(page);
      await expect(video).toHaveAttribute('data-ready', '', { timeout: 20_000 });
      expect(times.load, 'load fired').toBeDefined();
      expect(times.video, 'clip requested').toBeDefined();
      expect(times.video!).toBeGreaterThanOrEqual(times.load!);
      // One rendition only: the phone crop below 768 px (round 12: under the network pages' wider
      // phone band, the whole-frame band rendition; it was the desktop file), the desktop one above;
      // VP9 in Chromium.
      const phone = (page.viewportSize()?.width ?? 1440) < 768;
      expect(new Set(times.urls.map((url) => new URL(url).pathname)).size).toBe(1);
      expect(times.urls[0]).toMatch(!phone ? /\/video\/[^/]+(?<!-phone|-band)\.webm/ : path === '/en/flights' ? /-band\.webm/ : /-phone\.webm/);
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

  test('the clip is never attached under reduced motion (system or Display setting), Save-Data or 2G', async ({ page, browser }) => {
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
      expect(await other.locator('video[data-hero-video]').first().getAttribute('src'), name).toBeNull();
      // Under reduced motion nothing moves, so there is no button; with Save-Data or 2G the poster
      // still drifts (no extra bytes), so the button stays.
      const reduced = name === 'system reduced motion' || name === 'Display setting';
      await expect(other.locator('[data-hero-toggle]:visible'), name).toHaveCount(reduced ? 0 : 1);
      expect(await driftState(other), name).toEqual(reduced ? [] : ['running']);
      await context.close();
    }
  });

  // Polish 0 (critique 11-0, issue 3): a clip hero stops drifting once its clip plays (the clip is
  // the motion); before that, and where the clip may not load, its poster drifts.
  test('Pause stops the clip, is named and announced, and holds for the session', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(VIDEO_PAGES[1]);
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
    // The clip played, so the picture no longer drifts: only the clip moves, and it is paused.
    expect(await driftState(page)).toEqual([]);
    // Target size: at least 24 by 24 px (it is 40, 44 on touch).
    const box = (await button.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(40);

    // The next key page in this session starts paused, and its clip is not even loaded.
    const times = watchRequests(page);
    await page.goto(VIDEO_PAGES[3]);
    await page.waitForTimeout(2500);
    await expect(toggle(page)).toHaveAccessibleName('Play the background video');
    expect(times.video).toBeUndefined();
    expect(await driftState(page)).toEqual(['paused']);
    await toggle(page).click();
    await expect(toggle(page)).toHaveAccessibleName('Pause the background video');
    await expect(heroVideo(page)).toHaveAttribute('data-ready', '', { timeout: 20_000 });
    // The clip plays: the poster's drift has stopped.
    expect(await driftState(page)).toEqual([]);
  });

  test('the clip pauses out of view and in a hidden tab, and resumes', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(VIDEO_PAGES[0]);
    const video = heroVideo(page);
    await expect(video).toHaveAttribute('data-ready', '', { timeout: 20_000 });
    const paused = () => video.evaluate((element: HTMLVideoElement) => element.paused);
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await expect.poll(paused).toBe(true);
    // Polish 0: a playing clip's hero does not drift at all.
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

  for (const path of DRIFT_PAGES) {
    test(`${path}: the photograph drifts, with a working Pause button`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto(path);
      const button = toggle(page);
      await expect(button).toBeVisible();
      await expect(button).toHaveAccessibleName('Pause the background motion');
      expect(await driftState(page)).toEqual(['running']);
      await button.click();
      await expect(button).toHaveAccessibleName('Play the background motion');
      expect(await driftState(page)).toEqual(['paused']);
    });
  }

  test('no phone page with a moving hero requests a video file wider than 720 px', async ({ page }) => {
    // Round 12 (critique 11-1, issue 5): /en/flights used to send a 390 x 844 phone the 1280 x 720
    // desktop file (808 KB) for its 390 x 240 band. VIDEO_PAGES are every page with a clip
    // (`HeroClip`; videos.test.ts pins the list). Runs at 390 x 844 on both projects.
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 390, height: 844 });
    const urls: string[] = [];
    page.on('request', (request) => {
      if (VIDEO_FILE.test(request.url())) urls.push(new URL(request.url()).pathname);
    });
    for (const path of VIDEO_PAGES) {
      urls.length = 0;
      await page.goto(path);
      const video = heroVideo(page);
      await expect(video).toHaveAttribute('data-ready', '', { timeout: 20_000 });
      const { width, src } = await video.evaluate((element: HTMLVideoElement) => ({ width: element.videoWidth, src: new URL(element.currentSrc).pathname }));
      expect(width, path).toBeGreaterThan(0);
      expect(width, path).toBeLessThanOrEqual(720);
      expect(urls.length, path).toBeGreaterThan(0);
      for (const url of urls) expect(url, path).toBe(src);
    }
  });

  for (const path of ['/en', '/ms']) {
    test(`${path}: the home's Pause button and video credit are fully on the first screen`, async ({ page }) => {
      // Round 12 (prototype README observation 8): the two-line Malay notice strip pushed the
      // credit and the Pause button onto the bottom edge at 1440 x 900, partly cut. Checked at the
      // project's size (1440 x 900 or 390 x 844) and, on the desktop project, at 1280 x 720.
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const first = page.viewportSize()!;
      for (const size of first.width < 768 ? [first] : [first, { width: 1280, height: 720 }]) {
        await page.setViewportSize(size);
        await page.goto(path);
        const button = toggle(page);
        await expect(button).toBeVisible();
        const boxes: [string, { x: number; y: number; width: number; height: number }][] = [['Pause button', (await button.boundingBox())!]];
        if (size.width >= 768) {
          const credit = page.locator('[data-hero-under-header] p:visible').filter({ hasText: /^Video: / });
          await expect(credit).toBeVisible();
          const creditBox = (await credit.boundingBox())!;
          boxes.push(['credit', creditBox]);
          // Round 13: the notice strip left the hero for the band below it; the credit is clear of the
          // hero's last block, the quick actions, and inside the hero (was: clear of the strip).
          const tiles = (await page.locator('[data-hero-under-header]').getByRole('list', { name: /^(Quick actions|Tindakan pantas)$/ }).boundingBox())!;
          expect(creditBox.y >= tiles.y + tiles.height || creditBox.x >= tiles.x + tiles.width, `${path} ${size.width}: credit clear of the quick actions`).toBe(true);
          const hero = (await page.locator('[data-hero-under-header]').boundingBox())!;
          expect(creditBox.y + creditBox.height, `${path} ${size.width}: credit inside the hero`).toBeLessThanOrEqual(hero.y + hero.height);
        }
        // Round 13: the Pause button is the hero's first control (a keyboard reaches it before the search).
        const first = await page.locator('[data-hero-under-header]').evaluate((hero) => {
          const focusable = [...hero.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter((element) => element.getClientRects().length > 0);
          return focusable[0]?.hasAttribute('data-hero-toggle') ?? false;
        });
        expect(first, `${path} ${size.width}: Pause is the hero's first control`).toBe(true);
        for (const [name, box] of boxes) {
          const where = `${path} ${size.width} x ${size.height}: ${name}`;
          expect(box.x, where).toBeGreaterThanOrEqual(0);
          expect(box.y, where).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width, where).toBeLessThanOrEqual(size.width);
          expect(box.y + box.height, where).toBeLessThanOrEqual(size.height);
        }
      }
    });
  }

  test('Malay names the button in Malay', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/ms/kul');
    await expect(toggle(page)).toHaveAccessibleName('Jeda video latar');
    await page.goto('/ms/pen');
    await expect(toggle(page)).toHaveAccessibleName('Jeda gerakan latar');
  });

  test('no layout shift while the clip arrives and plays', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.addInitScript(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
          if (!entry.hadRecentInput) (window as unknown as { __cls: number }).__cls += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    for (const path of VIDEO_PAGES.slice(0, 2)) {
      await page.goto(path);
      await expect(heroVideo(page)).toHaveAttribute('data-ready', '', { timeout: 20_000 });
      await page.waitForTimeout(1000);
      expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls), path).toBeLessThanOrEqual(0.01);
    }
  });

  for (const path of [...VIDEO_PAGES, '/en/pen', '/en/kul/transport', '/en/corporate', '/en/credits', '/ms']) {
    test(`${path}: no accessibility violations with the hero moving`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto(path);
      if (VIDEO_PAGES.includes(path)) await expect(heroVideo(page)).toHaveAttribute('data-ready', '', { timeout: 20_000 });
      await expectNoAxeViolations(page);
    });
  }
});
