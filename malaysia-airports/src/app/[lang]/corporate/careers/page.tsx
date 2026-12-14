import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { CORPORATE_LINKS } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import { nodeLabel } from '@/lib/nav/site-tree';
import { ProvenanceTagView } from '@/components/common/provenance-tag-view';
import { PageSources } from '@/components/corporate/page-sources';
import { provenanceOf, resolveCorporateSources } from '@/components/corporate/corporate-data.server';
import { sourcesGroup } from '@/components/corporate/corporate-sources';
import { CorporateTitle } from '@/components/corporate/corporate-title';
import { Container } from '@/components/ui/container';
import { Icon } from '@/components/ui/icon';

export async function generateMetadata(): Promise<Metadata> {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  return { alternates: languageAlternates(lang, '/corporate/careers'), title: nodeLabel('corp.careers', t), description: t('corporatePages.careers.metaDescription') };
}

/**
 * Careers (round 15, spec 3.26): the portal card with two lines, "Programmes are listed on the
 * portal" and "Apply only through the official portal; never pay a fee" (the one careers line that
 * stays, HO-1: an application here would otherwise look real). Gone: the leaders card (Leadership is
 * their page), the "not published" programmes card and the disclaimer card.
 */
export default async function CorporateCareersPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const title = nodeLabel('corp.careers', t);
  const portalSources = resolveCorporateSources(CORPORATE_LINKS.careers.sources);
  const scamSources = resolveCorporateSources(CORPORATE_LINKS.scamAlert.sources);

  return (
    <Container className="corp-wrap">
      <CorporateTitle lang={lang} title={title} lead={t('corporatePages.careers.lead')} trail={[{ name: nodeLabel('corporate', t), path: '/corporate' }, { name: title, path: '/corporate/careers' }]} />
      <section aria-labelledby="careers-portal" className="corp-portal" data-block="careers-portal">
        <Icon name="users" strokeWidth={1.5} className="corp-portal-icon" />
        <h2 id="careers-portal" className="type-display-sm text-ink">
          {t('corporatePages.careers.portalTitle')}
        </h2>
        <ul className="corp-portal-lines">
          <li>{t('corporatePages.round15.portalProgrammes')}</li>
          <li>{t('corporatePages.round15.portalSafety')}</li>
        </ul>
        <a href={CORPORATE_LINKS.careers.url} target="_blank" rel="noopener noreferrer" className="corp-portal-action">
          {t('corporatePages.careers.portalAction')}
          <Icon name="arrow-up-right" size="sm" strokeWidth={2} />
          <span className="sr-only"> ({t('common.labels.newTab')})</span>
        </a>
        <ProvenanceTagView provenance={provenanceOf(portalSources)} label={t(`provenance.${provenanceOf(portalSources)}.short`)} className="mt-4" />
      </section>
      <PageSources
        t={t}
        className="corp-sources"
        groups={[sourcesGroup(undefined, [{ label: t('corporatePages.careers.portalTitle'), sources: portalSources }, { label: t('corporatePages.careers.safetyTitle'), sources: scamSources }])]}
      />
    </Container>
  );
}
