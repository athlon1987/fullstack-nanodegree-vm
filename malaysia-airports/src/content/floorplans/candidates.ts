/**
 * Floor-plan candidates for Penang, Langkawi, Kota Kinabalu and Kuching (round 11).
 *
 * Malaysia Airports publishes, for these airports, the level and area of a few facilities (its
 * Facilities pages), some lost-and-found and car-rental details, and no shop listing (its Shop & Dine
 * pages exist for KLIA only) and no floor-plan drawing. That is enough to draw each published level
 * as a few areas and to place the facilities inside them, so the data is here, validated by
 * `floor-plans.test.ts`, but NOT registered in the airports' `maps`: registering one turns on the
 * airport's map section (`sectionsForContent`) and changes its section pages, which is the
 * interface's decision. Every point sits inside its published area (`precision: 'zone'`) or near a
 * published landmark (`'landmark'`).
 */
import { createEdgeBuilder } from '@/lib/map/build';
import { lt, type LocalizedText, type MapListing, type MapModel, type MapNode, type MapPoi, type MapPoiKind, type MapZone } from '../types';
import { layoutArea } from './layout';
import { cat, FLOOR_PLAN_BASIS, type FloorLink } from './shared';

interface CandidateZone {
  id: string;
  level: string;
  name: LocalizedText;
  kind: MapZone['kind'];
  rect: [x: number, y: number, width: number, height: number];
  published: string[];
  sources: string[];
}

interface CandidatePlace {
  id: string;
  zone: string;
  kind: MapPoiKind;
  name: LocalizedText;
  location: LocalizedText;
  sources: string[];
  landmark?: LocalizedText;
  brand?: true;
  category?: LocalizedText;
  lots?: string[];
  side?: 'landside' | 'airside';
}

interface CandidateSpec {
  id: string;
  airport: string;
  name: LocalizedText;
  levels: { id: string; name: LocalizedText; order: number; note?: LocalizedText; published: string[]; sources: string[] }[];
  zones: CandidateZone[];
  places: CandidatePlace[];
  unplaced: MapListing[];
  sources: string[];
}

/**
 * Places points centred in their zone (`layoutArea`), a hub at the zone's top-left, zones chained per level,
 * and a lift core per level for the walk graph (where the lifts are is not published: nodes only,
 * never drawn or listed).
 */
function buildCandidate(spec: CandidateSpec): MapModel {
  const nodes: MapNode[] = [];
  const pois: MapPoi[] = [];
  const links: FloorLink[] = [];
  const hub = (zone: CandidateZone) => `${zone.id}-hub`;
  for (const zone of spec.zones) {
    const [x, y, width, height] = zone.rect;
    nodes.push({ id: hub(zone), level: zone.level, x: x + 14, y: y + 14 });
    const places = spec.places.filter((place) => place.zone === zone.id);
    // Polish 0 (critique 11-0, blocker 2): centred in the area, 48 units from its walls; five or
    // fewer on its centre line (`layoutArea`). Was a grid from the area's top-left corner.
    const spots = layoutArea({ type: 'rect', x, y, width, height }, places.length);
    places.forEach((place, index) => {
      const { x: px, y: py } = spots[index];
      const { zone: zoneId, landmark, ...rest } = place;
      pois.push({ ...rest, level: zone.level, zone: zoneId, x: px, y: py, ...(landmark ? { landmark, precision: 'landmark' } : { precision: 'zone' }), provenance: 'official', node: place.id });
      nodes.push({ id: place.id, level: zone.level, x: px, y: py });
      links.push([place.id, hub(zone)]);
    });
  }
  const levelLifts: string[] = [];
  for (const level of spec.levels) {
    const zones = spec.zones.filter((zone) => zone.level === level.id);
    zones.slice(1).forEach((zone, index) => links.push([hub(zones[index]), hub(zone)]));
    if (spec.levels.length > 1 && zones[0]) {
      const [x, y, width, height] = zones[0].rect;
      const id = `${spec.airport}-${level.id.toLowerCase()}-lifts`;
      nodes.push({ id, level: level.id, x: x + width - 16, y: y + height - 16 });
      links.push([id, hub(zones[0])]);
      levelLifts.push(id);
    }
  }
  levelLifts.slice(1).forEach((id, index) => links.push([levelLifts[index], id, { kind: 'lift', metres: 5, fixedMinutes: 1 }]));
  const edge = createEdgeBuilder(nodes);
  return {
    id: spec.id,
    airport: spec.airport,
    terminal: 'MAIN',
    name: spec.name,
    schematic: true,
    note: lt(
      'A schematic floor plan, not to scale, drawn from the few locations Malaysia Airports publishes for this airport. Facilities sit inside their published area; walking times are illustrative. For navigation use the signs in the terminal.',
      'Pelan lantai skematik, bukan mengikut skala, dilukis daripada beberapa lokasi yang diterbitkan oleh Malaysia Airports bagi lapangan terbang ini. Kemudahan diletakkan dalam kawasan yang diterbitkan; masa berjalan adalah ilustrasi. Untuk navigasi, ikut papan tanda di terminal.',
    ),
    basis: FLOOR_PLAN_BASIS,
    levels: spec.levels,
    zones: spec.zones.map(({ rect: [x, y, width, height], ...zone }) => ({ ...zone, shape: { type: 'rect', x, y, width, height } })),
    pois,
    nodes,
    edges: links.map(([from, to, options]) => edge(from, to, options)),
    unplaced: spec.unplaced,
    asOf: '2026-12-05',
    sources: spec.sources,
  };
}

const rental = (airport: string, sourceId: string, names: string[]): MapListing[] =>
  names.map((name) => ({
    id: `${airport}-car-rental-${name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
    name: lt(name),
    brand: true,
    kind: 'car-rental',
    category: cat('car-rental'),
    location: lt('Location not published (Malaysia Airports lists the company name only)', 'Lokasi tidak diterbitkan (Malaysia Airports menyenaraikan nama syarikat sahaja)'),
    sources: [sourceId],
  }));

/* ---------------------------------------------------------------------------------------------
 * Penang International Airport
 * ------------------------------------------------------------------------------------------- */
const PEN_FAC = ['mahb-penang-facilities-locations'];
const PEN = buildCandidate({
  id: 'pen-floor-plan',
  airport: 'pen',
  name: lt('Penang International Airport floor plan (schematic)', 'Pelan lantai Lapangan Terbang Antarabangsa Pulau Pinang (skematik)'),
  levels: [
    { id: 'L2', name: lt('Level 2: public concourse', 'Aras 2: ruang legar awam'), order: 20, published: ['Level 2, Public Concourse'], sources: PEN_FAC },
    {
      id: 'DEP',
      name: lt('Departure areas', 'Kawasan berlepas'),
      order: 15,
      note: lt('Malaysia Airports names the domestic and international departure areas without their level.', 'Malaysia Airports menamakan kawasan berlepas domestik dan antarabangsa tanpa arasnya.'),
      published: ['Domestic Departure', 'International Departure'],
      sources: PEN_FAC,
    },
    { id: 'L1', name: lt('Level 1: arrival concourse', 'Aras 1: ruang legar ketibaan'), order: 10, published: ['Level 1, Arrival Concourse'], sources: PEN_FAC },
  ],
  zones: [
    { id: 'pen-l2-public', level: 'L2', name: lt('Public concourse', 'Ruang legar awam'), kind: 'landside', rect: [100, 160, 800, 280], published: ['Level 2, Public Concourse'], sources: PEN_FAC },
    { id: 'pen-dep-domestic', level: 'DEP', name: lt('Domestic departure area', 'Kawasan berlepas domestik'), kind: 'link', rect: [60, 140, 420, 320], published: ['Domestic Departure', 'Gate B7 Domestic Departure'], sources: PEN_FAC },
    { id: 'pen-dep-international', level: 'DEP', name: lt('International departure area', 'Kawasan berlepas antarabangsa'), kind: 'link', rect: [520, 140, 420, 320], published: ['International Departure'], sources: PEN_FAC },
    { id: 'pen-l1-arrival', level: 'L1', name: lt('Arrival concourse', 'Ruang legar ketibaan'), kind: 'landside', rect: [100, 160, 800, 280], published: ['Level 1, Arrival Concourse', 'Arrival Concourse'], sources: PEN_FAC },
  ],
  places: [
    { id: 'pen-baby-care', zone: 'pen-l2-public', kind: 'nursing-room', name: lt('Baby care room', 'Bilik penjagaan bayi'), location: lt("Level 2, Public Concourse (behind McDonald's)", "Aras 2, Ruang Legar Awam (di belakang McDonald's)"), landmark: lt("McDonald's", "McDonald's"), sources: PEN_FAC },
    { id: 'pen-clinic', zone: 'pen-l1-arrival', kind: 'clinic', name: lt('Clinic', 'Klinik'), location: lt('Level 1, Arrival Concourse', 'Aras 1, Ruang Legar Ketibaan'), sources: PEN_FAC },
    { id: 'pen-prayer-room-arrival', zone: 'pen-l1-arrival', kind: 'prayer-room', name: lt('Prayer room (arrival concourse)', 'Surau (ruang legar ketibaan)'), location: lt('Arrival Concourse', 'Ruang Legar Ketibaan'), sources: PEN_FAC },
    { id: 'pen-children-playground', zone: 'pen-dep-domestic', kind: 'play-area', name: lt("Children's playground", 'Taman permainan kanak-kanak'), location: lt('Gate B7, Domestic Departure', 'Pintu B7, Berlepas Domestik'), landmark: lt('Gate B7', 'Pintu B7'), sources: PEN_FAC },
    { id: 'pen-charging-domestic', zone: 'pen-dep-domestic', kind: 'charging', name: lt('Charging station (domestic departure)', 'Stesen mengecas (berlepas domestik)'), location: lt('Domestic Departure', 'Berlepas Domestik'), sources: PEN_FAC },
    { id: 'pen-prayer-room-domestic', zone: 'pen-dep-domestic', kind: 'prayer-room', name: lt('Prayer room (domestic departure)', 'Surau (berlepas domestik)'), location: lt('Domestic Departure', 'Berlepas Domestik'), sources: PEN_FAC },
    { id: 'pen-smoking-domestic', zone: 'pen-dep-domestic', kind: 'smoking', name: lt('Smoking lounge (domestic departure)', 'Ruang merokok (berlepas domestik)'), location: lt('Domestic Departure', 'Berlepas Domestik'), sources: PEN_FAC },
    { id: 'pen-charging-international', zone: 'pen-dep-international', kind: 'charging', name: lt('Charging station (international departure)', 'Stesen mengecas (berlepas antarabangsa)'), location: lt('International Departure', 'Berlepas Antarabangsa'), sources: PEN_FAC },
    { id: 'pen-prayer-room-international', zone: 'pen-dep-international', kind: 'prayer-room', name: lt('Prayer room (international departure)', 'Surau (berlepas antarabangsa)'), location: lt('International Departure', 'Berlepas Antarabangsa'), sources: PEN_FAC },
    { id: 'pen-smoking-international', zone: 'pen-dep-international', kind: 'smoking', name: lt('Smoking lounge (international departure)', 'Ruang merokok (berlepas antarabangsa)'), location: lt('International Departure', 'Berlepas Antarabangsa'), sources: PEN_FAC },
  ],
  unplaced: [
    { id: 'pen-shower', name: lt('Shower facility', 'Kemudahan mandi'), kind: 'shower', level: 'L2', location: lt('Level 2, CIC toilet (the area is not published)', 'Aras 2, tandas CIC (kawasannya tidak diterbitkan)'), sources: PEN_FAC },
    { id: 'pen-prayer-room-vip', name: lt('Prayer room (VIP room)', 'Surau (bilik VIP)'), kind: 'prayer-room', location: lt('VIP Room (location not published)', 'Bilik VIP (lokasi tidak diterbitkan)'), sources: PEN_FAC },
    { id: 'pen-lost-and-found', name: lt('Lost and found (Security Operations Centre)', 'Barang hilang dan dijumpai (Pusat Operasi Keselamatan)'), kind: 'lost-property', location: lt('Security Operations Centre (location not published)', 'Pusat Operasi Keselamatan (lokasi tidak diterbitkan)'), sources: ['mahb-penang-lost-and-found'] },
    ...rental('pen', 'mahb-penang-rental-services-list', ['Shangri La', 'Euro Rent A Car', 'S/Darby', 'Thrifty', 'Vagabond', 'New Bob Rent A Car', 'MayFlower', 'Sime Darby', 'DRB EZ Drive', 'AVIS', 'Insas Pacific', 'EuropeCar', 'Seraya Mutiara', 'Hawk Rent A Car', 'Kasina Baru', 'Paradise Travel', 'Pinang City']),
  ],
  sources: ['mahb-penang-facilities-locations', 'mahb-penang-lost-and-found', 'mahb-penang-rental-services-list'],
});

/* ---------------------------------------------------------------------------------------------
 * Langkawi International Airport (no level is published: one drawing for the terminal)
 * ------------------------------------------------------------------------------------------- */
const LGK_FAC = ['mahb-langkawi-facilities-locations'];
const LGK = buildCandidate({
  id: 'lgk-floor-plan',
  airport: 'lgk',
  name: lt('Langkawi International Airport floor plan (schematic)', 'Pelan lantai Lapangan Terbang Antarabangsa Langkawi (skematik)'),
  levels: [
    {
      id: 'MAIN',
      name: lt('Terminal', 'Terminal'),
      order: 10,
      note: lt('Malaysia Airports publishes the areas below without their levels.', 'Malaysia Airports menerbitkan kawasan di bawah tanpa arasnya.'),
      published: ['Public Concourse', 'Departure Hall', 'Domestic Departure Hall'],
      sources: LGK_FAC,
    },
  ],
  zones: [
    { id: 'lgk-public', level: 'MAIN', name: lt('Public concourse', 'Ruang legar awam'), kind: 'landside', rect: [60, 320, 880, 220], published: ['Public Concourse'], sources: LGK_FAC },
    { id: 'lgk-departure', level: 'MAIN', name: lt('Departure hall', 'Balai berlepas'), kind: 'link', rect: [60, 60, 880, 220], published: ['Departure Hall', 'Domestic Departure Hall'], sources: LGK_FAC },
  ],
  places: [
    { id: 'lgk-baby-care', zone: 'lgk-public', kind: 'nursing-room', name: lt('Baby care room', 'Bilik penjagaan bayi'), location: lt('Public Concourse', 'Ruang Legar Awam'), sources: LGK_FAC },
    { id: 'lgk-charging-public', zone: 'lgk-public', kind: 'charging', name: lt('Charging station (public concourse)', 'Stesen mengecas (ruang legar awam)'), location: lt('Public Concourse', 'Ruang Legar Awam'), sources: LGK_FAC },
    { id: 'lgk-prayer-room-public', zone: 'lgk-public', kind: 'prayer-room', name: lt('Prayer room (public concourse)', 'Surau (ruang legar awam)'), location: lt('Public Concourse', 'Ruang Legar Awam'), sources: LGK_FAC },
    { id: 'lgk-charging-departure', zone: 'lgk-departure', kind: 'charging', name: lt('Charging station (departure hall)', 'Stesen mengecas (balai berlepas)'), location: lt('Departure Hall', 'Balai Berlepas'), sources: LGK_FAC },
    { id: 'lgk-prayer-room-departure', zone: 'lgk-departure', kind: 'prayer-room', name: lt('Prayer room (domestic departure hall)', 'Surau (balai berlepas domestik)'), location: lt('Domestic Departure Hall', 'Balai Berlepas Domestik'), sources: LGK_FAC },
  ],
  unplaced: [
    { id: 'lgk-lost-and-found', name: lt('Lost and found (aviation security, Daily Pass Counter)', 'Barang hilang dan dijumpai (keselamatan penerbangan, Kaunter Pas Harian)'), kind: 'lost-property', location: lt('Daily Pass Counter (location not published)', 'Kaunter Pas Harian (lokasi tidak diterbitkan)'), sources: ['mahb-langkawi-lost-and-found'] },
    ...rental('lgk', 'mahb-langkawi-rental-services', ['FI Holidays Sdn Bhd', 'Rojam New Adventure Holidays Sdn Bhd', 'May Star Holidays (M) Sdn Bhd', 'Geopark Holidays Sdn Bhd', 'Waris Leisure Holidays', 'Heaven Holidays Sdn Bhd', 'Andaman World Holidays Sdn Bhd', 'IHL Explorer Sdn Bhd', 'Miesya Mesra Travel & Tours Sdn Bhd', 'Kasina Baru (M) Sdn Bhd', 'Awana Idaman Limo & Tours Sdn Bhd', 'Terbilang Travel & Tours Sdn Bhd', 'Ladybird Advertising Enterprise', 'Darul Aman Travel & Tours', 'Shahkawi Holiday Sdn Bhd', 'Kam Holidays Travel Sdn Bhd', 'EPTA Car Rental & Tours Sdn Bhd', 'Bin Ali Holidays Sdn Bhd', 'Langkawi Discovery Sdn Bhd', 'Indra Travel & Tours Sdn Bhd', 'Arisz Travel & Tours Sdn Bhd']),
  ],
  sources: ['mahb-langkawi-facilities-locations', 'mahb-langkawi-lost-and-found', 'mahb-langkawi-rental-services'],
});

/* ---------------------------------------------------------------------------------------------
 * Kota Kinabalu International Airport
 * ------------------------------------------------------------------------------------------- */
const BKI_FAC = ['mahb-kota-kinabalu-facilities-locations'];
const BKI_RENT = ['mahb-kota-kinabalu-rental-services'];
const BKI_COUNTERS: [string, string][] = [
  ['Shangri-la Tanjong Aru', 'C1'], ['Borneo Trail', 'C3'], ['AVIS Car Rental', 'C4'], ['Hertz Car Rental', 'C5'], ['EPTA Car Rental', 'C6'], ['GGTH Car Rental', 'C7'],
  ['Golden System Car Rental', 'C8'], ['KMT Global Rent A Car', 'C9'], ['Borneo Express Rent A Car', 'C10'], ['Sixt', 'C15'], ['Europcar', 'C16'], ['KA Rental & Tours', 'C17'],
];
const BKI = buildCandidate({
  id: 'bki-floor-plan',
  airport: 'bki',
  name: lt('Kota Kinabalu International Airport floor plan (schematic)', 'Pelan lantai Lapangan Terbang Antarabangsa Kota Kinabalu (skematik)'),
  levels: [
    { id: 'L3', name: lt('Level 3: public concourse and international departure', 'Aras 3: ruang legar awam dan berlepas antarabangsa'), order: 30, published: ['Level 3, Public Concourse', 'Level 3, International Departure'], sources: BKI_FAC },
    { id: 'L2', name: lt('Level 2: departure hall', 'Aras 2: balai berlepas'), order: 20, published: ['Level 2, Departure Hall'], sources: BKI_FAC },
    { id: 'L1', name: lt('Level 1: public concourse', 'Aras 1: ruang legar awam'), order: 10, published: ['Level 1, Public Concourse', 'Level 1 (Landside)'], sources: [...BKI_FAC, ...BKI_RENT] },
  ],
  zones: [
    { id: 'bki-l3-public', level: 'L3', name: lt('Public concourse', 'Ruang legar awam'), kind: 'landside', rect: [60, 320, 880, 220], published: ['Level 3, Public Concourse'], sources: BKI_FAC },
    { id: 'bki-l3-international', level: 'L3', name: lt('International departure', 'Berlepas antarabangsa'), kind: 'link', rect: [60, 60, 880, 220], published: ['Level 3, International Departure'], sources: BKI_FAC },
    { id: 'bki-l2-departure', level: 'L2', name: lt('Departure hall', 'Balai berlepas'), kind: 'link', rect: [60, 120, 880, 360], published: ['Level 2, Departure Hall', 'Level 2, Gate 2 & Gate 9, Departure Hall'], sources: BKI_FAC },
    { id: 'bki-l1-public', level: 'L1', name: lt('Public concourse (landside)', 'Ruang legar awam (kawasan awam)'), kind: 'landside', rect: [60, 120, 880, 360], published: ['Level 1, Public Concourse', 'Level 1 (Landside)'], sources: [...BKI_FAC, ...BKI_RENT] },
  ],
  places: [
    { id: 'bki-charging-l3', zone: 'bki-l3-public', kind: 'charging', name: lt('Charging station (Level 3)', 'Stesen mengecas (Aras 3)'), location: lt('Level 3, Public Concourse', 'Aras 3, Ruang Legar Awam'), sources: BKI_FAC },
    { id: 'bki-smoking-l3', zone: 'bki-l3-international', kind: 'smoking', name: lt('Smoking lounge', 'Ruang merokok'), location: lt('Level 3, International Departure', 'Aras 3, Berlepas Antarabangsa'), sources: BKI_FAC },
    { id: 'bki-baby-care', zone: 'bki-l2-departure', kind: 'nursing-room', name: lt('Baby care room', 'Bilik penjagaan bayi'), location: lt('Level 2, Departure Hall', 'Aras 2, Balai Berlepas'), sources: BKI_FAC },
    { id: 'bki-charging-l2', zone: 'bki-l2-departure', kind: 'charging', name: lt('Charging station (Level 2)', 'Stesen mengecas (Aras 2)'), location: lt('Level 2, Departure Hall', 'Aras 2, Balai Berlepas'), sources: BKI_FAC },
    { id: 'bki-prayer-room-gate-2', zone: 'bki-l2-departure', kind: 'prayer-room', name: lt('Prayer room (near Gate 2)', 'Surau (berhampiran Pintu 2)'), location: lt('Level 2, Gate 2, Departure Hall', 'Aras 2, Pintu 2, Balai Berlepas'), landmark: lt('Gate 2', 'Pintu 2'), sources: BKI_FAC },
    { id: 'bki-prayer-room-gate-9', zone: 'bki-l2-departure', kind: 'prayer-room', name: lt('Prayer room (near Gate 9)', 'Surau (berhampiran Pintu 9)'), location: lt('Level 2, Gate 9, Departure Hall', 'Aras 2, Pintu 9, Balai Berlepas'), landmark: lt('Gate 9', 'Pintu 9'), sources: BKI_FAC },
    { id: 'bki-clinic', zone: 'bki-l1-public', kind: 'clinic', name: lt('Clinic', 'Klinik'), location: lt('Level 1, Public Concourse', 'Aras 1, Ruang Legar Awam'), sources: BKI_FAC },
    { id: 'bki-prayer-room-l1', zone: 'bki-l1-public', kind: 'prayer-room', name: lt('Prayer room (Level 1)', 'Surau (Aras 1)'), location: lt('Level 1, Public Concourse', 'Aras 1, Ruang Legar Awam'), sources: BKI_FAC },
    ...BKI_COUNTERS.map(([name, counter]): CandidatePlace => ({
      id: `bki-car-rental-${counter.toLowerCase()}`,
      zone: 'bki-l1-public',
      kind: 'car-rental',
      name: lt(name),
      brand: true,
      category: cat('car-rental'),
      side: 'landside',
      lots: [`L1L02(${counter})`],
      location: lt(`Level 1 (Landside), L1L02(${counter})`, `Aras 1 (kawasan awam), L1L02(${counter})`),
      sources: BKI_RENT,
    })),
  ],
  unplaced: [
    { id: 'bki-prayer-room-l3', name: lt('Prayer room (Level 3)', 'Surau (Aras 3)'), kind: 'prayer-room', level: 'L3', location: lt('Level 3, near the Information Office (the area is not published)', 'Aras 3, berhampiran Pejabat Penerangan (kawasannya tidak diterbitkan)'), sources: BKI_FAC },
    {
      id: 'bki-lost-and-found-centre',
      name: lt('Lost and Found Centre', 'Pusat Barang Hilang dan Dijumpai'),
      kind: 'lost-property',
      location: lt('Not placed: the page gives "Level 3, Departure Hall (near check-in Counter Z)", word for word the klia2 text', 'Tidak diletakkan: halaman ini memberi "Level 3, Departure Hall (near check-in Counter Z)", sama seperti teks klia2'),
      sources: ['mahb-kota-kinabalu-lost-and-found'],
    },
    { id: 'bki-airline-lost-and-found', name: lt('Airlines lost and found office', 'Pejabat barang hilang syarikat penerbangan'), kind: 'lost-property', location: lt('Arrival Hall (level not published)', 'Balai Ketibaan (aras tidak diterbitkan)'), sources: ['mahb-kota-kinabalu-lost-and-found'] },
  ],
  sources: ['mahb-kota-kinabalu-facilities-locations', 'mahb-kota-kinabalu-lost-and-found', 'mahb-kota-kinabalu-rental-services'],
});

/* ---------------------------------------------------------------------------------------------
 * Kuching International Airport
 * ------------------------------------------------------------------------------------------- */
const KCH_FAC = ['mahb-kuching-facilities-locations'];
const KCH = buildCandidate({
  id: 'kch-floor-plan',
  airport: 'kch',
  name: lt('Kuching International Airport floor plan (schematic)', 'Pelan lantai Lapangan Terbang Antarabangsa Kuching (skematik)'),
  levels: [
    { id: 'L3', name: lt('Level 3: public concourse and departure area', 'Aras 3: ruang legar awam dan kawasan berlepas'), order: 30, published: ['Level 3, Public Concourse & Departure Area'], sources: KCH_FAC },
    { id: 'L2', name: lt('Level 2: departure gates', 'Aras 2: pintu berlepas'), order: 20, published: ['Level 2 Departure Gates', 'Level 2, Departure Area', 'Level 2, Holding Lounge'], sources: KCH_FAC },
    { id: 'L1', name: lt('Level 1: public concourse and arrivals', 'Aras 1: ruang legar awam dan ketibaan'), order: 10, published: ['Level 1, Public Concourse', 'Level 1, International & Domestic Arrivals'], sources: KCH_FAC },
  ],
  zones: [
    { id: 'kch-l3-public', level: 'L3', name: lt('Public concourse', 'Ruang legar awam'), kind: 'landside', rect: [60, 320, 880, 220], published: ['Level 3, Public Concourse'], sources: KCH_FAC },
    { id: 'kch-l3-departure', level: 'L3', name: lt('Departure area', 'Kawasan berlepas'), kind: 'link', rect: [60, 60, 880, 220], published: ['Level 3, Departure Area'], sources: KCH_FAC },
    { id: 'kch-l2-departure', level: 'L2', name: lt('Departure gates', 'Pintu berlepas'), kind: 'link', rect: [60, 320, 880, 220], published: ['Level 2 Departure Gates', 'Level 2, Departure Area'], sources: KCH_FAC },
    { id: 'kch-l2-holding', level: 'L2', name: lt('Holding lounge', 'Ruang menunggu'), kind: 'link', rect: [60, 60, 880, 220], published: ['Level 2, Holding Lounge'], sources: KCH_FAC },
    { id: 'kch-l1-public', level: 'L1', name: lt('Public concourse', 'Ruang legar awam'), kind: 'landside', rect: [60, 320, 880, 220], published: ['Level 1, Public Concourse'], sources: KCH_FAC },
    { id: 'kch-l1-arrivals', level: 'L1', name: lt('International and domestic arrivals', 'Ketibaan antarabangsa dan domestik'), kind: 'link', rect: [60, 60, 880, 220], published: ['Level 1, International & Domestic Arrivals'], sources: KCH_FAC },
  ],
  places: [
    { id: 'kch-prayer-room-l3-public', zone: 'kch-l3-public', kind: 'prayer-room', name: lt('Prayer room (Level 3 public concourse)', 'Surau (ruang legar awam Aras 3)'), location: lt('Level 3, Public Concourse', 'Aras 3, Ruang Legar Awam'), sources: KCH_FAC },
    { id: 'kch-prayer-room-l3-departure', zone: 'kch-l3-departure', kind: 'prayer-room', name: lt('Prayer room (Level 3 departure area)', 'Surau (kawasan berlepas Aras 3)'), location: lt('Level 3, Departure Area', 'Aras 3, Kawasan Berlepas'), sources: KCH_FAC },
    { id: 'kch-baby-care-l2', zone: 'kch-l2-departure', kind: 'nursing-room', name: lt('Baby care room (departure gates)', 'Bilik penjagaan bayi (pintu berlepas)'), location: lt('Level 2, Departure Gates', 'Aras 2, Pintu Berlepas'), sources: KCH_FAC },
    { id: 'kch-charging-l2-departure', zone: 'kch-l2-departure', kind: 'charging', name: lt('Charging station (departure area)', 'Stesen mengecas (kawasan berlepas)'), location: lt('Level 2, Departure Area', 'Aras 2, Kawasan Berlepas'), sources: KCH_FAC },
    { id: 'kch-charging-l2-holding', zone: 'kch-l2-holding', kind: 'charging', name: lt('Charging station (holding lounge)', 'Stesen mengecas (ruang menunggu)'), location: lt('Level 2, Holding Lounge', 'Aras 2, Ruang Menunggu'), sources: KCH_FAC },
    { id: 'kch-baby-care-l1-public', zone: 'kch-l1-public', kind: 'nursing-room', name: lt('Baby care room (public concourse)', 'Bilik penjagaan bayi (ruang legar awam)'), location: lt('Level 1, Public Concourse', 'Aras 1, Ruang Legar Awam'), sources: KCH_FAC },
    { id: 'kch-baby-care-l1-arrivals', zone: 'kch-l1-arrivals', kind: 'nursing-room', name: lt('Baby care room (arrivals)', 'Bilik penjagaan bayi (ketibaan)'), location: lt('Level 1, International & Domestic Arrivals', 'Aras 1, Ketibaan Antarabangsa & Domestik'), sources: KCH_FAC },
  ],
  unplaced: [
    { id: 'kch-prayer-room-l1-wings', name: lt('Prayer rooms (east and west wings)', 'Surau (sayap timur dan barat)'), kind: 'prayer-room', level: 'L1', location: lt('Level 1, East & West Wing (the wings are not drawn: their extent is not published)', 'Aras 1, Sayap Timur & Barat (sayap tidak dilukis: keluasannya tidak diterbitkan)'), sources: KCH_FAC },
    { id: 'kch-prayer-room-l2-bay-4', name: lt('Prayer room (Bay 4)', 'Surau (Bay 4)'), kind: 'prayer-room', level: 'L2', location: lt('Level 2, Bay 4 (the bay is not drawn: its position is not published)', 'Aras 2, Bay 4 (bay tidak dilukis: kedudukannya tidak diterbitkan)'), sources: KCH_FAC },
    { id: 'kch-lost-and-found', name: lt('Lost and found (aviation security, Daily Pass Counter)', 'Barang hilang dan dijumpai (keselamatan penerbangan, Kaunter Pas Harian)'), kind: 'lost-property', location: lt('Daily Pass Counter (location not published)', 'Kaunter Pas Harian (lokasi tidak diterbitkan)'), sources: ['mahb-kuching-lost-and-found'] },
    { id: 'kch-airline-lost-and-found', name: lt('Airlines lost and found office', 'Pejabat barang hilang syarikat penerbangan'), kind: 'lost-property', location: lt('International Arrival Hall (ground floor)', 'Balai Ketibaan Antarabangsa (tingkat bawah)'), sources: ['mahb-kuching-lost-and-found'] },
    ...rental('kch', 'mahb-kuching-rental-services', ['RG Car Rental', 'Hertz', 'Hornbill Tour', 'Golden System', 'Kuching Holiday', 'Ami', 'KA Rental', 'AVIS', 'EPTA', 'Flexi', 'Thrifty']),
  ],
  sources: ['mahb-kuching-facilities-locations', 'mahb-kuching-lost-and-found', 'mahb-kuching-rental-services'],
});

/** Validated floor plans not yet registered in the airports' `maps` (see the header). */
export const FLOOR_PLAN_CANDIDATES: readonly MapModel[] = [PEN, LGK, BKI, KCH];
