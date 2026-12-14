import { ComingSoonRoute, comingSoonMetadata, isComingSoonRoute } from '@/components/coming-soon/coming-soon-page';
import { allAirportParams } from '@/components/shell/sections.server';
import { pick, resolveSources, terminalLabel } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import { gapsHref } from '@/lib/nav/gaps-href.server';
import { airportName } from '@/lib/nav/site-tree';
import { localAirport, airportSectionMetadata, loadAirportPage, sectionStaticParams, type AirportPageParams } from '@/components/airport/section-page';
import { SectionBlock, SectionHead, SectionMain, SectionRowLink, sectionLabel, splitName } from '@/components/airport/section-frame';
import { sourceSupports } from '@/components/airport/section-sources';
import { LocaleLink } from '@/components/common/locale-link';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { SourcesDisclosure, type SourcesGroup } from '@/components/common/sources-disclosure';
import { TranslationNotice } from '@/components/common/translation-notice';
import { TransportAnswer } from '@/components/transport/transport-answer';
import { OpenTarget } from '@/components/airport/open-target';
import { transportPageModel } from '@/components/transport/transport-data.server';
import { TransferRows, TransportOptions } from '@/components/transport/transport-options';
import { Icon } from '@/components/ui/icon';
import { I18nPageScope } from '@/lib/i18n/page-scope';

/** Airports with content for this section: they get the page below. */
const ownPageParams = () => sectionStaticParams('transport');
const hasOwnPage = (slug: string) => ownPageParams().some((listed) => listed.airport === slug);

/** Round 10 (client request 4): every airport is prerendered; one without content gets its coming-soon page. */
export const generateStaticParams = () => allAirportParams();

/** Fully static for every airport (round 10: coming-soon pages for those without this section); an unknown code gets a 404 on the first request (C-06). */
export const ensureStatic = 'navigation';

export async function generateMetadata({ params }: PageProps<'/[lang]/[airport]/transport'>) {
  const { lang, airport: slug } = await params;
  if (isComingSoonRoute(slug, hasOwnPage(slug))) return comingSoonMetadata(lang, slug, 'transport');
  const airport = localAirport(slug, lang);
  const t = getT(toLang(lang));
  return airportSectionMetadata(
    params,
    'transport',
    airport
      ? {
          title: t('transportPages.transport.metaTitle', { airport: airport.shortName }),
          description: t('transportPages.transport.metaDescription', { airport: airport.name }),
        }
      : {},
  );
}

/**
 * Transport (round 15, spec 3.8; mockup transport-*): the h1 "Transport", the answer card ("To KL
 * Sentral": KLIA Ekspres, 28 min, RM 55 until 31 Dec 2026, RM 65 from 1 Jan 2027), the one scam rule,
 * "All options" as rows with a destination select and a sort menu, "Driving? Parking at KLIA ›",
 * "Between the terminals" (`#between-the-terminals`, the only copy of the terminal-change warning on
 * the site; Transit links here), and one Sources and dates disclosure. Gone: the place band and its
 * Pause control, the eyebrow and lead, the jump chips, the answer card's last line, the scam card and
 * its copies in the taxi and e-hailing cards, the sort explanation and "Estimated unless marked
 * otherwise", the view switch, "Not covered here yet" (car rental at KLIA is on the gaps list) and
 * "What we have not verified" (the gaps link inside Sources). Visible h2 blocks: 3 (BU-6i).
 *
 * No page-level `<Suspense>` (round 3): every listed airport is complete in the static HTML. An
 * airport without this section gets its coming-soon page; an unknown code gets `MissingPage`.
 */
export default function TransportPage({ params }: PageProps<'/[lang]/[airport]/transport'>) {
  return (
    <I18nPageScope namespaces={['transportPages']}>
      <Transport params={params} />
    </I18nPageScope>
  );
}

async function Transport({ params }: { params: AirportPageParams }) {
  const { lang: rawLang, airport: slug } = await params;
  if (!hasOwnPage(slug)) return <ComingSoonRoute lang={rawLang} slug={slug} section="transport" />;
  const { lang, t, airport, sections, content } = await loadAirportPage(params, 'transport');
  const model = transportPageModel(content, lang);
  const name = airportName(airport.slug, lang);
  const touts = model.context.touts;
  const transfers = [...model.between, ...model.inside];
  // "Inside Terminal 1: Aerotrain": a people mover inside one terminal names that terminal (its short label: the page already says KLIA).
  const insideTitles = Object.fromEntries(
    model.inside.map((option) => {
      const terminal = option.boarding[0]?.terminal;
      const label = terminal ? terminalLabel(content.airport, terminal, lang, { short: true }) : name;
      return [option.id, t('transportPages.r15.inside', { terminal: label, name: splitName(pick(option.name, lang))[0] })];
    }),
  );
  const warning = model.transferNotes[0];
  const named = (option: { name: Parameters<typeof pick>[0]; sources: readonly string[] }) => ({ name: pick(option.name, lang), ids: option.sources });
  const answerOption = model.answer ? content.transport.find((option) => option.id === model.answer?.optionId) : undefined;

  // One Sources and dates disclosure (HO-4), grouped by the page's own h2s; each source names what it supports.
  const groups: SourcesGroup[] = [];
  if (model.answer && answerOption) {
    groups.push({ heading: t('transportPages.r15.answerTitle', { place: model.answer.place }), sources: resolveSources(answerOption.sources), supports: sourceSupports([named(answerOption)]) });
  }
  const optionItems = [...model.planner.map(named), ...(touts ? [{ name: t('transportPages.r15.scamLink'), ids: touts.sourceIds }] : [])];
  groups.push({ heading: t('transportPages.r15.allOptions'), sources: resolveSources(optionItems.flatMap((item) => item.ids)), supports: sourceSupports(optionItems) });
  if (transfers.length > 0) {
    const items = [...model.transferNotes.map((note) => ({ name: note.title, ids: note.sourceIds })), ...transfers.map(named)];
    groups.push({ heading: t('transportPages.r15.between'), sources: resolveSources(items.flatMap((item) => item.ids)), supports: sourceSupports(items) });
  }

  return (
    <>
      <SectionHead title={sectionLabel('transport', t)} />
      <SectionMain>
        {model.translationMissing ? <TranslationNotice /> : null}
        {model.answer ? <TransportAnswer answer={model.answer} t={t} lang={lang} timeZone={airport.timezone} /> : null}

        {/* The scam rule, said once (C-02 stays true: it precedes every taxi and e-hailing row). */}
        {touts ? (
          <p className="sec-rule type-body text-ink" data-block="scam-rule">
            <Icon name="shield-check" size="md" className="sec-rule-icon" />
            <span>
              {t('transportPages.r15.scamRule')}{' '}
              <LocaleLink href={touts.helpHref} className="link-action whitespace-nowrap">
                {t('transportPages.r15.scamLink')}
                <Icon name="chevron-right" size="xs" strokeWidth={2.25} />
              </LocaleLink>
            </span>
          </p>
        ) : null}

        {model.planner.length > 0 ? (
          <TransportOptions
            context={model.context}
            options={model.planner}
            answer={!model.answer}
            after={
              sections.includes('parking') ? (
                <SectionRowLink href={`/${airport.slug}/parking`} icon="square-parking" className="mt-3">
                  {t('transportPages.r15.driving', { airport: name })}
                </SectionRowLink>
              ) : undefined
            }
          />
        ) : null}

        {transfers.length > 0 ? (
          <SectionBlock id="between-the-terminals" titleId="between-the-terminals-title" title={t('transportPages.r15.between')} block="between-the-terminals">
            {warning ? (
              // One warning line; what it means opens under it (the note's own words and tag).
              <details className="sec-warning" data-row="">
                <summary>
                  <Icon name="triangle-alert" size="md" className="sec-warning-icon" />
                  <span className="sec-warning-text">{warning.title}.</span>
                  <span className="sec-warning-more">{t('transportPages.r15.whyWarning')}</span>
                </summary>
                <div className="sec-warning-body">
                  <p className="type-body-sm text-ink-2">{warning.body}</p>
                  <ProvenanceTagView provenance={warning.provenance} label={t(`provenance.${warning.provenance}.short`)} className="mt-2" />
                </div>
              </details>
            ) : null}
            <TransferRows options={transfers} context={model.context} titles={insideTitles} />
          </SectionBlock>
        ) : null}

        <SourcesDisclosure t={t} airport={{ name, gapsHref: gapsHref(airport.slug) }} groups={groups} id="transport-sources" className="sec-sources" />
        {/* A link to an option (`#transport-kul-klia-ekspres`, search results, legacy redirects) opens its row. */}
        <OpenTarget />
      </SectionMain>
    </>
  );
}
