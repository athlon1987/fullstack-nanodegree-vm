# Round 14 polish X3: shell, typography, alert strip, proportion and visual polish (fix group G3, 13 December 2026)

Spec: `docs/design/round14-spec.md` (binding; "Revised:" rules win); owner decisions D-1 to D-16 (every
default accepted). Twenty items from the lead's review of the integrated build (V1 to V5), in G3's
files: `src/app/globals.css`, the shell, common, home, airport, corporate, coming-soon, help, alerts,
guides, art and design-system components, the ops status, the facility card, the home, airport,
credits, help, corporate and about pages, the dictionaries named in the brief, `src/design-guards.test.ts`
and the round-14 type, proportion, alert and motion specs. Before-build: `.next-r14x3-base`, the
build of `00e863b` (polish X2's commit, HEAD when this step began), port 3701. After-build:
`.next-r14x3` (the eighth build of this step), port 3700. Both `next start` with
`METRICS_STORE=memory` and `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`. Every item was reproduced on
3701 from its evidence and confirmed the same way on 3700 (scripts `repro1.cjs`, `repro2.cjs` and the
small measuring scripts beside them, results `repro*-base.json` and `repro*-after*.json`, screenshots
in `shots/`, all in the scratch folder `r14/polish/X3`). The route table is the before-build's (no
marker changed, A-T12).

## Summary

| Item | Severity | Cause | Fix | Before → after |
|---|---|---|---|---|
| credits-320-one-letter-per-line | blocker | Each credit's facts were a `grid-cols-[auto_minmax(0,1fr)]` list beside a 6rem thumbnail: the longest term ("Photograph in the loop", "Changes") set the term column and the values got what was left | The facts are one column of term-above-value pairs below 24rem of their own column (a container query), two columns (`9rem` terms) from there; under 320 px (200 % zoom) the picture goes above the words | Pixel 7 at 320: values under 60 px wide **5 (en) / 17 (ms) → 0**; under 120 px **158 / 158 → 0** (390: 5 / 17 → 0; 195 px: 158 → 0); sideways scroll at 195 px **52 / 42 px → 0**; words split letter by letter in a value at 320: 137 → 0 (only breaks after a hyphen remain, "colour-/graded") |
| left-edge-bar-notice-card | major | `ops-status.tsx` drew a notice card as `border-l-[3px]` in the severity's tone and no other border; T-T7 and the design guard looked for gold only | A full 1 px outline in the severity's tone (as the other notice cards), the icon chip and the label carry the severity; `CanvasText` outline in forced colours. The guard now fails a left (or start) border of 2 px or more in any colour that the right edge does not share, with a named allowlist; T-T7 flags a solid left bar of 2 px or more in any colour | `/en/kul` and `/ms/kul` (320, 390, 1440, light and dark, the suite's clock) "Aerotrain to the C gates": left 3 px rgb(76,127,217), top and right 0 → **1 px on all sides**; `/en/bki` immigration: 3 px amber → 1 px. Guard: 5 new failing cases, 3 allowed; whole `src/`: 0 hits |
| quick-actions-split-and-unequal | major | On phones three tiles a row while each was at least 6.25rem: a 94 px title line for "Pengangkutan" (96 px at 14/600) and "Penerbangan" at 360; rows were `auto` | Two tiles a row below 8rem each (rem follows the text size; three from about 440 px), titles `overflow-wrap: normal`, `grid-uniform` at every width and, on phones, a two-line title reservation (`slot-2` on the title, its own type style); the grid is `data-proportion="quick-actions"` in P-T1 to P-T7 | Split words at 360 / 390 (ms): "Penerbangan", "Pengangkutan" / "Pengangkutan" → **none** (also `/ms/pen`); rows at 390: en 76 / 93, ms 93 / 111 → **93 / 93 / 93**; ms at 125 %: 94 / 94 / 138 → **138 × 3**; 768: en 135 / 119, ms 135 / 143 → equal |
| leadership-names-split-320 | major | Two columns from a 17.5rem grid: 138 px cards at 320 px, a 108 px name line for "Kamaruzzaman" (126 px at 17/600) | Two columns from 22rem; below that one column of **row tiles** (the portrait 5rem wide beside the words, one container rule in `globals.css`, `[data-leader-tile]`), with reservations measured there (`data-row-lines`); names and titles `overflow-wrap: normal` | Split at 320: "Kamaruzzam/an" (en, ms), "Communica/tions" (en) → **none** (320, 390, 1440); cards at 320: 138 × 392 → 288 × 158 (Board) and 288 × 224 (management); P-T1 and P-T3 pass at 320, 390 and 1440 in both languages |
| malay-corporate-tabs-wrap | major | Ten Malay tabs at 10 px sides (1,002 px) and the way back (171 px) did not fit the 1,144 px band; the list wrapped | One row always: tabs at 8 px sides (the Malay row now fits), and a sideways-scrolling row as the fallback (wider system font, larger text) with an edge fade where more tabs lie, the current tab scrolled into view (`TabsScroller`), the focus ring drawn inside each tab; the 2 px underline and `aria-current` kept | `/ms/corporate/*` at 1280 and 1440: band 88 px, two rows with "Hubungi" alone → **44 px, one row**; English unchanged (one row) |
| footer-email-orphan | major | The footer split addresses only after "@", so "malaysiaairports.com.my" broke anywhere (`overflow-wrap: anywhere`) in a 163 px column | `AddressText` in the footer, now breaking before a dot but never inside the address's ending ("info@" / "malaysiaairports" / ".com.my" at worst); on phones and small tablets the contacts take the grid's whole width | 390 px, en and ms, home, board, outlet page: "malaysiaairports.com.m / y" → **one line** (column 163 → 358 px); 320 and 1440: no word split, nothing overflows |
| home-shop-lone-card | major | The showcase list was always `sm:grid-cols-2` with the first card `row-span-2` | Two columns only for two or more airports; one airport is one wide card | `/en`, `/ms` at 1440: one 237 × 352 card in a 486 px list → **486 × 352**; 768: 347 → 707 px wide; 390 unchanged |
| gateways-unequal-widths | major | `lg:grid-cols-[1.2fr_1.2fr_1fr]`, two columns from `sm` | Three equal columns from 48rem, one below, `grid-uniform`; the grid is in P-T1 to P-T7 and a 768 px check | 1440: 390 / 390 / 325 px → **368 × 3**; 768: two plus one alone → **three of 225 px** |
| strip-forced-colours-author-red | minor | An SVG keeps its own author colour under Chromium's `preserve-parent-color`; the link chevron's forced-colours rule had a lower specificity than its `currentColor` | The octagon `forced-colors:text-[CanvasText]`; the chevron's forced-colours rule on the chevron's own selector, `background-color: LinkText` | Forced colours (light and dark): octagon rgb(176,18,30) → **CanvasText**; Details chevron rgb(176,18,30) → **LinkText** |
| body-paragraph-sizes | minor | Section leads were `type-body sm:text-lg` (19 px with the 17 px tracking); the help callout's paragraph had no utility of its own | Leads: the body size on phones, `type-body-lg` from `sm`; the callout paragraph `type-body-sm sm:text-base`; the facility card's paragraphs already carry `type-body-sm` (the 14 px paragraphs on the facilities and lounges pages are `place-listing.tsx`'s, outside G3: open item) | `type-body` elements computing 19 px at 1440: 5 on `/en`, 2 on `/en/kul`, 3 on `/en/help`, 3 on leadership, guides, 5 on about → **0** on the 13 pages of the new T-T5 test |
| coming-soon-caps | minor | `uppercase tracking-[0.06em]` (badge) and `tracking-[0.08em] uppercase` (section bar) | Sentence case, no tracking, `type-caption` 600 | "COMING SOON" 0.72 px → "Coming soon" / "Akan datang", normal spacing |
| help-heading-hierarchy | minor | Each section of the help centre chose its own heading size | Every h2 of the page one step, `type-display-sm` (a `compact` SectionHeading variant, a heading class on `OfficialLinks` and `ProvenanceLegend`); sub-sections stay h3 | h2 sizes 19, 24, 40, 21, 21, 40, 19, 14 px → **24 px × 8** (390 and 1440, en and ms); page sizes 8 → 7; outline unchanged |
| leadership-cta-and-date-wrap | minor | "Read biography" in a 145 px card; dates with ordinary spaces | The tile's button says "Biography" / "Biodata" on one line; dates joined with no-break spaces at the call sites (`noBreak`, not the shared formatter); the airport's "listing, 5 Dec 2026" the same | "Read / biography" in 29 of 29 tiles (en, every width) → **0**; dates split inside (1 / August 2024, 5 / Dec 2026) → **none** |
| leadership-source-link-line | minor | The official-page link in the sentence was `ExternalLink variant="action"`: inline-flex, a 44 px touch box, no underline | The inline variant: underlined at rest in primary-ink, inline, no touch box (inline links in running text are exempt from 2.5.8) | Line gaps around the link at 390: 32 px → **20 px** as the others; underline none → **1 px** |
| orphan-link-icons | minor | Nothing tied the external-link arrow to the last word | In a link inside running text, `ExternalLink` sets the arrow in a no-wrap span with the last character of its text, wherever that is in the children (`withArrow`): no line can end between the word and the arrow, a long word still breaks where it must; no character is added. Flex links (`action`) were never affected (their arrow is a flex item) and are left as they were | Arrows alone on a line: `/en/kul` 1440: 3, `/en/credits` 1440: 4 (390: 5), `/ms/credits` 390: 48 → **0** |
| empty-gaps-instead-of-not-published | minor | A contact without a note left its reserved lines blank | "Hours and scope not published" / "Waktu operasi dan skop tidak diterbitkan" in the not-published style in the note's slot (help and airport contacts) | Blank note slots: 3 cards on `/help` and 3 on `/kul` (en, ms, 390, 1440) → **0**; heights still equal |
| about-table-and-limits | minor | The shared table cell has a row height and no vertical padding; straight quotes in two strings; the limitations list had `auto` rows | `py-3` on the about tables' cells; curly quotes; `grid-uniform` on the limitations | "Terminal maps" cell 3 px from its hairlines → **15 px** (others 36 to 39); straight quotes 1 + 1 → 0; `/ms` 1440 limitations rows 90 / 115 → **115 × 4** |
| malay-gateway-meta-truncation | minor | The card's place line was `truncate` | The place wraps (never cut), the code joined to the last word with no-break spaces, at caption size so the line keeps its height; on the gateways row the line keeps two lines (`slot-2`), its text at their foot | Cut ("…Kuala Lum…") at 320 / 390 / 768 (ms) and 320 (en) → **never**; titles still line up (the card's words are anchored at its foot) |
| hero-not-identity-tall-windows | minor | The hero's view timeline took its inset from the page's `scroll-padding-top` (header + 1rem, 84 px), so on windows taller than the hero's foot `exit 0%` came 7 px before scroll 0 | `view-timeline-inset: 0px` on the hero: `exit 0%` is its top at the window's top, when it starts to pass under the sticky header; keyframe 0 % still the identity, `motion-ok` only | At scroll 0 after load + 1.2 s: 1920 × 1080, 1440 × 1200, 1280 × 1400, 2560 × 1440: scale 1.00042, words −0.226 px → **identity**; 390 × 844, 1440 × 900 unchanged (identity); scrolled 60 % the picture still grows |
| docs-summary-stale | minor | `round14.md` was last changed in `0aa0fb5` | A polish-round section with re-measured numbers, F1 and F2 decisions, links to the four polish logs and the open items as decisions for the owner | See `round14.md`, "The polish round" |

## Items

### 1. credits-320-one-letter-per-line (blocker)

Reproduced on 3701 with the Pixel 7 profile at 320 × 700 (`repro1.cjs`): every one of the 158 credit
values (`main dl dd`) was under 120 px wide (5 English and 17 Malay under 60 px, "Meandkancil2020"
84 × 40 px at 390); at 195 px (200 % zoom of 390) every value was 0 px wide and the page scrolled
52 px (en) and 42 px (ms) sideways. The cause is the facts list's `auto` term column: the longest
term of each list decides it. The list (`CREDIT_FACTS` in `credits/page.tsx`) is now `grid-cols-1`
and, from 24rem of its own column (`@container` on the words' column), `9rem` terms beside the
values. Each item is image plus words in two columns down to 320 px and one column below that
(`max-[20rem]:grid-cols-1`), so at 195 px the words have the whole width.

After (3700): at 195, 320 and 390 px in both languages no value is under 120 px, no sideways scroll,
and no word breaks inside itself except after a hyphen ("colour-/graded", "Endau-/Rompin"), a normal
break opportunity. New test: `round14-type.spec.ts`, "the footer e-mail address and the credits
values" (195, 320, 390 px, en and ms).

### 2. left-edge-bar-notice-card (major)

Reproduced on 3701 at the suite's clock (18 November 2026, 09:40), when the Aerotrain notice is in
effect: `li[data-ops-service="aerotrain"]` had `border-left: 3px` rgb(76,127,217) and no other border
in both themes; Kota Kinabalu's immigration card the same in amber. The tile is now `rounded-xl
border` in the severity's border token (`border-warning-border` / `border-info-border`), padding
equal on all sides, `CanvasText` in forced colours; the icon chip and the bold "Notice:" / "Planned
from …:" label carry the severity (screenshot `shots/after-ops-1440-en.png`).

The guard (`src/design-guards.test.ts`, T-T6) has a new rule, "left edge bar": a `border-l-2` to
`border-l-8`, `border-s-*` or `border-l-[Npx]` / `[Nrem]` of 2 px or more that no right, end or x
border of the same element matches, in any colour. Its allowlist (`EDGE_BAR_ALLOWED`) names a file
and the exact classes: the journey timeline's dotted rail (spec 2.6, kept), the generic timeline's
dotted rail (`ui/timeline.tsx`, the same thread between steps) and the flight card's dashed
perforation (`flights/flight-status-hero.tsx`, `@3xl:border-l-2 border-dashed`, a divider between its
two halves, `border-t-2` on phones; G1's file, decision 6). A test shows the same rail classes fail in
any other file and a solid bar fails in the timeline's own file. T-T7 (`round14-type.spec.ts`) now
also reports a solid left border of 2 px or more in any colour that the right border does not match;
its control inserts a 3 px blue notice box and finds it.

### 3. quick-actions-split-and-unequal (major)

Reproduced on 3701: `/ms/kul` and `/ms/pen` at 390 split "Pengangkuta|n", at 360 also
"Penerbang|an"; row heights 76 / 93 (en) and 93 / 111 (ms) at 390, 94 / 94 / 138 in Malay at 125 %,
135 / 119 at 768. Measured with the page's own font: "Pengangkutan" is 96.0 px at 14/600 and
"Penerbangan" 88.8 px; a 114 px tile has a 94 px title line. Changes:

- `mode-quick-actions.tsx`: on phones `repeat(auto-fill, minmax(min(100%, 8rem), 1fr))`: two tiles a
  row up to about 430 px, three from 440 (a 110 px title line), and fewer as the text grows (rem).
  `grid-uniform` on the grid at every width; `data-proportion="quick-actions"` (not on the home's
  photograph, where a phone tile is a one-line pill).
- `quick-action.tsx`: the title `[overflow-wrap:normal]` and a `titleClassName`; the grid passes
  `max-sm:slot-2` (on phones the tile is its badge and its title; the hint is hidden). The type
  utility is on the same element, so `lh` is the title's own.

After: no split word at 320, 360 and 390 in either language (`/kul`, `/pen`); every tile 93 px at
320, 360 and 390 (en and ms), 138 px at 125 % (ms), 135 / 143 at 768 (en / ms) and 135 / 159 at 1440
(screenshot `shots/after-quick-390-ms.png`). On a phone the six actions are three rows of two (the
airport page is 118 px longer at 390 px in English: decision 2). Tests: `round14-proportion.spec.ts`
P-T1 to P-T7 on `/kul` and `/pen` (now listing `quick-actions`) and a 768 px check;
`round14-type.spec.ts`, "no word broken inside itself" (ms and en at 320, 360, 390).

### 4. leadership-names-split-320 (major)

Reproduced on 3701: at 320 px the cards were 138 px wide (two columns from 17.5rem), the name line
108 px; "Kamaruzzaman" (126 px at 17/600) split in both languages and "Communications" (110 px at
14/400) in English; the management tiles reserved six title lines below 384 px.

Two columns now start at 22rem of the grid (384 px windows). Below that the grid is one column and
the tile is a row: one rule in `globals.css`, `@container (15rem <= width < 22rem)` on
`[data-leader-tile]`, sets the row, the portrait 5rem wide and the words' 12 px sides, and reads the
row reservations from `data-row-lines` (one rule, not seven range variants: M-T9). Measured with the
page's font at 320, 340, 360 and 383 px in both languages (`leader-lines.cjs`, three portrait widths
tried with `leader-sim3.cjs`): names at most 2 lines (with a 6rem portrait "Ts. Tuan Farezuddeen
Ahmad Tuan Ibrahim" needed 4), Board titles 1, management titles 3 (Malay), the appointment 1. The
slots there: name 2, title 1 (Board) and 3 (management), appointment 1; elsewhere unchanged. Below
15rem (200 % zoom) the tile is a column again. Names and titles carry `overflow-wrap: normal`.

After: no word split at 320, 390 and 1440 (en, ms); cards 288 × 158 (Board) and 288 × 224
(management) at 320 (screenshot `shots/after-leader-320-en.png`); P-T1, P-T3 to P-T7 for the three
leadership grids pass at 320, 390 and 1440 in both languages, P-T2 at 125 % and P-T5 too.

### 5. malay-corporate-tabs-wrap (major)

Reproduced on 3701 (`tabs-geom.cjs`): the Malay tabs at 10 px sides are 1,002 px, the way back
171 px, the band's row 1,144 px: the list wrapped to a second row holding "Hubungi" (nav 88 px). The
desktop row in `corporate-nav.tsx` is now `TabsScroller` (new, `corporate/tabs-scroller.tsx`, a
client wrapper of 30 lines around the server-rendered list): `overflow-x: auto` with the scrollbar
hidden, `scroll-fade-x` (the fade at an edge with more tabs, set on the element's style, so
scrolling re-renders nothing; not drawn in forced colours), `scroll-px-12` so a tab reached by Tab
clears the fade, and the current tab scrolled into view at load. The tabs are 8 px a side (the
underline `after:inset-x-2` follows), which brings the Malay row to 962 px: one row in Chromium with
Inter, and a scrolling row only where a wider font or text does not fit. The focus ring is drawn
inside each tab (`focus-ring-inset`), so the scrolling row cannot clip it. Without JavaScript the
row scrolls, with no fade.

After: `/ms/corporate`, `/ms/corporate/leadership`, `/ms/corporate/contact` at 1280 and 1440: one
row, 44 px, the current tab in view (screenshot `shots/after-tabs-1280-ms.png`). New test in
`round14-type.spec.ts` (en and ms, 1280 and 1440, three pages). The existing underline test (2 px,
the band's ink, CanvasText in forced colours) passes.

### 6. footer-email-orphan (major)

Reproduced on 3701 at 390 (home, board, outlet page; en and ms): "malaysiaairports.com.my" split
inside, in a 163 px column. The footer's own `breakable()` (after "@" and "/" only, then
`overflow-wrap: anywhere`) is gone; the footer uses `AddressText`. `AddressText` (`common/`) now puts
a break opportunity after "@" and "/" and **before** each dot, except inside the address's ending
(`.com.my`, `.my`, `.com`: `addressPieces`, unit-tested), so a line never ends with "com." and a lone
"my". On phones and small tablets (`max-md`) the contacts take the footer grid's whole width. Phone
numbers are left as they are.

After: at 320 and 390 in both languages on the home, the board, the help page and an outlet page the
address is one line (column 288 and 358 px), at 768 and 1440 it wraps only at a seam, and the footer
never overflows. The help and airport contact cards use the same `AddressText`: P-T3 (the value in
its two-line slot) passes at 320, 390 and 1440.

### 7. home-shop-lone-card (major)

`HomeShopDine` drew `grid gap-3 sm:grid-cols-2` for any number of airports; only KLIA has published
outlets, so one 237 px card stood beside an empty column. Now two columns only when there are two or
more, the first card's `row-span-2` likewise, and its photograph's `sizes` follow. After: 486 × 352 at
1440 (screenshot `shots/after-shop-1440-en.png`), 707 × 352 at 768, 358 × 208 at 390; en and ms.

### 8. gateways-unequal-widths (major)

`home-sections.tsx`: `grid-uniform gap-4 md:grid-cols-3`, `data-proportion="gateways"`, `sizes`
"(min-width: 48rem) 33vw, 100vw". After: 368 × 288 three times at 1440, 225 × 288 three times at 768,
358 × 256 one under another at 390 (en and ms). Tests: the home is in `round14-proportion.spec.ts`
(P-T1 to P-T7 at 320, 390, 1440; P-T2, P-T5) and the new 768 px check (equal, and no card alone on its
row).

### 9. strip-forced-colours-author-red (minor)

Reproduced with `forcedColors: 'active'` on `/en/guides`: the strip's octagon computed
rgb(176,18,30) (`forced-color-adjust: preserve-parent-color`, Chromium's default for SVG, keeps an
SVG's own colour) and the Details chevron (`link-action::after`, `forced-color-adjust: none`,
`background-color: currentColor`) the same red, although the link's text was LinkText. The octagon
now takes `forced-colors:text-[CanvasText]`. The `link-action` utility's forced-colours block set
only `forced-color-adjust` on `&::after`, a lower specificity than the chevron's own
`&:not(:has(svg))::after`, whose `currentColor` is the unforced author colour: the block now sets
`background-color: LinkText` on that same selector (the first attempt, on `&::after`, did not win;
re-measured). After: octagon rgb(0,0,0) = CanvasText, chevron rgb(0,0,159) = LinkText, in Chromium's
light and dark forced palettes (`shots/strip-forced-*-3700.png`). New tests in
`round14-alert.spec.ts` (light and dark); A-T9's contrast pairs and the existing forced-colours,
high-contrast and print tests pass.

### 10. body-paragraph-sizes (minor)

T-T5 reads "body paragraphs" as elements with `type-body` and `<p>` without a `type-*` utility, and
expects 17 px. Reproduced at 1440 (`repro2.cjs`, "sizes"): every section lead (`SectionHeading`'s
`type-body … sm:text-lg`) computed 19 px: 5 on `/en`, 2 on `/en/kul`, 1 on `/en/pen`, 3 on
`/en/help`, 3 on leadership, 3 on guides, 5 on about. The lead is now the body's own size on phones
(inherited) and `type-body-lg` from `sm` (19 px with its own tracking): one scale step per width.
The help page's callout paragraph has `type-body-sm sm:text-base`, the callout's own sizes.

On `/kul/facilities` and `/kul/lounges` the 14 px paragraphs without a utility (234 and 21 at 1440:
"Hours not published", "Satellite Building", "Show on the floor plan") are the place cards of
`facilities/place-listing.tsx` (`type-body-sm` on the card, paragraphs inheriting it). That file is
outside G3 (only `facility-card.tsx` is G3's, and its paragraphs already carry `type-body-sm`):
open item 1. New test: `round14-type.spec.ts`, "body paragraphs (T-T5)", on 13 pages (both projects).

### 11. coming-soon-caps (minor)

`ComingSoonBadge` (`coming-soon-page.tsx`) and the section bar's caption (`airport/section-nav.tsx`)
are `type-caption` 600 in sentence case without tracking; the dictionaries already said "Coming soon"
and "Akan datang". After: `/en/pkg`, `/ms/pkg`, `/en/pen` at 1440 and 390: "Coming soon" /
"Akan datang", `text-transform: none`, letter-spacing normal. New test in `round14-type.spec.ts`.

### 12. help-heading-hierarchy (minor)

Reproduced at 1440: the help centre's h2s were 19 (the call card), 24, 40, 21, 21, 40, 19 and 14 px
("How to read this guidance"). Now every h2 is `type-display-sm`, 24 px: `SectionHeading` has a
`compact` variant, `OfficialLinks` and `ProvenanceLegend` take a heading class (their defaults are
unchanged elsewhere), and the call card's h2 is 24 px in its `card` layout. Sub-sections (topic
cards 21 px, escalation steps 19 px) stay h3. After (390 and 1440, en and ms): eight h2 at 24 px;
type sizes on `/en/help` 12, 14, 17, 19, 21, 24, 64 (was 8 with 40). New test in
`round14-type.spec.ts`.

### 13. leadership-cta-and-date-wrap (minor)

"Read biography" (≈ 120 px plus the arrow at 17 px) wrapped in every tile at every width in English.
The tile's button now says "Biography" / "Biodata" (`corporatePages.leadership.bioShort`; the Malay
keeps the page's word "biodata"; the corporate About page's two row cards keep "Read biography") and its
label is `whitespace-nowrap`; the button's name is still "Biography: {name}". Appointment dates are
joined with no-break spaces where they are shown (`noBreak()` in `common/no-break.ts`, used by
`leader-card.tsx` and the airport page's "listing, 5 Dec 2026"); `src/lib/time` is untouched. After:
0 of 29 labels wrap; "Appointed" may wrap before the date, never inside it (P-T3: the appointment's
two-line reservation holds at 390 and 1440, one line in the row tiles). `corporate.spec.ts` follows
the new name.

### 14. leadership-source-link-line (minor)

The official-page link in each source note was `ExternalLink variant="action"` (`link-action`:
inline-flex, 44 px tall on phones, no underline). It is now the default inline variant (`link`:
`primary-ink`, a 1 px underline at rest, inline); WCAG 2.5.8 exempts a link inside a sentence. After
at 390: the lines around it are 20 px apart as the others (was 32 px), underlined (screenshot
`shots/leader-note-3700.png`).

### 15. orphan-link-icons (minor)

`ExternalLink` now joins the arrow to the last character of the link's text in its inline variant
(the `action` variant and any link with a flex class are left as they were: there the arrow is a flex
item of its own, which never wraps away from the words, and splitting the text would make two flex
items with a gap, "feedback sit e", as an intermediate build showed): `withArrow` walks the
children from the end (a string, an array, or an element's own children, as a `<span lang>` title or
`AddressText`'s pieces arrive from a Server Component) and puts that character and the arrow in a
`whitespace-nowrap` span. A line can then never end between the last word and the arrow, so the word
moves to the next line with it, while the rest of a long word (a file name, an address) keeps its own
break opportunities. The arrow keeps `aria-hidden` and the "(opens in a new tab)" text follows.
Two earlier versions were replaced: a word joiner (U+2060) before the arrow fixed the wrapping
(checked first in the before-build's DOM, `wj.cjs`: 4, 48 and 3 orphans → 0) but the invisible
character was part of the link's text (`round14-logos` L-T2 compares the typeface line exactly, and a
copied address would carry it); the whole last word in the no-wrap span made a long word unbreakable
("(airports.malaysiaairports.com.my)" ran the parking page to 530 px at 320 px and 125 % text,
`shell.spec.ts` A-16; the credits page to 199 px at 195). Unit test `external-link.test.tsx`. After: 0
orphans on `/en/kul` and `/ms/kul` (390, 1440), `/en/credits` (390, 1440), `/ms/credits` (390),
`/en/help` (390, 1440); the parking page 320 px wide at 320 px and 125 %, the credits page 195 at 195.
New test in `round14-type.spec.ts`.

### 16. empty-gaps-instead-of-not-published (minor)

"General enquiries and feedback", "KLIA Terminal 1 and corporate office" and "MYairports mobile app"
have no note in the content. Their note slot now says "Hours and scope not published" / "Waktu
operasi dan skop tidak diterbitkan" (`common.labels.contactNoteNotPublished`) with the dashed-circle
icon, `data-not-published` and `ink-2`, the site's not-published style, in the help centre's cards
(`ContactView.noteMissing`) and the airport's. After: no blank note on `/help` or `/kul` (en, ms,
390, 1440); heights equal (P-T1, P-T3; screenshot `shots/after-help-contacts-1440-en.png`).

### 17. about-table-and-limits (minor)

The shared `Td` has a row height and no vertical padding, so a three-line cell sat 3 px from its
hairlines. The about page's cells (both tables) add `py-3` (the row header already had it): "Terminal
maps" 15 px from its hairlines at 1440 (single-line cells 36 to 39 px, their row's height). The
critical-alert row reads “Example only” / “Contoh sahaja” with curly quotes. The limitations list is
`grid-uniform`: at 1440 in Malay every row 115 px (was 90 / 115); on a phone every box is as tall as
the tallest (decision 12).

### 18. malay-gateway-meta-truncation (minor)

The destination card's place line was a flex row with a `truncate` name and a 14 px code. It is now
one wrapping line at caption size ("Lapangan Terbang Antarabangsa Kuala Lumpur · KUL"), the code an
`abbr` at the line's own size (a 14 px inline code made a two-line place taller than its
reservation), joined to the last word by no-break spaces so it never wraps alone. On the gateways row
it is `slot-2` with its text at the slot's foot. Never cut at 320, 390, 768 or 1440 in either
language (screenshots `shots/after-gateways-*-ms.png`); at 768 the Malay place takes three lines
there, above a title that still lines up with its neighbours'.

### 19. hero-not-identity-tall-windows (minor)

`hero-scan.cjs` on 3701 at 1920 × 1080: the words' progress was 0.007 at scroll 0, 0.085 at 77 (the
hero's top at the window's top) and 1.0 at about 990: the range had started 7 px before scroll 0. A
view timeline's inset defaults to `auto`, which takes the scroll container's `scroll-padding`, here
`calc(var(--spacing-header) + 1rem)` = 84 px, so `exit 0%` (for a hero shorter than the window, its
top at the inset edge) came while the hero's top was at 84 px; the hero starts at 77 px under the
strip and banner. `view-timeline-inset: 0px` on `[data-hero-under-header]` (tried in the before-build's
page first, `hero-try.cjs`) puts `exit 0%` at the hero's top reaching the window's top (scroll 77 on a
desktop, 90 on a phone), the moment it begins to pass under the sticky header; the effect then runs
until its foot leaves. After: identity at scroll 0 at 390 × 844, 1440 × 900, 1920 × 1080, 1440 × 1200,
1280 × 1400 and 2560 × 1440; scrolled to 60 % of the hero the picture is above 1.005. M-T13's new
case covers 1920 × 1080, 1440 × 1200, 1280 × 1400, 2560 × 1440 and 1440 × 900.

### 20. docs-summary-stale (minor)

Measured first (below), then written: `round14.md` has a section "The polish round (9 to 13 December
2026)" with the current numbers, the F1 and F2 decisions in short, links to `round14-polish.md` and
the three G fix logs, and the open items as decisions for the owner.

## Files

| Path | What |
|---|---|
| `src/app/globals.css` | `link-action`'s forced-colours chevron (LinkText); the hero's `view-timeline-inset: 0px`; the leadership row tile (`[data-leader-tile]`, one container rule) |
| `src/components/flights/ops-status.tsx` | Notice tile: a full 1 px outline in the severity's tone |
| `src/design-guards.test.ts` | Rule "left edge bar" (any colour, 2 px or more), `EDGE_BAR_ALLOWED`, `Rule.allow`; cases |
| `src/components/home/mode-quick-actions.tsx`, `src/components/common/quick-action.tsx` | 8rem phone tiles, `grid-uniform`, `data-proportion`, title `overflow-wrap: normal`, `titleClassName` (`max-sm:slot-2`) |
| `src/components/corporate/leader-card.tsx`, `bio-toggle.tsx`, `src/app/[lang]/corporate/leadership/page.tsx` | Row tiles below 22rem, row reservations, `overflow-wrap: normal`, "Biography" on one line, dates `noBreak`; the source note's link inline; two columns from 22rem |
| `src/components/corporate/corporate-nav.tsx`, `tabs-scroller.tsx` (new) | One scrolling row of tabs with fades; 8 px sides; inset focus ring |
| `src/components/shell/site-footer.tsx`, `src/components/common/address-text.tsx`, `address-text.test.ts` (new) | Footer addresses through `AddressText`; contacts full width on phones; `addressPieces` keeps the ending whole |
| `src/components/home/home-sections.tsx`, `destination-card.tsx` | Gateways three equal columns; the shop card alone is wide; the place line wraps |
| `src/components/alerts/alert-strip.tsx` | The octagon in CanvasText in forced colours |
| `src/components/common/section-heading.tsx` | Lead `sm:type-body-lg`; `compact` variant |
| `src/app/[lang]/help/page.tsx`, `src/components/help/contact-list.tsx`, `help-views.server.ts`, `official-links.tsx`, `src/components/common/provenance-legend.tsx` | One h2 step; the callout paragraph's sizes; "not published" note lines; heading classes |
| `src/components/coming-soon/coming-soon-page.tsx`, `src/components/airport/section-nav.tsx` | Sentence-case "Coming soon" |
| `src/components/common/external-link.tsx`, `external-link.test.tsx` (new) | The arrow joined to the last character of the text (`withArrow`) |
| `src/components/common/no-break.ts` (new), `src/app/[lang]/[airport]/page.tsx` | `noBreak()`; the airport's contact notes and glance date |
| `src/app/[lang]/credits/page.tsx` | Facts stacked below 24rem; items stacked under 320 px |
| `src/app/[lang]/about-this-prototype/page.tsx` | Cell padding; uniform limitations |
| `src/lib/i18n/en.ts`, `ms.ts`, `features/corporate.ts` | `contactNoteNotPublished`; `bioShort`; curly quotes |
| `e2e/round14-type.spec.ts`, `round14-proportion.spec.ts`, `round14-alert.spec.ts`, `round14-motion.spec.ts`, `corporate.spec.ts` | Tests below |

## Measurements

| Check | Before (3701) | After (3700) |
|---|---|---|
| First-load CSS, both stylesheets, `gzip -9 -c` as X2 measured it (M-T9 ≤ 41,267 B) | 41,133 B (40,784 + 349) | **41,249 B** (40,900 + 349): +116 B, 18 B under. Without the file name in the header (`gzip -9 <`), as F2: 41,097 → 41,213 (54 under). Node's zlib at level 9 compresses the same files to 41,292 → 41,410: by that measure the before-build was already over (decision 10) |
| CSS rules added / removed (final build against the before-build) | — | 18 added (2,326 B raw: the leadership row tile's one container rule with six selectors, the phone grids, the tabs row, the credits facts, `sm:type-body-lg`, the forced-colours chevron, the hero's inset), 12 removed (1,507 B: the notice tile's left border, the old grid columns, the tracking). The first draft (seven range variants for the row tile, `max-sm:type-body`, `md:grid-uniform`, an `overline` utility made from a word in a comment) was 141 B over M-T9 and was rewritten |
| First-load JS (`scripts/qa/first-load-js.mjs`, gzip, final build) | board 217.0, My journey 229.4, shop-dine 207.8, home 205.0 KB | Corporate pages +0.50 KB (`TabsScroller` and `withArrow`), `/terms` +0.53, `/privacy` −0.45, the median route +0.25 (`withArrow` in `ExternalLink`): board **217.2**, My journey **229.6**, shop-dine **208.0**, home **205.3** KB, each within its budget (D-13, spec 7.3); routes over the 170 KB content budget 38 of 50, as before (none newly over) |
| Route table (A-T12) | — | identical markers |
| Type sizes, 1440 (`repro2.cjs`) | `/en/help` 8 | `/en/help` 7; others unchanged (≤ 8) |

## Tests

| Check | Result |
|---|---|
| `npx tsc --noEmit`, `npx eslint` | 0 errors, 0 problems |
| `npx vitest run` | **72 files, 1,073 tests pass** (X2: 70, 1,066): `address-text.test.ts` (3), `external-link.test.tsx` (3) and the guard's allowlist test |
| `round14-type`, `round14-alert`, `round14-motion`, `corporate`, both projects, three workers (third build) | 349 passed, 0 failed, 11 skipped |
| `round14-proportion`, desktop (sets its own widths), second build | 64 passed, 1 failed: leadership at 320 (the row tiles' first reservations); fixed by the measured ones, see the whole run |
| Whole suite, both projects, three workers, final build (`e2e-whole4.log`) | **1,420 passed, 0 failed**, 194 skipped (the projects' own skips), 39.7 min. Three earlier whole runs (builds 5 to 7) were stopped when they showed the external-link regressions told in item 15 (L-T2's exact text with the word joiner; a long last word that could not break; split link names in flex links), each fixed and the suite started again |
| New tests | `round14-type`: T-T7 any-colour left bar (and its control); words never broken (quick actions, leadership, footer, credits); external-link arrows; help h2 step; "Coming soon" case; corporate tabs one row; T-T5 on 13 pages. `round14-proportion`: `quick-actions` on `/kul` and `/pen`, `gateways` on the home, a 768 px check. `round14-alert`: forced-colours octagon and chevron (light, dark). `round14-motion`: M-T13 on tall windows. Unit: `addressPieces`, `noBreak`, the guard's rule and allowlist |
| The X3 tests on the before-build (`-g "polish X3"`, four specs, both projects, 3701) | **25 failed**, 15 passed (T-T5 pages with no section lead; phone runs of checks that hold there), 6 skipped |
| F-T12 alone, desktop, 8 repeats, one worker | **8 of 8** |
| Two one-off failures in the stopped runs, repeated 10 times each with three workers | `guides.spec.ts:24` (axe reads a section lead mid-reveal after a filter) and `map.spec.ts:195` (axe reads a lounge card mid-fade): 3 and 1 of 10 fail on the final build, **2 and 2 of 10 on the before-build**: pre-existing, open item 3 |

## Decisions for the owner

1. **Leadership under 384 px is a list of row tiles** (a 5rem portrait beside the name, title and
   appointment) instead of two 138 px columns. Two columns from 384 px as before; under 240 px of grid
   (200 % zoom) one column of full-width portraits.
2. **Quick actions on phones are two a row** (three from about 440 px) with a two-line title
   reservation: the airport page's quick actions are 295 px tall at 390 in English (was 177: two rows
   of three, 76 and 93 px). The alternative, shorter Malay labels, cannot help "Penerbangan" at 360.
3. **"Biography" / "Biodata"** on the tile's button (the Malay keeps the site's word "biodata", not
   "biografi"); "Read biography" stays on the corporate About page's two row cards.
4. **"Hours and scope not published"** / "Waktu operasi dan skop tidak diterbitkan" on a contact
   without a note (spec 4.2 item 2), rather than a blank slot or top-aligned content with space above
   the sources.
5. **One heading step on the help centre**: every section h2 is 24 px, so "Browse by topic" and
   "Contact Malaysia Airports" came down from 40 px. The alternative, 40 px for all, would put a
   40 px heading over the provenance legend.
6. **The design guard's allowlist** has three entries: the journey timeline's dotted rail (the spec's
   kept state), the same dotted rail of `ui/timeline.tsx`, and the flight card's dashed perforation in
   `flights/flight-status-hero.tsx` (G1's file: a divider between two halves, not an edge bar). If the
   owner wants it gone, G1 can draw it 1 px (`@3xl:border-l`).
7. **Corporate tabs at 8 px sides** with a scrolling row as the fallback (the fade marks more tabs).
   In Chromium with Inter both languages fit at 1280 and 1440; with San Francisco (a little wider) the
   Malay row may scroll by a few pixels at 1280.
8. **Credits under 24rem of column**: each term above its value; under 320 px the picture above the
   words.
9. **Gateways at 768**: three columns of 225 px; the Malay place takes three lines there.
10. **M-T9 is met with 18 B to spare** (`gzip -9 -c`, as X2) or 54 B (`gzip -9 <`, as F2). Node's
    zlib compresses the same files about 160 B larger, by which the before-build was already over;
    the budget's measure should be fixed to one tool. The next change to the stylesheet will need
    bytes found elsewhere.
11. **Section leads** are the body size (17 px) on phones and 19 px from 640 px, `type-body-lg`.
12. **The about page's limitations are equal on phones too** (every box as tall as the tallest of the
    seven: about 250 px more at 390), as every other grid of boxes.

## Open items

1. **T-T5 on the facilities and lounges pages**: `facilities/place-listing.tsx` (outside G3) sets
   `type-body-sm` on each place card and leaves its paragraphs without a utility (234 on
   `/kul/facilities`, 21 on `/kul/lounges` at 1440): either `type-body-sm` on each paragraph (the
   owner of that file) or T-T5 worded to accept a card's own size. The new T-T5 test leaves those two
   pages out and says why.
2. **San Francisco**: the tile, tab and name widths here are Inter's; the reservations carry about
   5 % room, not measured on an Apple device.
3. **Two axe checks that race a reveal** (pre-existing, same rate on the before-build): the guides
   hub after a filter (`guides.spec.ts:24`: a group that moves into the window reveals, and axe reads
   its lead mid-fade) and the facilities directory after a filter (`map.spec.ts:195`, which already
   waits for `[data-reveal]` blocks but not for a card's own fade). Both pass inside the whole run;
   repeated in parallel they fail 2 to 3 times in 10. The guides test could wait for the window's
   reveals as the map test does.
</content>
</invoke>
