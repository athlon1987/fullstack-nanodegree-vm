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
| Home: network band (map of Malaysia) | `reveal-scope`, `reveal-rule` | The map waits until it is in view, then plays (below) |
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

MEASUREMENTS

## 8. Open

OPEN
