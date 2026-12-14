import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { INTEGRITY_LINKS, REPORT_LIBRARY, type CorporateReportYear } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import type { TKey, Translator } from '@/lib/i18n/translate';
import { nodeLabel } from '@/lib/nav/site-tree';
import { ExternalLink } from '@/components/common/external-link';
import { LocaleLink } from '@/components/common/locale-link';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { PageSources } from '@/components/corporate/page-sources';
import { CorporateDisclosure } from '@/components/corporate/corporate-disclosure';
import { resolveCorporateSources } from '@/components/corporate/corporate-data.server';
import { sourcesGroup } from '@/components/corporate/corporate-sources';
import { CorporateTitle } from '@/components/corporate/corporate-title';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';

export async function generateMetadata(): Promise<Metadata> {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  return { alternates: languageAlternates(lang, '/corporate/governance'), title: nodeLabel('corp.governance', t), description: t('corporatePages.governance.metaDescription') };
}

/** One year of the report library: the year and its reports as links (PDFs on the corporate website). */
function ReportYear({ entry, t }: { entry: CorporateReportYear; t: Translator }) {
  return (
    <li className="corp-report" data-report-year={entry.year}>
      <h3 className="type-title-md tabular text-ink">{entry.year}</h3>
      <ul className="corp-report-links">
        {entry.reports.map((report) => (
          <li key={report.kind}>
            <ExternalLink variant="action" href={report.url} className="type-body-sm min-h-11 text-ink">
              {t(`corporatePages.governance.reportKinds.${report.kind}` as TKey)}
              <span className="sr-only"> {t('corporatePages.governance.reportsPdf', { year: entry.year })}</span>
            </ExternalLink>
          </li>
        ))}
      </ul>
    </li>
  );
}

/**
 * Governance (round 15, spec 3.26): Whistleblowing; Anti-bribery; "Ownership and board ›" and
 * "Operating Agreements ›" as links; Annual reports, the latest year open and the earlier years in
 * one closed list. Gone: the privacy card (Privacy and the footer), the scam card (the Scam alerts
 * help topic), the company number (About's sources) and the disclaimer card.
 */
export default async function CorporateGovernancePage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const title = nodeLabel('corp.governance', t);
  const integrity = resolveCorporateSources(['corp-mahb-integrity']);
  const reports = resolveCorporateSources(['corp-mahb-annual-reports']);
  const [latest, ...earlier] = REPORT_LIBRARY;
  // The integrity pages are Malaysia Airports' own (official); their source is in Sources and dates.
  const tag = <ProvenanceTagView provenance="official" label={t('provenance.official.short')} className="mt-3" />;

  return (
    <Container className="corp-wrap">
      {/* I4: from 48rem the title and the integrity cards fill the first screen, so the two rows into
          About (one path, two anchors: BU-6e) and the reports (BU-2, 18 at 1440) start on the second. */}
      <div className="corp-gov-first">
        <CorporateTitle lang={lang} title={title} lead={t('corporatePages.governance.lead')} trail={[{ name: nodeLabel('corporate', t), path: '/corporate' }, { name: title, path: '/corporate/governance' }]} />
        <div className="corp-cards" data-block="integrity">
          <section aria-labelledby="whistle-title" className="corp-card">
            <h2 id="whistle-title" className="type-display-sm text-ink">
              {t('corporatePages.governance.whistleTitle')}
            </h2>
            <p className="type-body mt-1.5 text-ink-2">{t('corporatePages.governance.whistleBody')}</p>
            <ul className="corp-card-links">
              <li>
                <ExternalLink variant="action" href={INTEGRITY_LINKS.whistleblowingProgram} className="type-body-sm text-ink">
                  {t('corporatePages.governance.whistleProgram')}
                </ExternalLink>
              </li>
              <li>
                <ExternalLink variant="action" href={INTEGRITY_LINKS.whistleblowingPolicy} className="type-body-sm text-ink">
                  {t('corporatePages.governance.whistlePolicy')}
                </ExternalLink>
              </li>
              <li>
                <ExternalLink variant="action" href={INTEGRITY_LINKS.reportConcern} className="type-body-sm text-ink">
                  {t('corporatePages.governance.whistleForm')}
                </ExternalLink>
              </li>
            </ul>
            {tag}
          </section>
          <section aria-labelledby="bribery-title" className="corp-card">
            <h2 id="bribery-title" className="type-display-sm text-ink">
              {t('corporatePages.governance.briberyTitle')}
            </h2>
            <p className="type-body mt-1.5 text-ink-2">{t('corporatePages.governance.briberyBody')}</p>
            <ul className="corp-card-links">
              <li>
                <ExternalLink variant="action" href={INTEGRITY_LINKS.antiBribery} className="type-body-sm text-ink">
                  {t('corporatePages.governance.briberyStatement')}
                </ExternalLink>
              </li>
              <li>
                <ExternalLink variant="action" href={INTEGRITY_LINKS.managementMessage} className="type-body-sm text-ink">
                  {t('corporatePages.governance.briberyMessage')}
                </ExternalLink>
              </li>
            </ul>
            {tag}
          </section>
        </div>
      </div>
      <ul className="corp-rows corp-links" data-block="governance-links">
        <li>
          <LocaleLink href="/corporate/about#ownership" className="help-row">
            <span className="min-w-0">{t('corporatePages.governance.ownershipTitle')}</span>
            <Icon name="chevron-right" strokeWidth={2} className="help-row-chevron" />
          </LocaleLink>
        </li>
        <li>
          <LocaleLink href="/corporate/about#agreements" className="help-row">
            <span className="min-w-0">{t('corporatePages.governance.agreementsTitle')}</span>
            <Icon name="chevron-right" strokeWidth={2} className="help-row-chevron" />
          </LocaleLink>
        </li>
      </ul>
      <section id="reports" aria-labelledby="reports-title" className="corp-block corp-section" data-block="reports">
        <h2 id="reports-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.governance.reportsTitle')}
        </h2>
        <ul aria-label={t('corporatePages.governance.reportsCaption')} className="corp-reports">
          {latest ? <ReportYear entry={latest} t={t} /> : null}
        </ul>
        {earlier.length > 0 ? (
          <CorporateDisclosure className="mt-3" summary={t('corporatePages.round15.reportsEarlier', { from: earlier[earlier.length - 1].year, to: earlier[0].year })}>
            <ul className="corp-reports">
              {earlier.map((entry) => (
                <ReportYear key={entry.year} entry={entry} t={t} />
              ))}
            </ul>
          </CorporateDisclosure>
        ) : null}
      </section>
      <PageSources
        t={t}
        className="corp-sources"
        groups={[
          sourcesGroup(t('corporatePages.governance.whistleTitle'), [
            { label: t('corporatePages.governance.whistleTitle'), sources: integrity },
            { label: t('corporatePages.governance.briberyTitle'), sources: integrity },
          ]),
          sourcesGroup(t('corporatePages.governance.reportsTitle'), [{ label: t('corporatePages.governance.reportsTitle'), sources: reports }]),
        ]}
      />
    </Container>
  );
}
