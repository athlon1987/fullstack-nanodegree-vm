/**
 * Interface copy for: the coming-soon pages of airport sections (`/[lang]/[airport]/<section>`
 * where the section has no content yet) and the network pages of sections (`/[lang]/flights`,
 * `/transport`, `/parking`, `/shop-dine`, `/facilities`, `/map`, `/lounges`). Round 10, client
 * request 4: "make the pages ... put coming soon or something".
 *
 * Read in Server Components only, as `t('comingSoonPages.<key>')` (getT(lang)), so the namespace
 * is in `SCOPED_NAMESPACES` and never rides along in the root dictionary. The few words Client
 * Components need (the "Coming soon" mark in navigation) are in `shellExtras.comingSoon`.
 * `comingSoonPagesMs` must have exactly the same keys (TypeScript enforces it).
 *
 * Copy rules: these pages promise what a finished page will show; they state no fact about the
 * airport (no operator, fare, hour or schedule). What is published lives in the content layer.
 */
export const comingSoonPagesEn = {
  badge: 'Coming soon',
  metaTitle: '{title}: coming soon',
  metaDescription: '{title}: what this page will show when it is ready, and what you can already use for {airport}.',
  lead: 'This page is on its way. Here is what it will show when it is ready, and what you can already use for {airport}.',
  titles: {
    flights: 'Flights at {airport}',
    map: 'Terminal map of {airport}',
    facilities: 'Facilities at {airport}',
    transport: 'Transport at {airport}',
    parking: 'Parking at {airport}',
    shopDine: 'Shops and food at {airport}',
    lounges: 'Lounges at {airport}',
    transit: 'Transit at {airport}',
  },
  photoNote: 'Illustrative photograph: {alt}.',
  // Polish 0: a regional photograph (a cave, a beach, a town) on an airport's coming-soon page.
  photoNoteRegional: 'Illustrative photograph of the region, not of the airport: {alt}.',
  jumpReady: 'What is ready now',
  jumpCheck: 'Where to check today',
  overviewLead: 'Sections marked “Coming soon” open a page that explains what they will show, and where to check today.',
  plan: {
    kicker: 'In the finished page',
    title: 'What this page will show',
    lead: 'Every detail will come from a named, first-hand source, as on the pages that are ready today.',
    stolTitle: 'A STOLport',
  },
  points: {
    flights: {
      a: { title: 'Departures and arrivals', body: 'Every flight of the day with its time, airline, destination or origin, and status.' },
      b: { title: 'Check-in, gate and belt', body: 'The check-in row, gate and baggage belt, wherever the airport publishes them.' },
      c: { title: 'Search', body: 'Find a flight by its number, a city or an airline.' },
      d: { title: 'My journey', body: 'Save a flight and follow its changes in one place.' },
      stol: 'At a STOLport, this page will list the scheduled services that airlines publish for {airport}, with their status on the day. Until then, check times with your airline.',
    },
    map: {
      a: { title: 'Every level', body: 'A clear plan of each level of the terminal.' },
      b: { title: 'Check-in to gate', body: 'Check-in, security, gates and baggage claim, each placed from a verified source.' },
      c: { title: 'Step-free routes', body: 'Lifts, ramps and step-free ways between them.' },
      d: { title: 'Find a place', body: 'Search for a prayer room, a toilet or a café and see where it is.' },
      stol: 'At a STOLport the plan will be simple: check-in, the waiting area, toilets and the pick-up point, where they are verified.',
    },
    facilities: {
      a: { title: 'Prayer rooms and toilets', body: 'Prayer rooms, toilets and accessible toilets, and where each one is.' },
      b: { title: 'Families', body: 'Nursing rooms and baby-changing places.' },
      c: { title: 'Money and Wi-Fi', body: 'Wi-Fi, cash machines and money changers.' },
      d: { title: 'Help on the day', body: 'Information counters and medical help, with hours where they are verified.' },
      stol: 'A small rural airport may not have every service. The finished page will say which ones exist once they are verified.',
    },
    transport: {
      a: { title: 'Every way in and out', body: 'Bus, taxi, e-hailing, car rental and, where a line serves the airport, rail.' },
      b: { title: 'Where to board', body: 'The pick-up point for each option, from official sources.' },
      c: { title: 'Fares and journey times', body: 'What each option costs and how long it takes, from official sources.' },
      d: { title: 'Pick-up and drop-off', body: 'Where to meet arriving passengers and how long you can stop.' },
      stol: 'A small rural airport may have few ways to arrive. The finished page will list only the options that are verified.',
      // Round 11: in place of "a" (bus, taxi, e-hailing...) and the STOLport line, where the airport is
      // on an island or reached mainly by air and river. Kinds of connection only: no operator, time or fare.
      island: { title: 'To and from the island', body: 'Ferry and boat connections to the island, and the ways to and from the terminal on it, where they are verified.' },
      remote: { title: 'By air, river and road', body: 'How people reach {airport}: its flights, and the river and road connections where they are verified.' },
      stolIsland: 'A small island airport may have few ways to arrive. The finished page will show the ferry and boat connections to the island and the ways to the airport, once they are verified.',
    },
    parking: {
      a: { title: 'Car parks', body: 'Each car park and how far it is from the terminal.' },
      b: { title: 'Rates and a calculator', body: 'What a stay costs by the hour and by the day, with a calculator for your dates.' },
      c: { title: 'Paying and booking', body: 'How to pay, and whether you can book a space ahead.' },
      d: { title: 'Accessible bays and charging', body: 'Accessible bays, electric car charging and the rules for dropping off.' },
      stol: 'A small rural airport may not have a car park. The finished page will say what exists once it is verified.',
    },
    shopDine: {
      a: { title: 'Before and after security', body: 'Shops, restaurants and cafés on both sides of security.' },
      b: { title: 'Where and when', body: 'Where each one is and when it opens.' },
      c: { title: 'Paying', body: 'The ways to pay each one accepts.' },
      d: { title: 'Halal status', body: 'Halal status, shown only where it is certified.' },
      stol: 'A small rural airport may have little or no food on sale. The finished page will say what exists once it is verified.',
    },
    lounges: {
      a: { title: 'Lounges', body: 'Each lounge and where it is in the terminal.' },
      b: { title: 'Who can enter', body: 'Entry by airline, by card or by paying at the door.' },
      c: { title: 'Opening hours', body: 'When each lounge opens, where the hours are verified.' },
      d: { title: 'Places to rest', body: 'Quiet areas and any hotel inside the terminal.' },
      stol: 'A small rural airport may not have a lounge. The finished page will say so once it is verified.',
    },
    transit: {
      a: { title: 'Connection times', body: 'The minimum connection times that airlines publish.' },
      b: { title: 'Your bags', body: 'Whether your bags go through, or you collect them and check them in again.' },
      c: { title: 'Immigration and customs', body: 'What happens at each check on a transfer, where it applies.' },
      d: { title: 'Who to ask', body: 'Transfer desks, and who can help when a connection is tight.' },
      stol: 'At a STOLport, this page will show how to connect between the services that call at {airport}, where verified.',
    },
  },
  why: {
    title: 'Why it is not here yet',
    body: 'This prototype shows only what it can check against a first-hand source. It has not verified this information for {airport} yet, so it shows nothing rather than guess.',
    link: 'What this prototype has not verified',
    // Polish 0: the same, folded into one line under the hero.
    line: 'Not here yet: this prototype shows only what it has checked against a first-hand source, and it has not checked this for {airport}.',
  },
  // Polish 0 (critique round 10): two promises that fit a STOLport, in place of the four of a
  // larger airport. Promises only: what the page will hold once verified, never a fact.
  stolPoints: {
    flights: {
      a: { title: 'Scheduled services', body: 'The flights that airlines publish for {airport}, with the days they run.' },
      b: { title: 'Status on the day', body: 'Whether a flight is on time, delayed or cancelled, where the airline publishes it.' },
    },
    map: {
      a: { title: 'A simple plan', body: 'Check-in, the waiting area and the way out to the aircraft.' },
      b: { title: 'Toilets and pick-up', body: 'Where the toilets are, and where you are met or collected.' },
    },
    facilities: {
      a: { title: 'What the terminal has', body: 'Only the services that exist here, such as toilets or a prayer room, once they are verified.' },
      b: { title: 'Help on the day', body: 'Who to ask at the airport, where that is verified.' },
    },
    transport: {
      a: { title: 'Getting there', body: 'How people reach the airport, from verified sources.' },
      b: { title: 'Being met', body: 'Where to wait for a lift or a pick-up arranged in advance.' },
      // Round 11: in place of "a" at an island STOLport.
      island: { title: 'Getting to the island', body: 'Ferry and boat connections to the island, and the way to the airport on it, from verified sources.' },
    },
    parking: {
      a: { title: 'Somewhere to park', body: 'Whether there is space to leave a car, once it is verified.' },
      b: { title: 'Dropping off', body: 'Where to stop to drop off or collect a passenger.' },
    },
    shopDine: {
      a: { title: 'Food and drink', body: 'Whether anything is on sale at the airport or close by, once it is verified.' },
      b: { title: 'What to bring', body: 'A plain note when there is nothing to buy, so you can bring your own.' },
    },
    lounges: {
      a: { title: 'Where to wait', body: 'The waiting area and its seats, once they are verified.' },
      b: { title: 'Before boarding', body: 'When to be at the airport, as the airline advises.' },
    },
    transit: {
      a: { title: 'Connecting services', body: 'The services that call at {airport} and how they link up, where verified.' },
      b: { title: 'Your bags', body: 'Baggage limits on small aircraft, as the airlines publish them.' },
    },
  },
  ready: {
    title: 'Ready now for {airport}',
    lead: 'Pages that already have content for this airport.',
    overview: 'Airport overview',
    overviewBody: 'The airport at a glance: where it is, how to reach Malaysia Airports, and travel notices.',
    flightsBody: 'Departures and arrivals from the prototype’s demonstration data.',
    transitBody: 'The basics of changing flights, and what this prototype has published for the airport.',
    demo: 'Demonstration data',
  },
  elsewhere: {
    title: 'Where this page is ready',
    lead: 'The same page at other Malaysia Airports airports, nearest first.',
    open: 'Open',
  },
  check: {
    title: 'Where to check today',
    lead: 'Until this page is ready, these are the first-hand places to ask.',
    officialAirport: '{airport} on the official website',
    officialGroup: 'The official Malaysia Airports website',
    officialGroupNote: 'The group site, not a page for this airport.',
    ask: 'Ask a question',
    askBody: 'It answers from the content this prototype has verified, and says when it does not know.',
  },
  hub: {
    kicker: 'Across Malaysia Airports',
    pickerTitle: 'Choose your airport',
    pickerLead: 'We will take you straight there, or to its coming-soon page.',
    readyTitle: 'Ready now',
    readyLead: { one: 'One airport has this in full today.', other: '{count} airports have this in full today.' },
    readyAlso: 'Also ready',
    soonTitle: 'Coming soon',
    soonLead: { one: 'One airport is coming soon. Each link shows what its page will hold.', other: '{count} airports are coming soon. Each link shows what their pages will hold.' },
    // Polish 1 (critique round 10): the band's heading split into a short heading and a lead line.
    soonHeading: { one: 'One airport is coming soon', other: '{count} airports are coming soon' },
    soonSub: 'Each link shows what its page will hold.',
    mapHint: 'Point to one to find it on the map.',
    whyTitle: 'Why some airports are coming soon',
    whyBody: 'This concept prototype publishes only what it has checked against a first-hand source. Where it has not, the page says so and shows where to check, instead of guessing.',
    whyLink: 'How this prototype is sourced',
    // Polish 0: the network map that leads the hub, with the ready airports lit.
    mapTitle: 'Where it is ready',
    mapAlt: 'Malaysia Airports network map: the airports where this is ready are drawn in full, the others as dashed outlines.',
    mapKeyReady: 'Ready now',
    mapKeySoon: 'Coming soon (dashed outline)',
    demoNote: 'The flight boards show demonstration data, not real flights. Do not use them to plan travel.',
    regions: {
      peninsular: 'Peninsular Malaysia',
      borneo: 'Sabah, Sarawak and Labuan',
    },
    flights: {
      title: 'Flights',
      lead: 'Departures and arrivals, airport by airport. Choose an airport to open its board.',
      metaDescription: 'Departures and arrivals across Malaysia Airports: the airports with a flight board in this prototype, and the ones coming soon.',
    },
    facilities: {
      title: 'At the airport',
      lead: 'Facilities, terminal maps, lounges and connections, airport by airport.',
      metaDescription: 'Facilities, terminal maps, lounges and connections across Malaysia Airports: where they are ready in this prototype, and where they are coming soon.',
    },
    map: {
      title: 'Terminal maps',
      lead: 'Floor plans of each terminal: the shops, food and services Malaysia Airports publishes, level by level, with step-free routes.',
      metaDescription: 'Terminal maps across Malaysia Airports: where they are ready in this prototype, and where they are coming soon.',
    },
    lounges: {
      title: 'Lounges',
      lead: 'Lounges and places to rest before you fly, airport by airport.',
      metaDescription: 'Lounges across Malaysia Airports: where they are ready in this prototype, and where they are coming soon.',
    },
    shopDine: {
      title: 'Shops and food',
      lead: 'Shops, restaurants and cafés at the airport, airport by airport.',
      metaDescription: 'Shops and food across Malaysia Airports: where they are ready in this prototype, and where they are coming soon.',
    },
    transport: {
      title: 'Transport and parking',
      lead: 'Every way to and from the airport, and where to park, airport by airport.',
      metaDescription: 'Ground transport and parking across Malaysia Airports: where they are ready in this prototype, and where they are coming soon.',
    },
    parking: {
      title: 'Parking',
      lead: 'Car parks, rates and a cost calculator, airport by airport.',
      metaDescription: 'Parking across Malaysia Airports: where it is ready in this prototype, and where it is coming soon.',
    },
  },
};

export const comingSoonPagesMs: typeof comingSoonPagesEn = {
  badge: 'Akan datang',
  metaTitle: '{title}: akan datang',
  metaDescription: '{title}: apa yang akan dipaparkan di halaman ini apabila siap, dan apa yang sudah boleh anda gunakan untuk {airport}.',
  lead: 'Halaman ini sedang disediakan. Inilah yang akan dipaparkan apabila siap, dan apa yang sudah boleh anda gunakan untuk {airport}.',
  titles: {
    flights: 'Penerbangan di {airport}',
    map: 'Peta terminal {airport}',
    facilities: 'Kemudahan di {airport}',
    transport: 'Pengangkutan di {airport}',
    parking: 'Parkir di {airport}',
    shopDine: 'Kedai dan makanan di {airport}',
    lounges: 'Ruang menunggu (lounge) di {airport}',
    transit: 'Transit di {airport}',
  },
  photoNote: 'Gambar hiasan: {alt}.',
  photoNoteRegional: 'Gambar hiasan kawasan ini, bukan lapangan terbangnya: {alt}.',
  jumpReady: 'Apa yang sudah tersedia',
  jumpCheck: 'Tempat menyemak hari ini',
  overviewLead: 'Bahagian bertanda “Akan datang” membuka halaman yang menerangkan apa yang akan dipaparkan, dan tempat untuk menyemak hari ini.',
  plan: {
    kicker: 'Dalam halaman yang siap',
    title: 'Apa yang akan dipaparkan',
    lead: 'Setiap butiran akan datang daripada sumber utama yang dinamakan, seperti halaman yang sudah siap hari ini.',
    stolTitle: 'Sebuah STOLport',
  },
  points: {
    flights: {
      a: { title: 'Berlepas dan ketibaan', body: 'Setiap penerbangan hari itu dengan masa, syarikat penerbangan, destinasi atau asal, dan statusnya.' },
      b: { title: 'Daftar masuk, pintu dan tali sawat', body: 'Baris kaunter daftar masuk, pintu berlepas dan tali sawat bagasi, di mana sahaja lapangan terbang menerbitkannya.' },
      c: { title: 'Carian', body: 'Cari penerbangan mengikut nombor, bandar atau syarikat penerbangan.' },
      d: { title: 'Perjalanan saya', body: 'Simpan penerbangan dan ikuti perubahannya di satu tempat.' },
      stol: 'Di STOLport, halaman ini akan menyenaraikan perkhidmatan berjadual yang diterbitkan oleh syarikat penerbangan untuk {airport}, dengan statusnya pada hari itu. Sementara itu, semak waktu dengan syarikat penerbangan anda.',
    },
    map: {
      a: { title: 'Setiap aras', body: 'Pelan yang jelas bagi setiap aras terminal.' },
      b: { title: 'Dari daftar masuk ke pintu', body: 'Daftar masuk, pemeriksaan keselamatan, pintu berlepas dan tuntutan bagasi, setiap satu diletakkan berdasarkan sumber yang disahkan.' },
      c: { title: 'Laluan tanpa tangga', body: 'Lif, tanjakan dan laluan tanpa tangga di antaranya.' },
      d: { title: 'Cari tempat', body: 'Cari surau, tandas atau kafe dan lihat lokasinya.' },
      stol: 'Di STOLport, pelannya ringkas sahaja: daftar masuk, ruang menunggu, tandas dan tempat mengambil penumpang, jika telah disahkan.',
    },
    facilities: {
      a: { title: 'Surau dan tandas', body: 'Surau, tandas dan tandas OKU, serta lokasi setiap satu.' },
      b: { title: 'Keluarga', body: 'Bilik menyusu dan tempat menukar lampin.' },
      c: { title: 'Wang dan Wi-Fi', body: 'Wi-Fi, mesin ATM dan pengurup wang.' },
      d: { title: 'Bantuan pada hari itu', body: 'Kaunter maklumat dan bantuan perubatan, dengan waktu operasi jika telah disahkan.' },
      stol: 'Lapangan terbang luar bandar yang kecil mungkin tidak mempunyai semua perkhidmatan. Halaman yang siap akan menyatakan perkhidmatan yang ada setelah disahkan.',
    },
    transport: {
      a: { title: 'Semua cara pergi dan balik', body: 'Bas, teksi, e-hailing, kereta sewa dan, jika ada laluan yang melalui lapangan terbang, kereta api.' },
      b: { title: 'Tempat menaiki kenderaan', body: 'Tempat menunggu bagi setiap pilihan, daripada sumber rasmi.' },
      c: { title: 'Tambang dan tempoh perjalanan', body: 'Kos dan tempoh perjalanan setiap pilihan, daripada sumber rasmi.' },
      d: { title: 'Mengambil dan menghantar', body: 'Tempat menunggu penumpang yang tiba dan berapa lama anda boleh berhenti.' },
      stol: 'Lapangan terbang luar bandar yang kecil mungkin mempunyai sedikit pilihan pengangkutan. Halaman yang siap akan menyenaraikan pilihan yang telah disahkan sahaja.',
      island: { title: 'Ke pulau dan dari pulau', body: 'Sambungan feri dan bot ke pulau ini, serta cara ke terminal dan dari terminal di pulau, setakat yang telah disahkan.' },
      remote: { title: 'Melalui udara, sungai dan jalan raya', body: 'Cara orang sampai ke {airport}: penerbangannya, serta sambungan sungai dan jalan raya setakat yang telah disahkan.' },
      stolIsland: 'Lapangan terbang pulau yang kecil mungkin mempunyai sedikit cara untuk tiba. Halaman yang siap akan menunjukkan sambungan feri dan bot ke pulau ini serta cara ke lapangan terbang, setelah disahkan.',
    },
    parking: {
      a: { title: 'Tempat letak kereta', body: 'Setiap tempat letak kereta dan jaraknya dari terminal.' },
      b: { title: 'Kadar dan kalkulator', body: 'Kos parkir mengikut jam dan hari, dengan kalkulator untuk tarikh anda.' },
      c: { title: 'Bayaran dan tempahan', body: 'Cara membayar, dan sama ada anda boleh menempah petak lebih awal.' },
      d: { title: 'Petak OKU dan pengecasan', body: 'Petak OKU, pengecasan kereta elektrik dan peraturan menurunkan penumpang.' },
      stol: 'Lapangan terbang luar bandar yang kecil mungkin tidak mempunyai tempat letak kereta. Halaman yang siap akan menyatakan apa yang ada setelah disahkan.',
    },
    shopDine: {
      a: { title: 'Sebelum dan selepas pemeriksaan', body: 'Kedai, restoran dan kafe di kedua-dua belah pemeriksaan keselamatan.' },
      b: { title: 'Lokasi dan waktu', body: 'Lokasi setiap satu dan bila ia dibuka.' },
      c: { title: 'Bayaran', body: 'Cara bayaran yang diterima oleh setiap satu.' },
      d: { title: 'Status halal', body: 'Status halal, dipaparkan hanya jika telah diperakui.' },
      stol: 'Lapangan terbang luar bandar yang kecil mungkin menjual sedikit makanan atau tiada langsung. Halaman yang siap akan menyatakan apa yang ada setelah disahkan.',
    },
    lounges: {
      a: { title: 'Ruang menunggu (lounge)', body: 'Setiap ruang menunggu (lounge) dan lokasinya di terminal.' },
      b: { title: 'Siapa boleh masuk', body: 'Masuk melalui syarikat penerbangan, kad atau bayaran di pintu.' },
      c: { title: 'Waktu dibuka', body: 'Bila setiap ruang menunggu dibuka, jika waktunya telah disahkan.' },
      d: { title: 'Tempat berehat', body: 'Ruang yang tenang dan hotel di dalam terminal, jika ada.' },
      stol: 'Lapangan terbang luar bandar yang kecil mungkin tidak mempunyai ruang menunggu (lounge). Halaman yang siap akan menyatakannya setelah disahkan.',
    },
    transit: {
      a: { title: 'Masa sambungan', body: 'Masa sambungan minimum yang diterbitkan oleh syarikat penerbangan.' },
      b: { title: 'Bagasi anda', body: 'Sama ada bagasi anda dihantar terus, atau anda perlu mengambil dan mendaftarkannya semula.' },
      c: { title: 'Imigresen dan kastam', body: 'Apa yang berlaku di setiap pemeriksaan semasa transit, jika berkenaan.' },
      d: { title: 'Siapa yang boleh dirujuk', body: 'Kaunter transit, dan siapa yang boleh membantu apabila masa sambungan suntuk.' },
      stol: 'Di STOLport, halaman ini akan menunjukkan cara menyambung antara perkhidmatan yang singgah di {airport}, jika telah disahkan.',
    },
  },
  why: {
    title: 'Mengapa belum ada di sini',
    body: 'Prototaip ini hanya memaparkan maklumat yang dapat disemak dengan sumber utama. Maklumat ini untuk {airport} belum disahkan, jadi tiada apa yang dipaparkan dan tiada tekaan dibuat.',
    link: 'Apa yang belum disahkan oleh prototaip ini',
    line: 'Belum ada di sini: prototaip ini hanya memaparkan maklumat yang telah disemak dengan sumber utama, dan maklumat ini belum disemak untuk {airport}.',
  },
  stolPoints: {
    flights: {
      a: { title: 'Perkhidmatan berjadual', body: 'Penerbangan yang diterbitkan oleh syarikat penerbangan untuk {airport}, dengan hari ia beroperasi.' },
      b: { title: 'Status pada hari itu', body: 'Sama ada penerbangan tepat pada masanya, lewat atau dibatalkan, jika syarikat penerbangan menerbitkannya.' },
    },
    map: {
      a: { title: 'Pelan ringkas', body: 'Kaunter daftar masuk, ruang menunggu dan laluan keluar ke pesawat.' },
      b: { title: 'Tandas dan tempat jemputan', body: 'Lokasi tandas, dan tempat anda disambut atau dijemput.' },
    },
    facilities: {
      a: { title: 'Kemudahan yang ada', body: 'Hanya perkhidmatan yang benar-benar ada di sini, seperti tandas atau surau, setelah disahkan.' },
      b: { title: 'Bantuan pada hari itu', body: 'Kepada siapa anda boleh bertanya di lapangan terbang, jika telah disahkan.' },
    },
    transport: {
      a: { title: 'Cara ke sana', body: 'Cara orang sampai ke lapangan terbang, daripada sumber yang disahkan.' },
      b: { title: 'Dijemput', body: 'Tempat menunggu kenderaan atau jemputan yang telah diatur lebih awal.' },
      island: { title: 'Ke pulau', body: 'Sambungan feri dan bot ke pulau ini, serta cara ke lapangan terbang di pulau, daripada sumber yang disahkan.' },
    },
    parking: {
      a: { title: 'Tempat letak kereta', body: 'Sama ada terdapat ruang untuk meninggalkan kereta, setelah disahkan.' },
      b: { title: 'Menurunkan penumpang', body: 'Tempat berhenti untuk menurunkan atau mengambil penumpang.' },
    },
    shopDine: {
      a: { title: 'Makanan dan minuman', body: 'Sama ada ada makanan atau minuman dijual di lapangan terbang atau berhampiran, setelah disahkan.' },
      b: { title: 'Apa yang perlu dibawa', body: 'Nota ringkas jika tiada apa-apa untuk dibeli, supaya anda boleh membawa sendiri.' },
    },
    lounges: {
      a: { title: 'Tempat menunggu', body: 'Ruang menunggu dan tempat duduknya, setelah disahkan.' },
      b: { title: 'Sebelum menaiki pesawat', body: 'Bila perlu tiba di lapangan terbang, seperti yang dinasihatkan oleh syarikat penerbangan.' },
    },
    transit: {
      a: { title: 'Perkhidmatan penyambung', body: 'Perkhidmatan yang singgah di {airport} dan cara ia bersambung, jika telah disahkan.' },
      b: { title: 'Bagasi anda', body: 'Had bagasi bagi pesawat kecil, seperti yang diterbitkan oleh syarikat penerbangan.' },
    },
  },
  ready: {
    title: 'Sudah tersedia untuk {airport}',
    lead: 'Halaman yang sudah mempunyai kandungan untuk lapangan terbang ini.',
    overview: 'Gambaran keseluruhan lapangan terbang',
    overviewBody: 'Lapangan terbang secara ringkas: lokasinya, cara menghubungi Malaysia Airports dan notis perjalanan.',
    flightsBody: 'Berlepas dan ketibaan daripada data demonstrasi prototaip.',
    transitBody: 'Asas menukar penerbangan, dan apa yang telah diterbitkan oleh prototaip ini untuk lapangan terbang ini.',
    demo: 'Data demonstrasi',
  },
  elsewhere: {
    title: 'Di mana halaman ini sudah siap',
    lead: 'Halaman yang sama di lapangan terbang Malaysia Airports yang lain, bermula dengan yang terdekat.',
    open: 'Buka',
  },
  check: {
    title: 'Tempat menyemak hari ini',
    lead: 'Sehingga halaman ini siap, inilah tempat utama untuk bertanya.',
    officialAirport: '{airport} di laman web rasmi',
    officialGroup: 'Laman web rasmi Malaysia Airports',
    officialGroupNote: 'Laman kumpulan, bukan halaman khusus untuk lapangan terbang ini.',
    ask: 'Ajukan soalan',
    askBody: 'Jawapannya datang daripada kandungan yang telah disahkan oleh prototaip ini, dan ia akan memberitahu jika tidak tahu.',
  },
  hub: {
    kicker: 'Di seluruh Malaysia Airports',
    pickerTitle: 'Pilih lapangan terbang anda',
    pickerLead: 'Kami akan membawa anda terus ke sana, atau ke halaman akan datangnya.',
    readyTitle: 'Sudah tersedia',
    readyLead: { one: 'Satu lapangan terbang sudah mempunyainya sepenuhnya hari ini.', other: '{count} lapangan terbang sudah mempunyainya sepenuhnya hari ini.' },
    readyAlso: 'Turut tersedia',
    soonTitle: 'Akan datang',
    soonLead: { one: 'Satu lapangan terbang akan datang. Setiap pautan menunjukkan apa yang akan dimuatkan dalam halamannya.', other: '{count} lapangan terbang akan datang. Setiap pautan menunjukkan apa yang akan dimuatkan dalam halamannya.' },
    soonHeading: { one: 'Satu lapangan terbang akan datang', other: '{count} lapangan terbang akan datang' },
    soonSub: 'Setiap pautan menunjukkan apa yang akan dimuatkan dalam halamannya.',
    mapHint: 'Tuding pada satu untuk mencarinya di peta.',
    whyTitle: 'Mengapa sesetengah lapangan terbang akan datang',
    whyBody: 'Prototaip konsep ini hanya menerbitkan maklumat yang telah disemak dengan sumber utama. Jika belum, halaman itu menyatakannya dan menunjukkan tempat untuk menyemak, tanpa meneka.',
    whyLink: 'Cara prototaip ini mendapatkan sumber',
    mapTitle: 'Di mana ia sudah tersedia',
    mapAlt: 'Peta rangkaian Malaysia Airports: lapangan terbang yang sudah tersedia dilukis penuh, yang lain sebagai garis luar putus-putus.',
    mapKeyReady: 'Sudah tersedia',
    mapKeySoon: 'Akan datang (garis putus-putus)',
    demoNote: 'Papan penerbangan memaparkan data demonstrasi, bukan penerbangan sebenar. Jangan gunakannya untuk merancang perjalanan.',
    regions: {
      peninsular: 'Semenanjung Malaysia',
      borneo: 'Sabah, Sarawak dan Labuan',
    },
    flights: {
      title: 'Penerbangan',
      lead: 'Berlepas dan ketibaan, mengikut lapangan terbang. Pilih lapangan terbang untuk membuka papannya.',
      metaDescription: 'Berlepas dan ketibaan di seluruh Malaysia Airports: lapangan terbang yang mempunyai papan penerbangan dalam prototaip ini, dan yang akan datang.',
    },
    facilities: {
      title: 'Di lapangan terbang',
      lead: 'Kemudahan, peta terminal, ruang menunggu (lounge) dan sambungan penerbangan, mengikut lapangan terbang.',
      metaDescription: 'Kemudahan, peta terminal, ruang menunggu (lounge) dan sambungan penerbangan di seluruh Malaysia Airports: yang sudah tersedia dalam prototaip ini, dan yang akan datang.',
    },
    map: {
      title: 'Peta terminal',
      lead: 'Pelan lantai setiap terminal: kedai, makanan dan perkhidmatan yang diterbitkan oleh Malaysia Airports, aras demi aras, dengan laluan tanpa tangga.',
      metaDescription: 'Peta terminal di seluruh Malaysia Airports: yang sudah tersedia dalam prototaip ini, dan yang akan datang.',
    },
    lounges: {
      title: 'Ruang menunggu (lounge)',
      lead: 'Ruang menunggu (lounge) dan tempat berehat sebelum terbang, mengikut lapangan terbang.',
      metaDescription: 'Ruang menunggu (lounge) di seluruh Malaysia Airports: yang sudah tersedia dalam prototaip ini, dan yang akan datang.',
    },
    shopDine: {
      title: 'Kedai dan makanan',
      lead: 'Kedai, restoran dan kafe di lapangan terbang, mengikut lapangan terbang.',
      metaDescription: 'Kedai dan makanan di seluruh Malaysia Airports: yang sudah tersedia dalam prototaip ini, dan yang akan datang.',
    },
    transport: {
      title: 'Pengangkutan dan parkir',
      lead: 'Semua cara ke dan dari lapangan terbang, dan tempat untuk meletak kereta, mengikut lapangan terbang.',
      metaDescription: 'Pengangkutan darat dan parkir di seluruh Malaysia Airports: yang sudah tersedia dalam prototaip ini, dan yang akan datang.',
    },
    parking: {
      title: 'Parkir',
      lead: 'Tempat letak kereta, kadar dan kalkulator kos, mengikut lapangan terbang.',
      metaDescription: 'Parkir di seluruh Malaysia Airports: yang sudah tersedia dalam prototaip ini, dan yang akan datang.',
    },
  },
};
