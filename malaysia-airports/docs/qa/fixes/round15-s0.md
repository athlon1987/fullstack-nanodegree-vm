# Round 15, foundation stream S0 fix log

Spec: `docs/design/round15-spec.md` (binding; its section 10 wins over older text). S0 owns the files listed under S0
in spec 7.2 and lands before streams A, B and C. Owner decisions D-1 to D-18: every default accepted (spec 9.2). The
four accepted mockup deviations win over the spec (Help tiles 106 px on phones; the Help menu's large column titled
"Get help"; the phone Transport answer card; the phone Transport controls).

Each S0 step appends its own section below.

## S0.2, S0.4, S0.6: site tree, redirects, dictionaries

13 December 2026. Build `NEXT_DIST_DIR=.next-r15s01 next build`, served by `next start -p 3715`
(`METRICS_STORE=memory TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`).

### Files

New (all S0's, spec 7.2):

| File | What |
|---|---|
| `src/lib/nav/site-tree.ts` | The site tree: every destination, its one label, menus, phone Menu, footer, home grid, display order, `airportNav`, the resolvers. Client-safe. |
| `src/lib/nav/site-tree.server.ts` | `navData()`, `siteTreeInventory()`, `treePagePaths()`, `indexablePaths()`, `isSingleAirportPicker()`. Server only. |
| `src/lib/nav/section-order.ts` | `SECTION_DISPLAY_ORDER`, `SECTION_GROUPS`, `SectionId`, `inDisplayOrder` (re-exported by `site-tree.ts`; its own module so `sections.ts` can use it without a cycle). |
| `src/lib/nav/nav-data-context.tsx` | `NavDataProvider` and `useNavData()` (client). |
| `src/lib/nav/has-meeting-page.ts` | `hasMeetingPage`, `meetingAirports`, `MEETING_ROW_IDS`, `meetingRowFacts`. Server only. |
| `src/lib/nav/faq-href.ts` | `faqHref`, `faqTopicPath`. Client-safe. |
| `src/lib/nav/reach.ts` | The BU-3 depth model used by CM-T1 (`reachDepths`, `DEPTH_BUDGET`). |
| `src/lib/seo/round15-redirects.ts` | The 4 moves (`ROUND15_REDIRECTS`, `REDIRECT_SOURCES`, `MOVED_HELP_TOPICS`, `round15Redirects()`). No imports, loaded by `next.config.ts`. |
| `src/lib/i18n/features/{shell,home,airport,help}.ts` | Empty feature dictionaries for A, A, B and C (see "Dictionaries"); ownership passes to those streams. |
| Tests | `src/lib/nav/site-tree.test.ts`, `offered-sections.test.ts`, `site-tree.completeness.test.ts` (CM-T1), `has-meeting-page.test.ts`, `faq-href.test.ts`, `src/lib/seo/round15-redirects.test.ts`, `e2e/round15-redirects.spec.ts` (CM-T4) |

Changed: `src/components/shell/sections.ts` (`offeredForContent`, `transferNotes`, `isOffered`, `OfferedSections`,
`SECTION_HUBS.transit = '/transit'`, exported `HUB_SECTIONS` with Transit, `sameSectionPath` rewritten for D-7,
`PRIMARY_NAV`, `primaryNavHref`, `isPrimaryNavActive` marked `@deprecated`), `sections.server.ts` (`offeredSections`,
`offeredSectionMap`, `airportsOffering`), `sections.test.ts`, `src/lib/seo/site-routes.ts` (sitemap from the tree),
`seo.test.ts`, `next.config.ts` (the 4 redirects), `src/lib/i18n/en.ts` and `ms.ts` (`siteNav` and the four feature
namespaces). Nothing else; no other stream's file is touched.

### The site tree's public API (read this instead of the code)

Hrefs never carry the locale: pass them to `LocaleLink` / `localeHref`. Labels come back translated when you pass a
translator (`getT(lang)` on the server, `useT()` on the client).

**Availability data.** `NavData = { offered: Record<slug, SectionId[]>, meeting: slug[] }`.

```ts
// Server (any Server Component, metadata, sitemap, tests):
import { navData } from '@/lib/nav/site-tree.server';
const nav = navData(); // offered: offeredSections() for all 39 airports; meeting: ['kul', 'pen', 'bki']

// Client: a layout mounts the provider once (stream A in the root layout; B may also mount it in the
// airport layout until I1), then any Client Component reads it.
import { NavDataProvider, useNavData } from '@/lib/nav/nav-data-context';
<NavDataProvider value={navData()}>{children}</NavDataProvider>
const nav = useNavData(); // EMPTY_NAV_DATA without a provider: every link stays a network link
```

**One context for every resolver.** `NavContext = { t, nav, selection?, officialSiteUrl? }`. Leave `selection` out for
the server HTML (network links); pass the remembered airport after hydration (the swap keeps every item and size).
`officialSiteUrl` is the source registry's `mahb-airports-site` URL (`useShellData().officialSiteUrl` on the client);
without it the "Malaysia Airports website ↗" item is left out.

**Resolved models** (labels and hrefs, ready to render):

| Function | Returns | Used by |
|---|---|---|
| `siteMenuModels(ctx)` / `menuModel(id, ctx)` | `MenuModel { id, label, columns: { id, title, large, items: NavLink[] }[] }` for `flights`, `at-airport`, `guides`, `help` | A1 header menus |
| `phoneMenuModel(ctx)` | `PhoneGroupModel { id, label, preview?, titleHref?, rows: NavLink[] }[]` (4 menus, `more`, `about-site`) | A2 phone Menu |
| `footerModel(ctx)` | `FooterColumnModel { id, title, items: NavLink[] }[]` (6 columns) | A3 footer |
| `homeGridModel(ctx)` | `TileModel { key, label, name, icon, href, section? }[]` (9 tiles, D-12) | A6 home |
| `airportNav(slug, nav, { terminal? })` | `AirportNav { airport, overview, sections: { id, labelKey, tileLabelKey, icon, href }[], meeting, missing, changeAirportKey }` | B1 Sections panel, B3 hub grid and "Not in this prototype yet" line, A4 off airport pages |
| `meetingLinks(ctx)` | `{ airport, label, href }[]`: one link when the chosen airport has a page, else KLIA · Penang · Kota Kinabalu | the Meeting row anywhere (guides' "Meeting someone at", C4) |

`NavLink = { key, label, href, node?, section?, external?, yourAirport?, links? }`. `links` is set only on the Meeting
row with several airports: render `label` ("Meeting someone at:") then one link per entry. `yourAirport` marks the
chosen airport's board, hub or overview row. `section` lets a client mark the current page.

**Single hrefs.** `nodeHref(id, ctx)`; `sectionLinkHref(section, { nav, selection })` (network rule: into the chosen
airport where it offers the section, else the network link); `networkSectionHref(section, nav)` (picker, or straight
to the one airport that offers it: `shop-dine` -> `/kul/shop-dine` today, computed); `airportsOfferingIn(nav, section)`
(the airports a picker lists, registry order); `isSingleAirportSection(section, nav)`; `meetingPath(slug)`.

**Choosing an airport (D-7).** `sameSectionPath(pathname, next, nav.offered, nav.meeting)` from
`src/components/shell/sections.ts`: the same section at the new airport where it is offered (a flight detail counts as
Flights, an outlet as Shops and food, `/meeting` as Meeting where the new airport has one), otherwise the new
airport's hub; from a national picker that section or the hub; from anywhere else the hub. `null` only for an unknown
airport. KLIA is chosen with terminal All; a terminal passed in `next` is kept as `?t=`.

**Data, for code that needs ids.** `SITE_NODES` / `NodeId` (every destination; `siteNode(id)`), `SITE_MENUS`,
`PHONE_MENU`, `FOOTER_COLUMNS`, `HOME_GRID`, `GUIDE_NODES`, `HELP_TOPIC_NODES`, `CORPORATE_NODES`, `ABOUT_SITE_NODES`,
`SECTION_NODE`, `MAIN_AIRPORTS` (`kul, pen, bki, kch, lgk, szb`), `AIRPORT_COUNT` (39), `SECTION_DISPLAY_ORDER`,
`SECTION_GROUPS`, `menuForPath(pathname)` (the category of a page), `nodeForPath(pathname)`.

**Labels.** `nodeLabel(id, t, form)`: `'label'` is the destination's one label (its h1, tile and Sections name, P11);
`'menu'` is the P11 menu form where it differs ("Find a flight" for `/flights`, "All travel guides", "Help centre");
`'tile'` adds Malay soft hyphens (U+00AD after "Pener", "Kemu" and "Peng" in Penerbangan, Kemudahan, Pengangkutan). `stripSoftHyphens(text)` compares tile
text with labels and accessible names. `airportName(slug, lang)` is the place name ("KLIA", "Kota Kinabalu"). Section
h1s must equal `t(siteNode(SECTION_NODE[id]).labelKey)` (PG-T5). The hub's "Not in this prototype yet: {sections}."
line takes the `missing` labels lower-cased (`toLocaleLowerCase(lang)`), joined with ", ".

Example: the At the airport menu, server HTML and after hydration with Penang chosen:

```ts
menuModel('at-airport', { t: getT('en'), nav }).columns.map((c) => c.items.map((i) => i.href));
// [['/kul','/pen','/bki','/kch','/lgk','/szb','/airports'], ['/map','/facilities','/kul/shop-dine','/lounges','/transit'], ['/transport','/parking']]
menuModel('at-airport', { t, nav, selection: { airport: 'pen' } }).columns.map((c) => c.title);
// ['Choose an airport', 'In the terminal', 'At Penang']   (first column now starts "Penang · Overview", Your airport)
airportNav('bki', nav).sections.map((s) => s.id); // ['flights','facilities','lounges','transit','transport','parking']
airportNav('bki', nav).missing;                   // ['map', 'shop-dine']
```

**Other helpers.** `faqHref({ topic, id })` (`src/lib/nav/faq-href.ts`) is the only way to link a question: kept
topics `/help/{topic}#{id}`, moved ones `/about-this-prototype#{id}`, `/privacy#{id}`, `/accessibility#{id}` (no 308
hop). `hasMeetingPage(slug)` / `meetingAirports()` (server) decide the meeting pages; `MEETING_ROW_IDS` and
`meetingRowFacts(content, offered)` are the row rule `meetingRows` must agree with. `offeredSections(slug)`,
`offeredSectionMap()`, `airportsOffering(section)` (`sections.server.ts`) and `transferNotes(notes)` (`sections.ts`).

### S0.2: offeredSections, verified (LN-T5)

The rule is `offeredForContent(content, { hasFlights })` in `sections.ts` (client-safe, pure); `offeredSections(slug)`
in `sections.server.ts` reads the content. Spec 2.5 asked for the predicate "in `sections.ts`"; that file must stay
free of content, so the rule is there and the reader is beside `airportSections` (the existing split).

| Airport | Offered (display order) | Transit from |
|---|---|---|
| KUL | 8: flights, map, facilities, shop-dine, lounges, transit, transport, parking | 3 inter-terminal options; 2 transit notes (`kul-t1-transit-hotel`, `kul-inter-terminal-landside`); 1 immigration note (`kul-autogate-mdac`) |
| PEN | 6: flights, map, facilities, lounges, transport, parking | none (no transfer fact) |
| BKI | 6: flights, facilities, lounges, transit, transport, parking | `bki-sabah-immigration-arrival`, `bki-sabah-entry-slip`, `bki-domestic-departure-documents` |
| KCH | 2: flights, transit | `kch-domestic-departure-documents` |
| LGK, SZB and 15 more board airports | 1: flights | — |
| 18 airports (PKG, MKZ, ...) | 0 | — |

Corrections to the spec's figures: KLIA has **1** immigration note that counts, not 2 (`kul-departing-immigration-citizens`
is a suggestion, which the page and the rule both leave out); the result (KUL offers Transit) is the same.
`sectionsForContent` is unchanged (snapshot in `offered-sections.test.ts`) and `legacy-redirects.test.ts` passes
unchanged. The transit page's simple view and the rule agree (`transferNotes`; the test also reads the page's filter).

### S0.2: other changes

- `SECTION_HUBS.transit = '/transit'`; `HUB_SECTIONS` (now exported) gains `/transit` -> transit. `sectionHref('transit', null)`
  is `/transit`, which answers 404 on S0's branch until B5 builds the picker (see "Expected failures").
- `sameSectionPath` rewritten for D-7 (above). Its third parameter accepts the old `SectionAvailability` too (a
  superset), so today's header compiles and behaves sensibly until A4 passes `nav.offered`.
- `PRIMARY_NAV`, `primaryNavHref`, `isPrimaryNavActive` carry `@deprecated` (I2 deletes them once A1 no longer imports them).

### S0.4: redirects and the sitemap

- `next.config.ts` `redirects()` = `round15Redirects()` (first), legacy, shortcuts. curl on port 3715, both locales:
  `/{en,ms}/help/about-this-site` -> 308 `/{lang}/about-this-prototype`; `/help/privacy` -> 308 `/privacy`;
  `/help/accessibility` -> 308 `/accessibility`; `/corporate/contact` -> 308 `/{lang}/help/contact#corporate-office`;
  a query survives (`/en/help/privacy?x=1` -> `/en/privacy?x=1`); `/help/privacy` without a locale -> 307 `/en/help/privacy`
  (proxy) -> 308. `/en`, `/ms`, `/en/kul`, `/ms/kul`, `/en/help`, `/en/help/baggage`, `/en/help/contact`,
  `/en/about-this-prototype`, `/en/privacy`, `/en/accessibility`, `/en/shop-dine`, `/en/pen/transit`, `/en/facilities`: 200.
- No chains: no legacy or shortcut destination was one of the four sources, so none needed re-pointing; the test
  `round15-redirects.test.ts` now fails if one ever does, and checks that no legacy or shortcut rule matches a source.
- Sitemap: `sitemapPaths()` is the tree's indexable pages (`indexablePaths()`), with an explicit exclusion list
  (`SITEMAP_EXCLUDED` + `SITEMAP_REDIRECT_SOURCES` + computed not-offered pages and single-airport pickers,
  `sitemapExclusions()`). **153 -> 150 paths (306 -> 300 URLs)**: removed `/corporate/contact`, `/help/accessibility`,
  `/help/about-this-site`, `/help/privacy`, `/shop-dine` (one airport offers it), `/pen/transit`, `/lgk/transit`,
  `/szb/transit`; added `/transit`, `/accessibility/statement`, `/kul/meeting`, `/pen/meeting`, `/bki/meeting` (from the
  tree, before their routes exist; SU-T6 is expected to pass from I1). Checked in the served `/sitemap.xml` (300 `<loc>`).
  The sitemap no longer walks the route folders at build time (`staticRoutePaths()` stays for the tests); it is still `○`.
- Tree classification today: 150 indexable, 4 utility (journey, search, offline, design system), 1 single-airport
  picker (`/shop-dine`), 273 not-offered section pages, 5 redirects.
- "Pickers offered at one airport ... `noindex`": the picker pages are B's (`hubMetadata` in
  `src/components/coming-soon/section-hub.tsx`) and `next.config.ts` cannot compute it (no aliases or content there),
  so S0 provides `isSingleAirportPicker(section)` and B5 applies it (request below).

### S0.6: dictionaries

- New main-dictionary namespace `siteNav` (EN and MS, keys equal by type): `menus`, `columns` (incl. "Get help",
  "At {airport}"), `preview` (the phone Menu's level-1 lines, worded as in the mockup the owner saw), `labels` (every
  destination's one label, incl. the D-18 renames: Travel guides / Panduan perjalanan, Delayed or damaged bags / Bagasi
  lewat atau rosak, Packing and bags / Mengemas dan bagasi, Company overview / Gambaran syarikat, Display settings /
  Tetapan paparan), `tiles` (soft hyphens written as `\u00AD`: `Pener\u00ADbangan`, `Kemu\u00ADdahan`, `Peng\u00ADangkutan`), `home.explore`,
  `phoneMenu`, `footer` (column titles, "{phone} (group line)", Back to top), `localNav` (Sections / Bahagian, Flights,
  landmark names, Everything at, Change airport, Your airport, "Not in this prototype yet: {sections}.", "What we have so
  far"), `airportButton` (Choose airport, Change / Tukar, the three accessible names), `chooser` (incl. "KLIA ·
  Terminals 1 and 2"), `shared` (Sources and dates, What the labels mean, What we have not checked at {airport}, Back
  to {parent}, the credits line's Photograph(s) / Video / Credits / Photo credits for this page).
- Old keys are kept (`nav.plan` "Plan your journey" is still read by today's header; I deletes unused keys).
- The streams' new feature namespaces (spec 7.2: `features/shell.ts`, `home.ts` for A, `airport.ts` for B, `help.ts`
  for C) are created empty and wired as `shellPages`, `homePages`, `airportPages`, `helpPages`, because the main
  dictionaries are frozen after S0; each stream fills its own file. They are not scoped: `SCOPED_NAMESPACES` is in
  `src/lib/i18n/index.ts` (A's), so B and C ask A to scope a server-only namespace.

### Decisions taken (spec "should" items and gaps)

1. **Transport "a fare or a time"** counts a journey time, a frequency or published hours. Penang's six options have
   no structured fare or journey time, only frequencies (bus 102 every 75 min, 401E, 306); the strict reading would
   drop Penang's Transport, contradicting spec 2.5's "PEN 6", the Penang hub template and `transport-pen-car-rental`.
2. **Lounges** counts lounge, hotel and rest facilities (spec 2.5 "lounge or rest facility"; 3.8 lists hotel and rest
   names on Lounges). No airport changes today.
3. **Meeting rows** (`meetingRowFacts`): flight = offers Flights; getting there = offers Transport; short-stay parking
   = offers Parking; where to wait = a `meeting`/`landing` note (not a suggestion) or a published map; food = a `dine`
   outlet before security; facilities = offers Facilities; assistance = an `assistance` facility or note. KUL 6, PEN 5,
   BKI 4, KCH 1: pages at KUL, PEN, BKI as specified.
4. **"Help" and "Help centre"**: the home tile, `/help`'s h1 and the phone Menu title say "Help"; the spec's menu and
   footer tables say "Help centre". Modelled as `/help`'s label "Help" with the menu form "Help centre", like the P11
   forms; the lead should confirm it as a fourth P11 exception (NV-T4).
5. **Malay Lounges label "Ruang menunggu"** (not today's "Ruang menunggu (lounge)"): the tile must fit two lines at
   320 px (LG-T3) and the one label rule puts the same text in the h1. For the native editor.
6. **Phone level-1 preview lines** follow the mockup ("Find a flight, boards, meeting someone", "Maps, facilities, shops,
   lounges, transit, transport, parking", "Departing, security, arriving and 8 more", "Notices, contact, assistance, ask
   the concierge"), which the owner saw; the spec's shorter lines were placeholders.
7. **Meeting row with an airport that has no page** (Kuching chosen) still names the three airports, as with none chosen.
8. **NavData on the client** goes through a context in `src/lib/nav` (S0's) rather than `ShellProvider` (A's), so
   both A and B can read it without editing each other's files.
9. **CM-T1 as a unit test that passes now**: until the three new route files exist it asserts that exactly their pages
   (`/accessibility/statement`, `/transit`, the 3 meeting pages) are missing and everything else holds; with the routes
   present it asserts every tree page renders. It is never vacuous and needs no skip.
10. **CM-T4 e2e** is in `e2e/round15-redirects.spec.ts` (S0's; S0.1 writes `round15-completeness.spec.ts` in parallel,
    so I may fold it in). The "target in view" half needs C1's `#corporate-office` and is checked from I1.

### Ownership check of the step list (spec 7.2, asked of S0.2)

Every step of 7.4 touches only its own stream's files, with these points to watch (none needs an ownership change):

- Feature dictionaries: solved by S0 wiring the four new namespaces (above). Scoping a namespace needs A's
  `src/lib/i18n/index.ts`: B and C ask A.
- `NavDataProvider` must be mounted by a layout: A1 in `src/app/[lang]/layout.tsx`; B1 may mount it in
  `src/app/[lang]/[airport]/layout.tsx` meanwhile (nested providers with the same value are harmless).
- C2's corporate pages use the airport scroll mode: `ScrollChrome` (A's after S0) must select the mode from an
  attribute C can set in its own layout (`data-page-type`, S0.3), not from a list of paths in A's file.
- A3's footer breadcrumb replaces the content-area breadcrumbs, which live in B's and C's pages: each stream removes
  its own; A derives the footer trail from the path with the tree (`nodeForPath`, `airportName`, `nodeLabel`).
- A7 moves My needs to `/journey`: it imports B's needs component (no edit).
- `src/components/corporate/corporate-sections.ts` (C) still lists `/corporate/contact`; C1 removes it with the page.
- `src/components/home/journey-actions.ts` and `notice-strip.tsx` (A, deleted in I2) now link Transit to `/transit`.

### Measurements

- Unit tests: 78 files, 1,128 tests, all pass (HEAD: 72 files, 1,073 tests; +6 files, +55 tests).
- Depth model (CM-T1, nothing chosen): phone maximum 4 (the 14 news articles: Menu › More from Malaysia Airports ›
  Media centre › article), desktop maximum 3 (outlets, STOLport hubs). Spot checks equal spec 2.9 (`/transit` phone 3,
  desktop 1; `/kul/meeting` phone 3; `/kul/shop-dine` phone 1).
- Build: 928 static pages generated; `/sitemap.xml` and `/robots.txt` stay `○`; the four redirect sources' routes still build (`/[lang]/corporate/contact` until C1 deletes it).
- Budget script: not run for these steps; they change no page's layout (S0.1 owns the script and the baseline).

### Tests run

- `npx tsc --noEmit`, `npx eslint` (changed files and `src/lib/nav`, `src/lib/seo`, `src/lib/i18n`): 0 errors.
- `npx vitest run`: 78 files, 1,128 passed.
- e2e on port 3715, 2 workers: `smoke.spec.ts` + `shell.spec.ts` 100 passed, 4 skipped (their own device skips),
  0 failed; `round15-redirects.spec.ts` 2 passed, 2 skipped (desktop only); `corporate.spec.ts` +
  `round14-type.spec.ts` 106 passed, 5 skipped, 3 failed (expected, below). Rebuilt with the final tree (the empty
  feature dictionaries added) and re-run: `smoke` + `shell` + `round15-redirects` 102 passed, 6 skipped, 0 failed;
  the curl checks above repeated with the same results.

### Expected failures in other streams' specs (for integration)

| Old test | Why | Owner | Replacement |
|---|---|---|---|
| `e2e/corporate.spec.ts:31` (row `/en/corporate/contact`; fails the test at `:57` in both projects) | `/corporate/contact` is a 308 to `/help/contact#corporate-office` (D-16) | C | `e2e/round15-redirects.spec.ts:19` (308 and Location); C1 checks the landing |
| `e2e/round14-type.spec.ts:341` (`/corporate/contact` in the path list of the test at `:337`, desktop) | same | A | same |
| Link crawls (`scripts/qa/crawl-static.py`, SU-T6) | `/transit` (home "connections" tile, `notice-strip.tsx`), and `/transit`, `/accessibility/statement`, `/kul|pen|bki/meeting` in the sitemap answer 404 until B5 and C5 | B, C | SU-T6, expected to pass from I1 |
| CM-T1 full form | waits for the 3 route files | B, C | `site-tree.completeness.test.ts` switches to the full check by itself |

### Requests for integration and for the streams

- **A1/A2/A3/A4**: mount `<NavDataProvider value={navData()}>` in the root layout; render menus, phone Menu, footer
  and home grid from `siteMenuModels` / `phoneMenuModel` / `footerModel` / `homeGridModel` (server HTML without
  `selection`, swap after hydration with it); the chooser calls `sameSectionPath(path, next, nav.offered, nav.meeting)`
  and lists `MAIN_AIRPORTS` first; the airport button off airport pages opens B's `SectionsSheet`.
- **A5**: `faqHref` in `src/lib/search/documents.ts:413` and `src/lib/concierge/knowledge.server.ts:63`.
- **B1/B3**: the Sections panel and the hub grid both from `airportNav(slug, nav)`; the "Not in this prototype yet"
  line from `airportNav(...).missing`.
- **B4**: `transit/page.tsx` should filter its notes with `transferNotes(content.guidesNotes)` (one rule with the
  predicate); `faqHref` in `journey-content.ts:80` and `transport-data.server.ts:29`.
- **B5**: the meeting route's `generateStaticParams` from `meetingAirports()`, its guard `hasMeetingPage(slug)`, and
  `meetingRows` agreeing with `meetingRowFacts`; the pickers list `airportsOffering(section)`; `hubMetadata` sets
  `robots: { index: false, follow: true }` when `isSingleAirportPicker(section)` (`/shop-dine` today).
- **C1**: remove `about-this-site`, `privacy` and `accessibility` from `HELP_TOPICS` (their FAQs keep their ids and
  move to the pages `faqHref` names); delete `corporate/contact/page.tsx` and its `CORPORATE_SECTIONS` entry; `faqHref`
  in `who-handles.tsx:48`, `help-search.tsx:79`, `help/page.tsx:74`.
- **I**: delete `PRIMARY_NAV` and its helpers, the old nav keys once unused (`nav.plan`, `nav.atAirport`, `nav.transport`,
  `nav.corporate`, `shell.menu`, `shell.footer.*`, `footer.*` that the new footer does not read), and decide on scoping
  `homePages` / `helpPages`.
- **Lead**: confirm decision 4 ("Help" / "Help centre") and decision 5 (Malay "Ruang menunggu").

### Unfinished

Nothing in S0.2, S0.4 or S0.6. CM-T1's full form and SU-T6 pass from I1 by spec 7.3.
