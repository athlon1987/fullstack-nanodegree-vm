# Critique: round ten (map, motion, logo, coming-soon and network pages)

Date: 5 December 2026. Reviewer: creative director (Hamad, Dubai and Changi digital), before the client sees the
round. I did not build it.

Build reviewed: the working tree at `df5d18f` (round ten in progress: brand and map, pages, motion), built with
`NEXT_DIST_DIR=.next-crit0 NEXT_PUBLIC_SITE_URL=http://localhost:3484 next build` (925 static pages, exit 0, no
warnings) and served by `next start -p 3484` with `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`. Captured with Playwright
(Chromium) at 1440 x 900 and 390 x 844, light and dark, English and Malay; motion judged from frame sequences slowed
to a fifth of real time with the DevTools animation clock (`Animation.setPlaybackRate`), plus the reduced-motion
setting. 24 images looked at, including the references `hamad-home-desktop`, `dubai-home-desktop-first-view` and
`changi-home-desktop`.

Pages: home (both languages, both themes, both widths, phone menu open), header and footer at 2x, favicon set and OG
image, `/en/airports` with the map (context, close-up, frames, reduced motion, phone), coming-soon pages
`/en/kch/parking`, `/ms/mzv/transport`, `/en/bbn/shop-dine` and `/ms/bbn/shop-dine` (Bario is a STOLport),
`/en/tgg/facilities`, network pages `/en/transport`, `/ms/flights`, `/en/parking`, `/en/shop-dine`,
`/en/facilities`, the KCH overview's "Explore Kuching" cards, KLIA overview and transport, the terminal map with a
route (`?from=l5-kerb&to=g-gates-c`), the KLIA board and a flight page (`/en/kul/flights/d7372-20261205-d`).

## Verdict

**Overall 6.5 / 10.** The round does what the client literally asked: the real logo is everywhere and well handled,
no link leads to a 404 (every one of the URLs I tried answers 200; the old notice URL 308s to the real address), the
coastline is now a proper Natural Earth drawing, and a disciplined, accessible motion system runs on every page. But
three of the four requests will be judged on how they look, not on whether they exist, and there the work stops short:

1. **The map is smooth but small.** At 1440 it is a 574 x 431 px card beside a filter form halfway down the
   directory, with airport codes about 8 px high. The home page, where the client will look first, has no map at all.
2. **"A visually stunning image" became one image.** 221 of the 269 coming-soon pages per language open on the same
   aircraft-wing photograph; on a phone the coming-soon and network heroes sit under a scrim so heavy they read as
   grey or navy murk.
3. **Motion is correct but quiet.** The best sequence (the map drawing itself west to east) is below the fold of a
   secondary page; the hero "settle" is 6 % over 2.4 s and nobody will see it. A client who called the site boring
   may not notice that anything changed.

Hygiene is excellent and is not where the risk lies: axe found **0 violations in 32 scans** (8 pages x 2 widths x 2
themes, after a scroll pass so reveals had played), no page scrolls sideways at 390, no console errors, the
reduced-motion state is the final state at once (no running animations), and the hub picker continues straight to
the section (`/en/transport` -> Kuching -> `/en/kch/transport`).

## Scores

| Area | Score | One line |
|---|---|---|
| Map | 6.5 | Coastlines, islands and the night-chart styling are now first class; the presentation (a side widget with 8 px codes, absent from home) is not. |
| Motion | 7.0 | A real system with the right rules (transform and clip only, text never fades, reduced motion honoured, no JS). Too subtle where it is visible, and the flagship is buried. |
| Logo | 8.0 | A faithful trace, a sensible reversed version (orange tower kept, blue and black to white), credited in two languages. Weak favicon, OG collision, duplicated in the phone menu. |
| Coming soon | 6.0 | Honest, well structured and handsome where the airport has its own photograph (Kuching). Repetitive everywhere else, murky on phones, and the body below the hero is documentation. |
| Network (hub) pages | 6.0 | The right idea: choose an airport and go straight there. Undone by a wall of 36 identical "Coming soon" tiles and two weak heroes (a grimy train, a grey bridge in mist). |
| Consistency | 7.0 | One shell, one hero component, one token set, Malay sets well in both themes. Small typographic slips (dangling separators, a degree-sign-like marker) cheapen it. |
| **Overall** | **6.5** | |

## What works

- **The logo in the header, footer and menu.** At 44 px (header), 36 px (phone) and 56 px (footer) the reversed logo
  is crisp at 2x, the orange tower carries the brand on midnight, and the white wordmark reads. Clear space is
  respected. The trademark line in the footer and on `/credits` is exactly the right tone.
- **The coastline.** Peninsular Malaysia and Borneo now look like themselves, Langkawi, Penang, Pangkor, Redang,
  Tioman and Labuan are real land under their markers, and the faint neighbouring land gives place without noise. On a
  phone, where the peninsula panel fills the width, it is genuinely beautiful.
- **The map sequence.** Labels first, then the KUL hub, then international, domestic and STOLport markers sweeping
  west to east, then the hub lines drawing out of KUL and re-entering the Borneo panel after a beat: 2.3 s, calm, and
  it explains the network. The reduced-motion frame is identical to the last frame.
- **The Kuching coming-soon page at 1440.** The Sarawak State Legislative Assembly under a left scrim, a gold "Coming
  soon" pill, "Parking at Kuching", one honest sentence and two actions. This is the standard every coming-soon page
  should meet.
- **Honesty survives the brief.** "Illustrative photograph: ..." captions, "Why it is not here yet", "Where to check
  today" (the group line and the group site, labelled as not this airport's page), and `noindex` on the promises.
- **Explore cards on a thin airport** (KCH overview): photo for the ready section, a large line illustration on navy
  with a gold "Coming soon" pill for the rest. Clear and not sad.
- **Route drawing on the terminal map** (kerb to C gates in 1.1 s) and the split-flap arrival of board rows: motion
  that carries meaning.

## Blockers

1. **One photograph on 221 of 269 coming-soon pages (82 %, per language).** Every airport without its own
   photographs uses `wing-window` for seven of its eight sections (`NETWORK_IMAGES` in
   `src/components/coming-soon/coming-soon-model.ts`); shops and food alternates nasi lemak (17) and satay (18).
   Click Mulu transport, Kuala Terengganu facilities, Subang parking and Labuan lounges and you see the same wing four
   times. That reads as template filler, the opposite of what the client asked for.
2. **The client's map is a postage stamp on desktop.** On `/en/airports` at 1440 the figure is 574 x 431 px; the
   peninsula panel is about 168 px wide; the airport codes measure 10 px boxes (about 8 px type) and 8 px boxes at
   1024 (about 6.5 px). It is smaller on a 1440 screen than on a phone. The home page has no map: its "One network,
   39 airports" band is text, three numbers and a button, with the right half empty.
3. **Phone heroes are murky on the coming-soon and network pages.** At 390 the Kuching parking hero is a grey
   silhouette, Kuala Terengganu's wing is a dark blue blur, Bario's satay is brown shadow and the Malay flights hub
   opens on about 300 px of near-black. The KLIA overview on the same phone (an unscrimmed photo band, words on navy
   below) shows how it should look.

## Issues, most valuable first

1. **Give every coming-soon page a photograph worth the word "stunning".** In `coming-soon-model.ts`, replace the
   single `wing-window` fallback with a per-region, per-section pool and rotate by airport index so neighbours differ.
   Use what the library already allows (`mount-kinabalu` for Sabah airports, `kuching-waterfront` for Sarawak,
   `penang-bridge` and `langkawi-*` only for their own airports) under a "regional, illustrative" caption, and add
   12 to 16 licensed Commons photographs by region through `docs/design/photography.md` (Mulu's caves for MZV, the
   Kelabit highlands for Bario, Bako or Sarawak longhouses, Terengganu's coast, Kelantan, Melaka, Ipoh's limestone,
   Tioman, Redang, Kudat, Semporna). Target: no photograph on more than 10 % of these pages.
2. **Make the map a hero, not a widget.** In `src/components/airport/airport-directory.tsx`, take the `<figure>` out
   of the `lg:grid-cols-[1fr_1.1fr]` row and give it the full container width (about 1144 px) directly under the
   page heading or the international mosaic, with the filters below. In `src/components/airport/network-map.tsx`,
   keep labels at a fixed on-screen size (at least 12 px) instead of scaling with the drawing: set the label font
   size from the rendered scale (a `--map-scale` custom property from the container width, `font-size:
   calc(12px / var(--map-scale))`), or draw the codes in an HTML overlay positioned from `labelPlacement`.
3. **Put the map on the home page.** In `src/components/home/home-sections.tsx`, the network band (the
   `reveal-scope surface-midnight` block) has an empty right half at `lg`: place `NetworkMap` there with the
   server-drawn backdrops (`NetworkMapBackdrop`, as the directory does), the gold lines and the existing reveal. This
   answers requests 1 and 2 on the page the client opens first. Until then, correct
   `docs/qa/fixes/round10-motion.md`: it lists "Home: network band (map of Malaysia)" as animated, and the home has
   no map (`NetworkMap` is used only in the directory).
4. **Phone heroes: photo band first, words on midnight.** In `coming-soon-page.tsx` and `section-hub.tsx` (both via
   `HeroMedia`), use the KLIA overview's phone pattern below `md`: a 220 to 260 px photo band with no scrim, then the
   pill, kicker, `h1` and actions on the midnight surface. Set a phone `object-position` per image so the subject (the
   Assembly roof, the train's nose, the satay) is in the band.
5. **Replace the network pages' "coming soon" wall.** In `section-hub.tsx`, 36 tiles each repeating "Coming soon"
   under a heading that already says so read as a construction notice. Show the network map with the ready airports
   lit in gold and the rest as quiet rings (reuse `highlight`), and list the coming-soon airports as compact chips by
   region without the repeated label, or behind a disclosure ("36 more airports, coming soon"). Choose stronger
   heroes: the transport hub's train (`klia-ekspres`) is a dark commuter set in a depot, and the parking hub's
   `penang-bridge` is a grey bridge in mist; `klia-t1-canopy` or `klia-t1-aerial` crops would carry more light.
6. **Make the body of a coming-soon page show, not tell.** Below the hero, `coming-soon-page.tsx` is four small white
   cards, a paragraph and link lists: a help centre, not a launch page. Lead "What this page will show" with a
   ghosted preview of the same section where it is ready (a miniature of the nearest ready page, for example KLIA's
   parking calculator, labelled "How this looks at KLIA"), or set the four promises as a large numbered list on
   midnight with the section's line illustration from the Explore cards. Fold "Why it is not here yet" into one line
   under the hero.
7. **Make the motion visible where it counts.** Keep the rules; move the effort: the home map (item 3), the hubs' map
   lighting the ready airports (item 5), and the coming-soon "Where this page is ready" cards drawing a gold line from
   this airport to the ready one on a mini map. Consider `--motion-hero-zoom` 1.06 to 1.1 over 1.8 s on the
   photograph only (transform, not the LCP's paint), so the arrival is perceptible.
8. **STOLport promises.** At Bario the shops and food page promises "Before and after security" and then a separate
   note says there may be no food at all. In `coming-soon-model.ts` (`SECTION_POINTS`), give STOLports their own
   two or three promises per section and drop the lone STOLport card that sits half-width on its own row.
9. **Single cards on thin pages.** "Ready now for Bario" and "Where this page is ready" each show one card at a
   quarter of the width, leaving 75 % of the row empty in both themes. In `coming-soon-page.tsx`, render one item as
   a wide horizontal card (photo left, text right) or merge the two sections when each has one item.
10. **Favicon.** At 16 and 32 px the symbol fills about two thirds of a white tile and reads as an orange smudge in a
    tab strip. In `src/components/platform/assets/render-brand-assets.mjs`, draw the symbol at 88 % or more of the
    tile for `favicon.ico` and `icon.svg`, or use the tower alone at 16 px; keep the padded tile for the app icons.
11. **OG image composition.** The KUL hub and both arcs start behind the comma of "journey," and the peninsula is
    lost under the left scrim, so the lines appear to come out of the headline. In `render-brand-assets.mjs`, move
    the map to the right half (peninsula from x 560), scale it about 0.85, and keep the text column within 520 px.
12. **Section navigation marker.** The hollow dot after coming-soon tabs ("Transport °", "Parking °") reads as a
    degree sign or a typo. In `src/components/airport/section-nav.tsx` (and the phone "Sections" list in
    `airport-bar.tsx`), use a small "Soon" tag in the caption style, or dim the label and keep only the dashed outline.
13. **Dangling separators.** On phones the kicker breaks as "INTERNATIONAL AIRPORT ·" / "KUCHING, SARAWAK"
    (`coming-soon-page.tsx:156`), and in Malay the hub cards break as "LAPANGAN TERBANG ANTARABANGSA" / "· KUL"
    (`section-hub.tsx:182`). Wrap each side in its own `whitespace-nowrap` span and put the dot inside the second, or
    drop the dot below `sm` and stack the two lines.
14. **Phone menu.** The logo sits on its own 80 px row under the "Menu" title, pushing every item down and repeating
    the header's brand. In `src/components/shell/panels.tsx`, put the logo in the panel's top row in place of the
    visible "Menu" word (keep the dialog's accessible name) or drop it.
15. **A text swap in the home's first screen (pre-existing).** The static HTML carries the KLIA Aerotrain notice for
    28 November to 1 December; after hydration it is replaced by the Kota Kinabalu notice, visibly, within the first
    second. Filter expired notices at build time as well as on the client, or reserve the slot without a notice until
    the client has chosen.

## Measurements behind the claims

| Check | Result |
|---|---|
| Coming-soon heroes, English, all 269 pages | `wing-window` 221, satay 18, nasi lemak 17, own terminal 5, Kuching waterfront 3, Langkawi places 4, George Town street 1 |
| Map figure at 1440 (`/en/airports`) | 574 x 431 px, top at y 1,044 (below the international mosaic, beside the filters) |
| Map code labels on screen | 10 px box at 1440 (about 8 px type), 8 px box at 1024, 17 px box at 390: larger on a phone than on desktop |
| Map sequence | hub at 250 ms, international 400 ms, domestic and STOLports 550 to 1,000 ms, lines 1,000 to 1,700 ms, Borneo legs after; reduced motion: final state, no running animations |
| axe (WCAG 2.0, 2.1, 2.2 A and AA) | 0 violations on `/en/kch/parking`, `/ms/mzv/transport`, `/en/bbn/shop-dine`, `/en/transport`, `/ms/flights`, `/en/airports`, `/en`, `/en/kch`, at 1440 and 390, light and dark |
| Sideways scroll at 390 | none on any page captured |
| Page length | coming-soon 3,192 to 3,329 px (1440), 5,278 to 5,733 px (390); Malay flights hub 7,463 px at 390 |
| Header logo | 117 x 44 px (desktop), footer 149 x 56 px, both the reversed SVG |
| Links | `/en/airports/not-published?airport=kch&section=parking` 308 to `/en/kch/parking`; header items on `/en/kch/parking` point to `/en/kch/...` after hydration; `/en/zzz/parking` 404 |

## Recommendation to the client meeting

Show the logo and the coming-soon idea now: they are what was asked. Do not lead with the map or the motion until
items 1 to 4 land; together they are about two days of work and turn the round from "done" into "felt": a full-width
map on home and the directory that draws itself, and a different, real place behind every "Coming soon".
