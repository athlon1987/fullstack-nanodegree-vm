import { languageAlternates } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { getT, toLang } from '@/lib/i18n';
import { NoticesBrowser } from '@/components/airport/notices-browser';
import { NoticesStatus } from '@/components/airport/notices-status';
import { noticesPageInputs } from '@/components/alerts/alert-data.server';
import { DemoAlertPanel } from '@/components/alerts/demo-alert-panel';
import { Breadcrumbs } from '@/components/common/breadcrumbs';
import { PageType } from '@/components/common/page-type';
import { PageHero } from '@/components/guides/page-hero';
import { ProvenanceLegend } from '@/components/common/provenance-legend';
import { Container } from '@/components/ui/container';

export async function generateMetadata(): Promise<Metadata> {
  const t = getT(await routeLang());
  return { alternates: languageAlternates(await routeLang(), '/notices'), title: t('notices.title'), description: t('noticesPage.metaDescription') };
}

/**
 * Travel advisories and operational notices: everything in the content layer, with provenance
 * and sources. Whether a notice is in effect depends on the clock, so that label and the
 * filters are client-side; the notices themselves are in the static HTML. Round 14: the alert
 * strip's demonstration alert ("Details" leads here) is a panel of its own above the filters.
 */
export default async function NoticesPage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  // Round 14 (spec 3.3, A-T11): the list, the status card and the filters get the real notices only;
  // the demonstration alert is its own example panel above the filters, never listed or counted.
  const { notices: views, example } = noticesPageInputs(lang);
  return (
    <>
      {/* Round 15 (S0.5, HO-6): the notices page type, where the demonstration alert shows by default. */}
      <PageType type="notices" />
      {/* Redesign stage two: the quiet editorial header, a white filter tray, compact expandable notices. */}
      {/* Polish (critique-redesign2 items 2, 3 and 17): the header at page width, its right column a
          status card (what is in effect now, coming up and ended) instead of an emblem; the body
          narrows, left-aligned. */}
      <PageHero
        tone="light"
        title={t('notices.title')}
        lead={t('noticesPage.lead')}
        breadcrumbs={<Breadcrumbs items={[{ label: t('notices.title') }]} />}
        aside={<NoticesStatus notices={views} />}
      />
      <Container className="flex flex-col gap-12 pb-section [&>*]:max-w-[56rem]">
        {example ? <DemoAlertPanel lang={lang} notice={example} /> : null}
        <NoticesBrowser notices={views} />
        <ProvenanceLegend headingLevel={2} />
      </Container>
    </>
  );
}
