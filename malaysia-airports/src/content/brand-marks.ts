/**
 * Which brand mark a shop or restaurant shows (round 14, spec 8.2 step 5 and 6.2).
 *
 * The directory lists places by the name Malaysia Airports publishes, and the same brand appears
 * under several spellings ("WH Smith", "WHSmith (S6-2-A08)"; "McDonald's", "Mcdonalds", "McCafé";
 * "CBTL", "The Coffee Bean & Tea Leaf"). `brandIdForName` normalises a name (case, accents, curly
 * quotes, a trailing lot code in brackets) and looks it up in `BRAND_NAMES`, which lists every
 * spelling the logo study found on the KLIA floor-plan listing for a brand that has a mark in
 * `src/content/logos.ts`. A name that is not listed has no mark and gets the typographic tile.
 *
 * Deliberately not mapped:
 * - "Eye Spy & Lacoste": a co-branded outlet; a Lacoste mark alone would misname it (and so the
 *   Lacoste file is not in the manifest).
 * - "The Coffee Beans": a different business from The Coffee Bean & Tea Leaf.
 * - "Bacha Coffee/TWG", Eraman's six outlet names, and the other local brands: no usable mark.
 * - Costa Coffee, Guardian, PAUL, Royal Selangor, A&W: doubtful files (spec 8.1).
 *
 * Client-safe (plain data). Covered by `logos.test.ts`: every id exists in the manifest, and the
 * number of KLIA places with a mark is recorded there.
 */
import type { BrandLogoId } from './logos';

/** A place or outlet name reduced for matching: lower case, no accents, straight quotes, no trailing "(lot)", single spaces. */
export function normaliseBrandName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019\u02BC]/g, "'") // curly quotes and the modifier apostrophe, escaped (the Inter subset's coverage test reads source text)
    .toLowerCase()
    .replace(/\s*\([^)]*\)\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Every spelling (normalised) of a brand that has a mark, by brand id. */
export const BRAND_NAMES: Readonly<Record<string, BrandLogoId>> = {
  'burger king': 'burger-king',
  "mcdonald's": 'mcdonalds',
  mcdonalds: 'mcdonalds',
  mccafe: 'mcdonalds',
  kfc: 'kfc',
  subway: 'subway',
  'dunkin donuts': 'dunkin',
  "dunkin'": 'dunkin',
  dunkin: 'dunkin',
  'krispy kreme': 'krispy-kreme',
  jollibee: 'jollibee',
  'hard rock cafe': 'hard-rock-cafe',
  starbucks: 'starbucks',
  'the coffee bean & tea leaf': 'coffee-bean',
  'coffee bean & tea leaf': 'coffee-bean',
  cbtl: 'coffee-bean',
  'illy cafe': 'illy',
  illy: 'illy',
  arabica: 'arabica',
  '% arabica': 'arabica',
  'zus coffee': 'zus-coffee',
  tealive: 'tealive',
  'kopi kenangan': 'kopi-kenangan',
  '7-eleven': '7-eleven',
  '7eleven': '7-eleven',
  '7-eleven cafe': '7-eleven',
  'family mart': 'familymart',
  familymart: 'familymart',
  'wh smith': 'whsmith',
  whsmith: 'whsmith',
  heinemann: 'heinemann',
  'heinemann duty free': 'heinemann',
  'heinemann duty free emporium': 'heinemann',
  sony: 'sony',
  'hugo boss': 'boss',
  boss: 'boss',
  bvlgari: 'bvlgari',
  bulgari: 'bvlgari',
  coach: 'coach',
  'michael kors': 'michael-kors',
  'tory burch': 'tory-burch',
  'bath & body works': 'bath-body-works',
  'bath & body work': 'bath-body-works',
  'bath & bodyworks': 'bath-body-works',
  "victoria's secret": 'victorias-secret',
  dior: 'dior',
  lancome: 'lancome',
  'charles & keith': 'charles-keith',
  furla: 'furla',
  giordano: 'giordano',
  'polo ralph lauren': 'ralph-lauren',
  'ralph lauren': 'ralph-lauren',
  'charlotte tilbury': 'charlotte-tilbury',
};

/** The brand mark id for a place or outlet name, or undefined when the brand has no mark. */
export function brandIdForName(name: string): BrandLogoId | undefined {
  return BRAND_NAMES[normaliseBrandName(name)];
}
