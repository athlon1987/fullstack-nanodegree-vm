/**
 * Round 15 (spec 2.9, 7.3, NV-7, P9): the site tree. One typed module names every destination of
 * the site with its one label (EN and MS, through the main dictionaries' `siteNav` keys), its home
 * menu and column, its footer column, its route builder (network, per airport, and the one-airport
 * shortcut), its availability rule (`offeredSections`, `hasMeetingPage`, carried in `NavData`) and
 * the one display order of sections. The four header menus, the phone Menu, the footer, the
 * Sections panel, the hub grids, the home grid, the pickers and the completeness test read it; no
 * list of links is written twice. Frozen after S0: a change goes through the lead (spec 7.3).
 *
 * Two layers:
 *  - **Data**: `SITE_NODES` (every destination), `SITE_MENUS`, `PHONE_MENU`, `FOOTER_COLUMNS`,
 *    `HOME_GRID`, `SECTION_DISPLAY_ORDER`. Ids and dictionary keys only.
 *  - **Resolvers**: pure functions that turn the data into labels and hrefs for one context
 *    (`NavContext`: a translator, the `NavData` and the remembered airport): `menuModel`,
 *    `phoneMenuModel`, `footerModel`, `homeGridModel`, `airportNav`, `nodeHref`, `sectionLinkHref`,
 *    `networkSectionHref`, `meetingLinks`.
 *
 * Network rule (spec 2.2, P7): with no airport chosen, section links go to the national pickers, or
 * straight to the airport when exactly one airport offers the section (computed, so it reverts by
 * itself when a second airport gains it). With an airport chosen, a section it offers points into
 * it and any other keeps its network link, so menus, the home grid and the footer never change
 * shape. The server HTML always carries the network links (pass no `selection`); the client swaps
 * after hydration, at the same size (static-shell rule, docs/engineering/next16-notes.md).
 *
 * Client-safe: no content beyond the small airport registry. `NavData` comes from the server
 * (`navData()` in `site-tree.server.ts`) and reaches Client Components through `useNavData()`
 * (`nav-data-context.tsx`). Hrefs have NO locale prefix: pass them to `LocaleLink` or `localeHref`.
 *
 * @example Server Component (network links, the server HTML):
 *   const menus = siteMenuModels({ t: getT(lang), nav: navData(), officialSiteUrl });
 * @example Client Component (after hydration, with the remembered airport):
 *   const menus = siteMenuModels({ t: useT(), nav: useNavData(), selection, officialSiteUrl });
 */
import { AIRPORTS, FEATURED_AIRPORT_SLUGS, getAirport, type AirportSelection } from '@/content/airports';
import { pick } from '@/content/values';
import type { Lang } from '@/content/types';
import type { TKey, Translator } from '@/lib/i18n/translate';
import type { IconKey } from '@/components/ui/icon';
import { getSection, hubPath, isOffered, sectionPath, type AirportSectionId, type OfferedSections } from '@/components/shell/sections';
import { SECTION_DISPLAY_ORDER, SECTION_GROUPS, inDisplayOrder, sectionRank, type SectionId } from './section-order';

export { SECTION_DISPLAY_ORDER, SECTION_GROUPS, inDisplayOrder, sectionRank, type SectionId };

/* ---- Availability data ---------------------------------------------------------------------- */

/**
 * What the tree needs to know from the content layer, computed on the server and handed to the
 * client as data (a few hundred bytes):
 *  - `offered`: `offeredSections(slug)` for every airport, in display order (spec 2.5);
 *  - `meeting`: the airports with a Meeting someone page (`hasMeetingPage`, spec 3.10), in the
 *    order of `MAIN_AIRPORTS` then registry order.
 */
export interface NavData {
  offered: OfferedSections;
  meeting: readonly string[];
}

/** No data yet (a client before the provider mounts): every section link stays a network link. */
export const EMPTY_NAV_DATA: NavData = { offered: {}, meeting: [] };

/** The six main airports, in the order every menu, grid and chooser lists them (D-9: KLIA is one). */
export const MAIN_AIRPORTS: readonly string[] = FEATURED_AIRPORT_SLUGS;

/** How many airports the site lists ("All 39 airports"; a count of what the site lists, untagged, J5). */
export const AIRPORT_COUNT = AIRPORTS.length;

/* ---- Nodes ---------------------------------------------------------------------------------- */

/** How a node's href is built. */
export type NodeKind = 'page' | 'section' | 'meeting' | 'external';

/** One destination. */
export interface SiteNodeSpec {
  kind: NodeKind;
  /** The destination's one label: its h1, its tile and its Sections entry (P11). */
  labelKey: TKey;
  /**
   * The form used in menus, the phone Menu and the footer where it differs from the label (the
   * P11 forms): "Find a flight" (the Flights picker), "All travel guides", "Help centre".
   */
  menuLabelKey?: TKey;
  /** Tile text where the Malay label needs soft hyphens (U+00AD, spec 3 "Tiles"); else the label. */
  tileLabelKey?: TKey;
  /** Tile icon (sections and the two network tiles). */
  icon?: IconKey;
  /** `page`: the fixed path without the locale (a fragment marks an in-page destination). */
  path?: string;
  /** `section`: the airport section. */
  section?: SectionId;
  /** Not in the sitemap: personal, utility or internal pages (`SITEMAP_EXCLUDED`). */
  noindex?: true;
}

const section = (id: SectionId, labelKey: TKey, tileLabelKey?: TKey): SiteNodeSpec => ({
  kind: 'section',
  section: id,
  labelKey,
  ...(tileLabelKey ? { tileLabelKey } : {}),
  icon: getSection(id).icon,
});
const page = (path: string, labelKey: TKey, extra: Partial<SiteNodeSpec> = {}): SiteNodeSpec => ({ kind: 'page', path, labelKey, ...extra });

/**
 * Every destination of the site, by id. Per-airport families (hubs, boards, outlets, flight
 * details, news articles) are not listed one by one: hubs and boards appear in menus as groups
 * (`{ group: 'hubs' | 'boards' }`), the rest through their index page (spec 2.7: "every page type,
 * and the index that lists the rest").
 */
export const SITE_NODES = {
  home: page('/', 'siteNav.labels.home', { icon: 'home' }),

  // Airport sections, in display order. No airport chosen: the national picker, or the one airport
  // that offers the section. An airport chosen that offers it: that airport's section.
  flights: section('flights', 'siteNav.labels.flights', 'siteNav.tiles.flights'),
  map: section('map', 'siteNav.labels.map'),
  facilities: section('facilities', 'siteNav.labels.facilities', 'siteNav.tiles.facilities'),
  'shop-dine': section('shop-dine', 'siteNav.labels.shopDine'),
  lounges: section('lounges', 'siteNav.labels.lounges', 'siteNav.tiles.lounges'),
  transit: section('transit', 'siteNav.labels.transit'),
  transport: section('transport', 'siteNav.labels.transport', 'siteNav.tiles.transport'),
  parking: section('parking', 'siteNav.labels.parking'),

  // Flights menu.
  'find-flight': page('/flights', 'siteNav.labels.flights', { menuLabelKey: 'siteNav.labels.findFlight', icon: 'plane-takeoff' }),
  meeting: { kind: 'meeting', labelKey: 'siteNav.labels.meeting', icon: 'users' },
  journey: page('/journey', 'siteNav.labels.journey', { icon: 'bookmark', noindex: true }),

  // At the airport menu (the hubs are a group).
  airports: page('/airports', 'siteNav.labels.airports', { icon: 'tower-control' }),

  // Travel guides (D-5, D-18).
  guides: page('/guides', 'siteNav.labels.guides', { menuLabelKey: 'siteNav.labels.allGuides', tileLabelKey: 'siteNav.tiles.guides', icon: 'route' }),
  'guide.first-time': page('/guides/first-time', 'siteNav.labels.guide.firstTime'),
  'guide.departing': page('/guides/departing', 'siteNav.labels.guide.departing'),
  'guide.check-in': page('/guides/check-in', 'siteNav.labels.guide.checkIn'),
  'guide.security': page('/guides/security', 'siteNav.labels.guide.security'),
  'guide.baggage': page('/guides/baggage', 'siteNav.labels.guide.baggage'),
  'guide.immigration-customs': page('/guides/immigration-customs', 'siteNav.labels.guide.immigrationCustoms'),
  'guide.arriving': page('/guides/arriving', 'siteNav.labels.guide.arriving'),
  'guide.families': page('/guides/families', 'siteNav.labels.guide.families'),
  'guide.reduced-mobility': page('/guides/reduced-mobility', 'siteNav.labels.guide.reducedMobility'),
  'guide.neurodivergent': page('/guides/neurodivergent', 'siteNav.labels.guide.hiddenDisabilities'),
  'guide.older-travellers': page('/guides/older-travellers', 'siteNav.labels.guide.olderTravellers'),

  // Help.
  help: page('/help', 'siteNav.labels.help', { menuLabelKey: 'siteNav.labels.helpCentre', icon: 'circle-help' }),
  notices: page('/notices', 'siteNav.labels.notices', { icon: 'megaphone' }),
  contact: page('/help/contact', 'siteNav.labels.contact', { icon: 'phone' }),
  accessibility: page('/accessibility', 'siteNav.labels.accessibility', { icon: 'accessibility' }),
  concierge: page('/concierge', 'siteNav.labels.concierge', { icon: 'sparkles' }),
  'display-settings': page('/accessibility#settings', 'siteNav.labels.displaySettings', { icon: 'settings-2' }),
  search: page('/search', 'siteNav.labels.search', { icon: 'search', noindex: true }),
  'topic.flights': page('/help/flights', 'siteNav.labels.topic.flights'),
  'topic.baggage': page('/help/baggage', 'siteNav.labels.topic.baggage'),
  'topic.lost-property': page('/help/lost-property', 'siteNav.labels.topic.lostProperty'),
  'topic.terminals': page('/help/terminals', 'siteNav.labels.topic.terminals'),
  'topic.parking-transport': page('/help/parking-transport', 'siteNav.labels.topic.parkingTransport'),
  'topic.feedback': page('/help/feedback', 'siteNav.labels.topic.feedback'),
  'topic.scams': page('/help/scams', 'siteNav.labels.topic.scams'),

  // More from Malaysia Airports (D-6, D-18).
  corporate: page('/corporate', 'siteNav.labels.corporate', { icon: 'landmark' }),
  'corp.about': page('/corporate/about', 'siteNav.labels.corp.about'),
  'corp.leadership': page('/corporate/leadership', 'siteNav.labels.corp.leadership'),
  'corp.network': page('/corporate/network', 'siteNav.labels.corp.network'),
  'corp.business': page('/corporate/business', 'siteNav.labels.corp.business'),
  'corp.sustainability': page('/corporate/sustainability', 'siteNav.labels.corp.sustainability'),
  'corp.careers': page('/corporate/careers', 'siteNav.labels.corp.careers'),
  'corp.media': page('/corporate/news', 'siteNav.labels.corp.media'),
  'corp.governance': page('/corporate/governance', 'siteNav.labels.corp.governance'),
  'official-site': { kind: 'external', labelKey: 'siteNav.labels.officialSite', icon: 'external-link' },

  // About this site.
  'about-prototype': page('/about-this-prototype', 'siteNav.labels.aboutPrototype'),
  privacy: page('/privacy', 'siteNav.labels.privacy'),
  terms: page('/terms', 'siteNav.labels.terms'),
  'accessibility-statement': page('/accessibility/statement', 'siteNav.labels.accessibilityStatement'),
  credits: page('/credits', 'siteNav.labels.credits'),
  offline: page('/offline', 'siteNav.labels.offline', { noindex: true }),
  // Not in any menu or the footer (D-15): one link from About this prototype.
  'design-system': page('/design-system', 'siteNav.labels.designSystem', { noindex: true }),
} as const satisfies Record<string, SiteNodeSpec>;

export type NodeId = keyof typeof SITE_NODES;

/** Every node id, in declaration order. */
export const NODE_IDS = Object.keys(SITE_NODES) as NodeId[];

/** The node of each section. */
export const SECTION_NODE: Readonly<Record<SectionId, NodeId>> = {
  flights: 'flights',
  map: 'map',
  facilities: 'facilities',
  'shop-dine': 'shop-dine',
  lounges: 'lounges',
  transit: 'transit',
  transport: 'transport',
  parking: 'parking',
};

/** A node's spec (typed loosely, for code that walks every node). */
export function siteNode(id: NodeId): SiteNodeSpec {
  return SITE_NODES[id];
}

/* ---- Menus, phone Menu, footer, home grid ---------------------------------------------------- */

/** A menu, column or footer entry: a node, or a group expanded per airport. */
export type NavItemSpec = NodeId | { group: 'hubs' } | { group: 'boards' } | { group: 'overview' };

export type MenuId = 'flights' | 'at-airport' | 'guides' | 'help';

export interface MenuColumnSpec {
  id: string;
  titleKey: TKey;
  /** Apple's "Explore" column: the first, in `type-display-sm`. */
  large?: true;
  /** Its title reads "At {airport}" when the chosen airport offers every item of the column (spec 2.2). */
  airportTitle?: true;
  items: readonly NavItemSpec[];
}

export interface SiteMenuSpec {
  id: MenuId;
  labelKey: TKey;
  columns: readonly MenuColumnSpec[];
}

const GUIDES_BEFORE = ['guide.first-time', 'guide.departing', 'guide.check-in', 'guide.security', 'guide.baggage'] as const satisfies readonly NodeId[];
const GUIDES_BORDERS = ['guide.immigration-customs', 'guide.arriving'] as const satisfies readonly NodeId[];
const GUIDES_EXTRA = ['guide.families', 'guide.reduced-mobility', 'guide.neurodivergent', 'guide.older-travellers'] as const satisfies readonly NodeId[];
/** The 11 guides, in menu order. */
export const GUIDE_NODES: readonly NodeId[] = [...GUIDES_BEFORE, ...GUIDES_BORDERS, ...GUIDES_EXTRA];
/** The 7 help topics of the "Help topics" column (Contact is in "Get help"). */
export const HELP_TOPIC_NODES = ['topic.flights', 'topic.baggage', 'topic.lost-property', 'topic.terminals', 'topic.parking-transport', 'topic.feedback', 'topic.scams'] as const satisfies readonly NodeId[];
/** The company overview and its 8 pages. */
export const CORPORATE_NODES = ['corporate', 'corp.about', 'corp.leadership', 'corp.network', 'corp.business', 'corp.sustainability', 'corp.careers', 'corp.media', 'corp.governance'] as const satisfies readonly NodeId[];
/** "About this site" (phone Menu and footer, not "More from Malaysia Airports"). */
export const ABOUT_SITE_NODES = ['about-prototype', 'privacy', 'terms', 'accessibility-statement', 'credits', 'offline'] as const satisfies readonly NodeId[];
const SECTIONS_IN_TERMINAL = SECTION_GROUPS.inTerminal.map((id) => SECTION_NODE[id]);
const SECTIONS_GETTING_HERE = SECTION_GROUPS.gettingHere.map((id) => SECTION_NODE[id]);

/**
 * The four global menus (spec 2.2, NV-2, with the accepted mockup title "Get help"). Each
 * destination has one home menu; there are no cross-references (P1). At most 3 columns and 9 items
 * a column (BU-4): the hubs group is 6 rows, so "Choose an airport" has 7.
 */
export const SITE_MENUS: readonly SiteMenuSpec[] = [
  {
    id: 'flights',
    labelKey: 'siteNav.menus.flights',
    columns: [
      { id: 'flights', titleKey: 'siteNav.columns.flights', large: true, items: ['find-flight', 'meeting', 'journey'] },
      { id: 'boards', titleKey: 'siteNav.columns.boards', items: [{ group: 'boards' }] },
    ],
  },
  {
    id: 'at-airport',
    labelKey: 'siteNav.menus.atAirport',
    columns: [
      { id: 'airports', titleKey: 'siteNav.columns.chooseAirport', large: true, items: [{ group: 'hubs' }, 'airports'] },
      { id: 'in-terminal', titleKey: 'siteNav.columns.inTerminal', airportTitle: true, items: SECTIONS_IN_TERMINAL },
      { id: 'getting-here', titleKey: 'siteNav.columns.gettingHere', airportTitle: true, items: SECTIONS_GETTING_HERE },
    ],
  },
  {
    id: 'guides',
    labelKey: 'siteNav.menus.guides',
    columns: [
      { id: 'before-you-fly', titleKey: 'siteNav.columns.beforeYouFly', large: true, items: GUIDES_BEFORE },
      { id: 'borders', titleKey: 'siteNav.columns.bordersArriving', items: GUIDES_BORDERS },
      { id: 'extra-needs', titleKey: 'siteNav.columns.extraNeeds', items: [...GUIDES_EXTRA, 'guides'] },
    ],
  },
  {
    id: 'help',
    labelKey: 'siteNav.menus.help',
    columns: [
      { id: 'get-help', titleKey: 'siteNav.columns.getHelp', large: true, items: ['help', 'notices', 'contact', 'accessibility', 'concierge', 'display-settings'] },
      { id: 'topics', titleKey: 'siteNav.columns.helpTopics', items: HELP_TOPIC_NODES },
      { id: 'more', titleKey: 'siteNav.columns.moreFromMahb', items: CORPORATE_NODES },
    ],
  },
];

export interface PhoneGroupSpec {
  id: MenuId | 'more' | 'about-site';
  labelKey: TKey;
  /** The 14 px preview line under a level-1 title (the four menus only). */
  previewKey?: TKey;
  /** Level 2's title links to this index page (Travel guides, Help). */
  titleNode?: NodeId;
  /** Level 2 rows, single column, in order (spec 2.6). */
  rows: readonly NavItemSpec[];
}

/**
 * The phone Menu (spec 2.6, NV-4): level 1 is the airport row, the four groups (title and preview
 * line), "More from Malaysia Airports", "About this site" and the other language (9 controls with
 * close); level 2 is one 52 px header row and at most 12 single-column rows. Every footer link is
 * reachable here except Search (the bar's Search › "Open the search page").
 */
export const PHONE_MENU: readonly PhoneGroupSpec[] = [
  { id: 'flights', labelKey: 'siteNav.menus.flights', previewKey: 'siteNav.preview.flights', rows: ['find-flight', 'meeting', 'journey', { group: 'boards' }] },
  {
    id: 'at-airport',
    labelKey: 'siteNav.menus.atAirport',
    previewKey: 'siteNav.preview.atAirport',
    rows: [{ group: 'overview' }, ...SECTIONS_IN_TERMINAL, ...SECTIONS_GETTING_HERE, 'airports'],
  },
  { id: 'guides', labelKey: 'siteNav.menus.guides', previewKey: 'siteNav.preview.guides', titleNode: 'guides', rows: GUIDE_NODES },
  {
    id: 'help',
    labelKey: 'siteNav.menus.help',
    previewKey: 'siteNav.preview.help',
    titleNode: 'help',
    rows: ['notices', 'contact', 'accessibility', 'concierge', 'display-settings', ...HELP_TOPIC_NODES],
  },
  { id: 'more', labelKey: 'siteNav.phoneMenu.moreFromMahb', rows: [...CORPORATE_NODES, 'official-site'] },
  { id: 'about-site', labelKey: 'siteNav.phoneMenu.aboutSite', rows: ABOUT_SITE_NODES },
];

export type FooterColumnId = 'flights' | 'at-airport' | 'guides' | 'help' | 'mahb' | 'about-site';

export interface FooterColumnSpec {
  id: FooterColumnId;
  titleKey: TKey;
  items: readonly NodeId[];
}

/**
 * The footer, the complete directory (spec 2.7, NV-5): six columns naming every page type and the
 * index that lists the rest. `/offline` has its first link here. No Design system link (D-15).
 */
export const FOOTER_COLUMNS: readonly FooterColumnSpec[] = [
  { id: 'flights', titleKey: 'siteNav.footer.columns.flights', items: ['find-flight', 'meeting', 'journey'] },
  { id: 'at-airport', titleKey: 'siteNav.footer.columns.atAirport', items: ['airports', ...SECTIONS_IN_TERMINAL, ...SECTIONS_GETTING_HERE] },
  { id: 'guides', titleKey: 'siteNav.footer.columns.guides', items: ['guides', ...GUIDE_NODES] },
  {
    id: 'help',
    titleKey: 'siteNav.footer.columns.help',
    items: ['help', 'notices', 'contact', 'accessibility', 'concierge', ...HELP_TOPIC_NODES, 'display-settings', 'search'],
  },
  { id: 'mahb', titleKey: 'siteNav.footer.columns.mahb', items: [...CORPORATE_NODES, 'official-site'] },
  { id: 'about-site', titleKey: 'siteNav.footer.columns.aboutSite', items: ABOUT_SITE_NODES },
];

/** The home page's Explore grid (spec 3.2, D-12): 9 equal tiles, Transit left out. */
export const HOME_GRID: readonly NodeId[] = ['flights', 'map', 'facilities', 'shop-dine', 'lounges', 'transport', 'parking', 'guides', 'help'];

/* ---- Labels --------------------------------------------------------------------------------- */

/** Which form of a node's label: its label, its menu form (P11) or its tile text (soft hyphens). */
export type LabelForm = 'label' | 'menu' | 'tile';

/** A node's text in the translator's language. */
export function nodeLabel(id: NodeId, t: Translator, form: LabelForm = 'label'): string {
  const node = siteNode(id);
  const key = (form === 'menu' && node.menuLabelKey) || (form === 'tile' && node.tileLabelKey) || node.labelKey;
  return t(key, { count: AIRPORT_COUNT });
}

/** An airport's short name ("KLIA", "Kota Kinabalu") in a language; the slug when unknown. */
export function airportName(slug: string, lang: Lang): string {
  const airport = getAirport(slug);
  return airport ? (airport.localShortName ? pick(airport.localShortName, lang) : airport.shortName) : slug.toUpperCase();
}

/** Soft hyphens (U+00AD) removed: compare tile text with labels and accessible names. */
export function stripSoftHyphens(text: string): string {
  return text.replace(/\u00AD/g, '');
}

/* ---- Hrefs ---------------------------------------------------------------------------------- */

/** What the resolvers need. */
export interface NavContext {
  /** Labels in the page's language (`getT(lang)` on the server, `useT()` on the client). */
  t: Translator;
  /** Availability (`navData()` on the server, `useNavData()` on the client). */
  nav: NavData;
  /** The remembered airport. Leave it out for the server HTML (network links). */
  selection?: AirportSelection | null;
  /** The official Malaysia Airports website (source registry); without it the external item is left out. */
  officialSiteUrl?: string;
}

/** The chosen airport's slug, or `undefined`. */
export function chosenSlug(selection: AirportSelection | null | undefined): string | undefined {
  return selection ? getAirport(selection.airport)?.slug : undefined;
}

/** Slugs of the airports that offer a section, in `NavData` order (registry order). */
export function airportsOfferingIn(nav: NavData, id: SectionId): string[] {
  return Object.entries(nav.offered)
    .filter(([, sections]) => sections.includes(id))
    .map(([slug]) => slug);
}

/**
 * Where a section link leads with no airport chosen (spec 2.3): its national picker, or straight to
 * the airport's section when exactly one airport offers it (Shops and food -> `/kul/shop-dine`
 * today). Computed, so it reverts by itself when a second airport gains the section.
 */
export function networkSectionHref(id: SectionId, nav: NavData): string {
  const offering = airportsOfferingIn(nav, id);
  return offering.length === 1 ? sectionPath(offering[0], id) : hubPath(id);
}

/** True when a section's picker is skipped by navigation (one airport offers it): out of the sitemap and `noindex`. */
export function isSingleAirportSection(id: SectionId, nav: NavData): boolean {
  return airportsOfferingIn(nav, id).length === 1;
}

/**
 * A section link under the network rule (spec 2.2, P7): into the chosen airport when it offers the
 * section (with its terminal, `?t=T1`), otherwise the network link.
 */
export function sectionLinkHref(id: SectionId, ctx: Pick<NavContext, 'nav' | 'selection'>): string {
  const slug = chosenSlug(ctx.selection);
  if (slug && isOffered(ctx.nav.offered, slug, id)) return sectionPath(slug, id, ctx.selection?.terminal);
  return networkSectionHref(id, ctx.nav);
}

/** The airports with a Meeting someone page, main airports first (KLIA, Penang, Kota Kinabalu today). */
export function meetingAirportsIn(nav: NavData): string[] {
  const rank = (slug: string) => {
    const index = MAIN_AIRPORTS.indexOf(slug);
    return index === -1 ? MAIN_AIRPORTS.length : index;
  };
  return [...nav.meeting].sort((a, b) => rank(a) - rank(b));
}

/** Path of an airport's Meeting someone page. */
export function meetingPath(slug: string): string {
  return `/${slug}/meeting`;
}

/** One airport link of the Meeting someone row. */
export interface MeetingLink {
  airport: string;
  /** The airport's short name. */
  label: string;
  href: string;
}

/**
 * The Meeting someone row (spec 2.2): one link when the chosen airport has a meeting page
 * ("Meeting someone at KLIA"), otherwise one link per airport that has one ("Meeting someone at:
 * KLIA · Penang · Kota Kinabalu").
 */
export function meetingLinks(ctx: Pick<NavContext, 'nav' | 'selection' | 't'>): MeetingLink[] {
  const slug = chosenSlug(ctx.selection);
  const airports = slug && ctx.nav.meeting.includes(slug) ? [slug] : meetingAirportsIn(ctx.nav);
  return airports.map((airport) => ({ airport, label: airportName(airport, ctx.t.lang), href: meetingPath(airport) }));
}

/**
 * The href of a node in a context. Sections follow the network rule; the Meeting row's single href
 * is the chosen airport's page, else the first airport's (use `meetingLinks` to render the row);
 * the external node needs `officialSiteUrl` (else `undefined`).
 */
export function nodeHref(id: NodeId, ctx: Pick<NavContext, 'nav' | 'selection' | 'officialSiteUrl'>): string | undefined {
  const node = siteNode(id);
  switch (node.kind) {
    case 'page':
      return node.path;
    case 'section':
      return sectionLinkHref(node.section as SectionId, ctx);
    case 'meeting': {
      const slug = chosenSlug(ctx.selection);
      const airports = slug && ctx.nav.meeting.includes(slug) ? [slug] : meetingAirportsIn(ctx.nav);
      return airports[0] ? meetingPath(airports[0]) : undefined;
    }
    case 'external':
      return ctx.officialSiteUrl;
  }
}

/* ---- Resolved models ------------------------------------------------------------------------ */

/** One rendered entry of a menu, the phone Menu or the footer. */
export interface NavLink {
  /** Stable key: `node:help`, `hub:kul`, `board:kul`, `overview:kul`. */
  key: string;
  label: string;
  /** Without the locale (an absolute URL for the external item). */
  href: string;
  /** The official site: open with the external-link mark. */
  external?: true;
  /** Marked "Your airport" (the chosen airport's board, hub or overview row). */
  yourAirport?: true;
  /** The section a section item stands for (to mark the current page or swap after hydration). */
  section?: SectionId;
  /** The node it comes from (`undefined` for hubs, boards and the overview row). */
  node?: NodeId;
  /** The Meeting someone row with no single airport: the prefix label and one link per airport. */
  links?: MeetingLink[];
}

function hubLinks(ctx: NavContext, withOverview: boolean): NavLink[] {
  const slug = chosenSlug(ctx.selection);
  const others = MAIN_AIRPORTS.filter((airport) => airport !== slug);
  const links: NavLink[] = [];
  if (slug && withOverview) {
    links.push({ key: `overview:${slug}`, label: ctx.t('siteNav.labels.airportOverview', { airport: airportName(slug, ctx.t.lang) }), href: sectionPath(slug), yourAirport: true });
  }
  for (const airport of slug && withOverview ? others : MAIN_AIRPORTS) {
    links.push({ key: `hub:${airport}`, label: airportName(airport, ctx.t.lang), href: sectionPath(airport) });
  }
  return links;
}

function boardLinks(ctx: NavContext): NavLink[] {
  const slug = chosenSlug(ctx.selection);
  return MAIN_AIRPORTS.map((airport) => ({
    key: `board:${airport}`,
    label: airportName(airport, ctx.t.lang),
    href: sectionPath(airport, 'flights'),
    ...(airport === slug ? { yourAirport: true as const } : {}),
  }));
}

function nodeLink(id: NodeId, ctx: NavContext, form: LabelForm): NavLink | null {
  const node = siteNode(id);
  if (node.kind === 'meeting') {
    const links = meetingLinks(ctx);
    if (links.length === 0) return null;
    if (links.length === 1) return { key: `node:${id}`, node: id, label: ctx.t('siteNav.labels.meetingAt', { airport: links[0].label }), href: links[0].href };
    return { key: `node:${id}`, node: id, label: ctx.t('siteNav.labels.meetingAtList'), href: links[0].href, links };
  }
  const href = nodeHref(id, ctx);
  if (!href) return null;
  return {
    key: `node:${id}`,
    node: id,
    label: nodeLabel(id, ctx.t, form),
    href,
    ...(node.kind === 'external' ? { external: true as const } : {}),
    ...(node.section ? { section: node.section } : {}),
  };
}

/** Expand items into links (groups per airport, nodes through the network rule). */
export function resolveItems(items: readonly NavItemSpec[], ctx: NavContext, form: LabelForm = 'menu'): NavLink[] {
  return items.flatMap((item): NavLink[] => {
    if (typeof item === 'string') {
      const link = nodeLink(item, ctx, form);
      return link ? [link] : [];
    }
    if (item.group === 'boards') return boardLinks(ctx);
    if (item.group === 'hubs') return hubLinks(ctx, true);
    // 'overview': the chosen airport's overview row (phone Menu, At the airport), nothing otherwise.
    const slug = chosenSlug(ctx.selection);
    return slug ? hubLinks(ctx, true).slice(0, 1) : [];
  });
}

export interface MenuColumnModel {
  id: string;
  title: string;
  large: boolean;
  items: NavLink[];
}

export interface MenuModel {
  id: MenuId;
  label: string;
  columns: MenuColumnModel[];
}

/** A column's title: "At {airport}" only when the chosen airport offers every item of the column. */
function columnTitle(column: MenuColumnSpec, ctx: NavContext): string {
  const slug = chosenSlug(ctx.selection);
  if (slug && column.airportTitle) {
    const sections = column.items.flatMap((item) => (typeof item === 'string' && siteNode(item).section ? [siteNode(item).section as SectionId] : []));
    if (sections.length > 0 && sections.every((id) => isOffered(ctx.nav.offered, slug, id))) {
      return ctx.t('siteNav.columns.atAirport', { airport: airportName(slug, ctx.t.lang) });
    }
  }
  return ctx.t(column.titleKey);
}

/** One menu, resolved (spec 2.2). */
export function menuModel(id: MenuId, ctx: NavContext): MenuModel {
  const menu = SITE_MENUS.find((candidate) => candidate.id === id) as SiteMenuSpec;
  return {
    id,
    label: ctx.t(menu.labelKey),
    columns: menu.columns.map((column) => ({ id: column.id, title: columnTitle(column, ctx), large: Boolean(column.large), items: resolveItems(column.items, ctx) })),
  };
}

/** The four menus, resolved, in header order. */
export function siteMenuModels(ctx: NavContext): MenuModel[] {
  return SITE_MENUS.map((menu) => menuModel(menu.id, ctx));
}

export interface PhoneGroupModel {
  id: PhoneGroupSpec['id'];
  label: string;
  preview?: string;
  /** Level 2's title link (Travel guides, Help). */
  titleHref?: string;
  rows: NavLink[];
}

/** The phone Menu's groups, resolved: level 1 shows `label` and `preview`; level 2 shows `rows`. */
export function phoneMenuModel(ctx: NavContext): PhoneGroupModel[] {
  return PHONE_MENU.map((group) => ({
    id: group.id,
    label: ctx.t(group.labelKey),
    ...(group.previewKey ? { preview: ctx.t(group.previewKey) } : {}),
    ...(group.titleNode ? { titleHref: nodeHref(group.titleNode, ctx) } : {}),
    rows: resolveItems(group.rows, ctx),
  }));
}

export interface FooterColumnModel {
  id: FooterColumnId;
  title: string;
  items: NavLink[];
}

/** The footer directory, resolved (spec 2.7). */
export function footerModel(ctx: NavContext): FooterColumnModel[] {
  return FOOTER_COLUMNS.map((column) => ({ id: column.id, title: ctx.t(column.titleKey), items: resolveItems(column.items, ctx) }));
}

/** One tile of a grid: icon and name only (J2). */
export interface TileModel {
  key: string;
  /** Tile text (may carry soft hyphens in Malay). */
  label: string;
  /** The label without soft hyphens (accessible name, comparisons). */
  name: string;
  icon: IconKey;
  href: string;
  section?: SectionId;
}

/** The home page's 9 Explore tiles under the network rule (spec 3.2). */
export function homeGridModel(ctx: NavContext): TileModel[] {
  return HOME_GRID.map((id) => {
    const node = siteNode(id);
    return {
      key: `node:${id}`,
      label: nodeLabel(id, ctx.t, 'tile'),
      name: nodeLabel(id, ctx.t, 'label'),
      icon: node.icon ?? 'circle',
      href: nodeHref(id, ctx) as string,
      ...(node.section ? { section: node.section } : {}),
    };
  });
}

/* ---- One airport: the hub grid and the Sections panel (LN-2, PG-T2) -------------------------- */

/** One offered section of an airport. */
export interface AirportSectionLink {
  id: SectionId;
  labelKey: TKey;
  /** Tile text key (soft hyphens in Malay); equals `labelKey` where none is needed. */
  tileLabelKey: TKey;
  icon: IconKey;
  href: string;
}

/**
 * Everything at one airport, in one list: the hub's grid and Meeting row and the Sections panel
 * are both drawn from this, so they name exactly the same destinations (spec 2.4, LN-T2, PG-T2).
 */
export interface AirportNav {
  /** The airport's slug. */
  airport: string;
  /** "{Airport} · Overview" -> the hub. */
  overview: { labelKey: TKey; href: string };
  /** Offered sections in display order (`offeredSections`). Empty for Pangkor-type airports (no Sections button, LN-1d). */
  sections: AirportSectionLink[];
  /** "Meeting someone at {airport}" where the page exists (`hasMeetingPage`). */
  meeting: { labelKey: TKey; href: string } | null;
  /** Sections not offered, in display order: the hub names them once, as plain text (spec 2.5). */
  missing: SectionId[];
  /** The panel's last entry (a button that opens the chooser). */
  changeAirportKey: TKey;
}

/**
 * The airport's own navigation (spec 2.4): the hub grid, the Meeting row and the Sections panel.
 * `terminal` (KLIA) is kept on section links as `?t=`, as `sectionPath` does; the panel has no
 * terminal switch.
 *
 * @example airportNav('kul', navData()).sections.map((s) => s.id)
 *   // ['flights', 'map', 'facilities', 'shop-dine', 'lounges', 'transit', 'transport', 'parking']
 */
export function airportNav(slugOrCode: string, nav: NavData, options: { terminal?: AirportSelection['terminal'] } = {}): AirportNav {
  const slug = getAirport(slugOrCode)?.slug ?? slugOrCode.toLowerCase();
  const offered = inDisplayOrder((nav.offered[slug] ?? []) as readonly AirportSectionId[]) as SectionId[];
  return {
    airport: slug,
    overview: { labelKey: 'siteNav.labels.airportOverview', href: sectionPath(slug) },
    sections: offered.map((id) => {
      const node = siteNode(SECTION_NODE[id]);
      return { id, labelKey: node.labelKey, tileLabelKey: node.tileLabelKey ?? node.labelKey, icon: node.icon ?? 'circle', href: sectionPath(slug, id, options.terminal) };
    }),
    meeting: nav.meeting.includes(slug) ? { labelKey: 'siteNav.labels.meetingAt', href: meetingPath(slug) } : null,
    missing: SECTION_DISPLAY_ORDER.filter((id) => !offered.includes(id)),
    changeAirportKey: 'siteNav.localNav.changeAirport',
  };
}

/* ---- Where a page sits ---------------------------------------------------------------------- */

/**
 * The menu a page belongs to (its category), for a header that marks the open category; `null` for
 * the home page and pages outside the four menus (About this site, search).
 */
export function menuForPath(pathname: string): MenuId | null {
  const [first, second] = pathname.split(/[?#]/)[0].split('/').filter(Boolean);
  if (!first) return null;
  if (first === 'flights' || first === 'journey') return 'flights';
  if (getAirport(first)) return second === 'flights' || second === 'meeting' ? 'flights' : 'at-airport';
  if (first === 'airports' || ['map', 'facilities', 'shop-dine', 'lounges', 'transit', 'transport', 'parking'].includes(first)) return 'at-airport';
  if (first === 'guides') return 'guides';
  if (['help', 'notices', 'accessibility', 'concierge', 'corporate'].includes(first)) return second === 'statement' ? null : 'help';
  return null;
}

/** The node whose fixed path is this path (without the locale, query or fragment), if any. */
export function nodeForPath(pathname: string): NodeId | undefined {
  const path = pathname.split(/[?#]/)[0] || '/';
  return NODE_IDS.find((id) => {
    const node = siteNode(id);
    return node.kind === 'page' && node.path === path;
  });
}
