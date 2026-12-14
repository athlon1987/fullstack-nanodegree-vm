import { expect, test, type Page } from '@playwright/test';
import { hideAlertStrip } from './support/alert-strip';
import { expectNoAxeViolations } from './support/axe';
import { htmlText } from './support/round15';

/**
 * Journeys for the corporate section and the transparency pages (about this prototype, privacy,
 * terms). Conventions follow e2e/smoke.spec.ts: role locators, a fresh context per test, English
 * strings from src/lib/i18n/features/corporate.ts. The dev server compiles pages on first visit,
 * so timeouts are generous.
 */

// The shared WCAG 2.2 AA scan (e2e/support/axe.ts) replaces this spec's own tag list.

async function expectNoHorizontalOverflow(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth, 'page scrolls sideways').toBeLessThanOrEqual(clientWidth);
}

// Round 15 (spec 3.24 to 3.26, step C2): every section's h1 is its label (D-18); the section
// navigation is the corporate local nav (the name, to the Company overview, and "Sections", which
// opens every destination as a tile); Contact is the help centre's one contact page.
const CORPORATE_PAGES = [
  { path: '/en/corporate/about', h1: 'About' },
  { path: '/en/corporate/leadership', h1: 'Leadership' },
  { path: '/en/corporate/network', h1: 'Our airports' },
  { path: '/en/corporate/business', h1: 'Business with us' },
  { path: '/en/corporate/sustainability', h1: 'Sustainability' },
  { path: '/en/corporate/careers', h1: 'Careers' },
  { path: '/en/corporate/news', h1: 'Media centre' },
  { path: '/en/corporate/governance', h1: 'Governance' },
];

const SECTION_LABELS = ['About', 'Leadership', 'Our airports', 'Business with us', 'Sustainability', 'Careers', 'Media centre', 'Governance', 'Contact Malaysia Airports'];

const localNav = (page: Page) => page.getByRole('main').getByRole('navigation', { name: 'Corporate sections' });
const sectionsPanel = (page: Page) => page.locator('[data-sections-panel]');
/** A native disclosure (`<details>`) by its summary's text (a details element has no accessible name). */
const disclosure = (page: Page, summary: string | RegExp) => page.getByRole('main').locator('details').filter({ has: page.locator(':scope > summary', { hasText: summary }) });

test.describe.configure({ timeout: 180_000 });

test.describe('corporate', () => {
  test('the Company overview: the name, one line, every section as a tile, the figures with a date and a tag', async ({ page }) => {
    await page.goto('/en/corporate');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Malaysia Airports' })).toBeVisible();
    await expect(main.getByText('The company that runs Malaysia’s airports.')).toBeVisible();
    await expect(page).toHaveTitle(/^Company overview/);
    await expect(localNav(page).getByRole('link', { name: 'Malaysia Airports' })).toHaveAttribute('aria-current', 'page');

    const index = main.getByRole('region', { name: 'Inside the company' });
    for (const name of SECTION_LABELS) await expect(index.getByRole('link', { name, exact: true })).toBeVisible();
    await expect(index.getByRole('link', { name: 'Contact Malaysia Airports' })).toHaveAttribute('href', '/en/help/contact#corporate-office');

    // Three figures, read as three list items (not one run of text), one date and one label.
    const numbers = main.getByRole('region', { name: 'In numbers' });
    await expect(numbers.getByRole('listitem')).toHaveCount(3);
    await expect(numbers.getByRole('listitem').first()).toHaveText('104.4 million passengers in 2025');
    await expect(numbers).toContainText(/As of \d{1,2} \w+ \d{4}/);
    await expect(numbers.locator('[data-tag]')).toHaveCount(1);
    await expectNoAxeViolations(page);
  });

  test('every corporate page has one h1, marks itself in the Sections panel and passes axe', async ({ page }) => {
    for (const item of CORPORATE_PAGES) {
      await page.goto(item.path);
      const main = page.getByRole('main');
      await expect(main.getByRole('heading', { level: 1 })).toHaveCount(1);
      await expect(main.getByRole('heading', { level: 1, name: item.h1, exact: true })).toBeVisible();
      await expectNoAxeViolations(page);
      const button = localNav(page).getByRole('button', { name: 'Sections' });
      await button.click();
      await expect(sectionsPanel(page)).toBeVisible();
      await expect(sectionsPanel(page).locator('a[aria-current="page"]')).toHaveAccessibleName(item.h1);
      await page.keyboard.press('Escape');
      await expect(sectionsPanel(page)).toBeHidden();
      await expect(button).toBeFocused();
    }
    // The open panel passes axe too (a dialog on phones, a panel on wide screens).
    await localNav(page).getByRole('button', { name: 'Sections' }).click();
    await expect(sectionsPanel(page)).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('the Sections panel moves between pages, and the name returns to the overview', async ({ page }) => {
    await page.goto('/en/corporate');
    await localNav(page).getByRole('button', { name: 'Sections' }).click();
    await sectionsPanel(page).getByRole('link', { name: 'Sustainability', exact: true }).click();
    await expect(page).toHaveURL(/\/en\/corporate\/sustainability$/);
    await expect(page.getByRole('main').getByRole('heading', { level: 1, name: 'Sustainability' })).toBeVisible();
    await expect(page.getByRole('table', { name: 'Airport Carbon Accreditation by airport' })).toBeVisible();
    await expect(sectionsPanel(page)).toBeHidden();

    await localNav(page).getByRole('link', { name: 'Malaysia Airports' }).click();
    await expect(page).toHaveURL(/\/en\/corporate$/);
    // The passenger site is the header's logo (the old "‹ Passenger site" band is gone).
    await expect(page.getByRole('banner').getByRole('link', { name: 'Malaysia Airports home' })).toHaveAttribute('href', '/en');
  });

  test('about states ownership after privatisation, what the company does and its history, long lists closed', async ({ page }) => {
    await page.goto('/en/corporate/about');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { name: 'Ownership after the 2025 privatisation' })).toBeVisible();
    await expect(main.getByText('Gateway Development Alliance (GDA)').first()).toBeVisible();
    await expect(main.getByRole('heading', { name: 'What Malaysia Airports does' })).toBeVisible();
    await expect(main.getByText(/five international airports, 17 domestic airports and 17 STOLports/)).toBeVisible();
    // Polish 0 (critique 11-0, issue 12): the timeline spells the Chairman's name as published.
    await expect(main.getByRole('heading', { name: 'Tan Sri (Dr) Azmil Khalid becomes Chairman' })).toBeVisible();
    await expect(main.getByRole('heading', { name: /Tan Sri Dr\./ })).toHaveCount(0);
    // The earlier history, the privatisation details, the companies, agreements and awards are closed.
    for (const name of [/^\d+ earlier, 1992 to 2025$/, 'Privatisation details', /^Group companies \(\d+\)$/, /^Operating Agreements \(\d+\)$/, /^Awards \(\d+\)$/]) {
      await expect(disclosure(page, name), String(name)).toHaveCount(1);
      await expect(disclosure(page, name), String(name)).not.toHaveAttribute('open', '');
    }
    await main.getByRole('link', { name: 'Leadership', exact: true }).click();
    await expect(page).toHaveURL(/\/en\/corporate\/leadership$/);
  });

  test('leadership lists the Board and the management team with portraits, sources and keyboard biographies', async ({ page }) => {
    await page.goto('/en/corporate/leadership');
    const main = page.getByRole('main');
    const board = main.getByRole('region', { name: 'Board of Directors' });
    await expect(board.getByRole('article')).toHaveCount(11);
    // The management team is behind the switch: one choice, then 18 cards.
    await expect(main.getByRole('region', { name: 'Management team' })).toBeHidden();
    await main.getByRole('radio', { name: 'Management (18)' }).check();
    await expect(main.getByRole('region', { name: 'Management team' }).getByRole('article')).toHaveCount(18);
    await expect(board).toBeHidden();
    await main.getByRole('radio', { name: 'Board (11)' }).check();
    await expect(board).toBeVisible();

    // One Sources and dates for the page: the official Board and management pages, with their date.
    const sources = main.locator('[data-sources]');
    await expect(sources).toHaveCount(1);
    await expect(sources).toContainText('Retrieved 5 Dec 2026');
    await expect(sources.locator('a[target="_blank"]', { hasText: 'Board of Directors' })).toHaveCount(1);

    // Every portrait has alt text that names the person and the role (both panels: 29).
    const images = main.locator('img');
    const count = await images.count();
    expect(count).toBe(29);
    for (let index = 0; index < count; index += 1) {
      await expect(images.nth(index)).toHaveAttribute('alt', /^Portrait of .+, .+/);
    }
    await expect(board.getByRole('img', { name: 'Portrait of Tan Sri (Dr) Azmil Khalid, Chairman' })).toBeVisible();

    // Polish 0 (critique 11-0, issue 8): the biography opens from the keyboard in a sheet (a modal
    // dialog named by the person), focus moves to its Close button, and Escape gives focus back.
    const chairman = board.getByRole('article', { name: 'Tan Sri (Dr) Azmil Khalid' });
    const toggle = chairman.getByRole('button', { name: /^Biography\s?: Tan Sri \(Dr\) Azmil Khalid/ });
    await expect(toggle).toHaveAttribute('aria-haspopup', 'dialog');
    const panel = page.getByRole('dialog', { name: 'Tan Sri (Dr) Azmil Khalid' });
    await expect(panel).toBeHidden();
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('button', { name: 'Close biography' })).toBeFocused();
    await expect(panel.getByText(/Honorary Doctorate of Science/)).toBeVisible();
    await expect(panel.getByText('Photograph: Malaysia Airports Holdings Berhad', { exact: false })).toBeVisible();
    expect((await panel.boundingBox())!.width).toBeGreaterThanOrEqual(page.viewportSize()!.width < 640 ? page.viewportSize()!.width - 1 : 480);
    await expectNoAxeViolations(page);
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(toggle).toBeFocused();

    // Committees (closed) name a chair, linked to the director's card.
    await disclosure(page, /^Board committees \(\d+\)$/).locator('summary').click();
    const committees = main.getByRole('list', { name: 'Board committees, their chairs and members' });
    await expect(committees.getByRole('listitem').filter({ hasText: 'Board Audit and Risk Committee' }).getByRole('link', { name: 'Effizal Faiz Zulkifly' }).first()).toHaveAttribute('href', '#board-effizal-faiz-zulkifly');
  });

  test('leadership works in Bahasa Malaysia with names unchanged', async ({ page }) => {
    await page.goto('/ms/corporate/leadership');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Kepimpinan' })).toBeVisible();
    const chairman = main.getByRole('article', { name: 'Tan Sri (Dr) Azmil Khalid' });
    await expect(chairman.getByText('Pengerusi', { exact: true }).first()).toBeVisible();
    await expect(chairman.getByRole('img', { name: 'Potret Tan Sri (Dr) Azmil Khalid, Pengerusi' })).toBeVisible();
    await expect(main.locator('[data-sources]')).toContainText('Diperoleh 5 Dis 2026');
    await expectNoAxeViolations(page);
  });

  // Round 12, part 2 (critique 11-1, issue 6): faces in the first screen. At 1440 x 900 the
  // Chairman's and the Managing Director's portraits are whole on the first screen; on a 390 x 844
  // phone at least the top half of the first portrait is, above the bottom bar, and nothing (the
  // header, the sticky local nav) covers the portrait's top.
  test('leadership shows the faces in the first screen at 1440 and on a phone', async ({ page }) => {
    await hideAlertStrip(page);
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.goto('/en/corporate/leadership');
      const board = page.getByRole('main').getByRole('region', { name: 'Board of Directors' });
      const chairman = board.getByRole('img', { name: 'Portrait of Tan Sri (Dr) Azmil Khalid, Chairman' });
      const director = board.getByRole('img', { name: /^Portrait of Dato’ Mohd Izani Ghani, Managing Director/ });
      await expect(chairman).toBeVisible();
      const screenEnd = await page.evaluate(() => {
        const bars = [...document.querySelectorAll('body *')].filter((element) => {
          const box = element.getBoundingClientRect();
          return getComputedStyle(element).position === 'fixed' && box.bottom >= innerHeight - 1 && box.top > innerHeight / 2 && box.width > innerWidth / 2;
        });
        return Math.min(innerHeight, ...bars.map((element) => element.getBoundingClientRect().top));
      });
      const card = (await board.getByRole('article', { name: 'Tan Sri (Dr) Azmil Khalid' }).boundingBox())!;
      const first = (await chairman.boundingBox())!;
      const second = (await director.boundingBox())!;
      expect(first.width, `${width}: the portrait is the card's width`).toBeGreaterThanOrEqual(card.width - 4);
      const covered = await chairman.evaluate((image) => {
        const box = image.getBoundingClientRect();
        return [0.2, 0.5, 0.8].filter((f) => !image.parentElement!.contains(document.elementFromPoint(box.left + box.width * f, box.top + 8)));
      });
      expect(covered, `${width}: points of the portrait's top under another element`).toEqual([]);
      if (width === 1440) {
        expect(first.y + first.height, '1440: the Chairman').toBeLessThanOrEqual(screenEnd);
        expect(second.y + second.height, '1440: the Managing Director').toBeLessThanOrEqual(screenEnd);
      } else {
        expect(first.y + first.height / 2, '390: the top half of the first portrait').toBeLessThanOrEqual(screenEnd);
      }
    }
  });

  test('governance links the published integrity pages and the report library', async ({ page }) => {
    await page.goto('/en/corporate/governance');
    const main = page.getByRole('main');
    await expect(main.getByRole('link', { name: /Whistleblowing programme/ })).toHaveAttribute('href', /corporate-integrity\/whistleblowing-program$/);
    await expect(main.getByRole('link', { name: /Anti-bribery and corruption policy statement/ })).toHaveAttribute('target', '_blank');
    const reports = main.getByRole('list', { name: 'Reports by year' });
    await expect(reports.getByRole('link', { name: /^Annual report 2023, PDF/ })).toHaveAttribute('href', /annual-reports-2023\.pdf$/);
    // The earlier years are one closed list; ownership and the board are one link to About.
    await expect(disclosure(page, 'Earlier reports, 2014 to 2022')).toHaveCount(1);
    await expect(disclosure(page, 'Earlier reports, 2014 to 2022')).not.toHaveAttribute('open', '');
    // V2-03 (BU-6e): one row into About for ownership, the board and the Operating Agreements.
    await expect(main.getByRole('link', { name: 'Ownership, board and Operating Agreements' })).toHaveAttribute('href', '/en/corporate/about#ownership');
    await expect(main.locator('[data-block="governance-links"] a')).toHaveCount(1);
  });

  test('the media centre lists news and statistics, and a story shows its sources', async ({ page }) => {
    await page.goto('/en/corporate/news');
    const main = page.getByRole('main');
    const stats = main.getByRole('list', { name: 'Passenger traffic statistics' }).first();
    await expect(stats.getByRole('listitem')).toHaveCount(3);
    await expect(disclosure(page, /^All \d+ periods$/)).toHaveCount(1);
    await expect(disclosure(page, /^All \d+ periods$/)).not.toHaveAttribute('open', '');
    await main.getByRole('link', { name: /Malaysia Airports leaves Bursa Malaysia$/ }).first().click();
    await expect(page).toHaveURL(/\/en\/corporate\/news\/malaysia-airports-delisted$/);
    const story = page.getByRole('main');
    await expect(story.getByRole('heading', { level: 1, name: 'Malaysia Airports leaves Bursa Malaysia' })).toBeVisible();
    await expect(story.getByRole('link', { name: 'Back to Media centre' })).toHaveAttribute('href', '/en/corporate/news');
    // The media centre may stay in the DOM, hidden, after a client navigation: only the shown disclosure.
    const sources = story.locator('[data-sources]').filter({ visible: true });
    await expect(sources).toHaveCount(1);
    await sources.locator('summary').click();
    await expect(sources.getByRole('link', { name: /Delisting a watershed moment/ })).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('business warns about fake vendors, shows its areas and starts a conversation on the contact page', async ({ page }) => {
    await page.goto('/en/corporate/business');
    const main = page.getByRole('main');
    await expect(main.getByRole('note')).toContainText('Beware of fake vendor registration requests.');
    await expect(main.getByRole('link', { name: /Scam alert on the corporate website/ })).toHaveAttribute('target', '_blank');
    await expect(main.getByRole('heading', { level: 3, name: 'Procurement and tenders' })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Contact Malaysia Airports' })).toHaveAttribute('href', '/en/help/contact');
    // Spec 3.25: no "Not published" rows (the statement of absence offers no action).
    await expect(main.getByText('Not published', { exact: true })).toHaveCount(0);
  });

  test('works in Bahasa Malaysia', async ({ page }) => {
    await page.goto('/ms/corporate');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ms');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Malaysia Airports' })).toBeVisible();
    await expect(main.getByText('Syarikat yang mengendalikan lapangan terbang Malaysia.')).toBeVisible();
    await expect(main.getByRole('navigation', { name: 'Bahagian korporat' })).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('fits a 360 pixel screen without sideways scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    for (const path of ['/en/corporate', '/en/corporate/about', '/en/corporate/leadership', '/en/corporate/news', '/en/corporate/network', '/ms/corporate/business', '/en/privacy']) {
      await page.goto(path);
      await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
      await expectNoHorizontalOverflow(page);
    }
  });
});

test.describe('transparency pages', () => {
  test('about this prototype separates verified from demonstration data', async ({ page }) => {
    await page.goto('/en/about-this-prototype');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'About this prototype' })).toBeVisible();
    const table = main.getByRole('table', { name: 'What is verified and what is simulated' });
    await expect(table.getByRole('row', { name: /Flights, gates, times and statuses/ })).toContainText('Demonstration');
    // Round 12, part 2 (README observation 17): the floor plans carry Malaysia Airports' published
    // places at approximate positions, so the maps row no longer says "Demonstration data".
    const maps = table.getByRole('row', { name: /^Terminal maps/ });
    await expect(maps).toContainText('Published places, approximate positions');
    await expect(maps).not.toContainText('Demonstration');
    // Round 15 (spec 3.29 item 6): "What production would need" holds its lists closed; the integrations open on a tap.
    const integrations = main.locator('details#integrations');
    await expect(integrations).not.toHaveAttribute('open', '');
    await integrations.locator('summary').click();
    await expect(main.getByRole('table', { name: 'Integrations needed for a production service' }).getByRole('rowheader', { name: 'Flight information' })).toBeVisible();
    // Opening the row scrolled a block below the fold into view: let its rise-in finish (a row mid-fade is not a contrast failure).
    await expect(page.locator('[data-reveal="playing"]')).toHaveCount(0);
    await expectNoAxeViolations(page);
  });

  test('privacy lists what is stored and the clear button removes it', async ({ page, isMobile }) => {
    await page.goto('/en/privacy');
    await page.evaluate(() => {
      localStorage.setItem('ma:airport:v1', JSON.stringify({ airport: 'pen' }));
      localStorage.setItem('ma:recent-searches:v1', JSON.stringify(['prayer room']));
    });
    await page.reload();
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible();
    // Round 15 (spec 3.30): the storage keys are developer detail, closed behind "What is stored on this device (10 keys)".
    const stored = main.locator('details#stored-keys');
    await expect(stored.locator('summary')).toHaveText('What is stored on this device (10 keys)');
    await stored.locator('summary').click();
    const keysName = 'Data this site stores in your browser';
    const keys = isMobile ? main.getByRole('list', { name: keysName }) : main.getByRole('table', { name: keysName });
    await expect(keys).toContainText('ma:journey:v1');
    await expect(main.getByRole('list', { name: 'On this device now' }).getByRole('listitem').filter({ hasText: 'ma:recent-searches:v1' })).toBeVisible();
    // Opening the keys scrolled the page; axe's target-size check counts a control under the sticky header
    // as obscured, so check from the top of the page, as it loads.
    await page.evaluate(() => window.scrollTo(0, 0));
    await expectNoAxeViolations(page);

    await expect(async () => {
      await main.getByRole('button', { name: 'Clear all data on this device' }).click();
      await expect(page.getByRole('dialog', { name: 'Clear everything this site stored?' })).toBeVisible({ timeout: 2_000 });
    }).toPass();
    await page.getByRole('dialog').getByRole('button', { name: 'Clear all data' }).click();

    await expect(page.getByRole('main').getByRole('status').filter({ hasText: /Cleared \d+ items? from this device/ })).toBeVisible();
    const left = await page.evaluate(() => [localStorage.getItem('ma:airport:v1'), localStorage.getItem('ma:recent-searches:v1')]);
    expect(left).toEqual([null, null]);
    await expect(page).not.toHaveURL(/cleared=/);
  });

  test('terms put official channels first and pass axe', async ({ page }) => {
    await page.goto('/en/terms');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Terms of use' })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'Official channels prevail' })).toBeVisible();
    await expectNoAxeViolations(page);
  });
});

/**
 * Round 15 verify (V3-06, V3-07, CM-T5; docs/qa/fixes/round15-verify.md): the round-14 corporate facts
 * the cut list keeps (HC-NW3 "Keep (only home)", HC-NW4 "Keep, flatten", HC-GO4 "Move") and the official
 * sustainability link are on a page again, in English and Malay.
 */
test.describe('round 15 verify: corporate facts kept (FX-AC)', () => {
  test('Our airports: the passenger note, the Aerotrain trains and the baggage store', async ({ request }) => {
    for (const [lang, texts] of [
      ['en', ['about 61% of all passengers in Malaysia', 'Innovia APM 300R', 'early bag store with 2,500 positions']],
      ['ms', ['61% daripada semua penumpang di Malaysia', 'Innovia APM 300R', '2,500 kedudukan']],
    ] as const) {
      const text = htmlText(await (await request.get(`/${lang}/corporate/network`)).text());
      for (const fact of texts) expect(text, `${lang}: ${fact}`).toContain(fact);
    }
  });

  test('About: the Board and management sizes, the leadership date, and the registration number with its caveat', async ({ request }) => {
    const en = htmlText(await (await request.get('/en/corporate/about')).text());
    expect(en).toContain('the 11-member Board of Directors and the 18-member management team');
    expect(en).toContain('Leadership as of 5 December 2026');
    expect(en).toContain('487092-W');
    expect(en).toContain('The current 12-digit number was not captured.');
    const ms = htmlText(await (await request.get('/ms/corporate/about')).text());
    expect(ms).toContain('Lembaga Pengarah seramai 11 orang');
    expect(ms).toContain('Nombor 12 digit semasa tidak diperoleh.');
    const leadership = htmlText(await (await request.get('/en/corporate/leadership')).text());
    expect(leadership).toContain('The Managing Director and the 17 executives who run the company day to day.');
  });

  test('Sustainability links Malaysia Airports\' own sustainability pages', async ({ request }) => {
    for (const [lang, label] of [
      ['en', 'Sustainability on the corporate website'],
      ['ms', 'Kelestarian di laman web korporat'],
    ] as const) {
      const html = await (await request.get(`/${lang}/corporate/sustainability`)).text();
      expect(html).toContain('href="https://corporate.malaysiaairports.com.my/en/sustainability/memorable-airport-experiences"');
      expect(htmlText(html)).toContain(label);
    }
  });
});
