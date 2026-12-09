/**
 * Airline and shop logos (round 14, spec 8): the typed manifest.
 *
 * The files and their Commons facts are GENERATED (`logos.generated.ts`, by
 * `scripts/logos/build.mjs` from `scripts/logos/sources.json` and `fetched.json`); this module adds
 * the facts a person decides (`AUTHORED`: the brand's display name, whether the file is a wordmark
 * without its symbol, whether it is the current mark, whether a shop mark may be shown in one ink)
 * and joins both into the manifest (`getLogos()`), which `src/lib/logos/schema.ts` validates (in
 * `logos.test.ts`).
 *
 * Every file is a Wikimedia Commons file tagged PD-textlogo or PD-shape (public domain in the
 * United States because it is too simple for copyright there; it may be protected elsewhere) and
 * every mark is a trademark of its owner, shown only to identify the airline or outlet. Credits:
 * `/[lang]/credits` (spec 8.3), from `getLogos()`.
 *
 * Rendering: airlines in full colour on a white plate (decision D-3, spec 5.3); shop marks in one
 * ink through a CSS mask unless `mono` is false (solid discs and squares, spec 6.2). Sizes come
 * from `fitLogo` (`src/lib/logos/fit.ts`); the lookups for components are in
 * `src/lib/logos/marks.ts`. No server-only imports: Client Components may use this module.
 *
 * Bundle size: everything at module level is a plain object literal, and the manifest (with the
 * owners, Commons titles and dates for the credits) is built only when `getLogos()` and the
 * lookups below are called. A component that only draws marks (through `marks.ts`, which reads
 * the files, `AUTHORED` and the plate names) therefore carries no credit data (spec 8.2: "the
 * client bundle carries only the manifest's small {src, width, height} objects").
 *
 * Plate names (spec 5.3): every demo airline has a `plateName`, the name the typographic plate
 * shows when there is no mark (Malaysia Airlines, Batik Air, Cathay Pacific) or a mark does not fit
 * its box. Each measures at most 100 px in Inter at 12 px weight 600, so it fits the 108 px text
 * box of the phone board's plate with room for San Francisco's slightly wider setting.
 */
import { AIRLINE_LOGO_FILES, AIRLINE_LOGO_IDS, BRAND_LOGO_FILES, BRAND_LOGO_IDS, LOGO_SOURCES, type GeneratedLogoFile } from './logos.generated';

/** Every airline mark in the pipeline's list (`scripts/logos/sources.json`), built or not. */
export type AirlineLogoId = (typeof AIRLINE_LOGO_IDS)[number];
/** Every shop or restaurant mark in the list, built or not. */
export type BrandLogoId = (typeof BRAND_LOGO_IDS)[number];
export type LogoId = AirlineLogoId | BrandLogoId;
export type LogoKind = 'airline' | 'brand';
export type LogoLicence = 'PD-textlogo' | 'PD-shape';

/** The URL (or, in Next.js, the static image object) a statically imported file resolves to. */
export type LogoSrc = string | { src: string; width?: number; height?: number };

/** Facts a person decides about a mark. */
export interface AuthoredLogo {
  /** The airline's or brand's name as the site shows it. */
  brand: string;
  /** The file is the name alone, without the symbol the brand also uses (SQ without the Kris bird). */
  wordmarkOnly: boolean;
  /** `yes`: the mark in use today; `check`: probably current, to be confirmed by eye against the brand's own signage. */
  current: 'yes' | 'check';
  /** Shop marks: may be shown in one ink (a CSS mask). `false` for solid shapes with reversed-out names, which one ink would turn into blank blobs. Airlines are always full colour. */
  mono: boolean;
  /** Shop marks in one ink: the tile may cross-fade to the file's own colours on hover (spec 6.2). `false` where those colours vanish on the light plate (a white wordmark). */
  hoverColour: boolean;
}

/** Authored facts; omitted fields take the defaults of their kind (`authoredLogo`). */
type AuthoredEntry = Pick<AuthoredLogo, 'brand'> & Partial<AuthoredLogo>;

/**
 * Airlines: full colour (`mono: false`), no hover change. Shops: one ink with the colour on hover,
 * unless the entry says otherwise. Plain literals, so a bundler can drop what a page does not read.
 *
 * `current`: the six marks B0 flagged `check` (AirAsia X, Firefly, Royal Brunei, KFC, Dunkin',
 * Michael Kors) were checked on 9 December 2026 by the lead's rule of 8 December, 15:30 (accept when
 * the file page puts the mark in no former or historical logo category and Commons has no newer logo
 * of the brand): all six pass (docs/qa/fixes/round14-polish.md, F1), so none is flagged now.
 */
export const AUTHORED = {
  // Airlines (spec 8.1): 18 of the 21 demo airlines. Full colour on a white plate.
  ak: { brand: 'AirAsia' },
  d7: { brand: 'AirAsia X' }, // 2013 upload; checked current (polish F1)
  fy: { brand: 'Firefly' }, // 2011 upload; checked current (polish F1)
  my: { brand: 'AirBorneo' },
  sq: { brand: 'Singapore Airlines', wordmarkOnly: true },
  tr: { brand: 'Scoot' },
  ek: { brand: 'Emirates' },
  qr: { brand: 'Qatar Airways', wordmarkOnly: true },
  jl: { brand: 'Japan Airlines', wordmarkOnly: true },
  kl: { brand: 'KLM' },
  nh: { brand: 'All Nippon Airways' },
  tk: { brand: 'Turkish Airlines' },
  ba: { brand: 'British Airways', wordmarkOnly: true },
  ke: { brand: 'Korean Air' },
  ey: { brand: 'Etihad Airways' },
  ai: { brand: 'Air India' },
  bi: { brand: 'Royal Brunei Airlines' }, // checked current (polish F1)
  ci: { brand: 'China Airlines', wordmarkOnly: true },
  // Shop and restaurant brands (spec 8.1). One ink unless `mono: false` (spec 6.2: the solid
  // shapes 7-Eleven, McDonald's and illy). Confirm every one-ink mark on the contact sheet once its
  // file is built: a name reversed out of a filled shape needs `mono: false` too.
  // B5, contact sheet: the name is reversed out of the bun, so one ink would show a blank silhouette.
  'burger-king': { brand: 'Burger King', mono: false },
  mcdonalds: { brand: 'McDonald’s', mono: false },
  kfc: { brand: 'KFC' }, // the 2026 wordmark; checked current (polish F1)
  subway: { brand: 'Subway' },
  dunkin: { brand: 'Dunkin’' }, // the 2022 mark (the KLIA outlets are listed as "Dunkin Donuts"); checked current (polish F1)
  // Polish F1, contact sheet: both names are reversed out of a filled shape (a banner, a disc), so one
  // ink would show a blank silhouette.
  'krispy-kreme': { brand: 'Krispy Kreme', mono: false },
  jollibee: { brand: 'Jollibee', wordmarkOnly: true },
  'hard-rock-cafe': { brand: 'Hard Rock Cafe', mono: false },
  starbucks: { brand: 'Starbucks', wordmarkOnly: true },
  'coffee-bean': { brand: 'The Coffee Bean & Tea Leaf' },
  illy: { brand: 'illy', mono: false },
  arabica: { brand: '% Arabica' },
  'zus-coffee': { brand: 'ZUS Coffee', hoverColour: false }, // a white wordmark
  tealive: { brand: 'Tealive' },
  'kopi-kenangan': { brand: 'Kopi Kenangan' },
  '7-eleven': { brand: '7-Eleven', mono: false },
  familymart: { brand: 'FamilyMart' },
  whsmith: { brand: 'WHSmith' },
  heinemann: { brand: 'Heinemann' },
  sony: { brand: 'Sony' },
  boss: { brand: 'BOSS' },
  bvlgari: { brand: 'Bvlgari' },
  coach: { brand: 'Coach' },
  'michael-kors': { brand: 'Michael Kors' }, // 2012 upload; checked current (polish F1)
  'tory-burch': { brand: 'Tory Burch' },
  'bath-body-works': { brand: 'Bath & Body Works' },
  'victorias-secret': { brand: 'Victoria’s Secret' },
  dior: { brand: 'Dior' },
  lancome: { brand: 'Lancôme' },
  'charles-keith': { brand: 'Charles & Keith' },
  furla: { brand: 'Furla' },
  giordano: { brand: 'Giordano' },
  'ralph-lauren': { brand: 'Ralph Lauren', wordmarkOnly: true },
  'charlotte-tilbury': { brand: 'Charlotte Tilbury' },
} as const satisfies Record<LogoId, AuthoredEntry>;

/** A mark's authored facts with the defaults of its kind filled in. */
export function authoredLogo(id: LogoId): AuthoredLogo {
  const entry: AuthoredEntry = AUTHORED[id];
  const airline = (AIRLINE_LOGO_IDS as readonly string[]).includes(id);
  const mono = airline ? false : (entry.mono ?? true);
  return {
    brand: entry.brand,
    wordmarkOnly: entry.wordmarkOnly ?? false,
    current: entry.current ?? 'yes',
    mono,
    hoverColour: !airline && mono && (entry.hoverColour ?? true),
  };
}

/** One mark, with everything the components and the credits need (spec 8.2, step 4). */
export interface LogoRecord {
  id: LogoId;
  kind: LogoKind;
  /** Airlines: the IATA code. */
  iata?: string;
  brand: string;
  /** The trademark owner named in the credits. */
  owner: string;
  /** The statically imported file. */
  src: LogoSrc;
  /** Path under `src/assets/logos/` (`airlines/ak.svg`). */
  file: string;
  /** Size of the shipped file in bytes. */
  bytes: number;
  /** Width / height of the trimmed drawing. */
  ratio: number;
  /** The trimmed viewBox (or PNG) size, for an `<img>`'s intrinsic `width` and `height`. */
  width: number;
  height: number;
  commonsTitle: string;
  /** The Commons file page. */
  commonsUrl: string;
  licence: LogoLicence;
  /** Whether the Commons page carries the "Trademarked" template (the credits treat every mark as a trademark either way). */
  trademarkTemplate: boolean;
  /** Upload date of the file version used (ISO date). */
  uploaded: string;
  /** The date the file page was checked and the file downloaded (ISO date). */
  retrieved: string;
  /** SHA-1 of the Commons original, as the API reported it. */
  sha1: string;
  /**
   * The shipped file is Wikimedia Commons' own PNG render of the file (`svg`: rendered from the
   * SVG; `png`: a smaller copy of a PNG original), fetched through Commons' thumbnailer while the
   * originals' download host refused requests (round 14 polish F1). Absent: built from the original.
   */
  rendered?: 'svg' | 'png';
  wordmarkOnly: boolean;
  current: 'yes' | 'check';
  mono: boolean;
  /** One-ink shop marks: may cross-fade to their own colours on hover. Always false for airlines and colour marks. */
  hoverColour: boolean;
}

/** The Commons file page for a file title. */
export function commonsUrl(title: string): string {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(title.replace(/ /g, '_')).replace(/%2C/g, ',')}`;
}

function record(id: LogoId, file: GeneratedLogoFile): LogoRecord {
  const source = LOGO_SOURCES[id];
  if (!source) throw new Error(`logos.generated.ts has a file but no source for ${id}`);
  const authored = authoredLogo(id);
  return {
    id,
    kind: source.kind,
    ...(source.iata ? { iata: source.iata } : {}),
    brand: authored.brand,
    owner: source.owner,
    src: file.src,
    file: file.file,
    bytes: file.bytes,
    ratio: file.ratio,
    width: file.width,
    height: file.height,
    commonsTitle: source.commonsTitle,
    commonsUrl: commonsUrl(source.commonsTitle),
    licence: source.licence,
    trademarkTemplate: source.trademarkTemplate,
    uploaded: source.uploaded,
    retrieved: source.retrieved,
    sha1: source.sha1,
    ...(source.rendered ? { rendered: source.rendered } : {}),
    wordmarkOnly: authored.wordmarkOnly,
    current: authored.current,
    mono: authored.mono,
    hoverColour: authored.hoverColour,
  };
}

/** The built files of a generated table (ids in the order of sources.json). */
const built = (table: Partial<Record<LogoId, GeneratedLogoFile>>) => (Object.entries(table) as [LogoId, GeneratedLogoFile | undefined][]).flatMap(([id, file]) => (file ? [[id, file] as const] : []));

let manifest: { airlines: readonly LogoRecord[]; brands: readonly LogoRecord[]; all: readonly LogoRecord[]; byId: Map<string, LogoRecord> } | undefined;

function manifestOf() {
  if (!manifest) {
    const airlines = Object.freeze(built(AIRLINE_LOGO_FILES).map(([id, file]) => record(id, file)));
    const brands = Object.freeze(built(BRAND_LOGO_FILES).map(([id, file]) => record(id, file)));
    const all = Object.freeze([...airlines, ...brands]);
    manifest = { airlines, brands, all, byId: new Map(all.map((logo) => [logo.id, logo])) };
  }
  return manifest;
}

/** Every mark, airlines first, in the order of `sources.json`. */
export function getLogos(): readonly LogoRecord[] {
  return manifestOf().all;
}

/** The airline marks. */
export function getAirlineLogos(): readonly LogoRecord[] {
  return manifestOf().airlines;
}

/** The shop and restaurant marks. */
export function getBrandLogos(): readonly LogoRecord[] {
  return manifestOf().brands;
}

export function logoById(id: string): LogoRecord | undefined {
  return manifestOf().byId.get(id);
}

/** The airline's mark by IATA code (`'AK'`), or undefined when it has none (MH, OD, CX). */
export function airlineLogo(iata: string): LogoRecord | undefined {
  const id = iata.toLowerCase();
  return id in AIRLINE_LOGO_FILES ? manifestOf().byId.get(id) : undefined;
}

// The plate facts the board's client code reads live in `airline-plates.ts` (no file tables), so a
// component that draws an airline's plate does not import this module (polish F1).
export { AIRLINES_NAME_ON_SMALL_PLATE, AIRLINES_WITHOUT_MARK, AIRLINE_PLATE_NAMES } from './airline-plates';
