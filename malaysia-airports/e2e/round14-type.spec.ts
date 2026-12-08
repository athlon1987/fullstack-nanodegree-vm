import { expect, test, type Page } from '@playwright/test';

/**
 * Round 14, type and ornaments (spec 2.5, 2.6; acceptance test T-T7; step A2). The owner said the
 * short gold dashes before labels and the gold bars on the left of boxes "make it look Claude
 * generated"; spec 2.6 removed every one, and `src/design-guards.test.ts` keeps them out of the
 * code. This spec checks the rendered pages, where a colour can also arrive through a token:
 *
 * - no element of at most 40 x 2 px with a gold background (a dash or a short rule);
 * - no rotated gold square (the concept banner's and the footer's lozenges);
 * - no gold bar on the left edge of a box (a gold left border that the right border does not share);
 * - no `::after` with a gold background on the current navigation item, and that item still has its
 *   mark (an underline in the page's ink, CanvasText in forced colours: spec 2.6, revised row);
 * - no eyebrow and no footer column title with a gold computed colour;
 * - the concept banner says exactly the dictionary's words, in both languages.
 *
 * "Gold" is any of the scope's own gold tokens (`--color-gold`, `-hover`, `-ink`, `-bright`) as the
 * element resolves them, so the light, dark and media values are all covered; translucent uses
 * (`bg-gold/60`) count. Gold-soft badges and chips, the gold button and the code pills are things,
 * not labels, and are bigger than the dash rule; they are allowed (spec 2.5).
 *
 * Pages: spec 10's listed pages; the integration step (A7) added Stream B's board, directory,
 * lounges, outlet and credits pages.
 */

const PAGES = [
  '/en',
  '/ms',
  '/en/kul',
  '/en/pen',
  '/en/kul/flights',
  '/ms/kul/flights',
  '/en/kul/shop-dine',
  '/ms/kul/shop-dine',
  '/en/kul/shop-dine/paul-le-cafe',
  '/en/kul/lounges',
  '/en/kul/facilities',
  '/en/kul/parking',
  '/en/kul/transit',
  '/en/help',
  '/en/corporate/leadership',
  '/en/guides',
  '/en/notices',
  '/en/credits',
  '/en/about-this-prototype',
];

const BANNER = {
  en: { long: 'Concept prototype, not an official Malaysia Airports website', short: 'Concept prototype, not official' },
  ms: { long: 'Prototaip konsep, bukan laman web rasmi Malaysia Airports', short: 'Prototaip konsep, bukan rasmi' },
} as const;

interface Finding {
  rule: string;
  what: string;
}

/** Scrolls to the end (so lazily rendered parts exist), then lists every gold ornament or gold label. */
async function goldFindings(page: Page): Promise<Finding[]> {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight) {
      window.scrollTo(0, y);
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(300);
  return page.evaluate(() => {
    // Any CSS colour (hex, rgb(), oklab() from `bg-gold/60`, ...) to [r, g, b, a 0-255], painted on a
    // 1 x 1 canvas. (A probe element's computed colour is not reliable here: under reduced motion
    // the site's tiny transitions report the previous colour for a frame.)
    const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const cache = new Map<string, number[] | null>();
    const rgba = (value: string): number[] | null => {
      if (!value) return null;
      if (cache.has(value)) return cache.get(value)!;
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = 'rgba(0, 0, 0, 0)';
      context.fillStyle = value;
      context.fillRect(0, 0, 1, 1);
      const result = [...context.getImageData(0, 0, 1, 1).data];
      cache.set(value, result);
      return result;
    };
    const TOKENS = ['--color-gold', '--color-gold-hover', '--color-gold-ink', '--color-gold-bright'];
    const isGold = (element: Element, colour: string) => {
      const value = rgba(colour);
      if (!value || value[3] === 0) return false;
      const style = getComputedStyle(element);
      return TOKENS.some((token) => {
        const gold = rgba(style.getPropertyValue(token).trim());
        return gold !== null && gold.slice(0, 3).every((channel, index) => Math.abs(channel - value[index]) <= 3);
      });
    };
    const describe = (element: Element) => {
      const text = (element.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
      return `${element.tagName.toLowerCase()}.${String(element.getAttribute('class') ?? '').split(/\s+/).slice(0, 6).join('.')}${text ? ` "${text}"` : ''}`;
    };
    const rendered = (element: Element) => element.getClientRects().length > 0;
    const findings: { rule: string; what: string }[] = [];
    for (const element of document.querySelectorAll('body *')) {
      if (!rendered(element)) continue;
      const style = getComputedStyle(element);
      const box = element.getBoundingClientRect();
      const goldBg = isGold(element, style.backgroundColor);
      if (goldBg && box.width > 0 && box.height > 0 && box.width <= 40 && box.height <= 2) findings.push({ rule: 'gold dash or short rule (<= 40 x 2 px)', what: describe(element) });
      if (goldBg) {
        // Tailwind 4's `rotate-45` sets the `rotate` property; a hand-written one may use `transform`.
        let degrees = style.rotate !== 'none' ? parseFloat(style.rotate) : 0;
        if (style.transform !== 'none') {
          const [a, b] = (style.transform.match(/-?[\d.]+/g) ?? []).map(Number);
          degrees += (Math.atan2(b, a) * 180) / Math.PI;
        }
        if (Math.abs((Math.abs(degrees) % 90) - 45) < 1) findings.push({ rule: 'rotated gold square', what: describe(element) });
      }
      if (style.borderLeftStyle !== 'none' && parseFloat(style.borderLeftWidth) > 0 && isGold(element, style.borderLeftColor) && !(style.borderRightStyle !== 'none' && parseFloat(style.borderRightWidth) > 0 && isGold(element, style.borderRightColor))) {
        findings.push({ rule: 'gold bar on the left edge', what: describe(element) });
      }
    }
    for (const element of document.querySelectorAll('.type-eyebrow, [data-site-footer] h2')) {
      if (rendered(element) && isGold(element, getComputedStyle(element).color)) findings.push({ rule: 'gold eyebrow or footer title', what: describe(element) });
    }
    for (const element of document.querySelectorAll('nav a[aria-current]')) {
      if (rendered(element) && isGold(element, getComputedStyle(element, '::after').backgroundColor)) findings.push({ rule: 'gold ::after on the current item', what: describe(element) });
    }
    return findings;
  });
}

test.describe('round 14: no gold ornaments or gold labels (T-T7)', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const path of PAGES) {
    test(`${path}: no gold dash, diamond, left bar, nav underline or label`, async ({ page }) => {
      await page.goto(path);
      expect(await goldFindings(page)).toEqual([]);
    });
  }

  test('a control: the same check finds the round-13 ornaments when they are put back', async ({ page }) => {
    await page.goto('/en/guides');
    await page.evaluate(() => {
      const host = document.querySelector('main')!;
      host.insertAdjacentHTML(
        'afterbegin',
        '<p class="type-eyebrow" style="color: var(--color-gold-ink)"><span style="display:block;height:1px;width:28px;background:var(--color-gold)"></span>Kicker</p>' +
          '<span style="display:block;width:6px;height:6px;rotate:45deg;background:var(--color-gold-bright)"></span>' +
          '<div style="border-left:2px solid var(--color-gold);padding:4px">Box</div>',
      );
    });
    const rules = (await goldFindings(page)).map((finding) => finding.rule).sort();
    expect(rules).toEqual(['gold bar on the left edge', 'gold dash or short rule (<= 40 x 2 px)', 'gold eyebrow or footer title', 'rotated gold square']);
  });
});

test.describe('round 14: the current navigation item keeps an ink mark (spec 2.6)', () => {
  test('header navigation and corporate tabs: an underline in the ink of their bar, visible in forced colours too', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the header bar and the corporate row are desktop navigation (phones use the menu)');
    const mark = (selector: string) =>
      page.locator(selector).first().evaluate((element) => {
        const after = getComputedStyle(element, '::after');
        return { content: after.content, height: after.height, opacity: after.opacity, background: after.backgroundColor, ink: getComputedStyle(element).color };
      });
    await page.goto('/en/guides');
    const header = await mark('[data-site-header] nav a[aria-current]');
    expect(header).toMatchObject({ height: '2px', opacity: '1' });
    expect(header.background, 'the rule is drawn in the link’s own ink').toBe(header.ink);

    await page.goto('/en/corporate/leadership');
    const corporate = await mark('nav[aria-label="Corporate sections"] a[aria-current="page"]:visible');
    expect(corporate).toMatchObject({ height: '2px', opacity: '1' });
    expect(corporate.background, 'the band’s ink (on-inverse), not navy on navy').toBe(corporate.ink);

    await page.emulateMedia({ forcedColors: 'active' });
    await page.goto('/en/guides');
    const forced = await mark('[data-site-header] nav a[aria-current]');
    // In forced colours the link itself is LinkText; body text is CanvasText.
    const canvasText = await page.evaluate(() => getComputedStyle(document.body).color);
    expect(forced.opacity).toBe('1');
    expect(forced.background, 'drawn in CanvasText').toBe(canvasText);
    expect(forced.background).not.toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
  });
});

test.describe('round 14: the concept banner (spec 1.2, 2.6)', () => {
  for (const lang of ['en', 'ms'] as const) {
    test(`${lang}: the dictionary's words exactly, then a chevron and no lozenge`, async ({ page }, testInfo) => {
      await page.goto(`/${lang}`);
      const banner = page.locator(`a[href="/${lang}/about-this-prototype"]`).first();
      const expected = testInfo.project.name === 'desktop' ? BANNER[lang].long : BANNER[lang].short;
      expect(await banner.innerText()).toBe(expected);
      await expect(banner).toHaveAccessibleName(expected);
      // The cue after the words is the Lucide chevron, hidden from assistive technology.
      const cue = await banner.evaluate((element) => {
        const last = element.lastElementChild;
        return { tag: last?.tagName.toLowerCase(), hidden: last?.getAttribute('aria-hidden'), children: element.children.length };
      });
      expect(cue).toEqual({ tag: 'svg', hidden: 'true', children: 3 });
      expect(await banner.evaluate((element) => getComputedStyle(element).fontSize)).toBe('14px');
    });
  }
});
