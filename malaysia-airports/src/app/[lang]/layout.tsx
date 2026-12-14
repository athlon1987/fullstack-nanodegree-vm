import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { lang as routeLang } from 'next/root-params';
import { getSource } from '@/content';
import { currentStripAlerts } from '@/components/alerts/alert-data.server';
import { AlertStrip } from '@/components/alerts/alert-strip';
import { SkipLink } from '@/components/common/skip-link';
import { GlobalOverlays, MenuSheetSlot } from '@/components/shell/global-overlays';
import { MobileBar } from '@/components/shell/mobile-bar';
import { PlatformRuntimeLazy } from '@/components/platform/platform-runtime-lazy';
import { sectionAvailability } from '@/components/shell/sections.server';
import { ShellProvider } from '@/components/shell/shell-context';
import { SiteFooter } from '@/components/shell/site-footer';
import { SiteHeader } from '@/components/shell/site-header';
import { firstPaintScript } from '@/components/shell/first-paint-script';
import { fontVariables } from '@/fonts';
import { UrlSync } from '@/lib/hooks/use-url';
import { clientDictionary, getT, isLang, langParams } from '@/lib/i18n';
import { I18nProvider } from '@/lib/i18n/client';
import { NavDataProvider } from '@/lib/nav/nav-data-context';
import { navData } from '@/lib/nav/site-tree.server';
import { PREFERENCES_INIT_SCRIPT } from '@/lib/preferences';
import { INHERITED_ALTERNATES, SITE_INDEXABLE } from '@/lib/seo';
import '../globals.css';

/** Both locales are prerendered; `[lang]` is a root param, so this is required under Cache Components. */
export function generateStaticParams() {
  return langParams();
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await routeLang();
  const t = getT(lang);
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
    title: { default: `${t('common.appName')}: ${t('common.tagline')}`, template: `%s | ${t('common.appName')}` },
    description: t('footer.disclaimer'),
    applicationName: t('common.appName'),
    // Round 5 (E-14, polish package): every page's own canonical in the head too (`./`, see `INHERITED_ALTERNATES`).
    alternates: INHERITED_ALTERNATES,
    // A concept prototype must not be mistaken for the official site in search results; the
    // owner opts in with SITE_INDEXING=allow (the same switch as the X-Robots-Tag header).
    robots: SITE_INDEXABLE ? undefined : { index: false, follow: false },
  };
}

/** Browser chrome follows the page tone of each theme (`--color-page` in globals.css). */
export const viewport: Viewport = {
  colorScheme: 'light dark',
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f7f9' },
    { media: '(prefers-color-scheme: dark)', color: '#060a18' },
  ],
};

/**
 * Root layout. It lives under `[lang]` so `<html lang>` comes from the route.
 *
 * Theme, contrast, text size and motion are `data-*` attributes that the inline script sets on
 * `<html>` before first paint (hence `suppressHydrationWarning`). Without JavaScript no attribute
 * is set and `globals.css` follows `prefers-color-scheme`.
 *
 * The shell: skip link, the critical alert strip (round 14), the concept banner and the header with
 * its four menus (round 15), `<main>`, footer, the Menu sheet, the phone bottom bar and the global
 * overlays (airport switcher, search palette, concierge, display settings).
 * On phones the page keeps clear of the fixed bottom bar: the footer pads itself and scroll
 * padding stops focus from landing underneath it.
 */
export default async function RootLayout({ children }: LayoutProps<'/[lang]'>) {
  const lang = await routeLang();
  if (!isLang(lang)) notFound();
  const t = getT(lang);
  // Round 14 (spec 3.4): a first screen sized to the window (the home hero) leaves room for the strip.
  const alertStrip = currentStripAlerts().length > 0;

  return (
    <html lang={lang} className={`${fontVariables} max-md:[scroll-padding-bottom:5.5rem]`} data-alert-strip-shown={alertStrip ? '' : undefined} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFERENCES_INIT_SCRIPT }} />
        {/* The page facts the first paint needs (home or notices, an airport page, the remembered
            airport): V4-03, L-9, V4-08; see `firstPaintScript`. */}
        <script dangerouslySetInnerHTML={{ __html: firstPaintScript(lang) }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <I18nProvider lang={lang} dictionary={clientDictionary(lang)}>
          <ShellProvider sections={sectionAvailability()} officialSiteUrl={getSource('mahb-airports-site')?.url}>
            {/* Round 15 (spec 2.9, 7.3): what each airport offers, for the menus, the phone Menu and the
                footer to swap their section links to the remembered airport after hydration. */}
            <NavDataProvider value={navData()}>
              <SkipLink label={t('common.actions.skipToContent')} />
              {/* Round 14 (spec 3.4): the critical alert strip, the first thing seen, before the concept
                  banner and the sticky header; server-rendered from build-time data, so every page stays
                  prerendered and the strip's height is in the first paint. */}
              <AlertStrip lang={lang} />
              <SiteHeader lang={lang} />
              {/* `flex-1` keeps the footer at the foot of a page shorter than the window (the body is at
                  least the window). No first-screen spacer (lead amendment L-1, 2026-12-14): the footer
                  follows the content at the normal gap. */}
              <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
                {children}
              </main>
              <SiteFooter lang={lang} />
              {/* Round 5 (E-03): the offline and update notices' script loads on its own, not in the
                  first load (`PlatformRuntimeLazy`). */}
              {/* Round 15 (spec 2.6): the Menu sheet, before the bottom bar that opens it. */}
              <MenuSheetSlot />
              <MobileBar />
              <GlobalOverlays />
              <PlatformRuntimeLazy />
              {/* Tells the URL hooks in `use-url.ts` about client-side navigations (round 2). */}
              <Suspense fallback={null}>
                <UrlSync />
              </Suspense>
            </NavDataProvider>
          </ShellProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
