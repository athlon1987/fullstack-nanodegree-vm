/**
 * The airport section registry and the one way to build links into airport-scoped pages.
 *
 * Build-spec section 4: primary navigation is the same everywhere. With an airport selected the
 * airport-scoped items go to `/[airport]/<section>`; with none they go to the section's network
 * page (`hubPath`: `/flights`, `/transport`, ...), which features the airports where the section
 * is ready and offers the airport picker (round 10; until then `/airports?then=<section>`).
 *
 * Round 10 (client request 4): every airport has a page for every section. A section "exists"
 * (`hasSection`, `SectionAvailability`) only when the content layer has something for it, which
 * keeps the concierge, search and status lines honest; every other section is "coming soon"
 * (`isComingSoon`): its real URL answers with the coming-soon page, and navigation shows it,
 * marked, instead of hiding it or sending the visitor to the old "not published" notice.
 *
 * This module is client-safe: it holds no content. Which sections exist for which airport is
 * computed on the server (`sections.server.ts`) and reaches Client Components through
 * `useSectionAvailability()` from `shell-context.tsx`.
 *
 * Hrefs returned here have NO locale prefix: pass them to `LocaleLink` or `localeHref`.
 */
import { getAirport, type AirportSelection } from '@/content/airports';
import type { AirportContent, GuideNote, TerminalId, TransportOption } from '@/content/types';
import type { TKey } from '@/lib/i18n/translate';
import type { IconKey } from '@/components/ui/icon';
import { inDisplayOrder, type SectionId } from '@/lib/nav/section-order';

/** Airport sections in their fixed order. `overview` is the airport home itself. */
export const AIRPORT_SECTION_IDS = ['overview', 'flights', 'map', 'facilities', 'transport', 'parking', 'shop-dine', 'lounges', 'transit'] as const;

/** One section of an airport: also its route segment (`overview` has none). */
export type AirportSectionId = (typeof AIRPORT_SECTION_IDS)[number];

/** Display data for a section. */
export interface AirportSectionMeta {
  id: AirportSectionId;
  /** Route segment under `/[airport]`; empty for the overview. */
  segment: string;
  /** Dictionary key of the short label used in navigation. */
  labelKey: TKey;
  /** Dictionary key of a one-line description (cards on the airport overview). */
  descriptionKey?: TKey;
  icon: IconKey;
}

/** The registry, in navigation order. */
export const AIRPORT_SECTIONS: readonly AirportSectionMeta[] = [
  { id: 'overview', segment: '', labelKey: 'airportPage.overview', icon: 'tower-control' },
  { id: 'flights', segment: 'flights', labelKey: 'nav.flights', descriptionKey: 'airportPage.sections.flights', icon: 'plane-takeoff' },
  { id: 'map', segment: 'map', labelKey: 'nav.map', descriptionKey: 'airportPage.sections.map', icon: 'map' },
  { id: 'facilities', segment: 'facilities', labelKey: 'nav.facilities', descriptionKey: 'airportPage.sections.facilities', icon: 'map-pin' },
  { id: 'transport', segment: 'transport', labelKey: 'nav.groundTransport', descriptionKey: 'airportPage.sections.transport', icon: 'train-front' },
  { id: 'parking', segment: 'parking', labelKey: 'nav.parking', descriptionKey: 'airportPage.sections.parking', icon: 'square-parking' },
  { id: 'shop-dine', segment: 'shop-dine', labelKey: 'nav.shopDine', descriptionKey: 'airportPage.sections.shopDine', icon: 'utensils' },
  { id: 'lounges', segment: 'lounges', labelKey: 'nav.lounges', descriptionKey: 'airportPage.sections.lounges', icon: 'armchair' },
  { id: 'transit', segment: 'transit', labelKey: 'nav.transit', descriptionKey: 'airportPage.sections.transit', icon: 'arrow-left-right' },
];

const BY_ID = new Map(AIRPORT_SECTIONS.map((section) => [section.id, section]));

/** Type guard for route segments and the `?then=` parameter. */
export function isAirportSection(value: unknown): value is AirportSectionId {
  return typeof value === 'string' && BY_ID.has(value as AirportSectionId);
}

/** Display data for one section. */
export function getSection(id: AirportSectionId): AirportSectionMeta {
  return BY_ID.get(id) as AirportSectionMeta;
}

/** Sections available per airport slug, as computed on the server from the content layer. */
export type SectionAvailability = Readonly<Record<string, readonly AirportSectionId[]>>;

/** What `sectionsForContent` needs to know about an airport. */
export type SectionContentInput = Pick<AirportContent, 'facilities' | 'outlets' | 'transport' | 'carParks' | 'maps' | 'guidesNotes'> & Partial<Pick<AirportContent, 'hasContent'>>;

/**
 * The sections an airport gets, from what the content layer holds for it:
 *  - `overview` always;
 *  - `flights` when the demo provider has a board for the airport (`hasFlights`);
 *  - `map`, `facilities`, `transport`, `parking`, `shop-dine` when their collection is not empty;
 *  - `lounges` when a lounge or a hotel is published;
 *  - `transit` when there is a transit note or an inter-terminal transfer, or when the airport has
 *    a content file (round 11: its transit page then gives the basics of changing flights and what
 *    is published for the airport; before, the section bar marked it "coming soon" while the
 *    coming-soon pages listed it under "Ready now").
 */
export function sectionsForContent(content: SectionContentInput, options: { hasFlights: boolean }): AirportSectionId[] {
  const has: Record<AirportSectionId, boolean> = {
    overview: true,
    flights: options.hasFlights,
    map: content.maps.length > 0,
    facilities: content.facilities.length > 0,
    transport: content.transport.length > 0,
    parking: content.carParks.length > 0,
    'shop-dine': content.outlets.length > 0,
    lounges: content.facilities.some((facility) => facility.category === 'lounge' || facility.category === 'hotel'),
    transit: content.hasContent === true || content.guidesNotes.some((note) => note.topic === 'transit') || content.transport.some((option) => option.mode === 'inter-terminal'),
  };
  return AIRPORT_SECTION_IDS.filter((id) => has[id]);
}

/* ---- Round 15: what an airport offers (spec 2.5, LN-3) --------------------------------------- */

/**
 * Round 15 (spec 2.5): the sections each airport offers inside its own surfaces (hub grid, Sections
 * panel) and lists in the sitemap, per airport slug, in display order (`SECTION_DISPLAY_ORDER`).
 * Same shape as `SectionAvailability` (which keeps deciding which URLs answer), minus `overview`.
 * Computed on the server (`offeredSectionMap()` in `sections.server.ts`, or `navData()` in
 * `src/lib/nav/site-tree.server.ts`) and handed to Client Components as data.
 */
export type OfferedSections = Readonly<Record<string, readonly AirportSectionId[]>>;

/**
 * The airport's transfer notes (spec 2.5, D-17): `transit` or `immigration` guide notes that are not
 * a suggestion. This is exactly what the transit page renders as airport facts today
 * (`src/app/[lang]/[airport]/transit/page.tsx`, the `notes` filter of the simple page), so the
 * predicate and the page agree; the page should read this helper (request to stream B in
 * docs/qa/fixes/round15-s0.md).
 */
export function transferNotes<T extends Pick<GuideNote, 'topic' | 'provenance'>>(notes: readonly T[]): T[] {
  return notes.filter((note) => (note.topic === 'transit' || note.topic === 'immigration') && note.provenance !== 'suggestion');
}

/** A transport option that says something a passenger can act on: a fare, a journey time or a service time (spec 2.5). */
function hasFareOrTime(option: Pick<TransportOption, 'destinations' | 'frequency' | 'frequencyMinutes' | 'hours'>): boolean {
  return (
    option.destinations.some((destination) => destination.fare !== undefined || destination.durationMinutes !== undefined) ||
    option.frequency !== undefined ||
    option.frequencyMinutes !== undefined ||
    option.hours !== undefined
  );
}

/** What `offeredForContent` reads: the content collections, nothing else. */
export type OfferedContentInput = Pick<AirportContent, 'facilities' | 'outlets' | 'transport' | 'carParks' | 'maps' | 'guidesNotes'>;

/**
 * Round 15 (spec 2.5, D-17): the sections an airport **offers**, in display order. A section is
 * offered only where it holds facts about that airport:
 *
 * | Section        | Offered when the airport has…                                                     |
 * |----------------|-----------------------------------------------------------------------------------|
 * | Flights        | a demo board (`hasFlights`, from `hasDemoRoutes`)                                 |
 * | Terminal map   | a published map                                                                   |
 * | Facilities     | at least one facility record                                                      |
 * | Shops and food | at least one outlet                                                               |
 * | Lounges        | at least one lounge, hotel or rest facility                                       |
 * | Transit        | an inter-terminal option, or a transfer note (`transferNotes`); `hasContent` alone no longer counts |
 * | Transport      | at least one option with a fare, a journey time or a service time (frequency or hours) |
 * | Parking        | at least one car park                                                             |
 *
 * Route availability (`sectionsForContent`) does not change, so every URL and every legacy redirect
 * keeps answering; a section that answers but is not offered is `noindex`, out of the sitemap and
 * never linked by navigation.
 */
export function offeredForContent(content: OfferedContentInput, options: { hasFlights: boolean }): SectionId[] {
  const offered: Record<SectionId, boolean> = {
    flights: options.hasFlights,
    map: content.maps.length > 0,
    facilities: content.facilities.length > 0,
    'shop-dine': content.outlets.length > 0,
    lounges: content.facilities.some((facility) => facility.category === 'lounge' || facility.category === 'hotel' || facility.category === 'rest'),
    transit: content.transport.some((option) => option.mode === 'inter-terminal') || transferNotes(content.guidesNotes).length > 0,
    transport: content.transport.some(hasFareOrTime),
    parking: content.carParks.length > 0,
  };
  return inDisplayOrder((Object.keys(offered) as SectionId[]).filter((id) => offered[id]));
}

/** Does this airport offer this section? `overview` always; without data, yes (as `hasSection`). */
export function isOffered(offered: OfferedSections | undefined, airport: string, section: AirportSectionId): boolean {
  if (section === 'overview') return true;
  if (!offered) return true;
  const slug = getAirport(airport)?.slug ?? airport;
  return offered[slug]?.includes(section) ?? false;
}

/** Does this airport have this section (content exists)? Unknown airports have none; without availability data we assume yes. */
export function hasSection(availability: SectionAvailability | undefined, airport: string, section: AirportSectionId): boolean {
  if (section === 'overview') return true;
  if (!availability) return true;
  return availability[airport]?.includes(section) ?? false;
}

/**
 * Round 10: is this section "coming soon" at this airport? A known airport's section without
 * content has a coming-soon page at its real URL (`sectionPath`). The overview never is.
 */
export function isComingSoon(availability: SectionAvailability | undefined, airport: string, section: AirportSectionId): boolean {
  return Boolean(getAirport(airport)) && !hasSection(availability, getAirport(airport)!.slug, section);
}

/**
 * Round 10: the network page of each section, where a link named after a section leads when no
 * airport is chosen. Round 15 (spec 2.3, J1): each is a one-screen national picker that answers
 * "which airport?"; Transit has its own (`/transit`, new), so no link named Transit lands on
 * Facilities any more. A section offered at exactly one airport skips its picker in navigation
 * (`networkSectionHref` in `src/lib/nav/site-tree.ts`); the picker URL keeps answering.
 */
export const SECTION_HUBS: Readonly<Record<AirportSectionId, string>> = {
  overview: '/airports',
  flights: '/flights',
  map: '/map',
  facilities: '/facilities',
  transport: '/transport',
  parking: '/parking',
  'shop-dine': '/shop-dine',
  lounges: '/lounges',
  transit: '/transit',
};

/** The section a network page leads to once an airport is chosen (`/parking` -> parking, `/transit` -> transit). */
export const HUB_SECTIONS: Readonly<Record<string, SectionId>> = Object.fromEntries(
  (Object.entries(SECTION_HUBS) as [AirportSectionId, string][]).flatMap(([section, hub]) => (section === 'overview' ? [] : [[hub, section]])),
);

/** The network page for a section (no locale prefix). */
export function hubPath(section: AirportSectionId): string {
  return SECTION_HUBS[section];
}

/** Path of a section at an airport: `/kul/parking`, `/kul` for the overview, `?t=T1` at KLIA when a terminal is given. */
export function sectionPath(airport: string, section: AirportSectionId = 'overview', terminal?: TerminalId): string {
  const record = getAirport(airport);
  const slug = record?.slug ?? airport.toLowerCase();
  const segment = getSection(section).segment;
  const query = terminal && terminal !== 'MAIN' && record && record.terminals.length > 1 ? `?t=${terminal}` : '';
  return `/${slug}${segment ? `/${segment}` : ''}${query}`;
}

/** Path of the "choose an airport first" step for a section. */
export function chooseAirportPath(section: AirportSectionId = 'overview'): string {
  return section === 'overview' ? '/airports' : `/airports?then=${section}`;
}

/**
 * Where a link to a section an airport does not have leads (A-07): since round 10 its real URL,
 * which answers with the coming-soon page (what the page will show, what is ready now, where to
 * check). The old `/airports/not-published?airport=…&section=…` notice redirects there
 * (`src/proxy.ts`). A link named after a section never silently lands on the airport overview.
 */
export function notPublishedPath(airport: string, section: AirportSectionId): string {
  return sectionPath(getAirport(airport)?.slug ?? airport.toLowerCase(), section);
}

/**
 * Round 10: where the retired `/airports/not-published?airport=…&section=…` notice now sends its
 * visitor (`src/proxy.ts`, 308): the section's real URL, which shows its content or its
 * coming-soon page; the airport overview when the section is unknown; the directory when the
 * airport is.
 */
export function notPublishedRedirectPath(airport: string | null | undefined, section: string | null | undefined): string {
  const known = airport ? getAirport(airport) : undefined;
  if (!known) return '/airports';
  return sectionPath(known.slug, isAirportSection(section) ? section : 'overview');
}

/**
 * The link for an airport-scoped destination.
 *
 * @param section      Where the visitor wants to go.
 * @param selection    The remembered airport (`useAirportContext().selection`), an airport slug, or nothing.
 * @param availability Sections per airport (`useSectionAvailability()`). Round 10: every airport
 *                     has a page for every section, so the link is always the real URL; where
 *                     the section has no content that page is its coming-soon page. Never a 404
 *                     and never silently the overview. Kept in the signature for callers that
 *                     also mark coming-soon links (`isSectionMissing`).
 *
 * @example sectionHref('parking', selection, availability) // '/kul/parking?t=T1' or, with no airport, '/parking'
 */
export function sectionHref(
  section: AirportSectionId,
  selection: AirportSelection | string | null | undefined,
  availability?: SectionAvailability,
): string {
  const chosen = typeof selection === 'string' ? { airport: selection } : selection;
  const airport = chosen ? getAirport(chosen.airport) : undefined;
  if (!chosen || !airport) return hubPath(section);
  void availability;
  return sectionPath(airport.slug, section, chosen.terminal);
}

/** True when `sectionHref` leads to the coming-soon page of the chosen airport (round 10; before, the "not published" state). */
export function isSectionMissing(
  section: AirportSectionId,
  selection: AirportSelection | string | null | undefined,
  availability?: SectionAvailability,
): boolean {
  const chosen = typeof selection === 'string' ? { airport: selection } : selection;
  const airport = chosen ? getAirport(chosen.airport) : undefined;
  return Boolean(airport) && !hasSection(availability, airport!.slug, section);
}

/**
 * Where choosing an airport leads, given the page the visitor is on (`pathname` without the
 * locale). Round 15 (spec 2.3, D-7): choosing an airport always navigates.
 *
 *  - On a national picker (`/parking`, `/transit`, `/flights`): that section at the new airport if
 *    it offers it, otherwise the new airport's hub.
 *  - On a page under `/[airport]`: the same section at the new airport if it offers it (a flight
 *    detail counts as Flights, an outlet as Shops and food, the Meeting page as Meeting where the new
 *    airport has one), otherwise the new airport's hub. The hub leads to the new hub.
 *  - Anywhere else (home, help, guides, corporate...): the new airport's hub.
 *
 * Returns `null` only for an unknown airport. KLIA is chosen with terminal All: the terminal in
 * `next` (when the chooser passes one) is kept as `?t=`.
 *
 * @param offered  What each airport offers (`OfferedSections`, from `navData().offered`). A
 *                 `SectionAvailability` is accepted too (callers that have not moved to the offered
 *                 map yet): it is a superset, so at worst the visitor lands on a section page the
 *                 airport answers but does not offer. Without data every section counts as offered.
 * @param meeting  Slugs of the airports with a Meeting someone page (`navData().meeting`).
 *
 * @example sameSectionPath('/kul/transport', { airport: 'pen' }, offered) // '/pen/transport'
 * @example sameSectionPath('/kul/shop-dine', { airport: 'pen' }, offered) // '/pen' (Penang offers no shops)
 * @example sameSectionPath('/help', { airport: 'pen' }, offered)          // '/pen'
 */
export function sameSectionPath(pathname: string, next: AirportSelection, offered?: OfferedSections, meeting?: readonly string[]): string | null {
  const airport = getAirport(next.airport);
  if (!airport) return null;
  const hub = sectionPath(airport.slug, 'overview');
  const [first, second] = pathname.split(/[?#]/)[0].split('/').filter(Boolean);
  const wanted: AirportSectionId | 'meeting' | null = !first
    ? null
    : !second && HUB_SECTIONS[`/${first}`]
      ? HUB_SECTIONS[`/${first}`]
      : getAirport(first)
        ? second === 'meeting'
          ? 'meeting'
          : isAirportSection(second)
            ? second
            : null
        : null;
  if (wanted === null || wanted === 'overview') return hub;
  if (wanted === 'meeting') return !meeting || meeting.includes(airport.slug) ? `/${airport.slug}/meeting` : hub;
  return isOffered(offered, airport.slug, wanted) ? sectionPath(airport.slug, wanted, next.terminal) : hub;
}

/* ---- Primary navigation --------------------------------------------------------------------- */

/** One item of the primary navigation. */
export interface PrimaryNavItem {
  id: 'flights' | 'plan' | 'at-airport' | 'shop-dine' | 'transport' | 'help' | 'assistance';
  labelKey: TKey;
  icon: IconKey;
  /** Airport-scoped items name their section; the others have a fixed path. */
  section?: AirportSectionId;
  /** Tried in order when the chosen airport lacks `section`. */
  fallbacks?: readonly AirportSectionId[];
  /** Round 10: the network page this item leads to when no airport is chosen. */
  hub?: string;
  href?: string;
  /** Airport sections (second path segment) that mark this item as current. */
  activeSections?: readonly AirportSectionId[];
  /** Top-level path prefixes that mark this item as current. */
  activePrefixes?: readonly string[];
}

/**
 * Flights, Plan your journey, At the airport, Shops and food, Transport and parking, Help, Assistance.
 *
 * @deprecated Round 15 (spec 7.4 S0.2): the header's four menus, the phone Menu and the footer read
 * `src/lib/nav/site-tree.ts` (`SITE_MENUS`, `PHONE_MENU`, `FOOTER_COLUMNS`). Integration (I2) deletes
 * this once stream A's new header no longer imports it.
 */
export const PRIMARY_NAV: readonly PrimaryNavItem[] = [
  { id: 'flights', labelKey: 'nav.flights', icon: 'plane-takeoff', section: 'flights', hub: '/flights', activeSections: ['flights'], activePrefixes: ['/flights'] },
  { id: 'plan', labelKey: 'nav.plan', icon: 'route', href: '/guides', activePrefixes: ['/guides', '/journey'] },
  {
    id: 'at-airport',
    labelKey: 'nav.atAirport',
    icon: 'map-pin',
    section: 'facilities',
    // Round 11: not the transit page, which every airport with a content file now has (its basics):
    // "At the airport" leads to facilities, a map or lounges, else to the facilities coming-soon page.
    fallbacks: ['map', 'lounges'],
    hub: '/facilities',
    activeSections: ['map', 'facilities', 'lounges', 'transit'],
    activePrefixes: ['/facilities', '/map', '/lounges'],
  },
  { id: 'shop-dine', labelKey: 'nav.shopDine', icon: 'utensils', section: 'shop-dine', hub: '/shop-dine', activeSections: ['shop-dine'], activePrefixes: ['/shop-dine'] },
  {
    id: 'transport',
    labelKey: 'nav.transport',
    icon: 'train-front',
    section: 'transport',
    fallbacks: ['parking'],
    hub: '/transport',
    activeSections: ['transport', 'parking'],
    activePrefixes: ['/transport', '/parking'],
  },
  { id: 'help', labelKey: 'nav.help', icon: 'circle-help', href: '/help', activePrefixes: ['/help', '/notices'] },
  // Assistance in the header, one interaction from any page (A-15, BR-18).
  { id: 'assistance', labelKey: 'shellExtras.nav.assistance', icon: 'accessibility', href: '/accessibility', activePrefixes: ['/accessibility'] },
];

/** The section a primary navigation item leads to at the chosen airport, or `null` when none of its sections exists there. */
export function primaryNavSection(item: PrimaryNavItem, selection: AirportSelection | null | undefined, availability?: SectionAvailability): AirportSectionId | null {
  if (!item.section) return null;
  if (!selection) return item.section;
  const candidates = [item.section, ...(item.fallbacks ?? [])];
  return candidates.find((candidate) => hasSection(availability, selection.airport, candidate)) ?? null;
}

/**
 * The link of a primary navigation item for the current airport context: with no airport, the
 * item's network page (round 10); with one, the first of its sections that has content there,
 * else its own section's coming-soon page at the real URL.
 *
 * @deprecated Round 15: use `nodeHref` / `menuModel` from `src/lib/nav/site-tree.ts` (network rule,
 * spec 2.2). Deleted by integration (I2) with `PRIMARY_NAV`.
 */
export function primaryNavHref(item: PrimaryNavItem, selection: AirportSelection | null | undefined, availability?: SectionAvailability): string {
  if (!item.section) return item.href ?? '/';
  if (!selection || !getAirport(selection.airport)) return item.hub ?? hubPath(item.section);
  const section = primaryNavSection(item, selection, availability);
  return sectionHref(section ?? item.section, selection, availability);
}

/**
 * Is this item the current one for a pathname (without the locale)?
 *
 * @deprecated Round 15: menus are disclosure buttons with no "current" item; use
 * `menuForPath` from `src/lib/nav/site-tree.ts` where a menu must know the page's category.
 * Deleted by integration (I2) with `PRIMARY_NAV`.
 */
export function isPrimaryNavActive(item: PrimaryNavItem, pathname: string): boolean {
  const [first, second] = pathname.split(/[?#]/)[0].split('/').filter(Boolean);
  if (!first) return false;
  if (item.activePrefixes?.some((prefix) => `/${first}` === prefix)) return true;
  if (first === 'airports') return false;
  return Boolean(item.activeSections && getAirport(first) && isAirportSection(second) && item.activeSections.includes(second));
}
