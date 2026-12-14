/**
 * Interface copy for the round-15 airport pages (spec 3.3 to 3.12): local nav, Sections panel, hub templates, Good to know, meeting page, pickers. The Sections panel is a Client Component, so the namespace is not scoped unless stream B moves its client strings to props (then ask stream A to scope it).
 *
 * Round 15 (spec 7.2, 7.3): owned by stream B. S0 created it empty and wired it into the main
 * dictionaries (`airportPages` in en.ts and ms.ts), which are frozen after S0, so stream B adds keys
 * here without touching them. `airportPagesMs` must have exactly the same keys as `airportPagesEn` (TypeScript
 * enforces it). The Malay copy is a draft pending review by a native-speaking editor.
 *
 * Kept short on purpose: the namespace rides in the root client dictionary (every page's HTML), so
 * only words that the local nav, the Sections panel, the departures preview and the hub templates
 * print belong here.
 */
export const airportPagesEn = {
  // The local nav (spec 2.4, LN-1): the terminal follows the name as plain text ("KLIA T1").
  localNav: {
    terminal: 'Terminal {number}',
  },
  // The 5-row departures preview (spec 3.2 block 3, 3.3 block 4; exported for the home, A6).
  departures: {
    next: 'Next departures.',
    at: 'Departures at {airport}',
    all: 'All {airport} departures',
    list: 'Next departures at {airport}',
    none: 'No more departures are shown for today.',
  },
  // The hub templates (spec 3.3 to 3.5).
  hub: {
    airportTime: 'airport time',
    statusDetails: 'Details',
    goodToKnow: 'Good to know at {airport}',
    about: 'About {airport}',
    codes: 'Codes',
    classification: 'Type',
    location: 'Location',
    airlines: 'Airlines',
    airlinesMore: '{names} and {count} more',
    allContacts: 'All contacts',
    whereToCheck: 'Where to check today',
    officialSite: 'Malaysia Airports website',
    groupLine: 'Call {phone} (group line)',
    directoryOnly: 'This prototype has this airport’s name, code and location only.',
    fullGuides: 'Airports with a full guide:',
  },
  // Good to know rows (spec 3.3 block 5, HO-3): sentence frames only; every figure, name and date
  // comes from the content record the row links to (`hubFacts`).
  facts: {
    trip: '{destination} in {minutes} min by {option}: {fares}',
    tripNoTime: '{destination} by {option}: {fares}',
    fareFrom: '{fare} from {date}',
    dailyMax: '{carPark}: at most {amount} a day',
    // Round 15 verify (V2-05): the Parking page's own qualifier for a figure from an unverified rate card.
    notVerified: '{fact} (not verified)',
  },
};

export const airportPagesMs: typeof airportPagesEn = {
  localNav: {
    terminal: 'Terminal {number}',
  },
  departures: {
    next: 'Penerbangan berlepas seterusnya.',
    at: 'Berlepas di {airport}',
    all: 'Semua penerbangan berlepas {airport}',
    list: 'Penerbangan berlepas seterusnya di {airport}',
    none: 'Tiada lagi penerbangan berlepas ditunjukkan untuk hari ini.',
  },
  hub: {
    airportTime: 'waktu lapangan terbang',
    statusDetails: 'Butiran',
    goodToKnow: 'Perlu tahu di {airport}',
    about: 'Tentang {airport}',
    codes: 'Kod',
    classification: 'Jenis',
    location: 'Lokasi',
    airlines: 'Syarikat penerbangan',
    airlinesMore: '{names} dan {count} lagi',
    allContacts: 'Semua saluran hubungan',
    whereToCheck: 'Tempat menyemak hari ini',
    officialSite: 'Laman web Malaysia Airports',
    groupLine: 'Hubungi {phone} (talian kumpulan)',
    directoryOnly: 'Prototaip ini hanya mempunyai nama, kod dan lokasi lapangan terbang ini.',
    fullGuides: 'Lapangan terbang dengan panduan penuh:',
  },
  facts: {
    trip: '{destination} dalam {minutes} minit dengan {option}: {fares}',
    tripNoTime: '{destination} dengan {option}: {fares}',
    fareFrom: '{fare} mulai {date}',
    dailyMax: '{carPark}: paling banyak {amount} sehari',
    notVerified: '{fact} (belum disahkan)',
  },
};
