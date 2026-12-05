/**
 * Sources of the round-11 floor plans: Malaysia Airports' own pages, read on 2026-12-05 in a normal
 * browser (the listings are what each page loads for every visitor; nothing behind a login). None of
 * these pages states a date, so every record is `undated`.
 */
import { MAHB, source } from '../airports/_helpers';
import { lt, type LocalizedText, type Source } from '../types';

const READ = '2026-12-05';
const SITE = 'https://www.malaysiaairports.com.my/en';

const LISTING: LocalizedText = lt(
  'The outlet listing this page loads for every visitor: name, category, zone, level, lot number and opening hours as published.',
  'Senarai kedai yang dimuatkan oleh halaman ini untuk setiap pengunjung: nama, kategori, zon, aras, nombor lot dan waktu operasi seperti diterbitkan.',
);
const FACILITIES: LocalizedText = lt('Facility locations as the page publishes them (level and area, sometimes a landmark).', 'Lokasi kemudahan seperti diterbitkan oleh halaman ini (aras dan kawasan, kadangkala mercu tanda).');
const PAGE: LocalizedText = lt('Locations as the page publishes them.', 'Lokasi seperti diterbitkan oleh halaman ini.');

function page(id: string, path: string, title: string, note: LocalizedText): Source {
  return source(id, 'official', MAHB, title, `${SITE}/${path}`, READ, undefined, { note });
}

/** KLIA (both terminals). Registered with `KUL_CONTENT.sources`. */
export const FLOOR_PLAN_SOURCES_KUL: Source[] = [
  page('mahb-klia1-shop-dine-listing', 'klia1/shop-dine-services/all', 'Shop, Dine & Services: KLIA Terminal 1 (all outlets)', LISTING),
  page('mahb-klia2-shop-dine-listing', 'klia2/shop-dine-services/all', 'Shop, Dine & Services: klia2 (all outlets)', LISTING),
  page('mahb-klia1-facilities-locations', 'klia1/air-travel/facilities', 'Facilities: KLIA Terminal 1', FACILITIES),
  page('mahb-klia2-facilities-locations', 'klia2/air-travel/facilities', 'Facilities: klia2', FACILITIES),
  page('mahb-klia1-lost-and-found', 'klia1/air-travel/services/lost-and-found', 'Lost & Found: KLIA Terminal 1', PAGE),
  page('mahb-klia2-lost-and-found', 'klia2/air-travel/services/lost-and-found', 'Lost & Found: klia2', PAGE),
  page('mahb-klia1-public-transport', 'klia1/air-travel/public-transport', 'Public transport: KLIA Terminal 1', PAGE),
  page('mahb-klia2-public-transport', 'klia2/air-travel/public-transport', 'Public transport: klia2', PAGE),
  page('mahb-klia1-rental-services', 'klia1/air-travel/rental-services', 'Rental services: KLIA Terminal 1', PAGE),
  page('mahb-klia2-rental-services', 'klia2/air-travel/rental-services', 'Rental services: klia2', lt('Company names and phone numbers; no counter locations.', 'Nama syarikat dan nombor telefon; tiada lokasi kaunter.')),
];

/** Penang, Langkawi, Kota Kinabalu and Kuching: the floor-plan candidates in `./candidates`. */
export const FLOOR_PLAN_SOURCES_OTHERS: Source[] = [
  page('mahb-penang-facilities-locations', 'penang/air-travel/facilities', 'Facilities: Penang International Airport', FACILITIES),
  page('mahb-langkawi-facilities-locations', 'langkawi/air-travel/facilities', 'Facilities: Langkawi International Airport', FACILITIES),
  page('mahb-kota-kinabalu-facilities-locations', 'kota-kinabalu/air-travel/facilities', 'Facilities: Kota Kinabalu International Airport', FACILITIES),
  page('mahb-kuching-facilities-locations', 'kuching/air-travel/facilities', 'Facilities: Kuching International Airport', FACILITIES),
  page('mahb-penang-lost-and-found', 'penang/air-travel/services/lost-and-found', 'Lost & Found: Penang International Airport', PAGE),
  page('mahb-langkawi-lost-and-found', 'langkawi/air-travel/services/lost-and-found', 'Lost & Found: Langkawi International Airport', PAGE),
  page('mahb-kota-kinabalu-lost-and-found', 'kota-kinabalu/air-travel/services/lost-and-found', 'Lost & Found: Kota Kinabalu International Airport', PAGE),
  page('mahb-kuching-lost-and-found', 'kuching/air-travel/services/lost-and-found', 'Lost & Found: Kuching International Airport', PAGE),
  page('mahb-penang-rental-services-list', 'penang/air-travel/rental-services', 'Rental services: Penang International Airport', lt('Company names only; no counter locations.', 'Nama syarikat sahaja; tiada lokasi kaunter.')),
  page('mahb-langkawi-rental-services', 'langkawi/air-travel/rental-services', 'Rental services: Langkawi International Airport', lt('Company names only; no counter locations.', 'Nama syarikat sahaja; tiada lokasi kaunter.')),
  page('mahb-kota-kinabalu-rental-services', 'kota-kinabalu/air-travel/rental-services', 'Rental services: Kota Kinabalu International Airport', PAGE),
  page('mahb-kuching-rental-services', 'kuching/air-travel/rental-services', 'Rental services: Kuching International Airport', lt('Company names only; no counter locations.', 'Nama syarikat sahaja; tiada lokasi kaunter.')),
];
