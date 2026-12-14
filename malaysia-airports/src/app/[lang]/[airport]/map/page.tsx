import { terminalLabel } from '@/content';
import { ComingSoonRoute, comingSoonMetadata, isComingSoonRoute } from '@/components/coming-soon/coming-soon-page';
import { getT, toLang } from '@/lib/i18n';
import { localAirport, airportSectionMetadata, loadAirportPageFor, mapEmptyState, type AirportPageParams } from '@/components/airport/section-page';
import { OpenTarget } from '@/components/airport/open-target';
import { SectionHead, sectionLabel } from '@/components/airport/section-frame';
import { gapsHref } from '@/lib/nav/gaps-href.server';
import { airportName } from '@/lib/nav/site-tree';
import { TranslationNotice } from '@/components/common/translation-notice';
import { MapExplorer, MapTerminalSwitch } from '@/components/map/map-explorer';
import { MapUnavailable } from '@/components/map/map-unavailable';
import { buildMapView, mapSourceIds, needsTranslationNotice, officialPages, sourceLookup } from '@/components/map/map-view.server';
import { airportsWithSection, allAirportParams } from '@/components/shell/sections.server';
import { ServiceBody } from '@/components/facilities/service-frame';
import { I18nPageScope } from '@/lib/i18n/page-scope';
import { MAP_ROUTE_NAMES_SCRIPT, MAP_ROUTE_STRIP_SCRIPT } from '@/lib/inline-scripts-map';

/**
 * Airports with a schematic map, plus those with a facilities directory: the latter get the
 * honest "no map yet" page that points to the directory and the official site.
 */
function ownPageParams() {
  const slugs = new Set([...airportsWithSection('map'), ...airportsWithSection('facilities')]);
  return [...(slugs.size > 0 ? slugs : new Set(['kul']))].map((airport) => ({
    airport,
  }));
}
const hasOwnPage = (slug: string) => ownPageParams().some((listed) => listed.airport === slug);

/** Round 10 (client request 4): every airport is prerendered; one without either gets its coming-soon page. */
export const generateStaticParams = () => allAirportParams();

/** Fully static for every airport (round 10: coming-soon pages for those without this section); an unknown code gets a 404 on the first request (C-06). */
export const ensureStatic = 'navigation';

export async function generateMetadata({ params }: PageProps<'/[lang]/[airport]/map'>) {
  const { lang, airport: slug } = await params;
  if (isComingSoonRoute(slug, hasOwnPage(slug))) return comingSoonMetadata(lang, slug, 'map');
  const airport = localAirport(slug, lang);
  const t = getT(toLang(lang));
  return airportSectionMetadata(
    params,
    'map',
    airport
      ? {
          description: t('mapPages.metaDescription', { airport: airport.name }),
        }
      : {},
    { emptyState: mapEmptyState },
  );
}

/**
 * Terminal map and wayfinding: a schematic map, search, filters, details and written routes.
 *
 * No page-level `<Suspense>` (round 2, as on the airport overview): the page is fully static
 * (`ensureStatic`), and a boundary only delayed the body behind a skeleton until React's
 * throttled reveal script ran (LCP 4.6 s on a phone).
 */
export default function MapPage({ params }: PageProps<'/[lang]/[airport]/map'>) {
  return (
    <I18nPageScope namespaces={['mapPages']}>
      <TerminalMap params={params} />
    </I18nPageScope>
  );
}

async function TerminalMap({ params }: { params: AirportPageParams }) {
  const { lang: rawLang, airport: slug } = await params;
  if (!hasOwnPage(slug)) return <ComingSoonRoute lang={rawLang} slug={slug} section="map" />;
  const { lang, t, airport, content, sections } = await loadAirportPageFor(params, (has) => has.includes('map') || mapEmptyState(has));
  const maps = content.maps.map((model) => buildMapView(model, content, lang));
  const official = officialPages(content);
  const facilitiesHref = sections.includes('facilities') ? `/${airport.slug}/facilities` : undefined;
  const translationMissing = needsTranslationNotice(
    // Round 11: a brand name (`brand: true`) is the same in every language, so it does not count as untranslated.
    content.maps.flatMap((model) => [model.name, model.note, ...model.pois.filter((poi) => !poi.brand).map((poi) => poi.name), ...model.levels.map((level) => level.name)]),
    lang,
  );
  const terminalLabels = Object.fromEntries(airport.terminals.map((terminal) => [terminal.id, terminalLabel(airport, terminal.id, lang)]));

  return (
    <>
      {/* Round 15 (spec 3.8 Terminal map blocks 1 and 2): the h1 "Terminal map" and the page's own
          T1 / T2 switch; the band's terminal switch, the eyebrow and the chips go. */}
      <SectionHead
        title={sectionLabel('map', t)}
        aside={
          maps.length > 1 ? (
            <MapTerminalSwitch
              terminals={maps.map((map) => ({
                terminal: map.terminal,
                label: map.terminalLabel,
                short: terminalLabel(airport.slug, map.terminal, lang, { short: true }),
                hint: `${t.count('mapPages.frame.mapLevels', map.levels.length)} · ${t.count('mapPages.frame.mapPlaces', map.pois.length)}`,
              }))}
            />
          ) : undefined
        }
        className="sec-head-tight"
      />
      <ServiceBody>
        {translationMissing ? <TranslationNotice className="-mb-8 sm:-mb-12" /> : null}
        {maps.length > 0 ? (
          <MapExplorer
            // Round 11: the page carries the first terminal's plan; the others load when asked for
            // (`map/plan/[terminal]`), so a terminal's 130 to 200 places are not in every page.
            maps={maps.slice(0, 1)}
            terminals={maps.map((map) => ({ terminal: map.terminal, label: map.terminalLabel, short: terminalLabel(airport.slug, map.terminal, lang, { short: true }) }))}
            sources={sourceLookup(mapSourceIds(maps.slice(0, 1)))}
            airportSlug={airport.slug}
            terminalLabels={terminalLabels}
            facilitiesHref={facilitiesHref}
            officialMapUrl={official.map?.url}
            officialAirportUrl={official.airport}
            inlineScripts={{ routeNames: MAP_ROUTE_NAMES_SCRIPT, routeStrip: MAP_ROUTE_STRIP_SCRIPT }}
            sourcesAirport={{ name: airportName(airport.slug, lang), gapsHref: gapsHref(airport.slug) }}
          />
        ) : (
          <MapUnavailable t={t} airportName={airport.name} facilitiesHref={facilitiesHref} officialAirportUrl={official.airport} />
        )}
        <OpenTarget />
      </ServiceBody>
    </>
  );
}
