import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { toLang } from '@/lib/i18n';
import { I18nPageScope } from '@/lib/i18n/page-scope';
import { SectionPicker, pickerMetadata } from '@/components/coming-soon/section-picker';
import { LazyFlightSearchBox } from '@/components/flights/flight-search-lazy';

export async function generateMetadata(): Promise<Metadata> {
  return pickerMetadata(await routeLang(), 'flights');
}

/**
 * Round 15 (spec 3.12, J1): the Flights picker. The flight field first ("Find a flight", its results
 * with one Demo line), then the 21 airports with a board: the six main airports as tiles, the other
 * 15 as rows, and one sentence for the 18 without. Static: everything comes from the content layer.
 * The field's three words come from the scoped `home` namespace, sent for this page only.
 * Round 15 verify (L-6): the field is a lazy chunk (`LazyFlightSearchBox`), out of the first load.
 */
export default async function FlightsPickerPage() {
  return (
    <I18nPageScope namespaces={['home.deskLabel', 'home.searchPlaceholder', 'home.searchPlaceholderShort']}>
      <SectionPicker lang={toLang(await routeLang())} section="flights" field={<LazyFlightSearchBox id="flight-search" compact className="picker-field" />} />
    </I18nPageScope>
  );
}
