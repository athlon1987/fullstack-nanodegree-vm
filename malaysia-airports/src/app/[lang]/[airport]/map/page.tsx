import { isMultiTerminal, terminalLabel } from '@/content';
import { ComingSoonRoute, comingSoonMetadata, isComingSoonRoute } from '@/components/coming-soon/coming-soon-page';
import { getT, toLang } from '@/lib/i18n';
import { localAirport, airportSectionMetadata, loadAirportPageFor, mapEmptyState, type AirportPageParams } from '@/components/airport/section-page';
import { Breadcrumbs } from '@/components/common/breadcrumbs';
import { TranslationNotice } from '@/components/common/translation-notice';
import { MapExplorer, MapTerminalSwitch } from '@/components/map/map-explorer';
import { MapUnavailable } from '@/components/map/map-unavailable';
import { buildMapView, mapSourceIds, needsTranslationNotice, officialPages, sourceLookup } from '@/components/map/map-view.server';
import { airportsWithSection, allAirportParams } from '@/components/shell/sections.server';
import { ServiceBody, ServiceIntro } from '@/components/facilities/service-frame';
import { Icon } from '@/components/ui/icon';
import { virtualTourUrls } from '@/content/virtual-tours';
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
      {/* Redesign stage two: the service-page frame; the facts of the drawing as quiet chips. */}
      <ServiceIntro
        eyebrow={t('mapPages.frame.group')}
        compact={maps.length > 0}
        title={t('mapPages.title')}
        summary={maps.length > 0 ? t('mapPages.lead') : undefined}
        breadcrumbs={<Breadcrumbs items={[{ label: airport.shortName, href: `/${airport.slug}` }, { label: t('nav.map') }]} />}
        className="[&>div]:pb-2 max-sm:[&>div]:pt-2 lg:[&>div]:pb-6"
        meta={
          // Round 12 (critique 11-1, issue 1): with two terminals, their chips fold into the
          // terminal switch (each option says its levels and places), so the plan starts higher.
          maps.length > 1 ? (
            <MapTerminalSwitch
              terminals={maps.map((map) => ({
                terminal: map.terminal,
                label: map.terminalLabel,
                short: terminalLabel(airport.slug, map.terminal, lang, { short: true }),
                hint: `${t.count('mapPages.frame.mapLevels', map.levels.length)} · ${t.count('mapPages.frame.mapPlaces', map.pois.length)}`,
              }))}
            />
          ) : maps.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {maps.map((map) => (
                <li key={map.id} className="type-caption inline-flex items-center gap-1.5 rounded-pill bg-fill px-3 py-1 font-medium text-ink-2">
                  <Icon name="layers" size="xs" strokeWidth={2} />
                  {isMultiTerminal(airport) ? `${map.terminalLabel}: ` : null}
                  {t.count('mapPages.frame.mapLevels', map.levels.length)} · {t.count('mapPages.frame.mapPlaces', map.pois.length)}
                </li>
              ))}
            </ul>
          ) : undefined
        }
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
            virtualTourUrls={virtualTourUrls(airport.slug)}
            inlineScripts={{ routeNames: MAP_ROUTE_NAMES_SCRIPT, routeStrip: MAP_ROUTE_STRIP_SCRIPT }}
          />
        ) : (
          <MapUnavailable t={t} airportName={airport.name} facilitiesHref={facilitiesHref} officialAirportUrl={official.airport} />
        )}
      </ServiceBody>
    </>
  );
}
