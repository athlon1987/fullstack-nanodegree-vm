# Round 10: a motion system (client request 2)

> "The pages look a bit boring, add motion where it makes sense."

The site now moves the way a calm, premium product does: the hero photograph settles as the page
opens, sections rise into place as they scroll into view, flight rows arrive like a split-flap
board, routes draw themselves, the network map lights up west to east, the concierge's question and
answer arrive with intent, and disclosures, the menu and focus rings move smoothly. All of it is CSS.
No JavaScript library, no script to start a reveal, nothing hidden until a script runs, and none of
it under reduced motion (the system setting or the site's own Display settings).

## 1. The rules

1. **Compositor properties only**: `transform` (and `translate`, `scale`), `opacity`, `clip-path`,
   `stroke-dashoffset`. Nothing animates layout, so nothing can shift the page.
2. **Text never changes opacity.** Words move or are uncovered (`clip-path`) at full colour. axe
   treats `opacity: 0` as hidden and multiplies partial opacity into its contrast sums; more
   importantly, a reader never sees grey half-text over a photograph. Only photographs, rings, dots
   and map marks fade.
3. **Nothing is hidden before it plays.** A reveal that has not started holds its block 1.75 rem
   below its place, fully visible. A browser without scroll-driven animations (Firefox today),
   reduced motion and print get the final state.
4. **The first screen is not animated in.** The `h1`, the LCP photograph and the first screen's
   words are static HTML (the static-shell rules hold). The hero photograph is painted from its first
   frame and only settles in scale (transform, which neither delays the LCP nor counts as a shift).
   The airports directory's mosaic, the first thing on that page, does not reveal (section 3).
5. **Plays once, at its own pace.** Scroll only starts a reveal; it then runs on time, so a fast
   scroll never leaves half-revealed cards and a stopped scroll never freezes one.
6. **Short.** 140 ms for focus, 240 ms for a bubble or a disclosure, 420 ms for a row or a panel,
   760 ms for a reveal, 1.1 s for a route, 2.4 s for the hero's settle (barely visible: 6 %). Nothing
   loops except the live ring on boarding and final-call statuses, the concierge's three thinking
   dots and the existing coming-soon dot.
7. **Reduced motion everywhere.** Every rule sits inside
   `@media (prefers-reduced-motion: no-preference) { :root:not([data-motion='reduce'], [data-motion='reduced']) … }`
   (or the `motion-ok:` variant), and both reduced-motion blocks also zero the new duration tokens.

## 2. Tokens (`src/app/globals.css`, `@theme`, next to the existing ones)

| Token | Value | Use |
| --- | --- | --- |
| `--duration-reveal` | 760 ms | A section rising into view |
| `--duration-draw` | 1100 ms | A route drawing itself |
| `--duration-hero` | 2400 ms | The hero photograph settling |
| `--ease-settle` | `cubic-bezier(0.16, 1, 0.3, 1)` | Long, soft landings (reveals, hero, rows) |
| `--ease-overshoot` | `cubic-bezier(0.34, 1.45, 0.64, 1)` | Map markers only, never text or panels |
| `--motion-rise` | 1.75 rem | How far a section rises |
| `--motion-nudge` | 0.5 rem | How far a bubble travels |
| `--motion-hero-zoom` | 1.06 | The hero's starting scale |
| `--motion-photo-zoom` | 1.1 | A card photograph's starting scale as it fades up |
| `--motion-stagger` | 70 ms | Gap between siblings (the sixth and later share the last step) |
| `--animate-live-ring` | `live-ring 2s ease-out infinite` | The ring round a live status icon |
| `--animate-typing-dot` | `typing-dot 1.2s ease-in-out infinite` | The concierge's thinking dots |

The existing `--duration-instant` to `--duration-slower`, `--ease-out` and `--ease-in-out` are reused
for everything else. Both reduced-motion blocks zero the three new durations.

## 3. Where it is used, and why

### The scroll trigger (no script)

`.reveal-group` (its children rise in turn) and `.reveal-scope` (named descendants animate, the block
itself does not move) carry `animation: reveal-trigger` on a view timeline
(`view(block 0px var(--spacing-sticky-bottom))`, so the phone's bottom bar counts as off screen) with
`animation-range: entry 0% entry 6rem`. The keyframes flip the inherited custom property
`--reveal-play` from `paused` to `running` once 3 rem of the block is in view. Descendants run
ordinary time-based animations, paused by a style query while the trigger says paused:

```css
@container style(--reveal-play: paused) {
  :root:not(…) :is(.reveal-group > *, .reveal-photo, .reveal-rule, .arrive-flip, .network-route, .network-marker > *) {
    animation-play-state: paused !important;
  }
}
```

Two things learned on the way: `animation-play-state: var(--reveal-play)` does not work (a custom
property set by an animation is "animation-tainted" and invalid in `animation-*` properties), and a
view timeline belongs to the nearest scroll container, so an `overflow: hidden` ancestor (which is a
scroll container) silently disconnects the trigger. Three blocks were moved to `overflow-clip`, which
clips the same way and is not a scroll container: the home network band, the home concierge section
and the airports directory's map figure. A probe (`document.getAnimations()` timelines) over 23
pages at 390 and 1440 finds no other reveal whose timeline is not the page; the one left is a
specimen inside a `figure` on the design-system page, which simply plays as the page opens.

### By page and component

| Where | Class | What moves, and why it helps |
| --- | --- | --- |
| Hero photographs: home, airport overview, coming-soon and network pages (`HeroMedia`), section bands (`PlaceBand`) | `hero-settle` | The photograph eases from 106 % to 100 % over 2.4 s. A sense of arrival without touching the words or the LCP |
| Home hero and page-hero eyebrow hairline | `draw-in` | The gold rule draws from the start edge (760 ms, after 240 ms): the eye is led to the eyebrow, then the title |
| Section headings (`SectionHeading`) | `reveal-group`, `reveal-rule` | Eyebrow, title and action rise in turn; the gold hairline draws. Marks the start of each section as you scroll |
| Home: destination rail, gateways, stats, shop showcase, concierge examples | `reveal-group`, `reveal-photo` | Cards rise 70 ms apart; photographs fade up from midnight and settle from 110 %. Gives rhythm to the long home page |
| Home: network band (map of Malaysia; the map itself was added in Polish 0, item 3: before that this row was wrong, the band had no map) | `reveal-scope`, `reveal-rule` | The map waits until it is in view, then plays (below) |
| Airport overview: at-a-glance cards, explore cards, bookable services, facts, contacts | `reveal-group` | Cards arrive in reading order |
| Coming-soon pages: plan points, "Ready now", "Elsewhere" | `reveal-group`, `reveal-photo` | Replaces the pages agent's fade-in on load (which hid tiles until it ran, and ran off screen); `riseClass` and `HERO_SETTLE` are now empty, kept as documented no-ops |
| Network (hub) pages: featured cards, "Also" list | `reveal-group`, `reveal-photo` | Same |
| Airports directory: featured cards of the lower groups | `reveal-group`, `reveal-photo` | The first group's mosaic (its lead photograph is the LCP, above the fold at 390 and 1440) is **not** revealed |
| Cards and media cards (`Card`, `MediaCard`, `DestinationCard`) | `reveal-photo` on the photograph | The photograph fades up only when the card is in a reveal; elsewhere the class does nothing |
| Network map (`/airports`, home band) | `.network-marker`, `.network-route` in a `reveal-scope` | Labels are there from the start; the KUL hub ring and the international, domestic and STOLport markers pop in (560 ms, small overshoot) in a west-to-east sweep (`--marker-i`, 12 ms apart); then each route draws, outbound legs first, the Borneo return legs after, 160 ms apart. Explains the network as a hub with spokes |
| Flight board rows, "Departing now" rows, the home board preview | `arrive-flip` | Each row flips down from its top edge, 40 ms apart (capped at the tenth), like a split-flap departures board. On mount (the board's rows arrive when the feed answers); in the home preview, when it scrolls into view |
| Status pill, boarding and final call (`FlightStatusPill`, `StatusPill live`) | `motion-ok:animate-live-ring` | A soft ring grows from the status icon and fades, every 2 s. The only time-critical statuses; the model has no "gate open" status, so none is invented |
| Terminal map (`MapCanvas`) | `route-draw` | Walked legs of a route draw from the start (1.1 s); train legs keep their fade. Shows the direction of travel at a glance |
| Concierge question | `bubble-in` | Rises 0.5 rem from its corner and scales from 96 % (240 ms) |
| Concierge thinking | `motion-ok:animate-typing-dot` | Three dots (aria-hidden) replace the spinner; the "Looking that up" text stays the status |
| Concierge answer | `unfurl` | The answer is uncovered from the top (`clip-path`, 420 ms, after 120 ms) as it moves up 0.375 rem: it reads as being written out, at full colour |
| Menu panel | `stagger-in` | Its groups rise one after another as the panel opens (90 ms, then 45 ms apart) |
| Disclosures: source notes, notices, ops status, transit estimate, concierge "How answers are put together", flight-page "More" | `disclose` | Height eases open and closed (`interpolate-size: allow-keywords`, `::details-content`, 240 ms). Without support they snap, as before |
| Keyboard focus | `:where(:focus-visible)` in `@layer base` | The ring settles in from a wider offset (140 ms); any element's own animation wins |

Hover and press were already in place (cards lift 2 px, photographs ease to 104 %, buttons press to
97 %, all `motion-ok:`), and kept. Reveal keyframes use `transform` while hover uses the separate
`translate` and `scale` properties, so a hover still works after a reveal.

## 4. What I chose not to animate

- **Text opacity, anywhere** (rule 2), including the `h1`, the hero words and the first screen.
- **Page transitions** (view transitions between routes). They take pointer events away while they
  run and would add a frame of delay to every navigation; a site people use against the clock should
  answer at once.
- **Parallax, auto-playing video, background loops, a pulsing hub ring.** Movement that keeps going
  pulls the eye from the task. The only loops are the tiny status signals above.
- **Board filters and the airport switcher.** No transition is added to their responses. A filter
  that brings new rows shows them with the same short arrival as the first load.
- **The "More on phones" sheet and the corporate navigation's `<details>`**: they are closed by
  script or carry shadows that `::details-content` clipping would cut, so they stay as they were.
- **Dialogs, sheets and popovers**: they already had entrances (`animate-scale-in`, `animate-sheet-*`);
  unchanged.
- **Numbers counting up, typewriter text, confetti**: they delay reading or decorate.

## 5. Files

`src/app/globals.css` (tokens, keyframes, the motion block, reduced-motion and print rules);
`src/components/ui/hero-media.tsx`, `ui/card.tsx`, `ui/media-card.tsx`, `ui/status-pill.tsx`;
`src/components/home/hero-backdrop.tsx`, `home/home-sections.tsx`, `home/destination-card.tsx`,
`home/departing-now.tsx`, `home/home-ops-status.tsx`; `src/components/airport/airport-backdrop.tsx`,
`airport/airport-directory.tsx`, `airport/network-map.tsx`, `airport/notice-list.tsx`;
`src/components/facilities/service-frame.tsx`; `src/components/coming-soon/coming-soon-page.tsx`,
`coming-soon/section-hub.tsx`; `src/components/common/section-heading.tsx`, `common/source-note.tsx`;
`src/components/guides/page-hero.tsx`, `guides/transit-planner.tsx`;
`src/components/flights/flight-board.tsx`, `flights/flight-status-pill.tsx`,
`flights/flight-status-hero.tsx`; `src/components/concierge/concierge-chat.tsx`;
`src/components/shell/panels.tsx`; `src/components/map/map-canvas.tsx`;
`src/app/[lang]/[airport]/page.tsx`, `src/app/[lang]/concierge/page.tsx`;
`docs/design/design-system.md` (section 7 rewritten for the system, 9.1 and the 2.3.3 row updated).
No new strings: the thinking dots are decorative and the existing "Looking that up" text stays.

## 6. Tests

No test was skipped, deleted or loosened, and none needed changing: no test asserted the spinner, the
pages agent's load fade-in or any animation. Playwright waits for an element to be stable before it
acts, so the transforms do not make tests flaky; the one failure in the full run is the known
intermittent map test (section 7).

## 7. Measurements

Production build 1 of 1 (`NEXT_DIST_DIR=.next-motion-prod`, `next start` on port 3493). Browser
clock fixed at 09:30 in Kuala Lumpur where boards matter.

- **Static checks**: `tsc --noEmit` and ESLint clean; **unit tests 641 of 641**.
- **First-load JS** (`scripts/qa/first-load-js.mjs`, gzip KB), against the pages agent's figures:
  home 197.1 → **197.2**, airports 179.2 → **179.3**, help 170.2 → **170.2**, credits 170.3 →
  **170.3**, corporate **168.3**, guides **169.8**, airport overview 197.7, board 202.9, map 199.7,
  concierge 185.5. At most **+0.1 KB** on any route (the live ring's wrapper and the three dots);
  over 250 KB: 0. The motion is CSS: the block is about **1.5 KB gzip** of the shared stylesheet
  (6.1 KB minified source; the whole stylesheet is 36.5 KB gzip, which includes the other round-10
  agents' classes).
- **End to end** (all 724 tests, 4 workers, `--trace off`): **690 passed, 33 skipped (project
  conditions, by design), 1 failed**: `map.spec.ts` "search a place, read its details and get
  written directions to it" (desktop), axe `target-size` on the breadcrumbs' Home link 7 px under the
  sticky section bar. This is the intermittent failure documented in `docs/qa/qa-report.md` (4 of
  40 repeats before this round: the browser's focus scroll after "Route here" stops at one of two
  places). Repeated 6 times on this build: **6 of 6 passed**. The failure screenshot shows the page
  at rest; the cause is where the focus scroll stops, not an animation.
- **axe** (WCAG 2.0, 2.1, 2.2 A and AA), 12 page types (home in English and Malay, KLIA overview,
  airports directory and map, board, terminal map with a route, a coming-soon page, a network page,
  a section page, concierge, guides, corporate) at 390 and 1440, light and dark, each scanned
  **right after load and right after a scroll pass, while reveals were running**: 96 scans,
  **0 violations at rest**; 2 after scrolling, both phone, both `target-size` on an element cut by
  the top edge of the window at that scroll position (a board row's save button at y −11, the
  corporate news link at y −1 under the sticky header). Both reproduce identically with reduced
  motion, so they are positions, not motion. The photo-contrast runs below scanned another 48 pages:
  0 violations.
- **Text over photographs at both ends of the hero animation** (pixel check, every text run over a
  photograph, 1st percentile per run; 6 pages: home, KLIA, airports, a coming-soon page, a section
  band, a network page; 390 and 1440; light and dark):
  start of the animation (hero at 106 %, card photographs not yet faded in) **0 fails, lowest
  5.50:1** (1440) and **6.85:1** (390); end (hero at 100 %, photographs in) **0 fails, lowest
  5.29:1** (1440, home) and **6.85:1** (390). Large-text minimum 3:1, body 4.5:1. Text never fades,
  so frames in between lie between these.
- **CLS, 4x CPU** (`scripts/qa/layout-shift.mjs`, 3 runs, 390 and 1440): home 0 / 0.0004, KLIA
  0.0036 / 0.003, KLIA transport 0.0036 / 0.0006, terminal map with a route (`from=l5-kerb&to=g-gates-c`)
  0.0036 / 0.001, `/en/kch/parking` 0.0036 / 0.0004, airports directory 0 / 0.0012. **Worst 0.0036**
  (the header airport switcher, as before this round). Transforms do not count as shifts.
- **Lighthouse mobile** (median of 3, simulated slow 4G and 4x CPU) against
  `docs/qa/lighthouse-final`: home performance 86 → **92**, LCP 3042 → **3317 ms** (runs 3088 to
  3777; round nine's runs were 2612 to 3488), TBT 348 → **68 ms**, CLS 0 → **0**; KLIA 87 → **92**,
  LCP 3352 → **3320 ms**, TBT 265 → **70 ms**, CLS 0.004 → **0.004**. Accessibility 100 on both. The
  machine is faster than round nine's (TBT); LCP is within the run-to-run spread. No regression.
- **Interaction latency** (`scripts/qa/interaction-latency.mjs`, Pixel 7, 4x CPU, worst interaction,
  3 runs): board typing 184 / 144 / 120 (round nine 64 to 256), board direction 128 / 128 / 128 (88
  to 144), home journey mode 216 / 224 / 216 (224 to 368), home airport switcher 296 / 304 / 216 (288
  to 480), KLIA switcher 248 / 224 / 232 (288 to 432). Unchanged or lower: nothing was added to their
  responses.
- **Looked at, frame by frame** (6 frames over 1 to 2 s, on the dev server and on the build): the
  network map on `/airports` at 1440 (labels, then hub and markers west to east, then routes, then
  the Borneo legs); home destination cards rising with photographs fading up; a heading's hairline
  drawing; the home board preview's rows flipping as it comes into view; the hero settle (home,
  KLIA, `/en/kch/parking` at 390); coming-soon "Ready now" cards rising at 390; the terminal map
  route drawing from the kerb to the gates; the concierge's question, thinking dots and answer
  unfurling; a disclosure opening (125 → 253 → 296 → 302 px over 150 ms). With reduced motion
  (system setting and the site's setting, `data-motion="reduce"`): no running animation, the routes
  drawn, the markers in place, reveal children untransformed, the disclosure at full height at
  once, no live ring. Dark theme looked at on the airports map; axe and the contrast check ran in both themes.

## 8. Open

- **The intermittent map test** (section 7) is not this round's: the fix proposed in
  `docs/qa/qa-report.md` (bring the route planner to a fixed place before focusing From) stands.
- **Firefox** has no view timelines yet, so it shows every reveal's final state (no reveal, no
  map sequence); everything else (hero settle, rows, bubble, answer, route drawing, focus) runs.
  `::details-content` is Chromium-only for now: elsewhere disclosures open at once, as before.
- **A block near the fold plays its reveal as the page opens** (for example the guides hub's first
  heading at 1440): CSS cannot tell "in view at load" from "scrolled into view". It only rises, at
  full colour. The airports directory's mosaic was taken out of the reveal for this reason.
- **The photo-contrast script** (scratch, from round eight) waited forever for images to load: the
  header's reversed MAHB symbol is a hidden `loading="lazy"` image that never loads. My copy caps that
  wait at 5 s. Anyone re-running the round-eight script needs the same change.

## Polish 0 (after critique round 10, 6.5 of 10)

Designer-engineer pass on `docs/design/critique-round10-0.md`: every blocker, then the issues in the
critique's order. Rules kept: every feature, honesty label and the concept banner; no invented facts
(the STOLport promises say what the page will hold once verified, never what exists); English and
Malay for every new string; both themes; reduced motion (the only motion change is the hero's
zoom value, already under the motion guards); no new dependency; static shell untouched (all new
markup is server-rendered, no clock or random value in render).

### Blockers

| # | Item | Status | What changed |
|---|---|---|---|
| B1 | One photograph on 221 of 269 coming-soon pages | **Fixed** | 14 licensed Commons photographs of places in each airport's own region (Mulu, Niah, Bario, Kapit, Mataking, Danum Valley, the Tip of Borneo, Sandakan, Cameron Highlands, Melaka, Redang, Perhentian), recorded in `docs/design/photography.md`; a deterministic per-region assignment (`NETWORK_CHOICE` in `coming-soon-model.ts`: an unused photograph near the airport first, then the least used in the region; food keeps its two dishes). 276 coming-soon pages, no photograph on more than 19 (**6.9 %**); `wing-window` no longer opens any. Regional photographs are captioned "Illustrative photograph of the region, not of the airport". New unit tests assert at most 10 % per photograph and a regional photograph only in its own region. |
| B2 | The map is a postage stamp; the home has no map | **Fixed** | `/en/airports`: the map is out of the filter row, full container width (1,144 px at 1440) under the photographs. Labels stay SVG text (the round-5 frame tests) but take their size from the panel's rendered width through container queries (`.network-label` in `globals.css`): **12 to 15 px on screen at every width** (was about 8 px at 1440, 6.5 px at 1024). Home: `NetworkMap` with the server-drawn coastlines and its legend now fills the right half of the "One network, 39 airports" band (stacked under the numbers on phones), playing its sequence as it scrolls into view. The motion log's table row is corrected (section 3). |
| B3 | Murky phone heroes on coming-soon and network pages | **Fixed** | `HeroMedia phoneBand`: below md, a clear 240 px photograph with no scrim or veil, then the pill, kicker, `h1` and actions on midnight (the KLIA overview's pattern), on every coming-soon page and network page. Brighter hub photographs: flights `aircraft-terminal-1` (was the apron at night), terminal maps `klia-tower` (from the air), parking `klia-t1-aerial` (its car parks; was `penang-bridge` in mist). Transport keeps the KLIA Ekspres: the subject matters more than the brightness, and on phones it is now unscrimmed. |

### Issues

| # | Item | Status | What changed, or why not |
|---|---|---|---|
| 1 | A photograph worth "stunning" on every coming-soon page | **Fixed** | As B1. |
| 2 | Map as a hero, labels at least 12 px | **Fixed** | As B2. |
| 3 | Map on the home page | **Fixed** | As B2. |
| 4 | Phone heroes: photo band first, words on midnight | **Fixed** | As B3. The band uses each photograph's focal point (`object-position` from the library), which already centres the subject. |
| 5 | The network pages' wall of 36 "Coming soon" tiles | **Fixed** | `section-hub.tsx`: a midnight band with the network map, the airports where the section is ready drawn at full strength and the rest dimmed (`highlight`), a two-item key, and the other airports as compact chips by region (code and name, dashed outline; "coming soon" is said once in the heading and read out per link, not printed 36 times). Heroes as B3. |
| 6 | The body of a coming-soon page shows, not tells | **Fixed** (the second option) | "What this page will show" is a midnight band with the section's line illustration (as the Explore cards) and the promises as a large numbered list (`<ol>`, 01 to 04). "Why it is not here yet" is one line with an information mark under the hero, the gaps link kept. The ghosted miniature of a ready page was not built: it would need a second, static rendering of each ready page. |
| 7 | Motion where it counts | **Partly fixed** | Hero settle is now 1.1 over 1.8 s (`--motion-hero-zoom`, `--duration-hero`; transform only, under the existing guards). The map is the centrepiece on the home band, the directory and every network page, with its reveal sequence. Not done: the mini map with a line from this airport to the ready one on each coming-soon page (it would add an SVG map to 552 prerendered pages; the nearest-first photo cards stay). |
| 8 | STOLport promises | **Fixed** | Two promises per section written for a STOLport (`comingSoonPages.stolPoints`, English and Malay, for example "Food and drink: whether anything is on sale at the airport or close by, once it is verified" and "What to bring"); the section's STOLport sentence becomes the lead, with an "A STOLport" tag in the kicker. The lone dashed card is gone. |
| 9 | Single cards on thin pages | **Fixed** | A lone "Ready now" item is one wide horizontal card (larger icon tile); a lone "Where this page is ready" item is one wide photograph card; two items take half the row each. |
| 10 | Favicon | **Fixed** | `render-brand-assets.mjs`: the symbol is 30 of 32 units tall (94 %, was 28) on a tile with 5-unit corners; `favicon.ico` (16, 32, 48) and `icon.svg` regenerated. The app icons (`icon1.png`, `icon2.png`, `apple-icon.png`) keep their padded tile and came out byte-identical. |
| 11 | OG image composition | **Fixed** | The map sits in the right half (the peninsula from x 550, at 0.82 of its former width), the headline column is 520 px (70 px type) and the Malay line one line at 30 px; no line starts behind a word. `opengraph-image.png` regenerated, alt text unchanged. |
| 12 | Section navigation marker | **Fixed** | `section-nav.tsx`: the hollow dot is replaced by a small "Soon" / "Segera" tag (`shellExtras.comingSoon.short`), tinted from the text colour so it reads on the current (ink) pill too; the dashed outline and the read-out ", Coming soon" stay. The phone "Sections" list in `airport-bar.tsx` already printed "Coming soon" under the label; unchanged. |
| 13 | Dangling separators | **Fixed** | Coming-soon kicker: the dot is hidden below sm and the place takes its own line (as the airport header). Hub cards: the code is a small chip after the kind, no dot. |
| 14 | Phone menu repeats the logo | **Fixed** | `panels.tsx`: the logo (a link home) takes the header row beside Close in place of the visible word "Menu", which stays the dialog's accessible name (`DialogContent` gained an optional `headerStart` slot). |
| 15 | Expired notice swapped after hydration on the home (pre-existing) | **Not fixed** | Filtering at build time needs the clock in render, which the static-shell rules forbid; reserving an empty slot until the client chooses would trade the swap for a layout shift and for no notice at all without JavaScript. Left for the notices owner: a build-time constant for the "as of" date (set in `next.config`) would let the server drop notices that ended before the build. |

### Found and fixed on the way

- **Desktop scrim under the coming-soon and hub words** (introduced by `phoneBand` in this pass,
  caught by the pixel check): `md:scrim-behind` came later in the stylesheet than
  `md:scrim-feather` and replaced its full-height layer with a gradient clear at the top (lead over
  Redang's sand 2.83:1). With `phoneBand` and the left scrim, only the feather is used from md.
- **The current section tab's "Soon" tag** was white on white in light theme in the first draft;
  it is now a 12 % tint of the text colour.

### Tests

- New unit tests (`coming-soon-model.test.ts`): no photograph on more than 10 % of coming-soon pages;
  a regional photograph only in its own region and captioned as such (both languages); two STOLport
  promises per section in both languages. **No test was changed, skipped or loosened.**
- Unit tests **644 of 644**; `tsc --noEmit` and ESLint clean.

### Measurements (production builds 1 and 2 of 2, `.next-polish0-prod`, port 3496, clock 09:10 in Kuala Lumpur)

- **End to end** (shell, map, polish-round5, smoke, platform, handoffs; desktop and phone): build 1
  **228 passed, 8 skipped** (project conditions, by design), 0 failed; build 2 (after the scrim
  fix) the same: **228 passed, 8 skipped, 0 failed**.
- **axe** (WCAG 2.0, 2.1, 2.2 A and AA): 11 pages (`/en/kch/parking`, `/ms/mzv/transport`,
  `/en/bbn/shop-dine`, `/en/tgg/facilities`, `/en/parking`, `/ms/flights`, `/en/transport`,
  `/en/airports`, `/en`, `/ms`, `/en/kul`) at 1440 and 390, light and dark, plus the phone menu
  open: **0 violations**.
- **Text over photographs** (pixel check, 1st percentile per text run): build 2, 14 coming-soon and
  network pages at 1440 in both themes, **0 fails, lowest 6.68:1**; 5 pages at 390 in both themes,
  **0 fails, lowest 7.69:1** (phone words now stand on midnight). Build 1 had 3 fails at 1440 (the
  scrim bug above).
- **CLS with a 4x slower CPU** (`scripts/qa/layout-shift.mjs`, 3 runs, 390 and 1440): coming-soon
  pages 0.0036 / 0.0004 (Kuching), 0.0067 / 0.0009 (Mulu, Malay), 0.0036 / 0.0006 (Bario),
  0.0036 / 0.0003 (Kuala Terengganu); network pages 0 / 0; airports directory 0 / 0; home `/en`
  0 / 0, `/ms` 0.0046 / 0. **Worst 0.0067**, the airport bar's switcher and the home's lower
  strip (chrome this pass did not touch).
- **First-load JS** (gzip KB) against the motion pass's figures: home 197.2 → **197.2**, airports
  179.3 → **179.3**, airport overview **197.7**, help **170.2**, credits **170.3**: **no growth**
  (the map, the promises and the hub band are server-rendered).
- **Looked at**: coming-soon pages at 390 and 1440 (Kuching parking, Bario shops and food, Kuala
  Terengganu facilities, Mulu transport in dark Malay), network pages (parking at 1440 with the map
  scrolled into view, Malay flights at 390, terminal maps in dark), the home band and the directory
  map at 1440 and in Malay dark at 390, the phone menu, the favicon at 16, 32 and 48 px and the OG
  card, before and after.

### Process note

A formatting command (`npx prettier --write`) was run on the changed files by mistake: the project
has no Prettier configuration, so it rewrote them in another style. Every file was restored to its
own formatting with exactly this pass's edits (the last commit's copies, read from the object
store without running git, plus a replay of this pass's edit scripts, each checked to format
identically to the rewritten copy, so no other agent's change was lost), before any build or test
counted here.
