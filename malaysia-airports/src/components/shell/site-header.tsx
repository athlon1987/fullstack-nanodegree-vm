import type { Lang } from '@/content/types';
import { getT } from '@/lib/i18n';
import { cn } from '@/lib/cn';
import { MAHB_LOGO_TAB, MahbLogo } from '@/components/art/mahb-logo';
import { LocaleLink } from '@/components/common/locale-link';
import { Icon } from '@/components/ui/icon';
import { AirportSwitcherButton } from './airport-switcher';
import { MENU_BUTTON_AT } from './header-breakpoints';
import { HeaderMenus } from './header-menus';
import { JourneyLink, MenuButton, SearchButton } from './header-tools';
import { LanguageSwitch } from './language-switch';

/**
 * The bar's own surface: white in the light theme, like Malaysia Airports' own sites, so the
 * full-colour logo and the navy words sit on white; midnight in the dark theme, where the logo keeps
 * a white tab of its own (`MAHB_LOGO_TAB`), slightly translucent with a blur where the browser can
 * (solid for "reduce transparency" and high contrast). Round 15 (the mockups' `.hdr`): solid white in
 * the light theme, a 1 px rule under it (the header's own border, so the logo's tab never covers it)
 * and no shadow, so the header reads as part of the page and an open menu panel continues it.
 */
const BAR_LAYER = cn(
  'pointer-events-none absolute inset-0 -z-10 [--bar:var(--color-surface)] [--bar-alpha:100%] dark:[--bar:var(--color-midnight)] dark:[--bar-alpha:92%]',
  'bg-[color-mix(in_srgb,var(--bar)_var(--bar-alpha),transparent)] [backdrop-filter:blur(24px)_saturate(1.5)]',
  'hc:bg-(--bar) [@media(prefers-reduced-transparency:reduce)]:bg-(--bar) [@media(prefers-reduced-transparency:reduce)]:[backdrop-filter:none]',
);

/**
 * Round 15 (the mockups): in the light theme the header is solid white and the logo's white tab loses
 * its rounded foot, so the logo sits on the header itself, still on white (round 11); the dark theme
 * keeps the tab with its foot, the full-colour logo's white ground on midnight.
 */
const LOGO_TAB_LIGHT = 'rounded-none dark:rounded-b-xl';

/**
 * The concept banner and the global header (round 15, spec 2.1 NV-1).
 *
 * The banner (32 px, midnight, scrolls away) carries the concept-prototype notice, unchanged, and the
 * language switch at its right end (BM / EN; phones show only the other language). Assistance, the
 * corporate site and the display settings left this row: they are in the Help menu, the phone Menu
 * and the footer.
 *
 * The header (`--header-h`: 56 px on phones, 60 px from 48rem; sticky, except on airport and
 * corporate pages, where it scrolls away above the local nav and returns on the way up: the
 * `data-scroll-chrome` states, `ScrollChrome`) holds the logo, the four menus (`HeaderMenus`), the
 * airport button, Search and My journey. On phones only the logo and the airport button (BU-4); the
 * bottom bar has the rest. Between 48rem and the menus' width (60rem English, 70rem Malay) a Menu
 * button opens the phone Menu sheet in their place. The concierge left the header: it is the search
 * palette's first row and an item of the Help menu.
 */
export function SiteHeader({ lang }: { lang: Lang }) {
  const t = getT(lang);
  return (
    <>
      {/* Round 16 (Apple-style look): the concept notice as a thin grey ribbon, centred, the way
          apple.com carries its one-line notices. The text is unchanged and stays 14 px. */}
      <div data-print="hidden" data-concept-banner="" className="bg-page-subtle text-ink-2">
        <div className="mx-auto flex min-h-9 max-w-wide items-center justify-center px-4 py-1.5 text-center">
          <LocaleLink
            href="/about-this-prototype"
            className="type-body-sm group inline-flex min-h-6 min-w-0 items-center gap-1 text-ink-2 transition-colors duration-fast hover:text-ink"
          >
            <span className="md:hidden">{t('shell.prototypeMarkerShort')}</span>
            <span className="max-md:hidden">{t('shell.prototypeMarker')}</span>
            <span className="text-primary-ink group-hover:underline">{t('siteNav.labels.aboutPrototype')}</span>
            <Icon name="chevron-right" size="xs" strokeWidth={2} className="shrink-0 text-primary-ink" />
          </LocaleLink>
        </div>
      </div>

      <header data-print="hidden" data-site-header="" className="@container sticky top-0 z-40 isolate h-header border-b border-line text-ink dark:border-[rgb(255_255_255/0.1)]">
        <span aria-hidden="true" className={BAR_LAYER} />
        {/* `data-no-airport`: no airport chosen (the server's state; the airport button keeps it in step once
            it has read the stored choice). The narrow header reads it to show the logo's symbol alone,
            an attribute on the row itself rather than a `:has()` rule, which made Chrome restyle the
            whole document on every DOM insertion (round 15 verify, L-7). */}
        <div data-header-row="" data-no-airport="" className="group/hdr mx-auto h-full max-w-wide px-4 md:px-6">
          <div className="flex h-full items-center">
            <LocaleLink href="/" aria-label={t('shell.homeLabel', { name: t('common.appName') })} data-logo-tab="" className={cn(MAHB_LOGO_TAB, LOGO_TAB_LIGHT)}>
              {/* Malaysia Airports' own logo, full colour on the link's white tab (round 10, 11). The
                  mockups' size: 30 px on phones, 32 px from 48rem. With no airport chosen, a narrow
                  header (320 px, or 125 % text) shows the tower and aircraft symbol alone, so "Choose
                  airport" fits (A-16). */}
              <MahbLogo className="h-7 @max-[21rem]:group-data-[no-airport]/hdr:hidden @max-[14rem]:hidden" />
              <MahbLogo variant="symbol" lazy className="hidden h-7 @max-[21rem]:group-data-[no-airport]/hdr:block @max-[14rem]:block" />
            </LocaleLink>
            <HeaderMenus className="mx-auto" />
            <div className="ml-auto flex min-w-0 items-center gap-1 md:gap-2">
              <AirportSwitcherButton className="max-md:hidden" />
              <SearchButton />
              <JourneyLink className="max-md:hidden" />
              <LanguageSwitch variant="banner" className="max-md:hidden" />
              <MenuButton className={MENU_BUTTON_AT[lang]} />
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
