/**
 * Interface copy for: Offline page, install and update prompts, platform notices.
 * Owned by the platform feature team. Only that team edits this file.
 *
 * Read in components as `t('platformPages.<key>')` (server: getT(lang); client: useT()).
 * Both languages live here. `platformPagesMs` must have exactly the same keys as `platformPagesEn`
 * (TypeScript enforces it). Plurals are { one, other } objects read with `t.count`.
 * Same copy rules as en.ts: sentence case, plain and warm, no facts (facts live in src/content).
 * The Malay copy is a draft pending review by a native-speaking editor.
 */
export const platformPagesEn = {
  title: 'Offline access',
  metaDescription: 'What this site keeps on your device, so the guidance you need stays with you when the signal drops.',
  status: {
    heading: 'Your connection',
    checking: 'Checking your connection and what is saved.',
    online: 'You are online',
    offline: 'You are offline',
    savingOn: 'Pages you open are saved on this device for offline use.',
    savingStarting: 'Offline saving is getting ready. Pages you open from now on will be kept.',
    unsupported: 'This browser cannot save pages for offline use. Everything works while you are online.',
  },
  notSaved: {
    title: 'That page is not saved on this device',
    body: 'You tried to open {path} without a connection, and it was not saved on an earlier visit. Try again when you are back online, or open a saved page below.',
  },
  saved: {
    heading: 'Saved on this device',
    lead: 'Open these without a connection. They are copies from your last visit, so check times and notices again once you are back online.',
    empty: 'Nothing is saved yet. Pages you open from now on will appear here.',
    listLabel: 'Saved pages',
    savedAt: 'Saved {time}',
    count: { one: '{count} saved page', other: '{count} saved pages' },
    more: { one: '{count} more saved page', other: '{count} more saved pages' },
    about: 'About saved pages',
    clear: 'Remove saved pages',
    cleared: 'Saved pages removed from this device.',
    privacy: 'Saved pages stay in this browser only. Nothing about them is sent to anyone.',
  },
  prepare: {
    journey: 'Your journey',
    airports: 'Your airport',
  },
  works: {
    journey: 'Your saved flights, places and parked-car note: they live on this device.',
    pages: 'Guidance you have opened: airport pages, getting there, parking, guides and help.',
    settings: 'Your display settings: theme, text size, contrast and motion.',
  },
  needs: {
    flights: 'Flight times and gate changes. The flight boards in this prototype show demonstration data.',
    search: 'Search and the concierge.',
    newPages: 'Pages you have not opened before.',
  },
  indicator: {
    offline: 'You are offline: showing saved information',
    unreachable: 'Connection problem: showing saved information',
    backOnline: 'Back online',
    details: 'What is saved',
  },
  update: {
    label: 'Site update',
    title: 'A new version is ready',
    body: 'Reload to get the latest guidance. Your saved pages and journey stay on this device.',
    reload: 'Reload',
    later: 'Later',
  },
  manifest: {
    shortName: 'Airports',
    description: 'Flights, airport guides, getting there and help for the airports of Malaysia, in English and Bahasa Malaysia. An independent concept prototype, not an official Malaysia Airports app.',
    flights: 'Flights',
    journey: 'My journey',
    offline: 'Saved pages',
  },
  notFound: {
    metaTitle: 'Page not found',
    lead: 'The address may be mistyped, or the page may have moved when the site was rebuilt. Many old Malaysia Airports links now lead straight to their new pages.',
    searchLabel: 'Search the site',
    searchPlaceholder: 'Parking, prayer room, a flight',
    searchButton: 'Search',
    home: 'Go to the home page',
    airports: 'Choose an airport',
    help: 'Help centre',
  },
  // Round 6 (review-3 9.1 item 1): a lazily loaded part that has not arrived, or could not be shown.
  part: {
    waiting: 'This part has not loaded yet because the connection dropped. It loads by itself when the connection is back.',
    failed: 'This part of the page could not be shown. The rest of the page still works.',
    retry: 'Try again',
  },
};

export const platformPagesMs: typeof platformPagesEn = {
  title: 'Akses luar talian',
  metaDescription: 'Apa yang disimpan oleh laman ini pada peranti anda, supaya panduan yang anda perlukan kekal bersama anda apabila isyarat hilang.',
  status: {
    heading: 'Sambungan anda',
    checking: 'Menyemak sambungan anda dan apa yang disimpan.',
    online: 'Anda dalam talian',
    offline: 'Anda di luar talian',
    savingOn: 'Halaman yang anda buka disimpan pada peranti ini untuk kegunaan luar talian.',
    savingStarting: 'Simpanan luar talian sedang disediakan. Halaman yang anda buka selepas ini akan disimpan.',
    unsupported: 'Pelayar ini tidak dapat menyimpan halaman untuk kegunaan luar talian. Semuanya berfungsi semasa anda dalam talian.',
  },
  notSaved: {
    title: 'Halaman itu tidak disimpan pada peranti ini',
    body: 'Anda cuba membuka {path} tanpa sambungan, dan halaman itu tidak disimpan semasa lawatan sebelum ini. Cuba lagi apabila anda kembali dalam talian, atau buka halaman yang disimpan di bawah.',
  },
  saved: {
    heading: 'Disimpan pada peranti ini',
    lead: 'Buka halaman ini tanpa sambungan. Ini salinan dari lawatan terakhir anda, jadi semak semula waktu dan notis apabila anda kembali dalam talian.',
    empty: 'Belum ada yang disimpan. Halaman yang anda buka selepas ini akan dipaparkan di sini.',
    listLabel: 'Halaman yang disimpan',
    savedAt: 'Disimpan {time}',
    count: { one: '{count} halaman disimpan', other: '{count} halaman disimpan' },
    more: { one: '{count} lagi halaman disimpan', other: '{count} lagi halaman disimpan' },
    about: 'Tentang halaman disimpan',
    clear: 'Buang halaman yang disimpan',
    cleared: 'Halaman yang disimpan telah dibuang dari peranti ini.',
    privacy: 'Halaman yang disimpan kekal dalam pelayar ini sahaja. Tiada maklumat tentangnya dihantar kepada sesiapa.',
  },
  prepare: {
    journey: 'Perjalanan anda',
    airports: 'Lapangan terbang anda',
  },
  works: {
    journey: 'Penerbangan, tempat dan nota letak kereta yang anda simpan: semuanya disimpan pada peranti ini.',
    pages: 'Panduan yang telah anda buka: halaman lapangan terbang, cara ke sana, tempat letak kereta, panduan dan bantuan.',
    settings: 'Tetapan paparan anda: tema, saiz teks, kontras dan gerakan.',
  },
  needs: {
    flights: 'Waktu penerbangan dan perubahan pintu. Papan penerbangan dalam prototaip ini memaparkan data demonstrasi.',
    search: 'Carian dan Tanya Kami.',
    newPages: 'Halaman yang belum pernah anda buka.',
  },
  indicator: {
    offline: 'Anda di luar talian: memaparkan maklumat yang disimpan',
    unreachable: 'Masalah sambungan: memaparkan maklumat yang disimpan',
    backOnline: 'Kembali dalam talian',
    details: 'Apa yang disimpan',
  },
  update: {
    label: 'Kemas kini laman',
    title: 'Versi baharu sudah sedia',
    body: 'Muat semula untuk mendapatkan panduan terkini. Halaman dan perjalanan yang anda simpan kekal pada peranti ini.',
    reload: 'Muat semula',
    later: 'Kemudian',
  },
  manifest: {
    shortName: 'Airports',
    description: 'Penerbangan, panduan lapangan terbang, cara ke sana dan bantuan untuk lapangan terbang di Malaysia, dalam Bahasa Malaysia dan bahasa Inggeris. Prototaip konsep bebas, bukan aplikasi rasmi Malaysia Airports.',
    flights: 'Penerbangan',
    journey: 'Perjalanan saya',
    offline: 'Halaman disimpan',
  },
  notFound: {
    metaTitle: 'Halaman tidak ditemui',
    lead: 'Alamat itu mungkin tersalah taip, atau halaman itu telah berpindah semasa laman ini dibina semula. Banyak pautan lama Malaysia Airports kini terus ke halaman baharunya.',
    searchLabel: 'Cari dalam laman ini',
    searchPlaceholder: 'Parkir, surau, penerbangan',
    searchButton: 'Cari',
    home: 'Pergi ke laman utama',
    airports: 'Pilih lapangan terbang',
    help: 'Pusat bantuan',
  },
  part: {
    waiting: 'Bahagian ini belum dimuatkan kerana sambungan terputus. Ia akan dimuatkan sendiri apabila sambungan pulih.',
    failed: 'Bahagian halaman ini tidak dapat dipaparkan. Bahagian lain halaman ini masih berfungsi.',
    retry: 'Cuba lagi',
  },
};
