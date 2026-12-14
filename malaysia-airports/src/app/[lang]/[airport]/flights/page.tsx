import type { Metadata } from 'next';
import { ComingSoonRoute, comingSoonMetadata, isComingSoonRoute } from '@/components/coming-soon/coming-soon-page';
import { allAirportParams } from '@/components/shell/sections.server';
import { getT } from '@/lib/i18n';
import { airportSectionMetadata, localAirport, loadAirportPage, sectionStaticParams, type AirportPageParams } from '@/components/airport/section-page';
import { SectionHead, sectionLabel } from '@/components/airport/section-frame';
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
  const { t } = await loadAirportPage(params, 'flights');
  return (
    <>
      {/* Round 15 (spec 3.8 Flights board block 2): the h1 "Flights" alone on desktop, no lead (the
          board footer says times are airport time); read out but not shown on phones. */}
      <SectionHead title={sectionLabel('flights', t)} visuallyHiddenOnPhone className="md:pb-5" />
      <Container className="pb-section">
        <FlightBoardExplorer airport={slug} />
      </Container>
    </>
  );
}
