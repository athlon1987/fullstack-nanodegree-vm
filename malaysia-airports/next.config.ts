import { createHash } from 'node:crypto';
import path from 'node:path';
import type { NextConfig } from 'next';
import { legacyRedirects } from './src/lib/seo/legacy-redirects';
import { shortcutRedirects } from './src/lib/seo/shortcut-redirects';
import { round15Redirects } from './src/lib/seo/round15-redirects';
import { alternateLinkRules } from './src/lib/seo/link-headers';
import { API_HEADERS, NOINDEX_HEADERS, ROUTE_SECURITY_OVERRIDES, overrideHeaders, securityHeaders } from './src/lib/seo/security-headers';
import { AIRPORTS_MAP_OPEN_SCRIPT, EARLY_TAP_SCRIPT, MAP_DIRECTIONS_OPEN_SCRIPT, PARKING_OTHER_DATES_SCRIPT, SAVED_FLIGHT_FLAG_SCRIPT } from './src/lib/inline-scripts';
import { DIRECTORY_FILTER_FLAG_SCRIPT } from './src/lib/inline-scripts-directory';
import { MAP_ROUTE_NAMES_SCRIPT, MAP_ROUTE_STRIP_SCRIPT } from './src/lib/inline-scripts-map';
import { PREFERENCES_INIT_SCRIPT } from './src/lib/preferences';
import { IMAGE_DEVICE_SIZES, IMAGE_QUALITIES, IMAGE_SIZES } from './src/components/ui/image-config';

/**
 * Platform settings: security headers, legacy redirects and the designed global 404 are owned by
 * the platform team (docs/engineering/handoffs/platform.md, docs/engineering/security.md).
 */
const isDev = process.env.NODE_ENV === 'development';
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
/** Search engines may index the site only when its owner says so (it is a concept prototype). */
const indexable = process.env.SITE_INDEXING === 'allow';
/**
 * A version per build: it names the service worker's caches and makes a new deployment show
 * the "new version" prompt. Set APP_VERSION (for example the commit) in CI for repeatable builds.
 */
const appVersion = process.env.APP_VERSION ?? new Date().toISOString().replace(/\D/g, '').slice(0, 12);
/**
 * Polish 1 (critique round 10): when this build was made, as a constant, so a page can leave out
 * notices that ended before it without reading the clock in render (src/components/airport/notice-views.server.ts).
 */
const buildTime = new Date().toISOString();
/**
 * Hashes of our own inline scripts, allowed by the report-only CSP (security-07): the preferences
 * script and, since round 2 (E-09 hand-off), the early-tap, early-mode and saved-flight scripts;
 * since the closing fix, the map's route-names and route-strip scripts; since polish F2 (round 14),
 * the store directory's filtered-link script.
 */
const headerOptions = {
  dev: isDev,
  https: siteUrl.startsWith('https://'),
  scriptHashes: [PREFERENCES_INIT_SCRIPT, EARLY_TAP_SCRIPT, SAVED_FLIGHT_FLAG_SCRIPT, DIRECTORY_FILTER_FLAG_SCRIPT, MAP_ROUTE_NAMES_SCRIPT, MAP_ROUTE_STRIP_SCRIPT, PARKING_OTHER_DATES_SCRIPT, MAP_DIRECTIONS_OPEN_SCRIPT, AIRPORTS_MAP_OPEN_SCRIPT].map((script) => createHash('sha256').update(script).digest('base64')),
};

const nextConfig: NextConfig = {
  // NEXT_DIST_DIR lets several engineers run isolated dev servers in one checkout (for example
  // NEXT_DIST_DIR=.next-map npx next dev -p 3201). Production builds use the default .next.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // The parent folder holds an unrelated app with its own lockfile: keep Turbopack's root here.
    root: path.join(__dirname),
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  env: {
    NEXT_PUBLIC_APP_VERSION: appVersion,
    MA_BUILD_TIME: buildTime,
    // Round 15 (spec HO-6, decision D-1): where the demonstration critical alert shows. `home` (the
    // default): the home and notices pages; `on`: every page, as in round 14; `off`: nowhere
    // (`demoAlertMode` in src/content/notices.ts). Real critical alerts show on every page whatever it says.
    MA_DEMO_ALERT: process.env.MA_DEMO_ALERT ?? 'home',
  },
  compiler: {
    // The service worker is compiled in its own chunking context, where `process` cannot be
    // polyfilled (the build fails on `node:process`); it reads this constant instead.
    define: { __MA_BUILD__: JSON.stringify(appVersion) },
  },
  // Unmatched URLs outside `[lang]` (the root layout lives there) get `src/app/global-not-found.tsx`.
  experimental: {
    globalNotFound: true,
    // Round 6 (review-3 9.1 item 2, E-02): `inlineCss: true` was tried and is not kept. It cut the
    // congested Wi-Fi LCP (/en 2.61 to 1.62 s, board 2.67 to 1.54 s) but slowed the normal mobile
    // profile (/en 1.07 to 1.29 s, board 0.91 to 1.22 s): the styles are sent twice, in the head
    // and in the RSC payload (/en HTML 98.8 KB gzip). Numbers in docs/qa/fixes/round6-access.md.
  },
  poweredByHeader: false,
  // Redesign stage 1b (docs/qa/fixes/redesign1b-integrate.md): photographs are served as AVIF
  // where the browser accepts it (about 40 % smaller than WebP at the same look), else WebP.
  // Redesign 3 (docs/qa/fixes/redesign3-perf.md): the widths and qualities live in
  // `src/components/ui/image-config.ts`, which `Photo` (the server-rendered photograph that
  // replaced next/image's client component) reads too, so every URL it writes is one the
  // optimizer accepts: 65 heroes, 60 cards, 75 the default, 55 and 50 the phone renditions.
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: IMAGE_DEVICE_SIZES,
    imageSizes: IMAGE_SIZES,
    qualities: IMAGE_QUALITIES,
  },
  // Verification round two: React's own `Link` preload header (the fonts) made Next.js copy the
  // response's whole `Link` value, including the canonical and hreflang links set below, into the
  // cached page each time it was regenerated. Served pages then carried one more copy of their
  // canonical per regeneration (8 to 11 within minutes, without limit), and the shared flight-page
  // shell carried other visitors' flight URLs as canonical. With 0, React puts the font preloads
  // in the HTML head instead, and only the rules below set `Link`.
  reactMaxHeadersLength: 0,
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders(headerOptions) },
      // Per-route widening (a checkout with a payment partner), later rules win on these routes only.
      ...ROUTE_SECURITY_OVERRIDES.map((override) => ({ source: override.source, headers: overrideHeaders(headerOptions, override) })),
      { source: '/api/:path*', headers: API_HEADERS },
      // Canonical and en/ms alternates for every localised page (docs-02).
      ...alternateLinkRules(siteUrl),
      ...(indexable ? [] : [{ source: '/:path*', headers: NOINDEX_HEADERS }]),
    ];
  },
  async redirects() {
    // Round 15 (spec 2.10): the four moved pages (308, both locales) first; then the old site's
    // addresses; then, since round 10, typed addresses (`/contact`, `/kul/arrivals`). No rule of
    // one list matches a source of another, and no destination is a redirect source (no chains).
    return [...round15Redirects(), ...legacyRedirects(), ...shortcutRedirects()];
  },
  async rewrites() {
    // `[lang]` is a root segment, so it matches ANY first segment (`/api/nope`, `/x.txt`): such
    // URLs never count as unmatched, reach the root layout with an invalid locale and get the
    // framework's bare 404. Locale-less pages are redirected by `src/proxy.ts`; the rest (file-like
    // paths) are sent here to the designed global 404 (status 404). Unknown `/api/*` paths are left
    // to `src/app/api/[[...rest]]/route.ts`, which answers a JSON 404. Array
    // rewrites run after static routes and files (API handlers, icons, robots, sitemap) and before
    // dynamic routes, so nothing that exists is affected. `-` is the shared Open Graph image
    // (`/-/opengraph-image.png`).
    return [{ source: '/:path((?!(?:en|ms|_next|api|-)(?:/|$)).+)', destination: '/_not-found' }];
  },
};

export default nextConfig;
