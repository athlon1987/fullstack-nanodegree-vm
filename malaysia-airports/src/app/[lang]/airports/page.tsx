import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { AIRPORTS } from '@/content';
import { getT } from '@/lib/i18n';
import { AirportDirectory } from '@/components/airport/airport-directory';
import { NetworkMapBackdrop } from '@/components/airport/network-map-backdrop';
import { SectionHead, SectionMain } from '@/components/airport/section-frame';
import { PageCredits } from '@/components/common/page-credits';
import { toMediaImage, type MediaImage } from '@/components/ui/media';
import { AIRPORT_HERO_IMAGES, DIRECTORY_IMAGES, IMAGES, type ImageId } from '@/content/images';
import { toLang } from '@/lib/i18n';

export async function generateMetadata(): Promise<Metadata> {
  const lang = await routeLang();
  const t = getT(lang);
  return { alternates: languageAlternates(lang, '/airports'), title: t('siteNav.labels.airports', { count: AIRPORTS.length }), description: t('airportsPage.metaDescription') };
}

/**
 * All 39 airports (round 15, spec 3.13, PG-12): the h1 and the search directly under it, a Filter
 * (state, type); the five international airports as photo tiles (KLIA one airport, "Terminals 1 and
 * 2"); the domestic airports as rows with one badge each; the STOLports closed. The Malaysia map's
 * one home on the site: closed on phones ("Show on a map"), beside the lists on desktop. "Start
 * with" (a copy of the KLIA tile and the chooser), the eyebrow and the badge legend go.
 *
 * It is also the "choose an airport first" step: `/airports?then=parking` continues to that section
 * once an airport is chosen (read on the client after hydration, `AirportDirectory`), so the page
 * stays static and works without JavaScript.
 */
export default async function AirportsPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  // Photo tiles for the international airports with their own photograph (never the Malaysia
  // fallback); the domestic airports and STOLports are rows without one.
  const photos: Record<string, MediaImage> = {};
  const photoIds: ImageId[] = [];
  for (const airport of AIRPORTS.filter((item) => item.classification === 'international')) {
    const id = DIRECTORY_IMAGES[airport.slug] ?? AIRPORT_HERO_IMAGES[airport.slug]?.[0];
    if (id === undefined) continue;
    photos[airport.slug] = toMediaImage(IMAGES[id], lang, { decorative: true });
    photoIds.push(id);
  }
  // Round 10: the map's Natural Earth coastlines, drawn here on the server.
  const mapBackdrops = { peninsular: <NetworkMapBackdrop panel="peninsular" />, borneo: <NetworkMapBackdrop panel="borneo" /> };
  const labels = { filter: t('comingSoonPages.r15.airports.filter'), showMap: t('comingSoonPages.r15.airports.showMap'), klia: t('comingSoonPages.r15.airports.klia') };
  return (
    <>
      <SectionHead title={t('siteNav.labels.airports', { count: AIRPORTS.length })} />
      <SectionMain>
        <AirportDirectory photos={photos} mapBackdrops={mapBackdrops} labels={labels} />
        {/* Every CC BY / BY-SA photograph on the page, credited at its end (HO-8): "Photo credits for this page ›". */}
        <PageCredits lang={lang} ids={photoIds} page="airports" className="mt-10" />
      </SectionMain>
    </>
  );
}
