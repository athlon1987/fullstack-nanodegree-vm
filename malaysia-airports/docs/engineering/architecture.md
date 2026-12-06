# Technical architecture and integration

Malaysia Airports passenger and corporate platform, concept prototype. Phase 7 of the brief.

| | |
|---|---|
| Written | 18 November 2026 |
| Updated | 21 November 2026, after the fourth fix round: sections 1, 2.2 to 2.4, 3.1, 3.3, 3.5, 5.2, 5.3, 5.11, 6.2, 6.6, 6.9, 7.1, 7.4 and 10 checked against the code and `docs/qa/verification.md` (round four, "VER F…"). 22 November 2026, after the fifth fix round: sections 1.1, 1.3, 2.1 to 2.4, 3.1, 3.3, 3.5, 5.2, 6.2, 6.5, 7.1, 8.1, 8.5, 8.7 and 10 checked against the code, `verification.md` round five ("VER G…") and the third panel review ([`review-3.md`](../qa/panel/review-3.md), "R3"). 5 December 2026, after fix round six, the visual redesign and verification rounds seven to nine: sections 1.1, 1.3, 2.1, 2.3, 2.5 (new: the redesign's architecture), 3.1, 3.3, 3.5, 6.2, 6.9, 7.1 and 10 checked against the code, `verification.md` rounds seven to nine ("VER S…", "V…", "N…") and the fourth panel review ([`review-4.md`](../qa/panel/review-4.md), "R4"). 5 December 2026, after round ten (the client's four requests: a smoother map, motion, the Malaysia Airports logo, and coming-soon and network pages): Summary, sections 1.1, 1.3, 2.1 to 2.5, 2.6 (new: round ten), 3.1, 3.3 and 10 checked against the code, the fix logs `docs/qa/fixes/round10-*.md` and `verification.md` round ten ("R10-…"). 6 December 2026, after round eleven (round ten's open points, the leadership team, moving heroes, the full-colour logo and floor plans): Summary, sections 1.1, 1.3, 2.1 to 2.4, 2.6, 2.7 (new: round eleven), 3.1, 3.3, 4.1 to 4.4, 5.4, 5.6, 9 and 10 checked against the code, the fix log `docs/qa/fixes/round11.md` and `verification.md` round eleven ("R11-…") |
| For | MAHB digital leadership, enterprise and solution architects, delivery vendors |
| Covers | The prototype as it is in this repository, and what a production service run by Malaysia Airports would need |
| Related | [Build specification](build-spec.md), [Security, privacy and resilience](security.md), [Next.js 16 notes](next16-notes.md), [hand-off notes](handoffs/), [product strategy](../strategy/product-strategy.md), [MAHB audit](../research/audit/mahb-audit.md), [first-hand observations](../research/audit/firsthand-observations.md), [content provenance](../research/content-provenance.md) |

## How to read this document

Every statement is tagged by what supports it.

| Tag | Meaning |
|---|---|
| **[code]** | True of the code in this repository on 18 November 2026. File paths are given so it can be checked. |
| **[measured]** | Measured in this repository: test runs, or the build output of 17 November 2026 in `.next/`. |
| **[observed]** | Seen first hand on MAHB's current websites on 16 and 17 November 2026 (audit files). |
| **[proposed]** | Our design for production. A recommendation, not something that exists. |
| **[assumption]** | Something we believe but MAHB must confirm. Listed again in section 9. |
| **[prior]** | General knowledge (standards, law, vendor products) that the project's research did not source. Confirm before relying on it. |

The prototype is an independent concept. It has no access to any MAHB system, and every operational value it shows (flights, gates, belts, car park space) is simulated and labelled "Demonstration data" on screen.

## Summary

1. **The prototype is a static-first Next.js 16 application.** Pages are prerendered in English and Bahasa Malaysia from a typed, validated content layer. Flight boards come from a server feed, requested by the browser after load; everything else that depends on the clock or the visitor is worked out in the browser. Static guidance stays readable with JavaScript off and with every API down. [code]
2. **Operational data sits behind provider interfaces** (`FlightDataProvider`, `WaitTimeProvider`, `ParkingAvailabilityProvider`). Only demo implementations exist. An `OfficialFlightProvider` stub documents the mapping to MAHB's public flight endpoint and throws by design. [code]
3. **Every published fact carries its source and retrieval date** (254 registered sources on 21 November 2026, 270 on 6 December), and every piece of guidance carries one of four provenance tags. Bad content fails the unit tests. [code, measured]
4. **Production needs four things the prototype cannot supply:** agreements and feeds for operational data (flights first), a headless CMS with approvals in both languages, an integration layer that keeps passenger information available when an upstream fails, and the operating disciplines around them (observability, incident response, privacy and cyber-security compliance). [proposed]
5. **The most important design rule carries over unchanged:** no page depends on an API to show static guidance. MAHB's current passenger site renders empty pages when its content API is unavailable [observed]; this design does not.
6. **Since the visual redesign (Direction v2, rounds seven to nine) pages are photo-led.** 46 licensed photographs (30 until round ten), each asked for by id from a typed library with its licence and credit, are drawn by a server-rendered `Photo` component through the framework's image optimizer as AVIF or WebP; the design tokens grew to eight themes and scopes. The cost is lab speed on the photo-led first screens (section 2.5). A private preview runs on Vercel (section 6.9). [code, measured]
7. **Round ten added four things and left the architecture as it was.** Malaysia Airports' own logo, as static SVG traces used in this private concept presentation at the client's request, with the "not official" banner kept; a network map whose Natural Earth coastlines are generated offline into one cached SVG file; a motion system in CSS, with script in two places only; and a page at every airport section URL: 538 coming-soon pages (269 per language) that promise what the page will show and state no facts, seven network pages per language, and redirects for the retired "not published" notice and for typed addresses (section 2.6). [code, measured]
8. **Round eleven added three things with their own data and loading rules, and again left the architecture as it was** (section 2.7): floor plans of KLIA's two terminals and Penang that place every shop, restaurant, amenity and information point Malaysia Airports publishes, each with its source and a stated precision, on drawings that are ours (another terminal's plan loads as static JSON when asked for); moving heroes on the fifteen key pages, a licensed clip attached only after `load` and never under reduced motion, Save-Data or a slow connection, or a slow drift of the photograph, each with a Pause button; and a leadership page whose names, titles, biographies and portraits are Malaysia Airports' own published material, read on 5 December 2026 and shown with that date. The logo is now only ever full colour on white, upper-case airport codes redirect, one rule decides which sections an airport has, and the airports directory hydrates instead of rendering twice (TBT 465 → 108 ms). The client's 2.5 s LCP target for photo-led pages is still not met in Lighthouse's simulation (3.06 to 3.62 s). [code, measured]

---

## 1. Overview

### 1.1 The prototype as built

```mermaid
flowchart LR
  subgraph BuildTime["Build time"]
    Content["Typed content layer<br/>src/content (zod schemas)"]
    Tests["Unit tests incl. validateAllContent()"]
    Build["next build<br/>Cache Components, Turbopack"]
    Content --> Tests
    Content --> Build
  end

  subgraph Server["Next.js 16 server (next start)"]
    Proxy["proxy.ts<br/>locale redirect, flight-id checks, rate limits,<br/>retired not-published URL and upper-case codes (308)"]
    Static["Prerendered pages en + ms (928)<br/>incl. 538 coming-soon pages<br/>sitemap, robots, manifest, icons"]
    Json["Static JSON per language<br/>search index, concierge knowledge pack,<br/>a terminal's floor plan (round eleven)"]
    Media["public/video (hero clips),<br/>public/images/corporate (portraits)"]
    Feed["GET /[lang]/[airport]/flights/feed<br/>and /[lang]/flights/feed (several airports)<br/>demo generator, cache, timeout, last-known"]
    ApiF["GET /api/flights (demo contract)"]
    ApiH["GET /api/health"]
    ApiC["POST /api/concierge"]
    ApiM["POST /api/metrics, /api/csp-report"]
    Metrics[("Metric store<br/>.data/metrics.json or KV")]
    Img["GET /_next/image<br/>image optimizer: public/images JPEG<br/>to AVIF or WebP, disk cache"]
  end

  subgraph Browser["Visitor's browser"]
    Html["HTML + React hydration"]
    Hooks["Client components<br/>useNow(), useFlightFeed(), stores"]
    Demo["Demo in the browser<br/>car park space; status lines from notices"]
    Store[("localStorage / sessionStorage<br/>ma:* keys, lang cookie")]
    SW["Service worker<br/>Cache Storage ma-v1-*"]
    Local["Concierge engine on device<br/>(before consent, or fallback),<br/>flights read from the feed"]
  end

  LLM[("Anthropic Messages API<br/>optional, only with ANTHROPIC_API_KEY")]

  Build --> Static
  Build --> Json
  Static --> Html
  Html --> Hooks
  Hooks -- "boards, every 30 s" --> Feed
  Local -- "boards a question needs" --> Feed
  ApiC -- "in process" --> Feed
  Hooks --> Demo
  Hooks --> Store
  Hooks -- "aggregate counts" --> ApiM
  ApiM --> Metrics
  Html -.-> SW
  Html -- "photographs (srcset)" --> Img
  Hooks -- "one clip, after load" --> Media
  Hooks -- "question" --> ApiC
  ApiC -- "grounded draft only" --> LLM
  Json -- "on first use" --> Hooks
  Json -- "if /api/concierge fails" --> Local
```

What the diagram says [code]:

- Content is TypeScript modules under `src/content/`, validated by zod schemas and cross-reference checks, imported at build time. There is no database and no CMS.
- Pages are prerendered for both languages. The proxy (`src/proxy.ts`) redirects paths that have no locale (307), applies the per-route request limits to the API routes and the pages rendered per request, answers unknown or codeshare flight ids before the flight page renders, since round ten sends the retired `/[lang]/airports/not-published?airport=…&section=…` URL to the section's real URL (308) and, since round eleven, sends an airport code written with a capital to its lower-case URL (308). Its matcher keeps it off every other localised page and off files. Typed-address shortcuts (`/en/contact`, `/ms/parkir`, `/en/kul/arrivals`) are `next.config.ts` redirects (307), not the proxy.
- Flights come from the **server**. Since the third fix round (E-03, B-09) the demo generator runs behind the flight feed routes (`src/lib/providers/feed-server.ts`: a process-wide cache with a timeout and last-known fallback); the board, the flight pages, My journey and the home and overview previews read it through `useFlightFeed()` and look flights up in the `SnapshotFlightProvider` it returns. The generator is in no client script at all (VER G2.5). Since the fifth fix round the concierge reads the same feed: on the device through `/[lang]/flights/feed`, and in `/api/concierge` in process through `serveFlightFeed()`, so the concierge, the board and the flight pages give the same flight (B-09, VER G4). The pages do not call `/api/flights`; that route exists to demonstrate the integration contract.
- Car park space is still generated **in the browser** by `DemoParkingAvailabilityProvider`, as a pure function of the airport and the current instant. Service status lines are worked out in the browser from the notices in the build (section 5.3). A demo queue-time provider is reported by `/api/health` and supplies the security and immigration "Queue estimates", labelled Demo, on status lines such as the flight timeline's immigration step.
- Personal state (saved flights and places, parked-car note, preferences, recent searches, concierge consent and conversation) stays in browser storage. Nothing personal is stored on the server.
- The concierge asks `/api/concierge`; if that fails it runs the same engine in the browser with a static knowledge pack. An AI model is used only to reword a grounded answer, and only if the server has an API key.
- Aggregate measurement (hand-offs followed and answer states, per section and day) is posted to `/api/metrics` and kept in a durable store behind the `MetricsStore` interface: a JSON file by default, or a Redis-compatible store for several instances (round four, E-17; section 6.9). Nothing personal is stored.
- Photographs (since the redesign) are JPEG files in `public/images/`. Pages write `<img>` elements whose `src` and `srcset` point at the framework's image optimizer (`/_next/image?url=…&w=…&q=…`), which encodes AVIF or WebP on first request and keeps the result on disk; the service worker stores what a visitor has seen. Section 2.5.
- Static SVG files that components import (the Malaysia Airports logo, the network map's coastlines since round ten, and the icon sprite) are served content-hashed from `/_next/static/media/` and cached like any other build asset. Section 2.6.
- Since round eleven the key pages' hero clips are files in `public/video/`, attached by the browser only after `load` and only where motion is allowed, and the leadership portraits are AVIF files in `public/images/corporate/` shown without the optimizer. A floor plan's second terminal is a prerendered JSON route fetched when asked for. Section 2.7.

### 1.2 The production target

```mermaid
flowchart TB
  Visitor["Passengers, greeters, partners<br/>browsers, installed web app"]
  Visitor --> Edge["CDN + WAF<br/>static HTML and assets, cached JSON,<br/>edge rate limits, bot management"]
  Edge --> Web["Web tier: Next.js (next start)<br/>two regions, stateless"]

  Web -- "use cache + tags" --> CMS["Headless CMS<br/>bilingual, approvals, audit"]
  CMS -- "publish webhook (signed)" --> Web
  IdP["MAHB identity provider<br/>staff SSO, MFA"] --> CMS

  Web --> BFF["Integration service (BFF)<br/>adapters, normalisation, caching,<br/>circuit breakers, last-good snapshots"]
  BFF --> KV[("Shared cache / KV<br/>snapshots, rate-limit counters")]
  BFF --> IP["MAHB integration platform<br/>API gateway / event broker"]
  IP --> AODB["AODB / FIDS<br/>flights (AIDX or ACRIS)"]
  IP --> Ops["Operational systems<br/>Aerotrain, shuttle, queues, notices"]
  IP --> PARCS["Car park systems<br/>tariffs, occupancy, booking"]
  IP --> Tenants["Commercial systems<br/>tenants, hours, offers"]
  BFF --> Transport["Transport operators<br/>ERL, coach operators, taxi counters"]
  BFF --> CRM["Contact centre / CRM<br/>cases, lost property"]

  AODB -- "flight events" --> Notify["Notification service<br/>web push, email, SMS, WhatsApp"]
  Web --> Pay["Payment gateway<br/>FPX, DuitNow, cards, e-wallets"]
  Web --> LLM["LLM provider (optional)"]
  Web --> Search["Search and retrieval index<br/>rebuilt on publish"]

  Obs["Observability: logs, metrics, traces,<br/>RUM (Core Web Vitals), synthetic checks"]
  Web -.-> Obs
  BFF -.-> Obs
  Edge -.-> Obs
```

### 1.3 What changes between the two

| Concern | Prototype [code] | Production [proposed] |
|---|---|---|
| Published content | TypeScript modules in git, reviewed as code | Headless CMS with editorial roles, approvals and scheduling; the same typed model as the contract |
| Operational data | Demo flight feed on the server, read by every flight surface, the concierge included (round five); car park space and status lines worked out in the browser | Provider implementations that read the BFF; the BFF reads MAHB's systems under agreement |
| API layer | Route handlers in the Next.js app (flight feeds, concierge, health, metrics, CSP reports, the `/api/flights` contract); in-memory rate limits; metric counts in a file or KV store | Route handlers as the public contract, a separate integration service behind them, edge and shared rate limits |
| Personal data | Browser storage only | Browser storage by default; a small server-side store only for opt-in alerts and bookings |
| Photographs and video | 46 Wikimedia Commons photographs in `public/images/` (30 until round ten), records in `src/content/images.ts`, optimised per request by `next start` and cached on its disk (section 2.5); since round eleven three Commons clips in `public/video/` (`src/content/videos.ts`) and 28 leadership portraits published by MAHB in `public/images/corporate/` (section 2.7) | MAHB-owned or licensed photographs in the CMS's media library under the same ids; renditions from the host's image service or CDN, cached at the edge; MAHB's own footage for the key heroes and its leadership portraits from the same library, behind the CDN |
| Commerce | Links to official booking pages | Deep links first, then checkout through a licensed payment gateway |
| Operations | Health endpoint, aggregate metrics, CSP reports; a CI workflow run locally but never on a runner (VER F7, G7); a private preview on Vercel behind Vercel Authentication | CI/CD, observability, alerting, disaster recovery, security testing |

---

## 2. Stack, rendering and performance

### 2.1 Stack and rationale

| Component | Version [code] | Why it was chosen | Validated here, or assumed |
|---|---|---|---|
| Next.js App Router | 16.4.6 (`package.json`) | Static prerendering with per-request islands (Cache Components), route handlers for the integration contract, proxy, metadata, sitemap and font tooling in one framework. MAHB's corporate site is already a Next.js application [observed], so skills exist in the supplier market | **Validated:** production build succeeds (928 static pages since round eleven, 925 in round ten, 0 warnings; 366 in round nine); in the last full run 872 of 946 Playwright tests passed against `next build` + `next start`, 73 skipped by design and 1 failed, the home's intermittent "Try again" test (VER R11-4, 6 Dec; round ten 716 of 764 with the map test's intermittent result, which now passes 40 of 40; round nine 693 of 724, 0 failed; round five 512 of 526; 176 of 178 at the integration hand-off, 17 Nov). The app also runs on Vercel as a private preview (section 6.9). **Assumed:** behaviour under production load and on the chosen host |
| React | 19.3.0 | Required by Next.js 16; Server Components keep content off client bundles | Validated through the end-to-end suite |
| TypeScript (strict) | 5.x | One type system from content to UI; `tsc --noEmit` is a release gate | Validated: clean type check reported by integration |
| Tailwind CSS (via `@tailwindcss/turbopack`) | 4.3.3 | Design tokens in `src/app/globals.css` (`@theme`); default palette removed so only tokens can be used | Validated: token contrast audit, since the redesign 147 pairs in eight themes and scopes (light, dark, board, media and the high-contrast version of each), lowest text ratio 4.84:1, no failures (`scripts/design-tokens.mjs`; `docs/design/design-system.md` section 2.4; 95 pairs in 6 themes before the redesign) |
| Radix primitives (`radix-ui`) | 1.8.x | Accessible dialog, popover, tabs, accordion and switch behaviour. The header tooltip is the project's own since round five (`src/components/ui/tooltip.tsx`, same API: opens after 350 ms of hover or on keyboard focus, never on touch, stays open while hovered, closes with Escape, kept 8 px inside the window), which took Radix's positioning engine (13 KB) out of every first load | Validated: axe reports zero violations in the end-to-end suite (wcag2a, 2aa, 21a, 21aa, 22aa) on desktop and phone profiles, and on 536 loads of 67 page types in both languages and themes at 390 and 1440 px (VER R11-4, round eleven; round ten 464 loads of 58 types; round nine 312 loads of 39 types; round five 60 call sites in 13 specs; 41 scan points on 17 Nov) |
| zod | 4.6.x | One schema per content type; types are inferred from schemas so they cannot drift; also validates API input | Validated by tests. zod is in no client chunk since the fix rounds (section 2.3) |
| MiniSearch | 7.2.x | Small client-side full-text search over a static index; no search server | Validated: 940 search-index documents since round eleven (470 before; the floor plans' published places added), every link checked, 0 broken (1,152 pages and 172 anchors, and the 20 "not published" templates filled for each of the 39 airports, 780 links; VER R11-6; round ten R10-6; round nine VER N2.4; 223 per language in round five; 165 on the 17 Nov build) |
| lucide-react | 1.73.x | Source of the icon geometry. Since round five `src/components/ui/icon-data.generate.mjs` builds one SVG sprite from lucide's data (`icons.svg`, 144 symbols, 7.8 KB gzip, content-hashed), and `Icon` (`src/components/ui/icon.tsx`) renders `<svg><use href="…/icons.<hash>.svg#name"/></svg>` with no `'use client'`: icons are plain HTML, carry no geometry in the RSC payload and hydrate nothing. lucide-react is imported only by the generator and its test | Validated: `icon-data.test.ts` keeps the sprite in sync with lucide-react; lucide-react is in 0 client chunks (VER G2.5) |
| Vitest, Playwright, @axe-core/playwright | 5.1.x, 1.63.x, 4.14.x | Unit tests for pure logic; end-to-end and accessibility against a production build | **Measured 6 Dec, round eleven:** 54 unit test files, 748 tests passing (VER R11-3; round ten 49 files, 662; round nine 44 files, 626; round five 41 files, 581; 18 Nov: 29 files, 363) |
| Self-hosted fonts (`next/font/local`) | Hanken Grotesk (headings and interface since the redesign; the only preloaded font), Fraunces (editorial accents only; not preloaded, `display: optional`; its preloaded wordmark subset was removed with the old mark in round ten), Geist Mono; latin subsets | No font CDN, no third-party request at runtime | Validated: CSP `font-src 'self'` holds in the production CSP test |
| Image optimizer (Next.js's `/_next/image`, with `sharp` 0.35.x, an optional dependency of Next.js) | `images` in `next.config.ts`; widths and qualities in `src/components/ui/image-config.ts` | Responsive AVIF and WebP renditions of the photographs from one JPEG each, with no image service to run; the same URLs a CDN or a host's image service can cache | Validated: 1,344 distinct image URLs in the server HTML of 844 pages (the sitemap's 306 and the 538 coming-soon pages), every one 200 and `image/avif` in Chromium, among them the 28 leadership portraits served as files and the 3 clip posters (VER R11-6; round ten 1,193, R10-6; round nine 669, N2.4); `photo.test.ts` keeps `Photo`'s URLs equal to `next/image`'s. **Assumed:** cost and cache behaviour on the chosen host (section 2.5) |
| Map build tools (development only, round ten) | `d3-geo` 3.1.1, `topojson-client` 3.1.0, `topojson-simplify` 3.0.3, `world-atlas` 2.0.2, pinned exactly; all ISC | Project, simplify and clip the Natural Earth coastlines once, offline, into a static SVG (`scripts/art/build-network-map.mjs`, section 2.6). Only the script imports them, so no map library reaches the browser | Validated: `network-map.test.ts` checks the generated file's panels and scale, that the island airports stand on their islands, that every marker is on Malaysian land or touches it and that the path data stays under 20,000 bytes |

Deliberately absent [code]: third-party analytics (the only measurement is first-party and aggregate: `/api/metrics`, section 7.4), tag managers, chat widgets, embedded third-party video players (the hero clips since round eleven are plain files from this origin, section 2.7), map tiles and any other third-party script. MAHB's current homepage requests at least eight third-party hosts, including Google Tag Manager, Microsoft Clarity and a Kommunicate chat widget [observed]. Any of these in production is a privacy and performance decision for MAHB, and a change to the Content Security Policy (section 7).

Assumed, not validated [assumption]: the production hosting platform (none is chosen; a private preview runs on Vercel, section 6.9, and the health endpoint reads `VERCEL_GIT_COMMIT_SHA` or `GIT_COMMIT` if present, nothing more); browsers other than Chromium (both Playwright projects are Chromium: desktop 1440 x 900 and a Pixel 7 profile at 390 x 844); field performance; the AI wording path (tested with a mocked `fetch` only).

`output: 'export'` (a pure static export) is not an option: it would drop the proxy, the security headers, the redirects, the POST route handler and the per-request flight detail page (Next.js notes, section 17).

### 2.2 Rendering model

**What happens today** [code, measured]:

- `next.config.ts` sets `cacheComponents: true` and `partialPrefetching: true`. Under Cache Components every page is prerendered as far as it can be; anything that needs request-time data must sit inside `<Suspense>` or the build fails.
- Content is imported from modules, so content pages complete at build time and are fully static. The prerender manifest of the 17 November build lists 152 routes per language; the sitemap lists 120 pages per language (it excludes search, My journey, offline, the design system and flight details on purpose).
- `[lang]` is the root segment; pages read it through `next/root-params`. Several dynamic routes declare `ensureStatic = 'navigation'` (airport overview, guide topic, help topic, corporate news item and, since round five, the `[lang]/[...rest]` catch-all), which makes the build fail if they ever read runtime data and turns an unknown slug into a real 404 on the first request.
- **Section routes and coming-soon pages (round ten).** Each airport section route (`/[lang]/[airport]/flights`, `map`, `facilities`, `transport`, `parking`, `shop-dine`, `lounges`, `transit`) uses `ensureStatic = 'navigation'` and lists all 39 airports in `generateStaticParams` (`allAirportParams()` in `src/components/shell/sections.server.ts`). An airport with content for the section renders its page; any other known airport renders `ComingSoonRoute` (`src/components/coming-soon/coming-soon-page.tsx`), the coming-soon page at the same, real URL; an unknown code is a 404 (`MissingPage`). Two notions stay apart: `hasSection` and `SectionAvailability` (`src/components/shell/sections.ts`) still mean "content exists", and the navigation, concierge, search and sitemap read them; `isComingSoon` means a known airport without that section. Coming-soon pages are `noindex, follow` and not in the sitemap; their copy is the server-only `comingSoonPages` namespace (in `SCOPED_NAMESPACES`), so it reaches no other page. The seven network pages (`/[lang]/flights`, `facilities`, `map`, `lounges`, `shop-dine`, `transport`, `parking`, rendered by `SectionHub` in `section-hub.tsx`) are static, indexable and in the sitemap; with no airport chosen, the header, the phone bar and the home tiles lead there (`PRIMARY_NAV[].hub`). The build now prerenders 925 pages (366 in round nine) and the sitemap lists 292 URLs (278) [measured, VER R10-3, R10-6]. **Round eleven:** one rule, `sectionsForContent`, decides an airport's sections for every surface, and transit is a section at every airport with a content file, so five more transit pages per language are in the sitemap; the new leadership page and Penang's map page are static too; KLIA's second terminal plan is a prerendered JSON route, `/[lang]/[airport]/map/plan/[terminal]`. The build prerenders 928 pages and the sitemap lists 306 URLs; 702 of 702 airport and section URLs answer 200, 538 of them coming-soon pages [measured, VER R11-3, R11-6]. Section 2.7.
- The flight detail route `/[lang]/[airport]/flights/[flightId]` has no `generateStaticParams`, because ids carry a date. Until round four its `params` were awaited inside a page-level `<Suspense>`, so React sent the whole body as a hidden segment at the end of the document and LCP was 4.2 to 4.9 s. Since round five (E-01, E-02) there is no page-level `<Suspense>`: `params` is awaited at the top of the page, which `export const instant = false` allows on this route only (Next.js 16.4, "Disabling static shell validation"; without it the build stops). The route renders per request: Next.js sends the static start of the document at once and the page follows in document order, not hidden, so the `h1`, the summary frame and the status card with the timetable facts are in the first flush (`h1` at byte 22,540 of the English page, before the first hidden segment; LCP 1.22 s, VER G4). The flight's clock-independent identity (`src/components/flights/flight-identity.ts`: route, scheduled time, terminal, flight time, aircraft, codeshares) is derived on the server from the id alone, so the `h1`, breadcrumbs, metadata and those facts are correct without reading the clock; the live status comes from the client and fills the same elements in place. Two consequences: a client navigation to a flight page waits for its server render (35 to 45 ms locally) instead of showing a skeleton, and the page cannot set a 404 once its first bytes are sent, so the proxy (`src/lib/providers/flight-route.ts`) answers unknown flights, unknown airports and airports without a board before the page renders. `generateStaticParams` with `ensureStatic` was rejected: it would store every flight page a visitor opens on the server's disk.
- The API routes (`/api/flights`, `/api/health`, `/api/concierge`, `/api/csp-report`, `/api/metrics` and the JSON 404 catch-all `/api/[[...rest]]`) are rendered per request (`ƒ`). They read the request before they read the clock, as the framework requires, and send `Cache-Control: no-store`. The board feed and journey content handlers under `[lang]` are per request too.
- There is no root `loading.tsx` (removed in the fix round, performance-04 and -07): it wrapped every page in a fallback that was revealed late, which shifted the layout and delayed LCP. Fallbacks now exist only where a segment really waits (each dynamic page's own `<Suspense>` around its `params`; the flight page has none since round five). The not-found pages render a `cacheLife('minutes')` marker so a 404 is shared-cached for 60 s at most. Since round five the catch-all renders `MissingPage` too (a 404 with the site shell, title, `h1` and `noindex` in the server HTML, VER G2.6); Next.js keeps each unknown path's rendered 404 in its route cache, as it already did for `/en/<anything>`, so a deployment should bound that store (a cache handler with a size limit, or a proxy check for obviously unknown paths; VER G8-9).

*Verified against the code on 21 November 2026 (fix round, package E).*
- Server Components never read the clock or random values (it is a build error under Cache Components). On the client, `useNow()` returns `null` on the server and until the first tick, then the epoch time every 30 seconds by default; components render a placeholder while it is `null`. Providers are immutable snapshots of one instant (`getFlightProvider(now)`). Since round 3 (E-03) the demo flight generator runs only on the server, and since round five that includes the concierge's flights (B-09): Client Components read its boards from the flight feed routes through `useFlightFeed()` (`src/lib/providers/use-flight-feed.ts`), refreshed every 30 seconds, and look flights up in the `SnapshotFlightProvider` it returns.

**Why time-dependent data is computed on the client:**

1. **Correctness.** "Boarding", "open now", "check-in closes in 20 minutes" and which fare applies today depend on the moment the visitor looks, not the moment the site was built.
2. **Cacheability.** The HTML is identical for every visitor and every minute, so it can be served from a CDN and from the service worker.
3. **Resilience.** A page that renders its guidance at build time cannot be emptied by a failing API. This is the main failure of MAHB's current passenger site, whose pages carry no text in the HTML and stay on "Loading..." when the content API stops answering [observed].
4. **Privacy.** Saved flights and preferences never need to reach a server to personalise a page.

**What production changes** [proposed]:

- CMS content is fetched inside `"use cache"` functions with a `cacheLife` profile and `cacheTag` tags, and invalidated on publish by a signed webhook that calls `revalidateTag(tag, 'max')`. Pages stay in the static shell; freshness is driven by publishing, not by short timers. `"use cache"` entries live in memory per instance, so a multi-instance deployment needs a shared cache handler for tag invalidation to reach every instance (Next.js notes, section 17).
- Live flight data stays client-fetched: the board shell is static, and rows come from `/api/flights` through the CDN (section 6.2). A server-rendered snapshot for visitors without JavaScript is possible inside `<Suspense>`, but cache profiles shorter than five minutes are excluded from prerenders, so it would render per request; weigh that against the origin load before adding it.

### 2.3 Bundle and performance strategy

**Measured on the build of 17 November 2026** [measured] (gzip level 9 of the files referenced by each page; brotli on a real CDN will be somewhat smaller; images excluded):

| Page (English) | HTML | JavaScript (script files) | CSS | Preloaded font |
|---|---|---|---|---|
| Home `/en` | 76 KB | 305 KB (17) | 18 KB | 33 KB (1 file) |
| KLIA overview `/en/kul` | 69 KB | 306 KB (19) | 18 KB | 33 KB |
| KLIA departures `/en/kul/flights` | 59 KB | 309 KB (18) | 18 KB | 33 KB |
| KLIA parking `/en/kul/parking` | 68 KB | 306 KB (18) | 18 KB | 33 KB |
| KLIA map `/en/kul/map` | 75 KB | 312 KB (19) | 18 KB | 33 KB |
| Departing guide `/en/guides/departing` | 64 KB | 294 KB (17) | 18 KB | 33 KB |
| Concierge `/en/concierge` | 56 KB | 303 KB (18) | 18 KB | 33 KB |

Loaded on first use only, never in a page's own payload: the search index (`/en/search/index.json`, 18 KB gzip) and the concierge knowledge pack (`/en/concierge/knowledge.json`, 85 KB gzip on 17 November). Until round four the concierge page loaded the on-device engine and the pack at the first idle moment of every visit; since round five it loads them when the visitor points at or focuses the concierge or asks, or 8 s after the page has loaded (then at idle), and the panel loads them when opened (`concierge-chat.tsx`; the concierge's pooled TBT fell from 287 to 183 ms, VER G2.4).

For comparison, MAHB's current homepage moved 32.7 to 34.3 MB over about 171 requests in a lab run, with a layout shift of 0.62 [observed, lab].

**What keeps the weight down** [code]: static HTML; `'use client'` on leaf components only; server-side view builders (`*.server.ts`) that pass small serialisable props instead of whole airport content; the command palette and the concierge chat loaded with `React.lazy`; search and concierge data as separate static JSON; three self-hosted variable fonts with latin subsets, of which only the interface face is preloaded (`preload: false` on the display face); SVG artwork; dense data (the flight board) that switches between table and stacked rows with container queries; partial prefetching (one reusable shell per route).

**Fix round, 21 November 2026** [code]: client storage validation no longer uses zod (`src/lib/storage.ts` `check` toolkit) and `stores.ts`, `preferences.ts` and `locale.ts` import nothing at runtime from `src/content/types.ts`; the root `I18nProvider` receives `clientDictionary(lang)`, which leaves out corporate and design-system copy (about 34 KB raw), added only where used with `I18nScope`; one `Intl.NumberFormat` per language. Budgets are enforced by Lighthouse CI (`lighthouserc.json`, section 3.5). The figures above predate these changes; the verification build re-measures. Still open, owned by other packages: the icon registry split and lazy dialogs (A), the demo generator out of the shell (B), schema-free runtime helpers in `src/content/types.ts` (D), and per-feature dictionary scoping for flights, guides, transport, commerce and map copy (each package wraps its pages in `I18nScope`, then the platform drops those namespaces from the root). *Status after round five:* all of these are done except the flights copy. Guides, transport, commerce, map and home copy are scoped (`SCOPED_NAMESPACES` in `src/lib/i18n/index.ts`, sent by the pages that need them with `I18nPageScope`); since round five the concierge's copy is a partial namespace (`PARTIAL_NAMESPACES`: the root keeps the panel frame's three keys, about 17 KB left every other page's HTML, and `i18n.test.ts` fails if another Client Component reads the rest); `flightPages` (15 KB of every page's HTML) is still in the root dictionary because Client Components of four packages read it (VER G5, E-11).

**Where it falls short** [measured]: JavaScript is 294 to 312 KB gzip per page, above the 250 KB budget for homes in the product strategy (section 7 of that document). The largest chunks are `react-dom` (about 70 KB gzip) and a chunk dominated by zod (about 33 KB gzip). Three changes would close most of the gap [proposed]:

1. Split the few runtime helpers that clients need (`pick`, labels, constants) out of `src/content/types.ts` into a schema-free module, so zod leaves client bundles (the domain hand-off lists this).
2. Remove the demo flight generator and the illustrative route table from client bundles in production; live data arrives as JSON.
3. Measure with Lighthouse in CI on mobile emulation and enforce the budgets (section 3.5). No Lighthouse run of the prototype is recorded in this repository; the targets on the transparency page (LCP under 2.5 s, INP under 200 ms, CLS under 0.1) are design targets, not results.

**Where it stood after round four** [measured, VER F2.4 and F2.5, 21 November 2026]: changes 1 and 2 are done (zod is in no client chunk; the demo generator is in the first load of no route), and Lighthouse runs are recorded in `docs/qa/lighthouse-round4/`. First-load JavaScript is 229.5 KB gzip on `/en` and 249.1 KB on the flight page (budget 250, met with 0.9 KB to spare) and 198.8 to 227.9 KB on content and guidance pages (target 170, not met); 128.7 KB of every route is the framework, and the icon registry (22.8 KB) is in all 39 routes. TBT is 200 ms or less on 3 of 10 measured pages, and a flight page has LCP 4.2 to 4.9 s because its `h1` streams (VER F8-1, F8-2, F8-4).

**Round five** [code; measured, VER G2.4, G2.5, G3 and G4, 22 November 2026]. What changed in the architecture:

- **Icons as one sprite**, not one Client Component per icon (section 2.1, lucide-react). Every `Icon` in a Server Component had been a hydration island whose geometry was also sent in the RSC payload (80 to 150 per page).
- **Tooltip without Radix** (section 2.1).
- **Platform runtime as its own script.** The service-worker client, the install prompt and the measurement script left the first load: `src/components/platform/platform-runtime-lazy.tsx` loads them with `React.lazy`, inside an Activity boundary (written in place, hydrated in its own pass) and a boundary that renders nothing if the runtime itself throws. The (empty) live region stays in the server HTML.
- **Lazy imports that retry.** `React.lazy` keeps a rejected import, so a chunk that failed to download (a dropped airport Wi-Fi connection) made the component throw on every render and the nearest error boundary replaced the page. As delivered, the lazy runtime did this to every page, the offline page included (VER G3 item 1). `src/lib/retrying-import.ts` returns an import that never rejects in the browser: it fetches again when the browser reports it is back online, or after a pause doubling from 5 s to a minute; until then the component stays suspended. It is used by the platform runtime and the flight page's lazy parts. **Not yet** by the other `React.lazy` parts that render on load: with a saved flight, one failed download of the home's saved-flight card or My journey's clear control replaces the page's main area with "Something went wrong", and "Try again" does not recover (VER G8-2; R3 section 1.4 found it page-level). The overlays' idle preloads (command palette, switcher, menu, display settings, concierge panel) and the follow panel and inline search results also use plain `React.lazy`. Using `retryingImport` for all of them, with error boundaries scoped to the card, is a pilot condition (R3 section 9.1, item 1).
- **Flight page split.** Below the status card, the journey timeline, the "My needs" control, the not-found and expired states and the journey builder load as their own chunks while the feed loads; the calendar file builder loads at idle or on first use. A placeholder holds their room and carries the `#needs-control` anchor, so "My needs" works before its chunk arrives (VER G3 item 2). The flight page's own share of first-load JavaScript fell from 19.9 to 0.7 KB above the board's.
- **The concierge's flights from the feed** (section 5.2) and its engine loaded on intent (above).
- **Scoped dictionaries**: the concierge copy as a partial namespace (above).
- **The phone bar's prefetch** of the Flights and Journey routes (A-19) waits until the page has loaded and the browser is idle.
- **Tried and reverted** (do not repeat): `<Suspense>` boundaries as hydration boundaries became streaming boundaries revealed by `$RC` (CLS 0.293 on `/en` and the guides); Activity boundaries around page regions gained no time-slicing, because Next.js already hydrates the root inside `startTransition`, and made the overview slower (`docs/qa/fixes/round5-speed.md`, item 1).

Results: the shared shell's first-load JavaScript 70.1 → 33.0 KB gzip; `/en` 195.7 KB and the flight page 198.3 KB (budget 250); 18 of 39 routes at 170 KB or less (round four 0) and 21 over, from 170.3 to 212.2 KB (My journey), because of their own page code; lucide-react, the demonstration generator and zod in 0 client chunks. What is left in the shell is tailwind-merge with clsx (8.5 KB), the airports registry used by the switcher (10.5 KB) and the shell's islands. LCP is 2.5 s or less on the 10 compared pages, the flight page (1.22 s) and the empty night board (0.92 s, whose server-rendered "Loading the board" block the empty state now fills in place). TBT is 200 ms or less on only 2 to 4 of 10 pages; what remains is React DOM's hydration of each page's own Client Components, the HTML document task and module instantiation (VER G8-1). Lighthouse runs are in `docs/qa/lighthouse-round5/`.

**After the visual redesign** [measured, VER N2.5 and N2.6, round nine, 4 and 5 December 2026]: first-load JavaScript stayed level (the home 196.8 KB gzip; 17 of 40 routes at 170 KB or less; 0 over 250; the largest My journey 224.0 KB; CSS 34.3 KB), because the photographs are drawn without `next/image`'s client code (section 2.5). Lab speed did not: LCP is 2.5 s or less on 5 of 10 measured pages (the text-led ones, 1.22 to 1.52 s), and the five photo-led first screens paint at 2.89 to 3.35 s in Lighthouse's simulation, which charges them for every byte that arrives before their first paint, scripts included (`docs/qa/fixes/redesign3-perf.md`, section 2; 1.9 to 2.1 s with applied slow-4G throttling in round eight). Performance 95 or more on 4 of 10, TBT 200 ms or less on 2 of 10 (the flight page 466 to 500 ms), and interaction latency at 4x CPU over 200 ms in 31 of 45 runs (round five 2 of 30): the header's airport switcher spends about half of its 288 to 480 ms in its click handler and half rendering what opens, and turning every backdrop blur off does not change it (VER N2.5, N6-1, N6-2). Lighthouse runs are in `docs/qa/lighthouse-redesign1/` to `lighthouse-redesign3/` and `docs/qa/lighthouse-final/`.

**Round ten** [measured, VER R10-7 to R10-9, 5 December 2026]: first-load JavaScript grew by at most 1.4 KB gzip on any route (the airport overview; the home 196.8 → 197.4 KB; 0 routes over 250; 22 of 47 routes at 170 KB or less, among them the seven network pages at 165.0 KB each; help 170.2 and credits 170.3 crossed the line by 0.4 KB each). CSS in the first load 34.3 → 37.5 KB gzip, for the motion system, the coming-soon and network page styles and the map's label rules. The logo adds one preloaded 5.2 KB (gzip) SVG and the coastlines one cached 6.4 KB request; the preloaded 2 KB wordmark font is gone. Lighthouse mobile on 12 pages (`docs/qa/lighthouse-round10/`): LCP 2.5 s or less on 5 of 12, the same text-led five as round nine; the seven photo-led pages 3.03 to 3.77 s; CLS 0.1 or less on 12 of 12; TBT 200 ms or less on 11 of 12, on a machine about 1.7 times faster than round nine's, so TBT and the performance scores are not comparable with round nine's. The exception is the airports directory: TBT 355 ms, its longest task (411 ms) in hydration, with the network map hydrating beside its 39 cards. The coming-soon page measured (Kuching parking) scored 94, LCP 3.05 s, TBT 46 ms. CLS with a 4x slower CPU: 168 loads on 7 pages, none over 0.1, largest 0.034 (KLIA in Malay at 1440, as round nine). Judgement: the round cost little in bytes; the open speed items are those of round nine, plus the directory's main thread.

**Round eleven** [measured, VER R11-7 to R11-9, 6 December 2026, with round ten rebuilt and measured on the same machine; Lighthouse benchmark index median 3,063 against 3,034]: first-load JavaScript +2.1 KB on the home (199.5 KB), +6.8 KB on the map route (206.7 KB, the floor plan's interaction), 0.9 to 1.1 KB on every route that renders a hero component (the Pause button, shipped whether the hero moves or not), and +0.8 KB on the directory (181.6 KB); none over 250; 21 of 48 routes at 170 KB or less (the guides hub, 170.8, and corporate About, 170.2, crossed the line); the new leadership page 169.9. CSS in the first load 37.1 → 39.4 KB gzip. Lighthouse mobile on the same 12 pages (`docs/qa/lighthouse-round11/`): LCP 2.5 s or less on 5 of 12 (the same text-led five; the map page 1.52 s, its document now carrying Terminal 1's plan, 86.4 KB gzip); the seven photo-led pages **3.06 to 3.62 s** (round ten here 2.80 to 3.77 s), with the poster or photograph as the LCP element on each; TBT 200 ms or less on **12 of 12** (the directory 465 → 108 ms, section 2.7); performance 95 or more on 5 of 12; accessibility 100 in all 36 runs. The home and KLIA move 943 to 982 KiB in Lighthouse's phone load (634 and 619 in round ten) because their phone clip (about 0.34 MB) arrives after `load` while the hero is in view; it is outside the LCP path. CLS with a 4x slower CPU: 168 loads, none over 0.1, largest 0.032 (KLIA in Malay at 1440, as before). Judgement: the directory's main thread is fixed; the photo-led LCP target is not met in this method and not yet measured on devices, and the speed log's traces put its floor in the framework's head scripts rather than in the pages (section 2.7).

### 2.4 Offline service worker

[code: `src/components/platform/service-worker.ts`, `sw-routes.ts`, `sw-client.ts`; since round five the client side is part of the lazily loaded platform runtime, `platform-runtime-lazy.tsx`]

| Aspect | Behaviour |
|---|---|
| Registration | Production builds only; scope `/`; `updateViaCache: 'none'`. Development removes stale registrations |
| Registration timing | After `load` and once the network has been quiet for 1.5 s (at most 10 s), in an idle period, so the precache never competes with the page or its prefetches. A registration that failed because the connection dropped is retried when the connection returns (round four). Since round five the registering code arrives in the platform runtime's own script, after the first load; if that script fails to download it is fetched again (`retryingImport`) and the worker then registers (VER G2.6) |
| Install | Precaches the visitor's language only: `/<lang>` and `/<lang>/offline`, one after the other, and the bundles and fonts they reference. Pages are fetched with `cache: 'no-cache'` (a page the browser has just loaded revalidates as a `304`), bundles with `force-cache` (content-hashed), and concurrent saves share one fetch per asset. Since round five it skips the legacy polyfill bundle (`<script noModule>`, about 40 KB gzip, never run by a browser that can run the worker) and stores the icon sprite once, ignoring the `#name` fragment. First visit to `/en`: 61 requests, 643 KB, Cache Storage 1,376 KB in 23 entries (round four 62, 691 KB, 1,588 KB; targets 60, 600 KB and 1 MB; VER G2.6, G8-6). On activate, the page the visitor is on is saved unless the install already saved it |
| Caches | `ma-v1-static` (400 entries), `ma-v1-pages` (60), `ma-v1-data` (8). Names carry a storage-format version (`v1`), deliberately not the build, so pages a visitor saved survive a deployment; on activate, any `ma-*` cache with another name is deleted. The build version (`__MA_BUILD__`) is compiled into the worker, so every deploy installs a new worker, and it is recorded on each saved page (`x-ma-build`) |
| Static assets | Cache first (hashed bundles, fonts, the icon sprite, since round ten the logo files and the network map's coastline file under `/_next/static/media/` (stored once, without the `#id` fragment), and, since the redesign, the optimizer's photograph renditions under `/_next/image`, which the precache does not fetch: only what a visitor has seen is kept, within the 400-entry limit) |
| Guidance pages | Stale-while-revalidate: airport overview and sections, guides, help, accessibility, airport directory |
| Data | Stale-while-revalidate: manifest, search index, concierge knowledge pack |
| Other pages | Network first with a 3.5 s timeout, then the saved copy; otherwise `/[lang]/offline?from=<path>` |
| Never stored | `/api/*`, React Server Component requests, search results, non-GET, other origins; since round eleven also the hero clips (`/video/*`), the leadership portraits (`/images/corporate/*`) and a terminal's floor-plan JSON (`/[lang]/[airport]/map/plan/*`), which are neither pages nor hashed assets (a clip's poster is an optimizer rendition and is kept like a photograph). Offline, a hero shows its poster and a map page shows the terminal its saved page carries |
| Storage rules | Only `200`, same-origin, not redirected, not `no-store` or `private`; pages keyed by path only, so query strings (search terms, filters) are never written to the device |
| User interface | One function, `savingState()` (in `connectivity.ts` since round six, re-exported by `sw-client.ts`), drives both the offline page's status card and the toast, so they cannot disagree (round four): "You are offline: showing saved information" only when the worker controls the page, otherwise "You are offline: nothing is saved on this device yet". Verified on the production worker (VER F4, gallery note 3). In round five the toast moved into the platform runtime, so a connection that dropped before the runtime's script arrived got no toast (VER G4, G8-8); round six moved it to `ConnectionNotice` (`platform/connection-notice.tsx`), rendered by `PlatformRuntimeLazy` in the first load, so it no longer waits for that script (`docs/qa/fixes/round6-access.md`; `e2e/access-round6.spec.ts` checks it and passed in round seven, VER S2, though round seven did not re-check round six's claims one by one, S5 item 7). Update prompt (Reload or Later, no forced reload); offline page lists saved pages and can remove them |
| Recovery | Kill switch documented in `security.md` section 8 |

Tested by unit tests of the routing rules and an end-to-end test that saves pages and serves them offline (`e2e/platform.spec.ts`) [code].

Production additions [proposed]: when live flights arrive, the worker must keep bypassing `/api/*`, so a stale board is never shown as current; the board shows its own "last updated" time instead. Web push needs a `push` handler in the same worker (section 5.10). Consider `experimental.useOffline` from Next.js for client navigations into already-prefetched routes (Next.js notes, section 13).

### 2.5 The visual redesign: tokens, primitives and photographs

[code, 5 December 2026; design in `docs/design/direction.md`, `docs/design/design-system.md` (version 2.0; 2.1 since round ten) and `docs/design/photography.md`; changes in `docs/qa/fixes/redesign*.md` and `closing-fix.md`; checks in `docs/qa/verification.md`, rounds seven to nine]

The redesign replaced the visual layer and kept the architecture: routes, rendering, content, providers and APIs are unchanged, and component props did not change except where a variant or primitive was added (`docs/design/design-system.md`, section 11).

**Design tokens.** One file, `src/app/globals.css`: colour, type, radius, shadow and motion tokens in Tailwind's `@theme`, with the default palette removed so that only tokens can be used. Colours resolve per theme and scope: light and dark (`data-theme`, with a fallback for visitors without JavaScript that follows `prefers-color-scheme`), more contrast (`data-contrast`), and two scopes for surfaces that stay dark in both themes, `.surface-board` (the flight board) and `.on-media` (anything over a photograph, a scrim, dark glass or a midnight band), each with a high-contrast version: eight in all. `node scripts/design-tokens.mjs` measures every text and boundary pair in all eight (147 pairs; lowest text ratio 4.84:1, lowest boundary 3.08:1) and regenerates `src/components/design-system/token-data.ts`, which the style guide at `/[lang]/design-system` renders. Glass surfaces use `backdrop-filter` and turn solid in high contrast and under `prefers-reduced-transparency`.

**Primitives** (`src/components/ui/`). New: `HeroMedia` (a full-bleed photograph with scrim, reserved height, focal point and a quiet credit), `MediaCard` and `CardMedia` (photo cards whose space is reserved), `GlassPanel`, `StatusPill`, `Photo` and `DeferredImage` (below), with the media helpers in `media.ts` (`MediaImage`, `toMediaImage`, focal points). Existing primitives were restyled with the same props. The art direction of individual photographs lives with the pages that use them: `src/components/home/hero-backdrop.tsx` (`HOME_HERO_FRAMING`), `src/components/airport/airport-backdrop.tsx` (`HERO_FRAMING`: crop and scrim strength per photograph) and `src/components/facilities/service-frame.tsx` (the place band on service pages).

**`Photo` instead of `next/image`** (redesign 3, `docs/qa/fixes/redesign3-perf.md`, section 1). `next/image` is a Client Component, so every route that imported it shipped its client code (about 5.7 KB gzip), pages without a photograph included. Every photograph on the site fills a box its parent reserves, never changes once drawn and needs no load handler, so `src/components/ui/photo.tsx` writes the same `<img>` on the server: the default loader's URLs (`/_next/image?url=…&w=…&q=…`), a `srcset` of the widths its `sizes` can use, the blurred placeholder as a CSS background and the fill styles. It has no state and no effects: nothing in a Server Component, a few hundred bytes in a Client Component. `photo.test.ts` checks that its `src`, `srcset` and `sizes` equal `getImageProps()`'s and that the widths are still the installed Next.js's defaults. Loading is explicit: lazy by default; `priority` for the page's largest paint (eager, `fetchpriority=high`; React's server renderer writes its preload into the head, so a photo-led page preloads its hero; round nine found an image preload on 124 of 278 pages, VER N2.4); `eager` for other first-screen images. `DeferredImage` requests below-the-fold photographs on photo-led pages only when they come near the viewport after hydration, so on a slow link they do not compete with the hero. Four components still use `next/image` and its client code: the credits page's thumbnails, the style guide's showcase, the glance panel on the lounges and shops pages, and the transport option card. The project sets no `deploymentId`; if it ever does, `Photo`'s URLs need its `dpl` parameter.

**Image pipeline and formats.**

1. *Offline, not part of the build* (`docs/design/photography.md`, "Procedure"): each chosen Commons file was downloaded, cropped where needed, resized (2,560 px wide for heroes, 1,920 for cards), colour-graded as one set, and saved as progressive JPEG (quality 80, mozjpeg) without metadata; a 16 px blurred placeholder is kept as a data URL. The scripts were throwaway.
2. *In the repository*: 46 JPEG files in `public/images/<group>/` (14,648,617 bytes since round ten; 30 files and 12,004,275 bytes in round nine) and one record per photograph in `src/content/images.ts` (id, file, size, focal point, alt text in English and Malay, where it is used, and the credit: author, licence, licence and source links, what was changed). `src/content/images.test.ts` checks that every use has a photograph, every file exists at its stated size, the folder holds only listed files and stays under 14 MiB (14,680,064 bytes; 31 KB to spare after round ten, so the next photograph needs a file out or a smaller export), every licence is in `ALLOWED_LICENCES` (CC0, public domain, CC BY and CC BY-SA 2.0 to 4.0) with author, licence link and source link, every record has alt text in both languages, a focal point and a placeholder, and no airport is shown with another airport's photograph. Pages ask by id (`heroForAirport('pen')`, the use lists), never by file, and every lookup may be empty, so each slot has a treatment without a photograph.
3. *At request time*: `images` in `next.config.ts` sets `formats: ['image/avif', 'image/webp']` (redesign 1b: the phone hero fell from 55.2 KB, WebP at quality 75, to 15.5 KB, AVIF at quality 65), the widths (`deviceSizes` 640 to 3840, `imageSizes` 32 to 384) and the only qualities allowed, 50, 55, 60, 65 and 75, all from `src/components/ui/image-config.ts`. Heroes ask for 65 and 55 for the renditions a phone picks (828 px wide and narrower), cards and the place band 60 (the band 50 on a phone), the credits thumbnails 75. No `remotePatterns` are configured, so the optimizer serves only files from this origin. Round ten: 1,193 distinct image URLs in the server HTML, every one 200 and `image/avif` in Chromium (VER R10-6; round nine 669, N2.4).

**Caching notes.**

- *`next start`*: the optimizer encodes a rendition on its first request and keeps it in `.next/cache/images` on the server's disk. AVIF encoding is slow (a first encode took 0.3 s at 750 px and 2.7 s at 3,840 px on the test machine, redesign 1b), so the first visitor to each size waits; round nine warmed the optimizer at three sizes before its Lighthouse runs (VER N2.5), so the lab figures assume a warm cache. Renditions are served with a lifetime of at least `images.minimumCacheTTL`, left at Next.js 16's default of 4 hours (`node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md`).
- *Replacing a photograph*: source files are not content-hashed and the optimizer has no invalidation, so a file replaced at the same path can be served from the optimizer's cache for that lifetime, from a CDN for its own and from a visitor's service worker until trimmed (section 2.4). Give a replacement a new file name (the id stays, so no page changes), or clear `.next/cache/images` and purge the CDN.
- *Bounded work*: 46 local files, the configured widths and qualities and two formats make a fixed set of renditions; a client cannot ask for other sizes, but each first request costs CPU. With several instances each keeps its own disk cache. Production should put the renditions behind a CDN keyed on the full query and the `Accept` header, or use the host's image service [proposed].
- *On the private Vercel preview* (section 6.9) `/_next/image` is answered by Vercel's own image optimisation, with the platform's caching and usage limits, not by `next start` [prior; not measured here].
- *Content Security Policy*: renditions are same-origin and the placeholders are `data:` URLs inside a CSS background, both within `img-src 'self' data: blob:` (`security.md`, section 3).

**Credits.** `/[lang]/credits` (`src/app/[lang]/credits/page.tsx`, copy in `src/lib/i18n/features/credits.ts`) is a static page built from `src/content/images.ts`: every photograph by group with a thumbnail, its author, its licence linked to the deed, a link to the original on Wikimedia Commons and what was changed, under a note that these are not Malaysia Airports' photographs. Heroes and bands also carry a short credit line on the image (`toMediaImage(entry, lang, { credit: true })`). Round ten: 46 of 46 complete in both languages, with the logo's and the map data's own entries (VER R10-6; round nine 30 of 30). Replacing the set with MAHB's own photography changes the records and `ALLOWED_LICENCES`, not the pages (`docs/design/photography.md`, "Replacing with Malaysia Airports photography").

**Text over photographs.** Text over a photograph sits on a scrim or a glass panel inside an `.on-media` scope, with framing and scrim strength set per photograph. The evidence is a pixel check of 48 pages in four themes at two widths (4,480 text runs, none under 4.5:1, lowest 4.85:1; VER N2.3); round ten repeated it with the new heroes and mid-animation frames (10,322 runs, none under 4.5:1, lowest 5.23:1; VER R10-5). Its script, like the axe sweep and the layout-shift probes of rounds seven to nine, was kept in the session's scratch folder, not in `scripts/qa/`, so it cannot yet be repeated from the repository (section 10, row 14).

**What it cost and what is open** [measured, VER N6; judgement, R4 section 3.2]: lab LCP on the photo-led first screens and interaction latency (section 2.3); a layout shift on the KLIA overview after hydration at 1024 to 1440 px (the "MYT (UTC+8)" label and a section tab that wraps; up to 0.097 at 1024 px when the visitor is outside Malaysia's time zone); and photography that MAHB must replace or approve (section 10, row 28).


### 2.6 Round ten: logo, map, motion and a page at every URL

[code and measured, 5 December 2026; build logs `docs/qa/fixes/round10-brand-map.md`, `round10-motion.md` (with polish passes 0 to 3) and `round10-pages.md`; checks in `docs/qa/verification.md`, round ten ("R10-…"); design in `docs/design/design-system.md` (version 2.1), sections 7, 8.1, 10.4, 16 and 17]

Round ten answered four client requests and kept the architecture: content, providers, APIs, rendering rules and the service worker are as in sections 2.2 to 2.5.

**The logo** (request 3). `MahbLogo` (`src/components/art/mahb-logo.tsx`) writes a plain `<img>` of one of four SVG files in `src/components/art/mahb/` (full logo and symbol, each in colour and reversed; since round eleven only the two colour files remain, section 2.7). They are vector traces of the PNG on malaysiaairports.com.my, made offline with potrace and svgo; neither tool was added to `package.json`. As static imports they are served content-hashed with an immutable cache; the `<img>` carries the artwork's width and height, so it causes no layout shift; the header's copy is not lazy, so React preloads it (5.2 KB gzip). The favicon, the app icons and the Open Graph image are regenerated by `src/components/platform/assets/render-brand-assets.mjs` (headless Chromium) and committed. The old mark, the wordmark and the preloaded 2 KB font subset behind it were removed. The logo is Malaysia Airports Holdings Berhad's trademark, used at the client's request in this private concept presentation; the "not official" banner, the footer's trademark line and the logo's entry on `/[lang]/credits` stay on (README, "Known limitations"; design system section 10.4).

**The map: generation and data source** (request 1).

- *Data*: Natural Earth 1:10m Admin 0 countries from the `world-atlas` 2.0.2 package, and Natural Earth 1:10m minor islands from natural-earth-vector v5.1.2, which the script downloads once into `node_modules/.cache/network-map/`. Both are public domain and credited on `/[lang]/credits` and in the map's caption.
- *Generation*: `node scripts/art/build-network-map.mjs` projects the land (plate carrée, 46 units per degree, the markers' own scale), simplifies it on the shared topology (Visvalingam; neighbouring countries 15 times coarser; small islands dropped unless an airport stands on one), clips each panel and writes `src/components/airport/network-map-coast.svg` (16.7 KB, 6.4 KB gzip). The output is committed and the build does not run the script, so building needs neither network access nor the map tools, which are development dependencies only (section 2.1).
- *Rendering*: `NetworkMapBackdrop` (server only) draws `<use href="/_next/static/media/network-map-coast.<hash>.svg#borneo-malaysia">` and its siblings, the icon sprite's pattern. The coastlines are therefore in neither the HTML nor the JavaScript; inlining them had cost the directory 13.5 KB gzip of HTML. The markers, codes and hub lines stay in `network-map.tsx`, sized in drawing units and styled by the page's tokens. On the airports directory the map renders inside the directory's client component and hydrates with its 39 cards (section 2.3, TBT).

**Motion** (request 2). CSS in `src/app/globals.css`: duration, easing and distance tokens in `@theme`, then the keyframes and one motion block. Scroll-triggered reveals use no script: `reveal-group` and `reveal-scope` carry a view-timeline trigger inside `@supports (animation-timeline: view())`, which flips an inherited custom property, `--reveal-play`; the animations below it hold their first frame through a container style query until it flips. Two rules follow for anyone adding a reveal: a revealed block must not sit inside `overflow: hidden`, which makes a scroll container and steals its view timeline (use `overflow-clip`), and `animation-play-state: var(--reveal-play)` does not work, because a value set by an animation is ignored in animation properties. Every rule sits behind `prefers-reduced-motion: no-preference` and the site's own `data-motion` setting, and both reduced-motion paths set the duration tokens to 0 ms. Only compositor properties move, text never changes opacity and the `h1` is never animated, so the static-shell rules hold. Script appears in two client components that already re-order or re-mount their content: the transport planner's sort glide (FLIP with the Web Animations API in a `useLayoutEffect`, +504 B gzip to its route) and the flight board's `useArrivedRows`, which marks a row `data-arrived` so it does not flip twice. No motion library was added; view transitions were tried and dropped. Firefox (no view timelines yet), either reduced-motion setting and print show the final state. Measured: complete in every state on 180 loads, no opacity animation on text, the `h1` never animated (VER R10-10).

**Routes and the coming-soon notion** (request 4). Section 2.2 describes the routes. The redirects:

- `/[lang]/airports/not-published?airport=…&section=…`, the retired notice, answers 308 from the proxy (`notPublishedRedirectPath` in `src/components/shell/sections.ts`; one more matcher entry, `'/(en|ms)/airports/not-published'`): to the section's real URL, to the airport for an unknown section, to the directory for an unknown airport.
- Typed addresses answer 307 from `src/lib/seo/shortcut-redirects.ts`, listed after the legacy redirects in `next.config.ts` (`[...legacyRedirects(), ...shortcutRedirects()]`): 35 network shortcuts (`/en/contact`, `/en/faq`, `/en/klia`, `/ms/parkir` and the others) and 9 airport shortcuts, the same nine words under any airport code (`/en/kul/arrivals`, `/ms/pen/car-park` and the others).
- Upper-case airport codes (`/en/KUL`) answered 404 in round ten. Next.js matches redirect sources without regard to case, so round eleven added a case-sensitive check in the proxy whose matcher does not run it on any lower-case airport page (section 2.7).

Measured [VER R10-6]: 702 of 702 airport and section URLs answer 200, 538 of them coming-soon pages, each with one `h1` and none in a hidden `$RC` segment; 292 of 292 sitemap pages self-canonical with `en` and `ms` alternates; 0 broken links in the static crawl (1,028 pages, 3,482 links) and the rendered crawl (301 pages, 1,791 links). The cost is static output: 907 HTML files and 224.2 MB (72.6 MB before the round), because each coming-soon page carries the shared shell and airport layout (about 260 KB raw, 48 KB gzip). It does not reach visitors, but it lengthens builds and uploads; trimming the shell would help every page.

**A build-time constant.** Since polish 1, `next.config.ts` sets `MA_BUILD_TIME` from the build's own clock (`buildTime = new Date().toISOString()`). `liveAtBuild` in `src/components/airport/notice-views.server.ts` uses it to leave out of the home's HTML any notice that had ended before the build, without reading the clock in render. It is not an operator variable and needs no configuration.

### 2.7 Round eleven: floor plans, moving heroes, leadership, the full-colour logo and the open points

[code and measured, 5 and 6 December 2026; build log `docs/qa/fixes/round11.md` (sections "Map and network pages", "Page defects", "Floor plans: data", "Hero motion", "Corporate pages", "Full-colour logo", "Floor plans: interface", "Speed" and "Polish 0"); checks in `docs/qa/verification.md`, round eleven ("R11-…"); design in `docs/design/design-system.md` (version 2.2), sections 7.8, 10.4, 16 to 19, and `docs/design/photography.md`]

Round eleven fixed round ten's open points and answered three further client requests and one added request. It kept the architecture: content stays typed modules validated at test time, every page stays prerendered, and the only new client code is small (the hero's Pause button, the plan's interaction, the biography sheet). The build prerenders 928 pages (925 in round ten) and the sitemap lists 306 URLs (292) [measured, R11-3, R11-6].

**Floor plans: the data model** (`src/content/types.ts`, `src/content/values.ts`, `src/content/floorplans/`). The client asked for "a detailed map of the floorplan showing all the shops, amenities, info etc.". The existing `MapModel` (levels, zones, points, a walk graph in a 1000 x 600 space, `schematic: true`) gained optional fields only, so earlier data and routes are unchanged:

- `MapPoi`: `brand` (a trading name, the same in every language), `category` (the published category, in both languages), `side` (`landside` or `airside`, as published), `location` (the most precise location published, in words), `lots` (published lot codes, unchanged, such as `MTB-5-L22`), `hours`, `note`, `asOf`, `precision` (`exact`, `landmark` or `zone`, `MAP_PRECISIONS`) and `landmark` (the landmark a source names). New point kind `car-rental`.
- `MapLevel` and `MapZone`: `published` (the names exactly as the source prints them) and `sources`.
- `MapModel`: `basis` (the "Schematic, not to scale, drawn by this prototype from …" line, `FLOOR_PLAN_BASIS`, required once any point has a precision) and `unplaced` (`MapListing[]`: published places too vague to draw on one level and area, each with its location as published and its sources; listed, never drawn).
- Validation (`floorPlanIssues` inside `mapIssues`, `mapModelIssues` for unregistered plans, `insideMapShape`): unique level, zone, point and listing ids; a point with a precision is not `demo`, has sources and its published location, names a zone on its own level and lies inside that zone's rectangle or polygon; a `landmark` point names its landmark; published details only on published points; every generic label in both languages (brand names exempt); listings on known levels; every source id resolves. Unit tests (`floor-plans.test.ts`, 18 tests) make each rule fail on purpose.
- Placement is a rule, not a survey (`src/content/floorplans/layout.ts`): an evenly spaced grid centred in the published area, clear of its walls, with "next to" places beside their named neighbour. The 286 KLIA points were laid once by a script kept outside the repository; rerunning it moves nothing.
- **What is registered** (`maps` in the airport files): KLIA Terminal 1 (`floorplans/kul-t1.ts`, merged into `kul-t1-schematic`: 198 points, 160 of them published places, 13 listings), KLIA Terminal 2 (`floorplans/kul-t2.ts`, 135 points, 133 published, 21 listings) and Penang (10 published, 20 listings). Langkawi, Kota Kinabalu and Kuching are validated candidates in `floorplans/candidates.ts` (`FLOOR_PLAN_CANDIDATES`), not registered: registering one turns on its map section and changes the section pages (`section-agreement.test.ts`).

**Floor plans: sources** (`src/content/floorplans/sources.ts`, 22 source records, kind `official`, publisher Malaysia Airports Holdings Berhad, retrieved 2026-12-05, `undated` because no page states a date). The KLIA Shop, Dine & Services listings for Terminal 1 and klia2 give each outlet's name, category, area (Public or Passenger), level, lot and hours: the listing each page loads for every visitor, read in a normal browser by clicking "Load More" (161 Terminal 1 records; 125 of the 126 klia2 announces); the Facilities pages of KLIA's two terminals and the four other airports give level and area, sometimes a landmark; the Lost & Found, Public transport and Rental services pages give counter locations where published. No floor-plan drawing, CAD file or PDF is published; MAHB's "map" page is a Google map of its airports. Twelve outlets MAHB lists twice at one lot were merged by hand; one outlet listed under Terminal 1 whose lot is at klia2 is drawn at klia2 with a note. Verification compared ten places with MAHB's listing, loaded again in Chromium: 10 of 10 match on name, lot, level or area, side and hours [measured, R11-11]. Nothing fetched from MAHB is stored in the repository except the facts in the content files.

**Floor plans: per-terminal loading.** The map page (`src/app/[lang]/[airport]/map/page.tsx`, `○`) carries its first terminal's plan in its HTML; another terminal's plan is a prerendered JSON route handler, `/[lang]/[airport]/map/plan/[terminal]` (`route.ts`, `generateStaticParams` over every registered map, so `/en/kul/map/plan/T2` is a static file of about 118 KB, 200, answering a JSON 404 for anything else). `MapExplorer` fetches it once when `?t=T2` or the terminal switcher asks, shows "Loading the KLIA Terminal 2 plan" over the drawing and offers "Try again" on failure. So `/en/kul/map` carries Terminal 1 only: 688 KB raw, **86.4 KB gzip** (round ten's schematic map 57.7 KB) [measured, R11-11]. The plan is drawn by `MapCanvas` (a client component: SVG, pan and zoom by pointer, touch and keyboard, decluttering and label placement in the pure `map-logic.ts`); the service worker does not store the plan JSON (it is neither a page nor a hashed asset), so an offline visitor sees the terminal whose page was saved. Search indexes the published places, one document per brand or facility per terminal (237 per language), linked to the first place on the plan, and retires a "not published" gap where a registered plan draws that kind (`GAP_KINDS`, `plannedKinds()` in `src/lib/search/documents.ts`): the index grew from 470 to 940 documents, 37.3 KB gzip [measured, R11-6; Polish 0 log].

**The moving heroes: the loader and its budget** (`src/content/videos.ts`, `src/components/ui/hero-motion*.ts(x)`, `public/video/`). `HERO_MOTION` maps fourteen key pages (the home, five airport overviews, KLIA transport and the seven network pages) to a clip id or `'drift'`; every large `PageHero` with a photograph (the corporate home, the guides hub) drifts as well. The server components (`HeroDrift`, `HeroClip`, `HeroMotionControl`) write the drifting layer, a `<video>` with no source (`preload="none"`, `muted`, `loop`, `aria-hidden`, its four files in `data-files`) and the Pause button into the static HTML; the poster is the hero's preloaded `Photo`, so the LCP path is unchanged. One client component, `HeroMotionToggle`, does the rest: after the window's `load`, and only while the hero is in view (an `IntersectionObserver`), the tab is visible and the visitor has not paused, it picks one file (`pickVideoSource`: the phone rendition below 768 px, VP9 WebM where the browser plays it, else H.264 MP4), sets it as the source and plays it; it never attaches a file under reduced motion (the system or the site's Display setting), Save-Data, a 2G-class connection or a phone on 3G (`videoBlocked`). The rules are pure functions in `hero-motion-rules.ts` with unit tests; the Pause choice is kept for the session (`hero-motion-store.ts`, `sessionStorage`); the status line that confirms it is portalled to the end of `<body>` after hydration, so `<main>` keeps one status region. Budgets, enforced by `videos.test.ts`: each desktop file at most 2.5 MB, each phone file under 1 MB, no audio stream, every credit complete with an accepted licence, and `public/video` at most 15 MB; at the end of the round it holds 15 files, 9,043,205 bytes [measured, R11-3]. The files are served from `public/` like the photographs' sources, with no content hash, so a replaced clip needs a new file name; the service worker does not store them; the Content Security Policy's `media-src 'self'` already allowed same-origin media, so no header changed (`security.md`). Cost: the button is about 0.9 KB gzip of first-load JavaScript on every route that renders `PageHero` or `HeroMedia`, moving or not.

**Hero loading and LCP** [measured, R11-7]. The poster or photograph is the LCP element on all seven photo-led pages and paints at first paint; Lighthouse's simulated LCP is 3.06 to 3.62 s on them (round ten built on the same machine: 2.80 to 3.77 s), so the client's 2.5 s target is not met in this method. The speed log traced the floor of about 3.0 s to the simulation charging the route's head scripts to an image paint: Next.js writes the route's 13 to 15 chunks as `async` scripts in the head, and a variant of the home with only React and the Next.js runtime still measured 3.04 s, against 2.13 s with no script at all (`round11.md`, "Speed"). Real-device filmstrips are the next measurement before any further change.

**The directory hydrates instead of re-rendering** (`src/components/airport/airport-directory.tsx`). The whole directory had sat inside the Suspense boundary that `useSearchParams()` (for `?then=`) needs, so the browser rendered all 39 cards and the map again after load and swapped them in. Now only `ThenParam`, a leaf that draws nothing, reads the parameter in its own boundary (the next16-notes rule "Suspense at the smallest leaf"); the directory hydrates its static HTML, and a `?then=` visit redraws it with its banner (a `key`). The lead card's photograph is preloaded with high priority. TBT 465 → **108 ms** and LCP 3.77 → 3.10 s against round ten built on the same machine; CLS at most 0.0045 [measured, R11-7, R11-9]. The same pattern remains on KLIA transport and parking, whose planners read their query through `useSearchParams`.

**Section availability agrees everywhere** (`sectionsForContent` in `src/components/shell/sections.ts`). One rule now decides which sections an airport has, for the section bar, the airport bar's list, the overview cards, the client shell, search, the sitemap and the coming-soon pages' "Ready now". Transit is a section at every airport with a content file (KLIA, Penang, Kota Kinabalu, Langkawi, Kuching, Subang), so the five transit pages outside KLIA are now indexable (subject to the prototype-wide `noindex`) and in the sitemap; the "At the airport" menu no longer falls back to transit. `section-agreement.test.ts` checks all 39 airports; verification found "Ready now" equal to the content pages on every airport in both languages [measured, R11-6].

**Redirects for upper-case codes** (`src/proxy.ts`). An airport code with a capital letter answers 308 to the lower-case URL with the rest of the path and the query (`/en/KUL/parking?t=T1` → `/en/kul/parking?t=T1`), for known airports only; unknown codes stay 404. The matcher entry `'/(en|ms)/([A-Z][A-Za-z]{2}|[a-z][A-Z][A-Za-z]|[a-z]{2}[A-Z])/:path*'` matches only three letters with at least one capital, so the lower-case static pages never run the proxy. Verified: 6 of 6 redirects, path and query kept [R11-6].

**Leadership: the content model and its sources** (`src/content/leadership.ts`). A zod schema per person (`LeaderSchema`: an id that is also the page anchor, the group (`board` or `management`), the name as published, the title and two to four biography paragraphs in both languages, an optional appointment date, committee roles, an optional portrait with its file and its published image address, sources and the retrieval date) and the seven Board committees. `BOARD` (11) and `MANAGEMENT` (18) are in the published order; `LEADERS` joins them (the Managing Director appears in both). The facts were read first hand on 5 December 2026 from the Board of Directors and Management Team pages of `corporate.malaysiaairports.com.my`, from the data each page ships (both pages are Next.js applications), with a generic client name and paced requests; the sources `corp-mahb-board` and `corp-mahb-management-team` record the pages and the date (`LEADERSHIP_RETRIEVED`). The page `/[lang]/corporate/leadership` is static (`○`); the only client code is the biography sheet (`BioToggle`, a modal `<dialog>`). The 28 portraits are AVIF files in `public/images/corporate/` (158,171 bytes), shown as plain `<img>` without the optimizer, outside the photographs' 14 MiB budget and with their own list and budget in `leadership.test.ts`. Verification fetched both pages again: 29 of 29 names and titles match [measured, R11-11]. The leadership facts and portraits are Malaysia Airports' own published material, used as the client's material in this private prototype, credited and dated; the list is a snapshot, and each group says the official page is the record.

**The full-colour logo** (`src/components/art/mahb-logo.tsx`, `site-header.tsx`). The two reversed SVG files were deleted; `MahbLogo` has no `tone` any more and gains a white `plate` and the header's white tab (`MAHB_LOGO_TAB`), on a new token `--color-logo-plate: #ffffff`. The header bar is white in the light theme and midnight in the dark theme, no longer an `on-media` scope. The Open Graph image was regenerated by `render-brand-assets.mjs`; the icons were already the colour symbol. No client code was added [code; R11-11].

**What it cost** [measured, R11-3, R11-8]: first-load JavaScript +2.1 KB on the home (199.5 KB), +6.8 KB on the map route (206.7 KB, the plan's interaction), +0.8 KB on the directory (181.6 KB), 0.9 to 1.1 KB on every route with a hero component; none over 250 KB; 21 of 48 routes at 170 KB or less (round ten 22 of 47). First-load CSS 37.1 → 39.4 KB gzip. Static HTML 910 files, 228.9 MB (224.2). Media outside the photographs: `public/video` 9.0 MB, `public/images/corporate` 0.16 MB. Unit tests 54 files, 748 tests; Playwright 946 tests, 872 passed, 73 skipped by design, 1 intermittent failure (R11-4).

---

## 3. Code organisation, testing and delivery

### 3.1 Layers

| Layer | Folder [code] | What it holds | May be imported by client components? |
|---|---|---|---|
| Content | `src/content/` | `types.ts` (every schema and type, `validateContent`), `airports.ts` (39-airport registry), `airports/<code>.ts` (six per-airport files), `guides.ts`, `faqs.ts`, `notices.ts`, `corporate.ts`, `sources.ts`, `images.ts` (the photo library and its credits, since the redesign), since round eleven `leadership.ts` (the Board, the management team and the committees), `videos.ts` (the hero clips and `HERO_MOTION`) and `floorplans/` (the KLIA plans, the candidates, their sources and the layout rule), `index.ts` (entry point) | Only `@/content/types` and `@/content/airports`. `@/content` pulls in every airport and is for the server |
| Domain logic | `src/lib/flights`, `journey`, `map`, `search`, `i18n`, and `time.ts`, `format.ts`, `parking.ts`, `transport.ts`, `locale.ts`, `storage.ts`, `stores.ts`, `preferences.ts`, `retrying-import.ts` (round five), `hooks/` | Pure functions that take `now` explicitly; client stores over `localStorage` with versioned `ma:` keys | Yes, except `@/lib/i18n` (server translator) and `@/lib/search` (document builder) |
| Providers | `src/lib/providers/` | Interfaces, demo implementations, the official-flight stub, the flight feed (`feed-server.ts` and `resilient.ts` on the server; `use-flight-feed.ts` and `snapshot.ts` in the browser), pure handlers for the API routes | `use-flight-feed`, `snapshot`, the operations and parking demos and the types. `feed-server.ts` and the demo flight generator are for the server; since round five the generator is in no client chunk (VER G2.5) |
| Concierge | `src/lib/concierge/` | Understanding, retrieval, answer engine, request schema, rate limiter, fact guard; `flights.ts` (which boards a question needs, and lookups over `SnapshotFlightProvider`, round five); `*.server.ts` for the knowledge builder, AI wording and the in-process flight feed (`flights.server.ts`) | Engine and `flights.ts` yes; `*.server.ts` no |
| SEO and platform | `src/lib/seo/`, `src/components/platform/` | Headers, redirects (since round ten also `shortcut-redirects.ts`, the typed-address shortcuts), sitemap registry, JSON-LD, the inherited canonical (`INHERITED_ALTERNATES`, round five); service worker, offline UI and the platform runtime, loaded as its own script since round five; `src/components/platform/assets/render-brand-assets.mjs`, which renders the icons and the Open Graph image (round ten) | Platform UI yes |
| Design system | `src/app/globals.css`, `src/components/ui/`, `common/`, `art/`, `src/fonts/`, `scripts/design-tokens.mjs`, `/[lang]/design-system` | Tokens in eight themes and scopes (design system 2.0); primitives (since round five the icon sprite, generated by `src/components/ui/icon-data.generate.mjs`, and a tooltip without Radix; since the redesign `Photo`, `HeroMedia`, `MediaCard`, `GlassPanel`, `StatusPill` and `image-config.ts`, section 2.5); domain-aware shared components (`ProvenanceTag`, `DemoDataBanner`, `Freshness`, `NotPublished`, `FlightStatusChip`); since round ten the motion system in `globals.css`, the logo files (`art/mahb/`) and `MahbLogo` (design system 2.1); since round eleven the hero motion components (`ui/hero-motion*.ts(x)`) and the logo's plate token (design system 2.2) | Yes |
| Shell | `src/app/[lang]/layout.tsx`, `src/components/shell/`, `src/proxy.ts` | Header, footer, navigation, airport switcher, overlays, preferences | Yes |
| Features | `src/components/<feature>/`, routes under `src/app/[lang]/` | Flights, map and facilities, transport and parking, commerce, guides and help, concierge, corporate, home and airports; since round ten `src/components/coming-soon/` (the coming-soon pages, the network pages and their content model, `coming-soon-model.ts`) and the network map's coastline file and server-only backdrop in `src/components/airport/`; since round eleven the floor-plan interface in `src/components/map/` with its JSON route `src/app/[lang]/[airport]/map/plan/[terminal]/route.ts`, and the leadership cards in `src/components/corporate/` | Feature components yes; `*.server.ts` view builders, `coming-soon-model.ts` and `network-map-backdrop.tsx` (which imports `server-only`) no |
| Offline art scripts | `scripts/art/` (round ten) | `build-network-map.mjs`: the map's coastlines from Natural Earth (section 2.6); run by hand, its output committed | n/a (never imported by the app) |
| Integration contract | `src/app/api/*`, `src/app/[lang]/search/index.json`, `src/app/[lang]/concierge/knowledge.json` | Route handlers | n/a |

Dependency direction: routes → feature components → common and ui → lib → content types. Client components receive content as props. These rules are **conventions**: the `server-only` package is not installed and no lint rule enforces import boundaries [code]. One inversion exists: `src/lib/search/documents.ts` imports `CORPORATE_SECTIONS` from `src/components/corporate` (integration hand-off, item 10).

`server-only` is installed and imported by `rephrase.server.ts` and `knowledge.server.ts` [code, 21 November 2026]. Production additions [proposed]: enforce boundaries with `no-restricted-imports` rules in `eslint.config.mjs`; move `CORPORATE_SECTIONS` into `src/content`.

### 3.2 Ownership boundaries

The build specification (section 4 and 5) assigns every route and shared module to one owner, and only that owner edits it; others ask, or add a clearly named file in their own feature folder. In the prototype the owners were teams of the build; in production they map to product teams or vendor squads.

| Owner in the prototype | Owns | Production owner [proposed] |
|---|---|---|
| domain | `src/content/types.ts`, registry, `src/lib/**` except concierge, `/api/flights`, `/api/health` | Platform core team (content model, providers, BFF contract) |
| content authors | `src/content/airports/<code>.ts`, guides, FAQs, notices | Editorial team in the CMS (section 4.6) |
| design-system | Tokens, `ui/`, `common/`, `art/`, fonts | Design system team |
| foundation-ui (shell) | Layout, shell, home, airports, notices, search | Platform core team |
| flights, map, transport, commerce, guides, concierge, corporate-network | Their routes and `src/components/<feature>/` | One product team per journey area |
| platform | `next.config.ts`, headers, redirects, service worker, sitemap, `security.md` | Platform and security engineering |
| integration | Release checks, cross-team fixes | Release management and QA |

Recommended [proposed]: a `CODEOWNERS` file that encodes this table, so pull requests are routed to the right reviewers automatically.

### 3.3 Testing pyramid

| Level | Tooling [code] | What it covers | Current result |
|---|---|---|---|
| Unit | Vitest in a Node environment, `src/**/*.test.ts` next to the code | Pure logic: providers and status rules, flight search and ids, flight identity, journey timeline, parking calculator, transport ranking, map routing, search, i18n parity and the dictionary scopes, storage, time and formatting, headers, redirects, canonicals, service-worker rules, concierge engine, server and flight sources, the icon sprite, retrying imports, commerce and corporate view logic, the metric store's adapters, the photo library and `Photo`'s URLs | **54 files, 748 tests passing**, 0 skipped [measured, VER R11-3, 6 Dec, round eleven; new: the floor-plan rules, the leadership content, the clips and their budget, the hero loading rules, the section agreement over all 39 airports] (round ten 49 files, 662; round nine 44 files, 626; round five 41 files, 581; round four 36 files, 554; 18 Nov: 29 files, 363) |
| Content | `validateAllContent()` inside `src/content/content.test.ts`; `src/components/corporate/corporate-content.test.ts`; since round eleven `floor-plans.test.ts`, `leadership.test.ts` and `videos.test.ts` | Every record against its schema; unique ids; every source id resolves; items point at real airports and terminals; map graphs connected; published rates present when claimed; corporate facts dated, sourced and bilingual; floor-plan points inside their published areas with a precision and sources; 11 directors and 18 managers with bilingual titles and biographies and only the listed portraits within their budget; every clip credited, silent and within its size budget | Passing; zero issues (270 sources) [measured] |
| End to end | Playwright, `e2e/*.spec.ts` (29 specs; round ten added `polish-round10` and `polish2-round10`, round eleven `floor-plan-round11`, `logo-round11`, `map-round11`, `motion-round11` and `pages-round11`), against `next build` + `next start` on port 3100 | One or more journeys per feature, headers, CSP violations, every sitemap URL answering 200, redirects, offline behaviour, the designed 404s, the round-four acceptance checks (`trust`, `ask-round4`, `layout-round4`), round five's (`speed-round5`, `flight-round5`, `polish-round5`), round six's (`access-round6`, `ask-round6`, `verify-round6`: among them every lazy part failing on the home and My journey with a saved flight) and the redesign's (`verify-round7`, `services-redesign2`, and layout-shift, phone-bar and title tests added by the closing fix) | 946: in the last full run 872 passed, 1 failed, 73 skipped by design (desktop and phone projects, 4 workers); the 1 is `access-round6` "Try again" on the home, which fails in 4 of 40 repeats with four workers and 0 of 20 with one (the saved flight arrives by the import's own retry before the test's click; a test-timing problem, R11-14 item 4); round ten's two intermittent tests now pass 40 of 40 each [measured, VER R11-4, 6 Dec, round eleven] (round ten 764: 716 passed, 1 failed, 47 skipped) (round nine 724: 693 passed, 0 failed, 31 skipped; round five 526: 512 passed, 14 skipped, also with the browser clock at night and in CI mode; 17 Nov: 176 of 178) |
| Accessibility | `@axe-core/playwright` with tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` (`e2e/support/axe.ts`) inside the journeys | Automated WCAG checks in the specs, on the desktop and phone projects; in rounds seven to nine also an axe sweep of every page type and a pixel check of text over photographs (scripts in the session scratch folder) | Zero violations in the suite; round eleven: 0 on 536 sweep loads (67 page types: the leadership page, a plan with a place open and the moving heroes among them) and text over photographs and moving heroes 0 under 4.5:1 on 2,046 settled runs and 6,864 run-frames, lowest 5.87:1, after one fix; 220 motion-state loads complete [measured, VER R11-4, R11-5, R11-10]; round ten: 0 on 464 sweep loads (58 page types, coming-soon and network pages included, two languages, two themes, 390 and 1440 px) and on 40 loads with every disclosure opened; text over photographs 0 under 4.5:1 in 10,322 runs, mid-animation frames included, lowest 5.23:1; under either reduced-motion setting, in print and without scroll-driven animations every page complete on 180 loads [measured, VER R10-1, R10-5, R10-10] (round nine: 312 loads, 4,480 runs, VER N2.2, N2.3) |
| Design tokens | `node scripts/design-tokens.mjs` | Contrast of every text and boundary pair in every theme and scope; exits 1 on failure | 147 pairs, eight themes and scopes, no failures (`docs/design/design-system.md`, section 2.4; 95 pairs in 6 themes before the redesign) |
| Links and measurement | `scripts/qa/` (README there): static and rendered crawls, search-index, canonical and `$RC` checks, first-load JavaScript, a Lighthouse harness, interaction latency, layout shift, type sizes, the round-four and round-five acceptance checks, the night-clock preload | Static and rendered internal links, fragments, search-index links; the numbers behind each verification round | Round eleven: 0 broken, 0 missing anchors (3,530 static links on 1,034 pages, 1,948 rendered links on 315 pages, 940 search documents); 702 of 702 airport and section URLs answer 200; canonical and hreflang in the head on 306 of 306 [measured, VER R11-6] (round ten: 3,482 and 1,791 links, 292 of 292, VER R10-6) (round nine 1,280 and 1,454 links, 278 of 278, VER N2.4); in the repository since round four, run by hand, not in CI |

Gaps [code]: React hooks are not unit-tested in a DOM (no jsdom); a WebKit project is defined but has never run, and there is no Firefox project; Lighthouse CI has run only locally, last in round five (VER F7, G7); no visual regression, although the redesign makes one more useful; no load test; the crawls are not in CI; the axe sweep, the pixel check of text over photographs and the layout-shift probes of rounds seven to nine are outside the repository. Since round six the failed-download test covers the home and My journey with a saved flight (`e2e/access-round6.spec.ts`).

### 3.4 What the tests do not replace

Automated accessibility checks find a minority of WCAG issues. Production needs a manual audit by specialists and testing with disabled passengers before launch (product strategy, section 7). Native review of the Malay copy is still outstanding; every hand-off lists it.

### 3.5 CI/CD design

*Verified against the code on 21 November 2026 (fix round, package E).*

**What exists** [code]: `.github/workflows/malaysia-airports-ci.yml` at the repository root runs on pull requests that touch `malaysia-airports/**` and by hand. Job `verify`: `npm ci`, `npm audit --omit=dev --audit-level=high` (gate), `next typegen`, `tsc`, ESLint, Vitest, `next build` with `APP_VERSION` set to the commit, Playwright on the desktop, phone and `webkit-phone` projects (`PLAYWRIGHT_WEBKIT=1`; the shared axe tags in `e2e/support/axe.ts`), and Lighthouse CI with the budgets in `lighthouserc.json` (mobile, median of 3: performance 95, TBT 200 ms, CLS 0.1, LCP 2.5 s; home JavaScript 250 KB; guidance pages 500 KB and 40 requests) on `/en`, `/ms`, the KLIA board, one current flight page, `/en/journey`, a guide and KLIA parking. Job `codeql` (javascript-typescript) and job `secrets` (gitleaks over the full history). `.github/dependabot.yml` covers the app's npm dependencies and the workflow actions. The rows below remain the full target pipeline; `content`, `tokens`, `links`, `preview` and `release` are not built yet.

Target GitHub Actions pipeline [proposed]:

| Job | Runs | Needs | Blocks merge? |
|---|---|---|---|
| `install` | `npm ci` with the npm cache keyed on `package-lock.json` | – | Yes |
| `typecheck` | `npx next typegen && npx tsc --noEmit` (the global `PageProps` helpers are generated into `.next/types`, so a clean checkout needs `typegen` first) | install | Yes |
| `lint` | `npx eslint .` | install | Yes |
| `unit` | `npx vitest run` (includes content validation) | install | Yes |
| `content` | Content validation report as a build artefact; expiry check (items whose `validTo` has passed or whose `asOf` is older than the review period); weekly source-link liveness check | install | Validation yes; liveness no (official hosts may block automated clients, as observed) |
| `tokens` | `node scripts/design-tokens.mjs --quiet` | install | Yes |
| `build` | `next build` with `APP_VERSION=${{ github.sha }}` and `NEXT_PUBLIC_SITE_URL` set; uploads `.next` as an artefact | typecheck, lint, unit | Yes |
| `e2e` | `next start` from the artefact; `npx playwright test` on desktop and phone projects; axe inside the specs; HTML report and traces on failure. Add a WebKit project | build | Yes |
| `lighthouse` | Lighthouse CI on about 12 URLs per language, mobile emulation, median of 3 runs. Budgets from the product strategy: LCP 2.5 s or less, CLS 0.1 or less, total blocking time 200 ms or less (lab stand-in for INP), home 1,000 KB or less and guidance pages 500 KB or less transferred, JavaScript 250 KB, fonts 150 KB, 40 requests or fewer | build | Yes, once the JavaScript budget is met (section 2.3); warn-only until then |
| `links` | Crawl from `/sitemap.xml` (status, fragments, no links through redirects), then the same after hydration; check the search index links | build | Yes |
| `security` | Dependency review on pull requests, `npm audit --omit=dev`, CodeQL, secret scanning | install | High and critical findings block |
| `preview` | Deploy every pull request to an access-protected preview: demo providers, `SITE_INDEXING` unset (so `X-Robots-Tag: noindex`), preview-only secrets, a unique `APP_VERSION`; post the URL on the pull request; run the smoke spec and Lighthouse against it | build | No |
| `release` | On merge to `main`: deploy to staging, run smoke and synthetic checks. Production deploy from a tagged release with a manual approval; post-deploy smoke; automatic rollback on failed smoke | all | n/a |

**Run so far** [measured, VER F7]: the workflow has never run on a GitHub runner. In round four its jobs were run locally as far as a container allows: install, both audits, route types, type check, lint, unit tests and the production build pass; end-to-end passes on the desktop and phone projects (428 passed, 0 failed, 0 flaky, 6 skipped); WebKit could not run (no WebKit browser installed); CodeQL and gitleaks could not run (GitHub-hosted action; no Docker, and no history access). The Lighthouse step was broken by its configuration (`aggregationMethod` beside `assertMatrix`) and is fixed; it now evaluates and fails on 14 assertions, as the budgets predict. On a runner the workflow would therefore fail at the budgets until the performance work in section 2.3 lands. **Round five** (VER G7): the same jobs run locally again pass as far as a container allows (581 unit tests; end-to-end in CI mode on desktop and phone 512 passed, 0 failed, 0 flaky, 14 skipped); WebKit, CodeQL and gitleaks still could not run; the Lighthouse step fails 10 assertions (round four 14): script bytes and TBT on `/en` and `/ms`, the baggage guide's bytes, parking's performance, TBT and bytes, and the flight page's performance and TBT. The board, parking's request count and the flight page's LCP no longer fail. **Rounds seven to nine** ran the same checks by hand (types, lint, unit tests, audits, build, the whole end-to-end suite and Lighthouse through `scripts/qa/lighthouse.mjs`) but neither the workflow nor its Lighthouse CI step; it has still never run on a runner (R4, pilot condition P1, not met). On today's lab figures (section 2.3) the budgets step would fail on LCP and TBT.

Rollback is a redeploy of the previous immutable build (RTO 15 minutes in `security.md`, section 8). Each deploy ships a new service worker version, so visitors see the update prompt once per release.

---

## 4. Content model and CMS

### 4.1 The typed model

`src/content/types.ts` is the single authority. Each type is a zod schema with the TypeScript type inferred from it; schemas are strict, so a misspelt field fails validation [code].

| Type | What it represents | Key fields and rules [code] |
|---|---|---|
| `LocalizedText` | Bilingual text | `{ en, ms? }`; `pick(text, lang)` falls back to English and the page then shows a translation notice |
| `Provenance` | Kind of guidance | `official` \| `estimated` \| `suggestion` \| `demo` |
| `Source` | A citable source | `id`, `title`, `publisher`, `url` (https or an internal path), `retrieved` (date checked), `asOf?` (date the source states), `kind` (`official`, `government`, `operator`, `news`, `aggregator`, `other`) |
| `Hours` | Opening hours | `24h`, `daily` (`open`, `close`) or `text`; only the first two can answer "open now" |
| `Money` | An amount | MYR only; `basis?` per person, per vehicle, metered or "from" |
| `Contact` | Official channel | `kind` (phone, email, web, chat, app), display value, `href`, sources |
| `Airport`, `Terminal`, `Level` | The 39-airport registry | IATA `code` and `slug`, `icao?`, names, region, `classification` (international, domestic, STOLport), `depth` (full, essential, listing), one timezone, approximate coordinates, terminals (`T1`, `T2`, `MAIN`) with levels, contacts; `verification` and `unverifiedFields` |
| `Facility` | Facilities and services, lounges and hotels included | 26 categories, terminal, `zone` (landside, airside, both, unknown), `level?`, `locationNote?`, `hours?`, `operator?`, `access?`, `accessible?` (only when a source says), `bookingUrl?`, `mapPoint?`, provenance, sources |
| `Outlet` | Shop, restaurant or commercial service | Trading name, `kind` (dine, shop, service), category, `cuisine?`, zone, `hours?`, `priceBand?` (1 to 4), `halal?` (certified, pork-free, non-halal), `mapPoint?`, sources. No provenance field and no offer or promotion field |
| `TransportOption`, `TransportDestination` | A way to or from the airport | `mode` (rail, bus, taxi, e-hailing, car rental, private car, shuttle, inter-terminal), operator, destinations with `fare?` and `durationMinutes?`, frequency, hours, boarding points per terminal, payment, step-free status, `bookingUrl?`, provenance. No validity dates: fare periods are parsed from destination names |
| `CarPark`, `RateBand` | A car park and its tariff | Type, bays and qualifier ("over 5,700"), walk, `rates` (bands: from and to minute, flat or per block, amount), `rateStatus` (`published` or `not-verified`), `dailyMax?`, `graceMinutes?`, features, EV and accessible bays, booking URL |
| `AirlineAtAirport` | An airline as a published fact | Code, name, terminal, check-in location, destinations (empty unless sourced), `basis` (airline, airport, third party) |
| `Guide`, `GuideSection`, `GuideStep` | "Plan your journey" guides | Audiences, sections, steps; **each step has its own provenance**, and `official` steps must carry sources |
| `GuideNote` | Airport-specific sourced note attached to a journey step | Topic (15 journey topics), `appliesTo` (terminal, airline, gate prefixes, scope, direction), provenance |
| `Faq`, `HelpTopic` | Help centre | Topic slug, question, answer, airports, provenance (`HelpTopic` is an interface in `faqs.ts`) |
| `Notice` | Travel advisory or operational notice | `airport?`, `terminal?`, `severity` (info, advisory, warning, critical), `validFrom?`, `validTo?`, provenance. The client works out upcoming, active or expired from `now` |
| `CorporatePage`, `ContentBlock`, `NewsItem` | Corporate pages and news | Light rich text: paragraph, heading, list, sourced fact |
| Corporate extensions | Facts, milestones, people, traffic figures, carbon accreditation, media items, links | TypeScript interfaces in `corporate.ts` without zod schemas; checked by `corporate-content.test.ts` |
| `MapModel` | Schematic terminal map; since round eleven a floor plan | `schematic: true` always; levels, zones, points of interest (each with provenance; non-demo points need sources), walk-graph nodes and edges in a 1000 x 600 space. Round eleven, all optional: published details on points (`brand`, `category`, `side`, `location`, `lots`, `hours`), `precision` (`exact`, `landmark`, `zone`) and `landmark`; published names and sources on levels and zones; `basis` (the drawing's basis line) and `unplaced` (`MapListing`: published places listed without a position). Section 2.7 |
| `Leader` (round eleven, `leadership.ts`) | A member of the Board or the management team | Group, name as published, title and two to four biography paragraphs in both languages, optional appointment date, committee roles, optional portrait (an AVIF file and the published image address), sources and retrieval date; the seven Board committees as an enum with bilingual names |
| `SiteVideo` (round eleven, `videos.ts`) | A hero clip | Two renditions (desktop and phone, each WebM and MP4), poster with its size and blur placeholder, loop length and kind, alt text in both languages, focal point, optional phone zoom, place, credit (author, licence and link, Commons source, the segment used, the changes); `HERO_MOTION` maps each key page to a clip or `'drift'`. TypeScript interfaces checked by `videos.test.ts`, not a zod schema |
| `AirportContentModule` | What a per-airport file exports | Facilities, outlets, transport, car parks, airlines, notices, maps, guide notes, own sources; built with `defineAirportContent` |

**Coverage today** [measured]: 39 airports in the registry (5 full, 17 essential, 17 listing), 12 of them fully verified and 27 with at least one unverified field (usually the ICAO code). Content files exist for 6 airports. KLIA has 22 facilities, 8 outlets, 9 transport options, 4 car parks (none with verified rates), 16 airline records, 2 notices, 19 guide notes and, since round eleven, two floor plans: Terminal 1 (7 levels, 198 points: 160 published places from MAHB's listings and facility pages, 21 sourced points kept from round ten, 17 illustrative; 13 places listed without a position) and Terminal 2 (5 levels, 135 points: 133 published, 2 illustrative; 21 listed). Penang has a floor plan (10 published places, 20 listed) and the only car park with published rates. Floor plans for Langkawi, Kota Kinabalu and Kuching are built and validated but not registered. The corporate section holds 11 directors and 18 managers with 28 portraits. Network-wide: 11 guides, 28 FAQs in 11 help topics, 6 notices (one of them the demonstration notice).

### 4.2 Provenance and the source registry

- **270 sources** are registered on 6 December 2026 [measured, a read-only count of `ALL_SOURCES`]: by kind 69 official, 15 government, 13 operator, 87 news, 50 aggregator, 36 other; 71 of them for the corporate section. Round eleven added the 22 floor-plan pages of Malaysia Airports' own site (all `official`, retrieved 5 December 2026) and re-read the Board and Management Team pages first hand. (251 when this section was first written: 96 core, 87 brought by airport files, 68 corporate.)
- A fact is published only if the research evidence is a search result of high or medium confidence; prior knowledge and low-confidence facts are withheld ([content provenance](../research/content-provenance.md)). Unknown values stay `undefined` and the interface says "Not published" with a link to the official channel.
- `official` means the airport operator, an airline about itself, a government body, or such a statement reported by the press. Facts supported only by guides, listings or directories are `estimated`, and the text names who reports them.
- Every page shows the sources it rests on with their retrieval date. The concierge cites the same ids.

### 4.3 Validation

`validateContent(bundle)` runs every schema and these cross-checks: unique ids per collection; every `sources` id resolves; every item names a registered airport and one of its terminals and levels; map points, nodes, zones and references resolve and each walk graph is connected; `official` guide steps have sources; car parks with `published` rates have bands. Since round eleven it also checks floor plans: a published point has a precision, sources and its published location, lies inside its published area, and names its landmark where the precision is `landmark`; generic labels are bilingual; listings sit on known levels; a plan with published points carries its basis line (`floorPlanIssues`; `mapModelIssues` checks unregistered candidate plans the same way). The leadership schema requires both languages for every title and paragraph and only listed portrait files. It runs in `npm run test`, so invalid content cannot pass the release gate [code].

### 4.4 Mapping to a headless CMS

[proposed]

| Model element | CMS representation |
|---|---|
| Each zod schema | One content type with the same field names; required and optional fields as in the schema; enums as fixed lists |
| `LocalizedText` | Field-level localisation with locales `en` and `ms`, English as fallback; per-locale review status (section 4.6) |
| `sources: string[]` | References to `Source` entries; at least one required on publish; `retrieved` and `asOf` as date fields |
| `provenance` | Required enum on every guidance-bearing type; editors cannot publish without choosing |
| Airport and terminal references | References to `Airport` entries; terminal and level as dependent choices |
| `Notice.validFrom` / `validTo` | Date-time fields in airport time. Rendering already respects them, so a notice can be published early and appear on time; scheduled publishing is still useful for embargoed text |
| `MapModel` | Not hand-edited in the CMS: imported from MAHB's spatial data (IMDF or CAD/GIS export), with descriptive text in the CMS. Until that data exists, the round-eleven plans show what the model needs per place: name, category, level, area, side, lot and hours from the tenant system, and a position that the import replaces, with `precision` becoming `exact` |
| `Leader` | One entry per person with portrait from the media library, approved by corporate communications; the published leadership pages become the CMS's output rather than a source read by hand |
| Operational values (flights, gates, queues, availability) | Never in the CMS: they come from providers |

Delivery [proposed]:

1. The web tier reads the CMS delivery API inside `"use cache"` functions tagged by type and airport (`notices`, `notices-kul`, `transport-kul`).
2. On publish, the CMS calls a signed webhook route that validates the payload, then calls `revalidateTag` for the affected tags and purges the CDN paths.
3. A **pre-publish validation** step runs the same `validateContent` rules against the entry plus its references (as a CMS extension or a webhook that can veto publication), so the CMS cannot publish what the build would reject.
4. The search index and the concierge knowledge pack, built per deploy today, become route handlers cached under the same tags and are rebuilt when content changes.
5. Draft preview uses Next.js draft mode on the staging host.
6. The current typed modules remain the seed import and the schema source; a one-off migration script loads them into the CMS.

MAHB's current passenger site already loads its content from CMS endpoints on `api.myairports.com.my` (highlights, news, banners, help page, page content by page name and others) [observed]. Which CMS that is, and whether its content and editors can be migrated, is a question for MAHB (section 9).

### 4.5 CMS options against MAHB's needs

Assessment from vendor documentation as generally known in 2026 [prior]; no product was trialled for this document. Features differ by plan and change often: confirm each cell in a request for proposal.

| Need | Contentful (SaaS) | Sanity (SaaS, hosted content store) | Strapi (open source; self-hosted or Strapi Cloud) | Payload (open source; runs inside a Next.js app, self-hosted) |
|---|---|---|---|---|
| Multi-airport structure | References and tags; one space, or a space per environment | Flexible schemas in code; references | Collection types and relations | Collections and relations defined in TypeScript |
| Bilingual workflow | Built-in field-level locales with fallback | Field- or document-level localisation through official plugins | Built-in internationalisation (per-locale entries) | Built-in field-level localisation with fallback |
| Scheduled notices | Scheduled publishing built in | Scheduled publishing and content releases | Releases with scheduling | Scheduled publishing through its jobs queue |
| Approvals | Workflow features on higher tiers | Built by customising the Studio, plus roles | Review workflows in the paid edition | Implemented in code (access control, status fields, hooks) |
| Audit trail | Version history; audit logs on enterprise tiers | Document history (retention by plan) | Audit logs in the paid edition | Document versions; an audit log needs hooks or a plugin |
| Staff SSO and roles | SSO and custom roles on enterprise tiers | SSO and custom roles on enterprise tiers | SSO in the paid edition; roles built in | Authentication and access control in code; SSO through custom strategies |
| Malaysian data residency | Vendor-hosted; published regions are outside Malaysia (confirm) | Vendor-hosted; no Malaysian region known (confirm) | Full control when self-hosted in a Malaysian region | Full control; it runs wherever the web tier runs |
| Typed model fit | Content types mirrored by hand or by script | Schemas in TypeScript; close fit | Schemas in JSON or code | Schemas in TypeScript; closest fit to the zod model |
| Operating burden | Lowest | Low | Medium to high when self-hosted (patching, backups, uptime) | Medium to high; ships with the web tier |
| Lock-in | Proprietary API and model | Proprietary store; query language GROQ | Open source; portable database | Open source; portable database |

What decides the choice [proposed]:

- **Residency.** Public guidance is not personal data, so where it is stored matters little under PDPA. Editor accounts, audit logs and any form submissions are personal data, and their storage abroad is a cross-border transfer. If MAHB's legal position, or a designation under the Cyber Security Act (section 7.6), requires these to stay in Malaysia, the self-hosted options lead. If not, the SaaS options lead on operating cost and editor experience.
- **Approvals and audit** are mandatory for notices that can redirect passengers. Price the tier that includes them, or the engineering to build them.
- **A two-week proof** with the real `Notice`, `TransportOption` and `Facility` types in both languages, the pre-publish validation hook and the revalidation webhook would settle the remaining questions.

### 4.6 Editorial workflow and roles

[proposed]

| Role | Can do | Typical holder |
|---|---|---|
| Contributor | Draft and edit in one language for assigned airports or domains | Airport content officers, tenant liaison |
| Translator | Edit the `ms` (or `en`) locale; mark a locale as reviewed | In-house or agency translators; native-speaker review for Malay |
| Domain owner | Approve facts in their domain (parking, transport, assistance, retail) and confirm sources and validity | Named owner per content domain (product strategy, section 9) |
| Publisher | Publish and schedule after approval | Digital team |
| Duty notices editor | Publish `warning` and `critical` notices at once, with a second person confirming within 30 minutes | Airport operations control centre, corporate communications |
| Administrator | Manage schema, roles and integrations | Platform team |

Workflow: draft → source and provenance check → domain approval → translation and review → publish (or schedule). Rules: no publish without sources and provenance; a fact with a review date that has passed raises a warning to its owner (the model needs a `reviewBy` field, which it lacks today); both locales reviewed for passenger-safety content; an emergency path for notices with retrospective review; every action in the audit log.

---

## 5. Data integration

### 5.1 Integration map

Privacy classes used below [proposed]: **Public** (no personal data); **Internal** (operational, not for publication); **Personal** (identifies a person: contact details, booking data, device push endpoints); **Sensitive personal** (PDPA "sensitive personal data", for example health information in an assistance request); **Payment** (cardholder or bank data, kept out of MAHB's systems by a hosted payment page).

| Integration | Prototype now [code] | Likely source and owner at MAHB [assumption] | Freshness target [proposed] | Authorisation needed | Failure mode and fallback [proposed] | Privacy |
|---|---|---|---|---|---|---|
| Flight information | `DemoFlightProvider` in the browser; `OfficialFlightProvider` stub; `/api/flights` (demo) | AODB and FIDS; airport operations / operations control centre with IT | Status, gate, belt on screen within 60 s of the AODB update (95th percentile) | Data-sharing agreement; service credentials to the integration platform; airline publication terms where they apply | Last good snapshot with its age; withhold gates and statuses when older than 15 min; point to the airline and airport screens | Public |
| Operational data and notices | `Notice` in content files; a demo queue-time provider whose estimates status lines show, labelled Demo | Operations control centre, corporate communications; asset systems for Aerotrain and shuttle; queue sensors or Immigration | Notices live within 2 min of publish; status and queues within 5 min | Publishing authority; access to status and queue data | Notices from the last published build; emergency banner path; queues hidden when stale | Public |
| Terminal and facility data | `Facility`, `MapModel` (schematic, KLIA T1 only) | Terminal operations, facilities management, GIS or CAD | Daily; closures through notices | Licence to use floor plans; export from spatial systems | Last published data; closures as notices | Public |
| Parking | `CarPark` content; `calculateParking`; demo occupancy; links to the official booking page | Car park operations: parking access and revenue control system, tariff tables, booking engine | Tariffs on change with validity dates; occupancy within 5 min | Agreement with the car park operation; booking API terms; payment set-up | Hide occupancy; keep tariffs with their date; booking shows "unavailable, pay on exit" | Public; bookings Personal and Payment |
| Retail and dining | `Outlet` content (8 at KLIA); no hours, prices or offers | Commercial (retail and F&B) leasing systems; tenants; duty-free operator | Daily; offers with validity dates | Tenant data agreements; brand use | Directory without hours or offers | Public |
| Ground transport | `TransportOption` content with dated fares; no live data | Express Rail Link (KLIA Ekspres and KLIA Transit), coach operators, taxi counters, e-hailing pick-up rules | Fares and timetables on change; disruptions within 5 min | Data agreements per operator; open timetable formats where published | Published timetable and fares with dates; operator links | Public; tickets Personal and Payment |
| Customer service | Sourced contacts, escalation ladder, links to the feedback site and care chat | Contact centre and CRM; lost property system | Case creation immediate; status on change | CRM API access; data processing terms | Show phone, email and chat links | Personal; assistance requests may be Sensitive personal |
| CMS | Typed modules in git | Digital team; editorial roles across MAHB | Publish to screen within 2 min | Licence; staff SSO | Last published content keeps being served | Public; editor data Personal |
| Notifications | Demo browser notifications while a page is open; no push server | New notification service; channels from vendors | Event to device within 60 s | Consent records; WhatsApp Business account; SMS sender; email domain | Queue and retry; drop events that are no longer true | Personal |
| Commerce and payments | None; links to official sites (parking, Fast Track, lounges) | Commercial and finance; partners; licensed payment gateway | Real time | Merchant accounts; partner agreements; PCI DSS responsibilities | No partial bookings; clear failure message; fall back to deep link | Personal and Payment |

### 5.2 Flight information (AODB and FIDS)

**Prototype** [code]. `FlightDataProvider` (`src/lib/providers/types.ts`) defines `meta()`, `listFlights(query)`, `getFlight(id, airport?)` and `search(query)`. `meta()` returns `mode` (`demo` or `live`), label, `generatedAt`, `refreshSeconds`, source and disclaimer, and the UI shows the label and disclaimer wherever flights appear. `DemoFlightProvider` builds a stable daily timetable for 21 airports from an illustrative route table and derives statuses from the current instant (about 14% of flights delayed and about 1% cancelled per day, seeded). Flight ids are `<airline><number>-<yyyymmdd>-<d|a>`, for example `mh2610-20261117-d`, so saved flights would survive a switch to live data.

*Updated 21 November 2026.* The client data hook this section once called for exists since the third fix round (E-03, B-09). The demo generator runs on the server behind `serverFlightFeed()` (`src/lib/providers/feed-server.ts`), a `ResilientFlightFeed` that caches each airport, local date and direction, times out and serves the last good answer with `stale: true` and its age. Two route handlers serve it: `/[lang]/[airport]/flights/feed` (one board) and `/[lang]/flights/feed` (several airports in one request, for the home search). In the browser, `useFlightFeed()` fetches boards every 30 seconds, keeps the last good answer, reports `loading`, `live`, `stale` or `error`, and returns a `SnapshotFlightProvider` whose synchronous lookups (`listFlightsSync`, `getFlightSync`) the components call on that snapshot. A live provider therefore replaces the demo inside `serverFlightFeed()`; the client code does not change.

*Updated 22 November 2026, after round five.* There is no longer an exception (B-09, VER G4). The concierge works out which boards a question can need (`flightBoardsFor()` in `src/lib/concierge/flights.ts`: for a flight number, today's departures and arrivals at the named or context airport and the six featured airports; for the saved flight, its own board) and looks flights up in the same `SnapshotFlightProvider`. On the device it fetches those boards from `/[lang]/flights/feed` with the existing `fetchFeedDays()`; `/api/concierge` serves them in process through `serveFlightFeed()` (`flights.server.ts`), with the feed's cache, timeout and last-known fallback. So the concierge, the board and the flight pages give the same flight, and the generator is in no client script. When the feed cannot be reached, the concierge says that flight information could not be loaded and to check with the airline, instead of claiming the flight was not found. The feed's contract did not change. The flight page renders the flight's timetable facts on the server from the id and fills status, times, desks, gate or belt in place when the feed answers (section 2.2); the board's server-rendered "Loading the board" block is the same block its empty night state fills. What remains for B-09 is the contract and chaos tests running in CI (VER G5, G8-3).

**What the audit observed about MAHB's public endpoint** [observed]:

- The official board loads its rows from `GET https://api.myairports.com.my/passenger-fids/api/flights/search-flights`. The homepage request was `search-flights?code=D&key=all&terminal=KLIA&live=true&limit=5`: parameters `code` (`D` or `A`), `key` (search key, `all`), `terminal` (`KLIA`), `live` and `limit`. The stub in `official-flights.ts` also lists `skip` and `take` for paging; the audit record does not show them.
- Without the official site's own request headers the endpoint answers 401, so **the response schema was not observed**. The fields the official board displays are known: scheduled time, origin or destination, airline, flight number, status, check-in row and counter, gate (departures), baggage belt and gate (arrivals), and a "Last Update" stamp. The homepage widget shows the columns From, Airline, Flight, Status, Time.
- `OfficialFlightRowAssumed` in the stub names these as `scheduledTime`, `estimatedTime`, `airline`, `flightNumber`, `origin`, `destination`, `status`, `checkInCounter`, `gate`, `belt`, `terminal`, `lastUpdate`. These names are our assumption, not MAHB's schema.

**Production** [proposed]. Take flight data at its source, the AODB (or the FIDS feed derived from it), through MAHB's integration platform under an agreement, not from the public website API. Prefer event messages (AIDX flight-leg notifications pushed to a broker) for low latency, with a periodic full snapshot to repair gaps; accept an ACRIS-style REST interface if that is what MAHB's AODB vendor offers.

**Data contract.** The prototype's `Flight` type is the target shape. The AIDX and ACRIS columns are indicative, for scoping [prior]; element names and code lists must be checked against the version MAHB's AODB vendor implements.

| `Flight` field [code] | On MAHB's board or endpoint [observed] | AIDX (indicative) | ACRIS concept (indicative) |
|---|---|---|---|
| `id` | No per-flight page evidenced | Derived from `LegIdentifier`: airline, flight number, departure and arrival airport, origin date | Flight leg identity |
| `airline.code`, `airline.name` | "Airline" column | `LegIdentifier/Airline` (IATA or ICAO code context) | Operating carrier |
| `number` | "Flight" column | `LegIdentifier/FlightNumber` | Flight number |
| `direction` | Request parameter `code=D\|A` | Arrival or departure perspective of the airport's resources | Arrival or departure movement |
| `terminal` | Request parameter `terminal`; separate boards per terminal | Terminal or resource allocation in `AirportResources` | Terminal |
| `origin`, `destination` | "From" column; origin or destination | `LegIdentifier/DepartureAirport`, `ArrivalAirport` | Departure and arrival airport |
| `scheduled` | Scheduled time ("Time") | `OperationTime` with qualifier `SCH` | Scheduled time |
| `estimated` | Expected time (arrivals) | `OperationTime` with qualifier `EST` | Estimated time |
| `actual` | Not evidenced | `OperationTime` with qualifier `ACT` | Actual time |
| `status`, `statusDetail` | "Status" | `OperationalStatus`, remark text | Flight status, public remark |
| `checkInRow`, `checkInCounters`, `checkInOpensAt`, `checkInClosesAt` | Check-in row or counter (departures) | Check-in counter allocation in `AirportResources` | Check-in desk allocation |
| `gate`, `boardingAt`, `gateClosesAt` | Boarding gate (departures), gate (arrivals) | Passenger gate in `AirportResources`; boarding times in `OperationTime` (code list to confirm) | Gate, boarding times |
| `belt` | Baggage belt (arrivals) | Baggage claim unit in `AirportResources` | Baggage reclaim belt |
| `codeshares` | Not evidenced | `CodeShareInfo` | Marketing flights |
| `aircraft`, `durationMinutes` | Not evidenced | `AircraftInfo`; flight duration | Aircraft type |
| `meta().generatedAt` | "Last Update" stamp | Message timestamp | Last updated |
| `isDemo` | – | Always `false` for live data | – |

Status text from the source maps to the 14 keys of `FLIGHT_STATUSES` through a lookup table, keeping the original remark in `statusDetail`.

**Freshness and latency** [proposed]: AODB event to BFF store within 10 s; BFF to CDN-cached JSON with a 15 s shared cache life; browser refresh every 30 s (as today). Target: change visible within 60 s at the 95th percentile. Every board keeps its "Updated hh:mm" line (`Freshness` component exists).

**Authorisation** [assumption]: a data-sharing agreement with MAHB covering scope (which airports, which fields), refresh rate, rate limits and display rules (product strategy, Q1); service-to-service credentials (OAuth 2.0 client credentials or mutual TLS) and network allow-listing between the BFF and the integration platform; confirmation of any airline restrictions on publishing codeshare or aircraft data.

**Failure modes and fallbacks** [proposed]: feed silent (detect by heartbeat and message age); out-of-order or duplicate messages (upsert by leg identity, keep the newest by source timestamp); day-boundary and timezone errors (all times stored with `+08:00` offsets, as in the prototype). When data is older than 5 minutes the board shows a warning with the age; older than 15 minutes, it withholds gates and statuses, keeps scheduled times, and points to the airline and the airport screens. Static guidance is unaffected.

**Privacy**: public operational data. Saved flights stay on the device; alert subscriptions are personal (section 5.10).

### 5.3 Airport operational data and notices

**Prototype** [code]: notices are content records with severity, optional terminal and validity window; the client decides whether each is upcoming, active or expired. Service status lines (Aerotrain, inter-terminal train, inter-terminal shuttle, immigration; `opsStatus()` in `src/lib/providers/demo-operations.ts`) are worked out from those notices only, and since round four say so (re-review 6.1.1, VER F4): a service with a notice shows the notice's own date ("Notice dated 7 Oct 2026"); a service without one shows "Status not available" and where to check; the lead gives the date of the latest notice (`noticesPublishedUpTo()`: "From notices published up to 7 Oct 2026. No live operations feed is connected yet."). No line carries a checked time or says "No disruption"; the concierge also answers "Status not available", without the notices' date. A checked time comes back only with a live status feed. One network notice exists to explain the demonstration data; five airport notices are sourced (for example the Aerotrain software update from 28 November to 1 December 2026, published as scheduled "subject to an independent safety assessment"). `DemoWaitTimeProvider` simulates queues at six checkpoints (check-in, security, departure and arrival immigration, customs, taxi queue) and `/api/health` reports it; status lines show its security and departure-immigration estimates as "Queue estimates", labelled Demo (for example the flight timeline's immigration step). Aerotrain, train and shuttle status are not available.

**Production** [proposed]: notices authored in the CMS by the operations control centre and corporate communications, with the duty-editor path in section 4.6. A machine-readable status feed for the Aerotrain, the inter-terminal train and the shuttle from the systems that run them (product strategy, Q6 and Q16). Queue estimates only from a measured source (MAHB sensors or Immigration data); until then, none are shown. `WaitTimeProvider` is the contract: `{ airport, terminal, checkpoint, minutes, level, trend, updatedAt }`.

**Emergency path when the CMS is down** [proposed]: a single signed JSON document in object storage behind the CDN (`/status.json`), editable by two named people through a separate tool, read by the shell on every page and cached for 60 s. It carries one banner per airport at most.

**Freshness**: notices within 2 minutes of publish; status and queues within 5 minutes, with the age shown. **Privacy**: public.

### 5.4 Terminal and facility data

**Prototype** [code]: `Facility` records (KLIA 22, Penang 3, Kota Kinabalu 2) and, since round eleven, floor plans for KLIA Terminal 1 and Terminal 2 and Penang (section 2.7) with a walk graph and `shortestPath` routing at 70 and 48 metres per minute. Every published shop, restaurant, amenity and counter Malaysia Airports lists for those terminals is placed inside its published area, with a stated precision (`zone` or `landmark`; none `exact`, because no floor-plan drawing is published) and its source; places too vague to draw are listed with their published location. KLIA's facility records now point at the plan where it places what they describe (prayer rooms, Lost & Found, the clinic, ATMs). Not published, so not drawn: toilets, lifts, escalators, travelators, Wi-Fi, gate positions, most check-in rows and the KLIA Ekspres stations; the 19 illustrative points that remain (17 on Terminal 1, 2 on Terminal 2) keep their marking. The drawings and walk distances are ours and schematic.

**Production** [proposed]: facility master data (what, where, which level and zone, step-free status, hours) owned by terminal operations and facilities management, edited in the CMS; geometry from MAHB's CAD or GIS, exported as IMDF (Indoor Mapping Data Format) so maps are not hand-drawn. The round-eleven model already carries what each place needs besides geometry (published category, side, lots, hours, sources), so an import replaces positions and sets `precision: 'exact'` without changing the pages. Georeference the existing `MapModel` (per-level transform, real metres on edges, door and lift nodes, step-free attributes), as set out in the map hand-off. Positioning, if added later, runs on the device and is opt-in. **Freshness**: daily; temporary closures as notices. **Authorisation**: licence and export of floor plans. **Privacy**: public.

### 5.5 Parking: systems, availability and booking

**Prototype** [code]: four KLIA car parks with bays and features but `rateStatus: 'not-verified'` (sources disagree, and the official page showed no rate table [observed]); the calculator therefore only shows a ceiling from the Long Term Car Park's daily maximum (RM 32 from 1 May 2026), labelled estimated. Penang's premium car park has published rates and a working calculator. Occupancy comes from `DemoParkingAvailabilityProvider`. Booking links go to the official page.

**Production** [proposed]:

- **One tariff source** for the page, the calculator and the barrier (product strategy, Q2). Contract: `RateBand[]` as in the model (`fromMinute`, `toMinute`, `kind`, `amount`, `blockMinutes`), `dailyMax`, `graceMinutes`, plus `validFrom` and `validTo` (missing today). Tariffs change rarely; publish them through the CMS with the operator's approval, or read them from the operator's system if it exposes them.
- **Occupancy** from the parking access and revenue control system: `{ carParkId, capacity, occupied, updatedAt }` every 1 to 5 minutes. Contract: `ParkingAvailability` (`percentFull`, `availableBays` only when capacity is published, `level`, `updatedAt`).
- **Booking**: phase 1, a deep link with entry and exit times prefilled; phase 2, a booking API (quote, hold, confirm, cancel) with payment (section 5.11). Booking data (name, email, phone, vehicle registration) is personal data held by the car park operation, not by the web tier.

**Failure**: occupancy unknown → hidden; tariff feed unavailable → last approved tariff with its date, never a computed price after its validity ends; booking down → message and drive-up information. **Authorisation**: agreement with the car park operation; API credentials; merchant set-up.

### 5.6 Retail and dining directories and offers

**Prototype** [code]: 8 KLIA outlets confirmed by a named source, none with hours, price band or cuisine, so "Open now" and the price filter explain why they find nothing. Since round eleven the floor plans also carry every outlet in Malaysia Airports' own Shop, Dine & Services listings for KLIA (Terminal 1: shops 59, food 51; klia2: shops 55, food 43; each with its published category, area, level, lot and hours, read on 5 December 2026), and site search finds them by name or lot; the `Outlet` records and the shops-and-food page were not rebuilt from that listing. MAHB publishes no such listing for its other airports. Outlet provenance is derived from the kind of source (no field). Offers and promotions are not modelled; MAHB's homepage currently carries promotions as editorial [observed].

**Production** [proposed]: tenant master data (trading name, unit, terminal, level, zone, category) from the commercial leasing system; hours, cuisine, halal status and offers maintained by tenants through a tenant portal or CMS role, approved by the commercial team. Add `Outlet.provenance` and an `Offer` type (`outlet`, `title`, `validFrom`, `validTo`, terms, sources). Duty-free reserve-and-collect depends on the duty-free operator and the concession review (product strategy, Q14). **Freshness**: daily; offers expire automatically. **Failure**: directory without hours or offers. **Privacy**: public (tenant contacts are internal).

### 5.7 Ground transport providers

**Prototype** [code]: KLIA has 9 options: KLIA Ekspres and KLIA Transit (Express Rail Link), buses and coaches, the prepaid coupon taxi, e-hailing ("Grab and other apps"), the train and the free shuttle bus between Terminal 1 and Terminal 2, the Aerotrain inside Terminal 1, and the Long Term Car Park shuttle. KLIA Ekspres fares are dated (RM 55 until 31 December 2026, RM 65 from 1 January 2027) through the destination names; the planner picks the fare that applies today. E-hailing ranks without a fare. No timetables or disruption data.

**Production** [proposed]:

| Provider | Data | Format | Notes |
|---|---|---|---|
| Express Rail Link (KLIA Ekspres, KLIA Transit) | Fares with validity, timetable, disruptions | GTFS static and GTFS-Realtime if published; otherwise an operator API or file under agreement [assumption] | Add `validFrom` and `validUntil` to `TransportDestination` first |
| Coach operators (booking sites name Aerobus, SkyBus and Airport Coach at KLIA) | Routes, boarding bays, first and last departures, fares | Operator files or booking-partner API | Bays at Terminal 2 are not verified today |
| Taxi counters | Coupon fare table by zone | MAHB landside operations, through the CMS | Anti-touting guidance stays next to it |
| E-hailing | Pick-up zones and rules | MAHB landside operations, through the CMS | No fares: link to the apps |
| Car rental | Desks, hours | CMS | Not published today |

**Freshness**: fares and timetables on change; disruptions within 5 minutes. **Failure**: published data with its date and the operator's link. **Privacy**: public; ticket sales are personal and payment data handled by the operator or gateway.

### 5.8 Customer service systems

**Prototype** [code]: sourced contact channels (group phone, email, the care chat at `care.malaysiaairports.com.my/chat`, the feedback site), an escalation ladder and "who handles what" (airline, airport, Immigration, Customs), lost property guidance, and concierge answers that end in an escalation block when data is missing.

**Production** [proposed]: a case API in MAHB's contact centre or CRM for feedback, lost property reports and assistance requests, with a case reference and status page; concierge hand-off to a live agent that passes the conversation only with the passenger's consent; contact reasons coded so deflection can be measured (product strategy, section 7). Assistance requests can contain health information: classify as sensitive personal data, collect the minimum, and set retention with the DPO. **Failure**: show phone, email and chat. **Authorisation**: CRM API access and a data processing agreement if a vendor operates the contact centre.

### 5.9 CMS

Covered in section 4. Contract: the content types in `src/content/types.ts`; publish webhook; draft preview. **Failure**: the web tier keeps serving the last published content; editors cannot publish until the CMS recovers; the emergency banner path (section 5.3) covers urgent notices.

### 5.10 Notifications: web push, email, SMS, WhatsApp

**Prototype** [code]: "Turn on demo alerts" asks for browser notification permission from a click; alerts fire only while a page is open, every title starts with "Demo:", and the preference is stored in `ma:flight-alerts:v1`. No push server, no email or messaging.

**Production** [proposed]:

```mermaid
flowchart LR
  AODB["AODB events<br/>(normalised by the BFF)"] --> Rules["Alert rules<br/>gate change, delay, boarding, belt"]
  Subs[("Subscriptions<br/>flight id, channel, endpoint, consent, expiry")] --> Rules
  Rules --> Queue["Queue with retry and de-duplication"]
  Queue --> Push["Web push (VAPID)"]
  Queue --> Email["Email provider"]
  Queue --> SMS["SMS aggregator"]
  Queue --> WA["WhatsApp Business Platform<br/>approved templates"]
```

- Subscription record: `{ flightId, channel, endpoint or contact, language, consentText version, consentedAt, expiresAt }`, deleted automatically 24 hours after the flight. No account needed.
- Web push needs a `push` handler in the existing service worker, VAPID keys in the secret store, and is the default channel because it carries no phone number or email. On iOS, web push works only for an installed web app [prior].
- WhatsApp needs a WhatsApp Business account, pre-approved message templates and explicit opt-in [prior]. SMS needs a local aggregator and sender registration, and costs per message. Email needs the sending domain's SPF, DKIM and DMARC (already listed in `security.md`).
- Rules: never send an event that is no longer true (a gate change after the gate has closed); one message per change; quiet hours do not apply to flight changes the passenger asked for.

**Freshness**: AODB event to device within 60 s. **Failure**: retry with back-off; messages expire when the flight state moves on. **Privacy**: personal; email, SMS and WhatsApp providers are processors and often abroad (cross-border transfer, section 7.5).

### 5.11 Digital commerce and payments

**Prototype** [code]: no checkout, no payment code. Links go to the official parking page, the Fast Track site (`myairportfasttrack.com`, a separate domain [observed]) and operators' own pages. The CSP sets `form-action 'self'`, `frame-src 'none'` and `connect-src 'self'`, and `Permissions-Policy` sets `payment=()`.

**Production** [proposed], phased as in the product strategy (section 8):

1. **Deep links** carrying the flight and dates but no personal data, with a referral code for attribution.
2. **Checkout** with partners as merchant of record, or MAHB as merchant through a licensed Malaysian payment gateway that offers FPX and DuitNow (both operated by PayNet), cards with 3-D Secure, and e-wallets such as Touch 'n Go eWallet, GrabPay, Boost and ShopeePay [prior].
3. **One basket** across parking, Fast Track, lounges and transport, only if research shows passengers want it.

Design rules: a hosted payment page or redirect so card data never touches MAHB's servers (keeps PCI DSS scope small); idempotency keys on every order; signed and verified gateway webhooks; reconciliation and refund flows owned by finance; prices include mandatory fees. Each step changes the CSP (`form-action`, possibly `frame-src` and `connect-src` for the gateway's hosts) and, if the Payment Request API is used, the `payment` permission: these are deliberate security reviews, not configuration details. The per-route mechanism exists (`RouteSecurityOverride`, empty), and the plan for using it, by integration type, is in `security.md`, section 3 (re-review 6.1.12, E-09). **Failure**: no partial bookings; a clear message; fall back to the deep link. **Privacy**: personal and payment data; the gateway is a processor.

---

## 6. Integration layer design

### 6.1 Backend for frontend and API gateway

[proposed]

- **Public contract in the web tier.** The Next.js route handlers (`/api/flights`, `/api/concierge`, `/api/health`, and later `/api/parking/availability`, `/api/alerts`) stay the only API the browser calls. Their shapes exist today and are tested (`src/lib/providers/api.ts`, `api.test.ts`).
- **Integration service behind them.** A separately deployed BFF holds the adapters for each upstream (AODB, car parks, transport, CRM), normalises data to the content and provider types, keeps last-good snapshots in a shared store, and applies breakers and timeouts. It is the only component with credentials to MAHB's integration platform, and it scales and fails independently of page delivery.
- **Gateway in front of MAHB systems.** MAHB's integration platform (API gateway or event broker) authenticates the BFF, enforces quotas, and keeps the web estate out of operational networks: data flows one way, from operations to the web, with no inbound path from the internet to the AODB.
- **Provider implementations** (`LiveFlightProvider` and so on) in the web tier call the route handlers, implement the existing interfaces, and return `mode: 'live'`, which removes the demonstration labels.

### 6.2 Caching

| What | Where | Policy [proposed] | Today [code] |
|---|---|---|---|
| Hashed assets (`/_next/static/*`) | CDN, browser, service worker | Immutable, one year | Cache first in the service worker |
| Prerendered pages | CDN, service worker | Cached until the next deploy or a tag revalidation; purge on deploy | Static; service worker as in section 2.4 |
| CMS-driven content | Web tier (`"use cache"`, shared cache handler), CDN | Tagged, revalidated on publish; `cacheLife('hours')` as a safety net | Not applicable (content in modules) |
| `/api/flights` | CDN | `s-maxage=15, stale-while-revalidate=30, stale-if-error=600`, cache key normalised from `airport`, `direction`, `terminal`, `date`, `limit`; free-text `q` searches served from the board snapshot in the browser rather than cached per query | `Cache-Control: no-store` (demo data generated per request) |
| Flight feed (`/[lang]/[airport]/flights/feed`, `/[lang]/flights/feed`) | Web tier, CDN, browser | As `/api/flights` above; the web tier's feed keeps the last good board | A successful answer is `public, max-age=0, s-maxage=30, stale-while-revalidate=30`, errors `no-store`; instants rounded to 30 s so answers can be shared; per-process cache with timeout and last-known fallback (section 5.2) |
| Flight detail pages (`/[lang]/[airport]/flights/[flightId]`) | Web tier | Rendered per request; consider a short shared cache keyed by id once live data exists | Rendered per request (35 to 45 ms locally) and not stored on the server, deliberately: any date is a valid id (round five, section 2.2) |
| Flight snapshots | BFF shared store | Last good board per airport and direction, with its source timestamp | In the web tier's process only (`ResilientFlightFeed`) |
| Search index, knowledge pack | CDN, service worker | Rebuilt on publish; stale-while-revalidate | Static per build; stale-while-revalidate in the worker |
| Photographs (`/images/*` sources, `/_next/image` renditions) | CDN or the host's image service, service worker | A new file name for a replaced photograph; renditions cached at the edge for a long time, keyed on the full query (`url`, `w`, `q`) and `Accept` | `next start` encodes on first request and keeps renditions in `.next/cache/images`, served for at least 4 hours (Next.js 16's default `minimumCacheTTL`); sources not hashed; the worker serves renditions a visitor has seen cache first; on the Vercel preview, Vercel's image optimisation (section 2.5) |
| `/api/concierge`, alert and booking endpoints | Nowhere | `no-store`, `private` | `no-store` |
| Locale redirect | Nowhere | `private, no-store`, `Vary: Accept-Language, Cookie` | As proposed |

### 6.3 Rate limiting

*Verified against the code on 21 November 2026 (fix round, package E).*

Today [code]: token buckets behind a `RateLimitStore` interface (in memory per process by default): the concierge route (10 in a burst, then one every 6 seconds) and, in `src/proxy.ts`, `/api/flights` (60, then 1 per second), `/api/health` (10), the report endpoints (30), other `/api/*` (60) and the per-request pages (60). The client key comes only from a trusted source (`TRUSTED_CLIENT_IP_HEADER` or `TRUSTED_PROXY_HOPS`), never the first `X-Forwarded-For` entry; unconfigured (round 2), the server warns at start-up and keys on the address nearest it, marked untrusted, with a site-wide ceiling of 10 times each limit (deployment checklist in section 6.9). Invalid requests count; cross-site and wrong-media-type requests are refused before counting. Paid model calls have site-wide per-minute, daily and monthly caps and a circuit breaker. Edge rules as configuration: `docs/engineering/edge/`. Production follows `security.md` section 4 [proposed]: edge rules first (for example 60 requests per minute per client on `/api/flights`, 10 on `/api/concierge`, body size limits); a shared sliding-window limiter keyed by the client address as seen by the trusted edge plus a short-lived anonymous session id; `429` with `Retry-After` and a message the interface already handles calmly; budget caps on the model provider.

**Shared networks.** MAHB's content API stopped serving this project's network after about 15 page loads at roughly one per second, and one load showed a WAF block page [observed]. Airport Wi-Fi, hotels and mobile carriers put many travellers behind one address. Limits must be generous per address, challenge before blocking, and never affect static guidance, which does not depend on the API.

### 6.4 Circuit breakers and timeouts

[proposed]

| Upstream | Timeout | Breaker opens | While open |
|---|---|---|---|
| AODB / flight feed (pull) | 2 s per call | 5 consecutive failures, or 50% errors over 30 s | Serve last good snapshot with its age; probe every 30 s |
| AODB events (push) | Heartbeat every 30 s | No message or heartbeat for 2 min | Switch to snapshot polling; alert |
| Car park occupancy | 2 s | As above | Hide occupancy |
| Transport disruptions | 3 s | As above | Show timetable only |
| CRM case creation | 5 s | As above | Show contact channels; never lose a submission silently (queue it or tell the user) |
| CMS (revalidation fetch) | 5 s | n/a | Keep serving the previous cached entry. Verify in a test that a failed revalidation keeps the old entry on the chosen version and host |
| LLM rewording | 8 s (existing `CONCIERGE_REPHRASE_TIMEOUT_MS`) | Error rate or spend threshold | Deterministic answers only (already the fallback for every failure) |

Bulkheads: separate connection pools per upstream so a slow car park system cannot exhaust capacity for flights.

### 6.5 Graceful degradation

Critical passenger information (where to go, how to get there, what to do if delayed, who to contact) is static and served from the CDN and the service worker, so it survives the loss of every dynamic component.

| Failure | What passengers still get, and from where [proposed] |
|---|---|
| Flight feed down or stale | Board from the last good snapshot with its age (BFF store, CDN `stale-if-error`); after 15 minutes scheduled times only, a clear message, links to the airline and the airport screens. Flight pages keep the timeline guidance, which is static |
| CMS down | Every page as last published (CDN and web-tier cache); editors cannot publish; urgent notices through the emergency banner path |
| Concierge API down or rate limited | Same engine in the browser with the static knowledge pack, labelled "Answered on this device" (exists today) |
| LLM provider down or over budget | Deterministic grounded answers (exists today) |
| Web tier origin down | CDN serves cached pages; the service worker serves the shell and every guidance page the visitor opened |
| Car park systems down | Car park pages without occupancy; tariffs with their date; booking link replaced by drive-up guidance |
| Notification service down | Alerts queue and expire; the flight page itself stays current |
| Payment gateway down | Checkout unavailable with a clear message; deep link or pay-on-site guidance |
| Visitor offline | Saved pages, the offline page, saved flights and the parked-car note from the device (exists today) |
| A page's lazy script fails to download (connection dropped while the page starts) | The page keeps its server HTML and the lazy part arrives when the connection returns (`retryingImport`). Exists today for the platform runtime and the flight page (round five, VER G3 item 1); not yet for the home's saved-flight card and My journey's controls, where one failed download still replaces the page's main area (VER G8-2, R3 section 9.1 item 1) |

### 6.6 Observability

[proposed]

- **Logs**: structured JSON from the web tier and the BFF: request id, route, status, latency, cache status, provider mode, upstream timings. Never the concierge question, never search terms; client addresses truncated or hashed at ingestion (`security.md`, section 6).
- **Metrics**: rate, errors and duration per route and per upstream; flight data age per airport (the key freshness signal); CDN hit ratio; `429` volume; breaker state; service-worker version adoption; model spend.
- **Traces**: OpenTelemetry through the Next.js instrumentation hook and in the BFF, propagated to MAHB's integration platform where it supports it.
- **Real-user monitoring**: Core Web Vitals (LCP, INP, CLS) from Next.js's web-vitals reporting to a first-party collection endpoint (allowed by the current `connect-src 'self'`), sampled and aggregated, with no identifiers. Whether consent is needed is part of MAHB's analytics decision (product strategy, Q15).
- **What exists today** [code]: `/api/health` (status and build publicly; with `HEALTH_TOKEN`, provider modes, runtime, model budget, CSP-report counters, metric counts and the metric store's state, `measurementStore`); first-party aggregate measurement through `/api/metrics` into a durable `MetricsStore` (file or KV, section 6.9; `security.md`, section 6); CSP violation reports aggregated by `/api/csp-report`. No logs pipeline, traces, RUM or alerting.
- **Synthetic checks**: uptime of `/en`, `/ms` and `/api/health` from two regions; the Playwright smoke spec every 15 minutes against production (`security.md`, section 7).
- **Service levels**: static pages 99.95% monthly (product strategy); `/api/flights` 99.9%; 95% of flight changes visible within 60 s.

### 6.7 Alerting and incident response

Severity levels and routing follow `security.md` section 7: P1 (site or a language down, wrong guidance published, flight data older than 5 minutes at an international airport during operating hours) pages on-call at once; P2 (an API down, error rate above 2% for 5 minutes, CSP violation spike, a feed degraded) pages in working hours; P3 (budget thresholds, certificate expiry under 21 days) raises a ticket. Each alert has a runbook. Passenger-facing incidents get a notice. Post-incident review within five working days. A PDPA breach assessment starts within 24 hours of any suspected exposure of personal data, and cyber incidents follow the Cyber Security Act duties if they apply (section 7.6).

### 6.8 Disaster recovery

| Component | RPO [proposed] | RTO [proposed] | How |
|---|---|---|---|
| Static site and assets | 0 (immutable builds) | 15 min | Redeploy the previous build; multi-region CDN |
| Content | 15 min | 1 h for editing; 0 for reading | CMS point-in-time backups or the vendor's guarantee; pages keep serving from caches |
| Flight data | Not applicable (transient) | 5 min | Second ingestion path (snapshot polling); last good snapshot |
| Alert subscriptions | 5 min | 1 h | Replicated store with point-in-time recovery |
| Bookings and payments | 0 at the gateway and operator | Per partner terms | The system of record is the operator or gateway; the web tier stores references only |
| Configuration and secrets | 0 | 1 h | Infrastructure as code; secret manager with replication |

**Multi-region** [proposed]: public pages and assets are not personal data and can be served from a global CDN. The web tier runs in two regions, active-active behind the CDN. Personal data (subscriptions, booking references, logs with personal data) stays in a primary region in Malaysia with replication across availability zones; replicating it to a second country is a cross-border transfer that needs a PDPA assessment (section 7.5). Restore and failover drills twice a year, as in `security.md`.

### 6.9 Environments

| Environment | Purpose | Data and providers | Indexing | Access |
|---|---|---|---|---|
| Local | Development | Demo providers; content seed | No | Developers |
| Private preview (exists today) | Client demonstrations of the concept | Demo providers; content and photographs in the build | `noindex`, behind Vercel Authentication | Signed-in Vercel users with access to the project |
| Preview (per pull request) | Review of a change | Demo providers; CMS preview space | `noindex` | Access-protected |
| Integration | Contract tests against MAHB test systems | AODB test feed, CMS staging, payment sandbox | `noindex` | Team and vendors |
| Staging | Release candidate; performance and security testing | Read-only production feeds where agreed; CMS staging | `noindex` | Team, testers, penetration testers |
| Production | Passengers | Live providers; CMS production | Indexed (`SITE_INDEXING=allow`) | Public |

Each environment has its own secrets, its own `NEXT_PUBLIC_SITE_URL` and an `APP_VERSION` set to the commit. `PROVIDER_MODES` is a constant today (`src/lib/providers/index.ts`, all `demo`); production makes it per environment.

**The private preview** (December 2026) [code, configuration]: `https://mahb-concept.vercel.app`, a Vercel project deployed with the Vercel CLI from a clean export of the app folder with `docs/`, `e2e/` and `scripts/` in `.vercelignore`, behind Vercel Authentication. Its environment sets `METRICS_STORE=memory` (the serverless file system is not durable, so the counts are kept per instance and lost; acceptable for a demonstration, not for measurement) and `TRUSTED_CLIENT_IP_HEADER=x-real-ip` (the header Vercel sets to the client address [prior]); `NEXT_PUBLIC_SITE_URL=https://mahb-concept.vercel.app` is recommended so canonical and Open Graph URLs name the preview. Consequences [code, prior]: pages and route handlers run as Vercel functions rather than one `next start` process, so the in-memory rate limits, the model budget and the flight feed's last-known cache are per function instance; `/_next/image` is answered by Vercel's image optimisation (section 2.5); no secret is needed and none is stored in the repository. The steps are in the README, "Live preview". It is not a model for production hosting, which still needs decision 5 of the roadmap (section 9).

**Deployment checklist: client address for rate limits** (round 2). Every environment that serves the public (preview, staging, production) sets exactly one of:

| Variable | Set it to | When |
|---|---|---|
| `TRUSTED_CLIENT_IP_HEADER` | A header the CDN or load balancer always overwrites with the client address, e.g. `cf-connecting-ip`; `x-real-ip` on Vercel | A CDN, load balancer or host that sets such a header |
| `TRUSTED_PROXY_HOPS` | How many proxies of ours append to `X-Forwarded-For` (1 to 9) | Plain reverse proxies |

Without either, the server logs a `[rate-limit]` warning at start-up and falls back to an untrusted per-address key with a site-wide ceiling (`security.md`, section 4): visitors are not throttled together, but behind an undeclared CDN many share one key. The e2e harness and CI set `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`.

**Deployment checklist: measurement storage** (round 4, E-17). `/api/metrics` writes aggregate counts (no personal data; `security.md`, section 6) through the `MetricsStore` interface in `src/components/platform/metrics-store.ts`:

| Variable | Set it to | When |
|---|---|---|
| `METRICS_STORE` | `file` (default), `kv` or `memory` | `file` for the prototype and a single `next start` instance; `kv` for production, previews on serverless hosts whose counts matter and any deployment with several instances; `memory` in tests and on the private Vercel preview, where the counts are not kept |
| `METRICS_STORE_FILE` | A writable path, default `.data/metrics.json` (git-ignored) | With `file`; put it on a persistent volume, or the counts last only as long as the container |
| `METRICS_KV_URL`, `METRICS_KV_TOKEN` | A Redis-compatible REST endpoint (Upstash's REST API and `/pipeline`), https only, and its token from the secret manager | With `kv`; one hash per day (`metrics:YYYY-MM-DD`), `HINCRBY` per count, `EXPIRE` 400 days |

A `kv` setting without both variables falls back to the file store; a file store that cannot write (a read-only file system) keeps counting in memory and reports `degraded: true`. Check `measurementStore` in the authenticated `/api/health` body after each deploy: `errors` should stay at 0. The file store assumes one process per file; with several instances it would lose counts, so use `kv` there.

---

## 7. Security and privacy

`docs/engineering/security.md` is the full treatment (threat model, headers, rate limits, secrets, PDPA, monitoring, recovery, audit and testing). A QA security review (`docs/qa/security.md`) did not exist when this document was written. This section summarises what exists and what production adds.

### 7.1 What exists in the prototype

[code]

- Security headers on every response from `next.config.ts`: a static CSP (`default-src 'self'`; scripts and styles from this origin plus `'unsafe-inline'`; `frame-ancestors`, `frame-src` and `object-src 'none'`; `base-uri 'none'`; `form-action 'self'`), HSTS for two years with subdomains, `nosniff`, `strict-origin-when-cross-origin`, a `Permissions-Policy` that denies camera, microphone, geolocation, payment, USB and screen capture, COOP `same-origin`, `X-Frame-Options: DENY`; `noindex` unless `SITE_INDEXING=allow`; no `X-Powered-By`.
- No accounts, no payments, no server-side personal store, no third-party scripts. The photographs are served from this origin; the image optimizer accepts only local files at the configured widths and qualities, and `img-src 'self' data: blob:` covers its renditions and the blurred placeholders (section 2.5).
- Input validation with zod on the API routes that take input (`/api/flights`, `/api/concierge`); `/api/flights` bounds `date` to yesterday through the day after tomorrow and refuses repeated parameters; unknown `/api/*` paths answer a JSON 404.
- Concierge transport checks: exact `application/json`, `Sec-Fetch-Site` and `Origin` must be this site, a declared body over 4 KB is refused unread and an undeclared one is cut off at 4 KB while streaming.
- A report-only CSP without `'unsafe-inline'` (the preferences script by hash, Trusted Types required) reporting to `/api/csp-report`; canonical and hreflang `Link` headers on every localised page, since round five the canonical in the head of every page too, and since round seven the hreflang alternates as well (278 of 278, VER N2.4).
- The public `/api/health` answers status and build id only; details need the `HEALTH_TOKEN` bearer token.
- The concierge question is never logged; the AI provider receives only the redacted, escaped question (in its own block), the draft and the retrieved statements, and its wording must pass the fact guard (no new number, name, URL, domain, e-mail or phone, no changed document or security claim). `server-only` guards the modules that read the key.
- A privacy page that lists every storage key and clears them all.
- Known compromise: `'unsafe-inline'` in `script-src`, the documented cost of a static CSP (nonces would force per-request rendering).
- Per-route overrides (`RouteSecurityOverride` in `src/lib/seo/security-headers.ts`, none in force) can widen the CSP and `payment` for one route group, such as a future checkout, and nothing else; the plan is in `security.md`, section 3.
- Aggregate measurement only, stored without personal data in a file or KV store (section 6.9; `security.md`, section 6).

### 7.2 Authentication and authorisation

[proposed]

- **Passengers**: no accounts. Alerts and bookings are tied to a flight and a channel, managed through signed links in each message. An optional account is a later decision (product strategy, section 8).
- **Staff (CMS and admin tools)**: SSO through MAHB's identity provider (SAML or OpenID Connect), multi-factor authentication, role-based access as in section 4.6, least privilege, quarterly access reviews, immediate removal on leaving.
- **Services**: OAuth 2.0 client credentials or mutual TLS between the BFF and MAHB's integration platform; HMAC-signed webhooks (CMS publish, payment gateway) with replay protection; secrets in a managed secret store, rotated every 90 days (`security.md`, section 5).

### 7.3 Encryption

TLS for every connection (HSTS already sent; preload is a domain-wide decision for MAHB); encryption at rest with managed keys for every store; field-level encryption for contact details in alert subscriptions; payment data never stored [proposed].

### 7.4 Consent management

Today [code]: the concierge asks for consent on first use and explains what is sent; notifications use the browser's permission prompt; the only cookie is `lang`. First-party aggregate measurement (`/api/metrics`: answer state per top task and hand-off followed, per site section and day; no identifier) is off when the browser sends Global Privacy Control or Do Not Track or the visitor switches it off (`ma:measurement:v1`); the privacy page describes it and offers the switch (round 2, `src/components/corporate/measurement-switch.tsx`). Counts are durable since round four (section 6.9).

Production [proposed]: separate, recorded opt-ins for analytics (if MAHB's analytics needs consent), each notification channel, and any marketing, each withdrawable in one step and from every message. Consent records keep the text version and time. The PDPA requires the written notice in both the national language and English [prior]; the platform's bilingual model supports that directly.

### 7.5 Malaysian Personal Data Protection Act, as amended in 2024

As we understand the Personal Data Protection (Amendment) Act 2024 [prior; the project's research did not source it, and `security.md` and the privacy page say the same: confirm obligations and dates with MAHB's counsel]:

| Obligation | What it means for this platform [proposed] |
|---|---|
| Data protection officer | MAHB names a DPO; the privacy notice gives the contact; the DPO approves retention for concierge questions, alert subscriptions, logs and case data |
| Data breach notification | Notify the Personal Data Protection Commissioner promptly (guidance sets 72 hours) and affected people where significant harm is likely. The incident process in section 6.7 starts the assessment within 24 hours |
| Data portability | A route for people to receive their data. Server-side personal data is small by design (subscriptions, bookings, cases); data on the device is already visible and removable on the privacy page |
| Cross-border transfer | The whitelist regime is replaced by conditions (comparable law or adequate protection, among others). Applies to the LLM provider, email, SMS and WhatsApp providers, a SaaS CMS holding editor data, and any offshore replica. Document a transfer assessment for each |
| Processors | Data processors now carry the security principle directly; processor agreements with each vendor |
| Sensitive data | Biometric data joins the sensitive categories. The platform collects none; assistance requests with health information are sensitive and need explicit consent |

### 7.6 Cyber Security Act 2024

As we understand Act 854 [prior; confirm with MAHB's CISO and counsel]: it applies to entities designated as national critical information infrastructure (NCII) in named sectors, transportation among them; designated entities must follow the sector code of practice, carry out risk assessments and audits, report cyber security incidents to the National Cyber Security Agency (NACSA) within short deadlines set by regulation, and take part in exercises; cyber security service providers such as penetration testers and managed security operations centres must be licensed.

For this platform [proposed]: MAHB to confirm whether it, or which of its systems, is designated, and whether the passenger website and the BFF fall inside the designated scope. Either way, keep the web tier isolated from operational technology (one-way data flow through the integration platform), include the platform in MAHB's security operations monitoring, use licensed providers for penetration testing, and align incident reporting with NACSA's timelines.

### 7.7 Audit trails

Git history with reviewed pull requests (signed commits recommended); deploy records with `APP_VERSION`; CMS audit log of every edit, approval and publish; access logs for admin tools; change logs for WAF rules, DNS and environment variables; consent records; notification delivery logs; payment and booking events at the gateway and operator; provenance and retrieval date on every published fact (exists today) [code and proposed].

### 7.8 Security testing

Every change [proposed, partly in place]: the unit tests of headers, redirects and service-worker rules, and the Playwright checks for headers, CSP violations and offline behaviour (all exist); dependency review, `npm audit`, CodeQL and secret scanning (to add). Before launch and quarterly: OWASP ZAP baseline against staging; header grades; an external penetration test by a licensed provider covering the API, the service worker, the concierge (prompt injection, data exfiltration, cost abuse) and any payment flow; restore, rollback and kill-switch drills (`security.md`, section 9).

---

## 8. AI concierge architecture

### 8.1 Pipeline

```mermaid
flowchart TB
  Q["Question + context<br/>lang, airport, terminal, optional saved flight,<br/>previous intent"] --> V["Validate (zod)<br/>1 to 400 characters, 4 KB body"]
  V --> RL["Rate limit<br/>10 burst, 1 per 6 s (placeholder)"]
  RL --> U["Understand (rules)<br/>intent and slots"]
  U --> R1["Structured lookups<br/>facilities, transport fares, car parks,<br/>notices, airline check-in, demo flights"]
  U --> R2["Scored passages<br/>FAQ answers, guide steps, airport notes"]
  U --> R3["Site search fallback<br/>MiniSearch, real-word overlap only"]
  R1 --> E["Answer engine (pure)<br/>statements with provenance and sources,<br/>cards, limits, clarify, escalation"]
  R2 --> E
  R3 --> E
  E --> G{"ANTHROPIC_API_KEY set, answer has statements<br/>and is not a clarifying question?"}
  G -- "no" --> OUT["Response: mode grounded"]
  G -- "yes" --> L["Reword answer.text only<br/>(Messages API, 8 s timeout)"]
  L --> FG{"end_turn, 8 to 480 characters,<br/>fact guard passes?"}
  FG -- "yes" --> OUT2["Response: mode grounded-rephrased"]
  FG -- "no" --> OUT
```

If the browser cannot reach `/api/concierge` (offline, timeout after 12 s, server error, or `429`), it loads `/[lang]/concierge/knowledge.json` and runs the same engine on the device; the answer says "Answered on this device" [code]. Since round five the "demo flights" lookups read the flight feed on both paths (section 5.2), and on the concierge page the on-device engine and knowledge pack load on intent or 8 s after the page has loaded, not in its start-up (section 2.3).

### 8.2 Deterministic grounded engine

[code: `src/lib/concierge/`]

- **Understanding** (`understand.ts`) is rule-based, in English and Malay: 16 intents (check-in, terminal transfer, transport, dining, facility, layover, parking, lost property, assistance, flight delay, flight status, gate, notices, contact, greeting, unknown) and slots (airport and aliases such as "klia2", terminal, flight number, destination, facility category, duration, gate, priority, airline). Follow-ups keep the topic.
- **Retrieval** tries structured lookups first, then scored passages, then site search, keeping only hits that share a real word with the question.
- **Answers** (`engine.ts`, pure) contain at most 5 statements, 4 cards and 4 actions. Each statement carries a provenance tag and source ids. Demo flights are tagged `demo`, never cited as sources, and set `answer.demo`. When data is missing the answer says what is not known and escalates to official contacts; when the airport is ambiguous it asks.
- **Templates** only frame values from the content; the engine never composes facts.

### 8.3 Optional LLM rewording

[code: `src/lib/concierge/rephrase.server.ts`]

- Runs only when the server has `ANTHROPIC_API_KEY`. Raw `fetch` to the Messages API (the SDK is not a dependency), `anthropic-version: 2026-10-21`, model from `CONCIERGE_MODEL` (default `claude-opus-5-5`), `output_config.effort: 'low'`, `max_tokens` 2048, 8-second timeout. For models that support it, the request opts into server-side refusal fallbacks.
- Sends the question, the draft text and the numbered statements, wrapped in tags and declared as data in the system prompt. Not sent: the flight id, client address, conversation history or any stored data.
- Only `answer.text` can change. Statements, cards, provenance and sources are untouched.

### 8.4 Guardrails

[code]

1. Grounding first: the model sees only what the engine retrieved and may only reword it.
2. Prompt-injection posture: inputs inside tags are declared data; the output replaces one text field and cannot add links, cards or sources.
3. Acceptance checks: `stop_reason` must be `end_turn`; length 8 to 480 characters; the **fact guard** (`fact-guard.ts`) rejects any number or capitalised name that does not appear in the question, the draft, the limits, the statements or the cards.
4. Any failure (refusal, timeout, HTTP error, parse error, guard failure) keeps the deterministic text.
5. Input limits (400 characters, 4 KB body), rate limiting, no logging of questions, no server-side conversation store (the conversation lives in session storage in the tab).
6. Consent screen before first use states what is sent and that wording may be AI-generated; answers show "Worded by AI from verified content" when the rewording was used.

Production additions [proposed]: redact obvious identifiers (booking references, phone numbers, email addresses, passport numbers) before forwarding; a processor agreement with the model provider with no training use and a short retention period; spend caps and a breaker on spend; red-team tests before launch.

### 8.5 Evaluation

Today [code]: `engine.test.ts` runs every example question and a property check over 38 questions × 7 airport contexts × 2 languages: no number or name in any answer that the content, the demo flights or the question does not contain; every source id resolves; demo data is always flagged. `server.test.ts` covers the rate limiter, the request schema, the fact guard and the AI rewording against a mocked `fetch` (what is sent, the configured model, and that a refusal, failure, timeout or added fact keeps the grounded text). The end-to-end spec checks the consent screen, answers, Malay, the panel and the on-device fallback, with axe. Since round five `flights.test.ts` and `e2e/speed-round5.spec.ts` check which boards are fetched, that a flight answer is the feed's flight with its demonstration label, and the "could not be loaded" answer in both languages. The AI path is tested with a mocked `fetch` only.

Production [proposed]:

- A gold set of at least 300 real, anonymised questions per language, drawn from contact-centre reasons and search logs, each labelled with the expected facts, sources and escalation.
- Scored on: grounded (every fact traceable), correct, cites the right source, escalates when it should, asks when it should, never invents. Run on every content publish (sampled), every engine change and every model change; block a release on regression.
- Weekly human review of a sample of live answers, and a feedback control on each answer (not built).
- Metrics: answered rate, "not verified" rate, escalation rate, rewording acceptance rate (guard pass rate), latency.

### 8.6 Cost and latency

- **Deterministic path**: no external call; cost is web-tier compute. Latency was not measured in this repository.
- **Rewording path**: one Messages API call per answer that has statements. Input is roughly the system prompt plus question, draft and up to five statements, so about 500 to 1,500 tokens [assumption]; output is one or two sentences plus the model's thinking tokens (Claude Opus 5.5 always thinks; effort `low` keeps it short).

Indicative cost per rewording at 1,000 input and 300 output tokens, at Anthropic's published list prices as of November 2026 [prior; confirm current prices and measure real `usage` in a pilot]:

| Model | Price per million tokens (input / output) | Per rewording | Per 100,000 rewordings |
|---|---|---|---|
| Claude Opus 5.5 (`claude-opus-5-5`, the code's default) | US$4 / US$20 | about US$0.010 | about US$1,000 |
| Claude Sonnet 5.5 (`claude-sonnet-5-5`) | US$2 / US$10 | about US$0.005 | about US$500 |
| Claude Haiku 5.5 (`claude-haiku-5-5`) | US$0.10 / US$0.50 | about US$0.0003 | about US$25 |

Choosing a smaller model is MAHB's decision and should rest on the evaluation set: the task is short and tightly constrained, but quality must be measured, not assumed. The model is a configuration value (`CONCIERGE_MODEL`); no code change is needed. Prompt caching would save little: the fixed system prompt is far shorter than the minimum cacheable prefix.

Latency: the rewording adds a network round trip and generation time, capped at 8 s by the timeout. Because the deterministic answer is ready before the call, a production option is to return it at once and replace the lead sentence when the rewording arrives [proposed].

Data residency: the question leaves Malaysia when the provider processes it abroad. Options to evaluate are the provider's own data-residency controls and access through a cloud platform in a nearby region; availability for Malaysia must be confirmed [assumption].

### 8.7 When AI is unavailable

The concierge is fully usable without any AI service, by design [code]: with no key it answers in deterministic mode; if the model fails, times out, refuses or fails the guard, the deterministic text stands; if the server is unreachable or rate limited, the browser runs the same engine with the knowledge pack. The service worker caches the knowledge pack (stale-while-revalidate), so the on-device mode also works on a cold offline start once the pack has been fetched. Flight questions are the exception: they need the flight feed, so offline the concierge says it cannot check the flight just now and to try again or ask the airline (round five).

### 8.8 Path to retrieval over a production knowledge base

[proposed]

1. **Source**: CMS publish events, not the git build. Each publish re-indexes the affected entries within 5 minutes.
2. **Units**: one passage per FAQ answer, guide step, airport note, facility, transport option and notice, with metadata: airport, terminal, topic, language, provenance, source ids, validity window. Expired items drop out automatically.
3. **Retrieval**: hybrid (keyword plus multilingual embeddings) with filters on airport, terminal and validity; re-rank; keep the structured lookups for anything with a number (fares, rates, hours, gates), which must come from fields, never from generated text.
4. **Composition**: the engine still builds statements from retrieved passages with their provenance and sources. If a model is later allowed to compose rather than reword, it must cite passage ids for every sentence and pass the fact guard, and an evaluation gate must pass before the change ships.
5. **Live data**: flight status and gates come from the BFF at answer time, not from the index.
6. **Hosting**: the index and embeddings hold only public content; host them with the web tier. Questions and logs follow the retention set by the DPO.

---

## 9. Dependencies and authorisations MAHB must provide

| # | Item | Owner at MAHB [assumption] | Why it is needed | Needed for |
|---|---|---|---|---|
| 1 | Flight data agreement and access to the AODB or FIDS feed: interface (AIDX, ACRIS or API), test feed, data dictionary, status code list, refresh rate, rate limits (strategy Q1) | Airport operations; IT integration | Live boards, flight pages, alerts, concierge flight answers | Launch |
| 2 | Use of MAHB brand marks and domains; DNS and TLS ownership (strategy Q13) | Corporate communications; IT | Any public launch; removes the concept-prototype labels | Launch |
| 3 | Hosting decision, cloud accounts, Malaysian region for personal data | IT; CISO | Environments, residency, recovery | Launch |
| 4 | Staff identity provider for SSO, role definitions, joiner and leaver process | IT security | CMS and admin access | Launch |
| 5 | CMS decision, licences, and named editors and domain owners per content area | Digital; corporate communications | Publishing without engineers; approvals; audit | Launch |
| 6 | Notices authority: who may publish what, emergency path, second-person check | Operations control centre; corporate communications | Safe, fast passenger notices | Launch |
| 7 | Official parking tariffs (one source for page, calculator and barrier), occupancy feed, booking API terms (strategy Q2) | Car park operations | Rates, calculator, availability, pre-booking | Launch for rates; later for booking |
| 8 | Tenant directory data and an offers process (strategy Q14) | Commercial (retail, F&B, duty free) | Complete directory, hours, offers | Launch for directory |
| 9 | Ground transport data agreements: Express Rail Link, coach operators, taxi counters, e-hailing pick-up rules | Commercial; landside operations | Fares, timetables, disruptions | Launch for fares |
| 10 | Operational status feeds (Aerotrain, train, shuttle) and queue data (strategy Q6, Q16) | Operations; Immigration liaison | Status and queue information | Later |
| 11 | Contact centre and CRM integration; lost property system; contact volumes by reason (strategy Q4) | Customer experience | Cases, hand-off, deflection measurement | Later; volumes before launch |
| 12 | Payment gateway merchant accounts, FPX and DuitNow enablement, PCI DSS responsibilities | Finance; commercial | Any checkout | Later |
| 13 | Notification channels: WhatsApp Business account, SMS sender, sending domain with SPF, DKIM and DMARC | Marketing; IT | Alerts beyond web push | Later |
| 14 | DPO confirmation, privacy notice in both languages, retention schedule, transfer assessments, analytics policy (strategy Q15) | Legal; DPO | PDPA compliance | Launch |
| 15 | NCII status under the Cyber Security Act 2024 and the applicable security requirements | CISO; legal | Scope of controls and reporting | Before build |
| 16 | LLM provider decision, processor agreement, monthly budget | Digital; legal | AI wording (optional) | Optional |
| 17 | Analytics baselines and Chrome UX Report access (strategy Q5) | Digital | Targets and before-and-after measurement | Before launch |
| 18 | Official network register of the 39 airports (strategy Q7) | Corporate; operations | Replace 27 unverified registry records | Launch |
| 19 | Malay language reviewers for interface and content (strategy Q9) | Corporate communications | Malay copy is a draft throughout | Launch |
| 20 | Current CMS and content API: product, ownership, export of content and media | Digital; IT | Migration and redirects | Before build |
| 21 | Approval of the legacy redirect map (276 old URLs mapped) and old-URL traffic data | Digital | Keep search traffic and bookmarks | Launch |
| 22 | Terminal floor plans as data (CAD, GIS or IMDF) with toilets, lifts, escalators, gates, check-in rows and step-free routes, and a feed of the tenant directory (round eleven placed published listings by area only) | Terminal operations; facilities management; commercial | Exact positions on the floor plans and the places MAHB does not publish | Launch for KLIA |
| 23 | Written approval to show the leadership team's names, biographies and portraits, and a maintained source for them (round eleven used the corporate site's pages of 5 December 2026) | Corporate communications; company secretary | Leadership page that stays current | Launch |
| 24 | Malaysia Airports' own footage of its airports for the key pages' heroes (airline-neutral, with rights for web use), and its photography for Labuan, Pangkor and KLIA's shops | Corporate communications | Replace the three Commons clips and the eleven photo drifts | Before a public launch |

**Assumptions** used in this document [assumption]:

1. MAHB's AODB can publish flight events or snapshots through an integration platform that the web estate may consume, one way.
2. Car park tariffs exist as structured data somewhere in MAHB, even though the public page showed no rate table.
3. Public guidance content may be hosted outside Malaysia; personal data should be held in Malaysia unless a transfer assessment allows otherwise.
4. Passengers do not need accounts for the first release.
5. The web tier runs on `next start` (Node.js) behind a CDN; not a static export.
6. Partners (Fast Track, lounges, transport operators) accept deep links with a referral code before any integrated checkout.
7. English and Bahasa Malaysia are the launch languages; others follow research (strategy Q9).
8. The token and price figures in section 8.6 are estimates until a pilot measures real usage.

---

## 10. Prototype versus production gap list

Size: S (days), M (weeks), L (a month or more for a team). "Launch" marks what must be closed before a public service.

| # | Area | Prototype today [code] | Production requires [proposed] | Size | Launch |
|---|---|---|---|---|---|
| 1 | Flight data | Demo generator behind a server feed with cache, timeout and last-known fallback; the browser reads snapshots through `useFlightFeed()`; the concierge reads the same feed (round five); official stub throws | Agreement, AODB adapter in the BFF, live provider behind the feed, freshness rules | L | Yes |
| 2 | Content management | Typed modules in git; engineers publish | CMS with the same model, bilingual workflow, approvals, audit, pre-publish validation, webhooks, `"use cache"` delivery, shared cache handler | L | Yes |
| 3 | Content coverage | 6 of 39 airports have content files, KLIA only in depth; KLIA rates unverified. Since round ten every airport and section URL is a page, but 269 per language (538 in all) are coming-soon pages that promise what the page will show and hold no facts yet. Since round eleven KLIA's two terminals and Penang have floor plans with every published place and its hours, the map points are mostly published, and upper-case codes redirect (308) | Content from MAHB's owners for every airport, at least at listing depth, so that coming-soon pages turn into real ones; official rate cards; tenant data; spatial data | L | Yes |
| 4 | Model fields | No `validFrom`/`validUntil` on fares, no `reviewBy`, no `Outlet.provenance`, no `Offer`; corporate extensions have no zod schemas | Add the fields and schemas; migrate content | S | Yes |
| 5 | Integration layer | Route handlers for the flight feeds, concierge, health, metrics and CSP reports; feed answers shared-cacheable for 30 s; `/api/flights` `no-store`; in-memory rate limits | BFF service, shared store, breakers, CDN caching, edge and shared rate limits | M | Yes |
| 6 | Notices | Content records; no emergency path | CMS notices with duty-editor role; emergency banner path; status feeds | M | Yes |
| 7 | Parking | Rates unverified at KLIA; demo occupancy; booking links out | Single tariff source with validity; occupancy feed; booking API later | M | Rates yes |
| 8 | Transport | Static fares with dates in names; no disruptions | Operator data agreements; timetables; disruptions | M | Fares yes |
| 9 | Notifications | Demo alerts while a page is open | Notification service, web push first, consent records, other channels later | M | No |
| 10 | Commerce and payments | None | Deep links, then gateway checkout with CSP and PCI review | L | No |
| 11 | Customer service | Contacts and escalation guidance | CRM case API, lost property, agent hand-off | M | No |
| 12 | Concierge | Grounded engine, optional rewording, per-process rate limit | Evaluation set and gates, redaction, processor agreement, spend caps, CMS-driven retrieval | M | If launched |
| 13 | CI/CD | A workflow in the repository (verify, CodeQL, secrets) and Dependabot; run locally in rounds four and five, never on a runner and not run at all in rounds six to nine (VER F7, G7; R4 pilot condition P1, not met) | Pipeline in section 3.5, previews, protected releases, `CODEOWNERS` | M | Yes |
| 14 | Test coverage | Chromium only (the WebKit project has never run); Lighthouse budgets run locally only; no load or visual tests; hooks not unit-tested in a DOM; crawl and measurement scripts in `scripts/qa/`, run by hand; the axe sweep, the pixel check of text over photographs and the layout-shift probes of rounds seven to nine kept outside the repository (section 2.5), and in round ten also the section-URL, motion-state and photo-contrast scripts (VER R10-15), and in round eleven also the per-frame contrast check of the moving heroes, the leadership comparison and the floor-plan spot-check (VER R11-15); one intermittent end-to-end test under four workers (the home's "Try again", 4 of 40, a test-timing problem; round ten's two now pass 40 of 40) | WebKit project run, Lighthouse budgets met, load test of the API layer, crawls, the sweep, the pixel checks and the motion-state check in `scripts/qa/` and in CI, visual regression of the redesigned pages, the intermittent test made reliable | M | Yes |
| 15 | Performance | Round eleven: home 199.5 KB, the map route 206.7 KB (+6.8, the floor plan), every route with a hero component +0.9 to 1.1 KB; 21 of 48 routes at the 170 KB target, none over 250; CSS 39.4 KB; LCP 2.5 s or less on 5 of 12 pages, the seven photo-led ones 3.06 to 3.62 s with the poster or photograph as the LCP element; TBT 200 ms or less on 12 of 12 (the directory 465 → 108 ms); CLS within target on 12 of 12; 228.9 MB of static HTML (VER R11-7, R11-8). Round ten: every route within +1.4 KB gzip of round nine's first-load JavaScript (home 197.4; 22 of 47 routes at the 170 KB target, the network pages 165.0; none over 250), CSS 37.5 KB; LCP 2.5 s or less on 5 of 12 pages (the seven photo-led ones 3.03 to 3.77 s), TBT 200 ms or less on 11 of 12 on a faster machine (the airports directory 355 ms), CLS within target on 12 of 12 (VER R10-7, R10-8); 224.2 MB of static HTML, from the 538 coming-soon pages. Round nine, after the redesign: first-load JavaScript at most 224.0 KB gzip per route (My journey; home 196.8; 17 of 40 routes at the 170 KB target, none over 250); lab LCP 2.5 s or less on 5 of 10 pages (the photo-led first screens 2.89 to 3.35 s), TBT 200 ms or less on 2 of 10 (flight page 466 to 500 ms), CLS within target on 10 of 10; interaction latency over 200 ms in 31 of 45 runs (airport switcher 288 to 480 ms); congested Wi-Fi last measured in round five (2.57 and 2.65 s); no field data (VER N2.5, N2.6, N6). Round five, before it: at most 212.2 KB, 18 of 39 routes at the target, LCP within target on the measured pages (VER G2.4, G2.5) | Fewer Client Components on first screens, `flightPages` out of the root dictionary, lighter fonts and less render-blocking CSS, smaller or later hero photographs, cheaper switcher and mode handlers, budgets agreed and blocking in CI; RUM for Core Web Vitals | M | Yes (R4: speed fell to 3.5) |
| 16 | Hydration gaps | Closed in the fix rounds: input before hydration is kept (0 of 10 lost per case, VER F2.6) and focus moves to the new `h1` after client navigation (A-05, VER section 5) | URL state through `useSyncExternalStore`; focus management in the shell; tests | S | Yes |
| 17 | Layer enforcement | Conventions; `server-only` only in the modules that read secrets; one layer inversion | `server-only`, import-boundary lint rules, move `CORPORATE_SECTIONS` | S | No |
| 18 | Observability and operations | `/api/health`, aggregate metrics in a durable store, CSP reports | Logs, metrics, traces, RUM, synthetic checks, alerting, runbooks, on-call | M | Yes |
| 19 | Disaster recovery | Immutable builds; content in git | Two-region web tier, backups, drills, documented RPO and RTO | M | Yes |
| 20 | Security | Strong static headers; `'unsafe-inline'` scripts; no SAST or DAST | Dependency and code scanning, penetration test by a licensed provider, WAF, HSTS preload decision, CSP reporting endpoint | M | Yes |
| 21 | Privacy and compliance | No server-side personal data; privacy page with device data and a clear button; PDPA intentions | DPO-approved notice in both languages, retention, transfer assessments, breach runbook, NCII scope confirmed | M | Yes |
| 22 | Staff access | None | SSO, MFA, roles, access reviews | S | Yes |
| 23 | Analytics | First-party aggregate counts of hand-offs and of answer states on the board, flight page and parking prices, durable (file or KV); no baselines | First-party, aggregate, consent-aware measurement of the strategy's metrics | M | Yes |
| 24 | Languages | English and Malay; Malay copy and content are drafts | Native review of Malay; further languages after research | M | Malay review yes |
| 25 | Indexing and launch | `noindex` everywhere; prototype labels; legacy redirects implemented and tested | Approval of redirects, indexing switched on, labels removed only for live data | S | Yes |
| 26 | Flight detail for unknown ids | The proxy answers malformed ids, unknown airports and flights not on that day's timetable with a small 404 page, and codeshare numbers with a 308 to the operating flight (`src/lib/providers/flight-route.ts`) | The same check against the live feed's timetable | S | No |
| 27 | Resilience of lazy scripts | Closed in round six (`docs/qa/fixes/round6-access.md`): `retryableLazy` and `retryingImport` (`src/lib/retrying-import.ts`) for the lazy parts that render on load, each inside a `PartBoundary` (`src/components/common/part-boundary.tsx`) scoped to the part, with "Try again" that imports again; `e2e/access-round6.spec.ts` fails every lazy part on the home and on My journey with a saved flight; R4 counts pilot condition P8 as met. The concierge panel still loads its chat with plain `lazy` inside a boundary that shows nothing | The same treatment for the concierge chat | S | No |
| 28 | Photography, video and image delivery | 46 Wikimedia Commons photographs (30 before round ten; 33 photographers) under CC licences or CC0, credited on `/[lang]/credits`, standing in for MAHB's own, with 31 KB left under the folder's 14 MiB test limit; since round eleven three Commons clips (CC BY 3.0 and CC BY-SA 4.0, 9.0 MB with posters) on four key pages and a photo drift on eleven; on coming-soon pages most are regional photographs captioned as illustrative, and some airports still open on the aviation photograph (Pangkor, Labuan, Sibu); served by the built-in optimizer as AVIF or WebP from `.next/cache/images`; one KLIA aerial on four surfaces, the lounges page reusing the guides photograph (R4) (section 2.5) | MAHB's own or licensed photography approved by corporate communications and legal, with model and property releases; renditions behind the CDN or the host's image service; a naming rule for replaced files | S–M | Yes, before a public launch (roadmap, decision 11) |
| 29 | Logo and brand (round ten; full colour only since round eleven) | Malaysia Airports' own logo, traced from the PNG on its website, used at the client's request in a private concept presentation, always in full colour on white, with the "not official" banner, the footer's trademark line and a credit kept; its use not checked against MAHB's brand guidelines (design system section 10.4) | Master artwork and brand guidelines from MAHB's corporate communications; written approval of every use; the "not official" banner removed only when MAHB runs the service | S | Yes |
| 30 | Coming-soon pages (round ten) | 538 prerendered pages, `noindex, follow`, out of the sitemap; promises per section, never facts; regional photographs chosen by a fixed rule; about 260 KB of HTML each, most of it the shared shell | Each page replaced by real content as the CMS fills it (row 3), or retired with a redirect; the shared shell trimmed so that pages without content cost less to build and deploy | M | No |
| 31 | Floor plans (round eleven) | KLIA Terminal 1 and Terminal 2 and Penang drawn by this prototype from MAHB's published listings and facility pages (5 December 2026): every published place inside its published area, labelled approximate, with its source; Langkawi, Kota Kinabalu and Kuching built but not switched on; no toilets, lifts, gates or step-free routes, because none is published; the plan a panel beside a form rather than the page (critique 11-1) | Spatial data from MAHB (row 3; section 9, item 22) imported per terminal, with exact positions and step-free routes; the plan given the page; the candidates switched on with their section pages | M | For KLIA |
| 32 | Leadership (round eleven) | Names, titles, summarised biographies and 28 portraits from MAHB's corporate pages of 5 December 2026, shown with that date and "the list may have changed"; Malay titles and summaries are ours | The CMS's leadership entries approved by corporate communications, with portraits from the media library and Malay text from MAHB (section 9, item 23) | S | Yes |
| 33 | Moving heroes (round eleven) | Three Commons clips attached after `load` and never under reduced motion, Save-Data or a slow connection, with Pause; eleven key pages drift a photograph; the Flights page's phone band gets the desktop clip; the home clip's turn is abrupt | MAHB's own footage under the same loader and budget (section 9, item 24); per-band renditions; real-device LCP before deciding on the 2.5 s target | S | No |

---

*Prepared from the repository as it stood on 18 November 2026; the sections listed under "Updated" were checked again on 21 November 2026, after the fourth fix round, and on 22 November 2026, after the fifth; on 5 December 2026 the sections listed under "Updated" for that date were brought up to the redesigned product and round nine, and then to round ten; on 6 December 2026 those listed for that date were brought up to round eleven. Facts about MAHB's current websites come from the audit files; statements about standards, law and vendor products marked [prior] should be confirmed before they are relied on.*
