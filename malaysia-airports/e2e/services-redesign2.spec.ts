import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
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

test.describe('service pages, Direction v2 frame', () => {
  test('facilities: the most-looked-for places open the directory filtered to them', async ({ page }) => {
    await page.goto('/en/kul/facilities');
    const main = page.getByRole('main');
    const quick = main.getByRole('region', { name: 'Most looked for' });
    await expect(quick.getByRole('link', { name: /Accessibility and assistance/ })).toHaveAttribute('href', '/en/kul/facilities?access=1#facility-results');
    // A category with nothing published says so in words, and still leads to its "not published" card.
    await expect(quick.getByRole('link', { name: /^Toilets/ })).toContainText('Not published yet');
    // Round 13 ("Places"), changed on purpose: the plans publish baby care rooms in both terminals (was
    // "Not published yet"), so the row counts them and opens their group in Malaysia Airports' list.
    await expect(quick.getByRole('link', { name: /Nursing and baby care room/ })).toContainText('4 places');
    await expect(quick.getByRole('link', { name: /Nursing and baby care room/ })).toHaveAttribute('href', '/en/kul/facilities#places-nursing-room');
    await quick.getByRole('link', { name: /Prayer room/ }).click();
    await expect(page).toHaveURL(/cat=prayer-room/);
    await expect(main.getByText('1 facility', { exact: true })).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('transport: the band shows KLIA, the KLIA Ekspres card its own train, and no photograph repeats', async ({ page }) => {
    await page.goto('/en/kul/transport');
    const results = page.getByRole('main').getByRole('list', { name: /Ways to travel between KLIA and KL Sentral/ });
    // Intended change (redesign three, V6 item 5): the train opened the page in the place band (it was
    // the KLIA aerial on all six KLIA service pages), so the KLIA Ekspres card did not repeat it.
    // Intended change (polish 2, critique round 10-2 item 3): the band's 6.5:1 strip cut the train
    // photograph down to its cab glass, so the band shows Terminal 1 across the airfield and the
    // train returns to the KLIA Ekspres card, the only card with a photograph. Still one each.
    await expect(page.getByRole('main').locator('[data-place-band]:visible img[src*="terminal-1-airfield"]')).toHaveCount(1);
    await expect(page.getByRole('main').locator('[data-place-band] img[src*="klia-ekspres"]')).toHaveCount(0);
    const train = results.getByRole('article', { name: /KLIA Ekspres/ });
    await expect(train).toBeVisible();
    await expect(train.locator('img[src*="klia-ekspres"]')).toHaveCount(1);
    await expect(results.getByRole('article').locator('img')).toHaveCount(1);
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
    // Intended change (critique-redesign2 item 7, polish round): the shops panel no longer shows a
    // plate of nasi lemak (not taken at KLIA, and it over-promised a food hall over "1 place to eat
    // or drink"); the counts are the answer, and the page's place band shows KLIA itself.
    // Intended change (redesign three, V6 item 5): the band shows the section's photograph, the
    // overview's "Shops and food" dish (it was the KLIA aerial on all six KLIA service pages); the
    // panel still has none.
    await page.goto('/en/kul/shop-dine');
    await expect(page.getByRole('main').getByRole('region', { name: 'At a glance' }).locator('img')).toHaveCount(0);
    await expect(page.getByRole('main').locator('[data-place-band]:visible img[src*="nasi-lemak"]')).toHaveCount(1);
    // Intended change (redesign three, V6 item 5): the overview's vetted lounges photograph (the KLIA
    // Terminal 1 canopy) moved from the panel to the band, so a phone no longer shows two
    // photographs stacked on its first screen: exactly one picture, the canopy.
    await page.goto('/en/kul/lounges');
    await expect(page.getByRole('main').getByRole('region', { name: 'At a glance' }).locator('img')).toHaveCount(0);
    await expect(page.getByRole('main').locator('[data-place-band]:visible img[src*="terminal-1-canopy"]')).toHaveCount(1);
    await page.goto('/en/pen/lounges');
    // Penang has no vetted lounges photograph: the panel shows none rather than another airport's.
    await expect(page.getByRole('main').getByRole('region', { name: 'At a glance' }).locator('img')).toHaveCount(0);
  });
});
