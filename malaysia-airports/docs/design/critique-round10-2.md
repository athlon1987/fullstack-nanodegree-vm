# Critique: round ten, after Polish 1 (map, motion, logo, coming-soon and network pages)

Date: 5 December 2026. Reviewer: creative director (Hamad, Dubai and Changi digital), third look before the
client sees the round. I did not build it.

Build reviewed: the working tree at `a75d4e2` plus the uncommitted Polish 1 changes (19 files), built with
`NEXT_DIST_DIR=.next-crit2 NEXT_PUBLIC_SITE_URL=http://localhost:3486 next build` (925 static pages, exit 0, no
warnings) and served by `next start -p 3486` with `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip` (server log clean).
Captured with Playwright (Chromium) at 1440 x 900 and 390 x 844, light and dark, English and Malay. Motion judged
from frame sequences slowed to a fifth of real time (`Animation.setPlaybackRate`), from the settled state 5 s after
each map came into view (compared with the reduced-motion drawing), and under the reduced-motion setting. 22 images
looked at (contact sheets), including `hamad-home-desktop`, `changi-home-desktop` and `dubai-home-desktop-first-view`
for calibration.

Pages: home (both languages, themes and widths, phone menu open), header and footer at 2x, favicon set and OG image,
`/en/airports` (map at 1440 light and dark, 390 English and Malay, motion and reduced motion, marker hover),
coming-soon pages `/en/kch/parking`, `/ms/kch/parking`, `/ms/mzv/transport`, `/en/bbn/shop-dine`,
`/ms/bbn/shop-dine` (Bario is a STOLport), `/en/mur/shop-dine` (Marudi, a STOLport), `/en/tgg/facilities`,
`/en/lbu/transport`; network pages `/en/transport`, `/ms/flights`, `/en/parking`, `/ms/parking`, `/en/shop-dine`,
`/en/facilities`, `/en/map`; the home network band; KLIA overview and transport (including the new sort motion);
the terminal map with a route (`?from=l5-kerb&to=g-gates-c`); the KLIA board and a flight page
(`/en/kul/flights/mh1775-20261205-d`).

## Verdict

**Overall 8.0 / 10** (round ten: 6.5, then 7.0). Both blockers from the last look are gone and I checked them with
motion on, which is how the client will see them: **all 39 markers land within 0.00 px of their reduced-motion
place** on the directory, the home band and the hub band at 1440 and at 390, and the hub lines now run to KLIA and
to the panel edge (`vector-effect: none`, dash `1px 2px` on a `pathLength` of 1). The map is now the best thing in
the round: a real coastline, full width on `/airports`, readable 18 px codes, named markers with hover labels, and a
build sequence (hub, gateways with their codes, domestic, STOLports, then the lines out of KUL) that reads in the
right order in about 2.6 s.

What keeps this from a 9 is no longer anything broken in the client's four requests. It is finish:

1. **Polish 1 broke the Malay section bar.** The new "Akan datang" caption makes the bar 105 px wider than its
   1,240 px row, so on every Malay airport page with coming-soon sections, at every desktop width up to 1920,
   "Ruang menunggu (loung" is cut and "Transit" sits behind a scroll arrow. A-13 said all nine tabs fit from 1280.
2. **The left scrim shows its edge.** On the transport hub (the page the client named) the photograph's sky goes
   from navy to bright blue across a 200 px band at x 740 to 960, so the hero reads as a dark curtain drawn over half
   the picture. Hamad and Changi put words on lit, unscrimmed photographs.
3. **Photographs still miss in a few named places.** Tioman (an island) opens all eight of its pages on the Melaka
   River; Ipoh alternates the Cameron Highlands with a coral beach on the other coast; Subang (Kuala Lumpur's city
   airport) opens on Melaka and the tea hills; Labuan is six window-seat wings. And KLIA transport, a real page,
   still opens on the grimy cab of the KLIA Ekspres.

Hygiene is excellent: axe **0 violations in 40 scans** (10 pages x 2 widths x 2 themes, after a scroll pass), no
sideways scroll and no console errors on 50 captured page loads, every coming-soon URL answers 200, the old notice URL 308s
to the real page, and an unknown airport is a proper 404.

## Scores

| Area | Score | One line |
|---|---|---|
| Map | 8.0 | Correct with motion on, beautiful coastline, full width, 18 px codes, named markers. Still a picture more than a tool: 34 airports are anonymous until hovered, the Kelabit cluster overlaps, the hub's chip-to-marker link is barely visible. |
| Motion | 7.5 | Disciplined and now legible: the map build, a perceptible 110 % hero settle, split-flap rows, the walked route, cards that slide on a new sort. Quiet elsewhere (KLIA overview and transport scroll show nothing), and the sort motion is hard to see in the default case. |
| Logo | 9.0 | Finished: header, footer, phone menu, 404, offline, favicon, OG card (Borneo now inside the frame), trademark line in both languages, footer e-mail now breaks after "@". |
| Coming soon | 8.0 | Real places, a clean phone band, a strong promise band with the airport's own line drawing, honest captions. A few wrong-coast or far-away photographs, grey "Where this page is ready" cards, and the Malay tab-bar regression. |
| Network (hub) pages | 7.5 | Full-width map band, region chips, one "coming soon" heading, brighter ready cards. The transport hero's scrim edge, a cropped Kota Kinabalu sign on the ready cards, and a hover link you cannot see. |
| Consistency | 7.5 | One shell, one token set, both languages and themes hold. Malay tab overflow, the header chip that still changes after load, a misaligned stat row on the home band. |
| **Overall** | **8.0** | |

## What works

- **The map, fixed and finished.** STOLport diamonds are paths now and sit in the Kelabit highlands and on Tioman
  and Redang where they belong; the lines land on BKI and KCH; the stroke scales with the drawing (1.03 drawing
  units at the directory's scale, about 1.5 px on screen). Every marker has a `<title>` ("Bario Airport, STOLport")
  and, on `/airports`, a hover label with its code ("BBN Bario Airport, STOLport"). Reduced motion and motion end on
  the same picture.
- **The build sequence.** Hub at 150 ms, the four gateways with their codes wiped in at 300 ms (no code floats over
  empty land any more), domestic at 500 ms, STOLports at 700 ms, lines from 1 s, the Borneo legs entering after a
  beat. It explains the network rather than decorating it.
- **The logo, everywhere and correct.** Reversed logo crisp at 117 x 44 in the header over the home photograph and on
  navy, beside Close in the phone menu, 56 px in the footer; the OG card holds the whole of Malaysia; the favicon
  reads in a tab.
- **Coming-soon pages feel like places.** Mulu's cave mouth, Bario's rice fields and hills, Redang for Kuala
  Terengganu, Kuching's Assembly building; on a phone, a clean 200 px photograph then the words on midnight. The
  promise band now carries the airport's own line drawing (Kuching's roofs), not a blown-up interface icon.
- **Photograph spread.** Across the 269 English coming-soon pages the most-used photograph opens 26 (9.7 %), and each
  airport now alternates the two places nearest to it (Bario: rice fields and morning mist; Kudat: Tip of Borneo and
  Sandakan).
- **The section bar in English.** Ready sections first, a hairline, one "Coming soon" caption, then the dashed
  coming-soon tabs: the "SOON" flood is gone and all tabs fit at 1280 to 1920.
- **Hub band.** The map spans the band above the chips (panels 360 and 680 px at 1440), coming-soon airports at 45 %
  instead of vanishing, the heading split into "36 airports are coming soon" and one lead line.
- **The home first screen no longer swaps its notice** (frame 0 already shows the Kota Kinabalu notice).

## Blockers

1. **Malay section bar cut off on every desktop width.** `src/components/airport/section-nav.tsx` adds a 114 px
   "Akan datang" caption; with Malay labels the list is 1,345 px in a 1,240 px row at 1280, 1440 and 1920 on
   `/ms/kch/parking`, `/ms/mzv/transport` and `/ms/bbn/shop-dine` (English: 1,240 of 1,240, fits). "Ruang menunggu
   (loung" is clipped and "Transit" is hidden behind the scroll arrow on every Malay airport page that has a
   coming-soon section. It looks broken on the first desktop screen of the language the client reads.

## Issues, most valuable first

1. **Fix the Malay tab bar** (blocker 1). In `section-nav.tsx`, from `lg` show the caption only as the hairline plus
   a `sr-only` label (the dashed outline already says "not ready"), or move the caption above the group as a 10 px
   eyebrow that takes no inline width; and consider a shorter Malay lounges label in `src/lib/i18n/ms.ts` than "Ruang
   menunggu (lounge)". Add an e2e check that
   `ul.scrollWidth <= ul.clientWidth` at 1280 for `/ms/bbn/shop-dine` and `/ms/kch/parking`.
2. **Ease the left scrim so it has no edge.** `globals.css`, `@utility scrim-feather`: the layer holds 78 % to
   `calc(100% - 8rem)` then falls linearly to 0, which draws a visible band on plain skies (measured on
   `/en/transport` at 1440: luminance flat at 65 to x 740, then 69 to 198 by x 960). Replace it with an eased ramp
   over about 20 rem (stops at 78 %, 72 %, 60 %, 44 %, 28 %, 14 %, 5 %, 0) and keep the flat part only behind the
   text block's width. Re-run the text-over-photo check; then compare `/en/transport`, `/en/kch/parking` and
   `/ms/flights` at 1440.
3. **Replace the KLIA transport hero.** `/en/kul/transport` opens on a 1449 x 221 crop of the KLIA Ekspres cab
   (`/images/rail/klia-ekspres.jpg`): a dirty windscreen, a "KUALA LUMPUR" destination blind and a platform sign.
   It is the weakest photograph on the site, on the page about the client's own rail link. Use `klia-t1-airfield`
   (already licensed, used by the hub) or add one licensed daylight photograph of the train on the viaduct or at the
   KLIA platform through `docs/design/photography.md`, and set its `HERO_FRAMING` so the train, not the cab glass,
   fills the band.
4. **Photographs that are not of the airport's own place.** In `src/components/coming-soon/coming-soon-model.ts`
   (`nearbyPhotos`), the rule "same region within 250 km" lets geography fail: Tioman (`tod`) opens all eight pages
   on the Melaka River; Ipoh (`iph`) alternates the Cameron Highlands with Perhentian coral bay on the east coast;
   Subang (`szb`) opens on Melaka and the Cameron Highlands while the library has Kuala Lumpur photographs
   (`kl-petronas`, `petronas-skybridge`); Kuantan (`kua`) also opens on Melaka. Allow `place: 'kul'` city
   photographs for `szb`, cap the radius at 150 km and do not cross the Titiwangsa range (east coast and west coast as
   separate pools), and fall back to an aviation photograph rather than a far place. Labuan (six `wing-window`
   pages) and Tioman need one licensed photograph each (Labuan's waterfront, Tioman's Juara or Salang bay); the
   captions "of the region" must then be true.
5. **Make the chip-to-marker link visible.** On the hubs, hovering "BBN Bario" raises a 6 px diamond from 45 % to
   100 % opacity, which no one will notice. In `section-hub.tsx`'s inline rule, also scale the marker (`scale: 1.8`
   on its shape) and show a gold ring and the airport code next to it (render a hidden `<text>` per marker in
   `network-map.tsx` and reveal it with the same `:has()` selector). Apply the same highlight to the hovered marker on
   `/airports`, where only the tooltip appears today.
6. **Name the airports on the drawing, not only on hover.** 34 of 39 markers carry no visible code. On `/airports`
   at 1440 (scale 1.42) there is room to show every domestic code at 11 px with `labelPlacement` collision rules
   (show STOLport codes from 1280 up, or on a "Show all codes" toggle). Without it the map is a picture of a network;
   with it, the map is how people find Mulu.
7. **The Kelabit cluster overlaps.** On `/airports` five pairs of 24 px hover targets overlap (Long Pasia and Long
   Semado 14 px apart, Ba'kelalan and Bario 18 px, Long Banga and Long Lellang 22 px, Long Seridan and Mulu 18 px), so
   one of each pair cannot be pointed at. In `network-map.tsx`, size the link layer as a Voronoi split of the panel
   (or shrink targets to half the nearest-neighbour distance, minimum 12 px) and nudge labels apart.
8. **Header chip still changes after load** (critique 10-1, item 9, not done). With scripts delayed, `/en/kch/parking`
   first paints "Choose airport" in the header, then "KCH Kuching". Pass the `[airport]` param into the header's
   switcher slot from `src/app/[lang]/[airport]/layout.tsx` (or render the chip's label as a server child of the
   airport layout and portal it), so the first paint is final.
9. **Home band: the stat row is misaligned.** `src/components/home/home-sections.tsx` (`HomeNetwork`): "5" sits 18 px
   above the two "17"s at 1440 (measured tops 3,325 and 3,343) because "International airports" wraps to two lines and
   the items align to the end. Align the `<dd>` numbers to the top (`items-start`) or keep the labels on one line.
10. **Grey photographs on the coming-soon "Where this page is ready" cards.** On `/en/kch/parking` the Kota Kinabalu
    and KLIA cards are haze under a full-height scrim, the same fault fixed on the hubs in Polish 1. In
    `coming-soon-page.tsx`, use the hub's `CARD_IMAGES` frames and `--scrim-behind-fade: 2rem`.
11. **Cropped signboard on the Kota Kinabalu card.** `bki-terminal` shows "NGAN TERBANG ANTARABANGSA KOTA KINAB" cut
    on both sides on the transport and parking hubs. Set a card focal point in `HERO_FRAMING` that keeps the whole
    sign, or crop below it to the entrance canopy.
12. **Motion where the client will look on KLIA.** Scrolling the KLIA overview and transport pages shows no motion in
    the frames (the reveals have nothing to reveal there), and the new sort glide is invisible in the default case
    because the KLIA Ekspres is first for both price and time. Give the transport options list a `reveal-group` on
    first view, and let the "Services now" queue rows and notice cards rise like the home's sections. Keep text
    opacity rules: the new cards in the sort currently fade from 0 (`transport-planner.tsx`), against the system's own
    "text never fades" rule; rise them with transform and a clip instead.
13. **Uneven "Ready now" grids.** Mulu has two ready cards in a three-column grid, leaving a hole at the right; Bario
    has one card spanning the row. In `coming-soon-page.tsx`, set the grid to the number of cards (two columns for
    two) as the hubs' featured list already does.
14. **One line drawing for every small airport.** Bario, Mulu and Marudi share the same generic tower-and-terminal
    vignette, which shows a control tower a STOLport does not have. In `src/components/art/airport-vignette.tsx`, add
    a STOLport variant (a short strip, a windsock and a single-storey terminal) and use it where
    `classification === 'stolport'`.
15. **Board rows replay on resize.** A window resize (or a full-page capture) re-mounts the KLIA board rows and plays
    the split-flap again (`arrive-flip` running after resize on `/en/kul/flights`). Key the rows by flight id only and
    keep the layout switch in CSS, so the flip means "this row changed", never "the window changed".

## Measurements behind the claims

| Check | Result |
|---|---|
| Markers with motion vs reduced motion, 5 s after in view | worst **0.00 px** of 39, on `/en/airports`, `/en` and `/en/parking`, at 1440 and 390; no running animations left on the maps |
| Hub lines (motion) | `stroke-dasharray: 1px, 2px`, `stroke-dashoffset: 0`, `vector-effect: none`; width 1.03 units (directory 1440), 1.61 (home 1440), 1.29 (390) |
| Map code labels | 18 px boxes at 1440 and 1024 (directory), 16 to 17 px on the home band, 18 to 19 px at 390 |
| Map sizes at 1440 | directory 1144 x 633 (panels 366 and 690); hub band 1064 x 523 (360 and 680); home band 620 x 360 (208 and 392) |
| Hover targets on `/airports` | 39 links of 24 px; 5 overlapping pairs (centres 14 to 22 px apart) |
| Chip hover on `/en/transport` | hovered marker opacity 1, others 0.45; no size or label change |
| Section bar, Malay, desktop | 1,345 to 1,347 px content in a 1,240 px row at 1280, 1440 and 1920; "Transit" hidden. English: 1,240 of 1,240 |
| Coming-soon heroes, English (269 pages) | most-used `mulu-cave` 26 (9.7 %), `bario-morning-mist` 24, `cameron-highlands`, `danum-valley`, `melaka-river` 22 each; `wing-window` 6 (all Labuan) |
| Questionable assignments | `tod` Melaka River x8; `iph` Cameron Highlands and Perhentian coral bay; `szb` Melaka River and Cameron Highlands; `kua` Melaka River and Cameron Highlands; `lbu` wing x6 |
| Transport hub hero scrim, 1440 | sky luminance 65 flat to x 740, ramps to 198 by x 960 (visible band) |
| Home band stats, 1440 | "5" top 3,325 px; "17" and "17" top 3,343 px |
| First paint, `/en/kch/parking` (scripts delayed 1.5 s) | header chip "Choose airport", then "KCH Kuching"; section tabs unchanged |
| axe (WCAG 2.0, 2.1, 2.2 A and AA) | **0 violations in 40 scans**: `/en/kch/parking`, `/ms/mzv/transport`, `/en/bbn/shop-dine`, `/en/lbu/transport`, `/en/transport`, `/ms/parking`, `/en/airports`, `/en`, `/ms/kul/transport`, `/en/kul/map?from=l5-kerb&to=g-gates-c` at 1440 and 390, light and dark |
| Sideways scroll, console and server errors | none on 50 captured loads (the 404 page's own 404 aside); server log clean |
| Links | `/en/kch/parking`, `/en/lgk/transport`, `/ms/mzv/transport`, `/en/lbu/transport` and seven hubs 200; `/en/at-the-airport` 307 to `/en/facilities`; `/en/airports/not-published?...` 308; `/en/zzz/parking` 404 |
| Logo | header 117 x 44 (reversed SVG), footer 56 px, phone menu beside Close; OG card with all of Borneo inside the frame |
| Reduced motion | final state at once on the map (identical to the motion end frame), no running animations on the home |

## Recommendation to the client meeting

Show it. The four requests are met and none of them is broken any more: the map is smooth, correct and animated, the
logo is the real one everywhere, and every missing link lands on a designed coming-soon page with a real place in it.
Before the meeting, fix the Malay tab bar (an hour, with its test) and soften the left scrim (an hour, with the
contrast re-run), and swap the KLIA transport photograph; those three are what a client scrolling in Malay, or
opening "Transport and parking", would notice first. Items 4 to 7 (the right photograph for every airport, a visible
chip-to-marker link, codes on the drawing, the Kelabit cluster) are about two days and turn a good map into the
one people use.
