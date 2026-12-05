# Critique: round ten, after Polish 0 (map, motion, logo, coming-soon and network pages)

Date: 5 December 2026. Reviewer: creative director (Hamad, Dubai and Changi digital), second look before the
client sees the round. I did not build it.

Build reviewed: the working tree at `676d566` plus the uncommitted `hero-media.tsx` scrim guard, built with
`NEXT_DIST_DIR=.next-crit1 NEXT_PUBLIC_SITE_URL=http://localhost:3485 next build` (925 static pages, exit 0) and
served by `next start -p 3485` with `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`. Captured with Playwright (Chromium)
at 1440 x 900 and 390 x 844, light and dark, English and Malay. Motion judged from frame sequences slowed to a fifth
of real time (`Animation.setPlaybackRate`), from the settled state 5 to 8 s after each map scrolled into view, and
under the reduced-motion setting. 26 images looked at (contact sheets), including `hamad-home-desktop`,
`changi-home-desktop` and `dubai-home-desktop-first-view` for calibration.

Pages: home (both languages, themes and widths, phone menu open), header at 2x, footer at 2x, favicon set and OG
image, `/en/airports` (map at 1440 light and dark, 390 light Malay and dark English, motion and reduced motion),
coming-soon pages `/en/kch/parking`, `/ms/mzv/transport`, `/en/bbn/shop-dine`, `/ms/bbn/shop-dine` (Bario is a
STOLport), `/en/tgg/facilities`, network pages `/en/transport`, `/ms/transport`, `/en/parking`, `/ms/flights`,
`/en/shop-dine`, `/en/facilities`, the home network band, KLIA overview and transport, the terminal map with a
route (`?from=l5-kerb&to=g-gates-c`), the KLIA board and a flight page.

## Verdict

**Overall 7.0 / 10** (round ten first look: 6.5). Polish 0 did most of what was asked, and well. The coming-soon
pages now open on a real place with a clean photograph on phones and a confident midnight band of promises; the
network pages lost their wall of "Coming soon" tiles; the logo work is finished down to the favicon and the OG card;
the map is full width on the directory and on the home page.

But the map, the client's first request, is **broken in the state almost every visitor will see**. With motion
allowed (the default), two CSS interactions spoil the final picture:

1. **All 17 STOLports are drawn in the wrong place**, on every network map (home, directory, all seven network
   pages, both languages, both widths). Bario, Ba'kelalan, Long Seridan and the rest of the Kelabit highlands leave
   the interior of Sarawak; diamonds appear in the Sulu Sea north-east of Sabah, and several fall off the panel.
2. **Every hub line stops short wherever the drawing is enlarged.** On `/en/airports` at 1440 the KUL-Langkawi line
   ends at Penang and the line to Kota Kinabalu ends in the middle of Sabah. On a phone the peninsula lines stop
   about a tenth short.

Under reduced motion both are correct, which is why the tests and the earlier reviews passed it. A Malaysian client
will see dots in the sea within seconds. Both are small fixes (one shape, one stroke rule) and should land before
anything else; with them, this round is an 8.

Hygiene remains excellent: axe **0 violations in 32 scans** (8 pages x 2 widths x 2 themes, after a scroll pass),
no sideways scroll at 390, no console or server errors, every coming-soon URL answers 200 and the old notice URL 308s
to the real one.

## Scores

| Area | Score | One line |
|---|---|---|
| Map | 5.5 | Beautiful coastline, now full width on home and the directory, readable 14 px codes; but with motion on, 17 of 39 airports are misplaced and the lines stop short. Would be 8 when fixed. |
| Motion | 6.0 | A disciplined system, more visible now (hero settles from 110 %, the map is the centrepiece), but its flagship sequence ends on a wrong picture, and pages like KLIA transport still have no perceptible motion. |
| Logo | 8.5 | Done everywhere and done properly: header, footer, phone menu (now in the top row), 404, offline, design system, credits, favicon at 94 % of the tile, OG card recomposed, trademark line in both languages. |
| Coming soon | 7.5 | Real places, a clean phone band, a strong midnight promise band, STOLport-specific promises, wide single cards. The photo assignment is varied but not yet coherent per airport. |
| Network (hub) pages | 7.0 | Map band and region chips replace the tile wall; flights and parking heroes are much brighter. Transport hero still a grimy train; the hub map is small and the dimmed airports vanish. |
| Consistency | 7.5 | One shell, one hero, one token set, both languages and themes hold. A flood of "SOON" tags in the section bar and two first-paint swaps (home notice, header airport chip) cheapen it. |
| **Overall** | **7.0** | |

## What works

- **The logo, end to end.** Crisp reversed logo at 44 px in the header (117 x 44), 56 px in the footer, beside Close
  in the phone menu (the repeated logo row is gone), on the 404 and offline pages; the full-colour version on the
  design-system and credits pages; the trademark line naming Malaysia Airports Holdings Berhad in the footer and on
  `/credits`. The favicon now reads in a tab, and the OG card no longer runs lines out of the headline.
- **Phone heroes.** A clear 240 px photograph, then the pill, kicker, title and actions on midnight: Kuching's
  Assembly building, Redang's beach for Kuala Terengganu, the Niah cave mouth for Mulu, the Batik Air 737 for the
  Malay flights hub. This is the KLIA overview's pattern and it is right. Contrast is no longer a question.
- **Photographs are no longer one photograph.** Across the 269 English coming-soon pages, the most-used photograph
  opens 19 (7.1 %); 14 new licensed regional photographs, each honestly captioned "Illustrative photograph of the
  region, not of the airport".
- **"What this page will show".** Numbered promises on midnight with a gold rule; STOLports get two promises that
  fit them ("Food and drink: whether anything is on sale at the airport or close by, once it is verified"; "What to
  bring") and an "A STOLport" tag. The lone dashed card is gone; single items are now wide cards.
- **Network pages.** Choose an airport and go straight to its section; ready airports as photo cards; the rest as
  compact code-and-name chips by region with "coming soon" said once; the network map beside them.
- **The coastline itself.** Peninsular Malaysia and Borneo look like themselves, island airports stand on islands,
  neighbouring land is faint. Under reduced motion, the full-width directory map is the best map this project has
  had.
- **Meaningful motion where it existed already**: the walked route draws from the kerb to immigration on the
  terminal map; board rows flip in like a split-flap board; section headings rise and their gold rule draws.

## Blockers

1. **With motion allowed, all 17 STOLport markers are misplaced on every network map.** `globals.css` (about line
   1783) gives `.reveal-scope .network-marker > :not(text)` `transform-box: fill-box; transform-origin: center` for
   the pop. The STOLport diamond is a `<rect>` with the presentation attribute `transform="rotate(45 cx cy)"`
   (`network-map.tsx:307`). The CSS origin applies to that attribute too, so each diamond is rotated about
   (2cx, 2cy) instead of its own centre, and stays there after the animation. Measured on `/en/airports` at 1440:
   STOLport centres range over x 436 to 1,509 and y -137 to 461 (several off the panel) with motion, against x 260
   to 1,186 and y 206 to 529 under reduced motion; on the home band and the phone maps the Sarawak highland STOLports are missing from the
   interior and diamonds sit in the sea off Sabah.
2. **With motion allowed, every hub line stops short when the drawing is enlarged.** The routes combine
   `vectorEffect="non-scaling-stroke"` (`network-map.tsx:275`), `pathLength={1}` and a permanent
   `stroke-dasharray: 1 2` (`globals.css:1798`, `.reveal-scope .network-route`). With a non-scaling stroke the dash is
   laid out in screen pixels, so it covers 1/scale of the path. On `/en/airports` at 1440 (scale 1.42) each line
   shows about 70 %: KUL-Langkawi ends at Penang, both Borneo out-legs end about 45 px before the panel edge, the
   KUL-Kota Kinabalu leg ends about 140 px short of BKI. On a 390 phone the peninsula (scale 1.12) loses about 11 %.
   The home and hub maps (scale 0.73 to 0.81) are unaffected, which is how it was missed.

## Issues, most valuable first

1. **Fix the STOLport diamonds** (blocker 1). In `src/components/airport/network-map.tsx`, draw the diamond as a path
   with no `transform` attribute: `d={`M${cx} ${cy - s}L${cx + s} ${cy}L${cx} ${cy + s}L${cx - s} ${cy}Z`}` with
   `s = r * 1.06` (the current rect's half-diagonal). Then add an e2e test with motion allowed, at 1440 and 390, on
   `/en/airports` and `/en`: 3 s after the map is in view, every `.network-marker` centre is within 1 px of its
   centre under `reducedMotion: 'reduce'`.
2. **Fix the truncated lines** (blocker 2). Remove `vectorEffect="non-scaling-stroke"` from the `.network-route`
   paths and set their width in drawing units from the same container-query scale the labels already use
   (`.network-label` and `--nm-units` in `globals.css`), so `pathLength`, the dash and the drawing agree at every
   size. Test: at 1440 and 390 with motion allowed, after the sequence, a gold pixel lies within 6 px of each
   international marker's halo. Re-run the frame sequence on the directory at 1440 to see the lines land.
3. **Make each airport's coming-soon pages one place, not a regional carousel.** In
   `src/components/coming-soon/coming-soon-model.ts` (`NETWORK_CHOICE`), rank regional photographs by distance from
   the airport (give the 14 regional images coordinates in `src/content/images.ts`), use at most the two nearest
   within about 250 km, alternate them across the airport's sections, and fall back to an aviation photograph
   captioned as illustrative when nothing is near. Today 30 of the 38 airports show one photograph on two or three of
   their own tabs. Kuala Terengganu's map and lounges both open on the Melaka River (the far coast; Kota Bharu too), its facilities and transit both on Redang; Bario's facilities and transit both on Kapit
   wharf; Kudat's map and parking both on Danum Valley; Labuan, an island, on Danum's rainforest; Mulu's transport on
   the Niah Caves. Food: Bario's shops and food opens on satay while its own rice fields (Bario rice is the famous
   local product) sit on the map page; give shop-dine at STOLports and rural airports the local produce or place,
   never a Kuala Lumpur restaurant plate.
4. **Transport hub hero.** `/en/transport` still opens on the KLIA Ekspres as a dark, grimy commuter set in a depot,
   under a left scrim; next to Hamad's and Changi's lit interiors it reads as maintenance, not travel. In
   `src/components/coming-soon/section-hub.tsx` (`HUBS.transport.image`) use `klia-t1-canopy`, or add one licensed
   daylight photograph of the train on its elevated track or at the KLIA platform through `docs/design/photography.md`.
5. **Give the hub map its moment and tie it to the chips.** In `section-hub.tsx` the map is a 559 x 326 px figure
   (panels 187 and 352 px wide at 1440) and the coming-soon airports are dimmed to 22 %, so the map reads as three
   dots on dark land. Put the map across the full band above the chips (as on `/airports`), dim to about 45 %, give
   each marker a `data-slug`, and light a marker when its chip is hovered or focused (`section:has(a[data-slug='kud']
   :is(:hover, :focus-visible)) .network-marker[data-slug='kud']`, no script). Split the band heading: "36 airports
   are coming soon" as the heading and "Each link shows what its pages will hold" as the lead (the Malay heading
   runs to four display lines on a phone).
6. **Name every airport on the map.** Only the 5 international codes are labelled; 34 dots are anonymous and not
   interactive. In `network-map.tsx` give every marker a `<title>` (name and kind) and, on `/airports`, make each a
   link to its airport with its code label shown on `:hover` and `:focus-visible` (server-rendered, no new script).
   That is the difference between a picture of a network and a map you use.
7. **The "SOON" flood in the section bar.** At Bario seven of eight tabs carry a "SOON" tag, at Kuching six; in Malay
   "SEGERA" six times. In `src/components/airport/section-nav.tsx`, put ready sections first, then a hairline divider
   and the coming-soon sections in a dimmer weight with one "Coming soon" caption before them; keep the dashed
   outline and the read-out ", Coming soon" per link.
8. **The home's first screen still swaps a notice** (pre-existing; frame 0 of the load sequence shows the KLIA
   Terminal 1 Aerotrain notice for 28 November to 1 December, replaced by the Kota Kinabalu notice a moment later).
   A build-time constant (for example `BUILD_DATE` in `next.config.ts` `env`) lets the server drop notices that
   ended before the build without a clock in render; keep the client filter for notices that end later.
9. **Header chip and section tabs change after hydration on airport pages.** On `/en/kch/parking` the first paint
   shows "Choose airport" in the header and a different tab layout; within the first second they become "KCH
   Kuching" and a scrolling tab row. Render the chip's airport from the `[airport]` param on the server
   (`src/app/[lang]/[airport]/layout.tsx` passing it into the header's switcher slot) so the first paint is final.
10. **Motion that explains change.** The client asked for motion "where it makes sense": the clearest places are
    state changes, which today snap. Wrap the board's filter changes, the transport sort ("Lowest price" to "Shortest
    time") and the terminal-map level tabs in `document.startViewTransition(...)` with a `view-transition-name` per
    row or card; `globals.css` already zeroes view transitions under reduced motion. A few hundred bytes of script;
    scrolled or sorted, KLIA transport currently shows no perceptible motion at all.
11. **The promise band's icon is clip-art at poster size.** The 176 px outline icon at 30 % gold (a "P" in a rounded
    square for parking, a fork and knife for food) looks like a UI glyph blown up. In `coming-soon-page.tsx` use the
    Explore cards' line illustrations, or build the deferred "How this looks at KLIA" preview as one static image of
    each ready section (seven images, not a second render).
12. **Grey photographs on the hubs' ready cards.** The KLIA aerial, the Penang skyline and the Kota Kinabalu runway
    sit under a full-height bottom scrim and read as haze. In `section-hub.tsx`, keep the scrim behind the text block
    only (`--scrim-behind-fade: 2rem`) and choose brighter frames from `HERO_FRAMING` (Kuching waterfront at dusk,
    Lebuh Penang, Langkawi Sky Bridge).
13. **The map sequence opens with labels and no dots.** For about 300 ms "LGK", "PEN", "KUL", "BKI" and "KCH" float
    over empty land before their markers pop. In `globals.css`, start the hub at 0 ms and pop each international
    marker together with its label; if labels must not fade, reveal them with a clip-path wipe timed to the marker.
14. **OG image: Borneo runs off the right edge.** Sabah's east coast is cut by the frame. In
    `src/components/platform/assets/render-brand-assets.mjs`, scale the map to about 0.9 and keep a 40 px right
    margin.
15. **Footer e-mail breaks mid-domain** ("info@malaysiaairports." / "com.my") at 1440. Add `<wbr />` after "@" or
    widen the contacts column in the site footer.

## Measurements behind the claims

| Check | Result |
|---|---|
| STOLport markers, `/en/airports` at 1440, 8 s after in view | motion: x 436 to 1,509, y -137 to 461 (several off the panel); reduced motion: x 260 to 1,186, y 206 to 529 |
| STOLport computed style (motion) | `transform-origin: 2.1px 2.1px; transform-box: fill-box; transform: matrix(0.707, 0.707, -0.707, 0.707, 124.3, ...)`, animation finished |
| Route lines at 5 s (motion) | `stroke-dashoffset: 0`, `stroke-dasharray: 1px, 2px`, `vector-effect: non-scaling-stroke`; visible length about 1/scale |
| Drawing scale by placement | directory 1440: 1.42 (peninsula 366 px / 257.6 units); 390 phone peninsula 1.12; home band 1440: 0.81; hub band 1440: 0.73 |
| Map code labels | 18 px box (about 14 px type) at 1440 and 1024: fixed since round ten's first look (10 px and 8 px) |
| Coming-soon heroes, English (269 pages) | most-used photo 19 pages (7.1 %): niah-cave, mulu-pinnacles, mulu-cave, kapit-wharf, bario-morning-mist 19 each; bario-rice-fields and satay 18; nasi-lemak 17; airports' own photos 13 |
| Same photo twice within one airport | 30 of the 38 airports with coming-soon pages; for example TGG and KBR (Melaka River x2, Redang x2), TOD (Cameron Highlands, Melaka River and Redang x2 each), BBN (Kapit wharf x2), KUD (Danum Valley, Tip of Borneo and Sandakan x2 each), MUR (Niah Caves x2) |
| axe (WCAG 2.0, 2.1, 2.2 A and AA) | 0 violations: `/en/kch/parking`, `/ms/mzv/transport`, `/en/bbn/shop-dine`, `/en/transport`, `/ms/parking`, `/en/airports`, `/en`, `/ms/kul/transport` at 1440 and 390, light and dark |
| Sideways scroll, console errors | none on any captured page; server log clean |
| Links | `/en/kch/parking`, `/en/lgk/transport`, `/ms/mzv/transport` 200; `/en/airports/not-published?airport=kch&section=parking` 308; `/en/zzz/parking` 404 |
| Logo | header 117 x 44 px, footer 149 x 56 px (reversed SVG); full-colour on `/en/design-system` and `/en/credits`; reversed on 404 and offline |
| Hero settle | 110 % to 100 % over 1.8 s on the photograph only (first and last frames differ across the photograph, the words do not move); text never fades |
| Reduced motion | final state at once, no running animations; map correct |

## Recommendation to the client meeting

Do not show any map until blockers 1 and 2 are fixed and checked with motion on: it is the first thing the client
asked for, and today it puts Bario in the sea. That is an afternoon's work including the two tests. Then show the
logo, the coming-soon pages on a phone and the network pages, which are ready. Items 3 to 6 (one place per airport,
a better transport hero, a living hub map and named markers) are what turn "fixed" into "felt", and are about two
days together.
