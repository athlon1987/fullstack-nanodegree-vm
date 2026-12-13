/**
 * Round 15 (spec 1.2 BU-3, 2.9, CM-T1): how many taps (phone) or clicks (desktop) each page is
 * from the home page with no airport chosen, by the surfaces the site tree defines. A model, not a
 * crawl: the e2e crawl (CM-T2) checks the built pages against the same budgets.
 *
 * Counting rules (BU-3): opening a menu, sheet or panel is a tap; following a link is a tap; an
 * in-page reveal (a closed group, "Show all") is a tap. On desktop the footer costs no tap (one
 * End key or scroll gesture: the footer is the directory), so a footer link is one click from any
 * page. Phones never rely on the footer: every footer link is also in the phone Menu (Search
 * through the bar's Search › "Open the search page").
 *
 * Surfaces modelled, beyond the shell:
 *  - home: the 9 Explore tiles; the alert strip's Details (the demonstration shows on home, D-1);
 *  - a national picker: the airports that offer its section; `/flights`: every board;
 *  - `/airports`: every hub (STOLports behind one closed group);
 *  - an airport page: the local nav's Sections panel (every offered section, the overview and the
 *    Meeting row); a hub's grid and Meeting row; a board's Arrivals view "Meeting someone?";
 *    the directory's outlets (behind "Show all");
 *  - index pages: guides, help topics, corporate pages, news articles;
 *  - `/about-this-prototype` -> `/design-system`, `/accessibility` -> `/accessibility/statement`.
 *
 * Pure (client-safe): pass `NavData` and the content lists (`siteTreeInventory()`).
 */
import { AIRPORTS, getAirport } from '@/content/airports';
import { sectionPath } from '@/components/shell/sections';
import {
  CORPORATE_NODES,
  FOOTER_COLUMNS,
  HELP_TOPIC_NODES,
  HOME_GRID,
  MAIN_AIRPORTS,
  PHONE_MENU,
  SECTION_DISPLAY_ORDER,
  SITE_MENUS,
  airportsOfferingIn,
  meetingPath,
  nodeHref,
  resolveItems,
  type NavData,
  type NavItemSpec,
  type SectionId,
} from './site-tree';
import type { Translator } from '@/lib/i18n/translate';

export type Device = 'phone' | 'desktop';

/** Content lists the index pages reach (see `SiteTreeInventory` in `site-tree.server.ts`). */
export interface ReachInventory {
  outlets: Readonly<Record<string, readonly string[]>>;
  news: readonly string[];
  guides: readonly string[];
  helpTopics: readonly string[];
}

/** The BU-3 budgets: any sitemap page from home. */
export const DEPTH_BUDGET: Readonly<Record<Device, number>> = { phone: 4, desktop: 3 };

/** A translator that returns the key: hrefs do not depend on labels. */
const KEYS: Translator = Object.assign((key: string) => key, { count: (key: string) => key, lang: 'en' as const }) as unknown as Translator;

type Edge = [path: string, cost: number];

const strip = (href: string): string => href.split(/[?#]/)[0] || '/';

function hrefsOf(items: readonly NavItemSpec[], nav: NavData): string[] {
  return resolveItems(items, { t: KEYS, nav }).flatMap((link) => [link.href, ...(link.links ?? []).map((item) => item.href)]).filter((href) => href.startsWith('/'));
}

/** Links of the shell on every page (nothing chosen). */
function shellEdges(device: Device, nav: NavData): Edge[] {
  const edges: Edge[] = [
    ['/', 1],
    ['/about-this-prototype', 1],
    ['/journey', 1],
    ['/search', 2],
    // The airport button opens the chooser: the 6 main airports, and "All 39 airports" at its foot.
    ...MAIN_AIRPORTS.map((slug): Edge => [sectionPath(slug), 2]),
    ['/airports', 2],
  ];
  if (device === 'phone') {
    edges.push(['/flights', 1]);
    for (const group of PHONE_MENU) {
      for (const href of hrefsOf(group.rows, nav)) edges.push([href, 3]);
      if (group.titleNode) edges.push([nodeHref(group.titleNode, { nav }) as string, 3]);
    }
  } else {
    for (const menu of SITE_MENUS) for (const column of menu.columns) for (const href of hrefsOf(column.items, nav)) edges.push([href, 2]);
    for (const column of FOOTER_COLUMNS) for (const href of hrefsOf(column.items, nav)) edges.push([href, 1]);
  }
  return edges;
}

/** Links of one page's own content (beyond the shell). */
function pageEdges(path: string, nav: NavData, inventory: ReachInventory): Edge[] {
  const [first, second] = path.split('/').filter(Boolean);
  const edges: Edge[] = [];
  if (path === '/') {
    for (const href of hrefsOf(HOME_GRID, nav)) edges.push([href, 1]);
    edges.push(['/notices', 1]);
    return edges;
  }
  if (path === '/flights') return airportsOfferingIn(nav, 'flights').map((slug): Edge => [sectionPath(slug, 'flights'), 1]);
  if (!second && (SECTION_DISPLAY_ORDER as readonly string[]).includes(first)) {
    return airportsOfferingIn(nav, first as SectionId).map((slug): Edge => [sectionPath(slug, first as SectionId), 1]);
  }
  if (path === '/airports') return AIRPORTS.map((airport): Edge => [sectionPath(airport.slug), airport.classification === 'stolport' ? 2 : 1]);
  if (path === '/guides') return inventory.guides.map((slug): Edge => [`/guides/${slug}`, 1]);
  if (path === '/help') return [...hrefsOf(HELP_TOPIC_NODES, nav), '/help/contact', '/accessibility', ...inventory.helpTopics.map((slug) => `/help/${slug}`)].map((href): Edge => [href, 1]);
  if (path === '/corporate') return [...hrefsOf(CORPORATE_NODES, nav), '/corporate/news'].map((href): Edge => [href, 1]);
  if (path === '/corporate/news') return inventory.news.map((slug): Edge => [`/corporate/news/${slug}`, 1]);
  if (path === '/about-this-prototype') return [['/design-system', 1]];
  if (path === '/accessibility') return [['/accessibility/statement', 1]];

  const airport = first ? getAirport(first) : undefined;
  if (airport) {
    const slug = airport.slug;
    const offered = (nav.offered[slug] ?? []) as readonly SectionId[];
    const meeting = nav.meeting.includes(slug);
    // Every page under /[airport]: the local nav's name (the hub) and its Sections panel.
    edges.push([sectionPath(slug), 1]);
    for (const id of offered) edges.push([sectionPath(slug, id), 2]);
    if (meeting) edges.push([meetingPath(slug), 2]);
    if (!second) {
      // The hub's own grid and Meeting row, on its first screen.
      for (const id of offered) edges.push([sectionPath(slug, id), 1]);
      if (meeting) edges.push([meetingPath(slug), 1]);
    }
    if (second === 'flights' && meeting) edges.push([meetingPath(slug), 2]);
    if (second === 'shop-dine' && offered.includes('shop-dine')) for (const outlet of inventory.outlets[slug] ?? []) edges.push([`/${slug}/shop-dine/${outlet}`, 2]);
  }
  return edges;
}

/**
 * Depth of every reachable path (without the locale), from home with no airport chosen.
 *
 * @example reachDepths('phone', navData(), siteTreeInventory()).get('/kul/meeting') // 3
 */
export function reachDepths(device: Device, nav: NavData, inventory: ReachInventory): Map<string, number> {
  const shell = shellEdges(device, nav);
  const depth = new Map<string, number>([['/', 0]]);
  // Dijkstra with small integer costs: a bucket queue.
  const buckets: string[][] = [['/']];
  for (let d = 0; d < buckets.length; d += 1) {
    for (const path of buckets[d] ?? []) {
      if (depth.get(path) !== d) continue;
      for (const [href, cost] of [...shell, ...pageEdges(path, nav, inventory)]) {
        const target = strip(href);
        const next = d + cost;
        if (next < (depth.get(target) ?? Infinity)) {
          depth.set(target, next);
          (buckets[next] ??= []).push(target);
        }
      }
    }
  }
  return depth;
}
