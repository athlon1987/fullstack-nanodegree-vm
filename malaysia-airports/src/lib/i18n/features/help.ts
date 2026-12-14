/**
 * Interface copy for the round-15 help centre, help topics and the one contact page (spec 3.14 to 3.16). Read by Server Components; ask stream A (owner of src/lib/i18n/index.ts) to add it to `SCOPED_NAMESPACES` once it holds copy.
 *
 * Round 15 (spec 7.2, 7.3): owned by stream C. S0 created it empty and wired it into the main
 * dictionaries (`helpPages` in en.ts and ms.ts), which are frozen after S0, so stream C adds keys
 * here without touching them. `helpPagesMs` must have exactly the same keys as `helpPagesEn` (TypeScript
 * enforces it). The Malay copy is a draft pending review by a native-speaking editor.
 *
 * Destination names (Help, Contact Malaysia Airports, the topics) are the site tree's labels
 * (`siteNav.labels`, S0): this file holds only the words around them.
 */
export const helpPagesEn = {
  centre: {
    /** The h1 on phones is the destination's label ("Help"); from 48rem the page asks the question. */
    titleDesktop: 'How can we help?',
    metaDescription: 'Help with delays, bags, lost property, assistance, parking, complaints and scams, and how to contact Malaysia Airports.',
    searchLabel: 'Search help',
    searchPlaceholder: 'Delay, lost item, wheelchair, arrival card',
    searchPlaceholderShort: 'Delay, lost item, wheelchair',
    topicsLabel: 'Help topics',
    commonTitle: 'Common questions',
    // The first common question, as the mockup the owner saw words it (spec 3.14 block 3).
    delayQuestion: 'Delayed or cancelled?',
    delayAnswer: 'Your airline handles it',
    // V2-03: the link inside an opened common question.
    moreIn: 'More in {topic}',
    call: 'Call Malaysia Airports',
    allContacts: 'All contacts',
  },
  topic: {
    backName: 'Back to {parent}',
    handledBy: 'Who handles it:',
    questionsTitle: 'Questions and answers',
    related: 'Related:',
    stillNeed: 'Still need help?',
  },
  contact: {
    channelsLabel: 'Ways to contact Malaysia Airports',
    officeTitle: 'Corporate office',
    investors: 'Investors: privately held since {date}.',
    ownership: 'Ownership',
  },
  // Round 15 (spec 3.17): the notices page. The h1 is the site tree's label ("Travel notices").
  notices: {
    lead: 'What is changing at our airports.',
    past: 'Past notices',
  },
};

export const helpPagesMs: typeof helpPagesEn = {
  centre: {
    titleDesktop: 'Bagaimana kami boleh membantu?',
    metaDescription: 'Bantuan tentang kelewatan, bagasi, barang hilang, bantuan khas, parkir, aduan dan penipuan, serta cara menghubungi Malaysia Airports.',
    searchLabel: 'Cari bantuan',
    searchPlaceholder: 'Kelewatan, barang hilang, kerusi roda, kad ketibaan',
    // V3-05: the phone hint fits the field at 320 px (197 of 218 px); the long hint has the rest.
    searchPlaceholderShort: 'Kelewatan, barang hilang',
    topicsLabel: 'Topik bantuan',
    commonTitle: 'Soalan lazim',
    delayQuestion: 'Ditunda atau dibatalkan?',
    delayAnswer: 'Syarikat penerbangan anda yang mengendalikannya',
    moreIn: 'Lagi dalam {topic}',
    call: 'Telefon Malaysia Airports',
    allContacts: 'Semua saluran',
  },
  topic: {
    backName: 'Kembali ke {parent}',
    handledBy: 'Siapa yang mengendalikannya:',
    questionsTitle: 'Soalan dan jawapan',
    related: 'Berkaitan:',
    stillNeed: 'Masih perlukan bantuan?',
  },
  contact: {
    channelsLabel: 'Cara menghubungi Malaysia Airports',
    officeTitle: 'Pejabat korporat',
    investors: 'Pelabur: dimiliki secara persendirian sejak {date}.',
    ownership: 'Pemilikan',
  },
  notices: {
    lead: 'Perubahan di lapangan terbang kami.',
    past: 'Notis lepas',
  },
};
