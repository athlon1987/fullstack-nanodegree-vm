/**
 * Interface copy for the round-15 home page (spec 3.2): hero, Explore, departures preview, Choose your airport. Read by
 * the home page's Server and Client Components inside its `I18nPageScope` (the namespace is scoped in
 * `src/lib/i18n/index.ts`, so it is not sent with every other page).
 *
 * Round 15 (spec 7.2, 7.3): owned by stream A. S0 created it empty and wired it into the main
 * dictionaries (`homePages` in en.ts and ms.ts), which are frozen after S0, so stream A adds keys
 * here without touching them. `homePagesMs` must have exactly the same keys as `homePagesEn` (TypeScript
 * enforces it). The Malay copy is a draft pending review by a native-speaking editor.
 */
export const homePagesEn = {
  hero: {
    // Desktop only (spec 3.2 block 1): one line under the h1.
    lead: 'Every Malaysia Airports airport, in one place.',
  },
  // Round 15 (spec 3.2, 2.8): the home's one field. Not the palette's "Search flights, places and help".
  field: {
    label: 'Find a flight',
    placeholder: 'Flight number, city or airline',
    // Shown while the field is narrower than about 22rem (a phone at a large text size).
    placeholderShort: 'Flight or city',
    submit: 'Search',
    clear: 'Clear the search',
    results: 'Flights matching “{query}”',
    departures: 'Departures',
    arrivals: 'Arrivals',
    loading: 'Looking for flights…',
    none: 'No flights match “{query}” today.',
    count: { one: '{count} flight', other: '{count} flights' },
    allResults: 'All results for “{query}”',
  },
  // Round 15 (spec 3.2 block 3): the departures preview's stub on stream A's branch (B's
  // `DeparturesPreview` replaces it at integration, with B's own copy).
  departures: {
    title: 'Departures at {airport}',
    list: 'Next departures at {airport}',
    all: 'All {airport} departures',
    none: 'No more departures are listed for today.',
  },
  // Spec 3.2 block 4.
  airports: {
    title: 'Choose your airport.',
  },
};

export const homePagesMs: typeof homePagesEn = {
  hero: {
    lead: 'Setiap lapangan terbang Malaysia Airports, di satu tempat.',
  },
  field: {
    label: 'Cari penerbangan',
    placeholder: 'Penerbangan atau bandar',
    placeholderShort: 'Penerbangan',
    submit: 'Cari',
    clear: 'Kosongkan carian',
    results: 'Penerbangan sepadan “{query}”',
    departures: 'Berlepas',
    arrivals: 'Ketibaan',
    loading: 'Mencari penerbangan…',
    none: 'Tiada penerbangan sepadan “{query}” hari ini.',
    count: { one: '{count} penerbangan', other: '{count} penerbangan' },
    allResults: 'Semua hasil untuk “{query}”',
  },
  departures: {
    title: 'Berlepas di {airport}',
    list: 'Penerbangan berlepas seterusnya di {airport}',
    all: 'Semua penerbangan berlepas {airport}',
    none: 'Tiada lagi penerbangan berlepas disenaraikan hari ini.',
  },
  airports: {
    title: 'Pilih lapangan terbang anda.',
  },
};
