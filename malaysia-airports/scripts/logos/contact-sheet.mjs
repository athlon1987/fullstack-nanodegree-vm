#!/usr/bin/env node
/**
 * Contact sheet of every logo at its real size (round 14, spec 8.4): each airline in the phone
 * board's plate (7rem × 1.375rem) and the wide board's plate (7.5rem × 2.25rem), with its
 * typographic plate beside it; each shop brand in the directory tile at its minimum width
 * (150 × 100) in one ink and in colour (the hover state). Light and dark themes side by side,
 * sizes from `fitLogo`, colours from the design tokens. Rendered in Chromium at device scale 1
 * with Inter installed, so what it shows is what a 1x screen shows.
 *
 * Usage: node --import ./scripts/logos/register-ts.mjs scripts/logos/contact-sheet.mjs <out-dir>
 *        LOGO_BOXES='{"boardWide":{"k":0.8}}' … to try other fitLogo constants (tuning)
 *        CONTACT_SCALE=2 … renders at device scale 2 (a 2x screen; default 1)
 * Writes <out-dir>/logos-airlines.png and <out-dir>/logos-brands.png, and prints any plate name
 * that overflows its plate.
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { AIRLINE_PLATE_NAMES, AIRLINES_NAME_ON_SMALL_PLATE, AIRLINES_WITHOUT_MARK, authoredLogo, getBrandLogos, getLogos } from '@/content/logos';
import { BRAND_LOGO_IDS } from '@/content/logos.generated';

const LOGOS = getLogos();
const BRAND_LOGOS = getBrandLogos();
import { BOXES as APP_BOXES, fitLogo } from '@/lib/logos/fit';

// LOGO_BOXES='{"boardWide":{"k":0.8}}' tries other constants without editing fit.ts (for tuning).
const overrides = process.env.LOGO_BOXES ? JSON.parse(process.env.LOGO_BOXES) : {};
const BOXES = Object.fromEntries(Object.entries(APP_BOXES).map(([name, box]) => [name, { ...box, ...overrides[name] }]));

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const out = process.argv[2];
if (!out) throw new Error('usage: contact-sheet.mjs <out-dir>');
mkdirSync(out, { recursive: true });

// Tokens from src/app/globals.css (light and dark): surface, ink, ink-2, line, logo-plate.
const THEMES = {
  light: { name: 'Light', page: '#f5f6f9', surface: '#ffffff', ink: '#0b1230', ink2: '#3d4560', line: '#e2e5ec', plateLine: '#e2e5ec' },
  dark: { name: 'Dark', page: '#070c22', surface: '#10172e', ink: '#f4f6fb', ink2: '#c2c8db', line: '#1e2640', plateLine: 'transparent' },
};

const dataUrl = (path) => `data:${path.endsWith('.png') ? 'image/png' : 'image/svg+xml'};base64,${readFileSync(path).toString('base64')}`;
const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');

function plate(box, logo, theme, { typographic = false, plateName = '' } = {}) {
  const b = BOXES[box];
  // Polish F1: marks judged illegible on the small plate show the airline's name there.
  const nameOnSmall = box === 'boardStacked' && logo && AIRLINES_NAME_ON_SMALL_PLATE.includes(logo.iata);
  const size = logo && !typographic && !nameOnSmall ? fitLogo(logo.ratio, b) : null;
  const inner = size
    ? `<img src="${dataUrl(logo.src)}" alt="" style="width:${size.w.toFixed(2)}px;height:${size.h.toFixed(2)}px">`
    : `<span class="plate-name" data-plate-name>${escape(plateName)}</span>`;
  return `<span class="plate" style="width:${b.w}px;height:${b.h}px;border-color:${theme.plateLine}">${inner}</span>`;
}

function tile(logo, theme, colour) {
  const b = BOXES.tile;
  const size = fitLogo(logo.ratio, b);
  let inner;
  if (!size) inner = `<span class="tile-name" style="color:${theme.ink}">${escape(logo.brand)}</span>`;
  // Polish F1: no colour on hover in the dark theme (the plate is dark there).
  else if ((colour && logo.hoverColour && theme !== THEMES.dark) || !logo.mono) inner = `<img src="${dataUrl(logo.src)}" alt="" style="width:${size.w.toFixed(2)}px;height:${size.h.toFixed(2)}px">`;
  else inner = `<span class="mask" style="width:${size.w.toFixed(2)}px;height:${size.h.toFixed(2)}px;background:${theme.ink};-webkit-mask-image:url('${dataUrl(logo.src)}');mask-image:url('${dataUrl(logo.src)}')"></span>`;
  return `<span class="tile" style="width:${b.w}px;height:${b.h}px;background:${theme.surface};border-color:${theme.line}">${inner}</span>`;
}

const STYLE = `
  * { box-sizing: border-box; }
  body { margin: 0; font: 400 12px/1.3 Inter, sans-serif; background: #fff; color: #0b1230; }
  h1 { font: 600 20px Inter; margin: 16px 16px 4px; }
  p.note { margin: 0 16px 12px; color: #3d4560; }
  .grid { display: grid; gap: 0; }
  .panel { padding: 10px 16px; }
  .row { display: flex; align-items: center; gap: 14px; min-height: 48px; }
  .label { width: 230px; flex: none; }
  .label b { font-weight: 600; }
  .label small { display: block; color: #5a6178; }
  .plate { display: inline-flex; align-items: center; justify-content: center; background: #fff; border: 1px solid; border-radius: 6px; flex: none; overflow: hidden; padding: 0 2px; }
  .plate img, .tile img { display: block; }
  .plate-name { font: 600 12px Inter; color: #0b1230; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; max-width: 100%; }
  .tile { display: inline-flex; align-items: center; justify-content: center; border: 1px solid; border-radius: 20px; flex: none; overflow: hidden; }
  .tile .mask { display: block; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; -webkit-mask-size: contain; mask-size: contain; -webkit-mask-position: center; mask-position: center; }
  .tile-name { font: 600 17px Inter; text-align: center; text-wrap: balance; padding: 0 12px; }
  .themes { display: grid; grid-template-columns: 1fr 1fr; }
  .cards { display: grid; grid-template-columns: repeat(2, 1fr); }
  .card { display: flex; align-items: center; gap: 10px; padding: 8px 16px; }
  .card .label { width: 150px; }
  .head { font: 600 13px Inter; padding: 8px 16px 0; }
`;

function airlinePage() {
  const codes = Object.keys(AIRLINE_PLATE_NAMES);
  const byCode = new Map(LOGOS.filter((logo) => logo.kind === 'airline').map((logo) => [logo.iata, logo]));
  const panel = (theme) => {
    const rows = codes.map((code) => {
      const logo = byCode.get(code);
      const plateName = AIRLINE_PLATE_NAMES[code];
      const label = logo
        ? `<b>${code}</b> ${escape(logo.brand)}<small>${logo.ratio.toFixed(2)}:1 · ${logo.bytes} B · ${logo.licence}${logo.wordmarkOnly ? ' · wordmark' : ''}</small>`
        : `<b>${code}</b> ${AIRLINES_WITHOUT_MARK.includes(code) ? 'no usable mark' : 'mark pending download'}<small>typographic plate</small>`;
      return `<div class="row"><span class="label" style="color:${theme.ink}">${label}</span>${plate('boardStacked', logo, theme, { plateName })}${plate('boardWide', logo, theme, { plateName })}${plate('boardStacked', logo, theme, { typographic: true, plateName })}</div>`;
    });
    return `<div class="panel" style="background:${theme.page}"><div class="head" style="color:${theme.ink}">${theme.name}: phone plate 112×22 · wide plate 120×36 · typographic plate</div>${rows.join('')}</div>`;
  };
  return `<!doctype html><html><head><meta charset="utf-8"><style>${STYLE}</style></head><body>
    <h1>Airline marks on the board (round 14, B0; polish F1)</h1><p class="note">Real sizes at device scale ${process.env.CONTACT_SCALE ?? 1}, fitLogo boxes boardStacked and boardWide; full colour on the white plate (D-3). EK, EY and BI show their names on the small plate (F1).</p>
    <div class="themes">${panel(THEMES.light)}${panel(THEMES.dark)}</div></body></html>`;
}

function brandPage() {
  const panel = (theme) => {
    const built = new Map(BRAND_LOGOS.map((logo) => [logo.id, logo]));
    const cards = BRAND_LOGO_IDS.map((id) => {
      const logo = built.get(id);
      if (!logo) {
        const brand = authoredLogo(id).brand;
        const pendingTile = (colourTheme) => `<span class="tile" style="width:${BOXES.tile.w}px;height:${BOXES.tile.h}px;background:${colourTheme.surface};border-color:${colourTheme.line}"><span class="tile-name" style="color:${colourTheme.ink}">${escape(brand)}</span></span>`;
        return `<div class="card"><span class="label" style="color:${theme.ink}"><b>${escape(brand)}</b><small>mark pending download · typographic</small></span>${pendingTile(theme)}${pendingTile(theme)}</div>`;
      }
      const size = fitLogo(logo.ratio, BOXES.tile);
      const label = `<b>${escape(logo.brand)}</b><small>${logo.ratio.toFixed(2)}:1 · ${logo.bytes} B${logo.mono ? '' : ' · colour'}${logo.mono && !logo.hoverColour ? ' · no hover colour' : ''}${size ? '' : ' · typographic'}</small>`;
      return `<div class="card"><span class="label" style="color:${theme.ink}">${label}</span>${tile(logo, theme, false)}${tile(logo, theme, true)}</div>`;
    });
    return `<div style="background:${theme.page}"><div class="head" style="color:${theme.ink}">${theme.name}: directory tile 150×100 at rest (one ink unless colour) and on hover (colour; one ink in the dark theme)</div><div class="cards">${cards.join('')}</div></div>`;
  };
  return `<!doctype html><html><head><meta charset="utf-8"><style>${STYLE}</style></head><body>
    <h1>Shop and restaurant marks in the directory tile (round 14, B0; polish F1)</h1><p class="note">Real sizes at 1x, fitLogo box tile (the 3:2 plate at its 150 px minimum width).</p>
    ${panel(THEMES.light)}${panel(THEMES.dark)}</body></html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: Number(process.env.CONTACT_SCALE ?? 1) });
for (const [name, html, width] of [['logos-airlines.png', airlinePage(), 1440], ['logos-brands.png', brandPage(), 1440]]) {
  await page.setViewportSize({ width, height: 900 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.$$eval('[data-plate-name]', (els) => els.filter((el) => el.scrollWidth > el.clientWidth).map((el) => el.textContent));
  if (overflow.length) console.log(`  ${name}: plate names that overflow: ${overflow.join(', ')}`);
  await page.screenshot({ path: join(out, name), fullPage: true });
  console.log(`  wrote ${join(out, name)}`);
}
await browser.close();
