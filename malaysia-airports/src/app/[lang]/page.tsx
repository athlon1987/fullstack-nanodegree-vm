import type { Metadata } from 'next';
import { lang as routeLang } from 'next/root-params';
import { getT, toLang } from '@/lib/i18n';
import { JsonLd, organizationJsonLd, pageMetadata, websiteJsonLd } from '@/lib/seo';
import { I18nPageScope } from '@/lib/i18n/page-scope';
import { PageType } from '@/components/common/page-type';
import { AppleHomeAirports, AppleHomeHero, AppleHomePanels } from '@/components/home/apple-home';
import { homeMediaIds } from '@/components/home/home-media';
import { CreditsSlot } from '@/components/shell/credits-slot';

export async function generateMetadata(): Promise<Metadata> {
  const lang = toLang(await routeLang());
  const t = getT(lang);
  const title = `${t('common.appName')}: ${t('home.metaTitle')}`;
  // Canonical URL and en/ms alternates in the HTML (E-14 hand-off, round 2).
  return { ...pageMetadata({ lang, path: '/', title, description: t('home.metaDescription') }), title: { absolute: title } };
}

/**
 * Round 16 home (the Apple-style mockups): the headline with one flight field, five photo panels
 * (KLIA, getting here, shops and dining, travel guides, Penang), the airports list and the credits
 * line. Fully static in both languages.
 */
export default async function HomePage() {
  const lang = toLang(await routeLang());
  return (
    <I18nPageScope namespaces={['homePages']}>
      <>
        {/* Round 15 (S0.5, HO-6): the home page type, where the demonstration alert shows by default. */}
        <PageType type="home" />
        <JsonLd data={[websiteJsonLd(lang), organizationJsonLd(lang)]} />
        {/* Round 16 (the Apple-style mockups): headline and field, photo panels, the airports list. */}
        <AppleHomeHero lang={lang} />
        <AppleHomePanels lang={lang} />
        <AppleHomeAirports lang={lang} />
        <CreditsSlot lang={lang} ids={homeMediaIds()} page="home" />
      </>
    </I18nPageScope>
  );
}
