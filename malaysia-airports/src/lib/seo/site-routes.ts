/**
 * Every page that belongs in the sitemap, without the locale (each is listed in both languages).
 * Server only: it reads the content layer, the section registry and the route folders.
 *
 * Round 15 (spec 2.9, 2.10, 7.4 S0.4, CM-T1): the sitemap is the site tree's indexable pages
 * (`indexablePaths()` in `src/lib/nav/site-tree.server.ts`), so it lists exactly the destinations
 * navigation leads to:
 *  - static destinations from `SITE_NODES` (`/accessibility/statement`, `/transit` and the other
 *    national pickers included), guides, help topics and news articles from the content;
 *  - for each airport its hub, the sections it **offers** (`offeredSections`, spec 2.5), its outlets
 *    where it offers Shops and food, and its Meeting someone page where `hasMeetingPage`.
 *
 * Left out on purpose (`sitemapExclusions()`): `SITEMAP_EXCLUDED` (search results, My journey and
 * the offline page, which are personal or utility; the design system, which is internal; the
 * airport "not published" redirect), the four round-15 redirect sources (`REDIRECT_SOURCES`), every
 * section page an airport answers but does not offer (coming-soon and short transit pages, which
 * are `noindex`), and every national picker whose section only one airport offers (navigation skips
 * it). Flight detail pages (demonstration data, unbounded) have no static params at all.
 * `seo.test.ts` checks the sitemap against the route folders and the routes' own
 * `generateStaticParams`; `src/lib/nav/site-tree.completeness.test.ts` checks it against the tree.
 */
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { indexablePaths, treePagePaths } from '@/lib/nav/site-tree.server';
import { REDIRECT_SOURCES } from './round15-redirects';

/** Static pages that are deliberately not in the sitemap, without the locale. */
export const SITEMAP_EXCLUDED = ['/search', '/journey', '/offline', '/design-system', '/airports/not-published'] as const;

/** The round-15 redirect sources (spec 2.10), listed explicitly so the sitemap never names a redirect. */
export const SITEMAP_REDIRECT_SOURCES: readonly string[] = REDIRECT_SOURCES;

/** The `src/app/[lang]` folder, read at build time only. */
export const LANG_ROUTES_DIR = join(process.cwd(), 'src', 'app', '[lang]');

/**
 * Paths of every static page under `[lang]` (no `[param]` in the path), without the locale.
 * Route groups `(name)` do not change the URL; private `_folders` are not routes.
 */
export function staticRoutePaths(dir: string = LANG_ROUTES_DIR, base = ''): string[] {
  // `turbopackIgnore`: the sitemap is prerendered, so this walk runs at build time only. Without
  // the hint Turbopack traced the whole project (about 1,080 files) into the server output.
  if (!existsSync(/* turbopackIgnore: true */ dir)) return [];
  const paths: string[] = [];
  for (const name of readdirSync(/* turbopackIgnore: true */ dir).sort()) {
    const full = join(/* turbopackIgnore: true */ dir, name);
    if (!statSync(/* turbopackIgnore: true */ full).isDirectory()) {
      if (name === 'page.tsx' || name === 'page.ts') paths.push(base || '/');
      continue;
    }
    if (name.startsWith('[') || name.startsWith('_') || name.startsWith('@')) continue;
    const segment = name.startsWith('(') && name.endsWith(')') ? '' : `/${name}`;
    paths.push(...staticRoutePaths(full, `${base}${segment}`));
  }
  return paths;
}

/**
 * Every path deliberately left out of the sitemap (without the locale): `SITEMAP_EXCLUDED`, the
 * redirect sources, the not-offered section pages and the single-airport pickers (computed).
 */
export function sitemapExclusions(): string[] {
  const computed = treePagePaths()
    .filter((entry) => entry.kind !== 'indexable')
    .map((entry) => entry.path);
  return [...new Set<string>([...SITEMAP_EXCLUDED, ...SITEMAP_REDIRECT_SOURCES, ...computed])];
}

/** Sitemap paths without the locale, unique, in a stable order: the site tree's indexable pages. */
export function sitemapPaths(): string[] {
  const excluded = new Set(sitemapExclusions());
  return indexablePaths().filter((path) => !excluded.has(path));
}
