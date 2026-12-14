import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { toLang } from '@/lib/i18n';
import { SectionPicker, pickerMetadata } from '@/components/coming-soon/section-picker';

export async function generateMetadata(): Promise<Metadata> {
  return pickerMetadata(await routeLang(), 'facilities');
}

/**
 * Round 15 (spec 3.12, J1): the national picker of this section, where the menus, the home grid and
 * the footer lead when no airport is chosen. One screen: the airports that offer it, each with one
 * value line, then one sentence for the rest. Static: everything comes from the content layer.
 */
export default async function FacilitiesPickerPage() {
  return <SectionPicker lang={toLang(await routeLang())} section="facilities" />;
}
