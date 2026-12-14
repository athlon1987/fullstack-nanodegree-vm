import { Suspense } from 'react';
import { ComingSoonRoute, comingSoonMetadata, isComingSoonRoute } from '@/components/coming-soon/coming-soon-page';
import { airportsWithContent, pick, resolveSources, type Lang } from '@/content';
import { OpenTarget } from '@/components/airport/open-target';
import { getT, toLang } from '@/lib/i18n';
import type { Translator } from '@/lib/i18n/translate';
import { gapsHref } from '@/lib/nav/gaps-href.server';
import { airportName } from '@/lib/nav/site-tree';
import { localAirport, airportSectionMetadata, loadAirportPageFor, type AirportPageParams } from '@/components/airport/section-page';
import { SectionBlock, SectionHead, SectionMain, SectionRowLink, sectionLabel } from '@/components/airport/section-frame';
import { sourceSupports } from '@/components/airport/section-sources';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { SourcesDisclosure, type SourcesGroup } from '@/components/common/sources-disclosure';
import type { FactView } from '@/components/guides/fact-card';
import { transitData } from '@/components/guides/transit-data.server';
import { DEFAULT_TRANSIT_INPUT } from '@/components/guides/transit-logic';
import { TransitPlanner } from '@/components/guides/transit-planner';
import { TransitPlannerFromUrl } from '@/components/guides/transit-planner-url';
import { transferNotes } from '@/components/shell/sections';
import { airportsWithSection, allAirportParams, offeredSections } from '@/components/shell/sections.server';
import { Icon, type IconKey } from '@/components/ui/icon';
import { I18nPageScope } from '@/lib/i18n/page-scope';

/** KLIA has the planner; Kota Kinabalu and Kuching their transfer facts; the other airports with content a short page. */
const hasOwnPage = (slug: string) => transitAirports().includes(slug);

/** Round 10 (client request 4): every airport is prerendered; any other airport gets its coming-soon page. */
export const generateStaticParams = () => allAirportParams();

/** Fully static for every airport (round 10: coming-soon pages for those without this section); an unknown code gets a 404 on the first request (C-06). */
export const ensureStatic = 'navigation';

const transitAirports = () => [...new Set([...airportsWithSection('transit'), ...airportsWithContent()])];
/** Any airport with content gets a page here (round 2's simple page): the metadata accepts it. */
const servedHere = (_sections: readonly unknown[], slug: string) => airportsWithContent().includes(slug);

export async function generateMetadata({ params }: PageProps<'/[lang]/[airport]/transit'>) {
  const { lang, airport: slug } = await params;
  if (isComingSoonRoute(slug, hasOwnPage(slug))) return comingSoonMetadata(lang, slug, 'transit');
  const airport = localAirport(slug, lang);
  const t = getT(toLang(lang));
  const meta = await airportSectionMetadata(
    params,
    'transit',
    airport ? { title: t('guidePages.transit.metaTitle', { airport: airport.shortName }), description: t('guidePages.transit.metaDescription', { airport: airport.name }) } : {},
    { emptyState: servedHere },
  );
  // Round 15 (spec 2.5): indexed where Transit is offered (KLIA, Kota Kinabalu, Kuching); every other
  // airport's short page is `noindex, follow` and out of the sitemap. An unknown airport keeps the not-found metadata.
  if (!airport) return meta;
  if (offeredSections(slug).includes('transit')) {
    const indexed = { ...meta };
    delete indexed.robots;
    return indexed;
  }
  return { ...meta, robots: { index: false, follow: true } };
}

/**
 * Transit (round 15, spec 3.8 and 3.9).
 *
 * - **KLIA**: the planner (arrive T1 / T2, international or domestic, next flight, ticket, time
 *   between flights) and its plan: the verdict [Estimated], the steps, "Confirm the minimum
 *   connection time with your airline" and "How we estimate it" (closed); when the plan changes
 *   terminals, "You change terminals. How ›" to Transport's `#between-the-terminals` (the identical
 *   2,037 px block goes). Then "With a long layover" (Lounges and rest ›, the two entry facts), "Rest
 *   airside or landside?" (moved from Lounges), "If your first flight is late" (one card and "Your
 *   rights during delays ›"), Sources and dates. Gone: the place band, lead, the verdict summary above
 *   the form, the status box, the three lounge cards, the legend.
 * - **Kota Kinabalu, Kuching** (offered: a transfer fact, spec 2.5): their transfer facts as rows
 *   with their tags (`transferNotes`, the predicate's own rule), "If your first flight is late ›" and
 *   "Connections anywhere: the basics" (closed). No planner.
 * - **Penang, Langkawi, Subang** (not offered): one honest line, "Connecting at KLIA? ›", "If your
 *   first flight is late ›" and the basics (closed); `noindex`, out of the sitemap.
 */
export default function TransitPage({ params }: PageProps<'/[lang]/[airport]/transit'>) {
  return (
    <I18nPageScope namespaces={['guidePages', 'transportPages']}>
      <Transit params={params} />
    </I18nPageScope>
  );
}

async function Transit({ params }: { params: AirportPageParams }) {
  const { lang: rawLang, airport: slug } = await params;
  if (!hasOwnPage(slug)) return <ComingSoonRoute lang={rawLang} slug={slug} section="transit" />;
  const { lang, t, airport, content, sections } = await loadAirportPageFor(params, (has, code) => has.includes('transit') || transitAirports().includes(code));
  const data = transitData(content, lang, t, sections.includes('lounges'));
  const name = airportName(airport.slug, lang);
  const gaps = { name, gapsHref: gapsHref(airport.slug) };
  const planner = airport.terminals.some((terminal) => terminal.id === 'T1') && airport.terminals.some((terminal) => terminal.id === 'T2') && data.options.length > 0;
  const offered = offeredSections(airport.slug).includes('transit');
  const factSources = (facts: readonly FactView[]) => ({ sources: facts.flatMap((fact) => fact.sources), supports: sourceSupports(facts.map((fact) => ({ name: fact.title, ids: fact.sources.map((source) => source.id) }))) });

  if (!planner) {
    const notes = offered ? transferNotes(content.guidesNotes) : [];
    const facts: FactView[] = notes.map((note) => ({ id: note.id, title: pick(note.title, lang), body: pick(note.body, lang), provenance: note.provenance, sources: resolveSources(note.sources) }));
    return (
      <>
        <SectionHead title={sectionLabel('transit', t)} line={offered ? undefined : t('transportPages.r15.transit.noVerified', { airport: name })} />
        <SectionMain>
          {facts.length > 0 ? (
            <SectionBlock titleId="transit-facts-title" title={t('guidePages.transit.simple.notesTitle', { airport: name })} block="transit-facts">
              <ul className="sec-list" data-answer="">
                {facts.map((fact) => (
                  <FactRow key={fact.id} fact={fact} t={t} />
                ))}
              </ul>
            </SectionBlock>
          ) : (
            <div data-answer="" className="mt-2">
              <SectionRowLink href="/kul/transit" icon="arrow-left-right">
                {t('guidePages.transit.simple.kliaTitle')}
              </SectionRowLink>
            </div>
          )}
          <SectionRowLink href="/help/flights" icon="clock-alert" className="mt-3">
            {t('transportPages.r15.transit.late')}
          </SectionRowLink>
          <Basics t={t} />
          {/* Round 15 verify (V3-08; HO-T5): the basics carry a tag (Estimated, from the prototype's
              method), so every short page has its one Sources and dates, with that source, even where
              the airport has no transfer facts (Penang, Langkawi, Senai). */}
          <SourcesDisclosure
            t={t}
            airport={gaps}
            groups={[
              ...(facts.length > 0 ? [factSources(facts)] : []),
              { sources: data.methodSources, supports: sourceSupports([{ name: t('guidePages.transit.simple.basicsTitle'), ids: data.methodSources.map((source) => source.id) }]) },
            ]}
            id="transit-sources"
            className="mt-3"
          />
        </SectionMain>
      </>
    );
  }

  const leaving = [data.entry, data.mdac].filter((fact): fact is FactView => Boolean(fact));
  const groups: SourcesGroup[] = [
    { heading: t('guidePages.transit.planner.title'), sources: [...data.methodSources, ...(data.interTerminal?.sources ?? []), ...data.options.flatMap((fact) => fact.sources), ...[data.mdac, data.customs, ...Object.values(data.checkIn), ...Object.values(data.gates)].flatMap((fact) => fact?.sources ?? [])] },
    { heading: t('guidePages.transit.rest.title'), ...factSources(leaving) },
    { heading: t('guidePages.transit.late.title'), ...factSources(data.late) },
  ];

  return (
    <>
      <SectionHead title={sectionLabel('transit', t)} />
      <SectionMain>
        <noscript>
          <p className="type-body-sm mb-4 rounded-2xl bg-page-subtle p-4 text-ink">{t('guidePages.transit.planner.noJs')}</p>
        </noscript>
        <div data-answer="" data-block="transit-planner">
          <Suspense fallback={<TransitPlanner data={data} initial={DEFAULT_TRANSIT_INPUT} />}>
            <TransitPlannerFromUrl data={data} />
          </Suspense>
        </div>

        <SectionBlock id="transit-rest" titleId="transit-rest-title" title={t('guidePages.transit.rest.title')} block="transit-rest">
          {data.hasLounges ? (
            <SectionRowLink href={`/${airport.slug}/lounges`} icon="sofa" className="mb-3">
              {t('transportPages.r15.transit.loungesRest', { airport: name })}
            </SectionRowLink>
          ) : null}
          {leaving.length > 0 ? (
            <ul className="sec-list">
              {leaving.map((fact) => (
                <FactRow key={fact.id} fact={fact} t={t} />
              ))}
            </ul>
          ) : null}
        </SectionBlock>

        <RestExplainer t={t} lang={lang} />
        <OpenTarget />

        {data.late.length > 0 ? (
          <SectionBlock id="transit-late" titleId="transit-late-title" title={t('guidePages.transit.late.title')} block="transit-late">
            <ul className="sec-list">
              {data.late.map((fact) => (
                <FactRow key={fact.id} fact={fact} t={t} />
              ))}
            </ul>
            <SectionRowLink href="/help/flights" icon="circle-help" className="mt-3">
              {t('guidePages.transit.late.rights')}
            </SectionRowLink>
          </SectionBlock>
        ) : null}

        <SourcesDisclosure t={t} airport={gaps} groups={groups} id="transit-sources" className="sec-sources" />
      </SectionMain>
    </>
  );
}

/** One fact as a row that opens: its title and tag, its words inside. */
function FactRow({ fact, t }: { fact: FactView; t: Translator }) {
  return (
    <li>
      <details id={fact.id} className="sec-row-details" data-row="">
        <summary className="sec-line">
          <span className="sec-row-icon fac-icon">
            <Icon name="info" size="md" />
          </span>
          {/* The tag under the question, so a phone row keeps the question on one or two lines. */}
          <span className="sec-line-label">
            <span className="block">{fact.title}</span>
            <span className="mt-1 block font-normal">
              <ProvenanceTagView provenance={fact.provenance} label={t(`provenance.${fact.provenance}.short`)} />
            </span>
          </span>
          <Icon name="chevron-down" strokeWidth={2} className="sec-row-chev size-[1.125rem]" />
        </summary>
        <div className="sec-row-body">
          <p className="type-body-sm max-w-reading text-ink-2">{fact.body}</p>
          {fact.details?.length ? (
            <dl className="sec-facts">
              {fact.details.map((detail) => (
                <div key={detail.label} className="sec-fact">
                  <dt className="type-body-sm font-semibold text-ink">{detail.label}</dt>
                  <dd className="type-body-sm mt-0.5 text-ink-2">{detail.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </details>
    </li>
  );
}

/** "Connections anywhere: the basics" (closed): a protected connection and a self-transfer, tagged Estimated. */
function Basics({ t }: { t: Translator }) {
  const items = [
    { id: 'protected', title: t('guidePages.transit.simple.protectedTitle'), body: t('guidePages.transit.simple.protectedBody') },
    { id: 'self', title: t('guidePages.transit.simple.selfTitle'), body: t('guidePages.transit.simple.selfBody') },
  ];
  return (
    <details className="sec-more" data-block="transit-basics">
      <summary>
        <span>{t('guidePages.transit.simple.basicsTitle')}</span>
      </summary>
      <div className="sec-more-body">
        {items.map((item) => (
          <div key={item.id}>
            <p className="type-body-sm font-semibold text-ink">{item.title}</p>
            <p className="type-body-sm mt-0.5 text-ink-2">{item.body}</p>
          </div>
        ))}
        <ProvenanceTagView provenance="estimated" label={t('provenance.estimated.short')} className="self-start" />
      </div>
    </details>
  );
}

const EXPLAINER: readonly { id: 'airside' | 'landside'; icon: IconKey; title: string; points: readonly string[] }[] = [
  { id: 'airside', icon: 'scan-line', title: 'commercePages.lounges.explainer.airsideTitle', points: ['commercePages.lounges.explainer.airside1', 'commercePages.lounges.explainer.airside2', 'commercePages.lounges.explainer.airside3'] },
  { id: 'landside', icon: 'door-open', title: 'commercePages.lounges.explainer.landsideTitle', points: ['commercePages.lounges.explainer.landside1', 'commercePages.lounges.explainer.landside2', 'commercePages.lounges.explainer.landside3'] },
];

/**
 * "Rest airside or landside?" (moved from Lounges, spec 3.8 Transit block 6): general advice, a
 * suggestion, as one row that opens (I4: BU-1, the KLIA Transit page was 400 px over at 390; P5,
 * details open on a tap). Links to `#rest-airside-or-landside` open it (`OpenTarget`).
 */
function RestExplainer({ t }: { t: Translator; lang: Lang }) {
  return (
    <details id="rest-airside-or-landside" className="sec-more mt-10" data-block="rest-explainer">
      <summary>
        <span id="rest-explainer-title">{t('commercePages.lounges.explainer.title')}</span>
      </summary>
      <div className="sec-more-body rest-explainer">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="type-body text-ink-2">{t('commercePages.lounges.explainer.lead')}</p>
          <ProvenanceTagView provenance="suggestion" label={t('provenance.suggestion.short')} />
        </div>
        <div className="rest-explainer-cols">
          {EXPLAINER.map((side) => (
            <div key={side.id}>
              <h3 className="type-title-sm flex items-center gap-2 text-ink">
                <Icon name={side.icon} size="sm" className="text-primary-ink" />
                {t(side.title as never)}
              </h3>
              <ul className="mt-2 flex flex-col gap-1.5">
                {side.points.map((point) => (
                  <li key={point} className="type-body-sm text-ink">
                    {t(point as never)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="type-body-sm text-ink">{t('commercePages.lounges.explainer.tip')}</p>
      </div>
    </details>
  );
}
