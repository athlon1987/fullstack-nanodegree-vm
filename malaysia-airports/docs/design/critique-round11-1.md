# Critique: round eleven, second look (after "Polish 0")

Date: 5 December 2026. Reviewer: creative director (Hamad, Dubai and Changi digital). This is the second critique of
round eleven. It reviews the working tree after "Polish 0" (`docs/qa/fixes/round11.md`, uncommitted on top of
`a15fc8c`) and compares it with `critique-round11-0.md` (7.5 / 10, three blockers) and `critique-round10-4.md`
(8.5 / 10, no blockers).

## How I checked

**Build.** `NEXT_DIST_DIR=.next-r11crit1 NEXT_PUBLIC_SITE_URL=http://localhost:3517 next build`: 928 static pages,
compiled in 9.4 s, TypeScript 16.0 s, generated in 21.6 s, exit 0, no warnings. Served with `next start -p 3517` and
`TRUSTED_CLIENT_IP_HEADER`. Playwright (Chromium) at 1440 x 900, 390 x 844, 1024, 1280, 1920 and 360 (125 % text), in
light and dark, in English and Malay. Afterwards the server was stopped, `.next-r11crit1` and the server's `.data`
folder were deleted, and `tsconfig.json` and `next-env.d.ts` were set back.

**What I looked at.** 15 images, most of them contact sheets: the two drone clips frame by frame (4 fps, and every
second frame across the home clip's turn; the KLIA clip by frame-step measurement and on its pages), every KLIA
Terminal 1 and Terminal 2 level and Penang's three levels at 1440 (and ten of them at 390), the plan with search,
filter, deep link and details card, the phone list sheet in Malay and dark, the key heroes at 1440 and 390, the leadership page (light, dark, management, biography sheet, Malay phone), the Malay board,
the offline notice, and twelve regression first screens.

**Measured.**
- **axe** (WCAG 2.0 to 2.2 A and AA, after a scroll pass): **0 violations in 48 scans** (12 pages x 1440 light EN,
  1440 dark MS, 390 light MS, 390 dark EN): home, directory, `/parking`, `/shop-dine`, `/bbn/parking` (STOLport),
  `/pkg/transport` (island STOLport), `/lbu/facilities` (island), KLIA overview and transport, the plan with a route,
  leadership, `/kch/transit`. Same loads: no console errors, no sideways scroll, one `h1` each.
- **Section pages:** 312 of 312 English airport section URLs answer 200; 269 are coming-soon pages.
- **Hero text over moving frames:** 84 text blocks (6 pages x 2 widths x 2 themes) sampled at 6 frames each, text
  hidden, 95th-percentile background luminance: **lowest 7.84:1**.
- **Lighthouse mobile** (simulated slow 4G, 4x CPU, 3 runs, median): see the table at the end.

**Fact-checks against MAHB's own pages** (generic browser User-Agent, nothing identifying the project):
- **Leadership: 29 of 29 names and titles match** the Board of Directors (11) and Management Team (18) pages,
  including "Tan Sri (Dr) Azmil Khalid", "Sr Azita Mohamed Tahir", "Ts. Tuan Farezuddeen Ahmad Tuan Ibrahim", Adam
  Nicholas Wilson's "Chief Operating Officer, KL International Airport" and Hani Ezra Hussin's "Deputy Chief
  Commercial Officer".
- **Floor plans: 10 of 10 KLIA Terminal 1 outlets match** the live Shop, Dine & Services listing on name, level, lot,
  hours and category: S & CO (MTB-5-L22, 03:00 to 01:00), 4Fingers (MTB-3-L13, 24 h), 7-Eleven (MTB-5-L20) and
  7-ELEVEN (CPBB-2-L01 & L02, Level 2), ABC Kitchen (MTB-1-L01, 17:30 to 22:00), ARABICA (SAT-M-A15), Avian Grab & Fly
  (MTB-5-L26), Aviserv twice (MTB-3-A24 porters 07:00 to 00:00; MTB-5-L40), Bacha Coffee (SAT-P-A14, published under
  "Gift & Souvenirs", kept as published). Affin Bank and AmBank, which the listing gives without a lot, are in the
  data too. (Critique 0 checked 8 klia2 outlets; together, 18 of 18.)

## Verdict

**Overall 8.0 / 10** (round eleven's first look: 7.5; round ten: 8.5).

Polish 0 cleared all three blockers and most of the twelve issues, and it did so carefully:
- **Search and the plans agree.** "starbucks" finds both terminals and links to the place on the plan; the "money
  changer" and "pharmacy" gaps are gone where a plan draws them; the five remaining "not published yet" entries
  (accessible parking, hearing loops, trolleys, accessible toilets, Wi-Fi) are kinds no plan draws.
- **Sparse levels look intentional.** Terminal 1 Levels 4, 2 and 1, klia2 3A and 1, and Penang's levels open with
  every place named, in the middle of the view.
- **The plan names places at its first zoom:** Level 5 24 of 50, Level 3 25 of 40, Satellite mezzanine 17 of 17,
  klia2 1A 24 of 30, with 0 label overlaps on any level at 1440 or 390.
- **The seams no longer ghost.** Both drone loops are boomerangs; the seam is 0.29x and 0.33x the median frame step.
- **The light theme is one light unit** under the prototype strip; the logo is the full-colour mark on white
  everywhere.
- **Leadership is portrait-led** (3:4 at 180 x 240) with a proper biography sheet that takes and returns focus.

It is not yet a 9 because the plan, the newest and most visible request, is still a small schematic widget rather
than the "detailed map of the floorplan" the client asked for, and because the home's clip now has a different tell:
it whips to a stop and rewinds every 8 seconds.

**No blockers.** Nothing is broken, inaccessible or dishonest in what I checked. The plans can now be shown to the
client, framed as "schematic, positions from MAHB's published listings", with issues 1 to 3 below as the next step.

## Scores

| Area | Score | One line |
|---|---|---|
| Map | 9.0 | The network maps are the directory's size on every page (362 and 678 px panels at 1440 and 1920, 291 and 547 at 1024), 39 codes, dashed "coming soon" outlines, Borneo the larger panel on phones (310 x 204 against 155 x 191), and "Semenanjung" whole at 360 px and 125 % on `/ms`, `/ms/parking` and `/ms/airports`. |
| Network pages | 8.5 | The map is the band, the heroes drift or play with one Pause control in one place, and the copy is honest. The Flights page sends a phone the 1280 px clip (808 KB) for a 390 px band (issue 5). |
| Coming soon | 8.5 | The card spread holds (top card 22.3 %), the island and remote promises are right, "Ready now" is a panel. Penang's map, lounges and facilities cards show Khoo Kongsi and the Blue Mansion (20 and 16 pages per section), and Pangkor, Labuan and Sibu still open on the wing (issue 7). |
| Home | 8.0 | The Malay board is whole, the map is full size, the clip no longer ghosts. The hero is still crowded with interface, the clip whips and rewinds at its turn (issue 2), and LCP is 3.62 s simulated (median of 3). |
| Hero motion | 8.0 | Exemplary plumbing (after `load`, in view, never under reduced motion, Save-Data, 2G or phone 3G; pauses off-screen; Pause remembered and labelled in both languages; one position from 768 px). Contrast never under 7.84:1. Held back by the home clip's turn, the soft KLIA clip, and photo drift on 11 of 15 key pages. |
| Corporate | 8.5 | 29 of 29 names and titles right, dated and sourced; 3:4 portraits; the biography sheet is excellent. The page opens on text and three chips with no face in the first screen (issue 6). |
| Logo | 9.0 | The official full-colour mark only, on white: the light header, the dark theme's white tab, the footer plate, the menu. The light-theme zebra is gone. The dark theme's hanging white tab is slightly sticker-like but correct to the brief. |
| Floor plans | 7.0 | Up from 6.0. The data is exact and the search, card, deep links and keyboard path are good. The drawing is too small on a desktop (726 x 419 at 1440), starts 450 px down on a phone, leaves the dense satellite levels as unnamed icon fields, and its labels and corridor lines blur which name belongs to which icon. |
| Speed feel | 7.0 | Posters paint first and are the LCP element; CLS 0. Simulated LCP medians are 3.06 to 3.62 s on the photo-led pages (runs 3.03 to 4.07) against the 2.5 s target, the home moves 1.0 MB, and real-device filmstrips have still not been recorded. |
| Consistency | 8.5 | One shell, one Pause position, one spelling of the Chairman's name, search and plan agree. Left: the T1 "Published location" is our paraphrase, and Penang's tourist photographs sit on functional cards. |
| **Overall** | **8.0** | Ready to show, with the plan presented as a first version. About two days of work on issues 1 to 4 brings it to 9. |

## What works

**The floor-plan data and its honesty.** 198 places on 7 Terminal 1 levels and 135 on 5 klia2 levels, each from
MAHB's listing with lot, hours and source; "Approximate position within Contact Pier, international area: gates G
and H", "From Malaysia Airports Holdings Berhad, read 5 December 2026" and one source in the card. The 18 outlets I
checked are exact, down to MAHB's own quirk of filing Bacha Coffee under gifts.

**Search, filters, deep links and keyboard.** Map search "starbucks" gives "2 places match" with level and area; site
search gives "Starbucks (Terminal 1)" and "(Terminal 2)" deep-linked to `?poi=`. The category chips count (Shops 59,
Food and drink 51, Money and exchange 15, Transport 15) and filter plan and list together. On the drawing, Tab
reaches the first marker, the arrows move to the nearest marker ("Dior. Shops. Level 5: departures."), Enter opens
the card and writes `?poi=` to the address.

**Sparse levels.** Every level with five places or fewer is a named row in the middle of the view: Burger King alone
on Level 4, 7-ELEVEN, Food Garden, Lost and Found and Kepler on Level 2, Napzone, Calm Room and the sensory wall on
klia2 3A. This was blocker 2; it is fixed.

**The loops.** `langkawi-coast` and `langkawi-cenang` play forward and back; no frame shows two viewpoints. The seam
is 1.22 and 0.98 luma steps against medians of 4.15 and 2.99. `langkawi-cenang` turns inside its slow stretch (steps
of 1.0 to 1.6 around the turn), which is exactly right.

**Motion rules.** Under reduced motion: no clip requested on any page, no Pause button, no drift. With motion: one
clip per page, the phone crop on the home, KLIA and Langkawi bands (480 x 360), Pause bottom right at x 1388 on all
15 key pages and `/ms` at 1440, top right of the band on phones. Hero text contrast over moving frames: 7.84:1 at worst.

**Leadership.** Names and titles exact; the Chairman and Managing Director lead; committee cards link to directors;
each group has its source line with the retrieval date. The biography sheet is a named modal, 34 rem at the right,
focus to Close and back to "Read biography: Dato' Zamzuri Abdul Aziz" on Escape; on a phone it is full width at body
size in Malay. Dark-theme portraits sit in a grey frame, not as white squares.

**The round-ten and round-eleven fixes, all confirmed.**
- Malay board: table 1,142 in 1,142 at 1280 and 1440, 940 in 940 at 1024; status chips whole.
- Network map: panels and codes as in the score table; smallest code 14 px at 1440.
- KLIA card spread: the most used KLIA card photograph is `terminal-1-aerial` on 20.4 % of pages (round ten: one
  photograph on 93 %); the most used card overall is `khoo-kongsi` at 22.3 %, under the 25 % cap.
- Borneo on phones: 310 x 204 against 155 x 191 (`/en/parking`), 318 x 209 against 159 x 196 (directory).
- Island and remote promises: Labuan "To and from the island", Pangkor "ferry and boat connections to the island",
  Mulu "Melalui udara, sungai dan jalan raya".
- Kuching transit: `/en/kch/transit` 200 and listed in the section bar.
- KLIA fare: "from RM 55 per person" in the static HTML.
- `/en/KUL` and `/ms/Kch/transit?x=1`: 308 to lower case with the query kept.
- Offline notice: `data-connection-notice` set; at the end of the page the notice (826 to 876) sits in the footer's
  reserved space, over no text.
- About this prototype: both tables 358 in 358 at 390.
- Airport chooser: "sabah" lists 7, the last ends at 690 of 900.
- Skip link: 181 x 49, padding 12 px 16 px.
- "Semenanjung": one line box on all three Malay pages at 360 px and 125 %.

## Blockers

None.

## Issues, most valuable first

1. **Make the plan the page, not a widget** (`src/components/map/map-explorer.tsx`, the grid at line 763;
   `map-canvas.tsx`).
   - **Measured:** at 1440 x 900 the drawing is 726 x 419 px, about 24 % of the window, beside a 24 rem column of
     search and directions. On a 390 x 844 phone the drawing starts at y 555 under the header, the airport strip, the
     title, two terminal chips, search, the terminal switch, the level tabs and the chip-and-zoom bar; about 250 px of
     plan show above the tab bar, and on Terminal 1 Level 2 and klia2 3A the named row sits under the tab bar in the
     first screen.
   - **Why it matters:** the client asked for "a detailed map of the floorplan". The first impression is a small
     panel in a form.
   - **Fix, desktop:** from `lg`, give the drawing the full content width and `min(72vh, 46rem)` of height, with the
     level tabs, honesty chip and zoom controls inside its top edge; move search, filters and directions into a
     left overlay panel (collapsible) or under the plan.
   - **Fix, phone:** fold the two terminal chips into the terminal switch, put the honesty chip inside the drawing's
     corner, and scroll the drawing into view when a level, filter or `?poi=` is chosen. Target: the drawing's top
     at or above y 300 on a 390 x 844 phone, and at least 60 % of the first screen.
2. **Re-cut the home clip's turn** (`public/video/langkawi-coast*`, recipe in `docs/design/photography.md`).
   - **Measured:** the drone accelerates into a yaw: the frame step rises from 4 to **12.3 luma (3.0x the median)**
     in the 0.6 s before the turn at 4.0 s, then drops to 0 in 18 frames with uneven steps (9.9, 7.5, 5.7, 7.8, 8.7,
     4.4) and reverses to 11.6 within 0.5 s. In the frame strip the town slides a third of the frame, stops and slides
     back. Every 8 s the home's background visibly rewinds.
   - **Fix:** take the stretch before the yaw (98.5 to 100.8 s of the original, steps 3 to 4), or play the segment at
     0.6x with frame blending, or extend the eased turn to 1.2 s. Accept when the largest step within 1 s of each turn
     is at most 1.5x the median. `langkawi-cenang` already meets this; copy its shape.
3. **Name the dense levels and tie every name to its icon** (`map-logic.ts` `placeLabels` and `labelAllowed`,
   `map-canvas.tsx` `MarkerLabel`, the badges).
   - **Measured, places named at the first view:** Gates 20 of 80 at 1440 and 9 of 80 at 390; klia2 Level 2 22 of 52
     and 11 of 52; klia2 Level 3 25 of 48 and 11 of 48; Terminal 1 Level 5 10 of 50 at 390. The satellite diamond is
     still a field of identical blue bags.
   - **Ambiguity:** on klia2 Level 3 the gift-shop row puts "Malaysian Gift Shop", "Little Malaysia", "Sony", "Inki
     Signature" and "Eraman Duty Free" alternately above and below six equally spaced icons, so several names sit
     between two icons; "Old Town White Coffee X BDC CIMB" on klia2 Level 2 floats over the concourse away from any
     icon; "+26 places" on Terminal 1 Level 5 sits inside the gold security area it does not count; "+8 places" on
     Gates floats between the satellite and the pier.
   - **Fix:**
     - Draw a short leader line, or a shared pill (icon and name in one capsule), for any label not directly beside
       its icon; never place a label in the gap between two icons.
     - Badges sit inside their own area, at its top-left corner, under the area's name ("Satellite · +22 places").
     - On the satellite and pier levels, open at the zoom that names the place types people ask for first (food,
       money, pharmacy, lounges) and group the rest by kind ("14 shops"), not by area.
   - **Target:** at least 40 % named at 1440 and 25 % at 390 on every level, no name farther than 8 px from its icon,
     asserted in the `placeLabels` test.
4. **Draw the building, not a network** (`map-canvas.tsx` `corridors`; the zone data in `kul-t1.ts`, `kul-t2.ts`).
   - **What happens:** the walk graph's corridors are drawn as dotted lines across the halls. With a filter on (Money
     and exchange, Level 5) only three markers remain and the hall is crossed by an X of dotted diagonals that match
     no architecture. The halls are empty rectangles; the plan has no check-in islands, no Aerotrain line, no pier
     gates in sequence, no kerb doors.
   - **Fix:** draw corridors only where two areas meet (a doorway tick or a short link), hide the rest unless a route
     is shown, and draw the published landmarks the data already has as named shapes: check-in rows as numbered
     bars on Level 5, the Aerotrain between the contact pier and the satellite, gate stands along each pier, the
     kerb's doors. Keep "schematic, not to scale" in the chip.
5. **Give the network pages' phone band its own clip** (`HeroClip phoneCrop={false}` in
   `src/components/ui/hero-motion-layers.tsx`; `src/content/videos.ts`).
   - **Measured:** at 390 x 844 `/en/flights` requests `klia-approach.webm` (1280 x 720, 808 KB) for a 390 x 240
     band; the KLIA overview gets the 340 KB phone file.
   - **Fix:** add a third rendition for the 1.6:1 band (about 640 x 400, 350 kbps, about 0.35 MB) and use it below
     `md`. The video test can assert that no phone page requests a file wider than 720 px.
6. **Faces in the leadership page's first screen** (`src/app/[lang]/corporate/leadership/page.tsx`,
   `leader-card.tsx`).
   - **What happens:** at 1440 x 900 the first screen is the title, a two-line lead, three chips, the Board heading
     and its source box; the first portrait starts below the fold. Below that, each card puts a 180 px portrait at the
     left of a 370 px card, leaving the right half empty.
   - **Fix:** a shorter header (lead and chips on one row), the Chairman's and Managing Director's cards in the first
     screen, and a four-column grid whose cards are the portrait full width with name and title under it (the
     appointment date and "Read biography" below). Keep the source lines, as smaller notes under each heading.
7. **Photographs that fit the card** (`coming-soon-model.ts`, `CARD_TURNS`).
   - **Measured:** Penang's "Terminal map" card shows Khoo Kongsi on 20 pages and the Blue Mansion on 16; its lounges
     and facilities cards do the same. Pangkor, Labuan and Sibu still open on the wing photograph.
   - **Fix:** Penang's map, lounges and facilities cards turn through the terminal photographs (as its parking and
     transport cards now do); heritage photographs only on shops and food, and on the overview. Re-encode two
     library photographs to free about 300 KB and add licensed photographs of Labuan's waterfront and Pangkor's
     jetty.
8. **Print what MAHB publishes in "Published location"** (`src/content/floorplans/kul-t1.ts`, the card in
   `place-details.tsx`).
   - **What happens:** for S & CO MAHB publishes zone "MTB LEVEL 5 - DEPARTURE LANDSIDE" and location "MAIN TERMINAL
     BUILDING, MTB-5-L22"; the card's "Published location" reads "Main Terminal Building, Level 5, departure hall
     (before security), lot MTB-5-L22". Starbucks reads "Contact Pier, international area (lots CPI-4, Level 4), lot
     CPI-4-A03", where "Level 4" is our inference. Polish 0 fixed this only for the klia2 S6 lots.
   - **Fix:** store MAHB's zone and location strings verbatim (sentence case is fine) and show them under "Published
     location"; keep our reading in "Part of the terminal" and "Area".
9. **Escape closes the phone list sheet from anywhere in it** (`map-explorer.tsx`, line 935).
   - **What happens:** the Escape handler is on the sheet's header bar only. When the sheet opens, focus goes to the
     sheet's `section`, and Escape does nothing until focus is moved into the header.
   - **Fix:** put `onKeyDown` on the sheet's `section`, and add the e2e step "open the sheet, press Escape, focus is
     back on the handle".
10. **KLIA's desktop clip** (`klia-approach`).
    - **What happens:** at 1440 the wing fills the right half and the winglet's red tip still shows at the top
      right; the clip is upscaled from 854 px and is soft.
    - **Fix:** crop the desktop frame 8 % from the top (as the phone band is zoomed), and ask MAHB for its own KLIA
      footage, which would also give Penang, Kuching and Kota Kinabalu clips instead of drift.
11. **Speed: measure what a visitor sees.** The posters are 13 to 15 KB AVIFs and the LCP element on every
    photo-led page, so the 3.1 to 3.6 s simulated LCP medians is Lighthouse's head-script floor, not the picture. Record
    WebPageTest filmstrips (Moto G4 class, 4G) for the home, KLIA, Langkawi and Penang, and accept on "poster visible"
    at or under 2.5 s. Until then, report the target as unproven, not met.
12. **The home hero is still a dashboard** (`src/components/home/*`). At 1440 the clip shows only in a 250 px strip
    at the right, between the cards and above the headline. Let the clip own the first 60 % of the screen (headline
    and search only) and move the six journey cards and the notice strip into the band below the hero.

## Measurements behind the claims

| Check | Result |
|---|---|
| Build | 928 static pages, compiled 9.4 s, TypeScript 16.0 s, generated 21.6 s, exit 0; `/en/kul/map`, `/en/pen/map`, leadership `○` |
| axe (WCAG 2.0 to 2.2 A and AA), after a scroll pass | 0 violations in 48 scans |
| Console errors, sideways scroll, `h1` | none, none, one on each of 48 loads |
| Section URLs | 312 of 312 200; 269 coming-soon |
| Coming-soon cards (269 pages) | `khoo-kongsi` 60 (22.3 %), `blue-mansion` 58, `mount-kinabalu` 57, `kota-kinabalu-terminal` 56, `kota-kinabalu-airfield` 56, `terminal-1-aerial` 55, `terminal-1-roof` 54 |
| Floor plan, places named at first view, 1440 / 390 | T1 L5 24 / 10 of 50; L4 1 / 1 of 1; L3 25 / 14 of 40; L2 4 / 4 of 4; L1 6 / 4 of 6; Gates 20 / 9 of 80; Satellite mezzanine 17 / 11 of 17; T2 3A 3 / 3; L3 25 / 11 of 48; L2 22 / 11 of 52; L1A 24 / 10 of 30; L1 2 / 2; Penang 1, 5 of 7, 2; label overlaps 0 everywhere |
| Floor plan, zoom on Gates (1440) | zoom 1: 48 markers, 20 named, 32 dots; three zoom-in steps: 20 of 46, 16 of 25, 7 of 11 named |
| Floor plan size | drawing 726 x 419 at 1440; 356 x 462 at 390, top at y 555 |
| Plan interactions | search "starbucks" 2 places; Money filter Level 5: 3 markers; `?poi=starbucks-cpi-4-a03` opens the card with source and date; Tab, arrow, Enter opens Dior and writes `?poi=`; phone sheet: focus to the sheet; Escape only from its header bar |
| Site search index (470 documents) | "Starbucks (Terminal 1)" and "(Terminal 2)" with `?poi=`; "Caring Pharmacy"; 5 "not published yet" entries, none a kind a plan draws |
| Hero motion, 15 key pages (plus `/ms`) | video on the home, KLIA, Langkawi and Flights; drift on the other 11; Pause at x 1388, 8 px from the hero foot at 1440 on all of them; phones top right of the band |
| Reduced motion | no clip requested on home, KLIA, Langkawi, Penang; no Pause; no drift |
| Clips | `langkawi-coast` 8.1 s boomerang, median step 4.15, max 12.31 (3.0x) just before the turn, seam 0.29x; `langkawi-cenang` 7.1 s, median 2.99, max 6.62 at 1.67 s, turn in a slow stretch, seam 0.33x; `klia-approach` 8.0 s, seam 1.25x (cross-fade, no ghosting seen) |
| Phone clip weight | home, KLIA, Langkawi 0.29 to 0.34 MB; `/en/flights` at 390 the 1280 px WebM, 808 KB |
| Hero text contrast over frames | lowest 7.84:1 (84 text blocks, 6 frames each) |
| Leadership | 29 of 29 names and titles match MAHB; portraits 180 x 240; biography dialog 544 x 900 at the right, focus back to its button on Escape |
| Network maps | 1440 and 1920: 362 x 446 and 678 x 446, 39 codes, smallest 14 px; 1024: 291 x 359 and 547 x 359; 390: 155 x 191 and 310 x 204 |
| Fixes | Malay board 1,142 in 1,142 and 940 in 940; "Semenanjung" one line box at 360 / 125 %; skip link 181 x 49; chooser 7 results to 690 of 900; offline notice 826 to 876 over the footer's reserved space; About tables 358 in 358; `/en/KUL` 308 |
| Lighthouse mobile (3 runs, median; runs in brackets) | home 89, LCP **3.62 s** (4.07/3.62/3.33), TBT 67, CLS 0, 1.00 MB; KLIA 91, 3.32 s (3.32/3.64/3.10), TBT 113, 0.97 MB; Langkawi 92, 3.33 s (3.81/3.33/3.10), 0.91 MB; Penang (drift) 91, 3.40 s (3.71/3.11/3.40), 0.62 MB; Kuching parking 94, 3.06 s (3.65/3.06/3.03); the LCP element is the poster or hero photograph on every page; accessibility 100 in every run |
| Site search (UI) | "money changer": 9 places on the map, no gap; "pharmacy": Caring Pharmacy; "starbucks": both terminals; "prayer room klia": the facility and the Calm Room, no "not verified"; "pharmacy penang": Penang's gap kept, as it should be |
| Flight page `/en/kul/flights/ak6336-20261206-d` | `h1` "AK 6336 to Penang", axe 0, no errors, no sideways scroll |

## Recommendation to the client meeting

Show everything, including the floor plans, presented as "a schematic first version, every place from Malaysia
Airports' own listings, positions approximate within the published area".

Before the meeting (about half a day): issue 2 (re-cut the home clip's turn), issue 9 (Escape), issue 8 (published
strings verbatim).

Next (about two days): issue 1 (the plan as the page), issues 3 and 4 (named dense levels and drawn landmarks), issue
5 (the phone band clip), issue 6 (faces first), issue 7 (cards and the three photographs). With the plan large,
named and drawn as a building, this round is a 9.
