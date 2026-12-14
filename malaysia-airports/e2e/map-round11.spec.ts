import { expect, test, type Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';

/**
 * Round 11 (docs/qa/fixes/round11.md, "Map and network pages"): the network map. Borneo is the larger
 * panel on a phone; no code is faded; no two pointer targets overlap.
 *
 * Round 15 (spec 3.12, 3.13, 4.9 "Malaysia map on 9 pages → /airports"; D-3; PG-11, PG-12), intended
 * change: the map's only home is All 39 airports (`/airports`). It is closed on phones ("Show on a
 * map") and open beside the lists from 64rem; it draws the lit codes only (the five international
 * airports), every one of the 39 airports is a titled dot, and no marker is a link (the lists are the
 * links). The pickers, the hubs and the coming-soon pages draw no map, so the round-11 tests of the
 * maps on `/parking`, `/flights` and `/transport` (their size, their chips lighting markers, their
 * dashed "not ready" outlines) are replaced by the tests below; the home's map is stream A's page.
 */

/** Bring the page's map into view (the directory is a client component: its map can be replaced once while it hydrates). */
async function mapInView(page: Page) {
  const map = page.locator('[data-network-map]').first();
  // Round 15: closed on phones behind "Show on a map"; one tap opens it.
  const details = page.locator('details:has([data-network-map])');
  if ((await details.count()) && !(await details.evaluate((element) => (element as HTMLDetailsElement).open))) await details.locator(':scope > summary').click();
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

const MAPS = ['/en/airports', '/ms/airports'];
/** The five international airports: the codes the map draws (lit codes only). */
const LIT = ['KUL', 'PEN', 'LGK', 'BKI', 'KCH'];

test.describe('phones', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name === 'desktop', 'phone widths');
  });

  for (const width of [390, 360]) {
    for (const path of MAPS) {
      test(`Borneo is the wider and the taller panel at ${width} on ${path}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(path);
        // Closed until asked for (round 15): the lists come first on a phone.
        await expect(page.locator('details:has([data-network-map])')).not.toHaveAttribute('open', '');
        const { peninsular, borneo } = await panels(page);
        // Was 318 x 209 against 288 x 355 (critique round 10-4, issue 3).
        expect(borneo.width).toBeGreaterThanOrEqual(1.8 * peninsular.width);
        expect(borneo.height).toBeGreaterThanOrEqual(peninsular.height);
        expect(borneo.width).toBeGreaterThanOrEqual(width - 110);
      });
    }
  }

  for (const path of MAPS) {
    test(`the phone map draws the lit codes, and every airport is a titled dot, on ${path}`, async ({ page }) => {
      await page.goto(path);
      const texts = await drawnTexts(page);
      expect(texts.map((text) => text.text).sort()).toEqual([...LIT].sort());
      await expect(page.locator('[data-network-map] .network-hit')).toHaveCount(39);
    });
  }
});

test.describe('desktop', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'desktop widths');
  });

  for (const path of MAPS) {
    for (const width of [1024, 1440]) {
      test(`the map is open beside the lists, Borneo the larger panel, with the lit codes, at ${width} on ${path}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await expect(page.locator('details:has([data-network-map])')).toHaveAttribute('open', '');
        const { peninsular, borneo } = await panels(page);
        expect(borneo.width).toBeGreaterThanOrEqual(1.8 * peninsular.width);
        expect(borneo.width).toBeGreaterThanOrEqual(220);
        // Beside the lists: the map and the first list share the window's height.
        const map = (await page.locator('[data-network-map]').boundingBox())!;
        const list = (await page.getByRole('main').getByRole('link', { name: /Kota Kinabalu/ }).first().boundingBox())!;
        expect(map.x, 'the map is to the right of the lists').toBeGreaterThan(list.x + list.width);
        expect((await drawnTexts(page)).map((text) => text.text).sort()).toEqual([...LIT].sort());
      });
    }
  }
});

test.describe('the map has one home', () => {
  for (const path of ['/en/parking', '/ms/flights', '/en/transport', '/en/map', '/en/kul', '/en/pkg', '/en/pen/shop-dine']) {
    test(`${path} draws no network map, no hub chips and no Pause`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('[data-network-map]')).toHaveCount(0);
      await expect(page.locator('[data-hub-band], [data-chip]')).toHaveCount(0);
      await expect(page.getByRole('main').getByRole('button', { name: /^Pause/ })).toHaveCount(0);
    });
  }
});

for (const scheme of ['dark', 'light'] as const) {
  for (const path of MAPS) {
    test(`no code on the map is faded (${scheme}, ${path})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(path);
      const texts = await drawnTexts(page);
      expect(texts.length).toBe(LIT.length);
      // Critique round 10-4, issue 6: LGK and KCH were at 45 % opacity, about 2:1 on navy.
      for (const text of texts) {
        expect(text.opacity, text.text).toBe(1);
        expect(contrast(text.fill, text.midnight, text.opacity), text.text).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
}

test('no marker on the map is a link: the lists are the links', async ({ page }) => {
  await page.goto('/en/airports');
  await page.waitForLoadState('networkidle');
  await mapInView(page);
  await expect(page.locator('[data-network-map] a')).toHaveCount(0);
  await expect(page.locator('[data-network-map] .network-target')).toHaveCount(0);
  // Every airport is still one link in the lists.
  const links = await page.getByRole('main').locator('a[href^="/en/"]').evaluateAll((anchors) => new Set(anchors.map((anchor) => anchor.getAttribute('href')!.split('/')[2]).filter((slug) => /^[a-z]{3}$/.test(slug))).size);
  expect(links).toBeGreaterThanOrEqual(39);
});

for (const path of MAPS) {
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

for (const path of MAPS) {
  test(`the map and its key pass the accessibility scan on ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await mapInView(page);
    await page.waitForTimeout(500);
    await expectNoAxeViolations(page, { include: 'figure:has([data-network-map])' });
  });
}
