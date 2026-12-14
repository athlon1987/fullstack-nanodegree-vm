import { Suspense } from 'react';
import { getAirport } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import { airportName } from '@/lib/nav/site-tree';
import { navData } from '@/lib/nav/site-tree.server';
import { NavDataProvider } from '@/lib/nav/nav-data-context';
import { AirportLocalNav } from '@/components/airport/local-nav';
import type { AirportPageParams } from '@/components/airport/section-page';
import { PageType } from '@/components/common/page-type';

/**
 * Layout of every page under an airport (round 15, spec 2.4 LN-1a): the airport's local nav (its
 * name, Sections and, on desktop, the Flights pill), then the page. It is the same on the hub, every
 * section, coming-soon pages, outlets and flight details. Round 14's airport band and section tab
 * strip are gone (`airport-bar.tsx`, `section-nav.tsx`, `airport-header.tsx` are no longer used).
 *
 * `params` is awaited inside the Suspense child, never at the top (Next.js notes, section 5): flight
 * detail pages under this layout are rendered on request. Every other airport page lists its params,
 * so the bar is in its static HTML and the fallback (the bar's empty frame, the same height) is only
 * seen on a flight detail page while it streams.
 *
 * `NavDataProvider` hands the site tree's availability data to the local nav and its Sections panel
 * (stream A mounts the same provider in the root layout for the header; nested providers with the
 * same value are harmless, S0.2).
 */
export default function AirportLayout({ children, params }: LayoutProps<'/[lang]/[airport]'>) {
  return (
    <NavDataProvider value={navData()}>
      <Suspense fallback={<LocalNavFrame />}>
        <LocalNav params={params} />
      </Suspense>
      {/* Marks airport pages for the rules that still read it (the phone breadcrumb rule in globals.css). */}
      <div data-airport-page="" className="contents">
        {children}
      </div>
    </NavDataProvider>
  );
}

async function LocalNav({ params }: { params: AirportPageParams }) {
  const { lang: rawLang, airport: slug } = await params;
  // Round 4 (layout package): an unknown airport gets no bar, rather than a `notFound()` thrown
  // inside this boundary (React error #419 in the browser); the page answers the 404.
  const record = getAirport(slug);
  if (!record || record.slug !== slug) return null;
  const lang = toLang(rawLang);
  const t = getT(lang);
  return (
    <>
      {/* The page type: the header scrolls away above the sticky local nav, and anchors land below
          the sticky stack (`data-page-type`, globals.css, S0.3). */}
      <PageType type="airport" />
      <nav data-local-nav="" aria-label={t('siteNav.localNav.airportLabel', { airport: airportName(slug, lang) })} className="local-nav">
        <AirportLocalNav slug={slug} />
      </nav>
    </>
  );
}

/** The bar's frame while a flight detail page streams: the same height, so nothing moves when it fills in. */
function LocalNavFrame() {
  return <div data-local-nav="" aria-hidden="true" className="local-nav" />;
}
