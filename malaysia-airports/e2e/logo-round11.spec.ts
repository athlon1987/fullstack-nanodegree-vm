import { expect, test, type Page } from '@playwright/test';

/**
 * Round 11, client request 3: "Some strapline that shows mahb logo is white, make it consistently
 * the dark blue color" (docs/qa/fixes/round11.md, "Full-colour logo"). The white reversed logo is
 * retired: every page shows the official full-colour logo (orange tower, blue "AIRPORTS", dark
 * "MALAYSIA"), always on a white ground. The header is white in the light theme and midnight in the
 * dark theme, where the logo sits on its own white tab; the footer gives it a white plate.
 */

const PAGES = ['/en', '/ms', '/en/help', '/ms/help', '/en/corporate', '/en/offline', '/en/credits', '/en/no-such-page', '/no-such-file.txt'];
const OFFICIAL_FILLS = ['#1664a8', '#231f20', '#f26d24'];

type Rgba = [number, number, number, number];

/** Every MAHB logo image on the page: its file, whether it shows, and the colour of the ground right behind it. */
async function logos(page: Page) {
  return page.evaluate(() => {
    const parse = (value: string): [number, number, number, number] => {
      const srgb = /color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.e-]+))?\)/.exec(value);
      if (srgb) return [Number(srgb[1]) * 255, Number(srgb[2]) * 255, Number(srgb[3]) * 255, srgb[4] === undefined ? 1 : Number(srgb[4])];
      const rgb = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/.exec(value);
      if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3]), rgb[4] === undefined ? 1 : Number(rgb[4])];
      return [0, 0, 0, 0];
    };
    return [...document.querySelectorAll('img')]
      .filter((img) => img.hasAttribute('data-mahb-logo') || /mahb/i.test(img.getAttribute('src') ?? ''))
      .map((img) => {
        let ground: [number, number, number, number] = [0, 0, 0, 0];
        for (let node = img.parentElement; node; node = node.parentElement) {
          const colour = parse(getComputedStyle(node).backgroundColor);
          if (colour[3] > 0) {
            ground = colour;
            break;
          }
        }
        const box = img.getBoundingClientRect();
        return { src: img.getAttribute('src') ?? '', shown: box.width > 0 && box.height > 0 && getComputedStyle(img).visibility !== 'hidden', ground };
      });
  });
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`Full-colour logo (${colorScheme} theme)`, () => {
    test.use({ colorScheme });

    test('no page shows the white reversed logo; every shown logo is the full-colour file on white', async ({ page }) => {
      for (const path of PAGES) {
        await page.goto(path);
        const found = await logos(page);
        const shown = found.filter((logo) => logo.shown);
        expect(shown.length, `${path}: a logo shows`).toBeGreaterThan(0);
        for (const logo of found) {
          expect(logo.src, `${path}: no reversed file`).not.toMatch(/reversed/i);
          expect(logo.src, `${path}: the official files only`).toMatch(/mahb-(logo|symbol)/);
        }
        for (const logo of shown) {
          const [r, g, b, a] = logo.ground as Rgba;
          expect({ path, ground: [Math.round(r), Math.round(g), Math.round(b), a] }, 'the logo sits on solid white').toEqual({ path, ground: [255, 255, 255, 1] });
        }
      }
    });

    test('the header logo is the official full-colour artwork, drawn in its three colours on white', async ({ page, request }) => {
      await page.goto('/en/help');
      const tab = page.locator('[data-site-header] [data-logo-tab]');
      const image = tab.locator('img:visible').first();
      await expect(image).toBeVisible();
      // The file itself: MAHB's orange, blue and near-black, and no white (the reversed version's lettering).
      const svg = (await (await request.get((await image.getAttribute('src')) ?? '')).text()).toLowerCase();
      const fills = [...new Set([...svg.matchAll(/fill="(#[0-9a-f]{3,6})"/g)].map((match) => match[1]))].sort();
      expect(fills).toEqual(OFFICIAL_FILLS);
      await image.evaluate((img: HTMLImageElement) => img.decode());

      // The pixels on screen: mostly the white tab, with clear areas of each logo colour.
      const png = (await tab.screenshot()).toString('base64');
      const share = await page.evaluate(async (data) => {
        const picture = new Image();
        picture.src = `data:image/png;base64,${data}`;
        await picture.decode();
        const canvas = document.createElement('canvas');
        canvas.width = picture.width;
        canvas.height = picture.height;
        const context = canvas.getContext('2d')!;
        context.drawImage(picture, 0, 0);
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
        const near = (i: number, [r, g, b]: number[], tolerance: number) => Math.hypot(pixels[i] - r, pixels[i + 1] - g, pixels[i + 2] - b) <= tolerance;
        const counts = { white: 0, blue: 0, dark: 0, orange: 0 };
        for (let i = 0; i < pixels.length; i += 4) {
          if (pixels[i] >= 245 && pixels[i + 1] >= 245 && pixels[i + 2] >= 245) counts.white++;
          else if (near(i, [22, 100, 168], 40)) counts.blue++;
          else if (near(i, [35, 31, 32], 40)) counts.dark++;
          else if (near(i, [242, 109, 36], 50)) counts.orange++;
        }
        const total = pixels.length / 4;
        return { white: counts.white / total, blue: counts.blue / total, dark: counts.dark / total, orange: counts.orange / total };
      }, png);
      expect(share.white, 'the white tab').toBeGreaterThan(0.5);
      expect(share.blue, 'blue "AIRPORTS" and runway').toBeGreaterThan(0.02);
      expect(share.dark, 'dark "MALAYSIA"').toBeGreaterThan(0.01);
      expect(share.orange, 'orange tower').toBeGreaterThan(0.005);
    });

    test('header words and controls keep 4.5:1 on the bar, even over the darkest or lightest backdrop', async ({ page }) => {
      await page.goto('/en');
      const worst = await page.evaluate((scheme) => {
        const parse = (value: string): number[] => {
          const srgb = /color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.e-]+))?\)/.exec(value);
          if (srgb) return [Number(srgb[1]) * 255, Number(srgb[2]) * 255, Number(srgb[3]) * 255, srgb[4] === undefined ? 1 : Number(srgb[4])];
          const rgb = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/.exec(value);
          return rgb ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3]), rgb[4] === undefined ? 1 : Number(rgb[4])] : [0, 0, 0, 0];
        };
        const over = (top: number[], under: number[]) => top.slice(0, 3).map((c, i) => c * top[3] + under[i] * (1 - top[3]));
        const lum = (rgb: number[]) => {
          const [r, g, b] = rgb.map((c) => {
            const v = c / 255;
            return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const ratio = (a: number[], b: number[]) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
        const header = document.querySelector('[data-site-header]')!;
        const bar = parse(getComputedStyle(header.querySelector(':scope > span')!).backgroundColor);
        // The bar is frosted glass: test it over the backdrop that is worst for each theme's ink.
        const backdrop = over(bar, scheme === 'dark' ? [255, 255, 255] : [0, 0, 0]);
        const results: { text: string; ratio: number }[] = [];
        for (const element of header.querySelectorAll<HTMLElement>('a, button, span')) {
          const ownText = [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim());
          const box = element.getBoundingClientRect();
          if (!ownText || box.width === 0 || element.closest('.sr-only') || getComputedStyle(element).visibility === 'hidden') continue;
          // Layers between the words and the bar (a pill's own fill), composited onto the bar.
          const layers: number[][] = [];
          for (let node: HTMLElement | null = element; node && node !== header; node = node.parentElement) {
            const colour = parse(getComputedStyle(node).backgroundColor);
            if (colour[3] > 0) layers.push(colour);
          }
          const ground = layers.reverse().reduce((under, layer) => over(layer, under), backdrop);
          const ink = parse(getComputedStyle(element).color);
          results.push({ text: element.textContent!.trim(), ratio: Math.round(ratio(over(ink, ground), ground) * 100) / 100 });
        }
        return results;
      }, colorScheme);
      expect(worst.length).toBeGreaterThan(0);
      for (const item of worst) expect(item.ratio, item.text).toBeGreaterThanOrEqual(4.5);
    });

    test('the phone menu shows the full-colour logo on white', async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'phone', 'the phone menu');
      await page.goto('/en/help');
      await page.getByRole('navigation', { name: 'Quick navigation' }).getByRole('button', { name: 'Menu' }).click();
      const dialog = page.getByRole('dialog', { name: 'Menu' });
      await expect(dialog).toBeVisible();
      const found = (await logos(page)).filter((logo) => logo.shown);
      expect(found.length).toBeGreaterThan(1);
      for (const logo of found) {
        expect(logo.src).not.toMatch(/reversed/i);
        expect(logo.ground.map((c) => Math.round(c))).toEqual([255, 255, 255, 1]);
      }
    });
  });
}
