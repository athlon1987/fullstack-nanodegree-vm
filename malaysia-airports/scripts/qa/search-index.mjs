#!/usr/bin/env node
/**
 * Search-index link check: every document in /en/search/index.json and /ms/search/index.json must
 * point at a page that answers 200 (no redirect), and its #fragment, if any, must be an id in that
 * page's server HTML.
 *
 * Round 10 (verification): a "not published" template (`gap-section:` id) is not a page link: the
 * search engine fills its `{airport}` with the airport a query names. Each template is checked filled
 * with every one of the 39 airports instead (the directory's links), so its `{airport}` never reads as
 * a broken link and every link it can produce is checked.
 *
 * Usage: node scripts/qa/search-index.mjs [BASE_URL]   (default http://localhost:3100)
 * Exit code 1 when a document is broken or its anchor is missing.
 */
const BASE = (process.argv[2] || 'http://localhost:3100').replace(/\/$/, '');
const CLIENT_HEADER = 'x-e2e-client-ip';
const ip = () => `10.${1 + Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}.${1 + Math.floor(Math.random() * 250)}`;

const directory = await (await fetch(`${BASE}/en/airports`, { headers: { [CLIENT_HEADER]: ip() } })).text();
// Round 15 (I2): the shell's menus and footer on every page link the national pickers, and
// `/en/map` (Terminal map) has a three-letter path too. Only an airport hub has an `airport:<slug>`
// document in the index, so a slug is kept only when the index names it as an airport.
const enIndex = await (await fetch(`${BASE}/en/search/index.json`, { headers: { [CLIENT_HEADER]: ip() } })).json();
const enList = Array.isArray(enIndex) ? enIndex : enIndex.documents ?? enIndex.docs ?? Object.values(enIndex).find(Array.isArray) ?? [];
const indexed = new Set(enList.map((d) => /^airport:([a-z]{3})$/.exec(String(d.id ?? ''))?.[1]).filter(Boolean));
const airports = [...new Set([...directory.matchAll(/href="\/en\/([a-z]{3})"/g)].map((match) => match[1]))].filter((slug) => indexed.has(slug));

const docs = [];
let templates = 0;
for (const lang of ['en', 'ms']) {
  const res = await fetch(`${BASE}/${lang}/search/index.json`, { headers: { [CLIENT_HEADER]: ip() } });
  const json = await res.json();
  const list = Array.isArray(json) ? json : json.documents ?? json.docs ?? Object.values(json).find(Array.isArray) ?? [];
  for (const d of list) {
    const href = d.href ?? d.url ?? d.path;
    if (String(d.id ?? '').startsWith('gap-section:') && href?.includes('{airport}')) {
      templates++;
      for (const slug of airports) docs.push({ lang, href: href.replaceAll('{airport}', slug), template: d.id });
    } else docs.push({ lang, href });
  }
}
if (airports.length !== 39) console.error(`expected 39 airports from the directory, found ${airports.length}`);

const pages = new Map();
const broken = [];
const missing = [];
for (const d of docs) {
  if (!d.href) {
    broken.push({ ...d, why: 'no href' });
    continue;
  }
  const local = d.href.startsWith('/') && !/^\/(en|ms)(\/|$)/.test(d.href) ? `/${d.lang}${d.href}` : d.href;
  const url = new URL(local, BASE);
  const frag = decodeURIComponent(url.hash.slice(1));
  url.hash = '';
  if (!pages.has(url.href)) {
    const r = await fetch(url.href, { redirect: 'manual', headers: { [CLIENT_HEADER]: ip() } });
    pages.set(url.href, { status: r.status, html: r.status === 200 ? await r.text() : '' });
  }
  const page = pages.get(url.href);
  if (page.status !== 200) broken.push({ href: d.href, status: page.status });
  else if (frag && !page.html.includes(`id="${frag}"`)) missing.push(d.href);
}

console.log(JSON.stringify({
  documents: docs.filter((d) => !d.template).length + templates,
  templates,
  airports: airports.length,
  templateLinks: docs.filter((d) => d.template).length,
  pages: pages.size,
  anchors: docs.filter((d) => d.href && d.href.includes('#')).length,
  broken,
  missingCount: missing.length,
  missing: missing.slice(0, 30),
}, null, 1));
process.exitCode = broken.length || missing.length ? 1 : 0;
