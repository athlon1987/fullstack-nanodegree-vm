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
import { AIRPORT_HERO_IMAGES, DIRECTORY_IMAGES, IMAGES, REGIONAL_IMAGES, heroForAirport, type ImageId, type ImageRegion, type ImageSetting, type SiteImage } from '@/content/images';
import { AIRPORT_SECTIONS, sectionPath, type AirportSectionId } from '@/components/shell/sections';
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
 * Photographs of shops and food for town airports with no photograph of their own place: two
 * dishes, so neighbouring airports differ (images of Malaysia that show no particular airport).
 */
const FOOD_IMAGES: readonly ImageId[] = ['nasi-lemak', 'satay'];

/** An aviation photograph that shows no particular airport, for an airport with no place near it. */
const AVIATION_FALLBACK: ImageId = 'wing-window';

/** How far the place a regional photograph shows may be from an airport and still open its pages. */
export const NEAR_KM = 250;

/**
 * Polish 2 (critique round 10-2, item 4): the radius of a "nearby" place. Beyond it, only the one
 * nearest place within NEAR_KM on the airport's own side of the country, and only when nothing is
 * closer; otherwise the aviation photograph.
 */
export const CLOSE_KM = 150;

/**
 * The peninsula's east coast, beyond the Titiwangsa range: its airports and its photographs. A
 * photograph never crosses the range (Ipoh no longer alternates with Perhentian coral bay, nor
 * Kuantan and Tioman with the Melaka River).
 */
const EAST_COAST_AIRPORTS: ReadonlySet<string> = new Set(['kbr', 'tgg', 'kua', 'rdn', 'tod']);
const EAST_COAST_PHOTOS: ReadonlySet<string> = new Set(['redang-beach', 'perhentian-coral-bay', 'kuantan-teluk-cempedak', 'tioman-beach']);

/**
 * Polish 3 (critique round 10-3, issue 4): the kind of place an airport serves, where a photograph
 * of the wrong kind would mislead (Pangkor, an island, opened on the Cameron Highlands' tea hills).
 * Only these airports are matched; the rest take the nearest places as before.
 */
const AIRPORT_SETTINGS: Readonly<Partial<Record<string, ImageSetting>>> = {
  lgk: 'island',
  pen: 'island',
  pkg: 'island',
  rdn: 'island',
  tod: 'island',
  lbu: 'island',
  kua: 'coast',
  tgg: 'coast',
  kbr: 'coast',
  // Round 11: Mulu serves a rainforest national park (its own photographs are of its caves); it
  // takes them first as before, and its transport promise names air, river and road (`airportAccess`).
  mzv: 'forest',
};

/** The photographs' settings that suit an airport's setting. */
const SUITS: Readonly<Partial<Record<ImageSetting, readonly ImageSetting[]>>> = {
  island: ['island', 'coast'],
  coast: ['coast', 'island', 'river', 'city'],
};

/**
 * Round 11 (page defects, item 3): how an airport is reached, for the transport promise of its
 * coming-soon page, from its setting above and its region: an island (Langkawi, Labuan, Pangkor,
 * Redang, Tioman; Penang's transport page is ready), a place in the rainforest or the interior
 * reached by air and river (Mulu), or the road. Labuan and Mulu were promised "bus, taxi,
 * e-hailing, car rental"; the promise now names the kinds of connection the finished page would
 * cover, with no operator, time or fare.
 */
export type AirportAccess = 'island' | 'remote' | 'road';
const REMOTE_SETTINGS: ReadonlySet<ImageSetting> = new Set<ImageSetting>(['forest', 'river', 'highland']);

export function airportAccess(slug: string): AirportAccess {
  const airport = getAirport(slug);
  if (!airport) return 'road';
  const setting = AIRPORT_SETTINGS[airport.slug];
  if (setting === 'island' || airport.region === 'labuan') return 'island';
  if (setting !== undefined && REMOTE_SETTINGS.has(setting)) return 'remote';
  return 'road';
}

/**
 * The dictionary key (without `.title` / `.body`) of one promise of a coming-soon page:
 * `comingSoonPages.points.transport.a`, or at a STOLport `comingSoonPages.stolPoints.…`. The first
 * transport promise of an island or remote airport is its own (`airportAccess`).
 */
export function promiseKey(slug: string, section: PageSection, stolport: boolean, id: 'a' | 'b' | 'c' | 'd'): string {
  const base = `comingSoonPages.${stolport ? 'stolPoints' : 'points'}.${SECTION_COPY_KEY[section]}`;
  if (section === 'transport' && id === 'a') {
    const access = airportAccess(slug);
    if (access === 'island') return `${base}.island`;
    if (access === 'remote' && !stolport) return `${base}.remote`;
  }
  return `${base}.${id}`;
}

/** The dictionary key of a STOLport's lead for a section (an island STOLport's transport lead names the ferry). */
export function stolLeadKey(slug: string, section: PageSection): string {
  return section === 'transport' && airportAccess(slug) === 'island' ? 'comingSoonPages.points.transport.stolIsland' : `comingSoonPages.points.${SECTION_COPY_KEY[section]}.stol`;
}

/** Every section that can be coming soon, in navigation order. */
const PAGE_SECTIONS = AIRPORT_SECTIONS.map((meta) => meta.id).filter((id): id is PageSection => id !== 'overview');

/** The region whose photographs illustrate an airport (Labuan with Sabah). */
const regionOf = (airport: Airport): ImageRegion => (airport.region === 'peninsular' ? 'peninsular' : airport.region === 'sarawak' ? 'sarawak' : 'sabah');

/** Great-circle distance in km between two points. */
function kmBetween(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/**
 * Polish 1 (critique round 10): the regional photographs that may open an airport's pages, nearest
 * first, at most two. Polish 2 (critique round 10-2, item 4), in this order:
 * 1. photographs of the place the airport itself serves (`near`): Bario's rice fields and hills,
 *    Mulu's caves, the Melaka River for Melaka, Kuala Lumpur for Subang;
 * 2. else the two nearest places within CLOSE_KM on the airport's side (region, and the east or
 *    west coast of the peninsula): Cameron Highlands for Ipoh, Redang and the Perhentians for
 *    Kota Bharu;
 * 3. else the one nearest within NEAR_KM on that side (Redang for Kuantan);
 * 4. else none: the aviation photograph (Tioman, an island far from every place in the library,
 *    and Labuan).
 */
export function nearbyPhotos(slug: string): SiteImage[] {
  const airport = getAirport(slug);
  if (!airport) return [];
  const sideOf = (region: ImageRegion, east: boolean) => (region === 'peninsular' ? (east ? 'east' : 'west') : region);
  const side = sideOf(regionOf(airport), EAST_COAST_AIRPORTS.has(airport.slug));
  const pool = REGIONAL_IMAGES.filter((image) => image.region && image.at && sideOf(image.region, EAST_COAST_PHOTOS.has(image.id)) === side)
    .map((image) => ({ image, km: kmBetween(airport.coordinates, image.at!) }))
    .filter((entry) => entry.km <= NEAR_KM)
    .sort((a, b) => a.km - b.km || a.image.id.localeCompare(b.image.id));
  const own = pool.filter((entry) => entry.image.near === airport.slug);
  // Polish 3: beyond its own place, an airport with a setting takes only places of a suitable
  // kind (an island: islands and coasts); with none near, the aviation photograph.
  const suits = SUITS[AIRPORT_SETTINGS[airport.slug] ?? ('' as ImageSetting)];
  const fitting = suits ? pool.filter((entry) => entry.image.setting !== undefined && suits.includes(entry.image.setting)) : pool;
  const close = fitting.filter((entry) => entry.km <= CLOSE_KM);
  const chosen = own.length > 0 ? own.slice(0, 2) : close.length > 0 ? close.slice(0, 2) : fitting.slice(0, 1);
  return chosen.map((entry) => entry.image);
}

/**
 * Round 11 (page defects, item 2): in Sarawak several airports share the one place near them. The
 * wharf at Kapit (Kapit's own place) opened 27 of the coming-soon pages, 6 of Sibu's 7 and 6 of
 * Mukah's. An airport there whose only near place is another airport's own place now takes it in
 * turn with the nearest other place within NEAR_KM on its side (Mukah: the Niah Caves), else with
 * the aviation photograph (Sibu). Kapit keeps its wharf; elsewhere nothing changes.
 */
function sarawakTurns(airport: Airport, near: SiteImage[]): SiteImage[] {
  if (airport.region !== 'sarawak' || near.length !== 1 || !near[0].near || near[0].near === airport.slug) return near;
  const second = REGIONAL_IMAGES.filter((image) => image.region === 'sarawak' && image.at && image.id !== near[0].id)
    .map((image) => ({ image, km: kmBetween(airport.coordinates, image.at!) }))
    .filter((entry) => entry.km <= NEAR_KM)
    .sort((a, b) => a.km - b.km || a.image.id.localeCompare(b.image.id))[0]?.image;
  return [near[0], second ?? IMAGES[AVIATION_FALLBACK]];
}

/**
 * Polish 0 (critique round 10, item 1) and polish 1: the other pages open on a photograph of a
 * place near the airport (`nearbyPhotos`), never of an airport (`place: 'my'`, no terminal in
 * it), captioned as an illustration of the region, the two nearest alternating across the
 * airport's sections. An airport with no such place opens on an aviation photograph captioned as
 * illustrative. Shops and food: the place itself at a STOLport or where the photograph is of the
 * place the airport serves (`near`: Bario's rice fields, Mulu's caves, Sandakan's waterfront),
 * otherwise one of two dishes (alternating along the network, so neighbours differ).
 *
 * The choice is made once, in a fixed order (airports in network order, sections in navigation
 * order, the coming-soon ones first), so every build gives the same pages. No photograph opens
 * more than a tenth of the coming-soon pages (`coming-soon-model.test.ts`).
 */
const NETWORK_CHOICE: ReadonlyMap<string, SiteImage> = (() => {
  const chosen = new Map<string, SiteImage>();
  let food = 0;
  for (const airport of AIRPORTS) {
    const near = sarawakTurns(airport, nearbyPhotos(airport.slug));
    const serves = near.some((image) => image.near === airport.slug);
    const ready = airportSections(airport.slug);
    const order = [...PAGE_SECTIONS.filter((section) => !ready.includes(section)), ...PAGE_SECTIONS.filter((section) => ready.includes(section))];
    let turn = 0;
    for (const section of order) {
      const key = `${airport.slug}/${section}`;
      if (section === 'shop-dine' && airport.classification !== 'stolport' && !serves) {
        chosen.set(key, IMAGES[FOOD_IMAGES[food++ % FOOD_IMAGES.length]]);
        continue;
      }
      chosen.set(key, near.length > 0 ? near[turn++ % near.length] : IMAGES[AVIATION_FALLBACK]);
    }
  }
  return chosen;
})();

/** The photograph of an airport's coming-soon page for a section. */
export function comingSoonImage(slug: string, section: PageSection): SiteImage {
  const own = OWN_IMAGES[slug]?.[section];
  if (own) return IMAGES[own];
  const hero = heroForAirport(slug);
  if (hero && hero.place === slug) return hero;
  return NETWORK_CHOICE.get(`${slug}/${section}`) ?? hero ?? IMAGES['wing-window'];
}

/** True when the photograph is a regional photograph of a place (its caption says so). */
export function isRegionalPhoto(image: SiteImage): boolean {
  return image.region !== undefined;
}

/** The airport's own photograph for a card (its directory crop first), or none: never another airport's. */
export function heroImageFor(slug: string): SiteImage | undefined {
  const id = DIRECTORY_IMAGES[slug] ?? AIRPORT_HERO_IMAGES[slug]?.[0];
  return id === undefined ? undefined : IMAGES[id];
}

/**
 * Polish 1 (critique round 10): brighter frames for the photo cards of ready airports, each of the
 * airport's own place (never another airport's): Lebuh Penang, the Langkawi Sky Bridge and the
 * Kuching waterfront. Polish 2 (critique round 10-2, items 10 and 11): the coming-soon pages'
 * "Where this page is ready" cards use the same frames as the network pages.
 * Polish 3 (critique round 10-3, issue 2): the frame depends on the section the card opens.
 * Penang's coconut stall on Lebuh Penang showed on 146 coming-soon pages and five hubs under
 * "Transport, Parking": it now shows only for shops and food; the Penang Bridge stands for
 * flights, transport and parking, the airport across its airfield for the rest. KLIA is jets by
 * day at Terminal 1 (klia2 at its gate on flights, whose hub opens on that photograph), and Kota
 * Kinabalu is Mount Kinabalu in the evening light (the terminal across the airfield was overcast
 * grey beside them). Other airports keep their card photograph (`heroImageFor`).
 */
type CardFrames = ImageId | (Partial<Record<PageSection, ImageId>> & { default: ImageId });
const CARD_IMAGES: Readonly<Partial<Record<string, CardFrames>>> = {
  pen: { default: 'pen-terminal', flights: 'penang-bridge', transport: 'penang-bridge', parking: 'penang-bridge', 'shop-dine': 'george-town-street' },
  lgk: 'langkawi-sky-bridge',
  kch: 'kuching-waterfront',
  bki: 'mount-kinabalu',
  kul: { default: 'aircraft-terminal-1', flights: 'klia2-terminal' },
};

/** The photograph of a ready airport's card for a section on the network and coming-soon pages, or none. */
export function cardImageFor(slug: string, section?: PageSection): SiteImage | undefined {
  const frames = CARD_IMAGES[slug];
  if (frames === undefined) return heroImageFor(slug);
  const id = typeof frames === 'string' ? frames : ((section ? frames[section] : undefined) ?? frames.default);
  return IMAGES[id];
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

/** How many "Where this page is ready" cards a coming-soon page shows (the nearest ready airports). */
export const ELSEWHERE_CARDS = 3;

/**
 * Round 11 (page defects, item 2): the photographs of a ready airport that its "Where this page is
 * ready" cards take in turn on the coming-soon pages, all of that airport's own place (never
 * another airport's). KLIA's card was jets taxiing at Terminal 1 on 251 of the ~270 pages in each
 * language. The night apron is left out (the card frames are the bright ones, polish 1); KLIA
 * Ekspres only on transport and parking; Penang's coconut stall only on shops and food (polish 3).
 * Kota Kinabalu is the nearest ready airport for most of Borneo (about 170 pages), so it needs all
 * three of its photographs to stay near a fifth each: Mount Kinabalu first, the terminal's
 * entrance, and the terminal across the airfield (the grey frame polish 3 took off its single
 * card). Airports not listed keep `cardImageFor`.
 */
const CARD_TURNS: Readonly<Partial<Record<string, { all: readonly ImageId[]; only?: Partial<Record<PageSection, readonly ImageId[]>> }>>> = {
  // Polish 0 (critique 11-0, issue 6): a section with its own pool (`only`) turns within it. KLIA's
  // shops and food show the terminal buildings, inside and out (the library has no photograph of
  // KLIA's shops or restaurants yet), never the airfield, the tower or a taxiing jet; its parking
  // and transport the KLIA Ekspres, the kerbside canopies of the main building and the terminal
  // from the air. Penang's parking and transport show the bridge road and the terminal, never
  // George Town's heritage houses; its shops and food the street stall and the terminal.
  kul: {
    all: ['aircraft-terminal-1', 'klia-t1-canopy', 'klia-t1-aerial', 'klia-t1-airfield', 'klia-t1-roof', 'klia2-terminal', 'aircraft-malaysia-airlines', 'klia-tower'],
    only: {
      'shop-dine': ['klia-t1-canopy', 'klia-t1-roof', 'klia-t1-aerial'],
      transport: ['klia-ekspres', 'klia-t1-roof', 'klia-t1-aerial'],
      parking: ['klia-t1-roof', 'klia-ekspres', 'klia-t1-aerial'],
    },
  },
  pen: {
    all: ['khoo-kongsi', 'george-town-blue-mansion'], only: { 'shop-dine': ['george-town-street', 'george-town-blue-mansion'], transport: ['penang-bridge', 'pen-terminal'], parking: ['pen-terminal', 'penang-bridge'] },
  },
  bki: { all: ['mount-kinabalu', 'bki-terminal', 'bki-airfield'] },
  lgk: { all: ['langkawi-sky-bridge', 'langkawi-beach', 'langkawi-eagle-square', 'lgk-terminal'] },
  kch: { all: ['kuching-waterfront', 'kch-terminal'] },
};

/** The photographs a ready airport's card takes in turn on a section's coming-soon pages. */
export function cardTurns(slug: string, section: PageSection): readonly ImageId[] {
  const turns = CARD_TURNS[slug];
  return turns ? (turns.only?.[section] ?? turns.all) : [];
}

/**
 * The card photographs of every coming-soon page, chosen once in a fixed order (airports in network
 * order, sections in navigation order): each ready airport's next photograph in turn, skipping one
 * the page already shows (its hero or another card). Same pages on every build; no randomness.
 */
const ELSEWHERE_CHOICE: ReadonlyMap<string, SiteImage> = (() => {
  const chosen = new Map<string, SiteImage>();
  const turn = new Map<string, number>();
  for (const airport of AIRPORTS) {
    const ready = airportSections(airport.slug);
    for (const section of PAGE_SECTIONS) {
      if (ready.includes(section)) continue;
      const shown = new Set<string>([comingSoonImage(airport.slug, section).id]);
      for (const other of airportsReadyFor(section, airport.slug).slice(0, ELSEWHERE_CARDS)) {
        const pool = cardTurns(other.slug, section);
        if (pool.length === 0) continue;
        let next = turn.get(other.slug) ?? 0;
        for (let tries = 0; tries < pool.length && shown.has(pool[next % pool.length]); tries += 1) next += 1;
        const id = pool[next % pool.length];
        turn.set(other.slug, next + 1);
        shown.add(id);
        chosen.set(`${airport.slug}/${section}/${other.slug}`, IMAGES[id]);
      }
    }
  }
  return chosen;
})();

/** The photograph of the card of `other` (a ready airport) on the coming-soon page of `slug` for a section. */
export function elsewhereCardImage(slug: string, section: PageSection, other: string): SiteImage | undefined {
  return ELSEWHERE_CHOICE.get(`${slug}/${section}/${other}`) ?? cardImageFor(other, section);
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
  id: AirportSectionId;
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
 * order (`airportSections`, the rule of the section bar, the airport's "Sections" list, its
 * overview cards and the navigation). Round 11: the transit page of an airport with a content file
 * is a section like the others there (it was listed here as "transit basics" while the section bar
 * marked it "coming soon"); where the airport publishes no transit details of its own, its line
 * says it gives the basics.
 */
export function readyItemsFor(slug: string, except?: AirportSectionId): ReadyItem[] {
  const sections = airportSections(slug);
  const content = getAirportContent(slug);
  const ownTransit = Boolean(content?.guidesNotes.some((note) => note.topic === 'transit') || content?.transport.some((option) => option.mode === 'inter-terminal'));
  const items: ReadyItem[] = [{ id: 'overview', href: sectionPath(slug, 'overview'), icon: 'tower-control', labelKey: 'comingSoonPages.ready.overview', bodyKey: 'comingSoonPages.ready.overviewBody' }];
  for (const meta of AIRPORT_SECTIONS) {
    if (meta.id === 'overview' || meta.id === except || !sections.includes(meta.id)) continue;
    items.push({
      id: meta.id,
      href: sectionPath(slug, meta.id),
      icon: meta.icon,
      labelKey: meta.labelKey,
      bodyKey:
        meta.id === 'flights'
          ? 'comingSoonPages.ready.flightsBody'
          : meta.id === 'transit' && !ownTransit
            ? 'comingSoonPages.ready.transitBody'
            : (meta.descriptionKey ?? 'comingSoonPages.ready.overviewBody'),
      demo: meta.id === 'flights',
    });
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
