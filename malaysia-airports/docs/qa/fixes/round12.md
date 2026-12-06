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
