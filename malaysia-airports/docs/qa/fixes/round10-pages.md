# Round 10: coming-soon pages, section network pages and dead ends (client request 4)

> "The other links such as transport, parking etc all broken? If not sure just a page to explain what
> it should show, make the pages, do these for any other missing pages as well, and put a visually
> stunning image and put coming soon or something."

No link now leads to a 404, to an empty chooser that reads as broken, or to the bare "not published"
notice. Every airport and section URL is a page: its content where the content layer has it
(unchanged), otherwise a coming-soon page at the same URL. With no airport chosen, the header, the
phone bar and the home tiles lead to a network page for the section.

## Inventory, before and after

| | Before (discovery crawl) | After (build 3, crawl of `next start`) |
| --- | --- | --- |
| Airport x section URLs per language (39 x 9) | 351: 82 answer 200, **269 answer 404** | 351: **all 200** (269 coming-soon pages per language, 538 in all) |
| Where a missing section's link went | `/airports/not-published?airport=…&section=…` (plain notice) | The real URL, `/en/kch/parking` (coming-soon page). The old notice URL answers **308** to it (`src/proxy.ts`) |
| Header and phone-bar items with no airport | `/airports?then=…` (the 39-airport chooser; 36 of 39 choices then ended at "not published" for transport and parking) | Network pages: `/flights`, `/facilities` (At the airport), `/shop-dine`, `/transport` (Transport and parking); also `/map`, `/lounges`, `/parking` |
| `/en/parking`, `/en/transport`, `/en/flights` typed | 404 | 200, network page (in the sitemap) |
| Section navigation and overview cards | Only sections with content; airports with none showed no cards | Every section; the ones without content marked "Coming soon" (dashed, hollow dot, "Coming soon" for screen readers) |
| Changing airport on a section page | The section if it existed there, else silently the overview | Always the same section (its coming-soon page where it has no content); on a network page, that section at the chosen airport |
| Search "kuching parking" | Gap result linking the notice | Same honest result ("…: not published"), linking `/kch/parking` |
| Concierge "lounge at Bario" | "Our sources do not publish {what} at Bario yet." | "Our sources do not publish any lounges at Bario yet." (`engine.ts` passed `category` instead of `what`) |
| Typed addresses (`/contact`, `/about`, `/faq`, `/careers`, `/news`, `/lost-property`, `/special-assistance`, `/arrivals`, `/kul/departures`, `/klia`, `/ms/parkir`, …) | 404 | 307 to the page that answers them (35 network shortcuts, 9 airport shortcuts; `src/lib/seo/shortcut-redirects.ts`) |
| Crawl, both languages | 468 pages, 0 broken | **1,028 pages, 0 non-200**; every one of the 624 airport x section URLs (plus 78 overviews) 200; 538 carry the coming-soon hero |
| Unknown airport (`/en/zzz/parking`) | 404 | 404 (unchanged) |

## Design

**Coming-soon page** (`src/components/coming-soon/coming-soon-page.tsx`, one server component for
every section, airport and language):

1. A full-bleed photograph (`HeroMedia`, left scrim, preloaded, credited) that settles from a slight
   zoom on first paint (`@starting-style`, motion only where allowed; no new keyframes, no client
   code). A gold "Coming soon" pill with a breathing dot, the kicker (airport type and place:
   "Domestic airport · Mukah, Sarawak"), the title ("Parking at Kuching", Malay "Parkir di Kuching"),
   one honest line, a gold "What is ready now" anchor and "Where to check today". When the photograph
   is not of the airport itself, a caption says so ("Illustrative photograph: …").
2. **What this page will show**: four promises per section with icons (car parks; rates and a
   calculator; paying and booking; accessible bays and charging…), rising in on load. A STOLport note
   where the airport is one (no fuel, kiosks or car parks are promised for a rural airstrip).
3. **Why it is not here yet**: the prototype's rule (only first-hand, checked content) and a link to
   the airport's own list of gaps where `about-this-prototype` has one.
4. **Ready now for {airport}**: the overview, each section with content, the transit basics page
   where it exists; the flight board carries "Demonstration data".
5. **Where this page is ready**: the nearest three airports with that section, as photo cards (their
   own photographs only; otherwise a gradient with the section's line icon).
6. **Where to check today**: the airport's page on the official website only where the source
   registry has one (KLIA, Penang), otherwise the group site with "The group site, not a page for this
   airport"; the group phone line from the content layer; "Ask a question" (concierge).

Metadata: own title ("Parking at Kuching: coming soon"), description, canonical, en/ms/x-default
alternates, `noindex, follow`; not in the sitemap (it lists sections from `airportSections`). Same
header, airport bar, section navigation (the section marked current and "Coming soon"), breadcrumbs
and phone bar as every airport page. The concept-prototype banner is untouched.

**Network page of a section** (`src/components/coming-soon/section-hub.tsx`, seven routes
`src/app/[lang]/{flights,facilities,map,lounges,shop-dine,transport,parking}/page.tsx`): a
photographic hero ("Across Malaysia Airports", title, lead, "Choose your airport" with the shared
airport picker, which continues to the section); for Flights the demonstration-data callout; **Ready
now** ("3 airports have this in full today"): photo cards in a bento grid for the ready airports the
library has photographs of, with links to each ready section (Transport, Parking chips on Transport
and parking), then "Also ready" as compact cards; **Coming soon** with the count, every other airport
grouped Peninsular Malaysia / Sabah, Sarawak and Labuan, each a dashed tile marked "Coming soon" that
opens its coming-soon page; and why some airports are coming soon. Indexable, in the sitemap.

Navigation (`src/components/shell/sections.ts`): `sectionHref` and `sameSectionPath` return the real
URL; `primaryNavHref` with no airport returns the item's network page (`PRIMARY_NAV[].hub`); the
active marker covers the network pages (`activePrefixes`); the phone bar marks Flights on `/flights`.
`hasSection` and `SectionAvailability` still mean "content exists"; "coming soon" is the separate
`isComingSoon` (a known airport without that section).

## Content model

`src/components/coming-soon/coming-soon-model.ts` (server only) holds everything the pages say: the
four promises and icons per section, the photograph per airport and section, `readyItemsFor`,
`airportsReadyFor` (nearest first, great-circle distance from the registry coordinates),
`officialLinkFor`, `groupPhone`, `gapsHrefFor` and `airportIntro`. It states no fact the content layer
does not hold: no hours, prices, operators or schedules. The copy is one dictionary namespace,
`comingSoonPages` (`src/lib/i18n/features/coming-soon.ts`, English and Malay, server-only: added to
`SCOPED_NAMESPACES`, so the client dictionary does not grow), plus three short strings in
`shellExtras.comingSoon` for the navigation. Malay follows the glossary ("Akan datang", "Ruang menunggu
(lounge)", "Parkir"), with plurals on `other`.

Static generation: every section route lists all 39 airports (`allAirportParams`) and keeps
`ensureStatic = 'navigation'`; an airport with its own page renders it as before, any other known
airport renders the coming-soon page, an unknown or non-canonical code is a 404 (`ComingSoonRoute`).
No clock, no random values, no page-level Suspense; the h1 is in the first flush (checked in the
HTML of the hub and coming-soon pages: before every hidden segment).

## Photographs

No photographs added. Every hero comes from the library, under the rule that a photograph is either
of the airport itself or of Malaysia in general (`coming-soon-model.test.ts` checks all 312 pairs):

- Airports with photographs use them, chosen per section so their pages differ: Langkawi (terminal,
  paddy fields, beach, Eagle Square, Sky Bridge), Kuching (terminal, waterfront), Penang shops and food
  (George Town street), Kota Kinabalu shops and food (satay); otherwise the airport's own hero.
- Other airports use the library's Malaysia-wide photographs (`place: 'my'`): the window-seat view
  over the islands, and for shops and food nasi lemak or satay, alternating between airports.
- Network pages: Flights `apron-night`, At the airport `klia-t1-roof`, Terminal maps `klia-t1-aerial`,
  Lounges `klia-t1-canopy`, Shops and food `nasi-lemak`, Transport and parking `klia-ekspres`, Parking
  `penang-bridge`, each with the "Illustrative photograph" caption and its credit.

Regional photographs (Sarawak, Sabah, the east coast) would give the 34 airports without their own
photographs more varied heroes; that needs a photo pass under `docs/design/photography.md` (open).

## Tests changed, and why

The client's request deliberately changes where these links lead; each test now asserts the new
behaviour. None was skipped, deleted or loosened.

| Test | Was | Now |
| --- | --- | --- |
| `src/components/shell/sections.test.ts` "covers every airport and every section" | Missing sections link to `notPublishedPath` | Also asserts every link is `sectionPath(airport, section)` |
| same, Subang test | `/airports/not-published?airport=szb&section=parking`; no airport `/airports?then=flights` | `/szb/parking`; no airport `/flights` (transit `/facilities`); no primary nav item leads to `/airports` |
| same, switching airport | Same section if it exists, else the airport home | Always the same section; on `/parking` the section at the new airport |
| same, new | — | `notPublishedRedirectPath` (308 target) for known, unknown section and unknown airport |
| `src/lib/search/search.test.ts:343,352` | Gap hrefs to the notice | `/kch/parking`, `/lgk/transport` (titles unchanged: "…: not published") |
| `src/lib/i18n/i18n.test.ts` | — | `comingSoonPages: []` in the scoped-namespace reader map (required by its type: no client reads it) |
| `e2e/map.spec.ts` status test | Missing pairs answer 404 with "Page not found" | Every pair 200 on first and repeat request; coming-soon pages titled "…: coming soon"; KCH/LGK/SZB transit keep their own page; more than 200 coming-soon pages; `/en/zzz/parking` still 404 |
| `e2e/shell.spec.ts` A-07 | Tile "Parking: not published for Subang" → notice URL | "Parking: coming soon for Subang" → `/en/szb/parking`, the coming-soon hero, the phone line |
| `e2e/shell.spec.ts` A-05 | Home "Shops and food" → `/en/airports` | → `/en/shop-dine` (focus assertions unchanged) |
| `e2e/ask-round6.spec.ts:278-280` | Gap result href to the notice | `/en/kch/parking`, `/en/lgk/transport`, `/ms/kch/parking` |

New: `src/components/coming-soon/coming-soon-model.test.ts` (photographs never another airport's,
copy for every section in both languages, ready items and nearest airports only where content exists,
official airport link only where registered, every airport either ready or coming soon on each
network page) and `src/lib/seo/shortcut-redirects.test.ts` (every shortcut lands on a page in both
languages, is temporary, and never shadows a page or a legacy rule). `e2e/access-round6.spec.ts:123`
is about the accessibility page's own "Not published yet" anchor and did not change.

## Measurements

Production builds with `NEXT_DIST_DIR=.next-pages-prod` (three builds).

| | Before (build 1) | After |
| --- | --- | --- |
| Build time | 34 s (compile 8.5 s; 366 pages in 8.5 s) | Build 2, cold cache, machine shared with other agents' servers: 100 s (compile 15.0 s; 925 pages in 52 s). Build 3, warm cache: 43 s (compile 1.3 s; 925 pages in 19.5 s) |
| Static HTML files / total | 348 files, 72.55 MB | 907 files, 211.4 MB |
| One coming-soon page | — | 255 to 270 KB raw, 48 KB gzip; about 200 KB of it is the shell and the airport layout that every airport page carries (the overview is 311 KB) |
| One network page | — | 246 to 274 KB raw |

- **Types, lint, unit tests**: `tsc` clean, ESLint clean, Vitest 46 files, 641 tests passed.
- **Crawl** (both languages, every internal link plus all 702 airport x section URLs and the 14
  network pages): 1,028 pages, 0 non-200, 0 internal 404. Redirects checked: the notice URL 308s to
  `/en/szb/parking`, `/ms/kul` (unknown section) and `/en/airports` (no airport); `/en/contact` 307
  to `/en/help/contact`; `/ms/parkir` to `/ms/parking`; `/en/kul/arrivals` to `/en/kul/flights?dir=a`.
- **E2E** (`next start`, desktop and phone): shell, map, ask-round6, smoke, concierge, trust,
  transport, commerce, layout-round4: 324 passed, 16 skipped (by design), 2 failed before the A-05
  update and pass after it (6 of 6). Platform, polish-round5, verify-round6/7, flights,
  flight-round5, access-round6, services-redesign2, ask-round4, handoffs: 294 passed, 11 skipped,
  1 failed under 4 workers (`access-round6` item 1 on phone, the home's saved-flight retry; not
  touched by this change) and passed 15 of 15 when repeated.
- **axe** (WCAG 2.0/2.1/2.2 A and AA) on 18 pages: coming-soon pages for KCH, MKM, SZB, BBN
  (STOLport), LGK, TGG and TWU across parking, lounges, transport, flights, shop-dine, facilities and
  transit; the KCH overview with its coming-soon cards; the network pages for parking, transport,
  flights, shop-dine, facilities, map and lounges; English and Malay, light and dark: **0 violations**.
- **Text over the photographs** (each text box against the 95th-percentile luminance of the
  photograph and scrim under it, text hidden, 1440 and 390, same 18 pages): lowest **6.31:1**; with
  the phone photo band below, lowest 6.77:1 at 1440 and 9.16:1 at 390. The credit pill is the
  existing HeroMedia component on its own backdrop.
- **CLS, 4x CPU** (`scripts/qa/layout-shift.mjs`, 6 runs each, 390 and 1440): `/en/kch/parking`
  0.0036 / 0.0004, `/ms/mkm/lounges` 0.0067 / 0.0009 (the header airport switcher, the same on every
  airport page), `/en/transport` 0 / 0, `/ms/flights` 0 / 0. Before the hero change below, one run in
  six of `/ms/flights` at 1440 measured 0.08: the page is painted while its HTML is still parsed and
  the hero's words stood on its bottom edge, so later lines pushed the title up. The words now hang
  from the top (`HERO_TOP`), and 12 further runs measured 0.
- **First-load JS**: +0.3 KB gzip on every route against the brand and map pass's figures (home
  196.8 → 197.1, help 169.9 → 170.2, credits 170.0 → 170.3, airports 178.9 → 179.2); the network
  pages load 165.0 KB, less than the corporate pages. No new dependency.
- **Looked at**: a coming-soon page (`/en/kch/parking`, `/ms/kch/parking`, `/en/szb/parking`,
  `/ms/szb/parking`, `/ms/mkm/lounges`) and network pages (`/en/transport`, `/ms/parking`,
  `/en/shop-dine`, `/ms/transport`, `/ms/flights`) at 1440 x 900 and 390 x 844, light and dark,
  English and Malay, and the KCH overview's cards. After build 3 the phone hero gained a band of the
  photograph above the words (`max-md` margin, static); checked on the dev server at 390 in both
  themes, with the contrast figures above.

## Open

- Upper-case airport codes (`/en/KUL`) still answer 404: Next.js matches redirect sources without
  case, so a rule `/en/KUL` would also catch `/en/kul`. It needs a case-sensitive check in
  `src/proxy.ts` with a matcher that does not run the proxy on every airport page.
- `/klia` goes to `/kul`, not `/kul?t=T1`: KLIA without a terminal is never presented as Terminal 1.
- The KCH, LGK and SZB transit pages are reachable from the section navigation and listed as "Transit
  basics" under "Ready now"; the tab is still marked "Coming soon" because the airport-specific
  transit content is not there (the meaning of `SectionAvailability` is unchanged).
- Regional photographs for the airports without their own (see Photographs).
- The static output grew by 139 MB of HTML (538 pages of about 260 KB). Most of each page is the
  shared shell and airport layout; trimming that would help every page, not only these.
