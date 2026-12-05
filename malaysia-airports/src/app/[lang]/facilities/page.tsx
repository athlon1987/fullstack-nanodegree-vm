import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { toLang } from '@/lib/i18n';
import { SectionHub, hubMetadata } from '@/components/coming-soon/section-hub';

export async function generateMetadata(): Promise<Metadata> {
  return hubMetadata(await routeLang(), 'facilities');
}

/**
 * Round 10 (client request 4): the network page of this section, where the header and the phone
 * bar lead when no airport is chosen. Static: everything comes from the content layer.
 */
export default async function FacilitiesHubPage() {
  return <SectionHub lang={toLang(await routeLang())} hub="facilities" />;
}
