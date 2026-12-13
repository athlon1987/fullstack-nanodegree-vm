import { formatAsOf, terminalLabel } from '@/content';
import { ComingSoonRoute, comingSoonMetadata, isComingSoonRoute } from '@/components/coming-soon/coming-soon-page';
import { allAirportParams } from '@/components/shell/sections.server';
import { getT, toLang } from '@/lib/i18n';
import { localAirport, airportSectionMetadata, loadAirportPage, sectionStaticParams, type AirportPageParams } from '@/components/airport/section-page';
import { Breadcrumbs } from '@/components/common/breadcrumbs';
import { LocaleLink } from '@/components/common/locale-link';
import { TranslationNotice } from '@/components/common/translation-notice';
import { coverage } from '@/components/commerce/commerce-view';
import { directoryLevels, directoryViews, floorPlanListings, listingAsOf, listingCategoryLabels, listingCount, needsTranslationNotice, officialDirectory } from '@/components/commerce/commerce-view.server';
import { Coverage, ListingNote, PartialNote } from '@/components/commerce/directory-notes';
import { OutletDirectory } from '@/components/commerce/outlet-directory';
import { sectionPath } from '@/components/shell/sections';
import { Button } from '@/components/ui/button';
import { ServiceBody, ServiceIntro } from '@/components/facilities/service-frame';
import { servicePlace } from '@/components/facilities/service-place';
import { GlancePanel } from '@/components/commerce/glance-panel';
import { KIND_ICONS } from '@/components/commerce/kind-icons';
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

const OUTLET_KINDS = ['dine', 'shop', 'service'] as const;

async function ShopDine({ params }: { params: AirportPageParams }) {
  const { lang: rawLang, airport: slug } = await params;
  if (!hasOwnPage(slug)) return <ComingSoonRoute lang={rawLang} slug={slug} section="shop-dine" />;
  const { lang, t, airport, content, sections } = await loadAirportPage(params, 'shop-dine');
  // Round 13 ("Places"): every shop and restaurant Malaysia Airports lists, from the place model,
  // with the curated outlets merged into their listing records.
  const items = directoryViews(content, lang, t);
  const listedAsOf = listingAsOf(content);
  const listedCount = listingCount(content);
  const terminals = airport.terminals.map((terminal) => ({ id: terminal.id, label: terminalLabel(airport, terminal.id, lang, { short: true }) }));
  const terminalLabels = Object.fromEntries(terminals.map((terminal) => [terminal.id, terminal.label]));
  const translationMissing = needsTranslationNotice(
    content.outlets.flatMap((outlet) => [outlet.description, outlet.locationNote]),
    lang,
  );
  const loungesHref = sections.includes('lounges') ? sectionPath(airport.slug, 'lounges') : undefined;

  return (
    <>
      {/* Round 15 (spec 2.4 LN-1c): the directory's A to Z bar sticks under the local nav, so anchors
          land below both (`data-page-type`, globals.css). */}
      <PageType type="directory" />
      {/* Redesign stage two: the service-page frame; the answer is what the directory holds, by
          kind, each row opening the directory filtered to it, under the section's photograph. */}
      <ServiceIntro
        eyebrow={t('commercePages.frame.group')}
        place={servicePlace(airport.slug, lang, 'shop-dine')}
        title={t('nav.shopDine')}
        summary={t('commercePages.lead')}
        summaryClassName="max-sm:sr-only"
        breadcrumbs={<Breadcrumbs items={[{ label: airport.shortName, href: `/${airport.slug}` }, { label: t('nav.shopDine') }]} />}
        answer={
          items.length > 0 ? (
            <GlancePanel
              title={t('commercePages.frame.atAGlance')}
              rows={OUTLET_KINDS.flatMap((kind) => {
                const count = items.filter((item) => item.kind === kind).length;
                return count > 0 ? [{ key: kind, icon: KIND_ICONS[kind], label: t.count(`commercePages.frame.kindCount.${kind}`, count), href: `/${airport.slug}/shop-dine?kind=${kind}` }] : [];
              })}
              footer={
                listedAsOf
                  ? t.count('commercePages.frame.listed', listedCount, { date: formatAsOf(listedAsOf, lang) })
                  : t.count('commercePages.frame.confirmed', items.length)
              }
            />
          ) : undefined
        }
        actions={
          loungesHref ? (
            <Button asChild variant="secondary" iconStart="armchair">
              <LocaleLink href={loungesHref}>{t('commercePages.loungesLink')}</LocaleLink>
            </Button>
          ) : undefined
        }
      />
      <ServiceBody className="gap-12 sm:gap-16">
        {translationMissing ? <TranslationNotice /> : null}
        <OutletDirectory
          airport={airport.slug}
          items={items}
          terminals={terminals}
          loungesHref={loungesHref}
          categoryLabels={listedAsOf ? listingCategoryLabels(lang) : undefined}
          levels={directoryLevels(content, lang)}
          notice={
            listedAsOf ? (
              <ListingNote
                lang={lang}
                listed={listedCount}
                curated={items.length - listedCount}
                date={formatAsOf(listedAsOf, lang)}
                links={officialDirectory(content)}
                terminalLabels={terminalLabels}
                floorPlans={floorPlanListings(content, lang)}
              />
            ) : (
              <PartialNote
                lang={lang}
                airportName={airport.shortName}
                count={items.length}
                links={officialDirectory(content)}
                terminalLabels={terminalLabels}
                floorPlans={floorPlanListings(content, lang)}
              />
            )
          }
        />
        <Coverage lang={lang} stats={coverage(items)} />
      </ServiceBody>
    </>
  );
}
