# Security, privacy and resilience

Owner: platform. Applies to the concept prototype as built (updated 21 Nov 2026 after the QA fix
rounds; the checkout policy plan in section 3 added after round four; sections 3, 8 and 9 updated on 22 Nov 2026
for what fix round five changed: the tooltip, canonicals, 404 renders, the service worker's precache and failed
script downloads; sections 1 to 6, 8 and 9 updated on 5 December 2026 for rounds six to nine, the visual redesign
and its photographs, and the private Vercel preview) and states what a production deployment by Malaysia Airports
would need on top.
Implementation: `next.config.ts`, `src/proxy.ts`, `src/lib/seo/security-headers.ts`,
`src/lib/concierge/{rate-limit,request,fact-guard,rephrase.server}.ts`, `src/app/api/**`,
`src/components/platform/**`, `src/content/images.ts`, `.github/workflows/malaysia-airports-ci.yml`.

## 1. What we are protecting

| Asset | Where it lives | Why it matters |
|---|---|---|
| Trust in the guidance | Static pages built from the content layer, with sources | A tampered page could send passengers to the wrong terminal, a fake booking site or a tout |
| The brand and domain | DNS, TLS, the web app manifest, icons | Look-alike sites and scam pages already target MAHB customers (help topic "Scam alerts") |
| Passenger data on the device | `localStorage` (saved flights, places, parked-car note, preferences), Cache Storage (saved pages) | Personal travel plans; shared devices (kiosks, family phones) |
| Questions sent to the concierge | `POST /api/concierge`, optionally forwarded to a model provider | Free text can contain names, booking references, health details |
| Availability of the API layer | `/api/flights`, `/api/concierge`, `/api/health`, `/api/csp-report`, `/api/metrics`, the per-request pages | Scraping and bursts; the official MAHB content API was observed blocking a client after about 15 page loads (docs/research/audit/firsthand-observations.md) |
| Secrets | Server environment (`ANTHROPIC_API_KEY`, `HEALTH_TOKEN`, future provider keys); the Vercel account and project that host the preview | Spend, data access; whoever controls the Vercel project can publish under the preview's address |
| The right to show each photograph | 30 Wikimedia Commons files in `public/images/`, their licence records in `src/content/images.ts` and the credits page (`/[lang]/credits`) | CC BY and CC BY-SA require attribution and a link to the licence; a missing or wrong credit is a licence breach, and photographs of an airport that is not the one named would mislead (section 2) |

The prototype has no accounts, no payments, no server-side personal store and no third-party
scripts. Content pages are prerendered; the photographs are served from this origin. Rendered per request: the API routes, flight detail pages
(ids carry a date, so they are not enumerated), the board feed and journey content handlers, and
the first visit to an unlisted parameter of a dynamic route (stored afterwards).

*Verified against the code on 21 November 2026 (fix round, package E).*

## 2. Threat model (STRIDE, prioritised)

*Verified against the code on 21 November 2026 (fix round, package E).*

| Threat | Example | Likelihood / impact | Controls in place | Production additions |
|---|---|---|---|---|
| Cross-site scripting | Unescaped content or a compromised dependency injects script | Low / high | React escaping; content is typed modules reviewed in git; JSON-LD escapes `<`; CSP limits script to this origin; no third-party scripts | Dependency review (section 9); remove `'unsafe-inline'` if Next.js ships hashed inline scripts (`experimental.sri` is unproven) |
| Clickjacking and framing | The site framed by a phishing page | Medium / medium | `frame-ancestors 'none'`, `X-Frame-Options: DENY` | None |
| Spoofing and phishing | Look-alike domain, fake "official" app | High / high | Concept-prototype label in the footer, OG image and manifest description; `noindex`; scam help topic | Brand monitoring, DMARC/SPF/DKIM on the mail domain, HSTS preload, takedown process |
| Tampering in transit | Wi-Fi captive portals injecting content | Medium / high | HSTS (two years, subdomains); `upgrade-insecure-requests` when the site URL is https | HSTS preload list once every subdomain is HTTPS-only |
| Cache poisoning via the service worker | A bad response stored and replayed offline | Low / medium | Worker stores only `200`, same-origin, non-redirected HTML/JSON, honours `no-store`/`private`, keys pages by path only; never stores `/api/*`, RSC requests or search results; cache names carry the storage format (`ma-v1-*`), not the build, so saved pages survive a deploy, and each saved page records its build (`x-ma-build`); bounded caches | Kill switch (section 8) |
| Information disclosure | Referrer leaks, personal data in URLs, runtime fingerprints | Medium / low | `Referrer-Policy: strict-origin-when-cross-origin`; pages are cached by path only, so search queries never reach Cache Storage (the last six search terms are kept in `localStorage` on the device, `ma:search-recent:v1`, and listed on the privacy page); public `/api/health` returns only status and build id; measurement is aggregate and first-party (section 6) | Log scrubbing (section 6) |
| Denial of service and scraping | Bursts against the API or per-request pages | Medium / medium | Pages are static and never depend on the API (build-spec section 3); `/api/*` is `no-store`; per-route token buckets in `src/proxy.ts` and the concierge route (section 4); bodies capped before reading | Edge rate limits and WAF (section 4, `docs/engineering/edge/`) |
| Image optimizer as a CPU sink (since the redesign) | Requests for every width, quality and format of every photograph, or for other origins' images | Low / medium | `/_next/image` accepts only files from this origin (no `remotePatterns`), the configured widths (`deviceSizes`, `imageSizes`) and qualities (50 to 75), and AVIF or WebP, so the set of renditions is fixed (46 photographs since round ten); each is encoded once and kept in `.next/cache/images`. The proxy's matcher excludes `/_next/`, so the application's rate limits do not cover it | Renditions behind the CDN or the host's image service, an edge limit on cache misses (`docs/engineering/architecture.md`, section 2.5) |
| Misattributed or unlicensed photographs | A photograph used without its credit, under a licence that does not allow it, or for the wrong airport | Low / medium | `src/content/images.test.ts` (in every unit run) accepts only CC0, public domain, CC BY and CC BY-SA 2.0 to 4.0, requires author, licence link and source link, and refuses another airport's photograph; credits on `/[lang]/credits` and on heroes; 30 of 30 complete in round nine (`docs/qa/verification.md`, N2.4) | MAHB's own or licensed photography, cleared by corporate communications and legal, with model and property releases (`docs/design/photography.md`) |
| Cross-site request forgery on the concierge | Another site makes visitors' browsers post questions | Medium / low | Exact `application/json` only (a form or no-cors fetch cannot send it without a preflight); `Sec-Fetch-Site` and `Origin` checked before anything is counted | None |
| Abuse of the concierge model | Prompt injection, cost exhaustion, invented contact details | Medium / medium | Grounded retrieval only; deterministic without a key; the question excluded from the grounding reference, redacted and sent in its own escaped block; fact guard rejects new numbers, names, URLs, domains, e-mails, phones and changed document or security claims; `max_tokens` 240; per-minute, daily and monthly call caps with a circuit breaker | Shared stores for the limits and budget, alerts at 50/80/100 % (section 7) |
| Elevation of privilege | Browser features misused by injected code | Low / medium | `Permissions-Policy` denies camera, microphone, geolocation, payment, USB, screen capture; a per-route override can allow payment for a future checkout only | Review when a feature needs one of them |
| Open redirect or script links from storage | A tampered `localStorage` entry turns a saved place into a link to a phishing site | Low / medium | Saved places accept same-site paths only (`^/(?![/\\])`); tampered entries are dropped one by one; `localeHref` passes through only `https:`, `mailto:` and `tel:` | None |
| Misinformation | Demo data mistaken for live | Medium / high | Build-spec rule 1: every demo surface is labelled; provenance tags | Same rule for live data: freshness and source on every value |

## 3. HTTP headers and why

*Verified against the code on 21 November 2026 (fix round, package E).*

Sent on every response by `next.config.ts` `headers()` (static, so every page stays prerendered
and CDN-cacheable; nonces would force per-request rendering: Next.js notes, section 7).

| Header / directive | Value | Reason |
|---|---|---|
| CSP `default-src` | `'self'` | Nothing loads from another origin unless listed below (and nothing is) |
| `script-src` | `'self' 'unsafe-inline'` (+ `'unsafe-eval'` in `next dev` only) | Our bundles, plus the framework's inline flight data and the theme script that runs before first paint. Inline is the documented cost of static CSP |
| `style-src` | `'self' 'unsafe-inline'` | Our stylesheet; React, the Radix dialogs and popover, and the project's own tooltip (no longer Radix since round five; it positions itself with an inline `position: fixed`) set inline `style` attributes |
| `img-src` | `'self' data: blob:` | Our images and icons, including the photographs' optimised renditions (`/_next/image`, same origin); `data:` for CSS pattern masks and the photographs' blurred placeholders; `blob:` for generated files |
| `font-src` | `'self'` (+ `data:` in dev) | Self-hosted fonts via `next/font/local`; no font CDN |
| `connect-src` | `'self'` (+ `ws: wss:` in dev) | `fetch` to our API and static JSON only; hot reload in development |
| `media-src`, `worker-src`, `manifest-src` | `'self'` | Service worker and manifest from this origin |
| `frame-src`, `frame-ancestors`, `object-src` | `'none'` | We embed nothing and nobody embeds us; no plugins |
| `base-uri` | `'none'` | No `<base>` is ever needed, so injected markup cannot re-point relative URLs |
| `form-action` | `'self'` | Search submits to our own page |
| `upgrade-insecure-requests` | when `NEXT_PUBLIC_SITE_URL` is https | Belt and braces behind HSTS; off on plain-http test servers |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains` | Browsers ignore it over http, so it is safe in development. `preload` is a domain-wide, slow-to-undo decision for MAHB |
| `X-Content-Type-Options` | `nosniff` | No MIME sniffing of JSON or uploads into script |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Official sites we link to see the origin, never the path |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), display-capture=()` | Unused powerful features are off. Notifications are not policy-controlled; flight alerts ask permission themselves |
| `Cross-Origin-Opener-Policy` | `same-origin` | Windows we open cannot script us (tab-nabbing, XS-leaks) |
| `X-Frame-Options` | `DENY` | Older browsers |
| `Origin-Agent-Cluster` | `?1` | Process isolation hint |
| `Cross-Origin-Resource-Policy` (`/api/*` only) | `same-origin` | Other sites cannot read API responses even as no-cors loads. Not global: it would break link previews of the OG image |
| `X-Robots-Tag` | `noindex, nofollow` unless `SITE_INDEXING=allow` | The prototype must not appear in search results; covers JSON, images and the sitemap |
| `Content-Security-Policy-Report-Only` | The enforced policy with `script-src 'self' 'sha256-<preferences script>' 'report-sample'`, `require-trusted-types-for 'script'`, `report-uri /api/csp-report`, `report-to csp` | Measures what the stricter policy would block (security-07). Reports are aggregated by `/api/csp-report` (directive, blocked kind, page section, 40-character sample; framework flight-data scripts labelled as such) and read by monitoring through `/api/health` |
| `Reporting-Endpoints` | `csp="/api/csp-report"` | The Reporting API endpoint for `report-to` |
| `Link` (pages under `/en` and `/ms`) | canonical, `hreflang` en, ms and x-default | Every page names its canonical URL and both languages even where its `generateMetadata` does not yet call `pageMetadata` (docs-02). Since round five the root layout also puts the same canonical in the head of every page (`INHERITED_ALTERNATES`, `src/lib/seo/metadata.ts`): one distinct canonical per response on 276 of 276; hreflang alternates stay in the header only on the 124 routes without `pageMetadata` (`docs/qa/verification.md`, G2.3) |
| (removed) `X-Powered-By` | `poweredByHeader: false` | No framework fingerprint |

Not used, on purpose: COEP (no need for cross-origin isolation, would complicate images),
`Expect-CT` (obsolete), `X-XSS-Protection` (obsolete, harmful in old browsers). The service
worker is served by Next.js with `Cache-Control: public, max-age=0, must-revalidate` and
`Service-Worker-Allowed: /`, and registered with `updateViaCache: 'none'`.

**Path to dropping `'unsafe-inline'`** (security-07, exec-commerce-14). Step 1, now: the report-only
policy above runs everywhere. Step 2: once the report window (at least two weeks of production
traffic) shows only the framework's flight-data and reveal scripts plus our own hashed scripts,
enforce: hashes for the static inline scripts (the preferences script today; the early-tap,
early-mode and saved-flight scripts in package A's home and shell components must first export
their strings so `next.config.ts` can hash them), nonces on the per-request routes, and Trusted
Types. Step 3: per-route overrides (`RouteSecurityOverride` in `security-headers.ts`) let a
checkout route allow `payment=(self "<payment origin>")` and partner `frame-src`, `connect-src`,
`script-src` and `form-action` origins without loosening any other route. The list is empty
until MAHB and a payment partner name the origins (needs partner data); the plan for using it is
below.

**Round 2 (21 November 2026, verification issue 8, E-09): why the enforced policy keeps
`'unsafe-inline'`, and what moved.** Verified on a production build that day.
- *Moved:* our four inline scripts (preferences, early tap, early journey mode, saved-flight flag)
  now live as plain strings in `src/lib/inline-scripts.ts` and `src/lib/preferences.ts`, and
  `next.config.ts` puts all four SHA-256 hashes in the report-only policy. Reports now name only
  the framework's scripts. (Closing fix, 23 November 2026: a fifth and a sixth, the terminal map's
  `MAP_ROUTE_NAMES_SCRIPT` and `MAP_ROUTE_STRIP_SCRIPT` in `src/lib/inline-scripts-map.ts`, are hashed
  the same way.)
- *Why not enforce hashes:* every prerendered page also carries the framework's own inline
  scripts: the RSC payload chunks (`self.__next_f.push([...])`, which embed that page's data), the
  bootstrap, and the `$RC`/`$RS` reveal scripts on pages with streamed boundaries. Their text
  differs per page, per language and per build (measured: 57 inline scripts on `/en/kul`, 40 of them payload chunks and 10 reveal scripts; 56 on `/en`). A static,
  nonce-free policy would need a different list of hashes for each of the 276 sitemap URLs (and
  every prefetchable variant), regenerated after each build and content change, sent from
  `headers()` by exact path. Next.js 16.4 has no supported way to emit those hashes
  (`experimental.sri` covers external chunk files only), and nonces need per-request rendering,
  which would end static rendering and CDN caching (Next.js notes, section 7, and Do/Don't 12).
- *So:* `'unsafe-inline'` stays in the enforced `script-src`; everything else stays locked to
  this origin (no third-party script, `object-src 'none'`, `base-uri 'none'`), and the
  report-only policy with Trusted Types keeps measuring. Revisit when Next.js can emit per-route
  inline-script hashes at build time.

**Per-route CSP and payment policy for a future checkout** (plan; re-review 6.1.12, E-09; added
21 November 2026 after round four). Nothing here is built beyond the mechanism; E-09 stays "not
verified" (VER F5) because the enforced policy keeps `'unsafe-inline'`.

- *Today* [code]: no checkout exists and `ROUTE_SECURITY_OVERRIDES` is empty, so every route sends
  the closed defaults (`payment=()`, `frame-src 'none'`, `connect-src 'self'`, `form-action
  'self'`). The mechanism is built: `overrideHeaders()` replaces the CSP, the report-only CSP and
  `Permissions-Policy` on one `source` pattern only (`next.config.ts`, rule after the site-wide
  one). `security-headers.test.ts` checks that an override widens only its own routes, keeps
  `frame-ancestors 'none'`, leaves other routes closed and refuses wildcard and plain-http origins.
- *The integration decides the change* [proposed]. Only the checkout's own route group is widened:

  | Integration | Added on the checkout routes only |
  |---|---|
  | Redirect to the gateway's hosted payment page (preferred: card data never touches MAHB's pages; `architecture.md` section 5.11) | `form-action` the gateway origin, if the page posts to it (browsers also apply `form-action` to a redirect that follows a form post [prior]); nothing else |
  | Gateway fields or a 3-D Secure challenge in a frame | Also `frame-src`, and `script-src` and `connect-src` for the gateway's script if it needs one |
  | Payment Request API or a wallet button | Also `Permissions-Policy: payment=(self "<gateway origin>")` |

  Origins are exact `https://` origins from the partner's documentation (the code refuses
  anything else). If a wallet's pop-up must report back to the page, COOP may have to relax to
  `same-origin-allow-popups` on that route only [prior]; test it with the partner.
- *Route shape* [proposed]: one group, `/:lang(en|ms)/checkout/:path*`, as one override. A partner
  widget elsewhere (a lounge booking frame, say) gets its own group, never the site-wide policy.
- *Scripts* [proposed]: checkout pages show a personal basket and current prices, so they render
  per request anyway. That lets them carry a per-request nonce and drop `'unsafe-inline'` on the
  checkout routes while static pages keep it (section 3 above), with Trusted Types enforced there
  once the report-only window is clean. Next.js 16 sets nonces in the proxy, on dynamically
  rendered pages, not through `headers()` (its CSP guide:
  `node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md`); the static rule must
  then not send a second CSP on those routes. Which header reaches
  the browser must be tested on the chosen host before launch.
- *Other headers on those routes* [proposed]: `Cache-Control: private, no-store`; everything else
  as the site-wide set.
- *Card-data rules* [prior; MAHB's qualified security assessor decides]: PCI DSS v4.0.1 adds
  controls on scripts in payment pages and pages that lead to them (an authorised inventory of
  scripts, requirement 6.4.3; detection of changes to their headers and scripts, 11.6.1). Which
  apply depends on the integration and the self-assessment questionnaire. A per-route CSP with
  reporting gives both an enforced script list and change signals (`/api/csp-report` counts by
  page section).
- *Change control and tests* [proposed]: each origin added is a security review against the
  partner's documentation, with a change record; a unit case for the real override (its exact
  headers, and the defaults unchanged elsewhere); an end-to-end header check on a checkout URL and
  on one ordinary page; checkout-section CSP reports watched after launch (section 7).
- *Needs MAHB and a partner*: the gateway or merchant of record, its exact origins and
  integration type, merchant accounts and PCI DSS responsibilities (`architecture.md` section 9,
  item 12; roadmap epic B6).

Not-found responses carry `s-maxage=60` (round 2: the proxy's flight 404 too, which sent
`public, max-age=300`; it now sends `public, max-age=0, s-maxage=60`) (the not-found pages render a `cacheLife('minutes')`
marker, `src/components/platform/short-cache.tsx`), so a CDN cannot keep a 404 for a year and
arbitrary URLs cannot fill it (security-12). To be confirmed with `curl -I` on a production build.

**Round five: 404 renders kept by the server.** The `[lang]/[...rest]` catch-all now renders the
site's 404 page (`MissingPage`, with `ensureStatic = 'navigation'`) instead of Next.js's bare error
document. As it already did for an unknown `/en/<anything>` (another `MissingPage` route), Next.js
keeps each unknown path's rendered 404 in its own route cache with a one-minute revalidation, so a
client requesting many distinct unknown paths makes that store grow, now for deeper paths too. The
CDN limit above does not cover it. A deployment should bound it: a cache handler with a size limit,
or a check in `src/proxy.ts` that answers obviously unknown paths before rendering, together with the
per-route request limits and the edge rules (`docs/qa/verification.md`, G8 item 9;
`docs/qa/fixes/round5-polish.md`, "Open").

The zod `new Function` probe noted in the first review no longer applies: zod 4 is configured
jitless where schemas are built, and client storage validation no longer uses zod at all
(`src/lib/storage.ts` `check` toolkit).

## 4. Rate limiting at the API layer

*Verified against the code on 21 November 2026 (fix round, package E).*

**In the application today** (`src/lib/concierge/rate-limit.ts`, used by `src/proxy.ts` and
`src/app/api/concierge/route.ts`):

| Route group | Limit (burst, then refill) | Where |
|---|---|---|
| `POST /api/concierge` | 10, then 1 every 6 s per client | The route (the proxy must not buffer its body) |
| `/api/flights` | 60, then 1 per second | Proxy |
| `/api/health` | 10, then 1 every 6 s | Proxy |
| `/api/csp-report`, `/api/metrics` | 30, then 1 every 2 s | Proxy |
| Any other `/api/*` (they answer a JSON 404) | 60, then 1 per second | Proxy |
| Per-request pages: flight detail, board feed, network feed (round 2), journey content | 60, then 1 per second | Proxy |

- **Client identity (the trust model).** The key is the client address from a trusted source only:
  `TRUSTED_CLIENT_IP_HEADER` (a header the CDN overwrites, such as `cf-connecting-ip`) or
  `TRUSTED_PROXY_HOPS` (how many of our proxies append to `X-Forwarded-For`; the client is that
  many entries from the right). The first `X-Forwarded-For` entry is never used: a visitor sets
  it. **Production must set one of the two.**
- **When neither is set (round 2, 21 November 2026; verified against the code that day).** The
  server still starts, and is safe but visible about it:
  - **Start-up warning.** `src/instrumentation.ts` prints one `[rate-limit] Client address source:
    …` line to the server log when a production server starts without a usable setting (also
    when a value is set but unreadable, such as `TRUSTED_PROXY_HOPS=two`). Not printed during
    `next build` or in development. Treat it as a deployment error.
  - **Fallback key.** `limitKey()` uses the address nearest the server, the last `X-Forwarded-For`
    entry, marked untrusted (`untrusted:<address>`). With nothing in front of the app that is
    the socket address (`next start` adds it when the request has no such header); behind one
    proxy it is the proxy's view of the client. Visitors are therefore no longer throttled
    together, as they were before (one shared bucket for the whole site).
  - **Site-wide ceiling.** A visitor talking to the app directly can send that header and choose
    the value, so every untrusted key also draws on one ceiling per route group: 10 times the
    per-client limit (`UNTRUSTED_CEILING_FACTOR`; for `/api/flights` 600 in a burst, then 10 a
    second; for the concierge 100, then 1 every 0.6 s, under the separate model budget). A client
    inventing addresses is bounded by the ceiling, not by its own limit.
  - **Known limit of the fallback.** Behind a CDN that is not declared, the nearest address is a
    CDN edge, so many visitors share a few keys, and the ceiling applies to all of them. Only the
    configured header or hop count gives one bucket per visitor.
  - Unit tests: `src/lib/concierge/server.test.ts` ("rate limits without a configured client
    address source" and the concierge route tests).
- **Everything counts.** Invalid requests (400, 413) are counted; only requests refused as
  cross-site (403) or with the wrong media type (415) are refused before counting, so another
  site cannot drain a visitor's allowance.
- **Body limits.** The concierge refuses a declared `Content-Length` over 4 KB unread and reads an
  undeclared body as a stream, cancelling past 4 KB (a 200 MB post costs no memory). The proxy's
  body buffer is capped at 16 KB (`experimental.proxyClientMaxBodySize`).
- **Shared store.** Buckets sit behind `RateLimitStore` (`take(key, now)`, sync or async);
  `createRouteLimiter(factory)` takes a factory for a Redis or edge-KV store. The in-memory store
  is per process and resets on restart.
- **Model spend.** `ModelBudget`: site-wide caps per minute, day and month
  (`CONCIERGE_MAX_CALLS_PER_MINUTE`, `_PER_DAY`, `_PER_MONTH`; defaults 30, 2,000 and 40,000), a
  circuit breaker that opens after 5 consecutive failures for 60 s and then allows one trial call,
  and counters (calls, successes, failures, refusals by budget and by circuit) reported to
  authenticated monitoring through `/api/health`.

**At the edge (production).** `docs/engineering/edge/` holds the same limits as configuration:
`rate-limits.nginx.conf` for an nginx tier and `edge-rules.yaml`, a host-neutral rule set (per-
route buckets, bot scoring, body limits) to translate into the chosen CDN's WAF. Deploying them on
MAHB infrastructure is out of scope this round (OOS-11).

**On the private Vercel preview** (December 2026; `https://mahb-concept.vercel.app`, README, "Live preview").
Access control is Vercel Authentication (Deployment Protection): only people signed in to Vercel with access to the
project can open any page or API route [prior: Vercel's documentation]; it is set in the Vercel project, not in this repository, and should stay on
for as long as the prototype carries MAHB's name. The pages also send `noindex`. The preview sets
`TRUSTED_CLIENT_IP_HEADER=x-real-ip`, the header Vercel sets to the client address [prior: Vercel's documentation;
not tested here], so the start-up warning above does not apply. The code is the same as for `next start`, with two
differences of the platform [code, prior]: pages and route handlers run as functions, so the in-memory buckets, the
model budget and its circuit breaker are per function instance and reset when an instance is recycled (weaker than
on one `next start` process; acceptable behind authentication, not for a public service); and `/_next/image` is
answered by Vercel's image service under the project's usage limits.

**Do not punish shared networks.** Airport Wi-Fi, hotels and mobile carriers put thousands of
travellers behind one address. Prefer generous address limits plus per-session limits, challenge
rather than block, and never let a limit make static guidance disappear (it does not depend on
the API). This is the failure observed on the current MAHB site.

## 5. Secrets

- Server-only environment variables (`ANTHROPIC_API_KEY`, future flight-provider credentials),
  injected by the hosting platform's secret manager at runtime. Never `NEXT_PUBLIC_*`, never in
  the repository, `.env*` git-ignored, never logged.
- Route handlers that use secrets import only server modules. `server-only` is installed and
  imported by `rephrase.server.ts` and `knowledge.server.ts`: importing either from a Client
  Component fails the build (verified 21 November 2026). `HEALTH_TOKEN` (16 characters or more)
  unlocks the detailed health body; without it the details are never served.
- Separate keys per environment (preview, staging, production), least privilege, rotation every
  90 days and immediately after staff changes or suspected exposure; secret scanning on pushes.
- **Deploying the preview.** The Vercel CLI signs in interactively (`vercel login`); no Vercel token is
  stored in the repository, in a script or in these documents, and none should be passed on a command line,
  where it lands in shell history. `vercel link` writes `.vercel/` (project and team ids, not secrets) in the
  export folder; it is excluded from the export and must not be committed. The preview needs no secret:
  `METRICS_STORE` and `TRUSTED_CLIENT_IP_HEADER` are plain settings; `ANTHROPIC_API_KEY` and `HEALTH_TOKEN`, if
  added, go into the project's encrypted environment variables (`vercel env add`), never into the export.

## 6. Personal data (PDPA)

Malaysia's Personal Data Protection Act 2010, as amended in 2024 (mandatory breach notification,
data protection officers, data portability, revised cross-border transfer rules). Confirm the
operative obligations and dates with MAHB's counsel; this section is design guidance, not advice.

*Verified against the code on 21 November 2026 (fix round, package E).*

- **Minimise.** No accounts and no server-side store. Saved flights, places, the parked-car note,
  preferences and the last six search terms stay in the browser; saved pages contain no personal
  data and can be removed on the offline page ("Remove saved pages"). Search terms are never
  written to Cache Storage, sent to the server or logged.
- **Measurement** (exec-commerce-12). First-party and aggregate only: `/api/metrics` counts, per
  day, a top task's answer state and which hand-off was followed (name and destination host) per
  site section. No cookie, identifier, address, user agent, query or search term is read or kept.
  Nothing is sent when the browser signals Global Privacy Control or Do Not Track, or when the
  visitor switches measurement off (`ma:measurement:v1`). Outbound links marked as commercial
  hand-offs carry `utm_source`, `utm_medium` and `utm_campaign`. The privacy page describes it and
  offers the switch (`src/app/[lang]/privacy/page.tsx`). Partner referral codes and partner-confirmed
  bookings need partner agreements (OOS-13).
- **Measurement storage** (E-17, round 4, layout package). The counts are durable and aggregate,
  behind one interface (`MetricsStore`, `src/components/platform/metrics-store.ts`):
  - What is stored: one integer per key `day | event | name | state-or-host | section`, for
    example `2026-11-21 | handoff | fast-track-booking | www.myairportfasttrack.com |
    /en/kul/facilities`. Only fields `parseMetric` accepts reach the store; there is no column for
    a visitor, address, cookie, user agent, query, flight or a time finer than the day, so the
    store holds no personal data and nothing in it can single out a visitor.
  - Where: `METRICS_STORE=file` (the default; a JSON file, `METRICS_STORE_FILE`, default
    `.data/metrics.json`, git-ignored, written atomically) for the prototype and any single
    instance; `METRICS_STORE=kv` with `METRICS_KV_URL` (https only) and `METRICS_KV_TOKEN` (a
    secret, section 5: never logged or returned) for production, one Redis-compatible hash per day
    with `HINCRBY`, so instances never overwrite each other; `memory` for tests and for the private Vercel
    preview (`METRICS_STORE=memory`: the serverless file system is not durable, so counts there are per
    instance and lost; nothing personal is held either way). A KV request
    without both settings falls back to the file, and a file that cannot be written falls back to
    memory; either way the request is answered and the failure is counted.
  - Retention: 400 days (file: older days pruned on write; KV: `EXPIRE` on each day's hash).
  - Access: the counts are read only through `/api/health` with `HEALTH_TOKEN`, together with
    `measurementStore` (`kind`, `keys`, `errors`, `degraded`).
- **Concierge.** The question and minimal context reach our server, and the optional model
  provider (a cross-border transfer). E-mail addresses, phone numbers, passport numbers and
  booking references are redacted before forwarding (`redactQuestion`). Production needs a notice
  at the point of entry, a processor agreement, a retention limit (for example 30 days, then
  aggregate only) and no training use.
- **Logs.** IP addresses are personal data: truncate or hash at ingestion, keep raw logs for
  security only (for example 30 days), document the purpose.
- **Notifications.** Opt-in through the browser prompt; demo only. Real alerts would need consent
  records and an easy opt-out.
- **Rights and breaches.** Privacy notice (corporate-network owns `/privacy`), a DPO contact, an
  access/correction route, and the breach runbook in section 7 with notification to the
  Commissioner and affected people within the statutory deadline.

## 7. Monitoring and incident alerting

- **Signals.** Uptime checks on `/en`, `/ms`, `/api/health` from two regions; synthetic
  Playwright smoke (this repo's `e2e/`) every 15 minutes against production; 5xx and latency
  per route; `429` volume; CSP report-only violations (collected by `/api/csp-report`, read with
  the detailed `/api/health`); model-call counters and circuit state; service-worker version
  adoption.
- **Tooling.** Self-hosted or EU/MY-region services only (no third-party scripts in pages):
  OpenTelemetry from route handlers, server logs to the platform's log store.
- **Alerts.** P1 (site or a primary language down, or wrong guidance published): page on-call
  immediately. P2 (API down, error rate above 2% for 5 minutes, CSP violation spike): page in
  working hours. P3 (budget thresholds, certificate expiry under 21 days): ticket.
- **Response.** Runbook per alert; a network notice through the content layer for passenger-facing
  incidents; post-incident review within five working days; PDPA breach assessment within 24 hours.

## 8. Graceful degradation and disaster recovery

- Pages are static HTML and work without JavaScript; the API is never on the critical path. If
  the flight provider fails, boards say data is unavailable and point to the airline and the
  official site; the concierge falls back to deterministic retrieval.
- Offline: the service worker keeps the shell, the offline page and every guidance page the
  visitor opened (stale-while-revalidate); other pages are network-first with a 3.5 s timeout and
  fall back to the saved copy, with a polite "You are offline: showing saved information" notice.
  Since round five the worker no longer stores the legacy `noModule` polyfill bundle and stores the
  icon sprite once. Since round six the notice is drawn by a small part of the first load
  (`platform/connection-notice.tsx`), no longer by the lazy platform runtime, so it no longer waits
  for that script when the connection drops early (`docs/qa/fixes/round6-access.md`; G8 item 8).
  Photographs: the worker serves `/_next/image` renditions a visitor has already seen cache first
  (`ma-v1-static`, bounded) and does not precache any, so a saved page opened offline can lack its
  photographs; the text and layout do not depend on them.
- **A script that cannot be downloaded** (rounds five and six). `React.lazy` keeps a failed import, so
  one chunk lost to a dropped connection could replace a page with an error screen that stays after the
  connection returns. Since round six every lazy part that renders on load goes through
  `src/lib/retrying-import.ts` (`retryingImport`, `retryableLazy`), which fetches again when the browser
  is back online or after a pause, inside a `PartBoundary` (`src/components/common/part-boundary.tsx`)
  scoped to that part, whose "Try again" imports again; the server's HTML stays meanwhile.
  `e2e/access-round6.spec.ts` fails every lazy chunk on the home and on My journey with a saved flight,
  and the fourth review counts the closed-pilot condition as met (`docs/qa/panel/review-4.md`, P8). The
  concierge panel still loads its chat with plain `lazy` (inside the global overlays' silent boundary).
- **Replacing a photograph.** Source files are not content-hashed, and the optimizer's disk cache
  (at least 4 hours), a CDN and visitors' service workers can keep serving the old renditions. Give a
  replacement, or a photograph withdrawn for rights reasons, a new file name and remove the old file;
  to withdraw one at once, also clear `.next/cache/images` and purge the CDN
  (`docs/engineering/architecture.md`, section 2.5).
- **Recovery.** Build artefacts are immutable and versioned; rollback is a redeploy of the
  previous build (RTO 15 minutes). All content is in git (RPO zero for content); there is no
  server state to back up today. DNS and TLS managed with documented owners; multi-region CDN.
- **Service-worker kill switch.** If a bad worker ships, deploy a build whose worker calls
  `self.registration.unregister()` and deletes caches starting with `ma-`; browsers fetch the
  worker script on the next navigation (it is never HTTP-cached), so it propagates within a visit.

## 9. Audit trail and security testing

*Verified against the code on 21 November 2026 (fix round, package E).*

- **Audit trail.** Git history with reviewed pull requests (signed commits recommended); deploy
  logs with build version (`APP_VERSION`, set to the commit in CI); change logs for environment
  variables, WAF rules and DNS; content provenance on every fact (source and retrieval date);
  access reviews quarterly.
- **Automated on every pull request that touches the app** (`.github/workflows/malaysia-airports-ci.yml`,
  repository root; also runnable by hand; not yet run on a GitHub runner, and WebKit has never run:
  in rounds four and five its jobs were run locally as far as a container allows, without CodeQL and
  gitleaks, `docs/qa/verification.md`, F7 and G7; rounds six to nine ran the same checks by hand but not
  the workflow, its Lighthouse CI step, CodeQL or gitleaks; the fourth review counts pilot condition P1
  as not met): `npm ci`; `npm audit --omit=dev --audit-level=high` as a
  gate (all dependencies are audited too, report only); `next typegen` and `tsc`; ESLint; Vitest
  (headers, redirects, sitemap, limits, body reading, origin checks, fact guard, storage
  validation, the worker's caching rules); a production build; Playwright on desktop, phone and a
  WebKit iPhone project, with the shared axe scan (`e2e/support/axe.ts`: wcag2a, wcag2aa,
  wcag21a, wcag21aa, wcag22aa); Lighthouse CI budgets (`lighthouserc.json`); CodeQL
  (javascript-typescript); gitleaks over the full history. Dependabot (`.github/dependabot.yml`)
  opens weekly update pull requests for the app's npm dependencies and the workflow actions.
- **Dependency risk.** `npm audit --omit=dev` on 4 December 2026 (round nine) reports 0 advisories for
  the production dependencies. With development dependencies it reports 1 critical, new since round
  eight: `cross-spawn` 7.0.6, pulled in only by `eslint` 9.39.5, two advisories about spawning batch
  files on Windows (GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh). It is not in the deployed app and the
  workflow's gate (`--omit=dev --audit-level=high`) does not fail on it. Remedy: update `eslint` when a
  release with a fixed `cross-spawn` is out, or pin it with an `overrides` entry (`docs/qa/verification.md`,
  N6 item 6). Earlier: 0 advisories on 21 and 22 November; the picomatch ReDoS advisory
  (GHSA-fc5q-39xc-vjpf, development tooling only) reported by the first review is no longer returned by
  the registry. The image optimizer uses `sharp` 0.35.5 (libvips, LGPL) on `next start`; it is installed
  as an optional dependency of `next`, so it is in the production tree the gate audits. No downgrades.
- **Before launch and quarterly:** OWASP ZAP baseline against staging; Mozilla Observatory and
  securityheaders.com grade A or better; an external penetration test including the API, the
  service worker and the concierge (prompt injection, data exfiltration, cost abuse); a restore
  and rollback drill; a kill-switch drill.
- **Disclosure.** `/.well-known/security.txt` (RFC 9116) is not published: it needs MAHB's
  disclosure contact and policy, and a placeholder contact would be worse than none (OOS-12).
