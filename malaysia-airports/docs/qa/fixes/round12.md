# Round twelve fix log

## Floor plan

Owner: the terminal floor plans (`src/components/map/`, the round-11 data in `src/content/floorplans/`, the map
page `src/app/[lang]/[airport]/map/page.tsx`, the map strings in `src/lib/i18n/features/map.ts`). A lean, single-agent
round on critique 11-1 issues 1, 3, 4, 8 and 9, verification round eleven open items 2 and 3, and gallery notes 19
and 20. No new facts: every place, landmark and string comes from the round-11 data or from Malaysia Airports' own
pages as captured on 5 December 2026; positions stay schematic and say so.

### What changed

1. **The plan is the page** (critique 11-1 issue 1, gallery note 19).
   - From 1024 px the drawing takes the content's full width and `min(72vh, 46rem)` of height. The card's top edge
     holds the level tabs, the honesty chip ("Schematic floor plan, not to scale") and the zoom controls; the four pan
     buttons sit in the drawing's bottom right corner. The search, the filters, the list of places and the
     directions moved under the plan (search, filters and list on the left, directions on the right); a "Find a
     place" button in the plan's controls goes to the search. Every feature is where it was in the DOM order, and
     keyboard operable.
   - The two terminal chips are folded into the terminal switch, which moved into the title row; each option says
     its levels and places ("7 levels · 198 places"), shown from 1024 px and read on every screen
     (`MapTerminalSwitch`). Penang (one terminal) keeps its chip.
   - Phones: the card runs edge to edge and is the height of the screen between the sticky bars; the honesty chip
     and the zoom controls sit over the drawing's top corners (the first view frames the places below them,
     `FrameSize.inset`). The drawing is scrolled into view when a level, a filter or a `?poi=`/`?level=` deep link is
     chosen, and after a search result or a complete route on every screen (`revealDrawing`).
   - The place card never covers its place: on a desktop it is docked at the right (22rem) and the place is moved
     into the part of the drawing it leaves free (`viewShowing`, `cardFree`), whether it was chosen on the plan, in
     the search, the list or a deep link; on a phone the existing card at the foot of the plan, the place moved into
     the band above it. The pan buttons move left of the card while it is open.
2. **Names at first view** (critique 11-1 issue 3).
   - One pure layout for the drawing, shared by the plan and its tests (`planLayout`, `arrangePlaces` in
     `map-logic.ts`): greedy by priority, each place gets a full marker where its disc has room and a name where a
     pill fits beside, above, below or at a corner of its own disc. A name beside its icon is one capsule with it;
     above, below or at a corner it is 3 px off the disc. No name overlaps another name, icon, area name, landmark
     word or the route, and every other full icon is at least 8 px further from it than its own, so no name sits in
     the gap between two icons; dots (places with no room for an icon) keep 3 px off every name.
   - Name widths come from the letter widths of the plan's face, measured in the browser (`textWidth`), and the
     text is written from the disc outwards: no name overflows its pill or runs under its icon.
   - The first view names as much as it can: it is moved along a crowded level to where most places are named, and
     on a phone it may open zoomed in on the busiest part (`firstView`, `levelHome`; up to 2.2x, "Reset view"
     returns there, zoom out shows the whole level). A level with a filter on, a sparse level and a level with a
     route shown keep the plain framing (every place the filter keeps, the route's context).
   - Counts of unnamed places sit inside their own area, top left under the area's name; on the piers and the
     satellite they are by kind ("3 shops", "14 shops · 6 places to eat · 2 more"), elsewhere "+N places".
3. **A building, not a network** (critique 11-1 issue 4).
   - The walk graph is drawn only under a route. Doorways are marked where a walkway crosses from one area into
     another (the kerb's doors among them): a gap in the wall with two jambs (`doorways`; in the key as "Doorway
     between two areas").
   - Published landmarks as named shapes: Malaysia Airlines' check-in rows on Terminal 1 Level 5 (B, D, F and G, H)
     as counter islands with their letters; the Aerotrain as a track with its name on the published link between
     the contact pier and the satellite; gate frontages along the piers from what is published (the gate records
     A, B, G and H; klia2's areas published as "LEVEL 1A - GATE J" and so on, labelled "Gates J"). Nothing is drawn
     that the sources do not give: no gate numbers, no door numbers (MAHB's listing mentions "Door 1" and "Door 8"
     but no positions), no rows A, C or E. Their positions are as schematic as the plan, which keeps its chip.
4. **Published location, verbatim** (critique 11-1 issue 8, verification item 3).
   - 318 places now carry `asPublished` (`src/content/types.ts`): Malaysia Airports' zone and location strings
     exactly as published (HTML entities decoded, outer spaces trimmed, MAHB's capitals, typos and spacing kept):
     the 274 places from the Shop, Dine & Services listing of both terminals (drawn and unplaced), 28 facilities from
     the facilities pages, the taxi, bus, car-rental and lost-and-found places from their own pages, and the Calm
     Room. Written by a script from the captures of 5 December (read as data with `python3 -I`; no page re-fetched).
     Where MAHB lists an outlet twice with different strings, the one that agrees with its zone and lot is kept:
     Flight Club ("CONTACT PIER INTERNATIONAL, CPI-4-A04"; the other record says "CONTACT PIER DOMESTIC"), Little
     Malaysia, CIMB Bank, Bank Islam. The buggy service's two published items are joined with "; ".
   - The card shows them under "Published location" (in English on both language pages, marked `lang="en"`); our
     reading stays under "Part of the terminal" and "Area". A place without a published string keeps our wording
     under "Location", not "Published location". The unplaced list does the same.
5. **The phone list sheet** (critique 11-1 issue 9, gallery note 20). Escape closes the sheet from anywhere in it
   (the handler moved from the header bar to the sheet's `section`) and focus returns to the "List of places"
   handle. The handle's filter count is a pill on the title's line ("1 filter on", "2 penapis aktif") that never
   wraps alone.

New strings, English and Malay: `mapPages.canvas.groupShops`, `groupFood`, `groupOther`, `gates`, `find`,
`panControls`; `mapPages.plan.filtersOn`, `tools`; `mapPages.legend.doorway`.

### Measured

Before: round eleven's tree, production build 1 (`.next-r12plan-prod`, before any change). After: production build 2,
and for the last change (name widths and anchoring, see "Open" 2) the dev server. Playwright Chromium, 1440 x 900
and 390 x 844 (Pixel 7), light, Kuala Lumpur morning clock.

| | Before | After |
|---|---|---|
| Drawing at 1440 x 900 | 726 x 419 at x 565, y 472, beside a 24rem column (24 % of the window) | **1142 x 647 at x 149, y 413**, full content width; 487 px of it on the first screen |
| Drawing at 390 x 844 | 356 x 462 at y 533; about 250 px above the phone bar | **390 x 590 at y 275**; 510 px above the phone bar (60.4 % of the screen) |
| Place card over its place (plan click on the right-most / lowest marker, Gates and Level 5, both widths) | could cover it | **0 of 4** covered (the place moves to x 515 at 1440, y 419 at 390) |
| CLS, 4x CPU (`/en/kul/map`, `?poi=starbucks-cpi-4-a03`, `/ms/kul/map?t=T2&level=L2`) | n/a | 1440: 0.0004, 0.0004, 0.0010; 390: 0.0023, 0.0023, 0.0008 |
| First-load JS, `/[lang]/[airport]/map` (gzip, `scripts/qa/first-load-js.mjs`) | 206.7 KB | **210.5 KB (+3.8 KB, over the +2 KB budget)**; other routes unchanged (home 199.5); CSS 39.4 to 39.7 KB |

Places named at the first view (the plan's own layout; each name within 6 px of its icon, 0 names overflowing their
pill, measured in the browser):

| Level | 1440 before | 1440 after | 390 before | 390 after |
|---|---|---|---|---|
| T1 Level 5 | 24 of 50 | **39 (78 %)** | 10 of 50 | **22 (44 %)** |
| T1 Level 4 | 1 of 1 | 1 | 1 of 1 | 1 |
| T1 Satellite mezzanine | 17 of 17 | 17 | 11 of 17 | **13 (76 %)** |
| T1 Gates | 20 of 80 | **33 (41 %)** | 9 of 80 | **21 (26 %)** |
| T1 Level 3 | 25 of 40 | **33 (83 %)** | 14 of 40 | **15 (38 %)** |
| T1 Level 2 | 4 of 4 | 4 | 4 of 4 | 4 |
| T1 Level 1 | 6 of 6 | 6 | 4 of 6 | 5 (83 %) |
| T2 Level 3A | 3 of 3 | 3 | 3 of 3 | 3 |
| T2 Level 3 | 25 of 48 | **30 (63 %)** | 11 of 48 | **16 (33 %)** |
| T2 Level 2 | 22 of 52 | **25 (48 %)** | 11 of 52 | **13 (25 %)** |
| T2 Level 1A | 24 of 30 | 25 (83 %) | 10 of 30 | **14 (47 %)** |
| T2 Level 1 | 2 of 2 | 2 | 2 of 2 | 2 |

Build 2 (before the width fix) measured 1440: L5 36, L3 32, Gates 32 (40 %), T2 L3 28, L2 24, L1A 25; 390: L5 22,
L3 16, Gates 21, T2 L3 16, L2 13 (25 %), L1A 13: the targets held on the production build too. Before, names could sit
up to 6 px from their icon but with another icon as near (12 such names on Level 5 at 1440, 19 on T2 Level 3); after,
every other icon is at least 8 px further off.

### Tests

- Unit: `src/components/map/map-logic.test.ts` adds "round 12: the plan names its places at the first view": for
  each of the 12 levels, at least 40 % named at 1440 and 25 % at 390, no name more than 8 px from its own icon,
  every other icon at least 8 px further off (dots 3 px), names inside the free area and apart, badges inside their
  area at its top left; grouping by kind on the piers and the satellite; doorways on walls and at the kerb; gate
  frontages only from published gates; the Aerotrain track. `src/content/floor-plans.test.ts` adds "stores the
  published zone and location verbatim, each containing its lot as the source gives it" (274 listing places; the
  first lot whole, further lots whole or in the listing's short form; S & CO, Starbucks, the Calm Room and klia2's
  buses checked against the captured strings). 764 of 764 unit tests pass; `tsc` and `eslint` clean.
- e2e, changed on purpose (layout changed):
  - `layout-round4` "map on a phone": the chip is inside the drawing (was a strip above it); now also asserts the
    drawing's top at or above y 300 and 60 % of the first screen above the phone bar on `/en/kul/map`, and that no
    place or button lies under the chip.
  - `map.spec` "with a route set, the drawing starts on the first screen": at 1440 the drawing is now at least
    1100 px wide and 72vh tall with at least 480 px on the first screen (it asserted the whole 419 px drawing on the
    first screen).
  - `map.spec` "no map control is cut by the phone bar": the card is found by `[data-plan-card]` (the chip's parent
    is no longer the card); the same height limits.
  - `floor-plan-round11` "keyboard..." and "the list and the plan stay in step...": wait for the Gates plan before
    reading its dots (the server's HTML draws Level 5 until the address is read; on a slow server they read Level 5).
- e2e, added: `floor-plan-round11` phone sheet test: Escape from the list itself and from a filter chip closes the
  sheet and returns focus to the handle; new test "the handle names the filters on in a pill that never wraps
  alone" (English and Malay).
- Results: the four specs (`floor-plan-round11`, `map.spec`, `map-round11`, `layout-round4`) on production build 2:
  **126 passed, 0 failed**, 26 skipped by design (phone- or desktop-only tests, and `map.spec`'s C-06 status sweep,
  which needs `E2E_STATUS_CODES` with an external server). The same specs on the final tree (dev server): 122
  passed, 0 failed, 30 skipped (the CLS tests skip on a dev build). axe (WCAG 2.0 to 2.2 A and AA) is part of those
  specs: the plans in English and Malay, light and dark, at 1440 and 390, 0 violations.

### Open

1. **First-load JS is over budget: +3.8 KB** on the map route (206.7 to 210.5 KB gzip), against +2 KB. It is the
   layout itself (`planLayout`, `arrangePlaces`, `firstView` about 2.5 KB) and the drawn landmarks and controls.
   Next step: compute the doorways, gate frontages and check-in letters on the server (`map-view.server.ts`), about
   0.6 KB, and share one name scorer between `firstView` and the drawing.
2. **The last change was verified on the dev server, not on a production build.** Both permitted builds were used
   (baseline, then build 2). After build 2, names were measured by letter widths and written from the disc outwards
   (two upper-case names overflowed their pills and one ran under its icon); unit tests, the four e2e specs (dev) and
   a browser check of every name on 8 levels at both widths (0 overflowing, all within 6 px) passed, but the
   production figures above (first-load JS, CLS, e2e on production) are build 2's.
   **Closed by the coordinator's check on the final tree (6 December 2026):** tsc and eslint clean, 764 of 764 unit
   tests, a production build of the final tree, and the four specs on it: 126 passed, 0 failed, 26 skipped.
   First-load JS on that build: 210.7 KB gzip (+4.0 KB on 206.7), so item 1 stands, well inside the 256 KB
   Lighthouse script budget.
3. **Thin margins on two targets:** Gates at 1440 names 41 %, klia2 Level 2 at 390 names 25 % (13 of 52), Gates at
   390 26 %. Any change to fonts, frame sizes or data can drop them under; the unit test will say so.
4. **Some places are not drawn at the first view**: a place whose icon would sit under another place's name is left
   out until zoomed in (Gates at 1440: 18 of 80; T2 Level 3 at 1440: 14; T2 Level 2 at 390: 11). The area's count
   badge includes them where it fits (on phones it usually does not); the list and search have every place.
5. **At 1440 x 900 the drawing does not fit the first screen** (y 413 to 1060 under 203 px of sticky shell): 487 px
   show and the page scrolls for the rest. The level tabs, chip and zoom are always on the first screen.
6. **A click made in the same frame as the pointer arrives on a marker can be lost** (the hovered marker is redrawn
   on top between press and release). Seen only with a scripted instant click; hover-then-click and touch taps select
   (5 of 5 taps on three levels). The redraw order on hover is round eleven's.
7. Pre-existing: `next dev` reports `instant-shell-url-data` for this route (params awaited in the page, as round
   eleven); not changed.
8. Process: one read-only `git diff --stat` was run by mistake early in the round (no other git command).

## Leadership, shops and food, About, map bytes

Round twelve, part 2 (content pages): critique 11-1 issue 6 and `docs/prototype/README.md` observations 16 to 18,
and the map route's first-load JS (part 1, open item 1).

### What changed

1. **Faces in the leadership page's first screen** (`src/app/[lang]/corporate/leadership/page.tsx`,
   `src/components/corporate/leader-card.tsx`, `corporate-header.tsx`, `page-section.tsx`).
   - A shorter header: the title, then the lead and the three jump links on one row (`CorporateHeader` takes
     `children`, drawn inside the header at full width). On a phone the lead is read by screen readers only (as the
     shops page does with its summary) and the jump links lead.
   - The source lines stay, as a small note right under each heading (was a box above each list), with the same
     words and the link to the official page.
   - One grid of cards per group, the Chairman and the Managing Director first: each card is the portrait at the
     card's full width (4:5, `LeaderCard layout="tile"`), the name and title under it, the appointment date and
     "Read biography" at its foot (the biography sheet unchanged). Six across at 1440, five at 1024, three at 640,
     two on a phone. The first six portraits load at once, the rest lazily. The About page keeps its two side-by-side
     cards (`layout="row"`, the default). MAHB's portraits and text keep their credit in the sheet. The page is
     still `○` for `/en` and `/ms`.
2. **KLIA's Shops and food agrees with the floor plan** (`src/content/airports/kul.ts`,
   `src/components/commerce/commerce-view.server.ts`, `outlet-card.tsx`, `outlet-details.tsx`, `directory-notes.tsx`,
   `src/lib/i18n/features/commerce.ts`).
   - PAUL Le Cafe and Kapten Batik name their place in Malaysia Airports' listing (`mapPoint`: the floor plan's
     records `paul-le-cafe-sat-m-a17`, `kapten-batik-sat-p-a10`). Their cards and outlet pages show the location in
     words ("Satellite Building, mezzanine, lot SAT-M-A17"), the listing's string verbatim ("SATELLITE BUILDING
     MEZZANINE, SAT-M-A17", marked `lang="en"`), labelled Official with "Malaysia Airports' shop and dine listing",
     the listing among the sources, the side of security the listing gives (after security; it was "not
     published"), and "Show on the floor plan", which opens `/kul/map?t=T1&level=SATM&poi=…` with the place
     selected. Outlet map links now carry the level (`mapPointHref`).
   - Where another source's location differs from the listing's, the card shows both ("Another source says: …");
     no outlet needs it today. 7-Eleven CAFe is not matched: the listing has two 7-Eleven stores at Terminal 1
     (Level 5 departure hall, MTB-5-L20; Level 2 arrivals, CPBB-2-L01 and L02) and does not say which is the CAFe,
     so the card says exactly that instead of "Location not published". The other five outlets have no record of the
     same name on the plan (Eraman Duty-Free Mall, Eraman Chocolate and Liquor, Charlotte Tilbury, gateway@klia2) and
     are unchanged.
   - The page's partial-directory note links to the plans' list of every shop and restaurant Malaysia Airports
     lists, with the plans' own counts: "KLIA Terminal 1: 110 shops and restaurants", "KLIA Terminal 2: 98"
     (`floorPlanListings`, `/kul/map?t=…&category=shops,food`).
3. **"About this prototype" no longer calls the terminal maps demonstration data.** The maps row has its own status,
   "Published places, approximate positions" / "Tempat yang diterbitkan, kedudukan anggaran", and says the places
   Malaysia Airports publishes are labelled Official at approximate positions on a schematic plan, the few
   illustrative points saying so. The same claim is fixed where it shows: the KLIA Terminal 1 map's note ("About
   this map"), the step-free guide step, the accessibility hub's lead, the `MapModel.schematic` comment, and
   `docs/engineering/build-spec.md` and `handoffs/map.md`. Left as they are: `mapPages.schematicLabel` (shown only
   for a map without a floor-plan basis, none today), the design-system showcase's sample callout (`demo.mapNote`),
   and the unused `schematicNotice` string.
4. **Map bytes** (`map-view.server.ts`, `map-canvas.tsx`, `map-explorer.tsx`, `route-planner.tsx`, map `page.tsx`).
   - The walkways' path, the doorways, the gate frontages (with their "Gates J" words) and the check-in islands with
     their row letters are computed per level in `buildMapView` and passed as plain data (`LevelView.drawing`); the
     canvas no longer imports `doorways`, `gateFrontages` or the row-letter parser, and Turbopack drops them from the
     client chunk (they stay in `map-logic.ts` for the unit tests).
   - The two inline scripts (`MAP_ROUTE_NAMES_SCRIPT`, `MAP_ROUTE_STRIP_SCRIPT`) are passed from the server page as
     props, so their text travels in the page, not in the map's JavaScript (same strings, so the CSP hashes hold).
   - Not done: sharing one name scorer between `firstView` and the drawing. Both already call `planLayout`; changing
     what the first view scores would change which places it names, which this round must keep.

### Measured

| | Before | After |
|---|---|---|
| First-load JS, `/[lang]/[airport]/map` (gzip, `scripts/qa/first-load-js.mjs`) | 210.6 KB (build 1, this round's baseline) | **209.4 KB (-1.2)**; target 208.7 not reached |
| Other routes | | shop-dine 199.1 to 199.3, outlet page 182.4 to 182.6, every other route within 0.1 KB |
| First view, names per level at 1440 / 390 (`levelHome` + `planLayout`) | unchanged by construction (same inputs) | T1 L5 39/50 and 23/50, Gates 33/80 and 21/80, L3 33/40 and 15/40, SATM 17/17 and 13/17; T2 L3 30/48 and 16/48, L2 25/52 and 13/52, L1A 25/30 and 14/30; the server's check-in islands equal the client's old ones |
| Leadership, 1440 x 900: the Chairman's portrait | top 907 (below the fold) | 636 to 855, the Managing Director's beside it, in English and Malay |
| Leadership, 390 x 844: first portrait | top 1012 | 648 to 861 in English (half at 755, the bottom bar at 785); 669 to 882 in Malay (half at 776) |
| Layout shift (build 2, 2 runs, phone and 1440) | | leadership 0 (en, ms), shops 0.0004, About 0, map 0.0023 |
| axe (build 2), leadership, KLIA shops and food, PAUL Le Cafe's page, About, KLIA map; en and ms; 1440 and 390; light and dark | | 40 runs, 0 violations; leadership and corporate About again on the final tree (dev): 16 runs, 0 |

Builds: two production builds (baseline, then build 2); the map, shops, About and leadership changes are all in
build 2. After build 2 only the leadership page's spacing changed (the source note moved out of the heading's lead
to two wider lines, a smaller lead beside the jump links at 1024 px and up, less space above the Board heading) so
the Malay page also fits; that tree was checked on the dev server: types, lint, the leadership e2e tests (desktop
and phone) and axe.

### Tests

- New unit test (`src/components/commerce/commerce-view.test.ts`, "KLIA outlets the floor plan places"): every KLIA
  outlet whose name is a published place on its terminal's plan has a location (never "Location not published"), the
  listing's string, the listing as a source and a link to its place with terminal and level; PAUL Le Cafe and Kapten
  Batik at least, in English and Malay.
- New e2e: `corporate.spec.ts` "leadership shows the faces in the first screen at 1440 and on a phone"; `commerce.spec.ts`
  "PAUL Le Cafe shows its published location and opens the floor plan on it" (the card's link, the plan opening with
  the place selected and marked in the list, the 110-place link).
- Changed on purpose: `commerce.spec.ts` "search, type and halal filters": searching "satellite" now finds Kapten Batik
  (its published location is the Satellite Building; it asserted it was not found) and still not gateway@klia2;
  `corporate.spec.ts` "about this prototype separates verified from demonstration data" now also asserts the maps
  row's new status.
- Results: tsc and eslint clean; 766 of 766 unit tests; on build 2 the specs corporate, commerce, pages-round11 and
  the four map specs (floor-plan-round11, map, map-round11, layout-round4), desktop and phone: 198 passed, 0 failed,
  28 skipped (project-only tests).

### Open

1. **Map first-load JS is 209.4 KB, 0.7 KB over the 208.7 target** (and 2.7 KB over round eleven's 206.7). What is
   left is the layout itself (`planLayout`, `arrangePlaces`, `firstView`) and the explorer's own UI; moving more of it
   to the server needs the frame size the client measures, which is not safe in this lean round.
2. The final leadership spacing tweak was verified on the dev server, not a production build (two builds used).
3. Malay at 390 x 844: the first portrait's top half clears the bottom bar by 9 px; a longer Malay note would push it
   under.
4. The listing also publishes opening hours for PAUL Le Cafe (24 hours) and Kapten Batik (06:00 to 00:00); the shops
   page still shows hours as not published for them, because offering "Open now" for two outlets changes the filter's
   behaviour and its tests. Worth taking in a later round.

## Hero clips and motion control

Critique 11-1 issues 2, 5 and 10, and prototype README observation 8. Owner: motion and front end. Media recipe and
file table: `docs/design/photography.md`, "Video", "Round 12".

### What changed

1. **The home clip no longer rewinds visibly** (`public/video/langkawi-coast*`, `src/content/videos.ts`). Re-cut from
   the Commons original (the 1080p transcode of "DJI Phantom 3 Pro - Langkawi ,Malaysia.webm", 200.8 s, confirmed by
   length and by matching the round-11 master: crop 1451 x 816 at 258, 132). Measured in the original, the old turn
   (1:38.5) sat in a fast pan (4 to 5 px a frame at 640 px) and the drone yaws again at 1:42.6, so the critique's
   suggested 1:38.5 to 1:40.8 still holds the pan; the steady stretch is 1:39.85 to 1:41.88 (about 1 px a frame). That
   stretch is graded as before, re-timed to an even drift, and played back then forward with 1.6 s raised-cosine turns;
   each frame is a Gaussian blend in time (sigma 0.6 frames), so sharpness does not pulse. Loop 7.3 s (was 8.1 s).
   `videos.ts`: segment 99.85 to 101.88, `turnEase: 1.6` (new optional field), duration 7.3, new poster and placeholder.
   I compared it with a forward loop and a cross-fade: in 2 s of travel the two ends are 58 px apart at 640 px, so a fade
   would show a double image. The slow back and forth measured better.
2. **Phones no longer download desktop clips** (`HeroClip`, `SiteVideo.band`). `klia-approach` has a third rendition,
   `band`: the whole frame at 640 x 360 (VP9 300 kbps, H.264 320 kbps). `HeroClip phoneCrop={false}` (the network pages'
   band) attaches it below 768 px. It is the poster's own 16:9 shape, so the clip matches the poster at every band width;
   a 640 x 400 crop would zoom when it fades in, because the 240 px band is 1.5:1 at 360 px and 3.2:1 at 767 px.
   `videos.test.ts` requires a band rendition for every clip a hub page uses.
3. **KLIA's desktop clip** re-cut from the 854 px Commons transcode (the round-11 master is 1280 px and already upscaled):
   the top 8 % cut away (786 x 442 at 0, 38, 16:9), one lanczos upscale with a light luma unsharp (0.3), the same grade and
   cross-faded 0:32 to 0:41 loop. Credit: "trimmed, cropped, colour-graded and re-encoded" with the crop described. The
   credits page's "Changes" text (en and ms) now says the KLIA clip has three sizes.
4. **The Pause button and the credit sit on the first screen** (`home-sections.tsx`, `notice-strip.tsx`, `ms.ts`).
   Shorter Malay copy:
   - the Departing mode's subtitle is "Rumah ke pintu" ("Door to gate", like "Pintu ke pintu"; was "Dari rumah ke pintu
     berlepas", two lines);
   - the strip's link is "Ke {airport}" (was "Pergi ke {airport}"). Its lg column floor is now 13.95rem (the column
     measures 223.5 px, was 256.8), so the notice keeps one line.

   From 768 px the button and the credit are placed from the foot of the first screen,
   `bottom: max(0.5rem, 100% - --hero-min + 0.5rem)`. Content taller than `--hero-min` (a long notice, another journey
   mode) can no longer push them below the fold.

### Measured (production build, `.next-r12media-prod`)

| What | Before | After |
|---|---|---|
| Home clip, largest frame step within 1 s of each turn ÷ median step (320 x 180 luma, as the critique) | 1.04x and **2.90x** (turn at 4.05 s) | desktop WebM 1.15x and 1.13x; MP4 1.15x and 1.49x; phone WebM 1.09x and 1.16x; phone MP4 1.12x and 1.22x |
| Home clip, fastest step anywhere ÷ median | 2.90x (the turn) | 1.9x, in the steady middle of the drift, 2 s from either turn (the long eases lower the median); no spike |
| Frame strip across both turns (every 0.3 s, ±1.2 s) | town slides a third of the frame, stops, slides back | about 9 % of the frame over 3.6 s each way, easing to a hover; no jump |
| `langkawi-coast` desktop WebM / MP4 | 1,446,307 / 1,416,351 | 1,101,682 / 1,222,727 |
| `langkawi-coast` phone WebM / MP4; poster | 343,109 / 350,054; 126,660 | 300,087 / 301,301; 112,052 |
| `klia-approach` desktop WebM / MP4 | 808,627 / 1,196,431 | 785,140 / 1,173,827 (VP9 CRF 38, was 36, to stay within the old bytes) |
| `klia-approach` phone WebM / MP4; poster | 339,836 / 336,605; 70,925 | 339,311 / 330,321; 70,657 (mozjpeg 78, was 80, same reason) |
| `klia-approach` band WebM / MP4 (new) | none | 299,249 / 283,109 |
| Bytes a 390 x 844 phone downloads on `/en/flights` (and `/ms/flights`) | 808,627 (`klia-approach.webm`, 1280 x 720) | **299,249** (`klia-approach-band.webm`, 640 x 360) |
| Widest file a phone requests on the home, `/kul`, `/lgk`, `/flights` | 1280 px (`/flights`) | 640 px |
| KLIA winglet's red tip in the hero, frames of 240 (saturated-red pixels in the visible part of the frame) | 1440 x 900: 185; 1920 x 1080: 0; 1280 x 720: 240 | 1440 x 900: **0**; 1920 x 1080: **0**; 1280 x 720: 108 (top edge) |
| KLIA desktop detail (mean absolute Laplacian, lower half) | 3.75 | 3.67 (8 % more zoom, same apparent sharpness) |
| `/ms` 1440 x 900: Pause button (y, 40 px tall); credit; strip foot | **874 to 914** (14 px below the fold); 883 to 905; 890 | **853 to 893**; 862 to 884; 851 |
| `/ms` 1280 x 720: Pause button; credit; strip foot | 673 to 713; 682 to 704; 680 (2 px above the credit) | 673 to 713; 682 to 704; 659 |
| `/ms` 1920 x 1080: Pause button | 1051 to 1091 (cut) | 977 to 1017 |
| `/en` 1440 x 900, 1280 x 720; 390 x 844 (en and ms) | Pause on screen | unchanged (853 to 893; 673 to 713; 101 to 145, under the header) |
| Light and dark | | identical geometry |
| `public/video` / `public/` | 9,043,205 / 23,849,993 bytes | 8,927,763 / 23,734,551 bytes |
| First-load JS (gzip), against part 1's build | | home +3 B, `/[lang]/flights` +1 B; largest growth +237 B on `/[airport]/shop-dine/[outlet]` (not this change); CSS +139 B |
| CLS, home, 4x CPU (3 runs each, en and ms, 390, 412, 1440) | | worst 0.0011 |
| axe (WCAG 2.2 AA tags), home and `/flights`, en and ms, 1440 and 390, light and dark, clip playing | | 16 of 16 pages: 0 violations |

### Tests

- `e2e/motion-round11.spec.ts`:
  - **changed**: "the clip is attached only after the load…" now expects `/en/flights` on a phone to request
    `-band.webm` (it asserted the desktop file: the deliberate change of item 2).
  - **new**: "no phone page with a moving hero requests a video file wider than 720 px" (home, KLIA, Langkawi,
    `/flights` at 390 x 844 on both projects; `videoWidth` ≤ 720, every requested file is the one played).
  - **new**: "/en and /ms: the home's Pause button and video credit are fully on the first screen" (the project's size,
    and 1280 x 720 on desktop; the credit clear of the notice strip).
- `src/content/videos.test.ts`:
  - **changed**: the boomerang length rule uses `turnEase` (2 × (segment + turn); 0.6 s when absent).
  - **new**: band renditions are ≤ 720 px wide, 16:9 and under 0.4 MB, and have no sound track.
  - **new**: every hub page's clip has a band rendition; the key pages with a clip are exactly the four the e2e covers.
- Runs on build 1 (`PLAYWRIGHT_BASE_URL=http://localhost:3553`, desktop and phone):
  - `motion-round11` 54 of 54 passed;
  - `smoke`, `shell` and `logo-round11` (credits) 114 passed, 6 skipped (their existing phone-only and desktop-only
    skips);
  - `tsc` clean, ESLint clean on the changed files, Vitest 767 of 767 passed.

### Open

1. KLIA at 1280 x 720 (and tablet widths, where the hero shows the whole frame height) still shows the top of the red
   winglet in 108 of 240 frames. Hiding it there would need a 17 % crop (an upscale of 1.8x, visibly softer) or a lower
   framing. The real fix is still MAHB's own footage, or the 720p Commons original, which was not downloaded this round.
2. On the KLIA desktop clip, the 8 % crop is an upscale of 1.63x (was 1.5x). Measured detail matches the old file, but
   it is still 854 px footage.
3. Both home safeguards cover only what was measured:
   - the strip keeps one line only for notices of about this length;
   - with another journey mode or a long notice, the Malay hero can still run past `--hero-min`. The button and the
     credit then stay on screen, and the credit can overlap the strip's right end at 1280 to 1439 px. Measured only for
     the default mode and today's headline notice.
   - the quick-action cards are still a line taller in Malay ("Ruang menunggu (lounge)" takes two lines). I kept the
     site-wide term.
4. The home clip's whole-loop maximum step is 1.9x the median: the steady middle of the drift, not a turn. The
   critique's rule (within 1 s of each turn) is met; a stricter "anywhere" rule would not be.

## Verification fixes

Found by the round-twelve verification (`docs/qa/verification.md`, "Round twelve", R12-6), fixed, rebuilt once and
re-tested.

1. **The leadership page's Board heading was half hidden on phones** (part 2's last spacing change, checked only on the
   dev server). Below 640 px the content column is pulled 16 px into the header's bottom padding (`-mt-4`); the header
   (`PageHero`, `relative isolate bg-page`) is positioned and the column is not, so once the heading's entrance
   (`reveal-rise`, a transform that lifts it above the header while it runs) finished at about 0.8 s, the header's
   background covered the top 16 px of the 28 px "Board of Directors" / "Lembaga Pengarah" heading (`elementFromPoint`
   at 10 to 50 % of its height hit the header, English and Malay, 390 and 360 px). Fix: the column is `relative`
   (`src/app/[lang]/corporate/leadership/page.tsx`), so it paints above the header; no layout change (the portraits stay
   at 648 to 861 in English and 669 to 882 in Malay at 390 x 844; first-load JS and CSS unchanged to the byte).
   - Test (added to an existing one): `e2e/corporate.spec.ts` "leadership shows the faces in the first screen at 1440
     and on a phone" now also asserts, after the heading's entrance has finished, that no point of the Board heading
     lies under another element. It failed on the build before the fix (desktop and phone projects, at 390) and passes
     after it.
