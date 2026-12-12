import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { CORPORATE_IDENTITY, CORPORATE_LINKS, INTEGRITY_LINKS, REPORT_LIBRARY } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import type { TKey } from '@/lib/i18n/translate';
import { ExternalLink } from '@/components/common/external-link';
import { FactMeta } from '@/components/corporate/fact-meta';
import { CorporateHeader } from '@/components/corporate/corporate-header';
import { factViews, resolveCorporateSources } from '@/components/corporate/corporate-data.server';
import { FactList } from '@/components/corporate/fact-list';
import { LinkOutCard } from '@/components/corporate/link-out-card';
import { PageSection } from '@/components/corporate/page-section';
import { PrototypeNote } from '@/components/corporate/prototype-note';
import { Container } from '@/components/ui/container';
import { Reveal } from '@/lib/motion';

export async function generateMetadata(): Promise<Metadata> {
  const t = getT(toLang(await routeLang()));
  return { alternates: languageAlternates(await routeLang(), '/corporate/governance'), title: t('corporatePages.governance.title'), description: t('corporatePages.governance.metaDescription') };
}

/** Governance: ownership and oversight, agreements, privacy, scam alerts, concerns and company details. */
export default async function CorporateGovernancePage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const sources = (ids: readonly string[]) => resolveCorporateSources(ids);

  return (
    <>
      <CorporateHeader t={t} current="governance" title={t('corporatePages.governance.title')} lead={t('corporatePages.governance.lead')} />
      <Container className="flex flex-col gap-20 pt-12 pb-section sm:gap-24 sm:pt-16">
        <Reveal as="ul" stagger className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <li className="flex">
            <LinkOutCard
              className="w-full"
              icon="landmark"
              title={t('corporatePages.governance.ownershipTitle')}
              links={[
                { href: '/corporate/about#ownership', label: t('corporatePages.governance.ownershipAction') },
                { href: '/corporate/leadership', label: t('corporatePages.governance.boardAction') },
              ]}
            >
              {t('corporatePages.governance.ownershipBody')}
            </LinkOutCard>
          </li>
          <li className="flex">
            <LinkOutCard className="w-full" icon="file-text" title={t('corporatePages.governance.agreementsTitle')} links={[{ href: '/corporate/about#agreements', label: t('corporatePages.governance.agreementsAction') }]}>
              {t('corporatePages.governance.agreementsBody')}
            </LinkOutCard>
          </li>
          <li className="flex">
            <LinkOutCard className="w-full" icon="shield-check" title={t('corporatePages.governance.privacyTitle')} links={[{ href: CORPORATE_LINKS.privacyNotice.url, label: t('corporatePages.governance.privacyAction') }, { href: '/privacy', label: t('corporatePages.governance.privacyPrototype') }]} sources={sources(CORPORATE_LINKS.privacyNotice.sources)}>
              {t('corporatePages.governance.privacyBody')}
            </LinkOutCard>
          </li>
          <li className="flex">
            <LinkOutCard
              className="w-full"
              icon="megaphone"
              title={t('corporatePages.governance.whistleTitle')}
              links={[
                { href: INTEGRITY_LINKS.whistleblowingProgram, label: t('corporatePages.governance.whistleProgram') },
                { href: INTEGRITY_LINKS.whistleblowingPolicy, label: t('corporatePages.governance.whistlePolicy') },
                { href: INTEGRITY_LINKS.reportConcern, label: t('corporatePages.governance.whistleForm') },
              ]}
              sources={sources(['corp-mahb-integrity'])}
            >
              {t('corporatePages.governance.whistleBody')}
            </LinkOutCard>
          </li>
          <li className="flex">
            <LinkOutCard
              className="w-full"
              icon="ban"
              title={t('corporatePages.governance.briberyTitle')}
              links={[
                { href: INTEGRITY_LINKS.antiBribery, label: t('corporatePages.governance.briberyStatement') },
                { href: INTEGRITY_LINKS.managementMessage, label: t('corporatePages.governance.briberyMessage') },
              ]}
              sources={sources(['corp-mahb-integrity'])}
            >
              {t('corporatePages.governance.briberyBody')}
            </LinkOutCard>
          </li>
          <li className="flex">
            <LinkOutCard
              className="w-full"
              icon="triangle-alert"
              title={t('corporatePages.governance.scamTitle')}
              links={[
                { href: CORPORATE_LINKS.scamAlert.url, label: t('corporatePages.governance.scamPassenger') },
                { href: CORPORATE_LINKS.corporateScamAlert.url, label: t('corporatePages.governance.scamCorporate') },
              ]}
              sources={sources([...CORPORATE_LINKS.scamAlert.sources, ...CORPORATE_LINKS.corporateScamAlert.sources])}
            >
              {t('corporatePages.governance.scamBody')}
            </LinkOutCard>
          </li>
        </Reveal>

        <PageSection id="reports" title={t('corporatePages.governance.reportsTitle')} lead={t('corporatePages.governance.reportsLead')}>
          <ul aria-label={t('corporatePages.governance.reportsCaption')} className="flex flex-col border-t border-line">
            {REPORT_LIBRARY.map((entry) => (
              <li key={entry.year} className="grid gap-x-8 gap-y-1 border-b border-line py-4 sm:grid-cols-[5rem_minmax(0,1fr)]">
                <h3 className="type-title-md text-ink [font-variant-numeric:tabular-nums]">{entry.year}</h3>
                <ul className="flex flex-wrap gap-x-6 gap-y-1">
                  {entry.reports.map((report) => {
                    const name = t(`corporatePages.governance.reportKinds.${report.kind}` as TKey);
                    return (
                      <li key={report.kind}>
                        <ExternalLink variant="action" href={report.url} className="type-body-sm min-h-11 text-ink">
                          {name}
                          <span className="sr-only"> {t('corporatePages.governance.reportsPdf', { year: entry.year })}</span>
                        </ExternalLink>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
          <FactMeta className="mt-4" provenance="official" sources={sources(['corp-mahb-annual-reports'])} />
        </PageSection>

        <PageSection id="company" title={t('corporatePages.governance.identityTitle')}>
          <FactList facts={factViews(CORPORATE_IDENTITY.filter((fact) => fact.id === 'registration-number'), lang)} t={t} layout="rows" />
        </PageSection>

        <PrototypeNote t={t} officialUrl={CORPORATE_LINKS.corporateSite.url} />
      </Container>
    </>
  );
}
