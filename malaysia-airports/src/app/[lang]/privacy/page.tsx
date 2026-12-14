import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { CORPORATE_LINKS } from '@/content';
import { I18nScope, getDictionary, getT, toLang } from '@/lib/i18n';
import { nodeLabel } from '@/lib/nav/site-tree';
import { ExternalLink } from '@/components/common/external-link';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { CorporateDisclosure } from '@/components/corporate/corporate-disclosure';
import { resolveCorporateSources } from '@/components/corporate/corporate-data.server';
import { sourcesGroup } from '@/components/corporate/corporate-sources';
import { CorporateTitle } from '@/components/corporate/corporate-title';
import { DeviceData } from '@/components/corporate/device-data';
import { MeasurementSwitch } from '@/components/corporate/measurement-switch';
import { PageSources } from '@/components/corporate/page-sources';
import { RowHeader } from '@/components/corporate/row-header';
import { DEVICE_KEYS } from '@/components/corporate/storage-keys';
import { FaqList } from '@/components/help/faq-list';
import { faqViews, type FaqView } from '@/components/help/help-views.server';
import { OpenOnHash } from '@/components/help/open-on-hash';
import { Container } from '@/components/ui/container';
import { Table, TableScroll, TBody, Td, Th, THead, Tr } from '@/components/ui/table';

export async function generateMetadata(): Promise<Metadata> {
  const t = getT(toLang(await routeLang()));
  return { alternates: languageAlternates(await routeLang(), '/privacy'), title: nodeLabel('privacy', t), description: t('corporatePages.privacy.metaDescription') };
}

/**
 * Privacy (round 15, spec 3.30, PG-29): In short (4 bullets); Clear your data (the actions); What we
 * measure (its switch and 2 lines); What the concierge sends (3 lines); "What is stored on this device
 * (10 keys)", closed; Malaysia Airports' own privacy notice ↗. The three questions of the redirected
 * help topic sit in the sections they answer, with their ids. The production intentions moved to About
 * this prototype ("What production would need"). Section ids are kept (`#measurement` is linked).
 */
export default async function PrivacyPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const copy = getDictionary(lang).corporatePages;
  const title = nodeLabel('privacy', t);
  const questions = new Map(faqViews(lang, 'privacy').map((faq) => [faq.id, faq]));
  const pick = (...ids: string[]): FaqView[] => ids.flatMap((id) => (questions.has(id) ? [questions.get(id)!] : []));
  const notice = resolveCorporateSources(CORPORATE_LINKS.privacyNotice.sources);

  return (
    <Container className="corp-wrap legal-wrap">
      <CorporateTitle lang={lang} title={title} lead={t('corporatePages.privacy.lead')} trail={[{ name: title, path: '/privacy' }]} />

      <section id="summary" aria-labelledby="summary-title" className="corp-block corp-first corp-section" data-block="summary">
        <h2 id="summary-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.legal15.privacy.summaryTitle')}
        </h2>
        <ul className="legal-bullets">
          {Object.values(copy.privacy.summary.points).map((point) => (
            <li key={point} className="type-body text-ink">
              {point}
            </li>
          ))}
        </ul>
        <div className="legal-faqs">
          <FaqList faqs={pick('privacy-this-site')} t={t} labelledBy="summary-title" />
        </div>
      </section>

      <section id="clear" aria-labelledby="clear-title" className="corp-block corp-section" data-block="clear">
        <h2 id="clear-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.privacy.clear.title')}
        </h2>
        <p className="type-body legal-lead text-ink-2">{t('corporatePages.privacy.clear.lead')}</p>
        {/* The device list and the clear button read their words from the scoped dictionary. */}
        <I18nScope lang={lang} namespaces={['corporatePages.privacy']}>
          <DeviceData />
        </I18nScope>
        <p className="type-body legal-note text-ink-2">
          <strong className="font-semibold text-ink">{t('corporatePages.privacy.clear.browserTitle')}.</strong> {t('corporatePages.privacy.clear.browserBody')}
        </p>
        <div className="legal-faqs">
          <FaqList faqs={pick('privacy-clear-data')} t={t} labelledBy="clear-title" />
        </div>
      </section>

      <section id="measurement" aria-labelledby="measurement-title" className="corp-block corp-section" data-block="measurement">
        <h2 id="measurement-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.privacy.measurement.title')}
        </h2>
        <p className="type-body text-ink">{t('corporatePages.legal15.privacy.measurement.s1')}</p>
        <p className="type-body legal-para text-ink">{t('corporatePages.legal15.privacy.measurement.s2')}</p>
        <div className="legal-switch">
          <I18nScope lang={lang} namespaces={['corporatePages.privacy.measurement']}>
            <MeasurementSwitch />
          </I18nScope>
        </div>
      </section>

      <section id="concierge" aria-labelledby="concierge-title" className="corp-block corp-section" data-block="concierge">
        <h2 id="concierge-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.privacy.concierge.title')}
        </h2>
        <ul className="legal-bullets">
          {Object.values(copy.legal15.privacy.concierge).map((line) => (
            <li key={line} className="type-body text-ink">
              {line}
            </li>
          ))}
        </ul>
      </section>

      <div id="stored" className="corp-block corp-section" data-block="stored">
        <CorporateDisclosure id="stored-keys" summary={t('corporatePages.legal15.privacy.storedSummary', { count: DEVICE_KEYS.length })}>
          <p className="type-body text-ink-2">{t('corporatePages.privacy.stored.lead')}</p>
          <ul aria-label={t('corporatePages.privacy.stored.tableCaption')} className="corp-rows corp-rows-flat legal-keys sm:hidden">
            {DEVICE_KEYS.map((item) => (
              <li key={item.key} className="corp-row">
                <code className="type-data-sm break-all text-ink">{item.key}</code>
                <p className="corp-row-value">{t(item.label)}</p>
                <p className="corp-row-note">{t(`corporatePages.privacy.stored.${item.area}`)}</p>
              </li>
            ))}
          </ul>
          <TableScroll label={t('corporatePages.privacy.stored.tableCaption')} className="legal-table max-sm:hidden">
            <Table className="min-w-[40rem]">
              <caption className="sr-only">{t('corporatePages.privacy.stored.tableCaption')}</caption>
              <THead>
                <Tr>
                  <Th>{t('corporatePages.privacy.stored.colKey')}</Th>
                  <Th>{t('corporatePages.privacy.stored.colWhat')}</Th>
                  <Th>{t('corporatePages.privacy.stored.colWhere')}</Th>
                </Tr>
              </THead>
              <TBody>
                {DEVICE_KEYS.map((item) => (
                  <Tr key={item.key}>
                    <RowHeader className="align-top">
                      <code className="type-data-sm whitespace-nowrap text-ink">{item.key}</code>
                    </RowHeader>
                    <Td className="align-top">{t(item.label)}</Td>
                    <Td className="align-top text-ink-2">{t(`corporatePages.privacy.stored.${item.area}`)}</Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </TableScroll>
        </CorporateDisclosure>
        <OpenOnHash ids={['stored-keys']} />
      </div>

      <section id="official" aria-labelledby="official-title" className="corp-block corp-section" data-block="official-notice">
        <h2 id="official-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.privacy.production.officialTitle')}
        </h2>
        <p className="type-body text-ink-2">{t('corporatePages.privacy.production.officialBody')}</p>
        <p className="legal-official">
          <ExternalLink variant="action" href={CORPORATE_LINKS.privacyNotice.url} className="type-body text-ink">
            {t('corporatePages.privacy.production.officialAction')}
          </ExternalLink>
          <ProvenanceTagView provenance="official" label={t('provenance.official.short')} />
        </p>
        <div className="legal-faqs">
          <FaqList faqs={pick('privacy-malaysia-airports')} t={t} labelledBy="official-title" />
        </div>
      </section>

      <PageSources
        t={t}
        className="corp-sources"
        groups={[
          sourcesGroup(t('corporatePages.privacy.production.officialTitle'), [{ label: t('corporatePages.privacy.production.officialTitle'), sources: notice }]),
          sourcesGroup(t('helpPages.centre.commonTitle'), [...questions.values()].map((faq) => ({ label: faq.question, sources: faq.sources }))),
        ]}
      />
    </Container>
  );
}
