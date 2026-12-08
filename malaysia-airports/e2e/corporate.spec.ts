import { expect, test, type Page } from '@playwright/test';
import { hideAlertStrip } from './support/alert-strip';
import { expectNoAxeViolations } from './support/axe';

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

const CORPORATE_PAGES = [
  { path: '/en/corporate/about', h1: 'About Malaysia Airports', nav: 'About' },
  { path: '/en/corporate/leadership', h1: 'Leadership', nav: 'Leadership' },
  { path: '/en/corporate/network', h1: 'Our airports', nav: 'Our airports' },
  { path: '/en/corporate/business', h1: 'Business with Malaysia Airports', nav: 'Business with us' },
  { path: '/en/corporate/sustainability', h1: 'Sustainability', nav: 'Sustainability' },
  { path: '/en/corporate/careers', h1: 'Careers', nav: 'Careers' },
  { path: '/en/corporate/news', h1: 'Media centre', nav: 'Media centre' },
  { path: '/en/corporate/governance', h1: 'Governance', nav: 'Governance' },
  { path: '/en/corporate/contact', h1: 'Contact Malaysia Airports', nav: 'Contact' },
];

test.describe.configure({ timeout: 180_000 });

test.describe('corporate', () => {
  test('home shows the company in numbers with sources and links to every section', async ({ page }) => {
    await page.goto('/en/corporate');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: /The company that runs Malaysia.s airports/ })).toBeVisible();
    await expect(page).toHaveTitle(/Corporate/);

    const nav = main.getByRole('navigation', { name: 'Corporate sections' });
    await expect(nav.getByRole('link', { name: 'Passenger site' })).toBeVisible();

    await expect(main.getByRole('heading', { name: 'The network in 2025' })).toBeVisible();
    await expect(main.getByText('104.4 million').first()).toBeVisible();
    await expect(main.getByText(/\d+ sources?/).first()).toBeVisible();

    const index = main.getByRole('region', { name: 'Explore the company' });
    for (const name of ['About', 'Leadership', 'Our airports', 'Business with us', 'Sustainability', 'Careers', 'Media centre', 'Governance', 'Contact']) {
      await expect(index.getByRole('link', { name, exact: true })).toBeVisible();
    }
    await expectNoAxeViolations(page);
  });

  test('every corporate page has one h1, marks itself in the section navigation and passes axe', async ({ page }) => {
    for (const item of CORPORATE_PAGES) {
      await page.goto(item.path);
      const main = page.getByRole('main');
      await expect(main.getByRole('heading', { level: 1 })).toHaveCount(1);
      await expect(main.getByRole('heading', { level: 1, name: item.h1 })).toBeVisible();
      const nav = main.getByRole('navigation', { name: 'Corporate sections' });
      await expect(nav.locator('a[aria-current="page"]').first()).toHaveText(new RegExp(item.nav));
      await expectNoAxeViolations(page);
    }
  });

  test('the section navigation moves between pages and back to the passenger site', async ({ page, isMobile }) => {
    await page.goto('/en/corporate');
    const nav = page.getByRole('main').getByRole('navigation', { name: 'Corporate sections' });
    if (isMobile) await nav.getByText('Sections').click();
    await nav.getByRole('link', { name: 'Sustainability' }).click();
    await expect(page).toHaveURL(/\/en\/corporate\/sustainability$/);
    await expect(page.getByRole('main').getByRole('heading', { level: 1, name: 'Sustainability' })).toBeVisible();
    await expect(page.getByRole('table', { name: 'Airport Carbon Accreditation by airport' })).toBeVisible();

    await page.getByRole('main').getByRole('navigation', { name: 'Corporate sections' }).getByRole('link', { name: 'Passenger site' }).click();
    await expect(page).toHaveURL(/\/en$/);
  });

  // Round 11 (client request 1): the Board is now published here (it was "not published"), so
  // about shows the Chairman and the Managing Director and leads to the leadership page.
  test('about states leadership with a date, ownership after privatisation and what the company does', async ({ page }) => {
    await page.goto('/en/corporate/about');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { name: 'Ownership after the 2025 privatisation' })).toBeVisible();
    await expect(main.getByText('Gateway Development Alliance (GDA)').first()).toBeVisible();
    await expect(main.getByRole('heading', { name: 'What Malaysia Airports does' })).toBeVisible();
    await expect(main.getByText(/five international airports, 17 domestic airports and 17 STOLports/)).toBeVisible();
    await expect(main.getByText(/Leadership as of 5 December 2026/)).toBeVisible();
    // Polish 0 (critique 11-0, issue 12): About's timeline now spells the Chairman's name as published
    // too ("Tan Sri (Dr) Azmil Khalid becomes Chairman"), so the card's heading is matched exactly.
    await expect(main.getByRole('heading', { name: 'Tan Sri (Dr) Azmil Khalid', exact: true })).toBeVisible();
    await expect(main.getByRole('heading', { name: 'Tan Sri (Dr) Azmil Khalid becomes Chairman' })).toBeVisible();
    // Our own words use the published form; the other stays only inside a quoted source headline.
    await expect(main.getByRole('heading', { name: /Tan Sri Dr\./ })).toHaveCount(0);
    await expect(main.getByRole('heading', { name: 'Dato’ Mohd Izani Ghani', exact: true })).toBeVisible();
    await main.getByRole('link', { name: 'Meet the Board and the management team' }).click();
    await expect(page).toHaveURL(/\/en\/corporate\/leadership$/);
  });

  test('leadership lists the Board and the management team with portraits, sources and keyboard biographies', async ({ page }) => {
    await page.goto('/en/corporate/leadership');
    const main = page.getByRole('main');
    const board = main.getByRole('region', { name: 'Board of Directors' });
    const management = main.getByRole('region', { name: 'Management team' });
    await expect(board.getByRole('article')).toHaveCount(11);
    await expect(management.getByRole('article')).toHaveCount(18);
    await expect(board.getByText(/Source: Malaysia Airports corporate website, Board of Directors page, retrieved 5 December 2026\./)).toBeVisible();
    await expect(management.getByText(/retrieved 5 December 2026\. The list may have changed since/)).toBeVisible();
    await expect(board.getByRole('link', { name: /Board of Directors on the official site/ })).toHaveAttribute('target', '_blank');

    // Every portrait has alt text that names the person and the role.
    const images = main.locator('img');
    const count = await images.count();
    expect(count).toBe(29);
    for (let index = 0; index < count; index += 1) {
      await expect(images.nth(index)).toHaveAttribute('alt', /^Portrait of .+, .+/);
    }
    await expect(board.getByRole('img', { name: 'Portrait of Tan Sri (Dr) Azmil Khalid, Chairman' })).toBeVisible();

    // Polish 0 (critique 11-0, issue 8): the Chairman's biography opens from the keyboard in a sheet
    // (a modal dialog named by the person), focus moves to its Close button, and Escape closes it
    // and gives focus back to the button (was: an inline panel, focus staying on the button).
    const chairman = board.getByRole('article', { name: 'Tan Sri (Dr) Azmil Khalid' });
    const toggle = chairman.getByRole('button', { name: /^Read biography\s?: Tan Sri \(Dr\) Azmil Khalid/ });
    await expect(toggle).toHaveAttribute('aria-haspopup', 'dialog');
    const panel = page.getByRole('dialog', { name: 'Tan Sri (Dr) Azmil Khalid' });
    await expect(panel).toBeHidden();
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('button', { name: 'Close biography' })).toBeFocused();
    await expect(panel.getByText(/Honorary Doctorate of Science/)).toBeVisible();
    await expect(panel.getByText('Photograph: Malaysia Airports Holdings Berhad', { exact: false })).toBeVisible();
    // A sheet at a reading width, not inside the card: at least 30 rem wide on a desktop.
    expect((await panel.boundingBox())!.width).toBeGreaterThanOrEqual(page.viewportSize()!.width < 640 ? page.viewportSize()!.width - 1 : 480);
    await expectNoAxeViolations(page);
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(toggle).toBeFocused();

    // Committees name a chair, linked to the director's card.
    const committees = main.getByRole('region', { name: 'Board committees' });
    await expect(committees.getByRole('listitem').filter({ hasText: 'Board Audit and Risk Committee' }).getByRole('link', { name: 'Effizal Faiz Zulkifly' }).first()).toHaveAttribute('href', '#board-effizal-faiz-zulkifly');
  });

  test('leadership works in Bahasa Malaysia with names unchanged', async ({ page }) => {
    await page.goto('/ms/corporate/leadership');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: 'Kepimpinan' })).toBeVisible();
    const chairman = main.getByRole('article', { name: 'Tan Sri (Dr) Azmil Khalid' });
    // Polish 0: the title is also in the (closed) biography sheet: the card's own line comes first.
    await expect(chairman.getByText('Pengerusi', { exact: true }).first()).toBeVisible();
    await expect(chairman.getByRole('img', { name: 'Potret Tan Sri (Dr) Azmil Khalid, Pengerusi' })).toBeVisible();
    await expect(main.getByText(/diambil pada 5 Disember 2026/).first()).toBeVisible();
    await expectNoAxeViolations(page);
  });

  // Round 12, part 2 (critique 11-1, issue 6): faces in the first screen. The cards are the portrait
  // the card's full width; the source stays as a note under the heading. At 1440 x 900 the
  // Chairman's and the Managing Director's portraits are whole on the first screen; on a 390 x 844
  // phone at least the top half of the first portrait is, above the bottom bar.
  test('leadership shows the faces in the first screen at 1440 and on a phone', async ({ page }) => {
    // Round 14 (spec 3.3, A-T3): the first screen without an alert; the demonstration strip is
    // hidden before first paint (`e2e/support/alert-strip.ts`), not budgeted.
    await hideAlertStrip(page);
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.goto('/en/corporate/leadership');
      const board = page.getByRole('main').getByRole('region', { name: 'Board of Directors' });
      await expect(board.getByText(/Source: Malaysia Airports corporate website, Board of Directors page/)).toBeVisible();
      const chairman = board.getByRole('img', { name: 'Portrait of Tan Sri (Dr) Azmil Khalid, Chairman' });
      const director = board.getByRole('img', { name: /^Portrait of Dato’ Mohd Izani Ghani, Managing Director/ });
      await expect(chairman).toBeVisible();
      // The first screen ends at the window's foot, or at a bar fixed over it (the phone's bottom bar).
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
      // Round 12 verification: on a phone the content is tucked 16 px into the header's padding; the
      // Board heading must paint above the header, not have its top half hidden under it. Checked once its
      // entrance (`reveal-rise`, a transform, which lifts it above the header while it runs) has finished.
      const covered = await board.getByRole('heading', { name: 'Board of Directors' }).evaluate(async (heading) => {
        const entrances = document.getAnimations().filter((animation) => {
          const effect = animation.effect;
          return animation.timeline instanceof DocumentTimeline && effect instanceof KeyframeEffect && !!effect.target?.contains(heading) && effect.getTiming().iterations !== Infinity;
        });
        await Promise.all(entrances.map((animation) => animation.finished.catch(() => undefined)));
        const box = heading.getBoundingClientRect();
        return [0.2, 0.5, 0.8].filter((f) => !heading.contains(document.elementFromPoint(box.left + 8, box.top + box.height * f)));
      });
      expect(covered, `${width}: points of the Board heading under another element`).toEqual([]);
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
    await expect(main.getByRole('link', { name: 'Leadership and committees' })).toHaveAttribute('href', '/en/corporate/leadership');
  });

  test('the media centre lists statistics and news, and a story shows its sources', async ({ page, isMobile }) => {
    await page.goto('/en/corporate/news');
    const main = page.getByRole('main');
    // A table on wide screens, a stacked list on phones.
    const stats = isMobile ? main.getByRole('list', { name: 'Passenger traffic statistics' }) : main.getByRole('table', { name: 'Passenger traffic statistics' });
    await expect(stats).toContainText('104.4 million');
    await main.getByRole('link', { name: 'Malaysia Airports leaves Bursa Malaysia', exact: true }).click();
    await expect(page).toHaveURL(/\/en\/corporate\/news\/malaysia-airports-delisted$/);
    const story = page.getByRole('main');
    await expect(story.getByRole('heading', { level: 1, name: 'Malaysia Airports leaves Bursa Malaysia' })).toBeVisible();
    await expect(story.getByRole('complementary', { name: 'Sources' }).getByRole('link', { name: /Delisting a watershed moment/ })).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('business says plainly where no channel is published', async ({ page }) => {
    await page.goto('/en/corporate/business');
    const main = page.getByRole('main');
    const procurement = main.getByRole('article', { name: 'Procurement and tenders' });
    await expect(procurement.getByText('Not published')).toBeVisible();
    await expect(main.getByRole('link', { name: /Scam alert on the corporate website/ })).toBeVisible();
  });

  test('works in Bahasa Malaysia', async ({ page }) => {
    await page.goto('/ms/corporate');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ms');
    await expect(page.getByRole('main').getByRole('heading', { level: 1, name: 'Syarikat yang mengendalikan lapangan terbang Malaysia' })).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('fits a 360 pixel screen without sideways scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    for (const path of ['/en/corporate', '/en/corporate/about', '/en/corporate/leadership', '/en/corporate/news', '/en/privacy']) {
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
    await expect(main.getByRole('table', { name: 'Integrations needed for a production service' }).getByRole('rowheader', { name: 'Flight information' })).toBeVisible();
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
    const keysName = 'Data this site stores in your browser';
    const keys = isMobile ? main.getByRole('list', { name: keysName }) : main.getByRole('table', { name: keysName });
    await expect(keys).toContainText('ma:journey:v1');
    await expect(main.getByRole('list', { name: 'On this device now' }).getByRole('listitem').filter({ hasText: 'ma:recent-searches:v1' })).toBeVisible();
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
