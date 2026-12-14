import { expect, test, type Browser, type Page } from '@playwright/test';

/**
 * Round 10, polish 1 (docs/qa/fixes/round10-motion.md, "Polish 1"; critique round 10, blockers 1
 * and 2): the network map with motion allowed, the default. Both bugs only showed while the
 * reveal sequence played or after it, never under reduced motion, which is why the earlier map
 * tests (reduced motion, or labels only) did not catch them:
 * - every STOLport diamond was drawn at twice its coordinates (a CSS transform-origin re-centred
 *   its SVG rotate attribute), some in the sea and some off the panel;
 * - every hub line stopped short wherever the map is drawn larger than its units (a
 *   non-scaling stroke measured its pathLength dash in screen pixels).
 * The project's viewport sets the width: 1440 on the desktop project, 390 on the phone.
 */

// Round 15 (spec 4.2 SH-H4): the network map left the home; `/en/airports` is its only home.
const PAGES = ['/en/airports'];

/** Wait for the map to come into view and its sequence to finish (about 2 s; 3.5 s allowed). */
async function playMap(page: Page) {
  const map = page.locator('.reveal-scope:has(.network-marker)').first();
  // The airports directory is a client component: its map can be replaced once while it hydrates.
  await page.waitForLoadState('networkidle');
  // Round 15 (spec 3.13, intended change): on a phone the map is closed ("Show on a map"); open it first.
  const closed = page.locator('details:not([open]):has(.network-marker)');
  if (await closed.count()) await closed.first().locator('summary').first().click();
  await expect(async () => {
    await map.evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().top - 80));
  }).toPass({ timeout: 15_000 });
  await page.waitForTimeout(3500);
}

/** Each marker's drawn shape (its solid mark, not the halo or the code) centre, from its drawing's top left. */
async function markerCentres(page: Page) {
  return page.locator('.network-marker').evaluateAll((groups) =>
    groups.map((group) => {
      const frame = group.closest('svg')!.getBoundingClientRect();
      const shapes = [...group.children].filter((child) => !['text', 'title'].includes(child.tagName));
      const box = shapes[shapes.length - 1].getBoundingClientRect();
      return { slug: (group as SVGGElement).dataset.slug, x: box.x + box.width / 2 - frame.x, y: box.y + box.height / 2 - frame.y };
    }),
  );
}

async function reducedMotionCentres(browser: Browser, path: string, viewport: { width: number; height: number }) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(path);
  await playMap(page);
  const centres = await markerCentres(page);
  await context.close();
  return centres;
}

test.describe('network map with motion allowed (round 10, polish 1)', () => {
  test.describe.configure({ timeout: 90_000 });

  for (const path of PAGES) {
    test(`${path}: every marker ends where it is drawn under reduced motion (within 1 px)`, async ({ page, browser }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto(path);
      await playMap(page);
      const moving = await markerCentres(page);
      const still = await reducedMotionCentres(browser, path, page.viewportSize()!);
      expect(moving.length).toBe(39);
      expect(moving.map((marker) => marker.slug)).toEqual(still.map((marker) => marker.slug));
      const off = moving
        .map((marker, index) => ({ slug: marker.slug, distance: Math.hypot(marker.x - still[index].x, marker.y - still[index].y) }))
        .filter((entry) => entry.distance > 1)
        .map((entry) => `${entry.slug} ${entry.distance.toFixed(1)} px`);
      expect(off).toEqual([]);
    });

    test(`${path}: every hub line is drawn to its end, up to the marker or the panel edge`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto(path);
      await playMap(page);
      const routes = page.locator('.network-route');
      const count = await routes.count();
      expect(count).toBeGreaterThanOrEqual(6);
      const short: string[] = [];
      for (let index = 0; index < count; index++) {
        const route = routes.nth(index);
        // Its drawing in the window (on a phone the panels are stacked).
        await route.evaluate((element) => element.closest('svg')!.scrollIntoView({ block: 'center' }));
        // A point on the line near its end: 12 px short of the marker it joins (clear of the
        // marker's halo), or 4 px short of the panel edge for a leg that leaves the panel.
        const probe = await route.evaluate((element) => {
          const path = element as SVGPathElement;
          const matrix = path.getScreenCTM()!;
          const screen = (length: number) => {
            const point = path.getPointAtLength(length);
            return { x: matrix.a * point.x + matrix.c * point.y + matrix.e, y: matrix.b * point.x + matrix.d * point.y + matrix.f };
          };
          const total = path.getTotalLength();
          const end = screen(total);
          const gap = path.dataset.leg === 'out' ? 4 : 12;
          let length = total;
          while (length > 0 && Math.hypot(screen(length).x - end.x, screen(length).y - end.y) < gap) length -= 0.25;
          return { ...screen(length), name: `${path.dataset.route} ${path.dataset.leg}` };
        });
        const clip = { x: Math.round(probe.x) - 3, y: Math.round(probe.y) - 3, width: 7, height: 7 };
        // The line paints there: the spot changes when the line is hidden.
        const shown = await page.screenshot({ clip });
        await route.evaluate((element) => ((element as SVGPathElement).style.visibility = 'hidden'));
        const hidden = await page.screenshot({ clip });
        await route.evaluate((element) => ((element as SVGPathElement).style.visibility = ''));
        if (shown.equals(hidden)) short.push(probe.name);
      }
      expect(short).toEqual([]);
    });
  }
});
