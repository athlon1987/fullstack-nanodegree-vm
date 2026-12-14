import { mapPoiKindLabel, resolveSources, type Lang } from '@/content';
import { ComingSoonRoute, comingSoonMetadata, isComingSoonRoute } from '@/components/coming-soon/coming-soon-page';
import { allAirportParams } from '@/components/shell/sections.server';
import { getT, toLang } from '@/lib/i18n';
import { gapsHref } from '@/lib/nav/gaps-href.server';
import { airportName } from '@/lib/nav/site-tree';
import { localAirport, airportSectionMetadata, loadAirportPage, sectionStaticParams, type AirportPageParams } from '@/components/airport/section-page';
import { OpenTarget } from '@/components/airport/open-target';
import { SectionBlock, SectionHead, SectionMain, SectionRowLink, sectionLabel } from '@/components/airport/section-frame';
import { sourceSupports } from '@/components/airport/section-sources';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { SourcesDisclosure } from '@/components/common/sources-disclosure';
import { TranslationNotice } from '@/components/common/translation-notice';
import { HoursText } from '@/components/commerce/fact-rows';
import { loungeGroups, type LoungeEntry, type LoungeGroup } from '@/components/commerce/lounge-groups.server';
import { LogoPlate } from '@/components/commerce/logo-plate';
import { needsTranslationNotice } from '@/components/map/map-view.server';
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
 * Lounges (round 15, spec 3.8; PG-T12): the h1 "Lounges" and one sentence ("Access and prices are
 * set by each lounge; check with your airline or the lounge.", replacing 29 "not published" lines),
 * then one list by terminal and side of security: equal tiles where the side is known (plate, name,
 * location, hours, Show on map, the operator's page; details behind a tap), rows where it is not
 * confirmed. Malaysia Airports' own list joins the groups by name (no "Also described above"), and
 * "Between flights? Rest airside or landside ›" leads to the explainer's one home on KLIA's Transit
 * page. Gone: the place band, eyebrow and lead, "At a glance", the second list and "Not listed
 * here" (the gaps link inside Sources).
 *
 * No page-level `<Suspense>` (round 3). An airport without this section gets its coming-soon page.
 */
export default function LoungesPage({ params }: PageProps<'/[lang]/[airport]/lounges'>) {
  return (
    <I18nPageScope namespaces={['commercePages']}>
      <Lounges params={params} />
    </I18nPageScope>
  );
}

function groupTitle(group: LoungeGroup, t: ReturnType<typeof getT>): string {
  const side = t(`commercePages.r15.groupSide.${group.side === 'landside' && group.listingOnly ? 'listedLandside' : group.side}`);
  return group.terminalName ? t('commercePages.r15.groupTitle', { terminal: group.terminalName, side }) : side;
}

async function Lounges({ params }: { params: AirportPageParams }) {
  const { lang: rawLang, airport: slug } = await params;
  if (!hasOwnPage(slug)) return <ComingSoonRoute lang={rawLang} slug={slug} section="lounges" />;
  const { lang, t, airport, content } = await loadAirportPage(params, 'lounges');
  const name = airportName(airport.slug, lang);
  const groups = loungeGroups(content, lang, (kind) => mapPoiKindLabel(kind as never, lang));
  const translationMissing = needsTranslationNotice(
    content.facilities.flatMap((facility) => [facility.name, facility.description, facility.locationNote, facility.access]),
    lang,
  );
  const items = groups.flatMap((group) => group.entries.map((entry) => ({ name: entry.name, ids: entry.sourceIds })));
  // One operator link per address on the page (BU-6e, I4): the three Malaysia Airlines Golden Lounges
  // share one operator page, so the first carries it in its row and the others inside "Details".
  const operatorInRow = new Set<string>();
  const operatorSeen = new Set<string>();
  for (const entry of groups.flatMap((group) => group.entries)) {
    if (!entry.operatorUrl || operatorSeen.has(entry.operatorUrl)) continue;
    operatorSeen.add(entry.operatorUrl);
    operatorInRow.add(entry.id);
  }

  // Round 15 verify (V5-08; BU-3): at an airport with more than one terminal, one line of in-page links,
  // one per terminal with its count, to its first group ("KLIA Terminal 2" was about two phone screens
  // down, after Terminal 1's eight tiles). Plain fragment links: they work without JavaScript.
  const byTerminal = [...new Set(groups.map((group) => group.terminal))].map((terminal) => {
    const own = groups.filter((group) => group.terminal === terminal);
    return { terminal, id: own[0].id, name: own[0].terminalName ?? terminal, count: own.reduce((sum, group) => sum + group.entries.length, 0) };
  });

  return (
    <>
      <SectionHead title={sectionLabel('lounges', t)} line={t('commercePages.r15.accessLine')} />
      <SectionMain>
        {translationMissing ? <TranslationNotice /> : null}
        {byTerminal.length > 1 ? (
          <nav aria-label={t('commercePages.r15.byTerminal')} className="lounge-jump" data-lounge-jump="">
            <ul>
              {byTerminal.map((item) => (
                <li key={item.terminal}>
                  <a href={`#${item.id}`} className="lounge-jump-link">
                    {item.name} <span className="font-normal text-ink-2 tabular">{t('commercePages.r15.count', { count: item.count })}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        {groups.map((group, index) => (
          <SectionBlock
            key={group.id}
            id={group.id}
            titleId={`${group.id}-title`}
            title={
              <>
                {groupTitle(group, t)} <span className="font-normal text-ink-2">{t('commercePages.r15.count', { count: group.entries.length })}</span>
              </>
            }
            block="lounge-group"
          >
            <div data-answer={index === 0 ? '' : undefined}>
              {group.side === 'unknown' ? (
                <ul className="sec-list">
                  {group.entries.map((entry) => (
                    <LoungeRow key={entry.id} entry={entry} lang={lang} operatorInRow={operatorInRow.has(entry.id)} />
                  ))}
                </ul>
              ) : (
                <ul className="lounge-grid">
                  {group.entries.map((entry) => (
                    <LoungeTile key={entry.id} entry={entry} lang={lang} operatorInRow={operatorInRow.has(entry.id)} />
                  ))}
                </ul>
              )}
            </div>
          </SectionBlock>
        ))}

        {/* The explainer's one home is KLIA's Transit page (spec 3.8, 3.9). */}
        <SectionRowLink href="/kul/transit#rest-airside-or-landside" icon="sofa" className="mt-8">
          {t('commercePages.r15.restLink')}
        </SectionRowLink>

        <SourcesDisclosure
          t={t}
          airport={{ name, gapsHref: gapsHref(airport.slug) }}
          groups={[{ sources: resolveSources(items.flatMap((item) => item.ids)), supports: sourceSupports(items) }]}
          id="lounges-sources"
          className="sec-sources"
        />
        <OpenTarget />
      </SectionMain>
    </>
  );
}

/**
 * A lounge as an equal tile: plate, name, kind, location, hours, its links, and a "Details" disclosure.
 * B6 (say it once, P6; BU-1 Lounges): the kind is not repeated under a name that already says it
 * ("Plaza Premium Lounge" was followed by "Lounge"); "Plaza Premium First" still says "Lounge".
 */
function LoungeTile({ entry, lang, operatorInRow }: { entry: LoungeEntry; lang: Lang; operatorInRow: boolean }) {
  const kindInName = entry.name.toLocaleLowerCase(lang).includes(entry.kind.toLocaleLowerCase(lang));
  return (
    <li id={entry.id} className="lounge-tile" data-lounge-tile="">
      <div className="lounge-tile-head">
        <LogoPlate box="tile" size="badge" name={entry.operator ?? entry.name} className="lounge-plate bg-page" />
        <div className="min-w-0">
          <h3 className="type-title-sm text-ink">{entry.name}</h3>
          {kindInName ? null : <p className="type-body-sm mt-0.5 text-ink-2">{entry.kind}</p>}
        </div>
      </div>
      <LoungeFacts entry={entry} lang={lang} operatorInRow={operatorInRow} />
    </li>
  );
}

/** A place whose side of security is not confirmed, as a row (Kepler, DaySleeper). */
function LoungeRow({ entry, lang, operatorInRow }: { entry: LoungeEntry; lang: Lang; operatorInRow: boolean }) {
  return (
    <li id={entry.id} className="lounge-row" data-row="">
      <div className="fac-entry-head">
        <h3 className="type-title-sm text-ink">{entry.name}</h3>
        <span className="type-body-sm text-ink-2">{entry.kind}</span>
      </div>
      <LoungeFacts entry={entry} lang={lang} operatorInRow={operatorInRow} />
    </li>
  );
}

/** Where, hours, the listing's other side, links, and the details behind a tap (description, access, operator, tag). */
function LoungeFacts({ entry, lang, operatorInRow }: { entry: LoungeEntry; lang: Lang; operatorInRow: boolean }) {
  const t = getT(lang);
  const operatorLink = entry.operatorUrl ? (
    <ExternalLink href={entry.operatorUrl} variant="action" data-handoff="lounge-operator">
      {t('commercePages.r15.operator')}
    </ExternalLink>
  ) : null;
  const operatorInDetails = Boolean(operatorLink) && !operatorInRow;
  return (
    <>
      {entry.where ? <p className="type-body-sm text-ink">{entry.where}</p> : null}
      {entry.hours ? (
        <p className="type-body-sm text-ink">
          <HoursText hours={entry.hours} />
        </p>
      ) : null}
      {/* The links and "Details" share one row (round 15: about 40 px less per tile on phones). */}
      <div className="lounge-links type-body-sm">
        {entry.mapHref ? (
          <LocaleLink href={entry.mapHref} className="link-action">
            <Icon name="map" size="sm" />
            {t(entry.drawn === false ? 'mapPages.places.planList' : 'commercePages.r15.showOnMap')}
            <span className="sr-only"> ({entry.name})</span>
          </LocaleLink>
        ) : null}
        {operatorInRow ? operatorLink : null}
        {entry.bookingUrl ? (
          <ExternalLink href={entry.bookingUrl} variant="action" data-handoff="lounge-booking">
            {t('commercePages.r15.book')}
          </ExternalLink>
        ) : null}
      {entry.description || entry.access || entry.listedSide || entry.listedAt?.length || operatorInDetails ? (
        <details className="lounge-more">
          <summary>{t('commercePages.r15.details')}</summary>
          <div className="lounge-more-body">
            {entry.listedSide ? (
              <p className="type-body-sm text-ink">
                {t(`commercePages.r15.listedOtherSide.${entry.listedSide}`)}
                {entry.listedAs ? ` ${t('commercePages.r15.listedAs', { text: entry.listedAs })}.` : null}
              </p>
            ) : null}
            {entry.listedAt?.length ? <p className="type-body-sm text-ink">{t('commercePages.r15.listedAt', { places: entry.listedAt.join('; ') })}</p> : null}
            {entry.description ? <p className="type-body-sm text-ink-2">{entry.description}</p> : null}
            {entry.access ? <p className="type-body-sm text-ink-2">{entry.access}</p> : null}
            {entry.operator ? (
              <p className="type-body-sm text-ink-2">
                {t('commercePages.lounges.operator')}: {entry.operator}
              </p>
            ) : null}
            {operatorInDetails ? <p className="type-body-sm">{operatorLink}</p> : null}
            <ProvenanceTagView provenance={entry.provenance} label={t(`provenance.${entry.provenance}.short`)} />
          </div>
        </details>
      ) : (
        <ProvenanceTagView provenance={entry.provenance} label={t(`provenance.${entry.provenance}.short`)} className="self-center" />
      )}
      </div>
    </>
  );
}
