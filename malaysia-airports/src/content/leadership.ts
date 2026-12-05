/**
 * Leadership (round 11, client request 1): the Board of Directors and the management team as
 * Malaysia Airports publishes them on its corporate website, read first hand on 5 December 2026.
 *
 * - Names and titles are as published. The site prints some names in capitals ("DATO’ NORMAH
 *   OSMAN"); they are written here in the capitalisation the person's own biography uses, with
 *   the typographic apostrophe in honorifics (Dato’). Spelling is unchanged.
 * - Biographies are short, faithful summaries of the published ones: nothing is added (no ages,
 *   dates or qualifications the biography does not state). Malay versions are ours: the Malay
 *   pages of the corporate site carry the English text and titles.
 * - Portraits are the published ones (client-supplied material, used in this private prototype
 *   with a credit, like the logo), re-encoded to 360 px AVIF under `public/images/corporate`.
 *   Credited on /credits and in `docs/design/photography.md`.
 * - Committee roles come from each director's own biography; the corporate site publishes no
 *   separate committee list.
 *
 * Validated by `leadership.test.ts`. Rendered by `/[lang]/corporate/leadership`.
 */
import { z } from 'zod';
import { AsOfSchema, IsoDateSchema } from './types';

/** Both languages, both required: every leadership string is shown in English and Malay. */
const BilingualSchema = z.strictObject({ en: z.string().trim().min(2), ms: z.string().trim().min(2) });
export type BilingualText = z.infer<typeof BilingualSchema>;
const b = (en: string, ms: string): BilingualText => ({ en, ms });

/** The day both leadership pages of the corporate website were read. */
export const LEADERSHIP_RETRIEVED = '2026-12-05';

/** The two published pages, and the corporate source ids that cite them (`CORPORATE_SOURCES`). */
export const LEADERSHIP_PAGES = {
  board: { url: 'https://corporate.malaysiaairports.com.my/en/about-us/organisation/board-directors', sourceId: 'corp-mahb-board' },
  management: { url: 'https://corporate.malaysiaairports.com.my/en/about-us/organisation/management-team', sourceId: 'corp-mahb-management-team' },
} as const;

export const LEADER_GROUPS = ['board', 'management'] as const;
export type LeaderGroup = (typeof LEADER_GROUPS)[number];

export const BOARD_COMMITTEE_IDS = [
  'audit-risk',
  'integrity',
  'capital-projects',
  'government-funded',
  'commercial-operations',
  'nomination-remuneration',
  'ehs-risk',
] as const;
export type BoardCommitteeId = (typeof BOARD_COMMITTEE_IDS)[number];

/** Board committees, named as the directors' biographies name them. */
export const BOARD_COMMITTEES: Readonly<Record<BoardCommitteeId, BilingualText>> = {
  'audit-risk': b('Board Audit and Risk Committee', 'Jawatankuasa Audit dan Risiko Lembaga'),
  integrity: b('Board Integrity Committee', 'Jawatankuasa Integriti Lembaga'),
  'capital-projects': b('Board Capital and Projects Committee', 'Jawatankuasa Modal dan Projek Lembaga'),
  'government-funded': b('Board Government-Funded Capital and Projects Committee', 'Jawatankuasa Modal dan Projek Dibiayai Kerajaan Lembaga'),
  'commercial-operations': b('Board Commercial and Operations Committee', 'Jawatankuasa Komersial dan Operasi Lembaga'),
  'nomination-remuneration': b('Board Nomination & Remuneration Committee', 'Jawatankuasa Pencalonan & Imbuhan Lembaga'),
  'ehs-risk': b(
    'Board Environment, Health, Safety and Operational Risk Committee',
    'Jawatankuasa Alam Sekitar, Kesihatan, Keselamatan dan Risiko Operasi Lembaga',
  ),
};

const PortraitSchema = z.strictObject({
  src: z.string().regex(/^\/images\/corporate\/[a-z0-9-]+\.avif$/),
  width: z.literal(360),
  height: z.literal(360),
  /** The published image this file was made from. */
  sourceUrl: z.url().startsWith('https://mahbseadrmprodsa.blob.core.windows.net/'),
});
export type LeaderPortrait = z.infer<typeof PortraitSchema>;

export const LeaderSchema = z.strictObject({
  /** `<group>-<name>`: the anchor on the leadership page. */
  id: z.string().regex(/^(board|management)-[a-z0-9-]+$/),
  group: z.enum(LEADER_GROUPS),
  /** As published, honorifics included. */
  name: z.string().trim().min(3),
  title: BilingualSchema,
  /** When the biography dates the appointment to this title. */
  appointed: AsOfSchema.optional(),
  /** Summary of the published biography, one entry per paragraph. */
  bio: z.array(BilingualSchema).min(1).max(4),
  committees: z.array(z.strictObject({ committee: z.enum(BOARD_COMMITTEE_IDS), role: z.enum(['chair', 'member']) })).optional(),
  portrait: PortraitSchema.optional(),
  sources: z.array(z.string().min(1)).min(1),
  retrieved: IsoDateSchema,
});
export type Leader = z.infer<typeof LeaderSchema>;

const CMS = 'https://mahbseadrmprodsa.blob.core.windows.net/corporate-prod-cms/';
const portrait = (slug: string, path: string): LeaderPortrait => ({ src: `/images/corporate/${slug}.avif`, width: 360, height: 360, sourceUrl: `${CMS}${path}` });
const board = (person: Omit<Leader, 'group' | 'sources' | 'retrieved'>): Leader => ({ ...person, group: 'board', sources: [LEADERSHIP_PAGES.board.sourceId], retrieved: LEADERSHIP_RETRIEVED });
const management = (person: Omit<Leader, 'group' | 'sources' | 'retrieved'>): Leader => ({
  ...person,
  group: 'management',
  sources: [LEADERSHIP_PAGES.management.sourceId],
  retrieved: LEADERSHIP_RETRIEVED,
});

const IZANI_PORTRAIT = portrait('mohd-izani-ghani', '2025-09/1.%20Dato%20Izani.jpg');

/** The Board of Directors, in the published order. */
export const BOARD: readonly Leader[] = [
  board({
    id: 'board-azmil-khalid',
    name: 'Tan Sri (Dr) Azmil Khalid',
    title: b('Chairman', 'Pengerusi'),
    appointed: '2026-06-18',
    bio: [
      b(
        'Appointed Non-Independent Non-Executive Chairman of Malaysia Airports on 18 June 2026. He has more than three decades of experience in corporate leadership, infrastructure development and international business.',
        'Dilantik sebagai Pengerusi Bukan Bebas Bukan Eksekutif Malaysia Airports pada 18 Jun 2026. Beliau mempunyai lebih tiga dekad pengalaman dalam kepimpinan korporat, pembangunan infrastruktur dan perniagaan antarabangsa.',
      ),
      b(
        'He was President and Chief Executive Officer of The AlloyMtd Group and ANIH Berhad from 2011 to 2017, and earlier Group Managing Director, then Group President and CEO, of MTD Capital Bhd. He is Group Chairman of AFA Group, President and CEO of AFK Group, and Chairman of Sapura Industrial Berhad, Elridge Energy Holdings Berhad and Cenviro Sdn Bhd. He chaired UEM Edgenta Berhad from May 2019 to September 2026.',
        'Beliau ialah Presiden dan Ketua Pegawai Eksekutif The AlloyMtd Group dan ANIH Berhad dari 2011 hingga 2017, dan sebelum itu Pengarah Urusan Kumpulan, kemudian Presiden dan Ketua Pegawai Eksekutif Kumpulan, MTD Capital Bhd. Kini beliau Pengerusi Kumpulan AFA Group, Presiden dan Ketua Pegawai Eksekutif AFK Group, serta Pengerusi Sapura Industrial Berhad, Elridge Energy Holdings Berhad dan Cenviro Sdn Bhd. Beliau mempengerusikan UEM Edgenta Berhad dari Mei 2019 hingga September 2026.',
      ),
      b(
        'He holds a Bachelor of Science in Civil Engineering from the University of Hertfordshire and Northrop University, and an MBA from California State University, Dominguez Hills. The University of Hertfordshire conferred on him an Honorary Doctorate of Science.',
        'Beliau memiliki Ijazah Sarjana Muda Sains dalam Kejuruteraan Awam dari University of Hertfordshire dan Northrop University, serta Sarjana Pentadbiran Perniagaan dari California State University, Dominguez Hills. University of Hertfordshire menganugerahkan beliau Ijazah Kehormat Doktor Sains.',
      ),
    ],
    portrait: portrait('azmil-khalid', 'corporate-prod-cms/tan%20sri.jpg(1).jpeg'),
  }),
  board({
    id: 'board-mohd-izani-ghani',
    name: 'Dato’ Mohd Izani Ghani',
    title: b('Managing Director', 'Pengarah Urusan'),
    appointed: '2024-08-01',
    bio: [
      b(
        'Appointed Managing Director of Malaysia Airports on 1 August 2024, having served on its Board for nine years, from 2011 to 2019. He brings over three decades of experience in investment, finance and corporate management.',
        'Dilantik sebagai Pengarah Urusan Malaysia Airports pada 1 Ogos 2024, selepas menganggotai Lembaganya selama sembilan tahun, dari 2011 hingga 2019. Beliau membawa lebih tiga dekad pengalaman dalam pelaburan, kewangan dan pengurusan korporat.',
      ),
      b(
        'Within the Group he chairs K.L. Airport Hotel Sdn Bhd, KLIA Aeropolis Sdn Bhd, MAB Agriculture-Horticulture Sdn Bhd, Malaysia Airports (Niaga) Sdn Bhd and Urusan Teknologi Wawasan Sdn Bhd, and sits on other Group boards, including Malaysia Airports Sdn Bhd and two Istanbul Sabiha Gökçen airport companies. He is also on the Board of Directors of INCEIF.',
        'Dalam Kumpulan, beliau mempengerusikan K.L. Airport Hotel Sdn Bhd, KLIA Aeropolis Sdn Bhd, MAB Agriculture-Horticulture Sdn Bhd, Malaysia Airports (Niaga) Sdn Bhd dan Urusan Teknologi Wawasan Sdn Bhd, dan menganggotai lembaga syarikat Kumpulan yang lain, termasuk Malaysia Airports Sdn Bhd dan dua syarikat lapangan terbang Istanbul Sabiha Gökçen. Beliau juga ahli Lembaga Pengarah INCEIF.',
      ),
      b(
        'Before Malaysia Airports he was Executive Director, then Managing Director, of UEM Group Berhad (2019), and earlier Executive Director, Investments, at Khazanah Nasional Berhad, where he headed the Turkey Regional Office and had served as Chief Financial Officer. His earlier roles include Putrajaya Holdings Sdn Bhd and Renong Group.',
        'Sebelum menyertai Malaysia Airports, beliau ialah Pengarah Eksekutif, kemudian Pengarah Urusan, UEM Group Berhad (2019), dan sebelum itu Pengarah Eksekutif, Pelaburan, di Khazanah Nasional Berhad, tempat beliau mengetuai Pejabat Serantau Turki dan pernah menjadi Ketua Pegawai Kewangan. Pengalaman awalnya termasuk Putrajaya Holdings Sdn Bhd dan Renong Group.',
      ),
      b(
        'He holds a BSc (Economics), specialising in Accounting and Finance, from the London School of Economics and Political Science, is a Fellow of ACCA, and a member of the Malaysian Institute of Accountants and the Chartered Institute of Islamic Finance Professionals.',
        'Beliau memiliki Ijazah Sarjana Muda Sains (Ekonomi), pengkhususan Perakaunan dan Kewangan, dari London School of Economics and Political Science, ialah Felo ACCA, dan ahli Institut Akauntan Malaysia serta Chartered Institute of Islamic Finance Professionals.',
      ),
    ],
    portrait: IZANI_PORTRAIT,
  }),
  board({
    id: 'board-zamzuri-abdul-aziz',
    name: 'Dato’ Zamzuri Abdul Aziz',
    title: b('Director', 'Pengarah'),
    appointed: '2023-06-05',
    committees: [{ committee: 'government-funded', role: 'member' }],
    bio: [
      b(
        'Appointed a Director of Malaysia Airports on 5 June 2023. He is Deputy Secretary General of Treasury (Policy) at the Ministry of Finance and Deputy Chairman of the Employees Provident Fund (EPF).',
        'Dilantik sebagai Pengarah Malaysia Airports pada 5 Jun 2023. Beliau ialah Timbalan Ketua Setiausaha Perbendaharaan (Dasar) di Kementerian Kewangan dan Timbalan Pengerusi Kumpulan Wang Simpanan Pekerja (KWSP).',
      ),
      b(
        'His other board seats include Bintulu Port Holdings Berhad, FGV Holdings Berhad, Pembinaan PFI Sdn Bhd, the University of Malaya, FELDA and Samalaju Industrial Port Sdn Bhd. He began his career in 1995 at the Malaysian Investment Development Authority (MIDA), joined the Administrative and Diplomatic Service, served at the Ministry of Domestic Trade and Consumer Affairs, joined the Ministry of Finance in 1998, and later held senior roles at the Ministries of Health and Finance.',
        'Beliau turut menganggotai lembaga Bintulu Port Holdings Berhad, FGV Holdings Berhad, Pembinaan PFI Sdn Bhd, Universiti Malaya, FELDA dan Samalaju Industrial Port Sdn Bhd. Beliau memulakan kerjaya pada 1995 di Lembaga Pembangunan Pelaburan Malaysia (MIDA), menyertai Perkhidmatan Tadbir dan Diplomatik, berkhidmat di Kementerian Perdagangan Dalam Negeri dan Hal Ehwal Pengguna, menyertai Kementerian Kewangan pada 1998, dan kemudian memegang jawatan kanan di Kementerian Kesihatan dan Kementerian Kewangan.',
      ),
      b(
        'He holds a Bachelor of Economics (Business Administration) from the University of Malaya, a Master in Economics (Islamic Finance) from the National University of Malaysia and a Postgraduate Diploma in Public Management from INTAN.',
        'Beliau memiliki Ijazah Sarjana Muda Ekonomi (Pentadbiran Perniagaan) dari Universiti Malaya, Sarjana Ekonomi (Kewangan Islam) dari Universiti Kebangsaan Malaysia dan Diploma Lepasan Ijazah Pengurusan Awam dari INTAN.',
      ),
    ],
    portrait: portrait('zamzuri-abdul-aziz', '2025-09/9.%20Dato%20Zamzuri.jpg'),
  }),
  board({
    id: 'board-normah-osman',
    name: 'Dato’ Normah Osman',
    title: b('Director', 'Pengarah'),
    appointed: '2023-10-20',
    committees: [{ committee: 'government-funded', role: 'member' }],
    bio: [
      b(
        'Appointed a Director of Malaysia Airports on 20 October 2023, having earlier served on its Board from April 2021 to April 2023. She is Deputy Secretary General (Policy) of the Ministry of Transport, the post she took up in 2020.',
        'Dilantik sebagai Pengarah Malaysia Airports pada 20 Oktober 2023, selepas menganggotai Lembaganya dari April 2021 hingga April 2023. Beliau ialah Timbalan Ketua Setiausaha (Dasar) Kementerian Pengangkutan, jawatan yang disandangnya sejak 2020.',
      ),
      b(
        'She also sits on the boards of Bintulu Port Authority and the Maritime Institute of Malaysia. She joined the Ministry of International Trade and Industry (MITI) in 1995, with postings in Singapore and Brussels as Minister Counsellor for Economic Affairs, and later served at the Ministry of Entrepreneur Development and Cooperatives and the Ministry of Education.',
        'Beliau turut menganggotai lembaga Lembaga Pelabuhan Bintulu dan Institut Maritim Malaysia. Beliau menyertai Kementerian Perdagangan Antarabangsa dan Industri (MITI) pada 1995, termasuk penempatan di Singapura dan Brussels sebagai Kaunselor Menteri Hal Ehwal Ekonomi, dan kemudian berkhidmat di Kementerian Pembangunan Usahawan dan Koperasi serta Kementerian Pendidikan.',
      ),
      b(
        'She holds a Bachelor of Business Administration from the National University of Malaysia, a Diploma in Public Administration from INTAN and a Master of Arts in Management from Claremont Graduate University, California.',
        'Beliau memiliki Ijazah Sarjana Muda Pentadbiran Perniagaan dari Universiti Kebangsaan Malaysia, Diploma Pentadbiran Awam dari INTAN dan Sarjana Sastera dalam Pengurusan dari Claremont Graduate University, California.',
      ),
    ],
    portrait: portrait('normah-osman', '2025-09/10.%20Dato%20Normah.jpg'),
  }),
  board({
    id: 'board-hisham-hamdan',
    name: 'Datuk Hisham Hamdan',
    title: b('Director', 'Pengarah'),
    appointed: '2025-02-26',
    committees: [
      { committee: 'capital-projects', role: 'chair' },
      { committee: 'government-funded', role: 'chair' },
      { committee: 'audit-risk', role: 'member' },
      { committee: 'integrity', role: 'member' },
    ],
    bio: [
      b(
        'Appointed a Director of Malaysia Airports on 26 February 2025. He has been Chief Investment Officer of Khazanah Nasional Berhad since March 2024, and chairs UEM Group Berhad, Jelawang Capital Sdn Bhd and Malaysia Venture Capital Management Berhad.',
        'Dilantik sebagai Pengarah Malaysia Airports pada 26 Februari 2025. Beliau ialah Ketua Pegawai Pelaburan Khazanah Nasional Berhad sejak Mac 2024, dan Pengerusi UEM Group Berhad, Jelawang Capital Sdn Bhd dan Malaysia Venture Capital Management Berhad.',
      ),
      b(
        'He spent 12 years in equity research and investment banking with international banks, joined Sime Darby Berhad in 2004 in strategy, mergers and acquisitions and business development, and joined Khazanah in 2011, where he became Executive Director and Head of Public Markets in 2019.',
        'Beliau menghabiskan 12 tahun dalam penyelidikan ekuiti dan perbankan pelaburan bersama bank antarabangsa, menyertai Sime Darby Berhad pada 2004 dalam bidang strategi, penggabungan dan pengambilalihan serta pembangunan perniagaan, dan menyertai Khazanah pada 2011, tempat beliau menjadi Pengarah Eksekutif dan Ketua Pasaran Awam pada 2019.',
      ),
      b(
        'He holds dual degrees in Chemical Engineering and Industrial Management from Purdue University and completed the Advanced Management Programme at Harvard Business School.',
        'Beliau memiliki dua ijazah dalam Kejuruteraan Kimia dan Pengurusan Industri dari Purdue University dan menamatkan Advanced Management Programme di Harvard Business School.',
      ),
    ],
    portrait: portrait('hisham-hamdan', '2025-09/7.%20Datuk%20hisham.jpg'),
  }),
  board({
    id: 'board-amran-hafiz-affifudin',
    name: 'Dato’ Amran Hafiz Affifudin',
    title: b('Director', 'Pengarah'),
    appointed: '2023-09-01',
    committees: [
      { committee: 'commercial-operations', role: 'chair' },
      { committee: 'capital-projects', role: 'member' },
      { committee: 'government-funded', role: 'member' },
    ],
    bio: [
      b(
        'Appointed a Director of Malaysia Airports on 1 September 2023. He is Managing Director of UEM Group Berhad, chairs UEM Lestra Berhad, Konsortium ProHAWK Sdn Bhd and N.U.R Power Sdn Bhd, and sits on boards including PLUS Malaysia Berhad, UEM Edgenta Berhad and UEM Sunrise Berhad.',
        'Dilantik sebagai Pengarah Malaysia Airports pada 1 September 2023. Beliau ialah Pengarah Urusan UEM Group Berhad, Pengerusi UEM Lestra Berhad, Konsortium ProHAWK Sdn Bhd dan N.U.R Power Sdn Bhd, serta menganggotai lembaga syarikat termasuk PLUS Malaysia Berhad, UEM Edgenta Berhad dan UEM Sunrise Berhad.',
      ),
      b(
        'He began his career in 1997 at PETRONAS in corporate finance and treasury, worked in private equity, and joined Khazanah Nasional Berhad in 2011, where he served as Executive Director and Head of Asset Development Group. He was a Board Member of Tenaga Nasional Berhad from 2017 to 2023.',
        'Beliau memulakan kerjaya pada 1997 di PETRONAS dalam kewangan korporat dan perbendaharaan, berkecimpung dalam ekuiti persendirian, dan menyertai Khazanah Nasional Berhad pada 2011, tempat beliau berkhidmat sebagai Pengarah Eksekutif dan Ketua Kumpulan Pembangunan Aset. Beliau ahli Lembaga Tenaga Nasional Berhad dari 2017 hingga 2023.',
      ),
      b(
        'He holds a Bachelor of Science in Commerce (Accounting and Finance) from the University of Virginia.',
        'Beliau memiliki Ijazah Sarjana Muda Sains dalam Perdagangan (Perakaunan dan Kewangan) dari University of Virginia.',
      ),
    ],
    portrait: portrait('amran-hafiz-affifudin', '2025-09/8.%20Datuk%20Amran.jpg'),
  }),
  board({
    id: 'board-shahrizal-mohd-suffian',
    name: 'Shahrizal Mohd Suffian',
    title: b('Director', 'Pengarah'),
    appointed: '2025-02-26',
    committees: [
      { committee: 'capital-projects', role: 'member' },
      { committee: 'nomination-remuneration', role: 'member' },
      { committee: 'ehs-risk', role: 'member' },
    ],
    bio: [
      b(
        'Appointed a Director of Malaysia Airports on 26 February 2025. He is Executive Director and Head of Strategic Human Capital Management at Khazanah Nasional Berhad.',
        'Dilantik sebagai Pengarah Malaysia Airports pada 26 Februari 2025. Beliau ialah Pengarah Eksekutif dan Ketua Pengurusan Modal Insan Strategik di Khazanah Nasional Berhad.',
      ),
      b(
        'He was previously a Partner with Deloitte Southeast Asia in human resource transformation and talent management, and has held senior roles with Korn Ferry, Hay Group Malaysia, PETRONAS, IBM and several Malaysian banks. He holds a Bachelor of Administration (Finance) from the University of Oklahoma.',
        'Sebelum ini beliau Rakan Kongsi di Deloitte Asia Tenggara dalam transformasi sumber manusia dan pengurusan bakat, dan pernah memegang jawatan kanan di Korn Ferry, Hay Group Malaysia, PETRONAS, IBM dan beberapa bank Malaysia. Beliau memiliki Ijazah Sarjana Muda Pentadbiran (Kewangan) dari University of Oklahoma.',
      ),
    ],
    portrait: portrait('shahrizal-mohd-suffian', '2026-03/Shahrizal%20Mohd%20Suffian.jpeg'),
  }),
  board({
    id: 'board-ahmad-zulqarnain-onn',
    name: 'Ahmad Zulqarnain Onn',
    title: b('Director', 'Pengarah'),
    appointed: '2025-02-26',
    committees: [{ committee: 'nomination-remuneration', role: 'chair' }],
    bio: [
      b(
        'Appointed a Director of Malaysia Airports on 26 February 2025. He is Chief Executive Officer of the Employees Provident Fund (EPF).',
        'Dilantik sebagai Pengarah Malaysia Airports pada 26 Februari 2025. Beliau ialah Ketua Pegawai Eksekutif Kumpulan Wang Simpanan Pekerja (KWSP).',
      ),
      b(
        'He began in 1996 as an equity research analyst at UBS Warburg Dillon Read (Malaysia), was Managing Director and Chief Executive Officer of Danajamin Nasional Berhad from 2009 to 2014, then Deputy Managing Director at Khazanah Nasional Berhad. From 2020 to 2024 he was President and Group Chief Executive of Permodalan Nasional Berhad (PNB).',
        'Beliau memulakan kerjaya pada 1996 sebagai penganalisis penyelidikan ekuiti di UBS Warburg Dillon Read (Malaysia), menjadi Pengarah Urusan dan Ketua Pegawai Eksekutif Danajamin Nasional Berhad dari 2009 hingga 2014, kemudian Timbalan Pengarah Urusan di Khazanah Nasional Berhad. Dari 2020 hingga 2024 beliau ialah Presiden dan Ketua Eksekutif Kumpulan Permodalan Nasional Berhad (PNB).',
      ),
      b('He holds a Bachelor’s degree in Economics from Harvard College, Harvard University.', 'Beliau memiliki Ijazah Sarjana Muda Ekonomi dari Harvard College, Harvard University.'),
    ],
    portrait: portrait('ahmad-zulqarnain-onn', '2025-09/11.%20Ahmad%20Zulqarnain.jpg'),
  }),
  board({
    id: 'board-effizal-faiz-zulkifly',
    name: 'Effizal Faiz Zulkifly',
    title: b('Director', 'Pengarah'),
    appointed: '2026-10-01',
    committees: [
      { committee: 'audit-risk', role: 'chair' },
      { committee: 'integrity', role: 'chair' },
      { committee: 'capital-projects', role: 'member' },
      { committee: 'commercial-operations', role: 'member' },
      { committee: 'ehs-risk', role: 'member' },
      { committee: 'government-funded', role: 'member' },
    ],
    bio: [
      b(
        'Appointed a Director of Malaysia Airports with effect from 1 October 2026, after serving as Alternate Director to Ahmad Zulqarnain Onn from January 2026. Since February 2026 he has been Head of the Malaysia Investment Partnership Department at the Employees Provident Fund (EPF).',
        'Dilantik sebagai Pengarah Malaysia Airports berkuat kuasa 1 Oktober 2026, selepas menjadi Pengarah Ganti kepada Ahmad Zulqarnain Onn mulai Januari 2026. Sejak Februari 2026 beliau ialah Ketua Jabatan Perkongsian Pelaburan Malaysia di Kumpulan Wang Simpanan Pekerja (KWSP).',
      ),
      b(
        'He spent nearly two decades at Khazanah Nasional Berhad in senior investment roles, including Executive Director of Investments and Head of Energy Transition, across infrastructure, technology, telecommunications and consumer services.',
        'Beliau berkhidmat hampir dua dekad di Khazanah Nasional Berhad dalam jawatan pelaburan kanan, termasuk Pengarah Eksekutif Pelaburan dan Ketua Peralihan Tenaga, merangkumi infrastruktur, teknologi, telekomunikasi dan perkhidmatan pengguna.',
      ),
      b(
        'He holds a Bachelor of Commerce in Accounting from the University of Queensland and a Master of Commerce from the University of Sydney, and completed the MIT Sloan Fellows 2015 MBA Programme.',
        'Beliau memiliki Ijazah Sarjana Muda Perdagangan dalam Perakaunan dari University of Queensland dan Sarjana Perdagangan dari University of Sydney, serta menamatkan Program MBA MIT Sloan Fellows 2015.',
      ),
    ],
    portrait: portrait('effizal-faiz-zulkifly', 'corporate-prod-cms/SMT%20Profile%20website%20(8).png'),
  }),
  board({
    id: 'board-michael-mcghee',
    name: 'Michael McGhee',
    title: b('Director', 'Pengarah'),
    appointed: '2025-07-28',
    committees: [
      { committee: 'audit-risk', role: 'member' },
      { committee: 'capital-projects', role: 'member' },
      { committee: 'commercial-operations', role: 'member' },
      { committee: 'integrity', role: 'member' },
    ],
    bio: [
      b(
        'Appointed a Director of Malaysia Airports on 28 July 2025. He is a Founding Partner and Deputy Chairman of Global Infrastructure Partners (GIP), a Senior Managing Director of BlackRock and a member of BlackRock’s Global Executive Committee, and leads GIP’s transport investment teams.',
        'Dilantik sebagai Pengarah Malaysia Airports pada 28 Julai 2025. Beliau ialah Rakan Kongsi Pengasas dan Timbalan Pengerusi Global Infrastructure Partners (GIP), Pengarah Urusan Kanan BlackRock dan ahli Jawatankuasa Eksekutif Global BlackRock, serta mengetuai pasukan pelaburan sektor pengangkutan GIP.',
      ),
      b(
        'Before founding GIP in 2006 he was a Managing Director and Head of Global Transportation and Logistics at Credit Suisse (1998 to 2006) and Head of Transportation at BZW (1990 to 1998). He holds a BA in Government and Economics from the University of Manchester.',
        'Sebelum mengasaskan GIP pada 2006, beliau ialah Pengarah Urusan dan Ketua Pengangkutan dan Logistik Global di Credit Suisse (1998 hingga 2006) dan Ketua Pengangkutan di BZW (1990 hingga 1998). Beliau memiliki Ijazah Sarjana Muda Sastera dalam Kerajaan dan Ekonomi dari University of Manchester.',
      ),
    ],
    portrait: portrait('michael-mcghee', '2025-09/6.%20Miachael.jpg'),
  }),
  board({
    id: 'board-philip-iley',
    name: 'Philip Iley',
    title: b('Director', 'Pengarah'),
    appointed: '2025-07-28',
    committees: [
      { committee: 'ehs-risk', role: 'chair' },
      { committee: 'nomination-remuneration', role: 'member' },
      { committee: 'government-funded', role: 'member' },
    ],
    bio: [
      b(
        'Appointed a Director of Malaysia Airports on 28 July 2025. He is a Partner (Europe) and Head of Transport Investment at Global Infrastructure Partners (GIP), which he joined in 2016, and has served on the boards of Gatwick Airport and Signature Aviation.',
        'Dilantik sebagai Pengarah Malaysia Airports pada 28 Julai 2025. Beliau ialah Rakan Kongsi (Eropah) dan Ketua Pelaburan Pengangkutan di Global Infrastructure Partners (GIP), yang disertainya pada 2016, dan pernah menganggotai lembaga Lapangan Terbang Gatwick dan Signature Aviation.',
      ),
      b(
        'His experience covers investment in airports, ports, toll roads, rail and air traffic control across Europe and Australia. Before GIP he spent 20 years at Barclays and Credit Suisse, finally as Managing Director and Head of the Credit Suisse EMEA Transport & Logistics team. He holds a BA (Hons) in Law & Accountancy from the University of Manchester.',
        'Pengalamannya merangkumi pelaburan dalam lapangan terbang, pelabuhan, lebuh raya bertol, kereta api dan kawalan trafik udara di Eropah dan Australia. Sebelum GIP, beliau berkhidmat 20 tahun di Barclays dan Credit Suisse, akhirnya sebagai Pengarah Urusan dan Ketua pasukan Pengangkutan & Logistik EMEA Credit Suisse. Beliau memiliki Ijazah Sarjana Muda Sastera (Kepujian) dalam Undang-undang & Perakaunan dari University of Manchester.',
      ),
    ],
    portrait: portrait('philip-iley', '2025-09/5.%20Philip.jpg'),
  }),
];

/** The management team, in the published order. */
export const MANAGEMENT: readonly Leader[] = [
  management({
    id: 'management-mohd-izani-ghani',
    name: 'Dato’ Mohd Izani Ghani',
    title: b('Managing Director', 'Pengarah Urusan'),
    appointed: '2024-08-01',
    bio: [
      b(
        'Managing Director of Malaysia Airports since 1 August 2024, and a Board Member from 2011 to 2019. He brings over 30 years of experience in investment and corporate management.',
        'Pengarah Urusan Malaysia Airports sejak 1 Ogos 2024, dan ahli Lembaga dari 2011 hingga 2019. Beliau membawa lebih 30 tahun pengalaman dalam pelaburan dan pengurusan korporat.',
      ),
      b(
        'He was previously Managing Director of UEM Group Berhad, and held senior roles at Khazanah Nasional Berhad, including Executive Director of Investments and Chief Financial Officer, where he led landmark sukuk transactions and headed the Turkey Regional Office. He sits on the boards of INCEIF University and Institut Jantung Negara.',
        'Sebelum ini beliau Pengarah Urusan UEM Group Berhad, dan memegang jawatan kanan di Khazanah Nasional Berhad, termasuk Pengarah Eksekutif Pelaburan dan Ketua Pegawai Kewangan, tempat beliau menerajui urus niaga sukuk penting dan mengetuai Pejabat Serantau Turki. Beliau menganggotai lembaga INCEIF University dan Institut Jantung Negara.',
      ),
      b(
        'He holds a BSc (Economics) in Accounting and Finance from the London School of Economics and Political Science and is a Fellow of ACCA.',
        'Beliau memiliki Ijazah Sarjana Muda Sains (Ekonomi) dalam Perakaunan dan Kewangan dari London School of Economics and Political Science dan ialah Felo ACCA.',
      ),
    ],
    portrait: IZANI_PORTRAIT,
  }),
  management({
    id: 'management-zeid-abdul-razak',
    name: 'Zeid Abdul Razak',
    title: b('Chief Financial Officer', 'Ketua Pegawai Kewangan'),
    appointed: '2025-07-01',
    bio: [
      b(
        'Chief Financial Officer since 1 July 2025. He joined Malaysia Airports in 2014, was previously Covering CFO and General Manager of Regulatory Economics & Investor Relations, and played a key part in securing the new Operating Agreements with the Government of Malaysia.',
        'Ketua Pegawai Kewangan sejak 1 Julai 2025. Beliau menyertai Malaysia Airports pada 2014, sebelum ini Pemangku Ketua Pegawai Kewangan dan Pengurus Besar Ekonomi Kawal Selia & Perhubungan Pelabur, dan memainkan peranan penting dalam memeterai Perjanjian Operasi baharu dengan Kerajaan Malaysia.',
      ),
      b(
        'He began his career with Ernst & Young in Malaysia and the United Kingdom. He holds a Bachelor’s degree in Accountancy from Universiti Malaya and is a Certified Public Accountant (MICPA) and a Chartered Accountant (MIA).',
        'Beliau memulakan kerjaya bersama Ernst & Young di Malaysia dan United Kingdom. Beliau memiliki Ijazah Sarjana Muda Perakaunan dari Universiti Malaya dan ialah Akauntan Awam Bertauliah (MICPA) serta Akauntan Bertauliah (MIA).',
      ),
    ],
    portrait: portrait('zeid-abdul-razak', '2025-07/Zeid_new_2025a%20copy.jpg'),
  }),
  management({
    id: 'management-bryan-john-thompson',
    name: 'Bryan John Thompson',
    title: b('Chief Airports Officer', 'Ketua Pegawai Lapangan Terbang'),
    appointed: '2025-05-09',
    bio: [
      b(
        'Chief Airports Officer since 9 May 2025, overseeing the growth and operations of the Group’s airports in Malaysia. He brings over 30 years of international experience in airport development, operations and leadership across the Middle East and North Africa, Asia Pacific and Africa.',
        'Ketua Pegawai Lapangan Terbang sejak 9 Mei 2025, menyelia pertumbuhan dan operasi lapangan terbang Kumpulan di Malaysia. Beliau membawa lebih 30 tahun pengalaman antarabangsa dalam pembangunan, operasi dan kepimpinan lapangan terbang di Timur Tengah dan Afrika Utara, Asia Pasifik dan Afrika.',
      ),
      b(
        'He was Senior Vice President, Aviation, and Regional Director for MENA Aviation at AECOM, an Operating Partner for GIP, and Executive Director, Airports, at Neom Airports. He was also CEO of Abu Dhabi Airports Corporation and held senior roles at Dubai, Mumbai, Melbourne and Johannesburg airports.',
        'Beliau pernah menjadi Naib Presiden Kanan, Penerbangan, dan Pengarah Serantau Penerbangan MENA di AECOM, Rakan Kongsi Operasi bagi GIP, dan Pengarah Eksekutif, Lapangan Terbang, di Neom Airports. Beliau juga Ketua Pegawai Eksekutif Abu Dhabi Airports Corporation dan memegang jawatan kanan di lapangan terbang Dubai, Mumbai, Melbourne dan Johannesburg.',
      ),
      b(
        'He holds an MBA from the University of South Africa, has served on the ACI Global Board and chaired the ACI World Operations, Safety and Technical Standing Committee.',
        'Beliau memiliki MBA dari University of South Africa, pernah menganggotai Lembaga Global ACI dan mempengerusikan Jawatankuasa Tetap Operasi, Keselamatan dan Teknikal ACI World.',
      ),
    ],
    portrait: portrait('bryan-john-thompson', '2025-12/Profile%20Photo%20%E2%80%93%20Bryan%20John%20Thompson.jpg'),
  }),
  management({
    id: 'management-nadiah-tan-abdullah',
    name: 'Nadiah Tan Abdullah',
    title: b('Chief Human Capital Officer', 'Ketua Pegawai Modal Insan'),
    appointed: '2024-04-01',
    bio: [
      b(
        'Chief Human Capital Officer since 1 April 2024. She has more than 20 years of experience in human resources, focused on organisational development and change management, with local and Fortune 500 multinational companies, and has won regional and international awards.',
        'Ketua Pegawai Modal Insan sejak 1 April 2024. Beliau mempunyai lebih 20 tahun pengalaman dalam sumber manusia, tertumpu pada pembangunan organisasi dan pengurusan perubahan, bersama syarikat tempatan dan multinasional Fortune 500, serta telah memenangi anugerah serantau dan antarabangsa.',
      ),
      b(
        'Her work has linked business results with people strategies, shaped organisational structures, attracted talent and built development channels for employees. She holds a BA in International Relations from Staffordshire University.',
        'Kerjanya menghubungkan hasil perniagaan dengan strategi warga kerja, membentuk struktur organisasi, menarik bakat dan membina saluran pembangunan untuk pekerja. Beliau memiliki Ijazah Sarjana Muda Sastera dalam Hubungan Antarabangsa dari Staffordshire University.',
      ),
    ],
    portrait: portrait('nadiah-tan-abdullah', '2026-01/SMT%20Profile%20website.png'),
  }),
  management({
    id: 'management-steven-andersen',
    name: 'Steven Andersen',
    title: b('Chief Development Officer', 'Ketua Pegawai Pembangunan'),
    appointed: '2025-08-06',
    bio: [
      b(
        'Chief Development Officer since 6 August 2025, leading Group-wide strategic development, airport infrastructure planning and major capital programmes.',
        'Ketua Pegawai Pembangunan sejak 6 Ogos 2025, menerajui pembangunan strategik seluruh Kumpulan, perancangan infrastruktur lapangan terbang dan program modal utama.',
      ),
      b(
        'He has over 20 years of international experience in aviation and infrastructure across the Middle East, Europe and North America, including senior roles in airport development, infrastructure delivery and multi-airport operations.',
        'Beliau mempunyai lebih 20 tahun pengalaman antarabangsa dalam penerbangan dan infrastruktur di Timur Tengah, Eropah dan Amerika Utara, termasuk jawatan kanan dalam pembangunan lapangan terbang, penyampaian infrastruktur dan operasi pelbagai lapangan terbang.',
      ),
    ],
    portrait: portrait('steven-andersen', '2026-01/Steven%20Andersen%2C%20Chief%20Development%20Officer.jpeg'),
  }),
  management({
    id: 'management-kamaruzzaman-razali',
    name: 'Kamaruzzaman Razali',
    title: b('Chief Operating Officer, Malaysia Airports Sdn Bhd', 'Ketua Pegawai Operasi, Malaysia Airports Sdn Bhd'),
    appointed: '2025-05-09',
    bio: [
      b(
        'Appointed Chief Operations Officer of Malaysia Airports Sdn Bhd (MASB) on 9 May 2025. He was previously Senior General Manager of MASB, overseeing every airport in Malaysia except KLIA Terminal 1 and Terminal 2, and earlier managed Kota Kinabalu, Miri, Kota Bharu and Kuala Terengganu airports.',
        'Dilantik sebagai Ketua Pegawai Operasi Malaysia Airports Sdn Bhd (MASB) pada 9 Mei 2025. Sebelum ini beliau Pengurus Besar Kanan MASB, menyelia semua lapangan terbang di Malaysia kecuali Terminal 1 dan Terminal 2 KLIA, dan pernah mengurus lapangan terbang Kota Kinabalu, Miri, Kota Bharu dan Kuala Terengganu.',
      ),
      b(
        'He began his career in 1984 with the Department of Civil Aviation (now CAAM) at the then Sultan Ismail Airport, Johor Bahru, and joined the KLIA team in 2000. He holds a degree in Business Administration from MARA University of Technology and a Diploma in Airport Management from the National University of Singapore, and is an ICAO-accredited International Airport Professional.',
        'Beliau memulakan kerjaya pada 1984 di Jabatan Penerbangan Awam (kini CAAM) di Lapangan Terbang Sultan Ismail, Johor Bahru, dan menyertai pasukan KLIA pada 2000. Beliau memiliki ijazah Pentadbiran Perniagaan dari Universiti Teknologi MARA dan Diploma Pengurusan Lapangan Terbang dari National University of Singapore, serta diiktiraf sebagai International Airport Professional oleh ICAO.',
      ),
    ],
    portrait: portrait('kamaruzzaman-razali', '2025-06/Kamaruzzaman_new_2025.jpg'),
  }),
  management({
    id: 'management-adam-nicholas-wilson',
    name: 'Adam Nicholas Wilson',
    title: b('Chief Operating Officer, KL International Airport', 'Ketua Pegawai Operasi, Lapangan Terbang Antarabangsa KL'),
    bio: [
      b(
        'Joined Malaysia Airports as Chief Operations Officer on 17 September 2025, responsible for operational efficiency, safety and the passenger experience, and for digitalisation, automation and operational transformation.',
        'Menyertai Malaysia Airports sebagai Ketua Pegawai Operasi pada 17 September 2025, bertanggungjawab atas kecekapan operasi, keselamatan dan pengalaman penumpang, serta pendigitalan, automasi dan transformasi operasi.',
      ),
      b(
        'He was previously Chief Operating Officer at Edinburgh Airport and has held senior roles in multi-terminal airport operations and aviation projects across Europe and the UK. He holds a BA in English Literature from University College London and an MA in Defence and International Affairs from King’s College London, and is certified by the UK Civil Aviation Authority as an Accountable Manager, Security Manager and Threat Assessor.',
        'Sebelum ini beliau Ketua Pegawai Operasi di Lapangan Terbang Edinburgh dan pernah memegang jawatan kanan dalam operasi lapangan terbang berbilang terminal dan projek penerbangan di Eropah dan UK. Beliau memiliki Ijazah Sarjana Muda Sastera dalam Kesusasteraan Inggeris dari University College London dan Sarjana Sastera dalam Pertahanan dan Hal Ehwal Antarabangsa dari King’s College London, serta diperakui oleh Pihak Berkuasa Penerbangan Awam UK sebagai Accountable Manager, Security Manager dan Threat Assessor.',
      ),
    ],
    portrait: portrait('adam-nicholas-wilson', '2026-07/Adam%20COO%20SMT%20Profile%20Website.png'),
  }),
  management({
    id: 'management-vijaykumar-dayinde',
    name: 'Vijaykumar Dayinde',
    title: b('Chief Information Officer', 'Ketua Pegawai Maklumat'),
    appointed: '2022-11-01',
    bio: [
      b(
        'Chief Information Officer since 1 November 2022. He is a telecommunications IT planning, implementation and operations specialist with over 19 years of experience with system integrators and service providers, from 2G to 4G.',
        'Ketua Pegawai Maklumat sejak 1 November 2022. Beliau pakar perancangan, pelaksanaan dan operasi IT telekomunikasi dengan lebih 19 tahun pengalaman di pihak penyepadu sistem dan penyedia perkhidmatan, dari 2G hingga 4G.',
      ),
      b(
        'He was previously Head of Data Science & Solutions, and earlier Head of IT Development, at Celcom Axiata Bhd. He holds an MBA from Sikkim Manipal University, a Master of Computer Applications from Manipal University, an MSc in Mathematics from Osmania University and a BSc (Computer) from Nagarjuna University.',
        'Sebelum ini beliau Ketua Sains Data & Penyelesaian, dan sebelum itu Ketua Pembangunan IT, di Celcom Axiata Bhd. Beliau memiliki MBA dari Sikkim Manipal University, Sarjana Aplikasi Komputer dari Manipal University, Sarjana Sains Matematik dari Osmania University dan Ijazah Sarjana Muda Sains (Komputer) dari Nagarjuna University.',
      ),
    ],
    portrait: portrait('vijaykumar-dayinde', 'corporate-prod-cms/SMT%20Profile%20website%20(9).png'),
  }),
  management({
    id: 'management-azita-mohamed-tahir',
    name: 'Sr Azita Mohamed Tahir',
    title: b('Chief Procurement Officer', 'Ketua Pegawai Perolehan'),
    appointed: '2025-01-01',
    bio: [
      b(
        'Chief Procurement Officer since 1 January 2025. She previously led procurement and contract management for major infrastructure projects at PLUS Malaysia Berhad and Mass Rapid Transit Corporation Berhad, covering all MRT lines and the Johor Bahru–Singapore RTS.',
        'Ketua Pegawai Perolehan sejak 1 Januari 2025. Sebelum ini beliau mengetuai perolehan dan pengurusan kontrak bagi projek infrastruktur utama di PLUS Malaysia Berhad dan Mass Rapid Transit Corporation Berhad, merangkumi semua laluan MRT dan RTS Johor Bahru–Singapura.',
      ),
      b(
        'She has over 34 years of experience in procurement, contract management and arbitration, and is a certified Six Sigma Black Belt. She holds an MBA from Victoria University, a BSc in Quantity Surveying from the University of Salford and a Postgraduate Diploma in Arbitration from the University College of Estate Management, and is a Registered Consultant Quantity Surveyor.',
        'Beliau mempunyai lebih 34 tahun pengalaman dalam perolehan, pengurusan kontrak dan timbang tara, dan ialah Six Sigma Black Belt bertauliah. Beliau memiliki MBA dari Victoria University, Ijazah Sarjana Muda Sains dalam Ukur Bahan dari University of Salford dan Diploma Lepasan Ijazah Timbang Tara dari University College of Estate Management, serta ialah Juruukur Bahan Perunding Berdaftar.',
      ),
    ],
    portrait: portrait('azita-mohamed-tahir', '2025-11/AZITA%20%281%29.png'),
  }),
  management({
    id: 'management-nathalie-catharina-jongma',
    name: 'Nathalie Catharina Jongma',
    title: b('Chief Aviation Development Officer', 'Ketua Pegawai Pembangunan Penerbangan'),
    appointed: '2026-08',
    bio: [
      b(
        'Joined Malaysia Airports as Chief Aviation Development Officer in August 2026, leading airline partnerships, new air services and passenger and cargo connectivity across Malaysia.',
        'Menyertai Malaysia Airports sebagai Ketua Pegawai Pembangunan Penerbangan pada Ogos 2026, menerajui perkongsian syarikat penerbangan, perkhidmatan udara baharu serta hubungan penumpang dan kargo di seluruh Malaysia.',
      ),
      b(
        'She has 20 years of international experience in aviation, airport strategy and air service development, including leadership positions at Abu Dhabi Airports and Dubai Airports. She holds a BTS in Management (Inbound Tourism), is a Lean Six Sigma Green Belt and took part in the ICAO-ACI Airport Management Professional Accreditation Programme.',
        'Beliau mempunyai 20 tahun pengalaman antarabangsa dalam penerbangan, strategi lapangan terbang dan pembangunan perkhidmatan udara, termasuk jawatan kepimpinan di Abu Dhabi Airports dan Dubai Airports. Beliau memiliki BTS dalam Pengurusan (Pelancongan Masuk), ialah Lean Six Sigma Green Belt dan menyertai Program Akreditasi Profesional Pengurusan Lapangan Terbang ICAO-ACI.',
      ),
    ],
    portrait: portrait('nathalie-catharina-jongma', 'corporate-prod-cms/SMT%20Profile%20website%20(6).png'),
  }),
  management({
    id: 'management-ahmad-zaky-ismail',
    name: 'Ahmad Zaky Ismail',
    title: b('Chief Legal Officer', 'Ketua Pegawai Undang-undang'),
    appointed: '2025-12-01',
    bio: [
      b(
        'Chief Legal Officer since 1 December 2025, reporting to the Managing Director. He brings over 33 years of legal experience in corporate law, governance, compliance and international advisory work.',
        'Ketua Pegawai Undang-undang sejak 1 Disember 2025, melapor kepada Pengarah Urusan. Beliau membawa lebih 33 tahun pengalaman perundangan dalam undang-undang korporat, tadbir urus, pematuhan dan khidmat nasihat antarabangsa.',
      ),
      b(
        'He spent more than 15 years in the Middle East, as Legal Counsel at Miahona Company and General Legal Counsel at Saudi Aramco Jubail Refinery Company (SASREF), and in Bahrain as Legal Advisor to the Information and eGovernment Authority. He has been a member of the International Bar Association, the Saudi Bar Association and the Malaysian Bar.',
        'Beliau berkhidmat lebih 15 tahun di Timur Tengah, sebagai Penasihat Undang-undang di Miahona Company dan Ketua Penasihat Undang-undang di Saudi Aramco Jubail Refinery Company (SASREF), dan di Bahrain sebagai Penasihat Undang-undang kepada Information and eGovernment Authority. Beliau pernah menjadi ahli International Bar Association, Saudi Bar Association dan Badan Peguam Malaysia.',
      ),
    ],
    portrait: portrait('ahmad-zaky-ismail', 'corporate-prod-cms/SMT%20Profile%20website%20(10).png'),
  }),
  management({
    id: 'management-maureen-mary-bannerman',
    name: 'Maureen Mary Bannerman',
    title: b('Chief Commercial Officer', 'Ketua Pegawai Komersial'),
    appointed: '2026-10-01',
    bio: [
      b(
        'Chief Commercial Officer since 1 October 2026, with commercial leadership experience across aviation and transport in commercial performance, strategic partnerships and customer experience.',
        'Ketua Pegawai Komersial sejak 1 Oktober 2026, dengan pengalaman kepimpinan komersial dalam penerbangan dan pengangkutan, meliputi prestasi komersial, perkongsian strategik dan pengalaman pelanggan.',
      ),
      b(
        'She was previously Chief Commercial Officer at Abu Dhabi Airports, where she played a key role in the commercial launch of Zayed International Airport, and held a senior commercial role at Dubai International Airport, leading the transformation of its retail, commercial and food and beverage concessions.',
        'Sebelum ini beliau Ketua Pegawai Komersial di Abu Dhabi Airports, tempat beliau memainkan peranan penting dalam pelancaran komersial Lapangan Terbang Antarabangsa Zayed, dan memegang jawatan komersial kanan di Lapangan Terbang Antarabangsa Dubai, menerajui transformasi konsesi runcit, komersial serta makanan dan minumannya.',
      ),
    ],
    portrait: portrait('maureen-mary-bannerman', 'corporate-prod-cms/SMT%20Profile%20website%20(11).png'),
  }),
  management({
    id: 'management-tuan-farezuddeen-ahmad-tuan-ibrahim',
    name: 'Ts. Tuan Farezuddeen Ahmad Tuan Ibrahim',
    title: b('Chief Transformation Officer, Malaysia Airports Sdn Bhd', 'Ketua Pegawai Transformasi, Malaysia Airports Sdn Bhd'),
    appointed: '2026-11-16',
    bio: [
      b(
        'Chief Transformation Officer of Malaysia Airports Sdn Bhd since 16 November 2026, reporting to the Chief Airports Officer and working with MASB’s Chief Operating Officer on the organisation’s strategic transformation.',
        'Ketua Pegawai Transformasi Malaysia Airports Sdn Bhd sejak 16 November 2026, melapor kepada Ketua Pegawai Lapangan Terbang dan bekerjasama dengan Ketua Pegawai Operasi MASB dalam transformasi strategik organisasi.',
      ),
      b(
        'He brings over 25 years of experience across infrastructure and facilities management, healthcare support services, construction and business transformation, in Malaysia and internationally. An engineer by training, he is a registered Professional Technologist.',
        'Beliau membawa lebih 25 tahun pengalaman dalam pengurusan infrastruktur dan fasiliti, perkhidmatan sokongan kesihatan, pembinaan dan transformasi perniagaan, di Malaysia dan di peringkat antarabangsa. Seorang jurutera dari segi latihan, beliau ialah Teknologis Profesional berdaftar.',
      ),
    ],
    portrait: portrait('tuan-farezuddeen-ahmad-tuan-ibrahim', 'corporate-prod-cms/SMT%20CTO%20Profile%20website%20V2%20(2)(1).png'),
  }),
  management({
    id: 'management-hani-ezra-hussin',
    name: 'Hani Ezra Hussin',
    title: b('Deputy Chief Commercial Officer', 'Timbalan Ketua Pegawai Komersial'),
    bio: [
      b(
        'Joined Malaysia Airports in 2016, served as General Manager, Commercial Business, and became Senior General Manager, Commercial Services, on 1 June 2021. She has led the Commercial Reset initiative to strengthen the airports’ retail offer, including the annual License To Win shopping programme.',
        'Menyertai Malaysia Airports pada 2016, berkhidmat sebagai Pengurus Besar, Perniagaan Komersial, dan menjadi Pengurus Besar Kanan, Perkhidmatan Komersial, pada 1 Jun 2021. Beliau menerajui inisiatif Commercial Reset untuk memperkukuh tawaran runcit lapangan terbang, termasuk program beli-belah tahunan License To Win.',
      ),
      b(
        'She has over 20 years of experience in retail, marketing and branding, beginning in fast-moving consumer goods in 1997 and joining Suria KLCC in 2003. She graduated from the Chartered Institute of Marketing (UK) and holds an MBA from the University of Dubuque.',
        'Beliau mempunyai lebih 20 tahun pengalaman dalam runcit, pemasaran dan penjenamaan, bermula dalam industri barangan pengguna pantas pada 1997 dan menyertai Suria KLCC pada 2003. Beliau lulusan Chartered Institute of Marketing (UK) dan memiliki MBA dari University of Dubuque.',
      ),
    ],
    portrait: portrait('hani-ezra-hussin', '2025-06/Hani_new_2025.jpg'),
  }),
  management({
    id: 'management-mohammad-faiz-mariman',
    name: 'Mohammad Faiz Mariman',
    title: b('Head, Group Safety', 'Ketua, Keselamatan Kumpulan'),
    appointed: '2026-01-01',
    bio: [
      b(
        'Head, Group Safety since 1 January 2026, leading safety governance, risk identification and emergency management.',
        'Ketua, Keselamatan Kumpulan sejak 1 Januari 2026, menerajui tadbir urus keselamatan, pengenalpastian risiko dan pengurusan kecemasan.',
      ),
      b(
        'He was previously Head of HSE (Upstream Malaysia) at SD Guthrie Berhad and Regional Manager at Graymont, with over 17 years of safety management in high-risk environments across Southeast Asia. He holds an MBA from Edinburgh Business School and a Bachelor of Quantity Surveying from Universiti Teknologi Malaysia, and is a DOSH-certified Competent Safety & Health Officer.',
        'Sebelum ini beliau Ketua HSE (Huluan Malaysia) di SD Guthrie Berhad dan Pengurus Serantau di Graymont, dengan lebih 17 tahun pengalaman pengurusan keselamatan dalam persekitaran berisiko tinggi di Asia Tenggara. Beliau memiliki MBA dari Edinburgh Business School dan Ijazah Sarjana Muda Ukur Bahan dari Universiti Teknologi Malaysia, serta ialah Pegawai Keselamatan & Kesihatan Kompeten yang diperakui JKKP (DOSH).',
      ),
    ],
    portrait: portrait('mohammad-faiz-mariman', '2026-07/Faiz%20Head%2C%20Group%20Safety%20SMT%20Profile%20website.png'),
  }),
  management({
    id: 'management-lim-wai-yin',
    name: 'Lim Wai Yin',
    title: b('General Manager, Risk Management & Compliance', 'Pengurus Besar, Pengurusan Risiko & Pematuhan'),
    appointed: '2024-06-01',
    bio: [
      b(
        'General Manager of Risk Management & Compliance since 1 June 2024. He has over 20 years of experience in risk management, internal audit, process improvement and business continuity, including 14 years in assurance, resilience and risk consulting with a Big Four firm.',
        'Pengurus Besar Pengurusan Risiko & Pematuhan sejak 1 Jun 2024. Beliau mempunyai lebih 20 tahun pengalaman dalam pengurusan risiko, audit dalaman, penambahbaikan proses dan kesinambungan perniagaan, termasuk 14 tahun dalam khidmat jaminan, daya tahan dan perundingan risiko bersama sebuah firma Big Four.',
      ),
      b(
        'He holds a BSc in Finance and Accounting from the University of London External Programme.',
        'Beliau memiliki Ijazah Sarjana Muda Sains dalam Kewangan dan Perakaunan dari University of London External Programme.',
      ),
    ],
    portrait: portrait('lim-wai-yin', '2025-06/11.%20Lim%20Wai%20Yin_new_2025%20copy.jpg'),
  }),
  management({
    id: 'management-shukreen-ma',
    name: 'Shukreen Ma',
    title: b('General Manager, Corporate Communications', 'Pengurus Besar, Komunikasi Korporat'),
    appointed: '2023-05-01',
    bio: [
      b(
        'General Manager of Corporate Communications since 1 May 2023, with over two decades in broadcasting, public relations, corporate affairs, strategic communications and culture transformation.',
        'Pengurus Besar Komunikasi Korporat sejak 1 Mei 2023, dengan lebih dua dekad pengalaman dalam penyiaran, perhubungan awam, hal ehwal korporat, komunikasi strategik dan transformasi budaya.',
      ),
      b(
        'She began in broadcasting at Media Prima, moved to public relations consulting, and spent 12 years at PETRONAS, including communications and culture transformation in the Office of the Group President and CEO. She was later Vice President of Strategic Communications at Bursa Malaysia (2018) and led Group Corporate Communications at Tenaga Nasional Berhad (2021). She holds a BSc in Psychology and Communications from HELP Institute.',
        'Beliau bermula dalam penyiaran di Media Prima, beralih ke perundingan perhubungan awam, dan berkhidmat 12 tahun di PETRONAS, termasuk komunikasi dan transformasi budaya di Pejabat Presiden dan Ketua Pegawai Eksekutif Kumpulan. Beliau kemudian Naib Presiden Komunikasi Strategik di Bursa Malaysia (2018) dan mengetuai Komunikasi Korporat Kumpulan di Tenaga Nasional Berhad (2021). Beliau memiliki Ijazah Sarjana Muda Sains dalam Psikologi dan Komunikasi dari HELP Institute.',
      ),
    ],
    portrait: portrait('shukreen-ma', '2025-06/Shukreen_new_2025.jpg'),
  }),
  management({
    id: 'management-mohammad-hanizal-abdul-hamid',
    name: 'Mohammad Hanizal Abdul Hamid',
    title: b('General Manager, Stakeholder Relations & Regulatory Affairs', 'Pengurus Besar, Hubungan Pihak Berkepentingan & Hal Ehwal Kawal Selia'),
    appointed: '2024-10-14',
    bio: [
      b(
        'General Manager of Stakeholder Relations and Regulatory Affairs since 14 October 2024, with over 30 years in government and stakeholder relations, regulatory development and public sector initiatives.',
        'Pengurus Besar Hubungan Pihak Berkepentingan dan Hal Ehwal Kawal Selia sejak 14 Oktober 2024, dengan lebih 30 tahun pengalaman dalam hubungan kerajaan dan pihak berkepentingan, pembangunan kawal selia dan inisiatif sektor awam.',
      ),
      b(
        'He was most recently Senior General Manager at Angkatan Koperasi Kebangsaan Malaysia (ANGKASA), and earlier worked on regulatory management and postal reform at Pos Malaysia, on government digital transformation at MDEC, and as Trade Advisor at the French Embassy in Malaysia. He holds a Master’s degree in International Business from Universite du Havre.',
        'Terkini beliau Pengurus Besar Kanan di Angkatan Koperasi Kebangsaan Malaysia (ANGKASA), dan sebelum itu terlibat dalam pengurusan kawal selia dan reformasi pos di Pos Malaysia, transformasi digital kerajaan di MDEC, dan sebagai Penasihat Perdagangan di Kedutaan Perancis di Malaysia. Beliau memiliki Ijazah Sarjana Perniagaan Antarabangsa dari Universite du Havre.',
      ),
    ],
    portrait: portrait('mohammad-hanizal-abdul-hamid', '2025-06/13.%20Hanizal_new_2025.jpg'),
  }),
];

export const LEADERS: readonly Leader[] = [...BOARD, ...MANAGEMENT];

/** The Chairman and the Managing Director: the two the page gives more room. */
export const LEAD_LEADER_IDS = ['board-azmil-khalid', 'board-mohd-izani-ghani'] as const;

/** Every portrait file once (the Managing Director appears in both groups with one portrait). */
export const LEADERSHIP_PORTRAITS: readonly LeaderPortrait[] = LEADERS.flatMap((leader) => (leader.portrait ? [leader.portrait] : [])).filter(
  (item, index, all) => all.findIndex((other) => other.src === item.src) === index,
);

/** Committee members, chair first, in the Board's published order. */
export function committeeMembers(id: BoardCommitteeId): { leader: Leader; role: 'chair' | 'member' }[] {
  const rows = BOARD.flatMap((leader) => (leader.committees ?? []).filter((item) => item.committee === id).map((item) => ({ leader, role: item.role })));
  return [...rows.filter((row) => row.role === 'chair'), ...rows.filter((row) => row.role === 'member')];
}
