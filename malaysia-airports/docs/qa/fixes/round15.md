# Round 15 fix log: integration (I1 + I2)

Spec: `docs/design/round15-spec.md` (binding; section 10 wins over older text). This log folds the four stream logs
(`round15-s0.md`, `round15-a.md`, `round15-b.md`, `round15-c.md`, all kept as they are) into the integrated branch:
what the merge did, the I1 checklist (spec 7.3), every "Requests for integration" and "Unfinished" item of the four
logs with what was done, the I2 deletions, the old assertions rewritten, and the checks on the integrated build.

14 December 2026. Main working copy, branch `claude/mahb-airport-website-h870v8`. Builds `NEXT_DIST_DIR=.next-r15i1`
(after the merges and the wiring), `.next-r15i2` (after I2) and `.next-r15i3` (after the last fixes), each served by
`next start -p 3750` (`METRICS_STORE=memory TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`). `MA_DEMO_ALERT` unset
(round 15's default, `home`).

## Merge

| Step | Commit | Conflicts |
|---|---|---|
| `git merge --no-edit r15-b` (stream B, worktree `/home/user/r15-b` at `be8b41a`) | `1abf21a` | none |
| `git merge --no-edit r15-c` (stream C, worktree `/home/user/r15-c` at `d037f90`) | `be8221a` | none |

Stream A and S0 were already on this branch. Both worktrees were clean and are removed with `git worktree remove`
after this commit; the branches `r15-b` and `r15-c` stay.

## I1 checklist (spec 7.3)

| Item | Done | Proof |
|---|---|---|
| A4's chooser seam wired to B's `SectionsSheet` | `airport-switcher.tsx`: in the button's "sections" state (an airport chosen, not on an airport page) the button toggles a new `sections` overlay (`overlay-store.ts`: `OverlayName` gains `'sections'`, `overlays.openSections`); `SectionsSheet` is lazy (`retryingImport`), rendered only in that state, with `id` (the button's `aria-controls`), `currentPath`, `triggerRef` (focus returns to the button) and `onClose`. `aria-expanded` follows the sheet in that state, the chooser otherwise; the chevron turns when open. The phone Menu's airport row (`menu-sheet.tsx`) has the same three states: "Choose airport" (opens the chooser), "KLIA · Sections" (closes the Menu, opens the sheet), "Change airport" on airport pages. While the sheet is open the sticky header sits above the page (`r15-a.css`, z-index 45). | `round15-shell` AX-T10 (the TODO(I1) replaced): sheet named "KLIA sections" in the header, `aria-expanded` / `aria-controls`, 8 section tiles to `/en/kul/…`, last link "Change airport", Escape closes and refocuses, "Change airport" opens "Go to an airport", axe clean; phone: Menu row "KLIA · Sections", modal sheet, first link focused, "Change airport" on `/en/kul/transport` |
| A6's home stub replaced by B's `DeparturesPreview` | `src/app/[lang]/page.tsx`: `<DeparturesPreview follow heading="at" className="home-departures" />`; `home-departures-stub.tsx` and its `homePages.departures` keys deleted | `round15-home` (HO-T1, the preview's 5 rows, BU-6g one preview) |
| Every footer and menu target answers 200 | | `crawl-static.py`: 932 pages, 3,008 unique links, **0 broken, 0 missing anchors, 0 redirected, 0 non-200**; `round15-completeness` NV-T2 (menus and footer in the server HTML, every target 200) |
| Meeting predicate and `meetingRows` agree | `has-meeting-page.ts`: `MeetingContent` takes `airport` too; new `dinePlacesBeforeSecurity(content, offered)` (the directory's dine places before security, when Shops and food is offered), which the food row counts (B2's request 1); `meeting-rows.server.ts` uses it and shows the food row only when it is a fact. `meetingAirports()` is unchanged: `kul`, `pen`, `bki` | `meeting-rows.test.ts` (food counts at KUL, 7 rows counted), `has-meeting-page.test.ts` (KUL's rows equal every `MEETING_ROW_IDS`), `round15-sections` meeting pages |
| CM-T1 green | `site-tree.completeness.test.ts` in its full form (every `ROUND15_ROUTES` route exists, none missing, meeting pages for kul / pen / bki only) | vitest |
| SU-T6 green | | `crawl-static.py` as above; `canonical.py`: 300 sitemap pages plus the 8 new routes, one canonical each in the head and the Link header, hreflang alternates, self-canonical; the sitemap's 300 URLs list `/accessibility/statement`, `/transit` and the meeting pages and none of the 4 redirect sources; `search-index.mjs`: 1,050 documents, 20 templates × 39 airports, 1,156 pages, 282 anchors, **0 broken, 0 missing** (after the script fix below) |
| CM-T7 green | `knowledge.server.ts`: the concierge links a guide section by its bare id (`/guides/{slug}#{id}`, C4's ids); `documents.ts`: the site disclaimer document links `/about-this-prototype#limits` and the demonstration notice is skipped (`SITE_NOTICE_IDS`) | `round15-completeness` CM-T7 (spec 2.10 anchors, redirect fragments, search index anchors, EN and MS); `links-round15.test.ts` (no `#section-`) |

## Requests for integration and unfinished items from the four logs

Every request of the four logs, with what was done. "Stream" means the stream did it before the merge (checked on the
merged build).

| From | Request | Done |
|---|---|---|
| S0 | `data-notice-id`, `data-block="departures-preview"`, `data-page-type` values, `PageType` on home / notices / airport / directory / corporate | Stream (checked: `PageType` in `[lang]/page.tsx`, `notices/page.tsx`, `[airport]/layout.tsx`, `shop-dine/page.tsx`, `corporate/layout.tsx`) |
| S0 | I: delete `PRIMARY_NAV` and its helpers and the old nav keys | Done (I2 below) |
| S0 | I: delete round 14's airport sticky rules in `globals.css` | Done: `[data-airport-tabs]` scroll padding, `[data-airport-chrome]` / `[data-airport-header-skeleton]`, S0.3's step-aside `[data-airport-page]:has([data-flight-page])` rules |
| S0 | Lead: decisions 4 ("Help" / "Help centre") and 5 (Malay "Ruang menunggu") | For the lead (not the integrator's to decide) |
| A | BU-T8's phone Menu row count | `round15-budgets.spec.ts` `countControls`: a level's rows are the distinct `li` holding a visible link (Help's level 2: 12 rows plus its title link) |
| A | I1: wire `SectionsSheet`; replace `HomeDeparturesStub` | Done (checklist) |
| A | I2: dictionary keys left without a reader; `journey-empty.tsx`; `route-airport-chip.tsx` | Done (I2) |
| A | S0 / lead: BU-6a counts the bottom bar's five 12 px labels on every phone page | Done in the script for now: `[data-mobile-bar]` is not small print (it is persistent navigation, like the banner). **The lead should confirm this exemption** (it is a budget decision made by the integrator) |
| A, B (1), C (C5 2) | S0's `Tile`: no `aria-label` that only strips soft hyphens (axe label-content-name-mismatch on Malay tiles) | `tile-grid.tsx`: the `aria-label` is set only when `name` differs from the label once soft hyphens are ignored; `shared-parts.test.tsx` (a Malay tile has none; "KLIA overview" keeps its name) |
| A | Lead: decision 3 (the unset button's name "Choose airport") | For the lead |
| A | `/concierge` first screen 19 / 15 and 23 / 18 (BU-2) | Not changed: the spec's own blocks overrun (A's decision 5). For the lead |
| B (1, 2), B4 (2, 3), B6 (2), C (1, 10), C3 (6) | The budget script: text and links inside a closed `<details>` and inside `hidden` count as shown; same-page fragment links read as repeats; Pause copies | `round15-budgets.mjs`: `hiddenByAncestor` treats the `hidden` attribute and a closed `<details>`'s content (not its summary) as hidden; in-page `href="#…"` links are not repeats (BU-6e); a Pause counts only when rendered (BU-7a); header comment updated. `round15-budgets.spec.ts` BU-T11 counts rendered Pause controls the same way (the board's Pause sits in the phone or the desktop toolbar; the other layout's copy is `display: none`) |
| B (5) | A4: the quiet "Change" on airport pages | Stream A (checked: "Change airport" in the menu row and the header on airport pages) |
| B (6) | A6: the preview on the home | Done (checklist) |
| B (7), B (8), B4 (4), B2 (5), B6 (5), C (8), C3 (7), C5 (8) | Dead files, keys and CSS | Done (I2) |
| B4 (1) | `SourcesDisclosure` notes slot (Parking's "What our sources say" inside the one Sources disclosure) | `sources-disclosure.tsx`: `notes?: { heading; content; id? }`, rendered before the groups (`data-sources-notes`); parking page moved its block into it (`data-sources-say`, labelled by `parking-sources-say`); test in `shared-parts.test.tsx`; `polish-round5`, `round15-sections`, `transport` specs read it there |
| B4 (3), C (3), C3 (5) | A: the footer on short pages joins the first screen | `[lang]/layout.tsx`: `main` is at least `100svh − header − 2rem` tall (was `60dvh`), so the footer starts below the first screen on short pages |
| B2 (1) | Count the food row from the directory | Done (checklist, meeting) |
| B2 (2) | An `untilFound()` helper | `src/components/common/until-found.ts` (React 19.3 writes `hidden="until-found"` from the string); `outlet-directory.tsx` uses it; test in `shared-parts.test.tsx` |
| B2 (4) | A: the hero's flight field could use `FlightSearchBox compact` | Not taken: A's hero has its own field (spec 3.2 block 1), already without scope sentence or examples |
| B2 (6) | C5: a credits group for the airports directory's photographs | Stream C (`/credits#for-airports`) and the photo list now has one source: `src/components/airport/airports-media.ts` (`airportsPhotoIds()`), read by `/airports` and `credit-groups.server.ts` |
| B2 (5) | Delete `coming-soon-model.ts`'s photo and promise helpers | **Not done**: `coming-soon-model.test.ts` and `coming-soon-photos.test.ts` test them as round-10 and round-11 behaviour that the coming-soon template still uses in part; cutting them needs B to say which parts the round-15 template keeps. Its hubs test was rewritten (below) |
| B6 (1) | No-JS local nav: without JavaScript the airport layout's Suspense boundary stays outlined | **Not done**, analysed: in the production HTML the airport layout's boundary is emitted as `<template id="B:2">` with its content in `<div hidden id="S:2">` (1,402 bytes) moved by the inline `$RC` script; so are the banner's language switch (S:1), the footer breadcrumb (S:3) and the footer language switch (S:4). The cause is not size (shrinking the Sections panel to its closed state did not change it: the panel's content now renders only once opened) but that these boundaries read the params or the pathname and so resolve after the shell. Fixing it means moving the local nav out of the params-reading boundary (a layout change in B's and A's files). `polish2-round10.spec.ts:31` stays failing until then |
| B6 (3), B4 (5) | Lead: KLIA Transit 358 / 452 px over (BU-1) | For the lead |
| B6 (4) | Lead: BU-6b against Transport's tag per option row | For the lead |
| B6 (6) | Run F-T12 and S-T7 on a quiet machine | Not run quietly here (the suites below ran beside each other); for the verification step |
| B (3), B (4) | Lead: short hubs ~200 px over at 390; the three allowed About links | For the lead |
| B2 (7) | Lead: shops first view ~90 / 150 px over at 390 | For the lead |
| C (2) | `.tile-name { overflow-wrap: anywhere }` in globals.css | Done (and C's scoped copy in `r15-c.css` removed) |
| C (4) | Lead: help topic first screen counts | For the lead |
| C (5) | `helpPages` in `SCOPED_NAMESPACES` | `i18n/index.ts`; `i18n.test.ts` allowed map `helpPages: []` |
| C (6) | One set of local-nav styles for `.corp-nav` and B's `.local-nav` | `globals.css`: shared `:is(.local-nav, .corp-nav)` rules for the bar, name, actions, Sections button, panel, surface (`max-height: var(--sections-max-h, var(--corp-panel-max-h, 80dvh))`), grid, dim, desktop surface, forced colours and a reduced-motion block for `[data-local-nav] *`; the two copies in `r15-b.css` and `r15-c.css` removed |
| C (7) | `PageCredits` into the shell's `CreditsSlot` on the corporate overview | **Not done**: A3's `CreditsSlot` is a component a page renders, not a layout slot a layout fills, so moving C's call changes nothing; the condition of the request is not met |
| C (9) | Lead and S0: BU-6e and BU-7b against the spec's own blocks | Same-page anchors no longer count (above); BU-7b for the lead |
| C3 (1) | A: the search index links every notice as `/notices#{id}`; skip the site notice | Done (CM-T7 row) |
| C3 (2) | S0's `Tile` aria-label | Done (above) |
| C3 (3) | Lead: Arriving guide length; the Malay immigration guide | For the lead |
| C3 (4) | B: meeting pages the Arriving guide links | Present (crawl 0 broken) |
| C4 (concierge) | Bare section ids | Done (CM-T7 row) |
| C5 (1) | One home for the credits page's groups | `src/components/home/home-media.ts` (`homeMediaIds`, re-exported by `home-sections.tsx`) and `airports-media.ts`; `credit-groups.server.ts` reads both instead of repeating the rules |
| C5 (3) | A: `/corporate` in the search index (CM-T6) | Present (`"href":"/corporate"` in `/en/search/index.json`) |
| C5 (4) | B: keep `#kind-calm-room` and `#kind-assistance` | Present (crawl: 0 missing anchors) |
| C5 (5) | A: the Design system link leaves the footer | Present (no `/design-system` in the footer) |
| C5 (6) | Shared controls' 12 px hints | 14 px in ink: `switch.tsx` hint `type-body-sm text-ink`, `segmented-control.tsx` hint `type-body-sm`, `preferences-controls.tsx` "Saved on this device" `type-body-sm text-ink`; C's override in `r15-c.css` removed |
| C5 (7) | A: a partial `ma:preferences:v1` record is replaced by the defaults | `preferences.ts`: `PREFERENCE_DEFAULTS`; `PreferencesSchema` merges a partial object over the defaults before checking it; `storage.test.ts` partial-record cases |
| A (CSP) | The inline scripts the report-only CSP hashes | `inline-scripts.ts` holds every inline script (`PARKING_OTHER_DATES_SCRIPT`, `MAP_DIRECTIONS_OPEN_SCRIPT`, `AIRPORTS_MAP_OPEN_SCRIPT` moved from `parking-answer.tsx`, `map-explorer.tsx`, `airport-directory.tsx`; the unused `EARLY_MODE_SCRIPT` removed); `next.config.ts` hashes them |

### Found by the integrated build and fixed here

| What | Cause | Fix |
|---|---|---|
| CM-T8: 57 of 550 fact records "not on any page" (52 KLIA facilities, 4 lounges, 1 Kota Kinabalu bus) | B4's rows write an official location in readable words ("CONTACT PIER DOMESTIC, CPD-3-A03" reads "Gates, Contact Pier, domestic area (lots CPD-3, Level 3), lot CPD-3-A03") and a name and its destination as two parts ("BAS.MY bus S08 · KK Sentral"); the fixture keeps the raw strings. Three were real losses: the two KLIA Terminal 2 Travel Club Lounge listing places (lots S3-2-A06 and S6-3-ATH01a), folded into the curated Travel Club Lounge with their lots dropped, and Seal & Go's door numbers | `lounge-groups.server.ts`: a listing place folded into a record on the same side keeps its location in `listedAt`, shown in the lounge's Details ("Malaysia Airports lists it at {places}.", EN and MS draft); `kul-t1.ts`: Seal & Go's location keeps "(door 1)" and "(door 8)" (EN, MS); `e2e/support/round15.ts` `recordOnPage`: a record is still found by its words when its name (brackets ignored) and every word of its location, lot codes included, are within 600 characters of each other (a lot code written short, "& L35", may read in full, "MTB-5-L35"). Ids alone still do not count (S0's rule) |
| `search-index.mjs`: 20 broken template links (`/map/facilities` …) | the script took every three-letter link of `/en/airports` for an airport; the shell's menus link `/en/map` (Terminal map) | the script keeps a slug only when the index has an `airport:<slug>` document (39) |
| `round15-content` "one fact, one answer" (C's) | read round 14's parking matrix, which B4 replaced | reads the car park's rate line in "What our sources say" |
| BU-T11 "2 Pause controls" on `/en/kul/flights` | counted the board's hidden layout copy | counts rendered controls (as the script) |
| Malay tile names split inside a word on the hubs and the home ("Pener­bangan", "menunggu", "perjalanan" at 320 px and at 360 px with 125 % text: `round14-type:257`, `layout-round4:128`), and the 390 px home 26 px wider than the window at 200 % device text (`access-round6:318`) | my first answer to C's request 2 made `.tile-name { overflow-wrap: anywhere }` global (it lowers every name's min-content width, so names broke even where they fit); and a tile cell's automatic column let one long word widen the cell past the screen | `globals.css`: a tile cell's one column is `minmax(0, 1fr)` and the tile `min-width: 0`; the tile is a size container and its name keeps `overflow-wrap: normal` unless the tile is narrower than 3 of its own em (about 1.9 at 200 % device text, 3.8 at 125 % on a 360 px phone, 4.4 at 320 px), where a word too wide for the tile breaks (`break-word`); `ms.ts` `siteNav.tiles` gains "Ruang menung­gu" and "Panduan perja­lanan" with soft hyphens (`site-tree.ts`: Lounges and Travel guides read their tile text there; EN unchanged; `site-tree.test.ts` updated); C's scoped `anywhere` stays in `r15-c.css` for its grids under text spacing |
| `/ms` 2 px wider than the window at 1280 px with 200 % device text (`access-round6:315`) | the footer column link "Penyata kebolehcapaian" (the new statement page) is one word wider than its column | `footer-directory.tsx`: a column row is at most its column wide and breaks a too-long word as a last resort |
| No `BreadcrumbList` on any airport page (`shell` A-30 on `/en/kul/parking`; spec 2.7 "breadcrumb JSON-LD stays in the page") | B removed the content-area breadcrumbs (spec 3.1) and the JSON-LD went with them; the network pages emit their own | `footer-links.tsx` `FooterBreadcrumb`: on an airport path the trail emits its own `BreadcrumbList` (Home › KLIA › Parking, the same names as the visible trail) |

## I2: deletions

**Files: 82** (`git rm`; each had no importer, proved by an import-graph walk from every route, layout, test and
script, re-run after the deletions: only 2 scripts outside the graph remain, `render-brand-assets.mjs`, run by hand,
and `service-worker.ts`, compiled by its own entry).

- The spec's I2 list: `airport-bar.tsx`, `section-nav.tsx`, `journey-modes.tsx`, `mode-quick-actions.tsx`,
  `prototype-note.tsx`, `scope-chips.tsx`, `glance-panel.tsx`, `who-handles.tsx`, `provenance-legend.tsx` (its last
  use was a design-system specimen; spec BU-6c allows no legend, so the specimen went with it). `notice-strip.tsx`,
  `home-ops-status.tsx`, `departing-now.tsx`, `journey-teaser.tsx`, `shop-dine-strip.tsx` and
  `concierge-questions.tsx` were already gone.
- The streams' lists and the rest of the graph: airport `airport-flight-search`, `airport-flight-tools(-lazy)`,
  `airport-header`, `airport-title`, `notices-status`, `ops-line`; coming-soon `section-hub`; commerce
  `directory-notes`, `kind-icons`, `lounge-card`, `rail-cue`, `rest-explainer`, `terminal-sections`, `open-status`;
  common `all-details`, `more-on-phones`, `page-header`, `prototype-gaps-link`; corporate `brand-statement`,
  `business-area-card`, `contact-channel-list`, `contact-views.server`, `corporate-header`, `corporate-images`,
  `corporate-nav`, `fact-list`, `link-out-card`, `media-list`, `missing-fact`, `page-section`, `section-index`,
  `tabs-scroller`, `traffic-table`; facilities `facilities-directory`, `facility-card`, `facility-quick-finds`,
  `place-listing`, `service-place`; flights `airline-facts`, `journey-empty`, `ops-status-section`; guides
  `guide-card`, `guide-index`, `guide-steps`, `next-step-cards`, `page-hero`, `reading-layout`; help `contact-list`,
  `copy-link-button`, `escalation-ladder`, `faq-accordion`, `moved-questions`, `official-links`; home
  `board-preview`, `home-departures-stub`, `journey-actions`, `saved-flight-card`; parking `car-park-card`,
  `car-park-list`, `car-park-list-url`, `parking-calculator-url`, `parking-price-matrix`; shell `route-airport-chip`;
  transport `terminal-transfers`, `touts-warning`, `transfer-card`, `transport-glance`, `transport-option-card`,
  `transport-planner`, `transport-planner-url`, `transport-table`; ui `visually-hidden`.
- **Exports without a reader:** `PRIMARY_NAV`, `PrimaryNavItem`, `primaryNavSection`, `primaryNavHref`,
  `isPrimaryNavActive` (`sections.ts`); `DisruptionHelp`; `OutletFacts`, `OutletSources`, `Fact`
  (`outlet-details.tsx`; `OutletWhere`, `LOT_CODE`, `keepCodes` stay); `guideGroups`; `GUIDE_GROUPS`, `GuideGroupId`,
  `START_HERE_GUIDE`, `GUIDES_HUB_IMAGE`.
- **Dictionary keys: 730 leaves** without a reader in EN and in MS (main dictionaries and 13 feature files), 1,036
  ranges, 1,640 lines. Found by a script over every `t()` / `t.count()` call, key prefixes built with template
  strings, quoted key paths and aliased sub-trees; deleted with a TypeScript-AST script so each leaf and every emptied
  parent went in both languages. After the deletions the same script finds **0 unused of 3,082 leaves**.
- **CSS:** `globals.css` round 11's `[data-airport-tabs]` scroll padding; round 2 / 14's `[data-airport-chrome]` and
  `[data-airport-header-skeleton]`; S0.3's step-aside rules for `[data-airport-page]:has([data-flight-page])`; the
  saved-flight height block, `[data-saved-flight-slot]` and `.saved-flight-size`; `[data-more-on-phones]`; the two
  duplicated local-nav copies (above). `r15-c.css`: `.legal-intro-note`, `.legal-pair`, `.legal-card-icon`,
  `.credits-source-line`, the `.tile-name` and shared-control overrides. Kept on purpose: `[data-page-breadcrumbs]`
  (the service frame and the design-system page use it), the scrim and stagger utilities, `[data-selected]`.

## Old assertions rewritten (old → new)

Each listed expected failure of the four logs, rewritten in place to round 15's behaviour with a "Round 15 (spec …,
I2)" comment, or answered by a stream's named replacement.

| Test | Was | Now |
|---|---|---|
| `shell.spec.ts` A-01 (3 sizes), the full banner test, A-05 `/en/guides` | round 14's compact bar, the overview banner, the guides index's timeline card | one `[data-local-nav]` at most 48 px; one local nav on the overview and every section and no round-14 band; `/en/guides` → `/^Departing/` → `/en/guides/departing` |
| `smoke.spec.ts` remembered choice, `/airports` | "KUL" header button; old directory order | Penang chosen: the button opens the sheet, "Change airport" opens the chooser with PEN current; `/airports`: search after the h1 and before the photographs, a photograph on the first screen |
| `handoffs.spec.ts` B-01, D-02, D-05, D-09, A-14 | Services and the ops status on the hub; the Fast Track card; the gaps line; the banner name; "unless marked otherwise" | no Services, no `[data-ops-service]`, no "Status not available" on the hub; Fast Track rows `kul-t1/t2-fast-track` with the booking site; one `[data-sources]` with "What we have not checked at KLIA"; local nav "Pulau Pinang", the Malay directory link, the preview without the English name; every `[data-entry]` one tag |
| `round14-proportion.spec.ts` grids | hub, section and guide grids that left | the four round-15 grids left (`home-airports`, the leadership board and management, `map-unplaced`, the directory) with a comment; the 768 test on `home-airports` |
| `round14-motion.spec.ts` M-T2, M-T6, M-T8 | reveals on the hubs and sections | `NO_REVEAL_PAGES` (hubs, KLIA sections) assert 0 reveals; M-T6 on `/en/help` `ul[data-reveal].help-rows` and the home's `home-airports`; M-T8 on `/en` |
| `round14-type.spec.ts` corporate mark, quick actions, help h2, "Coming soon", corporate tabs | round 14's tabs and badges | the Sections panel's current tile mark (2 px inset ink); `main ul[data-tile-grid] .tile-name`; one h2 size above 17 px on Help, Guides, About; no uppercase or letter-spaced labels and no "coming soon" on `/en/pkg`, `/ms/pkg`, `/en/pkg/flights`, `/ms/pen/shop-dine`; the corporate local nav (2 items, one row, ≤ 52 px at 1280 and 1440) |
| `speed-round5.spec.ts:213` | the "My needs" link lands where its control will be | no `[data-needs-link]`; "Personalise these steps" (`details#needs-control`) opens while the chunks fail and stays in view once they load |
| `ask-round4.spec.ts:33`, `:63` | the price matrix row and card; the FAQ as a button | the rate line in "What our sources say"; the desktop row and the phone row each mark 3 prices "not verified"; the FAQ is a native disclosure; the measured hand-off sits in the rate rule |
| `round14-alert.spec.ts:327` (en, ms) | the status card's counts and the filter form | the example is a section outside every list, no status card, no severity filter (`round15-content` A-T11 checks the order and the rows) |
| `round14-logos.spec.ts:128` (×2), `:190` | the logos as an open section | the closed group (h2 with the count), opened before reading its 51 lines; L-T4 opens the group before scrolling, so its lazy marks are requested |
| `screens-round13.spec.ts:150`, `:224` | 6 Board columns at 1440; the "Coming up" count | 4 columns at 1280 and wider (C1 decision 6); no status card, the 2027 fare's row is `announced`, not "In effect now" |
| `access-round6.spec.ts:57`, `:144` (×3), `:152` | the home's saved-flight "Try again"; the hub's statement and "Not published yet" chips | the home keeps its content and tiles with every lazy chunk failing and has no saved-flight card (My journey's test keeps the retry); the hub's 4 chips move focus, `#statement` is the row to the statement page, no `#not-published`; the statement's sentences on `/accessibility/statement` |
| `layout-round4.spec.ts:235` | the statement inside `/accessibility#statement` | the same sentences, review date and contact on `/accessibility/statement`; the hub's row links there |
| `guides.spec.ts:65`, `:96`, `:204` | Transit's old h1 and the "Changing terminals" block; Penang's planner link; a Fast Track heading | h1 "Transit", the block only on Transport, a terminal change links `/en/kul/transport#between-the-terminals`; Penang: one honest line and "Connecting at KLIA?"; Fast Track is a row with its description and booking hand-off, no "Show N more" or "All details" |
| `polish-round5.spec.ts`, `transport.spec.ts`, `round15-sections.spec.ts` (parking sources) | "What our sources say" as its own disclosure | inside `[data-sources]` (`[data-sources-say]`, 4 rate lines) |
| `sections.test.ts`, `section-agreement.test.ts` (PRIMARY_NAV) | the primary nav's links | the site tree's network links never `/airports`; `sectionLinkHref` honest per airport; the home grid tiles against the at-airport and Flights menu items (6 or more compared) |
| `coming-soon-model.test.ts` hubs | `HUBS` | the national pickers: `airportsOffering`, the picker copy keys |
| `access-round6.spec.ts:261` (2 widths) | the home's saved-flight card before counting type sizes | no card; the preview shown; still at most 8 sizes |
| `handoffs.spec.ts` D-08 | the gate step's live Aerotrain service line | spec 3.8 Transit block 3 / AP-TS4 removes the status box: the step tells the Aerotrain route and the bus fallback, and no `[data-ops-service]` |
| `guides.spec.ts` D-02 | (first rewrite) the row without opening its kind | the row reached by its fragment, which opens its kind's group |
| `layout-round4.spec.ts:72` (map on a phone) | the drawing at y ≤ 300 and 60 % of the first screen | the 48 px local nav (2.4) and the viewer bar (3.8 Terminal map block 3) sit above it: y ≤ 348 and half the first screen |
| `polish-round5.spec.ts:84` | every `[data-rate-line]` in main | the shown ones: the closed "Other dates" estimate repeats the chosen car park's line only when opened |
| `round14-motion.spec.ts` M-T2 shop-dine, M-T3, M-T6 | the directory had no reveal; more than 300 reveals in the sitemap's HTML; the help centre's grid below the fold | B2's directory groups reveal (`data-reveal-group`), so `/kul/shop-dine` expects decided reveals (the outlet page none); 80 reveals over 300 pages (> 40); M-T6 on About's steps |
| `round14-proportion.spec.ts` leadership, map | both leadership grids at once; the map's unplaced cards | each leadership grid with its switch option chosen; grid 18 left (spec 3.8 Terminal map block 5: rows) |
| `round14-type.spec.ts:324` | the guides index's h2 above body size | spec 3.18's "4 small headings" at body size, the help centre's and About's above it |
| `round14-type.spec.ts:257` (hub tile names), `:165` (header ink) | a break at a soft hyphen counted as a broken word; the rule's colour read once | a break at U+00AD is the designed hyphenation point (as `layout-round4` counts it); the colour read again until the button's transition has ended |
| `shell.spec.ts` A-01 (local nav locator, flight h1), A-13, A-24 | `[data-local-nav]` (now also an `aria-hidden` placeholder); the flight h1 at ≤ 200 px; the section tab row; per-card source notes | `nav[data-local-nav]` at most 48 px; ≤ 248 px (spec 3.7 blocks 1 and 2 add the local nav and "‹ Flights"); the local nav on one row (≤ 52 px, no sideways scroll) at 1280 and 1440; the citations in the one `[data-sources]` marked `lang="en"` |
| `speed-round5.spec.ts:215` (second rewrite) | "Personalise these steps" opening while the chunks fail | the placeholder keeps `#needs-control` while they fail; once they load, the closed disclosure opens |
| `site-tree.completeness.test.ts` (CM-T1) | the partial form | the full form (above) |

## Measurements

- **Route table** (build `.next-r15i2` against S0.1's baseline build of HEAD `93494fd`): every old route keeps its
  marker (`○` / `●` / `◐` / `ƒ`); new `/[lang]/transit`, `/[lang]/[airport]/meeting`, `/[lang]/accessibility/statement`
  as `◐` with their listed paths `○`; `/[lang]/corporate/contact` gone (a 308). 932 static pages. Shops and food keeps
  `ensureStatic = 'navigation'`.
- **Dead code:** 82 files and 7,749 lines deleted; 730 dictionary leaves (1,640 lines); about 390 lines of CSS.
- **Budgets** (`round15-budgets.spec.ts`, desktop project: build `.next-r15i1` for the first 64 page tests, build
  `.next-r15i3` for all 128, the same figures; 53 of 118 page tests fail a binding check). Most are the overruns the
  streams named for the lead; the one that is new on the merged build is marked:
  - Hubs at 390 with nothing chosen: BU-2 20 / 19 (KUL, EN and MS). **New on the merge:** the bottom bar's Flights
    goes to `/flights` when no airport is chosen (spec 2.6, "Flights follows the chosen airport, else `/flights`"), so
    it and the hub's Flights tile are two destinations; with KLIA chosen it is 19 / 19. For the lead: let the bar
    follow the airport page, or allow 20.
  - BU-6d About links 4 / 3 on PEN, BKI, KCH (B's request 4).
  - Short hubs KCH BU-1 1,950 / 1,800 (EN) and 2,019 / 1,950 (MS) (B's request 3).
  - Pangkor BU-2 16 / 15 at 390.
  - The board and the flight page: BU-6a 12 px runs 2 to 4 per screen (the board's times and codes); the flight page
    BU-1 3,663 / 3,600 (EN) and BU-2a 5 / 4 groups.
  - Map: BU-1r 1.2 (1440 / 390 ratio) and 14 px muted runs 12 to 14 per screen (the place list).
  - Facilities BU-2 21 / 18 (390), 25 / 24 (1440); Transport BU-6b 4 to 6 tags (B's request 4); Parking 12 px 4 and
    14 px muted 13 per screen at 1440 (the desktop table); Shops BU-1 4,138 / 4,100 and 4,450 / 4,400 (B2 request 7)
    and BU-2a 5 / 4; the outlet page BU-6h "not published" without who to ask (1 to 2); Lounges BU-1 4,162 / 4,100,
    4,444 / 4,400 and BU-6e 1 repeat; Transit BU-1 4,764 / 4,400 and 5,157 / 4,700 (B6 request 3); the Flights
    picker BU-2 21 / 15 and 32 / 18, BU-2a 5 / 4; Help BU-6e 2 to 3; a help topic BU-2 17 / 15 and 20 / 18 (C's
    request 4); the concierge BU-2 18 / 15 and 22 / 18 (A's decision 5); About this prototype BU-6d 4 and 6 / 3 and
    BU-6h 1; leadership BU-7b 4 and 8 photographs on the first screen; news BU-2 19 / 18 at 1440; the Arriving guide
    BU-1 4,786 / 4,500 and 5,270 / 4,850 (C3 request 3).
- **Pause controls (BU-7a):** one rendered per page on every listed page at 390 and 1440 (BU-T11 after the fix).

## Tests run

- `npx tsc --noEmit`: 0 errors. `npx eslint`: 0 problems. `npx vitest run`: **99 files, 1,303 tests, all passed**
  (the concierge property test timed out once at 5 s while an e2e suite ran beside it; alone it passes, 68 of 68).
- `crawl-static.py` (932 pages, 3,008 links): 0 broken, 0 missing anchors, 0 redirected. `canonical.py`: 300 sitemap
  pages and 8 new routes, one canonical each, hreflang alternates. `search-index.mjs`: 0 broken, 0 missing.
- Builds: `.next-r15i1` (after the merges and the wiring), `.next-r15i2` (after I2), `.next-r15i3`, `.next-r15i4`,
  `.next-r15i5`, `.next-r15i6` (each later fix), 932 static pages each, the same route table.
- **Round-15 specs, desktop** (build i2; `foundation`, `redirects`, `home`, `airport`, `sections`, `content`,
  `completeness`, `shell`): **411 passed, 3 failed, 6 skipped** (21.7 min). The 3: CM-T8 (fixed, above),
  `round15-content` "one fact, one answer" (fixed, above), `round15-sections:395` (the board's terminal filter, a
  timing failure under load: passes alone and on the rerun). Rerun of the 3 on build i3: CM-T8 and the board filter
  pass.
- **Round-15 specs, phone** (build i3, all nine files): **321 passed, 1 failed, 226 skipped** (16.2 min; the
  skipped are desktop-only tests and the 128 budget tests, which open their own 390 and 1440 contexts from the
  desktop project). The 1: the "one fact, one answer" test from before its fix.
- **`round15-budgets.spec.ts`**, desktop (build i3): **75 passed, 53 failed** (7.7 min); BU-T8 (navigation sizes),
  BU-T11 (one video, one Pause) and BU-T12 / BU-T13 pass; the 53 are page budgets, listed under Measurements and below.
- **The rewritten old specs** (18 files: `shell`, `smoke`, `handoffs`, `round14-proportion`, `round14-motion`,
  `round14-type`, `speed-round5`, `ask-round4`, `round14-alert`, `round14-logos`, `screens-round13`, `access-round6`,
  `layout-round4`, `guides`, `motion-round11`, `polish2-round10`, `transport`, `polish-round5`) on build i3:
  desktop **369 passed, 27 failed, 3 skipped**; phone **328 passed, 16 failed, 55 skipped**. Each failure was read and
  fixed at its cause (the "Found by the integrated build" rows and the second half of the old → new table). The same
  files plus `round15-content`, `round15-shell` and `round15-completeness` on build i4, desktop: **490 passed, 9
  failed, 6 skipped**; the 9 were fixed again (tile cells, the trail's current page, the leadership switch, the map's
  second check, a colour transition) except those listed below.
- **Last builds.** Build i8, desktop (`round14-type`, `layout-round4`, `access-round6`, `round14-proportion`, `shell`,
  `screens-round13`, `round15-home`, `round15-airport`, `round15-shell`, `round15-content`): **402 passed, 2 failed,
  4 skipped** (12.4 min). Build i9 (the tile threshold), desktop (`round14-type`, `access-round6`, `layout-round4`,
  `round15-airport`, `round15-home`): **170 passed, 1 failed, 1 skipped**; the 1 (`round14-type` hub tile names) was
  the test's own soft-hyphen measurement, fixed and then **1 of 1 passed**. Build i9, phone (the ten files above plus
  `polish2-round10`): **315 passed, 3 failed, 105 skipped** (7.0 min): `screens-round13:135` and `shell` A-03 (en,
  ms), both below.
- CM-T2 (`round15-completeness`), which read the 14 news articles as "not reached" twice while another suite loaded
  the server, passes **4 of 4** on its own (its crawl times out under load).

## Expected failures that remain

| Test | Why | Owner |
|---|---|---|
| `polish2-round10.spec.ts:42` | No-JS local nav: the airport layout's boundary is outlined (B6 request 1, analysed above) | B (layout) with A (the banner and footer boundaries) |
| `screens-round13.spec.ts:135` | At 200 % device text the Malay home h1 (28 px, 56 px scaled) is wider than a 390 px phone for "penerbangan," and breaks inside it; the h1 and its size are stream A's (spec 3.2 block 1) | A (a viewport-relative cap on the Malay phone size, or the lead accepts the break) |
| `shell.spec.ts:194` A-03 (en, ms; phone today) | Data-dependent: today AK1293 matches twice in the home field's results (all airports) while its panel lists one KLIA row, so Enter opens the search page, as the field's rule says; the test counts the panel's rows. It passed on the desktop runs of builds i3 and i8 | A (the field's Enter rule and its panel should count the same matches) |
| `round15-budgets.spec.ts`, 53 page tests | The overruns the streams named for the lead (short hubs, KLIA Transit, Lounges, shops, Arriving and the Malay immigration guide, help topics, Flights picker, concierge, transport tags, About's links and "not published", leadership photos), plus the hubs' BU-2 20 / 19 with nothing chosen (new on the merge: the bar's Flights goes to `/flights`) | Lead |

## Unfinished

- **No-JS local nav** (B6 request 1): not fixed; see the analysis in the requests table. It needs the local nav
  outside the params-reading boundary (B's layout) and is a layout change across A's and B's files.
- **`coming-soon-model.ts` photo and promise helpers** (B2 request 5): kept; their unit tests describe round-10 and
  round-11 behaviour, and which parts the round-15 template still uses is B's call.
- **`PageCredits` into the shell's slot on the corporate overview** (C request 7): not applicable as written (the
  slot is a component, not a layout slot).
- **The Malay home h1 at 200 % text** (above): A's.
- **F-T12 and S-T7 on a quiet machine** (B6 request 6): not run quietly; for the verification step.
- **For the lead**: S0 decisions 4 and 5; A decision 3; the integrator's BU-6a exemption for the bottom bar; the
  hubs' BU-2 at 390 with nothing chosen (the bar's Flights); every budget overrun above.
