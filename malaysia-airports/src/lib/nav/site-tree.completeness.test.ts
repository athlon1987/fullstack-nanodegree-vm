import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { langParams } from '@/lib/i18n';
import { sitemapPaths, staticRoutePaths, LANG_ROUTES_DIR } from '@/lib/seo/site-routes';
import { DEPTH_BUDGET, reachDepths } from './reach';
import { indexablePaths, navData, siteTreeInventory, treePagePaths } from './site-tree.server';

/**
 * CM-T1 (spec 8.4), as a unit test. EXPECTED TO PASS IN FULL FROM INTEGRATION (I1): three routes
 * the tree names are built by other streams (`/accessibility/statement` by C, `/transit` and
 * `/[airport]/meeting` by B). Until their route files exist, the test proves that exactly the
 * pages of those missing route files are absent, and everything else holds; once they exist it
 * proves every node renders. It never passes vacuously.
 *
 *  1. Every page path the app can render (`staticRoutePaths()` plus every `generateStaticParams`,
 *     both locales) is a site-tree page, a not-offered or redirect page the tree lists as such
 *     (`treePagePaths()`), or the catch-all not-found route. JSON and plan routes are `route.ts`
 *     files, not pages, and are left out of both sides.
 *  2. Every site-tree page renders.
 *  3. `sitemapPaths()` equals the tree's indexable pages.
 *  4. Depth from home with nothing chosen: at most 4 taps on a phone and 3 clicks on desktop
 *     (BU-3), by the tree's surfaces (`reach.ts`).
 */

/** Route files the tree depends on that other streams create in round 15. */
const PENDING_ROUTES: readonly { file: string; owns: (path: string) => boolean }[] = [
  { file: 'accessibility/statement/page.tsx', owns: (path) => path === '/accessibility/statement' },
  { file: 'transit/page.tsx', owns: (path) => path === '/transit' },
  { file: '[airport]/meeting/page.tsx', owns: (path) => /^\/[a-z]{3}\/meeting$/.test(path) },
];

/** Every `page.tsx` under `[lang]` with a dynamic segment, as a route pattern (`/[airport]/parking`). */
function dynamicPageFiles(dir: string = LANG_ROUTES_DIR): string[] {
  const files: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) files.push(...dynamicPageFiles(full));
    else if (name === 'page.tsx' && relative(LANG_ROUTES_DIR, full).includes('[')) files.push(full);
  }
  return files.sort();
}

type Params = Record<string, string>;

/** Expand a route pattern with its own `generateStaticParams` (none for flight details and the catch-all). */
async function renderablePaths(): Promise<string[]> {
  const paths = [...staticRoutePaths()];
  for (const file of dynamicPageFiles()) {
    const pattern = `/${relative(LANG_ROUTES_DIR, file).split(sep).slice(0, -1).join('/')}`;
    if (pattern.includes('[...rest]')) continue;
    const mod = (await import(/* @vite-ignore */ pathToFileURL(file).href)) as { generateStaticParams?: () => Params[] | Promise<Params[]> };
    if (!mod.generateStaticParams) continue;
    for (const params of await mod.generateStaticParams()) {
      if (Object.values(params).includes('__none__')) continue;
      paths.push(pattern.replace(/\[(\w+)\]/g, (_, key: string) => params[key]));
    }
  }
  return [...new Set(paths)];
}

describe('site tree completeness (CM-T1; expected to pass in full from I1)', () => {
  const nav = navData();
  const inventory = siteTreeInventory();
  const tree = treePagePaths(nav, inventory);
  const treeKinds = new Map(tree.map((entry) => [entry.path, entry.kind]));

  it('is the same tree in both locales', () => {
    expect(langParams().map((param) => param.lang)).toEqual(['en', 'ms']);
  });

  it('classifies every page path the app can render', async () => {
    const rendered = await renderablePaths();
    expect(rendered.length).toBeGreaterThan(400);
    const unclassified = rendered.filter((path) => !treeKinds.has(path));
    expect(unclassified).toEqual([]);
  }, 60_000);

  it('renders every page the tree names (until I1: all but the pages of the pending route files)', async () => {
    const rendered = new Set(await renderablePaths());
    const destinations = tree.filter((entry) => entry.kind !== 'redirect').map((entry) => entry.path);
    const missing = destinations.filter((path) => !rendered.has(path));
    const pending = PENDING_ROUTES.filter((route) => !existsSync(join(LANG_ROUTES_DIR, route.file)));
    const expectedMissing = destinations.filter((path) => pending.some((route) => route.owns(path)));
    expect(missing).toEqual(expectedMissing);
    // The pending pages are real tree pages: the statement, the Transit picker and 3 meeting pages.
    if (pending.length === PENDING_ROUTES.length) expect(expectedMissing.sort()).toEqual(['/accessibility/statement', '/bki/meeting', '/kul/meeting', '/pen/meeting', '/transit']);
  }, 60_000);

  it('lists in the sitemap exactly the tree’s indexable pages (no redirect source, no not-offered page, no one-airport picker)', () => {
    expect(sitemapPaths()).toEqual(indexablePaths(nav, inventory));
    const sitemap = new Set(sitemapPaths());
    for (const entry of tree) if (entry.kind !== 'indexable') expect(sitemap.has(entry.path), `${entry.kind} ${entry.path}`).toBe(false);
    expect(tree.filter((entry) => entry.kind === 'single-picker').map((entry) => entry.path)).toEqual(['/shop-dine']);
  });

  it('reaches every sitemap page within 4 taps on a phone and 3 clicks on desktop (BU-3)', () => {
    for (const device of ['phone', 'desktop'] as const) {
      const depths = reachDepths(device, nav, inventory);
      const over = sitemapPaths()
        .map((path) => ({ path, depth: depths.get(path) ?? Infinity }))
        .filter(({ depth }) => depth > DEPTH_BUDGET[device]);
      expect(over, device).toEqual([]);
    }
    const phone = reachDepths('phone', nav, inventory);
    // Spot checks against spec 2.9's depth column.
    expect(phone.get('/flights')).toBe(1);
    expect(phone.get('/help')).toBe(1);
    expect(phone.get('/transit')).toBe(3);
    expect(phone.get('/kul/meeting')).toBe(3);
    expect(phone.get('/kul/shop-dine')).toBe(1);
    const desktop = reachDepths('desktop', nav, inventory);
    expect(desktop.get('/transit')).toBe(1);
    expect(desktop.get('/corporate/about')).toBe(1);
  });
});
