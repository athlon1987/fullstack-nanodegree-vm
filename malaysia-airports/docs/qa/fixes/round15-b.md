# Round 15, stream B fix log (airports, sections, pickers, directory, flights)

Spec: `docs/design/round15-spec.md` (binding; its section 10 wins over older text; the four accepted mockup deviations
win over the spec). Owner decisions D-1 to D-18: every default accepted (spec 9.2). Stream B owns the files listed
under B in spec 7.2. Each step appends its own section below.

## B1 + B3: the airport local nav, the Sections panel and the hub templates

13 December 2026. Working copy `/home/user/r15-b/malaysia-airports`, branch `r15-b` (from S0's last commit `a5472a6`).
Build `NEXT_DIST_DIR=.next-r15b1 npx next build` (seven builds while iterating; the last one, build 7, is the one measured and tested below), served by
`next start -p 3730` (`METRICS_STORE=memory TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`, `MA_DEMO_ALERT` unset).
Mockups compared: `kul-phone.png`, `kul-phone-full.png`, `kul-desktop.png`, `transport-sections-phone.png`,
`transport-sections-desktop.png`.

### Files

New (all stream B's under spec 7.2):

| File | What |
|---|---|
| `src/components/airport/local-nav.tsx` | `AirportLocalNav` (client): the airport's name (to the hub, `aria-current` on the hub), the terminal as plain text when `?t=` sets one, **Sections** (`aria-expanded`, `aria-controls`, `aria-haspopup="dialog"`), the desktop **Flights** pill (filled on the board). Nothing but the name where the airport offers no section (LN-1d). Drawn from `airportNav(slug, useNavData())`. |
| `src/components/airport/sections-sheet.tsx` | **`SectionsSheet`** (exported for A4): props `airport`, `terminal`, `currentPath`, plus the open state its trigger owns (`open`, `onClose`, `id`, `triggerRef`, optional `onChangeAirport`). "{Airport} · Overview ›", the offered sections as `TileGrid` tiles in display order, the Meeting row where the page exists, "Change airport ›". Phones: a modal sheet (everything outside the bar `inert`, the page does not scroll behind it, `aria-modal`). Desktop: a full-width flyout without a focus trap (outside click and focus leaving close it). Focus moves to the first link on open; Escape and the dim close it and return focus to the trigger; any link closes it. |
| `src/components/airport/meeting-row.tsx` | `MeetingRow`: the one-line "Meeting someone at KLIA ›" card, shared by the hub and the panel. |
| `src/components/airport/hub-facts.ts`, `hub-facts.test.ts` | **`hubFacts(slug, t)`** and its types (`HubFact`, `HubFactRecord`, `HubFactSpec`, `HUB_FACT_SPECS`, `HUB_FACTS_MAX`), with 9 unit tests (HO-T4). |
| `src/components/airport/hub-live.tsx` | `HubClock` ("{time} airport time", no shift when the clock arrives) and `HubStatusLine` (one sentence and "Details ›" while an advisory or warning of the airport is in effect). |
| `src/components/flights/departures-preview.tsx` | **`DeparturesPreview`** (exported for A6): heading ("Next departures." on hubs, `heading="at"` "Departures at KLIA" for the home with `follow`), one Demo line, the next 5 departures in the round-14 `FlightRow`, "All KLIA departures ›"; `data-block="departures-preview"`. |
| `e2e/round15-airport.spec.ts` | LN-T1 to LN-T4 and LN-T6 (airport part), PG-T2, PG-T4 / HO-T3 for the three hub templates, BU-6g, CLS-T2 and RM-T1 for the panel, LG-T3 for tiles and the local nav, AX-T1 / AX-T2 (airport part). |

Changed: `src/app/[lang]/[airport]/layout.tsx` (the local nav replaces round 14's band and tab strip; `NavDataProvider`;
`<PageType type="airport" />`), `src/app/[lang]/[airport]/page.tsx` (the hub, rewritten: full, short and directory-only
templates), `src/app/[lang]/[airport]/shop-dine/page.tsx` (one line: `<PageType type="directory" />`),
`src/app/styles/r15-b.css` (the local nav, the Sections panel, the hub row link, the hub photograph's scrim),
`src/lib/i18n/features/airport.ts` (the stream's strings, EN and MS), `src/components/flights/ops-status.tsx` (its
"Official contacts" link pointed at the hub's removed contact cards, `/{a}#airport-contacts`; it now goes to
`/help/contact`, the one contact page), and four of the stream's own specs: `flight-round5.spec.ts` (waits for
`[data-local-nav]` instead of round 14's compact airport bar), `layout-round4.spec.ts` (a word next to a soft hyphen is a hyphenation point, not a mid-word break),
`round14-board.spec.ts` (the local nav counts as sticky cover over the board) and `flights.spec.ts` (axe runs with the
page at the top; decision 20).

No longer used (left for I2 to delete, spec 7.4): `src/components/airport/airport-header.tsx`, `airport-bar.tsx`,
`section-nav.tsx`, `airport-title.tsx` (`SyncAirportContext`), `airport-flight-tools.tsx`,
`airport-flight-tools-lazy.tsx`, `airport-flight-search.tsx`, `ops-line.tsx`; and stream A's
`src/components/shell/route-airport-chip.tsx`, whose only caller was `airport-header.tsx`.

### What the pages do now

**Every page under `/[airport]`** (hub, sections, coming-soon pages, outlets, flight details) has one
`<nav data-local-nav aria-label="{Airport} sections">`: 48 px on phones, 52 px from 48rem, sticky under the header
(the shared rule), the header scrolling away above it (`data-page-type="airport"`; the shops directory declares
`directory`). The flight detail page gains the bar (it had no airport navigation in round 14). Round 14's band, its
code chip, clock, terminal chips and the 9-pill tab strip are gone from every airport page.

**The hub** (spec 3.3 to 3.5), one template chosen by the number of offered sections:

| Template | Airports | Blocks (DOM order, `data-block`) |
|---|---|---|
| Full (3 or more) | KUL 8, PEN 6, BKI 6 | `hub-title` (desktop: the still photograph, 400 px, title over the scrim; phones: a plain block) · `hub-grid` (visually hidden h2 "Everything at …", tiles, the Meeting row) · `departures-preview` · `not-yet` (PEN, BKI) · `good-to-know` · `closers`: About (closed, `data-about`), Sources and dates (closed, `#hub-sources`), the credits line (desktop, where the photograph is shown) |
| Short (1 or 2) | KCH (Flights, Transit), LGK, SZB and 15 more (Flights) | `hub-title` · `hub-grid` · `departures-preview` · `not-yet` · `closers`: About (with "Where to check today"), Sources |
| Directory only (0) | PKG and 17 more | `hub-title` (type and place) · `directory-only`: the honest sentence with "What we have so far ›", "Where to check today" (`data-where-to-check`: official site ↗, group line), the full guides (`data-full-guides`: KLIA · Penang · Kota Kinabalu, computed) · `closers`: About (code and location, tagged), Sources |

Gone from the hub (spec 4.4): the eyebrow, the hero's terminal switch and "All airports", Find a flight and its Try
chips, the tab strip, "At a glance", "Services now", "Notices for KLIA", "Explore KLIA", "What do you need at KLIA?",
"Services you can book" (Fast Track stays on Facilities), the five contact cards (the airport's own contacts are in
About; "All contacts ›" goes to `/help/contact`), the hub video and its Pause control.

**Good to know** (`hubFacts`): each row names its record; the words and figures are the record's, set in a sentence
frame from the dictionary; the tag is the record's provenance.

| Hub | Rows (English) | Record (provenance) | Link |
|---|---|---|---|
| KUL | KL Sentral in 28 min by KLIA Ekspres: RM 55, RM 65 from 1 Jan 2027 | `kul-klia-ekspres` (estimated); the date is `kul-klia-ekspres-fare-rise-2027.appliesFrom` | `/kul/transport` |
| | Long Term Car Park: at most RM 32 a day | `kul-long-term-car-park` (official) | `/kul/parking` |
| | Changing terminals means leaving the secure area | note `kul-inter-terminal-landside` (official) | `/kul/transport#between-the-terminals` |
| PEN | Bus 401E to George Town and Balik Pulau | `pen-bus-401e` (official; no fare is published, so the row is the option's name) | `/pen/transport` |
| | Premium Parking: at most RM 76 a day | `pen-premium-parking` (estimated) | `/pen/parking` |
| BKI | KK Sentral bus terminal by BAS.MY bus S07: RM 1.40 | `bki-bus-s07` (estimated) | `/bki/transport` |
| | Flying from Peninsular Malaysia? Sabah has its own immigration check | notice `bki-sabah-immigration-from-peninsular` (official, `info`) | `/bki/transit` |

### Decisions taken (spec "should" items and gaps)

1. **Tags follow the record (HO-T4 over the spec's example).** Spec 3.3 prints "[Official]" beside the KLIA Ekspres
   fare and "[Estimated]" beside the long-stay figure; the records say the opposite (`kul-klia-ekspres` is
   `estimated`: the 28 minutes come from a travel guide; `kul-long-term-car-park` is `official`). HO-T4 ("its tag
   equals the record's provenance") is the binding test, so the rows carry the records' tags. The long-stay row names
   the car park ("Long Term Car Park: at most RM 32 a day") rather than "Long stay", so the words are the record's.
2. **Curated rows, not a picker.** `HUB_FACT_SPECS` names the records per full hub (spec 3.3 names them). A row whose
   record disappears, or whose page the airport stops offering, drops out by itself; short and directory-only hubs
   have no block. Penang's 401E has no published fare, so its row is the option's name; Penang and Kota Kinabalu have
   2 rows (no third fact that is not already a notice or a duplicate).
3. **The fare date comes from the fare notice** (`appliesFrom`), the one structured date for the rise; the two fares
   are the option's own two destinations. The sentence reads correctly before and after 1 January 2027.
4. **The status line** shows only an `advisory` or `warning` notice of the airport that is in effect (a critical one
   is the alert strip's, and would otherwise show twice, BU-6f; a standing `info` notice, such as the Sabah rule or the
   fare rise, is not news and would sit there forever). No hub has one today (the Aerotrain advisory ended on
   1 December), so nothing renders; the notice in effect at the build is drawn in the static HTML and the clock
   decides after hydration.
5. **Visiting an airport page no longer sets the remembered airport** (spec 2.3: "visiting an airport page does not
   change it"): `SyncAirportContext` and `RouteAirportChip` are no longer rendered. Until A4 lands, round 14's header
   says "Choose airport" on airport pages; A4 makes it the quiet "Change".
6. **The terminal in the local nav is the URL's** (`?t=T1`), the terminal the page is showing; the remembered
   terminal is not shown where the page shows all terminals. The Sections panel keeps `?t=` on its section links (the
   `terminal` prop), so a terminal chosen on the board travels to the map; with no terminal the panel's links equal the
   hub's link for link (LN-T2).
7. **One overlay kind.** The panel is `data-overlay="panel"` at both widths (S0 suggested `sheet` on phones): it drops
   from the bar, and S0's `sheet` state rises from below, which read as the wrong direction. The phone's modal
   behaviour (inert page, `aria-modal`, scroll lock) is separate from the motion.
8. **Modal by `inert`, not `<dialog>`.** A top-layer `<dialog>` would make the bar itself inert, so "Sections ^" could
   not close the sheet; instead every sibling on the way from the bar to `<body>` is made `inert` while the phone sheet
   is open (focus stays in the bar and the panel), and restored on close.
9. **The desktop photograph is art-directed** with `<picture>`: the optimised source only from 48rem, a 1 × 1 pixel
   below, so phones never fetch it (the hub's phone screen has no image, spec 3.3). It is the KLIA clip's poster frame
   (`klia-approach`), else the airport's photograph (`heroForAirport`); its credit line ("Video: Meandkancil2020
   (CC BY-SA 4.0) · Credits ›", `PageCredits`) shows where the photograph shows (desktop).
10. **`DeparturesPreview` reuses `previewFlights`** from `src/components/home/preview-filter.ts` (stream A's, imported,
    not edited), so the home and the hubs pick the same "next" departures. The list keeps the height of 5 rows on a
    quiet night (no shift below it). Rows carry **no save toggle** (the mockup draws one): five toggles made the phone
    hub's first screen 21 choices against BU-2's 19, and saving belongs to the board and the flight page. On desktop the
    rows use the board's wide 64 px layout across the container (no 47.5rem cap), which took 140 px off the desktop
    hub (BU-1). The Demo line is
    `DemoDataBanner attached compact` (on desktop it reads "Demonstration data · Simulated, not live. Do not use this
    data to plan travel. About this prototype", the shared component's wide form; the mockup's shorter line is its
    phone form).
11. **The "Not in this prototype yet" line** is 14 px secondary text with one link ("What we have so far ›" to
    `#gaps-{code}`, or `#gaps`), placed **after the departures on every template** (spec 3.4's place for short hubs;
    spec 3.3 draws it under Penang's Meeting row). Under the Meeting row it sat on the first phone screen beside the
    Demo line's "About" link, two links to the same page (BU-6e), and added a choice to the first screen (BU-2); after
    the departures it is still seen before Good to know. The directory-only hub's honest sentence carries the same link
    (LN-T6: every hub with missing sections links its gaps once).
12. **The clock keeps its separator**: "· 04:51 airport time" never breaks after the dot (it did in Malay at 390).
13. **`data-airport-page`** stays on the layout's `display: contents` wrapper (a phone breadcrumb rule still reads it);
    its round-14 `--spacing-sticky` overrides are gone (S0's `--sticky-stack` per page type does that now).

14. **Tiles take their visible label as the name** (`<Tile name={label}>`, no `aria-label`): S0's `Tile` builds an
    `aria-label` with the soft hyphens stripped, and axe reads that as a label that does not match the visible text on
    the Malay tiles, whose labels carry soft hyphens (U+00AD) for long words (label-content-name-mismatch). Without `aria-label` the name is the text itself.
15. **The closing blocks are one group.** About, Sources and dates and the credits line sit in one
    `data-block="closers"`; the directory-only hub's sentence, where-to-check and full guides sit in one
    `data-block="directory-only"`. Pangkor's page counted 8 to 9 groups against BU-2a's 4 when each was its own block; it
    is 4 now (shell, directory-only, closers, footer). The About rows carry `data-row`, so a tag counts against its own
    row (BU-6b), not against the whole disclosure.
16. **The clock's placeholder is not faded.** Before the time arrives the place line shows "UTC+8" at full secondary
    colour (it was at 60 % opacity, which failed colour contrast in axe); an invisible "00:00" holds the width, so
    nothing moves when the time replaces it.
17. **Reduced motion inside the local nav.** The global reduced-motion rule shortens transitions to 0.01 ms but leaves
    `transition-property: all`, so the Sections chevron still started a (tiny) transition that RM-T1 counts; `r15-b.css`
    sets `transition-property: none` for everything in `[data-local-nav]` under both reduced-motion sources (the
    media query and the site's own setting).
18. **"Official contacts" on the operations line** pointed at the removed hub contact cards (`#airport-contacts`); it
    goes to `/help/contact` now (the one contact page; the airport's own contacts are in the hub's About).

19. **One type size less on desktop.** The local nav's name stays 19 px from 48rem (it was 21 px), so a hub uses 6
    sizes at 1440 as at 390 (BU-8's "should": at most 6 on hubs; it was 7: 12, 14, 17, 19, 21, 40, 48).
20. **axe on the flight page runs at the top of the page** (`flights.spec.ts`). The flight page now has the sticky
    local nav (LN-1a); after the Follow journey the page is scrolled and the Demo line's "About this prototype" link
    sits under the sticky bars, which axe reports as an obscured target (`target-size`). Nothing is wrong with the
    link (32 px, 44 px on touch); the helper scrolls to the top before axe, as the airport-page axe checks run.

### Measurements

`scripts/qa/round15-budgets.mjs` on build 7 (`--pages=/kul,/pen,/bki,/kch,/pkg --langs=en,ms --widths=390,1440`;
`/lgk` measured on build 6, the same as `/kch`). The header and footer are still round 14's (A4 and A's footer are
not in this branch): the footer measures 1,818 px (EN) and 1,889 px (MS) at 390 and 652 / 708 px at 1440, against
its own budget of 700 / 760 and 680 (BU-1f). The "estimate" column swaps the measured footer for its budget, which is
what the page will weigh once A's footer lands.

| Page | 390 measured | 390 estimate / budget | 1440 measured | 1440 estimate / budget | First-screen choices 390 / budget | Groups | Repeats in main |
|---|---|---|---|---|---|---|---|
| /en/kul | 3,722 | 2,604 / 2,800 pass | 2,494 | 2,522 / 2,600 pass | 19 / 19 | 3 | 0 |
| /ms/kul | 3,878 | 2,749 / 3,000 pass | 2,550 | 2,522 / 2,600 pass | 19 / 19 | 3 | 0 |
| /en/pen | 3,588 | 2,470 / 2,800 pass | 2,543 | 2,571 / 2,600 pass | 18 / 19 | 3 | 0 |
| /ms/pen | 3,770 | 2,641 / 3,000 pass | 2,599 | 2,571 / 2,600 pass | 17 / 19 | 3 | 0 |
| /en/bki | 3,631 | 2,513 / 2,800 pass | 2,566 | 2,594 / 2,600 pass | 18 / 19 | 3 | 0 |
| /ms/bki | 3,793 | 2,664 / 3,000 pass | 2,622 | 2,594 / 2,600 pass | 17 / 19 | 3 | 0 |
| /en/kch (short) | 3,119 | **2,001 / 1,800, over by 201** | 1,900 | 1,928 / 2,600 pass | 15 / 19 | 3 | 0 |
| /ms/kch (short) | 3,244 | **2,115 / 1,950, over by 165** | 1,956 | 1,928 / 2,600 pass | 15 / 19 | 3 | 0 |
| /en/lgk (short, build 6) | 3,119 | **2,001 / 1,800, over by 201** | 1,908 | 1,936 / 2,600 pass | 14 / 19 | 3 | 0 |
| /ms/lgk (short, build 6) | 3,264 | **2,135 / 1,950, over by 185** | 1,964 | 1,936 / 2,600 pass | 14 / 19 | 3 | 0 |
| /en/pkg (directory) | 2,555 | 1,437 / 1,500 pass | 1,402 | 1,430 / 2,600 pass | 15 / 15 | 4 | 1 (see below) |
| /ms/pkg (directory) | 2,689 | 1,560 / 1,600 pass | 1,458 | 1,430 / 2,600 pass | 15 / 15 | 3 to 4 | 1 (see below) |

- **Before this step** (S0's baseline in `round15-s0.md`, the round-14 hubs, English at 390, same footer): KUL 9,591,
  PEN 8,159, BKI 8,005, KCH 7,716, PKG 5,698 px. Measured on the same footer now: 3,722, 3,588, 3,631, 3,119 and
  2,555 px.
- **Desktop first-screen choices** are 24 to 27 against 23 (18 for directory-only), but 16 of them are round 14's
  concept banner and header (6 plain links, 3 utility links, the concierge, BM/EN, Display settings). The airport's
  own part is 11 on KLIA (the name, Sections, the Flights pill and tile counted once, 7 more tiles, Meeting). With A4's
  header (4 menus, Change, Search, My journey) and BM/EN in the banner, KLIA lands near 20.
- **Chrome** (BU-5): the local nav measures exactly 48 px (390) and 52 px (1440); the 1 px over the limit (196 / 195,
  145 / 144) is round 14's banner and header. Sticky once scrolled: 107 px (390: local nav and bottom bar) and 52 px
  (1440), both at the limit.
- **Type sizes** (BU-8): 6 on every hub at both widths (5 on Pangkor), after decision 19.
- **Tags** (BU-6b): at most 1 per row, 1 on the first screen. **Departures previews** (BU-6g): 1 per hub, 0 on
  section pages (PG-T4 test). **Notices twice** (BU-6f), legends, "N sources" toggles: 0. "Not published": 0.
- **Script findings that are not the hubs'** (requests below): "About links" 6 to 7 (round 14's footer, plus deep
  links inside the closed About and Sources disclosures, which BU-6d says do not count); 12 px runs (round 14's
  footer and the bottom bar's labels at 390); 14 px muted runs (the About rows' labels inside the closed disclosure);
  Pangkor's one "repeat" (`/about-this-prototype` ×3: "What we have so far ›" is visible, the other two are inside
  the closed Sources disclosure); "header menus 0 / 4" (A4).
- **Layout shift**: opening and closing the Sections panel moves nothing on the page (LN-T2's CLS-T2 case). The
  clock holds its width with an invisible "00:00", and the departures list holds the height of 5 rows while it loads.
  PG-T2 adds a one-sentence status line to every hub's title and still finds the last tile or the Meeting row above
  the phone bar (390) or the fold (1440), on all 39 hubs in English and Malay.
- **Reduced motion**: no transition or animation runs inside the local nav while the panel opens and closes (RM-T1).

### Tests run

- `npx tsc --noEmit`: 0 errors. `npx eslint .`: 0 problems.
- `npx vitest run`: 84 files, 1,198 tests; 1,196 passed in the full run and the 2 others timed out at 5 s under load
  (`design-guards.test.ts`, the concierge property test; load average 5.5). Both files pass on their own (75 of 75).
  New: `hub-facts.test.ts`, 9 tests (HO-T4).
- `e2e/round15-airport.spec.ts` on build 6: 113 passed, 3 skipped (desktop-only or phone-only cases), 0 failed.
- Final batch on build 7 (both projects, 2 workers, 9.3 min): `round15-airport`, `flights`, `smoke`, `layout-round4`,
  `trust`, `verify-round6`, `access-round6`, `flight-round5`, `round15-foundation`: **390 passed, 12 skipped, 14
  failed**. The 14 are, in each project, `smoke:139`, `access-round6:168`, `trust:32`, `trust:49`, `trust:166` and
  `verify-round6:105` (en, ms), all listed below as expected or for B6.
- Earlier batches on builds 3 to 5, for the specs not in the final batch: `shell`, `round14-proportion`, `map`
  (494 tests: the failures are the `shell` and `round14-proportion` rows listed below, plus axe and reduced-motion
  findings in `round15-airport` and `smoke` that decisions 14, 16 and 17 fixed and that pass on build 7); the
  stream's specs `pages-round11`, `polish-round5`, `polish2-round10`,
  `screens-round13`, `services-redesign2` (284 tests with the above: the failures are the rows listed below and
  `flight-round5`'s wait, since fixed); `round14-board` (passes but for F-T12, below).
- Screenshots (deviceScaleFactor 1, reduced motion) of `/en/kul`, `/ms/kul`, `/en/pen`, `/en/bki`, `/en/pkg` at 390
  and 1440, full pages of `/en/kul`, `/en/pen`, `/en/kch`, `/en/pkg`, and the Sections panel open on `/en/kul` and
  `/en/kul/transport` at both widths, compared with the mockups. Differences kept on purpose: no save toggles in the
  preview (decision 10), the not-yet line after the departures (decision 11), the desktop Demo line's wide form.

### Expected failures in other streams' specs (for integration)

These tests in other streams' specs assert round 14's airport chrome or hub, which the spec replaces. They fail on
this branch by design; their replacements are named.

| Test | Asserts | Spec | Replaced by |
|---|---|---|---|
| `shell.spec.ts:49` (3 sizes), `:70`, `:90` (A-01) | round 14's compact airport bar and the full banner on the overview | 2.4 LN-1a | `round15-airport` LN-T1, LN-T3 |
| `shell.spec.ts:175` (en, ms; A-03) | the second half types a flight number into the hub's `#flight-search` | 4.4 (Find a flight leaves the hub) | the Flights picker (B2) |
| `smoke.spec.ts:139` | after visiting `/en/kul` the header's airport button is named "KUL" | 2.3 (visiting an airport page does not change the remembered airport) | A4's NV-T6 |
| `round14-proportion.spec.ts:229`, `:259`, `:274` on `/kul` and `/pen`, and `:292` | grids "At a glance", the contact cards and the quick actions on the hubs | 4.4 (all three leave the hub) | `round15-airport` LG-T3 (equal tiles at 320, 390, 1440) |
| `round14-alert.spec.ts` | as listed in S0's log | | |

### Old assertions of stream B's own specs, to rewrite in B6

These assertions in stream B's own specs describe the round-14 hub or chrome; the spec changed the behaviour and
the replacement tests are in `round15-airport.spec.ts`. They are left for B6 (the stream's test step), not skipped:

| Test | Asserts | Replaced by |
|---|---|---|
| `access-round6.spec.ts:168` | the hub puts flight search above the notices | PG-T2, PG-T4 (tiles first; no search, no notices block) |
| `trust.spec.ts:32` | the KLIA hub's "Services now" region, its notices date and "Status not available" rows | the status line (decision 4); PG-T2 injects one |
| `trust.spec.ts:49` | its `/ms/kul` half: "Status tidak tersedia" rows on the hub | as above |
| `trust.spec.ts:166` | Lawas's "Our sources do not say which airlines fly here" line and its "own phone number: Not published" contact card | PG-T4 directory-only (the honest sentence, where to check today); BU-6h keeps "Not published" only beside who to ask |
| `verify-round6.spec.ts:105` (en, ms) | the hub's link to its contact cards moves focus there | About holds the contacts; ops-status now links `/help/contact` |
| `polish2-round10.spec.ts:16` (12 cases) | round 14's section bar fits without scrolling at 1280 to 1920 | LG-T3 (local nav labels not cut) |
| `polish2-round10.spec.ts:31` | the header names the page's airport without scripts | the local nav names it (LN-T1); A4 makes the header "Change" |
| `round14-board.spec.ts:652` (F-T12) | no long task over 50 ms at 4x CPU | not replaced: it failed only under shared load (load average 4.6 to 8.4 while three builds ran); paging the board does not change the URL, so the local nav does not render again. Re-measure at integration on a quiet machine |

### Requests for integration

1. **S0 (shared `Tile`)**: `Tile` sets an `aria-label` with the soft hyphens stripped; axe fails it as
   label-content-name-mismatch on the Malay tiles. The hub and the panel pass `name={label}` and no `aria-label`.
   Suggest `Tile` sets no `aria-label` when its name is its visible label.
2. **S0 (`round15-budgets.mjs`)**: (a) it counts links and text inside closed `<details>` as visible. BU-6d says
   deep links inside closed disclosures do not count and BU-T5 counts "with every overlay closed"; this inflates
   "About links" (6 to 7), Pangkor's repeat (`/about-this-prototype` ×3), the 14 px muted runs (About's row labels)
   and the first-screen choices of short pages. (b) The bottom bar's labels count as 12 px runs at 390, although
   BU-6e treats persistent navigation separately.
3. **Lead (budget)**: the short hubs at 390 are about 200 px over (2,001 / 1,800 EN, 2,115 to 2,135 / 1,950 MS, with
   the footer at its budget). The 5-row departures preview (BU-6g, spec 3.4), with its heading and "All departures"
   link, is about 610 px of a body of 1,300; the rest is the title, two tiles, the not-yet line and About. Either the
   short-hub budget becomes about 2,050 / 2,200, or short hubs show 3 rows.
4. **Lead (BU-6d)**: the three allowed About this prototype links are the banner, the footer and the Demo label.
   Spec 2.5 and LN-T6 also require "What we have so far ›" (S0's `gapsHref`, `/about-this-prototype#gaps-…`) on every
   hub with missing sections, which makes 4 on Penang, Kota Kinabalu and every short hub once A's footer lands. Please
   exempt the gaps link in BU-6d (as the fragment link it is) or say which to drop.
5. **A4 (header)**: on airport pages the header's airport button becomes the quiet "Change" (spec 2.3); until then it
   says "Choose airport" (round 14), and visiting an airport page no longer names it (decision 5). For the Sections
   sheet outside `/[airport]`: `import { SectionsSheet } from '@/components/airport/sections-sheet'`; render it inside
   the positioned bar that holds its trigger, marked `data-site-header` (the panel sits at `top: 100%` of that bar,
   and the phone sheet makes everything outside that bar inert); pass `airport`, `currentPath` (the path without the
   locale), `open`, `onClose`, `id` (for `aria-controls`) and `triggerRef`; `terminal` and `onChangeAirport` are
   optional (the default opens the airport chooser). It reads `useNavData()`, so a `NavDataProvider` (S0's
   `navData()`) must sit above it; today only the airport layout provides one.
6. **A6 (home)**: `import { DeparturesPreview } from '@/components/flights/departures-preview'` and
   `<DeparturesPreview follow heading="at" />` (h2 by default; `headingLevel={3}` if it sits under another h2). The
   server HTML shows KLIA and the remembered airport replaces it after hydration at the same size. It also reads
   `useNavData()`, so it needs a `NavDataProvider` above it, like item 5.
7. **A**: `src/components/shell/route-airport-chip.tsx` (`RouteAirportChip`) has no caller left; it and
   `SyncAirportContext` are no longer rendered on airport pages.
8. **I2**: delete the airport files that are no longer used (listed under Files) and their dictionary keys once A4
   has landed.

### Unfinished

- **Short hubs over the phone height budget** by 165 to 201 px (request 3); nothing else in the short template can go
  without dropping a spec block.
- **The Meeting row and the panel's Meeting entry link to `/{airport}/meeting`**, which is a 404 until B5 builds the
  page (S0's site tree already lists it, LN-T6 accepts it).
- **CM-T8 (content completeness) and the full budget run** (`--pages=listed`) were not run in this step; only the hubs
  were measured (and `/kul/transport`, `/kul/flights` on build 5).
- **The old-assertion rewrites** listed above are for B6.

## B4: the section template and every section

14 December 2026. Working copy `/home/user/r15-b/malaysia-airports`, branch `r15-b` (on B1 + B3's commit).
Build `NEXT_DIST_DIR=.next-r15b2 npx next build` (eight builds while iterating; the last one, build 8, is the one
measured and tested below), served by `next start -p 3731` (`METRICS_STORE=memory TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`,
`MA_DEMO_ALERT` unset). Mockups compared: `transport-phone.png`, `transport-desktop.png` (and the section template's
two `transport-sections-*` panels, which are B1's). Scope: spec 3.6 to 3.9 and 4.5.

### Files

New (all stream B's under spec 7.2):

| File | What |
|---|---|
| `src/components/airport/section-frame.tsx` | The section template's parts: `sectionLabel`, `SectionHead` (h1 = the section's label, an optional "‹ back" link, an optional aside such as "Where I parked" or the terminal switch, an optional one-line meta; visually hidden on phones for the board), `SectionMain`, `SectionBlock` (an h2 block with `data-block`), `SectionRowLink` (the one-line "Driving? Parking at KLIA ›" row), `splitName` and `withoutPlace` (a record's "Name (detail)" into a title and a second line without the place the heading already names). |
| `src/components/airport/section-sources.ts` | `sourceSupports` and `citedIds`: the "supports" lines and ids for S0's `SourcesDisclosure` groups. |
| `src/components/airport/open-target.tsx` | `OpenTarget` (client): a fragment that names a closed row (or a row inside a closed group) opens it and scrolls to it, on load and on `hashchange`; a row hidden by the phone/desktop switch is reached through its `data-anchor` twin. |
| `src/components/airport/section-models.test.ts` | 12 unit tests for the models below (the transport answer, the touts link, Penang's no-answer case, `splitName`, the facility kinds and their order, the Fast Track ids, the merged lounge groups, the sources helpers). |
| `src/components/transport/transport-answer.tsx` | `TransportAnswer` (server): "To KL Sentral", the record's tag, "KLIA Ekspres, non-stop train", the journey time and each published fare with its date ("Until 31 Dec 2026", "From 1 Jan 2027"; phones: the first two figures side by side and the later fare as one line, accepted deviation 3). |
| `src/components/transport/transport-options.tsx` | `TransportOptions` (client): the destination select and the sort menu (phones "To" and an icon with "Lowest price"; desktop "Going to" and "Sort", accepted deviation 4; both kept in `?to=` and `?by=`), the options as one card of rows (`<details id="transport-{record id}">`: mode icon, name and second line, time, fare or who sets it, tag, chevron; open: route, frequency, hours, payment, accessibility, where to board, note, tickets and operator links); options that do not list the chosen place follow with where they do go. `TransferRows` for Between the terminals. |
| `src/components/parking/parking-answer.tsx` | `ParkingAnswer` (client): phones, the **1 day / 3 days / 7 days / Other dates** switch (radio inputs and the shared `:has()` utility, so the three lengths work without JavaScript; "Other dates" is hidden when scripting is off) and one row per car park with the price for that length, each opening to "To the terminal" and "Space now" with its Demo label; the premium car park's warning under its name. Desktop: one table (4 car parks × 1 / 3 / 7 days, To the terminal, Space now headed with the Demo label) and an "Other dates" button (`aria-expanded`) that opens the same estimate form. One line under it: "Rates not verified: check the official page before you park. Official parking information ↗". |
| `src/components/parking/parked-car-sheet.tsx` | The "Where I parked" chip, opening the round-14 parked-car control in a sheet (Escape and the close button return focus to the chip). |
| `src/components/facilities/facility-kinds.server.ts` | `facilityKinds()`: one list of kinds in the spec's order (every `FACILITY_CATEGORIES` value present and every kind in the services list, then Fast Track), each place with terminal, side and where ("T1 · After security · Gates, Contact Pier …"), hours where known, "Show on map", booking site; "{Kind}: ask at an information counter" for an expected kind with nothing published, in that kind's place in the order. |
| `src/components/facilities/facility-kinds.tsx` | `FacilityKinds` (client): search (with JavaScript), the **Before security / After security / Both** switch (radio inputs and the `:has()` utility hide the other side's place rows without JavaScript; with it the counts follow), the kinds as rows that open their places, "Lounges and hotel ›". |
| `src/components/commerce/lounge-groups.server.ts` | `loungeGroups()`: the curated records and Malaysia Airports' list merged into groups by terminal and side (after security, before security as Malaysia Airports lists it, location not confirmed); a curated place keeps its side and says where the list disagrees. |
| `e2e/round15-sections.spec.ts` | 49 tests (98 runs in both projects): PG-T5, BU-T9, BU-T13 and HO-5 on 11 section pages in EN and MS; PG-T7, PG-T9, PG-T10, PG-T11, PG-T12; Transit at KLIA, Kota Kinabalu, Kuching and Penang; the board's Filter, Pause and Meeting row; the map's panel, Not on the plan and Directions; the outlet page; the round-14 leftovers; axe on 8 pages. |

Changed: the section pages `src/app/[lang]/[airport]/{transport,parking,facilities,lounges,transit,map,flights}/page.tsx`,
`flights/[flightId]/page.tsx` and `shop-dine/[outlet]/page.tsx`; `src/components/transport/transport-data.server.ts`
(`faqHref`, the answer model); `src/components/flights/{board-toolbar,flight-board-explorer,flight-detail,flight-actions,flight-status-hero,journey-timeline,disruption-help,airline-mark,ops-status,journey-content}.ts(x)`;
`src/components/map/{map-explorer,route-planner,place-list,place-details}.tsx`;
`src/components/guides/{transit-planner.tsx,transit-data.server.ts}`; `src/components/parking/parking-calculator.tsx`
(no eyebrows); `src/components/commerce/{commerce-view.server.ts,outlet-details.tsx}`;
`src/components/facilities/place-listing.tsx`; `src/lib/journey/index.ts` and its test; the dictionaries
`src/lib/i18n/features/{transport,map,commerce,flights}.ts` (each new string in EN and a Malay draft, under `r15`);
`src/app/styles/r15-b.css`; and one assertion of the stream's own `e2e/access-round6.spec.ts` (the map's Directions
are one button until asked for).

No longer used by any page (left for I2 to delete, spec 7.4): `src/components/transport/{transport-glance,transport-planner,transport-planner-url,transport-option-card,terminal-transfers,touts-warning,transfer-card,transport-table}.tsx`,
`src/components/parking/{parking-price-matrix,car-park-list,car-park-list-url,car-park-card}.tsx`,
`src/components/facilities/{facilities-directory,facility-card,facility-quick-finds,place-listing}.tsx`,
`src/components/commerce/{lounge-card,rest-explainer,terminal-sections}.tsx`, `src/components/flights/airline-facts.tsx`,
`DisruptionHelp` in `disruption-help.tsx` (the page uses its new `DisruptionLine`), `OutletFacts` and `OutletSources`
in `outlet-details.tsx`, and the dictionary keys only they read.

### What the pages do now

- **Template** (spec 3.6): every section page opens with the local nav (B1), one h1 equal to its label in English and
  Malay (no eyebrow, lead or photo band; the board's h1 stays visually hidden on phones), then the answer, marked
  `data-answer`: the transport card, the parking switch or table, the facility kinds, the first lounge group, the
  transit planner or facts, the floor plan, the board. Blocks are `data-block` sections with at most 6 visible h2.
  Every page ends with one closed Sources and dates disclosure (S0's `SourcesDisclosure`, with "What the labels mean"
  and the airport's gaps link); the board has none (spec 3.8: its Demo line says what the data is).
- **Transport**: answer card, one scam line ("Book taxis only at the coupon counters. Scam alerts ›", to
  `/help/scams#scam-touts` through `faqHref`), All options (select + sort, rows), "Driving? Parking at KLIA ›", and
  **Between the terminals** (`#between-the-terminals`): the one warning line (closed, it opens to the record's
  words and tag), the train and the shuttle, and "Inside Terminal 1: Aerotrain". The warning's words are on no other
  page any more (Transit's planner no longer carries them in its data). Penang, with no scheduled fare for its first
  place, has no card: its options are the answer, and `#transport-pen-car-rental` lands on its row.
- **Parking**: as the spec's sketch; "What our sources say" is a closed row before Sources (decision 3).
- **Facilities**: 19 kinds at KLIA with their places (counts below), Toilets as the one ask-at line in third place,
  "Lounges and hotel ›" last; `#kul-t1-fast-track` and `#kul-t2-fast-track` open the Fast Track row and land on the
  place.
- **Lounges**: "Access and prices are set by each lounge; check with your airline or the lounge." and four groups:
  KLIA Terminal 1 · After security (8: the 6 curated places, KLIA Global Lounge and Travel Club Lounge & Bar), KLIA
  Terminal 1 · Location not confirmed (2: Kepler, DaySleeper), KLIA Terminal 2 · After security (2: Travel Club Lounge,
  Malaysia Healthcare Concierge & Lounge), KLIA Terminal 2 · Before security, as Malaysia Airports lists it (1:
  Sama-Sama Express). Plaza Premium Lounge stays after security (the curated record) and its details say Malaysia
  Airports lists it before security. "Between flights? Rest airside or landside ›" links to KLIA's Transit.
- **Transit** (KLIA): the planner (no verdict summary above the form, no status box, no step numbers), "You change
  terminals. How ›" when the plan changes terminals, "With a long layover" (Lounges and rest ›, 2 facts), "Rest
  airside or landside?" (moved from Lounges), "If your first flight is late" (3 closed questions and "Your rights during
  delays ›", once). Kota Kinabalu and Kuching: the transfer facts as rows with their tags, the late link and the closed
  basics. Penang (not offered): one honest line, "Connecting at KLIA? ›", the late link, the closed basics, `noindex`.
- **Terminal map**: the plan first; "Key" closed under it; on desktop the search, the list of places (a panel of at
  most `min(72vh, 46rem)` that scrolls inside itself) and "Not on the plan (13)" (closed, rows with "Location as
  published") in one column, and Directions, "How this plan is drawn" and Sources in the other. **Directions** are one
  button until a place is chosen, "Route here" is tapped, a route is in the address or the button is pressed; the X
  closes them and returns focus to the button; a deep link's route opens them during HTML parsing (no shift).
- **Board**: one **Filter** button (with the count of active filters) holding the status chips with counts and the
  terminal (All, T1, T2): a popover from 48rem, a sheet on phones; Escape and "Show flights" return focus to Filter.
  Pause is an icon button with its name in `aria-label`. On Arrivals at KUL, PEN and BKI one "Meeting someone? ›" row
  above the list. "Refreshes every 30 seconds" and the header's second Demo pill are gone.
- **Flight page**: "‹ Flights", the title, Your next step, the status card (aircraft inside "Check-in counters and
  aircraft" on departures), Save, Follow and More (Share, Add to calendar), "Personalise these steps" (closed), the
  steps (the next two open, the rest one line until "Show all steps"; step 1 of a departure links "New to flying from
  KLIA? Departing guide ›"; the queue estimates sit in the security step with one Demo label; each step's notes are in a
  closed "Good to know"), one disruption line ("Delayed or cancelled? Contact Malaysia Airlines. What to do ›") and
  one Sources disclosure. The airline block is gone.
- **Outlet**: "‹ Shops and food", h1 and one meta line, a card with the 120 px plate, the tag, the description (2
  lines from 48rem, whole on phones) and the actions, Details (Where and Hours only), the official link line, "More in
  {category} (n) ›", Sources (closed).

### Decisions taken (spec "should" items and gaps)

1. **The answer card's tag is the record's** (Estimated for the KLIA Ekspres record), not the mockup's "Official"
   (HO-3: a tag says what the record says). Its second line is the record's own words without the place the heading
   names ("KLIA Ekspres, non-stop train"); the rows' second line is the same ("Non-stop train", the mockup's "Train,
   non-stop" is not in the record).
2. **Where no fare is published, the fare slot says who sets it** ("Fare set by the operator", "Fare at the coupon
   counter", "Price shown in your app", …) instead of "Not published" (BU-6h); the Aerotrain row inside a terminal
   leaves it empty.
3. **"What our sources say" (parking) is its own closed row before Sources and dates**, not inside it: S0's
   `SourcesDisclosure` is frozen and has no slot for free text (request 1).
4. **Parking renders twice** (the phone switch and the desktop table), each hidden at the other width, so the three
   fixed lengths work without JavaScript on phones and the table needs none; each rate is shown once at any width (the
   test counts shown text only). The table has fixed columns so "Space now", filled after hydration, moves nothing.
5. **Transit's "If your first flight is late"** is three closed questions and one "Your rights during delays ›" row,
   not one card: the three questions are separate records with their own tags.
6. **Penang's transit page** (not offered, spec 3.9) is built here, not in B5: it is the same page file. Its metadata
   is the not-offered form with `robots: noindex, follow`.
7. **The flight page's queue estimates replace the "status not available" box** in the security step
   (`buildJourney` gives the step `queues: ['security', 'immigration-departure']`, or `['security']` for a domestic
   flight); the steps' operations lines are not shown in the compact timeline. The flight's own dark title band stays
   (it is the flight's header, not a section band).
8. **The board's Pause sits beside Filter on phones**: the phone board header is one row (the Demo line and About), so
   the icon button keeps round 13's place there; from 640 px it is in the board header (spec 3.8 block 4).
9. **The map's Key is a closed disclosure under the plan**, not a popover; the level tabs stay a scrolling segmented
   control on phones and the search stays under the plan, reached from the plan's search button (unfinished, below).
10. **Eyebrows**: the section components of this step use body text instead of `type-eyebrow` (the map's zone
    headings and place card, the transit planner, the parking estimate, the flight steps). Shared `Timeline` step
    numbers are no longer passed by the transit planner.
11. **Facilities rows say the terminal by its code** at KLIA ("T1 · After security · …", the spec's example) and by its
    short name elsewhere ("Main terminal"); a place whose side is not published shows under every setting and says
    "Side not published" (27 at KLIA).
12. **Lounge tiles** are equal height where they sit side by side (round-14 S-T1) and their own height on phones.
13. **Round-14 leftovers**: the AirAsia round mark on the phone plate now carries the airline's name beside it
    (`[data-plate-round]`, mark at least 16 px tall); "Gates A and B" starts with a capital at the start of a tile line;
    the operations lines keep each date on one line (no-break spaces); the Malay facilities chip and the DaySleeper
    badge are gone with the components that drew them (the side switch and the lounge rows have neither); the three
    paragraphs of `place-listing.tsx` have type classes (the file is no longer used by a page).

### Requests for integration

1. **S0 (`SourcesDisclosure`)**: a slot for free text inside the disclosure (children or a `notes` group). Parking's
   "What our sources say" (the car parks' descriptions and rate lines, the premium warning) is a separate closed row
   before Sources only because the frozen API has no place for it (spec 3.8 Parking block 2 puts it inside Sources).
2. **S0 (`round15-budgets.mjs`)**: as in B1's request 2, text inside closed `<details>` counts as shown. The section
   pages close most of their detail (rows, Sources, "Not on the plan"), so their "repeats", muted runs and words
   counts are inflated the same way.
3. **A (footer)**: the page heights below are measured with round 14's footer (1,818 px at 390 in English). With A's
   footer at its budget (700 px) every B4 section page but Lounges and Transit is under its phone budget (table).
4. **I2**: delete the components listed under Files as no longer used, with their dictionary keys and CSS
   (round 14's `.transport-*`, `.car-park-*`, `.facility-*` rules in `globals.css` that only they read), and rewrite or
   retire the old assertions listed below (B6).
5. **Lead (spec 3.8 Transit)**: the KLIA transit page is about 4,600 px at 390 without the footer against about
   3,800: the planner and its result are kept whole (form, verdict, the "You stay in the secure area" case, three
   steps, How we estimate it). Please confirm the planner may stay as it is, or say which of its parts to close.

### Measurements

`scripts/qa/round15-budgets.mjs` on build 8 (`--pages=/kul/flights,/kul/map,/kul/facilities,/kul/lounges,/kul/transit,/kul/transport,/kul/parking,/pen/transport,/bki/transit,/kul/shop-dine/eraman-duty-free-mall-terminal-1 --langs=en,ms --widths=390,1440`).
As in B1's section, the header and footer are round 14's: the footer measures 1,818 px (EN) and 1,889 px (MS) at
390 and 652 / 708 px at 1440. "Estimate" swaps the measured footer for its budget (700 / 760).

| Page (390) | EN measured | EN estimate / budget | MS measured | MS estimate / budget | Before (S0 baseline, EN) |
|---|---|---|---|---|---|
| Transport (KLIA) | 4,103 | 2,985 / 3,500 pass | 4,195 | 3,066 / 3,750 pass | 9,616 |
| Transport (Penang) | 3,200 | 2,082 / 3,500 pass | 3,330 | 2,201 / 3,750 pass | |
| Parking | 2,840 | 1,722 / 2,800 pass | 3,018 | 1,889 / 3,000 pass | 9,732 |
| Facilities | 3,527 | 2,409 / 3,500 pass | 3,612 | 2,483 / 3,750 pass | 12,712 |
| Lounges | 5,648 | **4,530 / 4,100, over by 430** | 5,854 | **4,725 / 4,400, over by 325** | 11,645 |
| Transit (KLIA) | 6,356 | **5,238 / 4,400, over by 838** | 6,942 | **5,813 / 4,700, over by 1,113** | |
| Transit (Kota Kinabalu) | 2,670 | 1,552 / 2,100 pass | 2,790 | 1,661 / 2,250 pass | |
| Terminal map | 3,250 | 2,132 / 3,100 pass | 3,341 | 2,212 / 3,350 pass | 8,791 |
| Board on load | 5,236 | 4,118 / 5,000 pass | 5,348 | 4,219 / 5,400 pass | 5,602 |
| Outlet (Eraman) | 3,080 | 1,962 / 2,650 pass | 3,202 | 2,073 / 2,850 pass | |

- **Desktop heights** (1440, EN, round 14's footer included): Transport 2,257, Parking 1,740, Facilities 2,449, Lounges
  3,116, Transit 3,511, Terminal map 2,621 (2,897 before the Directions change), Board 3,374, Outlet 1,766.
- **The answer** (`[data-answer]`, BU-T9) starts at 213 to 405 px at 390 and 269 to 419 px at 1440 on every page (limits
  600 / 700). **Visible h2** (BU-T13): Transport 3, Lounges 4, Transit 4, Parking, Outlet, Kota Kinabalu 1, Facilities,
  Map, Board 0 or 1. **Type sizes**: 5 to 8 (limit 8).
- **First-screen choices** at 390 are within budget except Facilities (24 / 18: the search, the three-way switch and 19
  rows; every row is a choice). At 1440 Facilities (36 to 38), Transport (27 to 30), Kota Kinabalu transit (26) and the
  outlet (25) are over 24; 16 of each count are round 14's banner and header (B1's measurements), so with A4's header
  all but Facilities fit.
- **Layout shift**: the parking table's "Space now" column (filled after hydration) moved the other columns by 0.0127;
  the table now has fixed columns (`flight-round5:168` passes). Opening the map's Directions from the button or a deep
  link moves nothing above them (the deep link opens them while the HTML is parsed).
- **Facility counts** at KLIA (verified, spec 3.8 Facilities block 2): Prayer room 5, Assistance 4, Nursing and baby
  care 4, Information counter 1, ATM 11, Money changer 18, SIM cards 7, Baggage services 6, Showers 5, Rest area 9, Calm
  room 2, Clinic and medical help 4, Pharmacy 1, Lost and found 2, Smoking room 3, Charging point 2, Porter service 2,
  Other 3, Fast Track 2: 91 places; Toilets is the one ask-at line; 27 places say "Side not published". The spec's
  draft counts (Assistance 5, ATMs 10, Clinic 3) came from round 14's cards; the list now merges the facility records
  and the floor plan's places, so these are the counts of what the page shows.
- **Lounges**: 13 entries in four groups (8, 2, 2, 1); the 4 entries that only Malaysia Airports' list had are all
  placed; plates set their name at 14 px at 320, 390 and 1440 and keep 16 px inside the tile.

### Tests run

- `npx tsc --noEmit`: 0 errors. `npx eslint .`: 0 problems. `npx vitest run`: 85 files, 1,211 tests passed (new:
  `section-models.test.ts`, 12 tests; `journey.test.ts` updated for the queue estimates and the step-1 guide link).
- `e2e/round15-sections.spec.ts` on build 8, both projects: **96 passed, 2 skipped** (a phone-only and a
  desktop-only case), 0 failed (98 runs); also on builds 3 to 6 while iterating.
- Specs this step's fixes touched, on builds 7 and 8, both projects: `access-round6:198`, `layout-round4` (all),
  `trust` (all), `map` (all), `round14-board:129, :586, :810`, `round15-airport:249`, `flight-round5:168`,
  `round14-directory:264, :378`: all pass but the old assertions listed below.
- The stream's specs in full on build 6 (both projects, 2 workers, 42.9 min, load average 4 to 8 from other sessions):
  `access-round6`, `commerce`, `flight-round5`, `flights`, `floor-plan-round11`, `layout-round4`, `map-round11`, `map`,
  `pages-round11`, `polish-round5`, `polish2-round10`, `round14-board`, `round14-directory`, `round15-airport`,
  `screens-round13`, `services-redesign2`, `transport`, `trust`, `verify-round6`: 553 passed, 99 skipped, 128 failed.
  The failures are B1's listed rows, the old assertions below, and four this step then fixed (the map's route on a
  phone, the rail-tickets row, the delay and assistance steps, the Fast Track step), confirmed on builds 7 and 8.
- Other streams' specs on build 8: `smoke`, `round15-foundation` (83 passed; `smoke:139` is B1's listed row), `guides`
  (24 passed, the 3 rows below).
- Screenshots (deviceScaleFactor 1, reduced motion, the e2e clock for the board and the flight page) of every KLIA
  section, `/en/pen/transport`, `/en/bki/transit`, the Eraman outlet page and `/ms/kul/transport` at 390 and 1440,
  compared with `transport-phone.png` and `transport-desktop.png`. Transport matches the mockups but for decision 1
  (the record's tag; "non-stop train").

### Expected failures in other streams' specs (for integration)

| Test | Asserts | Spec | Replaced by |
|---|---|---|---|
| `guides.spec.ts:65` | `/kul/transit`'s h1 "Transit and connections at KLIA" and the planner's "Changing terminals at KLIA" block | 3.8 Transit (h1 = label; the block lives on Transport only) | `round15-sections` PG-T5, "a plan that changes terminals links to Transport" |
| `guides.spec.ts:96` | Penang's h1 "Transit and connections at Penang" and "Open the KLIA transit planner" | 3.9 (h1 "Transit", one honest line, "Connecting at KLIA? ›") | `round15-sections` "Penang (not offered)" |
| `guides.spec.ts:204` | a "Fast Track" heading on the facilities page | 3.8 Facilities (one list; Fast Track is a row) | `round15-sections` PG-T9 Fast Track cases |

### Old assertions of stream B's own specs, to rewrite in B6

These describe round 14's section pages, which the spec replaced; the replacements are in `round15-sections.spec.ts`
unless named. Left for B6, not skipped:

| Tests | Asserts | Replaced by |
|---|---|---|
| `flights.spec.ts:71`, `:97`, `round14-board.spec.ts:653` (F-T12), `access-round6.spec.ts:181` | the status chips and terminal chip on the board's face | the board's Filter tests (chips inside Filter) |
| `flights.spec.ts:123`, `:145`, `:441`, `access-round6.spec.ts:128`, `:191`, `trust.spec.ts:148`, `flight-round5.spec.ts:229` | the flight page's "If your flight is delayed or cancelled" heading, Add to calendar on the face, the My needs button and section, Fast Track in the summary, a source list per timeline | PG-T10 (More, Personalise closed, one disruption line, one Sources) |
| `transport.spec.ts:39`, `:60`, `:69`, `:98`, `:115`, `:125`, `:152`, `layout-round4.spec.ts:24`, `polish-round5.spec.ts:170`, `:189` (2), `:205`, `pages-round11.spec.ts:74`, `services-redesign2.spec.ts:44`, `access-round6.spec.ts:218` | round 14's transport glance, planner table, cards, terminal-transfer block and phone "more" disclosures | PG-T11 |
| `transport.spec.ts:169`, `:220`, `:234`, `:244`, `polish-round5.spec.ts:78`, `:134` | the price matrix, calculator first view, car-park cards and inline parked-car control | PG-T7 (switch, table, Other dates, Where I parked sheet) |
| `map.spec.ts:195`, `:235`, `services-redesign2.spec.ts:27`, `verify-round6.spec.ts:64` | the facilities directory's filters, cards and quick finds | PG-T9 |
| `commerce.spec.ts:328`, `:337`, `round14-directory.spec.ts:684`, `:835`, `:911` | lounge cards (`data-lounge-card`, "All details", the second list) | PG-T12 and its T-T5 case (plates 12 px or more, inset) |
| `commerce.spec.ts:220`, `:293`, `:311`, `round14-directory.spec.ts:835` (outlet half), `services-redesign2.spec.ts:60` | the outlet page's six facts, "Not published" rows, the place band photograph | the outlet test (Where and Hours only, no band) |
| `layout-round4.spec.ts:42`, `:164` | the transit verdict summary above the form; a source list per section | Transit tests; HO-5 (one Sources) |
| `floor-plan-round11.spec.ts:256` | the 13 unplaced cards open on the page | "Not on the plan" tests |

Seen, not caused by this step's changes: `round14-directory.spec.ts:1031` (the shops directory's filter rail cue, both
runs; B4 does not change that page beyond the plate line's first letter) and, under load average 8 only,
`round14-board.spec.ts:810` and `round15-airport.spec.ts:249` (both pass on build 7 at normal load).

### Unfinished

- **Lounges and KLIA Transit are over the phone height budget** (estimates 4,530 / 4,100 and 5,238 / 4,400 in English;
  request 5 for Transit). Lounges is 13 tiles and rows with the spec's content (plate, name, location, hours, links);
  the next step would be rows instead of tiles on phones, which the spec does not ask for.
- **Terminal map block 3**: the level tabs are still a scrolling segmented control on phones (the spec asks for a
  "Level 5 ▾" select), the search is still under the plan (the plan's search button jumps to it) and the Key is a closed
  disclosure rather than a popover.
- **Facilities' first screen** has 24 choices at 390 (budget 18): every kind row counts.
- **The fix-log's request 4** (deleting the round-14 components and CSS) and the old-assertion rewrites are for I2 and
  B6.

## B2 + B5: the shops directory, the pickers, Transit, All 39 airports and Meeting someone

14 December 2026. Working copy `/home/user/r15-b/malaysia-airports`, branch `r15-b` (on B4's commit).
Build `NEXT_DIST_DIR=.next-r15b3 npx next build` (eight builds while iterating: build 5 is the one measured and
tested in full below; builds 6 to 8 changed only the All 39 airports rows and badges (decision 9) and the round-14
directory spec's helpers, and are named where used), served by `next start -p 3732` (`METRICS_STORE=memory
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`, `MA_DEMO_ALERT` unset). Scope: spec 3.8 Shops and food (PG-7), 3.9 short
Transit (PG-8), 3.10 Meeting someone (PG-9), 3.11 coming soon (PG-10), 3.12 national pickers (PG-11), 3.13 All 39
airports (PG-12), D-2, D-3 and D-9.

### Files

New (all stream B's under spec 7.2):

| File | What |
|---|---|
| `src/components/coming-soon/section-picker.tsx` | The one national picker: `pickerMetadata` (noindex when only one airport offers the section) and `SectionPicker`: h1 = the section's label, "Choose an airport.", the offering airports as equal tiles (`[data-picker-airport]`: the airport's place name, one value, a chevron), one sentence for the rest ("Not yet at the other 36 airports."). Flights: the field first, the six main airports as tiles, the other 15 boards as rows under "More boards", "No board yet at 18 airports." |
| `src/components/coming-soon/picker-values.server.ts` | `pickerValues(section, t)`: one honest value per tile from the records the section page shows (levels, places, ways, car parks, lounges, "Connection planner" or "3 notes on documents", the airport code for a board), with the record ids it counts. |
| `src/components/coming-soon/picker-link.tsx` | A tile link that remembers the airport (the airport context) when chosen. |
| `src/components/airport/meeting-rows.server.ts` | `meetingRows(slug, t)`: Meeting someone's rows from the site tree's `meetingRowFacts` (flight, getting there, short-stay parking, where to wait, facilities) plus assistance and food, each with its lead, its fact, its link, its tag and its sources. |
| `src/app/[lang]/[airport]/meeting/page.tsx` | The Meeting someone route (static for `meetingAirports()`: KLIA, Penang, Kota Kinabalu); any other airport gets the designed 404 (`MissingPage`), so `/en/pkg/meeting` and `/en/kch/meeting` answer 404 and nothing links them. |
| `src/app/[lang]/transit/page.tsx` | The new Transit picker (spec 3.12). |
| `src/components/commerce/directory-first-view.test.ts` | 6 unit tests: the split at 24 (a group cut in two continues without its heading), `narrowsBeyondKind`, area coverage per terminal (80 % or more), area values and labels in EN and MS, counts that match the filter, `in=` in the URL. |
| `src/components/coming-soon/picker-values.test.ts` | 5 unit tests (every offering airport has a value; values agree with the section pages' records; flights by code; transit's planner case). |
| `src/components/airport/meeting-rows.test.ts` | 5 unit tests (rows agree with `hasMeetingPage` for all 39 airports; KLIA's rows and words; an unverified car-park rate is "Estimated", never "Official"). |

Changed: `src/components/commerce/{outlet-directory,directory-groups,outlet-tile}.tsx`,
`src/components/commerce/commerce-view.ts` and `commerce-view.server.ts` (area, first view, URL), `src/app/[lang]/[airport]/shop-dine/page.tsx`,
`src/app/[lang]/{map,facilities,transport,parking,shop-dine,lounges,flights}/page.tsx` (each now the picker),
`src/components/coming-soon/coming-soon-page.tsx` (the one coming-soon template), `src/components/airport/airport-directory.tsx`
and `src/app/[lang]/airports/page.tsx` (All 39 airports), `src/components/flights/flight-search-box.tsx` (`compact`),
`src/lib/i18n/features/{commerce,coming-soon}.ts` (EN and draft Malay), `src/app/styles/r15-b.css`, and the specs
`e2e/round15-sections.spec.ts`, `e2e/round15-airport.spec.ts`, `e2e/round14-directory.spec.ts` (three helpers, see Tests run).

### What the pages do now

- **`/{lang}/kul/shop-dine`** (PageType directory): h1 "Shops and food"; the search ("Search 214 shops and restaurants",
  "Search 214 places" on phones); one row with Kind (All 214 / Shops 120 / Dining 94), Category and Filters. Category
  is three radio chips (the three largest: Cafes 37, Fashion, accessories and apparel 33, Restaurants 25) with "All
  categories" and a "More categories" select from 64rem, one "All categories (214)" select under the row on phones.
  Filters (both widths) holds Terminal, Area, Side of security, Open now, Halal and Order. The A to Z jump bar, then
  the first 24 tiles in their letter groups, then **"Show all 214, A to Z"**; tiles 25 to 214 are in the server HTML
  inside one `<div data-reveal-group hidden="until-found">`, so find-in-page, a letter in the jump bar and a link to a
  letter open them, and without JavaScript every tile shows and the button does not (S0's `scripting: none` rule plus
  `[data-reveal-button]{display:none}`). "Show all" removes `hidden`, keeps everything above where it was (0 px moved,
  measured) and moves focus to tile 25. Any filter beyond Kind (a search, a category, terminal, area, side, open now,
  halal, a non-name order) shows its whole list; Kind alone or a category with more than 24 places keeps the first
  view of its own list. One Sources disclosure at the end ("108 shops and restaurants as listed, read 5 Dec 2026", the
  curated outlets' sources); the glance panel, the listing and partial notes, the coverage block and the lounges chip
  are gone (Lounges is in the Sections panel).
- **Area** (spec 3.8 block 3): every place's area comes from its zone and building (main terminal building, pier,
  satellite building, transport hub) and is named by its gates where the gates are published: "Contact Pier, A, B, G
  and H gates", "Satellite Building, C gates", "Piers, J, K, L, P and Q gates", "Satellite Building, P and Q gates".
  A place without one is "Area not published" (2 per terminal). Kept in the URL as `in=` (round 13's `area=` stays
  the side of security).
- **The pickers** (`/{lang}/{map,facilities,transport,parking,shop-dine,lounges,transit}`): h1, "Choose an airport.",
  equal tiles (place name, one value, chevron) on the first screen, "Not yet at the other N airports."; no hero, no
  network map, no hub chips (D-3). Shops and food (one airport) is `noindex, follow`. Values: Terminal map KLIA 12
  levels, Penang 3; Facilities 91 / 14 / 1 places; Lounges 13 / 2 / 1; Transport 6 / 6 / 2 ways; Parking 4 / 2 / 1
  car parks; Transit "Connection planner" (KLIA), "3 notes on documents" (Kota Kinabalu), "1 note on documents"
  (Kuching); Shops and food "214 shops and restaurants".
- **`/{lang}/flights`**: the flight field (FlightSearchBox `compact`: no scope sentence or examples) first, the six main
  airports as tiles in the site tree's `MAIN_AIRPORTS` order (each with its code), the other 15 boards as rows,
  "No board yet at 18 airports."
- **The coming-soon template** (`/{lang}/{airport}/{section}` where the section is not offered, noindex, linked from
  nowhere): h1 and one sentence; "Ready at: KLIA" (up to six airports, the main ones first, then "and 15 more" linking
  the picker); "Where to check today" as rows (the official page, the group line, Ask the concierge). No photograph,
  no promises, no "Ready now" block.
- **`/{lang}/airports`** (the network map's only home): h1 "All 39 airports", the search with Filter (state, type) under
  it; International airports 5 as photo tiles (KLIA one tile, "Terminals 1 and 2", D-9), Domestic airports 17 and the
  STOLports (closed `<details>`, opened when a search matches one) as rows (the name and its badge on the first line,
  the place on the second); one badge each (Flights and airport guide / Flights only / Directory only), in 14 px ink.
  The map is closed on phones ("Show on a map") and open beside the lists from 64rem (sticky), lit codes only, no
  links on markers.
- **Short Transit** (Penang, Langkawi, Subang; B4's page): h1 "Transit", one honest line, "Connecting at KLIA? ›", noindex.
- **`/{lang}/{kul,pen,bki}/meeting`**: "‹ Flights", h1 "Meeting someone", one line, then one card of rows: Is the flight
  in? (Arrivals at KLIA), Getting there (KLIA Ekspres from KL Sentral, 28 min, Estimated), Short-stay parking
  (Terminal 1 Car Park: at most RM 52 a day, Estimated), Where to wait (The arrival hall is on Level 3), Food while you
  wait (Cafés and restaurants before security), Facilities (Prayer room (surau), Nursing and baby care room, ATM), If
  they need assistance; one Sources disclosure (8).

### Decisions taken (spec "should" items and gaps)

1. **Category at 1440: three chips plus "More categories"**, not all 21 chips: every chip on one line wrapped to three
   lines (≈ 120 px) and pushed the first tile below the first screen. The select holds the other 18 with counts.
2. **Filters at both widths**, holding Terminal (moved in from the face), Area, Side of security, Open now, Halal and
   Order. Cuisine, level and price are no longer offered: price is published for 0 of 214 places, halal for 1, and
   the level is in each tile's line; the URL still reads round 13's `cuisine`, `level` and `price` so old links work.
3. **Area derivation** as above; coverage 112 of 114 places in Terminal 1 (98.2 %) and 98 of 100 in Terminal 2 (98 %),
   above the 80 % the spec asks per terminal. Area counts: T1 main 45, pier 16, satellite 51, not published 2; T2 main
   39, pier 35, satellite 24, not published 2.
4. **`hidden="until-found"`**: React 19.3 writes `hidden` as a boolean, so the group gets `{ HIDDEN: 'until-found' }`
   (HTML attribute names are case-insensitive; the server HTML carries `hidden="until-found"`). A `beforematch`
   listener keeps the button in step when find-in-page opens the group. Request 2 asks for a shared helper.
5. **Tiles in ink**: the location line and the status line are ink (BU-6a: 24 tiles of 14 px muted text made every
   screen small print); a tile whose hours are not published leaves its status line empty, height kept (BU-6h: it
   names no one to ask), rather than "Hours not published" 7 times.
6. **The count line** ("214 places") is visually hidden until a filter narrows the list (the Kind control already
   shows 214); changes are still announced through the directory's separate polite status region.
7. **Picker values carry no tag**: they are counts of what the section page shows (its own records carry the tags).
   Flights shows the airport code, not a count of simulated flights.
8. **Ready at** is capped at six airports with "and N more" (a flights page listed 21 names).
9. **All 39 airports**: the tiles name the place ("Penang", not "Penang International Airport"), KLIA's full name on the
   lead tile. The depth badge is the page's own 14 px ink pill rather than the shared 12 px `Chip` (BU-6a: 17 rows of
   12 px badges and 14 px muted place lines made 23 and 17 runs of small print on one desktop screen; now 0), and a
   row is a two-line grid (name and badge, then the place), so a long Malay badge ("Penerbangan sahaja") no longer
   pushes each row to three lines (the Malay page was 4,895 px at 390, now 4,418). The map shows lit codes only and
   its markers are not links (the lists are the links); a one-line inline script opens the map's `<details>` at 64rem
   while the HTML parses (no shift). Without JavaScript the map stays
   closed at every width with its "Show on a map" summary showing, so one tap opens it.
10. **Meeting someone**: the food row is shown when the directory lists dine places before security at the airport,
    but it is not one of S0's counted `meetingRowFacts` rows (S0's rule counts curated outlets only, so KLIA has none;
    request 1). A car-park figure from an unverified rate is "Estimated", never "Official". Facilities names the first
    three kinds from `facilityKinds` (prayer room, nursing room, ATM first).
11. **`section-hub.tsx`** is no longer used by any page (the pickers replaced it); left in place because its test imports
    `HUBS` (request 5 for I2).

### Measurements

`node scripts/qa/round15-budgets.mjs --base=http://localhost:3732` on build 5 with
`--pages=/kul/shop-dine,/shop-dine,/map,/facilities,/transport,/parking,/lounges,/transit,/flights,/airports,/kul/meeting,/pen/meeting,/bki/meeting,/pen/shop-dine,/pkg/flights,/pen/transit,/lgk/transit,/szb/transit --langs=en,ms --widths=390,1440`
(108 measurements), and again on build 8 for `/airports` and `/kul/shop-dine` after decision 9 (output kept in the
scratch folder as `budgets-b5.txt` and `budgets-b8.txt`). As in B1 and B4, the header and footer are
round 14's: 1,818 px (EN) and 1,889 px (MS) at 390. "Estimate" swaps the measured footer for its budget (700 / 760).
The script exits 1 on every page because of round 14's footer and header (rows "foot", "sp12" from the footer's
legal lines, 16 header choices at 1440).

| Page (390) | EN measured | EN estimate / budget | MS measured | MS estimate / budget |
|---|---|---|---|---|
| Shops and food (KLIA), first view | 5,307 | **4,189 / 4,100, over by 89** | 5,675 | **4,546 / 4,400, over by 146** |
| Each picker (Terminal map, Facilities, Transport, Parking, Shops and food, Lounges, Transit) | 2,413 | 1,295 / 1,500 pass | 2,485 | 1,356 / 1,600 pass |
| Flights picker | 3,111 | 1,993 / 2,200 pass | 3,232 | 2,103 / 2,400 pass |
| All 39 airports (build 8) | 4,145 | 3,027 / 3,100 pass | 4,418 | 3,289 / 3,350 pass |
| All 39 airports (build 5, 12 px badges) | 4,182 | 3,064 / 3,100 pass | 4,895 | 3,766 / 3,350, over by 416 |
| Meeting someone (KLIA) | 3,040 | 1,922 / 2,500 pass | 3,114 | 1,985 / 2,700 pass |
| Meeting someone (Penang) | 2,886 | 1,768 / 2,500 pass | 3,006 | 1,877 / 2,700 pass |
| Meeting someone (Kota Kinabalu) | 2,760 | 1,642 / 2,500 pass | 2,903 | 1,774 / 2,700 pass |
| Coming soon (Penang, Shops and food) | 2,455 | 1,337 / 1,600 pass | 2,555 | 1,426 / 1,750 pass |
| Coming soon (Pangkor, Flights) | 2,528 | 1,410 / 1,600 pass | 2,665 | 1,536 / 1,750 pass |
| Short Transit (Penang, Langkawi, Subang) | 2,413 | 1,295 / 2,100 pass | 2,485 to 2,490 | 1,356 to 1,361 / 2,250 pass |

- **Desktop heights** (1440, EN, round 14's footer included): Shops and food 2,617 (14,456 after "Show all"), pickers
  1,285, Flights picker 1,751, All 39 airports 2,427 (build 8), Meeting someone 1,856, coming soon 1,320.
- **The directory's first view** at 390: controls 172 px, the first tile at 555 px, 17 choices on the first screen
  (budget 24), the answer at 214 px (limit 600); at 1440: 29 to 31 choices (34), the answer at 269 px (700).
  After "Show all" the page is 29,772 px at 390 and 14,456 px at 1440; nothing above the button moves (0 px).
- **Pickers**: 9 or 10 choices on the first screen at 390 (15); at 1440 25 to 28 against 18, of which 16 are round 14's
  banner and header. `/en/flights`: 19 or 20 at 390 (15) and 37 at 1440 (18): the field, six tiles and the first rows.
- **Meeting someone**: 14 or 15 choices at 390 (18), 23 to 26 at 1440 (24); one Sources disclosure; tags 1 per row.
- **Small print**: the directory's 14 px muted runs are the group count ("8 places") and text inside the closed Sources
  disclosure (B1's request 2: closed text counts); Meeting's are all inside the closed Sources. `/airports` had 23 runs
  of 12 px (the badges) and 17 of 14 px muted (the place lines) on a 1440 screen on build 5; on build 8 it has 0 runs of
  14 px muted text and its 12 px runs (7 at 1440, 5 to 7 at 390) are all round 14's footer and phone tab bar.
- **Repeats**: the directory's "repeats in main" (`/en/kul/shop-dine` ×26 at 1440, ×9 at 390) are the jump bar's
  in-page links (`#az-a` …), which the script counts as links to the page itself (request 3).

### Tests run

- `npx tsc --noEmit`: 0 errors. `npx eslint .`: 0 problems. `npx vitest run`: 88 files, **1,227 tests passed** (new:
  `directory-first-view.test.ts` 6, `picker-values.test.ts` 5, `meeting-rows.test.ts` 5; `i18n.test.ts` checks the
  Flights picker's scoped `home.*` keys and `sections.test.ts` the Malay "Tanya Kami").
- `e2e/round15-sections.spec.ts` and `e2e/round15-airport.spec.ts` in full on build 5, both projects, 2 workers:
  **271 passed, 5 skipped, 0 failed** (9.6 min). New cases: PG-T8 (8 tests: first view of 24 with all 214 links in the
  HTML, "Show all" with 0 px shift and focus on tile 25, no-JS, a letter and a link to a letter opening the rest,
  Category chips and select, Filters and `in=`, axe before and after), the short Transit pages (3), Meeting someone (3),
  PG-11 (the 7 pickers, `/en/flights`, the remembered airport, Malay, axe), PG-10 (2), PG-12 (4).
- After decision 9 (build 8): the same files filtered to PG-T8, PG-10, PG-11, PG-12, Meeting and Short transit, both
  projects: **79 passed, 1 skipped**.
- `e2e/round14-directory.spec.ts` (B's spec), desktop, build 8: 17 passed, 15 failed (listed below). This step
  adapted three of its helpers to the round-15 directory, which turned 8 earlier failures into passes: `openDirectory`
  opens the rest with "Show all 214" (the round-14 checks measure the whole list; PG-T8 owns the first view), S-T10
  accepts an empty status line only for `data-tile-status="none"` (decision 5), and the no-JS test allows tiles only
  inside the one `hidden="until-found"` group and checks that group's attribute.
- Other specs on build 5, desktop (2 workers; the batch stopped at its 25-minute limit after 140 of 234 tests):
  `access-round6`, `guides`, `handoffs`, `layout-round4`, `round14-directory`, `round14-logos` (6 passed),
  `round14-proportion` (38 of its tests). Earlier, on build 3 (desktop, stopped at 142 of 1,036 to save time):
  `commerce`, `map-round11`, `map`, `motion-round11`, `pages-round11`, `polish-round5`, `polish2-round10`.
- On build 8, desktop: `round15-redirects`, `round15-completeness`, `smoke`, `trust`, `services-redesign2`: 44 passed,
  23 failed. `round15-redirects` passes in full. Of the failures, this step's are `smoke:156`, `trust:184` and one
  CM-T5 canary (below); CM-T8's 58 missing records are B4's facilities, lounges and Kota Kinabalu bus rows and C's
  corporate office (none is a shops, picker, coming-soon or airports record); CM-T2, CM-T4, CM-T6 and CM-T7 are marked
  in the spec as expected to pass from S0.4, C1 or I1; the rest are B1's and B4's listed rows.
- Screenshots (deviceScaleFactor 1, reduced motion) on build 5 of `/en/kul/shop-dine` (first view, before and after
  "Show all"), `/en/shop-dine`, `/en/transit`, `/en/airports`, `/en/kul/meeting`, `/en/pen/shop-dine` and `/en/flights`
  at 390 and 1440, and of `/en/airports` and `/ms/airports` again on builds 6 to 8; looked at each. The shots are in
  the scratch folder (`shots/`, `shots6/`).

### Expected failures in other streams' specs (for integration)

| Test | Asserts | Spec | Replaced by |
|---|---|---|---|
| `smoke.spec.ts:156` | `/airports` shows its photographs above the filter form | 3.13 (h1, then the search with Filter under it, then the lists) | `round15-airport` PG-12 ("h1 and the search under it") |
| `round15-completeness.spec.ts:224` (CM-T5, one of its 15) | AP-SD5 "Filters can only work with what is published" on `/en/about-this-prototype` | 4 (AP-SD5 "What the sources tell us": Move to About's "Source coverage") | C5's About page (request 6) |
| `handoffs.spec.ts:54` (line 61) | `/ms/airports` links "Lapangan Terbang Antarabangsa Pulau Pinang" | 3.13, D-9 (tiles name the place: "Pulau Pinang") | `round15-airport` PG-12 |
| `motion-round11.spec.ts:75` (the `/en/flights` row), `:187` (the `/en/parking` row), `:292` (the `/en/flights` row) | the Flights picker's video hero and the Parking picker's drifting photograph with Pause | 3.12, D-3 (a picker has no hero) | `round15-airport` PG-11 (the other rows of these tests, and `:55`, `:128`, `:200`, `:265`, `:273`, are the home's and B1's hubs) |

Seen on build 5 and not caused by this step's pages: `round14-proportion.spec.ts:229`, `:259`, `:274` on `/kul`,
`/pen`, `/kul/parking`, `/kul/transit`, `/kul/transport`, `/kul/facilities` (B1's hubs and B4's sections),
`handoffs.spec.ts:11`, `:27`, `:37`, `:47`, `:129` (B1's overview, B4's facilities, transit and section rows), and
the rows B4 already lists in `guides`, `access-round6` and `layout-round4`.

### Old assertions of stream B's own specs, to rewrite in B6

| Tests | Asserts | Replaced by |
|---|---|---|
| `round14-directory.spec.ts:212` | the "Sort by" select on the face | Order in Filters (PG-T8 Filters test) |
| `round14-directory.spec.ts:326`, `:407`, `:435`, `:538`, `:576`, `:640`, `:660`, `:983` | Terminal, Open now, side of security and the category checkboxes on the face or in round 14's filter sheet (the `choose()` helper's radios in `main`) | PG-T8: Kind and Category on the face; Terminal, Area, side, Open now, Halal and Order in Filters |
| `round14-directory.spec.ts:1044` (2) | the filter rail's "more filters follow" cue | the rail is gone (Filters is a sheet at both widths) |
| `round14-directory.spec.ts:1092` | axe at the very end of the page | see Unfinished (the jump bar under the sticky header) |
| `commerce.spec.ts:66`, `:92`, `:125`, `:156`, `:188` | the directory's honest listing note, its filters on the face (halal, open now, near your gate), a tile past the first 24 | PG-T8 (the note's facts are in Sources; the filters in Filters) |
| `map-round11.spec.ts:103`, `:126`, `:156`, `:175`, `:205`, `:226` | the network map as large as the directory, terminal chips lighting markers, every code shown, pointer links on markers | PG-12 (the map is the page's own, lit codes only, markers not links, no chips) |
| `pages-round11.spec.ts:91`, `:98`, `:106` | the coming-soon page's "Ready now" panel and its promised kinds of connection (`:91` also reads B1's section bar) | PG-10 |
| `trust.spec.ts:184` | the "What each airport has here" legend heading on `/airports` (its badges still pass) | 3.13 ("the legend shrinks to the badges"); PG-12 |
| `polish2-round10.spec.ts:60` | the directory map names every domestic airport, with hover targets | PG-12 (lit codes only; the lists name every airport) |

B4's rows for `round14-directory.spec.ts:695`, `:848`, `:924` (lounges) and `commerce.spec.ts:220` to `:337` stand.

### Requests for integration

1. **S0 (`meetingRowFacts`)**: count the food row from the directory (dine places before security) as well as curated
   outlets; KLIA's directory lists dine places before security in both terminals but S0's rule finds none, so the
   row is shown but not counted in `counts`.
2. **S0 / I (shared parts)**: a small `untilFound()` helper (or a `RevealGroup` part) for `hidden="until-found"`, which
   React 19.3 cannot write; the directory uses `{ HIDDEN: 'until-found' }`.
3. **S0 (`round15-budgets.mjs`)**: in-page fragment links (`href="#…"`) are not repeats of the page's URL; text inside
   `hidden="until-found"` and closed `<details>` is not shown text (as B1's request 2).
4. **A (home)**: the hero's flight field can use `FlightSearchBox compact` (no scope sentence or examples), as the
   Flights picker does.
5. **I2**: delete what this step left unused: `src/components/coming-soon/section-hub.tsx` (`SectionHub`, with its test's
   `HUBS` import moved), the coming-soon model's photo helpers, `src/components/commerce/{directory-notes,glance-panel,rail-cue}.tsx`
   (`rail-cue` is now read only by the unused facilities directory), the dictionary keys `commercePages.frame`,
   `commercePages.listing`, `commercePages.partial`, `commercePages.coverage`, `commercePages.filters.{cuisine,level,price}`,
   `comingSoonPages.{plan,points,why,ready,elsewhere,hub}`, and the CSS only they read.
6. **C5 (credits, About)**: a `/credits#for-airports` group for the five international photographs `PageCredits` names on
   `/airports`; About's "Source coverage" can carry the directory's counts (214 places, 213 with a location, 207 with
   hours, 1 with halal status, 0 with a price), which the page no longer shows.
7. **Lead (D-2, spec 3.8)**: the shops directory's first view is about 90 px over its phone budget in English and 150 px
   in Malay with A's footer (estimates in the table). The 24 tiles are what D-2 asks; the next step would be a shorter
   tile anatomy (the category and location lines) or a budget of about 4,250 / 4,550.

### Unfinished

- **The shops directory's first view is over its phone budget**: estimates 4,189 / 4,100 in English and 4,546 / 4,400 in
  Malay with A's footer (request 7). The tiles are D-2's 24; the controls take 172 px.
- **`round14-directory.spec.ts:1092`**: axe's target-size rule flags the jump bar's letters at the very end of the page:
  the page now ends about 70 px after the list, so the bar's sticky range ends while it sits under the sticky header.
  The letters are not reachable by pointer there and keyboard focus scrolls them into view; hiding the bar once its
  range ends (or a later end for its sticky container) is left for B6.
- **The old assertions above** (B's own specs) are left for B6, not skipped; the expected failures in other streams'
  specs are for integration.
- **Not run on this build**: the phone project for the round-14 specs above, and the rest of `round14-proportion`.
- **The facilities directory and section hub** that the pickers replaced are unused (request 5 for I2).
