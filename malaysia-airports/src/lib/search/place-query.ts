/**
 * Round 13: the shared, read-only reading of published places (see `./places`), pure and
 * serialisable so it runs on the server and, with the concierge's offline fallback, in the
 * browser. Search and the concierge use the same records and these same helpers.
 */
import type { Hours, LocalizedText, MapPoiKind, Provenance, TerminalId } from '@/content/types';

/** One published place: a floor-plan point (drawn) or a listing (named, position not published). */
export interface PlaceRecord {
  /** The point's or listing's id, unique within its map. */
  id: string;
  map: string;
  airport: string;
  terminal: TerminalId;
  name: LocalizedText;
  brand?: boolean;
  kind: MapPoiKind;
  category?: LocalizedText;
  /** Before (`landside`) or after (`airside`) security, as published. */
  side?: 'landside' | 'airside';
  /** The most precise published location, in words. */
  location: LocalizedText;
  /** The location exactly as Malaysia Airports publishes it (English). */
  published?: string;
  level?: string;
  levelName?: LocalizedText;
  zone?: string;
  /** The drawn area's name ("Satellite Building: C gates"). */
  area?: LocalizedText;
  /** Gate letters the area serves ("Gate P" → `['P']`), for ranking by a gate. */
  gates?: string[];
  lots?: string[];
  hours?: Hours;
  provenance: Provenance;
  sources: string[];
  /** The floor plan, opened on this place: only for drawn places. */
  href?: string;
  drawn: boolean;
}

function normalise(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const has = (text: string, phrase: string): boolean => phrase.length > 0 && ` ${text} `.includes(` ${phrase} `);

/** Gate letters an area's name serves: "gates A and B", "C gates", "Gate P", "pintu J, K, P dan Q". */
export function gateLettersOf(text: string): string[] {
  const words = normalise(text).split(' ');
  const letters = new Set<string>();
  words.forEach((word, index) => {
    if (word !== 'gate' && word !== 'gates' && word !== 'pintu') return;
    if (index > 0 && /^[a-z]$/.test(words[index - 1])) letters.add(words[index - 1].toUpperCase());
    for (const next of words.slice(index + 1)) {
      if (/^[a-z]$/.test(next)) letters.add(next.toUpperCase());
      else if (next !== 'and' && next !== 'dan') break;
    }
  });
  return [...letters];
}

/** The name a question uses: a brand without its lot ("Heinemann Duty Free (S5-1a-01a)"), any other name whole. */
export function placeMatchName(place: Pick<PlaceRecord, 'name' | 'brand'>): string {
  return normalise(place.brand ? place.name.en.replace(/\s*\([^)]*\)\s*$/, '') : place.name.en);
}

const nameCache = new WeakMap<readonly PlaceRecord[], Map<string, PlaceRecord[]>>();

/**
 * Places the question names ("Where is Caring Pharmacy?", "Bila McCafe dibuka?"): the records of
 * the longest name found, in every terminal. Gates are not named places.
 */
export function namedPlaces(places: readonly PlaceRecord[], question: string): PlaceRecord[] {
  let names = nameCache.get(places);
  if (!names) {
    names = new Map<string, PlaceRecord[]>();
    for (const place of places) {
      if (place.kind === 'gate') continue;
      const name = placeMatchName(place);
      if (name.length < 3) continue;
      names.set(name, [...(names.get(name) ?? []), place]);
    }
    nameCache.set(places, names);
  }
  const text = normalise(question);
  let best: string | undefined;
  for (const name of names.keys()) if (has(text, name) && (!best || name.length > best.length)) best = name;
  return best ? (names.get(best) ?? []) : [];
}

/** Minutes past midnight in Kuala Lumpur (UTC+8, no daylight saving) at `now`. */
export function klMinutes(now: number): number {
  return Math.floor(((now / 60_000 + 8 * 60) % 1440 + 1440) % 1440);
}

const clock = (value: string): number => {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
};

/** Open at `now` by the published hours; undefined when no hours are published in a form we can read. */
export function openAt(hours: Hours | undefined, now: number): boolean | undefined {
  if (!hours || hours.kind === 'text') return undefined;
  if (hours.kind === '24h') return true;
  const open = clock(hours.open);
  // "00:00" closes at midnight; a close before the opening time runs past midnight.
  const close = hours.close === '00:00' ? 1440 : clock(hours.close);
  const at = klMinutes(now);
  return close > open ? at >= open && at < close : at >= open || at < close;
}

/** Areas a question can name, and the words a place's location uses for them. */
const AREAS: readonly (readonly [string[], string[]])[] = [
  [['satellite', 'satelit'], ['satellite', 'satelit']],
  [['contact pier'], ['contact pier']],
  [['main terminal', 'mtb', 'terminal utama'], ['main terminal', 'terminal utama']],
  [['gateway'], ['gateway']],
  [['mezzanine', 'mezanin'], ['mezzanine', 'mezanin']],
];

/** The area words a question names ("at the satellite building"), as words a location would use. */
export function areaWordsIn(question: string): string[] {
  const text = normalise(question);
  return AREAS.filter(([asked]) => asked.some((word) => has(text, word))).flatMap(([, used]) => used);
}

/** True when the place lies in an area the question names. */
export function inArea(place: PlaceRecord, words: readonly string[]): boolean {
  const text = normalise([place.location.en, place.location.ms ?? '', place.area?.en ?? '', place.published ?? ''].join(' '));
  return words.some((word) => has(text, word));
}

/** Building words in an area's name, to rank places in the same building as a gate next. */
function buildingWords(place: Pick<PlaceRecord, 'area' | 'location'>): string[] {
  const text = normalise(`${place.area?.en ?? ''} ${place.location.en}`);
  return ['satellite', 'contact pier', 'main terminal'].filter((word) => has(text, word));
}

export interface PlaceRanking {
  /** A gate letter (and number): places in that gate's area first, then in its building. */
  gate?: string;
  /** Published hours open at this instant first (the page clock). */
  now?: number;
}

/**
 * How close a place is to a gate by the plan's areas: 0 in the gate's area, 1 in the same
 * building, 2 elsewhere, undefined when the plan names no area for that gate in its terminal.
 * An estimate: the plans give areas, not walking distances.
 */
export function gateTier(place: PlaceRecord, all: readonly PlaceRecord[], gate: string): 0 | 1 | 2 | undefined {
  const letter = gate.trim()[0]?.toUpperCase();
  if (!letter) return undefined;
  const anchors = all.filter((item) => item.terminal === place.terminal && item.airport === place.airport && item.gates?.includes(letter));
  if (anchors.length === 0) return undefined;
  if (place.gates?.includes(letter) || anchors.some((item) => item.zone && item.zone === place.zone)) return 0;
  const buildings = new Set(anchors.flatMap(buildingWords));
  return buildingWords(place).some((word) => buildings.has(word)) ? 1 : 2;
}

/**
 * Places in order: by the gate's area (`gateTier`), then open now by the published hours, then
 * after security, then drawn before listed, then by name.
 */
export function rankPlaces(places: readonly PlaceRecord[], all: readonly PlaceRecord[], options: PlaceRanking = {}): PlaceRecord[] {
  const open = (place: PlaceRecord): number => {
    const value = options.now === undefined ? undefined : openAt(place.hours, options.now);
    return value === true ? 0 : value === undefined ? 1 : 2;
  };
  return places
    .map((place) => ({ place, keys: [options.gate ? (gateTier(place, all, options.gate) ?? 2) : 0, open(place), place.side === 'airside' ? 0 : 1, place.drawn ? 0 : 1] }))
    .sort((a, b) => {
      for (let index = 0; index < a.keys.length; index += 1) if (a.keys[index] !== b.keys[index]) return a.keys[index] - b.keys[index];
      return a.place.name.en.localeCompare(b.place.name.en);
    })
    .map((item) => item.place);
}
