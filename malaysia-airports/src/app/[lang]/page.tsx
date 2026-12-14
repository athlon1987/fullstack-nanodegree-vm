import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { getT, toLang } from '@/lib/i18n';
import { homeGridModel } from '@/lib/nav/site-tree';
import { navData } from '@/lib/nav/site-tree.server';
import { JsonLd, organizationJsonLd, pageMetadata, websiteJsonLd } from '@/lib/seo';
import { I18nPageScope } from '@/lib/i18n/page-scope';
import { PageType } from '@/components/common/page-type';
import { Container } from '@/components/ui/container';
import { HomeAirports, HomeHero, homeMediaIds } from '@/components/home/home-sections';
import { HomeExplore } from '@/components/home/home-explore';
import { CreditsSlot } from '@/components/shell/credits-slot';
import { DeparturesPreview } from '@/components/flights/departures-preview';

export async function generateMetadata(): Promise<Metadata> {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const title = `${t('common.appName')}: ${t('home.metaTitle')}`;
  // Canonical URL and en/ms alternates in the HTML (E-14 hand-off, round 2).
  return { ...pageMetadata({ lang, path: '/', title, description: t('home.metaDescription') }), title: { absolute: title } };
}

/**
 * Round 15 home (spec 3.2, PG-1): the hero with one flight field, the nine Explore tiles (all on the
 * first phone screen), the departures preview, Choose your airport, the credits line. Nothing else.
 *
 * Everything that depends on the clock or the remembered airport is a Client Component fed with
 * server-prepared content (the tiles' network links, the departures' KLIA default), so the page is
 * fully static in both languages and the airport swap after hydration keeps every size.
 */
export default async function HomePage() {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  return (
    <I18nPageScope namespaces={['homePages']}>
      <>
        {/* Round 15 (S0.5, HO-6): the home page type, where the demonstration alert shows by default. */}
        <PageType type="home" />
        <JsonLd data={[websiteJsonLd(lang), organizationJsonLd(lang)]} />
        <HomeHero lang={lang} />
        <Container>
          <HomeExplore tiles={homeGridModel({ t, nav: navData() })} heading={t('siteNav.home.explore')} />
          {/* Stream B's preview (spec 3.2 block 3): KLIA in the server HTML, the remembered airport's
              board after hydration. `home-departures` carries the phone gap above it (A6 decision 1). */}
          <DeparturesPreview follow heading="at" className="home-departures" />
          <HomeAirports lang={lang} />
        </Container>
        <CreditsSlot lang={lang} ids={homeMediaIds()} page="home" />
      </>
    </I18nPageScope>
  );
}
