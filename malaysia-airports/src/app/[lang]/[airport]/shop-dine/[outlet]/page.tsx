import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { AIRPORTS, getAirportContent, resolveSources, terminalLabel } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import { I18nPageScope } from '@/lib/i18n/page-scope';
import { Reveal } from '@/lib/motion';
import { loadAirportPage } from '@/components/airport/section-page';
import { Breadcrumbs } from '@/components/common/breadcrumbs';
import { LocaleLink } from '@/components/common/locale-link';
import { MissingPage } from '@/components/common/missing-page';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { TranslationNotice } from '@/components/common/translation-notice';
import { moreInCategory } from '@/components/commerce/commerce-view';
import { directoryViews, listingAsOf, listingCategoryLabels, needsTranslationNotice, officialDirectory } from '@/components/commerce/commerce-view.server';
import { LogoPlate } from '@/components/commerce/logo-plate';
import { wordmarkStep } from '@/lib/logos/wordmark';
import { OutletFacts, OutletSources } from '@/components/commerce/outlet-details';
import { markForName, tileCategory } from '@/components/commerce/outlet-mark';
import { OutletTile, StatusLine } from '@/components/commerce/outlet-tile';
import { SavePlaceButton } from '@/components/commerce/save-place-button';
import { airportsWithSection } from '@/components/shell/sections.server';
import { sectionPath } from '@/components/shell/sections';
import { Button } from '@/components/ui/button';
import { Container } from '@/components/ui/container';

type OutletPageProps = PageProps<'/[lang]/[airport]/shop-dine/[outlet]'>;

/** Every published outlet of every airport with a shop and dine section is prerendered. */
export function generateStaticParams() {
  const params = airportsWithSection('shop-dine').flatMap((airport) =>
    (getAirportContent(airport)?.outlets ?? []).map((outlet) => ({ airport, outlet: outlet.slug })),
  );
  // Cache Components rejects an empty list; this fallback answers with the not-found page.
  return params.length > 0 ? params : [{ airport: AIRPORTS[0].slug, outlet: 'directory' }];
}

/** Fully static for the listed outlets; any other outlet or airport gets a 404 on the first request (round 3). */
export const ensureStatic = 'navigation';

export async function generateMetadata({ params }: OutletPageProps): Promise<Metadata> {
  const { lang: rawLang, airport: slug, outlet: outletSlug } = await params;
  const lang = toLang(rawLang);
  const t = getT(lang);
  const content = getAirportContent(slug);
  const outlet = content?.outlets.find((item) => item.slug === outletSlug);
  if (!content || !outlet) return { title: t('errors.notFoundTitle') };
  const place = terminalLabel(content.airport, outlet.terminal, lang);
  return {
    alternates: languageAlternates(lang, `/${slug}/shop-dine/${outletSlug}`),
    title: `${outlet.name}, ${place}`,
    description: t('commercePages.outlet.metaDescription', { name: outlet.name, airport: place }),
  };
}

/**
 * One curated outlet (round 14, spec 6.5), on the new type:
 *
 * - the top: the brand's plate (its one-ink mark, or its name in type: spec 6.2, D-5) beside the
 *   `h1`, from `md` 20rem wide on the left; on phones the `h1` comes first and the plate follows,
 *   full width. Under the `h1`: category · terminal · side of security and the open status (the
 *   directory tile's line); then the provenance, the description, "Show on floor plan" (primary,
 *   when the floor plan draws the place) and "Save";
 * - the fact list (Where, Level, Hours, Halal, Price, Side of security, each "Not published" when
 *   missing) beside the sources;
 * - "More in {category}": one row of up to four directory tiles, the same tile at the same size,
 *   revealed as it scrolls into view.
 *
 * The outlet is read through the directory's view (`directoryViews`), so its page and its tile say
 * the same thing: a curated outlet that Malaysia Airports' listing also has takes the listing's
 * level and published hours (PAUL Le Cafe: "Open 24 hours" on both).
 *
 * No page-level `<Suspense>` (round 3): every listed outlet is complete in the static HTML, so the
 * heading and the first content paint with the document. Any other outlet gets `MissingPage`, a 404
 * with the site shell.
 */
export default function OutletPage({ params }: OutletPageProps) {
  return (
    <I18nPageScope namespaces={['commercePages']}>
      <Outlet params={params} />
    </I18nPageScope>
  );
}

async function Outlet({ params }: { params: OutletPageProps['params'] }) {
  const { airport: slug, outlet: outletSlug } = await params;
  if (!generateStaticParams().some((listed) => listed.airport === slug && listed.outlet === outletSlug)) return <MissingPage />;
  const { lang, t, airport, content, sections } = await loadAirportPage(params, 'shop-dine');
  const record = content.outlets.find((item) => item.slug === outletSlug);
  if (!record) return <MissingPage />;
  const items = directoryViews(content, lang, t);
  const outlet = items.find((item) => item.id === record.id);
  if (!outlet) return <MissingPage />;

  const multiTerminal = airport.terminals.length > 1;
  const terminalName = terminalLabel(airport, outlet.terminal, lang);
  const directory = officialDirectory(content);
  const directoryKey = outlet.kind === 'service' ? 'services' : outlet.kind;
  const officialUrl =
    directory.find((link) => link.key === directoryKey && (!link.terminal || link.terminal === outlet.terminal))?.url ??
    directory.find((link) => link.key === 'airportPage')?.url ??
    directory[0].url;
  const shopDine = sectionPath(airport.slug, 'shop-dine');
  const mapPageHref = sections.includes('map') ? sectionPath(airport.slug, 'map', multiTerminal ? outlet.terminal : undefined) : undefined;
  const translationMissing = needsTranslationNotice([record.description, record.locationNote], lang);

  const zone = outlet.zone === 'airside' || outlet.zone === 'landside' || outlet.zone === 'both' ? t(`commercePages.directory.zone.${outlet.zone}`) : undefined;
  const meta = [tileCategory(outlet), terminalName, zone].filter(Boolean).join(' · ');
  // "More in Cafes": the category as the directory's filter names it (the listing's plural), else the outlet's own label.
  const categoryName = (listingAsOf(content) ? listingCategoryLabels(lang)[outlet.categoryKey] : undefined) ?? outlet.categoryLabel;
  const more = moreInCategory(items, outlet, { limit: 4, lang });

  return (
    <>
      <header data-outlet-intro="" className="bg-[linear-gradient(to_bottom_in_oklab,var(--color-surface),var(--color-page))]">
        <Container className="pt-3 pb-10 sm:pt-4 sm:pb-14">
          <div data-page-breadcrumbs="" className="mb-5 sm:mb-9">
            <Breadcrumbs items={[{ label: airport.shortName, href: `/${airport.slug}` }, { label: t('nav.shopDine'), href: shopDine }, { label: outlet.name }]} />
          </div>
          {/* Phones: the h1 first, then the plate at full width, then the rest. From `md` the plate
              is a 20rem column on the left of both. The plate holds no text a reader needs (the
              name in type is aria-hidden, a mark's image has alt=""), so its place on screen may
              differ from its place in the DOM. */}
          <div className="grid gap-x-10 gap-y-6 md:grid-cols-[20rem_minmax(0,1fr)] md:grid-rows-[auto_1fr] lg:gap-x-14">
            <div className="min-w-0 md:col-start-2 md:pt-2">
              <h1 className="type-display-lg text-balance text-ink">{outlet.name}</h1>
              <p className="type-body mt-3 text-ink-2">{meta}</p>
              <StatusLine hours={outlet.hours} size="body" className="mt-1" />
            </div>
            <LogoPlate
              mark={markForName(outlet.name)}
              box="outletPage"
              name={outlet.name}
              wordmark={wordmarkStep(outlet.name)}
              size="card"
              className="shadow-sm md:col-start-1 md:row-span-2 md:row-start-1 md:self-start"
              corner={
                outlet.halal === 'certified' ? (
                  <span className="type-caption rounded-pill bg-positive-bg px-2 py-0.5 font-semibold text-positive-fg forced-colors:border forced-colors:border-[CanvasText]">
                    {t('commercePages.directory.halal.certified')}
                  </span>
                ) : undefined
              }
            />
            <div className="min-w-0 md:col-start-2">
              <ProvenanceTag provenance={outlet.provenance} />
              {outlet.description ? <p className="type-body mt-4 max-w-[40rem] text-ink-2">{outlet.description}</p> : null}
              <div className="mt-6 flex flex-wrap items-start gap-3">
                {outlet.mapHref ? (
                  <Button asChild iconStart="map">
                    <LocaleLink href={outlet.mapHref}>{t('commercePages.outlet.showOnPlan')}</LocaleLink>
                  </Button>
                ) : null}
                <SavePlaceButton id={outlet.id} airport={airport.slug} title={outlet.name} href={outlet.href ?? `/${airport.slug}/shop-dine/${outlet.slug}`} />
              </div>
            </div>
          </div>
        </Container>
      </header>

      <Container className="flex flex-col gap-16 pb-section sm:gap-20">
        {translationMissing ? <TranslationNotice className="-mb-8 sm:-mb-12" /> : null}
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-14">
          <section aria-labelledby="outlet-facts-title" className="min-w-0">
            <h2 id="outlet-facts-title" className="type-display-sm mb-5 text-ink">
              {t('commercePages.outlet.detailsTitle')}
            </h2>
            <OutletFacts outlet={outlet} t={t} mapPageHref={mapPageHref} />
          </section>
          <OutletSources
            outlet={outlet}
            sources={resolveSources(record.sources)}
            officialUrl={officialUrl}
            t={t}
            className="lg:sticky lg:top-[calc(var(--spacing-sticky)+1rem)] lg:self-start"
          />
        </div>

        {more.length > 0 ? (
          <section aria-labelledby="outlet-more-title" data-outlet-more="">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
              <h2 id="outlet-more-title" className="type-display-sm text-ink">
                {t('commercePages.outlet.moreTitle', { category: categoryName })}
              </h2>
              <LocaleLink href={shopDine} className="link-action type-body-sm">
                {t('commercePages.outlet.backToAll')}
              </LocaleLink>
            </div>
            {/* One row of up to four (two by two on phones): the directory's tile, the same size in every column. */}
            <Reveal as="ul" stagger className="grid grid-uniform grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
              {more.map((item) => (
                <li key={item.id} className="min-w-0">
                  <OutletTile outlet={item} showTerminal={multiTerminal} defaultProvenance="official" />
                </li>
              ))}
            </Reveal>
          </section>
        ) : (
          <p className="type-body">
            <LocaleLink href={shopDine} className="link-action">
              {t('commercePages.outlet.backToAll')}
            </LocaleLink>
          </p>
        )}
      </Container>
    </>
  );
}
