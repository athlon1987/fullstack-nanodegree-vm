#!/usr/bin/env node
/**
 * Round 15 budgets (docs/design/round15-spec.md 1.2 and 8.1, step S0.1): measures each page the way
 * round 15's audit 1 did (`scratchpad/r15/audit-shell-home/measure.js`, ported here with the spec's
 * three new counting rules) and checks it against the binding budget table of spec 1.2, encoded
 * below with one key per page type (`BUDGETS`, `FIRST_SCREEN`, `CHROME`, ...).
 *
 * What it measures, per page, width (390 x 844 phone with touch, 1440 x 900 desktop), language and
 * airport context (nothing chosen, or KLIA chosen in storage before load), at scroll 0 with every
 * menu, sheet and panel closed, light theme, reduced motion on (both the browser setting and the
 * site's own preference, so reveals hide nothing):
 *   height        document height (the phone footer and the bottom-bar spacer included), footer height
 *   choices       distinct first-screen choices: a link counts once per path (a #fragment does not make
 *                 a path distinct), an input once per name, a button once per label; hidden, inert,
 *                 aria-hidden and 1 x 1 elements, the skip link, the content of a closed <details>
 *                 (its summary counts) and of a hidden="until-found" group do not count (I1); the
 *                 phone bar counts
 *   groups        visually separate clusters of first-screen choices: the shell (concept banner,
 *                 header, local nav, bottom bar) is one group, the alert strip another; inside <main>
 *                 the nearest [data-block] names the group, else the audit's block rule (main's
 *                 top-level blocks, and their children when a block is taller than a screen)
 *   search        search fields on the first screen besides the header (BU-2b)
 *   chrome        pixels of the first screen covered by the shell (alert strip, concept banner,
 *                 header, local nav, bottom bar), and again after scrolling 600 px down (sticky chrome)
 *   small print   per 844 / 900 px screen: runs of text under 14 px, and runs of non-link 14 px text in
 *                 a secondary colour (--color-ink-2, --color-ink-3 or --color-muted); tags
 *                 ([data-tag], or round 14's [data-provenance] / [data-demo-marker]), the alert strip,
 *                 the concept banner, the phone bar's labels (I1) and the footer's [data-legal]
 *                 paragraph are not counted
 *   tags          provenance / Demo tags per card or row (max) and on the first screen
 *   repetition    within <main> on the first screen, paths linked by two controls (links within the
 *                 page itself, a fragment of the same path, are not compared, I1); first-screen
 *                 controls that open the same panel (aria-controls); departures previews; notices
 *                 shown twice; legend blocks; "N sources" toggles; Sources disclosures; visible links to
 *                 About this prototype; "Not published" runs (and those with no link, "ask" or "check")
 *   h2            visible h2 in <main>, outside the Sources disclosure (BU-6i)
 *   media         <video> elements, Pause controls, photographs on the first screen
 *   answer        top of [data-answer] (BU-T9); type sizes in <main> (BU-8); <details> open states
 *
 * Attributes it reads when present (spec 7.3; S0 defines them, the streams apply them), with the
 * round-14 selectors it falls back to: data-page-type (when its value is one of the page-type keys
 * below and not one of S0.3's chrome types in SCROLL_PAGE_TYPES; any other value is ignored and the
 * path decides),
 * data-block, data-local-nav (else the round-14 airport bar, section tabs and corporate sub-nav),
 * data-concept-banner (else the bar holding the About this prototype link above the header),
 * data-tag, data-legal, data-sources, data-answer, data-site-menu, data-alert-strip,
 * data-site-header, data-mobile-bar, data-site-footer.
 *
 * Usage (from the malaysia-airports folder, against a production build: next build && next start):
 *   node scripts/qa/round15-budgets.mjs [--base=http://localhost:3100] [--pages=listed]
 *        [--langs=en,ms] [--widths=390,1440] [--airports=none,kul] [--workers=2]
 *        [--demo-alert=home|on] [--out=/tmp/budgets.json] [--shots=/tmp/shots] [--quiet]
 *   --pages     listed (spec 8's listed pages plus every guide, the default), types (also every hub,
 *               every national picker and every corporate page), or a comma list of paths with or
 *               without the locale (/kul/transport,/en/help)
 *   --langs     en, ms or both: a path without a locale is measured in each
 *   --airports  none (nothing chosen), kul (KLIA chosen before load), or both; `kul` runs only in the
 *               first language of --langs unless --kul-all-langs is given
 *   --demo-alert on  adds the 44 px strip to every first-screen chrome budget (BU-T4's second run, for
 *               a build with MA_DEMO_ALERT=on)
 *   --out       writes every measurement and check as JSON
 *   --shots     saves a full-page JPEG per measurement (deviceScaleFactor 1)
 * Prints one pass/fail row per page, width, language and context, then the totals, and exits 1 when
 * any binding check fails (a failed "should", such as 6 type sizes on hubs, is reported, not fatal).
 *
 * The e2e budget tests (e2e/round15-budgets.spec.ts, through e2e/support/round15.ts) import
 * `measurePage`, `checkPage`, `checkPair` and the tables from this file, so the script and the tests
 * cannot disagree. ESM without top-level await or `import.meta`, so Playwright's loader can compile it.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, devices } from '@playwright/test';

/* ---- Pages ----------------------------------------------------------------------------------- */

/** Guides (`/guides/[topic]`, 11): every one is measured (S0.1 records each baseline). */
export const GUIDE_SLUGS = ['arriving', 'baggage', 'check-in', 'departing', 'families', 'first-time', 'immigration-customs', 'neurodivergent', 'older-travellers', 'reduced-mobility', 'security'];

/**
 * A flight that exists at every build: flight pages are generated from the id's date, so an id of a
 * past day keeps answering (the e2e suite's day, 18 November 2026; e2e/fixtures/round14-urls.txt
 * holds one per board airport). A past flight's page is short (no steps ahead), so the listed "one
 * flight detail" is `NEXT_FLIGHT`, resolved when the run starts to a KLIA departure at least three
 * hours ahead (`resolvePath`), with this id as the fallback.
 */
export const SAMPLE_FLIGHT = '/kul/flights/mh2626-20261118-d';
export const NEXT_FLIGHT = '/kul/flights/:next';
export const SAMPLE_OUTLET = '/kul/shop-dine/eraman-duty-free-mall-terminal-1';
export const SAMPLE_NEWS = '/corporate/news/klia-aerotrain-returns';

/**
 * Spec 8's listed pages, without the locale (each is measured in both languages unless --langs says
 * otherwise; the spec lists `/ms`, `/ms/kul` and `/ms/kul/shop-dine` by name, and LG-T1 asks for every
 * budget in Malay). `/pkg/meeting` is the designed 404 (a 404 status is reported, not budgeted).
 */
export const LISTED_PAGES = [
  '/', '/kul', '/pen', '/bki', '/kch', '/pkg',
  '/kul/flights', NEXT_FLIGHT, '/kul/map', '/pen/map', '/kul/facilities', '/kul/transport', '/pen/transport',
  '/kul/parking', '/kul/shop-dine', SAMPLE_OUTLET, '/kul/lounges', '/kul/transit', '/bki/transit', '/kch/transit',
  '/pen/transit', '/kul/meeting', '/pkg/meeting', '/pen/shop-dine',
  '/map', '/transit', '/shop-dine', '/flights', '/airports',
  '/help', '/help/baggage', '/help/contact', '/guides', '/guides/departing', '/notices', '/journey', '/search',
  '/concierge', '/offline', '/corporate', '/corporate/about', '/corporate/leadership', '/corporate/news', SAMPLE_NEWS,
  '/about-this-prototype', '/accessibility', '/accessibility/statement', '/privacy', '/credits',
];

/** The 39 airports (src/content/airports.ts order). */
export const AIRPORT_SLUGS = ['kul', 'pen', 'lgk', 'bki', 'kch', 'szb', 'aor', 'iph', 'kbr', 'tgg', 'kua', 'mkz', 'lbu', 'ldu', 'sdk', 'twu', 'btu', 'lmn', 'myy', 'mkm', 'mzv', 'sbw', 'pkg', 'rdn', 'tod', 'kud', 'gsa', 'smm', 'bkm', 'bbn', 'blg', 'kpi', 'lwy', 'lkh', 'lbp', 'lgl', 'lsm', 'odn', 'mur'];
/** Airports with a demo flight board (`DEMO_AIRPORT_SLUGS`, src/lib/providers/demo-routes.ts): 21. */
export const BOARD_AIRPORTS = ['kul', 'pen', 'bki', 'kch', 'lgk', 'szb', 'kbr', 'tgg', 'iph', 'aor', 'kua', 'myy', 'sbw', 'btu', 'mzv', 'lmn', 'lbu', 'sdk', 'twu', 'ldu', 'mkm'];
/**
 * What each airport offers in its own surfaces (spec 2.5, `offeredSections`): KUL 8, PEN 6, BKI 6,
 * KCH 2, the other board airports Flights only, the rest nothing. A section page outside this list is
 * a coming-soon page (or, for PEN, LGK and SZB transit, the short transit page).
 */
export const OFFERED = {
  kul: ['flights', 'map', 'facilities', 'shop-dine', 'lounges', 'transit', 'transport', 'parking'],
  pen: ['flights', 'map', 'facilities', 'lounges', 'transport', 'parking'],
  bki: ['flights', 'facilities', 'lounges', 'transit', 'transport', 'parking'],
  kch: ['flights', 'transit'],
};
export const FULL_HUBS = ['kul', 'pen', 'bki'];
export const MEETING_AIRPORTS = ['kul', 'pen', 'bki'];
const SECTION_SEGMENTS = ['flights', 'map', 'facilities', 'transport', 'parking', 'shop-dine', 'lounges', 'transit'];
export const PICKER_PATHS = ['/map', '/facilities', '/transport', '/parking', '/shop-dine', '/lounges', '/transit'];
export const CORPORATE_PATHS = ['/corporate', '/corporate/about', '/corporate/leadership', '/corporate/network', '/corporate/business', '/corporate/careers', '/corporate/governance', '/corporate/news', '/corporate/sustainability'];

/** `--pages=types`: the listed pages plus every page of the hub, picker and corporate types (BU-T1). */
export function typePages() {
  return [...new Set([...LISTED_PAGES, ...GUIDE_SLUGS.map((slug) => `/guides/${slug}`), ...AIRPORT_SLUGS.map((slug) => `/${slug}`), ...PICKER_PATHS, '/flights', ...CORPORATE_PATHS])];
}

/** The default page set: the listed pages plus every guide. */
export function listedPages() {
  return [...new Set([...LISTED_PAGES, ...GUIDE_SLUGS.map((slug) => `/guides/${slug}`)])];
}

/** Today's date in Kuala Lumpur (`2026-12-14`). */
function klDate(offsetDays = 0) {
  return new Date(Date.now() + 8 * 3600_000 + offsetDays * 86_400_000).toISOString().slice(0, 10);
}

/**
 * A path as it is measured: `NEXT_FLIGHT` becomes the first KLIA departure scheduled at least three
 * hours from now (today's or tomorrow's board, from the flight feed), else `SAMPLE_FLIGHT`.
 * @param {string} path a path with or without its locale
 * @param {string} base the server
 */
export async function resolvePath(path, base) {
  if (!path.endsWith(NEXT_FLIGHT)) return path;
  const prefix = path.slice(0, path.length - NEXT_FLIGHT.length);
  const soon = Date.now() + 3 * 3600_000;
  for (const date of [klDate(0), klDate(1)]) {
    try {
      const response = await fetch(`${base}/en/kul/flights/feed?date=${date}&dir=d`, { headers: { 'x-e2e-client-ip': '10.15.0.1' } });
      const body = await response.json();
      const flight = (body.flights || []).find((item) => Date.parse(item.scheduled) >= soon && item.status !== 'cancelled');
      if (flight) return `${prefix}/kul/flights/${flight.id}`;
    } catch {
      // Fall back to the fixed flight below.
    }
  }
  return prefix + SAMPLE_FLIGHT;
}

/* ---- Page types and the budget table (spec 1.2) ------------------------------------------------ */

/**
 * BU-1, page length at 390 px, in px, footer folded: [max English, max Malay]. `null` = exempt.
 * Keys are the page types `pageTypeOf` returns (and that a page may declare with data-page-type).
 */
export const BUDGETS = {
  home: [3300, 3550],
  'hub-full': [2800, 3000],
  'hub-short': [1800, 1950],
  'hub-directory': [1500, 1600],
  help: [2600, 2800],
  guides: [2550, 2750],
  corporate: [2550, 2750],
  picker: [1500, 1600],
  'flights-picker': [2200, 2400],
  airports: [3100, 3350],
  board: [5000, 5400],
  'flight-detail': [3600, 3900],
  map: [3100, 3350],
  facilities: [3500, 3750],
  transport: [3500, 3750],
  parking: [2800, 3000],
  'shop-dine': [4100, 4400],
  lounges: [4100, 4400],
  outlet: [2650, 2850],
  'transit-klia': [4400, 4700],
  'transit-short': [2100, 2250],
  'coming-soon': [1600, 1750],
  meeting: [2500, 2700],
  'help-topic': [2200, 2350],
  'help-contact': [2000, 2150],
  'guide-departing': [4300, 4600],
  'guide-security': [4950, 5300],
  guide: [4500, 4850],
  'corp-about': [5300, 5700],
  'corp-leadership': [4150, 4450],
  'corp-network': [4350, 4700],
  'corp-business': [2650, 2850],
  'corp-careers': [1750, 1900],
  'corp-governance': [2900, 3100],
  'corp-news': [3350, 3600],
  'news-article': [2550, 2750],
  'corp-sustainability': [2750, 2950],
  'corp-contact': null, // a 308 to /help/contact#corporate-office from S0.4; no budget
  notices: [1850, 2000],
  search: [1950, 2100],
  concierge: [2300, 2450],
  journey: [2300, 2450],
  offline: [2300, 2450],
  'about-prototype': [7000, 7500],
  accessibility: [4850, 5200],
  'accessibility-statement': [4150, 4450],
  privacy: [4600, 4950],
  terms: [4500, 4850],
  credits: [2500, 2700],
  'design-system': null, // exempt (internal, noindex)
  'not-found': null,
  other: null,
};

/** BU-1, the phone footer folded: [English, Malay]. */
export const PHONE_FOOTER = [700, 760];

/** BU-1 at 1440: the home and every hub at most these heights, the footer at most 680, and no page more than 10 % taller than at 390. */
export const DESKTOP = { home: 3300, hub: 2600, footer: 680, ratio: 1.1 };

/** BU-2, first-screen choices by class: [max 390, max 1440]. */
export const FIRST_SCREEN = {
  home: [20, 24],
  hub: [19, 23],
  picker: [15, 18],
  index: [21, 25],
  'list-section': [24, 34],
  section: [18, 24],
  document: [15, 18],
};

/** The BU-2 class of a page type. */
export function firstScreenClass(type) {
  if (type === 'home') return 'home';
  if (type === 'hub-full' || type === 'hub-short') return 'hub';
  if (['picker', 'flights-picker', 'coming-soon', 'hub-directory'].includes(type)) return 'picker';
  if (['help', 'guides', 'corporate'].includes(type)) return 'index';
  // Lead amendment L-3 (2026-12-14): Facilities uses the list-page budget (24 / 34): its answer is a
  // list of kinds.
  if (['board', 'shop-dine', 'map', 'facilities'].includes(type)) return 'list-section';
  if (['transport', 'parking', 'lounges', 'transit-klia', 'transit-short', 'flight-detail', 'outlet', 'meeting'].includes(type)) return 'section';
  return 'document';
}

/** Lead amendments L-4 and L-5 (2026-12-14): Leadership is exempt from BU-7b, the terminal map from BU-1r. */
export const BU7B_EXEMPT = new Set(['corp-leadership']);
export const BU1R_EXEMPT = new Set(['map']);
/**
 * Lead amendment L-1 (2026-12-14): the largest blank band allowed between the last content of <main>
 * and the footer, in px: the section's bottom padding (`pb-section`, 64 px on phones and 96 px from
 * 48rem) plus the 32 px of a block's own bottom margin. A first-screen spacer leaves 200 to 500 px.
 */
export const BLANK_BEFORE_FOOTER = 128;

/** BU-2a and BU-2b. */
export const GROUPS_MAX = 4;
export const SEARCH_FIELDS_MAX = 1;

/**
 * BU-5, chrome in px for the default MA_DEMO_ALERT=home: `first` on the first screen, `sticky` once
 * scrolled 600 px down; columns `home` (home and notices), `other`, `place` (airport and corporate
 * pages); [390, 1440].
 */
export const CHROME = {
  first: { home: [191, 136], other: [147, 92], place: [195, 144] },
  sticky: { home: [115, 60], other: [115, 60], place: [107, 52] },
};
/** The alert strip's height, added to every first-screen figure with MA_DEMO_ALERT=on (BU-T4). */
export const ALERT_STRIP_PX = 44;
/** Rounding slack for chrome, in px (a 1 px hairline border is not chrome growth). */
export const CHROME_SLACK = 2;

/** The BU-5 column of a page. */
export function chromeColumn(type, path) {
  const rest = stripLang(path);
  if (type === 'home' || type === 'notices') return 'home';
  if (isAirportPath(rest) || rest === '/corporate' || rest.startsWith('/corporate/')) return 'place';
  return 'other';
}

/** BU-6. */
export const SMALL_PRINT = { small12PerScreen: 1, muted14PerScreen: 2, tagsPerRow: 1, tagsFirstScreen: 3, aboutLinks: 3, notPublished: 3, h2: 6, sourcesDisclosures: 1 };
/** BU-7 and BU-8. */
export const MEDIA = { videos: 1, pause: 1, firstScreenPhotos: 1 };
export const TYPE_SIZES = { max: 8, hubsAndPickers: 6 };
/** BU-T9: the answer's top, [390, 1440]. */
export const ANSWER_TOP = [600, 700];
/** BU-4: header menus and tools at desktop; local nav items [390, 1440]; corporate local nav; Sections panel. */
export const NAV = { menus: 4, tools: 3, localNav: [2, 3], corporateLocalNav: 2, sectionsPanel: 12 };

/** The airport section pages (BU-T9 answer first, BU-T13 headed blocks, BU-7b no photograph). */
export const SECTION_TYPES = ['board', 'map', 'facilities', 'transport', 'parking', 'shop-dine', 'lounges', 'transit-klia', 'transit-short'];
const HUB_TYPES = ['hub-full', 'hub-short', 'hub-directory'];

/* ---- Classifying a path -------------------------------------------------------------------- */

export function langOf(path) {
  const match = /^\/(en|ms)(?=\/|$)/.exec(path);
  return match ? match[1] : 'en';
}

export function stripLang(path) {
  const clean = path.split('#')[0].split('?')[0];
  const rest = clean.replace(/^\/(en|ms)(?=\/|$)/, '');
  return rest === '' ? '/' : rest.replace(/\/$/, '') || '/';
}

function isAirportPath(rest) {
  const first = rest.split('/')[1];
  return AIRPORT_SLUGS.includes(first);
}

/**
 * The page types `<PageType>` declares for the scroll padding, the header's scroll mode and the
 * demonstration alert (S0.3: `home`, `notices`, `airport`, `directory`, `corporate`). They describe
 * the chrome, not the budget row (`corporate` would give every corporate page the overview's
 * budget), so a declared value from this set is ignored and the path decides.
 */
export const SCROLL_PAGE_TYPES = new Set(['home', 'notices', 'airport', 'directory', 'corporate']);

/**
 * The budget page type of a path (without the locale or with it). A page that declares a known type
 * with data-page-type overrides this (see `measurePage`).
 */
export function pageTypeOf(path) {
  const rest = stripLang(path);
  const parts = rest.split('/').filter(Boolean);
  if (parts.length === 0) return 'home';
  const [first, second, third] = parts;
  if (AIRPORT_SLUGS.includes(first)) {
    const offered = OFFERED[first] ?? (BOARD_AIRPORTS.includes(first) ? ['flights'] : []);
    if (!second) return FULL_HUBS.includes(first) ? 'hub-full' : BOARD_AIRPORTS.includes(first) ? 'hub-short' : 'hub-directory';
    if (second === 'flights' && third) return 'flight-detail';
    if (second === 'shop-dine' && third) return 'outlet';
    if (second === 'meeting') return MEETING_AIRPORTS.includes(first) ? 'meeting' : 'not-found';
    if (second === 'transit') {
      if (first === 'kul') return 'transit-klia';
      if (offered.includes('transit') || ['pen', 'lgk', 'szb'].includes(first)) return 'transit-short';
      return 'coming-soon';
    }
    if (SECTION_SEGMENTS.includes(second)) {
      if (!offered.includes(second)) return 'coming-soon';
      return { flights: 'board', map: 'map', facilities: 'facilities', transport: 'transport', parking: 'parking', 'shop-dine': 'shop-dine', lounges: 'lounges' }[second];
    }
    return 'other';
  }
  if (rest === '/flights') return 'flights-picker';
  if (PICKER_PATHS.includes(rest)) return 'picker';
  if (rest === '/airports') return 'airports';
  if (first === 'help') return !second ? 'help' : second === 'contact' ? 'help-contact' : 'help-topic';
  if (first === 'guides') return !second ? 'guides' : second === 'departing' ? 'guide-departing' : second === 'security' ? 'guide-security' : 'guide';
  if (first === 'corporate') {
    if (!second) return 'corporate';
    if (second === 'news') return third ? 'news-article' : 'corp-news';
    const corp = { about: 'corp-about', leadership: 'corp-leadership', network: 'corp-network', business: 'corp-business', careers: 'corp-careers', governance: 'corp-governance', sustainability: 'corp-sustainability', contact: 'corp-contact' }[second];
    return corp ?? 'other';
  }
  const simple = { notices: 'notices', search: 'search', concierge: 'concierge', journey: 'journey', offline: 'offline', 'about-this-prototype': 'about-prototype', privacy: 'privacy', terms: 'terms', credits: 'credits', 'design-system': 'design-system' }[first];
  if (simple && !second) return simple;
  if (first === 'accessibility') return second === 'statement' ? 'accessibility-statement' : !second ? 'accessibility' : 'other';
  return 'other';
}

/* ---- Contexts -------------------------------------------------------------------------------- */

/** The two widths of spec 1.2. `phone` matches the e2e phone project's engine settings at 390 x 844. */
export const VIEWPORTS = {
  390: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, userAgent: devices['Pixel 7'].userAgent },
  1440: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
};

/** Storage presets, written before the first script runs. */
export const PREFERENCES_KEY = 'ma:preferences:v1';
export const AIRPORT_KEY = 'ma:airport:v1';
export const PREFERENCES_REDUCED = { theme: 'light', textSize: 100, highContrast: false, reducedMotion: true };
export const KLIA_CHOSEN = { airport: 'kul' };

/** An init script for a context: light theme, reduced motion, and the chosen airport (or none). */
export function storageInit({ airport = null, reducedMotion = true } = {}) {
  return {
    script: ({ preferencesKey, preferences, airportKey, airport: chosen }) => {
      try {
        localStorage.setItem(preferencesKey, JSON.stringify(preferences));
        if (chosen) localStorage.setItem(airportKey, JSON.stringify(chosen));
        else localStorage.removeItem(airportKey);
      } catch {
        // Storage can be unavailable; the page then renders its defaults.
      }
    },
    arg: { preferencesKey: PREFERENCES_KEY, preferences: { ...PREFERENCES_REDUCED, reducedMotion }, airportKey: AIRPORT_KEY, airport: airport ? { airport } : null },
  };
}

/* ---- In-page measurement (serialised into the page: no outside references) -------------------- */

/**
 * Everything measured at scroll 0. Runs inside the page (`page.evaluate(collectMetrics, options)`),
 * so it must not reference anything outside its own body.
 */
export function collectMetrics(options) {
  const vw = innerWidth;
  const vh = innerHeight;
  const main = document.querySelector('main') || document.body;
  const qa = (selector, root = document) => [...root.querySelectorAll(selector)];
  const text = (el) => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();

  // Hidden: aria-hidden, inert, display none, visibility hidden, a `hidden` attribute (also
  // `hidden="until-found"`, whose content Chromium lays out for find-in-page), and everything in a
  // closed `<details>` but its summary (Chromium lays that out too, under `content-visibility`).
  // I1, the three streams' request: BU-T5 counts "with every overlay closed", BU-6d leaves out deep
  // links inside closed disclosures.
  const hiddenByAncestor = (el) => {
    let child = null;
    for (let node = el; node && node !== document.documentElement; child = node, node = node.parentElement) {
      if (node.getAttribute('aria-hidden') === 'true' || node.hasAttribute('inert') || node.hasAttribute('hidden')) return true;
      if (node.tagName === 'DETAILS' && !node.open && child && child.tagName !== 'SUMMARY') return true;
      const cs = getComputedStyle(node);
      if (cs.display === 'none' || cs.visibility === 'hidden') return true;
      // Visually hidden by a variant (`max-sm:sr-only`): a 1 px clipped box is read out, not seen (I4:
      // the board's phone freshness line counted its screen-reader-only context as a second 12 px run).
      if (cs.position === 'absolute' && node.offsetWidth <= 1 && node.offsetHeight <= 1 && cs.overflow === 'hidden') return true;
    }
    return false;
  };
  const labelFor = (el) => el.closest('label') || (el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`) : null);
  const rectOf = (el) => {
    if (el.matches('input[type=radio],input[type=checkbox]')) {
      const box = el.getBoundingClientRect();
      const label = labelFor(el);
      if ((box.width <= 1.5 || box.height <= 1.5) && label) return label.getBoundingClientRect();
    }
    return el.getBoundingClientRect();
  };
  const visible = (el) => {
    if (el.matches('.sr-only')) return false;
    const box = rectOf(el);
    if (box.width <= 1.5 || box.height <= 1.5) return false;
    const target = el.matches('input[type=radio],input[type=checkbox]') && (el.getBoundingClientRect().width <= 1.5) ? labelFor(el) || el : el;
    return !hiddenByAncestor(target);
  };
  const onFirst = (el) => {
    const box = rectOf(el);
    return box.top < vh && box.bottom > 0 && box.left < vw && box.right > 0;
  };
  // Lead amendment L-1 (2026-12-14), spec 1.2: a choice counts on the first screen only when at least
  // half of its box is inside the first screen and above the phone's bottom bar (a block that only
  // peeks over the fold, or sits behind the bar, is not counted). The bar's own items count as before.
  const barEl = document.querySelector('[data-mobile-bar]');
  const firstLimit = () => {
    if (!barEl || hiddenByAncestor(barEl)) return vh;
    const top = barEl.getBoundingClientRect().top;
    return top > 0 && top < vh ? top : vh;
  };
  const onFirstChoice = (el) => {
    if (barEl && barEl.contains(el)) return onFirst(el);
    const box = rectOf(el);
    const area = box.width * box.height;
    if (area <= 0) return false;
    const w = Math.max(0, Math.min(box.right, vw) - Math.max(box.left, 0));
    const h = Math.max(0, Math.min(box.bottom, firstLimit()) - Math.max(box.top, 0));
    return w * h >= area / 2;
  };
  const absTop = (el) => el.getBoundingClientRect().top + scrollY;
  const label = (el) => (el.getAttribute('aria-label') || el.innerText || el.getAttribute('title') || el.getAttribute('placeholder') || el.value || '').replace(/\s+/g, ' ').trim().slice(0, 70);
  const pathKey = (href) => {
    const url = new URL(href, location.href);
    return url.origin === location.origin ? url.pathname.replace(/\/$/, '') + url.search : url.href.split('#')[0];
  };
  // Lead amendment L-2 (2026-12-14), spec 1.2: a search or ask field and its own submit button count as
  // one choice, on every page: the submit button of a form that holds a visible text field is keyed as
  // that field.
  const FIELD = 'input[type=search], input[type=text], input:not([type]), textarea, [role=combobox], [role=searchbox]';
  const fieldOfSubmit = (el) => {
    if (!el.matches('button, input[type=submit], input[type=image]')) return null;
    if (el.type !== 'submit' && el.type !== 'image') return null;
    const form = el.form;
    if (!form) return null;
    return [...form.querySelectorAll(FIELD)].find((field) => field !== el && !hiddenByAncestor(field)) || null;
  };
  const keyOf = (el) => {
    if (el.matches('a[href]')) return 'a:' + pathKey(el.href);
    const field = fieldOfSubmit(el);
    if (field) return keyOf(field);
    // A radio or checkbox counts once per visible option (spec 1.2, V2-04): a segmented switch such as
    // Parking's stay or Facilities' side shows each option as its own choice. `el.value` reads "on" for
    // an input without a value attribute, so the attribute is read and the label is the fallback.
    if (el.matches('input[type=radio],input[type=checkbox]')) return 'i:' + el.name + '=' + (el.getAttribute('value') ?? label(labelFor(el) || el));
    if (el.matches('input,select,textarea')) return 'i:' + (el.name || el.getAttribute('aria-label') || el.placeholder || el.type);
    return 'b:' + label(el);
  };

  /* -- Shell parts -- */
  const alertStrip = document.querySelector('[data-alert-strip]:not([data-alert-strip-specimen])');
  const header = document.querySelector('[data-site-header]') || document.querySelector('body > header');
  const banner =
    document.querySelector('[data-concept-banner]') ||
    [...document.querySelectorAll('body > div')].find((div) => div.querySelector('a[href$="/about-this-prototype"]') && !div.querySelector('header') && !div.querySelector('main'));
  const bar = barEl;
  const footer = document.querySelector('[data-site-footer]') || document.querySelector('body > footer');
  const declaredLocalNav = qa('[data-local-nav]');
  const localNav = declaredLocalNav.length
    ? declaredLocalNav
    : [
        ...qa('[data-airport-chrome="compact"] > *'),
        ...qa('[data-airport-tabs]'),
        ...qa('main > nav[aria-label]:first-child'),
      ].filter((el, i, all) => all.indexOf(el) === i && !all.some((other) => other !== el && other.contains(el)));
  const shellParts = [banner, header, ...localNav, bar].filter(Boolean);
  const inShell = (el) => shellParts.some((part) => part.contains(el));
  const inAlert = (el) => Boolean(alertStrip && alertStrip.contains(el));
  const inLocalNav = (el) => localNav.some((part) => part.contains(el));

  /* -- Choices -- */
  const SELECTOR = 'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=tab], [role=button], [role=link], [role=switch], [role=checkbox], [role=radio], [role=option], [tabindex]:not([tabindex="-1"])';
  const all = qa(SELECTOR).filter((el) => !el.closest('script,template'));
  const set = new Set(all);
  const outer = all.filter((el) => {
    for (let parent = el.parentElement; parent; parent = parent.parentElement) if (set.has(parent)) return false;
    return true;
  });
  // I4: a language switch's current language (`a[hreflang][aria-current]`) names where the reader
  // is, not a destination: the spec's shell counts (3.3: desktop "shell 10") hold one language link.
  const shown = outer.filter(visible).filter((el) => !el.matches('a[hreflang][aria-current]'));
  const first = shown.filter(onFirstChoice);
  const firstKeys = [...new Set(first.map(keyOf))];
  const firstList = [...new Map(first.map((el) => [keyOf(el), label(el)])).entries()].map(([key, name]) => `${name} => ${key}`);

  /* -- Groups -- */
  const kids = (el) => [...el.children].filter((child) => !['SCRIPT', 'STYLE', 'TEMPLATE', 'LINK', 'META', 'NOSCRIPT'].includes(child.tagName) && getComputedStyle(child).display !== 'none' && (child.getBoundingClientRect().height > 0.5 || getComputedStyle(child).display === 'contents'));
  const flat = (list) => list.flatMap((el) => (getComputedStyle(el).display === 'contents' ? flat(kids(el)) : [el]));
  const descend = (list) => {
    let current = flat(list);
    while (current.length === 1 && flat(kids(current[0])).length > 0) current = flat(kids(current[0]));
    return current;
  };
  const blocks = [];
  for (const block of descend(kids(main))) {
    if (inLocalNav(block)) continue;
    const inner = descend(kids(block));
    if (block.getBoundingClientRect().height > vh && inner.length > 1) blocks.push(...inner);
    else blocks.push(block);
  }
  // Without data-block, a cluster is the nearest form, list, tab set, card or section around the
  // choice, inside its block (audit 1 counted the hero search, the mode tabs and the notice card of
  // the round-14 home as three groups).
  const CLUSTER = 'form, fieldset, [role=tablist], [role=radiogroup], [role=group], nav, ul, ol, table, dl, article, aside, section, header';
  const groupOf = (el) => {
    if (inAlert(el)) return 'alert-strip';
    if (inShell(el)) return 'shell';
    const named = el.closest('main [data-block]');
    if (named) return 'block:' + named.getAttribute('data-block') + '#' + qa('main [data-block]').indexOf(named);
    const index = blocks.findIndex((block) => block.contains(el));
    if (index >= 0) {
      const block = blocks[index];
      let cluster = el.parentElement ? el.parentElement.closest(CLUSTER) : null;
      if (cluster && (!block.contains(cluster) || cluster === block)) cluster = null;
      return 'main:' + index + (cluster ? '/' + cluster.tagName.toLowerCase() + qa(CLUSTER, block).indexOf(cluster) : '');
    }
    if (footer && footer.contains(el)) return 'footer';
    return 'other';
  };
  const groups = [...new Set(first.map(groupOf))];

  /* -- Search fields on the first screen, besides the header's -- */
  const searchFields = first.filter((el) => el.matches('input[type=search], input[type=text], input:not([type]), [role=searchbox], [role=combobox]') && !(header && header.contains(el)));

  /* -- Chrome on the first screen (union of covered rows) -- */
  const coverage = (elements) => {
    const spans = elements
      .filter(Boolean)
      .filter((el) => !hiddenByAncestor(el))
      .map((el) => el.getBoundingClientRect())
      .filter((box) => box.height > 0.5 && box.width > 0.5 && box.bottom > 0 && box.top < vh)
      .map((box) => [Math.max(0, box.top), Math.min(vh, box.bottom)])
      .sort((a, b) => a[0] - b[0]);
    let total = 0;
    let end = -1;
    for (const [from, to] of spans) {
      if (to <= end) continue;
      total += to - Math.max(from, end);
      end = to;
    }
    return Math.round(total);
  };
  const chromeParts = { alertStrip: alertStrip ? coverage([alertStrip]) : 0, banner: coverage([banner]), header: coverage([header]), localNav: coverage(localNav), bar: coverage([bar]) };
  const chromeFirst = coverage([alertStrip, banner, header, ...localNav, bar]);

  /* -- Small print, per screen -- */
  const probe = document.createElement('span');
  document.body.append(probe);
  const secondary = new Set();
  for (const variable of ['--color-ink-2', '--color-ink-3', '--color-muted', '--color-text-muted']) {
    probe.style.color = '';
    probe.style.color = `var(${variable}, rgb(1, 2, 3))`;
    const value = getComputedStyle(probe).color;
    if (value && value !== 'rgb(1, 2, 3)') secondary.add(value);
  }
  probe.remove();
  const conceptBanner = banner;
  // The phone bar's five labels are persistent navigation, unchanged from round 14 (spec 2.1), like the
  // concept banner: not small print of the page (I1, streams A and B; BU-5 and BU-T8 measure the bar).
  const excludedSmall = (el) => el.closest('[data-tag], [data-provenance], [data-demo-marker], [data-alert-strip], [data-legal], [data-concept-banner], [data-mobile-bar]') || (conceptBanner && conceptBanner.contains(el));
  const small12 = [];
  const muted14 = [];
  const seenHosts = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const value = node.textContent.replace(/\s+/g, ' ').trim();
    if (value.length < 2) continue;
    const el = node.parentElement;
    if (!el || el.closest('script,style,svg,noscript,template,.sr-only,[role=dialog]')) continue;
    if (hiddenByAncestor(el)) continue;
    const box = el.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) continue;
    if (excludedSmall(el)) continue;
    const cs = getComputedStyle(el);
    if (Number(cs.opacity) === 0) continue;
    const size = parseFloat(cs.fontSize);
    const isSmall = size < 13.5;
    const isMuted = !isSmall && size < 14.5 && secondary.has(cs.color) && !el.closest('a, button, summary, label');
    if (!isSmall && !isMuted) continue;
    let host = el;
    while (host.parentElement && getComputedStyle(host).display.startsWith('inline')) host = host.parentElement;
    const key = (isSmall ? 's:' : 'm:') + qa('*').indexOf(host);
    if (seenHosts.has(key)) continue;
    seenHosts.add(key);
    const top = absTop(host);
    const entry = { screen: Math.floor(Math.max(0, top) / vh), top: Math.round(top), fs: size, text: text(host).slice(0, 90) };
    (isSmall ? small12 : muted14).push(entry);
  }
  const perScreen = (list) => {
    const counts = {};
    for (const entry of list) counts[entry.screen] = (counts[entry.screen] || 0) + 1;
    return counts;
  };
  const maxOf = (counts) => Math.max(0, ...Object.values(counts));
  const worstScreen = (counts) => {
    let best = -1;
    let screen = null;
    for (const [key, value] of Object.entries(counts)) if (value > best) [best, screen] = [value, Number(key)];
    return screen;
  };
  const small12ByScreen = perScreen(small12);
  const muted14ByScreen = perScreen(muted14);

  /* -- Tags -- */
  const tagElements = qa('[data-tag], [data-provenance], [data-demo-marker]').filter((el, _i, list) => !list.some((other) => other !== el && other.contains(el)));
  const shownTags = tagElements.filter((el) => visible(el) && !inAlert(el));
  const rowOf = (el) => el.closest('li, tr, article, [data-row], [data-card], [role=listitem], details') || null;
  const perRow = new Map();
  for (const tag of shownTags) {
    const row = rowOf(tag);
    if (!row) continue;
    perRow.set(row, (perRow.get(row) || 0) + 1);
  }
  const tagsPerRowMax = Math.max(0, ...perRow.values());
  const tagsFirst = shownTags.filter(onFirst).length;

  /* -- Repetition -- */
  const mainFirst = first.filter((el) => main.contains(el) && !inLocalNav(el) && !inShell(el) && !inAlert(el));
  const mainPaths = new Map();
  // A link within the page itself (a jump bar's letter, an "On this page" chip: same path, a fragment)
  // moves along the page; it is not a second control to another page (I1, streams B and C).
  const samePage = (el) => {
    const url = new URL(el.href, location.href);
    return url.origin === location.origin && url.pathname === location.pathname && url.search === location.search && url.hash !== '';
  };
  for (const el of mainFirst.filter((el) => el.matches('a[href]') && !samePage(el))) {
    const key = pathKey(el.href);
    mainPaths.set(key, (mainPaths.get(key) || 0) + 1);
  }
  const mainRepeats = [...mainPaths.entries()].filter(([, count]) => count > 1).map(([key, count]) => `${key} x${count}`);
  const controls = new Map();
  for (const el of first) {
    const target = el.getAttribute('aria-controls');
    if (!target) continue;
    controls.set(target, [...(controls.get(target) || []), label(el)]);
  }
  const panelRepeats = [...controls.entries()].filter(([, labels]) => labels.length > 1).map(([id, labels]) => `${id}: ${labels.join(' | ')}`);
  const departuresPreviews = qa('[data-block="departures-preview"]').length;
  const noticeNodes = qa('[data-notice-id]');
  const noticeIds = new Map();
  for (const el of noticeNodes.filter(visible)) noticeIds.set(el.getAttribute('data-notice-id'), (noticeIds.get(el.getAttribute('data-notice-id')) || 0) + 1);
  const noticeRepeats = [...noticeIds.entries()].filter(([, count]) => count > 1).map(([id, count]) => `${id} x${count}`);
  const LEGEND = /^(How to read this guidance|How sure we are|What the sources tell us|Cara membaca panduan ini|Tahap kepastian kami|Apa yang dinyatakan oleh sumber)\b/i;
  const legends = qa('h1, h2, h3, h4, h5, summary, dt, strong, legend, p').filter((el) => !el.closest('script,template') && LEGEND.test(text(el))).map((el) => text(el).slice(0, 60));
  const sourceToggles = qa('button, summary, [role=button]').filter((el) => /^\d+\s+(sources?|sumber)$/i.test(text(el))).length;
  const sourcesDisclosures = qa('[data-sources]').length;
  const sectionSources = qa('[data-section-sources]').length;
  // I4: links to the page being read (its language switch, on About this prototype itself) are not
  // links *to* About this prototype from another page (BU-6d).
  const unlocalised = (pathname) => pathname.replace(/^\/(en|ms)(?=\/|$)/, '');
  const toThisPage = (el) => unlocalised(new URL(el.href, location.href).pathname) === unlocalised(location.pathname);
  const aboutLinks = qa('a[href*="/about-this-prototype"]').filter(visible).filter((el) => !toThisPage(el)).length;
  const NOT_PUBLISHED = /not published|tidak diterbitkan/i;
  const notPublishedHosts = [];
  const npSeen = new Set();
  const npWalker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = npWalker.nextNode(); node; node = npWalker.nextNode()) {
    if (!NOT_PUBLISHED.test(node.textContent)) continue;
    const el = node.parentElement;
    if (!el || el.closest('script,style,template,.sr-only') || hiddenByAncestor(el)) continue;
    const box = el.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) continue;
    let host = el;
    while (host.parentElement && getComputedStyle(host).display.startsWith('inline')) host = host.parentElement;
    if (npSeen.has(host)) continue;
    npSeen.add(host);
    const context = host.closest('li, p, dd, tr, [data-row]') || host.parentElement || host;
    const helpful = Boolean(context.querySelector('a[href]')) || /\b(ask|check|tanya|semak)\b/i.test(text(context));
    notPublishedHosts.push({ text: text(host).slice(0, 80), helpful });
  }

  /* -- Headed blocks, media, answer, type sizes, details -- */
  const sourcesBox = qa('[data-sources]');
  const h2 = qa('h2', main).filter((el) => visible(el) && !sourcesBox.some((box) => box.contains(el)) && !inLocalNav(el)).map((el) => text(el).slice(0, 50));
  const videos = qa('video').length;
  // A Pause control of a layout hidden at this width (the board's phone and desktop copies) is not on the page.
  const pauses = qa('button, [role=button]').filter((el) => /\b(pause|jeda)\b/i.test(el.getAttribute('aria-label') || text(el))).filter((el) => !el.closest('script,template') && !hiddenByAncestor(el)).length;
  const photos = qa('main img, header img').filter((img) => {
    if (header && header.contains(img)) return false;
    if (img.closest('[data-wordmark], [data-logo-tab], [data-mark-colour], [data-logo-ink]')) return false;
    if (!visible(img) || !onFirst(img)) return false;
    const box = img.getBoundingClientRect();
    return box.width >= 160 && box.height >= 100;
  }).length;
  const answer = qa('[data-answer]').find(visible);
  const answerTop = answer ? Math.round(absTop(answer)) : null;
  const sizes = [...new Set(qa('*', main).filter((el) => {
    const box = el.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && getComputedStyle(el).visibility !== 'hidden' && [...el.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim());
  }).map((el) => parseFloat(getComputedStyle(el).fontSize)))].sort((a, b) => a - b);
  const details = qa('details').filter((el) => !el.closest('[role=dialog]')).map((el, index) => {
    const summary = el.querySelector(':scope > summary');
    return { key: `${index}:${summary ? text(summary).slice(0, 40) : ''}`, open: el.open, shown: summary ? visible(summary) : false };
  });

  /* -- First-screen spacers (lead amendment L-1, V2-01, V5-02) -- */
  // No element of <main> may carry a min-height in viewport units (vh, svh, dvh, lvh): such a box
  // pushes the next block, or the footer, below the fold and leaves a blank band that reads as the
  // end of the page. Every applying style rule and inline style is read; a rule inside a media query
  // counts only while the query matches.
  const VIEWPORT_UNIT = /\d(?:\.\d+)?(?:s|d|l)?v(?:h|b|min|max)\b/i;
  const mainBoxes = [main, ...main.querySelectorAll('*')];
  const viewportMinHeights = [];
  const seenSpacer = new Set();
  const noteSpacer = (el, source) => {
    if (seenSpacer.has(el) || hiddenByAncestor(el) || !(parseFloat(getComputedStyle(el).minHeight) > 0)) return;
    seenSpacer.add(el);
    const name = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.') : '');
    viewportMinHeights.push(`${name.slice(0, 90)} (${source})`);
  };
  const scanRules = (rules) => {
    for (const rule of rules) {
      try {
        if (rule.media && rule.media.mediaText && !matchMedia(rule.media.mediaText).matches) continue;
        if (rule.conditionText && rule.constructor && rule.constructor.name === 'CSSContainerRule') continue;
        if (rule.style && rule.selectorText) {
          const value = rule.style.getPropertyValue('min-height');
          if (value && VIEWPORT_UNIT.test(value)) for (const el of mainBoxes) if (el.matches(rule.selectorText)) noteSpacer(el, value.trim());
        }
        if (rule.cssRules && rule.cssRules.length) scanRules(rule.cssRules);
      } catch {
        // A nested selector (`&`) or an unreadable rule: skip it.
      }
    }
  };
  for (const sheet of document.styleSheets) {
    try {
      scanRules(sheet.cssRules);
    } catch {
      // A cross-origin sheet: none on this site.
    }
  }
  for (const el of mainBoxes) if (el.style && VIEWPORT_UNIT.test(el.style.minHeight || '')) noteSpacer(el, el.style.minHeight);
  // The blank band between the last visible content of <main> (text, a control, an image, a drawn box)
  // and the footer's top, in px (negative never: 0 when the footer follows at once).
  let contentBottom = main.getBoundingClientRect().top;
  const contentWalker = document.createTreeWalker(main, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let node = contentWalker.nextNode(); node; node = contentWalker.nextNode()) {
    const el = node.nodeType === 3 ? node.parentElement : node;
    if (!el) continue;
    let box = null;
    if (node.nodeType === 3) {
      if (!node.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      box = range.getBoundingClientRect();
    } else if (el.matches('img, svg, video, picture, canvas, iframe, input, button, select, textarea, hr, [role=img]')) {
      box = el.getBoundingClientRect();
    } else {
      const cs = getComputedStyle(el);
      const drawn = (cs.borderBottomStyle !== 'none' && parseFloat(cs.borderBottomWidth) > 0) || (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') || cs.backgroundImage !== 'none' || cs.boxShadow !== 'none';
      if (drawn) box = el.getBoundingClientRect();
    }
    if (!box || box.width <= 1.5 || box.height <= 1.5) continue;
    if (el.closest('.sr-only, script, style, template') || hiddenByAncestor(el)) continue;
    contentBottom = Math.max(contentBottom, box.bottom);
  }
  const blankBeforeFooter = footer ? Math.max(0, Math.round(footer.getBoundingClientRect().top - contentBottom)) : null;

  /* -- Navigation sizes -- */
  const menuButtons = qa('[data-site-menu]').filter((el) => el.matches('button') || el.querySelector('button')).filter(visible).length;
  const headerChoices = header ? [...new Set(shown.filter((el) => header.contains(el)).map(keyOf))].length : 0;
  const localNavChoices = [...new Set(shown.filter((el) => inLocalNav(el)).map(keyOf))].length;
  const declared = document.querySelector('[data-page-type]');

  return {
    url: location.href,
    title: document.title,
    vw,
    vh,
    declaredType: declared ? declared.getAttribute('data-page-type') : null,
    lang: document.documentElement.lang,
    height: document.documentElement.scrollHeight,
    footerHeight: footer ? Math.round(footer.getBoundingClientRect().height) : null,
    mainHeight: Math.round(main.getBoundingClientRect().height),
    h1: qa('h1').filter(visible).map((el) => text(el).slice(0, 80)),
    firstChoices: firstKeys.length,
    firstChoiceList: firstList,
    pageChoices: new Set(shown.map(keyOf)).size,
    groups: groups.length,
    groupList: groups,
    searchFields: searchFields.length,
    chromeFirst,
    chromeParts,
    alertShown: Boolean(alertStrip && !hiddenByAncestor(alertStrip) && alertStrip.getBoundingClientRect().height > 0),
    localNavDeclared: declaredLocalNav.length > 0,
    small12: small12.length,
    muted14: muted14.length,
    small12Max: maxOf(small12ByScreen),
    muted14Max: maxOf(muted14ByScreen),
    small12First: small12ByScreen[0] || 0,
    muted14First: muted14ByScreen[0] || 0,
    small12Worst: small12.filter((entry) => entry.screen === worstScreen(small12ByScreen)).slice(0, 4).map((entry) => entry.text),
    muted14Worst: muted14.filter((entry) => entry.screen === worstScreen(muted14ByScreen)).slice(0, 4).map((entry) => entry.text),
    tags: shownTags.length,
    tagsPerRowMax,
    tagsFirst,
    tagsDeclared: qa('[data-tag]').length > 0,
    mainRepeats,
    panelRepeats,
    departuresPreviews,
    noticeRepeats,
    legends,
    sourceToggles,
    sourcesDisclosures,
    sectionSources,
    aboutLinks,
    notPublished: notPublishedHosts.length,
    notPublishedBare: notPublishedHosts.filter((entry) => !entry.helpful).length,
    notPublishedSamples: notPublishedHosts.filter((entry) => !entry.helpful).slice(0, 3).map((entry) => entry.text),
    h2: h2.length,
    h2List: h2,
    videos,
    pauses,
    photosFirst: photos,
    answerTop,
    typeSizes: sizes.length,
    typeSizeList: sizes,
    details,
    viewportMinHeights,
    blankBeforeFooter,
    menuButtons,
    headerChoices,
    localNavChoices,
    options: options || null,
  };
}

/** Sticky chrome after scrolling down (BU-5's second row): run after `scrollTo(0, 600)`. */
export function collectSticky() {
  const vh = innerHeight;
  const hidden = (el) => {
    for (let node = el; node && node !== document.documentElement; node = node.parentElement) {
      const cs = getComputedStyle(node);
      if (cs.display === 'none' || cs.visibility === 'hidden' || node.getAttribute('aria-hidden') === 'true') return true;
    }
    return false;
  };
  const header = document.querySelector('[data-site-header]') || document.querySelector('body > header');
  const banner = document.querySelector('[data-concept-banner]') || [...document.querySelectorAll('body > div')].find((div) => div.querySelector('a[href$="/about-this-prototype"]') && !div.querySelector('header') && !div.querySelector('main'));
  const declared = [...document.querySelectorAll('[data-local-nav]')];
  const localNav = declared.length ? declared : [...document.querySelectorAll('[data-airport-chrome="compact"] > *, [data-airport-tabs], main > nav[aria-label]:first-child')];
  const parts = [document.querySelector('[data-alert-strip]'), banner, header, ...localNav, document.querySelector('[data-mobile-bar]')].filter(Boolean);
  const spans = parts
    .filter((el) => !hidden(el))
    .map((el) => el.getBoundingClientRect())
    .filter((box) => box.height > 0.5 && box.bottom > 0 && box.top < vh)
    .map((box) => [Math.max(0, box.top), Math.min(vh, box.bottom)])
    .sort((a, b) => a[0] - b[0]);
  let total = 0;
  let end = -1;
  for (const [from, to] of spans) {
    if (to <= end) continue;
    total += to - Math.max(from, end);
    end = to;
  }
  const others = [...document.querySelectorAll('body *')]
    .filter((el) => !parts.some((part) => part.contains(el) || el.contains(part)))
    .filter((el) => {
      const cs = getComputedStyle(el);
      if (cs.position !== 'sticky' && cs.position !== 'fixed') return false;
      const box = el.getBoundingClientRect();
      return box.height >= 20 && box.width >= innerWidth * 0.5 && box.bottom > 0 && box.top < vh && !hidden(el);
    })
    .map((el) => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''} ${Math.round(el.getBoundingClientRect().height)}px`);
  return { scrollY: Math.round(scrollY), stickyChrome: Math.round(total), otherSticky: others.slice(0, 5), headerState: document.documentElement.getAttribute('data-scroll-chrome') };
}

/* ---- Measuring one page ---------------------------------------------------------------------- */

/**
 * Load `path` (with its locale) in a fresh context of `browser` and measure it.
 * @param {import('@playwright/test').Browser} browser
 * @param {{ base: string, path: string, width: 390 | 1440, airport?: string | null, reducedMotion?: boolean, headers?: Record<string, string>, shot?: string }} job
 */
export async function measureInBrowser(browser, job) {
  const context = await browser.newContext({
    ...VIEWPORTS[job.width],
    colorScheme: 'light',
    reducedMotion: job.reducedMotion === false ? 'no-preference' : 'reduce',
    extraHTTPHeaders: job.headers ?? { 'x-e2e-client-ip': `10.15.${Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}` },
  });
  try {
    const init = storageInit({ airport: job.airport ?? null, reducedMotion: job.reducedMotion !== false });
    await context.addInitScript(init.script, init.arg);
    const page = await context.newPage();
    const result = await measurePage(page, job);
    if (job.shot) await page.screenshot({ path: job.shot, fullPage: true, type: 'jpeg', quality: 60 }).catch(() => {});
    return result;
  } finally {
    await context.close();
  }
}

/**
 * Wait until the page has its settled layout (V2-08, V5-07): the blocks that mount on the client are
 * there and the page height has stopped changing. The flight page's journey block mounts about a second
 * after load (it is 900 to 1,400 px tall), the departures preview of the home and the hubs shows
 * placeholder rows until the feed answers, and Offline access lists the pages saved on this device after
 * hydration. Then `scrollHeight` must be unchanged over two 500 ms polls (at most about 6 s in all).
 * @param {import('@playwright/test').Page} page
 */
export async function settle(page) {
  await page.waitForTimeout(400);
  await page
    .waitForFunction(
      () => {
        const path = location.pathname;
        if (/\/flights\/[^/]+$/.test(path) && document.querySelector('[data-block="flight-card"]') && !document.querySelector('[data-block="journey"]')) return false;
        if (document.querySelector('[data-block="departures-preview"] [role=status]')) return false;
        if (/\/offline\/?$/.test(path) && document.querySelector('[data-offline-saved-pending]')) return false;
        return true;
      },
      null,
      { timeout: 8_000 },
    )
    .catch(() => {});
  let last = -1;
  let stable = 0;
  for (let poll = 0; poll < 12 && stable < 2; poll++) {
    const height = await page.evaluate(() => document.documentElement.scrollHeight).catch(() => -1);
    stable = height === last ? stable + 1 : 0;
    last = height;
    if (stable < 2) await page.waitForTimeout(500);
  }
}

/**
 * Measure an already configured page (the e2e tests call this with their own context): load, settle,
 * measure at scroll 0, then scroll 600 px down for the sticky chrome.
 * @param {import('@playwright/test').Page} page
 * @param {{ base?: string, path: string, width?: number, airport?: string | null }} job
 */
export async function measurePage(page, job) {
  const url = (job.base ?? '') + job.path;
  const response = await page.goto(url, { waitUntil: 'load', timeout: 60_000 });
  await page.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => {});
  await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
  await settle(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  const metrics = await page.evaluate(collectMetrics, { airport: job.airport ?? null });
  // The sticky chrome is read once the page's scripts run: on a page with a local nav, `ScrollChrome`
  // marks `<html data-scroll-chrome>` when it mounts; a scroll made before that is never seen (I4: three
  // corporate pages read "top" at 600 px under three workers, "hidden" when measured alone).
  await page
    .waitForFunction(() => !document.querySelector('[data-local-nav]') || document.documentElement.hasAttribute('data-scroll-chrome'), null, { timeout: 5_000 })
    .catch(() => {});
  await page.evaluate(() => window.scrollTo(0, Math.min(600, document.documentElement.scrollHeight)));
  await page.waitForTimeout(350);
  const sticky = await page.evaluate(collectSticky);
  await page.evaluate(() => window.scrollTo(0, 0));
  const path = new URL(page.url()).pathname;
  const status = response ? response.status() : null;
  const declared = metrics.declaredType && !SCROLL_PAGE_TYPES.has(metrics.declaredType) && Object.prototype.hasOwnProperty.call(BUDGETS, metrics.declaredType) ? metrics.declaredType : null;
  const type = status === 404 ? 'not-found' : declared ?? pageTypeOf(job.path);
  return { ...metrics, ...sticky, path: job.path, finalPath: path, status, type, typeSource: declared ? 'data-page-type' : 'path', width: job.width ?? metrics.vw, airport: job.airport ?? null, langCode: langOf(job.path) };
}

/* ---- Checks ---------------------------------------------------------------------------------- */

/**
 * Every budget check of one measurement: [{ id, label, value, max, pass, should }]. A check with
 * `should: true` reports without failing the run (spec: "should").
 * @param {ReturnType<typeof collectMetrics> & { type: string, width: number, path: string, langCode: string }} m
 * @param {{ demoAlert?: 'home' | 'on' }} [options]
 */
export function checkPage(m, options = {}) {
  const checks = [];
  const add = (id, label, value, max, pass, extra = {}) => checks.push({ id, label, value, max, pass: Boolean(pass), ...extra });
  const type = m.type;
  if (type === 'not-found' || m.status === null || m.status >= 400) return checks;
  const wide = m.width >= 1000;
  const col = wide ? 1 : 0;
  const ms = m.langCode === 'ms';
  const exempt = type === 'design-system';
  const budget = BUDGETS[type];

  // BU-1: page length.
  if (!wide && budget) add('BU-1', 'height', m.height, budget[ms ? 1 : 0], m.height <= budget[ms ? 1 : 0]);
  if (!wide && m.footerHeight !== null && !exempt) add('BU-1f', 'footer', m.footerHeight, PHONE_FOOTER[ms ? 1 : 0], m.footerHeight <= PHONE_FOOTER[ms ? 1 : 0]);
  if (wide && type === 'home') add('BU-1', 'height', m.height, DESKTOP.home, m.height <= DESKTOP.home);
  if (wide && HUB_TYPES.includes(type)) add('BU-1', 'height', m.height, DESKTOP.hub, m.height <= DESKTOP.hub);
  if (wide && m.footerHeight !== null && !exempt) add('BU-1f', 'footer', m.footerHeight, DESKTOP.footer, m.footerHeight <= DESKTOP.footer);

  if (exempt) return checks;

  // Lead amendment L-1 (2026-12-14): no first-screen spacers. No box of <main> carries a viewport-based
  // min-height, and the footer follows the last content at the normal block gap (V2-01, V5-02).
  if (Array.isArray(m.viewportMinHeights)) add('BU-1s', 'viewport min-height in main', m.viewportMinHeights.length, 0, m.viewportMinHeights.length === 0, { detail: m.viewportMinHeights.slice(0, 3).join('; ') });
  if (typeof m.blankBeforeFooter === 'number') add('BU-1b', 'blank band before footer', m.blankBeforeFooter, BLANK_BEFORE_FOOTER, m.blankBeforeFooter <= BLANK_BEFORE_FOOTER);

  // BU-T4's second run (V2-07): MA_DEMO_ALERT is read at build time, so a run with --demo-alert=on
  // against a build made without it would pass vacuously. Every page must show the strip.
  if (options.demoAlert === 'on') add('BU-5a', 'alert strip shown (MA_DEMO_ALERT=on)', m.alertShown ? 'shown' : 'build without MA_DEMO_ALERT=on', 'shown', m.alertShown === true);

  // BU-2: first-screen choices, groups, search fields.
  const fsClass = firstScreenClass(type);
  const fsMax = FIRST_SCREEN[fsClass][col];
  add('BU-2', `choices (${fsClass})`, m.firstChoices, fsMax, m.firstChoices <= fsMax);
  add('BU-2a', 'groups', m.groups, GROUPS_MAX, m.groups <= GROUPS_MAX);
  add('BU-2b', 'search fields', m.searchFields, SEARCH_FIELDS_MAX, m.searchFields <= SEARCH_FIELDS_MAX);

  // BU-5: chrome.
  const column = chromeColumn(type, m.path);
  const chromeMax = CHROME.first[column][col] + (options.demoAlert === 'on' && column !== 'home' ? ALERT_STRIP_PX : 0);
  add('BU-5', `chrome (${column})`, m.chromeFirst, chromeMax, m.chromeFirst <= chromeMax + CHROME_SLACK);
  if (typeof m.stickyChrome === 'number' && m.scrollY >= 590) {
    const stickyMax = CHROME.sticky[column][col];
    add('BU-5s', `sticky (${column})`, m.stickyChrome, stickyMax, m.stickyChrome <= stickyMax + CHROME_SLACK);
  }

  // BU-6: small print, tags, legends, sources, About links, repetition, Not published, h2.
  add('BU-6a', '12px/screen', m.small12Max, SMALL_PRINT.small12PerScreen, m.small12Max <= SMALL_PRINT.small12PerScreen);
  add('BU-6a', '14px muted/screen', m.muted14Max, SMALL_PRINT.muted14PerScreen, m.muted14Max <= SMALL_PRINT.muted14PerScreen);
  add('BU-6b', 'tags/row', m.tagsPerRowMax, SMALL_PRINT.tagsPerRow, m.tagsPerRowMax <= SMALL_PRINT.tagsPerRow);
  add('BU-6b', 'tags 1st', m.tagsFirst, SMALL_PRINT.tagsFirstScreen, m.tagsFirst <= SMALL_PRINT.tagsFirstScreen);
  if (type !== 'about-prototype') add('BU-6c', 'legends', m.legends.length, 0, m.legends.length === 0);
  add('BU-6c', 'N-sources toggles', m.sourceToggles, 0, m.sourceToggles === 0);
  add('BU-6c', 'Sources disclosures', m.sourcesDisclosures, SMALL_PRINT.sourcesDisclosures, m.sourcesDisclosures <= SMALL_PRINT.sourcesDisclosures);
  add('BU-6d', 'About links', m.aboutLinks, SMALL_PRINT.aboutLinks, m.aboutLinks <= SMALL_PRINT.aboutLinks);
  add('BU-6e', 'repeats in main', m.mainRepeats.length, 0, m.mainRepeats.length === 0);
  add('BU-6e', 'same panel', m.panelRepeats.length, 0, m.panelRepeats.length === 0);
  if (type !== 'notices') add('BU-6f', 'notice twice', m.noticeRepeats.length, 0, m.noticeRepeats.length === 0);
  const previewAllowed = type === 'home' || HUB_TYPES.includes(type) ? 1 : 0;
  add('BU-6g', 'departures preview', m.departuresPreviews, previewAllowed, m.departuresPreviews <= previewAllowed);
  add('BU-6h', 'Not published', m.notPublished, SMALL_PRINT.notPublished, m.notPublished <= SMALL_PRINT.notPublished && m.notPublishedBare === 0, { detail: `${m.notPublishedBare} without who to ask` });
  if (SECTION_TYPES.includes(type)) add('BU-6i', 'h2', m.h2, SMALL_PRINT.h2, m.h2 <= SMALL_PRINT.h2);

  // BU-7: media.
  const videoMax = type === 'home' && m.width >= 768 ? MEDIA.videos : 0;
  add('BU-7a', 'video', m.videos, videoMax, m.videos <= videoMax);
  add('BU-7a', 'Pause', m.pauses, MEDIA.pause, m.pauses <= MEDIA.pause);
  const photoMax = SECTION_TYPES.includes(type) ? 0 : MEDIA.firstScreenPhotos;
  // Lead amendment L-4 (2026-12-14): Leadership is exempt from BU-7b; its 4:5 portraits are the page's
  // content (spec 3.26, C1 decision 6).
  if (!BU7B_EXEMPT.has(type)) add('BU-7b', 'photos 1st', m.photosFirst, photoMax, m.photosFirst <= photoMax);

  // BU-8: type sizes (hubs and pickers "should" use at most 6).
  add('BU-8', 'type sizes', m.typeSizes, TYPE_SIZES.max, m.typeSizes <= TYPE_SIZES.max);
  if (HUB_TYPES.includes(type) || type === 'picker' || type === 'flights-picker') add('BU-8s', 'type sizes (hub/picker)', m.typeSizes, TYPE_SIZES.hubsAndPickers, m.typeSizes <= TYPE_SIZES.hubsAndPickers, { should: true });

  // BU-T9: the answer first, on section pages.
  if (SECTION_TYPES.includes(type)) add('BU-T9', 'answer top', m.answerTop ?? 'none', ANSWER_TOP[col], m.answerTop !== null && m.answerTop < ANSWER_TOP[col]);

  // BU-4: navigation sizes (counted from the round-15 attributes; absent before the streams land).
  if (wide) add('BU-4', 'header menus', m.menuButtons, NAV.menus, m.menuButtons === NAV.menus);
  if (isAirportPath(stripLang(m.path)) && type !== 'hub-directory') add('BU-4', 'local nav items', m.localNavDeclared ? m.localNavChoices : 'none', NAV.localNav[col], m.localNavDeclared && m.localNavChoices <= NAV.localNav[col]);
  if (stripLang(m.path).startsWith('/corporate') && type !== 'corp-contact') add('BU-4', 'corporate local nav', m.localNavDeclared ? m.localNavChoices : 'none', NAV.corporateLocalNav, m.localNavDeclared && m.localNavChoices === NAV.corporateLocalNav);
  return checks;
}

/**
 * Checks that compare the two widths of one page (BU-1, BU-T1): no page more than 10 % taller at 1440
 * than at 390, and no `<details>` closed at 390 open at 1440. The design system is exempt.
 */
export function checkPair(phone, desktop) {
  if (!phone || !desktop || phone.type === 'design-system' || phone.type === 'not-found' || desktop.status >= 400 || phone.status >= 400) return [];
  const ratio = desktop.height / phone.height;
  // Lead amendment L-5 (2026-12-14): the terminal map is exempt from BU-1r; the round-12 rule (the
  // drawing is the page, full width, at least 72vh, map.spec.ts:85) wins.
  const ratioExempt = BU1R_EXEMPT.has(phone.type);
  const closedOnPhone = new Set(phone.details.filter((entry) => !entry.open).map((entry) => entry.key.replace(/^\d+:/, '')));
  const openedOnDesktop = desktop.details.filter((entry) => entry.open && closedOnPhone.has(entry.key.replace(/^\d+:/, '')) && entry.shown).map((entry) => entry.key);
  return [
    ...(ratioExempt ? [] : [{ id: 'BU-1r', label: '1440/390 height', value: Number(ratio.toFixed(2)), max: DESKTOP.ratio, pass: ratio <= DESKTOP.ratio }]),
    { id: 'BU-1d', label: 'details open only at 1440', value: openedOnDesktop.length, max: 0, pass: openedOnDesktop.length === 0, detail: openedOnDesktop.slice(0, 3).join('; ') },
  ];
}

/* ---- Running the script ------------------------------------------------------------------------ */

function parseArgs(argv) {
  const args = {};
  for (const arg of argv) {
    const match = /^--([^=]+)(?:=(.*))?$/.exec(arg);
    if (match) args[match[1]] = match[2] ?? true;
  }
  return args;
}

function cell(check) {
  if (!check) return '';
  return `${check.value}/${check.max}${check.pass ? '' : check.should ? '?' : '!'}`;
}

const COLUMNS = [
  ['H', (c) => c.find((x) => x.id === 'BU-1')],
  ['foot', (c) => c.find((x) => x.id === 'BU-1f')],
  ['1st', (c) => c.find((x) => x.id === 'BU-2')],
  ['grp', (c) => c.find((x) => x.id === 'BU-2a')],
  ['srch', (c) => c.find((x) => x.id === 'BU-2b')],
  ['chrome', (c) => c.find((x) => x.id === 'BU-5')],
  ['sticky', (c) => c.find((x) => x.id === 'BU-5s')],
  ['sp12', (c) => c.find((x) => x.label === '12px/screen')],
  ['sp14', (c) => c.find((x) => x.label === '14px muted/screen')],
  ['tag/r', (c) => c.find((x) => x.label === 'tags/row')],
  ['tag1', (c) => c.find((x) => x.label === 'tags 1st')],
  ['leg', (c) => c.find((x) => x.label === 'legends')],
  ['src', (c) => c.find((x) => x.label === 'Sources disclosures')],
  ['about', (c) => c.find((x) => x.label === 'About links')],
  ['rep', (c) => c.find((x) => x.label === 'repeats in main')],
  ['np', (c) => c.find((x) => x.id === 'BU-6h')],
  ['h2', (c) => c.find((x) => x.id === 'BU-6i')],
  ['vid', (c) => c.find((x) => x.label === 'video')],
  ['pause', (c) => c.find((x) => x.label === 'Pause')],
  ['img1', (c) => c.find((x) => x.id === 'BU-7b')],
  ['type', (c) => c.find((x) => x.id === 'BU-8')],
  ['ans', (c) => c.find((x) => x.id === 'BU-T9')],
  ['ratio', (c) => c.find((x) => x.id === 'BU-1r')],
  ['vhmin', (c) => c.find((x) => x.id === 'BU-1s')],
  ['blank', (c) => c.find((x) => x.id === 'BU-1b')],
  ['strip', (c) => c.find((x) => x.id === 'BU-5a')],
];

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const base = String(args.base || 'http://localhost:3100').replace(/\/$/, '');
  const langs = String(args.langs || 'en,ms').split(',');
  const widths = String(args.widths || '390,1440').split(',').map(Number);
  const airports = String(args.airports || 'none,kul').split(',').map((value) => (value === 'none' ? null : value));
  const workers = Math.max(1, Number(args.workers || 2));
  const demoAlert = args['demo-alert'] === 'on' ? 'on' : 'home';
  const pageArg = String(args.pages || 'listed');
  const raw = pageArg === 'listed' ? listedPages() : pageArg === 'types' ? typePages() : pageArg.split(',');
  const paths = [];
  for (const item of raw) {
    if (/^\/(en|ms)(\/|$)/.test(item)) paths.push(item);
    else for (const lang of langs) paths.push(`/${lang}${item === '/' ? '' : item}`);
  }
  const jobs = [];
  const resolved = [];
  for (const path of [...new Set(paths)]) resolved.push(await resolvePath(path, base));
  for (const path of resolved) {
    for (const airport of airports) {
      if (airport && !args['kul-all-langs'] && langOf(path) !== langs[0]) continue;
      for (const width of widths) jobs.push({ base, path, width, airport });
    }
  }
  if (args.shots) mkdirSync(String(args.shots), { recursive: true });
  const browser = await chromium.launch();
  const results = [];
  let next = 0;
  const started = Date.now();
  async function worker() {
    while (next < jobs.length) {
      const job = jobs[next++];
      const shot = args.shots ? join(String(args.shots), `${job.path.replace(/^\//, '').replace(/[/?=&#]/g, '_') || 'root'}-${job.width}${job.airport ? '-' + job.airport : ''}.jpg`) : undefined;
      try {
        const m = await measureInBrowser(browser, { ...job, shot });
        results.push({ job, m, checks: checkPage(m, { demoAlert }) });
      } catch (error) {
        results.push({ job, error: String(error && error.message ? error.message.split('\n')[0] : error) });
      }
      if (!args.quiet) process.stderr.write(`\r${results.length}/${jobs.length} measured`);
    }
  }
  await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, worker));
  await browser.close();
  if (!args.quiet) process.stderr.write(`\n${Math.round((Date.now() - started) / 1000)} s\n`);

  // Pair checks (390 against 1440, same path and context).
  const byKey = new Map(results.filter((r) => r.m).map((r) => [`${r.job.path}|${r.job.airport}|${r.job.width}`, r]));
  for (const r of results) {
    if (!r.m || r.job.width !== 1440) continue;
    const phone = byKey.get(`${r.job.path}|${r.job.airport}|390`);
    if (phone) r.checks.push(...checkPair(phone.m, r.m));
  }

  const order = (r) => [r.job.path.replace(/^\/(en|ms)/, ''), r.job.path.slice(1, 3), r.job.airport ?? '', r.job.width].join('|');
  results.sort((a, b) => (order(a) < order(b) ? -1 : 1));
  const header = ['page', 'w', 'ctx', 'type', ...COLUMNS.map(([name]) => name), 'fail'];
  const rows = [header];
  let failed = 0;
  let failedChecks = 0;
  for (const r of results) {
    if (r.error) {
      rows.push([r.job.path, String(r.job.width), r.job.airport ?? '-', 'ERROR', r.error]);
      failed++;
      continue;
    }
    const binding = r.checks.filter((c) => !c.pass && !c.should);
    if (binding.length) failed++;
    failedChecks += binding.length;
    const status = r.m.status !== 200 ? ` (${r.m.status})` : '';
    rows.push([r.job.path + status, String(r.job.width), r.job.airport ?? '-', r.m.type, ...COLUMNS.map(([, pick]) => cell(pick(r.checks))), String(binding.length)]);
  }
  const widthsOf = header.map((_, i) => Math.max(...rows.map((row) => (row[i] ?? '').length)));
  console.log(rows.map((row) => row.map((value, i) => (value ?? '').padEnd(widthsOf[i])).join(' ')).join('\n'));
  console.log(`\n${results.length} measurements, ${failed} with a failed binding check (${failedChecks} checks). "!" = over budget, "?" = a "should" missed; values are value/max.`);
  if (args.out) {
    writeFileSync(String(args.out), JSON.stringify({ base, demoAlert, measuredAt: new Date().toISOString(), results }, null, 1));
    console.log(`Written ${args.out}`);
  }
  process.exitCode = failed ? 1 : 0;
}

// Run only when started as a script: the e2e tests import this file (Playwright compiles it, so no
// `import.meta` here), and importing must not start a measurement.
if (process.argv[1] && /round15-budgets\.mjs$/.test(process.argv[1])) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 2;
  });
}
