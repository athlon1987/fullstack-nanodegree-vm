import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';

/**
 * Polish X2: the marks shipped as Wikimedia Commons' own PNG renders (polish F1, `fetch.mjs --thumbs`;
 * `scripts/logos/fetched.json` records each render). Spec 8.2 and L-T4 ask for SVG; Commons' download
 * host refused the originals (HTTP 429), so these stay PNG: a decision for the owner, written in
 * docs/qa/fixes/round14-fix-directory.md. Every other mark must be an SVG.
 */
const RENDERED: ReadonlySet<string> = new Set(
  Object.entries((JSON.parse(readFileSync(join(__dirname, '..', 'scripts/logos/fetched.json'), 'utf8')) as { files: Record<string, { render?: unknown }> }).files)
    .filter(([, file]) => file.render)
    .map(([id]) => id),
);

/**
 * Redesign stage two (docs/qa/fixes/redesign2-services.md): the service-page frame. Each page leads
 * with its answer, photographs appear only where the library holds the place's or service's own
 * picture, and outlets and lounges without one get category art, never a stand-in photograph.
 * Round 14 (spec 6.2, 8): the category art became the logo plate: a brand's own mark (a static SVG
 * from Wikimedia Commons, credited) or its name in type, still never a photograph.
 */

/**
 * Round 15, B6: the round-14 flake of the facilities test (axe reported colour contrast now and then).
 * Its cause: the quick find navigated to `?cat=…#facility-results` and the result cards, wrapped in a
 * scroll reveal (`Reveal stagger`, 700 ms, 60 ms apart), faded in after the navigation; axe ran while
 * they were still part-transparent, so their text read at a lower contrast than at rest. Two fixes, at
 * the cause: the page no longer fades its answer in (round 15's Facilities is one server-rendered list
 * of kinds, no `Reveal`; the test asserts none is there), and every scan here waits until no finite
 * animation or transition is running, so axe always reads the colours at rest (`atRest`).
 */
async function atRest(page: Page) {
  await page.waitForFunction(() =>
    document.getAnimations().every((animation) => {
      if (animation.playState !== 'running') return true;
      // A status's live ring repeats for ever by design; it never fades text.
      return animation.effect?.getComputedTiming().iterations === Infinity;
    }),
  );
}

test.describe('service pages, Direction v2 frame', () => {
  // Round 15 (spec 3.8 Facilities; PG-T9), intended change: "Most looked for" and the filtered directory
  // became one list of kinds in the spec's order (prayer room, assistance, nursing first; Toilets the one
  // "ask at an information counter" line in its place); a row opens to its places.
  test('facilities: the most-looked-for kinds lead the list and open to their places; axe reads them at rest', async ({ page }) => {
    await page.goto('/en/kul/facilities');
    const main = page.getByRole('main');
    await expect(main.getByRole('region', { name: 'Most looked for' })).toHaveCount(0);
    await expect(main.locator('[data-reveal]')).toHaveCount(0);
    const kinds = main.locator('details[data-kind]');
    await expect(kinds.nth(0)).toHaveAttribute('data-kind', 'prayer-room');
    await expect(kinds.nth(1)).toHaveAttribute('data-kind', 'assistance');
    await expect(kinds.nth(2)).toHaveAttribute('data-kind', 'nursing-room');
    // A kind with nothing published says so in words, once, with who to ask.
    await expect(main.getByText(/^Toilets\s*:\s*ask at an information counter$/)).toHaveCount(1);
    // Round 13 ("Places"): the plans publish baby care rooms in both terminals: 4 places.
    await expect(main.locator('#kind-nursing-room > summary')).toContainText('4');
    const prayer = kinds.nth(0);
    await prayer.locator('summary').click();
    await expect(prayer).toHaveAttribute('open', '');
    await expect(prayer.locator('li[data-entry]')).toHaveCount(5);
    await expect(prayer.locator('li[data-entry]').first()).toBeVisible();
    await atRest(page);
    await expectNoAxeViolations(page);
  });

  // Round 15 (spec 3.6, BU-7b; PG-T5), intended change: section pages have no photo band and no
  // photograph on their first screen (round 14: the band showed Terminal 1, the KLIA Ekspres card the
  // train). Transport's answer is the card of figures; no option row carries a picture.
  test('transport: no photo band and no photograph, the answer is the card of figures', async ({ page }) => {
    await page.goto('/en/kul/transport');
    const main = page.getByRole('main');
    await expect(main.locator('[data-place-band]')).toHaveCount(0);
    await expect(main.locator('img')).toHaveCount(0);
    const answer = main.locator('[data-block="transport-answer"]');
    await expect(answer).toContainText('KLIA Ekspres');
    await expect(answer.getByText('RM 55', { exact: true }).first()).toBeVisible();
    await expect(main.locator('[data-block="transport-options"] details[data-row]').first()).toBeVisible();
  });

  test('shops, lounges and an outlet page: no outlet or lounge photograph is invented', async ({ page }) => {
    for (const path of ['/en/kul/shop-dine', '/en/kul/lounges', '/en/kul/shop-dine/eraman-duty-free-mall-terminal-1']) {
      await page.goto(path);
      const main = page.getByRole('main');
      await expect(main.getByRole('heading', { level: 1 })).toBeVisible();
      // Round 14 (spec 6.2, 6.5, 6.6): outlets and lounges show a logo plate, never a photograph. A
      // plate holds the brand's mark (a static SVG under /_next/static/media/, `alt=""`; polish X2: a
      // PNG only for a mark the pipeline records as Commons' render) or the name in type; the outlet
      // page's Eraman plate is type (no usable mark, D-5).
      const plates = main.locator('[data-logo-plate]');
      await expect(plates.first()).toBeVisible();
      const images = await plates.locator('img').evaluateAll((list) => list.map((img) => ({ src: img.getAttribute('src') ?? '', alt: img.getAttribute('alt') })));
      for (const image of images) {
        const file = /^\/_next\/static\/media\/([a-z0-9-]+)\.[A-Za-z0-9_~-]+\.(svg|png)$/.exec(image.src);
        expect(file, `${path}: ${image.src}`).not.toBeNull();
        expect(file![2], `${path}: ${file![1]}`).toBe(RENDERED.has(file![1]) ? 'png' : 'svg');
        expect(image.alt, path).toBe('');
      }
      if (path.endsWith('terminal-1')) await expect(main.locator('[data-logo-plate="type"]').first()).toBeVisible();
    }
    // Round 15 (spec 3.6, 3.8, BU-7b), intended change: the place band and the "At a glance" panel are
    // gone from section pages (round 14: the band showed the nasi lemak dish on shops and the Terminal 1
    // canopy on lounges). No section page shows a photograph of a place it does not have.
    for (const path of ['/en/kul/shop-dine', '/en/kul/lounges', '/en/pen/lounges']) {
      await page.goto(path);
      const main = page.getByRole('main');
      await expect(main.locator('[data-place-band]'), path).toHaveCount(0);
      await expect(main.getByRole('region', { name: 'At a glance' }), path).toHaveCount(0);
      const photos = await main.locator('img').evaluateAll((images) => images.filter((image) => !image.closest('[data-logo-plate]')).map((image) => image.getAttribute('src')));
      expect(photos, path).toEqual([]);
    }
  });
});
