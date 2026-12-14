import { expect, test, type Page } from '@playwright/test';
import { clientIp, fetchHtml, htmlIds, htmlText } from './support/round15';

/**
 * Round 15, stream C (docs/design/round15-spec.md 3.14 to 3.16 and 3.24 to 3.26; steps C1 and C2):
 * the help centre, the help topic template, the one contact page, the corporate local nav and the
 * corporate pages. Run against a production build (`next build && next start`), both projects.
 *
 * - PG-T3: Help and the Company overview show all 9 tiles on the first screen; each tile's accessible
 *   name equals its visible label; Help's phone tiles are 106 px (the accepted mockup deviation 1).
 * - PG-T13: every help topic ends with the one contact row; Help's tiles and every Common questions
 *   link resolve without a 308 (built by `faqHref`), and the question's id is on the page.
 * - Spec 3.15: "‹ Help", questions as closed disclosures that open on their fragment, who handles it.
 * - Spec 3.16 and CM-T4's landing half: `/corporate/contact` lands on `#corporate-office` in view.
 * - Spec 2.10 and CM-T7: the questions of the three moved topics keep their ids on their new pages.
 * - LN-T1, LN-T2 (corporate), LN-T3 (corporate), AX-T4: the corporate local nav and its Sections panel.
 * - HO-T6: no corporate disclaimer card; BU-6c: one Sources and dates per page, no "N sources" toggles.
 * - Spec 3.26: Our airports' four figures; Leadership's switch without JavaScript; About's lists closed.
 */

const isPhone = (page: Page) => (page.viewportSize()?.width ?? 1440) < 768;

async function settle(page: Page) {
  await page.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
}

/** The bottom of the usable first screen: the phone bar's top, or the window's bottom. */
async function firstScreenBottom(page: Page): Promise<number> {
  return page.evaluate(() => {
    const bar = document.querySelector('[data-mobile-bar]');
    const box = bar?.getBoundingClientRect();
    return box && box.height > 0 && getComputedStyle(bar as Element).display !== 'none' ? box.top : window.innerHeight;
  });
}

const HELP_TILES = {
  en: ['Flights and disruption', 'Delayed or damaged bags', 'Lost property', 'Terminals and finding your way', 'Parking and transport', 'Assistance and accessibility', 'Feedback and complaints', 'Scam alerts', 'Contact Malaysia Airports'],
  ms: ['Penerbangan dan gangguan', 'Bagasi lewat atau rosak', 'Barang hilang', 'Terminal dan mencari arah', 'Parkir dan pengangkutan', 'Bantuan dan kebolehcapaian', 'Maklum balas dan aduan', 'Amaran penipuan', 'Hubungi Malaysia Airports'],
} as const;

const HELP_TILE_PATHS = ['/help/flights', '/help/baggage', '/help/lost-property', '/help/terminals', '/help/parking-transport', '/accessibility', '/help/feedback', '/help/scams', '/help/contact'];

/** The 7 topics with questions (contact is the contact page). */
const TOPICS = ['flights', 'baggage', 'lost-property', 'terminals', 'parking-transport', 'feedback', 'scams'] as const;

const CORPORATE_PAGES = ['', '/about', '/leadership', '/network', '/business', '/sustainability', '/careers', '/news', '/governance'].map((path) => `/corporate${path}`);
const NEWS_ARTICLE = '/corporate/news/klia-aerotrain-returns';

/* ---- C1: the help centre ---------------------------------------------------------------------- */

test.describe('C1 help centre (spec 3.14)', () => {
  for (const lang of ['en', 'ms'] as const) {
    test(`PG-T3: all 9 topic tiles on the first screen, in order, named as shown (${lang})`, async ({ page }) => {
      await page.goto(`/${lang}/help`);
      await settle(page);
      const tiles = page.locator('[data-block="help-topics"] a.tile');
      await expect(tiles).toHaveCount(9);
      const bottom = await firstScreenBottom(page);
      for (let index = 0; index < 9; index += 1) {
        const tile = tiles.nth(index);
        await expect(tile).toHaveAccessibleName(HELP_TILES[lang][index]);
        await expect(tile).toHaveAttribute('href', `/${lang}${HELP_TILE_PATHS[index]}`);
        const box = await tile.boundingBox();
        expect(box, `tile ${index}`).not.toBeNull();
        expect(box!.y + box!.height, `${HELP_TILES[lang][index]} above the fold`).toBeLessThanOrEqual(bottom + 0.5);
      }
      // Equal tiles: 106 px on phones (room for 3 lines, accepted deviation 1), 104 px from 48rem.
      const heights = await tiles.evaluateAll((links) => links.map((link) => Math.round(link.getBoundingClientRect().height)));
      expect(new Set(heights).size, `equal heights ${heights.join(', ')}`).toBe(1);
      expect(heights[0]).toBe(isPhone(page) ? 106 : 104);
    });
  }

  test('the title, then one search fully on the first screen, then the tiles', async ({ page }) => {
    await page.goto('/en/help');
    await settle(page);
    const h1 = page.locator('main h1');
    await expect(h1).toHaveCount(1);
    await expect(h1).toBeVisible();
    await expect(h1.locator(isPhone(page) ? '.help-title-phone' : '.help-title-desktop')).toBeVisible();
    await expect(h1).toContainText(isPhone(page) ? 'Help' : 'How can we help?');
    const field = page.getByRole('searchbox', { name: 'Search help' });
    await expect(field).toBeVisible();
    const fieldBox = (await page.locator('.help-find').boundingBox())!;
    const firstTile = (await page.locator('[data-block="help-topics"] a.tile').first().boundingBox())!;
    expect(fieldBox.y + fieldBox.height).toBeLessThanOrEqual(firstTile.y);
    expect(fieldBox.y + fieldBox.height).toBeLessThanOrEqual(await firstScreenBottom(page));
    // Typing finds questions; each result links to the answer's final address.
    await field.fill('wheelchair');
    const result = page.locator('.help-result').first();
    await expect(result).toBeVisible();
    await expect(result).toHaveAttribute('href', /\/en\/accessibility#wheelchair-request$/);
  });

  test('common questions (6, the first answers delays) and the one contact row #contacts', async ({ page }) => {
    await page.goto('/en/help');
    const rows = page.locator('[data-block="common-questions"] a.help-row');
    await expect(rows).toHaveCount(6);
    await expect(rows.first()).toHaveText(/Delayed or cancelled\?\s*Your airline handles it/);
    await expect(rows.first()).toHaveAttribute('href', '/en/help/flights#flight-delay-care');
    const contact = page.locator('#contacts');
    await expect(contact).toBeVisible();
    await expect(contact.locator('a[href^="tel:"]')).toHaveText('+60 3 8777 0000');
    await expect(contact.getByRole('link', { name: /All contacts/ })).toHaveAttribute('href', '/en/help/contact');
    // Gone from the help centre (spec 4.6): the scam card, "Who handles what", the contact list, the legend.
    const text = await page.locator('main').innerText();
    for (const gone of ['Who handles what', 'Browse by topic', 'Official pages', 'How to read this guidance', 'If it is not resolved']) expect(text, gone).not.toContain(gone);
    await expect(page.locator('main [data-sources]')).toHaveCount(1);
  });

  test('PG-T13: every tile and common question resolves with no 308, its fragment on the page', async ({ request }) => {
    const { html } = await fetchHtml(request, '/en/help');
    const hrefs = [...new Set([...html.matchAll(/<a[^>]+class="(?:tile|help-row)[^"]*"[^>]*href="([^"]+)"|<a[^>]+href="([^"]+)"[^>]*class="(?:tile|help-row)[^"]*"/g)].map((match) => match[1] ?? match[2]))];
    expect(hrefs.length).toBeGreaterThanOrEqual(15);
    const problems: string[] = [];
    for (const href of hrefs) {
      const [path, fragment] = href.split('#');
      const answer = await fetchHtml(request, path);
      if (answer.status !== 200) problems.push(`${href}: ${answer.status}`);
      else if (fragment && !htmlIds(answer.html).has(fragment)) problems.push(`${href}: no #${fragment}`);
    }
    expect(problems).toEqual([]);
  });

  test('without JavaScript the tiles, questions and contact row are plain links in the server HTML', async ({ request }) => {
    const { html, status } = await fetchHtml(request, '/ms/help');
    expect(status).toBe(200);
    for (const path of HELP_TILE_PATHS) expect(html, path).toContain(`href="/ms${path}"`);
    expect(htmlText(html)).toContain('Soalan lazim');
    expect(html).toContain('id="contacts"');
  });
});

/* ---- C1: help topics ---------------------------------------------------------------------------- */

test.describe('C1 help topics (spec 3.15)', () => {
  for (const topic of TOPICS) {
    test(`${topic}: "‹ Help", one h1, questions as closed disclosures, the one exit row, one Sources`, async ({ request }) => {
      const { html, status } = await fetchHtml(request, `/en/help/${topic}`);
      expect(status).toBe(200);
      const text = htmlText(html);
      expect(html).toMatch(/data-back-link=""[^>]*href="\/en\/help"|href="\/en\/help"[^>]*data-back-link=""/);
      expect(html.match(/<h1\b/g)?.length).toBe(1);
      expect(html).toContain('data-faq-item=""');
      expect(html).not.toMatch(/<details[^>]*data-faq-item=""[^>]*\sopen/);
      expect(text).toContain('Still need help? Call Malaysia Airports');
      expect(html).toContain('href="tel:+60387770000"');
      expect(html.match(/data-sources=""/g)?.length).toBe(1);
      for (const gone of ['Other help topics', 'Who handles what', 'How to read this guidance']) expect(text, gone).not.toContain(gone);
    });
  }

  test('D-18: the topic "Baggage" is labelled "Delayed or damaged bags" in both languages', async ({ request }) => {
    for (const [lang, label] of [['en', 'Delayed or damaged bags'], ['ms', 'Bagasi lewat atau rosak']] as const) {
      const { html } = await fetchHtml(request, `/${lang}/help/baggage`);
      expect(html).toMatch(new RegExp(`<h1[^>]*>${label}</h1>`));
    }
  });

  test('a link to a question opens its answer, which starts with who handles it', async ({ page }) => {
    await page.goto('/en/help/flights#flight-delay-care');
    const item = page.locator('details#flight-delay-care');
    await expect(item).toHaveAttribute('open', '');
    await expect(item.locator('.help-faq-who')).toContainText('Who handles it: Your airline');
    // A closed question opens with a click (and with no JavaScript: a native disclosure).
    const other = page.locator('details#missed-connection');
    await expect(other).not.toHaveAttribute('open', '');
    await other.locator('summary').click();
    await expect(other).toHaveAttribute('open', '');
  });

  test('feedback keeps "If it is not resolved" (HC-HC8 moved here)', async ({ request }) => {
    const { html } = await fetchHtml(request, '/en/help/feedback');
    expect(htmlText(html)).toContain('If it is not resolved');
    expect(html).toContain('href="#airport-feedback"');
  });

  test('the three moved topics: their questions keep their ids on the new pages (CM-T7)', async ({ request }) => {
    const moved: [string, string[]][] = [
      ['/en/about-this-prototype', ['is-this-official']],
      ['/en/privacy', ['privacy-this-site', 'privacy-clear-data', 'privacy-malaysia-airports']],
      ['/en/accessibility', ['klia-hidden-disabilities', 'wheelchair-request']],
    ];
    for (const [path, ids] of moved) {
      const { html, status } = await fetchHtml(request, path);
      expect(status, path).toBe(200);
      const found = htmlIds(html);
      for (const id of ids) expect(found.has(id), `${path}#${id}`).toBe(true);
    }
    // And their old addresses are not topics any more: one 308 to the page (S0.4).
    const old = await fetchHtml(request, '/en/help/privacy');
    expect(old.status).toBe(308);
  });
});

/* ---- C1: the one contact page ---------------------------------------------------------------- */

test.describe('C1 contact (spec 3.16)', () => {
  test('channels as rows, the group line first; #corporate-office with the address and investors line', async ({ page }) => {
    await page.goto('/en/help/contact');
    await expect(page.locator('main h1')).toHaveText('Contact Malaysia Airports');
    const channels = page.locator('#contact-malaysia-airports > li');
    expect(await channels.count()).toBeGreaterThanOrEqual(6);
    await expect(channels.first().locator('a')).toHaveAttribute('href', 'tel:+60387770000');
    const office = page.locator('#corporate-office');
    await expect(office).toContainText('Persiaran Korporat KLIA');
    await expect(office).toContainText('privately held since February 2025');
    await expect(office.locator('[data-tag]')).toHaveCount(2);
    const text = await page.locator('main').innerText();
    expect(text).not.toContain('Hours and scope not published');
    expect(text).not.toContain('Still need help?');
  });

  test('CM-T4: /corporate/contact lands on #corporate-office, in view below the header', async ({ page }) => {
    const response = await page.request.get('/en/corporate/contact', { maxRedirects: 0, headers: { 'x-e2e-client-ip': clientIp() } });
    expect(response.status()).toBe(308);
    expect(response.headers()['location']).toBe('/en/help/contact#corporate-office');
    await page.goto('/en/corporate/contact');
    await expect(page).toHaveURL(/\/en\/help\/contact#corporate-office$/);
    const box = (await page.locator('#corporate-office').boundingBox())!;
    const header = await page.evaluate(() => document.querySelector('[data-site-header]')?.getBoundingClientRect().bottom ?? 0);
    expect(box.y).toBeGreaterThanOrEqual(Math.max(0, header) - 1);
    expect(box.y).toBeLessThan((page.viewportSize()?.height ?? 900) - 40);
  });
});

/* ---- C2: the corporate local nav ------------------------------------------------------------- */

test.describe('C2 corporate local nav (spec 3.24)', () => {
  for (const path of [...CORPORATE_PAGES, NEWS_ARTICLE]) {
    test(`LN-T1 ${path}: one local nav, two items, the name to the overview; no old band or card`, async ({ request }) => {
      const { html, status } = await fetchHtml(request, `/en${path}`);
      expect(status).toBe(200);
      expect(html.match(/data-local-nav=""/g)?.length).toBe(1);
      expect(html).toContain('data-page-type="corporate"');
      const nav = html.slice(html.indexOf('data-local-nav=""'), html.indexOf('</nav>', html.indexOf('data-local-nav=""')));
      expect(nav).toContain('href="/en/corporate"');
      expect(nav).toMatch(/aria-expanded="false"[^>]*aria-controls=|aria-controls="[^"]+"[^>]*aria-expanded="false"/);
      const text = htmlText(html);
      // HO-T6 and spec 3.24: the disclaimer card, the eyebrow and "‹ Passenger site" are gone.
      for (const gone of ['An independent concept, not the official corporate website', 'Passenger site']) expect(text, gone).not.toContain(gone);
      expect(html, 'the "Malaysia Airports corporate" eyebrow').not.toMatch(/>\s*Malaysia Airports corporate\s*</);
      expect(html, 'no eyebrow in the content').not.toMatch(/<main[\s\S]*type-eyebrow[\s\S]*<\/main>/);
      // BU-6c: one Sources and dates disclosure and no per-card "N sources" toggles.
      expect(html.match(/data-sources=""/g)?.length ?? 0).toBeLessThanOrEqual(1);
      expect(html).not.toContain('data-source-marker');
    });
  }

  test('LN-T2: Sections opens every corporate destination at a glance; Escape closes and returns focus', async ({ page }) => {
    await page.goto('/en/corporate/about');
    await settle(page);
    const nav = page.locator('[data-local-nav]');
    const items = nav.locator(':scope > div > a, :scope > div > span > button');
    await expect(items).toHaveCount(2);
    const button = nav.getByRole('button', { name: 'Sections' });
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    const panel = page.locator('[data-sections-panel]');
    await expect(panel).toBeVisible();
    const links = panel.locator('a');
    expect(await links.count()).toBeLessThanOrEqual(12);
    await expect(panel.locator('a.tile')).toHaveCount(9);
    await expect(panel.getByRole('link', { name: 'Company overview' })).toHaveAttribute('href', '/en/corporate');
    await expect(panel.getByRole('link', { name: 'Contact Malaysia Airports' })).toHaveAttribute('href', '/en/help/contact#corporate-office');
    await expect(panel.locator('a[aria-current="page"]')).toHaveAccessibleName('About');
    await expect(panel.locator('a[target="_blank"]')).toContainText('Malaysia Airports website');
    // Focus moved into the panel; Escape closes it and returns focus to Sections.
    expect(await page.evaluate(() => document.activeElement?.closest('[data-sections-panel]') !== null)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  test('LN-T3: the header scrolls away above the sticky local nav and returns on an upward scroll', async ({ page }) => {
    await page.goto('/en/corporate/about');
    await settle(page);
    await page.mouse.move(200, 300);
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForTimeout(400);
    await page.mouse.wheel(0, 120);
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.scrollChrome)).toBe('hidden');
    await page.waitForTimeout(400);
    const hidden = await page.evaluate(() => ({ header: document.querySelector('[data-site-header]')!.getBoundingClientRect().bottom, nav: document.querySelector('[data-local-nav]')!.getBoundingClientRect().top }));
    expect(hidden.header).toBeLessThanOrEqual(0.5);
    expect(Math.abs(hidden.nav)).toBeLessThanOrEqual(1);
    await page.mouse.wheel(0, -100);
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.scrollChrome)).toBe('revealed');
    await page.waitForTimeout(400);
    const revealed = await page.evaluate(() => ({ header: document.querySelector('[data-site-header]')!.getBoundingClientRect(), nav: document.querySelector('[data-local-nav]')!.getBoundingClientRect().top }));
    expect(Math.abs(revealed.header.top)).toBeLessThanOrEqual(1);
    expect(Math.abs(revealed.nav - revealed.header.bottom)).toBeLessThanOrEqual(1.5);
  });
});

/* ---- C2: corporate pages ------------------------------------------------------------------------- */

test.describe('C2 corporate pages (spec 3.25, 3.26)', () => {
  test('PG-T3: the Company overview shows its 9 tiles on the first screen', async ({ page }) => {
    await page.goto('/en/corporate');
    await settle(page);
    await expect(page.locator('main h1')).toHaveText('Malaysia Airports');
    const tiles = page.locator('main [data-block="corporate-sections"] a.tile');
    await expect(tiles).toHaveCount(9);
    const bottom = await firstScreenBottom(page);
    for (const box of await tiles.evaluateAll((links) => links.map((link) => link.getBoundingClientRect().bottom))) expect(box).toBeLessThanOrEqual(bottom + 0.5);
    for (const name of ['About', 'Leadership', 'Our airports', 'Business with us', 'Sustainability', 'Careers', 'Media centre', 'Governance', 'Contact Malaysia Airports']) await expect(tiles.filter({ hasText: name }).first()).toHaveAccessibleName(name);
    // In numbers: one row, one tag; latest news: 3 rows.
    await expect(page.locator('[data-block="in-numbers"] [data-tag]')).toHaveCount(1);
    await expect(page.locator('[data-block="latest-news"] .corp-news-row')).toHaveCount(3);
  });

  test('Our airports keeps the 4 "How busy" figures in one block (CM-T5)', async ({ request }) => {
    const { html } = await fetchHtml(request, '/en/corporate/network');
    const block = html.slice(html.indexOf('data-block="how-busy"'), html.indexOf('data-block="projects"'));
    const text = htmlText(block);
    for (const figure of ['104.4 million', '63.3 million', '153.3 million', 'over 48 million']) expect(text, figure).toContain(figure);
  });

  test('About: the closed lists stay closed at every width; 5 chips; the registration number in its sources', async ({ page }) => {
    await page.goto('/en/corporate/about');
    await expect(page.locator('main details[open]')).toHaveCount(0);
    await expect(page.locator('main nav[aria-label="On this page"] a')).toHaveCount(5);
    expect(await page.locator('main').innerHTML()).toContain('487092-W');
    await page.goto('/en/corporate/about#agreements');
    await expect(page.locator('details#agreements')).toHaveAttribute('open', '');
  });

  test('Leadership: Board by default, Management on the switch, also without JavaScript', async ({ browser }) => {
    for (const javaScriptEnabled of [true, false]) {
      const context = await browser.newContext({ javaScriptEnabled });
      const page = await context.newPage();
      await page.goto('/en/corporate/leadership');
      const board = page.locator('#board');
      const management = page.locator('#management');
      await expect(board).toBeVisible();
      await expect(management).toBeHidden();
      await expect(board.locator('article[data-leader-tile]')).toHaveCount(11);
      await page.locator('.corp-switch-option', { hasText: 'Management (18)' }).click();
      await expect(management).toBeVisible();
      await expect(board).toBeHidden();
      await expect(management.locator('article[data-leader-tile]')).toHaveCount(18);
      await context.close();
    }
  });

  test('Media centre: 14 news rows; the latest 3 traffic periods open, the rest closed', async ({ page }) => {
    await page.goto('/en/corporate/news');
    expect(await page.locator('[data-block="news"] .corp-news-row').count()).toBeGreaterThanOrEqual(14);
    await expect(page.locator('[data-block="traffic"] > ul[aria-label] > li')).toHaveCount(3);
    await expect(page.locator('details#all-periods')).not.toHaveAttribute('open', '');
  });

  test('a news article: "‹ Media centre", one tag, sources closed, 3 more news', async ({ request }) => {
    const { html } = await fetchHtml(request, `/en${NEWS_ARTICLE}`);
    expect(html).toMatch(/href="\/en\/corporate\/news"[^>]*data-back-link|data-back-link=""[^>]*href="\/en\/corporate\/news"/);
    expect(html.match(/data-sources=""/g)?.length).toBe(1);
    expect(html.match(/class="corp-news-row"/g)?.length).toBe(3);
  });

  test('Business: the fake-vendor warning, 7 equal tiles, one line to Contact; no "not published" rows', async ({ page }) => {
    await page.goto('/en/corporate/business');
    await expect(page.locator('[data-block="vendor-warning"]')).toContainText('fake vendor');
    const areas = page.locator('.corp-area');
    await expect(areas).toHaveCount(7);
    const heights = await areas.evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().height)));
    expect(new Set(heights).size, heights.join(', ')).toBe(1);
    await expect(page.locator('[data-block="start-conversation"] a')).toHaveAttribute('href', '/en/help/contact');
    expect(await page.locator('main').innerText()).not.toMatch(/Dedicated channel|Nothing further is published/);
  });

  test('Careers: the portal card with its two lines (CM-T5)', async ({ request }) => {
    const text = htmlText((await fetchHtml(request, '/en/corporate/careers')).html);
    expect(text).toContain('Programmes are listed on the portal');
    expect(text).toContain('never pay a fee');
  });

  test('Malay: the corporate local nav and overview read in Malay', async ({ request }) => {
    const { html } = await fetchHtml(request, '/ms/corporate');
    expect(html).toContain('aria-label="Bahagian korporat"');
    expect(htmlText(html)).toContain('Syarikat yang mengendalikan lapangan terbang Malaysia.');
    expect(html).toContain('href="/ms/help/contact#corporate-office"');
  });
});

/* ---- C1/C2: WCAG 1.4.12 text spacing ----------------------------------------------------------------- */

/** The text-spacing bookmarklet's values (the same as round14-proportion's P-T5). */
const TEXT_SPACING = `*{line-height:1.5!important;letter-spacing:0.12em!important;word-spacing:0.16em!important}p{margin-bottom:2em!important}`;

// Replaces round14-proportion P-T1 and P-T5 for the help and corporate pages, whose round-14 grids
// (`data-proportion` help-topics, help-contacts, corporate-sections, news-teasers, corporate-facts, news,
// leadership-committees) are gone: the tiles, area cards and leader cards that remain stay equal, and
// nothing is cut or pushes the page sideways with the spacing on (Malay, the longer words, mostly).
test.describe('C1/C2 text spacing (WCAG 1.4.12) and 125 % text', () => {
  // Reduced motion, so that no Reveal is mid-flight (a rising card would read as overflow).
  test.use({ reducedMotion: 'reduce' });
  for (const [path, mode] of ['/ms/help', '/en/help/contact', '/ms/help/flights', '/ms/corporate', '/en/corporate/leadership', '/ms/corporate/business', '/en/corporate/about', '/ms/corporate/news'].flatMap((item) => [[item, 'spacing'], [item, '125']] as const)) {
    test(`${path} (${mode === 'spacing' ? 'text spacing' : '125 % text'}): no sideways scroll, no clipped text, equal tiles and cards`, async ({ page }) => {
      if (mode === '125') await page.addInitScript(() => localStorage.setItem('ma:preferences:v1', JSON.stringify({ textSize: 125 })));
      await page.goto(path);
      await settle(page);
      if (mode === '125') await expect(page.locator('html')).toHaveAttribute('data-text-size', '125');
      else await page.addStyleTag({ content: TEXT_SPACING });
      await page.waitForTimeout(250);
      const report = await page.evaluate(() => {
        const shown = (element: Element) => element.getClientRects().length > 0;
        const clipped: string[] = [];
        for (const node of document.querySelectorAll<HTMLElement>('main *')) {
          if (!shown(node) || !node.textContent?.trim()) continue;
          // The search field's hint ends in an ellipsis by design; closed answers are not laid out.
          if (node.closest('.help-find-placeholder, .sr-only') || node.closest('details:not([open]) > :not(summary)')) continue;
          if (['IMG', 'VIDEO', 'svg', 'INPUT', 'TEXTAREA', 'SELECT'].includes(node.tagName)) continue;
          const style = getComputedStyle(node);
          const clips = style.overflowX !== 'visible' || style.overflowY !== 'visible' || (style.webkitLineClamp !== '' && style.webkitLineClamp !== 'none');
          if (clips && (node.scrollHeight > node.clientHeight + 1 || node.scrollWidth > node.clientWidth + 1)) clipped.push(`${node.tagName}.${node.className}: ${node.textContent.trim().slice(0, 40)}`);
        }
        const grids: Record<string, number[]> = {};
        for (const selector of ['main [data-block="help-topics"] a.tile', 'main [data-block="corporate-sections"] a.tile', 'main .corp-area', 'main #board article[data-leader-tile]']) {
          const heights = [...document.querySelectorAll(selector)].filter(shown).map((element) => Math.round(element.getBoundingClientRect().height));
          if (heights.length) grids[selector] = heights;
        }
        return { clipped, grids, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
      });
      expect(report.overflow, 'page scrolls sideways').toBeLessThanOrEqual(0);
      expect(report.clipped).toEqual([]);
      for (const [selector, heights] of Object.entries(report.grids)) expect(new Set(heights).size, `${selector}: ${heights.join(', ')}`).toBe(1);
    });
  }
});

/* ---- Replacements for round-14 tests whose blocks spec 3.14 to 3.26 removed ----------------------------- */

test.describe('C1/C2 replacements for removed round-14 blocks', () => {
  // Replaces the help step of ask-round4.spec.ts:33 (its FAQ was a button with aria-expanded; it is a
  // native disclosure now): the Long Term Car Park answer still carries the parking page's own line.
  test('one fact, one answer: the Long Term Car Park answer repeats the parking page line', async ({ page }) => {
    await page.goto('/en/kul/parking');
    const pageLine = (await page.locator('[data-parking-matrix] [data-car-park="kul-long-term-car-park"] [data-rate-line]').innerText()).trim();
    expect(pageLine).toMatch(/^Rates not verified: our sources give a daily maximum of RM\s32/);
    await page.goto('/en/help/parking-transport');
    const item = page.locator('details[data-faq-item]').filter({ has: page.locator(':scope > summary', { hasText: 'How do I get from the Long Term Car Park to the terminal at KLIA?' }) });
    await expect(item).toHaveCount(1);
    await item.locator('summary').click();
    const answer = item.getByText('A complimentary shuttle runs between the Long Term Car Park', { exact: false });
    await expect(answer).toBeVisible();
    expect(await answer.innerText()).toContain(pageLine);
    await expect(page.getByText('not yet verified in this prototype')).toHaveCount(0);
  });

  // Replaces round14-type.spec.ts:165 (corporate half): the current page is marked in the Sections
  // panel by S0's tile mark, a 2 px ink rule under the name, and an underline in forced colours.
  test('the current page in the Sections panel keeps an ink mark, in forced colours too', async ({ page }) => {
    for (const forced of [false, true]) {
      if (forced) await page.emulateMedia({ forcedColors: 'active' });
      await page.goto('/en/corporate/leadership');
      await settle(page);
      await page.locator('[data-local-nav]').getByRole('button', { name: 'Sections' }).click();
      const name = page.locator('[data-sections-panel] a.tile[aria-current="page"] .tile-name > span');
      await expect(name).toHaveText('Leadership');
      const mark = await name.evaluate((element) => ({ shadow: getComputedStyle(element).boxShadow, line: getComputedStyle(element).textDecorationLine, weight: getComputedStyle(element).fontWeight }));
      expect(Number(mark.weight)).toBeGreaterThanOrEqual(600);
      if (forced) expect(mark.line).toContain('underline');
      else expect(mark.shadow).toMatch(/0px -2px 0px 0px inset|inset 0px -2px 0px/);
    }
  });

  // Replaces round14-type.spec.ts:310 (the help centre had 6 section h2s; it has one visible now):
  // on every C1/C2 page the visible section headings share one size, above body size.
  test('one heading step: every visible h2 of a page the same size, above body size', async ({ page }) => {
    for (const path of ['/en/help', '/ms/help', '/en/help/contact', '/en/help/feedback', '/en/corporate', '/en/corporate/about', '/en/corporate/network', '/en/corporate/governance', '/ms/corporate/news', '/en/corporate/sustainability', '/en/corporate/careers', `/en${NEWS_ARTICLE}`]) {
      await page.goto(path);
      const sizes = await page.evaluate(() => [...document.querySelectorAll('main h2')].filter((h) => h.getClientRects().length && !h.closest('.sr-only, dialog, [data-sections-panel]') && !h.classList.contains('sr-only')).map((h) => parseFloat(getComputedStyle(h).fontSize)));
      expect(sizes.length, path).toBeGreaterThan(0);
      expect(new Set(sizes).size, `${path} h2 sizes ${sizes.join(', ')}`).toBe(1);
      expect(sizes[0], path).toBeGreaterThan(17);
    }
  });

  // Replaces screens-round13.spec.ts:150 (6 columns at 1440): the Board grid is 4 columns from 50 rem
  // (decision C2, spec 3.26: 11 portraits in 3 rows, the first screen within its 18 choices), 2 on a phone.
  test('the Board grid keeps its columns at 100 % text: 2 on a phone, 4 at 1440', async ({ page }) => {
    await page.goto('/en/corporate/leadership');
    const cards = page.locator('#board article');
    await expect(cards.first()).toBeVisible();
    const lefts = new Set(await cards.evaluateAll((articles) => articles.map((article) => Math.round(article.getBoundingClientRect().left))));
    expect(lefts.size).toBe(isPhone(page) ? 2 : 4);
  });

  // Replaces round14-motion.spec.ts:414 for /en/help (its "#contacts ul" grid is gone): the common
  // questions are the help centre's block wholly below the phone's fold; they rise in once scrolled to.
  test('Reveal: the common questions rise in when scrolled to and end visible with no inline style', async ({ page, request }) => {
    const { html } = await fetchHtml(request, '/en/help');
    expect(html).toMatch(/<ul[^>]*data-reveal[^>]*class="help-rows"|<ul[^>]*class="help-rows"[^>]*data-reveal/);
    await page.goto('/en/help');
    await settle(page);
    const list = page.locator('[data-block="common-questions"] ul[data-reveal]');
    await list.evaluate((element) => element.scrollIntoView({ block: 'center' }));
    await expect(list).toHaveAttribute('data-reveal', 'done', { timeout: 10_000 });
    await expect.poll(() => list.evaluate((element) => [...element.children].every((child) => Number(getComputedStyle(child).opacity) === 1 && !(child as HTMLElement).style.cssText))).toBe(true);
  });
});
