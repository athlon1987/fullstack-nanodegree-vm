import { expect, test, type APIRequestContext, type Browser, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  clientIp,
  contextOptions,
  fetchHtml,
  htmlIds,
  pageIndex,
  prepareContext,
  readFactsFixture,
  readUrlFixture,
  recordOnPage,
  type Lang,
  type PageIndex,
  type UrlFixture,
  type Width,
} from './support/round15';

/**
 * Round 15 completeness (docs/design/round15-spec.md 8.4, written in step S0.1): the calmer site is
 * still complete. CM-T1 is a unit test (S0.2, src/lib/nav); the rest are here.
 *
 *   CM-T2  a visitor's crawl from /en and /ms (visible links, plus one opened menu, sheet, panel,
 *          <details> or in-page reveal per tap; the footer counts on desktop only) reaches every
 *          sitemap page within BU-3: 4 taps on a phone, 3 clicks on desktop
 *   CM-T3  every URL of e2e/fixtures/round14-urls.txt (the round-14 build's whole route list, both
 *          locales, with the status each answered) answers 200, or one 307/308 hop to a 200, or the
 *          designed 404 where it was a 404 then; nothing newly 404s; no redirect chain
 *   CM-T4  the 4 new redirects: 308 with the exact Location (the fragment of /corporate/contact
 *          included), both locales, the target in view on landing
 *   CM-T5  canary facts: for the section-4 rows that name a new home, a snippet of the block is in
 *          that page's server HTML (closed disclosures included)
 *   CM-T6  every guide, kept help topic, corporate page and news article is linked from a menu, the
 *          footer or its index page, and is in the search index
 *   CM-T7  anchors: every redirect Location with a fragment, every fragment in the search index and the
 *          concierge's knowledge, every FAQ link on the help pages and every anchor of spec 2.10 answers
 *          200 (after at most one redirect) and its id is in the HTML
 *   CM-T8  every fact record of e2e/fixtures/round14-facts.json that a page showed at HEAD 93494fd
 *          is still in the server HTML of some page, by its words (or by its id where that is how
 *          HEAD showed it)
 *
 * Expected to pass from integration (I1 to I4): CM-T2 (the menus, Menu sheet, Sections panel and
 * footer of A1 to A3 and B1), CM-T4 (S0.4's redirects and C1's anchor), CM-T5 for the rows whose
 * new home is built by a stream, CM-T7 for the anchors spec 2.10 adds (between-the-terminals, labels,
 * gaps, gaps-{code}, notices-{code}, corporate-office, meeting-point). CM-T3, CM-T6 and CM-T8 pass on
 * the round-14 build and must keep passing at every step.
 *
 * Runs once, in the desktop project (HTTP checks; CM-T2 opens its own 390 and 1440 contexts).
 */

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'runs once (HTTP checks and its own contexts)');
});

/* ---- Helpers --------------------------------------------------------------------------------- */

async function pool<T>(items: readonly T[], size: number, work: (item: T) => Promise<void>): Promise<void> {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) await work(items[next++]);
  }));
}

/** A Location header as a site path (`/en/kul/parking?t=T1#x`), or the absolute URL when external. */
function sitePath(location: string, base: string): string {
  const url = new URL(location, base);
  return url.origin === new URL(base).origin ? url.pathname + url.search + url.hash : url.href;
}

async function status(request: APIRequestContext, url: string): Promise<{ status: number; location: string | null }> {
  const response = await request.get(url, { maxRedirects: 0, failOnStatusCode: false, headers: { 'x-e2e-client-ip': clientIp() }, timeout: 60_000 });
  await response.body().catch(() => undefined);
  return { status: response.status(), location: response.headers()['location'] ?? null };
}

const isRedirect = (code: number) => code === 301 || code === 302 || code === 303 || code === 307 || code === 308;

/** The page a URL ends on after at most one redirect, with its HTML; `null` when it chains or fails. */
async function landing(request: APIRequestContext, url: string, base: string): Promise<{ path: string; html: string; hops: number; status: number } | null> {
  const first = await fetchHtml(request, url);
  if (first.status === 200) return { path: url, html: first.html, hops: 0, status: 200 };
  if (!isRedirect(first.status) || !first.location) return { path: url, html: '', hops: 0, status: first.status };
  const target = sitePath(first.location, base).split('#')[0];
  const second = await fetchHtml(request, target);
  return { path: target, html: second.html, hops: 1, status: second.status };
}

/* ---- CM-T3: every URL that answered at HEAD still answers ------------------------------------- */

const URLS = readUrlFixture();
const URL_GROUPS = [...new Set(URLS.map((row) => row.group))];

test.describe('CM-T3 every round-14 URL still answers', () => {
  test.describe.configure({ timeout: 600_000 });
  for (const group of URL_GROUPS) {
    test(`${group}`, async ({ request }, testInfo) => {
      const base = String(testInfo.project.use.baseURL);
      const rows = URLS.filter((row) => row.group === group);
      const targets = new Map<string, Promise<{ status: number; location: string | null }>>();
      const problems: string[] = [];
      await pool(rows, 8, async (row: UrlFixture) => {
        const now = await status(request, row.url);
        const was = `HEAD ${row.status}${row.location ? ` → ${row.location}` : ''}`;
        if (row.status === 404) {
          if (now.status !== 404 && now.status !== 200) problems.push(`${row.url}: ${was}, now ${now.status}`);
          return;
        }
        if (row.status !== 200 && !isRedirect(row.status)) {
          // 400 and 405 answers of the APIs and feeds without their parameters stay what they were.
          if (now.status !== row.status) problems.push(`${row.url}: ${was}, now ${now.status}`);
          return;
        }
        if (now.status === 200) return;
        if (isRedirect(now.status) && now.location) {
          const target = sitePath(now.location, base);
          if (/^https?:/.test(target)) return;
          const key = target.split('#')[0];
          if (!targets.has(key)) targets.set(key, status(request, key));
          const end = await targets.get(key)!;
          if (end.status !== 200) problems.push(`${row.url}: ${was}, now ${now.status} → ${target} which answers ${end.status}${isRedirect(end.status) ? ' (a redirect chain)' : ''}`);
          return;
        }
        problems.push(`${row.url}: ${was}, now ${now.status}${now.status === 404 ? ' (newly 404)' : ''}`);
      });
      expect(problems, `CM-T3: ${group}`).toEqual([]);
    });
  }
});

/* ---- CM-T4: the four new redirects ---------------------------------------------------------- */

/** Spec 2.10: the four new permanent redirects (S0.4), both locales. */
const NEW_REDIRECTS: readonly [string, string][] = [
  ['/help/about-this-site', '/about-this-prototype'],
  ['/help/privacy', '/privacy'],
  ['/help/accessibility', '/accessibility'],
  ['/corporate/contact', '/help/contact#corporate-office'],
];

test.describe('CM-T4 the four new redirects (expected to pass from S0.4 and C1)', () => {
  for (const lang of ['en', 'ms'] as const) {
    for (const [from, to] of NEW_REDIRECTS) {
      test(`/${lang}${from} → /${lang}${to}`, async ({ request, page }, testInfo) => {
        const base = String(testInfo.project.use.baseURL);
        const answer = await status(request, `/${lang}${from}`);
        expect(answer.status, '308 Permanent Redirect').toBe(308);
        expect(answer.location && sitePath(answer.location, base), 'the exact Location, fragment included').toBe(`/${lang}${to}`);
        await page.goto(`/${lang}${from}`);
        await expect(page).toHaveURL(new RegExp(`/${lang}${to.split('#')[0].replace(/\//g, '\\/')}(#.*)?$`));
        const hash = to.split('#')[1];
        if (hash) await expect(page.locator(`[id="${hash}"]`), `#${hash} in view on landing`).toBeInViewport();
      });
    }
  }
});

/* ---- CM-T5: canary facts at their new homes -------------------------------------------------- */

/**
 * Section 4 rows whose "Now lives at" names a destination: a snippet of the block (English) that must
 * be in the destination's server HTML. The snippets are the round-14 content's own words (or, where
 * the spec gives the new wording, the spec's). Rows whose destination is a removed block's absence,
 * a menu or the footer are checked by NV-T4 and NV-T7 instead.
 */
const CANARIES: readonly { row: string; url: string; text: string }[] = [
  // Shell and footer (4.1)
  { row: 'SH-S3 Display settings', url: '/en/accessibility', text: 'Display settings' },
  { row: 'SH-F2 Malaysia Airports website', url: '/en', text: 'Malaysia Airports website' },
  { row: 'SH-F6 group line', url: '/en', text: '+60 3 8777 0000' },
  // Home (4.2)
  { row: 'SH-H2c terminal guidance', url: '/en/help/terminals', text: 'two terminals' },
  { row: 'SH-H2c Transport: between the terminals', url: '/en/kul/transport', text: 'Changing terminals means leaving the secure area' },
  { row: 'SH-H4 statistics', url: '/en/corporate/network', text: '104.4 million' },
  { row: 'SH-H5 legend', url: '/en/about-this-prototype', text: 'What the labels mean' },
  // National pages and utility pages (4.3)
  { row: 'SH-N4 why some airports are coming soon', url: '/en/about-this-prototype', text: 'What production would need' },
  { row: 'SH-CN legend', url: '/en/about-this-prototype', text: 'What the labels mean' },
  { row: 'SH-JO my needs (moved in)', url: '/en/journey', text: 'My needs' },
  // Airport hubs (4.4)
  { row: 'AP-KH10 Fast Track', url: '/en/kul/facilities', text: 'Fast Track' },
  { row: 'AP-KH12 official contacts: live chat', url: '/en/help/contact', text: 'Live chat with Malaysia Airports' },
  { row: 'AP-KH12 official contacts: KLIA Terminal 1 line', url: '/en/help/contact', text: '+60 3 8777 7000' },
  // Airport sections (4.5)
  { row: 'AP-FA6 toilets', url: '/en/kul/facilities', text: 'ask at an information counter' },
  { row: 'AP-TR6 car rental at KLIA', url: '/en/about-this-prototype', text: 'car rental' },
  { row: 'AP-TR7 between the terminals', url: '/en/kul/transport', text: 'Changing terminals means leaving the secure area' },
  { row: 'AP-PK4 what our sources say', url: '/en/kul/parking', text: 'What our sources say' },
  { row: 'AP-SD5 source coverage', url: '/en/about-this-prototype', text: 'Filters can only work with what is published' },
  { row: 'AP-LO7 KLIA Global Lounge', url: '/en/kul/lounges', text: 'KLIA Global Lounge' },
  { row: 'AP-LO7 Travel Club Lounge & Bar', url: '/en/kul/lounges', text: 'Travel Club Lounge & Bar' },
  { row: 'AP-LO7 Malaysia Healthcare Concierge & Lounge', url: '/en/kul/lounges', text: 'Malaysia Healthcare Concierge & Lounge' },
  { row: 'AP-LO8 rest airside or landside', url: '/en/kul/transit', text: 'Rest airside or landside' },
  { row: 'AP-PN lounges explainer', url: '/en/kul/transit', text: 'Rest airside or landside' },
  { row: 'AP-CS4 what this page will show', url: '/en/about-this-prototype', text: 'What production would need' },
  // Help, guides and notices (4.6)
  { row: 'HC-HC2 the second number', url: '/en/help/contact', text: '+60 3 8777 7000' },
  { row: 'HC-HC6 About this site questions', url: '/en/about-this-prototype', text: 'Is this the official Malaysia Airports website?' },
  { row: 'HC-HC6 Privacy questions', url: '/en/privacy', text: 'What does this prototype do with my data?' },
  { row: 'HC-HC6 Accessibility questions', url: '/en/accessibility', text: 'Is there support for passengers with hidden disabilities at KLIA?' },
  { row: 'HC-HC8 if it is not resolved', url: '/en/help/feedback', text: 'not resolved' },
  { row: 'HC-D5 parking notes (KLIA)', url: '/en/kul/parking', text: 'Use the Long Term Car Park' },
  { row: 'HC-S3 liquids', url: '/en/guides/security', text: '100 ml' },
  { row: 'HC-G1 / ACC Butterfly Effect stays in the guide', url: '/en/guides/neurodivergent', text: 'Butterfly Effect' },
  // Corporate (4.7)
  { row: 'HC-CO3 vision', url: '/en/corporate/about', text: 'A Global Airport Group That Champions Connectivity and Sustainability' },
  { row: 'HC-CO2 in numbers: all figures on Our airports', url: '/en/corporate/network', text: '63.3 million' },
  { row: 'HC "How busy": group figure', url: '/en/corporate/network', text: '153.3 million' },
  { row: 'HC "How busy": Istanbul figure', url: '/en/corporate/network', text: '48 million' },
  { row: 'HC-BU2 fake vendor warning', url: '/en/corporate/business', text: 'fake vendor' },
  { row: 'HC-CA4 graduate programmes', url: '/en/corporate/careers', text: 'Programmes are listed on the portal' },
  { row: 'HC-CC3 corporate office address', url: '/en/help/contact', text: 'Persiaran Korporat KLIA' },
  { row: 'HC-CC4 investors line', url: '/en/help/contact', text: 'privately held' },
  { row: 'HC-GO4 company registration number', url: '/en/corporate/about', text: '487092-W' },
  // About, accessibility, credits, privacy (4.8)
  { row: 'AC targets to the statement', url: '/en/accessibility/statement', text: 'WCAG 2.2 level AA on every page' },
  { row: 'AC accessibility targets (performance)', url: '/en/accessibility/statement', text: 'Accessibility and performance targets' },
  { row: 'AC Calm rooms row', url: '/en/accessibility', text: 'Calm rooms' },
  { row: 'AC My needs line', url: '/en/accessibility', text: 'My needs' },
  { row: 'AC statement row', url: '/en/accessibility', text: 'Accessibility statement' },
  { row: 'AP gaps list', url: '/en/about-this-prototype', text: 'What we have not checked' },
  // Round 15 verify (V3-12): every Move or Merge row of section 4 has a canary (the meta-test below).
  { row: 'SH-H1 one field', url: '/en', text: 'Flight number, city or airline' },
  { row: 'SH-H1 credit line', url: '/en', text: 'Photo credits for this page' },
  { row: 'SH-A5 search under the h1', url: '/en/airports', text: 'Search by city, airport or code' },
  { row: 'SH-OF one list', url: '/en/offline', text: 'Works without a connection' },
  { row: 'AP-C9 gap link in Sources', url: '/en/kul/transport', text: 'What we have not checked at KLIA' },
  { row: 'AP-KH4 figures in Good to know', url: '/en/kul', text: 'Good to know at KLIA' },
  { row: 'AP-KH7 hub grid', url: '/en/kul', text: 'Good to know at KLIA' },
  { row: 'AP-MP8 not on the plan', url: '/en/kul/map', text: 'Not on the plan' },
  { row: 'AP-FA3 the first rows of the one list', url: '/en/kul/facilities', text: 'Prayer room (surau)' },
  { row: 'AP-FA5 every category present', url: '/en/kul/facilities', text: 'KLIA Jungle Boardwalk' },
  { row: 'AP-FA8 sources gap link', url: '/en/kul/facilities', text: 'What we have not checked at KLIA' },
  { row: 'AP-TR9 sources gap link', url: '/en/kul/transport', text: 'What we have not checked at KLIA' },
  { row: 'AP-PK5 space now', url: '/en/kul/parking', text: 'Space now' },
  { row: 'AP-PK7 sources gap link', url: '/en/kul/parking', text: 'What we have not checked at KLIA' },
  { row: 'AP-LO9 sources gap link', url: '/en/kul/lounges', text: 'What we have not checked at KLIA' },
  { row: 'HC-HC3 search under the h1', url: '/en/help', text: 'Search help' },
  { row: 'HC-HC10 official link in its topic', url: '/en/help/lost-property', text: 'Lost & Found (Malaysia Airports)' },
  { row: 'HC-T2 who handles it', url: '/en/help/flights', text: 'Who handles it: Your airline' },
  { row: 'HC-C4 into the channels', url: '/en/help/contact', text: 'Live chat with Malaysia Airports' },
  { row: 'HC-CO5 sections as tiles', url: '/en/corporate', text: 'Business with us' },
  { row: 'HC-CC1 corporate contact', url: '/en/help/contact', text: 'Corporate office' },
  { row: 'HC-ME2 statistics after the news', url: '/en/corporate/news', text: 'periods' },
  { row: 'HC-AP8 statement', url: '/en/accessibility/statement', text: 'Web Content Accessibility Guidelines (WCAG) 2.2' },
  { row: 'HC-AC7 statement route', url: '/en/accessibility/statement', text: 'How keyboard focus behaves' },
  { row: 'HC-PR7 privacy notice', url: '/en/about-this-prototype', text: 'own privacy notice' },
  { row: 'HC design system', url: '/en/about-this-prototype', text: 'Design system' },
  { row: 'HC help topic About this site', url: '/en/about-this-prototype', text: 'Is this the official Malaysia Airports website?' },
  { row: 'HC help topic Privacy', url: '/en/privacy', text: 'What does this prototype do with my data?' },
  { row: 'HC help topic Assistance', url: '/en/accessibility', text: 'wheelchair requests at least 48 hours' },
  { row: 'V3-06 HC-NW3 passenger note', url: '/en/corporate/network', text: 'about 61% of all passengers in Malaysia' },
  { row: 'V3-06 HC-NW4 Aerotrain', url: '/en/corporate/network', text: 'Innovia APM 300R' },
  { row: 'V3-06 HC-NW4 baggage system', url: '/en/corporate/network', text: 'early bag store with 2,500 positions' },
  { row: 'V3-06 HC-GO4 registration caveat', url: '/en/corporate/about', text: 'The current 12-digit number was not captured.' },
  { row: 'V3-07 HC-SU sustainability official link', url: '/en/corporate/sustainability', text: 'Sustainability on the corporate website' },
  { row: 'V3-07 shops official services directory (round 14 "At a glance")', url: '/en/kul/shop-dine', text: 'KLIA Terminal 1: services directory' },
];

/**
 * Round 15 verify (V3-12): the Move and Merge rows of section 4 whose destination is navigation, not a
 * page's text (the local nav, the footer breadcrumb, the map's viewer bar). Their own acceptance tests
 * check them (round15-airport LN-T1 to LN-T4, round15-shell's footer breadcrumb, map.spec's viewer).
 */
const NAVIGATION_ROWS: Readonly<Record<string, string>> = {
  'SH-S12': 'footer breadcrumb: round15-shell.spec.ts "footer breadcrumb"',
  'AP-C4': 'the local nav: round15-airport.spec.ts LN-T1 to LN-T4',
  'AP-FB1': 'the local nav: round15-airport.spec.ts',
  'AP-MP1': 'the local nav: round15-airport.spec.ts',
  'AP-MP6': 'the map viewer bar: map.spec.ts',
  'AP-CS1': 'the local nav: round15-airport.spec.ts',
};

test.describe('CM-T5 coverage (V3-12)', () => {
  test('every Move or Merge row of spec section 4 has a canary, or is navigation checked by its own test', async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'reads the spec, once');
    const spec = readFileSync(join(__dirname, '..', 'docs', 'design', 'round15-spec.md'), 'utf8').split('\n');
    const start = spec.findIndex((line) => line.startsWith('## 4. Cut and move'));
    const end = spec.findIndex((line) => line.startsWith('## 5. Honesty'));
    const rows: string[] = [];
    for (const line of spec.slice(start, end)) {
      if (!line.startsWith('| ') || line.startsWith('| Block') || line.startsWith('|---')) continue;
      const cells = line.slice(1).split('|').map((cell) => cell.trim());
      if (cells.length < 3 || !/\b(Move|Merge)\b/.test(cells[1])) continue;
      const id = /^([A-Z]{2}-[A-Za-z0-9-]+)/.exec(cells[0])?.[1] ?? cells[0].slice(0, 30);
      rows.push(id);
    }
    expect(rows.length, 'Move and Merge rows in section 4').toBeGreaterThanOrEqual(50);
    const covered = (id: string) => CANARIES.some((canary) => canary.row.startsWith(id) || canary.row.includes(` ${id} `) || canary.row.startsWith(`V3-06 ${id}`) || (id.startsWith('Help topic') && canary.row.startsWith('HC help topic')) || (id.startsWith('HC design system') && canary.row === 'HC design system'));
    const uncovered = [...new Set(rows)].filter((id) => !covered(id) && !NAVIGATION_ROWS[id]);
    expect(uncovered, 'Move or Merge rows without a canary').toEqual([]);
  });
});

test.describe('CM-T5 canary facts at their new homes', () => {
  test.describe.configure({ timeout: 180_000 });
  test('every canary is in its destination’s server HTML (closed disclosures included)', async ({ request }, testInfo) => {
    const base = String(testInfo.project.use.baseURL);
    const pages = new Map<string, Promise<string>>();
    const text = (url: string) => {
      if (!pages.has(url)) pages.set(url, landing(request, url, base).then((end) => (end && end.status === 200 ? pageIndex(end.html).text : '')));
      return pages.get(url)!;
    };
    const missing: string[] = [];
    for (const canary of CANARIES) {
      const body = await text(canary.url);
      if (!body) missing.push(`${canary.row}: ${canary.url} does not answer 200`);
      else if (!body.includes(canary.text.toLowerCase())) missing.push(`${canary.row}: "${canary.text}" not on ${canary.url}`);
    }
    expect(missing, `CM-T5: ${missing.length} of ${CANARIES.length} canaries missing`).toEqual([]);
  });
});

/* ---- CM-T6: every guide, topic, corporate page and news article is reachable and searchable ----- */

const GUIDES = URLS.filter((row) => /^\/en\/guides\/[^/]+$/.test(row.url) && row.status === 200).map((row) => row.url);
const NEWS = URLS.filter((row) => /^\/en\/corporate\/news\/[^/]+$/.test(row.url) && row.status === 200).map((row) => row.url);
/** Spec 3.15: the 8 help topics kept (about-this-site, privacy and accessibility redirect). */
const HELP_TOPICS = ['flights', 'baggage', 'lost-property', 'terminals', 'parking-transport', 'feedback', 'scams', 'contact'].map((slug) => `/en/help/${slug}`);
const CORPORATE = ['', '/about', '/leadership', '/network', '/business', '/sustainability', '/careers', '/news', '/governance'].map((path) => `/en/corporate${path}`);

test.describe('CM-T6 every guide, help topic, corporate page and news article is linked and searchable', () => {
  test('linked from a menu, the footer or its index page, and in the search index', async ({ request }) => {
    expect(GUIDES.length, '11 guides at HEAD').toBe(11);
    expect(NEWS.length, '14 news articles at HEAD').toBe(14);
    const hrefs = async (url: string) => {
      const { html } = await fetchHtml(request, url);
      return new Set([...html.matchAll(/\shref="([^"#?]+)/g)].map((match) => match[1].replace(/\/$/, '')));
    };
    // The menus and the footer are in every page's server HTML (NV-T2): the home's carries them.
    const [home, guides, help, corporate, news] = await Promise.all(['/en', '/en/guides', '/en/help', '/en/corporate', '/en/corporate/news'].map(hrefs));
    const index = await (await request.get('/en/search/index.json', { headers: { 'x-e2e-client-ip': clientIp() } })).json();
    const searchable = new Set<string>(JSON.stringify(index).match(/"\/[^"#?]*/g)?.map((value: string) => `/en${value.slice(1)}`.replace(/\/$/, '')) ?? []);
    const problems: string[] = [];
    const check = (url: string, indexPage: Set<string>, label: string) => {
      if (!home.has(url) && !indexPage.has(url)) problems.push(`${url}: not linked from the menus, the footer or ${label}`);
      if (!searchable.has(url)) problems.push(`${url}: not in /en/search/index.json`);
    };
    for (const url of GUIDES) check(url, guides, '/en/guides');
    for (const url of HELP_TOPICS) check(url, help, '/en/help');
    for (const url of CORPORATE) check(url, corporate, '/en/corporate');
    for (const url of NEWS) check(url, news, '/en/corporate/news');
    expect(problems, 'CM-T6').toEqual([]);
  });
});

/* ---- CM-T7: anchors ---------------------------------------------------------------------------- */

/** Spec 2.10's "Anchors that must survive" (and the ones it adds). */
const ANCHORS: readonly string[] = [
  '/en/kul/facilities?t=T1#kul-t1-fast-track',
  '/en/kul/facilities?t=T2#kul-t2-fast-track',
  '/en/pen/transport#transport-pen-car-rental',
  '/en/accessibility#statement',
  '/en/help#contacts',
  '/en/accessibility#settings',
  '/en/kul/transport#between-the-terminals',
  '/en/about-this-prototype#labels',
  '/en/about-this-prototype#gaps',
  '/en/about-this-prototype#gaps-kul',
  '/en/notices#notices-kul',
  '/en/notices#demo-critical-alert',
  '/en/help/contact#corporate-office',
  '/en/guides/arriving#meeting-point',
];

/** Internal paths with a fragment anywhere in a JSON document. */
function fragmentsIn(json: unknown, lang: Lang): string[] {
  const found = new Set<string>();
  const walk = (value: unknown) => {
    if (typeof value === 'string') {
      if (/^\/[^\s]*#[\w-]+$/.test(value)) found.add(value.startsWith(`/${lang}/`) || value === `/${lang}` ? value : `/${lang}${value}`);
    } else if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === 'object') Object.values(value).forEach(walk);
  };
  walk(json);
  return [...found];
}

async function anchorProblems(request: APIRequestContext, base: string, links: readonly string[]): Promise<string[]> {
  const problems: string[] = [];
  const pages = new Map<string, Promise<{ path: string; html: string; hops: number; status: number } | null>>();
  await pool([...new Set(links)], 6, async (link) => {
    const [url, hash] = link.split('#');
    if (!pages.has(url)) pages.set(url, landing(request, url, base));
    const end = await pages.get(url)!;
    if (!end || end.status !== 200) problems.push(`${link}: answers ${end?.status ?? 'nothing'}${end && end.hops ? ' after one redirect' : ''}`);
    else if (hash && !htmlIds(end.html).has(decodeURIComponent(hash))) problems.push(`${link}: no id="${hash}" on ${end.path}`);
  });
  return problems.sort();
}

test.describe('CM-T7 anchors resolve', () => {
  test.describe.configure({ timeout: 300_000 });

  test('the anchors of spec 2.10 (new ones expected from integration)', async ({ request }, testInfo) => {
    expect(await anchorProblems(request, String(testInfo.project.use.baseURL), ANCHORS), 'CM-T7, spec 2.10').toEqual([]);
  });

  test('every redirect Location with a fragment (legacy, shortcut and new redirects)', async ({ request }, testInfo) => {
    const base = String(testInfo.project.use.baseURL);
    const sources = [...URLS.filter((row) => isRedirect(row.status)).map((row) => row.url), ...NEW_REDIRECTS.flatMap(([from]) => [`/en${from}`, `/ms${from}`])];
    const locations: string[] = [];
    await pool(sources, 8, async (url) => {
      const now = await status(request, url);
      if (isRedirect(now.status) && now.location) {
        const target = sitePath(now.location, base);
        if (target.includes('#') && target.startsWith('/')) locations.push(target);
      }
    });
    expect(locations.length, 'the legacy Fast Track and car-rental redirects carry fragments').toBeGreaterThan(0);
    expect(await anchorProblems(request, base, locations), 'CM-T7, redirect fragments').toEqual([]);
  });

  for (const lang of ['en', 'ms'] as const) {
    test(`every fragment in the search index and the concierge's knowledge, and every FAQ link on the help pages (${lang})`, async ({ request }, testInfo) => {
      const base = String(testInfo.project.use.baseURL);
      const headers = { 'x-e2e-client-ip': clientIp() };
      const search = await (await request.get(`/${lang}/search/index.json`, { headers })).json();
      const knowledge = await (await request.get(`/${lang}/concierge/knowledge.json`, { headers })).json();
      const links = [...fragmentsIn(search, lang), ...fragmentsIn(knowledge, lang)];
      for (const url of [`/${lang}/help`, ...HELP_TOPICS.map((path) => path.replace(/^\/en/, `/${lang}`))]) {
        const { html } = await fetchHtml(request, url);
        for (const match of html.matchAll(/\shref="(\/(?:en|ms)\/[^"#]*#[\w-]+)"/g)) links.push(match[1]);
      }
      expect(links.length, 'fragments found').toBeGreaterThan(0);
      expect(await anchorProblems(request, base, links), `CM-T7 (${lang})`).toEqual([]);
    });
  }
});

/* ---- CM-T8: every fact record is still on some page ------------------------------------------- */

test.describe('CM-T8 fact inventory', () => {
  test.describe.configure({ timeout: 600_000 });
  test('every record a page showed at HEAD is still in some page’s server HTML', async ({ request }) => {
    const facts = readFactsFixture();
    const sitemap = await (await request.get('/sitemap.xml', { headers: { 'x-e2e-client-ip': clientIp() } })).text();
    const fromSitemap = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname).filter((path) => path.startsWith('/en'));
    const fromFixture = URLS.filter((row) => row.status === 200 && row.url.startsWith('/en') && !/\.(json|png|xml|txt)|\/feed|\/plan\//.test(row.url)).map((row) => row.url);
    const paths = [...new Set([...fromFixture, ...fromSitemap, '/en/accessibility/statement', '/en/transit', '/en/kul/meeting', '/en/pen/meeting', '/en/bki/meeting'])];
    const pages = new Map<string, PageIndex>();
    await pool(paths, 6, async (path) => {
      const answer = await fetchHtml(request, path);
      if (answer.status === 200 && answer.html) pages.set(path, pageIndex(answer.html));
    });
    expect(pages.size, 'pages read').toBeGreaterThan(300);
    const missing: string[] = [];
    const records = facts.records.filter((record) => record.foundAtHead);
    for (const record of records) {
      const first = record.foundAtHead && pages.get(record.foundAtHead);
      if (first && recordOnPage(record, first)) continue;
      let found = false;
      for (const page of pages.values()) {
        if (recordOnPage(record, page)) {
          found = true;
          break;
        }
      }
      if (!found) missing.push(`${record.kind} ${record.id} "${record.needles[0]}"${record.context ? ` with "${record.context[0]}"` : ''} (at HEAD on ${record.foundAtHead})`);
    }
    expect(missing, `CM-T8: ${missing.length} of ${records.length} records not on any page`).toEqual([]);
  });
});

/* ---- HO-T5 across the site (round 15 verify, V3-08) ------------------------------------------- */

/**
 * HO-T5 (spec HO-4): a page that shows a provenance label in <main> has exactly one Sources and dates
 * disclosure. Stream B's pages are checked one by one in `round15-sections`; this walks every sitemap
 * page in both languages, plus the pages kept out of the sitemap (Offline access, the meeting pages),
 * so a label added anywhere without its Sources and dates fails. About this prototype is the label
 * legend itself (it shows every label to define it) and the design-system page shows them as
 * specimens: neither is a page of facts.
 */
const HO_T5_LEGEND_PAGES = new Set(['/about-this-prototype', '/design-system']);

test.describe('HO-T5 one Sources and dates on every page that shows a label', () => {
  test.describe.configure({ timeout: 600_000 });
  test('every sitemap page, Offline access and the meeting pages, in English and Malay', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml', { headers: { 'x-e2e-client-ip': clientIp() } })).text();
    const fromSitemap = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
    const english = [...new Set([...fromSitemap.filter((path) => path.startsWith('/en')), '/en/offline', '/en/kul/meeting', '/en/pen/meeting', '/en/bki/meeting'])];
    const paths = [...new Set([...english, ...english.map((path) => path.replace(/^\/en/, '/ms'))])];
    expect(paths.length, 'pages to check').toBeGreaterThan(300);
    const problems: string[] = [];
    let tagged = 0;
    await pool(paths, 6, async (path) => {
      if (HO_T5_LEGEND_PAGES.has(path.replace(/^\/(en|ms)/, ''))) return;
      const answer = await fetchHtml(request, path);
      if (answer.status !== 200) return;
      const start = answer.html.indexOf('<main');
      const end = answer.html.indexOf('</main>');
      if (start < 0 || end < 0) return;
      const main = answer.html.slice(start, end);
      const tags = (main.match(/data-provenance="/g) ?? []).length;
      if (tags === 0) return;
      tagged++;
      const sources = (main.match(/data-sources=""/g) ?? []).length;
      if (sources !== 1) problems.push(`${path}: ${tags} labels, ${sources} Sources and dates`);
    });
    expect(tagged, 'pages with a label').toBeGreaterThan(50);
    expect(problems, `HO-T5: ${problems.length} pages`).toEqual([]);
  });
});

/* ---- CM-T2: a visitor's crawl reaches every sitemap page within the tap budget ------------------ */

interface Edge {
  to: string;
  cost: number;
  how: string;
}

/**
 * The links a visitor can reach on the open page, each with its cost in taps: a visible link is 1;
 * a link inside closed containers (a <details>, a hidden panel its visible button controls, a
 * `data-reveal-group`) costs one more per container; a link hidden any other way is unreachable at this
 * width. On a phone the footer does not count (phones never rely on it, BU-3).
 */
async function pageEdges(page: Page, lang: Lang, phone: boolean): Promise<Edge[]> {
  return page.evaluate(({ lang, phone }) => {
    const shown = (el: Element) => {
      const box = el.getBoundingClientRect();
      if (box.width <= 1 || box.height <= 1) return false;
      for (let node: Element | null = el; node; node = node.parentElement) {
        const cs = getComputedStyle(node);
        if (cs.display === 'none' || cs.visibility === 'hidden' || node.getAttribute('aria-hidden') === 'true' || node.hasAttribute('inert')) return false;
      }
      return true;
    };
    const openers = new Map<string, Element>();
    for (const button of document.querySelectorAll('[aria-controls]')) {
      for (const id of (button.getAttribute('aria-controls') || '').split(/\s+/)) if (id && shown(button)) openers.set(id, button);
    }
    const edges: { to: string; cost: number; how: string }[] = [];
    for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href]')) {
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || !(url.pathname === `/${lang}` || url.pathname.startsWith(`/${lang}/`))) continue;
      if (phone && link.closest('footer, [data-site-footer]')) continue;
      if (link.matches('.sr-only')) continue;
      let cost = 1;
      let reachable = true;
      if (!shown(link)) {
        for (let node: Element | null = link.parentElement; node && node !== document.body; node = node.parentElement) {
          if (node instanceof HTMLDetailsElement && !node.open) {
            const summary = node.querySelector(':scope > summary');
            if (summary && shown(summary)) cost++;
            else if (summary) {
              /* an outer layer decides */ cost++;
            }
            continue;
          }
          if (node.id && openers.has(node.id)) {
            cost++;
            continue;
          }
          if (node.hasAttribute('data-reveal-group') || node.getAttribute('hidden') === 'until-found') {
            cost++;
            continue;
          }
          const cs = getComputedStyle(node);
          if (cs.display === 'none' || cs.visibility === 'hidden' || node.hasAttribute('hidden')) {
            reachable = false;
            break;
          }
        }
        if (cost === 1) reachable = false;
      }
      if (reachable) edges.push({ to: url.pathname.replace(/\/$/, '') || `/${lang}`, cost, how: (link.innerText || link.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 40) });
    }
    return edges;
  }, { lang, phone });
}

/** The shell's dialog openers (phone Menu, chooser, search palette): the same on every page of a kind. */
const SHELL_OPENERS = '[data-site-header] button[aria-haspopup="dialog"], [data-mobile-bar] button';
/** The local nav's dialog openers (the Sections sheet): different at each airport. */
const LOCAL_OPENERS = '[data-local-nav] button[aria-haspopup="dialog"]';

/** Links inside dialogs, opened one by one: one tap more than inside the open dialog. */
async function overlayEdges(page: Page, lang: Lang, phone: boolean, selector: string): Promise<Edge[]> {
  const edges: Edge[] = [];
  const openers = page.locator(selector);
  const count = await openers.count();
  for (let index = 0; index < count; index++) {
    const opener = openers.nth(index);
    if (!(await opener.isVisible())) continue;
    const name = ((await opener.getAttribute('aria-label')) || (await opener.innerText())).trim().slice(0, 30);
    await opener.click({ timeout: 3_000 }).catch(() => undefined);
    const dialog = page.locator('[role=dialog]').filter({ visible: true }).first();
    if (await dialog.isVisible().catch(() => false)) {
      const inside = await pageEdges(page, lang, phone);
      const within = await dialog.evaluate((root, langCode) => [...root.querySelectorAll<HTMLAnchorElement>('a[href]')].map((link) => new URL(link.href, location.href).pathname.replace(/\/$/, '') || `/${langCode}`), lang);
      const set = new Set(within);
      for (const edge of inside) if (set.has(edge.to)) edges.push({ to: edge.to, cost: edge.cost + 1, how: `${name} › ${edge.how}` });
      await page.keyboard.press('Escape');
      await page.waitForTimeout(150);
      if (await dialog.isVisible().catch(() => false)) await page.reload({ waitUntil: 'load' });
    }
  }
  return edges;
}

async function crawl(browser: Browser, base: string, lang: Lang, width: Width): Promise<{ missing: string[]; reached: number; targets: number; expanded: number }> {
  const budget = width === 390 ? 4 : 3;
  const phone = width === 390;
  const sitemap = await (await fetch(`${base}/sitemap.xml`, { headers: { 'x-e2e-client-ip': clientIp() } })).text();
  const targets = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname.replace(/\/$/, '')).filter((path) => path === `/${lang}` || path.startsWith(`/${lang}/`)));
  const context = await browser.newContext(contextOptions(width));
  await prepareContext(context);
  const page = await context.newPage();
  const best = new Map<string, { depth: number; via: string | null; how: string }>([[`/${lang}`, { depth: 0, via: null, how: 'start' }]]);
  const done = new Set<string>();
  const overlayCache = new Map<string, Edge[]>();
  let expanded = 0;
  const unresolved = () => [...targets].filter((path) => (best.get(path)?.depth ?? Infinity) > budget);
  // A bound on the work: the walk stops after this many pages and reports what it has not reached.
  const MAX_EXPANSIONS = 600;
  while (unresolved().length && expanded < MAX_EXPANSIONS) {
    const next = [...best.entries()].filter(([path, entry]) => !done.has(path) && entry.depth < budget).sort((a, b) => a[1].depth - b[1].depth)[0];
    if (!next) break;
    const [path, entry] = next;
    done.add(path);
    // Links are in the server HTML (nothing is chosen, so no airport swap waits on hydration).
    const response = await page.goto(base + path, { waitUntil: 'load' }).catch(() => null);
    if (!response || response.status() !== 200) continue;
    expanded++;
    const edges = await pageEdges(page, lang, phone);
    // The shell's dialogs are the same on every page of a kind (network pages, airport pages); the
    // local nav's Sections sheet is opened on each page (it lists that airport's sections).
    const kind = /^\/(en|ms)\/[a-z]{3}(\/|$)/.test(path) ? 'airport' : 'network';
    if (!overlayCache.has(kind)) overlayCache.set(kind, await overlayEdges(page, lang, phone, SHELL_OPENERS));
    edges.push(...overlayCache.get(kind)!, ...(await overlayEdges(page, lang, phone, LOCAL_OPENERS)));
    for (const edge of edges) {
      const depth = entry.depth + edge.cost;
      if (depth > budget) continue;
      const known = best.get(edge.to);
      if (!known || depth < known.depth) best.set(edge.to, { depth, via: path, how: edge.how });
    }
  }
  await context.close();
  const route = (path: string) => {
    const steps: string[] = [];
    for (let at: string | null = path; at; at = best.get(at)?.via ?? null) steps.unshift(at);
    return steps.join(' › ');
  };
  test.info().attachments.push({ name: `crawl-${lang}-${width}.txt`, contentType: 'text/plain', body: Buffer.from([...targets].sort().map((path) => `${best.get(path)?.depth ?? '-'}\t${route(path)}`).join('\n')) });
  return { missing: unresolved().map((path) => `${path} (${best.get(path)?.depth ?? 'not reached'})`), reached: targets.size - unresolved().length, targets: targets.size, expanded };
}

test.describe('CM-T2 a visitor reaches every sitemap page within the tap budget (expected to pass from I1)', () => {
  test.describe.configure({ timeout: 1_800_000 });
  for (const lang of ['en', 'ms'] as const) {
    for (const width of [390, 1440] as const) {
      test(`from /${lang} at ${width} px: within ${width === 390 ? 4 : 3} ${width === 390 ? 'taps' : 'clicks'}`, async ({ browser }, testInfo) => {
        const result = await crawl(browser, String(testInfo.project.use.baseURL), lang, width);
        testInfo.annotations.push({ type: 'CM-T2', description: `${result.reached} of ${result.targets} sitemap pages within budget; ${result.expanded} pages expanded` });
        expect(result.missing, `CM-T2: ${result.missing.length} of ${result.targets} pages beyond the budget`).toEqual([]);
      });
    }
  }
});
