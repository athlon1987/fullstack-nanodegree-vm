import { formatAsOf, resolveSources, terminalLabel } from '@/content';
import { ComingSoonRoute, comingSoonMetadata, isComingSoonRoute } from '@/components/coming-soon/coming-soon-page';
import { allAirportParams } from '@/components/shell/sections.server';
import { getT, toLang } from '@/lib/i18n';
import { gapsHref } from '@/lib/nav/gaps-href.server';
import { airportName } from '@/lib/nav/site-tree';
import { localAirport, airportSectionMetadata, loadAirportPage, sectionStaticParams, type AirportPageParams } from '@/components/airport/section-page';
import { SectionHead, SectionMain, sectionLabel } from '@/components/airport/section-frame';
import { SourcesDisclosure } from '@/components/common/sources-disclosure';
import { TranslationNotice } from '@/components/common/translation-notice';
import { directoryAreas, directoryLevels, directoryViews, listingAsOf, listingCategoryLabels, needsTranslationNotice, officialDirectorySourceIds } from '@/components/commerce/commerce-view.server';
import { OutletDirectory } from '@/components/commerce/outlet-directory';
import { sectionPath } from '@/components/shell/sections';
import { I18nPageScope } from '@/lib/i18n/page-scope';
import { PageType } from '@/components/common/page-type';

/** Airports with content for this section: they get the page below. */
const ownPageParams = () => sectionStaticParams('shop-dine');
const hasOwnPage = (slug: string) => ownPageParams().some((listed) => listed.airport === slug);

/** Round 10 (client request 4): every airport is prerendered; one without content gets its coming-soon page. */
export const generateStaticParams = () => allAirportParams();

/** Fully static for every airport (round 10: coming-soon pages for those without this section); an unknown code gets a 404 on the first request (C-06). */
export const ensureStatic = 'navigation';

export async function generateMetadata({ params }: PageProps<'/[lang]/[airport]/shop-dine'>) {
  const { lang, airport: slug } = await params;
  if (isComingSoonRoute(slug, hasOwnPage(slug))) return comingSoonMetadata(lang, slug, 'shop-dine');
  const airport = localAirport(slug, lang);
  const t = getT(toLang(lang));
  return airportSectionMetadata(params, 'shop-dine', airport ? { description: t('commercePages.metaDescription', { airport: airport.name }) } : {});
}

/**
 * Shop and dine discovery for one airport: every published outlet, with filters and sources.
 *
 * No page-level `<Suspense>` (round 3, the static shell round 2 gave the airport overview, board and
 * map): every listed airport is complete in the static HTML, so the heading and the first content
 * paint with the document instead of waiting for React's throttled `$RC` reveal script (LCP 4.3 s on
 * transport). An airport without this section gets its coming-soon page (round 10); an unknown code gets `MissingPage`, a 404 with the site shell.
 */
export default function ShopDinePage({ params }: PageProps<'/[lang]/[airport]/shop-dine'>) {
  return (
    <I18nPageScope namespaces={['commercePages']}>
      <ShopDine params={params} />
    </I18nPageScope>
  );
}

async function ShopDine({ params }: { params: AirportPageParams }) {
  const { lang: rawLang, airport: slug } = await params;
  if (!hasOwnPage(slug)) return <ComingSoonRoute lang={rawLang} slug={slug} section="shop-dine" />;
  const { lang, t, airport, content, sections } = await loadAirportPage(params, 'shop-dine');
  // Round 13 ("Places"): every shop and restaurant Malaysia Airports lists, from the place model,
  // with the curated outlets merged into their listing records.
  const items = directoryViews(content, lang, t);
  const listedAsOf = listingAsOf(content);
  const terminals = airport.terminals.map((terminal) => ({ id: terminal.id, label: terminalLabel(airport, terminal.id, lang, { short: true }) }));
  const translationMissing = needsTranslationNotice(
    content.outlets.flatMap((outlet) => [outlet.description, outlet.locationNote]),
    lang,
  );
  const loungesHref = sections.includes('lounges') ? sectionPath(airport.slug, 'lounges') : undefined;

  // Sources and dates (HO-4): Malaysia Airports' listing (with how many places it gives and when it
  // was read) and the sources of each curated outlet, by name.
  const curated = new Set(content.outlets.map((outlet) => outlet.id));
  const listed = items.filter((item) => !curated.has(item.id));
  const listingIds = [...new Set(listed.flatMap((item) => item.sourceIds))];
  const supports: Record<string, string[]> = {};
  if (listedAsOf) {
    const date = formatAsOf(listedAsOf, lang);
    for (const id of listingIds) supports[id] = [t.count('commercePages.r15.listingSupports', listed.filter((item) => item.sourceIds.includes(id)).length, { date })];
  }
  for (const outlet of content.outlets) {
    for (const id of outlet.sources) (supports[id] ??= []).push(t('commercePages.r15.curatedSupports', { name: outlet.name }));
  }

  return (
    <>
      {/* Round 15 (spec 2.4 LN-1c): the directory's A to Z bar sticks under the local nav, so anchors
          land below both (`data-page-type`, globals.css). */}
      <PageType type="directory" />
      <SectionHead title={sectionLabel('shop-dine', t)} />
      <SectionMain className="dir-main">
        {translationMissing ? <TranslationNotice /> : null}
        <OutletDirectory
          airport={airport.slug}
          items={items}
          terminals={terminals}
          loungesHref={loungesHref}
          categoryLabels={listedAsOf ? listingCategoryLabels(lang) : undefined}
          levels={directoryLevels(content, lang)}
          areas={directoryAreas(items, content, lang, t)}
        />
        <SourcesDisclosure
          t={t}
          airport={{ name: airportName(airport.slug, lang), gapsHref: gapsHref(airport.slug) }}
          groups={[{ sources: resolveSources([...new Set([...listingIds, ...content.outlets.flatMap((outlet) => outlet.sources), ...officialDirectorySourceIds(airport.slug)])]), supports }]}
          // Round 15 verify (V3-08, V5-12; HO-4): the tiles' labels said once here, not in a line above the logo wall.
          notes={{ heading: t('commercePages.r15.labelsHeading'), id: 'shop-dine-labels-note', content: <p className="type-body-sm mt-1 text-ink-2">{t('commercePages.r15.labelsNote')}</p> }}
          id="shop-dine-sources"
          className="sec-sources"
        />
      </SectionMain>
    </>
  );
}
