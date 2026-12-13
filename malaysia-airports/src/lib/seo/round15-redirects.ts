/**
 * Round 15 (spec 2.10, NV-8, D-16): the four addresses that move, as permanent (308) redirects in
 * both locales. Their content now lives on the page they redirect to:
 *
 *   /help/about-this-site -> /about-this-prototype
 *   /help/privacy         -> /privacy
 *   /help/accessibility   -> /accessibility
 *   /corporate/contact    -> /help/contact#corporate-office (the one contact page)
 *
 * Pure data and functions, with no runtime imports: `next.config.ts` loads this file directly,
 * outside the app bundle (as `legacy-redirects.ts` and `shortcut-redirects.ts`). Redirecting to a
 * fragment is a known-good pattern here (`legacy-redirects.ts`, `#kul-t1-fast-track`).
 *
 * Also read by: the sitemap (`site-routes.ts` leaves the sources out), `faqHref` (FAQ links go
 * straight to the final page, no 308 hop) and the site tree's completeness check. No legacy or
 * shortcut redirect may point at a source (no chains, CM-T3); `round15-redirects.test.ts` checks it.
 */
import type { ConfigRedirect } from './legacy-redirects';

/** The four moves, without the locale. `to` may carry a fragment. */
export const ROUND15_REDIRECTS = [
  { from: '/help/about-this-site', to: '/about-this-prototype' },
  { from: '/help/privacy', to: '/privacy' },
  { from: '/help/accessibility', to: '/accessibility' },
  { from: '/corporate/contact', to: '/help/contact#corporate-office' },
] as const satisfies readonly { from: string; to: string }[];

/** The redirected paths (without the locale): never in the sitemap, never linked. */
export const REDIRECT_SOURCES: readonly string[] = ROUND15_REDIRECTS.map((redirect) => redirect.from);

/**
 * Help topics whose page moved, and where their questions now live (each question keeps its id
 * on the new page, spec 2.10 "Anchors that must survive"). `faqHref` reads this.
 */
export const MOVED_HELP_TOPICS: Readonly<Record<string, string>> = Object.fromEntries(
  ROUND15_REDIRECTS.filter((redirect) => redirect.from.startsWith('/help/')).map((redirect) => [redirect.from.slice('/help/'.length), redirect.to]),
);

/** Where a redirected path lands (without the locale), or `undefined` when the path does not move. */
export function redirectTarget(path: string): string | undefined {
  return ROUND15_REDIRECTS.find((redirect) => redirect.from === path)?.to;
}

const LANG = '/:lang(en|ms)';

/** Rules for `next.config.ts` `redirects()`: 308 in both locales. */
export function round15Redirects(): ConfigRedirect[] {
  return ROUND15_REDIRECTS.map(({ from, to }) => ({ source: `${LANG}${from}`, destination: `/:lang${to}`, permanent: true }));
}
