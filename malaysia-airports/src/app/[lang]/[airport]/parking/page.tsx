import { ComingSoonRoute, comingSoonMetadata, isComingSoonRoute } from '@/components/coming-soon/coming-soon-page';
import { allAirportParams } from '@/components/shell/sections.server';
import { resolveSources } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import { gapsHref } from '@/lib/nav/gaps-href.server';
import { airportName } from '@/lib/nav/site-tree';
import { localAirport, airportSectionMetadata, loadAirportPage, sectionStaticParams, type AirportPageParams } from '@/components/airport/section-page';
import { OpenTarget } from '@/components/airport/open-target';
import { SectionHead, SectionMain, sectionLabel } from '@/components/airport/section-frame';
import { sourceSupports } from '@/components/airport/section-sources';
import { SourcesDisclosure } from '@/components/common/sources-disclosure';
import { TranslationNotice } from '@/components/common/translation-notice';
import { ParkedCarSheet } from '@/components/parking/parked-car-sheet';
import { ParkingAnswer } from '@/components/parking/parking-answer';
import { parkingPageModel } from '@/components/parking/parking-data.server';
import { I18nPageScope } from '@/lib/i18n/page-scope';

/** Airports with content for this section: they get the page below. */
const ownPageParams = () => sectionStaticParams('parking');
const hasOwnPage = (slug: string) => ownPageParams().some((listed) => listed.airport === slug);

/** Round 10 (client request 4): every airport is prerendered; one without content gets its coming-soon page. */
export const generateStaticParams = () => allAirportParams();

/** Fully static for every airport (round 10: coming-soon pages for those without this section); an unknown code gets a 404 on the first request (C-06). */
export const ensureStatic = 'navigation';

export async function generateMetadata({ params }: PageProps<'/[lang]/[airport]/parking'>) {
  const { lang, airport: slug } = await params;
  if (isComingSoonRoute(slug, hasOwnPage(slug))) return comingSoonMetadata(lang, slug, 'parking');
  const airport = localAirport(slug, lang);
  const t = getT(toLang(lang));
  return airportSectionMetadata(
    params,
    'parking',
    airport
      ? {
          title: t('transportPages.parking.metaTitle', { airport: airport.shortName }),
          description: t('transportPages.parking.metaDescription', { airport: airport.name }),
        }
      : {},
  );
}

/**
 * Parking (round 15, spec 3.8; PG-T7): the h1 "Parking" with one chip, "Where I parked" (its note
 * opens in a sheet), then the answer: on phones a 1 / 3 / 7 days / Other dates switch over one row
 * per car park, on desktop one table of the car parks against 1 / 3 / 7 days, the way to the
 * terminal and simulated space now (Demo in its column header), with "Other dates" opening the
 * estimate form; then one line, "Rates not verified: check the official page before you park", and
 * Sources and dates. "What our sources say" (each car park's own description and rate line) is
 * inside Sources and dates, before the sources (spec 3.8 Parking block 2). Gone: the eyebrow, lead and place band, the jump chips,
 * "Prices at a glance", "Estimate your stay", the four car-park cards (each rate was printed three
 * times), the inline parked-car form, the "Staying more than a day?" line (the Long Term row has the
 * price; Preferred Parking's own row keeps its warning) and "What we have not verified".
 *
 * No page-level `<Suspense>` (round 3). An airport without this section gets its coming-soon page.
 */
export default function ParkingPage({ params }: PageProps<'/[lang]/[airport]/parking'>) {
  return (
    <I18nPageScope namespaces={['transportPages']}>
      <Parking params={params} />
    </I18nPageScope>
  );
}

async function Parking({ params }: { params: AirportPageParams }) {
  const { lang: rawLang, airport: slug } = await params;
  if (!hasOwnPage(slug)) return <ComingSoonRoute lang={rawLang} slug={slug} section="parking" />;
  const { lang, t, airport, content } = await loadAirportPage(params, 'parking');
  const { data, translationMissing } = parkingPageModel(content, lang);
  const name = airportName(airport.slug, lang);
  const warning = data.premiumWarning;
  const items = [...data.carParks.map((carPark) => ({ name: carPark.name, ids: carPark.sourceIds })), ...(warning ? [{ name: warning.title, ids: warning.sourceIds }] : [])];
  const said = data.carParks.filter((carPark) => carPark.description);

  return (
    <>
      <SectionHead
        title={sectionLabel('parking', t)}
        aside={<ParkedCarSheet slug={airport.slug} timezone={airport.timezone} carParks={data.carParks.map(({ id, name: carParkName, type }) => ({ id, name: carParkName, type }))} premiumWarning={warning?.title} />}
      />
      <SectionMain>
        {translationMissing ? <TranslationNotice /> : null}
        <ParkingAnswer data={data} />

        {/* What our sources say (moved from "Estimate your stay", AP-PK4; spec 3.8 Parking block 2):
            each car park's own words, its rate line and, for premium parking, its warning in full,
            inside the one closed Sources and dates (I1: the disclosure's notes slot). */}
        <SourcesDisclosure
          t={t}
          airport={{ name, gapsHref: gapsHref(airport.slug) }}
          groups={[{ sources: resolveSources(items.flatMap((item) => item.ids)), supports: sourceSupports(items) }]}
          notes={
            said.length > 0
              ? {
                  heading: t('transportPages.parking.fields.whatSourcesSay'),
                  id: 'parking-sources-say',
                  content: (
                    <ul className="mt-1 flex flex-col gap-3" data-sources-say="" aria-labelledby="parking-sources-say">
                      {said.map((carPark) => (
                        <li key={carPark.id}>
                          <p className="type-body-sm font-semibold text-ink">{carPark.name}</p>
                          <p className="type-body-sm mt-0.5 text-ink-2">{carPark.description}</p>
                          <p className="type-body-sm mt-0.5 text-ink-2" data-rate-line="">
                            {carPark.rateLine}
                          </p>
                          {carPark.type === 'preferred' && warning ? (
                            <p className="type-body-sm mt-1 text-ink-2">
                              <span className="font-semibold text-ink">{warning.title}.</span> {warning.body}
                            </p>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  ),
                }
              : undefined
          }
          id="parking-sources"
          className="sec-sources"
        />
        <OpenTarget />
      </SectionMain>
    </>
  );
}
