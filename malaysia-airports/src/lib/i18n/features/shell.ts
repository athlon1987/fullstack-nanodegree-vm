/**
 * Interface copy for the round-15 shell: header menus, the phone Menu sheet, the footer, the chooser, the airport button, the search palette and concierge panel (spec 2.1 to 2.8). Shared navigation labels are in the main dictionaries' `siteNav` (S0); this file holds the shell's own copy. Client Components read it, so it is not scoped.
 *
 * Round 15 (spec 7.2, 7.3): owned by stream A. S0 created it empty and wired it into the main
 * dictionaries (`shellPages` in en.ts and ms.ts), which are frozen after S0, so stream A adds keys
 * here without touching them. `shellPagesMs` must have exactly the same keys as `shellPagesEn` (TypeScript
 * enforces it). The Malay copy is a draft pending review by a native-speaking editor.
 */
export const shellPagesEn = {
  // Round 15, A5 (spec 2.8, NV-T8): the search palette.
  search: {
    // Not the home field's "Flight number, city or airline": the two never look like the same box.
    placeholder: 'Search flights, places and help',
    openPage: 'Open the search page',
    askConcierge: 'Ask the concierge: “{query}”',
  },
  // Round 15, A7 (spec 3.20): My journey.
  journey: {
    noFlights: 'No saved flights yet. Find yours above, open it and choose “Save flight”.',
    deviceOnly: 'Saved on this device only.',
  },
  // Round 15, A7 (spec 3.23): Offline access.
  offline: {
    lead: 'What this site can still show you without a connection, and how to get it ready.',
    works: 'Works without a connection',
    needs: 'Needs a connection',
    before: 'Before you lose signal',
  },
};

export const shellPagesMs: typeof shellPagesEn = {
  search: {
    placeholder: 'Cari penerbangan, tempat dan bantuan',
    openPage: 'Buka halaman carian',
    askConcierge: 'Tanya Kami: “{query}”',
  },
  journey: {
    noFlights: 'Belum ada penerbangan disimpan. Cari penerbangan anda di atas, bukanya dan pilih “Simpan penerbangan”.',
    deviceOnly: 'Disimpan pada peranti ini sahaja.',
  },
  offline: {
    lead: 'Apa yang laman ini masih boleh tunjukkan tanpa sambungan, dan cara menyediakannya.',
    works: 'Berfungsi tanpa sambungan',
    needs: 'Memerlukan sambungan',
    before: 'Sebelum isyarat hilang',
  },
};
