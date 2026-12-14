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
      // Polish X3: a solid bar of 2 px or more on the left edge alone, in any colour (a 3 px blue rule
      // on the airport's notice card had passed the gold-only check). Dotted and dashed lines are the
      // timeline rails and dividers the design guard allows by name.
      if (style.borderLeftStyle === 'solid' && parseFloat(style.borderLeftWidth) >= 2 && !(style.borderRightStyle === 'solid' && parseFloat(style.borderRightWidth) >= parseFloat(style.borderLeftWidth))) {
        findings.push({ rule: 'bar on the left edge (any colour)', what: describe(element) });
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
          '<div style="border-left:2px solid var(--color-gold);padding:4px">Box</div>' +
          '<div style="border-left:3px solid #4c7fd9;padding:4px">Notice</div>',
      );
    });
    const rules = (await goldFindings(page)).map((finding) => finding.rule).sort();
    // The gold box counts twice (gold, and a bar in any colour); the blue notice box once.
    expect(rules).toEqual(['bar on the left edge (any colour)', 'bar on the left edge (any colour)', 'gold bar on the left edge', 'gold dash or short rule (<= 40 x 2 px)', 'gold eyebrow or footer title', 'rotated gold square']);
  });
});

test.describe('round 14: the current navigation item keeps an ink mark (spec 2.6)', () => {
  test('header navigation and the corporate Sections panel: an underline in the ink of their bar, visible in forced colours too', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the header bar and the corporate row are desktop navigation (phones use the menu)');
    const mark = (selector: string) =>
      page.locator(selector).first().evaluate((element) => {
        const after = getComputedStyle(element, '::after');
        return { content: after.content, height: after.height, opacity: after.opacity, background: after.backgroundColor, ink: getComputedStyle(element).color };
      });
    await page.goto('/en/guides');
    // Round 15 (spec 2.2): the header's items are the four menu buttons; the current page's category
    // (Travel guides here) carries the mark.
    const header = await mark('[data-site-header] nav [aria-current]');
    expect(header).toMatchObject({ height: '2px', opacity: '1' });
    // The button's colour eases in (its hover transition) while the rule takes the final ink at once;
    // read both once the transition has ended (I2: one unit apart under load, A8's note).
    await expect
      .poll(async () => {
        const settled = await mark('[data-site-header] nav [aria-current]');
        return settled.background === settled.ink;
      }, { message: 'the rule is drawn in the link’s own ink', timeout: 5_000 })
      .toBe(true);

    // Round 15 (spec 3.24, I2): the corporate tab row gave way to the corporate local nav; the current
    // page is marked in its Sections panel, the tile's name underlined 2 px in the tile's ink (S0's
    // `.tile[aria-current]` rule).
    await page.goto('/en/corporate/leadership');
    await page.locator('[data-local-nav] button[aria-expanded]').click();
    const current = page.locator('[data-sections-panel] a.tile[aria-current="page"] .tile-name > span');
    await expect(current).toBeVisible();
    const corporate = await current.evaluate((element) => ({ shadow: getComputedStyle(element).boxShadow, ink: getComputedStyle(element).color }));
    expect(corporate.shadow, 'a 2 px inset rule').toMatch(/inset/);
    expect(corporate.shadow).toMatch(/-2px/);
    expect(corporate.shadow.startsWith(corporate.ink), `the rule in the tile's ink (${corporate.shadow})`).toBe(true);

    await page.emulateMedia({ forcedColors: 'active' });
    await page.goto('/en/guides');
    const forced = await mark('[data-site-header] nav [aria-current]');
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

/* ------------------------------------------------------------------------------------------
 * Polish X3 (fix group G3): words never broken inside, one heading step, sentence-case labels,
 * the corporate tabs on one line, the body paragraph sizes (T-T5).
 * --------------------------------------------------------------------------------------- */

/** Words of the elements matched by `selector` that wrap inside themselves (a break that is not at a space or a <wbr>). */
async function brokenWords(page: Page, selector: string): Promise<string[]> {
  return page.evaluate((sel) => {
    const found: string[] = [];
    for (const root of document.querySelectorAll(sel)) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement;
        if (!parent || !parent.getClientRects().length || parent.closest('.sr-only')) continue;
        // A word between spaces, hyphens or slashes: a break after "-" or "/" is a normal one ("colour-/graded").
        // Round 15 (spec 3 "Tiles", LG-T3; I2): so is a break at a soft hyphen (U+00AD), the Malay tile
        // names' designed hyphenation point ("Pener-" / "bangan"), as `layout-round4` counts it.
        const text = node.textContent ?? '';
        for (const match of text.matchAll(/[^\s\-/\u00AD]+/g)) {
          // A part next to a soft hyphen is not measured (the hyphen glyph drawn at a line end belongs
          // to the range after it), as in layout-round4's check.
          if (text[match.index! - 1] === '\u00AD' || text[match.index! + match[0].length] === '\u00AD') continue;
          const range = document.createRange();
          range.setStart(node, match.index!);
          range.setEnd(node, match.index! + match[0].length);
          const tops = new Set([...range.getClientRects()].filter((rect) => rect.width > 0.5).map((rect) => Math.round(rect.top)));
          if (tops.size > 1) found.push(match[0]);
        }
      }
    }
    return found;
  }, selector);
}

test.describe('polish X3: no word broken inside itself', () => {
  test.use({ reducedMotion: 'reduce' });
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'sets its own phone widths');
  });

  // Round 15 (spec 3.3, I2): the hub's quick actions became its tile grid (S0's TileGrid, Malay words
  // with soft hyphens: a break at one is a hyphenation, and the word's two halves are separate matches).
  test('hub tile names at 320, 360 and 390 px (Pengangkutan, Penerbangan), leadership names and roles at 320 and 390 px', async ({ page }) => {
    const cases: [string, string, number[]][] = [
      ['/ms/kul', 'main ul[data-tile-grid] .tile-name', [320, 360, 390]],
      ['/ms/pen', 'main ul[data-tile-grid] .tile-name', [360, 390]],
      ['/en/kul', 'main ul[data-tile-grid] .tile-name', [320, 360, 390]],
      ['/en/corporate/leadership', '[data-proportion^="leadership-"] article', [320, 390, 1440]],
      ['/ms/corporate/leadership', '[data-proportion^="leadership-"] article', [320, 390, 1440]],
    ];
    for (const [path, selector, widths] of cases) {
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await expect(page.locator(selector).first()).toBeVisible();
        expect(await brokenWords(page, selector), `${path} at ${width} px`).toEqual([]);
      }
    }
  });

  test('the footer e-mail address and the credits values (320 and 390 px, and 200 % zoom for the credits)', async ({ page }) => {
    for (const lang of ['en', 'ms']) {
      for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/${lang}`);
        expect(await brokenWords(page, '[data-site-footer] a[href^="mailto:"]'), `/${lang} footer at ${width} px`).toEqual([]);
      }
      for (const width of [195, 320, 390]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/${lang}/credits`);
        // WCAG 1.4.10: every credit value has room (none under 120 px), nothing scrolls sideways.
        const narrow = await page.evaluate(() =>
          [...document.querySelectorAll('main dl dd')].filter((dd) => dd.getClientRects().length && dd.getBoundingClientRect().width < 120).map((dd) => (dd.textContent ?? '').slice(0, 30)),
        );
        expect(narrow, `/${lang}/credits at ${width} px: values under 120 px wide`).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `/${lang}/credits at ${width} px: sideways scroll`).toBeLessThanOrEqual(0);
        expect(await brokenWords(page, 'main dl dd'), `/${lang}/credits at ${width} px`).toEqual([]);
      }
    }
  });

  test('an external link’s arrow never sits alone on a line (credits and the airport contacts, 390 and 1440 px)', async ({ page }) => {
    for (const [path, width] of [['/en/kul', 1440], ['/ms/kul', 1440], ['/en/credits', 1440], ['/en/credits', 390], ['/ms/credits', 390]] as const) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const orphans = await page.evaluate(() => {
        const out: string[] = [];
        for (const link of document.querySelectorAll('main a[target="_blank"]')) {
          const icon = link.querySelector('svg');
          if (!icon || !link.getClientRects().length) continue;
          const range = document.createRange();
          range.setStart(link, 0);
          range.setEndBefore(icon);
          const rects = [...range.getClientRects()].filter((rect) => rect.width > 1);
          if (rects.length && icon.getBoundingClientRect().top > Math.max(...rects.map((rect) => rect.top)) + 4) out.push((link.textContent ?? '').trim().slice(0, 40));
        }
        return out;
      });
      expect(orphans, `${path} at ${width} px`).toEqual([]);
    }
  });
});

test.describe('polish X3: one heading step, sentence case, one row of tabs', () => {
  test.use({ reducedMotion: 'reduce' });

  // Round 15 (spec 3.14, I2): the help centre is tiles, common questions and one contact row, so it has
  // one or two visible section h2 (round 14's had more than 5); the guides index and About this
  // prototype keep several, all at one size (C's round15-content "one heading step" covers 12 pages).
  test('the help centre, the guides index and About this prototype: every section h2 the same size, none below body size', async ({ page }) => {
    for (const lang of ['en', 'ms']) {
      for (const path of ['/help', '/guides', '/about-this-prototype']) {
        await page.goto(`/${lang}${path}`);
        const sizes = await page.evaluate(() => [...document.querySelectorAll('main h2')].filter((h) => h.getClientRects().length && !h.closest('dialog, [data-site-footer], [data-site-header], [data-alert-strip], .sr-only, [data-sources]') && !h.classList.contains('sr-only')).map((h) => parseFloat(getComputedStyle(h).fontSize)));
        expect(sizes.length, `/${lang}${path}`).toBeGreaterThan(0);
        expect(new Set(sizes).size, `/${lang}${path} h2 sizes ${sizes.join(', ')}`).toBe(1);
        // Spec 3.18: the guides index's 12 tiles sit under "4 small headings", at body size (never
        // below it); the help centre's and About's section headings stay one step above body size.
        if (path === '/guides') expect(sizes[0], `/${lang}${path}`).toBeGreaterThanOrEqual(17);
        else expect(sizes[0], `/${lang}${path}`).toBeGreaterThan(17);
      }
    }
  });

  // Round 15 (spec 3.5, 3.11; I2): the "Coming soon" badges and the section bar went (the coming-soon
  // template has an h1 and one sentence, the directory-only hub no badge). The guard stays on what
  // replaced them: no uppercase, letter-spaced label on those pages.
  test('coming-soon pages and the directory-only hub: sentence case, no letter-spaced label', async ({ page }) => {
    for (const path of ['/en/pkg', '/ms/pkg', '/en/pkg/flights', '/ms/pen/shop-dine']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 }), path).toBeVisible();
      const shouty = await page.evaluate(() =>
        [...document.querySelectorAll('main *, [data-local-nav] *')]
          .filter((el) => el.getClientRects().length && (el.textContent ?? '').trim() && (getComputedStyle(el).textTransform === 'uppercase' || (parseFloat(getComputedStyle(el).letterSpacing) || 0) > 0.5))
          .map((el) => (el.textContent ?? '').trim().slice(0, 30)),
      );
      expect(shouty, path).toEqual([]);
      await expect(page.locator('main').getByText(/^(coming soon|akan datang)$/i), path).toHaveCount(0);
    }
  });

  // Round 15 (spec 3.24, LN-1e; I2): the corporate tab row gave way to the corporate local nav, two
  // items (the name and Sections) on one 52 px bar at every width.
  test('the corporate local nav is one row of two items at 1280 and 1440 px in both languages', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'desktop widths');
    for (const lang of ['en', 'ms']) {
      for (const width of [1280, 1440]) {
        for (const path of ['/corporate', '/corporate/leadership', '/corporate/careers']) {
          await page.setViewportSize({ width, height: 900 });
          await page.goto(`/${lang}${path}`);
          const row = await page.locator('[data-local-nav]').evaluate((nav) => {
            const items = [...nav.querySelectorAll('a[href], button')].filter((el) => el.getClientRects().length && !el.closest('[data-sections-panel]'));
            return { items: items.length, tops: new Set(items.map((el) => Math.round(el.getBoundingClientRect().top + el.getBoundingClientRect().height / 2))).size, height: Math.round(nav.getBoundingClientRect().height) };
          });
          const where = `/${lang}${path} at ${width} px`;
          expect(row.items, `${where}: the name and Sections`).toBe(2);
          expect(row.tops, `${where}: one row`).toBe(1);
          expect(row.height, `${where}: bar height`).toBeLessThanOrEqual(52);
        }
      }
    }
  });
});

test.describe('polish X3: body paragraphs (T-T5)', () => {
  test.use({ reducedMotion: 'reduce' });
  // The pages of fix group G3. The facilities and lounges pages are left out: their place cards
  // (`facilities/place-listing.tsx`, outside G3) set 14 px on the card and leave its paragraphs
  // without a utility of their own (round14-fix-shell.md, open items).
  const T_T5_PAGES = ['/en', '/ms', '/en/kul', '/en/pen', '/en/help', '/ms/help', '/en/corporate/leadership', '/en/guides', '/en/about-this-prototype', '/en/kul/parking', '/en/kul/transit', '/en/notices', '/en/credits'];

  for (const path of T_T5_PAGES) {
    test(`${path}: every type-body element and every <p> without a type utility computes 17 px`, async ({ page }) => {
      await page.goto(path);
      const wrong = await page.evaluate(() =>
        [...document.querySelectorAll('main *')]
          .filter((el) => el.getClientRects().length && (el.textContent ?? '').trim())
          .filter((el) => el.classList.contains('type-body') || (el.tagName === 'P' && ![...el.classList].some((name) => /(^|:)type-/.test(name))))
          .map((el) => ({ size: parseFloat(getComputedStyle(el).fontSize), text: (el.textContent ?? '').trim().slice(0, 40) }))
          .filter((item) => Math.abs(item.size - 17) > 0.2)
          .map((item) => `${item.size}px "${item.text}"`),
      );
      expect(wrong).toEqual([]);
    });
  }
});
