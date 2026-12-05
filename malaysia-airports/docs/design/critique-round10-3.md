# Critique: round ten, after Polish 2 (map, motion, logo, coming-soon and network pages)

Date: 5 December 2026. Reviewer: creative director (Hamad, Dubai and Changi digital), fourth look before the
client sees the round. I did not build it.

Build reviewed: the working tree at `d79db42` plus the uncommitted Polish 2 changes (19 changed files, 4 new),
built with `NEXT_DIST_DIR=.next-crit3 NEXT_PUBLIC_SITE_URL=http://localhost:3487 next build` (925 static pages,
exit 0, no warnings) and served by `next start -p 3487` with `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`. Captured
with Playwright (Chromium) at 1440 x 900 and 390 x 844, light and dark, English and Malay: 52 page captures, a
no-script first paint, the favicon set and OG card, and nine motion sequences slowed to a fifth of real time
(`Animation.setPlaybackRate`) plus the reduced-motion state 250 ms after load. 29 images looked at (contact
sheets), including `hamad-home-desktop` and `changi-home-desktop` for calibration.

Pages: home (both languages, themes and widths, phone menu open, header at 2x over the photograph), footer in both
languages, `/en/airports` and `/ms/airports` (map at 1440 and 390, light and dark, build sequence, reduced motion),
coming-soon pages `/en/kch/parking`, `/ms/mzv/transport`, `/en/bbn/shop-dine` and `/ms/bbn/shop-dine` (Bario is a
STOLport), plus `/en/tod/transport`, `/en/lbu/parking`, `/en/kua/facilities`, `/en/szb/lounges`, `/en/iph/transport`
and `/ms/lgk/transport` for photograph choice; network pages `/en/transport`, `/ms/parking`, `/en/flights`,
`/ms/shop-dine`, `/en/facilities`, `/en/map`, `/ms/lounges` (with the Bario chip hovered); KLIA overview and
transport; the terminal map with a route (`?from=l5-kerb&to=g-gates-c`); the KLIA board and a flight page
(`/en/kul/flights/mh1565-20261205-d`). I also crawled all 351 English airport and section URLs.

## Verdict

**Overall 8.5 / 10** (round ten: 6.5, 7.0, 8.0). Polish 2 did what it said. The Malay section bar fits at every
desktop width (24 checks, 1024 to 1920, six pages, last tab inside the bar). The transport hub's scrim no longer
shows an edge. The header names the airport on first paint with scripts off ("KCH Kuching"). Hovering a chip
now lights its marker clearly: a gold ring, a shape 1.8 times larger and the code. The directory map names 33 of
its 34 smaller airports on the drawing. Bario gets its own promises and its own line drawing, a short strip, a
windsock and a single-storey terminal with no tower. Nothing I looked at is broken. Hygiene is excellent: **axe 0
violations in 48 scans**, no sideways scroll and no console errors on 52 captures, every coming-soon URL answers
200, and reduced motion shows the final drawing at once.

What keeps this from a 9 is now almost entirely **photography and the last details of the map**:

1. **A licence credit is truncated.** "Photo: Labang Longhouse Lod…, CC BY-SA 3.0" appears on 20 coming-soon
   pages per language and on `/credits`. On a site that makes a point of crediting 30-plus licensed photographs,
   this is the one thing I would not show.
2. **Penang's card is a coconut stall.** Each ready-airport card for Penang ("International airport PEN, Penang,
   Transport, Parking") shows a bicycle stall selling coconuts under corrugated iron. It appears on **146 of 269
   coming-soon pages** and on **5 of the 7 network pages**, in a library that also holds the Penang Bridge.
3. **The hub lines touch other airports.** The KUL arc to Penang and Langkawi runs **0.8 to 1.5 px** from
   Pangkor's centre, and the KUL leg to Kota Kinabalu passes **4 to 7 px** from Kuantan. On a drawing whose caption
   says the lines join only the international airports, they read as routes to Pangkor and Kuantan.
4. **Some photographs are near the airport but wrong for it.** Pangkor (an island) opens all eight pages on the
   Cameron Highlands tea hills. Alor Setar opens on the same tea hills while the library has a Kedah rice-paddy
   photograph. Kuantan opens on Redang, an island 225 km away in another state. The transport hub, the page the
   client named, opens on a soft, heavily compressed photograph of Terminal 1.

## Scores

| Area | Score | One line |
|---|---|---|
| Map | 8.5 | Real coastline, codes on the drawing at 1280 and up, lit markers from the chips, no overlapping targets, identical with and without motion. The hub arcs cross Pangkor and graze Kuantan. On a phone, Borneo is the smaller panel and its STOLports are 6.6 px dots with no codes. Codes vanish below 1280. |
| Motion | 8.0 | The map build is a real centrepiece: hub, gateways with codes, everything else, then the lines out of KUL and into Borneo. Card photographs fade up, routes draw, chips light markers, and reduced motion is clean. On KLIA's pages the motion is still hard to notice: the overview's notice rows have no reveal, the sort glide does not show in the default order, and the board opens on an empty "Loading the board" panel. |
| Logo | 9.0 | Done and correct everywhere: header (117 x 44, crisp at 2x over the photograph), phone menu beside Close, footer, favicon, the 512 and Apple icons, the OG card, and a trademark line in both languages. At 16 px the favicon is busy but still recognisable. |
| Coming soon | 8.5 | Real places on a clean phone band, a strong promise band, honest captions, and STOLport-specific promises and drawing. Penang's coconut stall in the "Where this page is ready" cards, the truncated credit, a few wrong-character photographs, and sparse lower halves on STOLports. |
| Network (hub) pages | 8.0 | The scrim edge is gone and the chip link is visible. The transport hero is soft. Penang's card is the stall on 5 hubs. Borneo chips sit about 544 px below their markers, so the hover only shows if the reader has scrolled just right. |
| Consistency | 8.5 | One shell and one token set. Both languages and both themes hold, and the Malay bar, the header chip and the stat row are fixed. Two phone hero orders remain (KLIA transport puts the h1 above its photograph band, coming-soon pages put the band first), and the three "Departing now" rows on the home page often share one departure time. |
| **Overall** | **8.5** | Assumes the credit is fixed (minutes of work). |

## What works

- **The map is finished as a drawing.** Natural Earth coast, both panels at one scale, full width on `/airports`
  (1144 x 633 px; panels 366 and 690), and 38 codes drawn at 1440 and 1280, in boxes of 14 to 18 px. The Kelabit
  cluster is readable: MZV, ODN, MUR, GSA, BKM, BBN, LGL, LBP and LKH each sit clear of the others. Five seconds
  after the map comes into view, no animation is still running on the directory or the hubs.
- **The build sequence explains the network.** It starts with the coastline alone. The four gateways and the hub
  pop with their codes wiped in. Domestic airports and STOLports follow with theirs. The lines then draw out of
  KUL: Penang and Langkawi up the west coast, then the Borneo legs, which leave the peninsula and enter the Borneo
  panel after a beat. The motion and reduced-motion end states are the same picture.
- **The chip-to-marker link now reads.** Hovering "BBN Bario" on `/en/parking` lights Bario with a gold ring, a
  diamond 1.8 times larger and "BBN" beside it.
- **Coming-soon pages feel like the place.** Kuching's Assembly building, Mulu's cave mouth in Malay dark and
  Bario's hills at dusk are all strong photographs. On a phone they sit in a clean 220 px band with the words on
  midnight below, and everything to the first action fits on the first screen. Bario's promise band says what
  a STOLport can honestly promise ("Food and drink: whether anything is on sale at the airport or close by";
  "What to bring") beside a drawing of a strip, a windsock and a single-storey terminal.
- **Honesty survives the polish.** "Illustrative photograph of the region, not of the airport: …" appears under
  every borrowed photograph. The "Not here yet" line links to what is unverified. The coming-soon pill, the
  dashed coming-soon tabs and the concept banner all remain.
- **The logo is right everywhere it appears.** The reversed logo is crisp over the Kinabalu photograph and on
  navy. The phone menu opens with the logo beside Close. The footer carries "The Malaysia Airports name and logo
  are trademarks of Malaysia Airports Holdings Berhad … traced from the file on malaysiaairports.com.my" in
  English and Malay. The OG card holds all of Borneo.
- **Against Hamad and Changi.** Their home pages put small UI over bright, unscrimmed photography. The Kuching
  coming-soon first screen is more composed than either. The transport hub is the one first screen that looks
  dimmer and softer than them.

## Blockers

1. **Truncated licence credit.** `src/content/images.ts` line 840, `bario-rice-fields`:
   `author: 'Labang Longhouse Lod…'`. It is shown as "Photo: Labang Longhouse Lod…, CC BY-SA 3.0" on every page
   that uses the photograph (20 English and 20 Malay coming-soon pages) and on `/credits`. CC BY-SA asks for the
   author as the file credits them, and `docs/design/photography.md` already records "Labang Longhouse Lodge".
   An ellipsis in a credit line also looks careless.

## Issues, most valuable first

1. **Fix the credit** (blocker 1). Set `author: 'Labang Longhouse Lodge'` (as on the Commons file page).
   Add a unit test over `IMAGES` that no `credit.author` ends in "…" or "...", so a copied, truncated name cannot
   come back.
2. **Replace Penang's coconut stall on the ready cards.** In `src/components/coming-soon/coming-soon-model.ts`,
   `CARD_IMAGES.pen = 'george-town-street'` puts "A bicycle stall selling coconuts on Lebuh Penang" behind
   "Penang, Transport, Parking" on 146 of 269 coming-soon pages and on the flights, transport, parking,
   facilities and lounges hubs. Make `cardImageFor(slug, section)` section-aware. Use `penang-bridge` for
   transport, parking and flights (the bridge is the journey to the airport), keep the street for shops and food,
   and use `pen-terminal` with a card focal point that clears its sign everywhere else. While you are there,
   choose brighter frames for the Kota Kinabalu and KLIA cards. On `/en/kch/parking`, all three "Where this page
   is ready" photographs are overcast grey.
3. **Keep the hub lines off other airports.** In `src/components/airport/network-map.tsx`, the KUL to PEN/LGK
   arc passes 0.8 to 1.5 px from Pangkor's centre on the directory, the home band and the phone. The KUL to BKI
   out-leg passes 4 to 7 px from Kuantan. Bend the west-coast arcs out over the Strait, which also suits the sea
   route of the drawing, and raise the BKI leg's control point so it clears KUA by 10 px or more at the directory
   scale. Also give every marker a midnight knockout ring (`paint-order: stroke`, about 2 drawing units) so any
   line that must pass near one visibly goes behind it. Add to `network-map-codes.test.ts`: no route within 8 px
   of a marker that is not its end, at the directory scale.
4. **Photographs of the right character, not only the right distance.** In `src/content/images.ts`, the
   Penang and Langkawi destination photographs (`penang-bridge`, `george-town-*`, `khoo-kongsi`,
   `langkawi-paddy`, `langkawi-beach`) carry no `region` or `at`, so `nearbyPhotos` cannot use them. Give them
   `region: 'peninsular'` and coordinates; Alor Setar then takes `langkawi-paddy`, which shows Kedah's rice
   country, instead of the Cameron Highlands. Add a `setting` field (`island`, `coast`, `highland`, `city`,
   `river`) and prefer a matching setting in `nearbyPhotos` (`coming-soon-model.ts`). Pangkor, an island now
   opening eight pages on tea hills, should take a coast or island photograph, or the aviation photograph. With
   these, `kapit-wharf` (27 of 269 pages, 10.0 %, exactly at the ceiling) also drops back. Kuantan (Redang, 225 km,
   another state) and Tioman and Labuan (all 14 pages on `wing-window`) still need one licensed photograph each
   through `docs/design/photography.md`: Teluk Cempedak, Juara or Salang, the Labuan waterfront.
5. **A sharp photograph for the transport hub and KLIA transport.** Both open on
   `public/images/klia/terminal-1-airfield.jpg` (1920 x 1011, 186 KB, half or less of comparable library photographs at 356 to 594 KB).
   At 1440 the roof ribs and the trees are smeared. Re-derive it from the Commons original at 2560 px, quality 80
   or more, as the other library photographs were. If the original is no sharper, use `klia-t1-canopy` for the
   transport hub. Re-run the text-over-photo check afterwards.
6. **Give Borneo the room on a phone.** At 390 the Borneo panel is 318 x 209 against the peninsula's 288 x 355,
   although 30 of the 39 airports are in Borneo. Its STOLports are 6.6 px dots with no codes, and only the four
   gateway codes show. In `network-map.tsx` (stacked layout), crop the peninsula panel to the land, with less of
   Thailand and Sumatra, and give Borneo the full column at about 358 x 250. Run `placeCodes` at that scale for
   the domestic airports, and draw markers no smaller than 9 px.
7. **Keep the codes below 1280.** At 1024 (a common tablet and small-laptop width) the directory shows only the
   five gateway codes. In `src/components/airport/airport-directory.tsx`, pass `codes="all"` from 1024 and let
   `placeCodes` drop what does not fit; it already handles small scales. Failing that, show domestic codes only
   at 1024.
8. **Put the chips and the map in one view.** On the hubs the Bario chip is 544 px below the Bario marker, so a
   reader working down the Borneo chips has the Borneo panel above the viewport and never sees the highlight. In
   `src/components/coming-soon/section-hub.tsx`, from `lg`, set the map beside the chip lists (map 2/3, chips
   1/3) or make the map `sticky` under the header while the chips scroll past it.
9. **Motion on the KLIA pages the client will open.** The overview already has 14 `reveal-group`s, but
   the motion there is hard to notice. In the transport frames, the options list arrives with only its
   1.75 rem rise. The notice-row reveal was reverted for a `target-size` failure, and the sort glide does not
   show because the KLIA Ekspres leads on both price and time. Restore the notice-row reveal, and fix the
   `target-size` failure by giving the "All notices" link its own reserved margin, not by dropping the reveal. On
   transport, let the "Published fares" card rise from the photograph band on load (transform only; it is not
   the h1), and let the option cards' photographs use `reveal-photo` as the hub cards do.
10. **The board's first frame.** `/en/kul/flights` opens on an empty midnight panel that reads "Loading the
    board", then the rows flip in. Render static skeleton rows with the table's real geometry (time, flight,
    destination and status columns; no clock, so the static-shell rules hold) so the split-flap lands on rows,
    not on a box.
11. **Fill the STOLport lower half.** On `/en/bbn/shop-dine`, the promise band holds two short items in a
    400 px midnight panel whose right half is mostly empty. "Ready now" is a single full-width white card, and
    "Where this page is ready" is a single full-width KLIA card. In
    `src/components/coming-soon/coming-soon-page.tsx`, when there are two promises or fewer, use a two-column band
    with the line drawing large on the right. When there is one ready card, cap it at 2/3 width and set "Where to
    check today" beside it.
12. **One phone hero order.** On the phone, coming-soon and network pages put the photograph band first and then
    the words. KLIA transport puts the h1 first, with the band under it and the fares card overlapping. Choose
    band-first for all section heroes in `src/components/ui/hero-media.tsx` and the section header, or record the
    reason for the exception in `docs/design/design-system.md`.
13. **"Departing now" repeats one time.** On the home first screen at 15:30 all three rows read "15:45, Final
    call"; twenty minutes later all three read "16:05". In `src/components/home/departing-now.tsx`, prefer
    three different departure times (and statuses, for example one final call, one boarding, one gate open)
    when the feed allows, so the panel reads as a live board rather than a repeated row.
14. **Hub ready list on a phone.** `/en/flights` at 390 has 3,000 px between "21 airports have this in full
    today" and "18 airports are coming soon" (5 photograph cards, then a list). Show three photograph cards on a
    phone and fold the rest into the compact list, so the map band arrives within two screens.
15. **Airport time placeholder.** Every airport strip first paints "Time --:--"
    (`src/components/common/local-time.tsx`), which is visible on the first frame of every coming-soon page.
    Render the static zone instead ("MYT, UTC+8"), which is true without a clock, and swap in the time on
    hydration. This keeps the static-shell rule and loses the dashes.

## Measurements behind the claims

| Check | Result |
|---|---|
| Build | `next build` 925 static pages, compiled in 7.9 s, generated in 18.1 s, exit 0 |
| axe (WCAG 2.0, 2.1, 2.2 A and AA), after a scroll pass | **0 violations in 48 scans**: `/en`, `/ms/airports`, `/en/kch/parking`, `/ms/mzv/transport`, `/en/bbn/shop-dine`, `/en/transport`, `/ms/parking`, `/en/kul`, `/en/kul/transport`, `/en/kul/map?from=l5-kerb&to=g-gates-c`, `/en/kul/flights/mh1565-20261205-d`, `/en/tod/transport` at 1440 and 390, light and dark |
| Sideways scroll, console errors | none on 52 captures and 48 axe loads |
| Links | `/en/kch/parking`, `/en/lgk/transport`, `/ms/mzv/transport`, `/en/bbn/shop-dine`, 7 hubs: 200; `/en/airports/not-published?...` 308; `/en/at-the-airport` 307; `/en/zzz/parking` 404 |
| Section bar | Malay and English, 1024 / 1280 / 1440 / 1920, on `/ms/kch/parking`, `/ms/bbn/shop-dine`, `/ms/mzv/transport`, `/en/bbn/shop-dine`, `/ms/kul/transport`, `/ms/lgk/transport`: `scrollWidth <= clientWidth` and last tab inside in **24 of 24** |
| Header chip, scripts off | `/en/kch/parking` first paints "KCH Kuching" |
| Directory map, 1440 and 1280 | panels 366 x 451 and 690 x 454; **38 codes drawn** (33 of 34 plus the 5 gateways; LSM on hover only); code boxes 14 to 18 px; STOLport markers 14.3 px |
| Directory map, 1024 / 390 | 5 codes only; at 390 panels 288 x 355 (peninsula) and 318 x 209 (Borneo), STOLport markers **6.6 px** |
| Home band / hub band, 1440 | panels 208 x 256 and 392 x 258 (home, markers 8.1 px); 360 x 444 and 680 x 447 (hub); 5 codes |
| Lines near markers (not their ends) | KUL to PEN/LGK arc: **0.8 to 1.5 px** from Pangkor (directory, home, 390); KUL to BKI out-leg: **4 to 7 px** from Kuantan |
| Animations still running 5 s after the map is in view | directory 0, hub 0; home 13 (the boarding and final-call pulse rings, intended) |
| Reduced motion, 250 ms after load | map, hub and coming-soon page 0 running; home 1 (the header backdrop's scroll-linked fade, not movement); map identical to the motion end frame |
| Chip hover, `/en/parking` | Bario: ring shown, shape 1.8x, "BBN" drawn; chip 544 px below its marker |
| Coming-soon heroes, English (269 pages) | `kapit-wharf` 27 (**10.0 %**), `bario-morning-mist` 24, `mulu-cave` 23, `bario-rice-fields` 20, `redang-beach` 20, `cameron-highlands` 20, `mulu-pinnacles` 18, `danum-valley` 18, `wing-window` 14 (Tioman 8, Labuan 6), `niah-cave` 14 |
| Wrong-character assignments | Pangkor `cameron-highlands` x8; Alor Setar `cameron-highlands` x6; Kuantan `redang-beach` x6 (225 km); Tioman and Labuan `wing-window` |
| Penang card photograph (`george-town-street`, a coconut stall) | **146 of 269** coming-soon pages; hubs flights, transport, parking, facilities, lounges |
| Truncated credit | `bario-rice-fields` "Labang Longhouse Lod…" on 20 + 20 coming-soon pages and `/credits` |
| Transport hub and KLIA transport hero | `terminal-1-airfield.jpg` 1920 x 1011, 186 KB (soft at 1440) |
| Logo | header 117 x 44 reversed SVG, crisp at 2x; phone menu beside Close; footer; favicon 16 and 32; icons 192, 512, Apple 180; OG card 1200 x 630 with all of Borneo |

## Recommendation to the client meeting

Show it. All four requests are met and none of them is broken. The map is smooth, correct and animated, and it
names the airports. The logo is the real one everywhere. Every missing link lands on a designed coming-soon page
with a real place in it. Before the meeting, fix the credit (minutes) and Penang's card photograph (an hour, with
the section-aware card rule). Bend the two hub lines off Pangkor and Kuantan (an hour, with its test). Those are
what a client clicking through "Transport and parking" would notice. Items 4 to 8 (photographs chosen by
character, a sharp transport hero, Borneo given its room on a phone, codes at 1024, chips beside the map) are
about two days, and they make the map and the coming-soon pages look finished rather than placeholder.
