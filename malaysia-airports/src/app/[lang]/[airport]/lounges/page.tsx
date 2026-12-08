import { terminalLabel, type Lang } from '@/content';
import { ComingSoonRoute, comingSoonMetadata, isComingSoonRoute } from '@/components/coming-soon/coming-soon-page';
import { allAirportParams } from '@/components/shell/sections.server';
import { getT, toLang } from '@/lib/i18n';
import { localAirport, airportSectionMetadata, loadAirportPage, sectionStaticParams, type AirportPageParams } from '@/components/airport/section-page';
import { Breadcrumbs } from '@/components/common/breadcrumbs';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { TranslationNotice } from '@/components/common/translation-notice';
import {
  REST_CATEGORIES,
  needsTranslationNotice,
  officialAirportPage,
  officialLoungeListing,
  restViews,
  type RestView,
} from '@/components/commerce/commerce-view.server';
import { LoungeCard, LoungeDetails } from '@/components/commerce/lounge-card';
import { Reveal } from '@/lib/motion';
import { ProvenanceDefault } from '@/components/common/provenance-tag';
import { sharedProvenance } from '@/components/common/shared-provenance';
import { RestExplainer } from '@/components/commerce/rest-explainer';
import { loungePlaces, placeGroups } from '@/components/facilities/facility-places.server';
import { PlaceListing } from '@/components/facilities/place-listing';
import { TerminalSections } from '@/components/commerce/terminal-sections';
import { sectionPath } from '@/components/shell/sections';
import { Button } from '@/components/ui/button';
import { ServiceBody, ServiceIntro } from '@/components/facilities/service-frame';
import { servicePlace } from '@/components/facilities/service-place';
import { GlancePanel } from '@/components/commerce/glance-panel';
import { Icon } from '@/components/ui/icon';
import { I18nPageScope } from '@/lib/i18n/page-scope';

/** Airports with content for this section: they get the page below. */
const ownPageParams = () => sectionStaticParams('lounges');
const hasOwnPage = (slug: string) => ownPageParams().some((listed) => listed.airport === slug);

/** Round 10 (client request 4): every airport is prerendered; one without content gets its coming-soon page. */
export const generateStaticParams = () => allAirportParams();

/** Fully static for every airport (round 10: coming-soon pages for those without this section); an unknown code gets a 404 on the first request (C-06). */
export const ensureStatic = 'navigation';

export async function generateMetadata({ params }: PageProps<'/[lang]/[airport]/lounges'>) {
  const { lang, airport: slug } = await params;
  if (isComingSoonRoute(slug, hasOwnPage(slug))) return comingSoonMetadata(lang, slug, 'lounges');
  const airport = localAirport(slug, lang);
  const t = getT(toLang(lang));
  return airportSectionMetadata(params, 'lounges', airport ? { description: t('commercePages.lounges.metaDescription', { airport: airport.name }) } : {});
}

/**
 * Lounges, hotels, rest and shower facilities at one airport, by terminal and side of security.
 *
 * No page-level `<Suspense>` (round 3, the static shell round 2 gave the airport overview, board and
 * map): every listed airport is complete in the static HTML, so the heading and the first content
 * paint with the document instead of waiting for React's throttled `$RC` reveal script (LCP 4.3 s on
 * transport). An airport without this section gets its coming-soon page (round 10); an unknown code gets `MissingPage`, a 404 with the site shell.
 */
export default function LoungesPage({ params }: PageProps<'/[lang]/[airport]/lounges'>) {
  return (
    <I18nPageScope namespaces={['commercePages']}>
      <Lounges params={params} />
    </I18nPageScope>
  );
}

const SIDES = ['airside', 'landside', 'unknown'] as const;
type Side = (typeof SIDES)[number];

function sideOf(item: RestView): Side {
  return item.zone === 'airside' || item.zone === 'both' ? 'airside' : item.zone;
}

function SideGroups({ items, lang, level, idPrefix, showTerminal }: { items: RestView[]; lang: Lang; level: 2 | 3; idPrefix: string; showTerminal: boolean }) {
  const t = getT(lang);
  const Heading = level === 2 ? 'h2' : 'h3';
  return (
    <div className="flex flex-col gap-10">
      {SIDES.map((side) => {
        const group = items.filter((item) => sideOf(item) === side);
        if (group.length === 0) return null;
        const id = `${idPrefix}-${side}`;
        // Polish (critique-redesign2 item 14): the provenance most cards share is said once under the
        // group's heading ("Official unless marked otherwise"); only a card that differs keeps a tag.
        const shared = sharedProvenance(group);
        return (
          <section key={side} aria-labelledby={id}>
            <div className="mb-4 border-b border-line pb-2">
              <Heading id={id} className="type-title-md flex flex-wrap items-center gap-x-3 gap-y-1 text-ink">
                <Icon name={side === 'airside' ? 'scan-line' : side === 'landside' ? 'door-open' : 'circle-dashed'} size="sm" className="text-ink-2" />
                {t(`commercePages.lounges.groups.${side}`)}
                <span className="type-data-sm text-ink-3">{group.length}</span>
              </Heading>
              <p className="type-body-sm mt-1 text-ink-2">{t(`commercePages.lounges.groups.${side}Hint`)}</p>
              {shared ? <ProvenanceDefault provenance={shared} className="mt-2" /> : null}
            </div>
            {/* Round 14 (spec 4.4 grid 7, 6.6): equal cards with the directory's plate, 1 / 2 / 2 columns;
                what they leave out is in "All details" under the grid. */}
            <Reveal as="ul" stagger data-proportion="lounges" className="grid grid-uniform gap-4 md:grid-cols-2">
              {group.map((item) => (
                <li key={item.id} className="min-w-0">
                  <LoungeCard item={item} lang={lang} showTerminal={showTerminal} headingLevel={level === 2 ? 3 : 4} defaultProvenance={shared} />
                </li>
              ))}
            </Reveal>
            <LoungeDetails items={group} lang={lang} />
          </section>
        );
      })}
    </div>
  );
}

async function Lounges({ params }: { params: AirportPageParams }) {
  const { lang: rawLang, airport: slug } = await params;
  if (!hasOwnPage(slug)) return <ComingSoonRoute lang={rawLang} slug={slug} section="lounges" />;
  const { lang, t, airport, content, sections } = await loadAirportPage(params, 'lounges');
  const items = restViews(content, lang);
  const multiTerminal = airport.terminals.length > 1;
  const counts = REST_CATEGORIES.map((category) => ({ category, count: items.filter((item) => item.category === category).length })).filter(
    (entry) => entry.count > 0,
  );
  const listing = officialLoungeListing(content);
  const translationMissing = needsTranslationNotice(
    content.facilities.flatMap((facility) => [facility.name, facility.description, facility.locationNote, facility.access]),
    lang,
  );

  return (
    <>
      {/* Redesign stage two: the service-page frame; the answer is what the page lists.
          Redesign three: the photograph of the airport's own airside architecture (the overview's
          "Lounges" card) is the place band now, and the panel has none: on a phone the band and the
          panel's photograph were two pictures stacked on the first screen. */}
      <ServiceIntro
        eyebrow={t('commercePages.frame.group')}
        place={servicePlace(airport.slug, lang, 'lounges')}
        title={t('nav.lounges')}
        summary={t('commercePages.lounges.lead')}
        summaryClassName="max-sm:sr-only"
        breadcrumbs={<Breadcrumbs items={[{ label: airport.shortName, href: `/${airport.slug}` }, { label: t('nav.lounges') }]} />}
        answer={
          counts.length > 0 ? (
            <GlancePanel
              title={t('commercePages.frame.atAGlance')}
              rows={counts.map((entry) => ({ key: entry.category, icon: entry.category, label: t.count(`commercePages.lounges.count.${entry.category}`, entry.count) }))}
              footer={t('commercePages.frame.sides')}
            />
          ) : undefined
        }
        actions={
          sections.includes('shop-dine') ? (
            <Button asChild variant="secondary" iconStart="utensils">
              <LocaleLink href={sectionPath(airport.slug, 'shop-dine')}>{t('nav.shopDine')}</LocaleLink>
            </Button>
          ) : undefined
        }
      />
      <ServiceBody className="gap-0 sm:gap-0">
        {translationMissing ? <TranslationNotice className="mb-10" /> : null}
        {multiTerminal ? (
          <TerminalSections
            sections={airport.terminals.map((terminal) => {
              const list = items.filter((item) => item.terminal === terminal.id);
              const id = `lounges-${terminal.id.toLowerCase()}`;
              const name = terminalLabel(airport, terminal.id, lang);
              return {
                id: terminal.id,
                content: (
                  <section aria-labelledby={id} className="mb-14">
                    <h2 id={id} className="type-display-sm mb-6 text-ink">
                      {name}
                    </h2>
                    {list.length > 0 ? (
                      <SideGroups items={list} lang={lang} level={3} idPrefix={id} showTerminal={false} />
                    ) : (
                      <p className="type-body text-ink-2">{t('commercePages.lounges.terminalEmpty', { terminal: name })}</p>
                    )}
                  </section>
                ),
              };
            })}
          />
        ) : (
          <SideGroups items={items} lang={lang} level={2} idPrefix="lounges" showTerminal={false} />
        )}

        {/* Round 13 ("Places"): the lounges and transit hotel in Malaysia Airports' own listing, with
            the location it publishes; a lounge also described above links to its card. */}
        <div className="mt-12 sm:mt-16">
          <PlaceListing
            lang={lang}
            id="lounge-places-title"
            title={t('mapPages.places.loungesTitle')}
            lead={t('mapPages.places.loungesLead')}
            groups={placeGroups(loungePlaces(content), content, lang, content.facilities.filter((facility) => facility.category === 'lounge' || facility.category === 'hotel'))}
            asOf={loungePlaces(content).find((place) => place.asOf)?.asOf}
            open
          />
        </div>

        <RestExplainer lang={lang} transitHref={sections.includes('transit') ? sectionPath(airport.slug, 'transit') : undefined} />

        <section
          aria-labelledby="lounges-gaps-title"
          className="mt-16 grid gap-6 rounded-3xl bg-page-subtle p-6 sm:p-8 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-10"
        >
          <h2 id="lounges-gaps-title" className="type-title-lg text-ink">
            {t('commercePages.lounges.gapsTitle')}
          </h2>
          <div className="min-w-0 max-w-reading">
            <p className="type-body text-ink-2">{t('commercePages.lounges.gapsBody')}</p>
            <ul className="mt-4 flex flex-col gap-1">
              {listing ? (
                <li>
                  <ExternalLink href={listing} variant="action" className="type-body-sm">
                    {t('commercePages.lounges.officialListing')}
                  </ExternalLink>
                </li>
              ) : null}
              <li>
                <ExternalLink href={officialAirportPage(content)} variant="action" className="type-body-sm">
                  {t('commercePages.lounges.officialAirport')}
                </ExternalLink>
              </li>
              {sections.includes('facilities') ? (
                <li>
                  <LocaleLink href={sectionPath(airport.slug, 'facilities')} className="link-action type-body-sm">
                    {t('commercePages.lounges.facilitiesLink')}
                  </LocaleLink>
                </li>
              ) : null}
            </ul>
          </div>
        </section>
      </ServiceBody>
    </>
  );
}
