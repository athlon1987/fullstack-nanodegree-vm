import { NextResponse, type NextRequest } from 'next/server';
import { isLang } from '@/content/values';
import { createRouteLimiter, limitKey, policyFor, tooManyRequests } from '@/lib/concierge/rate-limit';
import { negotiateLang } from '@/lib/locale';
import { getAirport } from '@/content/airports';
import { notPublishedRedirectPath } from '@/components/shell/sections';
// Package B (fix round, B-14): flight pages get a cheap 404 or a codeshare 308 before rendering.
import { flightRouteResponse } from '@/lib/providers/flight-route';
import { withSiteNotices } from '@/components/platform/flight-not-found-notices';

/**
 * Every page lives under `/en` or `/ms`. This proxy sends any path WITHOUT a locale to the
 * visitor's language: the `lang` cookie (set by the language switch), then `Accept-Language`,
 * then English. `/` becomes `/en`; `/kul/parking` becomes `/ms/kul/parking`.
 *
 * It also gives unknown locales a proper answer: `/fr/kul` is not a locale path, so it becomes
 * `/en/fr/kul`, which no route matches and the localised not-found page answers with a 404.
 *
 * It also applies the per-route request limits (security-06) to the API routes and to the pages
 * rendered per request (flight pages, the board feed, journey content): see `ROUTE_POLICIES` in
 * `src/lib/concierge/rate-limit.ts`. The concierge applies its own, stricter limit in its route,
 * so the proxy never buffers its body. The buckets live in this process's memory; with several
 * instances, `createRouteLimiter` takes a shared store, and the edge rules in
 * docs/engineering/edge/ apply the same limits before requests reach the app. Without a
 * configured client address source, `limitKey` falls back to an untrusted per-address key with a
 * site-wide ceiling (round 2), and `src/instrumentation.ts` warns at start-up.
 *
 * It never runs for static localised pages, Next.js assets or files.
 */
const limiter = createRouteLimiter();

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const policy = policyFor(pathname);
  if (policy) {
    const result = await limiter.take(policy, limitKey(request.headers), Date.now());
    if (!result.allowed) return tooManyRequests(result);
  }
  if (pathname === '/api' || pathname.startsWith('/api/')) return NextResponse.next();
  // Round 11: an airport code in capitals (`/en/KUL`, `/ms/Kch/parking?x=1`) is the lower-case
  // page, kept with the rest of its path and query (it answered 404). Only codes of known airports.
  const capitals = /^\/(en|ms)\/([A-Za-z]{3})(?=\/|$)/.exec(pathname);
  if (capitals && /[A-Z]/.test(capitals[2]) && getAirport(capitals[2])) {
    const url = request.nextUrl.clone();
    url.pathname = `/${capitals[1]}/${capitals[2].toLowerCase()}${pathname.slice(capitals[0].length)}`;
    return NextResponse.redirect(url, 308);
  }
  const flight = flightRouteResponse(request);
  if (flight) {
    // HO-1 (V3-09): the cheap flight 404 carries the concept banner and the trademark credit too.
    if (flight.status !== 404) return flight;
    const lang = pathname.startsWith('/ms/') ? 'ms' : 'en';
    return new NextResponse(withSiteNotices(await flight.text(), lang), { status: 404, headers: flight.headers });
  }
  // Round 10 (client request 4): the "not published" notice is retired; its links go to the
  // section's real URL (its content, or its coming-soon page).
  const retired = /^\/(en|ms)\/airports\/not-published\/?$/.exec(pathname);
  if (retired) {
    const params = request.nextUrl.searchParams;
    const target = new URL(`/${retired[1]}${notPublishedRedirectPath(params.get('airport'), params.get('section')).replace(/^\/$/, '')}`, request.url);
    return NextResponse.redirect(target, 308);
  }
  if (isLang(pathname.split('/')[1])) return NextResponse.next();

  const cookie = request.cookies.get('lang')?.value;
  const lang = isLang(cookie) ? cookie : negotiateLang(request.headers.get('accept-language'));
  const url = request.nextUrl.clone();
  url.pathname = `/${lang}${pathname === '/' ? '' : pathname}`;
  url.search = search;

  const response = NextResponse.redirect(url, 307);
  // The answer depends on the visitor, so it must not be cached for someone else.
  response.headers.set('Vary', 'Accept-Language, Cookie');
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export const config = {
  // Everything except: localised pages, API routes, Next.js internals, and files with an extension.
  // Plus flight pages (B-14), which the proxy answers cheaply when the id is unknown or a codeshare,
  // the journey content handler, and every API route except the concierge (rate limits).
  matcher: [
    '/((?!en(?:/|$)|ms(?:/|$)|api(?:/|$)|_next/|.*\\.[^/]+$).*)',
    '/(en|ms)/:airport/flights/:id',
    '/(en|ms)/journey/content/:airport',
    // Round 2: the network flight feed (several boards in one request) is limited like the board feed.
    '/(en|ms)/flights/feed',
    // Round 10: the retired "not published" notice redirects to the section's real URL.
    '/(en|ms)/airports/not-published',
    // Round 11: an airport code with a capital letter redirects to the lower-case URL (308). Only
    // three letters with at least one capital, so the lower-case static pages never run the proxy.
    '/(en|ms)/([A-Z][A-Za-z]{2}|[a-z][A-Z][A-Za-z]|[a-z]{2}[A-Z])/:path*',
    '/api',
    '/api/((?!concierge(?:/|$)).*)',
  ],
};
