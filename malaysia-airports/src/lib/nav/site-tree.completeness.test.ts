import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { langParams } from '@/lib/i18n';
import { sitemapPaths, staticRoutePaths, LANG_ROUTES_DIR } from '@/lib/seo/site-routes';
import { DEPTH_BUDGET, reachDepths } from './reach';
import { indexablePaths, navData, siteTreeInventory, treePagePaths } from './site-tree.server';

/**
 * CM-T1 (spec 8.4), as a unit test, in its full form since integration (I1): the three routes the
 * tree named before other streams built them (`/accessibility/statement` by C, `/transit` and
 * `/[airport]/meeting` by B) exist, and every node of the tree renders.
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

/** Route files of the tree's new pages, built by streams B and C in round 15 (S0 listed them first). */
const ROUND15_ROUTES = ['accessibility/statement/page.tsx', 'transit/page.tsx', '[airport]/meeting/page.tsx'] as const;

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

  it('renders every page the tree names, the three round-15 routes included', async () => {
    for (const file of ROUND15_ROUTES) expect(existsSync(join(LANG_ROUTES_DIR, file)), file).toBe(true);
    const rendered = new Set(await renderablePaths());
    const destinations = tree.filter((entry) => entry.kind !== 'redirect').map((entry) => entry.path);
    expect(destinations.filter((path) => !rendered.has(path))).toEqual([]);
    for (const path of ['/accessibility/statement', '/transit', '/kul/meeting', '/pen/meeting', '/bki/meeting']) expect(rendered.has(path), path).toBe(true);
    for (const path of ['/pkg/meeting', '/kch/meeting']) expect(rendered.has(path), path).toBe(false);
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
