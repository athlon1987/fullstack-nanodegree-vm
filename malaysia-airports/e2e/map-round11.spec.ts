import { expect, test, type Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';

/**
 * Round 11 (docs/qa/fixes/round11.md, "Map and network pages"): the network map on the network
 * pages (`/en/parking`, `/en/flights`...), the airports directory and the home. Borneo is the larger
 * panel on a phone; the codes of the domestic airports and STOLports are drawn wherever they have
 * room, on every map and at every width; no code is faded; no two pointer targets overlap; and on a
 * network page the chip a reader points at and the marker it lights share one screen.
 */

/** Bring the page's map into view (the directory is a client component: its map can be replaced once while it hydrates). */
async function mapInView(page: Page) {
  const map = page.locator('[data-network-map]').first();
  await expect(async () => {
    await map.evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().top - 80));
  }).toPass({ timeout: 15_000 });
  await page.waitForTimeout(400);
  return map;
}

/** Each panel's drawing, by panel. */
async function panels(page: Page) {
  const map = await mapInView(page);
  return map.evaluate((root) =>
    Object.fromEntries(
      [...root.querySelectorAll<HTMLElement>('.network-panel')].map((panel) => {
        const box = panel.querySelector('svg')!.getBoundingClientRect();
        return [panel.dataset.panel!, { width: box.width, height: box.height }];
      }),
    ),
  );
}

/** The texts the map draws (gateway labels and codes), with their effective opacity, fill and the midnight behind them. */
async function drawnTexts(page: Page) {
  const map = await mapInView(page);
  return map.evaluate((root) => {
    const probe = document.createElement('span');
    probe.style.color = 'var(--color-midnight)';
    root.appendChild(probe);
    const midnight = getComputedStyle(probe).color;
    probe.remove();
    return [...root.querySelectorAll('svg text')]
      .filter((text) => parseFloat(getComputedStyle(text).fontSize) > 0 && Number(getComputedStyle(text).opacity) > 0 && text.getBoundingClientRect().width > 0)
      .map((text) => {
        let opacity = 1;
        for (let element: Element | null = text; element && element !== root; element = element.parentElement) opacity *= Number(getComputedStyle(element).opacity);
        return { text: text.textContent ?? '', opacity, fill: getComputedStyle(text).fill, midnight };
      });
  });
}

const rgb = (value: string) => (value.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
const luminance = (channels: number[]) =>
  channels.map((c) => c / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
function contrast(fill: string, ground: string, opacity: number) {
  const [f, g] = [rgb(fill), rgb(ground)];
  const shown = f.map((c, i) => c * opacity + g[i] * (1 - opacity));
  const [a, b] = [luminance(shown), luminance(g)].sort((p, q) => q - p);
  return (a + 0.05) / (b + 0.05);
}

const MAPS = ['/en/airports', '/en/parking', '/en'];

test.describe('phones', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name === 'desktop', 'phone widths');
  });

  for (const width of [390, 360]) {
    for (const path of [...MAPS, '/ms/flights']) {
      test(`Borneo is the wider and the taller panel at ${width} on ${path}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(path);
        const { peninsular, borneo } = await panels(page);
        // Was 318 x 209 against 288 x 355 (critique round 10-4, issue 3).
        expect(borneo.width).toBeGreaterThanOrEqual(1.8 * peninsular.width);
        expect(borneo.height).toBeGreaterThanOrEqual(peninsular.height);
        expect(borneo.width).toBeGreaterThanOrEqual(width - 110);
      });
    }
  }

  for (const path of MAPS) {
    test(`the phone map draws the domestic and STOLport codes that have room on ${path}`, async ({ page }) => {
      await page.goto(path);
      const texts = await drawnTexts(page);
      // Was 5 (the gateways only). 17 domestic airports and 17 STOLports.
      expect(texts.length).toBeGreaterThanOrEqual(30);
      for (const code of ['KUL', 'BKI', 'KCH', 'MYY', 'SDK', 'TWU', 'SBW', 'KBR', 'KUA', 'KUD']) expect(texts.map((text) => text.text)).toContain(code);
    });
  }
});

test.describe('desktop', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'desktop widths');
  });

  for (const path of ['/en/parking', '/ms/flights']) {
    for (const width of [1024, 1440]) {
      test(`the network page's map is as large as the directory's, with its codes, at ${width} on ${path}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        const { peninsular, borneo } = await panels(page);
        // Was 683 x 307 at 1440, panels 228 and 431 px wide (critique round 10-4, issue 1).
        expect(borneo.width).toBeGreaterThanOrEqual(width >= 1280 ? 660 : 520);
        expect(peninsular.width).toBeGreaterThanOrEqual(width >= 1280 ? 350 : 280);
        const texts = await drawnTexts(page);
        expect(texts.length).toBeGreaterThanOrEqual(width >= 1280 ? 38 : 34);
      });
    }
  }

  test('the home map is as large as the directory map, with its codes', async ({ page }) => {
    await page.goto('/en');
    const { peninsular, borneo } = await panels(page);
    // Was 208 and 392 px at 1440, with the 5 gateway codes.
    expect(borneo.width).toBeGreaterThanOrEqual(660);
    expect(peninsular.width).toBeGreaterThanOrEqual(350);
    expect((await drawnTexts(page)).length).toBeGreaterThanOrEqual(38);
  });

  for (const width of [1280, 1440, 1920]) {
    test(`a chip and the marker it lights share one screen at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/en/parking');
      const band = page.locator('[data-hub-band]');
      const chips = band.locator('[data-chip]');
      const last = chips.last();
      // Scrolled so the last chip sits at the bottom of the window: every chip and the whole map
      // are on the screen at once, under the sticky header.
      await last.evaluate((chip) => window.scrollBy(0, chip.getBoundingClientRect().bottom - window.innerHeight + 16));
      await page.waitForTimeout(300);
      const header = await page.evaluate(() => document.querySelector('header')!.getBoundingClientRect().bottom);
      const map = (await band.locator('[data-network-map]').boundingBox())!;
      expect(map.y, 'the map under the header').toBeGreaterThanOrEqual(header - 1);
      for (const slug of ['lgk', 'tod', 'kud', 'mur', 'kch']) {
        const chip = band.locator(`[data-chip="${slug}"]`);
        await chip.hover();
        const marker = band.locator(`.network-marker[data-slug="${slug}"]`);
        await expect(marker.locator('.network-ring')).toHaveCSS('opacity', '1');
        const [chipBox, markerBox] = [(await chip.boundingBox())!, (await marker.locator('.network-ring').boundingBox())!];
        for (const box of [chipBox, markerBox]) {
          expect(box.y, slug).toBeGreaterThanOrEqual(header - 1);
          expect(box.y + box.height, slug).toBeLessThanOrEqual(900);
        }
      }
    });
  }
});

for (const scheme of ['dark', 'light'] as const) {
  for (const path of ['/en/parking', '/ms/transport', '/en/flights']) {
    test(`no code on the network page's map is faded (${scheme}, ${path})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(path);
      const texts = await drawnTexts(page);
      expect(texts.length).toBeGreaterThanOrEqual(28);
      // Critique round 10-4, issue 6: LGK and KCH were at 45 % opacity, about 2:1 on navy.
      for (const text of texts) {
        expect(text.opacity, text.text).toBe(1);
        expect(contrast(text.fill, text.midnight, text.opacity), text.text).toBeGreaterThanOrEqual(4.5);
      }
      // Not ready is a dashed outline (shape, not only colour), and the key says so.
      const soon = page.locator('[data-hub-band] .network-marker[data-dim="soon"] .network-soon');
      expect(await soon.count()).toBe(await page.locator('[data-hub-band] [data-chip]').count());
      await expect(soon.first()).toHaveAttribute('stroke-dasharray', /\d/);
      await expect(page.locator('[data-hub-band] .network-marker:not([data-dim]) .network-soon')).toHaveCount(0);
    });
  }
}

test('no two pointer links on the directory map overlap', async ({ page }) => {
  await page.goto('/en/airports');
  await page.waitForLoadState('networkidle');
  // Round 10 at 390: five pairs in the Kelabit highlands (gsa-lsm, bkm-bbn, bkm-lsm, lbp-lgl, odn-mzv).
  // The directory is a client component that can redraw its map once while it hydrates: scroll to
  // the map and sample again until every link is reached.
  await expect(async () => {
    await mapInView(page);
    const result = await page.evaluate(() => {
      const overlaps = new Set<string>();
      const reach = new Set<string>();
      for (const target of document.querySelectorAll('.network-target')) {
        const box = target.getBoundingClientRect();
        for (let x = box.x; x <= box.right; x += 1) {
          for (let y = box.y; y <= box.bottom; y += 1) {
            if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
            const hits = [...new Set(document.elementsFromPoint(x, y).filter((element) => element.classList.contains('network-target')).map((element) => element.parentElement!.dataset.slug!))];
            if (hits.length > 1) overlaps.add(hits.sort().join('-'));
            for (const slug of hits) reach.add(slug);
          }
        }
      }
      return { overlaps: [...overlaps], targets: reach.size };
    });
    expect(result.overlaps).toEqual([]);
    expect(result.targets).toBe(39);
  }).toPass({ timeout: 30_000 });
});

for (const path of ['/en', '/en/parking']) {
  test(`no two marker title targets overlap on ${path}`, async ({ page }) => {
    await page.goto(path);
    await mapInView(page);
    const discs = await page.locator('[data-network-map] .network-hit').evaluateAll((circles) =>
      circles.map((circle) => {
        const box = circle.getBoundingClientRect();
        return { slug: circle.closest<SVGGElement>('[data-slug]')!.dataset.slug!, panel: circle.closest<HTMLElement>('[data-panel]')!.dataset.panel!, x: box.x + box.width / 2, y: box.y + box.height / 2, r: box.width / 2 };
      }),
    );
    expect(discs).toHaveLength(39);
    for (let i = 0; i < discs.length; i++) {
      for (let j = i + 1; j < discs.length; j++) {
        const [a, b] = [discs[i], discs[j]];
        if (a.panel !== b.panel) continue;
        expect(Math.hypot(a.x - b.x, a.y - b.y), `${a.slug} and ${b.slug}`).toBeGreaterThanOrEqual(a.r + b.r - 0.5);
      }
    }
  });
}

for (const path of ['/en/parking', '/ms/flights', '/en', '/ms/airports']) {
  test(`the map, its key and its chips pass the accessibility scan on ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await mapInView(page);
    await page.waitForTimeout(2500);
    await expectNoAxeViolations(page, { include: 'figure:has([data-network-map])' });
  });
}
