/**
 * Self-hosted typefaces. One definitions file: every `localFont()` call is a separately hosted
 * instance, so import the objects from here and nowhere else.
 *
 * Round 14 (owner request 1, "make all typefaces similar to what Apple.com uses";
 * docs/design/round14-spec.md 2.2 and 2.3): one family for everything. `globals.css` sets
 *
 *   --font-sans: -apple-system, BlinkMacSystemFont, var(--font-inter), 'Segoe UI', Roboto, ...
 *
 * so Apple devices draw San Francisco from their own system (we ship, embed and serve no SF file:
 * Apple's licence forbids it) and every other platform draws Inter, the open design closest to it.
 * `system-ui` is deliberately not before Inter: it would give Windows Segoe UI and Android Roboto.
 *
 *   sans      Inter (OFL 1.1)  headings, interface, body and data (times, gates and codes use its
 *                              tabular figures through `type-data-*` and the `--font-mono` token)
 *   serif     Fraunces         kept until its last call sites move to the sans scale (round 14
 *                              step A2); not preloaded, fetched only by the pages that still set
 *                              text in it
 *   mono      Geist Mono       retired: `--font-mono` now points at the sans stack with tabular
 *                              figures, so nothing requests this file; the export and the file go
 *                              in step A7
 *
 * The root layout puts `fontVariables` on <html>; `globals.css` maps the CSS variables to the
 * `--font-sans`, `--font-heading`, `--font-serif` / `--font-display` and `--font-mono` tokens.
 *
 * Inter: `inter-latin-wght-normal.woff2` (43 KB), cut by `scripts/fonts/subset-inter.py` from
 * `@fontsource-variable/inter@5.3.1` (wght 100-900, no opsz axis, the code points of the content
 * and dictionaries); `inter-coverage.json` lists what it kept and `coverage.test.ts` checks it.
 * Licence: `OFL-Inter.txt` beside it.
 */
import localFont from 'next/font/local';

export const fontDisplay = localFont({
  src: './fraunces-latin-opsz-normal.woff2',
  weight: '100 900',
  style: 'normal',
  // Not preloaded (only rare accents use it). `optional` never swaps the face after first
  // paint, so a serif accent cannot rewrap and shift the page.
  display: 'optional',
  variable: '--font-fraunces',
  fallback: ['Iowan Old Style', 'Palatino Linotype', 'Georgia', 'serif'],
  adjustFontFallback: 'Times New Roman',
  preload: false,
});

export const fontSans = localFont({
  src: './inter-latin-wght-normal.woff2',
  weight: '100 900',
  style: 'normal',
  // Every page's text is set in this face (where SF is not available), so it keeps Hanken's
  // rule: preloaded, and `optional` so a late face is never swapped in after first paint (it is
  // used from the next view, once cached). The metric-adjusted Arial fallback holds the line
  // breaks meanwhile, so a slow font never shifts the page (T-T8).
  display: 'optional',
  preload: true,
  variable: '--font-inter',
  adjustFontFallback: 'Arial',
  fallback: ['Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
});

export const fontMono = localFont({
  // Retired in round 14: no token points at `--font-geist-mono` any more, so the browser never
  // requests this file. Kept until step A7 deletes it with the `--font-mono` token.
  src: './geist-mono-basic-wght-normal.woff2',
  weight: '100 900',
  style: 'normal',
  display: 'swap',
  variable: '--font-geist-mono',
  fallback: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
  adjustFontFallback: false,
  preload: false,
});

/** Class names that define the font CSS variables. Put them on `<html>`. */
export const fontVariables = `${fontDisplay.variable} ${fontSans.variable} ${fontMono.variable}`;
