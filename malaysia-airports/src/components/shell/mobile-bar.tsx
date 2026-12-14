'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { getAirport } from '@/content/airports';
import { cn } from '@/lib/cn';
import { useAirportContext } from '@/lib/hooks';
import { useUrlPathname } from '@/lib/hooks/use-url';
import { useT } from '@/lib/i18n/client';
import { stripLocale } from '@/lib/locale';
import { useNavData } from '@/lib/nav/nav-data-context';
import { LocaleLink } from '@/components/common/locale-link';
import { Icon, type IconName } from '@/components/ui/icon';
import { useSavedCount } from './header-tools';
import { ScrollChrome } from './scroll-chrome';
import { overlays, useOverlayOpen } from './overlay-store';
import { sectionHref, sectionPath } from './sections';
import { useSectionAvailability } from './shell-context';

// Round 6 (review-3 9.1 item 9): no minimum width of its own (44 px became 88 px at 200% device
// text and pushed Menu off a 390 px screen); the columns are at least 50 px at 320 px anyway.
// Direction v2: an app tab bar. The current item's icon sits in a soft pill and its label turns
// to full ink, so the state never rests on colour alone.
const ITEM =
  'group/tab relative flex min-h-14 w-full min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl text-xs leading-tight font-semibold text-ink-2 transition-colors duration-fast hover:text-ink aria-[current]:text-ink';

/** The pill behind the icon: filled for the current item. */
const ICON_PILL =
  'relative flex h-7 w-12 items-center justify-center rounded-pill transition-colors duration-base group-aria-[current]/tab:bg-primary-soft group-aria-[current]/tab:text-primary-ink';

function Label({ icon, children, badge }: { icon: IconName; children: ReactNode; badge?: number }) {
  // The label comes first in the DOM and the icon is moved above it with `order-first`, so the
  // visible text reads "Journey 1" (the space keeps them two words) and the accessible name can
  // start with it (WCAG 2.5.3; verification round).
  return (
    <>
      <span data-bar-label="" className="whitespace-nowrap">
        {children}
      </span>{' '}
      <span className={cn(ICON_PILL, 'order-first')}>
        <Icon name={icon} size="md" strokeWidth={1.75} />
        {badge ? (
          <span aria-hidden="true" className="type-data-xs absolute -top-1 right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-pill bg-gold px-1 font-bold text-on-gold">
            {badge}
          </span>
        ) : null}
      </span>
    </>
  );
}

/**
 * True once the page has loaded and the browser has been idle (round 5, E-01/E-12). The bar's
 * two prefetched links (A-19) start prefetching then, instead of during start-up, where the
 * journey route's scripts (about 55 KB) competed with the page's own loading and hydration.
 */
function useAfterLoadIdle(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let idle: number | undefined;
    const go = () => {
      if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(() => setReady(true), { timeout: 3000 });
      else idle = window.setTimeout(() => setReady(true), 1000);
    };
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
    return () => {
      window.removeEventListener('load', go);
      if (idle !== undefined) {
        if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle);
        window.clearTimeout(idle);
      }
    };
  }, []);
  return ready;
}

function Bar() {
  const t = useT();
  const prefetch = useAfterLoadIdle() ? 'auto' : undefined;
  // From `useUrlPathname` (round 2): `null` on the server and during hydration, so the bar is
  // part of the prerendered page and hydrates in place on every route (no Suspense fallback to
  // be swapped out under a tap); the current item is marked right after hydration.
  const pathname = useUrlPathname();
  const { selection } = useAirportContext();
  const availability = useSectionAvailability();
  const searchOpen = useOverlayOpen('search');
  const menuOpen = useOverlayOpen('menu');
  const saved = useSavedCount();
  const [first, second] = pathname ? stripLocale(pathname).split('/').filter(Boolean) : [];
  const onHome = pathname !== null && !first;
  // Round 10: the network flights page (`/flights`) is Flights too.
  const onFlights = Boolean((first && getAirport(first) && second === 'flights') || (first === 'flights' && !second));
  const onJourney = first === 'journey';
  // Round 15 (spec 3.3's first-screen count, BU-6e): on an airport's own pages Flights is that
  // airport's board, the same path as the hub's Flights tile and the local nav's pill; elsewhere it
  // follows the chosen airport, else the Flights picker (spec 2.6).
  const nav = useNavData();
  const pageAirport = first && getAirport(first) && (nav.offered[first] ?? []).includes('flights') ? first : undefined;
  const flightsHref = pageAirport ? sectionPath(pageAirport, 'flights') : sectionHref('flights', selection, availability);

  return (
    <nav
      aria-label={t('shell.bottomBar.label')}
      data-print="hidden"
      data-mobile-bar=""
      className={cn(
        'fixed inset-x-0 bottom-0 z-40 border-t border-line pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_-12px_rgb(7_12_34/0.28)] md:hidden',
        // Frosted glass that follows the theme; solid for "reduce transparency" and high contrast.
        'bg-[color-mix(in_srgb,var(--color-surface)_var(--glass-light-alpha),transparent)] [backdrop-filter:blur(24px)_saturate(1.5)]',
        'hc:bg-surface [@media(prefers-reduced-transparency:reduce)]:bg-surface [@media(prefers-reduced-transparency:reduce)]:[backdrop-filter:none]',
      )}
    >
      {/* Flights and Journey get the widest columns: their Malay labels are the longest. */}
      <ul className="mx-auto grid max-w-lg grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,0.8fr)_minmax(0,1.3fr)_minmax(0,0.8fr)] items-end px-1 pt-0.5">
        <li>
          <LocaleLink href="/" aria-current={onHome ? 'page' : undefined} className={ITEM}>
            <Label icon="home">{t('shellExtras.bottomBar.home')}</Label>
          </LocaleLink>
        </li>
        <li>
          {/* One of the few likely next steps that is prefetched before the click (A-19), once the
              page has loaded; until then on intent, like every other link. */}
          <LocaleLink prefetch={prefetch} href={flightsHref} aria-current={onFlights ? 'true' : undefined} className={ITEM}>
            <Label icon="plane-takeoff">{t('shellExtras.bottomBar.flights')}</Label>
          </LocaleLink>
        </li>
        <li>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            data-early-overlay="search"
            onClick={() => overlays.openSearch()}
            className={cn(ITEM, 'text-ink')}
          >
            {/* Inside the bar, not raised above it: an overhang covered tile labels on the home
                first screen (A-11). */}
            <span className="flex h-8 w-12 items-center justify-center rounded-pill bg-primary text-on-primary shadow-sm">
              <Icon name="search" size="md" strokeWidth={2} />
            </span>
            <span data-bar-label="" className="whitespace-nowrap">
              {t('nav.search')}
            </span>
          </button>
        </li>
        <li>
          <LocaleLink
            prefetch={prefetch}
            href="/journey"
            aria-current={onJourney ? 'page' : undefined}
            aria-label={saved > 0 ? t.count('shell.bottomBar.journeyCount', saved) : undefined}
            className={ITEM}
          >
            <Label icon="bookmark" badge={saved}>
              {t('shell.bottomBar.journey')}
            </Label>
          </LocaleLink>
        </li>
        <li>
          <button type="button" aria-haspopup="dialog" aria-expanded={menuOpen} data-early-overlay="menu" onClick={() => overlays.openMenu()} className={ITEM}>
            <Label icon="menu">{t('shell.bottomBar.menu')}</Label>
          </button>
        </li>
      </ul>
    </nav>
  );
}

/**
 * The phone bottom bar: Home, Flights, Search, Journey and Menu. Targets are at least 44px and
 * the bar pads itself for the home indicator. Hidden from `md` up. On short windows and at large
 * text it collapses to icons and gives way while scrolling (`ScrollChrome`).
 */
export function MobileBar() {
  return (
    <>
      <ScrollChrome />
      <Bar />
    </>
  );
}
