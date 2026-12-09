/**
 * What a component needs to draw a mark (round 14, spec 5.3, 6.2 and 8.4): the file's URL and
 * intrinsic size, whether it is one ink, and its width as a percentage of each box it appears in
 * (computed once here from `fitLogo`; `null` where the mark does not fit, or is not legible there,
 * and the typographic plate takes its place). Client-safe: no server-only imports, and it reads only
 * the airline file table and the plate names, never the shops' files or the credit data (polish
 * F1: the shops' lookups are in `shop-marks.ts`, used on the server; the directory's tiles receive
 * their marks as props).
 *
 * @example
 *   const mark = airlineMark('EK');
 *   // mark.image?.fit.boardWide → { width: 28.6, height: 57.4 }: <img style={{ width: '28.6%' }}>
 *   // mark.plateName → 'Emirates' (the typographic plate when mark.image is undefined)
 */
import { AIRLINES_NAME_ON_SMALL_PLATE, AIRLINE_PLATE_NAMES } from '@/content/airline-plates';
import type { LogoId, LogoSrc } from '@/content/logos';
import { AIRLINE_LOGO_FILES } from '@/content/logos-airlines.generated';
import { BOXES, fitPercent, type LogoBoxName, type LogoPercent } from './fit';

/** The URL of a statically imported file (Next.js gives an object, other tools a string). */
export function srcOf(src: LogoSrc): string {
  return typeof src === 'string' ? src : src.src;
}

export interface MarkImage<Box extends LogoBoxName> {
  id: string;
  src: string;
  /** Intrinsic size for the `<img>` attributes (the trimmed drawing's proportions). */
  width: number;
  height: number;
  ratio: number;
  /** Shop marks: one ink (a CSS mask of the file) rather than the file's own colours. */
  mono: boolean;
  /** One-ink marks: cross-fade to the file's own colours on hover (spec 6.2). */
  hoverColour: boolean;
  /** Size in each box, as percentages of the box; null: the mark does not fit there. */
  fit: Record<Box, LogoPercent | null>;
}

export type FileEntry = { src: LogoSrc; ratio: number; width: number; height: number };

/**
 * What a shop plate needs of a mark (polish F1): the directory's views carry this much from the
 * server to each tile, so the tiles' client code imports no logo files.
 */
export type PlateMark = Pick<MarkImage<BrandBox>, 'src' | 'width' | 'height' | 'mono' | 'hoverColour'> & { fit: Partial<Record<BrandBox, LogoPercent | null>> };

/**
 * Airlines are always full colour with no hover change (decision D-3), so their path never reads
 * the authored table: a board then ships no shop facts (round 14 B2 measured the authored table at
 * about 0.7 KB gzip on every page with a board preview).
 */
const AIRLINE_LOOK = { mono: false, hoverColour: false } as const;

export function image<Box extends LogoBoxName>(id: LogoId, file: FileEntry, boxes: readonly Box[], look: { mono: boolean; hoverColour: boolean }): MarkImage<Box> {
  return {
    id,
    src: srcOf(file.src),
    width: file.width,
    height: file.height,
    ratio: file.ratio,
    mono: look.mono,
    hoverColour: look.hoverColour,
    fit: Object.fromEntries(boxes.map((box) => [box, fitPercent(file.ratio, BOXES[box])])) as Record<Box, LogoPercent | null>,
  };
}

const AIRLINE_BOXES = ['boardStacked', 'boardWide'] as const;
export const BRAND_BOXES = ['tile', 'outletPage'] as const;

export type AirlineBox = (typeof AIRLINE_BOXES)[number];
export type BrandBox = (typeof BRAND_BOXES)[number];

export interface AirlineMark {
  code: string;
  /** The typographic plate's text (spec 5.3): the airline's short name, at most 100 px at 12/600. */
  plateName: string;
  /** The mark, or undefined for MH, OD, CX and any airline without one. */
  image?: MarkImage<AirlineBox>;
}

const airlineCache = new Map<string, AirlineMark>();
const AIRLINE_FILES: Readonly<Record<string, FileEntry>> = AIRLINE_LOGO_FILES;

/** The plate for an airline by IATA code. Unknown codes get a plate with the code itself. */
export function airlineMark(code: string): AirlineMark {
  const key = code.toUpperCase();
  let mark = airlineCache.get(key);
  if (!mark) {
    const id = key.toLowerCase();
    const file = AIRLINE_FILES[id];
    const picture = file ? image(id as LogoId, file, AIRLINE_BOXES, AIRLINE_LOOK) : undefined;
    // A mark not legible on the small plate shows the airline's name there (polish F1).
    if (picture && AIRLINES_NAME_ON_SMALL_PLATE.includes(key)) picture.fit.boardStacked = null;
    mark = { code: key, plateName: AIRLINE_PLATE_NAMES[key] ?? key, ...(picture ? { image: picture } : {}) };
    airlineCache.set(key, mark);
  }
  return mark;
}
