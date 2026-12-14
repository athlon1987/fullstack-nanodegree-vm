import { expect, test, type Page } from '@playwright/test';
import { expectNoAxeViolations } from './support/axe';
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
 *
 * Steps C3 and C4 (spec 3.17 to 3.19): the notices page grouped by place with the demonstration panel
 * after the list and no date split across lines at 390; the Travel guides index (12 equal tiles under 4
 * headings, all on the first screen at 1440, PG-T3); the guide template ("‹ Travel guides", numbered
 * steps with one tag each, the airport notes closed by airport, "For your airport", "Related", one
 * Sources and dates), "Packing and bags" (D-18), "Transit at KLIA" and "Meeting someone at" (D-10).
 *
 * Step C5 (spec 3.27 to 3.32): About this prototype (the one legend `#labels`, the gaps closed by airport
 * `#gaps-{code}` with KLIA's car rental and accessibility gaps, source coverage, the roadmap, the one
 * design-system link, the moved question); Assistance and accessibility as the short hub (4 chips, the My
 * needs line, the Calm rooms row, `#settings`, `#statement`); the statement's own page; Privacy and Terms
 * as documents; the credits with closed groups, an anchor per asset and page groups (HO-8, HO-T8).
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
    // V2-03 (BU-6e, L-1): each question opens in place to its answer and the link into its topic, so the
    // first screen links each topic once (its tile).
    const rows = page.locator('[data-block="common-questions"] summary.help-row');
    await expect(rows).toHaveCount(6);
    await expect(rows.first()).toHaveText(/Delayed or cancelled\?\s*Your airline handles it/);
    await expect(page.locator('[data-block="common-questions"] details[open]')).toHaveCount(0);
    await rows.first().click();
    const more = page.locator('[data-block="common-questions"] details').first().locator('a.help-row-more');
    await expect(more).toBeVisible();
    await expect(more).toHaveAttribute('href', '/en/help/flights#flight-delay-care');
    await expect(more).toHaveText(/More in Flights and disruption/);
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
    const hrefs = [...new Set([...html.matchAll(/<a[^>]+class="(?:tile|help-row|link-action help-row-more)[^"]*"[^>]*href="([^"]+)"|<a[^>]+href="([^"]+)"[^>]*class="(?:tile|help-row|link-action help-row-more)[^"]*"/g)].map((match) => match[1] ?? match[2]))];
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
test.describe('C1 to C4 text spacing (WCAG 1.4.12) and 125 % text', () => {
  // Reduced motion, so that no Reveal is mid-flight (a rising card would read as overflow).
  test.use({ reducedMotion: 'reduce' });
  for (const [path, mode] of ['/ms/help', '/en/help/contact', '/ms/help/flights', '/ms/corporate', '/en/corporate/leadership', '/ms/corporate/business', '/en/corporate/about', '/ms/corporate/news', '/ms/notices', '/en/guides', '/ms/guides', '/ms/guides/departing'].flatMap((item) => [[item, 'spacing'], [item, '125']] as const)) {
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
        for (const selector of ['main [data-block="help-topics"] a.tile', 'main [data-block="corporate-sections"] a.tile', 'main .corp-area', 'main #board article[data-leader-tile]', ...['before', 'borders', 'extra'].map((group) => `main [aria-labelledby="guides-${group}"] a.guide-tile`)]) {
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
    // I2: stream B's parking page (spec 3.8) keeps each car park's own rate line in "What our sources
    // say", inside the one closed Sources and dates disclosure (the round-14 matrix is gone).
    // The Long Term Car Park's line is the one with its RM 32 daily maximum (another car park's warning
    // names the Long Term Car Park too).
    const line = page.locator('main [data-sources] [data-sources-say] [data-rate-line]').filter({ hasText: /daily maximum of RM\s32/ });
    await expect(line).toHaveCount(1);
    const pageLine = ((await line.textContent()) ?? '').trim();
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

/* ---- C3: Travel notices (spec 3.17) ------------------------------------------------------------- */

const NOTICE_PLACES = ['notices-kul', 'notices-pen', 'notices-bki', 'notices-kch'];

test.describe('C3 travel notices (spec 3.17)', () => {
  for (const lang of ['en', 'ms'] as const) {
    test(`the h1, then the notices at once, grouped by place under h2s with ids; real notices on the first screen (${lang})`, async ({ page }) => {
      await page.goto(`/${lang}/notices`);
      await settle(page);
      await expect(page.locator('main h1')).toHaveText(lang === 'en' ? 'Travel notices' : 'Notis perjalanan');
      const ids = await page.locator('main [data-block="notices"] h2').evaluateAll((headings) => headings.map((heading) => heading.id));
      expect(ids).toEqual(NOTICE_PLACES);
      await expect(page.locator('#notices-kul')).toHaveText('KLIA');
      // At least one real notice row is fully on the first screen, phone and desktop.
      const first = page.locator('main [data-block="notices"] li[data-notice-id]').first();
      const box = (await first.boundingBox())!;
      expect(box.y + box.height, 'a notice on the first screen').toBeLessThanOrEqual(await firstScreenBottom(page));
      // Gone: the status counts card, the filters (10 notices or fewer), the legend.
      await expect(page.locator('[data-notices-status]')).toHaveCount(0);
      await expect(page.locator('main form')).toHaveCount(0);
      await expect(page.locator('main').getByText(/How to read this guidance|Cara membaca panduan ini/)).toHaveCount(0);
    });
  }

  test('"Flight information on this site is simulated" is not a travel notice; About this prototype says it', async ({ request }) => {
    const notices = await fetchHtml(request, '/en/notices');
    expect(htmlIds(notices.html).has('prototype-demo-data')).toBe(false);
    expect(htmlText(notices.html)).not.toContain('Flight information on this site is simulated');
    expect(htmlText((await fetchHtml(request, '/en/about-this-prototype')).html)).toContain('Flight information on this site is simulated');
    expect(htmlText((await fetchHtml(request, '/ms/about-this-prototype')).html)).toContain('Maklumat penerbangan di laman ini adalah simulasi');
  });

  test('block order: the list, "Past notices (1)" closed, the demonstration panel, one Sources and dates', async ({ page }) => {
    await page.goto('/en/notices');
    const order = await page.evaluate(() => [...document.querySelectorAll('main [data-block]')].map((element) => element.getAttribute('data-block')));
    expect(order.filter((name) => name !== 'credits')).toEqual(['notices-title', 'notices', 'past-notices', 'demo-alert', 'sources']);
    const past = page.locator('[data-block="past-notices"] details.notices-past');
    await expect(past).not.toHaveAttribute('open', '');
    await expect(past.locator(':scope > summary')).toHaveText(/^Past notices\s*\(1\)$/);
    await expect(past.locator('li[data-notice-id="kul-aerotrain-software-update-nov-2026"]')).toHaveCount(1);
    // The panel is outside the list, with its one Demo tag; the list holds no demonstration row.
    const panel = page.locator('#demo-critical-alert');
    await expect(panel).toHaveCount(1);
    expect(await panel.evaluate((element) => element.tagName === 'SECTION' && !element.closest('ul'))).toBe(true);
    await expect(panel.locator('[data-tag]')).toHaveCount(1);
    await expect(page.locator('main [data-sources]')).toHaveCount(1);
    // BU-6f: each notice once on the page.
    const ids = await page.locator('main [data-notice-id]').evaluateAll((items) => items.map((item) => item.getAttribute('data-notice-id')));
    expect(new Set(ids).size).toBe(ids.length);
    // BU-6c: no per-notice "N sources" toggle.
    await expect(page.locator('main [data-block="notices"] details details')).toHaveCount(0);
  });

  test('a notice opens to its text, where it applies and its one tag; the fare reads "Announced", never "In effect now"', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-14T10:00:00+08:00'));
    await page.goto('/en/notices');
    const pen = page.locator('li[data-notice-id="pen-terminal-expansion-works"]');
    await expect(pen.locator('details')).not.toHaveAttribute('open', '');
    await pen.locator('summary').click();
    await expect(pen.locator('details')).toHaveAttribute('open', '');
    await expect(pen.locator('.notice-text')).toBeVisible();
    await expect(pen.locator('[data-tag]')).toHaveCount(1);
    await expect(pen.locator('[data-provenance="official"]')).toBeVisible();
    const fare = page.locator('li[data-notice-id="kul-klia-ekspres-fare-rise-2027"]');
    await expect(fare.locator('[data-notice-state]')).toHaveText('Announced; applies from 1 January 2027');
    await expect(fare.getByText(/In effect now/)).toHaveCount(0);
    // Each row: at most one provenance or Demo tag (BU-6b).
    for (const row of await page.locator('main li[data-notice-id]').all()) expect(await row.locator('[data-tag]').count()).toBeLessThanOrEqual(1);
  });

  for (const lang of ['en', 'ms'] as const) {
    test(`notice lines never split a date across two lines at 390 (${lang})`, async ({ page }) => {
      test.skip(!isPhone(page), 'the round-14 leftover is a phone layout');
      await page.goto(`/${lang}/notices`);
      await settle(page);
      await page.locator('[data-block="past-notices"] details.notices-past > summary').click();
      const report = await page.evaluate(() =>
        [...document.querySelectorAll('main .notice-when .whitespace-nowrap, main .notice-meta .whitespace-nowrap')]
          .filter((element) => element.getClientRects().length > 0)
          .map((element) => ({ text: element.textContent, lines: new Set([...element.getClientRects()].map((rect) => Math.round(rect.top))).size })),
      );
      expect(report.length, 'dates on the rows').toBeGreaterThan(3);
      expect(report.filter((entry) => entry.lines > 1)).toEqual([]);
      // A wrapped line never starts with a separator dot: separators trail their part.
      const leading = await page.evaluate(() => [...document.querySelectorAll('main .notice-when > span')].filter((span) => getComputedStyle(span, '::before').content.includes('·')).length);
      expect(leading).toBe(0);
    });
  }

  test('LN-T4: /en/notices#notices-kul lands on the KLIA heading, below the sticky header', async ({ page }) => {
    await page.goto('/en/notices#notices-kul');
    await settle(page);
    const heading = page.locator('#notices-kul');
    await expect(heading).toBeInViewport();
    const top = (await heading.boundingBox())!.y;
    const headerBottom = await page.evaluate(() => Math.max(0, ...[...document.querySelectorAll('[data-site-header], [data-local-nav]')].map((element) => element.getBoundingClientRect().bottom)));
    expect(top).toBeGreaterThanOrEqual(headerBottom - 1);
  });

  test('without JavaScript every notice and the panel are in the server HTML, rows as native disclosures', async ({ request }) => {
    const { html } = await fetchHtml(request, '/en/notices');
    for (const id of ['kul-klia-ekspres-fare-rise-2027', 'pen-terminal-expansion-works', 'bki-sabah-immigration-from-peninsular', 'kch-sarawak-travel-documents', 'kul-aerotrain-software-update-nov-2026', 'demo-critical-alert', ...NOTICE_PLACES]) expect(htmlIds(html).has(id), id).toBe(true);
    expect((html.match(/<details[^>]*class="notice"/g) ?? []).length).toBe(5);
  });
});

/* ---- C4: Travel guides (spec 3.18) and a guide (spec 3.19) ---------------------------------------- */

const GUIDE_TILES = {
  en: ['First time flying', 'Departing', 'Check-in and bag drop', 'Security', 'Packing and bags', 'Immigration and customs', 'Arriving', 'Families', 'Reduced mobility', 'Hidden disabilities', 'Older travellers', 'Transit at KLIA'],
  ms: ['Terbang kali pertama', 'Berlepas', 'Daftar masuk dan bagasi', 'Keselamatan', 'Mengemas dan bagasi', 'Imigresen dan kastam', 'Ketibaan', 'Keluarga', 'Pergerakan terhad', 'Ketidakupayaan tersembunyi', 'Pengembara warga emas', 'Transit di KLIA'],
} as const;
const GUIDE_TILE_PATHS = ['/guides/first-time', '/guides/departing', '/guides/check-in', '/guides/security', '/guides/baggage', '/guides/immigration-customs', '/guides/arriving', '/guides/families', '/guides/reduced-mobility', '/guides/neurodivergent', '/guides/older-travellers', '/kul/transit'];
const GUIDE_SLUGS = ['first-time', 'departing', 'check-in', 'security', 'baggage', 'immigration-customs', 'arriving', 'families', 'reduced-mobility', 'neurodivergent', 'older-travellers'];

test.describe('C4 Travel guides (spec 3.18)', () => {
  for (const lang of ['en', 'ms'] as const) {
    test(`PG-T3: 12 equal tiles under 4 headings, named as shown; all 12 on the first screen at 1440 (${lang})`, async ({ page }) => {
      await page.goto(`/${lang}/guides`);
      await settle(page);
      await expect(page.locator('main [data-block="guides"] h2')).toHaveCount(4);
      const tiles = page.locator('main [data-block="guides"] a.guide-tile');
      await expect(tiles).toHaveCount(12);
      for (let index = 0; index < 12; index += 1) {
        const tile = tiles.nth(index);
        // The name shown is the site tree's label; the tile is named by its visible words (label, step count).
        expect((await tile.locator('.tile-name').innerText()).replace(/\u00AD/g, '').replace(/\s+/g, ' ').trim()).toBe(GUIDE_TILES[lang][index]);
        const steps = (await tile.locator('.guide-tile-steps').innerText()).trim();
        await expect(tile).toHaveAccessibleName(steps ? `${GUIDE_TILES[lang][index]} ${steps}` : GUIDE_TILES[lang][index]);
        await expect(tile).toHaveAttribute('href', `/${lang}${GUIDE_TILE_PATHS[index]}`);
      }
      const heights = await tiles.evaluateAll((links) => links.map((link) => Math.round(link.getBoundingClientRect().height)));
      expect(new Set(heights).size, `equal heights ${heights.join(', ')}`).toBe(1);
      // Compact: about 110 px on phones in English (three reserved name lines in Malay).
      if (isPhone(page) && lang === 'en') expect(heights[0]).toBeLessThanOrEqual(116);
      if (!isPhone(page)) {
        const bottom = await firstScreenBottom(page);
        for (const box of await tiles.evaluateAll((links) => links.map((link) => link.getBoundingClientRect().bottom))) expect(box).toBeLessThanOrEqual(bottom + 0.5);
      }
      // Gone: the moving photograph and Pause, the scope chips, the promo cards, the legend.
      await expect(page.locator('main video, main img')).toHaveCount(0);
      await expect(page.locator('main').getByRole('button')).toHaveCount(0);
      await expect(page.locator('main').getByText(/Your own timeline|Something gone wrong\?|How to read this guidance/)).toHaveCount(0);
    });
  }

  test('the phone first screen shows the index title and at least the first two groups whole', async ({ page }) => {
    test.skip(!isPhone(page), 'phone layout');
    await page.goto('/en/guides');
    await settle(page);
    const bottom = await firstScreenBottom(page);
    const tiles = page.locator('main [data-block="guides"] a.guide-tile');
    for (let index = 0; index < 7; index += 1) expect((await tiles.nth(index).boundingBox())!.y + (await tiles.nth(index).boundingBox())!.height, GUIDE_TILES.en[index]).toBeLessThanOrEqual(bottom + 0.5);
    // BU-2 (≤ 18 with the 8 shell choices): at most 10 tiles start on the first screen.
    const starting = (await tiles.evaluateAll((links) => links.map((link) => link.getBoundingClientRect().top))).filter((top) => top < 844);
    expect(starting.length).toBeLessThanOrEqual(10);
  });
});

test.describe('C4 a guide (spec 3.19)', () => {
  test('Departing: "‹ Travel guides", h1 and one line; numbered steps with one tag each; no eyebrow, step count or "On this page"', async ({ page }) => {
    await page.goto('/en/guides/departing');
    await settle(page);
    const main = page.locator('main');
    await expect(main.locator('[data-back-link]')).toHaveText('Travel guides');
    await expect(main.locator('[data-back-link]')).toHaveAttribute('href', '/en/guides');
    await expect(main.locator('h1')).toHaveText('Departing');
    await expect(main.locator('.type-eyebrow')).toHaveCount(0);
    await expect(main.getByText(/^6 steps$|On this page/)).toHaveCount(0);
    const numbers = await main.locator('.guide-step').evaluateAll((steps) => steps.map((step) => step.getAttribute('data-step')));
    expect(numbers).toEqual(['1', '2', '3', '4', '5', '6']);
    for (const step of await main.locator('.guide-step').all()) await expect(step.locator('[data-tag]')).toHaveCount(1);
    // The 4 KLIA notes that repeated steps 4 and 5 are merged into them, keeping their extra detail.
    await expect(main.locator('#klia-t1-gates')).toContainText('bus lounge');
    for (const id of ['kul-t1-check-in-level', 'kul-t1-gates-c-satellite', 'kul-t1-gates-g-h-contact-pier', 'kul-t1-gates-a-b-domestic', 'kul-ltcp-shuttle-note', 'pen-premium-parking-link-bridge']) await expect(page.locator(`[id="${id}"]`)).toHaveCount(0);
    // Phones: no photograph. Desktop: one still, credited by the end-of-page line.
    const still = main.locator('.guide-still img');
    if (isPhone(page)) await expect(still).toBeHidden();
    else await expect(still).toBeVisible();
    await expect(main.locator('[data-page-credits]')).toContainText('Descon7');
  });

  test('Departing: the airport notes are closed rows by airport at natural height; "For your airport", "Related", one Sources', async ({ page }) => {
    await page.goto('/en/guides/departing');
    const rows = page.locator('main details.guide-airport');
    await expect(rows.locator('summary')).toHaveText([/^At KLIA\s*\(2\)$/, /^At Penang\s*\(1\)$/, /^At Kota Kinabalu\s*\(1\)$/, /^At Kuching\s*\(1\)$/]);
    for (const row of await rows.all()) await expect(row).not.toHaveAttribute('open', '');
    await rows.first().locator('summary').click();
    const notes = await rows.first().locator('.guide-note').evaluateAll((items) => items.map((note) => ({ height: Math.round(note.getBoundingClientRect().height), min: getComputedStyle(note).minHeight })));
    expect(notes.length).toBe(2);
    // Natural height (round 14's equal 394 px cards are gone): no reserved height, each note its own size.
    expect(notes.every((note) => note.min === 'auto' || note.min === '0px'), JSON.stringify(notes)).toBe(true);
    const airports = page.locator('main [data-for-your-airport] a');
    await expect(airports).toHaveText(['KLIA', 'Penang', 'Kota Kinabalu']);
    expect(await airports.evaluateAll((links) => links.map((link) => link.getAttribute('href')))).toEqual(['/en/kul', '/en/pen', '/en/bki']);
    await expect(page.locator('main [data-related] a')).toHaveCount(3);
    await expect(page.locator('main [data-sources]')).toHaveCount(1);
    await expect(page.locator('main [data-block="sources"]')).toContainText('Checked 16 November 2026');
    // BU-6c: no per-step "N sources" toggle and no legend.
    await expect(page.locator('main .guide-steps details')).toHaveCount(0);
    await expect(page.locator('main').getByText('How to read this guidance')).toHaveCount(0);
    const order = await page.evaluate(() => [...document.querySelectorAll('main [data-block]')].map((element) => element.getAttribute('data-block')));
    expect(order).toEqual(['guide-title', 'guide-section-1', 'guide-section-2', 'airport-notes', 'guide-next', 'sources', 'credits']);
  });

  test('Security says "Applies to: International flights" once', async ({ page }) => {
    await page.goto('/en/guides/security');
    await expect(page.locator('main [data-applies-to]', { hasText: 'International flights' })).toHaveCount(1);
    await expect(page.locator('main').getByText('100 ml').first()).toBeVisible();
  });

  test('Arriving: "Being met?" (#meeting-point) names the meeting pages and lands in view below the header', async ({ page }) => {
    await page.goto('/en/guides/arriving#meeting-point');
    await settle(page);
    const step = page.locator('#meeting-point');
    await expect(step).toBeInViewport();
    const top = (await step.boundingBox())!.y;
    const headerBottom = await page.evaluate(() => Math.max(0, ...[...document.querySelectorAll('[data-site-header]')].map((element) => element.getBoundingClientRect().bottom)));
    expect(top).toBeGreaterThanOrEqual(headerBottom - 1);
    await expect(step.locator('.guide-step-extra')).toContainText('Meeting someone at:');
    expect(await step.locator('.guide-step-extra a').evaluateAll((links) => links.map((link) => link.getAttribute('href')))).toEqual(['/en/kul/meeting', '/en/pen/meeting', '/en/bki/meeting']);
  });

  // BU-6b: at most 3 provenance tags on any first screen (each step keeps its one tag, at the end of the step).
  test('BU-6b: at most 3 tags on the first screen of every guide', async ({ page }) => {
    for (const slug of GUIDE_SLUGS) {
      await page.goto(`/en/guides/${slug}`);
      const height = page.viewportSize()!.height;
      const first = await page.evaluate((limit) => [...document.querySelectorAll('main [data-tag]')].filter((tag) => tag.getClientRects().length > 0 && !tag.closest('details:not([open])') && tag.getBoundingClientRect().top < limit).length, height);
      expect(first, slug).toBeLessThanOrEqual(3);
    }
  });

  test('D-18: the guide /guides/baggage is "Packing and bags" in both languages', async ({ request }) => {
    for (const [lang, label] of [['en', 'Packing and bags'], ['ms', 'Mengemas dan bagasi']] as const) {
      const { html } = await fetchHtml(request, `/${lang}/guides/baggage`);
      expect(html).toMatch(new RegExp(`<h1[^>]*>${label}</h1>`));
      expect(html).toMatch(new RegExp(`<title>${label}:`));
    }
  });

  test('every guide, both languages: one h1 (its label), one Sources and dates, no legend, unique ids, the concierge section anchors', async ({ request }) => {
    for (const lang of ['en', 'ms'] as const) {
      for (const slug of GUIDE_SLUGS) {
        const { status, html } = await fetchHtml(request, `/${lang}/guides/${slug}`);
        expect(status, slug).toBe(200);
        expect((html.match(/<h1[\s>]/g) ?? []).length, `${slug} h1`).toBe(1);
        expect((html.match(/data-sources=""/g) ?? []).length, `${slug} sources`).toBe(1);
        expect(htmlText(html), slug).not.toContain('How to read this guidance');
        const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
        const repeated = ids.filter((id, index) => ids.indexOf(id) !== index);
        expect(repeated, `${slug} repeated ids`).toEqual([]);
      }
    }
    // The concierge links guide sections as /guides/<slug>#<section>: each section heading has that id.
    const knowledge = await (await request.get('/en/concierge/knowledge.json', { headers: { 'x-e2e-client-ip': clientIp() } })).json().catch(() => null);
    const links = JSON.stringify(knowledge ?? {}).match(/\/guides\/[a-z-]+#[a-z0-9-]+/g) ?? [];
    for (const link of new Set(links)) {
      const [path, hash] = link.split('#');
      expect(htmlIds((await fetchHtml(request, `/en${path}`)).html).has(hash), link).toBe(true);
    }
  });
});

/* ---- C3/C4 replacements for round-14 tests whose blocks spec 3.17 to 3.19 removed ------------------- */

test.describe('C3/C4 replacements for removed round-14 blocks', () => {
  // Replaces round14-alert.spec.ts:325 (A-T11 with the status card and filters, both gone): the example
  // stays out of the list, which holds every real notice once, and it comes after the list.
  test('A-T11: the demonstration alert is not a row of the list; the panel follows it', async ({ page }) => {
    for (const lang of ['en', 'ms'] as const) {
      await page.goto(`/${lang}/notices`);
      expect(await page.locator('main li#demo-critical-alert, main [data-severity] #demo-critical-alert').count()).toBe(0);
      const after = await page.evaluate(() => {
        const list = document.querySelector('[data-block="notices"]')!;
        const panel = document.querySelector('#demo-critical-alert')!;
        return Boolean(list.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING);
      });
      expect(after).toBe(true);
      await expect(page.locator('main li[data-notice-id]')).toHaveCount(5);
    }
  });

  // Replaces screens-round13.spec.ts:226 (the "Coming up" count of the status card, gone): the
  // announced 2027 fare is "Announced", not "In effect now", on the day the third review read it.
  test('the announced 2027 fare counts as coming up on its row', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-11-22T06:40:00+08:00'));
    await page.goto('/en/notices');
    const state = page.locator('li[data-notice-id="kul-klia-ekspres-fare-rise-2027"] [data-notice-state]');
    await expect(state).toHaveAttribute('data-notice-state', 'announced');
  });

  // Replaces shell.spec.ts:247 for /en/guides (its link was the "Your own timeline" card, which spec 4.6
  // HC-G7 removes): a client-side navigation from the index by a guide tile puts focus in the new page's main.
  test('A-05: focus lands in the new page after a client-side navigation from a guide tile', async ({ page }) => {
    await page.goto('/en/guides');
    await page.waitForLoadState('networkidle');
    const tile = page.locator('main a.guide-tile[href="/en/guides/departing"]');
    await expect(tile).toBeVisible();
    await expect.poll(() => tile.evaluate((element) => Object.keys(element).some((key) => key.startsWith('__reactFiber')))).toBe(true);
    await tile.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/en\/guides\/departing$/);
    await expect.poll(() => page.evaluate(() => Boolean(document.activeElement?.closest('main')))).toBe(true);
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest('main')))).toBe(true);
  });

  // Replaces round14-proportion.spec.ts:56-57 (grids guides-hub, guides-next, guide-related,
  // guide-airport-notes, all gone): the index tiles are equal; the airport notes are rows of natural height.
  test('P-T1 for the guides: equal index tiles at 390 and 1440, guide notes at natural height', async ({ page }) => {
    await page.goto('/en/guides');
    const heights = await page.locator('main a.guide-tile').evaluateAll((links) => links.map((link) => Math.round(link.getBoundingClientRect().height)));
    expect(new Set(heights).size).toBe(1);
    await page.goto('/en/guides/arriving');
    await page.locator('main details#guide-at-kul > summary').click();
    const notes = await page.locator('main details#guide-at-kul .guide-note').evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().height)));
    expect(notes.length).toBeGreaterThan(1);
    expect(new Set(notes).size, 'rows keep their natural heights').toBeGreaterThan(1);
  });
});

/* ---- C5: About this prototype (spec 3.29) ------------------------------------------------------------ */

const LEGEND_TEXTS = ['How to read this guidance', 'How sure we are', 'What the sources tell us'];
const C_PAGES = ['/help', '/help/flights', '/help/contact', '/guides', '/guides/departing', '/notices', '/accessibility', '/accessibility/statement', '/privacy', '/terms', '/credits', ...CORPORATE_PAGES, NEWS_ARTICLE];

test.describe('C5 About this prototype (spec 3.29)', () => {
  test('block order, 5 chips that scroll with the page, the moved question in "What this is"', async ({ page }) => {
    await page.goto('/en/about-this-prototype');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'About this prototype' })).toBeVisible();
    const blocks = await main.locator('[data-block]').evaluateAll((items) => items.map((item) => item.getAttribute('data-block')).filter((name) => name !== 'moved-questions'));
    expect(blocks.filter((name) => ['title', 'what', 'data', 'labels', 'sourcing', 'gaps', 'production', 'limits', 'built', 'sources'].includes(name!))).toEqual(['title', 'what', 'data', 'labels', 'sourcing', 'gaps', 'production', 'limits', 'built', 'sources']);
    const chips = main.getByRole('navigation', { name: 'On this page' }).getByRole('link');
    expect(await chips.evaluateAll((links) => links.map((link) => link.getAttribute('href')))).toEqual(['#data', '#labels', '#sourcing', '#gaps', '#production']);
    expect(await main.getByRole('navigation', { name: 'On this page' }).evaluate((nav) => getComputedStyle(nav).position)).not.toBe('sticky');
    await expect(main.locator('#what details#is-this-official')).toHaveCount(1);
    await expect(main.locator('[data-sources]')).toHaveCount(1);
    await expectNoAxeViolations(page);
  });

  test('#labels is the one legend: the four labels with what each means; no legend on any other C page (BU-6c, HO-5)', async ({ page, request }) => {
    await page.goto('/en/about-this-prototype#labels');
    const labels = page.locator('#labels');
    await expect(labels).toBeInViewport();
    await expect(labels.getByRole('heading', { level: 2 })).toHaveText('What the labels mean');
    expect(await labels.locator('[data-label-kind]').evaluateAll((rows) => rows.map((row) => row.getAttribute('data-label-kind')))).toEqual(['official', 'estimated', 'suggestion', 'demo']);
    await expect(labels.locator('[data-label-kind="official"]')).toContainText('An instruction or fact from the airport');
    for (const path of C_PAGES) {
      const { html } = await fetchHtml(request, `/en${path}`);
      const text = htmlText(html);
      for (const legend of LEGEND_TEXTS) expect(text, `${path}: "${legend}"`).not.toContain(legend.toLowerCase());
    }
  });

  test('#gaps: one closed row per airport at both widths; a fragment opens its row in view, KLIA with car rental and its accessibility gaps', async ({ page }) => {
    await page.goto('/en/about-this-prototype');
    const rows = page.locator('#gaps details[id^="gaps-"]');
    expect(await rows.evaluateAll((items) => items.map((item) => item.id))).toEqual(['gaps-kul', 'gaps-pen', 'gaps-bki', 'gaps-kch', 'gaps-lgk', 'gaps-szb']);
    expect(await rows.evaluateAll((items) => items.filter((item) => (item as HTMLDetailsElement).open).length)).toBe(0);
    await expect(page.locator('[data-gaps-others]')).toContainText('The other 33 airports');
    await page.goto('/en/about-this-prototype#gaps-kul');
    const kul = page.locator('#gaps-kul');
    await expect(kul).toHaveAttribute('open', '');
    const box = (await kul.boundingBox())!;
    const stack = await page.evaluate(() => (document.querySelector('[data-site-header]')?.getBoundingClientRect().bottom ?? 0));
    expect(box.y, 'below the sticky header').toBeGreaterThanOrEqual(stack - 1);
    await expect(kul.locator('[data-gap-ways]')).toContainText('car rental');
    await expect(kul.locator('[data-gap-note="kul-accessibility-gaps"]')).toContainText('CARE live chat hours: not published in our sources.');
    await expect(kul.getByRole('link', { name: 'Open KLIA' })).toHaveAttribute('href', '/en/kul');
  });

  test('sourcing: the counts, and source coverage moved from the shops page (CM-T5)', async ({ page }) => {
    await page.goto('/en/about-this-prototype');
    await expect(page.locator('[data-source-counts]')).toContainText(/\d+ sources are cited across the site, \d+ of them on the corporate pages/);
    const coverage = page.locator('[data-block="source-coverage"]');
    await expect(coverage).toContainText('Filters can only work with what is published');
    await expect(coverage.locator('.legal-coverage-row')).toHaveCount(5);
  });

  test('production: integrations, the coming-soon roadmap and the personal-data intentions, each closed; the design system linked once, here only', async ({ page, request }) => {
    await page.goto('/en/about-this-prototype');
    const production = page.locator('#production');
    expect(await production.locator('details').evaluateAll((items) => items.map((item) => [item.id, (item as HTMLDetailsElement).open]))).toEqual([['integrations', false], ['roadmap', false], ['personal-data', false]]);
    await production.locator('#roadmap > summary').click();
    expect(await production.locator('[data-roadmap]').evaluateAll((items) => items.map((item) => item.getAttribute('data-roadmap')))).toEqual(['flights', 'map', 'facilities', 'shop-dine', 'lounges', 'transit', 'transport', 'parking']);
    await production.locator('#personal-data > summary').click();
    await expect(production.locator('#personal-data')).toContainText('Accountability');
    await expect(page.getByRole('main').locator('a[href="/en/design-system"]')).toHaveCount(1);
    for (const path of C_PAGES) {
      const { html } = await fetchHtml(request, `/en${path}`);
      const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
      expect(main.includes('href="/en/design-system"'), `${path} links the design system`).toBe(false);
    }
  });

  test('the targets moved to the statement; the limitations are bullets', async ({ request }) => {
    const { html } = await fetchHtml(request, '/en/about-this-prototype');
    expect(htmlText(html)).not.toContain('WCAG 2.2 level AA on every page');
    expect(htmlText(html)).toContain('Flight information on this site is simulated');
  });

  test('Malay: the page, its chips and its legend read in Malay', async ({ page }) => {
    await page.goto('/ms/about-this-prototype');
    const main = page.getByRole('main');
    // The h1 is the destination's label in the site tree (P11).
    await expect(main.getByRole('heading', { level: 1, name: 'Tentang prototaip ini' })).toBeVisible();
    await expect(main.getByRole('navigation', { name: 'Dalam halaman ini' }).getByRole('link')).toHaveCount(5);
    await expect(main.locator('#gaps details')).toHaveCount(6);
    await expectNoAxeViolations(page);
  });
});

/* ---- C5: Assistance and accessibility and the statement (spec 3.27, 3.28) ----------------------------- */

test.describe('C5 Assistance and accessibility (spec 3.27)', () => {
  for (const lang of ['en', 'ms'] as const) {
    test(`4 chips that move focus to their sections; the hub's rows and lines (${lang})`, async ({ page }) => {
      await page.goto(`/${lang}/accessibility`);
      const main = page.getByRole('main');
      await expect(main.getByRole('heading', { level: 1, name: lang === 'en' ? 'Assistance and accessibility' : 'Bantuan dan kebolehcapaian' })).toBeVisible();
      const nav = main.getByRole('navigation', { name: lang === 'en' ? 'On this page' : 'Di halaman ini' });
      expect(await nav.getByRole('link').evaluateAll((links) => links.map((link) => link.getAttribute('href')))).toEqual(['#assistance', '#guides', '#facilities', '#settings']);
      await nav.getByRole('link', { name: lang === 'en' ? 'Display settings' : 'Tetapan paparan' }).click();
      await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('settings');
      await expect(page.locator('#settings')).toBeInViewport();
      await expect(main.locator('[data-my-needs-line] a')).toHaveAttribute('href', `/${lang}/journey#my-needs`);
      await expect(main.locator('#statement a')).toHaveAttribute('href', `/${lang}/accessibility/statement`);
      await expectNoAxeViolations(page);
    });
  }

  test('PG-T13, CM-T5: the My needs line, the guides as two rows, the Calm rooms row, the toilets row, the questions', async ({ page }) => {
    await page.goto('/en/accessibility');
    const main = page.getByRole('main');
    await expect(main.locator('[data-my-needs-line]')).toHaveText('Tell us your needs: My journey › My needs');
    const guides = main.locator('#guides a');
    expect(await guides.evaluateAll((links) => links.map((link) => [link.textContent?.trim(), link.getAttribute('href')]))).toEqual([
      ['Reduced mobility and wheelchair assistance', '/en/guides/reduced-mobility'],
      ['Autism, ADHD and other hidden disabilities', '/en/guides/neurodivergent'],
    ]);
    await expect(main.getByRole('link', { name: 'Calm rooms (2)' })).toHaveAttribute('href', '/en/kul/facilities#kind-calm-room');
    await expect(main.locator('[data-toilets-row]')).toContainText('Accessible toilets: ask at an information counter');
    await expect(main.getByRole('link', { name: 'Contact Malaysia Airports' })).toHaveAttribute('href', '/en/help/contact');
    for (const id of ['klia-hidden-disabilities', 'wheelchair-request']) await expect(main.locator(`details#${id}`)).toHaveCount(1);
    await expect(main.locator('[data-sources]')).toHaveCount(1);
  });

  test('gone: the contact cards, the copied gaps paragraph and #not-published, the Butterfly steps, My needs, the legend', async ({ page }) => {
    await page.goto('/en/accessibility');
    const main = page.getByRole('main');
    await expect(main.locator('a[href^="tel:"]')).toHaveCount(0);
    await expect(page.locator('#not-published')).toHaveCount(0);
    await expect(main.locator('#needs-control')).toHaveCount(0);
    await expect(main.getByText('How to read this guidance')).toHaveCount(0);
    await expect(main.getByRole('heading', { name: /Butterfly Effect/ })).toHaveCount(0);
    await expect(main.getByRole('heading', { level: 2 })).toHaveText(['Ask for assistance', 'Guides', 'Accessible facilities', 'Display settings', 'Common questions']);
  });

  test('a link to a moved question opens its answer', async ({ page }) => {
    await page.goto('/en/accessibility#wheelchair-request');
    await expect(page.locator('details#wheelchair-request')).toHaveAttribute('open', '');
    await expect(page.locator('details#wheelchair-request')).toBeInViewport();
  });
});

test.describe('C5 accessibility statement (spec 3.28)', () => {
  // Replaces layout-round4.spec.ts:235 and access-round6.spec.ts:152 (the statement was #statement on
  // /accessibility; it has its own page now): every sentence those tests read, on the new page.
  test('the statement keeps its words, review date and contact, in both languages', async ({ page }) => {
    await page.goto('/en/accessibility/statement');
    const main = page.getByRole('main');
    await expect(main.getByRole('link', { name: 'Back to Assistance and accessibility' })).toHaveAttribute('href', '/en/accessibility');
    await expect(main.getByRole('heading', { level: 1, name: 'Accessibility statement' })).toBeVisible();
    await expect(main).toContainText('Last reviewed 6 December 2026, against this build after the thirteenth round of fixes');
    await expect(main).toContainText('visible Pause button');
    await expect(main).toContainText('illustrative position');
    await expect(main).toContainText('keyboard focus moves to that page');
    await expect(main).toContainText('moves focus to that part');
    await expect(main).toContainText('125 per cent browser zoom');
    await expect(main).not.toContainText('focus stays where it was');
    await expect(main).toContainText('200 and 400 per cent');
    await expect(main).toContainText('Safari on iPhone and iPad (WebKit) has not been tested');
    await expect(main).toContainText('A link to another part of the same page');
    await expect(main.locator('[data-accessibility-contact]')).toContainText('does not publish an accessibility contact or a response time');
    await expect(main.getByRole('link', { name: 'info@malaysiaairports.com.my' })).toHaveAttribute('href', /^mailto:/);
    await expect(main.getByRole('link', { name: 'Contact Malaysia Airports' })).toHaveAttribute('href', '/en/help/contact');
    expect(await main.locator('details').evaluateAll((items) => items.map((item) => [item.id, (item as HTMLDetailsElement).open]))).toEqual([['testing', false], ['targets', false], expect.anything()]);
    await expectNoAxeViolations(page);

    await page.goto('/ms/accessibility/statement');
    const ms = page.getByRole('main');
    await expect(ms).toContainText('6 Disember 2026, berdasarkan binaan ini selepas pusingan pembaikan ketiga belas');
    await expect(ms).toContainText('butang Jeda yang kelihatan');
    await expect(ms).toContainText('memindahkan fokus ke bahagian itu');
    await expect(ms).toContainText('fokus papan kekunci berpindah ke tajuk utama');
    await expect(ms).toContainText('200 dan 400 peratus');
    await expect(ms.locator('[data-accessibility-contact]')).toContainText('tidak menerbitkan saluran kebolehcapaian');
    await expectNoAxeViolations(page);
  });

  test('the targets moved here from About this prototype (CM-T5); #targets opens them', async ({ page }) => {
    await page.goto('/en/accessibility/statement#targets');
    const targets = page.locator('details#targets');
    await expect(targets).toHaveAttribute('open', '');
    await expect(targets).toContainText('Accessibility and performance targets');
    await expect(targets).toContainText('WCAG 2.2 level AA on every page');
    await expect(targets).toContainText('Largest Contentful Paint under 2.5 seconds');
  });

  test('a page that answers, in the sitemap, linked from /accessibility#statement', async ({ request }) => {
    const { status } = await fetchHtml(request, '/en/accessibility/statement');
    expect(status).toBe(200);
    const hub = await fetchHtml(request, '/en/accessibility');
    expect(hub.html).toMatch(/id="statement"[^]*?href="\/en\/accessibility\/statement"/);
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toContain('/en/accessibility/statement');
  });
});

/* ---- C5: Privacy and Terms (spec 3.30, 3.31) -------------------------------------------------------- */

test.describe('C5 Privacy and Terms (spec 3.30, 3.31)', () => {
  test('Privacy: block order, 4 bullets, 3 concierge lines, the keys closed, the moved questions where they answer', async ({ page }) => {
    await page.goto('/en/privacy');
    const main = page.getByRole('main');
    const blocks = await main.locator('[data-block]').evaluateAll((items) => items.map((item) => item.getAttribute('data-block')));
    expect(blocks.filter((name) => ['title', 'summary', 'clear', 'measurement', 'concierge', 'stored', 'official-notice', 'sources'].includes(name!))).toEqual(['title', 'summary', 'clear', 'measurement', 'concierge', 'stored', 'official-notice', 'sources']);
    await expect(main.locator('#summary .legal-bullets > li')).toHaveCount(4);
    await expect(main.locator('#concierge .legal-bullets > li')).toHaveCount(3);
    await expect(main.locator('details#stored-keys')).not.toHaveAttribute('open', '');
    await expect(main.locator('#summary details#privacy-this-site')).toHaveCount(1);
    await expect(main.locator('#clear details#privacy-clear-data')).toHaveCount(1);
    await expect(main.locator('#official details#privacy-malaysia-airports')).toHaveCount(1);
    await expect(main.locator('#official .legal-official [data-tag]')).toHaveCount(1);
    await expect(main.getByText('Accountability')).toHaveCount(0);
    await expectNoAxeViolations(page);
  });

  test('Terms: the clauses read as a document, without a card frame', async ({ page }) => {
    await page.goto('/en/terms');
    const list = page.locator('ol[data-block="terms"]');
    await expect(list.locator(':scope > li')).toHaveCount(9);
    const frame = await list.evaluate((element) => ({ shadow: getComputedStyle(element).boxShadow, border: getComputedStyle(element).borderTopWidth, background: getComputedStyle(element).backgroundColor }));
    expect(frame.shadow).toBe('none');
    expect(frame.border).toBe('0px');
    expect(frame.background).toBe('rgba(0, 0, 0, 0)');
  });
});

/* ---- C5: Photo and video credits (spec 3.32, HO-8) ------------------------------------------------- */

test.describe('C5 credits (spec 3.32)', () => {
  test('every group closed behind its heading and count; the name, logo and map open above them', async ({ page }) => {
    await page.goto('/en/credits');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Photo and video credits' })).toBeVisible();
    await expect(main.getByRole('heading', { level: 2, name: 'The Malaysia Airports name and logo' })).toBeVisible();
    await expect(main.getByRole('heading', { level: 2, name: 'Map data' })).toBeVisible();
    const groups = main.locator('[data-block="credits-groups"] > details');
    expect(await groups.count()).toBeGreaterThanOrEqual(10);
    expect(await groups.evaluateAll((items) => items.filter((item) => (item as HTMLDetailsElement).open).length)).toBe(0);
    for (const title of await main.locator('[data-block="credits-groups"] > details:not(#credits-reuse) > summary h2').allTextContents()) expect(title, 'heading and count').toMatch(/^.+ \d+ \S+/);
    await expect(main.locator('[data-block="credits-groups"] > details#credits-logos h2')).toHaveText('Airline and shop logos 51 logos');
    await expect(main.locator('#credits-penang h2')).toHaveText(/^Penang \d+ photographs?$/);
    await expectNoAxeViolations(page);
  });

  test('an anchor per asset: every listed photograph, clip, portrait and logo; a fragment opens its group in view (HO-T8)', async ({ page, request }) => {
    const { html } = await fetchHtml(request, '/en/credits');
    const ids = [...html.matchAll(/ id="(credit-[^"]+)"/g)].map((match) => match[1]).filter((id) => !id.startsWith('credit-desc-'));
    expect(new Set(ids).size, 'anchors are unique').toBe(ids.length);
    const assets = [...html.matchAll(/data-credit-asset="([^"]+)"/g)].map((match) => match[1]);
    for (const asset of assets) expect(ids, asset).toContain(`credit-${asset}`);
    expect(assets.length).toBeGreaterThan(40);
    expect(ids.filter((id) => id.startsWith('credit-portrait-')).length).toBeGreaterThanOrEqual(20);
    expect(ids.filter((id) => id.startsWith('credit-logo-')).length).toBe(51);
    const target = `credit-${assets.find((asset) => asset.startsWith('penang')) ?? assets[10]}`;
    await page.goto(`/en/credits#${target}`);
    await expect(page.locator(`#${target}`)).toBeInViewport();
    await expect(page.locator(`#${target}`).locator('xpath=ancestor::details[1]')).toHaveAttribute('open', '');
  });

  test('page groups: the home and All 39 airports, closed, each entry linking to its asset; Leadership links its group', async ({ page, request }) => {
    const { html } = await fetchHtml(request, '/en/credits');
    const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]));
    for (const id of ['for-home', 'for-airports', 'for-corporate-leadership']) expect(ids.has(id), id).toBe(true);
    await page.goto('/en/credits');
    const home = page.locator('details#for-home');
    await expect(home).not.toHaveAttribute('open', '');
    await home.locator('summary').click();
    const entries = home.locator('[data-credit-entry] a');
    expect(await entries.count()).toBeGreaterThan(2);
    for (const href of await entries.evaluateAll((links) => links.map((link) => link.getAttribute('href')!))) expect(ids.has(href.slice(1)), href).toBe(true);
    const leadership = await fetchHtml(request, '/en/corporate/leadership');
    expect(leadership.html).toContain('href="/en/credits#for-corporate-leadership"');
  });

  // Replaces round14-logos.spec.ts:128 (L-T2) and :190 (L-T4) for the credits page: the logos are a closed
  // group now, so the marks load and are read once it is opened.
  test('the logos group opens to every mark with its line, and each image loads (L-T2, L-T4)', async ({ page }) => {
    await page.goto('/en/credits');
    const group = page.locator('[data-credits-logos]');
    await group.locator('summary').click();
    await expect(group.getByRole('heading', { level: 3 })).toHaveText(['Airlines', 'Shops and restaurants']);
    const items = group.locator('[data-logo-credit]');
    await expect(items).toHaveCount(51);
    await expect(items.first()).toContainText('trademark of');
    await items.last().scrollIntoViewIfNeeded();
    await page.waitForLoadState('networkidle');
    const broken = await group.locator('img').evaluateAll((images) => (images as HTMLImageElement[]).filter((image) => image.complete && image.naturalWidth === 0).map((image) => image.src));
    expect(broken).toEqual([]);
    await expect(page.locator('[data-credits-typeface]')).toBeVisible();
  });

  test('Malay: the groups read in Malay', async ({ page }) => {
    await page.goto('/ms/credits');
    await expect(page.getByRole('main').getByRole('heading', { level: 1, name: 'Kredit foto dan video' })).toBeVisible();
    await expect(page.locator('#credits-logos h2')).toHaveText('Logo syarikat penerbangan dan kedai 51 logo');
  });
});

/* ---- C5 replacements for round-14 tests of blocks that moved ----------------------------------------- */

test.describe('C5 text spacing (WCAG 1.4.12) and 125 % text', () => {
  test.use({ reducedMotion: 'reduce' });
  for (const [path, mode] of ['/ms/about-this-prototype', '/en/accessibility', '/ms/accessibility/statement', '/ms/privacy', '/en/credits'].flatMap((item) => [[item, 'spacing'], [item, '125']] as const)) {
    test(`${path} (${mode === 'spacing' ? 'text spacing' : '125 % text'}): no sideways scroll, no clipped text`, async ({ page }) => {
      // The whole preferences record: /accessibility holds the display settings, which rewrite a partial one.
      if (mode === '125') await page.addInitScript(() => localStorage.setItem('ma:preferences:v1', JSON.stringify({ theme: 'light', textSize: 125, highContrast: false, reducedMotion: true })));
      await page.goto(path);
      await settle(page);
      if (mode === '125') await expect(page.locator('html')).toHaveAttribute('data-text-size', '125');
      else await page.addStyleTag({ content: TEXT_SPACING });
      await page.waitForTimeout(250);
      const report = await page.evaluate(() => {
        const clipped: string[] = [];
        for (const node of document.querySelectorAll<HTMLElement>('main *')) {
          if (!node.getClientRects().length || !node.textContent?.trim()) continue;
          if (node.closest('.sr-only') || node.closest('details:not([open]) > :not(summary)')) continue;
          if (['IMG', 'VIDEO', 'svg', 'INPUT', 'TEXTAREA', 'SELECT'].includes(node.tagName)) continue;
          // A table that scrolls in its own region is allowed to (WCAG 1.4.10 exception for data tables).
          if (node.closest('[role="region"]')) continue;
          const style = getComputedStyle(node);
          const clips = style.overflowX !== 'visible' || style.overflowY !== 'visible';
          if (clips && (node.scrollHeight > node.clientHeight + 1 || node.scrollWidth > node.clientWidth + 1)) clipped.push(`${node.tagName}.${node.className}: ${node.textContent.trim().slice(0, 40)}`);
        }
        return { clipped, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
      });
      expect(report.overflow, 'page scrolls sideways').toBeLessThanOrEqual(0);
      expect(report.clipped).toEqual([]);
    });
  }
});

/* ---- AX-T1 on stream C's listed pages (spec 8: listed pages), light and dark, reduced motion -------------- */

test.describe('AX-T1: axe on C\'s listed pages, light and dark', () => {
  test.describe.configure({ timeout: 240_000 });
  test.use({ reducedMotion: 'reduce' });
  const LISTED_C = ['/en/help', '/en/help/baggage', '/en/help/contact', '/en/guides', '/en/guides/departing', '/en/notices', '/en/corporate', '/en/corporate/about', '/en/corporate/leadership', '/en/corporate/news', `/en${NEWS_ARTICLE}`, '/en/about-this-prototype', '/en/accessibility', '/en/accessibility/statement', '/en/privacy', '/en/credits'];
  for (const theme of ['light', 'dark'] as const) {
    test(`${theme}: 0 violations on ${LISTED_C.length} pages`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.addInitScript((value) => localStorage.setItem('ma:preferences:v1', value), JSON.stringify({ theme, textSize: 100, highContrast: false, reducedMotion: true }));
      for (const path of LISTED_C) {
        await page.goto(path);
        await settle(page);
        await expect(page.locator('html'), path).toHaveAttribute('data-theme', theme);
        await expectNoAxeViolations(page);
      }
    });
  }
});

/* ---- Round 15 verify, stream C's findings (docs/qa/fixes/round15-verify.md, FX-AC) ------------------ */

test.describe('round 15 verify: content (FX-AC)', () => {
  for (const [lang, query, found] of [
    ['en', 'wheelchair', '1 question found'],
    ['ms', 'kerusi roda', 'soalan ditemui'],
  ] as const) {
    test(`V1-01: text typed into Search help before the page hydrates gives results once it does (${lang})`, async ({ page }) => {
      // Hold the page's scripts, type, then let them run: no further typing.
      const held: (() => void)[] = [];
      let holding = true;
      await page.route(/\/_next\/static\/chunks\/.*\.js/, async (route) => {
        if (!holding) return route.continue();
        await new Promise<void>((resolve) => held.push(resolve));
        await route.continue();
      });
      await page.goto(`/${lang}/help`, { waitUntil: 'domcontentloaded' });
      const field = page.locator('#help-search-field');
      await field.fill(query);
      holding = false;
      for (const release of held.splice(0)) release();
      await expect(page.locator('.help-search-status')).toContainText(found, { timeout: 30_000 });
      await expect(page.locator('a.help-result').first()).toBeVisible();
      await expect(field).toHaveValue(query);
    });
  }

  test('V4-10 AX-T2: every search landmark on Help, the home and the search page has a name', async ({ page }) => {
    for (const path of ['/en/help', '/ms/help', '/en', '/en/search']) {
      await page.goto(path);
      const landmarks = page.getByRole('search');
      const count = await landmarks.count();
      for (let index = 0; index < count; index++) await expect(landmarks.nth(index), `${path} search landmark ${index + 1}`).toHaveAccessibleName(/\S/);
    }
  });

  for (const width of [320, 390] as const) {
    test(`V3-05 LG-T3: field hints fit their fields at ${width} px (Help, concierge; both languages)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      for (const lang of ['en', 'ms'] as const) {
        await page.goto(`/${lang}/help`);
        const cut = await page.locator('.help-find-short, .help-find-long').evaluateAll((spans) => spans.filter((span) => span.getClientRects().length > 0 && span.scrollWidth > span.clientWidth + 0.5).map((span) => span.textContent));
        expect(cut, `${lang} Help hint`).toEqual([]);
        await page.goto(`/${lang}/concierge`);
        const input = page.locator('[data-composer] input');
        await expect(input).toBeVisible();
        const fits = await input.evaluate((element) => {
          const field = element as HTMLInputElement;
          const style = getComputedStyle(field);
          const context = document.createElement('canvas').getContext('2d')!;
          context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
          const room = field.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
          return { text: field.placeholder, need: Math.ceil(context.measureText(field.placeholder).width), room: Math.floor(room) };
        });
        expect(fits.need, `${lang} concierge placeholder "${fits.text}"`).toBeLessThanOrEqual(fits.room);
      }
    });
  }

  for (const width of [320, 390, 1440] as const) {
    test(`V3-04 LG-T3: index tile names keep to their lines at ${width} px (guides 2, Malay guides 3, Help and Company overview 3)`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
      for (const lang of ['en', 'ms'] as const) {
        for (const [path, selector, max] of [
          ['/guides', 'a.guide-tile .tile-name', lang === 'ms' ? 3 : 2],
          ['/help', '[data-block="help-topics"] .tile-name', 3],
          ['/corporate', '[data-block="corporate-sections"] .tile-name', 3],
        ] as const) {
          await page.goto(`/${lang}${path}`);
          const lines = await page.locator(selector).evaluateAll((names) =>
            names.map((name) => {
              const range = document.createRange();
              range.selectNodeContents(name);
              const tops = new Set([...range.getClientRects()].filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top)));
              return { text: (name.textContent ?? '').replace(/­/g, ''), lines: tops.size };
            }),
          );
          const over = lines.filter((entry) => entry.lines > max);
          expect(over, `${lang}${path}: names over ${max} lines`).toEqual([]);
        }
      }
    });
  }

  test('V4-06 AX-T8: at the 125 % text size Help\'s hint is whole and no tile name breaks inside a word (390)', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    await context.addInitScript(() => {
      try {
        localStorage.setItem('ma:preferences:v1', JSON.stringify({ theme: 'light', textSize: 125, highContrast: false, reducedMotion: true }));
      } catch {
        // Storage can be unavailable.
      }
    });
    const page = await context.newPage();
    for (const lang of ['en', 'ms'] as const) {
      await page.goto(`/${lang}/help`);
      await expect(page.locator('html')).toHaveAttribute('data-text-size', '125');
      const cut = await page.locator('.help-find-short').evaluateAll((spans) => spans.filter((span) => span.getClientRects().length > 0 && span.scrollWidth > span.clientWidth + 0.5).length);
      expect(cut, `${lang} hint`).toBe(0);
      const split = await page.locator('[data-block="help-topics"] .tile-name').evaluateAll((names) => {
        const broken: string[] = [];
        for (const name of names) {
          const walker = document.createTreeWalker(name, NodeFilter.SHOW_TEXT);
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            const text = node.textContent ?? '';
            for (const match of text.matchAll(/[^\s­]+/g)) {
              const range = document.createRange();
              range.setStart(node, match.index!);
              range.setEnd(node, match.index! + match[0].length);
              const tops = new Set([...range.getClientRects()].filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top)));
              // A word split at its soft hyphen ("keboleh-capaian") is allowed; anywhere else is not.
              if (tops.size > 1 && !text.includes('­')) broken.push(match[0]);
            }
          }
        }
        return broken;
      });
      expect(split, `${lang} words split inside`).toEqual([]);
    }
    await context.close();
  });
});
