/**
 * Round 10 (client request 4): the addresses people type or guess (`/contact`, `/arrivals`,
 * `/kul/departures`, `/ms/parkir`) lead to the page that answers them instead of the not-found
 * page. All temporary (307): they are conveniences, not moved pages. Pure (no imports), so that
 * `next.config.ts` can load it; `shortcut-redirects.test.ts` checks each destination is a page.
 *
 * Locale-less addresses get their locale from `src/proxy.ts` first, then land here.
 */
import type { ConfigRedirect } from './legacy-redirects';

const LANG = '/:lang(en|ms)';

/** Network-wide shortcuts: the typed path (without the locale) and the page that answers it. */
export const SHORTCUTS: readonly { from: string; to: string }[] = [
  { from: '/contact', to: '/help/contact' },
  { from: '/contact-us', to: '/help/contact' },
  { from: '/about', to: '/corporate/about' },
  { from: '/about-us', to: '/corporate/about' },
  { from: '/faq', to: '/help' },
  { from: '/faqs', to: '/help' },
  { from: '/careers', to: '/corporate/careers' },
  { from: '/news', to: '/corporate/news' },
  { from: '/press', to: '/corporate/news' },
  { from: '/media', to: '/corporate/news' },
  { from: '/media-centre', to: '/corporate/news' },
  { from: '/lost-property', to: '/help/lost-property' },
  { from: '/lost-and-found', to: '/help/lost-property' },
  { from: '/special-assistance', to: '/accessibility' },
  { from: '/sustainability', to: '/corporate/sustainability' },
  { from: '/business', to: '/corporate/business' },
  { from: '/arrivals', to: '/flights' },
  { from: '/departures', to: '/flights' },
  { from: '/flight-information', to: '/flights' },
  { from: '/klia', to: '/kul' },
  { from: '/wifi', to: '/facilities' },
  { from: '/at-the-airport', to: '/facilities' },
  { from: '/shopping', to: '/shop-dine' },
  { from: '/dining', to: '/shop-dine' },
  { from: '/maps', to: '/map' },
  { from: '/terminal-map', to: '/map' },
  { from: '/car-park', to: '/parking' },
  { from: '/carpark', to: '/parking' },
  { from: '/getting-here', to: '/transport' },
  { from: '/taxi', to: '/transport' },
  // Malay words for the same pages.
  { from: '/hubungi', to: '/help/contact' },
  { from: '/penerbangan', to: '/flights' },
  { from: '/pengangkutan', to: '/transport' },
  { from: '/parkir', to: '/parking' },
  { from: '/kedai-dan-makanan', to: '/shop-dine' },
];

/** Shortcuts under an airport (`/kul/arrivals`): the typed section word and the real section. */
export const AIRPORT_SHORTCUTS: readonly { from: string; to: string }[] = [
  { from: 'arrivals', to: 'flights?dir=a' },
  { from: 'departures', to: 'flights?dir=d' },
  { from: 'car-park', to: 'parking' },
  { from: 'carpark', to: 'parking' },
  { from: 'shopping', to: 'shop-dine' },
  { from: 'dining', to: 'shop-dine' },
  { from: 'terminal-map', to: 'map' },
  { from: 'maps', to: 'map' },
  { from: 'getting-here', to: 'transport' },
];

export function shortcutRedirects(): ConfigRedirect[] {
  return [
    ...SHORTCUTS.map(({ from, to }) => ({ source: `${LANG}${from}`, destination: `/:lang${to}`, permanent: false })),
    // An airport code is three lower-case letters; an unknown one still ends on the not-found page.
    ...AIRPORT_SHORTCUTS.map(({ from, to }) => ({ source: `${LANG}/:airport([a-z]{3})/${from}`, destination: `/:lang/:airport/${to}`, permanent: false })),
  ];
}
