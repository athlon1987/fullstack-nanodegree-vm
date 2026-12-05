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

## Polish 1 (after critique round 10, second look, 7.0 of 10)

Designer-engineer pass on `docs/design/critique-round10-1.md`: both blockers, then the issues in the
critique's order. Rules kept: every feature, honesty label and the concept banner; no invented facts
(photographs of places stay captioned "Illustrative", demo data stays labelled); English and Malay
for every new string; both themes; reduced motion (the new list motion and the map sequence do
nothing under it); no new dependency; static shell untouched (the map, the hub band and the section
bar are server-rendered; the build time is a constant inlined by `next.config.ts`, no clock in render).

### Blockers

| # | Item | Status | What changed |
|---|---|---|---|
| B1 | With motion allowed, the 17 STOLports are drawn in the wrong place | **Fixed** | `network-map.tsx` draws each diamond as a path (`diamond(cx, cy, r * 1.06)`) with no `transform` attribute, so `transform-box: fill-box` in the marker pop has nothing to re-centre. `/en/airports` at 1440, 8 s after in view: **worst marker 0.00 px** from its reduced-motion place (was up to 496 px, 17 markers off). New e2e test (below). |
| B2 | With motion allowed, every hub line stops short when the drawing is enlarged | **Fixed** | `vector-effect: non-scaling-stroke` removed from `.network-route`; its width now comes from the same container-query bands as the labels: `--nm-px` is one screen pixel in drawing units for each band (`globals.css`), labels are `--nm-px * 12`, lines `--nm-px * 1.25`. `pathLength`, the dash and the drawing agree at every size; the lines land on KLIA's markers and run to the panel edge. New e2e test (below). |

### Issues

| # | Item | Status | What changed |
|---|---|---|---|
| 1 | STOLport diamonds | **Fixed** | Blocker B1. |
| 2 | Truncated lines | **Fixed** | Blocker B2. The test differs from the critique's suggestion ("a gold pixel within 6 px of each halo"): it takes a point on each line 12 px short of the marker it joins (4 px short of the panel edge for a leg that leaves the panel) and checks that the spot changes when that line is hidden, which holds in both themes and does not depend on the halo's colour. With the old stroke put back, all 6 legs on `/en/airports` at 1440 fail it. |
| 3 | One place per airport, not a regional carousel | **Fixed** | `images.ts`: the 14 regional photographs gain `at` (rounded coordinates of the place shown). `coming-soon-model.ts`: `nearbyPhotos(slug)` = the airport's region, within `NEAR_KM` (250 km), the two nearest; `NETWORK_CHOICE` alternates them across the airport's coming-soon sections. Shops and food: a dish only at a non-STOLport with no photograph of its own place; STOLports and places with their own photograph open on the place (Bario on its rice fields, Mulu on its caves). Nothing within 250 km: the aviation photograph `wing-window`, captioned "Illustrative" (Labuan, an island, no longer opens on Danum's rainforest). Now: Kuala Terengganu and Kota Bharu on Redang and the Perhentians (were Melaka River), Bario on its rice fields and morning mist (were Kapit wharf and satay), Kudat on the Tip of Borneo and Sandakan (was Danum Valley), Mulu on its caves and pinnacles (were Niah). Most-used photograph 26 of 276 pages (**9.4 %**, under the 10 % test). |
| 4 | Transport hub hero | **Fixed** (another photograph) | `HUBS.transport.image` is `klia-t1-airfield`: KLIA Terminal 1 by day across the airfield with the hills behind, the journey's end. `klia-t1-canopy` already opens the lounges hub; the library has no daylight photograph of the train on its track, and no new licensed one could be fetched (Wikimedia Commons answered 429). The KLIA transport page keeps the train. Text over it: 7.2:1 (1440) and 7.76:1 (390) at the 1st percentile. |
| 5 | The hub map's moment, tied to the chips | **Fixed** | `section-hub.tsx`: the map spans the band above the chips (panels 360 and 680 px at 1440, were 187 and 352), coming-soon airports dimmed to 45 % (`dimOpacity`), each marker has `data-slug`, and an inline `:has()` rule lights a marker while its chip is hovered or focused (no script). The heading is split: "36 airports are coming soon" / "36 lapangan terbang akan datang" (plural-aware), then "Each link shows what its page will hold." and, on devices that hover, "Point to one to find it on the map." (Malay: "Setiap pautan menunjukkan apa yang akan dimuatkan dalam halamannya." / "Tuding pada satu untuk mencarinya di peta."). |
| 6 | Name every airport on the map | **Partly fixed** | Every marker has a `<title>` with its name and kind in the page's language ("Bario Airport, STOLport"). On `/airports` each marker is also a link to its airport (24 px target) that shows its code and name on hover. Not done: keyboard focus on the markers. The links are out of the tab order and hidden from assistive technology because the directory list right under the map is the same 39 links with full names; 39 more tab stops before the filters would slow keyboard users down, and the drawing stays one image with a text alternative. |
| 7 | The "SOON" flood in the section bar | **Fixed** | `section-nav.tsx`: ready sections first, then a hairline and one "Coming soon" / "Akan datang" caption, then the coming-soon sections in normal weight with the dashed outline. The per-tab "Soon" tags are gone; each link still reads ", Coming soon". The phone "Sections" list already said it once per item; unchanged. |
| 8 | The home's first screen swaps a notice | **Fixed** | `next.config.ts` sets `MA_BUILD_TIME` (the build's time) in `env`; `liveAtBuild()` in `notice-views.server.ts` drops notices that ended before it from the home strip; the browser's filter still drops the ones that end later. Build 2's `/en` no longer holds the Aerotrain notice of 28 November to 1 December in its strip. The KLIA status row keeps every KLIA notice: its "From notices published up to 7 Oct 2026" line counts them all (`trust.spec.ts` pins it) and it renders nothing until the clock is read, so it never swapped. |
| 9 | Header chip and section tabs change after hydration | **Not fixed** | The header is in the `[lang]` layout, one prerendered header per language shared by every page, and the chip shows the airport from the client's airport context (the saved choice and the route). Rendering it from the `[airport]` param means a second header per airport layout or a slot threaded through the layout tree: a shell change against the static-shell rules that this polish pass did not risk. Left for the shell owner. |
| 10 | Motion that explains change | **Partly fixed** | Transport options (`transport-planner.tsx`): when the sort or a filter changes, each card slides from its old place to its new one (420 ms) and new cards rise in (320 ms), with the Web Animations API from a `useLayoutEffect` (FLIP); nothing under reduced motion; +504 B gzip on the airport transport route. View transitions were tried first and dropped: the controlled radio changed a frame late, which `transport.spec.ts` caught (`.check()` "did not change its state"). Not done: the board filters and the terminal-map level tabs change the URL, so their content arrives as a navigation (the board's rows already slide in on mount). |
| 11 | The promise band's icon at poster size | **Fixed** | `coming-soon-page.tsx`: the 176 px icon is replaced by the airport's line drawing (`AirportVignette`, KLIA's Terminal 1 for `kul`) at 55 % on midnight, desktop only, as on the Explore cards. |
| 12 | Grey photographs on the hubs' ready cards | **Fixed** | The scrim stands behind the words only (`--scrim-behind-fade: 2rem`), and brighter frames: Penang on Lebuh Penang (`george-town-street`), Langkawi on the Sky Bridge, Kuching on its waterfront, Kota Kinabalu on its terminal. KLIA keeps the aerial (the airfield frame put the terminal under the words). |
| 13 | The map sequence opens with labels and no dots | **Fixed** | `globals.css`: the hub and the international markers pop together (0 and 90 ms, no stagger); each code is revealed by a clip-path wipe from its marker's side 80 ms after the marker (no fade, so the text is never translucent); domestic airports at 260 ms and STOLports at 360 ms as before. |
| 14 | OG image: Borneo off the right edge | **Fixed** | `render-brand-assets.mjs`: the map is 666 px wide from x 494, a 40 px margin on the right; Sabah's east coast is inside the card. `opengraph-image.png` regenerated; the icons came out byte-identical. |
| 15 | Footer e-mail breaks mid-domain | **Fixed** | `site-footer.tsx`: break opportunities only after "@" and "/", and the contacts column is wider (1.3 fr) from 768 to 1023 px and from 1280 px. "info@" / "malaysiaairports.com.my" on two lines at 1920, 1440, 1280, 1024, 768 and 390. |

### Found and fixed on the way

- **Marker names said "stolport"** in the first draft (the kind was lower-cased for "Bario Airport,
  STOLport"); acronyms keep their case.
- **The airports directory replaces its map once while it hydrates**, which detached the new
  test's map in build 1; the test now waits for the network to settle and retries the scroll.
- **The KLIA status row's notices** were filtered at build time in a first attempt as well; that
  moved its "published up to" date (`trust.spec.ts`, home strip test, failed on build 2) and was
  reverted. The final code differs from build 2 only by that revert; the two tests pass again on
  the dev server.

### Tests

- New `e2e/polish-round10.spec.ts` (desktop 1440 and phone 390; `/en/airports` and `/en`): with
  motion allowed, after the sequence, every marker is within 1 px of where reduced motion draws it
  (39 markers); every hub line paints near its end. Both fail on the old code (the second checked
  by putting the non-scaling stroke back: 6 of 6 legs).
- New unit tests: `coming-soon-model.test.ts`, regional photographs within 250 km with the two
  nearest taking turns, and STOLport shops and food on the place, never a dish; new
  `notice-views.server.test.ts`, `liveAtBuild` drops notices that ended before the build, keeps
  later and open-ended ones, and keeps all when no build time is set.
- **No existing test was changed, skipped or loosened.** Unit tests **649 of 649**; `tsc --noEmit`
  and ESLint (`src`, `e2e`, `next.config.ts`) clean.

### Measurements (production builds 1 and 2 of 2, `.next-polish1-prod`, port 3497, clock 09:10 in Kuala Lumpur)

- **End to end**, build 1 (246 tests in the specs touching this pass, desktop and phone): 235
  passed, 7 skipped, 4 failed (the new directory test before it waited for hydration, and `transport.spec.ts:69` with
  the view transition, each on both projects; both fixed). Build 2: polish-round10, transport,
  shell, polish-round5, smoke, map and trust **227 passed, 7 skipped**, 2 failed (the status-row
  attempt above, reverted; both pass after the revert); platform and handoffs **61 passed, 1
  skipped**. Skips are project conditions, by design.
- **axe** (WCAG 2.0, 2.1, 2.2 A and AA): build 1, 11 pages (`/en/transport`, `/en/facilities`,
  `/en/parking`, `/ms/flights`, `/en/bbn/shop-dine`, `/en/tgg/transport`, `/en/lbu/transport`,
  `/ms/mzv/transport`, `/en/kch/parking`, `/en/airports`, `/en`) at 1440 and 390, light and dark;
  build 2, `/en/kul/transport`, `/ms/kul/transport`, `/en`, `/en/airports`, `/en/bbn/shop-dine`
  the same way: **0 violations**.
- **Text over photographs** (pixel check, 1st percentile per text run), same pages: **0 fails**,
  lowest **5.29:1** (the home hero, untouched); the transport hub 7.2:1 (1440) and 7.76:1 (390).
- **CLS with a 4x slower CPU** (`scripts/qa/layout-shift.mjs`, 3 runs, 390 / 1440): KLIA transport
  0.0036 / 0.0009, in Malay 0.0067 / 0.0019; Bario shops and food 0.0036 / 0.0006; airports
  directory 0 / 0.0012; home 0 / 0; network pages 0 / 0. **Worst 0.0067**, the airport bar's
  switcher in Malay, as in Polish 0.
- **First-load JS** (gzip KiB) against Polish 0: airport transport 191.3 → **191.8** (+504 B, the
  list motion), airports 179.3 → **179.6** (+364 B, marker links and names), terminal map +133 B,
  every other route at most +90 B, home 197.2 → **197.2**. **All under 2 KB.**
- **Looked at**, before and after: the directory map at 1440 with motion (diamonds on land, lines to
  KLIA and to the panel edge), the transport hub in dark with the band and chip hover, the hubs'
  ready cards, the transport hero, KLIA's transport list, Bario's shops and food at
  390 and 1440, the footer at six widths, the OG card and the marker names on hover.

## Polish 2 (after critique round 10, third look, 8.0 of 10)

Designer-engineer pass on `docs/design/critique-round10-2.md`: the blocker, then the issues in the
critique's order. Rules kept: every feature, honesty label and the concept banner; no invented facts
(no new prices, hours or schedules; the coming-soon photographs stay captioned "Illustrative");
**no new strings** (the STOLport drawing reuses "A STOLport" / "Sebuah STOLport"); both themes;
reduced motion (the hover highlight and the board change nothing under it; the flip, the reveals and
the sort motion stay off); no new dependency; static shell untouched (the header chip and the map's
hover rules are server-rendered CSS, no clock or random value in render).

### Blocker

| # | Item | Status | What changed |
|---|---|---|---|
| B1 | The Malay tab bar overflows and hides "Transit" at 1280 to 1920 | **Fixed** | `section-nav.tsx`: from `lg` the "Coming soon" / "Akan datang" caption is the hairline alone (the dashed outline marks each coming-soon tab; each link still reads ", Coming soon" / ", Akan datang"); phones and tablets, which scroll anyway, keep the word. The tabs' side padding is 12 px from `lg` (`lg:px-3`, was 14). Malay bar 1,240 px in a 1,240 px row at 1280, 1440 and 1920 on `/ms/kch/parking`, `/ms/bbn/shop-dine` and `/ms/mzv/transport` (was 1,345 to 1,347); "Transit" shows. The Malay lounges label was not shortened: it fits. New e2e test (below). |

### Issues

| # | Item | Status | What changed |
|---|---|---|---|
| 1 | Malay tab bar | **Fixed** | Blocker B1. |
| 2 | The left scrim's edge | **Fixed** | `globals.css`, `@utility scrim-feather`: the layer reaches 20 rem past the text (was 12) and falls over those 20 rem through eased stops (100, 92, 77, 56, 36, 18, 6.4, 0 % of its strength) instead of a straight fall from `calc(100% - 8rem)`. `/en/transport` at 1440 (production, row y 260): luminance 68 to x 760, then 72, 79, 84, 91, 101, 112, 127, 140 ... 203, 205, 206 by x 1100, no knee (was flat 65 to x 740, then a straight 69 to 198 by x 960). Text over the photographs: below. |
| 3 | KLIA transport hero | **Fixed** | `images.ts`, `SERVICE_IMAGES.kul.transport` is `klia-t1-airfield` (licensed, in the library) at focal 50 % / 70 %: Terminal 1's row of domes and the hills fill the 6.5:1 band, no cab glass. The train keeps its own photograph on the KLIA Ekspres card in the list (`optionPhotos` drops it only when the band shows the same photograph), the only card with one. No new train photograph: Wikimedia Commons answered 429 again. |
| 4 | Photographs that are not of the airport's own place | **Partly fixed** | `coming-soon-model.ts`, `nearbyPhotos`: photographs of the airport's own place alone where it has some; otherwise places within `CLOSE_KM` (150 km); otherwise the one nearest within 250 km; otherwise the aviation photograph. East and west of the peninsula are separate pools (`EAST_COAST_AIRPORTS`, `EAST_COAST_PHOTOS`): no page crosses the Titiwangsa range. `images.ts`: `kl-petronas` and `petronas-skybridge` show Kuala Lumpur, not KLIA, so they are `place: 'my'` with Kuala Lumpur's coordinates and `near: 'szb'`. Now Subang opens on Kuala Lumpur (both photographs, alternating), Ipoh on the Cameron Highlands (never Perhentian), Tioman and Labuan on the aviation photograph (never Melaka or Danum), Melaka on its river. Not done: Kuantan opens on Redang (225 km, the nearest east-coast place; an aviation fallback for every airport beyond 150 km put `wing-window` over the 10 % share the photo test allows), and no licensed photograph of Labuan or Tioman was added (Commons 429). Most-used photograph 27 of 276 pages (**9.8 %**). |
| 5 | Chip-to-marker link | **Fixed** | `network-map.tsx`: each marker has a gold ring (hidden) and every domestic airport and STOLport a code (`.network-code`); `--nm-lit: 1` on a marker scales its shape 1.8x (1.3x for the gateways), shows the ring and the code (`globals.css`; with motion the shape and ring ease in with the overshoot curve, under reduced motion they change at once). The hubs' chip rule (`section-hub.tsx`) sets it; on `/airports` an inline `:has()` rule per airport sets it while that marker's link is hovered (no script). Bario chip hovered on `/en/parking`: ring opacity 1, shape scale 1.8, code shown. |
| 6 | Name the airports on the drawing | **Fixed** | `network-map.tsx`, `placeCodes()`: a greedy placement in drawing units (eight positions per marker; domestic first, then STOLports, north to south) clear of the panel edges, the gateway labels, every marker's halo and every placed code. On `/airports` from 1280 px (`codes="all"`), **33 of 34** codes are drawn (Long Semado, LSM, has no free place and shows on hover). A code that is not shown has no size, so its box never leaves the drawing on smaller maps. |
| 7 | Kelabit cluster targets overlap | **Fixed** | `targetRadius()`: each link is as wide as the distance to its nearest neighbour in the same panel (`clamp(0.75rem, x %, 1.5rem)`). `/en/airports` at 1440: no two targets overlap (e2e test); targets measure 14 to 24 px. |
| 8 | Header chip changes after load | **Fixed** | `src/components/shell/route-airport-chip.tsx` (new, server): the airport layout's header renders a `<style>` that, while the switcher has no airport yet (`[data-no-airport]`), draws the page's airport into it with `::before` (code) and `::after` (short name, by the same container widths as the real chip). With scripts off `/en/kch/parking` first paints "KCH Kuching" (137.36 px, the same as the hydrated chip); no extra header per airport. |
| 9 | Home stat row misaligned | **Fixed** | `home-sections.tsx`: each stat is `flex-col-reverse justify-end`, so the numbers share a top line whatever the label wraps to ("5" no longer 18 px above the "17"s at 1440). |
| 10 | Grey photographs on "Where this page is ready" | **Fixed** | `coming-soon-page.tsx`: the cards use the hubs' frames (`cardImageFor`, moved to `coming-soon-model.ts`) and `--scrim-behind-fade: 2rem`; the scrim stands behind the words, the top half of each photograph is clear. |
| 11 | Cropped signboard on the Kota Kinabalu card | **Fixed** | Kota Kinabalu's card frame is `bki-airfield` (the terminal across the grass, no lettering) on the hubs and the coming-soon cards; `bki-terminal` keeps its own pages. |
| 12 | Motion where the client will look on KLIA | **Partly fixed** | The transport options list and the "Services now" rows are `reveal-group`s (they rise on first view, transform only). New cards in the sort rise with a transform and a clip from their top (`transport-planner.tsx`), no opacity. Not done: the notice rows on the KLIA overview. Tried: while waiting for the view the rows sit 1.75 rem low and the last one overlapped the "All notices" link under the panel, an axe `target-size` failure (`trust.spec.ts`); reverted. The sort glide stays invisible in the default case: the KLIA Ekspres is first for both price and time in the published data, which is not changed. |
| 13 | Uneven "Ready now" grids | **Fixed** | `coming-soon-page.tsx`: two columns for two or four cards, three for three or more, one for one. Mulu: two cards side by side at 1440. |
| 14 | One drawing for every small airport | **Fixed** | `airport-vignette.tsx`: a `Stolport` drawing (forested hills, a short grass strip with threshold marks, a windsock with the gold detail, a single-storey terminal under a pitched roof; no tower), chosen by `kind="stolport"`. Used on the coming-soon promise band (desktop) of every STOLport and shown in the design-system gallery as "A STOLport"; the directory's no-photo card passes the kind too (STOLports are listed as rows there today, so it does not show yet). |
| 15 | Board rows replay on resize | **Fixed** | The layout switch was already CSS (cards and table both rendered, one shown by the board's width); an element shown again after `display: none` restarts its animations. `flight-board.tsx`, `useArrivedRows`: when a row's flip ends (or is cut short), both copies of that flight get `data-arrived`, and `.arrive-flip[data-arrived]` has no animation. `/en/kul/flights`: **0** flips running after 1440 → 800 → 1440 and after a full-page capture (40 ran after one resize without the marks); a flight that newly appears after a search still flips. Rows carry `data-flight-id`; keys were already the flight id. |

### Found and fixed on the way

- **Hidden map codes reached past the drawing** on small maps (TOD at 720 px, 200 % zoom, in
  `polish-round5.spec.ts`): the same 10 px are more drawing units there than the placement allows.
  A code that is not shown now has no size (`font-size` times `--nm-code`).
- **The directory map is replaced once while it hydrates**: the new directory test retries its
  scroll, as Polish 1's does.
- **Turbopack's dev cache served a stale `globals.css`** after edits (even after a restart); the
  dev folder was deleted and rebuilt after each CSS change. Production builds were unaffected.

### Tests

- **New unit tests**: `src/components/coming-soon/coming-soon-photos.test.ts` (4: no page crosses
  the peninsula; Subang on both Kuala Lumpur photographs, Ipoh on the Cameron Highlands, Tioman and
  Labuan on the aviation photograph; own place alone, else within `CLOSE_KM`, else one within
  `NEAR_KM`; ready cards show the airport's own place, Kota Kinabalu `bki-airfield`) and
  `src/components/airport/network-map-codes.test.ts` (3: a place for every domestic airport and
  STOLport, at least 28 drawn; drawn codes inside their panel and clear of markers, codes and gateway
  labels; pointer targets no wider than the space to the nearest neighbour).
- **New e2e spec** `e2e/polish2-round10.spec.ts` (desktop project, 16 tests): the section bar's
  `scrollWidth <= clientWidth` and its last tab inside the bar at 1280, 1440 and 1920 on
  `/ms/bbn/shop-dine`, `/ms/kch/parking`, `/ms/mzv/transport` and `/en/bbn/shop-dine`; the header chip
  names the airport with scripts off; the Bario chip lights its marker (ring, code, scale 1.8);
  the directory draws at least 28 codes and no two hover targets overlap; board rows do not flip
  again when the board switches layout.
- **Changed test (deliberate behaviour change, item 3)**: `e2e/services-redesign2.spec.ts`,
  "transport: the band shows KLIA, the KLIA Ekspres card its own train, and no photograph repeats"
  (was "the KLIA Ekspres is the page's photograph, its own train, and no card repeats it"). It now
  asserts the band shows `terminal-1-airfield`, not the train; the KLIA Ekspres card shows the train;
  exactly one card has a photograph. Equally strict: one photograph each, none repeated.
- No test skipped, deleted or loosened. `vitest run`: **49 files, 656 passed**. `tsc --noEmit` and
  `eslint src e2e next.config.ts`: clean.

### Measurements (production builds 1 and 2 of 2, `.next-polish2-prod`, port 3498, clock 09:10 in Kuala Lumpur)

- **End to end** (polish2-round10, polish-round10, shell, map, transport, smoke, polish-round5,
  trust, flights, flight-round5, services-redesign2, plus platform and handoffs on build 2; desktop
  and phone): build 1, 334 passed, 28 skipped, 6 failed (the hidden TOD code at 720 px on both
  projects, the directory test before its retry, `services-redesign2` before its update on both
  projects, and the notice-row reveal's `target-size` in `trust.spec.ts`; all four causes fixed or
  reverted above). Build 2, **398 passed, 29 skipped**, 3 failed: `services-redesign2` twice (the
  updated test looked for the photograph's id in its file name, `terminal-1-airfield.jpg`;
  corrected, then 2 of 2 passed on both projects) and `polish-round10` "every hub line is drawn to
  its end" on `/en/airports` (desktop) once: it passed 6 of 6 run alone and 2 of 2 at two workers,
  and failed 1 of 4 in a four-worker stress run, each time on different lines. See Open. Skips are
  project conditions, by design.
- **axe** (WCAG 2.0, 2.1, 2.2 A and AA) and **text over photographs** (1st percentile per text run),
  15 pages (`/en/kul/transport`, `/ms/kul/transport`, `/en/transport`, `/en/parking`,
  `/en/kch/parking`, `/ms/kch/parking`, `/ms/bbn/shop-dine`, `/ms/mzv/transport`, `/en/mzv/parking`,
  `/en/kud/transport`, `/ms/flights`, `/en/airports`, `/en`, `/en/kul/flights`, `/en/kul`) at 1440
  and 390, light and dark (60 scans): **0 violations, 0 contrast fails**; lowest **5.29:1** (the
  home hero, untouched). KLIA transport band 8.74:1 (1440) and 8.38:1 (390); the transport hub
  7.2:1 and 8.08:1; Kuching parking 7.22:1 and 8.13:1; `/ms/flights` 6.91:1 and 7.78:1.
- **CLS with a 4x slower CPU** (`scripts/qa/layout-shift.mjs`, 3 runs, 390 / 1440), 12 pages:
  home 0 / 0; airports 0 / 0; KLIA transport 0.0023 / 0.0004, in Malay 0.0043 / 0.0006; transport
  hub 0 / 0; Kuching parking 0 / 0.0003, in Malay 0 / 0.0006; Bario shops and food (Malay) 0 /
  0.0006; Mulu transport (Malay) 0 / 0.0006; KLIA flights 0.0009 / 0.0028; KLIA overview 0.0023 /
  0.0023; `/ms/flights` 0 / 0. **Worst 0.0043.**
- **First-load JS** (gzip KiB) against Polish 1's figures: airports 179.6 → **180.6** (+1.0 KB: the
  code placement and the hover rules ship in the directory's client component), airport transport
  191.8 → **191.9**, airport overview 197.7 → **197.8**, home 197.2 → **197.2**; KLIA flights
  **203.2** (the arrived-row hook; no Polish 1 figure for this route). **All under 2 KB.** Other
  agents may have changed shared code between the two measurements.
- **Looked at**, before and after: the Malay section bar at 1440 before (cut at "Ruang menunggu
  (loung", "Transit" hidden) and at 1280 after, light and dark; the KLIA transport band (cab glass
  before, Terminal 1 after) at 1440 and 390 Malay dark; the "Where this page is ready" cards on
  Kuching parking; Mulu's two ready cards; the transport hub's ready cards (Kota Kinabalu without
  the cut sign); the home stat row; the directory map in Malay dark at 1440 (33 codes) and at 390;
  the STOLport drawing on Kudat's promise band and in the design-system gallery.

### Open

- `polish-round10.spec.ts`, "every hub line is drawn to its end" on `/en/airports`, is flaky under
  four parallel workers (1 of 4; 0 of 8 at one or two workers). The directory's map is replaced once
  while it hydrates (since round 10) and, on a loaded machine, the replayed line draw can still be
  running when a line is probed; this pass adds a ring and a code to each marker, which the marker
  pop and the label wipe also animate. Not loosened. A fix for the map's owner: drop the ring from
  the marker pop (it is invisible until lit), or have `playMap` wait for the map's animations to
  finish (`document.getAnimations()`), or keep the directory's map from re-mounting at hydration.
- Licensed photographs of Labuan, Tioman and the KLIA Ekspres on its track (Commons 429).
- The notice rows on the KLIA overview have no reveal (item 12, above).

## Polish 3 (after critique round 10, fourth look, 8.5 of 10)

Designer-engineer pass on `docs/design/critique-round10-3.md`: the blocker, then the issues in the
critique's order. Rules kept: every feature, honesty label and the concept banner; no invented facts
(no new prices, hours, operators or schedules; the coming-soon photographs stay captioned
"Illustrative", the boards stay demonstration data); **no new interface strings** (the two new
photographs carry alt text in English and Malay; the time placeholder "UTC+8" reads the same in
both); both themes; reduced motion (the three new movements are inside the motion block and off
under `prefers-reduced-motion` and the site's own setting, and in print); no new dependency; static
shell untouched (no clock or random value in render; the skeleton rows and the zone placeholder are
static markup; the h1 is never revealed late: the fares card that now rises is not the h1).

### Blocker

| # | Item | Status | What changed |
|---|---|---|---|
| B1 | Truncated licence credit "Labang Longhouse Lod…" | **Fixed** | `src/content/images.ts`, `bario-rice-fields`: `author: 'Labang Longhouse Lodge'`, as on the Commons file page. `images.test.ts` now fails on any author ending in "…" or "...". |

### Issues

| # | Item | Status | What changed |
|---|---|---|---|
| 1 | Fix the credit | **Fixed** | Blocker B1, with the unit test the critique asked for. |
| 2 | Penang's coconut stall on the ready cards; brighter KLIA and Kota Kinabalu cards | **Fixed** | `coming-soon-model.ts`: `cardImageFor(slug, section)` is section-aware (`CARD_IMAGES` takes one photograph or one per section with a default). Penang: `penang-bridge` for flights, transport and parking (the journey to the airport), `george-town-street` (the stall) for shops and food only, `pen-terminal` elsewhere (on the card it shows the hills and the airfield; no sign in the frame, looked at on the facilities hub). Kota Kinabalu: `mount-kinabalu` in the evening light (was the overcast `bki-airfield`). KLIA: `aircraft-terminal-1` (jets at Terminal 1), and `klia2-terminal` on the flights hub, whose hero is that same jets photograph. Callers pass the section: the hubs their first section, the coming-soon "Where this page is ready" cards the page's section. Looked at: Bario transport's three cards are Mount Kinabalu, KLIA's jets and the Penang bridge (were overcast terminal, roofs and the coconut stall). |
| 3 | Hub lines touch other airports | **Fixed** | `network-map.tsx`: `ROUTE_BOW` bends the KUL lines to Penang (0.42) and Langkawi (0.46) out over the Strait and lifts the Borneo legs (Kota Kinabalu 0.38, Kuching 0.40); the rest keep 0.16 / 0.22. Closest pass to a marker that is not a line's end, in drawing units: KUL–PEN to Pangkor **13.1** (was about 1), KUL–LGK to Subang 14.4, KUL–BKI to Subang 16.7 and to Kuantan **21.7** (was 4 to 7 px), KUL–KCH to Tioman 19.3. At the directory's 1.42 px per unit (1440) that is 18.6 px or more; at 1024 (1.15 px per unit) 15 px or more. Every marker now stands in a midnight knockout: gateways and STOLports a 2-unit midnight stroke under the fill (`paint-order: stroke`), domestic rings a midnight disc 2.75 units wider. New unit test: no hub line within 10 drawing units of a marker that is not one of its ends (the critique asked 8 px at the directory scale; 10 units is 11.5 to 14 px). Looked at on `/en/airports` at 1024 and 1440: the arcs run over the Strait, clear of Pangkor, and the Kota Kinabalu leg passes well north of Kuantan. |
| 4 | Photographs of the right character | **Partly fixed** | `images.ts`: a `setting` (`island`, `coast`, `highland`, `city`, `river`, `forest`, `rural`) on every regional photograph; `coming-soon-model.ts`, `AIRPORT_SETTINGS` and `SUITS`: an island or coast airport takes only photographs of a suitable setting, unless the photograph is of its own place. Two new licensed photographs (Commons, CC BY-SA 4.0, credited, colour-graded, alt text in both languages; `docs/design/photography.md`): **Kuantan** opens on Teluk Cempedak (was Redang, 225 km), **Tioman** on its own beach (was the aviation photograph on all 14 pages). `langkawi-paddy` (Kedah rice country) is now a regional photograph, so **Alor Setar** opens on it (was the Cameron Highlands). **Pangkor** never opens on the highlands: with no island or coast photograph on its side within 250 km it takes the aviation photograph, as the critique allowed. Not done: **Labuan** (still the aviation photograph): the one usable candidate would have taken `public/images` over the 14 MiB test limit (it is at 14,648,617 bytes after three card photographs were cut to 1,600 px to make room for these two). Also not done: the other Penang and Langkawi destination photographs (`penang-bridge`, `george-town-*`, `khoo-kongsi`, `langkawi-beach`) were not made regional; with them Pangkor could take the Penang bridge (coast, about 125 km). `kapit-wharf` stays the most used regional photograph at 27 of 276 pages (9.8 %, under the 10 % test). |
| 5 | A sharp photograph for the transport hub and KLIA transport | **Fixed** | `public/images/klia/terminal-1-airfield.jpg` re-derived from the Commons 3,840 px rendering with the same crop (upper 79 %) and the library's colour grade: **2,560 × 1,348, quality 80, 275 KB** (was 1,920 × 1,011, 182 KB). Roof ribs and tree line sharp at 1440 (looked at against the old file, 100 % crops side by side). Width, height and blur placeholder updated in `images.ts`; text over it re-measured (below). |
| 6 | Give Borneo the room on a phone | **Not fixed** | Needs a phone-only geometry: a cropped peninsula panel, Borneo across the full column and the code placement re-run at that scale. The panel geometry is shared by the directory, the home band and every hub, and is pinned by the map unit tests and the line-draw e2e test that is already flaky under load (Polish 2, Open); enlarging the markers alone would merge the Kelabit highland cluster (Bario, Ba'kelalan, Long Banga, Long Lellang, Long Seridan, all within 0.6 degrees). Left for the map's owner with the measurements: 390 px, peninsula 288 × 355, Borneo 318 × 209 (0.66 px per drawing unit). |
| 7 | Keep the codes below 1280 | **Fixed** | `network-map.tsx`, `placeCodes()`: a second pass marks each placed code that also fits, at the same place, at the larger size the map needs between 1024 and 1279 px (`CODE_SIZE_AT_1024`, `data-placed-md`); `globals.css` shows those from 64 rem on maps with `data-codes="all"`. `/en/airports` (production): **28** codes at 1024 (was the 5 gateways alone), 33 at 1280 and 1440, none at 900 (as before); 14 to 15 px tall. The five left out at 1024 (MKZ, MZV, MUR, ODN, LBP) have no free place at that size and show on hover. New unit test: at least 16 codes fit at 1024, each inside its panel and clear of markers and other codes. |
| 8 | Chips and map in one view | **Fixed** | `section-hub.tsx`: from `lg` the band is a grid, the map in two thirds and sticky under the header, the chip lists by region in one third beside it (hairline on the left instead of above). `/en/parking` (production): every chip tried (Bario, Mulu, Kuala Terengganu, Kudat, Labuan) and its marker are on screen together at 1440 × 900, 1280 × 800 and 1024 × 768; Bario's chip is 206 px from its marker at 1440 (was 544 px, with the marker above the viewport). Phones and tablets keep the map above the chips. |
| 9 | Motion on the KLIA pages | **Fixed** | Notice rows: `notice-list.tsx`, the compact list is a `reveal-group` again with a 1 rem rise (`--motion-rise: 1rem`, was 1.75 rem when it was reverted), and the "All notices" link has its own reserved top margin (`mt-3`), so a row still waiting for its reveal never overlaps it: `trust.spec.ts`' axe `target-size` check passes on both projects. Fares card: `service-frame.tsx`, the answer card over a place band rises from the band on load (`.answer-rise`, transform only, starting 160 ms after load; it is never the h1, which still paints first). Option cards: `transport-option-card.tsx`, the card photographs use `reveal-photo` as the hub cards do. All three are inside the motion block (off under reduced motion, in both preference sources, and in print). The sort glide is unchanged: the KLIA Ekspres still leads on price and time in the published data. |
| 10 | The board's first frame | **Partly fixed** | `flight-board.tsx`: the loading block shows placeholder rows (time, flight and destination, status; static markup) under its message, clipped to the block, so its height is unchanged and the rows flip in over rows. The message was first moved to screen readers only, but then the night board's "next departures" line became the largest paint at 4.4 s on a phone (`flight-round5.spec.ts`, "a quiet night extends the board ... in the block already painted", LCP before the feed's delay), so it stays visible above the rows. Looked at, light and dark, 1440 and 390. |
| 11 | Fill the STOLport lower half | **Partly fixed** | `coming-soon-page.tsx`: on a STOLport the promise band is two columns: the lead and its two promises (side by side from `sm`) on the left, the STOLport line drawing large on the right (DOM order unchanged: lead, promises, drawing, which is `aria-hidden`). `/en/bbn/transport` at 1440 (production): the band is 387 px tall with no empty half (was 526 px, measured on the before screenshot, with the right half mostly empty). Not done: capping a single "Ready now" card at two thirds with "Where to check today" beside it; that section comes after "Where this page is ready", and moving it up beside "Ready now" on every airport with one ready section changes the reading order of those pages, which this pass does not take on. |
| 12 | One phone hero order | **Fixed (recorded)** | Kept both orders and recorded why in `docs/design/design-system.md`, section 13: orientation pages (coming-soon, hubs, network) are band first; service pages with a published answer (KLIA transport and the other service frames) are h1 first, so the answer card stays in the first screen. Measured at 390 × 844: `/en/kul/transport` h1 at 188 px, band 140 px, fares card ends at 727 px; band-first `/en/kua/transport` puts its h1 at 507 px. |
| 13 | "Departing now" repeats one time | **Fixed** | `preview-filter.ts`, `previewSpread()`: picks rows with different times and statuses first, then different times, then any, in time order; `departing-now.tsx` uses it. New unit tests (two). |
| 14 | Hub ready list on a phone | **Fixed** | `section-hub.tsx`: a phone shows three photograph cards (`PHONE_CARDS`), the rest join the compact list (hidden from `sm`, where all the cards show as before), and the compact list is two columns on a phone with a smaller code tile (no arrow on phones; the whole tile is the link, 66 px tall). `/en/flights` at 390 (production): **1,761 px** between "21 airports have this in full today" and "18 airports are coming soon" (about 3,000 in the critique; 2,673 on build 1 with three cards and a one-column list), the map band 1,697 px below the first heading (two screens of 844). `/ms/flights`: 1,932 px. Looked at: two tidy columns of code tiles, names wrap to two lines where needed ("Kuala Terengganu"). |
| 15 | Airport time placeholder | **Fixed** | `local-time.tsx`: before the clock is read the strip shows "UTC+8" (true without a clock, five characters of the monospaced data face like "09:10", so nothing moves when the time arrives) instead of "--:--". "MYT, UTC+8" was not used: it is wider than the time and would shift the strip on hydration. Other zones keep the dashes. |

### Tests

- **New unit tests** (6): `src/components/coming-soon/coming-soon-photos.test.ts` (2: no island or
  coast airport opens on a highland, forest or rural photograph of another place, and Pangkor never
  on the Cameron Highlands; the ready card is chosen by section, Penang's stall only for shops and
  food, the bridge for flights, transport and parking, and KLIA's flights card is not the flights
  hub's own hero); `src/components/airport/network-map-codes.test.ts` (2: no hub line within 10
  drawing units of a marker that is not one of its ends; at least 16 codes fit at the 1024 px size,
  inside their panel and clear of markers and each other); `src/components/home/preview-filter.test.ts`
  (2: `previewSpread` takes different times and statuses first, and falls back to different times,
  then any row). `src/content/images.test.ts`, licence test: one more assertion, no author ends in
  "…" or "..." (stricter).
- **Changed tests (deliberate behaviour change)**: `coming-soon-photos.test.ts`, "open Subang on
  Kuala Lumpur, Ipoh on the Cameron Highlands, Kuantan and Tioman on their own shores, Labuan on the
  aviation photograph" (was "... Tioman and Labuan on the aviation photograph"; item 4): it now
  asserts every coming-soon page of Kuantan on `kuantan-teluk-cempedak`, of Tioman on `tioman-beach`
  and of Alor Setar (but shops and food) on `langkawi-paddy`; Subang, Ipoh and Labuan as before.
  Same file, "give the ready cards a photograph of the airport own place" (item 2): it now checks the
  card for every section, not only the default, and expects Kota Kinabalu's card to be
  `mount-kinabalu` (was `bki-airfield`). The east-coast pool in the first test lists the two new
  east-coast photographs (stricter: no west-coast airport may open on them).
- No test skipped, deleted or loosened; no e2e spec changed. `vitest run`: **49 files, 662 passed**
  (656 after Polish 2). `tsc --noEmit` and `eslint src e2e next.config.ts`: clean.

### Found and fixed on the way

- **The first try at item 10 moved the board's largest paint late at night on phones** (caught by
  `flight-round5.spec.ts` on build 1; see Measurements). The loading message is visible again, with
  the placeholder rows under it.
- **Comment numbering**: the code comments of this pass cite the critique's issue numbers (1 to 15).

### Measurements (production builds 1 and 2 of 2, `.next-polish3-prod`, port 3499; e2e set their own clocks, the home shots at 09:10 in Kuala Lumpur)

- **End to end** (polish2-round10, polish-round10, map, transport, services-redesign2, trust,
  flights, flight-round5, smoke, shell, polish-round5; plus commerce on build 2; desktop and phone
  projects, three workers): build 1, 339 passed, 28 skipped, **1 failed**: `flight-round5`, "a quiet
  night extends the board to the next flights, in the block already painted" (phone): with the
  loading message for screen readers only, the night line became the largest paint at 4,356 ms,
  after the feed's delay. Fixed in `flight-board.tsx` (item 10). Build 2: **360 passed, 28
  skipped, 0 failed** (skips are project conditions, by design). The line-draw test that was flaky
  under four workers (Polish 2, Open) passed in both runs.
- **axe** (WCAG 2.0, 2.1, 2.2 A and AA) and **text over photographs** (1st percentile per text
  run), 15 pages (`/en/transport`, `/en/kul/transport`, `/ms/kul/transport`, `/en/kua/transport`,
  `/ms/tod/parking`, `/en/pkg/parking`, `/en/aor/parking`, `/en/bbn/transport`, `/en/parking`,
  `/en/flights`, `/ms/flights`, `/en/airports`, `/en`, `/en/kul`, `/en/kul/flights`) at 1440 and
  390, light and dark (60 scans): **0 violations, 0 contrast fails**; lowest **5.29:1** (the home
  hero, untouched). Over the re-derived airfield photograph: the transport hub **7.3:1** (1440) and
  7.32:1 (390), KLIA transport **8.78:1** and 8.48:1 (were 7.2 and 8.74 in Polish 2). New heroes:
  Kuantan (Teluk Cempedak) 7.59:1 and 9.09:1; Tioman (its beach) 7.16:1 and 8.96:1; Alor Setar
  (rice fields) 8.99:1 and 9.09:1; Pangkor 8.09:1 and 9.09:1. Hub cards: `/en/flights` 7.04:1 and
  7.38:1, `/ms/flights` 6.91:1 and 7.76:1.
- **CLS with a 4x slower CPU** (`scripts/qa/layout-shift.mjs`, 3 runs, 390 / 1440), 12 pages:
  home 0 / 0.0017; airports 0 / 0; KLIA overview 0 / 0.0023; KLIA transport 0 / 0.0004, in Malay
  0.0043 / 0.0006; KLIA flights 0.0009 / 0.0028; transport hub 0 / 0; flights hub 0 / 0; parking hub
  0 / 0; Kuantan transport 0 / 0.0003; Tioman parking (Malay) 0 / 0.0013; Bario transport 0 /
  0.0004. **Worst 0.0043** (as in Polish 2).
- **First-load JS** (gzip KiB, `scripts/qa/first-load-js.mjs`) against Polish 2's build: home 197.2
  → **197.4**, airports 180.6 → **180.8**, airport overview 197.8 → **197.9**, airport parking 191.3
  → **191.4**, notices 172.9 → **173.0**; airport transport 191.9, airport flights 203.2 and the hubs
  165.0 unchanged. **Largest growth 0.2 KB**, under the 2 KB rule. Other agents may have changed
  shared code between the two builds.
- **Looked at**, before (dev, before the pass) and after (production): the directory map at 390,
  1024 (5 codes before, 28 after) and 1440 (arcs over the Strait, the KUL to Kota Kinabalu leg clear
  of Kuantan); the parking hub band at 1440 (chips below the map before, beside the sticky map
  after); the transport hub at 1440 and 390 (sharper airfield; ready cards Mount Kinabalu, KLIA's
  jets, Penang bridge); the coming-soon pages of Pangkor and Alor Setar parking, Kuantan and Bario
  transport at 1440; the KLIA overview at 390 (notice rows and the "All notices" link under them);
  KLIA transport at 1440; the home first screen at 1440 (Departing now 09:35 Final call, 09:45
  Check-in closed, 10:15 Check-in open; three times where two rows shared 09:45 before); the board's
  loading state at 1440 and 390, light and dark; the Penang card on the facilities hub (no sign in
  the frame); the `/en/flights` compact list at 390.

### Open

- **Borneo on a phone** (item 6): not done; it needs a phone-only map geometry (see the table).
- **One ready card beside "Where to check today"** (item 11, second half): not done; it reorders
  the page.
- **The board's loading message** (item 10) stays above the placeholder rows: the night board's
  largest-paint rule needs it in the first paint.
- **A licensed photograph of Labuan**: needs one heavy file out of `public/images` first (14 MiB
  test limit; 31 KB to spare now).
