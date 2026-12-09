/**
 * The airline plate's facts that the board's client code reads (round 14, spec 5.3; moved here in
 * polish F1 from `logos.ts`, which imports the generated file tables, so that drawing a plate
 * carries no logo files but the airline's own). Plain literals; `logos.ts` re-exports them.
 */

/** Demo airlines with no usable Commons mark: the typographic plate (spec 5.3, decision D-5). */
export const AIRLINES_WITHOUT_MARK = ['MH', 'OD', 'CX'] as const;

/**
 * Airlines whose mark is not legible on the small plate (7rem × 1.375rem: phone rows, cards, the
 * flight page), judged by eye on the contact sheet at 1x and 2x (round 14 polish F1): the plate
 * shows the airline's name there and the mark only on the wide plate. Emirates' calligraphy and
 * "Emirates" under it, Etihad's outlined letters and Arabic, and Royal Brunei's name beside its
 * swash are 3 to 5 px tall at 18.5 px. AirAsia's disc, AirAsia X's cross and Scoot's disc stay:
 * the shape and colour identify them, and the row names the airline in text beside the plate.
 */
export const AIRLINES_NAME_ON_SMALL_PLATE: readonly string[] = ['EK', 'EY', 'BI'];

/**
 * The name on each demo airline's plate (spec 5.3): shown when the airline has no mark, or when
 * its mark does not fit the box. At most 100 px in Inter 12/600 (`logos.test.ts` measures).
 * Shorter than the full name only where the full name would not fit, and then the short form
 * the airline itself uses: "Batik Air Malaysia" (103 px) is Batik Air, "All Nippon Airways"
 * (110 px) is ANA, "Royal Brunei Airlines" (120 px) is Royal Brunei, "Singapore Airlines"
 * (106 px) is SIA.
 */
export const AIRLINE_PLATE_NAMES: Readonly<Record<string, string>> = {
  MH: 'Malaysia Airlines',
  AK: 'AirAsia',
  D7: 'AirAsia X',
  OD: 'Batik Air',
  FY: 'Firefly',
  MY: 'AirBorneo',
  SQ: 'SIA', // "Singapore Airlines" is 106 px; SIA is the airline's own short name
  TR: 'Scoot',
  EK: 'Emirates',
  QR: 'Qatar Airways',
  CX: 'Cathay Pacific',
  JL: 'Japan Airlines',
  KL: 'KLM',
  NH: 'ANA',
  TK: 'Turkish Airlines',
  BA: 'British Airways',
  KE: 'Korean Air',
  EY: 'Etihad Airways',
  AI: 'Air India',
  BI: 'Royal Brunei',
  CI: 'China Airlines',
};
