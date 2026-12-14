import type { Lang } from '@/content/types';

/**
 * Direction v2 copy for the living style guide (redesign round 1). It lives beside the style
 * guide rather than in the shared dictionaries, which other teams are editing in parallel; the
 * older `designSystem.*` keys still supply the section names and table headings that did not
 * change. Server-only data: passed to Client Components as plain strings where needed.
 */
const en = {
  eyebrow: 'Design system · Direction v2',
  title: 'Premium, clean, and made for the journey',
  lead: 'Midnight navy with a touch of gold, real photography, big confident type and app-like controls. Every token and component behind the pages, with its contrast measured in each theme.',
  heroNote: 'Synthetic sample image. The photography library supplies the real pictures.',
  stats: { pairs: 'Colour pairs measured', themes: 'Themes and scopes', lowest: 'Lowest text contrast' },
  sections: {
    media: 'Photography, glass and media',
    flight: 'Flight status',
    directory: 'Shops directory',
    navigation: 'Navigation',
  },
  intro: {
    colour: 'Midnight navy is the base, gold is used sparingly, surfaces are white and cool grey, and the status colours are tuned for flights. Each swatch shows its light and dark value.',
    contrast: 'Every text and boundary pair, measured in each theme, including text over glass and scrims composited on a pure white and a pure black photograph. Text needs 4.5:1, boundaries and focus 3:1.',
    type: 'One family, as on an Apple product page: San Francisco on Apple devices, self-hosted Inter everywhere else. Semibold headings with tight tracking, a calm 17 px body, and tabular figures for times, gates and codes.',
    layout: 'Generous space, soft corners from 12 to 28 px, layered shadows, and smooth, short motion that switches off with reduced motion.',
    media:
      'Full-bleed photography behind scrims, frosted glass panels and rounded media. Words over a photograph always sit on a scrim or a glass panel, so they meet 4.5:1 even over a white picture.',
    flight: 'Seven tones tuned for flight status, as soft and solid pills, readable on light, dark and the board. Words and an icon or dot always carry the meaning, never colour alone.',
    directory: 'Shops and restaurants as a store directory: equal logo tiles in A to Z groups, a sticky A to Z bar and quick filters. A brand mark in one ink, or the name in type where there is no usable mark.',
    navigation:
      'One system on every page, drawn from one site tree: four menus that name every destination of their category, a sticky local nav with Sections on airport and corporate pages, equal tiles that show a level’s whole set before any content, and a footer that is the complete directory.',
  },
  groups: {
    surfaces: 'Surfaces and fills',
    brand: 'Midnight and brand',
    accents: 'Gold, leaf and focus',
    flightTones: 'Flight status tones',
    glass: 'Glass over a photograph',
    media: 'Text over a photograph',
    flight: 'Flight status',
    scrims: 'Scrims: the worst case',
    hero: 'Hero media',
    mediaCards: 'Media cards',
    cardMedia: 'Card with an image slot',
    glassPanels: 'Glass panels',
    pills: 'Status pills',
    mapping: 'From the flight model',
    radii: 'Radius',
    elevation: 'Elevation',
    motion: 'Motion',
    reveal: 'Scroll reveal',
    quote: 'Pull quote',
    plates: 'Airline plates',
    tiles: 'Directory plates',
    equalBoxes: 'Equal boxes',
    ornaments: 'Labels without ornaments',
    menus: 'Menus: every destination at a glance',
    localNav: 'Local nav',
    sectionsPanel: 'Sections panel',
    equalTiles: 'Equal tiles',
    footer: 'Footer: the complete directory',
  },
  notes: {
    menus: 'Disclosure buttons, not ARIA menus. Each panel names every item of its category in at most three columns, the first in large type; items never disappear, so a panel keeps its shape for any chosen airport.',
    localNav: 'One 48 px bar (52 px on desktop) on every airport page: the place’s name to its hub, Sections, and on desktop a Flights pill. The header scrolls away above it and returns on the way up.',
    sectionsPanel: 'Every section the airport offers, in the one display order, then Meeting someone where that page exists and Change airport. The same list as the hub’s grid, on every page of the airport.',
    equalTiles: 'An icon and a name, nothing else: 88 px on phones in a 3 by 3 grid, one row on desktop. Every tile of a grid is the same size; a long Malay word breaks at its soft hyphen.',
    footer: 'Six columns that name every page type and the index that lists the rest. On phones each column is a heading that opens on tap; the one legal paragraph is its only small print.',
    gold: 'Gold is an accent, never a status or a label: the one premium action of a view, a badge or chip, a code pill. Never a dash, diamond, bar or rule beside a label.',
    focus: 'The focus ring is orchid, never a brand or status colour; over media it turns light orchid.',
    scrims: 'The text zone of each scrim holds 78 % midnight, so white text meets 4.5:1 over a pure white picture. Beyond it the photograph breathes.',
    worstCase: 'Synthetic test image: a white, high-key field, the hardest case for light text.',
    glass: 'Glass is decoration over a strong fill: 84 % surface (theme) or 72 % midnight (dark). It turns solid with reduce transparency, without backdrop-filter, and in high contrast.',
    pills: 'Soft for lists and boards; solid for the one status that matters most on a view (final call).',
    mapping: 'Each status of the flight model and the pill it becomes. On the board the status is a dot and the word in the tone (spec 5.4).',
    motion: 'Lifts and image zooms use the motion-ok variant: off with the system setting and with the site’s own reduced-motion setting.',
    reveal: 'Content wholly below the fold fades in and rises as it scrolls into view, once. Text over photographs only rises.',
    display: 'One family for everything: San Francisco on Apple devices (their own system font), Inter everywhere else. Display sizes are semibold 600 with tight tracking: 44 to 80 px for a hero, 40 to 64 px for a page title.',
    quote: 'A pull quote is set in the same family at its section’s heading size and weight. There is no serif and no italic.',
    mono: 'Times, gates, codes and amounts use the same family with tabular figures, so columns line up.',
    sample: 'Sample',
    board: 'One row per flight: one 64 px line where the board is 58rem or wider, three 92 px lines below. The whole day scrolls in pages of 30 under sticky hour dividers, each with the Demo label; a refresh never adds, drops or moves a row (an updates pill holds the changes).',
    plates: 'A white plate of one size in every row: the airline’s own logo in full colour where Wikimedia Commons has a usable file, otherwise its short name in the site font. Credited on the credits page.',
    tiles: 'Each tile is a 3:2 plate and three reserved lines under it: the category, the terminal and side of security, and the status, so every tile in a grid is the same size. The plate carries the identity: the brand mark in one ink (colour on hover), a solid mark in colour, or the name set as a wordmark, one size for every name. A curated outlet opens its page, a listing place the floor plan.',
    equalBoxes: 'Every box of a grid is the same size: each slot reserves its lines (slot-2: two lines), rows grow together (grid-uniform), and only listing names may clamp. The middle card has the longest title; the others keep its height.',
    ornaments: 'A label or heading stands alone, separated by space: no gold dash before an eyebrow, no diamond, no gold bar on a box’s edge, no gold hairline. An eyebrow is 14 px, sentence case, ink-2, 8 px above its heading.',
  },
  samples: {
    heroTitle: 'Every journey, beautifully connected',
    heroLead: 'Live flights, your airport and every step from the kerb to the gate.',
    heroAction: 'Track a flight',
    heroSecondary: 'Explore airports',
    cardEyebrow: 'KLIA Terminal 1',
    cardTitle: 'A rainforest inside the terminal',
    cardBody: 'A calm walk among the trees before you board.',
    card2Eyebrow: 'Guide',
    card2Title: 'Your first time at KLIA',
    card3Eyebrow: 'Shop and dine',
    card3Title: 'Local flavours, airside',
    glassTitle: 'Next departure',
    glassBody: 'Boarding from gate C12 at 14:05.',
    scrimText: 'White text over a white photograph',
    bottom: 'Bottom scrim',
    left: 'Content scrim, beside the words',
    glassAuto: 'Theme glass',
    glassDark: 'Midnight glass',
    sizes: 'sm 24 · md 32 · lg 40',
    equal: [
      { title: 'A short title', body: 'A body of one line.' },
      { title: 'A much longer title, which runs to two lines', body: 'A body of one line.' },
      { title: 'A medium title', body: 'A body that runs on to a second line at most widths.' },
    ],
    eyebrow: 'Eyebrow',
    heading: 'A section heading',
    boardLink: 'See the KLIA board',
    reveal: [
      { title: 'Fade and rise', body: 'Opacity 0 to 1 and 24 px up, 700 ms, ease-out.' },
      { title: 'In turn', body: 'Children 60 ms apart; the sixth and later move together.' },
      { title: 'Once, below the fold only', body: 'Anything in view at load, keyboard focus, printing and reduced motion show it at once.' },
    ],
  },
};

type Copy = typeof en;

const ms: Copy = {
  eyebrow: 'Sistem reka bentuk · Hala tuju v2',
  title: 'Premium, kemas, dan dibina untuk perjalanan',
  lead: 'Biru tengah malam dengan sentuhan emas, fotografi sebenar, huruf besar yang yakin dan kawalan seperti aplikasi. Setiap token dan komponen di sebalik halaman, dengan kontras yang diukur dalam setiap tema.',
  heroNote: 'Imej contoh sintetik. Pustaka fotografi membekalkan gambar sebenar.',
  stats: { pairs: 'Pasangan warna diukur', themes: 'Tema dan skop', lowest: 'Kontras teks terendah' },
  sections: {
    media: 'Fotografi, kaca dan media',
    flight: 'Status penerbangan',
    // Draft (round 14).
    directory: 'Direktori kedai',
    // Draft (round 15).
    navigation: 'Navigasi',
  },
  intro: {
    colour: 'Biru tengah malam ialah asasnya, emas digunakan dengan berhemat, permukaan putih dan kelabu sejuk, dan warna status ditala untuk penerbangan. Setiap sampel menunjukkan nilai cerah dan gelapnya.',
    contrast: 'Setiap pasangan teks dan sempadan, diukur dalam setiap tema, termasuk teks di atas kaca dan lapisan gelap yang digabungkan pada gambar putih dan gambar hitam. Teks memerlukan 4.5:1, sempadan dan fokus 3:1.',
    type: 'Satu keluarga fon, seperti halaman produk Apple: San Francisco pada peranti Apple, Inter yang dihoskan sendiri di tempat lain. Tajuk separa tebal dengan jarak huruf rapat, teks 17 px yang tenang, dan angka jadual untuk masa, pintu dan kod.',
    layout: 'Ruang yang lapang, bucu lembut dari 12 hingga 28 px, bayang berlapis, dan gerakan yang licin dan pendek yang dimatikan apabila gerakan dikurangkan.',
    media:
      'Fotografi penuh di sebalik lapisan gelap, panel kaca beku dan media berbucu bulat. Perkataan di atas gambar sentiasa berada pada lapisan gelap atau panel kaca, jadi ia mencapai 4.5:1 walaupun di atas gambar putih.',
    flight: 'Tujuh ton yang ditala untuk status penerbangan, sebagai pil lembut dan padu, mudah dibaca pada latar cerah, gelap dan papan. Perkataan dan ikon atau titik sentiasa membawa maksudnya, bukan warna sahaja.',
    // Draft (round 14).
    directory: 'Kedai dan restoran sebagai direktori: jubin logo yang sama saiz dalam kumpulan A hingga Z, bar A hingga Z yang melekat dan penapis pantas. Tanda jenama dalam satu warna dakwat, atau nama dalam huruf jika tiada tanda yang boleh digunakan.',
    // Draft (round 15).
    navigation:
      'Satu sistem pada setiap halaman, daripada satu pokok laman: empat menu yang menamakan setiap destinasi kategorinya, navigasi tempatan yang melekat dengan Bahagian pada halaman lapangan terbang dan korporat, jubin sama saiz yang menunjukkan set penuh sesuatu peringkat sebelum kandungan, dan pengaki yang menjadi direktori lengkap.',
  },
  groups: {
    surfaces: 'Permukaan dan isian',
    brand: 'Tengah malam dan jenama',
    accents: 'Emas, daun dan fokus',
    flightTones: 'Ton status penerbangan',
    glass: 'Kaca di atas gambar',
    media: 'Teks di atas gambar',
    flight: 'Status penerbangan',
    scrims: 'Lapisan gelap: kes paling sukar',
    hero: 'Media utama',
    mediaCards: 'Kad media',
    cardMedia: 'Kad dengan slot imej',
    glassPanels: 'Panel kaca',
    pills: 'Pil status',
    mapping: 'Daripada model penerbangan',
    radii: 'Jejari',
    elevation: 'Ketinggian',
    motion: 'Gerakan',
    // Round 14: draft Malay pending a native editor, like the rest of this file's Malay (src/lib/i18n/ms.ts).
    reveal: 'Muncul semasa menatal',
    // Draft (round 14).
    quote: 'Petikan utama',
    // Draft (round 14, integration).
    plates: 'Plat syarikat penerbangan',
    tiles: 'Plat direktori',
    equalBoxes: 'Kotak yang sama saiz',
    ornaments: 'Label tanpa hiasan',
    // Draft (round 15).
    menus: 'Menu: setiap destinasi sepintas lalu',
    localNav: 'Navigasi tempatan',
    sectionsPanel: 'Panel Bahagian',
    equalTiles: 'Jubin sama saiz',
    footer: 'Pengaki: direktori lengkap',
  },
  notes: {
    // Draft (round 15).
    menus: 'Butang pendedahan, bukan menu ARIA. Setiap panel menamakan setiap item kategorinya dalam paling banyak tiga lajur, yang pertama dalam huruf besar; item tidak pernah hilang, jadi panel kekal bentuknya bagi mana-mana lapangan terbang yang dipilih.',
    localNav: 'Satu bar 48 px (52 px pada desktop) pada setiap halaman lapangan terbang: nama tempat ke halaman utamanya, Bahagian, dan pada desktop pil Penerbangan. Pengepala menggulung hilang di atasnya dan kembali apabila menatal ke atas.',
    sectionsPanel: 'Setiap bahagian yang ditawarkan lapangan terbang, dalam satu susunan paparan, kemudian Menjemput seseorang jika halaman itu ada dan Tukar lapangan terbang. Senarai yang sama dengan grid halaman utamanya, pada setiap halaman lapangan terbang itu.',
    equalTiles: 'Ikon dan nama, tiada yang lain: 88 px pada telefon dalam grid 3 kali 3, satu baris pada desktop. Setiap jubin dalam grid sama saiz; perkataan Melayu yang panjang dipecahkan pada tanda sempang lembutnya.',
    footer: 'Enam lajur yang menamakan setiap jenis halaman dan indeks yang menyenaraikan selebihnya. Pada telefon setiap lajur ialah tajuk yang dibuka apabila diketik; satu perenggan undang-undang ialah satu-satunya cetakan kecilnya.',
    // Draft (round 14).
    gold: 'Emas ialah aksen, bukan status atau label: satu tindakan premium bagi setiap paparan, lencana atau cip, pil kod. Tidak sekali-kali sengkang, berlian, bar atau garis di sebelah label.',
    focus: 'Gelang fokus berwarna orkid, bukan warna jenama atau status; di atas media ia menjadi orkid cerah.',
    scrims: 'Zon teks setiap lapisan gelap memegang 78 % biru tengah malam, jadi teks putih mencapai 4.5:1 di atas gambar putih sepenuhnya. Di luarnya gambar kekal jelas.',
    worstCase: 'Imej ujian sintetik: medan putih yang terang, kes paling sukar untuk teks cerah.',
    glass: 'Kaca ialah hiasan di atas isian yang kuat: 84 % permukaan (tema) atau 72 % tengah malam (gelap). Ia menjadi padu apabila ketelusan dikurangkan, tanpa backdrop-filter, dan dalam kontras tinggi.',
    pills: 'Lembut untuk senarai dan papan; padu untuk satu status yang paling penting pada sesuatu paparan (panggilan terakhir).',
    // Draft (round 14).
    mapping: 'Setiap status model penerbangan dan pil yang dipaparkan. Pada papan, status ialah titik dan perkataan dalam tonnya (spesifikasi 5.4).',
    motion: 'Angkatan dan zum imej menggunakan varian motion-ok: dimatikan oleh tetapan sistem dan oleh tetapan gerakan dikurangkan laman ini.',
    // Draft (round 14).
    reveal: 'Kandungan yang sepenuhnya di bawah lipatan muncul perlahan dan naik apabila ditatal ke dalam paparan, sekali sahaja. Teks di atas gambar hanya naik.',
    display: 'Satu keluarga fon untuk semua: San Francisco pada peranti Apple (fon sistemnya sendiri), Inter di tempat lain. Saiz paparan separa tebal 600 dengan jarak huruf yang rapat: 44 hingga 80 px untuk bahagian utama, 40 hingga 64 px untuk tajuk halaman.',
    // Draft (round 14).
    quote: 'Petikan utama menggunakan keluarga fon yang sama pada saiz dan ketebalan tajuk bahagiannya. Tiada serif dan tiada huruf condong.',
    mono: 'Masa, pintu, kod dan jumlah menggunakan keluarga fon yang sama dengan angka jadual, supaya lajur sejajar.',
    sample: 'Contoh',
    // Draft (round 14, integration).
    board: 'Satu baris bagi setiap penerbangan: satu baris 64 px apabila papan selebar 58rem atau lebih, tiga baris 92 px apabila lebih sempit. Sepanjang hari ditatal dalam halaman 30 baris di bawah pembahagi jam yang melekat, setiap satu dengan label Demo; muat semula tidak menambah, membuang atau mengalihkan baris (pil kemas kini memegang perubahan).',
    plates: 'Plat putih yang sama saiz dalam setiap baris: logo syarikat penerbangan dalam warna penuh jika Wikimedia Commons mempunyai fail yang boleh digunakan, atau nama pendeknya dalam fon laman. Dikreditkan pada halaman kredit.',
    tiles: 'Setiap jubin ialah plat 3:2 dan tiga baris yang dikhaskan di bawahnya: kategori, terminal dan bahagian pemeriksaan keselamatan, serta status, supaya setiap jubin dalam grid sama saiz. Plat membawa identiti: tanda jenama dalam satu warna dakwat (berwarna apabila dihalakan), tanda padu dalam warna, atau nama yang ditata sebagai tanda kata, satu saiz untuk setiap nama. Premis pilihan membuka halamannya, tempat dalam senarai membuka pelan lantai.',
    equalBoxes: 'Setiap kotak dalam grid sama saiz: setiap slot menempah barisnya (slot-2: dua baris), baris membesar bersama (grid-uniform), dan hanya nama senarai boleh dipotong. Kad tengah mempunyai tajuk paling panjang; yang lain mengikut tingginya.',
    ornaments: 'Label atau tajuk berdiri sendiri, dipisahkan oleh ruang: tiada sengkang emas sebelum label kecil, tiada berlian, tiada bar emas di tepi kotak, tiada garis halus emas. Label kecil 14 px, huruf ayat, ink-2, 8 px di atas tajuknya.',
  },
  samples: {
    heroTitle: 'Setiap perjalanan, terhubung dengan indah',
    heroLead: 'Penerbangan langsung, lapangan terbang anda dan setiap langkah dari tepi jalan ke pintu berlepas.',
    heroAction: 'Jejak penerbangan',
    heroSecondary: 'Teroka lapangan terbang',
    cardEyebrow: 'KLIA Terminal 1',
    cardTitle: 'Hutan hujan di dalam terminal',
    cardBody: 'Berjalan dengan tenang di antara pokok sebelum anda menaiki pesawat.',
    card2Eyebrow: 'Panduan',
    card2Title: 'Kali pertama anda di KLIA',
    card3Eyebrow: 'Beli-belah dan makan',
    card3Title: 'Rasa tempatan, di kawasan berlepas',
    glassTitle: 'Penerbangan seterusnya',
    glassBody: 'Menaiki pesawat dari pintu C12 pada 14:05.',
    scrimText: 'Teks putih di atas gambar putih',
    bottom: 'Lapisan gelap bawah',
    left: 'Lapisan gelap kandungan, di sebelah perkataan',
    glassAuto: 'Kaca tema',
    glassDark: 'Kaca tengah malam',
    sizes: 'sm 24 · md 32 · lg 40',
    // Draft (round 14, integration).
    equal: [
      { title: 'Tajuk pendek', body: 'Isi satu baris.' },
      { title: 'Tajuk yang jauh lebih panjang, sehingga dua baris', body: 'Isi satu baris.' },
      { title: 'Tajuk sederhana', body: 'Isi yang bersambung ke baris kedua pada kebanyakan lebar.' },
    ],
    eyebrow: 'Label kecil',
    heading: 'Tajuk bahagian',
    boardLink: 'Lihat papan KLIA',
    // Draft (round 14).
    reveal: [
      { title: 'Muncul dan naik', body: 'Kelegapan 0 ke 1 dan naik 24 px, 700 ms, ease-out.' },
      { title: 'Bergilir-gilir', body: 'Setiap anak berselang 60 ms; yang keenam dan seterusnya bergerak serentak.' },
      { title: 'Sekali, di bawah lipatan sahaja', body: 'Apa-apa yang sudah kelihatan semasa dimuatkan, fokus papan kekunci, cetakan dan gerakan dikurangkan memaparkannya serta-merta.' },
    ],
  },
};

export type DsCopy = Copy;

export function dsCopy(lang: Lang): DsCopy {
  return lang === 'ms' ? ms : en;
}
