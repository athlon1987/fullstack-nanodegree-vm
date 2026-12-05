/**
 * Shared pieces of the round-11 floor plans: the published categories in both languages, the basis
 * line every floor plan shows, and the shape of a walk-graph link before the edge builder measures it.
 */
import type { EdgeOptions } from '@/lib/map/build';
import { lt, type LocalizedText } from '../types';

/** A walk-graph link: from, to and the edge builder's options. */
export type FloorLink = readonly [from: string, to: string, options?: EdgeOptions];

/** Malaysia Airports' shop, dine and services categories, as this prototype words them in both languages. */
export const FLOOR_PLAN_CATEGORIES = {
  'car-rental': lt('Car rental', 'Kereta sewa'),
  'banking': lt('Banking and ATMs', 'Bank dan ATM'),
  'lounges': lt('Lounges', 'Lounge'),
  'bureau': lt('Bureau de change', 'Pengurup wang'),
  'fashion': lt('Fashion, accessories and apparel', 'Fesyen, aksesori dan pakaian'),
  'beauty': lt('Beauty, health and wellness', 'Kecantikan, kesihatan dan kesejahteraan'),
  'emporiums': lt('Emporiums', 'Emporium'),
  'fast-food': lt('Fast food', 'Makanan segera'),
  'grab-and-go': lt('Grab and go', 'Ambil dan bawa'),
  'cafes': lt('Cafes', 'Kafe'),
  'convenience': lt('Convenience stores', 'Kedai serbaneka'),
  'massage-chair': lt('Massage chairs', 'Kerusi urut'),
  'liquor': lt('Liquor, tobacco and cigarettes', 'Minuman keras, tembakau dan rokok'),
  'gifts': lt('Gifts and souvenirs', 'Hadiah dan cenderamata'),
  'restaurants': lt('Restaurants', 'Restoran'),
  'chocolates': lt('Chocolates and confectionery', 'Coklat dan gula-gula'),
  'porter': lt('Porter service', 'Perkhidmatan porter'),
  'telecom': lt('Telecommunications', 'Telekomunikasi'),
  'clinic-medical': lt('Clinic and medical', 'Klinik dan perubatan'),
  'clinic': lt('Clinic', 'Klinik'),
  'baggage-locker': lt('Baggage lockers', 'Loker bagasi'),
  'baggage-services': lt('Baggage services', 'Perkhidmatan bagasi'),
  'baggage-wrapping': lt('Baggage wrapping', 'Pembalutan bagasi'),
  'napping': lt('Napping zones and sleeping pods', 'Zon tidur dan kapsul tidur'),
  'food-courts': lt('Food courts', 'Medan selera'),
  'travel-accessories': lt('Travel and sports accessories', 'Aksesori perjalanan dan sukan'),
  'speciality': lt('Speciality outlets', 'Kedai khusus'),
  'rest-relax': lt('Rest and relax', 'Rehat dan santai'),
  'bars': lt('Bars', 'Bar'),
  'luxury': lt('Luxury boutiques', 'Butik mewah'),
  'cigars': lt('Cigars', 'Cerut'),
  'electronics': lt('Electronics and lifestyle', 'Elektronik dan gaya hidup'),
  'ticketing': lt('Ticketing services', 'Perkhidmatan tiket'),
  'duty-free': lt('Duty free', 'Bebas cukai'),
  'books': lt('Books and magazines', 'Buku dan majalah'),
  'pharmacy': lt('Pharmacy and personal care', 'Farmasi dan penjagaan diri'),
} as const satisfies Record<string, LocalizedText>;

export type FloorPlanCategory = keyof typeof FLOOR_PLAN_CATEGORIES;

/** One category, or several joined (an outlet MAHB lists under two categories at one lot). */
export function cat(...keys: FloorPlanCategory[]): LocalizedText {
  const parts = keys.map((key) => FLOOR_PLAN_CATEGORIES[key]);
  return lt(parts.map((part) => part.en).join(' · '), parts.map((part) => part.ms).join(' · '));
}

/** The line every floor plan carries (MapModel.basis). */
export const FLOOR_PLAN_BASIS: LocalizedText = lt(
  'Schematic, not to scale, drawn by this prototype from the levels, areas and lot numbers Malaysia Airports publishes for its shops, restaurants and facilities. Malaysia Airports publishes no terminal floor-plan drawing, so positions are approximate within each published area.',
  'Skematik, bukan mengikut skala, dilukis oleh prototaip ini berdasarkan aras, kawasan dan nombor lot yang diterbitkan oleh Malaysia Airports bagi kedai, restoran dan kemudahannya. Malaysia Airports tidak menerbitkan lukisan pelan lantai terminal, jadi kedudukan adalah anggaran dalam setiap kawasan yang diterbitkan.',
);
