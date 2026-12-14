import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { CARBON_ACCREDITATIONS, CORPORATE_LINKS, SUSTAINABILITY_TARGETS, getAirport, localizeAirport, pick } from '@/content';
import { ExternalLink } from '@/components/common/external-link';
import { getT, toLang } from '@/lib/i18n';
import { nodeLabel } from '@/lib/nav/site-tree';
import { LocaleLink } from '@/components/common/locale-link';
import { PageSources } from '@/components/corporate/page-sources';
import { factViews, formatPartialDate, mediaViews, resolveCorporateSources } from '@/components/corporate/corporate-data.server';
import { sourcesGroup } from '@/components/corporate/corporate-sources';
import { CorporateTitle } from '@/components/corporate/corporate-title';
import { FactRows } from '@/components/corporate/fact-rows';
import { RowHeader } from '@/components/corporate/row-header';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';
import { Table, TableScroll, TBody, Td, Th, THead, Tr } from '@/components/ui/table';

export async function generateMetadata(): Promise<Metadata> {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  return { alternates: languageAlternates(lang, '/corporate/sustainability'), title: nodeLabel('corp.sustainability', t), description: t('corporatePages.sustainability.metaDescription') };
}

/**
 * Sustainability (round 15, spec 3.26): the targets (3 rows); the Airport Carbon Accreditation table;
 * "Sustainability news (3) ›". Gone: the "not published" box (every gap is on About this prototype),
 * the news cards (the Media centre lists them), the per-row source toggles and the disclaimer card.
 */
export default async function CorporateSustainabilityPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const title = nodeLabel('corp.sustainability', t);
  const targets = factViews(SUSTAINABILITY_TARGETS, lang);
  const news = mediaViews(lang).filter((item) => item.topic === 'sustainability');

  return (
    <Container className="corp-wrap">
      <CorporateTitle lang={lang} title={title} lead={t('corporatePages.sustainability.lead')} trail={[{ name: nodeLabel('corporate', t), path: '/corporate' }, { name: title, path: '/corporate/sustainability' }]} />
      <section id="targets" aria-labelledby="targets-title" className="corp-block corp-section corp-first" data-block="targets">
        <h2 id="targets-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.sustainability.targetsTitle')}
        </h2>
        <FactRows facts={targets} t={t} />
      </section>
      <section id="accreditation" aria-labelledby="accreditation-title" className="corp-block corp-section" data-block="accreditation">
        <h2 id="accreditation-title" className="type-display-sm corp-block-title text-ink">
          {t('corporatePages.sustainability.accreditationTitle')}
        </h2>
        <p className="type-body mb-4 max-w-reading text-ink-2">{t('corporatePages.sustainability.accreditationLead')}</p>
        <TableScroll label={t('corporatePages.sustainability.tableCaption')} className="corp-table">
          <Table className="min-w-[20rem]">
            <caption className="sr-only">{t('corporatePages.sustainability.tableCaption')}</caption>
            <THead>
              <Tr>
                <Th className="type-body-sm font-semibold text-ink">{t('corporatePages.sustainability.colAirport')}</Th>
                <Th className="type-body-sm font-semibold text-ink">{t('corporatePages.sustainability.colLevel')}</Th>
                <Th className="type-body-sm font-semibold text-ink">{t('corporatePages.sustainability.colDate')}</Th>
              </Tr>
            </THead>
            <TBody>
              {CARBON_ACCREDITATIONS.map((item) => {
                const airport = getAirport(item.airport);
                return (
                  <Tr key={item.airport}>
                    <RowHeader>
                      {airport ? (
                        <LocaleLink href={`/${airport.slug}`} className="link font-semibold text-ink">
                          {localizeAirport(airport, lang).shortName}
                        </LocaleLink>
                      ) : (
                        item.airport.toUpperCase()
                      )}
                    </RowHeader>
                    <Td>
                      <span className="font-semibold text-ink">{t('corporatePages.sustainability.level', { level: item.level })}</span>
                      {item.levelName ? <span className="text-ink"> · {pick(item.levelName, lang)}</span> : null}
                    </Td>
                    <Td className="whitespace-nowrap">{formatPartialDate(item.asOf, lang, 'medium')}</Td>
                  </Tr>
                );
              })}
            </TBody>
          </Table>
        </TableScroll>
      </section>
      {news.length > 0 ? (
        <LocaleLink href="/corporate/news#news" className="link-action corp-more corp-block" data-block="sustainability-news">
          {t('corporatePages.round15.sustainabilityNews', { count: news.length })}
          <Icon name="chevron-right" strokeWidth={2} className="size-4" />
        </LocaleLink>
      ) : null}
      {/* V3-07 (CM-T5): Malaysia Airports' own sustainability reporting, beyond the targets above. */}
      <p className="corp-links" data-block="sustainability-official">
        <ExternalLink variant="action" href={CORPORATE_LINKS.sustainability.url} className="type-body text-ink">
          {t('corporatePages.sustainability.officialAction')}
        </ExternalLink>
      </p>
      <PageSources
        t={t}
        className="corp-sources"
        groups={[
          sourcesGroup(t('corporatePages.sustainability.targetsTitle'), targets.map((fact) => ({ label: fact.label, sources: fact.sources }))),
          sourcesGroup(
            t('corporatePages.sustainability.accreditationTitle'),
            CARBON_ACCREDITATIONS.map((item) => ({ label: getAirport(item.airport) ? localizeAirport(getAirport(item.airport)!, lang).shortName : item.airport.toUpperCase(), sources: resolveCorporateSources(item.sources) })),
          ),
        ]}
      />
    </Container>
  );
}
