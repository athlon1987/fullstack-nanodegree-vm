/**
 * Round 15 (docs/design/round15-spec.md, step S0.1): what the round-15 specs share.
 *
 *  - page lists: spec 8's listed pages (`LISTED_PAGES`), every guide, the pages of each type;
 *  - viewport presets (`VIEWPORTS`: 390 x 844 with touch, 1440 x 900) and storage presets (light theme,
 *    reduced motion, KLIA chosen before load: `prepareContext`);
 *  - the budget table and the measurement itself, imported from scripts/qa/round15-budgets.mjs so that
 *    the script and the tests cannot disagree (`measurePage`, `checkPage`, `checkPair`,
 *    `expectBudgets`);
 *  - the server-HTML helpers the completeness tests use (`fetchHtml`, `htmlText`, `htmlIds`), and the
 *    readers of the two fixtures written by scripts/qa/round15-fixtures.ts from HEAD 93494fd's build:
 *    e2e/fixtures/round14-urls.txt (every URL that answered then, with its status) and
 *    e2e/fixtures/round14-facts.json (every fact record and where it was found).
 *
 * Pure helpers (no test hooks run on import), so the fixture generator can import them too.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { APIRequestContext, BrowserContext, Page } from '@playwright/test';
import {
  AIRPORT_KEY,
  AIRPORT_SLUGS,
  BOARD_AIRPORTS,
  BUDGETS,
  CHROME,
  CORPORATE_PATHS,
  FIRST_SCREEN,
  GUIDE_SLUGS,
  LISTED_PAGES,
  NEXT_FLIGHT,
  OFFERED,
  PICKER_PATHS,
  PREFERENCES_KEY,
  PREFERENCES_REDUCED,
  SAMPLE_FLIGHT,
  SAMPLE_NEWS,
  SAMPLE_OUTLET,
  VIEWPORTS,
  checkPage as checkPageUntyped,
  checkPair as checkPairUntyped,
  listedPages,
  measurePage as measurePageUntyped,
  pageTypeOf,
  resolvePath,
  stripLang,
  typePages,
} from '../../scripts/qa/round15-budgets.mjs';

export {
  AIRPORT_SLUGS,
  BOARD_AIRPORTS,
  BUDGETS,
  CHROME,
  CORPORATE_PATHS,
  FIRST_SCREEN,
  GUIDE_SLUGS,
  LISTED_PAGES,
  NEXT_FLIGHT,
  OFFERED,
  PICKER_PATHS,
  SAMPLE_FLIGHT,
  SAMPLE_NEWS,
  SAMPLE_OUTLET,
  VIEWPORTS,
  listedPages,
  pageTypeOf,
  resolvePath,
  stripLang,
  typePages,
};

export type Lang = 'en' | 'ms';
export type Width = 390 | 1440;
export const LANGS: readonly Lang[] = ['en', 'ms'];
export const WIDTHS: readonly Width[] = [390, 1440];

/** A path without its locale (`/kul/transport`, `/`) in a language: `/en/kul/transport`, `/ms`. */
export function localised(path: string, lang: Lang): string {
  return `/${lang}${path === '/' ? '' : path}`;
}

/** One check of the budget script. */
export interface BudgetCheck {
  id: string;
  label: string;
  value: number | string;
  max: number;
  pass: boolean;
  should?: boolean;
  detail?: string;
}

/** The measurement `measurePage` returns (the fields the tests read; the script returns more). */
export interface Measurement {
  path: string;
  finalPath: string;
  status: number | null;
  type: string;
  width: number;
  langCode: Lang;
  height: number;
  footerHeight: number | null;
  firstChoices: number;
  firstChoiceList: string[];
  groups: number;
  groupList: string[];
  searchFields: number;
  chromeFirst: number;
  stickyChrome: number;
  small12Max: number;
  muted14Max: number;
  tagsPerRowMax: number;
  tagsFirst: number;
  mainRepeats: string[];
  panelRepeats: string[];
  departuresPreviews: number;
  legends: string[];
  sourceToggles: number;
  sourcesDisclosures: number;
  aboutLinks: number;
  notPublished: number;
  notPublishedBare: number;
  h2: number;
  videos: number;
  pauses: number;
  photosFirst: number;
  answerTop: number | null;
  typeSizes: number;
  details: { key: string; open: boolean; shown: boolean }[];
  menuButtons: number;
  localNavChoices: number;
  localNavDeclared: boolean;
  /** Lead amendment L-1: boxes of <main> with a viewport-based min-height (none allowed). */
  viewportMinHeights: string[];
  /** Lead amendment L-1: the blank band between the last content of <main> and the footer, in px. */
  blankBeforeFooter: number | null;
  alertShown: boolean;
}

/** The script's checks of one measurement (BU-1 to BU-8, BU-T9), typed for the tests. */
export const checkPage = checkPageUntyped as unknown as (measurement: Measurement, options?: { demoAlert?: 'home' | 'on' }) => BudgetCheck[];
/** The checks that compare a page at 390 and 1440 (height ratio, details open only on desktop). */
export const checkPair = checkPairUntyped as unknown as (phone: Measurement, desktop: Measurement) => BudgetCheck[];
/** Load and measure a page in an already prepared context (see `prepareContext`). */
export const measurePage = measurePageUntyped as unknown as (page: Page, job: { path: string; width?: number; airport?: string | null; base?: string }) => Promise<Measurement>;

/* ---- Contexts -------------------------------------------------------------------------------- */

/** A distinct client address per request, so the per-route rate limits never show up as failures. */
export function clientIp(): string {
  return `10.15.${Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}`;
}

/** Context options for a width: the spec's 390 x 844 phone with touch, or 1440 x 900; light, reduced motion. */
export function contextOptions(width: Width) {
  return { ...VIEWPORTS[width], colorScheme: 'light' as const, reducedMotion: 'reduce' as const, extraHTTPHeaders: { 'x-e2e-client-ip': clientIp() } };
}

/**
 * Storage before the first script: light theme and the site's reduced-motion setting, and either no
 * airport (a first visit) or `airport` chosen (KLIA, terminal All, is `{ airport: 'kul' }`).
 */
export async function prepareContext(context: BrowserContext, { airport = null as string | null } = {}): Promise<void> {
  await context.addInitScript(
    ({ preferencesKey, preferences, airportKey, chosen }) => {
      try {
        localStorage.setItem(preferencesKey, JSON.stringify(preferences));
        if (chosen) localStorage.setItem(airportKey, JSON.stringify({ airport: chosen }));
        else localStorage.removeItem(airportKey);
      } catch {
        // Storage can be unavailable: the page then renders its defaults.
      }
    },
    { preferencesKey: PREFERENCES_KEY, preferences: PREFERENCES_REDUCED, airportKey: AIRPORT_KEY, chosen: airport },
  );
}

/** The binding checks that failed, as readable lines (`BU-1 height 9591/2800`). */
export function failedChecks(checks: BudgetCheck[], ids?: readonly string[]): string[] {
  return checks.filter((check) => !check.pass && !check.should && (!ids || ids.includes(check.id))).map((check) => `${check.id} ${check.label} ${check.value}/${check.max}${check.detail ? ` (${check.detail})` : ''}`);
}

/* ---- Server HTML ----------------------------------------------------------------------------- */

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', middot: '·', shy: '' };

/** Decode HTML character references. */
export function decodeEntities(value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === '#') {
      const point = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(point) ? String.fromCodePoint(point) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

/** Text for matching: soft hyphens and zero-width characters out, spaces collapsed, curly quotes straight. */
export function normaliseText(value: string): string {
  return value
    .replace(/[­​-‍⁠﻿]/g, '')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[\s  ]+/g, ' ')
    .trim();
}

/**
 * The text content of server HTML, for "is this fact on the page": scripts (the RSC payload), styles
 * and comments removed, tags replaced by spaces, entities decoded. Text inside closed `<details>` and
 * `hidden` elements stays (it is in the HTML and found by find-in-page). The accessible names written
 * as `alt`, `aria-label` and `title` attributes are appended after the text, each as its own segment
 * (the shops directory names a brand by its logo's `alt`).
 */
export function htmlText(html: string): string {
  const withoutCode = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, '');
  const names = [...withoutCode.matchAll(/\s(?:alt|aria-label|title)="([^"]+)"/g)].map((match) => match[1]);
  const text = withoutCode.replace(/<[^>]+>/g, ' ');
  return normaliseText(decodeEntities([text, ...names].join(' | ')));
}

/** Every `id` attribute in server HTML. */
export function htmlIds(html: string): Set<string> {
  const ids = new Set<string>();
  for (const match of html.matchAll(/\sid="([^"]+)"/g)) ids.add(decodeEntities(match[1]));
  return ids;
}

/** A page ready for `recordOnPage`: its text, lower-cased, and its id attributes. */
export interface PageIndex {
  text: string;
  ids: Set<string>;
}

export function pageIndex(html: string): PageIndex {
  return { text: htmlText(html).toLowerCase(), ids: htmlIds(html) };
}

/** Fetch a page's server HTML without following redirects. */
export async function fetchHtml(request: APIRequestContext, url: string): Promise<{ status: number; location: string | null; html: string }> {
  const response = await request.get(url, { maxRedirects: 0, headers: { 'x-e2e-client-ip': clientIp() }, failOnStatusCode: false, timeout: 60_000 });
  const location = response.headers()['location'] ?? null;
  const type = response.headers()['content-type'] ?? '';
  const html = type.includes('html') ? await response.text() : '';
  return { status: response.status(), location, html };
}

/* ---- Fixtures --------------------------------------------------------------------------------- */

export const FIXTURES_DIR = join(__dirname, '..', 'fixtures');

/** One line of round14-urls.txt: the URL, its status at HEAD 93494fd and, for a redirect, where it went. */
export interface UrlFixture {
  url: string;
  status: number;
  location: string | null;
  group: string;
}

/** Read e2e/fixtures/round14-urls.txt (`# group` comment lines name the group of the lines below). */
export function readUrlFixture(file = join(FIXTURES_DIR, 'round14-urls.txt')): UrlFixture[] {
  const rows: UrlFixture[] = [];
  let group = '';
  for (const raw of readFileSync(file, 'utf8').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#')) {
      const named = /^#\s*group:\s*(.+)$/.exec(line);
      if (named) group = named[1].trim();
      continue;
    }
    const [url, status, location] = line.split(/\s+/);
    rows.push({ url, status: Number(status), location: location ?? null, group });
  }
  return rows;
}

/** One fact record of round14-facts.json. */
export interface FactRecord {
  kind: string;
  id: string;
  airport?: string;
  /** Strings any one of which (or `id="…"`) shows the record is on a page. */
  needles: string[];
  /**
   * Strings that must also be on that page (a location, a value, a period), so that a record cannot be
   * satisfied by another that shares its name ("Prayer room"). Kept only where HEAD showed them.
   */
  context?: string[];
  /** Where the record was found at HEAD 93494fd (server HTML, English); null when no page showed it. */
  foundAtHead: string | null;
  via?: 'id' | 'text';
}

export interface FactsFixture {
  generated: string;
  source: string;
  counts: Record<string, number>;
  records: FactRecord[];
}

export function readFactsFixture(file = join(FIXTURES_DIR, 'round14-facts.json')): FactsFixture {
  return JSON.parse(readFileSync(file, 'utf8')) as FactsFixture;
}

/**
 * Is the record on this page? By any needle in the page's text (needles and text normalised the same
 * way, case ignored: the directory sets "TEALIVE" as "Tealive"); by its id attribute only when `allowId` (a record found at HEAD by its words must still be
 * found by its words, so an element that merely keeps the id does not count).
 */
export function recordOnPage(record: FactRecord, page: PageIndex, allowId = record.via === 'id'): 'id' | 'text' | null {
  const contextShown = (record.context ?? []).every((value) => page.text.includes(normaliseText(value).toLowerCase()));
  for (const needle of record.needles) {
    const value = normaliseText(needle).toLowerCase();
    if (value.length >= 2 && contextShown && page.text.includes(value)) return 'text';
  }
  // Round 15 (I2): stream B's rows show an official location in readable words ("CONTACT PIER
  // DOMESTIC, CPD-3-A03" reads "Gates, Contact Pier, domestic area …, lot CPD-3-A03") and a name and
  // its destination as two parts ("BAS.MY bus S08 (KK Sentral)" reads "BAS.MY bus S08 · KK Sentral").
  // The record is still found by its words: the name (brackets ignored) with every word of its
  // location, lot codes included, within one row's reach of it (600 characters either side); a lot
  // written short ("& L35") may read in full ("MTB-5-L35").
  for (const needle of record.needles) {
    const value = looseWords(needle).join(' ');
    if (value.length < 2) continue;
    const context = (record.context ?? []).flatMap(looseWords);
    if (wordsNear(looseWords(page.text).join(' '), value, context)) return 'text';
  }
  if (allowId && page.ids.has(record.id)) return 'id';
  return null;
}

/** Lower-cased words of a text (letters, digits and inner hyphens or dots, as in "MTB-3-A21" or "BAS.MY"); one-character words and dashes dropped. */
function looseWords(value: string): string[] {
  return normaliseText(value)
    .toLowerCase()
    .split(/[^\p{L}\p{N}.-]+/u)
    .map((word) => word.replace(/^[.-]+|[.-]+$/g, ''))
    .filter((word) => word.length >= 2);
}

/** Is `needle` in `text` with every one of `words` within `span` characters of one of its places? */
function wordsNear(text: string, needle: string, words: readonly string[], span = 600): boolean {
  for (let at = text.indexOf(needle); at >= 0; at = text.indexOf(needle, at + 1)) {
    const window = ` ${text.slice(Math.max(0, at - span), at + needle.length + span)} `;
    // A word may also be one end of a hyphenated lot code: "CPI" in "CPI-4", "A09" in "SAT-M-A09".
    if (words.every((word) => window.includes(` ${word} `) || window.includes(` ${word}-`) || window.includes(`-${word} `))) return true;
  }
  return false;
}
