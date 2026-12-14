import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { AIRPORTS, getAirportContent, resolveSources, terminalLabel } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import { I18nPageScope } from '@/lib/i18n/page-scope';
import { gapsHref } from '@/lib/nav/gaps-href.server';
import { airportName } from '@/lib/nav/site-tree';
import { loadAirportPage } from '@/components/airport/section-page';
import { SectionBlock, SectionHead, SectionMain, SectionRowLink, sectionLabel } from '@/components/airport/section-frame';
import { ExternalLink } from '@/components/common/external-link';
import { SourcesDisclosure } from '@/components/common/sources-disclosure';
import { LocaleLink } from '@/components/common/locale-link';
import { MissingPage } from '@/components/common/missing-page';
import { ProvenanceTag } from '@/components/common/provenance-tag';
import { TranslationNotice } from '@/components/common/translation-notice';
import { moreInCategory } from '@/components/commerce/commerce-view';
import { directoryViews, listingAsOf, listingCategoryLabels, needsTranslationNotice, officialDirectory } from '@/components/commerce/commerce-view.server';
import { LogoPlate } from '@/components/commerce/logo-plate';
import { wordmarkStep } from '@/lib/logos/wordmark';
import { OutletWhere } from '@/components/commerce/outlet-details';
import { HoursText } from '@/components/commerce/fact-rows';
import { markForName, tileCategory } from '@/components/commerce/outlet-mark';
import { StatusLine } from '@/components/commerce/outlet-tile';
import { SavePlaceButton } from '@/components/commerce/save-place-button';
import { airportsWithSection } from '@/components/shell/sections.server';
import { sectionPath } from '@/components/shell/sections';
import { Button } from '@/components/ui/button';
import { NotPublished } from '@/components/common/not-published';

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
  const more = moreInCategory(items, outlet, { limit: 50, lang });

  return (
    <>
      {/* Round 15 (spec 3.8 Outlet): "‹ Shops and food", the h1 and one meta line ("Fashion · KLIA
          Terminal 1 · After security · Open until 00:00"). */}
      <SectionHead
        back={{ href: shopDine, label: sectionLabel('shop-dine', t) }}
        title={outlet.name}
        line={
          <span className="flex flex-wrap items-baseline gap-x-1.5">
            <span>{meta}</span>
            {/* Hours not published are said once, in the Hours row with where to check (BU-6h, I4). */}
            {outlet.hours ? (
              <>
                <span aria-hidden="true">·</span>
                <StatusLine hours={outlet.hours} size="body" className="inline-flex" />
              </>
            ) : null}
          </span>
        }
      />
      <SectionMain>
        {translationMissing ? <TranslationNotice /> : null}
        {/* The answer: the plate (about 120 px, was 239), the description in two lines, the tag and
            the two actions (Show on floor plan, Save). */}
        <div data-answer="" data-block="outlet-card" className="outlet-card">
          <LogoPlate
            mark={markForName(outlet.name)}
            box="outletPage"
            name={outlet.name}
            wordmark={wordmarkStep(outlet.name)}
            size="tile"
            className="outlet-card-plate"
            corner={
              outlet.halal === 'certified' ? (
                <span className="type-caption rounded-pill bg-positive-bg px-2 py-0.5 font-semibold text-positive-fg forced-colors:border forced-colors:border-[CanvasText]">
                  {t('commercePages.directory.halal.certified')}
                </span>
              ) : undefined
            }
          />
          {/* Phones: the plate with its tag, then the description across the card, then the actions;
              from 48rem the description (2 lines), the tag and the actions sit beside the plate. */}
          <div className="outlet-card-tag">
            <ProvenanceTag provenance={outlet.provenance} length="short" />
          </div>
          {outlet.description ? <p className="type-body outlet-card-text text-ink-2">{outlet.description}</p> : null}
          <div className="outlet-card-actions">
            {outlet.mapHref ? (
              <Button asChild iconStart="map">
                <LocaleLink href={outlet.mapHref}>{t('commercePages.outlet.showOnPlan')}</LocaleLink>
              </Button>
            ) : null}
            <SavePlaceButton id={outlet.id} airport={airport.slug} title={outlet.name} href={outlet.href ?? `/${airport.slug}/shop-dine/${outlet.slug}`} />
          </div>
        </div>

        {/* Where and Hours only ("Halal: Not published", "Price: Not published" and the repeated
            side-of-security row go: the meta line says the side). */}
        <SectionBlock titleId="outlet-facts-title" title={t('commercePages.outlet.detailsTitle')} block="outlet-details">
          <dl data-outlet-facts="" className="sec-list outlet-facts">
            <div data-fact="where">
              <dt>{t('commercePages.r15.whereTitle')}</dt>
              <dd>
                <OutletWhere outlet={outlet} t={t} mapPageHref={mapPageHref} />
              </dd>
            </div>
            <div data-fact="hours">
              <dt>{t('commercePages.r15.hoursTitle')}</dt>
              {/* Not published: the row itself says where to look (BU-6h, I4). */}
              <dd>
                {outlet.hours ? (
                  <HoursText hours={outlet.hours} />
                ) : (
                  <>
                    <NotPublished />{' '}
                    <ExternalLink href={officialUrl} className="type-body-sm">
                      {t('commercePages.partial.officialTitle')}
                    </ExternalLink>
                  </>
                )}
              </dd>
            </div>
          </dl>
          {outlet.hours ? (
            <p className="type-body-sm mt-3 text-ink-2">
              {t('commercePages.outlet.checkOfficial')}{' '}
              <ExternalLink href={officialUrl}>{t('commercePages.partial.officialTitle')}</ExternalLink>
            </p>
          ) : null}
          {/* "More in {category}" closes the details block (one group with it, BU-2a, I4). */}
          {more.length > 0 ? (
            <SectionRowLink href={`${shopDine}?cat=${encodeURIComponent(outlet.categoryKey)}`} icon="shopping-bag" className="mt-8">
              {t('commercePages.r15.moreIn', { category: categoryName })} <span className="text-ink-2">({more.length})</span>
            </SectionRowLink>
          ) : null}
        </SectionBlock>

        <SourcesDisclosure t={t} airport={{ name: airportName(airport.slug, lang), gapsHref: gapsHref(airport.slug) }} groups={[{ sources: resolveSources(record.sources) }]} id="outlet-sources" className="sec-sources" />
      </SectionMain>
    </>
  );
}
