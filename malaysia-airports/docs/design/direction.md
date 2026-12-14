# Direction v2: premium, clean, app-like

Date: 22 November 2026. Owner: design director and design-system lead (redesign round one).
Inputs: the client's verdict on the working prototype ("The UI/UX of this looks really bad. It's so
basic."), the reference captures in `docs/research/screenshots/` (Hamad, Dubai, Changi) and the
current screens in `docs/prototype/screenshots/`. The living specification is
`docs/design/design-system.md` and the style guide at `/en/design-system`.

## History

- **v1 (17 November 2026)** was a synthesis of three concepts (A Tenun, B Rimba, C Laluan; panel
  record in `docs/design/concepts/evaluation.md`): warm paper neutrals, songket indigo, a single
  gold hairline, Fraunces headings, small radii, outline cards and line-drawn vignettes. It earned
  its keep on structure, honesty and accessibility, and all of that stays.
- **What went wrong** is visual: beige everywhere, outline-only cards, icon tiles in place of
  pictures, small type and many small labels made a product that reads like a government form. No
  photography, no depth, no hierarchy of drama. The client is right.
- **v2 (this document)** keeps every structural, data and accessibility rule of v1 and replaces the
  visual language.
- **v2.3 (round 14, 8 December 2026)** answers the owner's five round-14 requests (type like
  apple.com, an alert strip for anything critical, every box of a grid in proportion with airline
  logos on a seamless board, shops listed like a store directory, Motion) and the earlier complaint
  that short gold dashes and gold bars make the site look machine-generated. The colour palette, imagery,
  surfaces and controls below are unchanged; type, ornament, proportion and motion change. The
  binding spec is `docs/design/round14-spec.md`; what was built and measured is in
  `docs/qa/fixes/round14.md`. The sections changed in v2.3 say so.
- **v2.4 (round 15, 14 December 2026)** answers the owner's verdict on round 14 live: "the web feels
  so busy … i dont really know where to navigate … 1. Really remove what is unnecessary 2. … get at a
  glance of all the sections first before making the next choice … 3. It still has to be complete".
  The look of v2.3 is unchanged; the structure changes: four menus that name every destination of
  their category, one sticky local nav with a Sections panel per airport, equal icon-and-name tiles
  as the first screen of every level, one idea per screen below it, little small print up front and
  a footer that is the complete directory (section "v2.4 additions" below). The binding spec is
  `docs/design/round15-spec.md`; what was built and measured is in `docs/qa/fixes/round15.md`; the
  navigation system is section 24 of `design-system.md`.

## The idea in one line

The calm luxury of a great Gulf hub (deep colour, gold, cinematic photography) with the clarity of
Apple and Airbnb (big confident type, white space, smooth motion) and the immediacy of a travel app
(live flight status first, cards, glass, a phone UI that feels native).

## What we saw in the references

- **Hamad**: one full-bleed photograph does the emotional work; a white search bar and a row of
  white tiles sit straight on it. Deep navy, a single brand accent. Lesson: let the picture lead,
  keep the tools solid and legible on top of it.
- **Dubai**: "Find your flight status" in very large type on a soft panel, departures and arrivals
  one tap away, rounded tiles for the next intents. Lesson: flight status is the product; big type
  and pill controls make it feel effortless.
- **Changi**: a cinematic photograph, a frosted search field over it, cards with photographs
  instead of icons. Lesson: images on cards turn a directory into a place you want to visit.
- **Our current screens**: correct, dense and pale. Lesson: keep the content and the truthfulness,
  change almost everything about how it looks.

## Mood

Arriving at night into a great terminal: midnight sky, warm light, polished floors, gold detail,
nothing shouting. Confident, unhurried, precise. Premium is expressed through restraint, scale and
finish, never through ornament.

## Colour

- **Midnight navy is the brand base** (`midnight` #070c22, `primary` #0b1640). Hero bands, the
  footer, primary buttons, the board. In the dark theme the page itself becomes midnight and the
  primary action turns near-white.
- **Gold is the accent, used sparingly** (`gold` #c49a50, `gold-bright` on midnight). Gold is never a
  status colour. v2.3: gold marks a thing, never a label: the gold button (one premium action per
  view), gold-soft badges and chips, airport code pills, count badges, the journey timeline's
  current step, figures on midnight. It is never a short dash before an eyebrow, a diamond, a bar on
  a box's edge, a hairline rule or an eyebrow's colour (spec 2.5, 2.6; `src/design-guards.test.ts`
  keeps them out).
- **Surfaces are white and cool grey** (`page` #f6f7f9, `surface` #ffffff, `page-subtle`
  #eceef3). Warm ivory (`ivory` #faf7f0) survives as one editorial band per page at most. Beige is
  retired.
- **Ink is navy-black**, never pure black (`ink` #0b1230, `ink-2`, `ink-3`).
- **Status colours are tuned for flights**: scheduled (slate), on time (green), boarding (blue),
  delayed (amber), cancelled (red), landed (teal), departed (muted). Each has a soft pill (tinted
  fill, coloured words) and a solid pill (strong fill) and passes AA on white, on the page, on the
  dark theme and on the board.
- **Focus stays orchid**, its own colour, light orchid over media.

## Type

**v2.3 (round 14), replacing the bullets below:** one family, as on an Apple product page.
`-apple-system, BlinkMacSystemFont` first, so Apple devices draw San Francisco from their own system
(we ship, embed and serve no SF file: Apple's licence forbids it), then self-hosted **Inter** (OFL
1.1, a 43 KB subset, preloaded, `display: optional`) everywhere else. Semibold 600 headings with
tight tracking (44 to 80 px for a hero, 40 to 64 px for a page title), a calm 17 px body, 14 px
secondary text, a 12 px floor; ten named steps, at most eight on any page. Times, gates, codes and
amounts use the same family with tabular figures. Fraunces, Hanken Grotesk and Geist Mono are
retired: one font file per page. Eyebrows are 14 px, sentence case, `ink-2`, and stand alone.

*Before v2.3:*

- **Hanken Grotesk (licensed, already self-hosted) for headings and the interface.** Display sizes
  are big and tight: 44 to 88 px for a hero (`type-display-2xl`), 38 to 72 px for a page title,
  weight 650, tracking -0.03 to -0.04 em. Reading text stays at 16 to 18 px with generous leading.
- **Fraunces becomes the accent, not the voice**: the wordmark (round 10: replaced by MAHB's own logo at the client's request), an occasional serif phrase or pull
  quote (`type-serif-*`). Never a whole page of headings.
- **Geist Mono** keeps times, gates, codes and figures tabular.
- No new font files: the payload is unchanged (Hanken 35 KB and Fraunces 67 KB preloaded, mono on
  demand). Hanken now carries the `h1`, so it takes Fraunces's old rule: preloaded and
  `display: optional`, so a large heading never rewraps after first paint.

## Imagery

- **Real, licensed photography** of our airports and of Malaysia (library in
  `src/content/images.ts`, credits on the credits page). Architecture, light, people in motion,
  local texture. No stock clichés, no AI imagery presented as real places.
- **Full-bleed heroes** with the photograph doing the emotional work, the words on a **gradient
  scrim** behind them. Text over a photograph always sits on a scrim zone or on a glass panel, and
  meets 4.5:1 even if the photograph behind it is pure white (measured; see the design system).
- **Glass panels over photos** for the tools that live on a hero: flight search, the next
  departure, quick actions. The blur is decoration; the fill alone carries the contrast, and it
  turns solid for "reduce transparency", without `backdrop-filter`, and in high contrast.
- **Rounded media**: cards 20 px, media cards 24 px, hero insets and sheets 28 px. Images reserve
  their space (aspect ratios or minimum heights), so nothing shifts while they load.
- Line drawings and woven motifs from v1 remain for empty states, maps and quiet decoration, not as
  substitutes for pictures.

## Elevation and surfaces

- Cards lift off the page by a soft, layered shadow plus a hairline, not by an outline alone.
- Three planes: the page (cool grey), cards (white, `shadow-sm`), floating things (popovers,
  dialogs, glass: `shadow-lg` to `shadow-xl`).
- Bands separate by colour and space (white, cool grey, midnight, one ivory), not by rules.
- The board stays a neutral midnight data surface in both themes.

## Controls

- **Pills** for actions, chips, tabs, segmented controls and the search field. Buttons: solid
  midnight (primary), solid gold (the one premium accent), frosted surface glass (secondary),
  smoky midnight glass (over photographs), quiet text buttons.
- **Large, soft inputs**: 48 px fields, 56 to 64 px hero search with an inset icon.
- Selected states are strong (ink fill), never a faint tint, so they meet 3:1 without colour alone.

## Motion

**v2.3 (round 14):** Motion (`motion@14.14.0`, the open-source library, pinned and imported only
through `src/lib/motion`) makes the site feel finished. Content wholly below the fold fades in and
rises 24 px as it is scrolled to, once (`Reveal`, about 2 to 3.5 KB on a page; text over photographs
only rises); the home hero's picture grows a little and its words rise as it scrolls out (CSS view
timeline); board rows appended by scrolling ease in, filters crossfade the list, and directory tiles
glide to their new places when a filter changes (`RouteMotion`, features loaded after hydration,
only on those two pages). Nothing in the first viewport ever starts hidden, and both reduced-motion
settings make everything static. This relaxes the earlier "no scroll-triggered reveals, ever" and
"text never changes opacity" for plain surfaces only (owner decision D-4).

*Before v2.3:*

- Smooth and short: 140 ms for controls, 240 ms for lifts and popovers, 420 ms for sheets, 700 ms
  for an image easing in on hover. One easing family (`cubic-bezier(0.22, 1, 0.36, 1)`).
- Movement only where it explains: a card lifts 2 px on hover, a photograph eases in 4 %, a sheet
  slides from its edge, a live boarding dot breathes.
- Under `prefers-reduced-motion` **and** the site's own reduced-motion setting, every duration
  token drops to zero and nothing moves (`motion-ok:` variant). No scroll-triggered reveals, ever:
  the `h1` and the first content are in the static HTML and never animate in.

## Stop doing

- v2.3: ornaments. No short gold dash before a label, no gold diamond, no gold bar on a box's left
  edge, no gold hairline or underline under a heading or figure. A label or heading stands alone,
  separated by space and weight.
- v2.3: boxes of different heights in one grid. Every box of a listed grid is the same size in both
  languages: reserved lines per slot, `grid-uniform` rows, fixed media ratios; only listing names
  with a full-text target may clamp.
- Beige everywhere. One ivory band per page at most.
- Outline-only cards and icon tiles where a photograph or a real preview belongs.
- Too many labels: eyebrows on every block, numbered section prefixes, three tags on one card.
  One eyebrow per section, one provenance tag per item, words before chips.
- Small headings. If it is the most important thing on the screen, it is big.
- Hairlines as the main way to separate content.
- Hazard stripes that shout. Demonstration data stays labelled on every view that shows it (the
  words never go), but the label is quiet and elegant.

## v2.3 additions (round 14)

- **Critical alert strip.** A server-rendered pink band above the concept banner on every page, for
  `critical` notices only: the octagon, "Alert", one line of text never cut, "Details ›" to the
  notice. Not sticky, not dismissible, no live region. A labelled demonstration alert ("Example
  only", Demo tag) shows what it looks like. Round 15 (D-1): the demonstration shows on the home and
  the notices page only (`MA_DEMO_ALERT=home`, the default; "Critical alerts show here." on phones);
  `MA_DEMO_ALERT=on` brings back the every-page demonstration, `off` hides it. A real critical alert
  still shows on every page in every setting.
- **The board as a timetable.** One row per flight (64 px and one line on desktop, 92 px and three
  lines on phones), the airline's logo in full colour on a white plate first (or its name where
  there is no usable public mark), the whole day in time order in pages of 30 under sticky hour
  dividers that each carry the Demo label. Refreshes update rows in place and never move one.
- **Shops as a store directory.** Equal 3:2 logo tiles in A to Z groups with a sticky A to Z bar,
  quick filters and search. Shop marks in one ink (colour on hover); brands without a usable mark
  show their name in type. Every mark is credited as a trademark of its owner.

## v2.4 additions (round 15): calm structure

The owner asked for "apple type web design". What that means here is Apple's structure, not its
look: no Apple layout, wording or asset is copied.

- **Four doors, then everything.** The header holds four menus (Flights, At the airport, Travel
  guides, Help; Malay: Penerbangan, Di lapangan terbang, Panduan perjalanan, Bantuan), the airport
  button, Search and My journey. Each menu opens a full-width panel that names every destination of
  its category in at most three columns, the first in large type. Items never disappear, so a panel
  keeps its shape whatever airport is chosen. BM / EN sit in the concept banner.
- **Airports are products.** Every airport page carries one sticky local nav: the airport's name (to
  its hub), **Sections** (a panel of every section the airport offers, the same list as the hub's
  grid) and, on desktop, a Flights pill. The header scrolls away above it on airport and corporate
  pages and comes back on the way up.
- **A glance before a choice.** Every level opens with its complete set as equal tiles: the home's
  3 × 3 grid of nine, each hub's sections, Help's nine topics, the company overview's nine pages,
  the Sections panel. A tile is an icon and a name, nothing else (no answer line, no tag, no count).
- **One idea per screen.** Below the first screen, a screen is one headline with one line and one or
  two links, or one tool, or one list. Blocks that follow a level's tiles start on the next screen.
- **Little small print up front.** At most one run of 12 px text and two runs of 14 px secondary
  text per screen; facts in rows read in ink; one provenance tag per row and at most three on a first
  screen; sources in one "Sources and dates" disclosure per page; label definitions and gaps in one
  place (About this prototype).
- **The footer is the directory.** Six columns that name every page type and the index that lists
  the rest; on phones each column is a heading that opens on tap. The legal paragraph is its only
  small print.
- **Complete by construction.** One site tree (`src/lib/nav/site-tree.ts`) drives the menus, the
  phone Menu, the footer, the Sections panel, the hub grids and the pickers, and a test proves every
  page is in it.

## Keep (non-negotiable)

- Every feature, route, piece of content and data source.
- Truthful demonstration labels and provenance tags; the "Concept prototype, not official" notice.
- WCAG 2.2 AA: 4.5:1 text (including over photographs), 3:1 boundaries and focus, visible focus,
  44 px targets on phones, reduced motion, high contrast, forced colours, keyboard use.
- English and Malay; the dark theme; no layout shift; the static-shell rules
  (`docs/engineering/next16-notes.md`, `docs/qa/fixes/round3-performance.md`).
- v1's binding requirements 1, 4, 6, 7, 9 and 10 (brand never a status, solid unset airport state,
  no clipping from 360 px, stylesheet-only theme fallback, dense data tokens, 44 px targets and 3:1
  boundaries on form fields). Requirement 8 (opaque header, no blur) is now the shell team's call:
  a glass header is allowed over a hero only if it keeps the 4.5:1 rule above.
