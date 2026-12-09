#!/usr/bin/env node
/**
 * Round 14 logo pipeline, step 3 (spec 8.2): sanitise, trim and optimise the fetched originals,
 * write them to `src/assets/logos/**`, and generate `src/content/logos.generated.ts`.
 *
 * For each SVG in `fetched.json` (originals in `raw/`, from fetch.mjs):
 *   (a) Sanitise. The file is REJECTED if it has a `<script>`, an `on*` event attribute, a
 *       `<foreignObject>`, an `<image>`, animation elements, live `<text>` (it would render in a
 *       fallback font), an external or `data:` reference in `href`/`url()`, `@import` or
 *       `javascript:`. A DOCTYPE is dropped when it is a plain public declaration (Adobe Illustrator
 *       writes one); one with an internal subset is accepted only when the subset holds nothing but
 *       simple text entities (`<!ENTITY ns_svg "http://…">`), which are expanded first; anything
 *       else (external, parameter or nested entities) is rejected. `<metadata>`, `sodipodi:*`,
 *       `inkscape:*` and editor data are removed by SVGO.
 *   (b) Trim: optimise it once finely, render it in Playwright Chromium, read the bounding box
 *       of the drawn pixels (alpha > 0, so strokes, clips and masks count and invisible helper
 *       shapes do not), and set `viewBox` to that box plus 1 % of its width and height on each side.
 *   (c) Optimise the trimmed drawing with SVGO 4.1.0 (`preset-default`, which keeps `viewBox`;
 *       `removeDimensions`, `removeTitle`, `removeXlink`, plus `removeScripts` and
 *       `removeRasterImages` as a second guard) at the finest decimal precision (from about
 *       1/10,000 of the drawing's long side) that keeps the file within 6 KB, but never so coarse
 *       that rounding moves a point by more than 0.1 CSS px at the largest size the mark is shown
 *       (`fitLogo` in the boxes of its kind: the board plates for airlines, the tile and the outlet
 *       page for shops). The trim is then measured again and must not have moved.
 *   (d) Check the output again against the reject list, and that it is at most 6 KB.
 *   (e) Write `src/assets/logos/airlines/{id}.svg` or `src/assets/logos/brands/{id}.svg` (no hash
 *       in the name: Next.js adds one when it serves the static import from /_next/static/media).
 * A PNG original (Air Borneo) is trimmed to its drawn pixels, resized to 360 px wide (3× the wide
 * board plate) and saved as an 8-bit palette PNG of at most 20 KB.
 * A Commons PNG render (`render` in fetched.json, from `fetch.mjs --thumbs`; round 14 polish F1) is
 * trimmed to its drawn pixels (alpha > 0), given the same 1 % padding, resized to twice the largest
 * size the mark is ever drawn at (`fitLogo` in its kind's boxes; never enlarged) and saved as a
 * palette PNG with alpha of at most 12 KB where it can be (fewer colours first, never below 32). The
 * render must have a transparent ground (a one-ink mark is its alpha channel used as a mask).
 * Finally `src/content/logos.generated.ts` records each file's Commons facts and owner, and
 * `logos-airlines.generated.ts` and `logos-brands.generated.ts` import every file statically with its
 * ratio and size (one module per kind, so the board's client code carries no shop files).
 *
 * SVGO: the app's own `svgo@4.1.0`, an exact devDependency (spec 9.2, installed by Stream A in
 * A0); the script refuses any other version.
 *
 * Usage: node scripts/logos/build.mjs   (rebuilds every mark; about a minute)
 *        node scripts/logos/build.mjs --check <out-dir> airline|brand <file.svg>…
 *          runs (a) to (d) on candidate files and writes the results to <out-dir>, without
 *          touching the app: for vetting a file before it goes into sources.json
 */
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const svgo = require('svgo');
if (svgo.VERSION !== '4.1.0') throw new Error(`svgo 4.1.0 required (the app's devDependency), found ${svgo.VERSION}`);
const sharp = require('sharp');
const { chromium } = require('playwright');
const { BOXES, fitLogo } = await import('../../src/lib/logos/fit.ts');

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const ASSETS = join(root, 'src', 'assets', 'logos');
const GENERATED = join(root, 'src', 'content', 'logos.generated.ts');
/**
 * The file tables, one module per kind (round 14 polish F1): the board's client code imports only
 * the airline table and never the shops' 33 PNG imports (each carries Next.js's blur placeholder),
 * and the directory's tiles get their marks from the server. `logos.generated.ts` re-exports both.
 */
const GENERATED_FILES = { airline: join(root, 'src', 'content', 'logos-airlines.generated.ts'), brand: join(root, 'src', 'content', 'logos-brands.generated.ts') };
const SOURCES = JSON.parse(readFileSync(join(here, 'sources.json'), 'utf8'));
const FETCHED_PATH = join(here, 'fetched.json');
const FETCHED = existsSync(FETCHED_PATH) ? JSON.parse(readFileSync(FETCHED_PATH, 'utf8')) : { files: {} };

const MAX_SVG_BYTES = 6 * 1024;
const MAX_PNG_BYTES = 20 * 1024;
/**
 * Marks allowed over 6 KB, with their own limit (the same table as src/content/logos.test.ts).
 * Lead decision of 8 December 2026 (round14-b.md): Emirates' calligraphy cannot be simplified
 * without redrawing it, so its SVG may be up to 20 KB; it is one immutable-cached file.
 */
const SVG_LIMIT_EXCEPTIONS = { ek: 20 * 1024 };
const svgLimit = (id) => SVG_LIMIT_EXCEPTIONS[id] ?? MAX_SVG_BYTES;
const PNG_WIDTH = 360;
/** Commons renders: the size a shipped render aims for (lead, polish F1), and twice the largest display. */
const MAX_RENDER_BYTES = 12 * 1024;
const RENDER_SCALE = 2;
const PAD = 0.01;
const RENDER_LONG_SIDE = 1600;


/** Constructs never allowed in a shipped SVG (the same list as src/content/logos.test.ts). */
const REJECT = [
  [/<script\b/i, 'script element'],
  [/\son[a-z-]*\s*=/i, 'event handler attribute'],
  [/<foreignObject\b/i, 'foreignObject'],
  [/<image\b/i, 'image element'],
  [/<(?:animate|animateMotion|animateTransform|set|handler|listener|iframe|embed|object|audio|video|canvas)\b/i, 'active or embedded element'],
  [/<text\b|<tspan\b|<textPath\b/i, 'live text (needs outlines)'],
  [/<!DOCTYPE/i, 'DOCTYPE'],
  [/<!ENTITY/i, 'ENTITY'],
  [/\bhref\s*=\s*["'](?!#)/i, 'external or data href'],
  [/url\(\s*["']?(?!#)/i, 'external or data url()'],
  [/@import/i, '@import'],
  [/javascript:/i, 'javascript: URL'],
];

const problemsOf = (text) => REJECT.filter(([pattern]) => pattern.test(text)).map(([, label]) => label);

/** Drop the XML declaration and a DOCTYPE; expand simple internal text entities; reject anything else. */
function prepare(text) {
  let out = text.replace(/^﻿/, '').replace(/<\?xml[^>]*\?>/i, '');
  const doctype = out.match(/<!DOCTYPE\s+svg\b([^[>]*)(?:\[([\s\S]*?)\])?\s*>/i);
  if (doctype) {
    const subset = doctype[2] ?? '';
    const entities = new Map();
    const rest = subset.replace(/<!ENTITY\s+([A-Za-z_][\w.-]*)\s+"([^"<&%]*)"\s*>/g, (_, name, value) => {
      entities.set(name, value);
      return '';
    });
    if (rest.replace(/<!--[\s\S]*?-->/g, '').trim() !== '') throw new Error('DOCTYPE internal subset holds more than simple text entities');
    out = out.replace(doctype[0], '');
    for (const [name, value] of entities) out = out.split(`&${name};`).join(value);
  }
  if (/<!DOCTYPE|<!ENTITY/i.test(out)) throw new Error('unexpected DOCTYPE or ENTITY');
  // Any remaining entity reference must be one of XML's five or a character reference.
  const unknown = out.match(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);)[^;\s]*;/i);
  if (unknown) throw new Error(`unknown entity ${unknown[0]}`);
  return out;
}

const UNIT_PX = { px: 1, pt: 4 / 3, pc: 16, mm: 96 / 25.4, cm: 96 / 2.54, in: 96, '': 1 };

/** The root `<svg>` element's attributes. */
function rootAttributes(text) {
  const tag = text.match(/<svg\b[^>]*>/i);
  if (!tag) throw new Error('no <svg> root');
  const attrs = {};
  for (const m of tag[0].matchAll(/([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) attrs[m[1]] = m[3] ?? m[4];
  return { tag: tag[0], attrs };
}

/** Make sure the root has a viewBox (from width and height, in px, when it has none). */
function ensureViewBox(text) {
  const { tag, attrs } = rootAttributes(text);
  if (attrs.viewBox) return text;
  const size = (value) => {
    const m = String(value ?? '').trim().match(/^([\d.]+)\s*(px|pt|pc|mm|cm|in)?$/i);
    if (!m) throw new Error(`root has no viewBox and no usable width/height (${value})`);
    return Number(m[1]) * UNIT_PX[(m[2] ?? '').toLowerCase()];
  };
  const viewBox = `0 0 ${size(attrs.width)} ${size(attrs.height)}`;
  return text.replace(tag, tag.replace(/<svg\b/i, `<svg viewBox="${viewBox}"`));
}

const parseViewBox = (text) => {
  const { attrs } = rootAttributes(text);
  const parts = String(attrs.viewBox).trim().split(/[\s,]+/).map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n)) || parts[2] <= 0 || parts[3] <= 0) throw new Error(`bad viewBox ${attrs.viewBox}`);
  return parts;
};

/** Decimal places that keep about 1/10,000 of the drawing's long side. */
const precisionFor = (viewBox) => Math.min(5, Math.max(0, Math.ceil(4 - Math.log10(Math.max(viewBox[2], viewBox[3])))));

function optimise(text, precision) {
  return svgo.optimize(text, {
    multipass: true,
    floatPrecision: precision,
    plugins: [
      'preset-default',
      'removeDimensions',
      'removeTitle',
      'removeXlink',
      'removeScripts',
      'removeRasterImages',
    ],
  }).data;
}

/** Replace the root viewBox. */
function withViewBox(text, viewBox, precision) {
  const { tag } = rootAttributes(text);
  const round = (n) => Number(n.toFixed(Math.max(precision, 1)));
  const value = viewBox.map(round).join(' ');
  const next = tag.replace(/\sviewBox\s*=\s*("[^"]*"|'[^']*')/i, ` viewBox="${value}"`);
  return text.replace(tag, next);
}

/** Bounding box of the drawn pixels of an SVG, in its viewBox units, measured in Chromium. */
async function drawnBox(page, text) {
  const viewBox = parseViewBox(text);
  const scale = RENDER_LONG_SIDE / Math.max(viewBox[2], viewBox[3]);
  const width = Math.max(1, Math.round(viewBox[2] * scale));
  const height = Math.max(1, Math.round(viewBox[3] * scale));
  const dataUrl = `data:image/svg+xml;base64,${Buffer.from(text).toString('base64')}`;
  const box = await page.evaluate(
    async ({ dataUrl, width, height }) => {
      const img = new Image();
      img.width = width;
      img.height = height;
      img.src = dataUrl;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, width, height);
      const { data } = ctx.getImageData(0, 0, width, height);
      let left = width, top = height, right = -1, bottom = -1, opaqueCorners = 0;
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          if (data[(y * width + x) * 4 + 3] > 0) {
            if (x < left) left = x;
            if (x > right) right = x;
            if (y < top) top = y;
            if (y > bottom) bottom = y;
          }
        }
      }
      for (const [x, y] of [[0, 0], [width - 1, 0], [0, height - 1], [width - 1, height - 1]]) if (data[(y * width + x) * 4 + 3] > 250) opaqueCorners += 1;
      return { left, top, right, bottom, opaqueCorners };
    },
    { dataUrl, width, height },
  );
  if (box.right < 0) throw new Error('nothing is drawn');
  const s = width / viewBox[2];
  const x = viewBox[0] + box.left / s;
  const y = viewBox[1] + box.top / s;
  const w = (box.right + 1 - box.left) / s;
  const h = (box.bottom + 1 - box.top) / s;
  return { viewBox: [x - w * PAD, y - h * PAD, w * (1 + 2 * PAD), h * (1 + 2 * PAD)], opaqueCorners: box.opaqueCorners };
}

/** Boxes each kind of mark is shown in (spec 5.3 and 6.2). */
const BOXES_FOR = { airline: ['boardStacked', 'boardWide'], brand: ['tile', 'outletPage'] };

/** The largest size (CSS px, long side) a mark of this ratio is ever drawn at, from `fitLogo`. */
function largestDisplay(kind, ratio) {
  const sizes = BOXES_FOR[kind].map((name) => fitLogo(ratio, BOXES[name])).filter(Boolean);
  return sizes.length ? Math.max(...sizes.map((size) => Math.max(size.w, size.h))) : 0;
}

/** The largest width and height (CSS px) a mark of this ratio is drawn at, from `fitLogo` in its kind's boxes. */
function largestBox(kind, ratio) {
  const sizes = BOXES_FOR[kind].map((name) => fitLogo(ratio, BOXES[name])).filter(Boolean);
  return { w: Math.max(0, ...sizes.map((size) => size.w)), h: Math.max(0, ...sizes.map((size) => size.h)) };
}

/**
 * A Commons PNG render: trim to the drawn pixels (alpha > 0), pad 1 %, resize to twice the largest
 * size it is shown at (never enlarged), palette PNG with alpha, as few colours as needed to keep
 * 12 KB (down to 32). Refuses a render without a transparent ground.
 */
async function buildRender(logo, raw) {
  const { data, info } = await sharp(raw).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  let left = width, top = height, right = -1, bottom = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * channels + 3] > 0) {
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
  }
  if (right < 0) throw new Error('nothing is drawn');
  // A white ground is the renderer's background, not the mark (a one-ink mask of it would be a
  // solid block): refused. Opaque coloured corners are a filled shape (illy's square): allowed, and
  // such a mark must not be one ink (logos.test.ts checks `mono: false`).
  const corners = [[0, 0], [width - 1, 0], [0, height - 1], [width - 1, height - 1]].map(([x, y]) => data.subarray((y * width + x) * channels, (y * width + x) * channels + 4));
  const opaque = corners.filter((px) => px[3] > 250);
  if (opaque.filter((px) => px[0] > 240 && px[1] > 240 && px[2] > 240).length >= 3) throw new Error('the render has a white ground');
  const filledShape = opaque.length >= 3;
  const w = right + 1 - left;
  const h = bottom + 1 - top;
  const padX = Math.max(1, Math.round(w * PAD));
  const padY = Math.max(1, Math.round(h * PAD));
  const ratio = (w + 2 * padX) / (h + 2 * padY);
  const shown = largestBox(logo.kind, ratio);
  if (shown.w === 0) throw new Error(`too wide for every box it is shown in (${ratio.toFixed(1)}:1): the typographic plate`);
  // Twice the largest drawn width, or twice the largest drawn height (whichever asks more), never enlarged.
  const target = Math.min(w + 2 * padX, Math.ceil(RENDER_SCALE * Math.max(shown.w, shown.h * ratio)));
  const padded = await sharp(raw)
    .extract({ left, top, width: w, height: h })
    .extend({ top: padY, bottom: padY, left: padX, right: padX, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();
  let colours = 256;
  for (;;) {
    const png = await sharp(padded).resize({ width: target }).png({ palette: true, colours, effort: 10, compressionLevel: 9 }).toBuffer({ resolveWithObject: true });
    if (png.data.length <= MAX_RENDER_BYTES || colours <= 32) {
      return { data: png.data, bytes: png.data.length, ratio: png.info.width / png.info.height, width: png.info.width, height: png.info.height, colours, source: { width, height }, shown, filledShape };
    }
    colours = Math.floor(colours / 2);
  }
}

async function buildSvg(page, logo, raw) {
  const prepared = ensureViewBox(prepare(raw.toString('utf8')));
  const problems = problemsOf(prepared);
  if (problems.length) throw new Error(`rejected: ${problems.join(', ')}`);
  // 1. Optimise finely (about 1/10,000 of the long side) and trim to the drawn pixels.
  const start = precisionFor(parseViewBox(prepared));
  const trimmed = await drawnBox(page, optimise(prepared, start));
  const [, , w, h] = trimmed.viewBox;
  const ratio = w / h;
  // 2. Re-optimise the trimmed drawing at the finest precision that keeps the file within 6 KB,
  //    but never so coarse that rounding moves a point by more than 0.1 CSS px at the largest size
  //    the mark is shown (fitLogo in its kind's boxes): step / 2 × display / long side ≤ 0.1.
  const longSide = Math.max(w, h);
  const display = largestDisplay(logo.kind, ratio) || longSide;
  const coarsest = (0.2 * longSide) / display;
  const source = withViewBox(prepared, trimmed.viewBox, start);
  let precision = start;
  let out = optimise(source, precision);
  while (Buffer.byteLength(out) > svgLimit(logo.id) && precision > 0 && 10 ** -(precision - 1) <= coarsest) {
    precision -= 1;
    out = optimise(source, precision);
  }
  // 3. The drawn box must now fill the viewBox (less the padding), and the output pass the checks.
  const check = await drawnBox(page, out);
  const drift = Math.max(...check.viewBox.map((v, i) => Math.abs(v - trimmed.viewBox[i]) / longSide));
  if (drift > 0.01) throw new Error(`trim did not settle (drift ${drift.toFixed(4)})`);
  const after = problemsOf(out);
  if (after.length) throw new Error(`output rejected: ${after.join(', ')}`);
  return { text: out, bytes: Buffer.byteLength(out), ratio, viewBox: trimmed.viewBox, opaqueCorners: trimmed.opaqueCorners, precision, display };
}

async function buildPng(raw) {
  const trimmed = await sharp(raw).ensureAlpha().trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
  const { width, height } = trimmed.info;
  // 1 % padding on every side, as for SVGs, then 360 px wide.
  const padX = Math.round(width * PAD);
  const padY = Math.round(height * PAD);
  const padded = await sharp(trimmed.data).extend({ top: padY, bottom: padY, left: padX, right: padX, background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  const meta = await sharp(padded).metadata();
  let colours = 128;
  for (;;) {
    const png = await sharp(padded).resize({ width: PNG_WIDTH }).png({ palette: true, colours, effort: 10, compressionLevel: 9 }).toBuffer({ resolveWithObject: true });
    if (png.data.length <= MAX_PNG_BYTES || colours <= 16) return { data: png.data, bytes: png.data.length, ratio: meta.width / meta.height, width: png.info.width, height: png.info.height, colours };
    colours = Math.floor(colours / 2);
  }
}

const relativeAsset = (logo, ext) => `${logo.kind === 'airline' ? 'airlines' : 'brands'}/${logo.id}.${ext}`;
const identifier = (id) => `logo_${id.replace(/[^a-z0-9]/gi, '_')}`;
/** A TypeScript string literal in the repository's style (single quotes). */
const quote = (text) => `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
/** Array items on lines of at most 100 characters (or inline when there are none). */
const wrap = (items) => {
  if (items.length === 0) return '';
  const lines = [];
  let line = '';
  for (const item of items) {
    if (line && line.length + item.length + 2 > 96) {
      lines.push(line);
      line = '';
    }
    line += `${item}, `;
  }
  lines.push(line);
  return `\n${lines.map((l) => `  ${l.trimEnd()}`).join('\n')}\n`;
};
/** An object key: bare when it is an identifier, quoted otherwise. */
const key = (text) => (/^[A-Za-z_$][\w$]*$/.test(text) ? text : quote(text));

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const results = new Map();
  const failures = [];
  const pending = [];
  /** Fetched originals that could not be shipped (over the size limit, rejected by the sanitiser): id → reason. */
  const unbuilt = new Map();

  for (const logo of SOURCES.logos) {
    const fetched = FETCHED.files[logo.id];
    if (!fetched) {
      pending.push(logo.id);
      continue;
    }
    const raw = readFileSync(join(here, fetched.raw));
    try {
      if (fetched.render) {
        const png = await buildRender(logo, raw);
        const file = join(ASSETS, relativeAsset(logo, 'png'));
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, png.data);
        results.set(logo.id, { ext: 'png', file: relativeAsset(logo, 'png'), ratio: png.ratio, bytes: png.bytes, width: png.width, height: png.height });
        const over = `${png.bytes > MAX_RENDER_BYTES ? `  OVER ${MAX_RENDER_BYTES} B` : ''}${png.filledShape ? '  filled shape (mono: false)' : ''}`;
        console.log(`  ${logo.id.padEnd(18)} render ${png.source.width}×${png.source.height} → ${png.width}×${png.height}  ratio ${png.ratio.toFixed(2).padStart(6)}  shown up to ${png.shown.w.toFixed(0)}×${png.shown.h.toFixed(0)}  ${String(png.bytes).padStart(5)} B  (${png.colours} colours)${over}`);
      } else if (fetched.mime === 'image/png') {
        const png = await buildPng(raw);
        if (png.bytes > MAX_PNG_BYTES) throw new Error(`PNG is ${png.bytes} B, over ${MAX_PNG_BYTES}`);
        const file = join(ASSETS, relativeAsset(logo, 'png'));
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, png.data);
        results.set(logo.id, { ext: 'png', file: relativeAsset(logo, 'png'), ratio: png.ratio, bytes: png.bytes, width: png.width, height: png.height });
        console.log(`  ${logo.id.padEnd(18)} png  ${png.width}×${png.height}  ratio ${png.ratio.toFixed(2)}  ${png.bytes} B  (${png.colours} colours)`);
      } else {
        const svg = await buildSvg(page, logo, raw);
        if (svg.bytes > svgLimit(logo.id)) throw new Error(`SVG is ${svg.bytes} B after optimising, over ${svgLimit(logo.id)}`);
        const file = join(ASSETS, relativeAsset(logo, 'svg'));
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, svg.text);
        const [, , w, h] = svg.viewBox;
        results.set(logo.id, { ext: 'svg', file: relativeAsset(logo, 'svg'), ratio: svg.ratio, bytes: svg.bytes, width: Number(w.toFixed(2)), height: Number(h.toFixed(2)) });
        const warn = svg.opaqueCorners >= 3 ? '  WARNING: opaque corners (background shape?)' : '';
        console.log(`  ${logo.id.padEnd(18)} svg  raw ${String(raw.length).padStart(6)} B → ${String(svg.bytes).padStart(5)} B  ratio ${svg.ratio.toFixed(2).padStart(6)}  p${svg.precision}${warn}`);
      }
    } catch (error) {
      failures.push(`${logo.id} (${fetched.title}): ${error.message}`);
      unbuilt.set(logo.id, error.message);
    }
  }
  await browser.close();

  // Remove files of marks that are no longer in the list.
  const wanted = new Set([...results.values()].map((r) => r.file));
  for (const dir of ['airlines', 'brands']) {
    const full = join(ASSETS, dir);
    if (!existsSync(full)) continue;
    for (const name of readdirSync(full)) if (!wanted.has(`${dir}/${name}`)) rmSync(join(full, name));
  }

  writeGenerated(results, unbuilt);
  console.log(`\n${results.size} marks written to ${relative(root, ASSETS)} and ${relative(root, GENERATED)}`);
  if (pending.length) console.log(`${pending.length} pending (not in fetched.json; rerun fetch.mjs): ${pending.join(', ')}`);
  if (failures.length) {
    console.error(`${failures.length} not written:\n  ${failures.join('\n  ')}`);
    process.exitCode = 1;
  }
}

function writeGenerated(results, unbuilt) {
  const logos = SOURCES.logos.filter((logo) => results.has(logo.id));
  const importsOf = (kind) => logos.filter((logo) => logo.kind === kind).map((logo) => `import ${identifier(logo.id)} from '@/assets/logos/${results.get(logo.id).file}';`);
  const asset = (logo) => {
    const r = results.get(logo.id);
    return `  ${key(logo.id)}: { src: ${identifier(logo.id)}, file: ${quote(r.file)}, ratio: ${Number(r.ratio.toFixed(4))}, width: ${r.width}, height: ${r.height}, bytes: ${r.bytes} },`;
  };
  const source = (logo) => {
    const f = FETCHED.files[logo.id];
    const entry = {
      kind: logo.kind,
      ...(logo.code ? { iata: logo.code } : {}),
      owner: logo.owner,
      commonsTitle: f.title,
      licence: f.licence,
      trademarkTemplate: f.trademarkTemplate,
      uploaded: f.uploaded.slice(0, 10),
      retrieved: f.retrieved,
      sha1: f.sha1,
      ...(f.render ? { rendered: f.mime === 'image/png' ? 'png' : 'svg' } : {}),
    };
    return `  ${key(logo.id)}: { ${Object.entries(entry).map(([k, v]) => `${k}: ${typeof v === 'string' ? quote(v) : v}`).join(', ')} },`;
  };
  const ids = (kind) => wrap(SOURCES.logos.filter((logo) => logo.kind === kind).map((logo) => quote(logo.id)));
  const pending = wrap(SOURCES.logos.filter((logo) => !FETCHED.files[logo.id]).map((logo) => quote(logo.id)));
  const text = `/**
 * GENERATED by scripts/logos/build.mjs from scripts/logos/sources.json and fetched.json.
 * Do not edit by hand: change the sources and run the pipeline (spec 8.2, round14-b.md B0).
 *
 * Each mark is a static import, so Next.js serves it from /_next/static/media/ with an immutable
 * cache. \`ratio\`, \`width\` and \`height\` are the trimmed viewBox (or PNG) proportions; \`bytes\` is
 * the shipped file's size. Typed and joined with the authored fields in src/content/logos.ts. A
 * source with \`rendered\` ships Wikimedia Commons' PNG render of the file (fetch.mjs --thumbs).
 * The file tables live in logos-airlines.generated.ts and logos-brands.generated.ts (re-exported
 * here), so client code that draws airline marks carries no shop files (polish F1).
 */
export { AIRLINE_LOGO_FILES } from './logos-airlines.generated';
export { BRAND_LOGO_FILES } from './logos-brands.generated';

/** Every airline mark in sources.json (the IATA code in lower case), built or not. */
export const AIRLINE_LOGO_IDS = [${ids('airline')}] as const;
/** Every shop and restaurant mark in sources.json (the brand slug), built or not. */
export const BRAND_LOGO_IDS = [${ids('brand')}] as const;
/**
 * Marks in sources.json whose original is not in fetched.json yet (a download that Commons rate
 * limits held up): no file, so the board and the directory show the typographic plate. Rerun
 * fetch.mjs and this script to add them.
 */
export const PENDING_LOGO_IDS: readonly string[] = [${pending}];
/**
 * Fetched originals that are not shipped, with the reason (round 14 B2: Emirates' file is 16 KB
 * after optimising, over the 6 KB limit). Their airlines and shops show the typographic plate.
 */
export const UNBUILT_LOGOS: Readonly<Record<string, string>> = {${[...unbuilt].map(([id, reason]) => `\n  ${key(id)}: ${quote(reason)},`).join('')}${unbuilt.size ? '\n' : ''}};

export interface GeneratedLogoFile {
  /** The static import: Next.js gives \`{ src, width, height }\`, other tools the URL. */
  src: string | { src: string };
  file: string;
  ratio: number;
  width: number;
  height: number;
  bytes: number;
}

export interface GeneratedLogoSource {
  kind: 'airline' | 'brand';
  iata?: string;
  owner: string;
  commonsTitle: string;
  licence: 'PD-textlogo' | 'PD-shape';
  trademarkTemplate: boolean;
  uploaded: string;
  retrieved: string;
  sha1: string;
  /** The shipped file is Wikimedia Commons' own PNG render of the file (\`svg\`) or a smaller copy of a PNG original (\`png\`). */
  rendered?: 'svg' | 'png';
}

/** Where each built file comes from (the Commons file page as fetched on the retrieved date). */
export const LOGO_SOURCES: Partial<Record<(typeof AIRLINE_LOGO_IDS)[number] | (typeof BRAND_LOGO_IDS)[number], GeneratedLogoSource>> = {
${logos.map(source).join('\n')}
};
`;
  const table = (kind, name, ids, label) => `/**
 * GENERATED by scripts/logos/build.mjs (see logos.generated.ts): the ${label} files, one static import
 * each (served from /_next/static/media/ with an immutable cache). Do not edit by hand.
 */
import type { ${ids}, GeneratedLogoFile } from './logos.generated';
${importsOf(kind).join('\n')}

/** Built ${label} marks by id. */
export const ${name}: Partial<Record<(typeof ${ids})[number], GeneratedLogoFile>> = {
${logos.filter((logo) => logo.kind === kind).map(asset).join('\n')}
};
`;
  writeFileSync(GENERATED_FILES.airline, table('airline', 'AIRLINE_LOGO_FILES', 'AIRLINE_LOGO_IDS', 'airline'));
  writeFileSync(GENERATED_FILES.brand, table('brand', 'BRAND_LOGO_FILES', 'BRAND_LOGO_IDS', 'shop and restaurant brand'));
  writeFileSync(GENERATED, text);
}

async function check(outDir, kind, files) {
  mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const path of files) {
    const name = path.split('/').pop();
    try {
      const svg = await buildSvg(page, { id: name, kind }, readFileSync(path));
      writeFileSync(join(outDir, name), svg.text);
      const warn = svg.opaqueCorners >= 3 ? '  WARNING: opaque corners' : '';
      console.log(`  ${name.padEnd(24)} ${String(svg.bytes).padStart(5)} B  ratio ${svg.ratio.toFixed(2)}  p${svg.precision}  shown up to ${svg.display.toFixed(0)} px${svg.bytes > MAX_SVG_BYTES ? '  OVER 6 KB' : ''}${warn}`);
    } catch (error) {
      console.log(`  ${name.padEnd(24)} FAILED: ${error.message}`);
    }
  }
  await browser.close();
}

if (process.argv[2] === '--check') await check(process.argv[3], process.argv[4], process.argv.slice(5));
else await main();
