import type { Metadata } from 'next';
import { ComingSoonRoute, comingSoonMetadata, isComingSoonRoute } from '@/components/coming-soon/coming-soon-page';
import { allAirportParams } from '@/components/shell/sections.server';
import { getT } from '@/lib/i18n';
import { airportSectionMetadata, localAirport, loadAirportPage, sectionStaticParams, type AirportPageParams } from '@/components/airport/section-page';
import { Breadcrumbs } from '@/components/common/breadcrumbs';
import { PageHeader } from '@/components/common/page-header';
import { FlightBoardExplorer } from '@/components/flights/flight-board-explorer';
import { Container } from '@/components/ui/container';

/** Airports with a demonstration board: they get the board below. */
const ownPageParams = () => sectionStaticParams('flights');
const hasOwnPage = (slug: string) => ownPageParams().some((listed) => listed.airport === slug);

/** Round 10 (client request 4): every airport is prerendered; one without content gets its coming-soon page. */
export const generateStaticParams = () => allAirportParams();

/**
 * Fully static for every airport (round 2; the C-06 hand-off; round 10: the airports without a
 * board get their coming-soon page): an unknown code waits for the complete render, so its first
 * response is already a 404, and the page needs no fallback.
 */
export const ensureStatic = 'navigation';

export async function generateMetadata({ params }: PageProps<'/[lang]/[airport]/flights'>): Promise<Metadata> {
  const { lang, airport: slug } = await params;
  if (isComingSoonRoute(slug, hasOwnPage(slug))) return comingSoonMetadata(lang, slug, 'flights');
  const t = getT(lang);
  const airport = localAirport(slug, lang);
  // Through the shared helper (round 2, E-14): canonical, alternates and the not-found title.
  return airportSectionMetadata(
    params,
    'flights',
    airport ? { title: t('flightPages.board.metaTitle', { airport: airport.shortName }), description: t('flightPages.board.metaDescription', { airport: airport.name }) } : {},
  );
}

/**
 * Departures and arrivals for one airport. The header and the board's frame are static; rows are
 * computed on the client from the demonstration provider after hydration, and the filters live
 * in the URL (`?dir=`, `?t=`, `?q=`, `?s=`), read by the explorer after hydration.
 *
 * No page-level `<Suspense>` (round 2, as on the airport overview): it only made React send a
 * skeleton and reveal the board later with its throttled script (LCP 4.4 s in two of three runs).
 */
export default function FlightsPage({ params }: PageProps<'/[lang]/[airport]/flights'>) {
  return <Flights params={params} />;
}

async function Flights({ params }: { params: AirportPageParams }) {
  const { lang: rawLang, airport: slug } = await params;
  if (!hasOwnPage(slug)) return <ComingSoonRoute lang={rawLang} slug={slug} section="flights" />;
  const { t, airport } = await loadAirportPage(params, 'flights');
  return (
    <>
      <PageHeader
        title={t('flightPages.board.title')}
        lead={t('flightPages.board.lead', { airport: airport.shortName })}
        // A-01 (round 2): on phones the first screen goes to the board; the lead stays for screen
        // readers, and the board footer repeats that times are airport time.
        leadClassName="max-sm:sr-only lg:max-w-none"
        tightOnPhones
        // Round 4 (re-review 6.1.6): a one-line lead and a shorter gap under it on desktop, so the
        // first board row is above the fold at 1440 x 900 (it was at 935 px). Round 6 (review-3
        // 9.1 item 7): the lead beside the title on desktop, so five rows are above that fold.
        compactOnDesktop
        // The airport bar above names the airport and marks Flights, so the trail is left out there.
        // Round 13 (review five, flight lift: four rows above the phone's bottom bar): on phones the
        // title is read out but not shown; the airport bar above names the airport and its Flights
        // section, and the Departures and Arrivals tabs open the page.
        className="max-sm:[&_h1]:sr-only max-sm:[&>div]:pt-0 max-sm:[&>div]:pb-3 lg:[&>div]:pb-4 lg:[&_[data-page-breadcrumbs]]:hidden"
        breadcrumbs={<Breadcrumbs items={[{ label: airport.shortName, href: `/${airport.slug}` }, { label: t('nav.flights') }]} />}
      />
      <Container className="pb-section">
        <FlightBoardExplorer airport={airport.slug} />
      </Container>
    </>
  );
}
