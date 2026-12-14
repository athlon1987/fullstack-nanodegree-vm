import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page, type Response } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
import { ownClientAddress, preferences } from './support/round14-b';

/*
 * Round 14, logos and credits (docs/design/round14-spec.md 8 and 10.7: L-T1 to L-T5).
 *
 * What the site ships is read from the pipeline's own records, not from the app's code: every
 * mark in `scripts/logos/sources.json` whose file `build.mjs` wrote to `src/assets/logos/`, with the
 * Commons facts `fetch.mjs` recorded in `fetched.json`. A mark the pipeline adds is then checked
 * here without touching this file.
 *
 * L-T1 is the unit test `src/content/logos.test.ts` (files, sizes, viewBox ratio, sanitisation,
 * licence, credit lines, coverage of the demo airlines); the first test below re-checks the
 * reject list and the size limits on the files as the server sends them.
 */

const APP = join(__dirname, '..');

interface Source {
  id: string;
  kind: 'airline' | 'brand';
  title: string;
  owner: string;
}
interface Fetched {
  title: string;
  licence: 'PD-textlogo' | 'PD-shape';
  retrieved: string;
  mime: string;
  /** Polish F1: the shipped file is Commons' own PNG render of the file (fetch.mjs --thumbs). */
  render?: { url: string };
}

const SOURCES = (JSON.parse(readFileSync(join(APP, 'scripts/logos/sources.json'), 'utf8')) as { logos: Source[] }).logos;
const FETCHED = (JSON.parse(readFileSync(join(APP, 'scripts/logos/fetched.json'), 'utf8')) as { files: Record<string, Fetched> }).files;

/** A mark the site ships: its source entry, its Commons record and its file. */
const SHIPPED = SOURCES.flatMap((source) => {
  const folder = source.kind === 'airline' ? 'airlines' : 'brands';
  const file = ['svg', 'png'].map((ext) => `src/assets/logos/${folder}/${source.id}.${ext}`).find((path) => existsSync(join(APP, path)));
  const fetched = FETCHED[source.id];
  return file && fetched ? [{ ...source, ...fetched, file }] : [];
});

/**
 * The size limits of spec 8.2 (6 KB; a PNG 20 KB), the lead's one exception (Emirates, 20 KB) and,
 * polish F1, Commons' PNG renders at 12 KB.
 */
const LIMIT = (mark: { id: string; file: string; render?: unknown }) => (mark.render ? 12 * 1024 : mark.id === 'ek' || mark.file.endsWith('.png') ? 20 * 1024 : 6 * 1024);

/** The reject list of spec 8.2 step 3(a), as `build.mjs` and `logos.test.ts` apply it. */
const REJECT: readonly RegExp[] = [/<script/i, /\son[a-z]+\s*=/i, /<foreignObject/i, /<image\b/i, /<!DOCTYPE/i, /<!ENTITY/i, /(?:href|xlink:href)\s*=\s*["'](?!#)/i, /url\(\s*['"]?(?!#)/i, /<metadata/i, /sodipodi:|inkscape:/i];

const DATE = (iso: string, lang: 'en' | 'ms') =>
  new Intl.DateTimeFormat(lang === 'ms' ? 'ms-MY' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T04:00:00Z`));

/** Statically imported files: `/_next/static/media/{id}.{hash}.svg`. */
const MEDIA = /\/_next\/static\/media\/([a-z0-9-]+)\.[A-Za-z0-9_~-]+\.(?:svg|png)$/;

/** The visible and read-out text of an element without its visually hidden parts ("opens in a new tab"). */
const shownText = (page: Page, selector: string) =>
  page.locator(selector).evaluate((element) => {
    const copy = element.cloneNode(true) as HTMLElement;
    copy.querySelectorAll('.sr-only').forEach((node) => node.remove());
    return (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
  });

/**
 * Every logo response a page asks for, with every request path it made. The page is walked to its
 * end a screen at a time (at most 40 screens), so lazy images and the CSS masks of tiles below the
 * fold load on the way.
 */
async function logoResponses(page: Page, path: string, ready: string, open?: string): Promise<{ responses: Response[]; paths: string[] }> {
  const ids = new Set(SHIPPED.map((mark) => mark.id));
  const responses: Response[] = [];
  const paths: string[] = [];
  const listener = (response: Response) => {
    const url = new URL(response.url());
    paths.push(url.pathname);
    const match = MEDIA.exec(url.pathname);
    if (match && ids.has(match[1])) responses.push(response);
  };
  page.on('response', listener);
  await page.goto(path);
  await page.locator(ready).first().waitFor();
  // Round 15 (spec 3.20, I2): the credits page's logos are a closed group; its lazy marks load once opened.
  if (open) await page.locator(`${open} > summary`).click();
  await page.evaluate(async () => {
    for (let step = 0; step < 40 && window.scrollY + window.innerHeight < document.documentElement.scrollHeight; step += 1) {
      window.scrollBy(0, window.innerHeight * 0.8);
      await new Promise((resolve) => setTimeout(resolve, 80));
    }
  });
  await page.waitForLoadState('networkidle');
  page.off('response', listener);
  return { responses, paths };
}

test.describe('round 14: logos and credits', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    await ownClientAddress(page, testInfo, 216);
    await preferences(page);
  });

  test('the pipeline ships marks, each from a PD-textlogo or PD-shape file (L-T1, the served files)', async ({ request }) => {
    expect(SHIPPED.length, 'marks shipped (polish F1: 18 airlines, 33 brands)').toBeGreaterThanOrEqual(51);
    const html = await (await request.get('/en/credits')).text();
    for (const mark of SHIPPED) {
      expect(['PD-textlogo', 'PD-shape'], mark.id).toContain(mark.licence);
      expect(mark.title, mark.id).toBe(mark.title.trim());
      const url = new RegExp(`/_next/static/media/${mark.id}\\.[A-Za-z0-9_~-]+\\.(?:svg|png)`).exec(html)?.[0];
      expect(url, `${mark.id} is on the credits page`).toBeTruthy();
      const response = await request.get(url!);
      expect(response.status(), mark.id).toBe(200);
      const body = await response.body();
      expect(body.byteLength, `${mark.id} bytes`).toBeLessThanOrEqual(LIMIT(mark));
      expect(body.equals(readFileSync(join(APP, mark.file))), `${mark.id}: the served file is the shipped file`).toBe(true);
      if (mark.file.endsWith('.svg')) {
        const svg = body.toString('utf8');
        for (const pattern of REJECT) expect(pattern.test(svg), `${mark.id} has ${pattern}`).toBe(false);
        expect(svg, mark.id).toMatch(/viewBox="[\d.\-\s]+"/);
      }
    }
  });

  for (const lang of ['en', 'ms'] as const) {
    test(`/${lang}/credits lists every mark with its file title, owner, tag and date, and the typeface (L-T2, L-T5)`, async ({ page }) => {
      await page.goto(`/${lang}/credits`);
      // Round 15 (spec 3.20 HC-CR, I2): the logos are a closed group whose h2 carries the count; its h3s
      // and lines are read once it is opened (round15-content opens it too).
      const section = page.locator('[data-credits-logos]');
      await expect(section).not.toHaveAttribute('open', '');
      await expect(section.getByRole('heading', { level: 2 })).toHaveText(lang === 'en' ? `Airline and shop logos ${SHIPPED.length} logos` : `Logo syarikat penerbangan dan kedai ${SHIPPED.length} logo`);
      await section.locator('summary').click();
      await expect(section).toHaveAttribute('open', '');
      await expect(section.getByRole('heading', { level: 3 })).toHaveText(lang === 'en' ? ['Airlines', 'Shops and restaurants'] : ['Syarikat penerbangan', 'Kedai dan restoran']);
      const items = section.locator('[data-logo-credit]');
      await expect(items).toHaveCount(SHIPPED.length);
      // Airlines first, then shops, each in the pipeline's order.
      expect(await items.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-logo-credit')))).toEqual(SHIPPED.map((mark) => mark.id));

      const intro = (await section.locator('p').first().textContent()) ?? '';
      expect(intro).toContain(lang === 'en' ? 'public domain in the United States' : 'domain awam di Amerika Syarikat');
      expect(intro).toContain(lang === 'en' ? 'trademarks of their owners' : 'tanda dagangan pemiliknya');

      for (const mark of SHIPPED) {
        const item = section.locator(`[data-logo-credit="${mark.id}"]`);
        const text = (await item.textContent()) ?? '';
        expect(text, mark.id).toContain(lang === 'en' ? `trademark of ${mark.owner.replace(/\.$/, '')}` : `tanda dagangan ${mark.owner.replace(/\.$/, '')}`);
        expect(text, mark.id).toContain(`File:${mark.title}`);
        expect(text, mark.id).toContain(`(${mark.licence})`);
        expect(text, mark.id).toContain(lang === 'en' ? 'Public domain in the United States' : 'Domain awam di Amerika Syarikat');
        expect(text, mark.id).toContain(lang === 'en' ? `Retrieved ${DATE(mark.retrieved, 'en')}` : `Diambil pada ${DATE(mark.retrieved, 'ms')}`);
        // Polish F1: a mark shipped as Commons' PNG render says Commons made it.
        const rendered = mark.render ? (mark.mime === 'image/png' ? (lang === 'en' ? 'Reduced in size by Wikimedia Commons' : 'Dikecilkan oleh Wikimedia Commons') : lang === 'en' ? 'Rendered to PNG by Wikimedia Commons' : 'Dijana sebagai PNG oleh Wikimedia Commons') : null;
        if (rendered) expect(text, mark.id).toContain(rendered);
        else expect(text, mark.id).not.toMatch(/by Wikimedia Commons|oleh Wikimedia Commons/);
        expect(text, mark.id).not.toMatch(/\.\.\s/);
        const link = item.getByRole('link');
        await expect(link).toHaveCount(1);
        expect(decodeURIComponent((await link.getAttribute('href')) ?? ''), mark.id).toBe(`https://commons.wikimedia.org/wiki/File:${mark.title.replace(/ /g, '_')}`);
        // The thumbnail is decorative: the line names the brand. A colour mark is an <img alt="">, a one-ink mark a mask.
        const thumb = item.locator('[aria-hidden="true"]').first();
        await expect(thumb).toBeAttached();
        expect(await thumb.locator('img').evaluateAll((images) => images.map((image) => image.getAttribute('alt'))), mark.id).toEqual(await thumb.locator('img').count() ? [''] : []);
      }
      // L-T5: no text calls the marks registered.
      expect(await section.textContent()).not.toMatch(/registered|berdaftar|®/i);

      // The Inter line in the spec's words (8.3), its licence linked.
      expect(await shownText(page, '[data-credits-typeface]')).toBe(
        lang === 'en'
          ? 'Typeface: Inter, © The Inter Project Authors, SIL Open Font License 1.1. Apple devices show their own system font, San Francisco, which this site does not supply.'
          : 'Fon: Inter, © The Inter Project Authors, Lesen Fon Terbuka SIL 1.1. Peranti Apple memaparkan fon sistemnya sendiri, San Francisco, yang tidak dibekalkan oleh laman ini.',
      );
      await expect(page.locator('[data-credits-typeface]').getByRole('link')).toHaveAttribute('href', 'https://openfontlicense.org');
      await expectNoAxeViolations(page);
    });
  }

  // L-T3 is Stream A's footer line (main dictionaries, step A3); it reaches this branch with the merge.
  for (const lang of ['en', 'ms'] as const) {
    test(`the footer carries the logo trademark line (/${lang}, L-T3)`, async ({ page }) => {
      await page.goto(`/${lang}/kul/flights`);
      await expect(page.getByRole('contentinfo')).toContainText(
        lang === 'en'
          ? 'Airline and shop logos are trademarks of their owners, shown only to identify them.'
          : 'Logo syarikat penerbangan dan kedai ialah tanda dagangan pemiliknya, dipaparkan hanya untuk mengenal pasti.',
      );
    });
  }

  test('logos come from /_next/static/media/ with an immutable cache and their own type; nothing from /logos/ (L-T4)', async ({ page, request }) => {
    test.slow();
    const seen = new Set<string>();
    for (const [path, ready, open] of [
      ['/en/kul/flights', '[data-flight-row] [data-airline-plate] img'],
      ['/en/kul/shop-dine', '[data-outlet-tile]'],
      ['/en/credits', '[data-credits-logos]', '[data-credits-logos]'],
    ] as [string, string, string?][]) {
      const { responses, paths } = await logoResponses(page, path, ready, open);
      expect(paths.filter((url) => url.startsWith('/logos/')), `${path}: nothing from /logos/`).toEqual([]);
      expect(responses.length, `${path}: logo requests`).toBeGreaterThan(0);
      for (const response of responses) {
        const id = MEDIA.exec(new URL(response.url()).pathname)![1];
        seen.add(id);
        expect([200, 304], `${id} status`).toContain(response.status());
        const headers = await response.allHeaders();
        expect(headers['cache-control'], id).toBe('public, max-age=31536000, immutable');
        expect(headers['content-type'], id).toBe(SHIPPED.find((mark) => mark.id === id)!.file.endsWith('.png') ? 'image/png' : 'image/svg+xml');
      }
      // The page's policy still allows images from this origin only (and data:/blob: URLs).
      const policy = (await request.get(path)).headers()['content-security-policy'] ?? '';
      expect(policy, path).toMatch(/img-src 'self'(?: data:)?(?: blob:)?;/);
    }
    // The credits page alone asks for every shipped mark.
    expect([...seen].sort()).toEqual(SHIPPED.map((mark) => mark.id).sort());
    // Every logo image drawn on the credits page loaded (no policy or type refusal).
    const broken = await page.locator('[data-credits-logos] img').evaluateAll((images) => (images as HTMLImageElement[]).filter((image) => !image.complete || image.naturalWidth === 0).map((image) => image.src));
    expect(broken).toEqual([]);
  });
});
