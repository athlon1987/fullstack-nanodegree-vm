/**
 * Interface copy for: the photo credits page (`/[lang]/credits`).
 * Owned by the photography work of the visual redesign; round 14 (Stream B) adds the logo credits.
 *
 * Read in Server Components as `t('creditsPages.<key>')` (getT(lang)). The page has no Client
 * Component that reads it, so the namespace is in `SCOPED_NAMESPACES` and never rides along in
 * the root dictionary. `creditsPagesMs` must have exactly the same keys as `creditsPagesEn`
 * (TypeScript enforces it). Plurals are { one, other } objects read with `t.count`.
 * Facts about each photograph (author, licence, source, alt text) live in `src/content/images.ts`.
 * The Malay copy is a draft pending review by a native-speaking editor.
 */
export const creditsPagesEn = {
  title: 'Photo credits',
  metaDescription: 'Who took the photographs on this site, the licence each one is used under, and where to find the original.',
  lead: 'The photographs on this concept site come from Wikimedia Commons and are used under free licences. Each one is listed here with its photographer, licence and source.',
  notOfficial: 'These are not Malaysia Airports’ own photographs, and their photographers have no link with this prototype. A production site would use photography licensed by Malaysia Airports.',
  count: { one: '{count} photograph', other: '{count} photographs' },
  empty: 'This site does not show any photographs yet. When it does, each one will be listed here with its photographer, licence and source.',
  author: 'Photographer',
  licence: 'Licence',
  source: 'Original on Wikimedia Commons',
  changes: 'Changes',
  modified: {
    resized: 'Resized, colour-graded and compressed',
    cropped: 'Cropped, resized, colour-graded and compressed',
  },
  groups: {
    klia: 'KLIA Terminal 1',
    klia2: 'KLIA Terminal 2',
    aircraft: 'Aircraft and airside',
    rail: 'KLIA Ekspres',
    penang: 'Penang',
    sabah: 'Kota Kinabalu and Sabah',
    langkawi: 'Langkawi',
    kuching: 'Kuching and Sarawak',
    kualaLumpur: 'Kuala Lumpur',
    peninsula: 'Peninsular Malaysia',
    food: 'Malaysian food',
    travel: 'Travel',
  },
  reuse: {
    heading: 'Using these photographs',
    body: 'You may reuse any of them under the licence shown, which allows commercial use. Credit the photographer as listed, link to the licence, and say if you changed the image. Under a ShareAlike licence, share your version under the same licence.',
    changesBody: 'The versions on this site are resized to at most 2,560 pixels on the long edge, given one light colour grade so the set looks consistent (a little warmth, softer highlights, even contrast), compressed and stripped of camera data; where a photo is cropped, the list says so. The originals are on Wikimedia Commons.',
    replace: 'Malaysia Airports can replace these with its own photography without changing any page: every photograph and its credit is defined in one place.',
  },
  // Round 10: the Malaysia Airports logo (client request 3) and the map's coastlines (request 1).
  sources: {
    brandHeading: 'The Malaysia Airports name and logo',
    brandBody: 'The Malaysia Airports name and logo are trademarks of Malaysia Airports Holdings Berhad. This concept prototype uses them only to illustrate the idea, and is not an official Malaysia Airports website.',
    brandFile: 'The logo on this site is a vector trace of the official file, in its own colours:',
    brandFileLink: 'Logo.png on malaysiaairports.com.my',
    mapHeading: 'Map data',
    mapBody: 'The coastlines on the airports map and on the image shown when a page is shared come from Natural Earth (1:10m countries and minor islands), which is in the public domain. Airport positions are rounded from the airport list.',
    mapLink: 'Natural Earth terms of use',
  },
  // Round 11 (client request 2): the clips behind the key pages' heroes (src/content/videos.ts).
  videos: {
    heading: 'Video',
    lead: 'Some page headings show a short, silent clip from Wikimedia Commons instead of a still photograph. Each is listed here with its author, licence and source.',
    count: { one: '{count} clip', other: '{count} clips' },
    author: 'Filmed by',
    licence: 'Licence',
    used: 'Part used',
    usedValue: '{start} to {end} of the original, looped',
    // Polish 0 (critique 11-0, issue 2): the Langkawi clips play forward and back.
    usedValueBoomerang: '{start} to {end} of the original, played forward and back',
    changes: 'Changes',
    modified: {
      trimmed: 'Trimmed, colour-graded and re-encoded',
      cropped: 'Trimmed, cropped, colour-graded and re-encoded',
    },
    source: 'Original on Wikimedia Commons',
    // Round 13: the home's clip ("KLIA and rimba") fades into a library photograph and back.
    still: 'Photograph in the loop',
    stillValue: '{author}, {licence}: fades in after the landing and out again (also listed with the photographs)',
    changesBody: 'Each clip is a few seconds of the original, looped without a jump: the Langkawi clips play forward and then back, easing to a stop at each turn, and the KLIA clip has its end blended into its start. The home’s clip, “KLIA and rimba”, is the KLIA clip followed by a slow cross-fade into a photograph of the rainforest canopy, which drifts gently before fading back into the landing. Each is given the photographs’ colour grade and re-encoded without sound at two sizes (three for the KLIA clip, whose whole frame also fills the Flights page’s phone band). Its still frame, shown before it plays and whenever motion is reduced, is its first frame.',
  },
  // Round 14 (spec 8.3): airline and shop logos from Wikimedia Commons (src/content/logos.ts).
  // `line` is one mark's credit; {link} is the Commons file page (linked as `linkText`).
  logos: {
    heading: 'Airline and shop logos',
    intro: 'Airline and shop logos are trademarks of their owners. They are shown only to identify each airline or outlet, and do not suggest endorsement by, or any link with, the owners or Malaysia Airports. The files come from Wikimedia Commons, where they are marked public domain in the United States because they are too simple to be protected by copyright there (Commons tags PD-textlogo or PD-shape); they may be protected in other countries. They remain trademarks of their owners. We trimmed and resized them, and shop logos are shown in one ink colour.',
    count: { one: '{count} logo', other: '{count} logos' },
    airlines: 'Airlines',
    brands: 'Shops and restaurants',
    line: '{brand}: trademark of {owner}. File:{title}, Wikimedia Commons ({link}). Public domain in the United States ({tag}). Retrieved {date}. {changes}.',
    linkText: 'file page',
    changes: {
      resized: 'Trimmed and resized',
      oneInk: 'Trimmed and resized, shown in one ink',
      // Round 14 polish F1: the file is Commons' own PNG render (`svg`) or smaller copy (`png`) of the original.
      rendered: { svg: 'Rendered to PNG by Wikimedia Commons', png: 'Reduced in size by Wikimedia Commons' },
    },
    typeface: 'Typeface: Inter, © The Inter Project Authors, SIL Open Font License 1.1. Apple devices show their own system font, San Francisco, which this site does not supply.',
    typefaceHeading: 'Typeface',
    typefaceLicence: 'SIL Open Font License 1.1',
  },
  // Round 15 (spec 3.32, HO-8, step C5): every group closed behind its heading and count, an anchor per
  // asset, and a closed group for each page that shows more than two credited assets.
  r15: {
    lead: 'Not Malaysia Airports’ own photographs: each comes from Wikimedia Commons under a free licence.',
    portraits: { one: '{count} portrait', other: '{count} portraits' },
    pagesTitle: 'Credits by page',
    sections: {
      klia: 'KLIA, aircraft and the KLIA Ekspres',
      peninsula: 'Kuala Lumpur and Peninsular Malaysia',
      food: 'Malaysian food and travel',
    },
    pageCount: { one: '{count} credit', other: '{count} credits' },
    entry: '{author}, {licence}',
  },
};

export const creditsPagesMs: typeof creditsPagesEn = {
  title: 'Kredit foto',
  metaDescription: 'Siapa yang mengambil gambar di laman ini, lesen bagi setiap gambar, dan tempat untuk melihat gambar asal.',
  lead: 'Gambar di laman konsep ini diambil dari Wikimedia Commons dan digunakan di bawah lesen bebas. Setiap gambar disenaraikan di sini bersama jurugambar, lesen dan sumbernya.',
  notOfficial: 'Gambar ini bukan milik Malaysia Airports, dan jurugambarnya tiada kaitan dengan prototaip ini. Laman sebenar akan menggunakan gambar yang dilesenkan oleh Malaysia Airports.',
  count: { one: '{count} gambar', other: '{count} gambar' },
  empty: 'Laman ini belum memaparkan sebarang gambar. Apabila ada, setiap gambar akan disenaraikan di sini bersama jurugambar, lesen dan sumbernya.',
  author: 'Jurugambar',
  licence: 'Lesen',
  source: 'Gambar asal di Wikimedia Commons',
  changes: 'Perubahan',
  modified: {
    resized: 'Saiz diubah, warna dilaraskan dan dimampatkan',
    cropped: 'Dipangkas, saiz diubah, warna dilaraskan dan dimampatkan',
  },
  groups: {
    klia: 'KLIA Terminal 1',
    klia2: 'KLIA Terminal 2',
    aircraft: 'Pesawat dan kawasan apron',
    rail: 'KLIA Ekspres',
    penang: 'Pulau Pinang',
    sabah: 'Kota Kinabalu dan Sabah',
    langkawi: 'Langkawi',
    kuching: 'Kuching dan Sarawak',
    kualaLumpur: 'Kuala Lumpur',
    peninsula: 'Semenanjung Malaysia',
    food: 'Makanan Malaysia',
    travel: 'Perjalanan',
  },
  reuse: {
    heading: 'Menggunakan gambar ini',
    body: 'Anda boleh menggunakan semula mana-mana gambar ini di bawah lesen yang ditunjukkan, termasuk untuk tujuan komersial. Nyatakan nama jurugambar seperti yang disenaraikan, pautkan kepada lesen, dan nyatakan jika anda mengubah gambar itu. Bagi lesen ShareAlike, kongsi versi anda di bawah lesen yang sama.',
    changesBody: 'Versi di laman ini diubah saiznya kepada paling banyak 2,560 piksel pada sisi panjang, diberi satu pelarasan warna yang ringan supaya set ini kelihatan seragam (sedikit kehangatan, bahagian terang yang lebih lembut, kontras yang sekata), dimampatkan dan dibuang data kameranya; jika gambar dipangkas, senarai ini menyatakannya. Gambar asal ada di Wikimedia Commons.',
    replace: 'Malaysia Airports boleh menggantikan gambar ini dengan gambarnya sendiri tanpa mengubah mana-mana halaman: setiap gambar dan kreditnya ditetapkan di satu tempat.',
  },
  // Pusingan 10: logo Malaysia Airports (permintaan pelanggan 3) dan garis pantai peta (permintaan 1).
  sources: {
    brandHeading: 'Nama dan logo Malaysia Airports',
    brandBody: 'Nama dan logo Malaysia Airports ialah tanda dagangan Malaysia Airports Holdings Berhad. Prototaip konsep ini, yang bukan laman web rasmi Malaysia Airports, menggunakannya hanya untuk menggambarkan idea.',
    brandFile: 'Logo di laman ini dikesan semula sebagai vektor daripada fail rasmi, dalam warnanya sendiri:',
    brandFileLink: 'Logo.png di malaysiaairports.com.my',
    mapHeading: 'Data peta',
    mapBody: 'Garis pantai pada peta lapangan terbang dan pada imej yang dipaparkan apabila halaman dikongsi diambil daripada Natural Earth (negara dan pulau kecil 1:10m), yang berada dalam domain awam. Kedudukan lapangan terbang dibundarkan daripada senarai lapangan terbang.',
    mapLink: 'Syarat penggunaan Natural Earth',
  },
  // Pusingan 11 (permintaan pelanggan 2): klip di bahagian atas halaman utama.
  videos: {
    heading: 'Video',
    lead: 'Sesetengah bahagian atas halaman memaparkan klip pendek tanpa bunyi dari Wikimedia Commons dan bukannya gambar pegun. Setiap klip disenaraikan di sini bersama perakam, lesen dan sumbernya.',
    count: { one: '{count} klip', other: '{count} klip' },
    author: 'Dirakam oleh',
    licence: 'Lesen',
    used: 'Bahagian digunakan',
    usedValue: '{start} hingga {end} daripada video asal, diulang',
    usedValueBoomerang: '{start} hingga {end} daripada video asal, dimainkan ke hadapan dan ke belakang',
    changes: 'Perubahan',
    modified: {
      trimmed: 'Dipendekkan, warna dilaraskan dan dikodkan semula',
      cropped: 'Dipendekkan, dipangkas, warna dilaraskan dan dikodkan semula',
    },
    source: 'Video asal di Wikimedia Commons',
    still: 'Gambar dalam gelung',
    stillValue: '{author}, {licence}: muncul perlahan-lahan selepas pendaratan, kemudian pudar semula (turut disenaraikan bersama gambar)',
    changesBody: 'Setiap klip ialah beberapa saat daripada video asal yang berulang tanpa lompatan: klip Langkawi dimainkan ke hadapan kemudian ke belakang, perlahan hingga berhenti pada setiap pusingan, dan penghujung klip KLIA dicampurkan ke permulaannya. Klip laman utama, “KLIA dan rimba”, ialah klip KLIA yang beralih perlahan-lahan ke gambar kanopi hutan hujan, yang bergerak sedikit demi sedikit sebelum beralih semula ke pendaratan. Setiap klip diberi pelarasan warna yang sama seperti gambar dan dikodkan semula tanpa bunyi dalam dua saiz (tiga bagi klip KLIA, yang bingkai penuhnya turut mengisi jalur gambar halaman Penerbangan pada telefon). Bingkai pegunnya, yang dipaparkan sebelum klip dimainkan dan apabila gerakan dikurangkan, ialah bingkai pertamanya.',
  },
  // Pusingan 14 (spesifikasi 8.3): logo syarikat penerbangan dan kedai dari Wikimedia Commons.
  logos: {
    heading: 'Logo syarikat penerbangan dan kedai',
    intro: 'Logo syarikat penerbangan dan kedai ialah tanda dagangan pemiliknya. Logo ini dipaparkan hanya untuk mengenal pasti setiap syarikat penerbangan atau premis, dan tidak membayangkan sokongan daripada, atau sebarang kaitan dengan, pemiliknya atau Malaysia Airports. Fail-fail ini diperoleh daripada Wikimedia Commons, yang menandakannya sebagai domain awam di Amerika Syarikat kerana reka bentuknya terlalu ringkas untuk dilindungi hak cipta di sana (tag Commons PD-textlogo atau PD-shape); logo ini mungkin dilindungi di negara lain. Logo ini kekal sebagai tanda dagangan pemiliknya. Kami memangkas dan mengubah saiznya, dan logo kedai dipaparkan dalam satu warna dakwat.',
    count: { one: '{count} logo', other: '{count} logo' },
    airlines: 'Syarikat penerbangan',
    brands: 'Kedai dan restoran',
    line: '{brand}: tanda dagangan {owner}. File:{title}, Wikimedia Commons ({link}). Domain awam di Amerika Syarikat ({tag}). Diambil pada {date}. {changes}.',
    linkText: 'halaman fail',
    changes: {
      resized: 'Dipangkas dan diubah saiz',
      oneInk: 'Dipangkas dan diubah saiz, dipaparkan dalam satu warna dakwat',
      rendered: { svg: 'Dijana sebagai PNG oleh Wikimedia Commons', png: 'Dikecilkan oleh Wikimedia Commons' },
    },
    typeface: 'Fon: Inter, © The Inter Project Authors, Lesen Fon Terbuka SIL 1.1. Peranti Apple memaparkan fon sistemnya sendiri, San Francisco, yang tidak dibekalkan oleh laman ini.',
    typefaceHeading: 'Fon',
    typefaceLicence: 'Lesen Fon Terbuka SIL 1.1',
  },
  r15: {
    lead: 'Bukan gambar milik Malaysia Airports: setiap satu dari Wikimedia Commons di bawah lesen bebas.',
    portraits: { one: '{count} potret', other: '{count} potret' },
    pagesTitle: 'Kredit mengikut halaman',
    sections: {
      klia: 'KLIA, pesawat dan KLIA Ekspres',
      peninsula: 'Kuala Lumpur dan Semenanjung Malaysia',
      food: 'Makanan Malaysia dan perjalanan',
    },
    pageCount: { one: '{count} kredit', other: '{count} kredit' },
    entry: '{author}, {licence}',
  },
};
