import { terminalLabel } from '@/content';
import { ComingSoonRoute, comingSoonMetadata, isComingSoonRoute } from '@/components/coming-soon/coming-soon-page';
import { allAirportParams } from '@/components/shell/sections.server';
import { getT, toLang } from '@/lib/i18n';
import { localAirport, airportSectionMetadata, loadAirportPage, sectionStaticParams, type AirportPageParams } from '@/components/airport/section-page';
import { Breadcrumbs } from '@/components/common/breadcrumbs';
import { LocaleLink } from '@/components/common/locale-link';
import { PrototypeGapsLink } from '@/components/common/prototype-gaps-link';
import { TranslationNotice } from '@/components/common/translation-notice';
import { FacilitiesDirectory } from '@/components/facilities/facilities-directory';
import { facilityPlaces, placeGroups, publishedFacilityCategories } from '@/components/facilities/facility-places.server';
import { PlaceListing } from '@/components/facilities/place-listing';
import { facilityViews, needsTranslationNotice, officialPages, sourceLookup } from '@/components/map/map-view.server';
import { Button } from '@/components/ui/button';
import { FacilityQuickFinds } from '@/components/facilities/facility-quick-finds';
import { ServiceBody, ServiceIntro } from '@/components/facilities/service-frame';
import { servicePlace } from '@/components/facilities/service-place';
import { I18nPageScope } from '@/lib/i18n/page-scope';

/** Airports with content for this section: they get the page below. */
const ownPageParams = () => sectionStaticParams('facilities');
const hasOwnPage = (slug: string) => ownPageParams().some((listed) => listed.airport === slug);

/** Round 10 (client request 4): every airport is prerendered; one without content gets its coming-soon page. */
export const generateStaticParams = () => allAirportParams();

/** Fully static for every airport (round 10: coming-soon pages for those without this section); an unknown code gets a 404 on the first request (C-06). */
export const ensureStatic = 'navigation';

export async function generateMetadata({ params }: PageProps<'/[lang]/[airport]/facilities'>) {
  const { lang, airport: slug } = await params;
  if (isComingSoonRoute(slug, hasOwnPage(slug))) return comingSoonMetadata(lang, slug, 'facilities');
  const airport = localAirport(slug, lang);
  const t = getT(toLang(lang));
  return airportSectionMetadata(params, 'facilities', airport ? { description: t('mapPages.facilities.metaDescription', { airport: airport.name }) } : {});
}

/**
 * Facilities and services directory: every published facility with its source.
 *
 * No page-level `<Suspense>` (round 3, the static shell round 2 gave the airport overview, board and
 * map): every listed airport is complete in the static HTML, so the heading and the first content
 * paint with the document instead of waiting for React's throttled `$RC` reveal script (LCP 4.3 s on
 * transport). An airport without this section gets its coming-soon page (round 10); an unknown code gets `MissingPage`, a 404 with the site shell.
 */
export default function FacilitiesPage({ params }: PageProps<'/[lang]/[airport]/facilities'>) {
  return (
    <I18nPageScope namespaces={['mapPages']}>
      <Facilities params={params} />
    </I18nPageScope>
  );
}

async function Facilities({ params }: { params: AirportPageParams }) {
  const { lang: rawLang, airport: slug } = await params;
  if (!hasOwnPage(slug)) return <ComingSoonRoute lang={rawLang} slug={slug} section="facilities" />;
  const { lang, t, airport, content, sections } = await loadAirportPage(params, 'facilities');
  const items = facilityViews(content, lang);
  const official = officialPages(content);
  // Round 13 ("Places"): what the floor plans publish beyond the facility records (pharmacy, money
  // changers, SIM and phone shops, baby care rooms…), so no line here says "not published" for them.
  const places = facilityPlaces(content);
  const groups = placeGroups(places, content, lang);
  const placeCounts = Object.fromEntries(groups.map((group) => [group.kind, group.rows.length]));
  const published = publishedFacilityCategories(content);
  const translationMissing = needsTranslationNotice(
    content.facilities.flatMap((facility) => [facility.name, facility.description, facility.locationNote, facility.access]),
    lang,
  );

  return (
    <>
      {/* Redesign stage two: the service-page frame, with the places travellers look for first
          (prayer rooms, accessibility and assistance, toilets) as the answer beside the title. */}
      <ServiceIntro
        eyebrow={t('mapPages.frame.group')}
        place={servicePlace(airport.slug, lang, 'facilities')}
        title={t('nav.facilities')}
        summary={t('mapPages.facilities.lead', { airport: airport.shortName })}
        summaryClassName="max-sm:sr-only"
        breadcrumbs={<Breadcrumbs items={[{ label: airport.shortName, href: `/${airport.slug}` }, { label: t('nav.facilities') }]} />}
        answer={<FacilityQuickFinds items={items} airport={airport.slug} lang={lang} t={t} places={placeCounts} />}
        actions={
          sections.includes('map') ? (
            <Button asChild variant="secondary" iconStart="map">
              <LocaleLink href={`/${airport.slug}/map`}>{t('nav.map')}</LocaleLink>
            </Button>
          ) : undefined
        }
      />
      <ServiceBody className="gap-12 sm:gap-16">
        {translationMissing ? <TranslationNotice /> : null}
        <FacilitiesDirectory
          items={items}
          sources={sourceLookup(items.flatMap((item) => item.sourceIds))}
          terminals={airport.terminals.map((terminal) => ({ id: terminal.id, label: terminalLabel(airport, terminal.id, lang, { short: true }) }))}
          airport={airport.slug}
          airportName={airport.shortName}
          publishedCategories={published}
        />

        <PlaceListing
          lang={lang}
          id="facility-places-title"
          title={t('mapPages.places.facilitiesTitle')}
          lead={t('mapPages.places.facilitiesLead')}
          groups={groups}
          asOf={places.find((place) => place.asOf)?.asOf}
        />

        {/* D-05 hand-off (round 2): one line to the single list on About this prototype. */}
        <PrototypeGapsLink
          lang={lang}
          airport={airport.slug}
          airportName={airport.shortName}
          id="facility-gaps-title"
          title={t('mapPages.facilities.gapsTitle')}
          officialHref={official.airport}
          officialLabel={t('mapPages.officialAirportPage')}
        />
      </ServiceBody>
    </>
  );
}
