import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { TRAFFIC_FIGURES, TRAFFIC_RELEASE_PATTERN, type TrafficFigure } from '@/content';
import { getT, toLang, type Lang } from '@/lib/i18n';
import type { Translator } from '@/lib/i18n/translate';
import { nodeLabel } from '@/lib/nav/site-tree';
import { PageSources } from '@/components/corporate/page-sources';
import { CorporateDisclosure } from '@/components/corporate/corporate-disclosure';
import { formatChange, formatMillions, formatPeriod, mediaViews, resolveCorporateSources, toFactView } from '@/components/corporate/corporate-data.server';
import { sourcesGroup } from '@/components/corporate/corporate-sources';
import { CorporateTitle } from '@/components/corporate/corporate-title';
import { FactRows } from '@/components/corporate/fact-rows';
import { NewsRows } from '@/components/corporate/news-rows';
import { Container } from '@/components/ui/container';

export async function generateMetadata(): Promise<Metadata> {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  return { alternates: languageAlternates(lang, '/corporate/news'), title: nodeLabel('corp.media', t), description: t('corporatePages.media.metaDescription') };
}

/** The latest traffic periods shown open; the rest are "All {n} periods" (spec 3.26). */
const LATEST_PERIODS = 3;

/** One reported traffic figure as a row: the period and the airports, the passengers and the change. */
function TrafficRow({ figure, lang, t }: { figure: TrafficFigure; lang: Lang; t: Translator }) {
  return (
    <li className="corp-row corp-traffic" data-traffic={figure.id}>
      <p className="corp-row-label">
        {formatPeriod(figure.period, lang, t)} · {t(`corporatePages.media.scope.${figure.scope}`)}
      </p>
      <p className="corp-row-value tabular">
        <span className="font-semibold">{formatMillions(figure.millions, lang, t, figure.qualifier)}</span>
        {figure.changePct === undefined ? null : <span className="text-ink-2"> · {formatChange(figure.changePct, lang)}</span>}
      </p>
    </li>
  );
}

/**
 * Media centre (round 15, spec 3.26): one line; the 14 news items as compact rows (date, kind,
 * title; natural height, not 474 px cards); then the traffic statistics, the latest 3 open and "All
 * 14 periods" closed, and how often statements appear. One Sources and dates disclosure for both.
 * Gone: the jump chips, the per-row source toggles and the disclaimer card.
 */
export default async function CorporateMediaPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const title = nodeLabel('corp.media', t);
  const items = mediaViews(lang);
  const latest = TRAFFIC_FIGURES.slice(0, LATEST_PERIODS);
  const rest = TRAFFIC_FIGURES.slice(LATEST_PERIODS);
  const pattern = toFactView(TRAFFIC_RELEASE_PATTERN, lang);

  return (
    <Container className="corp-wrap">
      <CorporateTitle lang={lang} title={title} lead={t('corporatePages.media.newsLead')} trail={[{ name: nodeLabel('corporate', t), path: '/corporate' }, { name: title, path: '/corporate/news' }]} />
      <section id="news" aria-labelledby="news-title" className="corp-block corp-section corp-first" data-block="news">
        <h2 id="news-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.media.newsTitle')}
        </h2>
        <NewsRows items={items} t={t} />
      </section>
      <section id="statistics" aria-labelledby="statistics-title" className="corp-block corp-section" data-block="traffic">
        <h2 id="statistics-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.media.statsTitle')}
        </h2>
        <ul aria-label={t('corporatePages.media.tableCaption')} className="corp-rows">
          {latest.map((figure) => (
            <TrafficRow key={figure.id} figure={figure} lang={lang} t={t} />
          ))}
        </ul>
        {rest.length > 0 ? (
          <CorporateDisclosure id="all-periods" className="mt-3" summary={t('corporatePages.round15.allPeriods', { count: TRAFFIC_FIGURES.length })}>
            <ul aria-label={t('corporatePages.media.tableCaption')} className="corp-rows corp-rows-flat">
              {rest.map((figure) => (
                <TrafficRow key={figure.id} figure={figure} lang={lang} t={t} />
              ))}
            </ul>
            {/* How often statements appear: with the full list, where it explains the periods. */}
            <FactRows facts={[pattern]} t={t} className="corp-rows-flat border-t border-line" />
          </CorporateDisclosure>
        ) : (
          <FactRows facts={[pattern]} t={t} className="mt-3" />
        )}
      </section>
      <PageSources
        t={t}
        className="corp-sources"
        groups={[
          sourcesGroup(t('corporatePages.media.newsTitle'), items.map((item) => ({ label: item.title, sources: item.sources }))),
          sourcesGroup(t('corporatePages.media.statsTitle'), [
            ...TRAFFIC_FIGURES.map((figure) => ({ label: `${formatPeriod(figure.period, lang, t)} · ${t(`corporatePages.media.scope.${figure.scope}`)}`, sources: resolveCorporateSources(figure.sources) })),
            { label: pattern.label, sources: pattern.sources },
          ]),
        ]}
      />
    </Container>
  );
}
