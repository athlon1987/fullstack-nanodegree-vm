/**
 * Round 15, step S0.1 (docs/design/round15-spec.md 7.4, 8.4): writes the two completeness fixtures from
 * a production build of the round-14 code (HEAD 93494fd) and the content layer it was built from.
 *
 *   e2e/fixtures/round14-urls.txt    CM-T3: every URL that build answered, from its ROUTE LIST, not the
 *                                    sitemap: every prerendered path (prerender-manifest.json), every
 *                                    parameterless route (app-path-routes-manifest.json), every
 *                                    coming-soon URL (39 airports x 8 sections less the ones with content),
 *                                    SITEMAP_EXCLUDED, one flight-detail URL per board airport, every JSON
 *                                    and plan route, every SHORTCUTS and AIRPORT_SHORTCUTS source and every
 *                                    legacy redirect source; both locales. Each line: the URL, the status it
 *                                    answered with (redirects not followed) and, for a redirect, where to.
 *   e2e/fixtures/round14-facts.json  CM-T8: every record of each airport's facilities (lounges, hotels and
 *                                    rest areas included), outlets, published places (the directory and
 *                                    Malaysia Airports' lists), transport options, car parks and notices,
 *                                    the network notices, and every corporate fact (figures, history,
 *                                    ownership, profile, brand, group companies, agreements, recognition,
 *                                    projects, traffic, sustainability, accreditations, identity, media,
 *                                    news, leaders, report years): its id, the words that show it, and the
 *                                    page of that build where its words (or its id attribute) were found.
 *
 * Usage (from the malaysia-airports folder, with that build served):
 *   npx tsx scripts/qa/round15-fixtures.ts --dist=.next-r15m1 --base=http://localhost:3710
 *   [--only=urls|facts] [--out=e2e/fixtures]
 * The facts step reads the English server HTML of every page in the URL fixture that answered 200, so
 * run the URL step first (or together). Prints what it wrote and every record no page showed.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { AIRPORTS, airportsWithContent, getAirport, getAirportContent, NETWORK_NOTICES, DEMO_ALERTS } from '@/content';
import {
  BRAND_FACTS,
  CARBON_ACCREDITATIONS,
  CORPORATE_IDENTITY,
  CORPORATE_KEY_FIGURES,
  CORPORATE_MILESTONES,
  GROUP_COMPANIES,
  MEDIA_ITEMS,
  NETWORK_PROJECTS,
  NEWS_ITEMS,
  OPERATING_AGREEMENT_FACTS,
  OWNERSHIP_FACTS,
  PROFILE_FACTS,
  RECOGNITION_FACTS,
  REPORT_LIBRARY,
  SUSTAINABILITY_TARGETS,
  TRAFFIC_FIGURES,
  TRAFFIC_RELEASE_PATTERN,
  type CorporateFact,
} from '@/content/corporate';
import { LEADERS } from '@/content/leadership';
import { getPlaces } from '@/content/places';
import { formatMillions, formatPeriod } from '@/components/corporate/corporate-data.server';
import { airportSections } from '@/components/shell/sections.server';
import { getT } from '@/lib/i18n';
import { demoFlightsForDate } from '@/lib/providers/demo-flights';
import { DEMO_AIRPORT_SLUGS } from '@/lib/providers/demo-routes';
import { legacyMappings, LEGACY_AIRPORTS } from '@/lib/seo/legacy-redirects';
import { AIRPORT_SHORTCUTS, SHORTCUTS } from '@/lib/seo/shortcut-redirects';
import { SITEMAP_EXCLUDED } from '@/lib/seo/site-routes';
import { normaliseText, pageIndex, readUrlFixture, recordOnPage, type FactRecord, type PageIndex } from '../../e2e/support/round15';

const args = Object.fromEntries(process.argv.slice(2).map((arg) => {
  const match = /^--([^=]+)(?:=(.*))?$/.exec(arg);
  return match ? [match[1], match[2] ?? 'true'] : [arg, 'true'];
})) as Record<string, string>;
const DIST = args.dist ?? '.next';
const BASE = (args.base ?? 'http://localhost:3100').replace(/\/$/, '');
const OUT = args.out ?? join('e2e', 'fixtures');
const ONLY = args.only;
const LANGS = ['en', 'ms'] as const;
const SECTIONS = ['flights', 'map', 'facilities', 'transport', 'parking', 'shop-dine', 'lounges', 'transit'] as const;
/** The e2e suite's day: flight pages of a past day keep answering, so the fixture does not go stale. */
const FLIGHT_DAY = '2026-11-18';
const FLIGHT_INSTANT = new Date('2026-11-18T09:40:00+08:00');
const ip = () => `10.16.${Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}`;

async function pool<T, R>(items: readonly T[], size: number, work: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await work(items[index]);
    }
  }));
  return results;
}

/* ---- URLs ----------------------------------------------------------------------------------- */

function urlGroups(): [string, string[]][] {
  const both = (path: string) => LANGS.map((lang) => `/${lang}${path === '/' ? '' : path}`);
  const prerender = JSON.parse(readFileSync(join(DIST, 'prerender-manifest.json'), 'utf8')) as { routes: Record<string, unknown> };
  const appRoutes = JSON.parse(readFileSync(join(DIST, 'app-path-routes-manifest.json'), 'utf8')) as Record<string, string>;
  const groups: [string, string[]][] = [];
  groups.push(['routes with a catch-all, one sample each', ['/api/nope', '/en/no-such-page', '/ms/no-such-page', '/no-such-file.txt']]);
  const comingSoon: string[] = [];
  for (const airport of AIRPORTS) {
    const offered = airportSections(airport.slug);
    for (const section of SECTIONS) if (!offered.includes(section)) comingSoon.push(...both(`/${airport.slug}/${section}`));
  }
  groups.push(['coming-soon pages (39 airports x 8 sections without content)', comingSoon]);
  groups.push(['SITEMAP_EXCLUDED', SITEMAP_EXCLUDED.flatMap((path) => both(path))]);
  groups.push(['a not-published redirect with its parameters', both('/airports/not-published?airport=pen&section=shop-dine')]);
  const flights = DEMO_AIRPORT_SLUGS.flatMap((slug) => {
    const flight = demoFlightsForDate(slug, FLIGHT_DAY, 'd', FLIGHT_INSTANT)[0];
    return flight ? both(`/${slug}/flights/${flight.id}`) : [];
  });
  groups.push([`one flight detail per board airport (${DEMO_AIRPORT_SLUGS.length}, departures of ${FLIGHT_DAY})`, flights]);
  const json: string[] = [];
  json.push(...both('/search/index.json'), ...both('/concierge/knowledge.json'));
  for (const slug of airportsWithContent()) json.push(...both(`/journey/content/${slug}`));
  for (const slug of airportsWithContent()) for (const map of getAirportContent(slug)?.maps ?? []) json.push(...both(`/${slug}/map/plan/${map.terminal}`));
  for (const slug of DEMO_AIRPORT_SLUGS) json.push(...both(`/${slug}/flights/feed?date=${FLIGHT_DAY}&dir=d`));
  json.push(...both(`/flights/feed?date=${FLIGHT_DAY}&dir=d&airports=${DEMO_AIRPORT_SLUGS.join(',')}`));
  json.push(...both('/opengraph-image.png'));
  groups.push(['JSON, feed, plan and image routes', json]);
  groups.push(['SHORTCUTS sources', SHORTCUTS.flatMap(({ from }) => both(from))]);
  groups.push(['AIRPORT_SHORTCUTS sources (every airport)', AIRPORTS.flatMap((airport) => AIRPORT_SHORTCUTS.flatMap(({ from }) => both(`/${airport.slug}/${from}`)))]);
  groups.push(['legacy redirect sources', [...legacyMappings().flatMap((mapping) => both(mapping.from)), ...LEGACY_AIRPORTS.flatMap((airport) => both(`/${airport.legacy}/a-page-the-old-site-had`))]]);
  const parameterless = Object.values(appRoutes).filter((route) => !route.replace(/^\/\[lang\]/, '').includes('[')).flatMap((route) => (route.startsWith('/[lang]') ? both(route.slice('/[lang]'.length) || '/') : [route]));
  groups.push(['routes without parameters (app-path-routes-manifest.json)', parameterless.sort()]);
  // Every other prerendered path (pages, hubs, sections, outlets, guides, topics, news, icons, sitemap):
  // the groups above already hold the coming-soon pages and the other prerendered paths they name.
  groups.push(['prerendered (prerender-manifest.json), the rest', Object.keys(prerender.routes).filter((path) => !path.includes('[')).sort()]);
  // First group wins: each URL once. Next.js's own internal routes (`/_not-found`, `/_global-error`) are
  // not site URLs: they redirect to a locale and answer 404 even at HEAD, so they are left out.
  const seen = new Set<string>();
  for (const [, urls] of groups) for (const url of urls) if (url.startsWith('/_')) seen.add(url);
  return groups.map(([name, urls]) => [name, urls.filter((url) => (seen.has(url) ? false : (seen.add(url), true)))] as [string, string[]]);
}

async function probe(url: string): Promise<{ status: number; location: string | null }> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(BASE + url, { redirect: 'manual', headers: { 'x-e2e-client-ip': ip() } });
      await response.arrayBuffer();
      const raw = response.headers.get('location');
      let location: string | null = null;
      if (raw) {
        const target = new URL(raw, BASE + url);
        location = target.origin === new URL(BASE).origin ? target.pathname + target.search + target.hash : target.href;
      }
      return { status: response.status, location };
    } catch (error) {
      if (attempt === 2) throw error;
    }
  }
  throw new Error('unreachable');
}

async function writeUrls(): Promise<void> {
  const groups = urlGroups();
  const lines = [
    '# Round 15, CM-T3 (docs/design/round15-spec.md 8.4): every URL the round-14 build (HEAD 93494fd) answered,',
    '# from its route list, both locales. Written by scripts/qa/round15-fixtures.ts (step S0.1); do not edit by hand.',
    `# Probed at ${new Date().toISOString().slice(0, 10)} against a production build, redirects not followed.`,
    '# Each line: URL, the status it answered with, and for a redirect its Location.',
  ];
  let total = 0;
  const statuses: Record<string, number> = {};
  for (const [name, urls] of groups) {
    const results = await pool(urls, 8, probe);
    lines.push('', `# group: ${name} (${urls.length})`);
    urls.forEach((url, index) => {
      const { status, location } = results[index];
      statuses[status] = (statuses[status] ?? 0) + 1;
      lines.push(location ? `${url} ${status} ${location}` : `${url} ${status}`);
    });
    total += urls.length;
    console.log(`${name}: ${urls.length}`);
  }
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, 'round14-urls.txt'), lines.join('\n') + '\n');
  console.log(`round14-urls.txt: ${total} URLs, by status ${JSON.stringify(statuses)}`);
}

/* ---- Facts ---------------------------------------------------------------------------------- */

type Draft = Omit<FactRecord, 'foundAtHead' | 'via'> & { hints: string[]; context?: string[] };

function factDrafts(): Draft[] {
  const drafts: Draft[] = [];
  const t = getT('en');
  for (const slug of airportsWithContent()) {
    const content = getAirportContent(slug)!;
    const at = (...paths: string[]) => paths.map((path) => `/en/${slug}${path}`);
    for (const facility of content.facilities) {
      const kind = facility.category === 'lounge' || facility.category === 'hotel' || facility.category === 'rest' ? `facility-${facility.category}` : 'facility';
      drafts.push({ kind, id: facility.id, airport: slug, needles: [facility.name.en], context: facility.locationNote ? [facility.locationNote.en] : undefined, hints: at('/facilities', '/lounges', '/transit', '/map', '') });
    }
    for (const outlet of content.outlets) drafts.push({ kind: 'outlet', id: outlet.id, airport: slug, needles: [outlet.name], hints: at('/shop-dine', `/shop-dine/${outlet.slug}`) });
    for (const option of content.transport) drafts.push({ kind: 'transport', id: option.id, airport: slug, needles: [option.name.en], hints: at('/transport', '/transit', '') });
    for (const park of content.carParks) drafts.push({ kind: 'car-park', id: park.id, airport: slug, needles: [park.name.en], hints: at('/parking', '') });
    // Round 15 verify (V3-01, S0-3): the fixture also holds `car-park-attribute` records (bays, features and
    // announced rate bands, each with its car park's name as context), written by hand from the round-14 page
    // text the verifiers recorded. Regenerating the fixture drops them: carry them over.
    for (const notice of content.notices) drafts.push({ kind: 'notice', id: notice.id, airport: slug, needles: [notice.title.en], hints: ['/en/notices', ...at('')] });
    for (const place of content.maps.length ? getPlaces(slug) : []) {
      // "Heinemann Duty Free (S5-1a-01a)": the directory names the brand and shows the lot apart.
      const lot = /^(.*\S)\s+\(([A-Za-z0-9-]+)\)$/.exec(place.name.en);
      drafts.push({ kind: `place-${place.group}`, id: place.id, airport: slug, needles: lot ? [place.name.en, lot[1]] : [place.name.en], context: [place.asPublished?.location, place.location.en].filter((value): value is string => Boolean(value)), hints: at('/shop-dine', '/facilities', '/lounges', '/map', '/transport') });
    }
  }
  for (const notice of [...NETWORK_NOTICES, ...DEMO_ALERTS]) drafts.push({ kind: notice.provenance === 'demo' ? 'notice-demo' : 'notice', id: notice.id, needles: [notice.title.en], hints: ['/en/notices', '/en'] });

  const corporate = ['/en/corporate', '/en/corporate/about', '/en/corporate/network', '/en/corporate/governance', '/en/corporate/sustainability', '/en/corporate/business', '/en/corporate/careers', '/en/corporate/news', '/en/corporate/leadership', '/en/corporate/contact', '/en/help/contact'];
  const fact = (kind: string, item: CorporateFact) => drafts.push({ kind, id: item.id, needles: [item.label.en], context: [item.value.en], hints: corporate });
  for (const item of CORPORATE_KEY_FIGURES) fact('corporate-figure', item);
  for (const item of OWNERSHIP_FACTS) fact('corporate-ownership', item);
  for (const item of PROFILE_FACTS) fact('corporate-profile', item);
  for (const item of Object.values(BRAND_FACTS)) fact('corporate-brand', item);
  for (const item of GROUP_COMPANIES) fact('corporate-group-company', item);
  for (const item of OPERATING_AGREEMENT_FACTS) fact('corporate-agreement', item);
  for (const item of RECOGNITION_FACTS) fact('corporate-recognition', item);
  for (const item of SUSTAINABILITY_TARGETS) fact('corporate-sustainability', item);
  for (const item of CORPORATE_IDENTITY) fact('corporate-identity', item);
  fact('corporate-traffic', TRAFFIC_RELEASE_PATTERN);
  for (const project of NETWORK_PROJECTS) {
    drafts.push({ kind: 'corporate-project', id: project.id, needles: [project.title.en], hints: corporate });
    for (const item of project.facts) fact('corporate-project-fact', item);
  }
  for (const item of CORPORATE_MILESTONES) drafts.push({ kind: 'corporate-milestone', id: item.id, needles: [item.title.en], hints: corporate });
  for (const item of TRAFFIC_FIGURES) drafts.push({ kind: 'corporate-traffic', id: item.id, needles: [formatMillions(item.millions, 'en', t, item.qualifier)], context: [formatPeriod(item.period, 'en', t)], hints: corporate });
  for (const item of CARBON_ACCREDITATIONS) {
    const airport = getAirport(item.airport);
    drafts.push({ kind: 'corporate-accreditation', id: `aca-${item.airport}-level-${item.level}`, needles: [airport?.shortName ?? item.airport], context: [item.levelName?.en ?? `Level ${item.level}`], hints: corporate });
  }
  for (const item of MEDIA_ITEMS) drafts.push({ kind: 'corporate-media', id: item.slug, needles: [item.title.en], hints: ['/en/corporate/news', '/en/corporate', `/en/corporate/news/${item.slug}`] });
  for (const item of NEWS_ITEMS) drafts.push({ kind: 'corporate-news', id: item.slug, needles: [item.title.en], hints: ['/en/corporate/news', `/en/corporate/news/${item.slug}`, '/en/corporate'] });
  for (const leader of LEADERS) drafts.push({ kind: 'corporate-leader', id: leader.id, needles: [leader.name], hints: ['/en/corporate/leadership', '/en/corporate/about', '/en/corporate'] });
  for (const year of REPORT_LIBRARY) drafts.push({ kind: 'corporate-report-year', id: `reports-${year.year}`, needles: [year.year], context: ['Annual report'], hints: ['/en/corporate/governance', '/en/corporate/about'] });
  return drafts;
}

async function writeFacts(): Promise<void> {
  const urls = readUrlFixture(join(OUT, 'round14-urls.txt'));
  const pages = [...new Set(urls.filter((row) => row.status === 200 && row.url.startsWith('/en') && !/\.(json|png|xml|txt)|\/feed|\/plan\//.test(row.url)).map((row) => row.url))];
  console.log(`reading ${pages.length} English pages`);
  const html = new Map<string, PageIndex>();
  await pool(pages, 6, async (path) => {
    const response = await fetch(BASE + path, { headers: { 'x-e2e-client-ip': ip() } });
    const body = await response.text();
    if ((response.headers.get('content-type') ?? '').includes('html')) html.set(path, pageIndex(body));
  });
  const drafts = factDrafts();
  const records: FactRecord[] = [];
  const missing: string[] = [];
  for (const draft of drafts) {
    const order = [...draft.hints.filter((path) => html.has(path)), ...[...html.keys()].filter((path) => !draft.hints.includes(path))];
    let found: string | null = null;
    let via: 'id' | 'text' | undefined;
    let context: string[] | undefined;
    const bare = { kind: draft.kind, id: draft.id, needles: draft.needles, foundAtHead: null };
    // First the page that shows the record's words with one of its context strings (location, value,
    // period), so the record cannot be satisfied later by an unrelated record that shares its name;
    // then any page with its words (no context kept); then its id attribute.
    for (const candidate of (draft.context ?? []).map(normaliseText).filter((value) => value.length >= 2)) {
      if (found) break;
      for (const path of order) {
        if (recordOnPage({ ...bare, context: [candidate] }, html.get(path)!, false)) {
          found = path;
          via = 'text';
          context = [candidate];
          break;
        }
      }
    }
    for (const path of found ? [] : order) {
      if (recordOnPage(bare, html.get(path)!, false)) {
        found = path;
        via = 'text';
        break;
      }
    }
    if (!found) {
      for (const path of order) {
        if (recordOnPage(bare, html.get(path)!, true)) {
          found = path;
          via = 'id';
          break;
        }
      }
    }
    if (!found) missing.push(`${draft.kind} ${draft.id} (${draft.needles[0]})`);
    records.push({ kind: draft.kind, id: draft.id, ...(draft.airport ? { airport: draft.airport } : {}), needles: draft.needles, ...(context ? { context } : {}), foundAtHead: found, ...(via ? { via } : {}) });
  }
  const counts: Record<string, number> = {};
  for (const record of records) counts[record.kind] = (counts[record.kind] ?? 0) + 1;
  const fixture = {
    generated: new Date().toISOString().slice(0, 10),
    source: 'HEAD 93494fd content layer, checked against its production build (English server HTML); scripts/qa/round15-fixtures.ts, step S0.1',
    counts,
    notFoundAtHead: missing.length,
    records,
  };
  writeFileSync(join(OUT, 'round14-facts.json'), JSON.stringify(fixture, null, 1) + '\n');
  console.log(`round14-facts.json: ${records.length} records, ${missing.length} not shown by any page at HEAD`);
  for (const line of missing) console.log(`  not found: ${line}`);
}

async function main(): Promise<void> {
  if (ONLY !== 'facts') await writeUrls();
  if (ONLY !== 'urls') await writeFacts();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
