import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { ALERT_STRIP, hideAlertStrip } from './support/alert-strip';
import { expectNoAxeViolations } from './support/axe';

/**
 * Round 14, the critical alert strip (spec 3; acceptance tests A-T1 to A-T12, step A3). The content
 * has no real critical notice, so what is on every page is the demonstration alert ("Example only",
 * Demo tag), switched on by default with the build variable `MA_DEMO_ALERT` (decision D-1). The
 * checks that the e2e run cannot make are unit tests: `src/content/notices.test.ts` (A-T8, A-T3's
 * `MA_DEMO_ALERT=off`) and `src/components/alerts/alert-strip.test.tsx` (A-T2's markup, A-T7's swap,
 * A-T10, A-T11's page inputs, the period words). A-T12 (the build's route table) is in the fix log.
 *
 * Round 15 (spec HO-6, D-1, SU-T2; A8): the demonstration now shows on the home and notices pages by
 * default (`MA_DEMO_ALERT=home`), with the phone line "Critical alerts show here." and no severity
 * word; `MA_DEMO_ALERT=on` restores every page. Every test here reads the build's mode from the
 * strip's `data-alert-pages` and checks the strip where that mode shows it: the inner page `/terms`
 * with `on`, the home otherwise (`stripPath`). The default mode's own checks (hidden elsewhere, before
 * hydration, after a client navigation, the panel) are `round15-foundation.spec.ts`'s.
 */

const TEXT = {
  en: 'Example only: a critical disruption would be announced here.',
  ms: 'Contoh sahaja: gangguan kritikal akan diumumkan di sini.',
} as const;
/** The demonstration's phone line (spec HO-6, below 48rem). */
const SHORT = { en: 'Critical alerts show here.', ms: 'Amaran kritikal di sini.' } as const;
const REGION = { en: 'Critical alerts', ms: 'Amaran kritikal' } as const;

/** Where this build shows the demonstration: `all` (MA_DEMO_ALERT=on) or `home` (the default). */
let modeCache: Promise<'all' | 'home'> | null = null;
async function stripMode(request: APIRequestContext): Promise<'all' | 'home'> {
  modeCache ??= request.get('/en').then(async (response) => ((await response.text()).includes('data-alert-pages="all"') ? 'all' : 'home'));
  return modeCache;
}

/** A page that shows the demonstration in this build: round 14's short inner page with `on`, else the home. */
async function stripPath(request: APIRequestContext, lang: 'en' | 'ms'): Promise<string> {
  return (await stripMode(request)) === 'all' ? `/${lang}/terms` : `/${lang}`;
}

/** Whether the demonstration shows on this path in this build (the home and notices pages by default). */
async function stripExpected(request: APIRequestContext, path: string): Promise<boolean> {
  return (await stripMode(request)) === 'all' || /^\/(en|ms)(\/notices)?$/.test(path);
}
const DETAILS = { en: 'Details: Example of a critical alert', ms: 'Butiran: Contoh amaran kritikal' } as const;

/** Spec 10's listed pages (A-T9: axe with the strip present). */
const LISTED = [
  '/en', '/ms', '/en/kul', '/en/pen', '/en/kul/flights', '/ms/kul/flights', '/en/kul/shop-dine', '/ms/kul/shop-dine',
  '/en/kul/shop-dine/charlotte-tilbury', '/en/kul/lounges', '/en/kul/facilities', '/en/kul/parking', '/en/kul/transit',
  '/en/help', '/en/corporate/leadership', '/en/guides', '/en/notices', '/en/credits', '/en/about-this-prototype',
];

type Prefs = { theme?: 'light' | 'dark'; highContrast?: boolean; textSize?: 100 | 112 | 125; reducedMotion?: boolean };
async function preferences(page: Page, prefs: Prefs): Promise<void> {
  await page.addInitScript((value) => {
    try {
      localStorage.setItem('ma:preferences:v1', JSON.stringify({ theme: 'light', textSize: 100, highContrast: false, reducedMotion: true, ...value }));
    } catch {}
  }, prefs);
}

/** The strip's geometry and what is cut or hidden in it. */
async function measure(page: Page, text: string) {
  return page.locator(ALERT_STRIP).evaluate((strip, expected) => {
    const line = strip.querySelector('p')!;
    const lineHeight = parseFloat(getComputedStyle(line).lineHeight);
    const inView = (element: Element | null) => {
      if (!element) return false;
      const box = element.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && box.left >= -0.5 && box.right <= window.innerWidth + 0.5;
    };
    const cut = [strip, ...strip.querySelectorAll('*')].filter((element) => {
      const style = getComputedStyle(element);
      return (
        (style.webkitLineClamp && style.webkitLineClamp !== 'none') ||
        style.textOverflow === 'ellipsis' ||
        (element.scrollWidth > element.clientWidth + 1 && style.overflowX !== 'visible') ||
        (element.scrollHeight > element.clientHeight + 1 && style.overflowY !== 'visible')
      );
    });
    // Every line box of the alert's own words lies inside the window.
    const words = [...line.querySelectorAll('span')].find((span) => span.textContent === expected);
    return {
      height: strip.getBoundingClientRect().height,
      lines: Math.round(line.getBoundingClientRect().height / lineHeight),
      textInView: Boolean(words) && [...words!.getClientRects()].every((box) => box.width > 0 && box.left >= -0.5 && box.right <= window.innerWidth + 0.5),
      tagInView: inView(strip.querySelector('[data-provenance="demo"]')),
      detailsInView: inView(strip.querySelector('a')),
      cut: cut.map((element) => element.outerHTML.slice(0, 80)),
      pageScrollX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  }, text);
}

test.describe('server HTML (A-T1)', () => {
  // Round 15: in the default mode the strip is still in every page's HTML (hidden by CSS outside the
  // home and notices pages, `data-alert-pages="home"`), so this check holds in both modes.
  test('every sitemap page has the strip after the skip link and before the header, with its region name', async ({ request }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the server HTML is the same for every browser');
    test.setTimeout(300_000);
    const sitemap = await (await request.get('/sitemap.xml')).text();
    const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
    expect(paths.length).toBeGreaterThan(200);
    const failures: string[] = [];
    const queue = [...paths];
    await Promise.all(
      Array.from({ length: 4 }, async () => {
        for (let path = queue.shift(); path; path = queue.shift()) {
          const response = await request.get(path);
          const html = await response.text();
          const lang = path.startsWith('/ms') ? 'ms' : 'en';
          const skip = html.indexOf('href="#main"');
          const strip = html.indexOf(`<section data-alert-strip="" aria-label="${REGION[lang]}"`);
          const header = html.indexOf('data-site-header');
          if (response.status() !== 200 || !(skip > -1 && skip < strip && strip < header) || html.split('data-alert-strip=""').length !== 2 || !html.includes(TEXT[lang])) {
            failures.push(`${path}: status ${response.status()}, skip ${skip}, strip ${strip}, header ${header}`);
          }
        }
      }),
    );
    expect(failures).toEqual([]);
  });

  // Round 15 (HO-6, HO-T7): the global 404 shows only an every-page strip: with `on` it has the
  // demonstration in both languages; by default it has none (it is neither a home nor a notices page),
  // and like every page it carries the concept banner in both languages (HO-T1).
  test('the global 404 (a URL matching no route) has the strip in both languages where the mode shows it', async ({ request }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the server HTML is the same for every browser');
    const response = await request.get('/no-such-file.txt');
    expect(response.status()).toBe(404);
    const html = await response.text();
    if ((await stripMode(request)) === 'all') {
      expect(html).toContain('<section data-alert-strip="" aria-label="Critical alerts · Amaran kritikal"');
      expect(html).toContain(TEXT.en);
      expect(html).toContain(TEXT.ms);
      expect(html.indexOf('data-alert-strip')).toBeLessThan(html.indexOf('<main'));
    } else {
      expect(html).not.toContain('data-alert-strip=""');
    }
    expect(html.indexOf('data-concept-banner')).toBeLessThan(html.indexOf('<main'));
    expect(html).toContain('Concept prototype, not an official Malaysia Airports website');
    expect(html).toContain('Prototaip konsep, bukan laman web rasmi Malaysia Airports');
  });

  test('a page of the root layout rendered by not-found (an unknown airport) keeps the strip', async ({ request }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the server HTML is the same for every browser');
    const html = await (await request.get('/en/zzz/flights')).text();
    expect(html).toContain('<section data-alert-strip="" aria-label="Critical alerts"');
  });
});

for (const lang of ['en', 'ms'] as const) {
  test.describe(`the strip in ${lang}`, () => {
    test.beforeEach(async ({ page }) => {
      await preferences(page, {});
    });

    test('is a named region before the header, with no live region, alert or status role (A-T1, A-T2)', async ({ page }) => {
      await page.goto(`/${lang}`);
      const region = page.getByRole('region', { name: REGION[lang], exact: true });
      await expect(region).toBeVisible();
      await expect(region).toHaveAttribute('data-alert-strip', '');
      const order = await page.evaluate(() => {
        const strip = document.querySelector('[data-alert-strip]')!;
        const header = document.querySelector('[data-site-header]')!;
        const skip = document.querySelector('a[href="#main"]')!;
        return {
          beforeHeader: Boolean(strip.compareDocumentPosition(header) & Node.DOCUMENT_POSITION_FOLLOWING),
          afterSkip: Boolean(skip.compareDocumentPosition(strip) & Node.DOCUMENT_POSITION_FOLLOWING),
          top: strip.getBoundingClientRect().top,
          sticky: getComputedStyle(strip).position,
          live: [strip, ...strip.querySelectorAll('*')].filter((element) => ['alert', 'status', 'log', 'marquee', 'timer'].includes(element.getAttribute('role') ?? '') || element.hasAttribute('aria-live')).length,
          headings: strip.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"]').length,
        };
      });
      expect(order).toEqual({ beforeHeader: true, afterSkip: true, top: 0, sticky: 'relative', live: 0, headings: 0 });
    });

    // Round 15 (HO-6): the demonstration has no severity word; below 48rem it reads its phone line.
    test('shows the example text (the phone line on a phone), then the Demo tag and Details (A-T3)', async ({ page }, testInfo) => {
      await page.goto(`/${lang}`);
      const strip = page.locator(ALERT_STRIP);
      const text = (await strip.innerText()).replace(/\s+/g, ' ').trim();
      const expected = testInfo.project.name === 'desktop' ? TEXT[lang] : SHORT[lang];
      expect(text.startsWith(expected), text).toBe(true);
      // No severity word before it (round 14 read "Alert Example only: …"; the Malay phone line itself
      // begins "Amaran kritikal", so the check is on round 14's label-and-text start).
      expect(text.startsWith(lang === 'en' ? 'Alert Example only:' : 'Amaran Contoh sahaja:')).toBe(false);
      await expect(strip.locator('[data-provenance="demo"]')).toHaveText('Demo');
      await expect(strip.locator('[data-provenance="demo"]')).toBeVisible();
      expect(text.indexOf(expected)).toBeLessThan(text.indexOf('Demo'));
      await expect(strip.getByRole('link', { name: DETAILS[lang], exact: true })).toBeVisible();
    });

    test('scrolls away with the page; the sticky header behaves as before (spec 3.4)', async ({ page, request }) => {
      await page.goto(await stripPath(request, lang));
      const header = page.locator('[data-site-header]');
      const before = await header.boundingBox();
      await page.evaluate(() => window.scrollTo(0, 600));
      await expect.poll(async () => (await page.locator(ALERT_STRIP).boundingBox())?.y ?? 0).toBeLessThan(-40);
      expect(before!.y).toBeGreaterThan(40);
      await expect.poll(async () => Math.round((await header.boundingBox())?.y ?? -1)).toBeLessThanOrEqual(0);
    });
  });
}

test.describe('Details leads to the example on the notices page (A-T4)', () => {
  for (const lang of ['en', 'ms'] as const) {
    test(`${lang}: the panel is the URL's target, in view below the sticky header, ringed, with its Demo tag and body`, async ({ page, request }) => {
      await preferences(page, {});
      await page.goto(await stripPath(request, lang));
      await page.locator(ALERT_STRIP).getByRole('link', { name: DETAILS[lang], exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/${lang}/notices#demo-critical-alert$`));
      const panel = page.locator('#demo-critical-alert');
      await expect(panel).toBeVisible();
      await expect(panel).toHaveAttribute('aria-labelledby', 'demo-critical-alert-title');
      await expect(panel.getByRole('heading', { level: 2 })).toHaveText(lang === 'en' ? 'Example of a critical alert' : 'Contoh amaran kritikal');
      // Body and Demo tag visible without any click (no disclosure).
      await expect(panel.locator('[data-provenance="demo"]')).toBeVisible();
      await expect(panel).toContainText(lang === 'en' ? 'Nothing is disrupted: this is a demonstration, not a real alert.' : 'Tiada gangguan berlaku: ini demonstrasi, bukan amaran sebenar.');
      expect(await panel.locator('details').count()).toBe(0);
      await page.waitForTimeout(300);
      const where = await page.evaluate(() => {
        const target = document.querySelector('#demo-critical-alert')!;
        const box = target.getBoundingClientRect();
        const header = document.querySelector('[data-site-header]')!.getBoundingClientRect();
        return { matches: target.matches(':target'), top: box.top, bottom: box.bottom, headerBottom: header.bottom, viewport: window.innerHeight, ring: getComputedStyle(target).boxShadow };
      });
      expect(where.matches).toBe(true);
      expect(where.top).toBeGreaterThanOrEqual(where.headerBottom);
      expect(where.top).toBeLessThan(where.viewport);
      // The 2 px ring in the critical border colour (a box-shadow, no animation).
      expect(where.ring).toMatch(/0px 0px 0px 2px/);
      expect(where.ring).toMatch(/rgb\(217, 96, 95\)/);
    });
  }
});

test.describe('focus order (A-T5)', () => {
  test('skip link, then Details, then the concept banner, then the header logo', async ({ page }, testInfo) => {
    await preferences(page, {});
    await page.goto('/en');
    const sequence: string[] = [];
    for (let index = 0; index < 12; index += 1) {
      await page.keyboard.press('Tab');
      sequence.push(
        await page.evaluate(() => {
          const element = document.activeElement as HTMLElement;
          if (element.matches('a[href="#main"]')) return 'skip';
          if (element.closest('[data-alert-strip]')) return `strip:${element.getAttribute('aria-label')}`;
          if (element.matches('a[href$="/about-this-prototype"]') && !element.closest('main, footer')) return 'banner';
          if (element.closest('[data-concept-banner] [role="group"]')) return 'lang';
          if (element.matches('[data-logo-tab]')) return 'logo';
          return element.closest('main') ? 'main' : 'other';
        }),
      );
      if (sequence.at(-1) === 'logo') break;
    }
    expect(sequence.slice(0, 3)).toEqual(['skip', 'strip:Details: Example of a critical alert', 'banner']);
    expect(sequence).toContain('logo');
    // Round 15 (spec 2.1, AX-T3): the banner row holds only the language switch after the notice, so
    // the logo follows the language: one link on a phone (the other language), EN and BM on desktop.
    if (testInfo.project.name === 'phone') expect(sequence.slice(0, 5)).toEqual(['skip', 'strip:Details: Example of a critical alert', 'banner', 'lang', 'logo']);
    else expect(sequence.slice(3, sequence.indexOf('logo'))).toEqual(['lang', 'lang']);
  });

  test('Details shows the focus ring when reached by keyboard', async ({ page }) => {
    await preferences(page, {});
    await page.goto('/en');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const ring = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement!);
      return { inStrip: Boolean(document.activeElement!.closest('[data-alert-strip]')), outline: style.outlineStyle, width: parseFloat(style.outlineWidth) };
    });
    expect(ring.inStrip).toBe(true);
    expect(ring.outline).not.toBe('none');
    expect(ring.width).toBeGreaterThanOrEqual(2);
  });
});

test.describe('the text is never cut, at any width or text size (A-T6)', () => {
  for (const lang of ['en', 'ms'] as const) {
    // Round 15 (SU-T2, spec 6 RT-1): A-T6's "at most two lines at 390" is now "one line at 390 at
    // 100 % text" for the demonstration, which reads its phone line below 48rem (HO-6).
    test(`${lang}: one line at 1440 and at 390 (<= 44 px), all of it at 320, 195 px (200 % zoom) and 125 % text`, async ({ browser, request }) => {
      const path = await stripPath(request, lang);
      const cases: [string, { width: number; height: number }, Prefs][] = [
        ['1440', { width: 1440, height: 900 }, {}],
        ['768', { width: 768, height: 1024 }, {}],
        ['390', { width: 390, height: 844 }, {}],
        ['320', { width: 320, height: 640 }, {}],
        ['195 (200 % zoom)', { width: 195, height: 422 }, {}],
        ['390 at 125 % text', { width: 390, height: 844 }, { textSize: 125 }],
        ['1440 at 125 % text', { width: 1440, height: 900 }, { textSize: 125 }],
      ];
      for (const [label, viewport, prefs] of cases) {
        const context = await browser.newContext({ viewport, extraHTTPHeaders: { 'x-e2e-client-ip': `10.1.4.${viewport.width % 250}` } });
        const page = await context.newPage();
        await preferences(page, prefs);
        await page.goto(path);
        const result = await measure(page, viewport.width >= 768 ? TEXT[lang] : SHORT[lang]);
        expect.soft(result.cut, `${label}: clamped or clipped`).toEqual([]);
        expect.soft([result.textInView, result.tagInView, result.detailsInView], `${label}: text, Demo tag, Details in view`).toEqual([true, true, true]);
        expect.soft(result.pageScrollX, `${label}: horizontal scroll`).toBeLessThanOrEqual(0);
        if (label === '1440') {
          expect.soft(result.lines, '1440: one line').toBe(1);
          expect.soft(result.height, '1440: at most 44 px').toBeLessThanOrEqual(44);
        }
        if (label === '390') {
          expect.soft(result.lines, '390: one line').toBe(1);
          expect.soft(result.height, '390: at most 44 px').toBeLessThanOrEqual(44);
        }
        await context.close();
      }
    });
  }
});

test.describe('targets (spec 3.6)', () => {
  test('Details: at least 24 x 24 with a fine pointer, 44 px tall on a phone, never over the concept banner', async ({ page, request }, testInfo) => {
    await preferences(page, {});
    await page.goto(await stripPath(request, 'en'));
    const hit = await page.locator(ALERT_STRIP).evaluate((strip) => {
      const link = strip.querySelector('a')!;
      const box = link.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const owns = (y: number) => document.elementFromPoint(x, y)?.closest('a') === link;
      // Walk up and down from the link's middle while the point still belongs to the link. Round 15:
      // half-pixel steps from the exact middle, so a target that fills the 44 px band measures 44 (the
      // whole-pixel walk could not reach the band's last pixel row and read 43, S0.5's note).
      const middle = box.top + box.height / 2;
      let top = middle;
      while (owns(top - 0.5)) top -= 0.5;
      let bottom = middle;
      while (owns(bottom + 0.5)) bottom += 0.5;
      const stripBottom = strip.getBoundingClientRect().bottom;
      return { height: Math.round(bottom - top + 0.5), width: box.width, belowStrip: owns(stripBottom + 1) };
    });
    expect(hit.belowStrip).toBe(false);
    expect(hit.width).toBeGreaterThanOrEqual(24);
    expect(hit.height).toBeGreaterThanOrEqual(testInfo.project.name === 'phone' ? 44 : 24);
  });
});

test.describe('design-system specimens: active and ended at the same height (A-T7)', () => {
  for (const width of [390, 1440]) {
    test(`equal at ${width} px, the ended one saying "Ended"`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', extraHTTPHeaders: { 'x-e2e-client-ip': `10.1.5.${width % 250}` } });
      const page = await context.newPage();
      for (const lang of ['en', 'ms'] as const) {
        await page.goto(`/${lang}/design-system`);
        const specimens = page.locator('[data-alert-strip-specimen]');
        await expect(specimens).toHaveCount(2);
        await specimens.first().scrollIntoViewIfNeeded();
        const [active, ended] = await specimens.evaluateAll((elements) =>
          elements.map((element) => {
            const state = element.querySelector('[data-alert-time-state]')!;
            const visible = [...state.children].find((layer) => getComputedStyle(layer).visibility === 'visible')!;
            return { height: element.getBoundingClientRect().height, state: state.getAttribute('data-alert-time-state'), visible: visible.textContent, layers: state.children.length };
          }),
        );
        expect(active.state).toBe('active');
        expect(ended.state).toBe('ended');
        expect(ended.visible).toContain(lang === 'en' ? 'Ended Sun 13 Dec, 18:00. See notices.' : 'Tamat Ahd 13 Dis, 18:00. Lihat notis.');
        expect(active.visible).not.toContain(lang === 'en' ? 'Ended' : 'Tamat');
        expect([active.layers, ended.layers]).toEqual([2, 2]);
        expect(ended.height).toBe(active.height);
        // The specimens are not landmarks and not the page's strip.
        expect(await page.locator(ALERT_STRIP).count()).toBe(1);
      }
      await context.close();
    });
  }
});

test.describe('the notices page keeps the example out of its list and counts (A-T11)', () => {
  for (const lang of ['en', 'ms'] as const) {
    test(`${lang}: no demo row, the status card counts only the listed notices, no critical filter`, async ({ page }) => {
      await preferences(page, {});
      await page.goto(`/${lang}/notices`);
      // One row per notice: an item holding a notice's article (source lists inside the bodies are not rows).
      const rows = page.locator('main li:has(> article[data-severity])');
      await expect(rows).not.toHaveCount(0);
      expect(await page.locator('main li#demo-critical-alert, main [data-severity] #demo-critical-alert').count()).toBe(0);
      // The example panel sits above the filters, outside the list.
      const panelBeforeFilters = await page.evaluate(() => {
        const panel = document.querySelector('#demo-critical-alert')!;
        const filters = document.querySelector('main form')!;
        return panel.tagName === 'SECTION' && Boolean(panel.compareDocumentPosition(filters) & Node.DOCUMENT_POSITION_FOLLOWING) && !panel.closest('ul');
      });
      expect(panelBeforeFilters).toBe(true);
      const status = page.locator('[data-notices-status]');
      await expect(status.locator('dd').first()).not.toHaveText('');
      await expect.poll(async () => (await status.locator('dd').allTextContents()).every((text) => /^\d+$/.test(text.trim()))).toBe(true);
      const counted = (await status.locator('dd').allTextContents()).reduce((sum, text) => sum + Number(text.trim()), 0);
      expect(counted).toBe(await rows.count());
      // No real critical notice exists, so the severity filter offers no "Urgent" chip.
      await expect(page.locator('main form fieldset')).not.toContainText(lang === 'en' ? 'Urgent' : 'Segera');
    });
  }
});

test.describe('themes, high contrast, forced colours and print (spec 3.4)', () => {
  // Round 15 (HO-6): the demonstration has no severity label to underline; the 2 px border in the
  // critical ink stays (a real alert's label keeps its underline: alert-strip.test.tsx).
  test('high contrast: a 2 px border in the critical ink', async ({ page, request }) => {
    await preferences(page, { highContrast: true });
    await page.goto(await stripPath(request, 'en'));
    // The critical ink is read from the strip's octagon, which is drawn in it (round 14 read the label).
    const style = await page.locator(ALERT_STRIP).evaluate((strip) => {
      const octagon = strip.querySelector('svg')!;
      return { border: getComputedStyle(strip).borderBottomWidth, colour: getComputedStyle(strip).borderBottomColor, ink: getComputedStyle(octagon).color };
    });
    expect(style).toEqual({ border: '2px', colour: style.ink, ink: style.ink });
  });

  test('forced colours: the band keeps a CanvasText border and every part stays visible', async ({ browser, request }) => {
    const context = await browser.newContext({ forcedColors: 'active', viewport: { width: 1440, height: 900 }, extraHTTPHeaders: { 'x-e2e-client-ip': '10.1.6.1' } });
    const page = await context.newPage();
    await page.goto(await stripPath(request, 'en'));
    const style = await page.locator(ALERT_STRIP).evaluate((strip) => {
      const probe = document.createElement('span');
      probe.style.color = 'CanvasText';
      document.body.append(probe);
      const canvasText = getComputedStyle(probe).color;
      probe.remove();
      return { width: getComputedStyle(strip).borderBottomWidth, style: getComputedStyle(strip).borderBottomStyle, colour: getComputedStyle(strip).borderBottomColor, canvasText, icon: getComputedStyle(strip.querySelector('svg')!).forcedColorAdjust };
    });
    expect(style.width).toBe('1px');
    expect(style.style).toBe('solid');
    expect(style.colour).toBe(style.canvasText);
    expect(style.icon).not.toBe('none');
    await expect(page.locator(ALERT_STRIP).getByRole('link')).toBeVisible();
    await context.close();
  });

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`forced colours (${colorScheme}): the octagon in the system text colour and the Details chevron in LinkText, never the author red (polish X3)`, async ({ browser, request }) => {
      const context = await browser.newContext({ forcedColors: 'active', colorScheme, viewport: { width: 1440, height: 900 }, extraHTTPHeaders: { 'x-e2e-client-ip': '10.1.6.2' } });
      const page = await context.newPage();
      await page.goto((await stripMode(request)) === 'all' ? '/en/guides' : '/en');
      const colours = await page.locator(ALERT_STRIP).evaluate((strip) => {
        const probe = (value: string) => {
          const span = document.createElement('span');
          span.style.color = value;
          document.body.append(span);
          const colour = getComputedStyle(span).color;
          span.remove();
          return colour;
        };
        const link = strip.querySelector('a.link-action')!;
        return {
          icon: getComputedStyle(strip.querySelector('svg')!).color,
          chevron: getComputedStyle(link, '::after').backgroundColor,
          canvasText: probe('CanvasText'),
          linkText: probe('LinkText'),
        };
      });
      expect(colours.icon, 'the octagon').toBe(colours.canvasText);
      expect(colours.chevron, 'the chevron after Details').toBe(colours.linkText);
      await context.close();
    });
  }

  test('print: the strip is printed; the concept banner and header are not', async ({ page, request }) => {
    await page.goto(await stripPath(request, 'en'));
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator(ALERT_STRIP)).toBeVisible();
    await expect(page.locator('[data-site-header]')).toBeHidden();
  });

  test('axe on the strip in the dark theme and both high-contrast themes', async ({ page, request }) => {
    for (const prefs of [{ theme: 'dark' }, { highContrast: true }, { theme: 'dark', highContrast: true }] as Prefs[]) {
      await preferences(page, prefs);
      await page.goto(await stripPath(request, 'ms'));
      await expectNoAxeViolations(page, { include: ALERT_STRIP });
    }
  });
});

test.describe('axe with the strip present (A-T9)', () => {
  for (const path of LISTED) {
    test(`${path}`, async ({ page, request }) => {
      test.setTimeout(90_000);
      await preferences(page, {});
      await page.goto(path);
      // Round 15 (HO-6): the strip shows where the build's mode shows it, and is hidden elsewhere.
      if (await stripExpected(request, path)) await expect(page.locator(ALERT_STRIP)).toBeVisible();
      else await expect(page.locator(ALERT_STRIP)).toBeHidden();
      // Round 15 (A8): the flake's cause. The loop read the page's height on every step while it
      // scrolled, and a board that loads more rows as its foot comes into view (the seamless board on
      // `/kul/flights`, round 14 B3) kept growing the page under it, so the loop chased the foot until
      // the test timed out. It now walks the height the page had when it started, in at most 40 steps,
      // and waits on a timer as well as a frame (a frame never comes while the tab is in the background).
      await page.evaluate(async () => {
        const end = document.documentElement.scrollHeight;
        const step = Math.max(window.innerHeight, Math.ceil(end / 40));
        for (let y = 0; y < end; y += step) {
          window.scrollTo(0, y);
          await Promise.race([new Promise((resolve) => requestAnimationFrame(() => resolve(null))), new Promise((resolve) => setTimeout(resolve, 100))]);
        }
        window.scrollTo(0, 0);
      });
      await expectNoAxeViolations(page);
    });
  }
});

test.describe('the no-alert geometry for first-screen tests (A-T3)', () => {
  test('the injected style removes the strip before first paint and the page starts exactly that much higher', async ({ page, browser, request }) => {
    const path = await stripPath(request, 'en');
    await page.goto(path);
    const strip = (await page.locator(ALERT_STRIP).boundingBox())!.height;
    const withStrip = (await page.locator('[data-site-header]').boundingBox())!.y;
    const context = await browser.newContext({ viewport: page.viewportSize()!, extraHTTPHeaders: { 'x-e2e-client-ip': '10.1.7.1' } });
    const other = await context.newPage();
    await hideAlertStrip(other);
    // Each layout shift with the largest upward move of its sources: a strip removed after the first
    // paint moves the whole page up by the strip's height in one entry.
    const shifts: { value: number; rise: number }[] = [];
    await other.exposeFunction('reportShift', (value: number, rise: number) => shifts.push({ value, rise }));
    await other.addInitScript(() => {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { value: number; sources?: { previousRect: DOMRectReadOnly; currentRect: DOMRectReadOnly }[] })[]) {
          const rise = Math.max(0, ...(entry.sources ?? []).map((source) => source.previousRect.y - source.currentRect.y));
          (window as unknown as { reportShift: (v: number, r: number) => void }).reportShift(entry.value, rise);
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await other.goto(path);
    await expect(other.locator(ALERT_STRIP)).toBeHidden();
    const without = (await other.locator('[data-site-header]').boundingBox())!.y;
    expect(Math.round(withStrip - without)).toBe(Math.round(strip));
    await other.waitForTimeout(500);
    // I2: the sum is taken over the shifts the strip could cause (a rise of at least half its
    // height), with the same 0.001. Under three busy workers the page's own hydration moved a few
    // shell parts by a few pixels (the header's right-hand group, the phone bar: 0.0024 in 1 of 12
    // runs), which is the shell's CLS budget's business (shell.spec.ts, at most 0.01), not the strip's.
    test.info().annotations.push({ type: 'A-T3 shifts', description: JSON.stringify(shifts) });
    const stripShifts = shifts.filter((shift) => shift.rise >= strip / 2);
    expect(stripShifts.reduce((sum, shift) => sum + shift.value, 0), 'shifts as tall as the strip').toBeLessThanOrEqual(0.001);
    expect(shifts.reduce((sum, shift) => sum + shift.value, 0), 'every shift, within the shell budget').toBeLessThanOrEqual(0.01);
    await context.close();
  });
});
