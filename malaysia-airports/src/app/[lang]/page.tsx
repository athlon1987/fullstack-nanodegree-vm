import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { getNotices } from '@/content';
import { getT, toLang } from '@/lib/i18n';
import { JsonLd, organizationJsonLd, pageMetadata, websiteJsonLd } from '@/lib/seo';
import { liveAtBuild, toNoticeViews } from '@/components/airport/notice-views.server';
import { stripShownId } from '@/components/alerts/alert-data.server';
import { HomeBoard, HomeConcierge, HomeHero, HomeJourney, HomeNetwork, HomeShopDine } from '@/components/home/home-sections';
import { I18nPageScope } from '@/lib/i18n/page-scope';
import { PageType } from '@/components/common/page-type';

export async function generateMetadata(): Promise<Metadata> {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const title = `${t('common.appName')}: ${t('home.metaTitle')}`;
  // Canonical URL and en/ms alternates in the HTML (E-14 hand-off, round 2).
  return { ...pageMetadata({ lang, path: '/', title, description: t('home.metaDescription') }), title: { absolute: title } };
}

/**
 * Network home (Direction v2): the cinematic first screen, then the next flights, the destinations,
 * the journey timeline, the concierge (a midnight band) and shop and dine (the one ivory band).
 * Everything on it that depends on the clock, the remembered airport or the
 * journey mode is a Client Component fed with server-prepared content, so the page itself is
 * fully static in both languages.
 */
export default async function HomePage() {
  const lang = toLang(await routeLang());
  return (
    <I18nPageScope namespaces={['home']}>
      <>
        {/* Round 15 (S0.5, HO-6): the home page type, where the demonstration alert shows by default. */}
        <PageType type="home" />
        <JsonLd data={[websiteJsonLd(lang), organizationJsonLd(lang)]} />
        <HomeHero lang={lang} notices={toNoticeViews(liveAtBuild(getNotices()), lang, 'compact')} shownInStrip={stripShownId()} />
        <HomeBoard lang={lang} />
        <HomeNetwork lang={lang} />
        <HomeJourney lang={lang} />
        <HomeConcierge lang={lang} />
        <HomeShopDine lang={lang} />
      </>
    </I18nPageScope>
  );
}
