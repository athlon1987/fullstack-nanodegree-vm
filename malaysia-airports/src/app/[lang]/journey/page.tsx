import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { airportsWithContent, getAirportContent, pick } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import { MyJourney } from '@/components/flights/my-journey';
import type { CarParkOption } from '@/components/flights/parked-car-card';
import { InlineScript } from '@/components/shell/inline-script';
import { UtilityTitle } from '@/components/shell/utility-title';
import { Container } from '@/components/ui/container';
import { I18nPageScope } from '@/lib/i18n/page-scope';
import { SAVED_FLIGHT_FLAG_SCRIPT } from '@/lib/inline-scripts';

export async function generateMetadata(): Promise<Metadata> {
  const t = getT(toLang(await routeLang()));
  return { alternates: languageAlternates(await routeLang(), '/journey'), title: t('journey.saved.title'), description: t('flightPages.journey.metaDescription'), robots: { index: false, follow: true } };
}

/**
 * My journey (round 15, spec 3.20): the h1 and one sentence, then Find a flight, Saved flights,
 * Where I parked, My needs (`#my-needs`), Saved places and "Saved on this device only." The page
 * itself is static: the server prepares the published car parks for the parking note, and the
 * empty state is in the server HTML. Everything personal is read from this
 * device after hydration; each saved flight's airport notes are fetched on demand from
 * `/[lang]/journey/content/[airport]` (performance-06).
 *
 * The language comes from the root params (as on the concierge page), so there is no Suspense
 * fallback to swap out: the first HTML is the page itself, with no layout shift.
 */
export default async function JourneyPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const carParks: CarParkOption[] = [];
  for (const slug of airportsWithContent()) {
    const content = getAirportContent(slug);
    if (!content) continue;
    // Premium car parks repeat the airport's warning in the saved note (transport hand-off).
    const premium = content.guidesNotes.find((note) => note.id === `${slug}-preferred-parking-warning`);
    for (const carPark of content.carParks) {
      const warning = carPark.type === 'preferred' && premium ? { title: pick(premium.title, lang), body: pick(premium.body, lang), provenance: premium.provenance } : undefined;
      carParks.push({ id: carPark.id, airport: carPark.airport, name: pick(carPark.name, lang), warning });
    }
  }

  return (
    <I18nPageScope namespaces={['homePages']}>
      <Container className="pb-section">
        {/* Marks <html> while the HTML is parsed when this device has saved flights, so the Saved
            flights block reserves its room before the list is read from storage (no shift). */}
        <InlineScript code={SAVED_FLIGHT_FLAG_SCRIPT} />
        <div className="max-w-[60rem]">
          <UtilityTitle title={t('journey.saved.title')} lead={t('flightPages.journey.lead')} />
          <MyJourney carParks={carParks} />
        </div>
      </Container>
    </I18nPageScope>
  );
}
