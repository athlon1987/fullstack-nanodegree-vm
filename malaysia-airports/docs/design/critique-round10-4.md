# Critique: round ten, after Polish 3 (map, motion, logo, coming-soon and network pages)

Date: 5 December 2026. Reviewer: creative director (Hamad, Dubai and Changi digital), fifth look before the
client sees the round. I did not build it.

Build reviewed: the working tree at `48f18f9` plus the uncommitted Polish 3 changes (23 changed files, 2 new
photographs). Built with `NEXT_DIST_DIR=.next-crit4 NEXT_PUBLIC_SITE_URL=http://localhost:3488 next build` (925
static pages, compiled in 7.6 s, generated in 20.7 s, exit 0, no warnings). Served by `next start -p 3488` with
`TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`. Captured with Playwright (Chromium) at 1440 x 900 and 390 x 844, light and
dark, English and Malay:
- 32 page captures (most full page) and the header at 2x over the home photograph
- the phone menu in both languages, the footers, the favicon and icon set, and the OG card
- the network map at 1440, 1280, 1024 and 390 on the directory, the home band and a hub
- nine motion sequences slowed to a fifth of real time (`Animation.setPlaybackRate`)
- the reduced-motion state 250 ms after load, set both by the system and by the site's own setting

I looked at 24 images: contact sheets, plus `hamad-home-desktop` and `changi-home-desktop` for calibration. I also
crawled all 351 airport and section URLs in each language.

Pages:
- home, in both languages, both themes and both widths, with the phone menu open
- `/en/airports` and `/ms/airports`
- coming-soon pages `/en/kch/parking`, `/ms/mzv/transport`, `/en/bbn/shop-dine` (light and dark) and
  `/ms/bbn/shop-dine`
- for photograph choice: `/en/pkg/parking`, `/en/lbu/transport`, `/en/kua/facilities`, `/ms/tod/lounges`,
  `/en/tod/parking`, `/en/aor/parking`, `/en/szb/transport`, `/en/tgg/shop-dine`, `/en/twu/transport`, `/en/sdk/map`,
  `/en/kud/parking`, `/en/sbw/transport` and `/en/myy/shop-dine`
- network pages `/en/transport`, `/ms/parking` (dark), `/en/parking` (sticky map, Bario chip hovered), `/en/flights`
  (phone) and `/ms/shop-dine`
- KLIA overview and transport (`/en/kul`, `/en/kul/transport`, `/ms/kul/transport`)
- the terminal map with a route (`?from=l5-kerb&to=g-gates-c`)
- the KLIA board and a flight page (`/en/kul/flights/mh1565-20261205-d`, both languages)

## Verdict

**Overall 8.5 / 10.** The four critiques of round ten so far scored 6.5, 7.0, 8.0 and 8.5. The earlier 8.5 depended
on fixing a blocker; this one depends on nothing, and I found nothing broken.

Polish 3 closed what mattered:
- **The credit is whole.** "Labang Longhouse Lodge" now reads in full on the pages and on `/credits`.
- **Penang's coconut stall is gone from the ready cards.** The bridge shows for flights, transport and parking.
- **The hub lines run clear of the other airports.** The KUL arcs bow out over the Strait, and the Kota Kinabalu leg
  passes well north of Kuantan.
- **Kuantan, Tioman and Alor Setar open on their own kind of place:** Teluk Cempedak, Tioman's beach and Kedah's rice
  fields.
- **The directory names 33 airports at 1024.** At that width it used to show only the 5 gateways.
- **On the hubs, the map is sticky beside the chips.** Hovering Bario lights its marker on the same screen.
- **The board opens on placeholder rows**, not an empty box.
- **"Departing now" shows three different times and statuses.**
- **The airport strip first paints "UTC+8"** instead of dashes.

Hygiene is excellent:
- **axe found 0 violations in 26 scans**, taken after a scroll pass.
- **All 702 airport and section URLs answer 200.**
- No captured page scrolls sideways or logs a console error.
- Under reduced motion every page shows its final state at once, whether the system or the site's own setting asks
  for it.

What keeps this from a 9 is no longer a defect. It is composition and repetition:

1. **The hub map got smaller to sit beside the chips.** On `/en/parking` at 1440 it is 683 x 307 px, with panels of
   228 and 431 px (360 and 680 before). It names only the 5 gateways, its markers are 9 to 11 px, and about 450 px of
   empty midnight sits under it beside a chip column about 1,000 px tall. The sticky behaviour works. The picture
   that makes the hubs special is now the smallest thing in its band.
2. **One photograph sits behind KLIA's card on 251 of 269 coming-soon pages.** It shows Batik and Malaysia Airlines
   jets, and it appears under "Shops and food at KLIA", "Terminal map at KLIA" and "Transit at KLIA". It is the same
   kind of problem as the coconut stall it replaced, now on more pages.
3. **On a phone, Borneo is still the smaller panel.** At 390 it is 318 x 209, against 288 x 355 for the peninsula,
   although 30 of the 39 airports are in Borneo. Its STOLports are 6.6 px dots with no codes. Polish 3 left this
   item undone.
4. **Island and remote airports get the generic transport promise.** Labuan and Mulu promise "Bus, taxi, e-hailing,
   car rental and, where a line serves the airport, rail". Labuan's real question is the ferry. Mulu is reached
   mainly by air and river.

## Scores

| Area | Score | One line |
|---|---|---|
| Map | 8.5 | The directory map is finished. The real coastline, the build sequence, 38 codes at 1280 and up, 33 at 1024 and the arcs clear of Pangkor and Kuantan all hold up. Two places are weaker: the hubs (683 px wide, gateway codes only, dimmed gateway codes hard to read) and the phone (Borneo small, 6.6 px dots, no domestic codes). |
| Motion | 8.5 | The motion is purposeful and complete. The map builds coast, then gateways, then the rest, then the lines. Board rows flip in over placeholder rows. The route draws itself. Promise rows and cards rise in, and KLIA's fares card rises out of its band. Reduced motion is clean in both sources. The hero settle and the rises are still subtle at normal speed, and the fare text changes from "from RM 55" to "RM 55" during the fares card's rise. |
| Logo | 9.0 | Correct everywhere: header (117 x 44, crisp at 2x over the photograph), phone menu beside Close, footer, favicon, 192 and 512 icons, Apple icon, OG card, and the trademark line on `/credits` and in the footer in both languages. At 16 px the favicon is busy, but it is the real mark. |
| Coming soon | 9.0 | The credit is whole, the stall is gone, photographs match the place, the STOLport band now fills its width, and the phone bands are clean. Still to fix: KLIA's jets card on 93 % of pages, the aviation photograph on Pangkor and Labuan (14 pages), the generic transport promise for island and remote airports, the lone "Ready now" card, and Kuantan's beach cropped out at 1440. |
| Network (hub) pages | 8.0 | The transport hero is sharp, the Penang card is the bridge, the chips sit beside a sticky map, and the phone list is shorter. The map shrank, and its band is lopsided: a small map, a void under it, and a long chip column. On a phone, the flights hub's three photograph cards are all overcast grey. |
| Consistency | 8.5 | One shell and one token set, and both languages and both themes hold. On the phone there are three hero patterns: words over the photograph (airport overview), h1 then band (service pages, recorded in design-system section 13) and band then words (coming-soon and hub pages). On KLIA transport the 140 px band between the h1 and the fares card reads as a divider. |
| **Overall** | **8.5** | Ready to show. A 9 is one focused pass away (issues 1 to 5). |

## What works

- **The map build is the round's best moment.** At a fifth of real time on `/en/airports`, the coastline comes
  first. KUL and the four gateways pop with their codes, the domestic airports and STOLports follow, then the
  lines draw out of KUL. The Borneo legs leave the peninsula panel and enter Borneo a beat later. The end frame
  matches the reduced-motion frame. Nothing is still animating five seconds after the map comes into view.
- **The directory map is clean at every desktop width.** The arcs to Penang and Langkawi bow over the Strait. The
  Kota Kinabalu leg passes far north of Kuantan. Every marker has a midnight knockout, so the lines visibly pass
  behind them. The Kelabit cluster (MZV, ODN, MUR, GSA, BKM, BBN, LGL, LBP, LKH) stays readable at 1440. At 1024,
  33 codes now show.
- **The chip-to-marker link now works.** At 1440 on `/en/parking` the map stays pinned 92 px below the top while the
  chips scroll past (measured at 0, 300 and 600 px into the band). Hovering "BBN Bario" lights the Bario diamond,
  with its ring and code, on the same screen.
- **Coming-soon pages look designed, not stubbed.** Kuching's Assembly building, Mulu's cave mouth (Malay, dark)
  and Bario's hills at dusk are strong photographs. Kuantan's boulder beach and Tioman's palms replace the wrong
  island and the aviation filler. On a phone the photograph sits in a clean band, with the badge, kicker, h1, lead
  and both actions on midnight in the first screen. Bario's promise band is now two columns: the lead and two
  STOLport promises on the left, the strip, windsock and single-storey terminal drawn large on the right.
- **The ready cards are better places.** Mount Kinabalu in evening light, the Penang bridge and KLIA's jets replace
  the overcast terminal and the coconut stall.
- **The motion is honest.** No text fades. The h1 paints first. The fares card rises (transform only). Board rows
  flip in over placeholder rows with the board's own geometry, not into an empty panel. The terminal-map route draws
  from the kerb to the gates. Under reduced motion only instant (0.01 ms) transitions and the header backdrop's
  scroll-linked fade run, and nothing moves.
- **The logo work is complete and respectful.** The reversed logo is crisp at 2x over the Kinabalu photograph and
  on the navy header in both themes. The phone menu opens with the logo beside Close. The trademark line names
  Malaysia Airports Holdings Berhad and the source file, in English and in Malay. The concept-prototype banner is
  still on every page.
- **Against Hamad and Changi.** Their home pages put small UI over bright, unscrimmed photography. This site is
  deliberately darker and more cinematic, and its first screens are more composed than either. Where it falls
  short of them is brightness: the flights hub's grey trio and Kuching's overcast sky.

## Blockers

None. Nothing I looked at is broken, off-brand, inaccessible, dishonest or cheap.

## Issues, most valuable first

1. **Rebalance the hub map band** (`src/components/coming-soon/section-hub.tsx`, around lines 317 to 330).
   - **Measured.** At 1440 on `/en/parking` the map is 683 x 307 (panels 228 x 281 and 431 x 283) inside a band
     1,156 px tall. Its markers are 8.8 to 10.6 px, only the 5 gateway codes show, and about 450 px of empty
     midnight sits under the sticky map in every scroll position.
   - **Layout.** Change the grid from `lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]` to a wider map
     (`minmax(0,1.7fr)_minmax(0,1fr)`, with the band's container at full width). Lay the chips out as two compact
     columns per region (`grid grid-cols-2 gap-2` with a smaller pill), so the chip column is about as tall as the
     map.
   - **Codes.** Pass `codes="all"` to `NetworkMap`, so `placeCodes` names the domestic airports wherever it can, as
     on the directory.
   - **The space under the map.** Move the legend and the "Why some airports are coming soon" note into the column
     under the map, so nothing there is empty.
   - **Target.** Map panels 300 and 570 px or more at 1440, at least 20 codes drawn, and no empty area taller than
     120 px in the band.
2. **Make KLIA's (and Kota Kinabalu's) ready card section-aware** (`src/components/coming-soon/coming-soon-model.ts`,
   `CARD_IMAGES`).
   - **Measured.** `kul: { default: 'aircraft-terminal-1', flights: 'klia2-terminal' }` puts the same jets
     photograph on 251 of 269 coming-soon pages per language. That includes all 38 "Shops and food" pages, all 36
     terminal-map pages and all 33 transit pages. Mount Kinabalu is on 145.
   - **KLIA frames per section.** `shop-dine: 'nasi-lemak'` (or a KLIA retail photograph if the library has one),
     `map: 'klia-tower'`, `transit: 'apron-night'`, `lounges: 'klia-t1-canopy'`, `facilities: 'klia-t1-roof'`,
     `transport: 'klia-ekspres'`, `parking: 'klia-t1-aerial'`.
   - **Kota Kinabalu.** Use `bki-terminal` for facilities and lounges.
   - **Duplicates.** Keep the existing test that a hub's card never repeats that hub's hero.
   - **Test.** Add a unit test that no card photograph appears on more than 40 % of the coming-soon pages, and that
     a shops-and-food card shows food or retail.
3. **Give Borneo the room on a phone** (carried from round 10-3, issue 6; `src/components/airport/network-map.tsx`,
   stacked layout).
   - **Measured, unchanged.** At 390 Borneo is 318 x 209 and the peninsula 288 x 355. STOLport markers are 6.6 px,
     and only 5 codes show, on the directory, the home band and every hub.
   - **Geometry.** Below `sm`, give the peninsula a phone-only, tighter viewBox (about 99.6 to 104.6 E,
     1.2 to 6.8 N) at about 60 % of the column. Give Borneo the full column (about 358 x 250).
   - **Markers and codes.** Draw markers no smaller than 9 px. Run `placeCodes` at that scale, so the domestic
     airports get codes where they fit; the Kelabit cluster can stay hover-only.
   - **Tests.** Pin the phone geometry in `network-map-codes.test.ts`, and steady the flaky line-draw e2e test by
     waiting on `getAnimations()` rather than time.
4. **Promises that fit island and remote airports** (`coming-soon-model.ts` `SECTION_POINTS`, with
   `src/lib/i18n/features/coming-soon.ts`).
   - **The problem.** Labuan (an island) and Mulu (reached mainly by air and river) both promise "Bus, taxi,
     e-hailing, car rental and, where a line serves the airport, rail". STOLports already have their own promises.
   - **The fix.** Reuse `AIRPORT_SETTINGS` (already used to choose photographs). For `island`, make transport point
     01 "Getting across: road links on the island and the ferry connections, once verified". For remote forest or
     river airports such as Mulu, make it "Transfers to the park and the lodges, once verified".
   - **Rules.** Write both languages, state no facts, and keep the four-point structure.
5. **Retire the aviation filler on Pangkor and Labuan** (14 pages per language; Pangkor is on it for all 8 pages).
   - **Pangkor.** Do what Polish 3 left undone. In `src/content/images.ts`, give `penang-bridge` (and the other
     Penang and Langkawi photographs) `region: 'peninsular'`, `at` coordinates and `setting: 'coast'`. Pangkor then
     takes a coast photograph about 125 km away instead of the wing.
   - **Labuan.** Make room under the 14 MiB `public/images` test limit. Re-encode the three heaviest library files
     at quality 78 (list them in `docs/design/photography.md`), then add one licensed Labuan waterfront or ferry
     photograph.
6. **Undim the dimmed codes on the hub map** (`network-map.tsx`, the marker group's `opacity={dim(...) ? dimOpacity :
   1}`).
   - **The problem.** On `/en/parking`, "LGK" and "KCH" sit at 45 % opacity on navy. That is about 2:1, unreadable,
     and against the design system's own rule that text never fades.
   - **The fix.** Apply `dimOpacity` to `.network-shape`, `.network-ring` and the hub rings only, and keep
     `.network-label` at full ink. Alternatively, hide the code of a dimmed gateway and show it on hover, as the
     domestic airports do.
7. **Kapit wharf is at the ceiling on the live pages.**
   - **Measured.** It opens 27 of the 269 rendered coming-soon pages per language (10.0 %): Sibu 6, Mukah 6, Kapit
     8, Belaga 4 and Bintulu 3. Polish 3 reports 27 of 276 (9.8 %).
   - **Test.** Make the test count the rendered coming-soon routes (269), not 276.
   - **Photograph.** Add one central-Sarawak photograph (a Sibu or Rajang river front) through
     `docs/design/photography.md`. Sibu should not open six of its pages on Kapit's wharf.
8. **The lone "Ready now" card** (carried from round 10-3, issue 11, second half; `coming-soon-page.tsx`).
   - **Where.** On airports with only the overview ready (Bario, Pangkor and about 30 others), "Ready now" is one
     full-width white card with a single line. It reads as a leftover.
   - **The fix, without reordering sections.** When `ready.length === 1`, cap the card at `lg:max-w-[44rem]` and set
     the airport's `AirportVignette` (small, at `opacity-40`) beside it. Or fold it into the hero as a second action,
     "Airport overview", and drop the section.
9. **Brighter cards on the flights hub** (`section-hub.tsx` / `CARD_IMAGES`).
   - **The problem.** On a phone, the three photograph cards are KLIA's tower in haze (`klia2-terminal`), the Penang
     bridge in grey and the Langkawi sky bridge in grey. The first thing a phone user sees after the hero is three
     overcast photographs.
   - **The fix.** For the flights hub use `aircraft-malaysia-airlines` (or `apron-night`) for KLIA,
     `langkawi-beach` for Langkawi and `pen-terminal` for Penang. Check the brightness of each card's top third.
10. **Kuantan's beach is cropped out on desktop.**
    - **The problem.** `kuantan-teluk-cempedak` has `focal: { x: 0.35, y: 0.6 }`. At 1440 the hero shows sky and a
      dark headland under the scrim, and the boulders that make the photograph sit in the lower right corner.
    - **The fix.** Set `y` to about 0.78 (the phone band already shows the beach well) and re-run the
      text-over-photo check.
11. **One phone hero order for service pages, or no band.** On `/ms/kul/transport` at 390, a 140 px strip of roof
    sits between the h1 and the fares card. With the answer card overlapping it, it reads as a divider, not a
    photograph. Either hide the band below `md` on service frames (`src/components/facilities/service-frame.tsx`;
    the answer card is the phone's hero), or move it above the h1 as on the coming-soon pages. Measure that the
    fares card still ends within 844 px. Update design-system section 13 to match.
12. **The fare text swaps during the fares card's rise.**
    - **The problem.** The static HTML of `/en/kul/transport` reads "from RM 55 … RM 55 until 31 Dec 2026, RM 65 from
      1 Jan 2027". After hydration the same slot reads "RM 55". In the slowed frames the word "from" disappears while
      the card is still rising.
    - **The fix.** Keep the static-shell rule, and either start the `answer-rise` after hydration (add a
      `data-hydrated` gate on the card) or reserve the "from" width so only the word changes, not the line.
13. **Kuching parking's hero is flat at 1440.** The Assembly building under an overcast sky, behind the left scrim,
    is the greyest of the Sarawak heroes, on a page the client named. The phone band looks fine. For KCH's
    transport and parking, use the waterfront at dusk if the library holds one. Otherwise give `kuching-waterfront`
    a slightly warmer grade with lifted mid-tones, as the library's other photographs had.
14. **The motion is still quiet at normal speed on service pages.** The fares card rises 1.75 rem over 760 ms, and
    option-card photographs fade up. Both are correct and both are easy to miss. If the client asks again for "more
    motion", the next place is the transport sort. Let the cards glide on a sort change (a FLIP on transform, under
    `motion-ok`). Do this even when the order does not change: a 4 px settle confirms the choice.
15. **The home network band is a small map.** At 1440 its panels are 208 and 392 px and its markers 8 px, with the
    5 gateway codes. It works as a teaser. Once issue 1's layout lands on the hubs, give the band's map 60 % of the
    band instead of half, so the home page's only map is not its smallest.

## Measurements behind the claims

| Check | Result |
|---|---|
| Build | `next build` 925 static pages, compiled in 7.6 s, TypeScript 17.7 s, generated in 20.7 s, exit 0 |
| axe (WCAG 2.0, 2.1, 2.2 A and AA), after a scroll pass | **0 violations in 26 scans**: `/en`, `/ms/airports`, `/en/kch/parking`, `/ms/mzv/transport`, `/en/bbn/shop-dine`, `/en/transport`, `/ms/parking`, `/en/kul`, `/en/kul/transport`, `/en/kul/map?from=l5-kerb&to=g-gates-c`, `/en/kul/flights/mh1565-20261205-d`, `/en/pkg/parking`, `/en/flights`, each at 1440 light and 390 dark |
| Sideways scroll, console errors | none on 32 page captures and 26 axe loads |
| Links | 702 of 702 airport and section URLs answer 200 (351 per language, 269 coming-soon pages per language); the 7 hubs and `/ms/parking` 200; `/en/airports/not-published?airport=kch&section=parking` 308 to `/en/kch/parking`; `/en/at-the-airport` 307 to `/en/facilities`; `/en/zzz/parking` 404 with the logo |
| Directory map | 1440 and 1280: panels 366 x 451 and 690 x 454, **38 codes**, boxes 14 to 18 px, STOLport markers 14.2 px; 1024: panels 296 x 365 and 558 x 367, **33 codes** (MKZ, MZV, MUR, ODN, LBP, LSM on hover); 390: panels 288 x 355 and 318 x 209, 5 codes, STOLport markers **6.6 px** |
| Hub map (`/en/parking`, 1440) | 683 x 307 (panels 228 x 281 and 431 x 283), 5 codes, markers 8.8 to 10.6 px; band 1,156 px tall; map pinned at 92 px from the top at 300 and 600 px into the band; dimmed gateways (LGK, KCH) at opacity 0.45, codes included |
| Home band map (1440) | 620 x 282 (panels 208 x 256 and 392 x 258), 5 codes, markers 8.1 to 9.7 px |
| Hub lines | Looked at on the directory (1024, 1280, 1440), the home band and the hub: the arcs to Penang and Langkawi bow over the Strait, clear of Pangkor; the Kota Kinabalu leg passes far north of Kuantan |
| Motion end state | Directory and hub: 0 animations running 4.5 s after the map is in view; home: 14 (the boarding and final-call pulse rings, intended) |
| Reduced motion, 250 ms after load (system setting and the site's own setting) | airports, coming-soon, hub, Mulu (phone): 0 running; KLIA transport: 2 instant transitions under the system setting, 0 under the site setting; home: 0.01 ms transitions and the header backdrop's scroll-linked fade only; the map is identical to the motion end frame |
| Coming-soon heroes (269 per language) | `kapit-wharf` 27 (**10.0 %**), `bario-morning-mist` 24, `mulu-cave` 23, `bario-rice-fields` 20, `danum-valley` 18, `mulu-pinnacles` 18, `redang-beach` 14, `wing-window` 14 (Pangkor 8, Labuan 6), `niah-cave` 14; Kuantan `kuantan-teluk-cempedak` x7, Tioman `tioman-beach` x8, Alor Setar `langkawi-paddy` (`rice-paddy.jpg`) x6 |
| "Where this page is ready" cards (269 pages) | `aircraft-terminal-1` (KLIA jets) **251**, including all 38 shops-and-food pages; `mount-kinabalu` 145; `penang-bridge` 73; `pen-terminal` 72; `klia2-terminal` 2; `george-town-street` 0 |
| Credit | "Labang Longhouse Lodge" in full on the Bario pages and on `/credits` |
| Logo | header 117 x 44 reversed SVG, crisp at 2x over the photograph; footer 149 x 56; phone menu beside Close; favicon 16 and 32 (ICO and SVG), icons 192 and 512, Apple; OG card 1200 x 630; trademark line in the footer and on `/credits`, English and Malay |
| KLIA transport fares card | static HTML "from RM 55 … RM 55 until 31 Dec 2026, RM 65 from 1 Jan 2027"; after hydration "RM 55, Today, until 31 Dec 2026" |
| Phone hero order (390) | coming-soon and hubs: photograph band, then words on midnight; KLIA transport: h1, a 140 px band, then the fares card; KLIA overview: words over the scrimmed photograph |

## Recommendation to the client meeting

Show it. All four requests are met:
- The map is smooth, correct and animated.
- Motion appears where it explains something: the map, the board, the route and the cards.
- The logo is the real one everywhere it appears.
- Every missing link lands on a designed coming-soon page with a real place in it. All 702 URLs answer.

Before the meeting, about half a day:
- Issue 2, KLIA's card by section: an hour with its test.
- Issue 6, undimming the hub codes: minutes.
- Issue 1, rebalancing the hub band: a few hours. This is the band the client sees first on "Transport and parking".

After the meeting, about two days:
- Borneo on a phone (issue 3)
- setting-aware promises (issue 4)
- the Pangkor and Labuan photographs (issue 5)
- the Sibu photograph (issue 7)
- the lone ready card (issue 8)
- the phone hero order on service pages (issue 11)
