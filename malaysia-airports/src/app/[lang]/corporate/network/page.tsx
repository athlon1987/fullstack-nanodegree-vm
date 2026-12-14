import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { AIRPORTS, CORPORATE_KEY_FIGURES, GROUP_COMPANIES, NETWORK_PROJECTS, TRAFFIC_FIGURES, airportsByClassification, getCorporatePage, localizeAirport, pick } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import { nodeLabel } from '@/lib/nav/site-tree';
import { LocaleLink } from '@/components/common/locale-link';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { PageSources } from '@/components/corporate/page-sources';
import { factViews, formatMillions, formatPartialDate, mediaView, provenanceOf, resolveCorporateSources } from '@/components/corporate/corporate-data.server';
import { sourcesGroup } from '@/components/corporate/corporate-sources';
import { CorporateTitle } from '@/components/corporate/corporate-title';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';

export async function generateMetadata(): Promise<Metadata> {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  return { alternates: languageAlternates(lang, '/corporate/network'), title: nodeLabel('corp.network', t), description: t('corporatePages.network.metaDescription') };
}

/**
 * Our airports (round 15, spec 3.26): one sentence on how the 39 are classified ("Browse all 39
 * airports ›"); the 5 international airports; the Senai, Kerteh and Tanjung Manis note; "How busy" as
 * one row of 4 figures (its only home: 104.4 million passengers in 2025, 63.3 million at KLIA, 153.3
 * million across the group and Istanbul's over 48 million), with one "Figures as of" line; Building
 * the network (3 projects, 2 lines each). Gone: the three count cards (now the sentence), the
 * photograph and the disclaimer card.
 */
export default async function CorporateNetworkPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const title = nodeLabel('corp.network', t);
  const byClass = airportsByClassification();
  const international = byClass.international.map((airport) => localizeAirport(airport, lang));
  const networkPage = getCorporatePage('network');
  const networkSources = resolveCorporateSources(networkPage?.sources);
  const notInNetwork = networkPage?.body.find((block) => block.type === 'paragraph');
  const figures = factViews(CORPORATE_KEY_FIGURES.filter((fact) => fact.id !== 'airports-in-malaysia'), lang);
  const istanbul = GROUP_COMPANIES.find((company) => company.id === 'istanbul-sabiha-gokcen');
  const istanbulTraffic = TRAFFIC_FIGURES.find((figure) => figure.id === 'istanbul-2025');
  const istanbulSources = resolveCorporateSources([...(istanbul?.sources ?? []), ...(istanbulTraffic?.sources ?? [])]);
  const asOf = CORPORATE_KEY_FIGURES.find((fact) => fact.id === 'passengers-malaysia-2025')?.asOf;
  const kotaBharu = mediaView('kota-bharu-expanded-terminal-full-operation', lang);
  const projects = NETWORK_PROJECTS.map((project) => ({ id: project.id, title: pick(project.title, lang), facts: factViews(project.facts, lang) }));

  return (
    <Container className="corp-wrap">
      <CorporateTitle lang={lang} title={title} lead={t('corporatePages.network.lead')} trail={[{ name: nodeLabel('corporate', t), path: '/corporate' }, { name: title, path: '/corporate/network' }]} />

      <section id="structure" aria-labelledby="structure-title" className="corp-block corp-section" data-block="structure">
        <h2 id="structure-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.network.structureTitle')}
        </h2>
        <p className="type-body-lg max-w-reading text-ink">
          {t('corporatePages.round15.classification', { count: AIRPORTS.length, international: byClass.international.length, domestic: byClass.domestic.length, stolport: byClass.stolport.length })}
        </p>
        {notInNetwork && notInNetwork.type === 'paragraph' ? (
          <div className="corp-note">
            <p className="type-body text-ink-2">{pick(notInNetwork.text, lang)}</p>
            <ProvenanceTagView provenance={provenanceOf(networkSources)} label={t(`provenance.${provenanceOf(networkSources)}.short`)} className="mt-2" />
          </div>
        ) : null}
        <LocaleLink href="/airports" className="link-action corp-more">
          {t('corporatePages.network.browseAction', { count: AIRPORTS.length })}
          <Icon name="chevron-right" strokeWidth={2} className="size-4" />
        </LocaleLink>
        <h3 className="type-title-md mt-8 mb-3 text-ink">{t('corporatePages.network.internationalTitle')}</h3>
        <ul className="corp-rows">
          {international.map((airport) => (
            <li key={airport.slug}>
              <LocaleLink href={`/${airport.slug}`} className="help-row">
                <span className="min-w-0">{airport.name}</span>
                <Icon name="chevron-right" strokeWidth={2} className="help-row-chevron" />
              </LocaleLink>
            </li>
          ))}
        </ul>
      </section>

      <section id="traffic" aria-labelledby="traffic-title" className="corp-block corp-section" data-block="how-busy">
        <h2 id="traffic-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.round15.howBusy')}
        </h2>
        {asOf ? <p className="corp-asof">{t('corporatePages.round15.figuresAsOf', { date: formatPartialDate(asOf, lang) })}</p> : null}
        <dl className="corp-figures">
          {figures.map((fact) => (
            <div key={fact.id} className="corp-figure" data-fact={fact.id}>
              <dt className="corp-figure-label">{fact.label}</dt>
              <dd className="corp-figure-value tabular">{fact.value}</dd>
              <dd>
                <ProvenanceTagView provenance={fact.provenance} label={t(`provenance.${fact.provenance}.short`)} />
              </dd>
            </div>
          ))}
          {istanbul && istanbulTraffic ? (
            <div className="corp-figure" data-fact="istanbul-2025">
              <dt className="corp-figure-label">{t('corporatePages.round15.istanbulLabel', { year: istanbulTraffic.period })}</dt>
              <dd className="corp-figure-value tabular">{formatMillions(istanbulTraffic.millions, lang, t, istanbulTraffic.qualifier)}</dd>
              <dd>
                <ProvenanceTagView provenance={provenanceOf(istanbulSources)} label={t(`provenance.${provenanceOf(istanbulSources)}.short`)} />
              </dd>
            </div>
          ) : null}
        </dl>
        {/* V3-06 (HC-NW3): each figure's note ("Up 10.8%, about 61% of all passengers in Malaysia"), in ink
            under the row of figures, so the four figures keep equal boxes. */}
        {figures.some((fact) => fact.note) ? (
          <ul aria-label={t('corporatePages.round15.figureNotes')} className="corp-figure-notes mt-3 flex flex-col gap-1">
            {figures
              .filter((fact) => fact.note)
              .map((fact) => (
                <li key={fact.id} className="type-body-sm text-ink" data-fact-note={fact.id}>
                  <span className="font-semibold">{fact.label}:</span> {fact.note}
                </li>
              ))}
          </ul>
        ) : null}
        <LocaleLink href="/corporate/news#statistics" className="link-action corp-more">
          {t('corporatePages.network.trafficAction')}
          <Icon name="chevron-right" strokeWidth={2} className="size-4" />
        </LocaleLink>
      </section>

      <section id="projects" aria-labelledby="projects-title" className="corp-block corp-section" data-block="projects">
        <h2 id="projects-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.network.projectsTitle')}
        </h2>
        <ul className="corp-rows">
          {projects.map((project) => (
            <li key={project.id} className="corp-row" data-project={project.id}>
              <h3 className="corp-row-label">{project.title}</h3>
              {project.facts.map((fact) => (
                <p key={fact.id} className="corp-row-value" data-fact={fact.id}>
                  <span className="text-ink-2">{fact.label}:</span> {fact.value}
                  {/* V3-06 (HC-NW4): the fact's note (the Aerotrain's trains, the baggage system's store). */}
                  {fact.note ? <span className="text-ink"> {fact.note}</span> : null}
                </p>
              ))}
              <ProvenanceTagView provenance={provenanceOf(project.facts.flatMap((fact) => fact.sources))} label={t(`provenance.${provenanceOf(project.facts.flatMap((fact) => fact.sources))}.short`)} className="corp-row-tag" />
            </li>
          ))}
          {kotaBharu ? (
            <li className="corp-row" data-project="kota-bharu">
              <h3 className="corp-row-label">{kotaBharu.title}</h3>
              <p className="corp-row-value">{kotaBharu.summary}</p>
              <LocaleLink href={`/corporate/news/${kotaBharu.slug}`} className="link-action mt-1 flex w-fit">
                {t('corporatePages.common.readMore')}
                <span className="sr-only">: {kotaBharu.title}</span>
                <Icon name="chevron-right" strokeWidth={2} className="size-4" />
              </LocaleLink>
              <ProvenanceTagView provenance={kotaBharu.provenance} label={t(`provenance.${kotaBharu.provenance}.short`)} className="corp-row-tag" />
            </li>
          ) : null}
        </ul>
      </section>

      <PageSources
        t={t}
        className="corp-sources"
        groups={[
          sourcesGroup(t('corporatePages.network.structureTitle'), [{ label: t('corporatePages.network.structureTitle'), sources: networkSources }]),
          sourcesGroup(t('corporatePages.round15.howBusy'), [
            ...figures.map((fact) => ({ label: `${fact.label}: ${fact.value}`, sources: fact.sources })),
            ...(istanbul ? [{ label: pick(istanbul.label, lang), sources: istanbulSources }] : []),
          ]),
          sourcesGroup(t('corporatePages.network.projectsTitle'), [
            ...projects.flatMap((project) => project.facts.map((fact) => ({ label: `${project.title}: ${fact.label}`, sources: fact.sources }))),
            ...(kotaBharu ? [{ label: kotaBharu.title, sources: kotaBharu.sources }] : []),
          ]),
        ]}
      />
    </Container>
  );
}
