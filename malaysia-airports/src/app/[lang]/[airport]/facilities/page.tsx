import { resolveSources } from '@/content';
import { ComingSoonRoute, comingSoonMetadata, isComingSoonRoute } from '@/components/coming-soon/coming-soon-page';
import { allAirportParams } from '@/components/shell/sections.server';
import { getT, toLang } from '@/lib/i18n';
import { gapsHref } from '@/lib/nav/gaps-href.server';
import { airportName } from '@/lib/nav/site-tree';
import { localAirport, airportSectionMetadata, loadAirportPage, sectionStaticParams, type AirportPageParams } from '@/components/airport/section-page';
import { OpenTarget } from '@/components/airport/open-target';
import { SectionHead, SectionMain, sectionLabel } from '@/components/airport/section-frame';
import { sourceSupports } from '@/components/airport/section-sources';
import { SourcesDisclosure } from '@/components/common/sources-disclosure';
import { TranslationNotice } from '@/components/common/translation-notice';
import { FacilityKinds } from '@/components/facilities/facility-kinds';
import { facilityKinds } from '@/components/facilities/facility-kinds.server';
import { needsTranslationNotice } from '@/components/map/map-view.server';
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
 * Facilities (round 15, spec 3.8; PG-T9): the h1 "Facilities", then the answer: a search field, a
 * Before security / After security / Both switch and **one list of kinds**, a row per kind with its
 * count that opens to its places (terminal and side of security, hours where known, "Show on map"),
 * Fast Track among them (its two records keep their ids), one "ask at an information counter" line
 * for each expected kind nothing publishes, and "Lounges and hotel ›". Then Sources and dates. It
 * merges round 14's photo band, quick finds, filters, 22 cards and 16 accordions of 78 places, and
 * the "Not in this directory" block (the gaps link inside Sources).
 *
 * No page-level `<Suspense>` (round 3). An airport without this section gets its coming-soon page.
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
  const name = airportName(airport.slug, lang);
  const model = facilityKinds(content, lang, {
    open24: t('common.labels.open24Hours'),
    daily: (open, close) => t('commercePages.hoursDaily', { open, close }),
    fastTrack: t('mapPages.r15.fastTrack'),
  });
  const translationMissing = needsTranslationNotice(
    content.facilities.flatMap((facility) => [facility.name, facility.description, facility.locationNote, facility.access]),
    lang,
  );

  return (
    <>
      <SectionHead title={sectionLabel('facilities', t)} />
      <SectionMain>
        {translationMissing ? <TranslationNotice /> : null}
        <FacilityKinds kinds={model.kinds} askAt={model.askAt} airport={airport.slug} loungesHref={model.hasLounges && sections.includes('lounges') ? `/${airport.slug}/lounges` : undefined} />
        <SourcesDisclosure
          t={t}
          airport={{ name, gapsHref: gapsHref(airport.slug) }}
          groups={[{ sources: resolveSources(model.cited.flatMap((item) => item.ids)), supports: sourceSupports(model.cited) }]}
          id="facilities-sources"
          className="sec-sources"
        />
        <OpenTarget />
      </SectionMain>
    </>
  );
}
