/**
 * Round 10 (client request 4): the one content model of the coming-soon pages and of the network
 * pages of sections. Server only: it reads the content layer (never import it from a Client
 * Component).
 *
 * A section "exists" at an airport when the content layer has something for it
 * (`airportSections`, the rule the navigation, the concierge and search use). Every other
 * airport-section pair has a coming-soon page at its real URL, built from this model: the
 * section's promise (what the finished page will show, with a STOLport note where the airport is
 * one), a photograph chosen for the section and the airport's place, what is ready now at that
 * airport, the airports where the same section is ready (nearest first), and where to check
 * today. It states no fact about the airport that the content layer does not hold.
 */
import { AIRPORTS, GROUP_CONTACTS, getAirport, getAirportContent, getSource, localizeAirport, pick, type Airport, type Lang } from '@/content';
import { CLASSIFICATION_LABELS } from '@/content/airports';
import { AIRPORT_HERO_IMAGES, DIRECTORY_IMAGES, IMAGES, heroForAirport, type ImageId, type SiteImage } from '@/content/images';
import { AIRPORT_SECTIONS, getSection, sectionPath, type AirportSectionId } from '@/components/shell/sections';
import { airportSections } from '@/components/shell/sections.server';
import type { IconKey } from '@/components/ui/icon';

/** A section that can be "coming soon" (the overview always exists). */
export type PageSection = Exclude<AirportSectionId, 'overview'>;

/** The dictionary key of each section in `comingSoonPages` (`shop-dine` is `shopDine`). */
export const SECTION_COPY_KEY = {
  flights: 'flights',
  map: 'map',
  facilities: 'facilities',
  transport: 'transport',
  parking: 'parking',
  'shop-dine': 'shopDine',
  lounges: 'lounges',
  transit: 'transit',
} as const satisfies Record<PageSection, string>;

/** The four promises of each section, in order, with their icons (copy: `comingSoonPages.points.<section>.a-d`). */
export const SECTION_POINTS: Readonly<Record<PageSection, readonly { id: 'a' | 'b' | 'c' | 'd'; icon: IconKey }[]>> = {
  flights: [
    { id: 'a', icon: 'plane-takeoff' },
    { id: 'b', icon: 'baggage-claim' },
    { id: 'c', icon: 'search' },
    { id: 'd', icon: 'bookmark' },
  ],
  map: [
    { id: 'a', icon: 'layers' },
    { id: 'b', icon: 'route' },
    { id: 'c', icon: 'accessibility' },
    { id: 'd', icon: 'map-pin' },
  ],
  facilities: [
    { id: 'a', icon: 'toilet' },
    { id: 'b', icon: 'baby' },
    { id: 'c', icon: 'wifi' },
    { id: 'd', icon: 'circle-help' },
  ],
  transport: [
    { id: 'a', icon: 'bus-front' },
    { id: 'b', icon: 'map-pin' },
    { id: 'c', icon: 'coins' },
    { id: 'd', icon: 'car-front' },
  ],
  parking: [
    { id: 'a', icon: 'square-parking' },
    { id: 'b', icon: 'calculator' },
    { id: 'c', icon: 'banknote' },
    { id: 'd', icon: 'plug-zap' },
  ],
  'shop-dine': [
    { id: 'a', icon: 'shopping-bag' },
    { id: 'b', icon: 'clock' },
    { id: 'c', icon: 'banknote' },
    { id: 'd', icon: 'badge-check' },
  ],
  lounges: [
    { id: 'a', icon: 'armchair' },
    { id: 'b', icon: 'ticket-check' },
    { id: 'c', icon: 'clock' },
    { id: 'd', icon: 'bed' },
  ],
  transit: [
    { id: 'a', icon: 'timer' },
    { id: 'b', icon: 'luggage' },
    { id: 'c', icon: 'stamp' },
    { id: 'd', icon: 'hand-helping' },
  ],
};

/**
 * Photographs for the coming-soon pages of airports the library has photographs of: that
 * airport's own terminal, or the place it serves, chosen per section so that the pages of one
 * airport do not all open on the same picture. Never another airport's photograph
 * (`coming-soon-model.test.ts`). Pairs not listed use `heroForAirport`.
 */
const OWN_IMAGES: Readonly<Partial<Record<string, Partial<Record<PageSection, ImageId>>>>> = {
  lgk: {
    flights: 'lgk-terminal',
    map: 'lgk-terminal',
    facilities: 'lgk-terminal',
    transport: 'langkawi-paddy',
    parking: 'langkawi-beach',
    'shop-dine': 'langkawi-eagle-square',
    lounges: 'langkawi-sky-bridge',
    transit: 'langkawi-beach',
  },
  kch: {
    map: 'kch-terminal',
    facilities: 'kch-terminal',
    transport: 'kuching-waterfront',
    parking: 'kuching-waterfront',
    'shop-dine': 'kuching-waterfront',
    lounges: 'kch-terminal',
    transit: 'kch-terminal',
  },
  pen: { 'shop-dine': 'george-town-street' },
  bki: { 'shop-dine': 'satay' },
};

/**
 * Photographs for airports the library has no photograph of: images of Malaysia that show no
 * particular airport (`place: 'my'`), chosen by section. Food for shops and food (two dishes, so
 * neighbouring airports differ); the window-seat view for everything else, the library's
 * Malaysia fallback. Regional photographs can join here, by region, as the library grows.
 */
const NETWORK_IMAGES: Readonly<Record<PageSection, readonly ImageId[]>> = {
  flights: ['wing-window'],
  map: ['wing-window'],
  facilities: ['wing-window'],
  transport: ['wing-window'],
  parking: ['wing-window'],
  'shop-dine': ['nasi-lemak', 'satay'],
  lounges: ['wing-window'],
  transit: ['wing-window'],
};

/** The photograph of an airport's coming-soon page for a section. */
export function comingSoonImage(slug: string, section: PageSection): SiteImage {
  const own = OWN_IMAGES[slug]?.[section];
  if (own) return IMAGES[own];
  const hero = heroForAirport(slug);
  if (hero && hero.place === slug) return hero;
  const choices = NETWORK_IMAGES[section];
  const index = Math.max(0, AIRPORTS.findIndex((airport) => airport.slug === slug));
  return IMAGES[choices[index % choices.length]];
}

/** The airport's own photograph for a card (its directory crop first), or none: never another airport's. */
export function heroImageFor(slug: string): SiteImage | undefined {
  const id = DIRECTORY_IMAGES[slug] ?? AIRPORT_HERO_IMAGES[slug]?.[0];
  return id === undefined ? undefined : IMAGES[id];
}

/** True when the photograph is of the airport's own terminal (no "illustrative" note needed). */
export function isOwnTerminalPhoto(image: SiteImage, slug: string): boolean {
  return image.place === slug && (image.subject === 'terminal' || image.subject === 'airside');
}

/** Great-circle distance in km between two airports, for "nearest first". */
function distanceKm(a: Airport, b: Airport): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(b.coordinates.lat - a.coordinates.lat);
  const dLon = rad(b.coordinates.lon - a.coordinates.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.coordinates.lat)) * Math.cos(rad(b.coordinates.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** Airports where the section has content, nearest to `slug` first. */
export function airportsReadyFor(section: PageSection, near?: string): Airport[] {
  const ready = AIRPORTS.filter((airport) => airportSections(airport.slug).includes(section));
  const origin = near ? getAirport(near) : undefined;
  return origin ? ready.filter((airport) => airport.slug !== origin.slug).sort((a, b) => distanceKm(origin, a) - distanceKm(origin, b)) : [...ready];
}

/** The official page for an airport where the source registry has one; otherwise the group site. */
const OFFICIAL_AIRPORT_SOURCES: Readonly<Partial<Record<string, string>>> = { kul: 'mahb-klia-t1-home', pen: 'mahb-penang-site' };

export interface OfficialLink {
  href: string;
  /** True when the link is this airport's own page; false for the group site. */
  airportPage: boolean;
}

export function officialLinkFor(slug: string): OfficialLink | undefined {
  const own = OFFICIAL_AIRPORT_SOURCES[slug];
  const source = own ? getSource(own) : undefined;
  if (source) return { href: source.url, airportPage: true };
  const group = getSource('mahb-airports-site');
  return group ? { href: group.url, airportPage: false } : undefined;
}

/** The group phone line from the content layer. */
export function groupPhone(lang: Lang): { label: string; value: string; href: string } | undefined {
  const phone = GROUP_CONTACTS.find((contact) => contact.kind === 'phone');
  return phone?.href ? { label: pick(phone.label, lang), value: phone.value, href: phone.href } : undefined;
}

/** Where "what this prototype has not verified" lives for the airport (its own list where it has one). */
export function gapsHrefFor(slug: string): string {
  const content = getAirportContent(slug);
  const listed = Boolean(content?.hasContent && content.guidesNotes.some((note) => note.topic === 'coverage'));
  return listed ? `/about-this-prototype#gaps-${slug}` : '/about-this-prototype#gaps';
}

/** One page that is ready at the airport, for "Ready now". */
export interface ReadyItem {
  id: AirportSectionId | 'transit-basics';
  href: string;
  icon: IconKey;
  /** Dictionary keys of the title and the line under it. */
  labelKey: string;
  bodyKey: string;
  /** The flight board runs on demonstration data. */
  demo?: boolean;
}

/**
 * What is ready at an airport today: its overview, then each section with content in navigation
 * order, and the transit basics page that the airports with a content file have (it gives general
 * guidance even where the airport publishes no transit details).
 */
export function readyItemsFor(slug: string, except?: AirportSectionId): ReadyItem[] {
  const sections = airportSections(slug);
  const items: ReadyItem[] = [{ id: 'overview', href: sectionPath(slug, 'overview'), icon: 'tower-control', labelKey: 'comingSoonPages.ready.overview', bodyKey: 'comingSoonPages.ready.overviewBody' }];
  for (const meta of AIRPORT_SECTIONS) {
    if (meta.id === 'overview' || meta.id === except || !sections.includes(meta.id)) continue;
    items.push({
      id: meta.id,
      href: sectionPath(slug, meta.id),
      icon: meta.icon,
      labelKey: meta.labelKey,
      bodyKey: meta.id === 'flights' ? 'comingSoonPages.ready.flightsBody' : (meta.descriptionKey ?? 'comingSoonPages.ready.overviewBody'),
      demo: meta.id === 'flights',
    });
  }
  if (except !== 'transit' && !sections.includes('transit') && getAirportContent(slug)?.hasContent) {
    items.push({ id: 'transit-basics', href: sectionPath(slug, 'transit'), icon: getSection('transit').icon, labelKey: 'nav.transit', bodyKey: 'comingSoonPages.ready.transitBody' });
  }
  return items;
}

/** The airport in the page language and the words of its kicker ("Domestic airport · Mukah, Sarawak"). */
export function airportIntro(slug: string, lang: Lang): { airport: Airport; kind: string; place: string } | undefined {
  const record = getAirport(slug);
  if (!record) return undefined;
  const airport = localizeAirport(record, lang);
  const place = airport.city === airport.state ? airport.city : `${airport.city}, ${airport.state}`;
  return { airport, kind: pick(CLASSIFICATION_LABELS[airport.classification], lang), place };
}
