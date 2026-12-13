/**
 * Round 15 (spec 2.9, 7.3): the site tree's server half. It reads the content layer, so never
 * import it from a Client Component: hand `navData()` to the client instead (`NavDataProvider`).
 *
 *  - `navData()`: what the client resolvers need (`offered`, `meeting`).
 *  - `siteTreeInventory()` and `treePagePaths()`: every page the tree covers, classified, for the
 *    sitemap (`sitemapPaths()` in `src/lib/seo/site-routes.ts`) and the completeness test (CM-T1).
 */
import 'server-only';
import { AIRPORTS, getAirportContent, guideSlugs, helpTopicSlugs } from '@/content';
import { mediaSlugs } from '@/components/corporate/corporate-data.server';
import { sectionPath } from '@/components/shell/sections';
import { offeredSectionMap } from '@/components/shell/sections.server';
import { REDIRECT_SOURCES } from '@/lib/seo/round15-redirects';
import { meetingAirports } from './has-meeting-page';
import { NODE_IDS, SECTION_DISPLAY_ORDER, isSingleAirportSection, meetingAirportsIn, meetingPath, siteNode, type NavData, type SectionId } from './site-tree';

let cached: NavData | undefined;

/**
 * The tree's availability data: `offeredSections` for every airport and the airports with a
 * Meeting someone page. Pure content, so it is computed once per server process.
 *
 * @example <NavDataProvider value={navData()}>{children}</NavDataProvider>
 */
export function navData(): NavData {
  if (!cached) {
    const nav: NavData = { offered: offeredSectionMap(), meeting: meetingAirports() };
    cached = { ...nav, meeting: meetingAirportsIn(nav) };
  }
  return cached;
}

/** Content-backed lists the tree reaches through index pages (outlets, news articles, guides, topics). */
export interface SiteTreeInventory {
  /** Outlet slugs per airport (outlet pages `/[a]/shop-dine/[outlet]`). */
  outlets: Readonly<Record<string, readonly string[]>>;
  /** News article slugs (`/corporate/news/[slug]`). */
  news: readonly string[];
  /** Guide slugs (`/guides/[topic]`). */
  guides: readonly string[];
  /** Help topic slugs that still have their own page (the moved topics are redirect sources). */
  helpTopics: readonly string[];
}

export function siteTreeInventory(): SiteTreeInventory {
  return {
    outlets: Object.fromEntries(AIRPORTS.map((airport) => [airport.slug, (getAirportContent(airport.slug)?.outlets ?? []).map((outlet) => outlet.slug)])),
    news: mediaSlugs(),
    guides: guideSlugs(),
    helpTopics: helpTopicSlugs().filter((slug) => !REDIRECT_SOURCES.includes(`/help/${slug}`)),
  };
}

/** How the tree classifies a page path (without the locale). */
export type TreePathKind =
  /** A destination: in the sitemap. */
  | 'indexable'
  /** A destination that is personal, utility or internal: linked, `noindex`, out of the sitemap. */
  | 'utility'
  /** A national picker skipped by navigation because one airport offers its section: answers, `noindex`, out of the sitemap. */
  | 'single-picker'
  /** A section page the airport does not offer (coming-soon or short transit page): answers, `noindex`, out of the sitemap, never linked. */
  | 'not-offered'
  /** Redirects elsewhere (the four round-15 moves, `/airports/not-published`). */
  | 'redirect';

export interface TreePath {
  path: string;
  kind: TreePathKind;
}

/**
 * Every page path the tree knows, classified (both locales share it). Static destinations come
 * from `SITE_NODES`; airport pages from `offeredSections` (offered) and route availability (not
 * offered); outlets of airports that offer Shops and food; meeting pages; guides, help topics and
 * news articles from the content. This is what the sitemap lists (`kind === 'indexable'`).
 */
export function treePagePaths(nav: NavData = navData(), inventory: SiteTreeInventory = siteTreeInventory()): TreePath[] {
  const paths: TreePath[] = [];
  const add = (path: string, kind: TreePathKind) => paths.push({ path, kind });

  for (const id of NODE_IDS) {
    const node = siteNode(id);
    if (node.kind === 'page' && node.path && !node.path.includes('#')) add(node.path, node.noindex ? 'utility' : 'indexable');
    if (node.kind === 'section' && node.section) {
      // The national picker of the section (`/flights` is the Find a flight page node, listed above).
      const picker = `/${node.section}`;
      if (node.section !== 'flights') add(picker, isSingleAirportSection(node.section, nav) ? 'single-picker' : 'indexable');
    }
  }
  for (const slug of inventory.guides) add(`/guides/${slug}`, 'indexable');
  for (const slug of inventory.helpTopics) add(`/help/${slug}`, 'indexable');
  for (const slug of inventory.news) add(`/corporate/news/${slug}`, 'indexable');

  for (const airport of AIRPORTS) {
    const offered = (nav.offered[airport.slug] ?? []) as readonly SectionId[];
    add(sectionPath(airport.slug), 'indexable');
    // Every section URL of every airport answers (round 10): the section's page where it is
    // offered; otherwise its coming-soon page or, for Transit where the airport has content but
    // no transfer fact, the short transit page (both `noindex`, spec 2.5).
    for (const section of SECTION_DISPLAY_ORDER) add(sectionPath(airport.slug, section), offered.includes(section) ? 'indexable' : 'not-offered');
    if (offered.includes('shop-dine')) for (const outlet of inventory.outlets[airport.slug] ?? []) add(`/${airport.slug}/shop-dine/${outlet}`, 'indexable');
    if (nav.meeting.includes(airport.slug)) add(meetingPath(airport.slug), 'indexable');
  }

  for (const source of REDIRECT_SOURCES) add(source, 'redirect');
  add('/airports/not-published', 'redirect');

  const seen = new Set<string>();
  return paths.filter(({ path }) => (seen.has(path) ? false : (seen.add(path), true)));
}

/** The sitemap's paths according to the tree (CM-T1: `sitemapPaths()` must equal this). */
export function indexablePaths(nav: NavData = navData(), inventory: SiteTreeInventory = siteTreeInventory()): string[] {
  return treePagePaths(nav, inventory)
    .filter((entry) => entry.kind === 'indexable')
    .map((entry) => entry.path);
}

/**
 * True when a national picker's section is offered at only one airport: navigation skips the
 * picker, and the picker page should be `noindex` (spec 2.3; stream B applies it in the picker's
 * metadata, `hubMetadata`). `/shop-dine` today.
 */
export function isSingleAirportPicker(section: SectionId): boolean {
  return isSingleAirportSection(section, navData());
}
