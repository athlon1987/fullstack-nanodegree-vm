# Critique: round eleven, first look (hero motion, leadership, full-colour logo, floor plans, round-ten fixes)

Date: 5 December 2026. Reviewer: creative director (Hamad, Dubai and Changi digital). This is the first critique of
round eleven, and it compares the build with `critique-round10-4.md` (8.5 / 10, no blockers).

## How I checked

**Build.** I reviewed the working tree at `0fbfbc2`, plus the uncommitted change to `airport-directory.tsx` and the
speed log.
- Built with `NEXT_DIST_DIR=.next-r11crit0 NEXT_PUBLIC_SITE_URL=http://localhost:3516 next build`: 928 static pages,
  compiled in 9.7 s, TypeScript 19.2 s, generated in 24.1 s, exit 0, no warnings.
- Served with `next start -p 3516` and `TRUSTED_CLIENT_IP_HEADER`.
- Captured with Playwright (Chromium) at 1440 x 900, 390 x 844, 1024, 1280 and 1920, in light and dark, in English and
  Malay.
- Afterwards I stopped the server, deleted the build folder and `.data`, and set `tsconfig.json` and `next-env.d.ts`
  back to how they were.

**What I looked at.** I looked at 20 images, most of them contact sheets. They cover:
- the clips frame by frame (4 fps tiles of all three loops)
- the home hero at its seam, mid-loop and paused, and the key pages' heroes
- the logo in every place it appears
- the leadership page whole, with a biography open and in Malay on a phone
- every KLIA Terminal 1 and Terminal 2 level, zoomed in, with search, the details card and the phone sheet, plus
  Penang's plan
- the Malay board, the network maps at 390 to 1920, and 16 regression first screens

**Measured checks.**
- **axe** (WCAG 2.0 to 2.2 A and AA), after a scroll pass: **0 violations in 21 scans**. That is 14 pages at 1440 in
  light and 7 at 390 in dark: home, `/ms`, `/en/airports`, `/en/parking`, `/ms/shop-dine`, `/en/bbn/shop-dine`,
  `/ms/lbu/transport`, `/en/kch/parking`, `/en/kul`, `/en/kul/transport`, the route deep link, a flight page,
  `/en/corporate/leadership` and `/ms/corporate/about`.
- **The same 42 loads:** no console errors, no sideways page scroll, one `h1` each.
- **Section pages:** all 312 English airport section URLs answer 200, and 269 of them are coming-soon pages.
- **Lighthouse mobile**, 3 runs each: home, KLIA, Kuching parking and the directory. I ran the home again on an idle
  machine with diagnostics.

**Fact-checks against MAHB's own pages.** I fetched these with a generic browser User-Agent and nothing identifying
the project:
- **Leadership: all 29 names and titles match** the Board of Directors and Management Team pages.
- I compared three biographies sentence by sentence: Azmil Khalid, Mohd Izani Ghani and Zamzuri Abdul Aziz.
  Appointment dates, prior roles and degrees all match.
- **Floor plans: 8 of 8 klia2 outlets match** the live Shop & Dine listing on name, category, level and lot: Sony
  S2-3-A46, 7Eleven S1-1a-A07a/b, A&W S6-3-A04, AVISERV S2-2-Porter1, Caring Pharmacy S2-3-A42, Capsule Transit Air
  S6-2-A32, Celcom S2-2-IC03a, and Bacha Coffee/TWG S6-2-A34.
- The facilities page cannot be read in Chromium, because MAHB's own chunk path fails. That is as the data log says.

## Verdict

**Overall 7.5 / 10.** It was 8.5 at the end of round ten.

This round did a great deal, and most of it is good:
- **The leadership pages are accurate and complete.** They are the most credible corporate content the prototype has
  had.
- **The logo is right everywhere.**
- **The network maps are now the directory's size and legible.**
- **Borneo is the larger panel on a phone.**
- **The Malay board chips are whole.**
- **The KLIA card is no longer on 93 % of pages.** The most used card photograph is now on 21 %.
- **The island and remote promises are written for their places.**
- **The motion plumbing is exemplary:**
  - the clip loads only after `load`, while in view;
  - it never loads under reduced motion, Save-Data or 2G;
  - it pauses off-screen;
  - the Pause control is labelled in both languages and remembered.

The score drops for three reasons:
1. **The newest request, the floor plans, is not yet a floor plan.** The data behind it is excellent: 293 published
   places at KLIA, each with its lot, hours and source. What the visitor sees is unlabelled category icons in a grid
   inside rectangles. The sparse levels look broken.
2. **The floor plans contradict the rest of the site.** Search says money changers and pharmacies are "not published
   yet", and the plan shows 15 and 2.
3. **The footage is not at the level of the code.**
   - The two drone loops ghost through a double exposure at every seam.
   - The KLIA clip is upscaled from 854 px and shows an AirAsia winglet logo next to the Pause button on phones.

## Scores

| Area | Score | One line |
|---|---|---|
| Map | 8.5 | The network maps are at the directory's size: panels 362 and 678 at 1440, 39 codes, smallest code 14 px. Not-ready airports are dashed outlines, and no name fades. On phones Borneo is 310 x 204 against the peninsula's 155 x 191, with 33 large codes. One regression: "Semenanjung" breaks mid-word at 360 px and 125 % text (blocker 3). |
| Network pages | 8.5 | The map is now the band, not a sidebar. Its chips sit under each panel, and the drifting hero has its Pause control. The flights network page plays the KLIA clip. |
| Coming soon | 9.0 | The card spread is fixed (top card 21.2 %, KLIA's six photographs at 10.8 to 11.9 % each). The promises fit islands, Mulu and STOLports. "Ready now" is a panel. Still open: KLIA's "Shops and food" card shows a control tower or an airfield, and Pangkor, Labuan and Sibu open on the wing (17 pages). |
| Home | 8.0 | Moving, the map has presence, and the Malay board is whole. The hero is so full of interface that the clip shows mainly in the right-hand strip and between the cards, and its seam ghosts. LCP is 3.78 s (median of 3, 3.32 to 4.09 s) and the page is 1.44 MB with the clip. |
| Hero motion | 7.5 | The engineering deserves a 9.5. The footage deserves about a 6: seam ghosting on two of three clips, a soft upscaled KLIA clip, an airline logo, and photo drift on 11 of 15 key pages. |
| Corporate | 8.5 | The content is accurate, dated and sourced: 11 directors, 7 committees, 18 managers, portraits, and summaries in both languages. The design is a tidy directory rather than a portrait-led page: directors' portraits are 96 px, and on the dark theme they are white squares. |
| Logo | 8.5 | The official full-colour mark on white everywhere I looked: header, phone menu, footer plate and 404. In the light theme the header becomes a zebra: midnight strip, white bar, midnight airport strip, white section bar. |
| Floor plans | 6.0 | Rich, honest, sourced data, a very good details card, a keyboard path, a phone sheet that takes focus, and deep links. The drawing is not yet a plan: names are hidden at the default zoom, sparse levels look broken, and the rest of the site contradicts it. |
| Speed feel | 7.0 | LCP is 3.05 to 3.78 s on the photo-led pages, simulated. The directory improved from 3.77 to 3.12 s. The home is heavier, its TBT runs from 87 to 464 ms, and it moves 1.44 MB on a phone. The 2.5 s target is not met. |
| Consistency | 8.0 | One shell and both languages hold. Against that: the light header zebra, search contradicting the plan, the Pause control in two different corners, and "Tan Sri Dr." beside "Tan Sri (Dr)". |
| **Overall** | **7.5** | Not ready to show as the answer to the floor-plan request. About two days of focused work brings it back to 8.5 or more. |

## What works

**The leadership page.**
- Every name, title and appointment date I checked matches the corporate site, including the capitalised names
  written in each person's own style and the honorific apostrophes.
- The Chairman and Managing Director lead with their first paragraph.
- Above each list a source line gives the retrieval date and says "the official page is the record". This is exactly
  how a prototype should borrow a client's facts.
- The committee cards are a thoughtful addition: chairs and members link to the directors' cards, and the page says
  the site publishes no separate list.
- About now has 1992 and 1999 and a "What Malaysia Airports does" section. Governance has the 37-PDF report library.
  The corporate section no longer looks unfinished.

**The motion system.**
- The poster is the LCP element.
- The clip is requested only after `load`, and only one rendition is loaded: 720 px phone, 1280 px desktop.
- Under reduced motion there is no `src`, no request, no button and no drift.
- Pause works by keyboard. It says "Background video paused", and it also pauses the drift.
- Credits sit on dark pills that stay legible over any frame.
- The design system describes the rules (section 7.8).

**The logo.**
- The official three-colour SVG appears everywhere: 117 x 44 in the header, 96 x 36 on phones, 128 x 48 in the
  footer.
- It always sits on solid white: the header in the light theme, a white tab in the dark theme, a plate on the
  midnight footer and in the phone menu.
- No reversed file is left.

**The network maps.**
- `/en/parking`, `/ms/flights` and the home now draw at the directory's size, with every code.
- The dashed "coming soon" outline is a better idea than fading.
- On a phone the codes are 16 px and the Kelabit cluster is readable.
- No overlapping targets.

**The floor-plan data and card.**
- The data comes from MAHB's own listing: 160 places drawn on Terminal 1 and 133 on klia2, with lot numbers and
  hours.
- "Approximate position within Contact Pier, international area" is the right kind of honesty.
- The card gives category, level, area, side, the published location, the lot, the hours, "From Malaysia Airports
  Holdings Berhad, read 5 December 2026", and Route here.
- Search understands everyday words: "currency", "doctor", "coffee", "pengurup".
- In Malay and dark, the keyboard path works: Tab, then arrows, then Enter opens "Convenience Store by Eraman".

**The round-ten fixes.**
- **Malay board:** the chips are whole at 1024, 1280 and 1440 (they wrap at 1024).
- **KLIA fare:** "from RM 55 per person" is in the static HTML.
- **Capitals in airport codes:** `/en/KUL`, `/en/KUL/parking?t=T1`, `/ms/Kch/transit` and `/en/kUl/flights` answer
  308 to lower case, with the query kept.
- **Kuching transit:** it is listed as ready everywhere.
- **Labuan:** it now promises "To and from the island: ferry and boat connections…".
- **Mulu:** it promises "By air, river and road".
- **Skip link:** 181 x 49 with 12 px 16 px padding.
- **Airport chooser:** "sabah" lists 7 airports, and the last ends at 690 in a 900 px window.
- **Offline notice:** it sets `data-connection-notice`, and the footer makes room for it.

## Blockers

1. **The floor plans contradict site search and the facility text (dishonest by inconsistency).**
   - **What search says:** "money changer" answers "Money changers: not published yet. We have not verified where
     money changers are at any airport". "pharmacy" says the same for pharmacies.
   - **What the plan shows:** 15 money changers and exchange counters and 2 pharmacies at KLIA, each from MAHB's
     listing.
   - **Starbucks:** "starbucks" finds 0 results, while the plan has two Starbucks.
   - **Prayer rooms:** "prayer room klia" says "Locations and levels are not yet verified in this prototype", while
     the plan places the published Terminal 1 prayer rooms.
   - **Fix, `src/lib/search/documents.ts`:** index the published floor-plan points. Make one document per brand per
     terminal that lists its lots, and link it to `/[lang]/kul/map?poi=`.
   - **Fix, the gap entries:** retire the KLIA "not published yet" entries for money changers and pharmacies. Reword
     the KLIA prayer-room facility text to point to the plan.
   - **Test:** a unit test that no "not published" search document covers a category that a registered plan draws.
2. **Sparse levels look broken: markers sit in the corners of empty halls.**
   - **Terminal 1, Level 4:** one Burger King icon on the left wall of an 880-unit-wide empty box, at (76, 390).
   - **Terminal 1, Level 2:** 7-ELEVEN in the top-left corner, Kepler on the right wall, and Food Garden and Lost and
     Found stacked in the bottom-right corner, at (908, 492) and (932, 492).
   - **Terminal 1, Level 1, klia2 Level 3A and Level 1, Penang Level 2:** the same pattern.
   - **Why it matters:** these are the views a client clicks through first. They read as a rendering fault, not as
     "approximate position".
   - **Fix, the zone generator** (the script that wrote `src/content/floorplans/kul-t1.ts`, `kul-t2.ts` and
     `candidates.ts`):
     - Lay a zone's points out on its centre line, or on an evenly spaced grid centred in the zone, never from the
       corner.
     - Keep a margin of at least 48 units from the walls.
   - **Fix, the drawing:** fit the level's first view to the bounding box of its places plus 15 %, not to the zone.
   - **Fix, levels with fewer than six places:** show them as a short labelled row with every name drawn.
3. **Regression: "Semenanjung" breaks mid-word in Malay at 360 px and 125 % text.**
   - **Where:** `/ms`, `/ms/parking` and `/ms/airports`. It renders as "Semenanj / ung" (looked at).
   - **The suite fails:** `e2e/layout-round4.spec.ts` "Malay at 360 px and 125% text" now fails, as the page-defect,
     logo and floor-plan logs all report.
   - **Cause:** below `sm` the peninsula's title sits beside a 50 % panel (`network-map.tsx`, `minmax(8.5rem,50%)`).
   - **Fix:** below `sm`, put the region title above the peninsula panel (as Borneo's is), or let the title take its
     own row when the text size is 112 % or more. Then the e2e test passes.

## Issues, most valuable first

1. **Make the floor plan readable at its first zoom** (`src/components/map/map-canvas.tsx`, `map-logic.ts`
   `labelAllowed` and `declutterMarkers`).
   - **Measured: labels at the default zoom.**
     - Terminal 1 Level 5 draws 35 markers and 15 dots, with 13 labels, and those are zones and checkpoints, not
       shops.
     - klia2 Level 1A draws 30 markers with **0 labels**. Level 3 draws 48 markers with 2.
     - Shops, food and money are named only from zoom 1.4.
   - **The result:** the client asked to see "all the shops", and the first view is a field of identical forks and
     bags.
   - **On a phone:** Level 5 is a 140 px strip of overlapping dots under about 150 px of empty plan.
   - **Fix:**
     - Name every place whose label fits at the first zoom: shorten to the brand, at 12 px.
     - Group each zone's unlabelled places into one count badge ("Satellite: 14 restaurants") that zooms in when
       tapped.
     - Draw the published landmarks the data already has as shapes, with names: check-in rows, the Aerotrain, the
       gate piers and the kerb. That way the halls read as architecture.
     - On phones, fit the first view to the places, not the level frame.
   - **Target:** at least 60 % of a level's places named at the first zoom at 1440 and 30 % at 390, with no overlaps.
     The existing `placeLabels` test can assert both.
2. **Fix the clip seams** (`public/video/langkawi-coast*`, `langkawi-cenang*`; the encode recipe in
   `docs/design/photography.md`).
   - **What happens:** the 0.75 s cross-fade blends two viewpoints about 60° apart. From 0.15 to 0.55 s into every
     loop, the bay and the town show at once (frame tiles at 4 fps).
   - **Where:** every 8 s on the home and every 6 s on Langkawi. It is the one thing that makes the motion look cheap.
   - **Fix:**
     - Cut loops inside a slow, single-direction move short enough that the start and end frames nearly match. 4 to
       6 s is enough.
     - Or play forward then reverse (boomerang) with a 0.5 s ease at each end.
     - Or use a hard cut on a dark frame and no cross-fade.
   - **Check:** measure the seam difference against the clip's median frame difference on the luma channel, at 25 %
     scale.
3. **Replace or re-crop the KLIA clip** (`klia-approach` in `src/content/videos.ts`).
   - **The logo:** the AirAsia winglet logo is in frame on every screen. On a phone it sits directly beside the Pause
     button.
   - **Why it matters:** an airport operator's flagship page should be airline-neutral.
   - **The picture:** the clip is upscaled from Commons' 854 px transcode and then scaled to 110 % by the drift. At
     1440 and above it is visibly soft.
   - **Fix, now:** move the phone crop's `focal.x` left of the winglet and stop the drift on video heroes (keep it for
     photographs). Re-encode from the 720p original when Commons serves it.
   - **Fix, better:** ask MAHB for its own KLIA terminal footage. The client owns it, and it would also give Penang,
     Kuching and Kota Kinabalu real clips.
4. **Stop the light-theme header zebra** (`src/components/shell/site-header.tsx` and the airport strip in
   `airport-bar.tsx` / `section-bar`).
   - **The stack on every airport page in the light theme:** midnight prototype strip (33 px), white header (68 px),
     midnight airport strip (52 px), white section bar.
   - **Why it matters:** four alternating bands before the content. In round ten the top three were one midnight
     block.
   - **Fix:** in the light theme, set the airport strip on `surface` (a white or very light navy tint) with navy ink,
     a hairline rule, and the gold `KUL` badge kept. Header, strip and section bar then read as one light unit under
     the midnight prototype strip. Keep the dark theme as it is.
5. **Weight and speed of the home** (`hero-motion-rules.ts`, `src/content/videos.ts`).
   - **Weight:** the phone rendition `langkawi-coast-phone.webm` is 784 KB for a 390 x 200 band. With it, the home
     moves 1.44 MB (Lighthouse total; it was 636 KB in round ten).
   - **Speed:** LCP is 3.32 to 4.09 s simulated (median 3.78) and TBT 87 to 464 ms.
   - **Fix:**
     - Re-encode the phone renditions at 480 x 248 (the band's 2x) and about 350 kbps, which comes to about 300 KB.
     - Do not attach a clip on phones when `navigator.connection.effectiveType` is `3g`.
     - For the 2.5 s target, record real-device filmstrips (WebPageTest, Moto G4, 4G) as the acceptance test. The
       speed log shows the simulated floor of about 3.0 s comes from Next.js's head scripts, not the pages.
6. **Section-aware KLIA cards** (`coming-soon-model.ts`, `CARD_TURNS` / `elsewhereCardImage`).
   - **What happens:** the rotation fixed the spread but ignores the section.
   - **Where:** "Shops and food at KLIA" shows `klia/terminal-1-airfield` (6 pages), `control-tower` (5) or
     `taxiing-terminal-1` (5). Penang's parking cards show Khoo Kongsi and the Blue Mansion.
   - **Fix:** rotate within a per-section pool, for example shops-and-food to food and retail photographs, and
     parking and transport to roads and the terminal front. Keep the 25 % cap test.
7. **Pangkor, Labuan and now Sibu on the aviation photograph** (`wing-window` heroes 17 of 269).
   - **The cost:** about 300 KB. Re-encode the three largest library photographs and the clip posters, which were
     71 to 135 KB each.
   - **Then:** add one licensed photograph of Labuan's waterfront and one of Pangkor's jetty.
8. **Leadership design: from directory to portraits** (`src/components/corporate/leadership-*`).
   - **What is wrong:**
     - Directors' portraits are 96 px.
     - On the dark theme, the white studio backgrounds sit as bright squares on midnight cards.
     - A biography opens inside a 260 px card, about 30 lines of 13 px text.
   - **Fix:**
     - Use 3:4 portraits of about 180 x 240 on a `--color-page-subtle` backdrop (mask the white with a rounded
       frame), with name and title under each.
     - Open biographies in a side sheet (desktop) or full-width panel (phone), with focus moved and returned.
   - **Keep:** the source lines and the committee cards as they are.
9. **About this prototype: the second table is cut on phones** (`src/app/[lang]/about-this-prototype`, "What
   production would need").
   - **Measured:** 768 px wide in a 358 px scroller. At 390 the second column's words end at the screen edge ("gate",
     "availabilit", "cha") with no visible cue.
   - **Fix:** give it the same two-row phone layout the data table now has.
10. **Pause control: one place on every key page.**
    - **Where it is now:** bottom right on the home (1388, 853), top right everywhere else (1388, 113 to 210), and next
      to the credit chip in both cases.
    - **Fix:** put it bottom right on every hero, after the credit, so a visitor learns one place. Check that it
      covers nothing at 768 to 1920 (the motion e2e already measures this).
11. **Show published locations verbatim** (`src/content/floorplans/kul-t2.ts`, zone `t2-l2-intl-dep`).
    - **What happens:** the "Published location" line for klia2 S6 lots reads "Level 2, international departure level
      (Satellite Building)". MAHB publishes "LEVEL 2 - INTERNATIONAL DEPARTURE LEVEL".
    - **Fix:** keep our interpretation in the zone name, and print the published string unchanged in the card's
      "Published location".
12. **One spelling for the Chairman's name.**
    - **What happens:** the leadership page has "Tan Sri (Dr) Azmil Khalid", as published. About's timeline and the
      news card have "Tan Sri Dr. Azmil Khalid".
    - **Fix:** use the published form in our own text and keep the other only inside quoted headlines
      (`src/content/corporate.ts`).

## Measurements behind the claims

| Check | Result |
|---|---|
| Build | 928 static pages, compiled in 9.7 s, TypeScript 19.2 s, generated in 24.1 s, exit 0; `/en/corporate/leadership` and `/ms/corporate/leadership` `○` |
| axe (WCAG 2.0 to 2.2 A and AA), after a scroll pass | **0 violations in 21 scans** (14 pages at 1440 light, 7 at 390 dark) |
| Console errors, sideways scroll, `h1` count | none, none, one on each of the 42 loads |
| Section URLs | 312 of 312 English airport section URLs 200; 269 coming-soon |
| Coming-soon card photographs (269 pages) | `mount-kinabalu` 57 (21.2 %), `kota-kinabalu-terminal` 56, `kota-kinabalu-airfield` 56, Penang's four 47 to 48, KLIA's six 29 to 32 (10.8 to 11.9 %); round ten: KLIA jets 251 (93 %) |
| Coming-soon heroes | `bario-morning-mist` 24, `mulu-cave` 23, `kapit-wharf` 21 (7.8 %), `wing-window` 17 |
| Network maps (panels, codes drawn, smallest code) | `/en/parking` 1440: 362 x 446 and 678 x 446, 39, 14 px; 1024: 291 x 359 and 547 x 359, 38; `/ms/flights` 1920: as 1440; `/en/parking` 390: 155 x 191 and 310 x 204, 33, 16 px; directory 390: 159 x 196 and 318 x 209, 34 |
| Malay board (`/ms`) | table 1142 in 1142 (1280, 1440), 940 in 940 (1024); every chip whole (looked at) |
| Malay at 360 px and 125 % text | "Semenanjung" broken mid-word on `/ms`, `/ms/parking` and `/ms/airports`; `/ms/kul` clean |
| Hero motion | home `langkawi-coast.webm` (1440) and `-phone.webm` (390), one request after `load`; reduced motion: no `src`, no request, button `display: none`, drift none; Pause by Enter: video paused, drift paused, label "Play the background video", status "Background video paused"; drift on Penang, corporate, KLIA transport and `/ms/parking` with "Pause the background motion" / "Jeda gerakan latar" |
| Clip files | 1280 x 720 at 1.19 to 1.60 Mbps (MP4), 720 x 540 phone; loops 8.0, 8.0 and 6.0 s; seam cross-fade visible 0.15 to 0.55 s into `langkawi-coast` and `langkawi-cenang` |
| Lighthouse mobile (3 runs, median) | home 85, LCP **3.78 s** (3.32/3.78/4.09), TBT 114 (87 to 464), 1.44 MB; KLIA 92, 3.12 s; Kuching parking 93, 3.05 s; directory 92, **3.12 s** (round ten 3.77); accessibility 100 in every run; SEO 69 (`noindex`, by design) |
| Leadership fact-check | 29 of 29 names and titles match MAHB's Board and Management pages; 3 biographies matched sentence by sentence |
| Floor-plan fact-check | 8 of 8 klia2 outlets match the live listing (name, category, level, lot) |
| Floor-plan default views (1440) | T1 L5 35 markers + 15 dots, 13 labels; L4 1 marker; SATM 17 markers, 2 labels; Gates 42 + 38 dots, 5 labels; T2 3A 3, L3 48 (2 labels), L2 44 + 8 dots (3 labels), L1A 30 (**0 labels**), L1 2; three zoom steps on Gates: 15 markers, 14 labels |
| Site search vs plan | "money changer" and "pharmacy": "not published yet"; "starbucks": 0 results |
| Skip link, chooser, offline | 181 x 49 (12 px 16 px); "sabah" 7 results, last ends at 690 of 900; notice 826 to 876 px, `data-connection-notice` set |
| Redirects | `/en/KUL`, `/en/KUL/parking?t=T1`, `/ms/Kch/transit`, `/en/kUl/flights` 308 to lower case; `/en/XYZ` 404 |

## Recommendation to the client meeting

Do not show the floor plans yet. Show everything else.

**About one day before the meeting:**
- **Blockers 1 to 3:** index the plan in search and retire the contradictory gaps; centre the sparse levels'
  markers; move the Malay region title. A few hours each.
- **Issue 2:** re-cut the two drone loops so the seam does not ghost.
- **Issue 3, quick part:** move the KLIA phone crop off the winglet and stop the drift on video.

**After that, about two days:**
- Issue 1: labels at the first zoom, zone badges, drawn landmarks.
- Issue 4: the light header.
- Issue 5: lighter phone clips and real-device filmstrips.
- Issues 6 and 7: section-aware cards and the three missing photographs.
- Issue 8: the leadership portraits.

With the floor plan readable at first sight and the footage seamless, this round is a 9.
