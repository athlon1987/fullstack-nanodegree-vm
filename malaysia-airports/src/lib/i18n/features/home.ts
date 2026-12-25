/**
 * Interface copy for the round-15 home page (spec 3.2): hero, Explore, Choose your airport (the departures
 * preview is stream B's `DeparturesPreview`, with B's own copy). Read by
 * the home page's Server and Client Components inside its `I18nPageScope` (the namespace is scoped in
 * `src/lib/i18n/index.ts`, so it is not sent with every other page).
 *
 * Round 15 (spec 7.2, 7.3): owned by stream A. S0 created it empty and wired it into the main
 * dictionaries (`homePages` in en.ts and ms.ts), which are frozen after S0, so stream A adds keys
 * here without touching them. `homePagesMs` must have exactly the same keys as `homePagesEn` (TypeScript
 * enforces it). The Malay copy is a draft pending review by a native-speaking editor.
 */
export const homePagesEn = {
  // Round 16 (Apple-style look): the home's headline, photo panels and airport list.
  apple: {
    title: 'Check your flight.',
    lead: 'Departures and arrivals for every Malaysia Airports airport.',
    flightsLink: 'Flights at KLIA',
    chooseLink: 'Choose an airport',
    kliaLead: 'Kuala Lumpur International Airport.',
    kliaExplore: 'Explore KLIA',
    kliaMap: 'Terminal map',
    transportTitle: 'Getting here',
    transportLead: 'KL Sentral to KLIA in about 28 minutes.',
    transportLink: 'Compare every way',
    shopsTitle: 'Shops and dining',
    shopsLead: '214 places to eat and shop at KLIA.',
    shopsLink: 'Browse',
    guidesTitle: 'Travel guides',
    guidesLead: 'Baggage, visas, transit and more.',
    guidesLink: 'Read the guides',
    penangTitle: 'Penang',
    penangLead: 'Gateway to the north.',
    penangLink: 'Explore Penang',
    airportsTitle: '39 airports. One place.',
    airportsLead: 'Choose an airport to see its flights, map and services.',
    airportsAll: 'See all 39 airports',
  },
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
  // Spec 3.2 block 4.
  airports: {
    title: 'Choose your airport.',
  },
};

export const homePagesMs: typeof homePagesEn = {
  apple: {
    title: 'Semak penerbangan anda.',
    lead: 'Berlepas dan ketibaan bagi setiap lapangan terbang Malaysia Airports.',
    flightsLink: 'Penerbangan di KLIA',
    chooseLink: 'Pilih lapangan terbang',
    kliaLead: 'Lapangan Terbang Antarabangsa Kuala Lumpur.',
    kliaExplore: 'Terokai KLIA',
    kliaMap: 'Peta terminal',
    transportTitle: 'Ke lapangan terbang',
    transportLead: 'KL Sentral ke KLIA dalam kira-kira 28 minit.',
    transportLink: 'Bandingkan semua cara',
    shopsTitle: 'Kedai dan makanan',
    shopsLead: '214 tempat makan dan membeli-belah di KLIA.',
    shopsLink: 'Lihat semua',
    guidesTitle: 'Panduan perjalanan',
    guidesLead: 'Bagasi, visa, transit dan banyak lagi.',
    guidesLink: 'Baca panduan',
    penangTitle: 'Pulau Pinang',
    penangLead: 'Pintu masuk ke utara.',
    penangLink: 'Terokai Pulau Pinang',
    airportsTitle: '39 lapangan terbang. Satu tempat.',
    airportsLead: 'Pilih lapangan terbang untuk melihat penerbangan, peta dan perkhidmatannya.',
    airportsAll: 'Lihat semua 39 lapangan terbang',
  },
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
  airports: {
    title: 'Pilih lapangan terbang anda.',
  },
};
