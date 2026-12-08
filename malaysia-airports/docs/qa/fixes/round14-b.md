# Round 14, Stream B fix log

Spec: `docs/design/round14-spec.md` (binding; "Revised:" paragraphs win). Owner decisions: every
default in section 11 accepted (D-1 to D-16). Stream B owns the files listed in spec 9.1.

## B0: logo pipeline (8 December 2026)

Spec sections 8.1, 8.2, 8.4 and 5.3: the Commons logo pipeline, the manifest, `fitLogo`, plate
names, the contact sheet and the tests. No board or directory component was touched.

### Files

| Path | What |
|---|---|
| `scripts/logos/sources.json` | The 52 marks the logo study found usable: 18 airlines, 34 shop brands (id, kind, IATA code, exact Commons title, owner) |
| `scripts/logos/fetch.mjs` | Phase 1 re-checks every file page through the Commons API (licence template, `License: pd`, no uploader licence, no deletion flag, trademark template), cached in `raw/pages.json`; phase 2a accepts local originals whose SHA-1 matches the API; phase 2b downloads the rest, checks SHA-1, writes `fetched.json` after every file. Options `--reuse-checks`, `--pause-before-downloads`, `--deadline-minutes`, `--only` |
| `scripts/logos/fetched.json` | What was fetched: URL, size, SHA-1, licence tag, trademark template, upload and retrieved dates |
| `scripts/logos/build.mjs` | Sanitise, trim to the drawn pixels in Chromium, SVGO 4.1.0, write `src/assets/logos/**` and `src/content/logos.generated.ts`; `--check` vets candidate files without touching the app |
| `scripts/logos/contact-sheet.mjs` | Every mark in its board plates and directory tile at real size, light and dark; `LOGO_BOXES` tries other `fitLogo` constants |
| `scripts/logos/plate-widths.mjs` | Measures the plate names in Inter 12/600 in Chromium; regenerates `src/lib/logos/inter-advances.ts` |
| `scripts/logos/ts-hooks.mjs`, `register-ts.mjs` | Let plain Node scripts import the app's TypeScript (`@/` alias, extensionless paths, asset imports as paths) |
| `scripts/logos/README.md`, `.gitignore` | How to run it; `raw/` is ignored here, so the root `.gitignore` (Stream A's) is untouched |
| `src/assets/logos/airlines/{ak,d7,sq,qr,ai}.svg` | The marks built so far (see "Counts") |
| `src/content/logos.generated.ts` | Generated: static imports, ratios, sizes, Commons facts; the full id lists of `sources.json` and `PENDING_LOGO_IDS` |
| `src/content/logos.ts` | Authored facts (`AUTHORED`: display name, wordmark only, current, one ink, hover colour), `AIRLINE_PLATE_NAMES`, `AIRLINES_WITHOUT_MARK`, the lazily built manifest (`getLogos()`, `logoById`, `airlineLogo`), `commonsUrl` |
| `src/content/brand-marks.ts` | Directory place and outlet names to brand ids (`brandIdForName`, `normaliseBrandName`, `BRAND_NAMES`) |
| `src/content/logos.test.ts` | 21 tests (L-T1): list, files, sizes, viewBox ratio, sanitisation, licence, credits, DEMO_AIRLINES coverage, plate names, board fit, brand mapping and counts |
| `src/lib/logos/fit.ts`, `fit.test.ts` | `fitLogo`, `fitPercent`, `fitAllBoxes`, `BOXES` (10 tests) |
| `src/lib/logos/marks.ts` | Client lookups: `airlineMark(code)` (plate name and image with per-box percentages), `brandMark(id)`, `srcOf` |
| `src/lib/logos/schema.ts` | zod schema of a manifest record (kept out of `logos.ts` so drawing a mark carries no zod) |
| `src/lib/logos/credits.ts` | `logoCreditLine(logo, lang)` and `logoCreditValues` from the spec 8.3 templates |
| `src/lib/logos/inter-advances.ts` | Generated advance widths of Inter 600 (test-only) |
| `src/lib/i18n/features/credits.ts` | `creditsPages.logos`: heading, the spec 8.3 intro, per-mark line, link text, changes, typeface line, in English and Malay (draft) |

### Counts

- **Listed and licence-checked:** 52 file pages re-checked on Commons on 8 December 2026: 18 airlines,
  34 brands; 48 PD-textlogo, 4 PD-shape (Royal Brunei, BOSS, Bath & Body Works, Furla); 50 carry
  the Trademarked template (Starbucks and ZUS do not; the credits treat every mark as a trademark).
  None refused.
- **Built (shipped files):** **5 airline marks** (AirAsia, AirAsia X, Singapore Airlines, Qatar
  Airways, Air India) and **0 brand marks**. 47 are pending download (`PENDING_LOGO_IDS`), see
  "Unfinished".
- **Airlines with marks:** 5 of the 21 demo airlines today (18 listed). MH, OD and CX have no usable
  mark (D-5) and show their plate name; the 13 pending airlines show their plate name until built.
- **Brands with marks:** 0 built of 34 listed. 68 of the 214 KLIA directory entries have a listed
  mark: 66 listing places (the study's 67 less "Eye Spy & Lacoste") and the curated outlets
  7-Eleven CAFe and Charlotte Tilbury. How many of those fit the tile is known once the files are
  built (`logos.test.ts` prints it).

| Mark | Original | Shipped | Ratio | Phone plate (spec k → tuned) | Wide plate (spec k → tuned) |
|---|---|---|---|---|---|
| AK AirAsia | 5,669 B | 3,950 B | 1.00 | 18 × 17.6 → 18 × 18.0 | 25 × 25.2 → 28 × 28.1 |
| D7 AirAsia X | 22,831 B | 3,413 B | 1.04 | 18 × 17.3 → 19 × 18.0 | 26 × 24.8 → 29 × 28.1 |
| SQ Singapore Airlines | 11,645 B | 4,426 B | 10.52 | 84 × 8.0 → 84 × 8.0 | 95 × 9.0 → 108 × 10.3 |
| QR Qatar Airways | 16,930 B | 5,663 B | 2.95 | 30 × 10.2 → 43 × 14.7 | 43 × 14.7 → 59 × 19.9 |
| AI Air India | 3,958 B | 2,003 B | 4.34 | 37 × 8.5 → 53 × 12.1 | 52 × 12.1 → 71 × 16.4 |

Every shipped file is under 6 KB, has a trimmed `viewBox` (ratio within 2 % of the manifest), no
`width`/`height`, and none of the rejected constructs.

### Decisions

1. **User-Agent.** `fetch.mjs` sends a plain descriptive client name
   (`ConceptPrototypeLogoFetch/1.0 (static logo pipeline; one request every 3 s)`) with no person,
   e-mail address, project name or repository URL in it; `LOGO_FETCH_USER_AGENT` overrides it if
   the owner wants the run to identify itself further. The study, which sent a descriptive one,
   met the same 600 s blocks: the limit is on the shared outbound address.
2. **Lacoste dropped** (34 brands, not 35): its only KLIA outlet is "Eye Spy & Lacoste", a
   co-branded store that a Lacoste mark alone would misname. "The Coffee Beans" is not mapped to
   The Coffee Bean & Tea Leaf (a different business).
3. **Turkish Airlines** uses `Turkish Airlines logo 2019 compact.svg` (3.7:1, PD-textlogo,
   Trademarked), as spec 8.1 asks when available. **JAL's** title has U+201D, not an opening quote:
   `Japan Airlines ”JAL" Wordmark (2011).svg`.
4. **Licence check, false positive fixed.** Burger King, % Arabica, Sony and Coach transclude
   `Template:Cc-by-sa-layout/styles.css` through `Template:Logo history`: a stylesheet, not a
   licence. Only top-level templates count as an uploader licence or deletion flag now.
5. **Sanitising.** A plain public DOCTYPE (Adobe Illustrator writes one) is dropped; an internal
   subset is accepted only when it holds nothing but simple text entities, which are expanded
   first; anything else is rejected. Live `<text>` is rejected too (it would render in a fallback
   font). The shipped files are re-checked against the full list, DOCTYPE and ENTITY included.
6. **Trim by drawn pixels**, not `getBBox()`: strokes, clips and masks count, invisible helper
   shapes do not. The trim is measured again after optimising and must not move by more than 1 %.
7. **Precision.** SVGO runs at about 1/10,000 of the long side; when a file is over 6 KB it drops a
   decimal place at a time, but never so far that a point moves more than 0.1 CSS px at the
   largest size the mark is shown (`fitLogo` in its kind's boxes). AirAsia X (22.8 KB of
   Illustrator paths) needed whole units: 3.4 KB, invisible at 29 px; Qatar 0.1 units: 5.7 KB.
8. **`fitLogo` board constants tuned by eye** (spec 8.4 invites it): `boardStacked.k` 0.8 → 1.15,
   `boardWide.k` 0.7 → 0.95. At the starting values a 3:1 mark was 10 px tall on the phone plate
   and 15 px on the wide one; "QATAR" and "AIR INDIA" were unreadable at 1x and the plates looked
   half empty beside the typographic plates. Now a disc fills the plate's usable height, a 3:1 mark
   is 15 and 20 px tall, the widest wordmark stops at 90 % of the plate. `tile` and `outletPage`
   keep the spec's values until brand marks are built and can be judged (B5).
9. **Plate names** (5.3), all 21 at most 100 px in Inter 12/600 (Chromium, kerning on):
   Malaysia Airlines 98.7, Cathay Pacific 83.6, Batik Air 48.7 (Batik Air Malaysia would be
   103.2), Turkish Airlines 90.4, British Airways 87.4, Etihad Airways 86.6, Japan Airlines 82.9,
   Qatar Airways 82.3, China Airlines 80.8, Royal Brunei 72.4 (the full name is 119.6), ANA 26.6
   (All Nippon Airways 110.1), SIA 19.9 (Singapore Airlines 106.3), the rest shorter. Held in
   `AIRLINE_PLATE_NAMES` (client-safe) rather than in `DEMO_AIRLINES`, which the board's client
   code must not import; the test checks the keys match `DEMO_AIRLINES`.
10. **One ink and hover colour.** `mono: false` only for the spec's solid shapes (7-Eleven,
    McDonald's, illy); airlines are always colour. New field `hoverColour`: false for ZUS Coffee,
    whose file is a white wordmark that would vanish on a light tile on hover (B5 must not
    cross-fade it).
11. **Bundle.** Everything at module level in `logos.ts` and `logos.generated.ts` is a plain
    literal; the manifest with owners, titles and dates is built only by `getLogos()` and the
    lookups. `marks.ts` reads only the file table, `AUTHORED` and the plate names, so a board or
    directory component carries no credit data and no zod. The chunk is measured in B9.
12. **Credits strings now.** The spec 8.3 intro and per-mark line are in `creditsPages.logos`
    (English and Malay draft) so `logos.test.ts` can check every mark's line in both languages
    ("Public domain in the United States", "Domain awam di Amerika Syarikat", the tag, the
    retrieved date, no "registered"). The credits section itself is B8.
13. **Pending marks are explicit.** `sources.json` is the plan; `logos.generated.ts` lists the
    planned ids and `PENDING_LOGO_IDS` (planned, not fetched). The tests are strict about
    everything built (every fetched file is built, nothing else ships) and print the counts.

### Contact sheet

`contact-sheet.mjs` at device scale 1, Inter installed, tokens from `globals.css`. Files:
`/tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/r14/build/b/contact-sheet/logos-airlines.png`
and `logos-brands.png` (scratch). Looked at by eye: the five built airline marks are centred and
legible at 1x on both plates in both themes once the board constants were tuned (decision 8);
the AirAsia script inside the 18 px disc is a symbol rather than readable text on the phone plate
(the name is in the row's text). Every plate name fits its plate (no overflow reported). No mark
was dropped for legibility. The 47 pending marks appear as typographic plates and tiles.

### Tests and checks

- `npx vitest run`: 59 files, 928 tests passed (31 new: `logos.test.ts` 21, `fit.test.ts` 10).
- `npx tsc --noEmit`: 0 errors (route types from `NEXT_DIST_DIR=.next-r14b0 npx next typegen`;
  `tsconfig.json` and `next-env.d.ts` restored before the commit).
- `npx eslint` on the new and changed files: 0 problems.
- No Next.js build or e2e in this step: no component imports the marks yet (B1).

### Unfinished

1. **47 marks pending download.** `upload.wikimedia.org` answered HTTP 429 (`Retry-After: 600`)
   to every download from this session's shared outbound address from 09:31 to 12:12 UTC (a
   retry every 15 minutes, each refused); the API answered (with short 429s) and all 52 licence checks passed. AirAsia and AirAsia X
   were downloaded at 09:31; Singapore Airlines, Qatar Airways and Air India are the logo study's
   copies from earlier today, accepted because their SHA-1 matches the API's. To finish (B1 first):
   ```sh
   NODE_USE_ENV_PROXY=1 node scripts/logos/fetch.mjs --reuse-checks --deadline-minutes=120
   NODE_PATH=<svgo 4.1.0>/node_modules node scripts/logos/build.mjs
   node --import ./scripts/logos/register-ts.mjs scripts/logos/contact-sheet.mjs <scratch>
   npx vitest run src/content/logos.test.ts src/lib/logos
   ```
   then look at every new mark on the contact sheet (one ink and dark theme especially; set
   `mono: false` for any name reversed out of a filled shape), check Emirates (99 KB original) and
   Krispy Kreme (38 KB) against 6 KB, Air Borneo's PNG (the PNG branch is tested only on a
   synthetic image), tune `tile`/`outletPage`, and record the final counts here.
2. `current: 'check'` marks to confirm by eye against the brands' signage: AirAsia X, Firefly,
   Royal Brunei, KFC, Dunkin', Michael Kors.

### Requests to Stream A

- `svgo@4.1.0` as an exact devDependency (spec 9.2, A0). Until it is in `package.json`, `build.mjs`
  runs with a scratch install on `NODE_PATH`; `package.json` was not edited.

## B1 + B2: airline marks and board rows (8 December 2026)

Spec sections 5.1 to 5.4 (and the parts of 5.7, 5.9 and 5.10 the row itself carries). Synced with
Stream A first: `git merge claude/mahb-airport-website-h870v8` (A0, A1, A4; no conflict),
`node_modules` re-linked from the main working copy (`npm ls`: `motion@14.14.0`, `svgo@4.1.0`).
Build `.next-r14b2`, served on port 3671 (`next start`, `METRICS_STORE=memory`,
`TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`). Baseline for comparisons: the merge commit `cff26ea`
exported with `git archive` into the scratch folder and built there (`.next-r14b2base`, port 3672).

### Files

| Path | What |
|---|---|
| `src/components/flights/airline-mark.tsx` (new) | `AirlineMark`: the white logo plate (7rem x 1.375rem stacked, 7.5rem x 2.25rem wide, from A's tokens), the mark as an `<img alt="">` of the statically imported file sized by `fitLogo` per plate, or the plate name in 12/600 (`text-board`, dark on white in every theme). `size="row"` follows the row's own container; `sm`/`lg` are fixed. Hairline on light surfaces only; `CanvasText` border in forced colours (A's `logo-plate`) |
| `src/components/flights/flight-status-pill.tsx` | `AirlineBadge` (hashed colour code) removed; new `FlightStatusText`: 8 px dot in the tone's `-solid`, the word in its `-fg`, 14/600, live ring for boarding and final call, `CanvasText` ring in forced colours, `data-status` kept |
| `src/components/flights/flight-row.tsx` | Rewritten: one `<li data-flight-row>` per flight, a size container (`@container/row`); stacked, wide and narrow layouts from one DOM (line wrappers become `display: contents` on a named-area grid when wide); `flightRowName` (the row as one link name, spec 5.7); `rowDayLabel`, `flightHref` and the `FlightRow` props kept (`layout` still accepted, see decision 2) |
| `src/components/flights/flight-board.tsx` | The table and the duplicate card list are gone: each hour group is a plain `<div>` with a sticky `<h3>` divider (`h-board-divider`) and an `<ol>` of rows; a flat `<ol>` for previews. `useArrivedRows` deleted. First 8 rows load their marks eagerly. `@container/board` sets A's `--row-h`, which now sizes the loading placeholder rows. Phones: the compact header row is read out only (decision 5) |
| `src/components/flights/flight-board-explorer.tsx`, `board-toolbar.tsx` | Phones: "Earlier" beside the search field, "Pause" at the end of the status chips, "Status" label read out only (decision 5) |
| `src/components/flights/flight-status-hero.tsx`, `saved-flight-card.tsx` | `AirlineMark` (stacked plate) replaces the badge on the flight page and in My journey; a name plate makes the airline's name beside it screen-reader only |
| `src/lib/i18n/features/flights.ts` | `flightPages.board.row.*` (17 keys, English and Malay draft): the parts of the row name, "Gate"/"Belt" labels ("Pintu"/"Karusel"), "was {time}" ("asal {time}") |
| `src/lib/logos/marks.ts` | The airline path no longer reads the authored shop table (decision 8) |
| `src/content/brand-marks.ts` | The quote characters in the name normaliser written as escapes (A's Inter coverage test read U+02BC in the source) |
| `scripts/logos/build.mjs`, `README.md` | Use the app's `svgo@4.1.0` devDependency (refuses any other version); no scratch install |
| `src/components/flights/{disruption-help,flight-not-found,flight-search-box,flight-summary,journey-timeline,ops-status,parked-car-card}.tsx` | A1's requests 1 and 2: `text-ink` dropped from every `link-action` (the quiet `text-ink-2` link in the search box kept, as A did); `text-[0.8125rem]` → `text-xs` |
| `src/components/flights/flight-row.test.ts` (new) | 6 unit tests: the row name in both languages (moved, early, cancelled, unassigned gate, day, board airport, codeshares, contains the city), every demo airline has its plate name and MH/OD/CX the name plate |
| `e2e/round14-board.spec.ts`, `e2e/support/round14-b.ts` (new) | F-T1 to F-T4 and F-T15, and the replacements for A's tests that read the round-13 table (below) |
| `e2e/flights.spec.ts`, `e2e/flight-round5.spec.ts` | Updated for one list and the new link names (below) |

### The row

- **Wide (row 58rem and up, 64 px):** `time 6rem | plate 7.5rem | flight 5.75rem | place 1fr | [airport 3.5rem] | gate 7rem | status 10rem | save 2.75rem`, 10 px between columns, 16 px at the left end; the save button's 44 px target reaches into the right padding. From 69rem of row the place cell gets an airline-name column (9.5rem, truncates first). A moved time shows the old one struck through (14 px) before the new one (19/600 in the delayed tone's foreground); codeshares a `+2` pill after the number.
- **Stacked (below 58rem, 92 px):** line 1 (24 px) time · place (truncates) · code · save; line 2 (22 px) plate · flight 14/600 · airline (truncates; left out when the plate already shows the name); line 3 (20 px) status · "was 09:15" (truncates) ... terminal and gate; 10 px top, 9 px and the 1 px hairline bottom, 4 and 2 px between lines.
- **Narrow (below 17rem, 200 % zoom, 138 px):** time · code · save; the place alone; flight · airline (no plate); status; gate. 8 px at each end.
- Every part is `flex: none` and one line except the one that may truncate. Heights are minimums in rem (A's `--spacing-row-board*` less the hairline), so a row grows only with text spacing and grows like its neighbours.
- Link: the place, stretched over the row (`after:inset-0`), name from `flightRowName`, `scroll-margin-top: sticky + divider + 0.5rem` on the link and the save button; the row rings on focus (`focus-ring-inset`). Every visible cell is `aria-hidden`: a row exposes exactly its link and its save button (checked in `flights.spec.ts`).

### Decisions

1. **Breakpoints: wide from 58rem, narrow below 17rem** (spec: 60rem and 17.5rem). The page gutter is `clamp(1rem, 4vw, 3rem)`, so a 1024 px window gives a 940 px board (58.75rem), not 60rem: with the spec's threshold, F-T1's 64 px rows at 1024 would have been 92 px stacked rows. And at 125 % text the 390 px phone's gutter is 20 px, so its row is 17.4rem: with 17.5rem it took the narrow layout, against the spec's "115 px stacked at 390 px and 125 %". 320 px at 100 % is 17.9rem, 200 % zoom about 10rem. Measured, not guessed: `round14-board.spec.ts` pins the layout at every tested width and text size.
2. **The row follows its own width** (`@container/row` on the `<li>`), not the board's. So search results, the not-found page's "same flight today" and the previews get the same row wherever they are listed (stacked in an 830 px results column, wide on the boards); `layout="card" | "table"` is still accepted and changes nothing. Removing the explicit variants removes the third copy of every class.
3. **The wide columns are tighter than the spec's** (time 6 not 6.5rem, flight 5.75 not 6rem, status 10 not 10.5rem, 10 not 12 px gaps, save into the padding), measured in Inter: the longest demo place, "Bangkok (Don Mueang)" (192.7 px at 17/600) and DMK (32.9 px), needs 234 px; the spec's columns left 192 px at 1024 px. Now 236 px. The longest status, "Daftar masuk ditutup", is 141.8 px plus its dot and gap: 158 of 160 px.
4. **Stacked line 1 keeps 190 px for the place at 390 px** (8 px gaps, the save target reaching 16 px into the padding): "Bangkok (Don Mueang)" fits at 100 % text in both languages (F-T2). The spec's 228 px assumed a smaller time and code.
5. **The phone board loses its header row (F-T13).** 92 px rows put the fourth row's bottom at 815 px, below the phone bar at 785 (`screens-round13.spec.ts:64`, the round-13 rule, which F-T13 keeps). On phones the compact header (time window, "Updated", "Pause", "Earlier") is now read out only; "Earlier" sits beside the search field and "Pause" at the end of the status chips (both `sm:hidden` copies of the header's buttons, which are `max-sm:hidden`), and the "Status" label is read out only so more chips show. Fourth row bottom: **770 px** (en and ms, 7 December 09:40, the test's clock). At 18 November 09:40 the first hour has three flights left, so the fourth row comes after a second divider and ends at **806 px**: F-T13 fails at that instant. B3 reworks the top of the list ("Now · 09:40", "Show earlier flights today") and must win those 21 px back; noted under Unfinished. `screens-round13.spec.ts:64` (ms) failed on the merged base and passes now.
6. **Malay board header at 1440:** the refresh interval ("Dimuat semula setiap 30 saat") is read out only below 96rem, so the header stays one row and five 64 px rows end at 890 px (≤ 900) in both languages. It wrapped to two rows (912 px).
7. **Plate names never repeat the airline beside them:** a name plate (MH, OD, CX and the airlines whose marks are not built yet) shows the name; the stacked row, the flight page and the saved card then leave the second copy to screen readers. The wide board's airline column keeps every name (a column with gaps reads worse).
8. **Day mark:** in hour groups "+1"/"−1" after the time (the divider names the day; spec 5.2); in short lists without dividers (the home and airport previews, search) the word ("Tomorrow"), as round 4 required (`trust.spec.ts:209` still passes).
9. **First-load JS, airline path:** the first build carried the whole authored table of 52 marks (shop names, one-ink flags) into every page with a board preview, because `airlineMark` read `authoredLogo` for two constants. Airlines now use fixed values (`mono: false`, `hoverColour: false`): 0.8 KB gzip less on each route below.
10. **Kept for B3/B4:** the hour divider labels ("From 09:00 · 3 flights"), the floating Demo marker, the earlier/later window and "Show more" (40 rows) are unchanged until B3; the CSS `arrive-flip` stays on the rows until B4's Motion entry (one element per flight, so a layout switch no longer replays it: tested).

### Measurements (build `.next-r14b2`)

| Check | Result |
|---|---|
| F-T1 row heights, `/en` and `/ms`, departures and arrivals, every rendered row | 92.0 px at 320, 360, 390, 768; 64.0 px at 1024, 1440 (±0.5; the first build measured 92.02/93.02: a 20.02 px status line and the hairline outside the height, both fixed) |
| F-T2 at 125 % text | 115 px stacked at 390 (three lines), 80 px wide at 1440 (a 66rem board), all equal |
| F-T2 at 200 % zoom (195 px window) | narrow layout, every row 138 px, no plate, nothing outside the row, no sideways scroll |
| Places cut | none at 390 px or 1024 px in either language; at 320 px: Kuala Terengganu, Ho Chi Minh City, Bangkok (Don Mueang); at 390 px and 125 %: those and Denpasar (Bali); none at 1440 px and 125 % |
| F-T3 | each flight id in exactly one element, no `<table>` in the board |
| F-T4 | every plate 112 x 22 px (phone) or 120 x 36 px (desktop); MH, OD, CX name plates; marks shown on the KLIA boards at 09:40: AK, D7, JL, QR, SQ, TK; marks are `/_next/static/media/*.svg`, `alt=""`; the first rows' images load; every link name starts "{code} {number}, {airline}, " and contains the place shown |
| F-T15 | no plate name overflows at 320, 390, 1024, 1440 px, 100 and 125 % text ("Malaysia Airlines" is the widest) |
| Overlap check (new in `boardRows`) | no two of time, place, code, plate, flight, status, gate, save overlap and none leaves the row, at every tested width and size |
| Phone first screen (390 x 844) | fourth row bottom 770 px (bar at 785), 7 December; 806 px on 18 November (decision 5) |
| Desktop fold (1440 x 900) | fifth row bottom 890 px, en and ms |
| axe (WCAG 2.2 A/AA tags), 390 and 1440, light and dark | 0 violations on `/en/kul/flights`, `/ms/kul/flights?dir=a`, `/en/kul`, `/en`, a flight page, My journey with a saved flight (24 scans) |
| Forced colours (emulated) | plates outlined in `CanvasText`, hairlines, status dots and words visible (screenshot `others/forced-1440.png`) |
| CSS (first load, gzip -9) | 42,284 B vs 41,391 B on the merged base: +893 B (the row's container-query and grid classes); A's 40.3 KB end-of-round budget is reached in A7 |

First-load JS (gzip -9, `scripts/qa/first-load-js.mjs`), merged base → B2; every other route within 50 B:

| Route | Base | B2 | Change |
|---|---|---|---|
| `/[lang]/[airport]/flights` | 204.6 KB | 206.5 KB | +1,892 B |
| `/[lang]/[airport]/flights/[flightId]` | 205.3 | 207.2 | +1,999 B |
| `/[lang]/[airport]` | 200.1 | 202.2 | +2,168 B |
| `/[lang]` | 199.6 | 201.7 | +2,167 B |
| `/[lang]/journey` | 224.7 | 226.9 | +2,211 B |
| `/[lang]/search` | 193.9 | 196.0 | +2,113 B |

(With 6 marks built the same routes measured +1.6 to +1.9 KB: each built airline mark adds about 60 B
of import and table entry, so all 17 shippable airline marks would add about 0.4 KB more.)

What it is: the plate (component, `fitLogo`, the airline file table and plate names), the status text and the row name builder, net of the deleted table, card copy and `useArrivedRows`. The board routes have +16 KB in the spec's budget; the home, airport, journey, search and flight pages have +6 KB, which A's `Reveal` (+5.5 KB measured in A4) would exceed together with this. See requests.

### Screenshots, looked at

`r14/build/b/shots/{en,ms}-{d,a}-{320,390,768,1024,1440}-{light,dark}.png` (40, scratch folder) and
`r14/build/b/others/` (home, airport, flight page, My journey, search at 390 and 1440; forced
colours). By eye: the wide board reads as a timetable, columns aligned row to row, tabular figures,
the plates a quiet white band in one column, the struck old time and the delayed time in one cell;
the phone rows are three calm lines with the plate opening the second; Malay statuses fit; the
board itself is the same in both themes (it is a dark surface in both) and the page around it
follows the theme. Iterations that came from looking: the save target moved into the padding (the
place had 175 px at 390), the duplicate airline name beside name plates went, the phone header row
went (fourth row), the Malay header kept to one row (fifth row), "Status" read out only on phones
(one chip showed).

### Tests run

- `npx tsc --noEmit`: 0 errors. `npx eslint src/components/flights e2e/...`: 0 problems.
- `npx vitest run`: 66 files, 986 tests passed (the merged base had 63 files and 949 tests from A4; +1 file `flight-row.test.ts`, 6 tests, and the logo tests for the new marks).
- `round14-board.spec.ts`, `flights.spec.ts`, `flight-round5.spec.ts` on the final build, both
  projects, 2 workers: **114 passed, 18 skipped, 0 failed** (the skips: the size tests of
  `round14-board` set their own viewports and run in the desktop project only; the others are
  skipped as written).
- Stream A's specs that read the board, against `.next-r14b2`: `screens-round13`, `access-round6`,
  `trust`, `smoke`, `polish2-round10`, `layout-round4`, `verify-round6`, `verify-round7`,
  `speed-round5`, `handoffs`, `motion-round11`, `shell`. Failures, each checked against the merged
  base build:
  - **Expected, replaced in `round14-board.spec.ts` (A removes the old ones in A7):**
    `access-round6.spec.ts:159` (en, ms; reads `table tbody tr`), `access-round6.spec.ts:171`
    (390, 1440; waits for a "View flight" link), `access-round6.spec.ts:291` ("Lihat penerbangan
    … Pulau Pinang" link name), `trust.spec.ts:132` (`tbody tr`), `smoke.spec.ts:102` ("View
    flight MH" link name in the home search), `polish2-round10.spec.ts:93` (`tr.arrive-flip`).
    The replacements: "five board rows above a 900 px desktop fold" (en, ms), "one Demo marker in
    every view of a filtered board" (390, 1440), "a Malay board row names Pulau Pinang and opens
    its flight page", "the home flight search lists demo-labelled rows that read in full", "board
    rows animate once and never replay after a layout switch".
  - **Failing on the merged base too (not B2's):** `layout-round4.spec.ts:59` (map on a phone),
    `layout-round4.spec.ts:108` ("malaysiaairports" broken at 360 px and 125 %), 
    `polish2-round10.spec.ts:16` (Malay section bar at 1280, 1440, 1920), `screens-round13.spec.ts:155`
    (Malay bottom-bar labels at 125 %).
  - `speed-round5.spec.ts:128` (header tooltip) failed once under load and passes alone on both builds.

### Logo downloads (B0's unfinished item 1)

`fetch.mjs --reuse-checks --deadline-minutes=90` from 12:12 to 13:45 UTC with the plain client name
B0 used (the computed task offered a User-Agent naming a person's repository; I did not send it, as
the session's privacy rule allows personal details only on the user's own request, and B0 had shown
the 429s are on the shared address, not the client name). Commons answered HTTP 429 with
`Retry-After` almost throughout; downloads went through in three short windows:

| Fetched (SHA-1 checked) | Built | Shipped size |
|---|---|---|
| FY Firefly (12:13) | yes | 5,311 B |
| TR Scoot, JL Japan Airlines, KL KLM (13:13-13:14) | yes | 1,333 / 391 / 1,812 B |
| EK Emirates (13:14) | **no**: 16,114 B after optimising at the finest precision the 0.1 px rule allows, over the 6 KB limit (spec 8.2, L-T1) | name plate "Emirates" |
| NH All Nippon Airways, TK Turkish Airlines (13:29-13:30) | yes | 925 / 3,639 B |

- **Built: 11 airline marks** (AK, D7, FY, SQ, TR, QR, JL, KL, NH, TK, AI), 0 shop marks. Looked at
  on the contact sheet (`r14/build/b/contact-sheet-b2/logos-airlines.png`): Scoot's disc is small but
  clear on the phone plate; JAL is heavy but legible; KLM, ANA and Turkish (the compact mark) read
  well on both plates. On the board at 1440 (`shots/en-d-1440-*.png`) the JAL plate sits beside the
  name plates without crowding.
- **Not shippable: Emirates.** `build.mjs` now records a fetched original it cannot ship in
  `UNBUILT_LOGOS` (generated, with the reason) instead of failing the manifest test; `logos.test.ts`
  checks that every unbuilt id was fetched and has a reason, and that the airline then has its name
  plate. Ways to get it under 6 KB: a simplified trace of the calligraphy (an edit of the mark, which
  D-6 does not cover), or a 2x PNG under 20 KB as for Air Borneo (needs the owner's approval of the
  exception to 8.2). Until then "Emirates" in the name plate.
- **Still pending (40):** MY (gave up after 4 attempts), BA, KE, EY, BI, CI and all 34 shop marks.

### Unfinished

1. **40 marks still to download** (see above): rerun
   `NODE_USE_ENV_PROXY=1 node scripts/logos/fetch.mjs --reuse-checks --deadline-minutes=120`, then
   `node scripts/logos/build.mjs`, the contact sheet and `npx vitest run src/content/logos.test.ts`.
   Needed before B5 (shop tiles). Emirates needs a decision (above).
2. **F-T13 at 18 November 09:40** (the suite's instant): the fourth phone row ends at 806 px, 21 px
   below the phone bar, because the first hour group has three flights left and the fourth row comes
   after a second divider. At the round-13 test's instant (7 December 09:40) it ends at 770 px. B3
   (the anchored list, "Now · 09:40", "Show earlier flights today") must win those 21 px back.
3. B0's item 2 is still open: the `current: 'check'` marks (AirAsia X, Firefly, Royal Brunei, KFC,
   Dunkin', Michael Kors) to confirm by eye against the brands' signage; AirAsia X and Firefly now
   show on the board.
4. The spec's 4-line narrow variant is 5 lines here (the city needs a line of its own at 200 % zoom:
   line 1 would have left about 15 px for it). F-T2 is met (equal rows); recorded as a deviation.

### Requests to Stream A

1. `--spacing-row-board-narrow`: measured **8.625rem (138 px)** for the narrow row (five lines; your
   starting value 7.125rem). The rows are uniform either way (the content sets 138 px), but the
   `row-h-narrow` estimate for `contain-intrinsic-size` (B3) should be exact.
2. The comment above `--row-h` in `globals.css` names `@min-[17.5rem]` and `@min-[60rem]`; the board
   uses **17rem and 58rem** (decision 1, with the numbers). Please update the comment (the board's
   classes are already `row-h-narrow @min-[17rem]/board:row-h-stacked @min-[58rem]/board:row-h-wide`).
3. **Tests in your files to remove or rewrite in A7** (replacements are in `round14-board.spec.ts`):
   `access-round6.spec.ts:159` (en, ms), `access-round6.spec.ts:171` (390, 1440),
   `access-round6.spec.ts:291`, `trust.spec.ts:132`, `smoke.spec.ts:102`, `polish2-round10.spec.ts:93`.
4. **Failing on the merged base already (not B's)**, found while running your specs against B2 and
   confirmed on a build of `cff26ea`: `layout-round4.spec.ts:59` (map on a phone, both projects),
   `layout-round4.spec.ts:108` ("malaysiaairports" split at 360 px and 125 %, both projects),
   `polish2-round10.spec.ts:16` (the Malay section bar at 1280, 1440 and 1920 px: 9 cases),
   `screens-round13.spec.ts:155` (Malay bottom-bar labels at 125 %, both projects).
5. **Budget risk, +6 KB per route (spec 7.3):** the airline plate and row add 2.0 to 2.2 KB to the
   home, airport, journey, search and flight pages (they carry a board preview or the plate); with
   `Reveal`'s +5.5 KB those routes would be about +7.6 KB. Please measure together in A5/A7; if it must
   fit, B can lazy-load the plate table for previews (decision for the owner, not taken here).
6. Main-dictionary keys B no longer uses: `flights.board.origin` (the old table header);
   `flights.board.destination` is still used only by `design-system/board-sample.tsx` (yours, the
   round-13 table specimen, which no longer matches the board: the A7 specimen rewrite).
   `flights.search.viewFlight` is still used by `home/departing-now.tsx` (yours); the board's rows now
   read "{number}, {airline}, to {city} ({code}), …" (spec 5.7), so "Departing now" could match.
