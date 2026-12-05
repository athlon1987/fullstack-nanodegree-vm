# Round eleven fix log

## Map and network pages

Owner: the network map (`src/components/airport/network-map.tsx`, its tests, the map rules in
`src/app/globals.css`), the map band of the network pages (`src/components/coming-soon/section-hub.tsx`),
the home's network band (`HomeNetwork` in `src/components/home/home-sections.tsx`) and the directory's
map. Critique round 10-4 issues 1, 3, 6 and 15. `scripts/art/` and the coastline file were not
regenerated (the phone layout needed no new drawing). All flight and status data stays demonstration
data; nothing on the map is a new fact (the airports, codes and rounded positions are the registry's).

### What changed

1. **Network pages: the map is the directory's size, with its codes, and nothing under it is empty.**
   The map runs across the whole band (it was two thirds, sticky beside a chip column), and the chips
   sit directly under it, each region under its own panel (the panel titles name the regions from
   `sm`; the region headings stay for screen readers and show on a phone). The source line closes the
   figure. At 1280 to 1920 px the map and all 36 chips fit one 900 px screen under the header, so the
   marker a hovered or focused chip lights is always on the same screen (e2e at 1280, 1440 and 1920,
   chips LGK, TOD, KUD, MUR, KCH). Chips are 36 px high from `lg` (40 px below; target size kept).
2. **Not ready is a dashed outline, not a faded marker** (`dim="soon"`). The whole marker group was at
   45 % opacity, its code included (LGK and KCH about 2:1). Now only the mark changes: a dashed outline
   of its shape (circle or diamond) in the secondary ink on a midnight knockout, so ready and coming
   soon differ in shape and pattern, not only colour; every code stays at full ink. The key shows the
   gateway mark for "Ready now" and the dashed ring for "Coming soon (dashed outline)" / "Akan datang
   (garis putus-putus)"; the map's text alternative says the same in both languages. The directory's
   filters (`dim="filter"`) now dim only the marks and hide the filtered-out codes until lit, so no
   text fades there either.
3. **Codes on every map, at every width.** Codes were placed once, at the directory's 1280 px size,
   and shown on the directory only (viewport media queries). `placeCodes()` now places and checks each
   code at every width band its panel is drawn at (the bands the type sizes already used), from the
   smallest up, and each code lists its bands (`data-b`), which the band's container query draws.
   Gateway labels are scaled about the edge of their capitals next to the marker and their side is
   chosen at their largest size, so they stay inside the drawing and off every other marker at every
   width (KUL now hangs under the hub and grows away from Melaka; LGK stands on its centre line, clear
   of Alor Setar).
4. **Phones: Borneo is the larger panel.** The panels are stacked: Borneo across the column, the
   peninsula at half of it (`minmax(8.5rem, 50%)`) with its title beside it, so the two are at about
   one scale and Borneo is both wider and taller. The drawing's frame, not its panel, is now the size
   container (`.network-frame`). Domestic and STOLport marks grow on small panels (`--nm-grow`: 0.85
   drawing units per pixel at the band's edge, never below their drawn size; 1 on every desktop), and
   their codes move out with them (`--dx`, `--dy`).
5. **Pointer targets never overlap.** The directory's links were discs half the way to the nearest
   neighbour but at least 12 px, so five pairs in the Kelabit highlands overlapped at 390 px (six with
   MUR and MYY). Each link is now clipped to its marker's Voronoi cell (`targetCell`) and takes the
   pointer only in a 24 px disc on its marker; its name shows above the marker on hover. On every map,
   each marker's `<title>` is carried by an invisible disc half the way to its nearest neighbour
   (`.network-hit`, not animated), and the marks themselves take no pointer, so grown marks cannot
   overlap as targets either. The links remain pointer conveniences (`tabIndex=-1`, hidden from
   assistive technology; the directory's list is the equivalent control, WCAG 2.5.8): in the Kelabit
   cluster no layout can give 24 px spacing at these scales.
6. **Home: the map has presence.** The heading and the figures share a row above the map, which runs
   across the band at the directory's size with every code that has room. The home is 399 px longer
   at 1440 (6,405 to 6,804 px), well under one screen.

### Measured (before: round ten's code on the dev server, dark; after: production build, light and dark, English and Malay)

The band surfaces are midnight in both themes; light and dark measured the same to the pixel. "Names"
counts the drawn gateway labels and codes; "smallest contrast" is the faintest drawn name against the
midnight behind its halo; "overlaps" are pairs of pointer targets sharing a point.

| Page, width | Panels before (peninsula, Borneo) | Panels after | Names before / after | Smallest contrast before / after | Overlaps before / after |
|---|---|---|---|---|---|
| `/en/airports` 390 | 288 x 355, 318 x 209 | 159 x 196, 318 x 209 | 5 / 34 | 19.4 / 19.4 | 6 / 0 |
| `/en/airports` 1024 | 296 x 365, 558 x 367 | 297 x 366, 557 x 366 | 33 / 38 | 19.4 / 19.4 | 0 / 0 |
| `/en/airports` 1280 to 1920 | 366 x 451, 690 x 454 | 367 x 452, 689 x 453 | 38 / 39 | 19.4 / 19.4 | 0 / 0 |
| `/en/parking` 390 | 288 x 355, 310 x 204 | 155 x 191, 310 x 204 | 5 / 33 | **4.49** / 19.4 | none / 0 |
| `/en/parking` 1024 | 182 x 224, 343 x 225 | 291 x 359, 547 x 359 | 5 / 38 | **4.49** / 19.4 | none / 0 |
| `/en/parking` 1280 to 1920 | 228 x 281, 431 x 283 | 362 x 446, 678 x 446 | 5 / 39 | **4.49** / 19.4 | none / 0 |
| `/en/flights` 390 / 1440 | as `/en/parking` | as `/en/parking` | 5 / 33, 39 | 19.4 / 19.4 | none / 0 |
| `/en` (home) 390 | 288 x 355, 310 x 204 | 155 x 191, 310 x 204 | 5 / 33 | 19.4 / 19.4 | none / 0 |
| `/en` (home) 1280 to 1920 | 208 x 256, 392 x 258 | 362 x 446, 678 x 446 | 5 / 39 | 19.4 / 19.4 | none / 0 |

- The 4.49 is LGK and KCH on `/en/parking`: 45 % ink over the label's midnight halo (over the land
  beside it, about 2:1, as the critique measured). The Malay pages measure the same as the English.
- Smallest pointer target on the directory (equivalent disc of its clipped area): 390 px, LSM 13.9 px
  (was 12 px discs overlapping); 1440 px, LSM 21.5 px (was 14.2 px). No marker centre misses its own
  link.
- Phone marks: the smallest STOLport diamond on the 390 px directory is 5.2 px wide (round ten
  4.0); gateway discs unchanged. At 360 px: panels 140 x 173 and 280 x 184 (hub,
  home), 144 x 177 and 288 x 189 (directory), 33 names.
- Network pages' band height at 1440: `/en/parking` 1,156 to 972 px, `/en/flights` 724 to 888 px
  (the larger map), `/ms/parking` 996 px.
- Unit placement checks: 18 band and panel combinations (10 for the peninsula, 8 for Borneo), every drawn code inside its panel and clear
  of every grown marker, gateway label and other code; every gateway label inside and off every other
  marker at every band.
- CLS 0 on `/en`, `/en/parking`, `/en/airports` and `/ms/flights` at 390, 412 and 1440 (2 runs each,
  `scripts/qa/layout-shift.mjs`). axe 0 on the map figure of `/en/parking`, `/ms/flights`, `/en` and
  `/ms/airports`, phone and desktop (new e2e).
- First-load JS (`scripts/qa/first-load-js.mjs`, build `.next-r11map-prod`): `/[lang]/airports` 181.6
  KB gzip (Polish 3: 180.8; the map module alone is 0.89 KB larger minified and gzipped, the per-band
  placement and the Voronoi cells); `/[lang]/parking` 165.0 (unchanged); the home's and the network
  pages' maps are server-rendered and add no JavaScript. The home's 198.5 (197.4) does not contain the
  map module; its change is other round-eleven work.

### Tests

- **Changed deliberately (behaviour or dimensions), each asserting the new behaviour:**
  - `src/components/airport/network-map-codes.test.ts`: rewritten for the per-band placement. The old
    checks at one size (`placed`, `placedMd`, `CODE_SIZE_AT_1024`, `codeBox`) are replaced by the same
    checks at every band of each panel (inside the panel, clear of every grown marker, label and code),
    stricter coverage: every domestic code and 28 or more codes on a desktop (now 34), 24 or more at
    1024 (33), 12 or more domestic codes and 4 or more STOLport codes on a phone; gateway labels inside
    and off every marker at every band; marks grow on a phone and never on a desktop; the title discs
    never overlap; each pointer cell holds only points nearer its own marker (and contains it). The
    hub-line distance test is unchanged.
  - `e2e/polish2-round10.spec.ts`, "a hub chip lights its marker": Bario's code is now drawn before
    the hover (the network pages draw every code that has room), so the precondition is that the ring
    is hidden; the hover still asserts ring 1, code 1 and scale 1.8.
  - `e2e/polish2-round10.spec.ts`, "the directory map names every domestic airport...": counts every
    drawn `.network-code` (not `data-placed`, which no longer exists), still 28 or more; overlap is now
    measured by hit-testing every pixel of every link's disc (`elementsFromPoint`), because the discs'
    boxes overlap by design while their clipped pointer areas do not.
- **Added:** `e2e/map-round11.spec.ts`: panel proportions on phones (390 and 360, four pages: Borneo
  at least 1.8 times as wide and at least as tall); names drawn on phones (30 or more, ten named codes)
  and desktops (38 or more at 1440, 34 at 1024, network pages and home, panel widths); a chip and its
  lit marker on one screen at 1280, 1440 and 1920; no faded name on the network pages and every name
  at 4.5:1 or more, light and dark, English and Malay, with dashed outlines for exactly the not-ready
  airports; no two directory links overlap (pixel hit-testing); no two title discs overlap (home,
  network page); axe on the map figure of four pages.
- **Run:** `vitest run` 694 of 694 (an earlier full run timed out once in
  `src/lib/concierge/engine.test.ts`, not touched here; it passes alone and in the final run). `tsc`
  and `eslint` clean. Production e2e (`map-round11`, `polish2-round10`,
  `polish-round10`, `polish-round5`, `smoke`, `access-round6`, `speed-round5`, both projects, 4
  workers): 204 passed, 44 skipped by design, 2 failed: the directory-overlap test of this round
  (sampled before the directory's map had redrawn; it now retries until every link is reached and
  passed 4 of 4), and `speed-round5` "header tooltip" (desktop), which passed 3 of 3 alone and is
  outside the map. Final run of `map-round11` and `polish2-round10` on the production build: 61
  passed, 35 skipped by design (project-specific widths).

### Open

- On a phone the Kelabit highlands stay a cluster (eight STOLports within about 30 px): their codes
  show where they fit (LSM, GSA, BKM, LKH at 310 px) and the rest are named on hover and in the list.
- The peninsula at half a phone column carries 13 names in 155 px; legible (12 px and up), but busy.
- A STOLport's diamond is 5 to 6 px on a phone, under the critique's 9 px: larger marks would cover
  each other in the Kelabit cluster.

## Page defects

Owner: the page-defect items of round eleven (assignment items 1 to 11). Builds: dev on 3512 (`.next-r11pages`), production on 3513 (`.next-r11pages-prod`, two builds: build 1 with items 1 to 9 and 11, build 2 adding item 10). Clock for boards: 5 December 2026, 09:10 to 09:30 in Kuala Lumpur.

1. **Malay home board preview.** Kept and finished the interrupted edits in `flight-board.tsx` (`BOARD_TABLE_FIT`: headings may wrap; under a 70rem board the cells are 12 px apart) and `flight-row.tsx` (`TABLE_PILL_FIT`: under a 70rem board the status pill may take two lines). Before (assignment): on `/ms` at 1440 and 1280 the table was 1,154 px in a 1,142 px card, chips read "Panggilan terakh…", "Menaiki pesawa…". After (build 2): the preview table is 1,142 px in its 1,142 px region at 1280, 1440 and 1920 and 940 in 940 at 1024; at 390 and 360 the stacked rows fit; no chip is cut in either language, also with every chip's label replaced by the longest Malay labels ("Daftar masuk ditutup", "Panggilan terakhir", "Dalam penerbangan"). At 1024 the Malay chips take two lines (screenshot looked at). New e2e: `e2e/pages-round11.spec.ts`, "home board preview" (en and ms; desktop at 1024, 1280, 1440 and 1920, and the phone project): region `scrollWidth <= clientWidth`, every visible chip inside the board and not clipped, no page overflow, with real and longest labels.
2. **Coming-soon card and hero photographs** (`coming-soon-model.ts`: `CARD_TURNS`, `elsewhereCardImage`, `ELSEWHERE_CARDS`, `sarawakTurns`; `coming-soon-page.tsx` uses them). Each ready airport's card takes that airport's own photographs in turn, in a fixed order (no randomness), never repeating a photograph on a page. Card photographs, of 271 pages: before `aircraft-terminal-1` 251 (92.6 %), `mount-kinabalu` 169 (62.4 %), `pen-terminal` 81, `penang-bridge` 73; after the most used is `mount-kinabalu` 57 (21.0 %), KLIA's most used 32 (11.8 %), Penang's 39 (14.4 %); 0 pages show a photograph twice. Penang's stall stays on shops and food only; the network pages keep `cardImageFor`. Sarawak: an airport whose only near place is another airport's own place alternates it with the nearest other place within 250 km (Mukah: Niah Caves) or the aviation photograph (Sibu). `kapit-wharf` 27 to 21 pages (10.0 to 7.7 %); Sibu 6 of 7 to 3 of 7; Kapit keeps its wharf. Pangkor and Labuan: **left on the aviation photograph**; no photograph was re-encoded or added (the same round adds leadership portraits and moving heroes, which compete for the 14 MiB folder); recorded in `docs/design/photography.md`, "Round 11". Tests: `coming-soon-photos.test.ts`, new describe "coming-soon card and hero photographs (round 11)" (no card photograph over 25 %, at least six KLIA photographs in turn, no repeat on a page, Sibu and Mukah at most half on the wharf, the wharf at most 8 %, Kapit unchanged).
3. **Island and remote transport promises** (`airportAccess`, `promiseKey`, `stolLeadKey` in `coming-soon-model.ts`; copy `comingSoonPages.points.transport.island|remote|stolIsland` and `stolPoints.transport.island` in both languages). Derived from the model's setting table and the region: islands (Langkawi, Labuan, Pangkor, Redang, Tioman, Penang) promise "To and from the island: ferry and boat connections…"; Mulu (setting `forest`, added with a note; its photographs are unchanged) promises "By air, river and road"; STOLports keep their two promises, an island STOLport's naming the ferry. Kinds of connection only: no operator, time or fare. Before: `/en/lbu/transport` and `/en/mzv/transport` read "Bus, taxi, e-hailing, car rental…". Tests: unit "transport promises of island and remote airports (round 11)" (derivation, keys, both languages, no digits, fares or road modes in the island and remote lines); e2e checks `/en/lbu/transport` and `/ms/mzv/transport`.
4. **Section availability agrees everywhere.** The transit page of every airport with a content file (KLIA, Penang, Kota Kinabalu, Langkawi, Kuching, Subang) is now a section in `sectionsForContent` (one rule for the section bar, the airport bar's "Sections" list, the overview cards, the client shell, search, sitemap and the "Ready now" list); `readyItemsFor` lists exactly `airportSections` (the separate "transit basics" item is gone; where the airport publishes no transit details its line still says it gives the basics). "At the airport" no longer falls back to transit (`PRIMARY_NAV`: facilities, map or lounges, else the facilities coming-soon page). The depth label ignores transit, so Kuching, Langkawi and Subang stay "board only". `LEGACY_AIRPORTS` lists transit for Penang, Kota Kinabalu, Kuching and Langkawi (old transit paths now land on it). Consequences for verification: those five transit pages are indexed and in the sitemap (they were `noindex` empty states), and the "At the airport" network page lists Kuching, Langkawi and Subang as ready with Transit. Before: `/en/kch` marked Transit "coming soon" while `/en/kch/parking` listed Transit under "Ready now". Tests: new `src/components/shell/section-agreement.test.ts` (all 39 airports: shell = server, "Ready now" = sections, coming-soon marks, nav targets, depth labels); **changed**: `coming-soon-model.test.ts` "list as ready only pages with content…" now asserts "Ready now" equals `airportSections` (it allowed a `transit-basics` item); e2e checks `/en/kch/parking`.
5. **"Ready now" for overview-only airports.** With one or two pages ready, "Ready now" is a tinted panel; from `lg` up it sits beside "Where this page is ready" (24rem column; the cards take two columns up to `xl`, the third spanning). Before: one wide white card in a band of its own (desktop 1440: a 120 px card across 1,144 px); after: screenshots of `/en/bbn/parking` at 1440 and 390, `/en/iph/parking` at 1024 and `/ms/lbu/transport` dark at 1440 looked at. e2e: panel has a background; on desktop it is left of, and level with, the ready cards.
6. **KLIA fares figure.** `GlanceFigure` shows the lowest fare that has not ended, as "from RM 55", before and after the clock is read (it changed to "RM 55" after hydration). Build 2, server HTML vs hydrated: "from RM 55 per person" both. e2e: JavaScript off and on give the same text. Existing tests that read the amount (`getByText('RM 55', { exact: true })`) still match the amount's own element.
7. **Capital airport codes** (`src/proxy.ts`): `/en/KUL`, `/en/KUL/parking?t=T1`, `/ms/Kch/transit?x=1`, `/en/kUl/flights` answer 308 to the lower-case URL with the rest of the path and query; only three letters with a capital run the proxy (new matcher), only for known airports. Before: 404. e2e: four redirects and `/en/kul` still 200.
8. **Offline notice.** While it shows, `ConnectionNotice` sets `html[data-connection-notice]`; the footer (`data-site-footer`) then keeps 5rem (desktop) or 10rem (phone, with the bottom bar) at its foot and `scroll-padding-bottom` keeps focus above the notice. Before (1440 × 900, `/en/offline`, offline): at the end of the page the notice could only sit over content (page max scroll 1,257); after: max scroll 1,337 and at the end nothing is under the notice (footer bottom 820, notice 826 to 876); screenshots looked at. e2e: at the end of the page no footer text is under the notice.
9. **About this prototype and the airport chooser.** The data table is two columns on a phone (the 640 px table scrolled sideways; "Verified where published" ended at 380 px past the 374 px edge): the status may take two lines and "How you can tell" is written under it; from `sm` the three-column table is unchanged. After: table 358 px in 358, chips end at 357 to 362 inside 374. The airport chooser dialog may be 48rem tall (was 44rem): at 1440 × 900, "sabah" (7 results) needs 573 px and the list area is 573 px (was 548, 25 px under the footer); also at 1280 × 800 and 1920 × 1080. e2e for both.
10. **Map flake (axe target-size on the breadcrumbs' Home link).** Cause: after "Route here" the page's position depended on timing (scroll anchoring against the focus scroll): at 1440 × 900 it ended at 441, 171 or 126 px, and at 126 the Home link (document y 218 to 250) peeked 8 px out from under the 116 px sticky edge (header plus section bar); also the html `scroll-padding-top` (header + 1rem = 84 px) did not count the section bar, so anything scrolled to the top stopped under it. Fix: `globals.css` scroll padding on airport pages from `md` up is header + 4rem (132 px; flight pages excluded); `map-explorer.tsx` on a desktop focuses From without scrolling and scrolls the directions section to the top (block start): always 283 px, From at 312 to 381, the drawing in full view (screenshot looked at). Evidence: before (build 1) 40 runs of "search a place…" at 4 workers and 100 runs of the whole `map.spec.ts` passed: the 12 of 40 rate did not reproduce on this build; after (build 2) 40 of 40 passed at 4 workers.
11. **Skip links.** `focus:not-sr-only` resets padding to 0; `focus:px-4 focus:py-3` (site) and `focus:px-4 focus:py-2.5` (map) restore it. Before: 148 × 25 px, padding 0; after: 181 × 49 px, padding 12 px 16 px (map: 183 × 41, 10 px 16 px); screenshots looked at. e2e: padding ≥ 16 px and height ≥ 44 px when focused.

Checks: `vitest` 50 files, 694 tests pass (with the new and changed tests above); `tsc --noEmit` clean; `eslint` clean on every changed file; two production builds clean. e2e on build 2 (4 workers): `pages-round11`, `map`, `flights`, `shell`, `handoffs`, `layout-round4`, `polish2-round10`, `platform`, `guides`, `transport`, `polish-round5`: 374 passed, 26 skipped, 2 failed, both `layout-round4` "Malay at 360 px and 125% text: no word breaks mid-word on the home" (desktop and phone): the word is "Semenanjung" in the home's network map panel (`[data-network-map]`, "Semenanjung Malaysia"), which the map package is reworking; not changed here. `corporate.spec.ts` and `polish-round10.spec.ts` passed on build 1. First-load JS was not measured here: the client code that changed is one effect in `connection-notice.tsx`, three lines in `map-explorer.tsx`, a filter in `transport-glance.tsx` and class strings in `flight-row.tsx` and `flight-board.tsx` (a few hundred bytes before compression); the rest is server-rendered.

## Floor plans: data

Owner: the map data in `src/content/airports/kul.ts`, the map schema and its validation in `src/content/types.ts` (and the map enums in `src/content/values.ts`), and the new files in `src/content/floorplans/`. Client request: "a detailed map of the floorplan showing all the shops, amenities, info etc." Nothing here is invented: every shop, restaurant, facility, lot number and opening hour comes from Malaysia Airports' own pages, read on 2026-12-05; positions are ours and say how precise they are.

### Sources (all `official`, MAHB's own site, retrieved 2026-12-05, undated)

- **Shop, Dine & Services** (`/en/klia1/shop-dine-services/all`, `/en/klia2/...`): the outlet listing each page loads for every visitor (read in a normal browser, clicking "Load More" like a visitor; no login, no key handled by us). Per outlet: name, type, category, zone (Public/Passenger), level name, lot number(s), store hours. KLIA T1: 161 records; klia2: 125 of the 126 the page announces.
- **Facilities** (`/en/<airport>/air-travel/facilities`) for KLIA T1, klia2, Penang, Langkawi, Kota Kinabalu, Kuching: each facility's level and area, sometimes a landmark ("behind Din by Din Tai Fung", "near Gate C1").
- **Lost & Found**, **Public transport**, **Rental services** pages (KLIA T1 and klia2; Lost & Found and Rental for the four others): counter locations where given (T1 taxi counters, T1 car-rental counters B10 to C6, klia2 Transport Hub, KK car-rental lots L1L02(C1 to C17)).
- Not published anywhere we could find: a terminal floor-plan drawing or PDF. `/en/klia1/map` (source `mahb-klia-t1-map`) is a Google map of the airports network, not a terminal map; `/air-travel/location-map` is an empty heading. Shop & Dine pages exist for KLIA only (the page code 404s other airports). MAHB's site fails to load its `(amenities)` page chunks in Chromium (the percent-encoded route folder 404s); the captures fetched MAHB's own chunk file by its literal path so the page could run.

### What changed

1. **Schema** (`types.ts`, `values.ts`), all additive and optional: `MapPoi` gains `brand`, `category`, `side`, `location`, `lots`, `hours`, `note`, `asOf`, `precision` (`exact` | `landmark` | `zone`, `MAP_PRECISIONS`) and `landmark`; `MapLevel` and `MapZone` gain `published` (the names as MAHB prints them) and `sources`; `MapModel` gains `basis` (the "Schematic, not to scale, ..." line, `FLOOR_PLAN_BASIS`) and `unplaced` (new `MapListing`: published places the plan cannot draw, with the location as published). New point kind `car-rental` (icon alias existed). `MAP_PRECISION_LABELS` gives the interface "Approximate position within {place}" / "Kedudukan anggaran dalam {place}" and the landmark and exact wording.
2. **Validation** (`floorPlanIssues` in `mapIssues`, plus `mapModelIssues()` for unregistered maps and `insideMapShape()`): unique level, zone, point and listing ids; a point with a precision is not `demo`, has sources, its published location, a known zone on its own level, and lies inside the zone's rectangle or polygon; a landmark position names its landmark; published details only on published points; every generic label, category, landmark, level and zone name in both languages (brand names exempt via `brand: true`); listings on known levels with both-language locations; a plan with published points needs its basis line; level, zone and listing sources resolve (`validateContent`).
3. **KLIA Terminal 1** (`floorplans/kul-t1.ts`, merged into `kul-t1-schematic`): new levels L4, L2 and SATM ("Satellite mezzanine") from MAHB's level names; level orders now in tens (L5 50, L4 45, SATM 42, GATES 40, L3 30, L2 20, L1 10); the Contact Pier split into its two published areas (domestic, lots CPD-3; international, lots CPI-4) and the link between them; the satellite drawn larger; Level 1 gets its public area. 143 outlets and 16 facilities and counters drawn; 13 listed. The Calm Room moves next to Din Tai Fung (`landmark`, as MAHB publishes). Every new point is a leaf on one node, so earlier routes are unchanged; lift cores for the new levels are walk-graph nodes only (not drawn or searchable: their position is not published).
4. **KLIA Terminal 2** (`floorplans/kul-t2.ts`, `KUL_T2_MAP`, registered): five published levels (3A, 3, 2, 1A, 1), 15 published areas by MAHB's zone names and lot prefixes, 122 outlets and 11 facilities drawn, 21 listed; security and arrival immigration are illustrative (`demo`). The KLIA gaps note no longer lists "a Terminal 2 map" (`maps` T2 gap removed), the Lost & Found location or shop hours (now on the plans); re-dated 5 December 2026.
5. **Penang, Langkawi, Kota Kinabalu, Kuching** (`floorplans/candidates.ts`, `FLOOR_PLAN_CANDIDATES`): validated plans, **not registered** in `maps`: registering one turns on the airport's map section and changes its section pages (`section-agreement.test.ts` depth labels, `map.spec.ts` "an airport without a map"), which is the interface's call.
6. **Search** (`src/lib/search/documents.ts`, one condition): published floor-plan points are not search results yet (how search lists one brand at many lots is the interface's call); illustrative places are indexed as before.

Merges reviewed by hand (one outlet listed twice under two categories or names at one lot): T1 Coach, Tory Burch, Smart Storage, Boost Juice, O'Briens, Jamie Oliver Pizzeria, Flight Club, Travelex (L15/L16), Kashkha, CIMB (ATM and bureau at MTB-3-A23); T2 Clinic Menara, Little Malaysia (S1-1a-A06). SoxWorld (S3-1a-A16) is listed by MAHB under T1 but its lot is klia2 gate K: drawn there with a note. Seven same-name outlets in one area carry their lot in the name ("Little Malaysia (SAT-P-A22)") so every place has its own label. Kota Kinabalu's Lost & Found text is word for word klia2's ("near check-in Counter Z"): listed, not placed.

### Counts (asserted in `src/content/floor-plans.test.ts`)

| Plan | Drawn (published) | Listed, not drawn |
| --- | --- | --- |
| KLIA T1 | 160: shop 59, dine 51, money changer 11, sim 5, car rental 5, rest 4, assistance (sensory walls) 4, ATM 3, baggage 3, taxi 3, clinic 2, lounge 2, calm room 1, lost and found 1, parking 1, porter 1, prayer room 1, shower 1, smoking 1, other 1 | 13: ATM 5, car rental 2, nursing 2, lounge 1, prayer 1, rest 1, smoking 1 |
| klia2 | 133: shop 55, dine 43, money changer 7, assistance 4, rest 4, baggage 3, ATM 2, clinic 2, lounge 2, sim 2, bus 1, calm room 1, lost and found 1, other 1, pharmacy 1, porter 1, shower 1, smoking 1, taxi 1 | 21: car rental 9, shower 3, charging 2, nursing 2, prayer 2, assistance 1, hotel 1, lounge 1 |
| Penang (candidate) | 10: prayer 3, charging 2, smoking 2, clinic 1, nursing 1, play area 1 | 20: car rental 17, lost and found 1, prayer 1, shower 1 |
| Langkawi (candidate) | 5: charging 2, prayer 2, nursing 1 | 22: car rental and tours 21, lost and found 1 |
| Kota Kinabalu (candidate) | 20: car rental 12, prayer 3, charging 2, clinic 1, nursing 1, smoking 1 | 3: lost and found 2, prayer 1 |
| Kuching (candidate) | 7: nursing 3, charging 2, prayer 2 | 15: car rental 11, lost and found 2, prayer 2 |

Hours: 146 T1 points and 119 klia2 points carry MAHB's published hours (24 hours or daily open and close; car-rental counters as text). Not sourced anywhere: toilets, accessible toilets, lifts, escalators, travelators, Wi-Fi and charging positions at KLIA, ATMs and information counters beyond the listing, check-in rows other than Malaysia Airlines', gate positions, KLIA Ekspres station positions, gateway@klia2's own shops (not in MAHB's listing).

### Tests changed (deliberate behaviour changes)

- `src/components/map/map-logic.test.ts`: level order now `['L5', 'L4', 'SATM', 'GATES', 'L3', 'L2', 'L1']`; `counts.food` 0 → 51.
- `src/lib/map/map.test.ts`: the nearest smoking room from Row B is now the published Satellite smoking lounge (was none); `water` stays none.
- `src/content/content.test.ts`: "ships one schematic map for KLIA Terminal 1 with 25 to 40 points" becomes T1 and T2 floor plans (198 and 135 places).
- `e2e/guides.spec.ts`: the KLIA gaps note says "Checked against this site on 5 December 2026".
- New: `src/content/floor-plans.test.ts` (18 tests: counts, sources, landmarks, spacing, routes through the right checkpoints, every validation rule failing on purpose).

Checks: `vitest` 53 files, 719 tests pass; `tsc --noEmit` clean; `eslint` clean on every changed file; production build clean (`.next-r11floordata`, removed). e2e on that build: `map.spec.ts` 24 passed, 3 skipped, 1 failed; `guides`, `layout-round4`, `access-round6` (map and About-this-prototype tests) 7 passed, 3 failed. The four failures are the current map interface meeting floor-plan data, for the floor-plan interface work: (1) `map.spec` "no map control is cut by the phone bar": the page header now lists two terminal chips (T1 and T2), pushing the pan/zoom row about 30 px under the phone bar at 390 × 844; (2) `layout-round4` "each level's shared tag once" (desktop and phone): 31 provenance tags in the place list, limit 24; (3) `access-round6` "a chosen route into view" (phone): the "To Gates" chip did not appear after choosing From and To with the selects (the deep-link route shows it). Looked at the phone screenshot: at the default zoom Level 5's 40-odd markers overlap; the plan needs the interface's density handling (clusters or per-category layers) and its own label instead of "Schematic demonstration map, not a floor plan", which the e2e tests still assert. Search still answers "Money changers / Pharmacies: not published yet" while the plans now show them (item 6): the interface should close those gaps when it indexes the published points.

## Hero motion

Owner: client request 2, "The homepage, main image need to be a motion rather than a still frame. In fact do so for
all key sites pages". Decision applied: key-page heroes become muted, looping, licensed video, or, where no suitable
licensed footage exists, a slow cinematic motion of the photograph, each with a Pause control. Design rules:
`docs/design/design-system.md` 7.8 (and 7.1 rule 6, 7.6 updated); footage search, verdicts and processing:
`docs/design/photography.md`, "Video (round 11)". No corporate, header or footer file was touched (the corporate home
moves through `PageHero`).

### Which pages move, and how

| Key page | Motion | Clip (`src/content/videos.ts`) |
|---|---|---|
| Home | Video | `langkawi-coast`: the bay at Kuah, Langkawi, from a drone (Tommy Creation, CC BY 3.0), 8 s loop |
| KLIA overview | Video | `klia-approach`: the approach to KLIA from a passenger window (Meandkancil2020, CC BY-SA 4.0), 8 s loop |
| Langkawi overview | Video | `langkawi-cenang`: Pantai Cenang beside the runway (Tommy Creation, CC BY 3.0), 6 s loop |
| Flights network page | Video | `klia-approach` (under the phone band it plays the desktop rendition: see below) |
| Penang, Kota Kinabalu, Kuching overviews | Photo drift | none suitable (Kota Kinabalu's only landing film is shot through a turning propeller, with titles) |
| KLIA transport (place band) | Photo drift | no KLIA Ekspres footage on Commons |
| Network pages: transport, parking, shops and food, facilities, terminal maps, lounges | Photo drift | none of KLIA's terminals or car parks |
| Corporate home (and the guides hub: every large `PageHero` with a photograph) | Photo drift | the company's own airport photograph is kept |

### What changed

1. **Clips** (`public/video/`, 10.99 MB of 15): three loops cut from inside single shots (the Langkawi film is a
   montage; cuts found by scene detection), the last second cross-faded into the first (seam difference at or under
   the clip's median frame difference), graded like the photo library, 1280 × 720 and a 720 × 540 phone crop around
   the clip's focal point, each VP9 WebM and H.264 MP4 (`faststart`), no audio track. Poster = the loop's first frame
   through the library's export settings (sharp, mozjpeg 80) with a blur placeholder; it is the hero's preloaded,
   high-priority `Photo` (the LCP element). Desktop files 0.81 to 1.74 MB, phone 0.42 to 0.78 MB, posters 71 to 135 KB.
2. **Content layer** (`src/content/videos.ts`, new): `SiteVideo` entries (files, poster, alt text in both languages,
   focal point, credit with licence, source, the part used and the changes) and `HERO_MOTION`, the key pages and how
   each moves; `heroMotionFor()`, `airportMotionFor()`.
3. **One client component** (`src/components/ui/hero-motion-toggle.tsx`): the Pause/Play button, which also attaches
   and plays the clip. It is in the static HTML, shown only where motion is allowed (CSS), named for what pressing
   does ("Pause the background video" / "Jeda video latar"; "... motion" / "gerakan latar" for a drift), confirmed by
   a polite status line, remembered for the session (`hero-motion-store.ts`, `sessionStorage`), 40 px (44 on touch).
   The loading rules are pure and unit-tested (`hero-motion-rules.ts`): attach only after `load`, in view, tab
   visible, not paused, never under reduced motion (system or Display setting), Save-Data or 2G; phone crop below
   768 px; VP9 where playable, else MP4. Out of view or in a hidden tab the clip pauses and the drift rests
   (`data-offscreen`); reduced motion switched on later hides the clip, which the observer reports as out of view.
4. **Server markup** (`hero-motion-layers.tsx`: `HeroDrift`, `HeroClip`; `hero-motion.tsx`: `HeroMotionControl`, the
   button with its names from root params): wired into `HeroMedia` (`motion` prop; network pages, large `PageHero`),
   `HeroBackdrop`/`HomeHero`, `AirportBackdrop`/`AirportBanner`, and the service frame's `PlaceBand` (`placeMotion`,
   KLIA transport). The `<video>` is in the HTML with no source (`preload="none"`, `data-files`), decorative and
   muted; under `HeroMedia phoneBand` (about 1.6:1) phones get the desktop rendition, because the 4:3 crop would zoom
   in as it fades over the poster. Framings for the clips in `HOME_HERO_FRAMING` and `HERO_FRAMING`.
5. **CSS** (`globals.css`, motion block): `@keyframes hero-drift` (103 % to 110 % with a drift under 2 %, 26 s each
   way, `--duration-drift`, transform only), the paused/offscreen `:has()` rule, `.hero-video` (fades in on its first
   frame, hidden under reduced motion), `.hero-motion-toggle` (hidden unless motion is allowed); print hides both.
6. **Credits** (`/credits`, both languages): a "Video" section from the content layer (poster, what it shows, author,
   licence, the part used, "Trimmed, cropped, colour-graded and re-encoded"), and the short "Video: author, licence"
   line on each hero; the Flights network page says "Illustrative video: ..." / "Video hiasan: ...".
7. **Copy**: `src/lib/i18n/features/hero-motion.ts` (new namespace `heroMotion`, server only, in `SCOPED_NAMESPACES`);
   `creditsPages.videos` in `features/credits.ts`.

### Measured (production builds in `.next-r11motion-prod`; before = this tree with `heroMotionFor` returning nothing)

- **Text over moving pictures** (pixel method of R10-5, per frame: `clip-contrast.mjs`, session scratch; the clip
  paused at 12 evenly spaced times and the drift set to the same fraction; drift pages at 12 drift positions): 15
  pages (home, KLIA, Langkawi, Flights in both languages; Penang, Kuching, Kota Kinabalu, KLIA transport, corporate in
  both languages, parking), light and dark, 1440 and 390: **0 runs under 4.5:1 (or 3:1 large) on any frame**; lowest
  **5.69:1** (the home's gold headline line at 1440, frame 9; round ten's lowest there was 5.23), lowest at 390
  **6.45:1** (the corporate home's section menu in Malay, dark). No scrim needed strengthening.
- **Lighthouse mobile** (`scripts/qa/lighthouse.mjs`, simulated slow 4G, before on 3532 and after on 3533, run back to
  back, then three interleaved rounds of two): LCP medians home **3,329 → 3,335 ms** and **3,331.5 → 3,334.5 ms**
  (same within noise), KLIA **3,106 → 3,334 ms** and **3,482 → 3,115 ms** (the runs overlap: 2,962 to 3,703 before,
  3,103 to 3,554 after); the LCP element is the poster in every after-run; hero image bytes home 33.8 → 31.5 KB, KLIA
  23.2 → 16.7 KB. The clip (0.42 to 0.78 MB on a phone) loads after `load` and is not in the LCP path. CLS 0 (KLIA
  0.003 in one set before and after: the clock).
- **First-load JS**: the toggle module adds **0.86 to 0.95 KB gzip** inside its chunk (measured by removing it from the
  built chunk); it is shared by every route that renders `PageHero`/`HeroMedia`, so those routes carry it even
  without motion. Build-to-build, every route went down 0.35 to 0.44 KB (build 1 still had a first, larger two-component
  version). CSS 38.3 → 38.4 KB gzip.
- **Static shell**: `$RC` scan 302 pages, **0** `h1` revealed by `$RC`, none without an `h1`; the button and the empty
  `<video>` are in the static HTML.
- Screens looked at: first frame, mid-loop and paused at 1440 and 390 for the home, KLIA, Langkawi, Flights,
  Penang, KLIA transport and the corporate home (before and after for the four video pages), and `/credits` in English
  light and Malay dark.
- **Other widths** (build 3): at 768 × 1024, 1024 × 768, 1280 × 800 and 1920 × 1080 the button overlaps no visible text
  or control on the home (English and Malay), KLIA, Langkawi, Flights, the corporate home and KLIA transport (the only
  boxes it crosses are the corporate menu's links inside its closed dropdown, at 768 and 1024); the home's sits under
  the notice strip at 1024 × 768.

### Tests

- New `src/components/ui/hero-motion-rules.test.ts` (3): the loading rules and the rendition choice.
- New `src/content/videos.test.ts` (4): every key page moves and its clip exists; files, sizes (desktop ≤ 2.5 MB,
  phone < 1 MB, 4:3 phone crop), poster size, the 15 MB budget; no sound track in any file; every credit complete
  with an accepted licence.
- New `e2e/motion-round11.spec.ts` (24 per project, 48 in all): static HTML (poster preloaded, `h1`, sourceless
  `<video>`); the clip requested only after `load`, one rendition (phone crop or desktop), muted, looped, hidden from
  assistive technology, no audio decoded; never attached under system reduced motion, the Display setting, Save-Data
  or 2G (no button under reduced motion, drift and button under Save-Data/2G); Pause by keyboard, its name and status,
  clip and drift paused, 40 px target, the next key page paused and its clip not loaded, Play resumes; pause out of
  view and in a hidden tab; the drift pages' button; Malay names; CLS ≤ 0.01 while the clip arrives; axe on 9 pages.
- Changed: `src/lib/i18n/i18n.test.ts`, the scoped-namespace map gains `heroMotion: []` (asserts that no Client
  Component reads the new namespace). No test was skipped, deleted or loosened.

Results on build 2: unit **54 files, 726 tests pass**; `tsc` and `eslint` (src, e2e) clean; e2e `motion-round11`
**48 of 48**; `services-redesign2`, `shell`, `smoke`, `polish-round10`, `pages-round11`: **129 passed, 6 skipped by
design, 5 failed** under machine load (three A-01 phone section-page timeouts, A-02 and A-03 with "session closed");
those five **passed 10 of 10** when re-run alone.

### Open

- `klia-approach` is upscaled from Commons' 854 px transcode (the 720p original answered 429 all afternoon): soft on a
  1440 px screen. Re-encode from the original when it can be downloaded (same segment, `photography.md`).
- The AirAsia X logo is visible, small, on the winglet in `klia-approach` (the airline is not the subject).
- On the Langkawi overview at 1440 the beach sits under the words' shade, so the open right half shows the resorts;
  phones show the beach, the sea and the resorts.
- The toggle's 0.9 KB also ships on routes whose `PageHero` has no motion; splitting `HeroMedia` would avoid it.
- Penang, Kuching, Kota Kinabalu, KLIA transport and six network pages drift their photograph: Malaysia Airports' own
  footage would replace each by adding a clip and pointing its `HERO_MOTION` key at it.

## Corporate pages

Client request 1 ("Corporate pages look very incomplete, take from mahb corporate site for details about the leadership team"). Sources read first hand on **5 December 2026** with a generic client name, 10 pages spaced 3 to 4 s apart, plus the 28 published portrait files (1.5 s apart) and two report PDFs checked with HEAD: the Board of Directors and Management Team pages (English and Malay), Our Profile (English and Malay), Anti-Bribery & Corruption Policy Statement, Whistleblowing Program, Annual Report and Sustainability pages of `corporate.malaysiaairports.com.my`. The pages are Next.js apps: names, titles, biographies and image addresses were read from the data each page ships, not from search summaries as before. The Malay pages carry the same English titles and biographies, so every Malay title and biography here is ours.

### 1. Audit (before)

| Page | What was thin or missing, against the corporate site's own structure |
|---|---|
| About, leadership | Chairman and Managing Director, 6 chief officers named from search results, 5 roles "names not captured", and "Full Board of Directors after the 2025 delisting: not published". The corporate site publishes 11 directors and 18 managers with portraits and biographies. |
| (none) | No leadership page; no Board committees. |
| About, history | Started in 1993; "The founding years are not covered yet". Our Profile gives 1992 (corporatised) and 1999 (listed, the first Asian airport operator on Bursa Malaysia). |
| About | No statement of what the company runs and does (Our Profile: 39 airports, 5 international, 17 domestic, 17 STOLports, plus Istanbul Sabiha Gökçen; core business and revenue model). |
| Governance | Whistleblowing and anti-bribery "not published here", while the site's Corporate Integrity menu lists a management integrity message, an anti-bribery and corruption policy statement, a whistleblowing programme and policy, and a reporting concern form. No annual reports. |
| Business | "The management team page lists a Chief Procurement Officer" (unnamed). |
| Still thin, not changed | Sustainability (the official page's text loads in the browser: only banners are in its HTML), careers programmes, media contact, and the official sections not mirrored here: Business Opportunities (airline services and incentives, commercial leasing, consultancy and overseas ventures), Stakeholders (agencies, airlines, cargo, ground handlers), the Academy, Awards, Operating Statistics, Our Policies, Branding Guidelines. The finished site would hold these; nothing was invented for them. |

### 2. What changed

- **New page `/[lang]/corporate/leadership`** (`○` for en and ms): Board of Directors (Chairman and Managing Director as large cards with their first paragraph, then 9 directors), **Board committees** (7, each with its chair and members, linked to the director's card; taken from the directors' own biographies, and the page says the site publishes no separate list), and the **Management team** (18, the Managing Director first with "Also on the Board"). Every card: published portrait, name as published, title (Malay ours), appointment date where the biography gives one, and the biography summarised in 2 to 4 short paragraphs behind a button (`BioToggle`: `aria-expanded`, `aria-controls`, label "Read biography" plus the hidden name; closed in the server HTML so nothing moves). Above each list: "Source: Malaysia Airports corporate website, Board of Directors page, retrieved 5 December 2026. The list may have changed since. The official page is the record." with the official link. In each biography: "Summarised from the biography on the corporate website. Photograph: Malaysia Airports Holdings Berhad", Official tag, retrieval date and source.
- **Content** `src/content/leadership.ts`: zod schema (both languages required for titles and every paragraph), 29 entries (28 people; the Managing Director is in both groups), committees, portraits with their published image address, sources `corp-mahb-board` and `corp-mahb-management-team` (now read first hand, retrieved 2026-12-05, the "found in search results, not read" notes removed). The old `LEADERSHIP_BOARD`, `LEADERSHIP_MANAGEMENT`, `LEADERSHIP_UNNAMED_ROLES`, `LEADERSHIP_CHECKED`, `PersonList` and their unused strings are removed.
- **Names**: spelling exactly as published; names the site prints in capitals ("DATO’ NORMAH OSMAN", "MICHAEL MCGHEE") are written as each person's own biography writes them, and honorifics use ’. Spot-check at the end (script against the parsed pages): **29 of 29 names, 29 of 29 titles and 28 of 28 image addresses match**; none could not be confirmed. Two published titles differ from the wording of the person's biography, and both are shown as published: Adam Nicholas Wilson's title is "Chief Operating Officer, KL International Airport" while his biography says he joined as "Chief Operations Officer" overseeing the network (no appointment date shown for the title); Hani Ezra Hussin's title is "Deputy Chief Commercial Officer" while her biography dates only her 2021 appointment as Senior General Manager, Commercial Services (no date shown).
- **Portraits**: 28 AVIF files, 360 px, 158,171 bytes in all, in `public/images/corporate`; credited on `/credits` ("Leadership portraits": each name, "Photograph: Malaysia Airports Holdings Berhad", the published image link, retrieved 5 December 2026) and in `docs/design/photography.md` as client-supplied material. Alt "Portrait of <name>, <title>" / "Potret <nama>, <jawatan>". A monogram replaces any portrait that is withdrawn.
- **About**: new section 2 "What Malaysia Airports does" (two facts from Our Profile, each Official with its source and date); history adds 1992 and 1999 and says "from corporatisation in 1992"; leadership becomes the Chairman and Managing Director cards, one sentence on the 11-member Board and 18-member team, and "Meet the Board and the management team".
- **Governance**: "Ownership and board" links the leadership page; Whistleblowing links the programme, policy and concern form, and Anti-bribery the policy statement and management integrity message, each saying the text is on the corporate site (source note: listed in the Corporate Integrity menu, text not read, because it loads in the browser); new "Annual reports and statements" (2014 to 2023: annual reports, financial statements, corporate governance, sustainability reports and airport statistics as published, 37 PDF links, screen-reader names "Annual report 2023, PDF").
- **Business**: procurement and airline cards name the holders ("Chief Procurement Officer: Sr Azita Mohamed Tahir").
- **Links**: corporate navigation and the corporate home index (now 3 × 3), a "Who leads Malaysia Airports" band on the corporate home (two portrait links), one footer link (Company column; a one-line exact edit in `site-footer.tsx`, nothing else there touched), search keywords (roles in both languages and all 28 names: "Izani" and "board of directors" find the page), sitemap (automatic: 8 entries with alternates), canonical and hreflang through `languageAlternates`.
- **Navigation width**: ten sections no longer fit one row at 1024 px (Governance and Contact wrapped) and the Malay row wrapped at 1280 and 1440. The one-row navigation now starts at 1280 px (the "Sections" menu below that), the Malay labels for Overview and Our airports are "Ringkasan" and "Lapangan terbang", and the row's 4 px item gap is gone: one row at 1280 and 1440 in both languages (measured: Malay items 953 px in 965 available).

### 3. Tests changed (deliberate) and added

- `e2e/corporate.spec.ts` "about states leadership with a date, ownership after privatisation and what is not published" becomes "… and what the company does": it asserted "Leadership as of 16 November 2026", "Tan Sri Dr. Azmil Khalid" and "Full Board of Directors after the 2025 delisting" (not published); it now asserts the 5 December 2026 date, the names as published ("Tan Sri (Dr) Azmil Khalid"), the Our Profile network fact and the link to the leadership page. The page list (one h1, current item, axe), the home index list and the 360 px list each gain the leadership page. New: leadership (11 and 18 cards, source lines, 29 images with "Portrait of …" alt, the Chairman's biography opened with Enter and closed with Space with focus kept on the button, axe with it open, committee links), leadership in Malay (axe), governance (integrity links, report library, leadership link).
- `src/content/images.test.ts` "keeps public/images to the listed files and under 14 MB": `public/images/corporate` is left out of the photographs' list and 14 MB budget (unchanged for every other file) because it has its own list and budget in the new `src/content/leadership.test.ts` (6 tests: schema, 11 and 18 people, both languages and no empty or placeholder paragraph, appointment dates in the biography, committees with one chair each, only the listed AVIF files, each under 12 KB and under 256 KB in all).
- `src/components/corporate/corporate-content.test.ts`: the source check reads the people from `LEADERS`; new test for the report library (newest first, every link a PDF of its year on the corporate site); profile facts join the dated, bilingual facts.

### 4. Results

- Unit: 54 files, 726 tests pass (one earlier full run had `concierge/engine.test.ts` property test time out at 6.2 s while other agents were building; it passes alone and in the next full run). `tsc --noEmit` and `eslint` clean on every changed file.
- Production build 2 (`.next-r11corp-prod`): `/en/corporate/leadership` and `/ms/corporate/leadership` are `○`. `e2e/corporate.spec.ts` 28 of 28 (desktop and phone, axe on every corporate page); after the navigation-width change, 28 of 28 again on my dev server (no third build allowed). `pages-round11` offline-footer test 2 of 2.
- Corporate link crawl (22 pages en and ms, plus `/credits`): 90 internal targets, 744 links and anchors, 0 broken, 0 missing anchors; leadership has a self canonical and en, ms and x-default alternates.
- Layout shift: 0 on `/en/corporate/leadership`, `/en/corporate/about` and `/en/corporate` (phone, Pixel 7, desktop, 2 runs each); `/ms/corporate/leadership` desktop worst 0.0036.
- First-load JS (gzip): leadership 169.6 KB and about 169.9 KB against 169.4 for corporate pages without the biography button: `BioToggle` adds 0.2 KB.
- Looked at: leadership at 390 (light; Malay dark), 1024, 1280 and 1440 (light; dark with a biography open), the corporate home band and index, About's leadership and profile at 390 and 1440, governance at 390 and 1440, credits in dark.

### 5. Open

- With JavaScript off the biographies stay closed (the button needs it); everything else, including the first paragraph for the Chairman and Managing Director, is in the HTML.
- The Corporate Integrity, Sustainability and Awards pages render their text in the browser, so their content is linked, not summarised. The Malay corporate pages are not translated, so all Malay titles and summaries are ours and need the native-speaking editor.
- The leadership list is a snapshot of 5 December 2026 (two appointments in it date from October and November 2026); the page says so and links the official pages.

## Full-colour logo

Client request 3 (round 11): "Some strapline that shows mahb logo is white, make it consistently the dark blue color". Decision: the logo only ever appears in its official full-colour form (orange tower, blue "AIRPORTS" and runway, near-black "MALAYSIA", as traced from the official PNG in round 10), always on a white ground; the white reversed version is retired.

**Before** (dev build, looked at 390, 1024 and 1440, light and dark, English and Malay, home hero and /help): the reversed logo (white lettering, orange tower) on a midnight bar in the site header of every page, in both themes, including over the home photograph, the sticky header and the phone header; also in the phone menu, the footer, the global 404 header and the Open Graph card. Full colour appeared only on /credits and the design-system specimen.

**What changed**

1. `MahbLogo` (`src/components/art/mahb-logo.tsx`): full-colour files only; the `tone` prop (`colour`, `reversed`, `auto`) is gone. New `plate` (`true` or `'dark'`) and `plateClassName` give the logo a white plate whose padding is its clear space; `MAHB_LOGO_TAB` is the header's logo tab; each image carries `data-mahb-logo`. New token `--color-logo-plate: #ffffff` in `globals.css` (`@theme`, the same in every theme and scope; plates and tab use `forced-color-adjust: none`). `mahb-logo-reversed.svg` and `mahb-symbol-reversed.svg` deleted after a search found no reference left.
2. Site header (`site-header.tsx`): the bar is white in the light theme (97 % white frosted glass, navy ink, hairline and soft shadow, like MAHB's own sites) and stays midnight (92 %) in the dark theme; it is no longer an `on-media` scope, so its words and controls take the page's ink. The home link is a white tab the full height of the bar with rounded lower corners: in the light theme it all but vanishes and the logo lines up with the page edge; in the dark theme it hangs from the prototype strip, so the logo keeps a white ground and its clear space (12 px above and below the 44 px logo, 10 px around the 36 px phone logo and the symbol). The bar no longer turns transparent over the top of the home hero (navy words need its ground); over the hero it measures #F7F8F9 against the tab's #FFFFFF. The prototype strip ("Concept prototype, not an official Malaysia Airports website", Assistance, Corporate site, EN/BM, Display settings) is unchanged and midnight in both themes. Navigation: hover pill `bg-fill` (was a white tint), current-section rule `gold-ink` (6.2:1 on white; was `gold-bright`). Airport pill (`airport-switcher.tsx`): unset = gold edge, `gold-soft` fill, `gold-ink` pin; chosen = `line-strong` outline on `surface` (were white tints for midnight). `ScrollChrome` no longer sets `data-scrolled` (it only fed the retired fade).
3. Phone menu (`panels.tsx`): the sheet follows the theme, white in the light theme with the logo on white, midnight in the dark theme with the logo on a white plate (`plate="dark"`, 10 px padding for the 40 px logo; same padding in both themes, so nothing moves).
4. Footer (`site-footer.tsx`): the logo 48 px on a white plate with 12 px padding, on the midnight band (was the 56 px reversed logo). The trademark line is unchanged.
5. Global 404 (`not-found-content.tsx`): the header is white (light) or midnight (dark) with the logo tab. The `[lang]` 404 and offline pages use the shell header.
6. /credits uses `<MahbLogo plate>`; the design-system specimen shows the logo on white, on a plate over midnight, and the symbol; the logo note in `designSystem.notes.logo` is rewritten in English and Malay; `docs/design/design-system.md` section 10.4 describes the round-11 rules and every place.
7. Brand assets: `render-brand-assets.mjs` now draws the Open Graph card with the full-colour logo, 64 px on a white plate with 16 px padding; `src/app/[lang]/opengraph-image.png` regenerated (looked at). The favicon, `icon.svg`, app icons and Apple icon were re-rendered byte-identical (they already used the colour symbol on white); the alt text is unchanged and still true.

**Measurements** (production build, Chromium)

- The logo on white: near-black 16.3:1, blue 6.1:1, orange 3.0:1 (3.005, the official artwork). On 97 % white over black the orange would drop to 2.8:1, which is why the logo always has a solid white tab or plate rather than sitting on glass. White plate or tab against midnight: 19.4:1.
- Header words and controls, computed in the browser against the bar composited over the worst backdrop (black for the light bar, white for the dark bar), at 390, 1024 and 1440, `/en` and `/ms/help`: lowest 8.86:1 in the light theme ("Flights", "Penerbangan"), 9.71:1 in the dark theme; the airport pill 16.4 to 18.4:1.
- Layout shift on `/en`, `/en/help` and `/ms` at 390 and 1440 in both themes: 0.0000, except 0.0017 on `/ms` at 1440 in the dark theme.
- Also looked at: 320 px (the symbol on its tab), 1280 and 1920, keyboard focus on the logo tab (orchid ring visible in both themes), nav hover, high contrast light and dark, the phone menu in both themes and languages, the footer at 390, 1024 and 1440, the global and `[lang]` 404s, offline and corporate pages.
- First-load JS: the client-side edits are class strings (`panels.tsx`, `airport-switcher.tsx`, `primary-nav.tsx`) and the removal of `markScrolled` from `ScrollChrome`; no new client code or dependency. The header logo is still one preloaded SVG (the same 5.2 KB gzip file).

**Tests**

- New `e2e/logo-round11.spec.ts` (both themes, desktop and phone): no page among `/en`, `/ms`, `/en/help`, `/ms/help`, `/en/corporate`, `/en/offline`, `/en/credits`, `/en/no-such-page` and the global 404 shows a reversed file, and every shown logo sits on solid white; the header logo file has exactly MAHB's three fills (no white), and its pixels on screen are mostly white with blue, near-black and orange areas; every header word and control keeps 4.5:1 against the bar over its worst backdrop; the phone menu's logo is on white. 14 passed, 2 skipped by design (the menu test runs on the phone project only).
- No existing test changed. On production build 1 (`.next-r11logo-prod`, port 3535): `shell`, `smoke`, `layout-round4`, `platform`, `access-round6`, `ask-round6`, `polish-round5`, `polish-round10`, `polish2-round10`, `speed-round5` and `corporate` at 4 workers: 398 passed, 39 skipped, 5 failed, none in the header, footer, menu or logo: `layout-round4` "Malay at 360 px and 125% text" (desktop and phone; the word is "Semenanjung" in the home's network map panel, already reported under "Page defects") and three map-page tests ("map on a phone ... disclaimer", desktop and phone, and "the map list states each level's shared tag once", phone), which follow the floor-plan work in progress (the disclaimer now reads "Schematic floor plan, not to scale").
- Unit tests: 725 of 726; the one failure is `src/components/map/map-logic.test.ts` "fits a level and keeps the view inside it", in the floor-plan code, which this section does not touch. Types clean at build time; ESLint clean on every changed file.

**Open**

- The orange of the official artwork is 3.0:1 on white and cannot be raised without recolouring the logo (not allowed); the logo's meaning rests on its lettering (16.3:1 and 6.1:1).
- In the light theme the logo tab shows faintly (#FFFFFF on #F7F8F9) where the bar crosses the home's dark hero; intended, as the light twin of the dark theme's tab.
- `README.md`'s round-10 table still describes round 10's four SVG files; it is a history of that round and was left as written.

## Floor plans: interface

Owner: the terminal map interface (`src/components/map/*`), the map page (`src/app/[lang]/[airport]/map/page.tsx`)
and its new per-terminal plan route (`map/plan/[terminal]/route.ts`), the map copy (`src/lib/i18n/features/map.ts`,
the map line of `airport.sections` in `en.ts`/`ms.ts`, the map hub's lead in `features/coming-soon.ts`), and
Penang's registration (`src/content/airports/pen.ts`). Client request: "a detailed map of the floorplan showing all
the shops, amenities, info etc." Built on the data section above; no fact was added (every place, category, lot,
hour and location is the data section's, from Malaysia Airports' pages read 5 December 2026). Builds: dev on 3538
(`.next-r11floor`), production on 3539 (`.next-r11floor-prod`, two builds) plus one baseline build of a scratch copy
with round ten's map interface (for first-load JS); all removed.

### What changed

1. **A drawn plan per level** (`map-canvas.tsx`). Public areas are white halls with walls and a soft footprint
   shadow; passenger-only areas (piers, satellite) are tinted and hatched; an area holding a security, immigration
   or customs point is a control area (gold stripes, dashed gold line; `ZoneView.checkpoint`); kerbs are roads with
   a centre line; links dashed. Walkways are drawn only between areas: the walk graph's spokes to each published
   shop and its dead ends to unpublished lift cores are routing only (they were a fan of 60 dotted lines).
2. **Every place as a category icon, decluttered by zoom.** Markers are discs in one Direction v2 ink per family
   (`TONE_FILL`: shops info blue, food warning orange, money positive green, health critical red, information
   primary ink, prayer/toilets/family teal, lounges gold ink, travel slate, gates an ink square), the icon in the
   surface colour (4.5:1 or more in both themes); illustrative positions keep a dashed ring. `declutterMarkers`
   gives full markers (buttons with labels) to places that do not crowd one another at the current zoom, by
   priority (gates, transport, checkpoints, lounges, information first); the rest are small dots (`aria-hidden`; a
   click zooms in on one) until zoomed in. Labels: placed by `placeLabels` (no overlaps, inside the frame, off the
   route); shops, food and money are named from zoom 1.4 (`labelAllowed`); zone names keep off markers and are
   dropped where cut by the frame. Max zoom 8 (was 6).
3. **Interaction.** Hand-written pan and zoom: mouse drag, one-finger drag and two-finger pinch on touch
   (`pinchView`, `touch-action: none` on the drawing), Ctrl/Cmd + wheel, double-click, +/- and reset buttons,
   keyboard arrows, + - 0 on the drawing; animations only where motion is allowed (reduced motion: instant). The
   markers are one tab stop (roving `tabindex`): arrow keys move to the nearest marker in that direction, Enter
   selects. Terminal switcher (Terminal 1 / Terminal 2, full name for screen readers), level tabs (scroll sideways
   on a phone with the chosen one kept in view, wrap from 640 px), category chips with counts (each icon in its
   markers' colour: the chips are the colour key; new **Money and exchange** and **Clinics and pharmacy**; car
   rental under Transport, play areas under **Family and nursing**, porters under Baggage), search over name, type,
   published category, location and lot numbers with everyday words ("currency", "doctor", "coffee", "pengurup").
4. **Synchronised list** (`place-list.tsx`): the plan's level by default, or **All levels**; places grouped by the
   area they are in, each with its type, published category, side, published location and hours. A place hovered or
   focused in the list is drawn in full with its label; the place chosen on the plan is marked (`aria-current`) and
   scrolled into view in the list. It stays the screen-reader path to every place.
5. **Details card** over the plan (right side on a desktop, foot of the plan on a phone; nothing on the page moves
   when a place or deep link opens one): category, level, part of the terminal, side, published location, lots,
   hours as published, "Approximate position within <area>." (or "near <landmark> as published"), the source's
   publisher and the date we read it ("From Malaysia Airports Holdings Berhad, read 5 December 2026"), the source
   list, Route here / Start a route here into the existing planner.
6. **Phones first.** The plan's card is the height of the screen between the sticky header and the phone bar
   (`100svh - 8rem`), the drawing taking what its bars leave; the list and filters are a bottom sheet over the
   plan, opened from the handle under the drawing ("List of places · 50 places on Level 5"), which takes focus and
   gives it back (Back to the plan, Escape). Under 640 px the four pan buttons give way to dragging, a tap on a dot
   and the list (zoom buttons stay). Desktop: search, directions and the side list on the left, the plan sticky
   on the right (under the section pills).
7. **Per-terminal plan data.** The page carries the first terminal's plan; another terminal's loads on demand from
   `/[lang]/[airport]/map/plan/[terminal]` (static JSON, `generateStaticParams`; KLIA T2 119 KB raw), with a
   "Loading the KLIA Terminal 2 plan" status over the drawing and a Try again on failure.
8. **Honesty.** The chip above the drawing reads "Schematic floor plan, not to scale" / "Pelan lantai skematik,
   bukan mengikut skala" where the plan has a basis line (`map.basis`; old schematic maps keep the old words);
   About this map gains "How this plan is drawn" (the basis); "Published, without a position on the plan" lists the
   plan's `unplaced` places with their published location (13 at T1, 21 at T2, 20 at Penang). Brand names no longer
   trigger the Malay "partly in English" notice (they are the same in every language).
9. **Deep links:** `?poi=`, `?level=`, `?t=`, `?category=` (written; `?cat=` still read), `?from=&to=&sf=1`, `?gate=`.
10. **Penang's plan is switched on** (the first airport after KLIA; 10 places drawn, 20 listed). Kota Kinabalu was
    tried first: switching it on made Mount Kinabalu the card photograph on 25.6 % of coming-soon pages, over the
    25 % limit of `coming-soon-photos.test.ts` (page-defects work), so it stays a candidate with Langkawi and Kuching.

### Measured (production builds)

- **First-load JS**, `/[lang]/[airport]/map` (gzip, `scripts/qa/first-load-js.mjs`): baseline (this tree with round
  ten's map interface) 200.9 KB, after **205.7 KB (+4.8 KB, route chunks 72.2 → 77.1)**, under the 12 KB allowance.
  Reason: pinch and roving-marker handling, declutter and label rules, the list sheet, the terminal loader and the
  published-detail fields in the card and list. No new dependency. `/[lang]/map` unchanged (166.1).
- **Page weight:** `/en/kul/map` HTML 681 KB raw, 86 KB gzip, carrying Terminal 1 only (Terminal 2's places are not
  in it; e2e checks this).
- **CLS** (`scripts/qa/layout-shift.mjs`, 2 runs, 390 / 412 / 1440): `/en/kul/map`, `/ms/kul/map`, `?poi=`,
  `?t=T2&level=L2` (fetched plan), `/en/pen/map`, `?from=l5-kerb&to=g-gates-c`: worst **0.0015** (T2 at 1440), most 0.
- **Static shell:** `h1` in the first flush on `/en/kul/map`, `/ms/kul/map`, `/en/pen/map` (before any hidden
  segment); no page-level Suspense; the page stays `○`.
- **Looked at** (390 × 844 and 1440 × 900, light and dark, English and Malay): KLIA T1 Level 5, Satellite mezzanine,
  Gates (with a selected shop), Level 3; KLIA T2 Levels 3A, 3, 2, 1; Penang Level 2, departure areas, Level 1; the
  phone sheet; a route deep link. Before: at Gates 100 markers overlapped in a solid cluster on a phone and the
  level tabs wrapped into the honesty chip at 1440.

### Tests

- **Changed deliberately (each asserts the new behaviour):**
  - `src/components/map/map-logic.test.ts`: the zoom limit in "fits a level and keeps the view inside it" is 8 (was 6).
  - `src/content/floor-plans.test.ts`: "validate ... and are not registered yet" becomes "only Penang is registered"
    (Penang's plan equals the registered map; the three others still have none).
  - `e2e/map.spec.ts`: the honesty chip's words; "filters apply ..." opens the list sheet on a phone and expects
    `category=gates` (was `cat=`); "an airport without a map" uses Kota Kinabalu (Penang has its plan); "no map
    control is cut by the phone bar" no longer counts the drawing itself (one tab stop that runs on under the bar
    by design) and now also asserts that the plan's card fits between the sticky header and the phone bar
    (at most the room, more than 80 % of it).
  - `e2e/layout-round4.spec.ts`: the chip's words; "each level's shared tag once" opens the sheet on a phone.
- **Added:** `map-logic.test.ts` "round 11: floor plans" (14 tests: filters and counts, published details and the
  approximate-position words in both languages, unplaced listings and control areas, search by category, lot and
  everyday words, declutter spacing and priority and stability, labels by zoom, no label overlaps on the densest
  level at 390 px, pinch zoom about the fingers, two-finger pan, zoom limits, list order, `category`/`cat`);
  `e2e/floor-plan-round11.spec.ts` (terminal switching and per-terminal loading, level switching, a category
  filter on plan and list and in the address, search to a shop's card with source and date, deep links and the
  route hand-off, keyboard zoom and the single marker tab stop, list-to-plan sync, the phone sheet's focus,
  unplaced places, Penang, axe on three plan pages in English and Malay, light and dark).
- **Run:** `vitest run` 54 files, 738 tests passed; `tsc --noEmit` and `eslint` clean on every changed file.
  Production e2e (final build): `floor-plan-round11` 46 passed, 6 skipped by design (run twice); `map`,
  `layout-round4`, `access-round6`, `guides`, `flight-round5`, `shell` (both projects): every map test passed.
  Failures seen outside the map, not touched: `/ms` home "Semenanjung" broken mid-word at 360 px and 125 %
  (`layout-round4`), the guides hub's two status regions (`guides`), the home's "Try again" timeout
  (`access-round6`), a delayed flight page's CLS (`flight-round5`).

### Open

- Positions stay approximate within published areas: Malaysia Airports publishes no floor-plan drawing. Toilets,
  lifts, escalators and gates' exact positions are not published, so the plan shows only what the data has.
- Site search still leaves the published floor-plan places out and answers "not published yet" for money changers
  and pharmacies (`documents.ts`, the data section's choice; for the search owner).
- Kota Kinabalu, Langkawi and Kuching stay candidates (see item 10); Kota Kinabalu needs a fourth photograph or a
  rotation change in the coming-soon cards before it is switched on.
- On a desktop the first view frames a level's places, so at Satellite mezzanine the diamond's top and bottom tips
  fall outside the first view (zoom 1 is the minimum); every place is in view.
- The terminal switcher is rendered twice (the side column on a desktop, the plan's bar on a phone), one hidden.
- I ran one read-only `git status` by mistake early in the session; it changed nothing.

## Speed

Owner: assignment items 1 to 3 (LCP of the photo-led pages, the directory's TBT, first-load JS, CLS and axe). Builds:
production `.next-r11speed-a` on 3514 (baseline, the tree as it stood at 19:18) and `.next-r11speed-b` on 3515 (after;
two builds). Method as R10-7: `scripts/qa/lighthouse.mjs --diagnostics`, Lighthouse 13.6, mobile, simulated slow 4G and
4x CPU, 3 runs, median, the optimizer warmed first (`warm.mjs` of R10). This machine: benchmark index 1,945 to 3,221 (45 runs),
load average under 2.5 while measuring. Summaries and full reports of the after set: session scratch,
`r11-speed/lh-after/` (verification will produce the committed ones).

### What changed

1. **The airports directory hydrates instead of being rebuilt** (`src/components/airport/airport-directory.tsx`,
   `src/app/[lang]/airports/page.tsx`). The whole directory sat in the Suspense boundary that `useSearchParams()` (for
   `?then=`) makes the browser render: the static HTML was the fallback, and after the scripts loaded the browser built
   all 1,136 elements again (39 cards, the map) and swapped them in. Trace, unthrottled: one 102 ms render task, then a
   90 ms restyle and relayout of the page (Lighthouse's phone: a 415 ms and a 178 ms long task). Now only a leaf that
   draws nothing (`ThenParam`) reads `useSearchParams` in its own boundary (the next16-notes rule "Suspense at the
   smallest leaf"); the directory hydrates from its static HTML, in React's 5 to 14 ms slices, with no long task.
   `?then=` applies after hydration; with it the directory is drawn afresh with its banner (a `key`), because inserting
   the banner above hydrated cards measured CLS 0.04 to 0.07 (the old swap measured 0, new nodes do not count). So a
   `?then=` visit costs what every visit cost before; a plain visit does not. Visitors without JavaScript get the same
   directory as before.
2. **The directory's largest paint is fetched first.** The lead card's photograph (KLIA, the mosaic's large card) was
   lazy: requested after the first layout (resource load delay 170 to 310 ms, Lighthouse "LCP resources shouldn't use
   loading=lazy" and "fetchpriority=high should be applied"). It is now `priority` (preloaded in the head with
   `fetchPriority="high"`, eager); the four other mosaic photos stay lazy, so nothing else joins the first load.

No photograph, motion, colour, copy or layout changed: screenshots of `/en/airports` and `/en/airports?then=parking`
at 390 and 1440, device scale 2, before and after: 0 pixels differ (looked at).

### Measured (before = build A, after = build B; runs in brackets; hero = the LCP photograph at Lighthouse's phone size)

| Page | Performance | LCP (runs) | LCP element | TBT (runs) | CLS | Hero transfer |
|---|---|---|---|---|---|---|
| `/en/airports` before | 80 | **3.77 s** (3.77/3.83/3.70) | a lazy card photograph (Lighthouse names none) | **377** (332/445/377); first set 880 (880/426, one run `NO_NAVSTART`) | 0 | 14.5 KB, Low priority, requested at about 320 ms |
| `/en/airports` after | **92** | **3.10 s** (3.49/3.10/3.10) | the lead card's photograph (`li.group/card img`) | **139** (150/139/92) | 0 | 14.5 KB, High, preloaded |
| `/en` before / after (unchanged code) | 89 / 86 | 3.33 (3.33/3.33/4.10) / 4.08 (4.11/3.33/4.08) | the hero clip's poster | 95 / 78 | 0 / 0 | 14.8 KB |
| `/en/kul` | 91 / 92 | 3.34 (3.14/3.34/3.63) / 3.11 (3.63/3.11/3.11) | the hero clip's poster | 141 / 158 | 0.003 / 0.003 | 9.7 KB |
| `/en/kul/transport` | 91 / 91 | 3.40 (3.07/3.63/3.40) / 3.41 (3.49/3.41/3.06) | the place band's photograph | 83 / 149 | 0.003 / 0.003 | 9.2 KB |
| `/en/kul/parking` | 91 / 93 | 3.33 (3.57/3.14/3.33) / 3.12 (3.12/3.03/3.32) | the place band's photograph | 111 / 59 | 0.003 / 0 | 14.3 KB |
| `/en/guides` | 93 / 93 | 3.19 (3.19/2.52/3.32) / 3.17 (3.18/3.17/2.80) | the hero photograph | 51 / 51 | 0 / 0 | 13.5 KB |
| `/en/kch/parking` | 94 / 94 | 3.04 (3.41/3.04/3.04) / 3.05 (3.05/3.03/3.47) | the hero photograph | 56 / 46 | 0 / 0 | 11.8 KB |

- **Directory: TBT 377 → 139 ms (target 200 met), performance 80 → 92, LCP 3.77 → 3.10 s.** With applied
  throttling (`--profile=slow4g-applied,150,1638,750,4`, 3 runs) LCP 2.33 → 1.99 s and TBT 979 → 531 ms.
- **The six other photo-led pages: unchanged, 3.04 to 3.41 s simulated (target 2.5 s not met).** Their code did not
  change; the differences above are run spread (the home's runs span 3.33 to 4.11 s in both builds). With applied
  throttling (1 run each, build B) the photograph paints at **1.99 to 2.19 s** on all six.
- **Video heroes** (checked in the traces): the poster is the LCP element on `/en` and `/en/kul`; the clip is requested
  after `load` (home: load 522 ms, clip 677 ms; KLIA 451 and 619 ms) and is not in Lighthouse's LCP graph; TBT unchanged.
- First-load JS (`scripts/qa/first-load-js.mjs`): `/[lang]/airports` 181.64 → **181.70 KB** (+66 bytes, the leaf and
  its boundary); every other route unchanged. Against R10-8 (180.8) the route is +0.9 KB: 0.8 the map's per-band codes
  (map log above), 0.06 this change.
- CLS (`scripts/qa/layout-shift.mjs`, CPU=4, 2 runs, 390, 412 and 1440): `/en/airports`, `/ms/airports`,
  `/en/airports?then=parking`, `/ms/airports?then=transport` worst **0.0045** (before: 0.0106 on `/ms/airports` at 1440).
- axe (WCAG 2.0 to 2.2 A and AA): `/en`, `/ms` airports, plain and `?then=parking`, 390 and 1440, light and dark: 16
  loads, **0** violations, no console errors.

### Why the photo-led pages stay at about 3 s in this method (traces, and Lantern recomputed from saved traces)

Every per-page check the assignment lists comes out clean: each hero is in the static HTML, preloaded in the head
with `fetchPriority="high"` and `sizes="100vw"` (the 750 px AVIF, 9.2 to 14.8 KB, 2 to 4 % of the bytes charged); the
observed (unthrottled) LCP equals FCP on every page, so no reveal, scrim or `hero-settle` animation delays the
photograph's first paint (phases: TTFB 12 to 20 ms, load delay 22 to 48, load 12 to 59, render delay 89 to 222 ms,
the page's first style and layout). The 3 s comes from how Lighthouse simulates an **image** LCP
(`@paulirish/trace_engine/.../LargestContentfulPaint.js`): it charges every request that finished before the observed
paint. Next.js 16 writes the route's 13 to 15 chunks as `async` scripts in the head (React `preinit`,
`next/dist/server/app-render/required-scripts.js`; no setting changes it); Chrome requests them the moment the
stylesheet arrives, and on a local server they finish 3 to 45 ms later, always before the first frame (about 170 ms
after the stylesheet). A script counts unless its evaluation task survives Lantern's 10 ms pruning and starts after the
paint; React DOM's (72 KB) evaluates in 4 ms, so it always counts. Text LCPs are simulated from HTML and CSS only, which
is why the text-led pages sit at 1.2 to 1.5 s. Served variants of the home (`variant-proxy.mjs`, same build, 3 runs):

| `/en` variant | LCP |
|---|---|
| as built | 3.34 s (3.34/3.63/3.23) |
| without its 4 home-only chunks (44 KB) | 3.34 s (3.79/3.34/3.11) |
| only React and the Next.js runtime (4 chunks) | **3.04 s** (3.04/3.04/3.04) |
| no first-load script at all | **2.13 s** (2.28/2.11/2.13) |
| `content-visibility: auto` below the hero | 3.36 s, and Lighthouse accessibility 97 (contrast cannot be read in skipped content): rejected |

So with the framework's own two chunks charged the floor is about 3.0 s however little the page ships; 2.5 s needs
the scripts to finish after the first paint, which is Next.js's script injection, not the pages. Trimming the
stylesheet (44 KB, one per site), Hanken (36.5 KB) or the document (the home's 75 KB, 45 KB of it the RSC payload)
would each save under 0.2 s and is a larger project than this round. Not done for that reason.

### Tests

- No test changed, skipped or loosened. The smoke test's comment "its tree is replaced once, so retry the reading"
  no longer describes a plain visit; the retry is harmless and the assertion unchanged.
- `tsc` and `eslint` clean; `vitest run` **738 of 738**. Production e2e on build B (both projects, 4 workers,
  `--trace off`): `smoke`, `polish2-round10`, `map-round11`, `polish-round10`, `polish-round5`, `trust`, `handoffs`,
  `map`, `pages-round11`, `shell`: **307 passed, 45 skipped by design, 0 failed** (build 1, without `shell`: 240 and 42).

### Open

- The six photo-led pages: 3.0 to 3.4 s simulated (2.0 to 2.2 s applied), for the reason above.
- The same client-rendered-boundary pattern remains elsewhere: `/en/kul/transport` (a 514-element boundary: the
  planner reads its query through `useSearchParams`; applied-throttling TBT 1,031 ms in one run) and `/en/kul/parking`
  (61 and 293 elements). Their simulated TBT is under 200 ms today; the fix is the directory's (read the URL in a leaf).
- First-frame style and layout is 98 to 139 ms unthrottled on the home and the directory (about 900 elements styled
  twice; container queries); it does not move the simulated LCP but does delay the real first paint on slow phones.

## Polish 0

Owner: every blocker and issue of `docs/design/critique-round11-0.md` (7.5 / 10). Builds: dev `.next-r11polish0` on
3520, production `.next-r11polish0-prod` on 3524 (two builds, 928 static pages each, exit 0, no warnings); both
folders, the server's `.data` and the `.next-r11polish0*` lines of `tsconfig.json` and `next-env.d.ts` removed
afterwards. No new dependency; no fact added (every place, lot, hour and location is the floor-plan data's, from
Malaysia Airports' pages read 5 December 2026; the clips and portraits are the round's own files, re-cut or re-framed).
Before: the critique's measurements (the generator of the floor-plan coordinates was not kept, so the round-11 tree was
the only "before"); after: production build 2 unless noted. Looked at every before and after screenshot named below.

### Blockers

1. **Search agrees with the floor plans** (`src/lib/search/documents.ts`, `engine.ts`, `src/content/airports/kul.ts`).
   - The plans' published places are results: one per brand (or facility) per terminal, 237 per language, listing its
     levels and lots ("Cafes · 2 places · Gates, Satellite mezzanine · CPI-4-A03, SAT-M-A20"), linked to its first place
     on the plan (`/kul/map?t=T1&level=GATES&poi=starbucks-cpi-4-a03`); titles that repeat across terminals get the
     terminal ("Starbucks (Terminal 1)"). A lot number finds its outlet ("S6-3-A04" → A&W). Places tied to a facility
     record are still found through that record.
   - Gaps retired where a registered plan draws the kind (`GAP_KINDS`, `plannedKinds()`): money changers, pharmacies,
     smoking rooms (KLIA T1, T2 and Penang) and charging points (Penang). "money changer" now lists the 18 bureaux,
     "pharmacy"/"farmasi" Caring Pharmacy, "smoking"/"merokok" the published smoking rooms, "starbucks" both terminals.
     The "not published at {airport}" lines count plan places too (`servesKind`), so "pharmacy penang" still says
     Penang does not publish one, and "money changer klia" no longer can.
   - KLIA's facility records no longer call what the plan places "not yet verified": prayer rooms (published on all
     levels of the Main Terminal Building and in the Satellite Building; the plan places the Satellite's), Lost & Found
     (Level 2, next to the Food Garden entrance, as published; linked to the plan's point), medical services (Menara
     Clinic, 24 hours, MTB-3-L14 and SAT-P-A07) and ATMs (the plan places CIMB Bank and Bank Islam). EN and MS.
   - Search index (`/en/search/index.json`, fetched on first use): 217 KB raw, 37.3 KB gzip.
2. **Sparse levels no longer look broken** (new `src/content/floorplans/layout.ts`; `kul-t1.ts`, `kul-t2.ts`, one
   point in `kul.ts`, `candidates.ts`; `map-logic.ts` `baseScale`; `map-canvas.tsx`).
   - Points sit on an evenly spaced grid centred in their published area, at least 48 units from its walls (cells 2.4
     times wider than tall, for the names), clear of the points already drawn there (gates, checkpoints); an area with
     five places or fewer has them as one row on its centre line. A place published "next to" a drawn place sits 36 to
     54 units from it (Lost & Found by Food Garden, the Calm Room by Din Tai Fung, the klia2 satellite sensory wall by
     Michael Kors); in a row its neighbour goes in the middle. 286 KLIA points re-laid once by a script (scratch, kept
     out of the repository as before; rerunning it moves nothing); the candidates (Penang, Langkawi, Kota Kinabalu,
     Kuching) are laid by `layoutArea` when built.
   - The first view frames the level's places, their box plus 15 % (at least 420 x 200 units, at most 2.4 times the
     whole drawing's scale; on a sparse level 30 px of room at each edge for the outer names); on a tall phone frame a
     crowded level (12 places or more) opens up to 1.6 times larger and pans sideways.
   - A level with fewer than six places is a labelled row: every place a full marker with its name.
   - Measured (first view, places named): T1 Level 4 1 of 1 (was one icon on the left wall at (76, 390)), Level 2 4 of
     4 at 1440 and 390 (was 7-ELEVEN top left, Food Garden and Lost and Found stacked bottom right), Level 1 6 of 6
     (390: 4 of 6), klia2 Level 3A 3 of 3, Level 1 2 of 2, Penang Level 2 1 of 1 and Level 1 2 of 2, all in the middle
     of the view (unit test: the places' middle within a tenth of the view's).
3. **"Semenanjung" whole at 360 px and 125 %** (`network-map.tsx`): below `sm` the peninsula's title stands above its
   half-width panel, as Borneo's does. `e2e/layout-round4` "Malay at 360 px and 125% text" passes (both projects);
   `map-round11` (panels, Borneo the larger on a phone) passes.

### Issues

1. **The plan names its places at the first zoom** (`map-logic.ts` `labelAllowed`, `map-canvas.tsx`). Every place is
   named where its short name fits (`placeLabels`, no overlaps, the places people look for first winning room), and
   each area's unnamed places are counted in one badge ("+22 places" / "+22 tempat", top right of a rectangular area
   or at the foot of the satellite) that zooms in on the area when tapped (a pointer convenience like the dots: the list
   names every place). Named at the first view, 1440 / 390: T1 L5 48 % / 24 % (was 13 labels, all zones and
   checkpoints), Gates 25 % / 13 % (was 5 labels), Level 3 63 % / 44 %, Satellite mezzanine 100 % / 100 % (was 2
   labels), klia2 L3 52 % / 27 % (was 2), L2 42 % / 29 % (was 3), L1A 80 % / 53 % (was 0); 0 label overlaps
   everywhere. **Partly fixed:** the target of 60 % / 30 % is met on Level 3, the mezzanine, L1A and every sparse
   level, not on T1 Level 5, Gates or klia2 L2 (the satellites hold 40 to 50 places each); the landmarks (check-in
   rows, Aerotrain, piers, kerb) are drawn as the areas and points they already were, not as new named shapes.
2. **The clip seams no longer ghost** (`public/video/langkawi-coast*`, `langkawi-cenang*`): each is a boomerang of one
   clean, single-direction stretch (3.5 s and 3.0 s after the old cross-fade), easing to a stop over 0.6 s at each
   turn; loops 8.1 s and 7.1 s; new posters (the loops' first frames, 127 and 96 KB) and blur placeholders. Seam
   (luma, 25 % scale) against the median frame step: 0.29 x and 0.33 x (was 0.59 x and 1.08 x, with the double
   exposure inside the loop); looked at the 4 fps tiles: no frame shows two viewpoints. Credits: "played forward and
   back" (EN/MS) and the changes paragraph; `docs/design/photography.md` updated. Re-cut from the 1280 px files, not the
   Commons originals (not kept).
3. **KLIA clip** (`videos.ts` `phoneZoom`, `hero-motion-layers.tsx`, `globals.css`): the phone band (KLIA overview and
   the Flights network page) is zoomed 1.25 from its bottom-left corner, poster and clip together, so the winglet logo
   is out of it (looked at 0.5, 3 and 6 s on both pages); a layer whose clip plays stops drifting and rests at 103 %
   (was pushed to 110 %). **Partly fixed:** the desktop frame still shows the winglet's tip, and the 720p original and
   MAHB's own footage are still to come.
4. **No light-theme zebra** (`airport-bar.tsx`): in the light theme the airport strip is a light navy tint
   (`primary-soft`) with navy words, the gold code badge and a hairline, so header, strip and section bar are one light
   unit under the prototype strip; the dark theme keeps the midnight band and its photograph.
5. **Lighter home** (`videos.ts`, `hero-motion-rules.ts`): phone renditions re-encoded at 480 x 360 (4:3, cut at the
   poster's own object position so clip and poster coincide) and 340 to 380 kbps: 0.29 to 0.35 MB (were 0.42 to 0.78);
   a phone on 3G keeps the (drifting) poster. Lighthouse mobile, 3 runs: home total 1.00 MB (was 1.44), LCP 4.07 s
   median (3.63/4.07/4.08; was 3.78, 3.32 to 4.09), TBT 126 ms; KLIA 3.32 s (3.10/3.32/3.64; was 3.12), 0.97 MB;
   Langkawi 3.10 s (3.10/3.10/3.76), 0.91 MB; accessibility 100 in every run. The LCP element is the poster (750 px
   AVIF 13.0 KB). **Partly fixed:** the 2.5 s simulated target is not met (the speed log's head-script floor); real-
   device filmstrips are still to be recorded.
6. **Section-aware cards** (`coming-soon-model.ts` `CARD_TURNS.only`, `cardTurns`): KLIA's shops-and-food cards turn
   through the terminal buildings (canopy, roof, aerial), its parking and transport cards through the KLIA Ekspres,
   the kerbside roof and the aerial view; Penang's parking and transport cards through the bridge road and the
   terminal, its shops and food through the street stall and the Blue Mansion. No photograph over 25 % of the pages.
   **Partly fixed:** the library has no photograph of KLIA's shops or restaurants, so a KLIA shops card shows the
   terminal, not food or retail.
7. **Pangkor, Labuan and Sibu on the wing photograph: not fixed.** It needs new licensed photographs (Labuan's
   waterfront, Pangkor's jetty) through `docs/design/photography.md`; not sourced in this pass.
8. **Leadership: portrait-led** (`leader-card.tsx`, `bio-toggle.tsx`): 3:4 portraits, 180 x 240 on the lead cards and
   from `sm` on every card (96 x 128 on a phone), name and title under them, the studio white blended into a light
   rounded frame (greyer in the dark theme, so no white square glares); the biography opens whole, at body size, in a
   sheet (a modal `<dialog>`, 34 rem at the right on a desktop, full width on a phone) named by the person, focus on
   its Close button ("Close biography" / "Tutup biodata") and back to the button on Escape, Close or a click outside.
   Source lines and committee cards unchanged.
9. **About this prototype, "What production would need"**: on a phone two columns that fit, "Dependencies:" written
   under what each integration provides (as the data table above it). No sideways scroll at 390.
10. **Pause in one place**: from 768 px the bottom right corner of every hero, 8 px from its foot, the credit beside it
    (home, airport overviews, network and corporate heroes, the place band); on a phone the top right of the band.
    Measured at 768, 1024, 1280, 1440 and 1920 on ten key pages: at x 1388 (1440) on every one, covering nothing.
11. **klia2 published locations verbatim**: the S6 lots' "Published location" reads "Level 2, international departure
    level, lot …" (MAHB: "LEVEL 2 - INTERNATIONAL DEPARTURE LEVEL"); "(Satellite Building)" stays in the area's name.
12. **One spelling of the Chairman's name**: "Tan Sri (Dr) Azmil Khalid" in About's timeline and the news item (EN and
    MS); "Tan Sri Dr." only inside the quoted source headline.

### Checks

- `tsc --noEmit` clean; `eslint` clean on every changed file; `vitest run` 54 files, 748 tests passed.
- e2e on the production build (desktop and phone): `layout-round4`, `map-round11`, `map`, `floor-plan-round11`,
  `ask-round4`, `ask-round6`, `motion-round11`, `corporate`, `logo-round11`, `pages-round11`: 316 passed, 40 skipped by
  design, 4 failed in `corporate` (locators my changes made ambiguous; updated below; `corporate` again: 28 passed);
  `motion-round11` and the Malay layout test again on build 2: 52 passed.
  `guides`, `access-round6`, `shell`, `smoke`: 203 passed, 3 failed, all failures listed before this pass by "Floor
  plans: interface" (the guides hub's two status regions, the home's "Try again" timeout on the phone).
- axe (WCAG 2.0 to 2.2 A and AA, after a scroll pass): 0 violations in 68 scans (17 pages x 1440 light and dark, 390
  light and dark: the light strip, the plans' sparse and badge levels, search, credits, leadership, About, `/ms`). No
  sideways scroll. Badge text ink-2 on surface 9.8:1 (light).
- CLS, 4x CPU, 2 runs, 390 / 412 / 1440: worst 0.0032 (`/en/kul/map?t=T1&level=L2`); home, `/ms`, leadership, About,
  `/ms/parking` 0.
- First-load JS (gzip): `/[lang]/[airport]/map` 206.6 KB (205.7 in "Floor plans: interface": +0.9, the badges and the
  view rules); `/[lang]/corporate/leadership` 169.9 (169.6: +0.3, the sheet); the home and airport routes change by a
  few hundred bytes of class strings and one flag.

### Tests changed (deliberate behaviour changes)

- `src/lib/search/search.test.ts`: "tukar wang", "pengurup wang", "money changer" no longer expect the
  money-changer gap (replaced in the 15-query list by "caring pharmacy"); "smoking"/"merokok", "pharmacy"/"farmasi",
  "charging" and "money changer" now expect the published places and no gap. Added "polish 0: floor-plan places in
  search" (no gap covers a drawn kind; no "not published at" line for an airport whose plan draws the service; one
  result per brand per terminal; KLIA facility texts).
- `src/components/map/map-logic.test.ts`: the first view frames the places' box plus 15 % on a wide frame too (was:
  never past "cover"); shops and food are named from zoom 1 (`LABEL_ZOOM` 1, was 1.4). Added five "sparse levels open
  on their places" tests.
- `src/content/videos.test.ts`: a boomerang loop lasts twice its segment plus 1.2 s (others: at most the segment).
- `src/components/ui/hero-motion-rules.test.ts`: a phone on 3G is blocked (added).
- `src/components/coming-soon/coming-soon-photos.test.ts`: added "fit the section".
- `e2e/motion-round11.spec.ts`: once the clip plays, a clip hero has no drift (was: drift paused or running with it).
- `e2e/ask-round4.spec.ts`, `e2e/ask-round6.spec.ts`: "smoking", "pharmacy", "farmasi", "charging", "money changer"
  lead with the published places and show no "not published yet" line.
- `e2e/corporate.spec.ts`: the biography opens in a named dialog, focus to Close and back on Escape (was: inline,
  `aria-expanded`); About's Chairman heading matched exactly (the timeline now spells the name the same way) and no
  heading uses "Tan Sri Dr."; the Malay card's title is the first of two (the sheet repeats it).

### Open

- Issue 1: the dense satellite levels name a quarter to a half of their places at the first view; drawn landmarks.
- Issues 3, 5: the desktop KLIA frame still shows the winglet tip; Commons 720p and MAHB footage; real-device LCP.
- Issue 6: a KLIA shops-and-food photograph; issue 7: Labuan and Pangkor photographs.
- The relayout script and the boomerang script are in the session's scratch folder, not the repository, as the
  round's data generator was.
- During clean-up I ran one read-only `git status` by mistake (its output discarded); it changed nothing.
