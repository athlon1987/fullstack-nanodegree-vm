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
