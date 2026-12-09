#!/usr/bin/env node
/**
 * Round 14 logo pipeline, step 2 (spec 8.1 and 8.2): fetch the Wikimedia Commons originals.
 *
 * For every mark in `sources.json` this script reads the Commons file page through the API
 * (`action=query&prop=imageinfo|templates`, the templates being what the file page transcludes),
 * then:
 *   - refuses the file unless its page carries `Template:PD-textlogo` or `Template:PD-shape`, the
 *     machine-readable licence is public domain (`License: pd`), no uploader licence (Creative
 *     Commons, GFDL, "self") is claimed on it (licence laundering, spec 8.1) and no deletion or
 *     copyright-violation template is present;
 *   - records whether the page carries `Template:Trademarked` (the credits treat every mark as a
 *     trademark whatever this says);
 *   - downloads the original, checks its SHA-1 against the API's, and saves it to `raw/<id>.<ext>`
 *     (git-ignored by `scripts/logos/.gitignore`);
 *   - writes `fetched.json`: URL, size, SHA-1, licence tag, trademark template, upload time and the
 *     retrieved date, which `build.mjs` and the credits read.
 *
 * Politeness: API requests at least 3 s apart (titles batched ten to a request), downloads at
 * least 15 s apart, `maxlag=5`; honours HTTP 429/503 and `Retry-After` (never sooner; a block of
 * minutes is waited out at 1.5 times its length); gives up on a file after 12 attempts. The
 * licence check runs for every file before any download, so it completes even under a block.
 * The User-Agent is a plain descriptive client name with no person, e-mail address, project or
 * repository in it; a run that must identify itself further can pass its own in
 * `LOGO_FETCH_USER_AGENT`.
 *
 * Behind an HTTPS proxy Node's fetch needs `NODE_USE_ENV_PROXY=1` (Node 22.21 and later).
 *
 * Thumbnail path (`--thumbs`, round 14 polish F1). `upload.wikimedia.org` answered HTTP 429 to every
 * download of an original for more than twelve hours on 8 and 9 December 2026, while Commons' own
 * thumbnailer (`commons.wikimedia.org/w/thumb.php?f=<file>&w=<width>`) answered. With `--thumbs`
 * every accepted mark whose original is not on disk is fetched as the PNG that Commons renders from
 * the same file (default 640 px wide, `--thumb-width=N`): its file page is checked again first (the
 * same licence verdict, and the SHA-1 of the version Commons will render is the one recorded), the
 * render is saved to `raw/<id>.render.png` and recorded in `fetched.json` beside the original's
 * facts under `render` (URL, size, SHA-1 of the render). `build.mjs` trims and optimises it and the
 * credits add "rendered to PNG by Wikimedia Commons". Renders are requested at least 15 s apart;
 * an HTTP 429 is waited out once per file (Retry-After, at most 15 minutes) and the file is then
 * skipped; a Retry-After longer than 15 minutes stops the run (rerun later: it resumes).
 *
 * Usage: NODE_USE_ENV_PROXY=1 node scripts/logos/fetch.mjs [--only=ak,ek] [--reuse-checks] [--pause-before-downloads=S] [--thumbs[ --thumb-width=640]]
 *   --only      fetch just these ids (the others keep their fetched.json entries)
 *   --thumbs    fetch Commons' PNG renders instead of the originals that are not on disk
 *   --pause-before-downloads=S  wait S seconds between the checks and the first download (to sit
 *               out a rate-limit block left by an earlier run)
 *   --deadline-minutes=N  stop after N minutes; what was not fetched is listed (rerun later)
 *   --reuse-checks  use the file-page answers cached in raw/pages.json by an earlier run with the
 *               same retrieved date (a rerun after a rate-limited download need not ask again)
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const RAW = join(here, 'raw');
const SOURCES = JSON.parse(readFileSync(join(here, 'sources.json'), 'utf8'));
const OUT = join(here, 'fetched.json');

const API = 'https://commons.wikimedia.org/w/api.php';
const USER_AGENT = process.env.LOGO_FETCH_USER_AGENT || 'ConceptPrototypeLogoFetch/1.0 (static logo pipeline; one request every 3 s)';
const GAP_MS = 3000;
const MAX_ATTEMPTS = Number(process.env.LOGO_FETCH_MAX_ATTEMPTS ?? 12);
/** Downloads (upload.wikimedia.org) are spaced further apart than API requests. */
const DOWNLOAD_GAP_MS = 15_000;
const BATCH = 10;
/** Commons' thumbnailer: a PNG render of a file at a given width (the `--thumbs` path). */
const THUMB = 'https://commons.wikimedia.org/w/thumb.php';
/** Renders are spaced at least as far apart as downloads of originals. */
const THUMB_GAP_MS = 15_000;
/** One wait per file on HTTP 429; a longer Retry-After stops the run. */
const THUMB_MAX_WAIT_MS = 15 * 60_000;
/** The date of this run (UTC), recorded as `retrieved` for what this run downloads. */
const TODAY = new Date().toISOString().slice(0, 10);

/** Licence templates this pipeline accepts (spec 8.1). */
const ALLOWED_LICENCES = ['PD-textlogo', 'PD-shape'];
/**
 * A licence the uploader claims on someone else's logo: never accepted. Only top-level templates
 * count: a subpage such as `Template:Cc-by-sa-layout/styles.css` is a stylesheet that other
 * templates (`Logo history`) load, not a licence.
 */
const CLAIMED_LICENCE = /^Template:(Cc-|Cc0|GFDL|Self$|Attribution$|Copyrighted free use|FAL$|Free Art|PD-self|PD-user|Bild-GFDL)[^/]*$/i;
/** The file is up for deletion or flagged as a copyright violation (top-level templates only). */
const DELETION = /^Template:(Delete$|Deletion request|Speedy ?delete|Speedydelete|Copyvio|No permission since|No license since|No source since|Nsd$|Npd$|Nld$)[^/]*$/i;

const args = Object.fromEntries(process.argv.slice(2).map((arg) => arg.replace(/^--/, '').split('=')).map(([k, v]) => [k, v ?? true]));
const only = typeof args.only === 'string' ? new Set(args.only.split(',')) : null;
const thumbs = Boolean(args.thumbs);
const THUMB_WIDTH = Number(args['thumb-width'] ?? 640);

let last = 0;
/** `--deadline-minutes=N`: stop asking after N minutes (the files not fetched by then are listed). */
const DEADLINE = args['deadline-minutes'] ? Date.now() + Number(args['deadline-minutes']) * 60_000 : Infinity;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** One polite GET: spaced GAP_MS from the previous one, retried on 429/503/maxlag with Retry-After. */
async function get(url, { binary = false, gap = GAP_MS } = {}) {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    if (Date.now() > DEADLINE) throw new Error('deadline reached');
    const wait = last + gap - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now();
    let response;
    try {
      response = await fetch(url, { headers: { 'User-Agent': USER_AGENT, 'Api-User-Agent': USER_AGENT }, signal: AbortSignal.timeout(60_000) });
    } catch (error) {
      console.warn(`  network error (attempt ${attempt}): ${error.message}`);
      await sleep(10_000 * attempt);
      continue;
    }
    const retryAfter = Number(response.headers.get('retry-after'));
    if (response.status === 429 || response.status === 503) {
      // Never retry sooner than Retry-After; a long block (minutes) is waited out at 1.5 times its
      // length, so a retry does not land inside a window that every refused request extends.
      const after = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 0;
      const pause = Math.max(after >= 300_000 ? after * 1.5 : after + 2000, 20_000 * attempt);
      console.warn(`  HTTP ${response.status} (attempt ${attempt}), waiting ${Math.round(pause / 1000)} s`);
      await sleep(pause);
      continue;
    }
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
    if (binary) return Buffer.from(await response.arrayBuffer());
    const body = await response.json();
    if (body.error?.code === 'maxlag') {
      const pause = (Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 5) * 1000 + 2000;
      console.warn(`  maxlag (attempt ${attempt}), waiting ${Math.round(pause / 1000)} s`);
      await sleep(pause);
      continue;
    }
    if (body.error) throw new Error(`API error ${body.error.code}: ${body.error.info}`);
    return body;
  }
  throw new Error(`gave up after ${MAX_ATTEMPTS} attempts: ${url}`);
}

/** File-page facts for up to BATCH titles: image info and every transcluded template (all continuation pages). */
async function filePages(titles) {
  const pages = new Map(titles.map((title) => [`File:${title}`, { templates: [], categories: [] }]));
  let cont = {};
  for (;;) {
    const params = new URLSearchParams({
      action: 'query',
      format: 'json',
      formatversion: '2',
      maxlag: '5',
      titles: titles.map((title) => `File:${title}`).join('|'),
      prop: 'imageinfo|templates|categories',
      iiprop: 'url|size|sha1|mime|timestamp|extmetadata',
      iiextmetadatafilter: 'License|LicenseShortName|UsageTerms|Restrictions|Copyrighted',
      tlnamespace: '10',
      tllimit: 'max',
      cllimit: 'max',
      ...cont,
    });
    const body = await get(`${API}?${params}`);
    const normalised = new Map((body.query?.normalized ?? []).map((n) => [n.to, n.from]));
    for (const page of body.query?.pages ?? []) {
      const key = normalised.get(page.title) ?? page.title;
      const entry = pages.get(key) ?? pages.get(page.title);
      if (!entry) throw new Error(`unexpected page in the answer: ${page.title}`);
      entry.title = page.title;
      if (page.missing) entry.missing = true;
      if (page.imageinfo?.[0]) entry.info = page.imageinfo[0];
      for (const template of page.templates ?? []) if (!entry.templates.includes(template.title)) entry.templates.push(template.title);
      for (const category of page.categories ?? []) if (!entry.categories.includes(category.title)) entry.categories.push(category.title);
    }
    if (!body.continue) break;
    cont = body.continue;
  }
  return pages;
}

/** The licence verdict for one file page (spec 8.1). */
function verdict(page) {
  if (page.missing || !page.info) return { ok: false, reason: 'missing on Commons' };
  const tags = ALLOWED_LICENCES.filter((tag) => page.templates.includes(`Template:${tag}`));
  if (tags.length === 0) return { ok: false, reason: 'no PD-textlogo or PD-shape template' };
  const claimed = page.templates.filter((t) => CLAIMED_LICENCE.test(t));
  if (claimed.length) return { ok: false, reason: `uploader licence claimed: ${claimed.join(', ')}` };
  const deletion = page.templates.filter((t) => DELETION.test(t));
  if (deletion.length) return { ok: false, reason: `deletion or copyright flag: ${deletion.join(', ')}` };
  const licence = page.info.extmetadata?.License?.value;
  if (licence !== 'pd') return { ok: false, reason: `machine-readable licence is ${licence ?? 'absent'}, not pd` };
  return { ok: true, licence: tags[0] };
}

const sha1 = (bytes) => createHash('sha1').update(bytes).digest('hex');

/** Write fetched.json in the order of sources.json (after every file, so an interrupted run keeps its progress). */
function save(files) {
  const ordered = Object.fromEntries(SOURCES.logos.filter((logo) => files[logo.id]).map((logo) => [logo.id, files[logo.id]]));
  writeFileSync(OUT, `${JSON.stringify({ $comment: 'Written by scripts/logos/fetch.mjs from the Wikimedia Commons API. Do not edit by hand.', retrieved: SOURCES.retrieved, files: ordered }, null, 2)}\n`);
  return Object.keys(ordered).length;
}

/** The file-page answers of a run (phase 1), cached so a rerun on the same day need not ask again. */
const PAGES = join(RAW, 'pages.json');

function record(logo, page, licence, retrieved = SOURCES.retrieved) {
  const info = page.info;
  const fileUrl = info.url.split('?')[0];
  const ext = fileUrl.split('.').pop().toLowerCase();
  return {
    title: page.title.replace(/^File:/, ''),
    fileUrl,
    descriptionUrl: info.descriptionurl,
    mime: info.mime,
    width: info.width,
    height: info.height,
    bytes: info.size,
    sha1: info.sha1,
    licence,
    licenceShortName: info.extmetadata?.LicenseShortName?.value ?? null,
    trademarkTemplate: page.templates.includes('Template:Trademarked'),
    uploaded: info.timestamp,
    retrieved,
    raw: `raw/${logo.id}.${ext}`,
  };
}

/** Width and height from a PNG's IHDR chunk (null when the bytes are not a PNG). */
function pngSize(bytes) {
  const signature = '89504e470d0a1a0a';
  if (bytes.length < 24 || bytes.subarray(0, 8).toString('hex') !== signature || bytes.subarray(12, 16).toString('latin1') !== 'IHDR') return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

/** The thumbnailer URL for a file title at a width. */
const thumbUrl = (title, width) => `${THUMB}?${new URLSearchParams({ f: title, w: String(width) })}`;

/**
 * One render from Commons' thumbnailer: at least THUMB_GAP_MS after the previous request; on
 * HTTP 429 or 503 one wait of Retry-After (at least a minute, at most 15 minutes) and one retry,
 * then the file is given up (`skip`); a Retry-After over 15 minutes stops the run (`stop`).
 */
async function getThumb(url) {
  let waited = false;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    const wait = last + THUMB_GAP_MS - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now();
    let response;
    try {
      response = await fetch(url, { headers: { 'User-Agent': USER_AGENT, 'Api-User-Agent': USER_AGENT }, signal: AbortSignal.timeout(60_000) });
    } catch (error) {
      console.warn(`  network error (attempt ${attempt}): ${error.message}`);
      await sleep(15_000 * attempt);
      continue;
    }
    if (response.status === 429 || response.status === 503) {
      const retryAfter = Number(response.headers.get('retry-after'));
      const after = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 60_000;
      // Honour Retry-After for every later request too, not only this file's.
      last = Math.max(last, Date.now() + after - THUMB_GAP_MS);
      if (after > THUMB_MAX_WAIT_MS) return { stop: `HTTP ${response.status}, Retry-After ${Math.round(after / 1000)} s (over 15 minutes)` };
      if (waited) return { skip: `HTTP ${response.status} again after one wait` };
      const pause = Math.max(after, 60_000);
      console.warn(`  HTTP ${response.status}, waiting ${Math.round(pause / 1000)} s once for this file`);
      await sleep(pause);
      last = Date.now() - THUMB_GAP_MS;
      waited = true;
      continue;
    }
    if (!response.ok) return { skip: `HTTP ${response.status}` };
    const type = response.headers.get('content-type') ?? '';
    const bytes = Buffer.from(await response.arrayBuffer());
    const size = pngSize(bytes);
    if (!type.startsWith('image/png') || !size) return { skip: `not a PNG (${type})` };
    return { bytes, size };
  }
  return { skip: 'network errors' };
}

/** `--thumbs`: fetch the PNG renders (resumable: a render already on disk with its recorded SHA-1 is kept). */
async function renders(entries, files, previousFiles) {
  const todo = entries.filter(({ logo }) => {
    const before = previousFiles[logo.id];
    const path = before?.render ? join(here, before.raw) : null;
    if (path && existsSync(path) && sha1(readFileSync(path)) === before.render.sha1) {
      files[logo.id] = before;
      console.log(`  ok  ${logo.id.padEnd(18)} render on disk matches its SHA-1`);
      return false;
    }
    return true;
  });
  save(files);
  if (!todo.length) return;
  console.log(`Re-checking ${todo.length} file pages before rendering`);
  const fresh = new Map();
  for (let i = 0; i < todo.length; i += BATCH) for (const [title, page] of await filePages(todo.slice(i, i + BATCH).map(({ logo }) => logo.title))) fresh.set(title, page);
  writeFileSync(join(RAW, 'pages.renders.json'), JSON.stringify({ checked: TODAY, pages: Object.fromEntries(fresh) }));
  const failed = [];
  for (const [index, { logo, page: cachedPage }] of todo.entries()) {
    const page = fresh.get(`File:${logo.title}`);
    const check = verdict(page);
    if (!check.ok) {
      failed.push(`${logo.id}: refused on re-check: ${check.reason}`);
      delete files[logo.id];
      save(files);
      continue;
    }
    if (cachedPage?.info?.sha1 && cachedPage.info.sha1 !== page.info.sha1) console.warn(`  ${logo.id}: the file changed since the cached check (SHA-1 ${cachedPage.info.sha1} → ${page.info.sha1}); using today's check`);
    const fact = record(logo, page, check.licence, TODAY);
    const url = thumbUrl(fact.title, THUMB_WIDTH);
    const got = await getThumb(url);
    if (got.stop) {
      failed.push(`${logo.id}: ${got.stop}; stopped`, ...todo.slice(index + 1).map(({ logo: rest }) => `${rest.id}: not tried (run stopped)`));
      break;
    }
    if (got.skip) {
      failed.push(`${logo.id}: ${got.skip}`);
      continue;
    }
    const raw = `raw/${logo.id}.render.png`;
    writeFileSync(join(here, raw), got.bytes);
    files[logo.id] = {
      ...fact,
      raw,
      categories: page.categories,
      render: { url, by: 'Wikimedia Commons thumbnailer (thumb.php)', mime: 'image/png', width: got.size.width, height: got.size.height, bytes: got.bytes.length, sha1: sha1(got.bytes), sourceSha1: page.info.sha1 },
    };
    save(files);
    console.log(`  ok  ${logo.id.padEnd(18)} ${check.licence.padEnd(12)} render ${String(got.size.width).padStart(4)} x ${String(got.size.height).padEnd(4)} ${got.bytes.length} B  ${new Date().toISOString().slice(11, 19)}`);
  }
  const count = save(files);
  console.log(`Wrote ${count} entries to fetched.json`);
  if (failed.length) {
    console.error(`Not rendered ${failed.length}:\n  ${failed.join('\n  ')}`);
    process.exitCode = 1;
  }
}

async function main() {
  mkdirSync(RAW, { recursive: true });
  const previous = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { files: {} };
  const files = { ...previous.files };
  const todo = SOURCES.logos.filter((logo) => !only || only.has(logo.id));
  const refused = [];

  // Phase 1: every file page through the API (a few batched requests), so the licence re-check
  // is complete even if the downloads are held up by rate limits. `--reuse-checks` reads the
  // answers cached by an earlier run on the same retrieved date instead.
  const cached = args['reuse-checks'] && existsSync(PAGES) ? JSON.parse(readFileSync(PAGES, 'utf8')) : null;
  const pages = new Map(cached?.retrieved === SOURCES.retrieved ? Object.entries(cached.pages) : []);
  const missing = todo.filter((logo) => !pages.has(`File:${logo.title}`));
  if (missing.length) console.log(`Checking ${missing.length} file pages on Commons as "${USER_AGENT}"`);
  for (let i = 0; i < missing.length; i += BATCH) {
    const answered = await filePages(missing.slice(i, i + BATCH).map((logo) => logo.title));
    for (const [title, page] of answered) pages.set(title, page);
    writeFileSync(PAGES, JSON.stringify({ retrieved: SOURCES.retrieved, pages: Object.fromEntries(pages) }));
  }
  const accepted = [];
  for (const logo of todo) {
    const page = pages.get(`File:${logo.title}`);
    const check = verdict(page);
    if (check.ok) accepted.push({ logo, page, licence: check.licence });
    else {
      refused.push(`${logo.id} (${logo.title}): ${check.reason}`);
      delete files[logo.id];
    }
  }
  save(files);
  console.log(`  ${accepted.length} accepted, ${refused.length} refused`);

  // Phase 2a: originals already on disk (an earlier run) whose bytes match the API's SHA-1.
  const toDownload = [];
  for (const entry of accepted) {
    const { logo, page, licence } = entry;
    const fact = record(logo, page, licence);
    const rawPath = join(here, fact.raw);
    if (existsSync(rawPath) && sha1(readFileSync(rawPath)) === fact.sha1) {
      files[logo.id] = fact;
      console.log(`  ok  ${logo.id.padEnd(18)} ${licence.padEnd(12)} local copy matches SHA-1`);
    } else toDownload.push(entry);
  }
  save(files);

  // Phase 2b (--thumbs): Commons' PNG render of each file not on disk, after a fresh check of its
  // file page (the version Commons renders now must be the one checked).
  if (thumbs) {
    await renders(toDownload, files, previous.files);
    return;
  }

  // Phase 2b: download the rest (upload.wikimedia.org), DOWNLOAD_GAP_MS apart.
  const pause = Number(args['pause-before-downloads'] ?? 0);
  if (pause > 0 && toDownload.length) {
    console.log(`  pausing ${pause} s before ${toDownload.length} downloads`);
    await sleep(pause * 1000);
  }
  const failed = [];
  for (const { logo, page, licence } of toDownload) {
    const fact = record(logo, page, licence);
    try {
      const bytes = await get(fact.fileUrl, { binary: true, gap: DOWNLOAD_GAP_MS });
      if (sha1(bytes) !== fact.sha1) throw new Error(`SHA-1 mismatch (got ${sha1(bytes)}, API says ${fact.sha1})`);
      writeFileSync(join(here, fact.raw), bytes);
    } catch (error) {
      failed.push(`${logo.id}: ${error.message}`);
      continue;
    }
    files[logo.id] = fact;
    save(files);
    console.log(`  ok  ${logo.id.padEnd(18)} ${licence.padEnd(12)} ${String(fact.width).padStart(5)} x ${String(fact.height).padEnd(5)} ${fact.bytes} B  tm=${fact.trademarkTemplate}  ${new Date().toISOString().slice(11, 19)}`);
  }

  const count = save(files);
  console.log(`Wrote ${count} entries to fetched.json`);
  if (refused.length) console.error(`Refused ${refused.length}:\n  ${refused.join('\n  ')}`);
  if (failed.length) console.error(`Not downloaded ${failed.length}:\n  ${failed.join('\n  ')}`);
  if (refused.length || failed.length) process.exitCode = 1;
}

await main();
