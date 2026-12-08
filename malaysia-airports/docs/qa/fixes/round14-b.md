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

## Lead decisions (8 December 2026, 15:30 UTC)

Answers to the owner decisions raised in B0 and B1+B2, so later steps need not wait:

- **Emirates (EK) mark over the 6 KB limit.** Accept it up to 20 KB after optimisation. It is one
  immutable-cached image; the calligraphy cannot be simplified without redrawing it. Keep 6 KB for
  every other mark and record EK as the single named exception in `logos.test.ts`.
- **Marks flagged `current: 'check'`.** Accept a mark when its Commons file page does not put it in a
  former/historical logo category and no newer logo file of the same brand exists on Commons;
  otherwise use the typographic plate. Write the result per mark in this log.
- **Logos still blocked by HTTP 429 when B5 starts.** Do not wait more than one 15-minute back-off
  cycle per attempt: build the directory with whatever marks have arrived (typographic plates for the
  rest, which the design already supports), keep the fetch resumable, and list what is missing. The
  integrator retries the remaining downloads at the end.
- **Board plates, by eye (lead, from `shots/en-d-1440-light.png`).** The AirAsia disc reads clearly
  smaller than the JAL and AirAsia X marks in the same plate (about 22 px in a 36 px plate). Compact
  marks (ratio near 1:1) should come up to about 80 % of the plate height so every row's mark looks
  the same size; re-check the contact sheet after the change. The typographic plates ("Malaysia
  Airlines", "Batik Air") look right.

## B3 + B4: seamless scroll and board motion (8 December 2026)

Spec sections 5.5 to 5.10 and the board parts of 7 (7.2 item 2, 7.4, 7.5). Build `.next-r14b4`,
served on port 3672 (`next start`, `METRICS_STORE=memory`, `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`).
B2's unfinished item 2 (F-T13 at the suite's instant) is fixed here (decision 3). The suite's
clock throughout: 18 November 2026, 09:40 at KLIA (`MORNING`), and 23:30 for the night (`NIGHT`).

### Files

| Path | What |
|---|---|
| `src/components/flights/flight-board-explorer.tsx` | Rewritten around one frozen day list (`BoardList`: ids in order, dates, anchor, start, rendered count). Built on the first feed answer and on a filter, search or direction change; never on a refresh. Pages of 30 (sentinel and "Show 30 more"), rows painted five per frame, "Show earlier flights today (n)" (a toggle), the end-of-day block and "Show tomorrow's departures (n)", the quiet-night rule, the skip link, the updates pill and "Refresh list", the `#flightId` return, `?date=`, the count announcements, `RouteMotion features="animation"` around it all |
| `src/components/flights/board-model.ts` | `BOARD_PAGE` (30, replaces `BOARD_ROW_LIMIT`), `QUIET_ROWS`, `SENTINEL_MARGIN_PX`, `selectDayList`, `listChanges`, `laterDays`, `flightIdFromHash`, `lateInDay`, `headHours`/`hourKey`/`HEAD_ROWS`, `dayStart`; `?date` in `readBoardParams`/`boardQueryString` |
| `src/components/flights/board-motion.tsx` (new) | B4: `BoardRowItem` (the row's `<li>`: entry once, change cue), `RowEntryContext`/`rowEntries`, `UpdatesPill` (`AnimatePresence` + `m.div`). Imported only by the explorer |
| `src/components/flights/flight-board.tsx` | `groupLabel`, `groupTotal`, `groupFlights`, `listStart`, `listEnd`, `listStyle`, `listKey`, `rowItem` props (all optional: the previews are unchanged); hour groups get `content-visibility: auto` with an exact `contain-intrinsic-size`; dividers static under compacted chrome; `--row-h` moved onto the board's children (decision 9); `arrive-flip` removed from rows; the banner flag no longer forces layout inside a render (decision 11) |
| `src/components/flights/flight-row.tsx` | `item` prop (`FlightRowItem`) so the full board can render rows through `BoardRowItem` without the previews carrying motion; `values` for the change cue; scroll margin grows by the pill (`--board-pill`); the row's focus ring drawn by the link's `::after` instead of `:has()` (decision 11) |
| `src/lib/providers/use-flight-feed.ts` | `keepUnchanged`: a new answer keeps the previous object of every unchanged flight, so memoised rows re-render only when their flight changed (spec 5.9) |
| `src/lib/i18n/features/flights.ts` | 37 new `flightPages.board.*` keys in English and Malay (draft): spans, "Now · {time}", "{day} · {date}", loaded counts, "Show earlier flights today ({count})", "Show {count} more ({left} left today)", the end-of-day lines and next-day buttons, skip link, updates pill, "List updated.", `?date` note, quiet-night lines, empty states. Removed the round-13 window strings (`window`, `windowTerminal`, `earlierLimit`, `laterLimit`, `emptyTitle*`, `emptyBody`, `nextTitle*`, `nextWindow`) and `rows.showMore`/`rows.shownOf` (no longer used) |
| `src/app/[lang]/[airport]/flights/[flightId]/page.tsx` | The trail's "Flights" link (the flight page's way back to the board) is `/{airport}/flights?dir={d|a}#{flightId}` |
| `src/components/flights/board-model.test.ts` | +15 tests: the day list (anchor, set aside, later days, yesterday's delayed flight, a flight delayed into tomorrow, search and status over the span), `listChanges`, `laterDays`, `?date`, `flightIdFromHash`, `lateInDay`, `headHours` |
| `e2e/round14-board.spec.ts`, `e2e/support/round14-b.ts` | F-T5 to F-T13, F-T16 to F-T18 and the F-T14 replacements (below); helpers `watchLayoutShift`, `layoutShift`, `rowIds`, `scrollDown`, `runningAnimations`, `NIGHT` |
| `e2e/flights.spec.ts`, `e2e/flight-round5.spec.ts` | Updated for the day list (below) |

### How the list works

- **Span and anchor (5.5).** Today's flights from the board's start (10 minutes back for departures,
  45 for arrivals) to the end of the day, then whole later days the reader opened. Membership follows
  the flight's scheduled local date (`flight.date`, which never changes) and, on the first date, the
  later of its scheduled and expected times against the start, so a flight scheduled before the start
  but still to leave is in, and yesterday's last flights delayed past midnight are in at the top. The
  start is fixed when the list is built (first answer, filter, search, direction, "Refresh list",
  "Show earlier flights today") and does not move on refresh.
- **Pages.** 30 rows at first; a 1 px sentinel after the last row, watched with
  `rootMargin: 0 0 1200px 0`, adds the next 30 only when `entry.boundingClientRect.top >=
  innerHeight` (wholly below the window), re-created per page so a page that leaves it inside the
  margin is followed by the next. "Show 30 more (87 left today)" is always under the list while rows
  remain; focus stays on it, and moves to the end-of-day block's button when the last page replaces
  it. Rows reach the DOM five per frame (decision 6). At the day's end: "End of today's departures."
  and "Show tomorrow's departures (140)", which appends tomorrow's whole day (its first 30 rendered),
  writes `?date=2026-11-19` and repeats for the day after, up to `DAYS_AHEAD`. Auto-loading stops at
  the day boundary, so the footer is reachable (F-T5, F-T16).
- **Tomorrow's data** is fetched with today's from 18:00 (the reach of round 13's six-hour window), and
  otherwise once 80 % of the list is rendered or a quiet night needs it (four requests per refresh
  from then, as the spec expects).
- **Quiet night.** Default view, fewer than 8 flights left today: tomorrow joins the first render
  under "Tomorrow · Thursday, 19 November", with the line "No more departures today; tomorrow's
  follow." (or "Only 3 more departures today; …"). Penang at 23:30 opens this way; the list ends with
  "End of the departures for tomorrow." and the next day's button.
- **Frozen order (5.6).** The list is an ordered array of ids; a refresh only looks up their latest
  data (rows update in place). A rebuild at the current instant is compared with it (`listChanges`:
  flights it would add or drop, or rows out of place) and the difference is the pill's count. Pressing
  the pill rebuilds at the new anchor, keeps the first row in view where it was (decision 8), focuses
  it and says "List updated." once.
- **Dividers.** Sticky `<h3>` per hour with the demonstration label (the one floating label over the
  stuck divider, as round 6; every divider carries the invisible copy). The current hour reads "Now ·
  09:40" (updated with the feed's clock); a later day's first hour reads "Tomorrow · Thursday, 19
  November" and its other hours "From 01:00, tomorrow". The first divider covers whole hours until it
  holds four flights (decision 3). Static where `ScrollChrome` compacts the chrome.
- **Skip link** "Skip to the end of the list" before the first hour, visible on focus, moves focus to
  "Show 30 more" or the end block. **Count region:** "Showing 60 of 117 departures today" after a page
  (500 ms debounce, once per change, never on a refresh); a filter still says "{n} flights shown".
- **Way back.** `#mh2626-20261118-d` (or any row id of today): pages are rendered until the row exists,
  it is centred if not in view and its link is focused; a finished or earlier flight turns on the
  earlier rows first. After a client navigation the shell's `RouteFocus` moves focus to the h1 in the
  next frame; the board takes it back once that has run.
- **`?date=`** within a week restores the same list (today to that day); before today or beyond a week
  the list opens on today with "That day is not on the board; showing today."
- **Filters** apply to the whole span; a change makes a new list (first 30 rows) and, if the list's top
  is above the window, scrolls back to it (instant under reduced motion).

### Motion (B4)

- `RouteMotion features="animation"` wraps the explorer; the `domAnimation` chunk (20.6 KB gzip, plus a
  0.4 KB loader) is requested at 840 ms on `/en/kul/flights` (DOMContentLoaded 236 ms, load 299 ms) and
  not at all on `/en/kul`.
- **Rows** that enter in a batch ease in once: the first 8 of an appended page rise 12 px and fade in,
  240 ms, 30 ms apart; after a filter change the first 12 rows of the new list fade in, 160 ms, 15 ms
  apart (the list is re-keyed so they remount). First rows, reduced motion (either setting), before
  the features chunk and if it never arrives: no animation (`useMotionReady`). Web Animations with a
  per-row flag, not `m.li` (decision 5).
- **Changed values** (time, status, gate or belt) fade from 0.4 to 1 over 200 ms on their own cells and
  the row's background flashes the accent at 10 % to nothing over 1.2 s, once; skipped under reduced
  motion (read when a value changes, not per render).
- **The updates pill** drops 12 px and fades in (240 ms), fades out (160 ms): `AnimatePresence` +
  `m.div`; with no features or under reduced motion it appears and goes at once.

### Decisions

1. **Order stays by scheduled time** (round 13's order, and how airport boards read). The spec's
   "sorted by the time that applies" describes why the freeze is needed; with scheduled order a delay
   never moves a row or changes its hour group, so a flight delayed across the hour keeps its place
   (F-T8) and is not counted as an update (a rebuild would not move it). The pill counts flights a
   rebuild would add or drop: in the demo, departures set aside (departed) and flights passing the
   moved start.
2. **"Show earlier flights today (n)" is a toggle** (`aria-pressed`). The spec wants focus to stay on
   it; once pressed it has nothing more to add, and removing it would drop focus to `<body>`. Pressed
   again it re-anchors the list. On phones it stays beside the search ("Earlier", the full name read
   out), as in round 13, so no row of its own costs the first screen.
3. **The first divider covers whole hours until it holds four flights** (`headHours`, frozen with the
   list). At 09:40 the 09:00 hour has three flights left, and the next divider pushed the fourth phone
   row to 806 px, under the bottom bar at 785 (B2's unfinished item 2). Now "Now · 09:40 · 7 flights"
   then "From 11:00": the fourth row ends at **770 px** at 09:40, 09:58 and 14:05 on 18 November and at
   09:40 on 7 December, in both languages. Decided when the list is built, so the clock never splits a
   group (that would insert a divider between rows: a shift without input).
4. **Search** covers today and tomorrow whole, as before, ends with "End of the matches for today and
   tomorrow." and pages the same way.
5. **Rows animate with Web Animations, not `m.li`.** Measured: Motion's animation feature resets on
   unmount (`AnimationFeature.unmount` → `animationState.reset()`), and when `<Activity>` hid the board
   and showed it again, 8 appended rows replayed `initial` → `animate` (F-T18 failed with 16 running
   animations). A per-row ref survives the hide, so a row eases in once in its life, and no inline style
   is left behind. The pill keeps Motion (spec 7.4) and the rows use the same tokens.
6. **Five rows per frame.** A page of 30 in one commit was one 82 to 93 ms task at 4x CPU; rows now
   reach the DOM five at a time, a frame apart (a new list still renders its first 30 at once, in the
   loading block). Rows appended by scrolling are below the window, so nobody sees them arrive.
7. **`overflow-anchor: none` on the board.** Measured: when pages were added under a row that had just
   been centred and focused (the way back), Chrome's scroll anchoring followed an element below the new
   rows and scrolled the row 869 px out of view. Without anchoring the rows a reader adds appear where
   they are added (also for "Show earlier flights today" and "Show tomorrow's departures", whose new
   rows now appear below the button that added them).
8. **"Refresh list" keeps the reader's place by hand** (the board is not a scroll anchor any more): the
   first row in view keeps its position (or the next one that is still in the list).
9. **`--row-h` on the board's children.** B2 set it on the `@container/board` element itself, where a
   container query never matches (a container cannot query itself), so it was always the narrow value
   there. It now sits on the list and the loading and empty blocks (8.625rem narrow, measured in B2).
   The loading and empty blocks keep B2's effective height (`8 × --spacing-row-board-narrow`), which
   reaches below the fold at every tested size.
10. **Hour groups use `content-visibility: auto`** with `contain-intrinsic-block-size: auto
    calc(var(--rows) * var(--row-h) + var(--spacing-board-divider))`; sticky dividers still stick
    (F-T9).
11. **Style work per page** (F-T12, below): the row focus ring moved off `:has()`, the board banner's
    flag reads layout in the next frame instead of a layout effect, and the change cue reads reduced
    motion only when a value changes (a `matchMedia` call per row per render was 13 ms of a page's
    scripting).
12. **Plate sizes (lead decision of 15:30).** Measured on this build: the AirAsia disc is 28 x 28 px in
    the 120 x 36 wide plate (78 %) and 18 x 18 in the 112 x 22 phone plate (82 %); AirAsia X 29 x 28 and
    18 x 18; JAL 65 x 17, Qatar 58 x 20, Singapore Airlines 106 x 10 (wide). The disc fills its trimmed
    box (circle 290 of 296 viewBox units), so compact marks already sit at about 80 % of the plate
    height; no constant changed.

### Measurements (build `.next-r14b4`)

| Check | Result |
|---|---|
| F-T13, phone 390 x 844, strip hidden | fourth row ends at **770 px** (bar at 785): 18 November 09:40, 09:58, 14:05 and 7 December 09:40, en and ms (B2: 806 px at 18 November) |
| Desktop fold 1440 x 900 | fifth row ends at **854 px**, en and ms (B2: 890) |
| F-T5 | 30 rows; the next 30 before the last row reaches the window; "Showing 60 of 117 departures today" read out; 117 rows by the end of today, then "End of today's departures." and "Show tomorrow's departures (140)"; the footer in view; nothing loads past midnight on its own |
| F-T6 | skip link to "Show 30 more", Enter: 60 rows, focus on the button, Tab from row 30's save button reaches row 31's link |
| F-T7 | CLS over the whole day's scroll and two refreshes **0.000** (≤ 0.01, both projects); one-step jump to the end of the list: still 30 rows, "Show 30 more" in view, CLS 0.000 |
| F-T8 | with the clock run on a minute at a time, the pill appeared ("1 update · Refresh list") with the same 30 ids in the same order, hour groups and positions; statuses had changed in place; pressing it removed the departed row and said "List updated." once |
| F-T10 | `#ey413-20261118-d` (row 67): pages rendered to 90, the row centred (top 484 px of 900) and its link focused; from the flight page's "Flights" link (a client navigation) the MH 2626 row is focused, not the h1 |
| F-T16 | Penang at 23:30: "No more departures today; tomorrow's follow.", "Tomorrow · Thursday, 19 November" over the first rows, 30 rows, then "End of the departures for tomorrow." and the next day's button; footer reachable |
| F-T18 | back from a flight page by Back: the same 60 ids in order, no row or reveal animating, every row at opacity 1 |
| F-T12, 4x CPU (desktop, Chromium) | **INP 40 to 168 ms** for "Show 30 more" and the Delayed chip (≤ 200 ✓). **Long tasks while a page is added: not met.** Best run one task of 70 ms; other runs 54 to 292 ms, the final run 62 to 217 ms (this machine is shared: load average 2 to 9 on 4 CPUs while measuring). See "Unfinished" 1 |
| Video | `video/board-phone-scroll.webm` (scratch), 18.5 s, 390 x 844, touch, motion allowed: the whole day at about 800 px/s; pages added at 6.2, 9.2 and 12.2 s (30 → 60 → 90 → 117 rows) before their rows came into view; CLS 0.0000. Frames looked at (`video/sheet-1.png`, `sheet-2.png`): every view has one Demo label on the stuck divider, "Now · 09:40 · 7 flights" over the first rows, the plates and three-line rows steady, the end block and the footer at the end; nothing blank or jumping |

First-load JS (gzip -9, `scripts/qa/first-load-js.mjs`); round 13 → B2 → B3+B4:

| Route | Round 13 | B2 | B3+B4 | Without Motion (variant build, not committed) |
|---|---|---|---|---|
| `/[lang]/[airport]/flights` | 204.6 | 206.5 | **230.7** (+26.1 on round 13) | 212.8 |
| `/[lang]/[airport]/flights/[flightId]` | 205.3 | 207.2 | 207.8 | 207.8 |
| `/[lang]/[airport]` | 200.1 | 202.2 | 202.4 | 202.4 |
| `/[lang]` | 199.6 | 201.7 | 202.4 | 202.4 |
| `/[lang]/journey` | 224.7 | 226.9 | 227.6 | 227.6 |
| `/[lang]/search` | 193.9 | 196.0 | 196.2 | 196.2 |

- The board's own code (day list, pages, pill, skip link, motion item, strings) is **+6.3 KB** on B2
  (212.8 without Motion). **Motion costs 17.9 KB** on this route: `RouteMotion` (`LazyMotion`,
  `MotionConfig`), `AnimatePresence` and `m.div`, the shell A4 measured at about 19.7 KB in its probe.
  The board's budget (round 13 + 16 KB = 220.6 KB) is crossed by **10.1 KB**; listed under D-13, and a
  request to A below. The previews (home, airport, flight page, My journey, search) carry no motion:
  +0.2 to +0.7 KB (the row's `item` prop and the board's new props).
- Async: `domAnimation` 20.6 KB + 0.4 KB loader, only on the board, after `load` (see Motion).
- First-load CSS: 42,489 B gzip (B2: 42,284 B; +205 B for the list's classes).

### Tests run

- `npx tsc --noEmit` (route types from `next typegen`, `tsconfig.json`/`next-env.d.ts` restored): 0
  errors. `npx eslint` on every changed file: 0 problems.
- `npx vitest run`: 66 files, 998 tests; 997 passed, 1 failed under load: the concierge property test
  (`engine.test.ts`, "holds for every question…", a 5.7 s run against its timeout) passes alone (68 of 68)
  and is not B's.
- `round14-board.spec.ts`, `flights.spec.ts`, `flight-round5.spec.ts`, both projects, 2 workers, final
  build: **138 passed, 19 skipped, 1 failed: F-T12** (long tasks; see above and Unfinished 1). The
  previous full run had also failed F-T10's client-navigation half (fixed: focus taken back after
  `RouteFocus`) and phone F-T7 (the jump went to the page bottom, where a phone shows only the footer;
  it now jumps to the end of the list). The skips are the size tests that set their own viewports
  (desktop project only) and F-T12 on the phone project.
- Tests changed in B's files: `flights.spec.ts` "groups by hour, filters by status and adds the earlier
  flights of the day" (the span "From 09:30 to the end of the day", the toggle pressed and focused, the
  span "From 00:00…"), "renders pages of 30 rows until "Show 30 more"…" (exactly 30, then more), the
  terminal span "KLIA Terminal 2, from 09:30 to the end of the day"; `flight-round5.spec.ts:141` night
  board (the quiet-night line and the "Tomorrow · …" divider instead of "No departures between… The
  next departures:" and the Later button, which no longer exists; the first-paint and LCP checks
  unchanged). Intended changes (spec 5.5, F-T16).
- F-T14 replacements in `round14-board.spec.ts`: "an appended row animates once and never replays
  after a layout switch" (replaces `polish2-round10.spec.ts:93`; it records every `animate()` on a row:
  exactly the first 8 rows of the new page, once, none after the switch), "the phone board keeps
  Earlier beside the search and Pause after the chips (en, ms)" (the round-13 test at
  `screens-round13.spec.ts:75` still passes: the new name contains "Show earlier flights"), and B2's
  five (fold, Demo marker, Pulau Pinang, home search) unchanged; their board locator now skips the
  demonstration banner, which is also a `.surface-board` (the loop never ran, so it passed for nothing).

### Unfinished

1. **F-T12, no long task over 50 ms while a page is added: not met** (INP is met). What a page costs,
   traced at 4x CPU: scripting is small (each five-row commit 30 to 40 ms of `FunctionCall` here, the
   React render and the rows' `animate()`), but every insertion restyles **1,700 to 2,000 elements**,
   the whole of `main`, for five new rows (`UpdateLayoutTree` up to 130 ms). The invalidation tracker
   names the cause: "Affected by :has()" on `<html>` and on the airport layout's wrapper, and "Invalidation
   set invalidates subtree" on `<main>`, from the `:has()` rules in `globals.css` (Stream A's; request 2).
   Removing every `:has()` rule in the page at run time dropped one recalc from 1,850 to 496 elements;
   the rest is the row's weight (about 30 elements and 150 classes with container queries). What B did:
   pages painted five rows per frame (no 82 to 93 ms single commit), the row's own `:has()` focus ring
   replaced, no forced layout in a layout effect, no `matchMedia` per row. The test stays strict; it
   should pass once the subtree invalidation is gone, and is to be re-measured on a quiet machine
   (this one had a load average of 2 to 9 on 4 CPUs while two streams ran).
2. **F-T13 with the demonstration alert**: the strip (A3) is not on this branch, so only the "no
   alert" half is measured (770 px); the test measures three rows as soon as `[data-alert-strip]`
   exists. With the alert's 56 px on a phone the third row would end at 678 + 56 = 734 px (bar 785).
3. **Logo downloads (B0/B2 item 1)**: one bounded attempt at 15:47 UTC
   (`fetch.mjs --reuse-checks --deadline-minutes=10`): the 11 local files still match, the first
   download got HTTP 429 with a 900 s wait and the attempt was stopped there, so nothing new (no file
   changed). Per the lead decision of 15:30, B5 builds
   with the marks it has and the integrator retries. Same plain client name as B0 and B2 (decision 1
   of B0).
4. B0's item 2 (`current: 'check'` marks) is for B5 with the lead's rule of 15:30.
5. Search groups its results by hour like the day (the dividers name the day); the spec's "grouped
   by day" is met by the "{day} · {date}" divider and the "From 01:00, tomorrow" labels, not by a
   separate heading per day.

### Expected failures in Stream A's files (until A7)

Run against `.next-r14b4`, both projects, 2 workers (`screens-round13`, `access-round6`, `trust`,
`smoke`, `polish2-round10`, `layout-round4`, `shell`, `speed-round5`, `verify-round7`,
`motion-round11`, `handoffs`, `verify-round6`): **354 passed, 30 skipped, 28 failed**, the same 28 as
on B2, none new:

- Replaced in `round14-board.spec.ts` (13): `access-round6.spec.ts:159` (en, ms), `:171` (390 and
  1440, both projects), `:291` (both), `trust.spec.ts:132` (both), `smoke.spec.ts:102` (both),
  `polish2-round10.spec.ts:93`.
- Failing on the merged base already, not B's (15, see B2): `layout-round4.spec.ts:59` and `:108`
  (both projects), `polish2-round10.spec.ts:16` (9 Malay section bars), `screens-round13.spec.ts:155`
  (both).
- Passing that read the board: `screens-round13.spec.ts:64` (four phone rows, en and ms, and the
  Earlier/Pause buttons), `:93` (one-line times under text spacing), `shell.spec.ts` (CLS on the board,
  row link navigation), `speed-round5`, `verify-round7`, `motion-round11`, `handoffs`, `verify-round6`.

### Requests to Stream A

1. **Remove or rewrite in A7** (replacements in `round14-board.spec.ts`): `access-round6.spec.ts:159`
   (en, ms), `:171` (390, 1440), `:291`, `trust.spec.ts:132`, `smoke.spec.ts:102`,
   `polish2-round10.spec.ts:93` (now "an appended row animates once and never replays after a layout
   switch", the F-T14 wording). Unchanged from B2; no new board failure in A's files from B3/B4.
2. **`:has()` rules that restyle the whole page on every DOM insertion** (F-T12): `html:has([data-airport-tabs]):not(:has([data-flight-page]))`
   (globals.css about line 2632), `main:has([data-airport-chrome='full']) :is(…)` and
   `main:has([data-flight-page]) :is(…)` (about 2746 and 2754), `main [data-airport-page]:has([data-flight-page])`
   (two rules, about 2758 and 2761), and the `group-has-*` / `has-*` utilities on wrappers above
   `main`. All describe facts known when the page renders (a flight page, an airport page with tabs, a
   full airport banner): a data attribute set by the server on `<html>`, `<main>` or the airport
   layout's wrapper would do the same without `:has()`. Measured: 1,850 → 496 elements per board
   insertion with the rules removed.
3. **Motion budget on the board (M-T9, D-13)**: `/[lang]/[airport]/flights` is 230.7 KB, 10.1 KB over
   round 13 + 16 KB; the Motion shell (`RouteMotion`, `AnimatePresence`, `m.div`) is 17.9 KB of it
   (variant build without it: 212.8 KB). Rows already animate with Web Animations (decision 5), so the
   only Motion element left on the board is the updates pill. For the owner: accept the crossing
   (D-13), or let B drop `RouteMotion` from the board (a Web Animations pill, the same look) for about
   −18 KB first load and no 20.6 KB features chunk. Not done here: the step asks for `RouteMotion`.
4. **`RouteFocus` and fragments that name no id**: after a client navigation to
   `/kul/flights?dir=d#mh2626-…` it focuses the h1 (no element has that id; rows are found by
   `data-flight-id`), and the board takes focus back a frame later. A way for a page to say "this
   fragment is mine" (an attribute or an event) would avoid the double move.
5. **Breadcrumb JSON-LD**: the flight page's "Flights" crumb now links to `…/flights?dir=d#flightId`
   (spec 5.5), and `Breadcrumbs` copies the href into the BreadcrumbList item. Please drop the query and
   fragment from JSON-LD item URLs.
6. **Main-dictionary keys B no longer uses**: `flights.board.earlier`, `flights.board.earlierShort`,
   `flights.board.later` (the board's own `flightPages.board.earlierToday`/`earlierShort` replace them;
   there is no "later" any more). Still from B2: `flights.board.origin`; `flights.board.destination`
   (only `design-system/board-sample.tsx`).
7. **`--row-h` utilities**: they only work on a descendant of the `@container/board` element (a
   container query never matches the container itself); the comment above `--row-h` in `globals.css`
   could say so. And B2's request 1 stands: `--spacing-row-board-narrow` is 8.625rem in practice (the
   board now sets `--row-h: 8.625rem` itself for the narrow layout).

## Lead decisions (8 December 2026, 17:30 UTC)

- **Flights route first-load JS +10.1 KB over budget (Motion 17.9 KB).** Accepted under D-13: the
  owner asked for Motion. Keep RouteMotion on the board; list the crossing in round14.md.
- **F-T12 long tasks (54-292 ms at 4x CPU when a page of rows is added).** Not accepted as is. The
  integrator (I1) must act on request 2 (Stream A's page-wide `:has()` rules that force style
  recalculation) and re-measure; the target stays no long task over 50 ms in the median of 5 runs,
  and if that cannot be met, the integrator records the best achieved and the cause.

## B5 + B6: shops directory and its motion (8 December 2026)

Spec sections 6 (6.1 to 6.6) and the directory parts of 7 (7.2 item 3, 7.4, 7.5); owner decisions
D-3, D-5, D-11, D-13 and D-14 at their defaults. Build `.next-r14b6`, served on port 3673
(`next start`, `METRICS_STORE=memory`, `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`). Unless a line
says otherwise the clock is 7 December 2026, 12:00 at KLIA (`NOON` in `round14-directory.spec.ts`).

### Files

| Path | What |
|---|---|
| `src/components/commerce/outlet-directory.tsx` | Rewritten. `RouteMotion features="layout"` around the directory; one search field at the top; toolbar with the kind segments ("All / Shops / Eat" with their counts on a second line), the terminal segments ("Both / T1 / T2", "Yours" under the saved terminal), the sort select (A to Z, by terminal, nearest to my gate); phones: "Filters (n)" opens the sheet, "Clear all" beside it. Desktop rail (sticky, `aside` named "Filters"): categories (largest first), cuisines, side of security, open now, halal, near my gate, level, price, the gate panel. Count line "214 places · 120 shops · 94 places to eat", announced once 500 ms after the reader's own change. Sticky A to Z jump bar. Letter groups (all of them: no "Show more", D-14), terminal groups, or the round-13 proximity sections. The list follows the controls after the next paint (`useAfterPaint`); counts memoised; tiles in a `Suspense` boundary of their own (S-T11, below) |
| `src/components/commerce/outlet-tile.tsx` (new) | The tile: 3:2 plate, name (two lines, clamped, the link with a stretched target), one meta line ("Cafes · T1 · After security" and an arrow or map-pin icon), one status line ("Open until 23:00", "Closed · opens 06:00", "Open 24 hours", "See hours", "Hours not published"); `markForName`, `tileCategory`; the status clock arrives in a transition |
| `src/components/commerce/logo-plate.tsx` (new, server-safe) | `LogoPlate`: one-ink mask (`logo-ink`, D-3), colour image where `mono: false`, or the typographic plate (the name in type, up to three lines, centred, D-5); `tile` and `card` sizes; corner slots for the halal chip and a provenance tag |
| `src/components/commerce/filter-sheet.tsx` (new) | The phone filter sheet on a native `<dialog>` (`showModal`, Escape, backdrop click, focus back to "Filters"); replaces the Radix sheet on this route (241.2 → 230.3 KB first load between the two builds) |
| `src/components/commerce/commerce-view.ts` | `OUTLET_SORTS` = name, terminal, gate (`?sort=suggested` parses to A to Z); `compareNames` and `compareLabels` on one cached `Intl.Collator` per language; `AZ_KEYS`, `azKey`, `azId`, `groupAz`; `categoryOptions`; `kindCounts`; `outletStatus`; the query tokenised once per filter pass |
| `src/components/commerce/lounge-card.tsx` | Lounges on the same plate (operator's name in type), beside the name (`clamp(5rem, 30%, 8rem)`); four facts in reserved slots (where, hours, who may use it, price); links at the foot; `LoungeDetails`: "All details and sources for these N" below each grid |
| `src/app/[lang]/[airport]/lounges/page.tsx` | `Reveal as="ul" stagger` grids of equal cards, `LoungeDetails` under each |
| `src/app/[lang]/[airport]/shop-dine/page.tsx` | No longer passes `sources` to the directory (the outlet pages carry them) |
| `src/components/commerce/terminal-sections.tsx` | Reads `?t` with `useUrlSearchParams` (no Suspense fallback that dropped the open lounge details after hydration) |
| `src/components/commerce/gate-panel.tsx` | `idPrefix` (rail and sheet both render it), h3, the rail's card style |
| `src/components/commerce/directory-notes.tsx`, `rest-explainer.tsx` | Eyebrows in `text-ink-2`, not gold (spec 2) |
| `src/lib/i18n/features/commerce.ts` | `commercePages.directory.*` (kinds, terminals, "Yours"/"Anda", jump bar, group count, count line, show results, status lines, halal chips, side words, "show on floor plan"), new search placeholder, sort labels; lounges `hoursInDetails`, `allDetails`. English and Malay (draft). Removed `results`, `resultsFiltered`, `more`, `sort.suggested` |
| `src/lib/logos/fit.ts`, `fit.test.ts` | Tile box `k` 0.42 → 0.5 (decision 4) |
| `src/content/logos.ts`, `logos.test.ts`, `scripts/logos/build.mjs` | Burger King `mono: false`; a 20 KB SVG limit for Emirates only (`SVG_LIMIT_EXCEPTIONS`) |
| `scripts/logos/fetched.json`, `src/content/logos.generated.ts`, `src/assets/logos/airlines/ek.svg`, `src/assets/logos/brands/{burger-king,mcdonalds,kfc,subway}.svg` | Logo downloads that got through this step (below) |
| `src/components/commerce/commerce-view.test.ts` | Sort test updated; new block "round 14: the A to Z store directory": `azKey`, `groupAz` and "#", Malay order, every KLIA place in exactly one group (en, ms), category order, `kindCounts`, `outletStatus`, brand-mark lookup through `BRAND_NAMES` spellings and `fitLogo`, `tileCategory` (34 tests in the file) |
| `e2e/round14-directory.spec.ts` (new) | S-T1 to S-T7, S-T9 to S-T11, motion and lounges (below) |
| `e2e/commerce.spec.ts` | Rewritten for the directory (S-T8): count line, no "Show more", 214 tiles, A group first, link names, kind and halal through the segments and the sheet, open-now status, the gate link, proximity sections without a jump bar, 360 px, PAUL's floor-plan link; lounge price through `dt`/`dd` |

### Decisions

1. **The tile's lines.** Name (two lines, clamped, `data-clamp="listing"`), meta (one line, clamped:
   category, terminal when both terminals show, side of security; the arrow for a page or the map pin
   for the floor plan at its end, not in the status slot), status (one line, never cut). The status
   strings were measured in Inter at 320 px in both languages: "Tutup · buka 17:30" fits, "Tutup
   hingga 17:30, buka …" did not; the dot is 6 px with a 4 px gap.
2. **Link names.** `aria-label` "{name}, {category}, {terminal}" plus ", show on floor plan" for
   listing places (a visually hidden span left a space before the comma in the name).
3. **Typographic plate** centred, up to three lines (`line-clamp-3`, no reserved height: the text sits
   in the middle of the 3:2 plate).
4. **Mark size.** With `k` 0.42 the four marks that fit were small on a 138 px tile; 0.5 gives a 50 px
   disc for a square mark (`fit.test.ts`).
5. **Burger King in colour** (`mono: false`): as one ink its name, reversed out of the bun, became a
   solid blob.
6. **Emirates at 16,114 B**, over the 12 KB limit: an exception of 20 KB for `ek` only, in the build
   script and in the test.
7. **Native `<dialog>` for the filter sheet** instead of the shared Radix sheet: the same behaviour
   (modal, Escape, focus return) and 10.9 KB less on the route (241.2 → 230.3 KB between the two builds).
8. **INP (S-T7).** The tap renders only the controls; the list follows after the next paint
   (`useAfterPaint`: a frame, a task, then a transition). `useDeferredValue` alone measured 190 to
   500 ms at 4x CPU because React often committed the deferred list before that paint. Above 48
   tiles the list items are plain `<li>` (no Motion component measured or kept for an exit); the
   counts are one memoised map; the rail's structure follows the deferred filters.
9. **Glide (spec 7.4).** At most 48 tiles before and after a change: tiles and groups are `m.*` with
   `layout="position"` always on (Motion needs the place before the change), new tiles fade and scale
   in, leaving ones fade out. Larger changes crossfade the grid (opacity, 160 ms). Only the reader's own
   changes animate, never the URL read after hydration; nothing under either reduced-motion setting.
   `animate="shown"` always, so `<Activity>` showing the route again never leaves a tile hidden.
10. **Hydration (S-T11, after the first Lighthouse run).** The tiles sit in a `Suspense` boundary of
    their own, memoised so that the URL and motion stores' re-render after hydration does not force
    it, and the groups are plain `div`s above 48 tiles (no Motion context to follow when the features
    chunk loads). React then hydrates the 214 tiles at its lowest priority in slices between frames.
    The status clock arrives in a transition (`useNow`'s store re-rendered 214 lines in one
    synchronous task) and the dot is always in the DOM. Names are compared with one cached collator
    (`localeCompare` with options built one per call: 7 ms per sort of 214 names, 0.2 ms cached).
11. **"Yours"** under the saved terminal's segment (from the airport context or the gate); the
    directory never filters by it on its own (S-T10).
12. **Provenance**: the group's default once ("Official unless marked otherwise"), a corner tag on a
    tile whose provenance differs.
13. **The listing note moved after the groups** (it was between the count line and the tiles).
14. **Lounges.** The plate beside the name, not across the card (a 520 x 347 px empty plate at 1440);
    names take three lines below 1024 px (two cut "(Satellite)", "(Regional)" and "(Domestic)" off the
    three Golden Lounges at 320); text hours and the description go to "All details" so every card in
    a grid is the same size.
15. **`content-visibility: auto` on the letter groups: not used.** Tried at load (two runs each): the
    full-page style recalculations kept their 6,000 elements and the first layout was no cheaper, so
    the spec's "should" condition was not met.

### Logo downloads (B4's unfinished item 3)

One bounded run (`fetch.mjs --reuse-checks`, the plain client name of B0): EK and four brands came
down (Burger King, McDonald's, KFC, Subway) before HTTP 429 at 16:10 UTC with a 900 s wait; the run
stopped there. Built marks now: 12 airlines (AK, D7, FY, SQ, TR, EK, QR, JL, KL, NH, TK, AI) and 4
brands. Still pending: 30 brands and MY, BA, KE, EY, BI, CI. The six `current: 'check'` entries were
not checked (the check needs the same host). **S-T3 count: 11 of 214 KLIA places show a mark**
(Burger King x4, McDonald's and McCafé, KFC, Subway); the other 203 show their name in type.

### Measurements (build `.next-r14b6`)

| Check | Result |
|---|---|
| S-T1 | 214 tiles equal within 1 px at 320, 390 and 1440, en and ms; two columns below 480 px (tile 138 x 192 px at 320, 173 x 215 at 390, 192 x 228 at 1440); at 125 % text equal within each group |
| S-T7, 4x CPU, desktop | INP for four filter changes **120, 176, 104, 184 ms** (≤ 200); earlier runs 50 to 152 ms; CLS **0.0015** |
| S-T11, idle | no long task over 50 ms in the 4 s after hydration (S-T7 test) |
| S-T11, Lighthouse mobile TBT, `/en/kul/shop-dine` | **Not met.** Before decision 10: median **1,144 ms** (3 runs). After: runs 800, 518, 245 (median **518**) and, in a second set of 5, 548, 376, 2,262, 758, 769 (median **758**); the machine's load average was 1.5 to 7 while measuring. Round 13 measured 460 ms. Lounges: 69 to 98 ms |
| Load trace, unthrottled, 412 px | rough TBT (all tasks x4) **1,100 to 2,100 → 630 to 680 ms**; the 66 to 87 ms hydration tasks of the tiles are gone |
| What remains (load trace, invalidation tracker) | shell hydration 37 to 44 ms; one or two full restyles of **6,100 to 6,200 elements** (27 to 70 ms each), each preceded by "Invalidation set invalidates subtree" on `<main>` from `main:has(…)` rules and by elements inserted in the airport header (a `TIME`, the header's `svg`); the first layout of the page (before first paint) |
| First-load JS (gzip -9, `scripts/qa/first-load-js.mjs`, KB of 1,024 B; merged base → B5+B6) | `/[lang]/[airport]/shop-dine` 202.0 → **230.5** (+28.5; budget +16 = 218.0, **over by 12.5**); `/[lang]/[airport]/lounges` 182.8 → **195.2** (+12.4; budget +6, **over by 6.4**); outlet page 183.2 → 183.5; credits 170.4 → 170.4 |
| First-load JS, routes with a board preview (new marks in the generated table) | flights 230.7 → 232.8, flight page 207.8 → 208.9, airport 202.4 → 203.3, home 202.4 → 203.3, journey 227.6 → 229.9, search 196.2 → 197.3 |
| Where the shop-dine bytes are | `Reveal` 9.8 KB, Motion core 10.6, `AnimatePresence`/`m` 8.3, directory code 9.6; async `domMax`-layout features 15.8 + 20.6 KB requested about 0.4 to 0.9 s after DOMContentLoaded (M-T9) |
| CSS | 43,143 B gzip, every route |
| HTML of `/en/kul/shop-dine` | 849 KB (79 KB gzip), of which the RSC payload 293 KB; the `items` prop 125 KB (largest fields: `locationNote`, `published`, `mapHref`, `sourceIds`) |

### Screenshots, looked at

36 images (`/en/kul/shop-dine`, `/ms/kul/shop-dine`, `/en/kul/lounges` at 320, 390 and 1440, light
and dark, first screen and directory), last taken on the final build. Changed after looking: plate
text centred, sort placement, segment counts on a second line, "Kedua-dua" kept whole, lounge plate
beside the name and lounge names on three lines at 320. Final look: equal tiles, marks one ink and in
colour, the A to Z bar under the header, one-line statuses in both languages, lounges with the
distinguishing part of each name visible.

### Tests run

| Run | Result |
|---|---|
| `round14-directory.spec.ts` + `commerce.spec.ts`, both projects, 2 workers | **49 passed**, 13 skipped (desktop-only tests on the phone project) |
| `round14-board.spec.ts`, `flights.spec.ts`, `flight-round5.spec.ts` (on build 12) | 138 passed, 19 skipped, **1 failed: F-T12** (B4's unfinished item 1, unchanged) |
| Stream A specs that open shop-dine or lounges (`floor-plan-round11`, `layout-round4`, `map`, `platform`, `polish-round5`, `polish2-round10`, `services-redesign2`, `shell`), final build | 237 passed, 26 skipped, 15 failed: `layout-round4:59` and `:108` (both projects) and `polish2-round10:16` (9 Malay section bars), failing on the merged base already; `polish2-round10:93`, replaced in `round14-board` (B4 request 1); `map.spec:69` (desktop: 475.8 px of drawing on the first screen, wants 480; the map page renders nothing of B's). `shell.spec:395` (no sideways scroll at 320 px and 125 %) failed on `/en/kul/lounges` on build 12 (324 px) and passes since the plate column narrows |
| `npx tsc --noEmit` | clean |
| `npx eslint` on B's files | clean |
| `npx vitest run` | **1,007 passed** (66 files); the concierge property test that timed out once under load passed alone and in the final run |

### Unfinished

1. **S-T11, Lighthouse TBT ≤ 200 ms: not met** (median 518 and 758 ms in two sets on a shared
   machine; 245 ms at best). B's part is done as far as B's files go (decision 10); what remains is
   the shell's hydration and the whole-page restyles from `main:has(…)` (request 1), each of which
   costs in proportion to the page's 6,000 styled elements (214 tiles of 13 elements). To be
   re-measured by the integrator after request 1, on a quiet machine. The idle half of S-T11 is met.
2. **Budget crossings (D-13)**: shop-dine +12.5 KB over round 13 + 16 KB, lounges +6.4 KB over
   round 13 + 6 KB (`Reveal`, the lounge card and plate code, the details disclosure), and the board
   previews +0.9 to +2.3 KB for the five new marks in the generated table.
3. **Logo downloads**: 30 brands and six airlines pending (HTTP 429 at 16:10 UTC); the six
   `current: 'check'` marks unchecked. The integrator retries with the same command.
4. **Deviations from the spec's numbers**: the tile is 138 px wide at 320 (the spec's sketch says
   about 150: two columns, 16 px gutters and a 12 px gap leave 138); the meta line carries the
   page/floor-plan icon (the status slot keeps only the state); the lounge plate is 5 to 8 rem
   beside the name, not card-wide.
5. **A filtered URL shifts after hydration**: the static HTML is the unfiltered directory, and a link
   with filters (`?kind=dine`) shows all 214 tiles until hydration applies them (the page is static by
   design; the count line and tiles then change once). A reader on a slow phone sees the change.
6. F-T12 (B4) unchanged.

### Requests to Stream A

1. **The page-wide `:has()` rules (B4 request 2, now measured on the directory)**:
   `main:has([data-airport-chrome='full']) :is(…)`, `main:has([data-flight-page]) :is(…)`,
   `main [data-airport-page]:has([data-flight-page])` and `html:has([data-airport-tabs])…` in
   `globals.css`. On `/en/kul/shop-dine` every insertion in `<main>` or the header (the airport
   header's time, its icons) restyles 6,100 to 6,200 elements, 27 to 70 ms unthrottled each; these are
   most of what is left of S-T11's TBT. A server-set attribute would replace each.
2. **`SegmentedControl` hint opacity**: the second line under a segment is drawn at `opacity-80` in
   the shared component; axe flagged it for contrast when B passed counts there, so B's `Counted`
   label draws its own second line at full colour. The shared hint should not fade text.
3. **`--duration-crossfade`** is not zeroed under either reduced-motion setting like the other
   duration tokens; B reads `DUR.crossfade` and checks `prefersReducedMotion()` itself.
4. **Main-dictionary keys B no longer uses**: none new in this step (the directory's strings are all in
   `commercePages`); B3/B4's list stands.
5. **Expected failures in A's files**: none new from B5/B6; `polish2-round10:93` stays on the
   replacement list (B4 request 1).

## B7 + B8 + B9: outlet page, credits, tests and measurements (8 December 2026)

Spec sections 6.5 (outlet page), 8.3 (credits, L-T2, L-T5), 2.7 (font-mono and the serif monogram
out of B's files) and 10 (the tests and measurements for Stream B's routes). Build `.next-r14b9`,
served on port 3674 (`next start`, `METRICS_STORE=memory`, `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`).
B5/B6's unfinished items were all handed to the integrator or the owner (TBT and F-T12 after A's
`:has()` rules, budget crossings under D-13); the one B could act on, the logo downloads, got one
more bounded attempt (below).

### Files

| Path | What |
|---|---|
| `src/app/[lang]/[airport]/shop-dine/[outlet]/page.tsx` | Rewritten (spec 6.5). Own intro instead of `ServiceIntro`: breadcrumbs; the `h1` (`type-display-lg`), "Cafe · KLIA Terminal 1 · After security", the open status (the tile's line at 17 px); the 3:2 plate (`LogoPlate`, `outletPage` box, the name in type at 24 px where there is no mark, the halal chip in its corner), 20rem on the left from `md`, full width after the `h1` block on phones; the provenance tag, the description, "Show on floor plan" (primary, when the floor plan draws the place) and "Save". Then the fact list beside the sources, then "More in {category}" (`Reveal as="ul" stagger`, up to four `OutletTile`s, 2 × 2 on phones, 4 columns from `md`). The outlet is read through `directoryViews`, so page and tile agree |
| `src/components/commerce/outlet-details.tsx` | Rewritten as Server Components: `OutletFacts` (one `dl`, six rows always in the order Where, Level, Hours, Halal, Price, Side of security, "Not published" in a row whose fact is missing; the Where row carries the listing's own wording and, for a place the plan does not draw, "Not on the floor plan yet." and "Open the terminal map"; lot codes kept on one line) and `OutletSources` (the sources card and "check the official directory", as before) |
| `src/components/commerce/outlet-mark.ts` (new) | `markForName` and `tileCategory`, moved out of the tile (a `'use client'` module) so the server page can call them |
| `src/components/commerce/outlet-tile.tsx` | `StatusLine` exported (was `TileStatus`), with `size="body"` for the outlet page |
| `src/components/commerce/commerce-view.ts` | `moreInCategory` (replaces `relatedOutlets`): same category, same terminal first, then places with a page, then A to Z; one tile per name (lot codes ignored); `completeness` removed (unused) |
| `src/components/commerce/kind-icons.ts` (new) | `KIND_ICONS`, the shops page's glance-panel icons |
| `src/components/commerce/category-art.tsx`, `outlet-card.tsx` | Deleted: the serif monogram (`type-serif-xl`/`-lg`, spec 2.7), the medallion and round 13's card, used only by the old outlet page |
| `src/components/commerce/fact-rows.tsx` | `FactRows` removed (unused); `HoursText` and `AsOfText` stay |
| `src/app/[lang]/credits/page.tsx` | "Airline and shop logos" after the photographs (intro, count, Airlines and Shops and restaurants as `h3`, one line per mark from `getLogos()` with a thumbnail as the site shows it and the Commons file page linked), then "Typeface" with the Inter line, the licence linked |
| `src/lib/logos/credits.ts` | `logoCreditParts` (the line around its link); a full stop is not doubled after an owner that ends in one ("Japan Airlines Co., Ltd..") |
| `src/lib/i18n/features/credits.ts` | `typefaceHeading`, `typefaceLicence` (en, ms draft) |
| `src/lib/i18n/features/commerce.ts` | Outlet page: `where`, `levelInWhere`, `side`, `showOnPlan`, `moreTitle`; `notOnMap` now names the floor plan (en, ms draft). Removed 21 keys no code reads any more, in both languages: the old outlet page's `outlet.whereTitle`, `aboutTitle`, `terminal`, `security`, `location`, `category`, `cuisine`, `type`, `relatedTitle`, `relatedSameTerminal`, and leftovers of earlier rounds `title`, `filters.type`, `filters.terminal`, `filters.dietary`, `filters.hours`, `card.details`, `card.detailsFor`, `card.via`, `card.viaMore`, `gate.notSupported`, `lounges.level` (checked with a scan of every static and template key in `src/`) |
| `src/components/flights/flight-status-hero.tsx` | `font-mono` removed (the time is `tabular-nums` in the sans family; spec 2.7) |
| `src/components/flights/flight-summary.tsx`, `journey-empty.tsx`, `saved-flight-card.tsx`, `src/app/[lang]/[airport]/flights/[flightId]/page.tsx` | Gold labels out (spec 2.5, T-9 guard): five eyebrows and three caption kickers on midnight now `on-midnight-dim`; the next-step strip's gold hairline is a white one at 12 % |
| `e2e/round14-logos.spec.ts` (new) | L-T1 (the served files), L-T2 and L-T5 (en, ms), L-T3 (en, ms), L-T4 |
| `e2e/commerce.spec.ts` | Outlet page tests rewritten for 6.5 (below); PAUL's floor-plan link is "Show on floor plan" |
| `src/components/commerce/commerce-view.test.ts`, `src/content/logos.test.ts` | `moreInCategory` (order, one tile per name); credit lines never double a full stop |

### Decisions

1. **Own intro, not `ServiceIntro`.** The shared intro puts its "answer" beside the title only from
   `lg`, at 27rem on the right; spec 6.5 wants the plate beside the `h1` from `md`, 20rem. The outlet
   page's intro is a two-column grid from `md` (plate left, words right); on phones the `h1` comes
   first (A-01) and the plate follows at full width (358 × 239 px at 390). The plate's text is
   `aria-hidden` and a mark's `<img>` has `alt=""`, so its screen position may differ from its DOM place.
2. **The outlet page reads the directory's record** (`directoryViews`, not `outletViews`): a curated
   outlet that Malaysia Airports' listing also has takes the listing's level and published hours, so
   PAUL Le Cafe's page now says "Open 24 hours" as its tile does (round 13's page said hours were not
   published while the tile said 24 hours). Kapten Batik likewise: "Daily, 06:00 to 00:00".
3. **All six facts, always** (spec 6.5), each "Not published" when missing (round 13 gathered the
   missing ones in one line). The level row says "Given in the location above" when the location note
   names the floor (7-Eleven CAFe, gateway@klia2), as review six asked. The type and category rows
   went: the line under the `h1` carries them.
4. **Actions in the intro.** "Show on floor plan" (primary) and "Save" sit under the description, in
   the first screen at 1440 and right after the plate on a phone, rather than under the fact list. Six of the eight outlets have no
   point on the plan: they show "Save" alone and the Where row says "Not on the floor plan yet." with
   "Open the terminal map".
5. **"More in {category}"**: other places sharing the outlet's category (a listing place's every
   category counts), same terminal first, then places with a page, then A to Z; one tile per name (the
   T2 Eraman Duty-Free Mall beside the T1 one, or "Heinemann Duty Free" and "Heinemann Duty Free
   (S5-1a-01a)", read as one place twice). The heading names the category as the directory's filter
   does ("More in Cafes"). gateway@klia2, the only shopping mall, has no row; "All shops and
   restaurants" stands alone. The grid keeps four columns from `md` whatever the count, so three tiles
   are the size four would be.
6. **Lot codes on one line**: "SAT-M-A17" broke after "SAT-" at 1024 px; codes of capitals and digits
   joined by hyphens are `white-space: nowrap` in the Where row (location and listed wording).
7. **Credits thumbnails** as the site shows each mark: airlines in colour on the white `logo-plate`,
   shop marks in one ink (`logo-ink`, the current text colour) or in colour where `mono` is false, sized
   by the tile's `fitLogo` box (a mark too wide for a tile at 78 %). Lazy-loaded; `aria-hidden`.
8. **The typeface** gets its own short section with the spec's line verbatim, the licence name linked
   to openfontlicense.org.
9. **Gold labels in B's files** (found by running A's T-9 guard from A's branch on B's paths, the file
   not committed here): `type-eyebrow text-gold-bright/-ink` in `flight-summary.tsx:145, 223`,
   `journey-empty.tsx:78`, `saved-flight-card.tsx:200, 207`, plus three `type-caption text-gold-bright`
   kickers above headings (saved card ×2, flight page) that the guard does not match but spec 2.5
   names ("eyebrows … are never gold"). All on midnight, so `on-midnight-dim`. Run again on the final
   tree, the guard passes on B's files (6 of 6 tests).

### Logo downloads (B5/B6's unfinished item 3)

One bounded attempt, 18:31 to 18:48 UTC (`NODE_USE_ENV_PROXY=1 node scripts/logos/fetch.mjs
--reuse-checks --deadline-minutes=15`, the same plain client name as B0 to B6): the 16 local files
still match their SHA-1; the first download got HTTP 429 with a 900 s wait, and the deadline ended
the attempt there. Nothing new (no file changed). Still pending: 30 brands and MY, BA, KE, EY, BI, CI;
the six `current: 'check'` marks are unchecked. Of the eight curated outlets only Charlotte Tilbury
and 7-Eleven CAFe have a brand in the list, and neither file has arrived, so every outlet page shows
its name on the plate; the page draws a mark (`outletPage` box) as soon as `build.mjs` writes one.

### Measurements (build `.next-r14b9`, final)

First-load JS (gzip -9, KB of 1,024 B, `scripts/qa/first-load-js.mjs`); "base" is the merged base
B2 measured (round 13 plus A0 to A4), the reference for spec 7.3:

| Route | Base | B6 | B9 | Budget (7.3) | |
|---|---|---|---|---|---|
| `/[lang]/[airport]/shop-dine/[outlet]` | 183.2 | 183.6 | **199.6** | 189.2 (+6) | **over by 10.4** |
| `/[lang]/[airport]/shop-dine` | 202.0 | 230.5 | 229.5 | 218.0 (+16) | over by 11.5 (B6: 12.5) |
| `/[lang]/[airport]/lounges` | 182.8 | 195.2 | 194.5 | 188.8 (+6) | over by 5.7 (B6: 6.4) |
| `/[lang]/[airport]/flights` | 204.6 | 232.8 | 232.8 | 220.6 (+16) | over by 12.2 (accepted 17:30) |
| `/[lang]/[airport]/flights/[flightId]` | 205.3 | 208.9 | 208.9 | 211.3 | within |
| `/[lang]/credits` | 170.4 | 170.4 | 170.4 | 176.4 | within (no client code added: the credits are server HTML) |
| `/[lang]`, `/[lang]/[airport]`, `/[lang]/journey`, `/[lang]/search` | 199.6, 200.1, 224.7, 193.9 | 203.3, 203.3, 229.9, 197.3 | 203.4, 203.5, 229.9, 197.3 | +6 | within |

- **The outlet page's +16.0 KB on B6** are, by chunk: `Reveal` and `motion/react-mini` (10.4 KB,
  shared with the four other routes that reveal), the directory tile and its mark lookup (10.3 KB, of
  which the brand-name table, manifest flags and `fitLogo` about 2.2 KB), against round 13's card,
  category art and client `OutletDetails`, which went (the facts and sources are Server Components
  now). Listed under D-13 (the reveal is spec 7.4's "More in {category}" motion). If the 10.4 KB
  over must go: render "More in" without `Reveal` (−10.4, the row then simply appears), or resolve
  each tile's mark on the server and pass it in (−2.2 here and on shop-dine).
- CSS: 43,141 B gzip on every route (unchanged from B6).

| Check | Result |
|---|---|
| CLS at load, 4× CPU (`scripts/qa/layout-shift.mjs`, 2 runs, 390 × 844 and 1440 × 900) | `/en/kul/flights` 0 / 0.0055; `/en/kul/shop-dine` 0 / 0.0004; `/en/kul/shop-dine/paul-le-cafe` 0 / 0.0004; `/ms/kul/shop-dine/kapten-batik` 0.0002 / 0.0007; `/en/kul/lounges` 0.0023 / 0.0004; `/en/credits` 0 / 0. Worst **0.0055** (≤ 0.01) |
| F-T12, 4× CPU, desktop (`round14-board.spec.ts:600`) | INP **56 and 88 ms** for "Show 30 more" and the Delayed chip (≤ 200 ✓). Long tasks while a page is added: **not met**, 98 to 119 ms on the final build (52, 54, 178 and 115 ms on the run before). Unchanged cause (B4's unfinished item 1: A's page-wide `:has()` rules); the lead's decision of 17:30 hands it to the integrator |
| Board INP, 4× CPU, Pixel 7 (`scripts/qa/interaction-latency.mjs`, 3 runs) | typing "MH" in the search 48, 64, 72 ms (median **64**); Departures → Arrivals 120, 72, 96 ms (median **96**) |
| S-T7, 4× CPU, desktop (`round14-directory.spec.ts:333`) | four filter changes: 128, 80, 48, 88 ms (full run); final build 208, 88, 64, 112 ms (**failed once**, the kind segment by 8 ms), then 3 of 3 repeats passed: 168/96/56/96, 128/96/64/128, 112/96/48/192 ms. CLS **0.0011** every time |
| S-T11 idle | no long task in the 4 s after hydration (every run) |
| S-T11, Lighthouse mobile TBT, `/en/kul/shop-dine` (3 runs) | 308, 259, 248 ms, median **259** (target ≤ 200: **not met**; B6: medians 518 and 758). LCP 3.9, 3.6, 3.6 s; performance 81 to 85; CLS 0 |
| Lighthouse mobile, `/en/kul/shop-dine/paul-le-cafe` | 2 valid runs of 3 (one Lighthouse runtime error): TBT 74 and 110 ms, LCP 1.5 s, performance 99, CLS 0 and 0.003 |
| Lighthouse mobile, `/en/credits` (3 runs) | TBT 77, 80, 61 ms; LCP 1.7 s; performance 99; CLS 0 |
| axe (WCAG 2.2 A, AA), 9 pages × 390/1440 × light/dark × two modes (72 runs): `/en` and `/ms/kul/flights`, `/en` and `/ms/kul/shop-dine`, PAUL Le Cafe (en), Kapten Batik (ms), `/en/kul/lounges`, `/en` and `/ms/credits` | **reduced motion: 0 violations in 36 runs.** Motion allowed, scrolled to the end, 1.5 s: 0 except **8 runs with one `target-size`** hit, all the same element on Malay pages at 390: the footer's "Notis perjalanan" link (A's `site-footer`) sitting at the top edge of the window under the fixed header when the page is scrolled to its very end, which axe counts as "partially obscured" (106 × 16 px left visible). Not B's; at rest the link passes |
| Type sizes (the A-14 method, `main`, 390 and 1440) | outlet pages (4, en and ms) **6** sizes: 12, 14, 17, 19, 24 and 34/48; credits **4**: 14, 17, 19, 34/48 (≤ 8; nothing below 12 px) |

### Screenshots, looked at

`b9/shots/` in scratch: PAUL Le Cafe at 1440 (light), 1024 and 390; Eraman Chocolate and Liquor at
1440 dark and light; Kapten Batik at 320; 7-Eleven CAFe (ms) at 390; gateway@klia2 (ms) at 390; the
credits' logo section at 1440 (light) and 390 (ms, dark); a flight page at 1440. Changed after looking:
"More in Duty free" showed Eraman Duty-Free Mall twice (T1 and T2) and two Heinemann records (one tile
per name now); "lot SAT-" broke from "M-A17" at 1024 (codes kept whole); "Japan Airlines Co., Ltd.."
in the credits (one stop). Final look: the plate and the `h1` side by side from `md`, the plate under
the `h1` block on phones; six even rows of facts with "Not published" where the sources say nothing;
equal tiles in "More in"; credits thumbnails in colour on white for airlines and in one ink for shops
(white ink in the dark theme). The credits' fullPage captures at 390 show blank thumbnails below the
first screen: they are `loading="lazy"` and a full-page capture does not scroll; L-T4 scrolls and finds
every image loaded.

### Tests run

| Run | Result |
|---|---|
| `npx tsc --noEmit` (route types from `next typegen` into `.next-r14b9`; `tsconfig.json` and `next-env.d.ts` restored) | clean |
| `npx eslint` on every changed file and both specs | clean |
| `npx vitest run` | **1,007 passed** (66 files) |
| A's T-9 guard (`design-guards.test.ts` from A's branch, run with `DESIGN_GUARDS=` B's paths, not committed) | before: 5 gold eyebrows; after: 6 of 6 passed |
| All of B's specs (`flights`, `flight-round5`, `commerce`, `round14-board`, `round14-directory`, `round14-logos`), both projects, 2 workers, on the build before the last dictionary clean-up | **197 passed, 32 skipped, 5 failed**: F-T12 (long tasks, above) and L-T3 ×4 (en, ms, both projects: the footer line is A3's, on A's branch, not merged into r14-b; it fails here until the merge). `flight-round5.spec.ts:239` (type sizes) passes. The skips are desktop-only size and performance tests on the phone project |
| Final build: `commerce` + `round14-logos`, both projects | **34 passed, 4 failed** (L-T3 ×4, as above) |
| Final build: F-T12, S-T7/S-T11 (desktop) | F-T12 failed (long tasks); S-T7 failed once at 208 ms, then passed 3 of 3 |
| A's specs that open pages B changed (`services-redesign2`, `logo-round11`, `screens-round13`, `motion-round11`), both projects, final build | **102 passed, 2 skipped, 2 failed**: `screens-round13:155` (Malay bottom-bar labels at 125 %, both projects), failing on the merged base already (B2). The axe tests of `/en` and `/ms/credits` (light, dark, hero moving) pass |

New and changed tests:

- `e2e/round14-logos.spec.ts` (new, 6 tests per project): L-T1 on the served files (every shipped
  mark reaches the credits page, is the shipped file byte for byte, within its size limit, free of the
  reject list, PD-textlogo or PD-shape); L-T2 and L-T5 in each language (every mark in the pipeline's
  order, with "trademark of {owner}", "File:{title}", "({tag})", "Public domain in the United States",
  "Retrieved 8 December 2026", one link to its Commons file page; the intro's wording; no "registered";
  the Inter line verbatim with its licence linked; axe); L-T3 in each language (A's footer line);
  L-T4 (on the board, the directory and the credits, every logo response comes from
  `/_next/static/media/` with `public, max-age=31536000, immutable` and `image/svg+xml`, nothing from
  `/logos/`, `img-src 'self'` in the policy, all 16 marks requested, no broken image). The marks are
  read from `scripts/logos/sources.json`, `fetched.json` and the files in `src/assets/logos/`, not from
  the app's code. It caught the doubled full stop before the fix.
- `e2e/commerce.spec.ts`, "outlet page" (intended change, spec 6.5): the three round-13 tests ("Where
  to find it", "Also at KLIA", the Malay heading) became: PAUL Le Cafe (meta line, "Open 24 hours" as
  on its tile, the plate 3:2 with the name in type and the halal chip, 320 px on the left of the `h1`
  on desktop and full width under it on phones, the six facts in order with their values, sources,
  "More in Cafes" with four equal tiles in one row or two by two, their link names, never PAUL itself,
  save, no sideways scroll, axe once the reveal has ended); 7-Eleven CAFe (not drawn on the plan: no
  "Show on floor plan", the Where row's note and plan link, the level row pointing to the location,
  four "Not published"); gateway@klia2 in Malay (the six labels, values, no "More in", the way back,
  axe). PAUL's floor-plan link in "shop and dine" is now "Show on floor plan" (exact name: the tiles'
  names end "show on floor plan").
- `commerce-view.test.ts`: `moreInCategory` (order, other terminal last, one tile per name with lot
  codes ignored, empty when alone); `logos.test.ts`: no doubled full stop in any credit line.

### Unfinished

1. **L-T3 fails on this branch** (4 cases): the footer's logo trademark line is A3's
   (the `logoTrademarks` string in A's main dictionaries, on A's branch). The test is written to the
   spec's words and should pass on the integration build; nothing for B to change.
2. **F-T12 long tasks** (98 to 178 ms while a page is added) and **S-T11 TBT** (median 259 ms): still
   over, both waiting for the integrator's work on A's page-wide `:has()` rules (lead decision of
   17:30; B4 request 2, B5/B6 request 1). Better than B6 on TBT (518 and 758 → 259).
3. **S-T7 at the margin**: one of five runs on the final build measured 208 ms for the first filter
   change (≤ 200); four passed (max 192). The same shared machine (load average 1.4 to 2.6).
4. **Budget crossings (D-13)**: the outlet page +16.4 KB on base, 10.4 over its +6 (above, with the two
   ways to cut it); shop-dine, lounges and the board as in B5/B6 (slightly smaller now).
5. **Logo downloads**: 30 brands and six airlines still pending (HTTP 429 at 18:32 UTC); the six
   `current: 'check'` marks unchecked. The integrator retries with the same command; the credits,
   the outlet page and the tiles pick new marks up from the manifest without code changes, and
   `round14-logos.spec.ts` checks them from the pipeline's records.
6. **`flightPages` leftovers**: the key scan also lists `flightPages.title`, `board.filtersLabel`,
   `board.terminalLabel`, `board.allTerminals`, `detail.lead`, `detail.checkInOpens`,
   `detail.checkInCloses`, `timeline.unavailable`, `timeline.journeyOver` and `alerts.body` as unread
   by any static or template key in `src/`; not removed in this step (they predate round 14 and a
   template key built another way would not show in the scan). For B's next pass or A7.

### For A7 (integration)

**Old tests in A's files to delete or rewrite** (the replacements are in B's specs):

| Old test | Why | Replacement |
|---|---|---|
| `access-round6.spec.ts:159` (en, ms), `:171` (390, 1440), `:291` | the board's table and its headers are gone (one list row per flight, spec 5.1, D-12) | `round14-board.spec.ts` (B2: F-T1 to F-T4, the row link names) |
| `trust.spec.ts:132` | the same table | `round14-board.spec.ts` |
| `smoke.spec.ts:102` | the board's 40-row cap and table | `round14-board.spec.ts` F-T5, `flights.spec.ts` pages of 30 |
| `polish2-round10.spec.ts:93` | `arrive-flip` rows (spec 7.6) | `round14-board.spec.ts` "an appended row animates once and never replays after a layout switch" (F-T14) |
| `services-redesign2.spec.ts:44` (still passes) | it says outlet pages show "category art only"; the outlet page has no category art now, only the plate (the test still passes: no `article` and no image in one). Its comment and the third path's purpose need a rewrite | `commerce.spec.ts` "outlet page" (the plate, 3:2, name in type, `alt=""`) |

**Main-dictionary keys B no longer uses** (`src/lib/i18n/en.ts`, `ms.ts`): `flights.board.origin`;
`flights.board.earlier`, `flights.board.earlierShort`, `flights.board.later` (B3); `flights.board.destination`
is left only in `design-system/board-sample.tsx` (A's round-13 table specimen, which no longer matches
the board). Nothing new in B7 to B9: the outlet page and the credits read only feature dictionaries
(`commercePages`, `creditsPages`) and `nav.shopDine`, `errors.notFoundTitle`, `freshness.asOf`, which
other pages use too.

**CSS B no longer uses** (`src/app/globals.css`):

- `type-serif-xl` and `type-serif-lg`: their last B use was the outlet monogram (`category-art.tsx`,
  deleted). `type-serif-xl` and `type-serif-md` have no user left on this branch; `type-serif-lg` is
  still used by A's `corporate/brand-statement.tsx` and `design-system/foundations.tsx` here (A2
  retires both on A's branch).
- `.arrive-flip[data-arrived]` (about line 2041) and the `data-arrived` attribute: nothing sets
  `data-arrived` since B2 removed `useArrivedRows`. `arrive-flip` itself is still used by A's
  `home/departing-now.tsx:104` (spec 7.6 removes it).
- `row-h-narrow`: the board sets `[--row-h:8.625rem]` itself for the narrow layout (B2 request 1:
  the token says 7.125rem); either set `--spacing-row-board-narrow: 8.625rem` and B switches back to
  the utility, or delete it.
- `pattern-tabur-fade`: B's last use (the category art) is gone; A's guide hero, guide cards and the
  404 still use it.

### Requests to Stream A

1. **A7 list** (above): old tests to delete or rewrite, main-dictionary keys, CSS.
2. **Footer link under the header at the page's end** (axe `target-size`, Malay, 390 px, 8 runs): when
   a page is scrolled to its very end, "Notis perjalanan" in the footer sits half under the fixed
   header; axe counts it as obscured. A `scroll-margin` will not help (nothing scrolls to it); it is
   axe reading one scroll position. For A's judgement in W-T2's "motion allowed, scrolled to the end"
   pass.
3. **`ServiceIntro` for a page with a plate**: the outlet page has its own intro because the shared
   one puts its answer on the right from `lg` only (27rem). If A wants every service page on one
   frame, an `aside` slot on the left from `md` (20rem) would let the outlet page use it.
4. **`services-redesign2.spec.ts:44`**: its comment says outlet pages show "category art only"; there
   is no category art any more (the plate, spec 6.2). The test still passes; the wording is A's to
   update in A7.
