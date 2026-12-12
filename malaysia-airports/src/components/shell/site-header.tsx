import type { Lang } from '@/content/types';
import { getT } from '@/lib/i18n';
import { cn } from '@/lib/cn';
import { MAHB_LOGO_TAB, MahbLogo } from '@/components/art/mahb-logo';
import { LocaleLink } from '@/components/common/locale-link';
import { Icon } from '@/components/ui/icon';
import { AirportSwitcherButton } from './airport-switcher';
import { ConciergeLauncher, DisplaySettingsButton, JourneyLink, MenuButton, SearchButton } from './header-tools';
import { LanguageSwitch } from './language-switch';
import { PrimaryNav } from './primary-nav';

/**
 * Where the navigation row appears, as a container width of the header. Container queries in
 * `rem` follow the text-size setting as well as the window, and the Malay labels are longer,
 * so each language has its own threshold. Below it the menu button takes over.
 */
const NAV_AT: Record<Lang, { nav: string; menu: string; airportLabel: string }> = {
  en: { nav: 'hidden @[73rem]:block', menu: '@[73rem]:hidden', airportLabel: 'hidden @[36rem]:inline @[73rem]:hidden @[85rem]:inline' },
  ms: { nav: 'hidden @[84rem]:block', menu: '@[84rem]:hidden', airportLabel: 'hidden @[36rem]:inline @[84rem]:hidden' },
};

/**
 * The bar's own surface. Round 11 (client request 3, "make it consistently the dark blue
 * color"): white in the light theme, like MAHB's own sites, so the full-colour logo and the navy
 * words sit on white; midnight in the dark theme, where the logo keeps a white tab of its own
 * (`MAHB_LOGO_TAB`). Slightly translucent with a blur where the browser can (frosted glass over
 * the home's photograph or video and over whatever scrolls beneath), solid for "reduce
 * transparency" and high contrast. It sits on a layer behind the header's content.
 *
 * Until round 11 the bar was midnight in both themes with light words (an `on-media` scope), and
 * transparent over the top of the home hero, fading in as the page scrolled. The words now take
 * the page's own ink, which needs the bar's ground behind it, so the bar is always there: 97 %
 * white keeps secondary ink at 8.8:1 even over pure black, and over the home's dark hero it still
 * reads as white (at 94 % it turned a dull grey there). The logo's own tab is solid white.
 */
const BAR_LAYER = cn(
  'pointer-events-none absolute inset-0 -z-10 border-b [--bar:var(--color-surface)] [--bar-alpha:97%] dark:[--bar:var(--color-midnight)] dark:[--bar-alpha:92%]',
  'border-line shadow-[0_10px_28px_-18px_rgb(11_18_48/0.4)] dark:border-[rgb(255_255_255/0.1)] dark:shadow-[0_8px_24px_-12px_rgb(0_0_0/0.45)]',
  'bg-[color-mix(in_srgb,var(--bar)_var(--bar-alpha),transparent)] [backdrop-filter:blur(24px)_saturate(1.5)]',
  'hc:bg-(--bar) [@media(prefers-reduced-transparency:reduce)]:bg-(--bar) [@media(prefers-reduced-transparency:reduce)]:[backdrop-filter:none]',
);

/** Links in the slim utility strip. */
const STRIP_LINK =
  'type-caption inline-flex h-7 items-center gap-1.5 rounded-pill px-2 font-semibold text-on-midnight-dim transition-colors duration-fast hover:bg-[rgb(255_255_255/0.08)] hover:text-on-midnight';

/**
 * The slim utility strip and the sticky site header (Direction v2).
 *
 * The strip carries the persistent "Concept prototype, not official" notice, Assistance, the
 * corporate site, the language switch and the display settings; it scrolls away. It stays a
 * midnight band in both themes. The header below it (round 11: white in the light theme,
 * midnight in the dark theme) is exactly `--spacing-header` tall and sticky, so scroll padding
 * keeps focus clear of it: the logo on its white tab, the primary navigation, the airport chooser
 * as a pill (gold-edged while no airport is chosen) and refined icon buttons for search, My
 * journey and the concierge.
 */
export function SiteHeader({ lang }: { lang: Lang }) {
  const t = getT(lang);
  const at = NAV_AT[lang];
  return (
    <>
      <div data-print="hidden" className="on-media relative border-b border-[rgb(255_255_255/0.07)] bg-midnight text-ink">
        <div className="mx-auto flex min-h-8 max-w-wide items-center justify-between gap-4 px-4 sm:px-6">
          <LocaleLink
            href="/about-this-prototype"
            // Round 14 (spec 1.2): honesty labels never shrink. The caption step fell from 13 to 12 px,
            // so the concept banner is set in `type-body-sm` (14 px, weight 500); the strip keeps its
            // 32 px minimum height.
            // Round 14 (spec 2.6): no gold lozenge before the text; a trailing chevron after it is
            // the link cue ("›"), and the text itself is unchanged.
            className="type-body-sm group inline-flex min-h-8 min-w-0 items-center gap-1 font-medium text-on-midnight-dim transition-colors duration-fast hover:text-on-midnight"
          >
            <span className="underline decoration-transparent underline-offset-4 group-hover:decoration-current lg:hidden">{t('shell.prototypeMarkerShort')}</span>
            <span className="underline decoration-transparent underline-offset-4 group-hover:decoration-current max-lg:hidden">{t('shell.prototypeMarker')}</span>
            <Icon name="chevron-right" size="xs" strokeWidth={2} className="shrink-0 transition-transform duration-fast motion-ok:group-hover:translate-x-0.5" />
          </LocaleLink>
          <div className="flex shrink-0 items-center gap-1 max-md:hidden">
            {/* Assistance, one interaction from any page (A-15, BR-18). */}
            <LocaleLink href="/accessibility" className={cn(STRIP_LINK, 'text-on-midnight')}>
              <Icon name="accessibility" size="xs" strokeWidth={2} />
              {t('shellExtras.nav.assistance')}
            </LocaleLink>
            {/* Integration (round 14): from lg only. At 768 px the 14 px banner label (spec 1.2) and
                the Malay utility links did not fit one row, and "Prototaip konsep, bukan rasmi"
                wrapped to two lines; the corporate site stays one tap away in the menu and footer. */}
            <LocaleLink href="/corporate" className={cn(STRIP_LINK, 'max-lg:hidden')}>
              {t('shell.corporateSite')}
              <Icon name="arrow-up-right" size="xs" strokeWidth={2} />
            </LocaleLink>
            <span aria-hidden="true" className="mx-1.5 h-3.5 w-px bg-[rgb(255_255_255/0.2)]" />
            <LanguageSwitch />
            <span aria-hidden="true" className="mx-1.5 h-3.5 w-px bg-[rgb(255_255_255/0.2)]" />
            <DisplaySettingsButton />
          </div>
        </div>
      </div>

      <header data-print="hidden" data-site-header="" className="sticky top-0 z-40 isolate h-header text-ink">
        <span aria-hidden="true" className={BAR_LAYER} />
        <div className="group/hdr @container mx-auto h-full max-w-wide px-4 sm:px-6">
          <div className="flex h-full items-center gap-2 sm:gap-3">
            <LocaleLink href="/" aria-label={t('shell.homeLabel', { name: t('common.appName') })} data-logo-tab="" className={MAHB_LOGO_TAB}>
              {/* Round 10 (client request 3): Malaysia Airports' own logo replaces the prototype's
                  mark and wordmark; the link keeps its name. Round 11: always the full-colour logo,
                  on the link's white tab (never the white reversed version). */}
              {/* With no airport chosen, a narrow header (320 px, or 125% text) shows the tower and
                  aircraft symbol alone, so "Choose airport" fits (A-16). Round 6 (review-3 9.1
                  item 9): so does the device's text at 200% (the header is measured in rem). */}
              <MahbLogo className="h-9 sm:h-11 @max-[21rem]:group-has-[[data-no-airport]]/hdr:hidden @max-[14rem]:hidden" />
              <MahbLogo variant="symbol" lazy className="hidden h-9 @max-[21rem]:group-has-[[data-no-airport]]/hdr:block @max-[14rem]:block" />
            </LocaleLink>
            <PrimaryNav className={cn('ml-4', at.nav)} />
            <div className="ml-auto flex min-w-0 items-center gap-0.5">
              <AirportSwitcherButton className="mr-1.5" labelClassName={at.airportLabel} />
              <SearchButton className="max-md:hidden" />
              <JourneyLink className="max-md:hidden" />
              <ConciergeLauncher className="max-md:hidden" />
              <MenuButton className={cn('max-md:hidden', at.menu)} />
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
