/**
 * Renders the app icons, the favicon and the Open Graph image with headless Chromium.
 * The outputs are committed; run this again only when the logo, the colours or the tagline change.
 *
 *   NODE_PATH=/opt/node-tools/node_modules node src/components/platform/assets/render-brand-assets.mjs
 *
 * Round 10 (client request 3): they carry Malaysia Airports' own logo (`src/components/art/mahb/`,
 * vector traces of the official PNG; see `src/components/art/mahb-logo.tsx`) in place of the
 * prototype's retired mark. The icons show the symbol (tower and aircraft) in full colour on a
 * white tile, the ground the official logo is drawn for; the Open Graph card shows the logo on
 * midnight beside the network map's coastlines (Natural Earth, public domain). Round 11 (client
 * request 3, "make it consistently the dark blue color"): the card's logo is the full-colour one on
 * a white plate, as in the site's footer; the white reversed version is retired.
 *
 * Writes: src/app/icon.svg, src/app/favicon.ico (16, 32, 48), src/app/icon1.png (192),
 * src/app/icon2.png (512), src/app/apple-icon.png (512, full bleed: Apple touch icon and the
 * manifest's maskable icon), src/app/[lang]/opengraph-image.png (1200 x 630) and its alt text.
 * Colours are tokens from globals.css, mirrored in `../brand.ts`.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = join(dirname(fileURLToPath(import.meta.url)), '../../../..');
const app = join(root, 'src/app');
const fonts = join(root, 'src/fonts');
const art = join(root, 'src/components/art/mahb');

const C = {
  midnight: '#070c22',
  midnight2: '#0f1a3d',
  ink: '#f4f6fb',
  inkDim: '#c2c8db',
  primaryInk: '#b4c2ff',
  gold: '#d6b46e',
  goldBright: '#e8cb8c',
  tileRule: '#dfe3ec',
};

/** An SVG file's inner markup and viewBox, to nest it in another drawing. */
const svgParts = (file) => {
  const text = readFileSync(join(art, file), 'utf8');
  const viewBox = text.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  const inner = text.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return { inner, width: viewBox[2], height: viewBox[3] };
};
const symbol = svgParts('mahb-symbol.svg');
const logo = svgParts('mahb-logo.svg');

/** The symbol centred in a `size` box, `height` tall (in the box's units). */
const placeSymbol = (size, height, dy = 0) => {
  const k = height / symbol.height;
  const w = symbol.width * k;
  return `<g transform="translate(${(size - w) / 2} ${(size - height) / 2 + dy}) scale(${k})">${symbol.inner}</g>`;
};

/** Rounded white tile for `purpose: any` (transparent corners), with a hairline for dark launchers. */
const tile = (size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">` +
  `<rect x="2" y="2" width="508" height="508" rx="112" fill="#fff" stroke="${C.tileRule}" stroke-width="4"/>` +
  `${placeSymbol(512, 372)}</svg>`;

/** Full-bleed square: the symbol stays inside the maskable safe zone (a circle of 80% diameter). */
const fullBleed = (size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">` +
  `<rect width="512" height="512" fill="#fff"/>${placeSymbol(512, 300)}</svg>`;

/**
 * Favicon: the symbol as large as the tile allows, so the tower still reads at 16 px. Polish 0
 * (critique round 10, item 10): 30 of 32 units tall (94 %, was 88 % tall and two thirds of the
 * area), on a tile with tighter corners; the app icons keep their padded tile.
 */
const favicon =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">` +
  `<rect width="32" height="32" rx="5" fill="#fff"/>${placeSymbol(32, 30)}</svg>\n`;

/** The network map's two panels side by side, in true geographic position (for the card). */
function networkMap() {
  // The coastlines the airports page uses (scripts/art/build-network-map.mjs): a <g> per panel.
  const source = readFileSync(join(root, 'src/components/airport/network-map-coast.svg'), 'utf8');
  const g = {};
  for (const [, id, data, malaysia] of source.matchAll(/<g id="(\w+)" ((?:data-\w+="[^"]+" ?)+)><path id="\1-malaysia"[^>]* d="([^"]+)"\/>/g)) {
    const value = (name) => Number(new RegExp(`data-${name}="([^"]+)"`).exec(data)[1]);
    g[id] = { west: value('west'), north: value('north'), width: value('width'), height: value('height'), malaysia };
  }
  const S = 46;
  const offset = (g.borneo.west - g.peninsular.west) * S;
  const width = offset + g.borneo.width;
  const at = ([lon, lat]) => [(lon - g.peninsular.west) * S, (g.peninsular.north - lat) * S];
  const arc = (from, to, bow) => {
    const [a, b] = [at(from), at(to)];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const c = [(a[0] + b[0]) / 2 + dy * bow, (a[1] + b[1]) / 2 - dx * bow];
    return `M${a[0]} ${a[1]}Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`;
  };
  // Registry positions (rounded), as on the map: KUL, PEN, LGK, KCH, BKI.
  const KUL = [101.71, 2.74];
  const lines = [
    [KUL, [100.27, 5.3], 0.22],
    [KUL, [99.73, 6.33], 0.22],
    [KUL, [110.35, 1.48], 0.16],
    [KUL, [116.05, 5.94], 0.16],
  ];
  const land = (panel, x) =>
    `<g transform="translate(${x} 0)">` +
    `<path d="${g[panel].malaysia}" fill="url(#land)" stroke="${C.primaryInk}" stroke-opacity="0.7" stroke-width="1.2" stroke-linejoin="round"/></g>`;
  const dots = [KUL, ...lines.map((line) => line[1])]
    .map((p, i) => `<circle cx="${at(p)[0]}" cy="${at(p)[1]}" r="${i === 0 ? 7 : 5.5}" fill="${C.goldBright}" stroke="${C.midnight}" stroke-width="2.5"/>`)
    .join('');
  return (
    `<svg class="map" viewBox="0 0 ${width} ${g.peninsular.height}" fill="none">` +
    `<defs><linearGradient id="land" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#3a4785"/><stop offset="1" stop-color="#26305f"/></linearGradient>` +
    `<clipPath id="pen"><rect width="${g.peninsular.width}" height="${g.peninsular.height}"/></clipPath>` +
    `<clipPath id="bor"><rect x="${offset}" width="${g.borneo.width}" height="${g.borneo.height}"/></clipPath>` +
    // The land fades out towards every edge, so no clipped coast shows as a straight cut.
    `<radialGradient id="fadeGrad" cx="0.55" cy="0.42" r="0.62"><stop offset="0.55" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>` +
    `<mask id="fade" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${g.peninsular.height}"><rect width="${width}" height="${g.peninsular.height}" fill="url(#fadeGrad)"/></mask></defs>` +
    `<g mask="url(#fade)"><g clip-path="url(#pen)">${land('peninsular', 0)}</g><g clip-path="url(#bor)">${land('borneo', offset)}</g></g>` +
    `<circle cx="${at(KUL)[0]}" cy="${at(KUL)[1]}" r="16" stroke="${C.goldBright}" stroke-opacity="0.45" stroke-width="1.6"/>` +
    lines.map(([a, b, bow]) => `<path d="${arc(a, b, bow)}" stroke="${C.goldBright}" stroke-opacity="0.75" stroke-width="2.4" stroke-linecap="round"/>`).join('') +
    dots +
    `</svg>`
  );
}

const font = (file) => `url(data:font/woff2;base64,${readFileSync(join(fonts, file)).toString('base64')}) format('woff2')`;

const ogHtml = `<!doctype html><html><head><style>
@font-face { font-family: Fraunces; src: ${font('fraunces-latin-opsz-normal.woff2')}; font-weight: 100 900; font-style: normal; }
@font-face { font-family: Fraunces; src: ${font('fraunces-latin-opsz-italic.woff2')}; font-weight: 100 900; font-style: italic; }
@font-face { font-family: Hanken; src: ${font('hanken-grotesk-latin-wght-normal.woff2')}; font-weight: 100 900; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; color: ${C.ink}; font-family: Hanken;
  background: radial-gradient(70% 90% at 92% 8%, ${C.midnight2} 0%, transparent 70%), radial-gradient(50% 60% at 0% 110%, #0d1636 0%, transparent 60%), ${C.midnight}; }
.frame { position: relative; width: 1200px; height: 630px; padding: 60px 72px 56px; display: flex; flex-direction: column; }
/* The logo 64 px tall on a white plate whose 16 px padding is its clear space (a quarter of its height). */
.plate { position: relative; align-self: flex-start; padding: 16px; border-radius: 18px; background: #fff; box-shadow: 0 18px 40px -22px #000; }
.logo { display: block; width: ${Math.round((logo.width / logo.height) * 64)}px; height: 64px; }
h1 { position: relative; margin-top: auto; max-width: 520px; font-family: Hanken; font-weight: 650; font-size: 70px; line-height: 1; letter-spacing: -0.035em; }
.ms { position: relative; margin-top: 20px; font-family: Fraunces; font-style: italic; font-variation-settings: 'opsz' 72; font-weight: 360; font-size: 30px; color: ${C.inkDim}; letter-spacing: -0.01em; }
.foot { position: relative; margin-top: 40px; display: flex; align-items: center; gap: 18px; font-size: 19px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: ${C.goldBright}; }
.foot i { width: 56px; height: 2px; background: ${C.goldBright}; }
/* Polish 0 (critique round 10, item 11): the map in the right half, clear of the text column
   (520 px), so no line starts behind a word. Polish 1: at 0.9 of that size and with a 40 px right
   margin, so Borneo and Sabah's east coast are inside the card (they ran off its right edge). */
.map { position: absolute; left: 494px; top: 96px; width: 666px; height: auto; }
.veil { position: absolute; inset: 0; background: linear-gradient(90deg, ${C.midnight} 0%, ${C.midnight}cc 40%, ${C.midnight}00 50%); }
</style></head><body><div class="frame">
${networkMap()}
<div class="veil"></div>
<div class="plate"><svg class="logo" viewBox="0 0 ${logo.width} ${logo.height}" role="img" aria-label="Malaysia Airports">${logo.inner}</svg></div>
<h1>Your journey, beautifully connected.</h1>
<p class="ms" lang="ms">Perjalanan anda, terhubung dengan indah.</p>
<div class="foot"><i></i>Concept prototype · Prototaip konsep</div>
</div></body></html>`;

const browser = await chromium.launch();
try {
  const shot = async (html, width, height, transparent) => {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html><body style="margin:0;background:transparent">${html}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot({ omitBackground: transparent, clip: { x: 0, y: 0, width, height } });
    await page.close();
    return png;
  };
  writeFileSync(join(app, 'icon.svg'), favicon);
  writeFileSync(join(app, 'icon1.png'), await shot(tile(192), 192, 192, true));
  writeFileSync(join(app, 'icon2.png'), await shot(tile(512), 512, 512, true));
  writeFileSync(join(app, 'apple-icon.png'), await shot(fullBleed(512), 512, 512, false));

  // favicon.ico: PNG images at 16, 32 and 48 px in one ICO container.
  const sizes = [16, 32, 48];
  const pngs = [];
  for (const size of sizes) pngs.push(await shot(favicon.replace('viewBox="0 0 32 32"', `width="${size}" height="${size}" viewBox="0 0 32 32"`), size, size, true));
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  sizes.forEach((size, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt8(0, entry + 2);
    header.writeUInt8(0, entry + 3);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(pngs[i].length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += pngs[i].length;
  });
  writeFileSync(join(app, 'favicon.ico'), Buffer.concat([header, ...pngs]));

  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.setContent(ogHtml);
  await page.evaluate(() => document.fonts.ready);
  writeFileSync(join(app, '[lang]', 'opengraph-image.png'), await page.screenshot({ type: 'png' }));
  writeFileSync(
    join(app, '[lang]', 'opengraph-image.alt.txt'),
    'The Malaysia Airports logo beside a map of Malaysia, with lines from Kuala Lumpur to the other international airports. Your journey, beautifully connected. Perjalanan anda, terhubung dengan indah. Concept prototype.',
  );
} finally {
  await browser.close();
}
console.log('Brand assets written to src/app');
