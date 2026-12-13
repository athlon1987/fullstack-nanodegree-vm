# Round 14 polish: fix log

The lead's review of the integrated round-14 build (I2) found the items below. Each fixer appends a
section. Spec: `docs/design/round14-spec.md` (binding; "Revised:" rules win); owner decisions D-1 to
D-16 (every default accepted).

## F1: directory tiles, airline plates and the missing logos (9 December 2026)

Build `.next-r14f1`, served on port 3660 (`next start`, `METRICS_STORE=memory`,
`TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`). The step was cut off at about 03:30 UTC by a container
restart while its specs ran; it was resumed from the uncommitted tree (see "After the restart"). Screens, contact sheets and scripts are in the scratch
folder `r14/polish/F1`; the contact sheets are copied to `docs/qa/fixes/round14-polish/`.

### What changed

| Lead's item | Done |
|---|---|
| 1. The directory repeats every name | The name row under the plate is gone. The plate carries the identity: the brand's mark, or the name set as a **wordmark** (600, `tracking-tight` −0.02 em, line height 1.12, `text-wrap: balance`, sized in container units of the plate: 17 px on the narrowest 138 px plate, 12.3 % of its width, at most 28 px), so every name wraps the same way at every tile width and sits in its plate the way a logo does. Never clamped or cut; at most three lines at default settings. One step down (14 px) only for names that do not fit three lines, by the tested rule below: 4 of 171 names. A listing lot code ("Hard Rock Cafe (SAT-M-A16)") is set small under the wordmark or the mark, so two outlets of one brand stay apart on the plate. The full name stays in the link's name and on the plate |
| 2. The meta line was cut with an ellipsis | Three reserved lines under the plate, none ever cut: the **category** (two lines; three in tiles under 10.5rem, i.e. 320 and 360 px; at the top of its reservation, so it hangs from the plate), the **location** "T2 · After security" / "T2 · Selepas keselamatan" (one line; two in tiles under 10rem, and in Malay under 12.75rem; at the bottom of its reservation, so it sits on the status) ending in the map pin or arrow, and the **status**. A tile's spare lines are one space between the category and the location. Checked at 320, 390 and 1440 in both languages: every tile the same size, nothing past its reservation, nothing cut |
| 3. Airline plates: compact marks too small, Emirates illegible | New `plate` rule in `fitLogo`: marks up to 2.2:1 are 84 % of the plate's height (a disc 18.5 px on the phone plate, 30.2 px on the wide one); wider marks get shorter by (2.2 / ratio)^0.45, so long wordmarks reach the plate's usable width (90 %). Emirates, Etihad and Royal Brunei show their names on the small plate, where their marks are not legible (judged at 1x and 2x on the contact sheet) |
| 4. 36 marks missing (HTTP 429 on every original) | A thumbnail path in the pipeline: `fetch.mjs --thumbs` fetched Commons' own PNG render of all **36** pending files through `commons.wikimedia.org/w/thumb.php` (640 px wide, one every 15 s, no 429 on any render) after a fresh licence check of each file page; `build.mjs` trims, resizes and optimises them. **35 shipped** (The Coffee Bean & Tea Leaf, 20.4:1, fits no box and keeps the typographic plate, as its SVG would have). Now **51 marks**: all 18 airlines and 33 of 34 brands; **62 of 214 directory tiles** show a mark (was 11). All 35 renders are at most 12 KB (largest 12,122 B, Krispy Kreme; 235,900 B together). The six `current: 'check'` marks pass the lead's rule of 15:30 |

### Files

| Path | What |
|---|---|
| `scripts/logos/fetch.mjs` | `--thumbs` (and `--thumb-width`): for every accepted mark whose original is not on disk, a fresh check of its file page (the same licence verdict; the SHA-1 Commons will render recorded), then the render from `thumb.php`, saved to `raw/<id>.render.png`, recorded under `render` in `fetched.json` (URL, size, SHA-1, `sourceSha1`) with the day's `retrieved` date. Renders at least 15 s apart; on 429/503 one wait of `Retry-After` (at least a minute, at most 15 minutes) per file, then the file is skipped; a longer `Retry-After` stops the run. File pages are now read with their categories too |
| `scripts/logos/build.mjs` | Render path: trim to the drawn pixels (alpha > 0), 1 % padding, resize to twice the largest size the mark is drawn at (`fitLogo` in its kind's boxes; never enlarged), palette PNG with alpha, fewer colours until 12 KB (none needed it). A white opaque ground is refused (a one-ink mask of it would be a block); opaque coloured corners are reported as a filled shape (must be `mono: false`). A mark too wide for every box is not built. The generated tables are now one module per kind (`logos-airlines.generated.ts`, `logos-brands.generated.ts`, re-exported by `logos.generated.ts`) |
| `scripts/logos/contact-sheet.mjs`, `README.md` | `CONTACT_SCALE=2`; the small-plate names and the dark theme's hover; the `--thumbs` step |
| `scripts/logos/fetched.json` | 36 render records (9 December) beside the 16 originals (8 December) |
| `src/assets/logos/**` | 35 new PNG marks (6 airlines, 29 brands) |
| `src/content/logos.generated.ts`, `logos-airlines.generated.ts`, `logos-brands.generated.ts` | Generated |
| `src/content/airline-plates.ts` (new) | `AIRLINE_PLATE_NAMES`, `AIRLINES_WITHOUT_MARK` and the new `AIRLINES_NAME_ON_SMALL_PLATE` (EK, EY, BI), moved out of `logos.ts` so the board's client code does not import the file tables (re-exported by `logos.ts`) |
| `src/content/logos.ts` | `rendered` on a record; `mono: false` for Krispy Kreme and Hard Rock Cafe (names reversed out of a banner and a disc); the six `check` flags cleared |
| `src/lib/logos/fit.ts` | `mode: 'plate'` (`compact`, `taper`) for the two board boxes |
| `src/lib/logos/marks.ts`, `shop-marks.ts` (new) | `marks.ts` is airline-only on the client (`airlineMark`, the shared `image()`, `PlateMark`); the shops' `brandMark` and `allBrandMarks` moved to `shop-marks.ts` (server) |
| `src/lib/logos/wordmark.ts`, `wordmark-parts.ts`, `wordmark.test.ts` (new) | The wordmark rule (`wordmarkStep`, from Inter's advance widths; server only) and the client-safe split of a name and its lot code |
| `src/lib/logos/credits.ts`, `schema.ts`, `src/lib/i18n/features/credits.ts` | "Rendered to PNG by Wikimedia Commons, trimmed and resized{, shown in one ink}" / "Dijana sebagai PNG oleh Wikimedia Commons, dipangkas dan diubah saiz{, …}" ("Reduced in size by Wikimedia Commons" / "Dikecilkan oleh Wikimedia Commons" for Air Borneo, whose original is a PNG) |
| `src/components/commerce/outlet-tile.tsx` | The new anatomy; the plate is the link (stretched over the tile); the link's name says a lot code after a comma; after the restart, the category at the top of its reservation and the location at the bottom of its own |
| `src/components/commerce/logo-plate.tsx` | Wordmark, lot code, `@container/plate`, never clips; `size="badge"` keeps the lounge cards' small plate as it was; no colour cross-fade in the dark theme |
| `src/components/commerce/commerce-view*.ts`, `outlet-mark.ts` | `OutletView.wordmark` and `OutletView.mark` computed on the server (`wordmarkStep`, `tileMark`), so no client bundle carries the font metrics, the brand table or the shops' files; `tileCategory` moved to the client-safe module |
| `src/components/flights/flight-row.tsx`, `flight-status-hero.tsx`, `saved-flight-card.tsx` | The airline's name in text is left out (or read-out only) wherever the small plate already shows it, now including EK, EY and BI. After the restart: the stacked row's "was 09:15" note is shown whole or not at all (P-T7) |
| `src/app/globals.css` | `logo-ink`: `mask-mode: alpha` stated (PNG masks) |
| `src/components/commerce/lounge-card.tsx`, `design-system/*`, `[outlet]/page.tsx`, `docs/design/design-system.md` | Callers and the style guide's words (both languages) |
| Tests | `logos.test.ts`, `fit.test.ts`, `wordmark.test.ts`, `flight-row.test.ts`, `commerce-view.test.ts`; e2e `round14-directory` (S-T1 now also checks where the lines sit), `round14-board`, `round14-logos`, `support/round14-b.ts` |

### Item 1: the wordmark and its rule

`wordmarkStep(name)` (`src/lib/logos/wordmark.ts`): set the name (less a lot code) in Inter 600 at
17 px with −0.02 em tracking, wrap it greedily into 92 % of the narrowest plate's text width (138 px
less 8 px a side = 122 px; 92 % = 112.2 px); if it needs more than three lines, or a word is wider
than a line, it steps down to 14 px. The 8 % margin covers San Francisco (a little wider than Inter)
and the browser's balanced wrapping. Because the size is a share of the plate (container units),
the same rule holds at every tile width. Tested on all 171 directory names in both languages: every
name fits three lines at its size; four step down: "Dimensi Beauty Perfumes & Cosmetics" (four
lines at 17), "Chocolate & Confectionery" and "gateway@klia2" (a word wider than the line; "@" is
not in the advance table and counts as a W), "Eraman Chocolate and Liquor Duty Free". In the browser
(`round14-directory` S-T1): one size for every base wordmark at each width, at most four small ones,
none over three lines or clamped, no plate taller than 3:2 or clipping, at 320, 390 and 1440 px in
both languages.

Decisions: the plate padding is 8 px a side (5.8 % of the plate), not 12, so "Eraman Chocolate and
Liquor Duty Free" fits three lines at 14 px; the wordmark is capped at 28 px (a 248 px tile at 540 px
would otherwise set 30 px). The lounge cards' plate (5 to 8rem beside a heading that carries the full
name) keeps B5's 17/600 three-line clamp (`size="badge"`): at 80 px "Sama-Sama Express KLIA Terminal 1
(airside transit hotel)" cannot be set whole at any readable size. The outlet page's plate uses the
wordmark at a smaller share of its larger plate (8.75 %, 24 to 36 px).

### Item 2: three reserved lines

Widths measured in Inter at 14 px: "T2 · Sebelum keselamatan" 174.5 px, "T2 · Before security"
130.5 px, the map pin and its gap 20 px; tiles are 138 px at 320, 173 at 390 and 190 at 1440. So the
location reserves two lines below 10rem of tile (English and Malay) and below 12.75rem in Malay,
one line otherwise; the category reserves two lines, three below 10.5rem ("Minuman keras, tembakau
dan rokok" and "Fashion, accessories and apparel" in medium weight take three at 138 px). The
reservations follow the tile's own width (`@container/tile`, in rem) and the page language
(`:lang(ms)`). S-T1 now checks, for every tile at 320, 390 and 1440 in both languages: equal width
and height across the directory, each line within its reservation and not cut, and no line under
the plate that repeats the name.

Where the spare lines go (changed after the restart, by eye): the first build set the category at the
bottom of its reservation, so a one-line category sat on the location. At 1440 px that put the text
of a one-line tile 33 px under its own plate and 17 px above the next row's plate, closer to the
wrong plate (`shots3/shop-en-1440-light.png` in scratch); Malay tiles at 1440 also had a blank line
between the location and the status. Now the category hangs from the plate (10 px under it in every
tile) and the location sits on the status line, so a tile reads as its plate and caption, then where
and when, and the location and status lines align across a row; a tile's spare lines are one space
between the two. S-T1 checks it: the category's first line the same distance under every plate, the
location's last line the same distance above every status line (spread at most 1 px, 320, 390 and
1440 px, both languages). The Malay location keeps its two-line reservation below 12.75rem although
Inter sets "T1 · Sebelum keselamatan" and the pin in 186 px of the 190 px tile at 1440: San
Francisco is wider, and a third line would make that tile taller than the rest. So a Malay tile at
1440 with a one-line category has two lines of space in the middle.

### Item 3: the airline plates

Contact sheet before and after (light theme, 2x): `docs/qa/fixes/round14-polish/f1-airlines-before-after.jpg`.

| Mark | Ratio | Phone plate 112 × 22, before → after | Wide plate 120 × 36, before → after | File |
|---|---|---|---|---|
| AK AirAsia | 1.00 | 18 × 18.0 → 18 × 18.5 | 28 × 28.1 → 30 × 30.2 | SVG |
| D7 AirAsia X | 1.04 | 19 × 18.0 → 19 × 18.5 | 29 × 28.1 → 31 × 30.2 | SVG |
| TR Scoot | 1.13 | 20 × 18.0 → 21 × 18.5 | 32 × 28.1 → 34 × 30.2 | SVG |
| EK Emirates | 1.45 | 26 × 18.0 → **name** | 41 × 28.1 → 44 × 30.2 | SVG |
| KL KLM | 1.72 | 31 × 18.0 → 32 × 18.5 | 45 × 26.1 → 52 × 30.2 | SVG |
| FY Firefly | 2.27 | 38 × 16.8 → 41 × 18.2 | 51 × 22.7 → 68 × 29.8 | SVG |
| BI Royal Brunei | 2.44 | (name) → **name** | (name) → 70 × 28.8 | PNG, new |
| EY Etihad | 2.80 | (name) → **name** | (name) → 76 × 27.1 | PNG, new |
| QR Qatar Airways | 2.95 | 43 × 14.7 → 48 × 16.2 | 59 × 19.9 → 78 × 26.5 | SVG |
| JL Japan Airlines | 3.71 | 49 × 13.1 → 54 × 14.6 | 66 × 17.8 → 89 × 23.9 | SVG |
| TK Turkish Airlines | 3.72 | 49 × 13.1 → 54 × 14.6 | 66 × 17.7 → 89 × 23.9 | SVG |
| NH ANA | 3.92 | 50 × 12.8 → 56 × 14.3 | 68 × 17.3 → 91 × 23.3 | SVG |
| AI Air India | 4.34 | 53 × 12.1 → 59 × 13.6 | 71 × 16.4 → 97 × 22.3 | SVG |
| MY AirBorneo | 4.82 | (name) → 63 × 13.0 | (name) → 102 × 21.2 | PNG, new |
| KE Korean Air | 6.55 | (name) → 74 × 11.3 | (name) → 108 × 16.5 | PNG, new |
| SQ Singapore Airlines | 10.52 | 84 × 8.0 → 96 × 9.1 | 108 × 10.3 → 108 × 10.3 | SVG |
| CI China Airlines | 10.80 | (name) → 98 × 9.0 | (name) → 108 × 10.0 | PNG, new |
| BA British Airways | 10.85 | (name) → 98 × 9.0 | (name) → 108 × 10.0 | PNG, new |

The lead measured the AirAsia disc at about 16 px of a 22 px plate and 20 px of a 36 px plate. The
red pixels of the lead's own screenshots measure 16 and 25 to 26 px (anti-aliased edges left out),
so B0's rule already gave a compact mark 82 and 78 % of the plates; the eye read them small beside
wordmarks that filled the plate. The new rule raises compact marks a little (84 %) and, more
visibly, lets every wider mark grow towards the plate's width, so the rows read at one size. The
first candidate, a plain "contain" into 90 % × 84 % of the plate, made JAL, ANA and Turkish fill
the wide plate edge to edge (106 × 28.6) and outweigh everything else; the taper of 0.45 keeps them
at about 89 × 24. `round14-board` F-T4 now measures, on every row of both boards: a compact mark
(AK, D7, TR, KL, EK) between 80 and 86 % of its plate's height, a long wordmark (SQ, BA, CI) at
least 82 % of its plate's width, every mark inside its plate.

Legibility on the phone plate, by eye at 1x and 2x (`contact/after/1x`, `2x` in scratch): Emirates
(its calligraphy and "Emirates" are a smudge at 18.5 px), Etihad (outlined capitals about 5 px
tall, with Arabic above) and Royal Brunei ("ROYAL BRUNEI" about 4 px beside a large swash) show their
names there; their marks stay on the wide plate. AirAsia's and Scoot's discs and AirAsia X's cross
stay: their scripts are small at 1x, but the shape and colour identify them and the row names the
airline in text. Where the small plate shows a name, the row no longer repeats it in text.

### Item 4: the missing marks

Run (`thumbs-run1.log` in scratch), 9 December 2026, 01:55 to 02:05 UTC, User-Agent
"MAHBConceptPrototype/1.0 (https://github.com/athlon1987/fullstack-nanodegree-vm) image-research"
(the approved one, passed in `LOGO_FETCH_USER_AGENT`): 52 file pages accepted from the cache; the 36
pending ones checked again (four API requests; the API answered HTTP 429 twice, waited out at 20 and
40 s), every verdict unchanged and every SHA-1 the same as on 8 December; then 36 renders, one every
15 s, every one HTTP 200 `image/png`, 640 px wide (4,295 to 66,776 B). No render met a 429.

Build: every render trimmed and resized to twice its largest display size (brands: the outlet page's
230 px of width or 107 px of height; airlines: the wide plate's 108 × 30 px), palette PNG with alpha,
3,476 to 12,122 B (35 files, 235,900 B). Every shipped PNG has an alpha channel (`logos.test.ts`
checks the colour type or `tRNS`), so the one-ink mask (`mask-mode: alpha`, now stated in
`logo-ink`) draws the mark, not its box. By eye on the contact sheet (`f1-brands-before.jpg`,
`f1-brands-after.jpg`): Krispy Kreme and Hard Rock Cafe have their names reversed out of a filled
shape, so one ink showed a blank banner and a blank disc: both `mono: false` (colour), like illy,
7-Eleven, McDonald's and Burger King. In the dark theme the hover cross-fade drew BOSS, Dior, Coach,
Furla, WHSmith and other black or navy marks on the dark plate, where they vanished: the cross-fade
is now light theme only (the mark stays in one ink in the dark theme). Charles & Keith (14.4:1) and
Ralph Lauren (13.6:1) are built and credited but too wide for the tile, which shows their wordmark.

Credits: every shipped mark is on `/credits` with its file, owner, tag and date (L-T2, L-T5), the 35
renders with "Rendered to PNG by Wikimedia Commons, trimmed and resized, shown in one ink" (or the
Malay), Air Borneo "Reduced in size by Wikimedia Commons" (its original is a PNG). `logos.test.ts`
checks that each render was asked of the same file title and that the version Commons rendered has
the SHA-1 whose licence was checked; `round14-logos` checks the served files (sizes, types, the
immutable cache) and the credit lines in both languages.

**The six `current: 'check'` marks, by the lead's rule of 15:30** (Commons API, 9 December, file
categories and a title search for newer logos of the brand; saved in scratch `checkrule/`):

| Mark | File's categories | Newer logo of the brand on Commons | Result |
|---|---|---|---|
| AirAsia X | AirAsia logos, Air Asia X, SVG logos of airlines (no former or historical category) | none | current |
| Firefly | Firefly (airline), Logos of airlines of Malaysia | none ("Firefly logo.jpg" is 2010, older) | current |
| Royal Brunei Airlines | 2012 logos, Logos of Brunei, Royal Brunei Airlines (the file was re-uploaded on 20 November 2025) | none | current |
| KFC | 2026 SVG logos, SVG logos of Kentucky Fried Chicken | "KFC Logo 2026.svg" (uploaded 7 October 2026) is the same 2026 identity, not a later one, and carries no PD tag | current (see decision 3) |
| Dunkin' | Dunkin' logos (file version of 6 August 2025) | none (the newer uploads are older designs: 1967, 1977, "Dunkin Donuts") | current |
| Michael Kors | Michael Kors, SVG black text logos | none | current |

### After the restart

The first attempt's last runs (scratch `e2e-run4.log.*`) had two failures; the resumed step rebuilt
`.next-r14f1` (`build8.log`), ran the seven specs (`e2e-run6.log`: 257 passed, 3 failed), fixed, looked
again, rebuilt (`build10.log`) and ran them again (Tests).

| Failure | Cause | Fix |
|---|---|---|
| `commerce` "near your gate" (phone): axe `label-content-name-mismatch` on three tiles (Little Malaysia SAT-P-A11a and SAT-P-A22, Eraman Chocolate & Liquor) | the plate shows the lot code under the wordmark; the link's name had it in brackets, which label-in-name checks drop | fixed just before the restart (03:23): the link's name says the code after a comma, the plate puts a space between the name and the code. Passes in both projects on the new builds |
| `round14-proportion` P-T7 on the board, `/ms/kul/flights` at 320 px (and 390 px at 125 %): "· asal 11:35" cut with an ellipsis | not F1's change: the stacked row's "was" note was the one part of line 3 allowed to truncate (spec 5.2, B2), and P-T7 (Revised) forbids cutting a time. Whether it shows depends on the clock: a moved flight with a long Malay status ("Menaiki pesawat") at about 11:30 MYT; I2's whole-suite run passed it at another hour | `flight-row.tsx`: the note is `flex: none`, never truncated, in a status group that wraps and shows one line (`max-height: 1lh`, `overflow-y: clip`), so a note that does not fit beside the status and the gate drops whole to the hidden second line. Nothing is clipped sideways, so the status word and the live dot's ring are never cut. Measured on the final build at 12:15 MYT (scratch `resume/was3.cjs`), 9 moved flights: English at 320, 360, 390, 768 px and 390 px/125 % shows every note; Malay leaves out 2 at 320 and 360 px and at 390 px/125 %, 1 at 390 px, none at 768 px (each a "Panggilan terakhir"); none cut; rows still 92 px (115 px at 125 %). With WCAG 1.4.12 spacing at 320 px in Malay, "Daftar masuk ditutup" runs 13 px past its group towards the gate, as it did before this change (an intermediate build with `overflow: hidden` clipped it; `overflow-y: clip` does not). Decision 6 |
| `round14-directory` S-T7 (desktop, 4x CPU): one long task of 64 ms while idle | at the margin in both builds: the I2 code (built from HEAD in scratch) fails it too, 2 of 8 repeats; repeats on F1 also showed a CLS of 0.035 in 3 of 18 (below) | none; decision 8 |
| `round14-board` F-T12 (desktop, 4x CPU): one long task of 61 ms while a page of rows is added | the open item of round 14 (I1: median 89 ms, I2: 73 ms; "not met", for the owner) | none in F1: repeats pass 4 of 5 on F1 and 3 of 5 on the I2 code (Tests) |

**S-T7 under repeats.** One worker, fresh servers, F1 against the I2 code on port 3661: I2 passes 6
of 8 (an idle long task of 69 ms; one first-tap INP of 456 ms); F1 passes 13 of 18 (one INP of
232 ms, one idle long task of 65 ms, and in 3 runs a CLS of 0.0335, which I2 never showed). The
shift is the filter sidebar's own: after "All" (from "Dining" with "Cafes") the category list grows
and moves the groups under it. It is caused by the tap, but the list follows in the deferred render
and is painted 333 to 720 ms after the tap on I2 (median about 475) and 364 to 809 ms on F1 (median
about 557), so it falls on either side of the 500 ms input window. F1's tiles cost that step about
10 % more on the main thread (CDP metrics, 8 runs each, `resume/st7cost.cjs`: task 873 against
791 ms, style 198 against 145, layout 101 against 73); switching the size containers off in the page
(the plate's: 906 ms over 8 runs; the plate's and the tile's: 962 ms over 4) did not lower it, so the
containers are not the cause.
Not changed here (the sidebar is B5's `outlet-directory.tsx`): decision 8.

The by-eye look at the directory (320, 390, 1440 px, both languages, light and dark: scratch
`shots4/`) led to the alignment change under item 2. The board at 390 and 1440, light and dark (scratch `shots5/`, and
`resume/dbg-*.png` with WCAG 1.4.12 spacing): one plate size per layout, AirAsia's disc at the
plate's height, Qatar's wordmark across it, Malaysia Airlines as a name plate, the "was" notes whole.

### Measurements (final build)

| Check | Result |
|---|---|
| First-load JS (`scripts/qa/first-load-js.mjs`) | board 235.2 KB (I2 235.2), My journey 230.2 (I2 231.3), shop-dine **226.2 (I2 228.6)**, outlet page 184.1, credits 170.7. An intermediate build carried the 35 PNG imports (each with Next.js's blur placeholder) in every bundle that drew a plate: +5.5 KB on the board, +6.4 on shop-dine, +4.4 on My journey. Splitting the file tables by kind and handing the tiles their marks from the server took all of it back and more |
| First-load CSS (node gzip -9, both stylesheets) | **42,613 B** (42,282 + 331): **+261 B on I2's 42,352**, 1,346 B over M-T9's 41,267 B (I2: 1,085); the board row's one-line status group adds 13 B of it. What it buys: the wordmark's container units, the tile's container reservations and the Malay ones. Already trimmed: the outlet page's sizes moved inline, `tracking-tight` reused. Decision 1 |
| Unit tests | see Tests |

### Tests

Final build `.next-r14f1` (`build10.log`), port 3660, 9 December 2026, 04:10 to 04:40 UTC; logs in
scratch `r14/polish/F1`.

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors |
| `npx eslint` | 0 problems |
| `npx vitest run` | **70 files, 1,061 tests pass** (I2: 69 files, 1,053) |
| Playwright, both projects, two workers: `round14-directory`, `commerce`, `round14-board`, `flights`, `flight-round5`, `round14-logos`, `round14-proportion` (`e2e-run7.log`) | **259 passed, 1 failed, 90 skipped** (the projects' own skips), 25.8 min. The failure is F-T12 (long tasks of 57 and 54 ms while a page of rows is added), the round's open item. S-T1 (with the new line-position checks), S-T3 (62 of 214 tiles show a mark), S-T7 (INP 88, 48, 32, 64 ms, CLS 0.0011, no idle long task), F-T4 (plate sizes), L-T1, L-T2, L-T5 and P-T7 on the board pass |
| The same specs on the build before the last fixes (`build8`, `e2e-run6.log`) | 257 passed, 3 failed: F-T12 (61 ms), S-T7 (an idle long task of 64 ms), P-T7 on the board (the "was" note, fixed above) |
| F-T12 repeats (one worker, five each) | F1 4 of 5 pass (one run: 50 and 56 ms); the I2 code 3 of 5 (63 and 51 ms) |
| S-T7 repeats | see "After the restart" and decision 8 |
| First-load JS and CSS | Measurements above |

### Decisions for the owner

1. **First-load CSS +261 B** (M-T9 was already open, now 1,346 B over): the cost of the tile's
   reserved lines and the wordmark (and 13 B for the board's "was" note). The alternative, fixed reservations for the worst case in both
   languages, would cost no CSS but leave a blank line in most English tiles.
2. **Etihad on the small plate** shows its name, as Emirates and Royal Brunei do; the lead named only
   Emirates. At 2x its letters are readable but faint; at 1x they are not.
3. **KFC** passes the rule as read: "KFC Logo 2026.svg" is a later upload of the same 2026 identity,
   not a newer logo. Read literally ("no newer logo file"), KFC would take the typographic plate.
4. **Dark theme hover**: one-ink marks no longer cross-fade to their colours there (they vanished).
5. **Lounge cards** keep their small plate's three-line clamp (B5); their heading names the place in
   full beside it.
6. **The board's "was 09:15" note is left out where it does not fit**, rather than cut (spec 5.2 let
   it truncate; P-T7, Revised, forbids cutting a time). On a 320 px phone in Malay a moved flight with
   a long status shows its new time in the delayed colour and its status, without the old time; the
   flight's page and the row's spoken name still give it. The alternative, a third line for it, would
   change the 92 px row (F-T1).
7. **Tile anatomy**: the category hangs from the plate and the location sits on the status, so the
   spare space is in the middle of a tile (two lines of it in a Malay tile at 1440 px with a one-line
   category), not under the plate.
8. **S-T7 at 4x CPU is at the margin** in both builds (I2 6 of 8 repeats, F1 13 of 18). F1 adds a
   CLS mode (3 of 18): the filter sidebar's growth after a kind change, caused by the tap but painted
   just past the 500 ms input window. The fix belongs to the sidebar: render its category list with
   the tap (the urgent update) instead of with the list, at some INP cost, or reserve its height. Not
   done in F1; the threshold is unchanged.

### Unfinished

- S-T7's CLS mode under repeats (decision 8): the directory sidebar's category list should change
  with the tap, not with the deferred list.

- Coffee Bean & Tea Leaf (20.4:1) fits no box: typographic plate (as its SVG would have).
- The originals of the 35 rendered marks are still not downloaded (upload.wikimedia.org): when it
  answers again, `fetch.mjs` without `--thumbs` replaces each render with its SVG (the records keep
  both SHA-1s).

## F2: speed and CSS (9 and 12 December 2026)

The first attempt (9 December) stopped on a usage limit partway through item 1, with the CSS
consolidation and the lighter board row uncommitted; the step was resumed on 12 December from that
tree, which was kept (below: "first attempt"). Before-build: `.next-r14f2-base`, the build of
`e5a8562` (F1's commit), checked by its stylesheet (42,282 B gzip -9, F1's figure) and by the absence
of the first attempt's class names in its chunks; port 3664. After-build: `.next-r14f2`, port 3663
(`next start`, `METRICS_STORE=memory`, `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`). Every before/after
pair below was measured on those two servers in one session (12 December, 15:55 to 17:20 UTC).
Scripts, logs, profiles and screenshots: scratch `r14/polish/F2` (`r/` for the resumed step).

### What changed

| Item | Done | Result |
|---|---|---|
| 1. F-T12: long tasks while a page of rows is added | Rows a page adds **by scrolling** no longer ease in: the sentinel adds a page only while it is wholly below the window, so those rows mount out of view, and the composited layers of eight rising rows were what made the frames that add the rows long (a trace without the entry animation: style 94 → 43 ms, layout 62 → 34, paint 131 → 53, layerize 86 → 35 over the page). "Show 30 more" (rows added in view) keeps the rise of its first 8 rows, and the explorer adds the rows after them only once they have settled (`entryHoldMs`, 450 ms), so no frame both starts rising rows and lays out new ones. Kept from the first attempt: the five-row chunks rendered in a transition, the derived counts (updates, chip counts, earlier and next-day counts) recomputed only when the list's composition changes, not when a page is added, and a lighter row (31 elements instead of 37: no wrappers round the save button and the place, the status dot holds its live ring, the terminal badge without a read-out copy inside a line hidden from assistive technology) | **F-T12 passes 5 of 5** (no long task over 50 ms while paging; INP 24 to 64 ms). Same session, before-build: 3 of 5 (51 and 51 ms); first attempt: 2 of 5 (58, 55, 53 ms) |
| 2. Main stylesheet past the two-trip size | The first attempt's consolidation (the board row's ~70 container-query classes and the tile's variant classes as two `@utility` rules, `board-row` and `dir-tile`; 33 unused tokens out of `@theme static`), plus: Tailwind's false positives excluded (`@source not inline(...)`: `transform`, `transition`, `filter`, `blur` and a few names that appear only in comments or plain strings), and the page's few filter, frosted-glass, gradient and tabular-figure uses written as arbitrary properties, so no page declares Tailwind's filter (13), backdrop (9), gradient (10) and numeric (5) registered variables and their fallbacks | **Main stylesheet on the wire 44,522 → 43,120 B** (−1,402; 680 B under 43,800). **M-T9 met: 41,179 B** gzip -9, both stylesheets (F1: 42,613; budget 41,267). Lighthouse first paint **−149 to −152 ms** on all three pages measured. Screenshot diff of 48 pages: no change |
| 3. Shop-dine LCP | Lighter tile markup (the tile's variant classes in `dir-tile`): the page's HTML 944,784 → 878,051 B raw (−67 KB; −0.9 KB on the wire). `content-visibility: auto` measured and **not shipped** (below) | **LCP not reduced**: median 3,544 → 3,785 ms (runs 2,813 to 3,926 before, 3,545 to 3,919 after: within one session's spread). FCP −149 ms, TBT 158 → 165 ms. The page's LCP is bound by the bytes requested before the hero paints (below); for the owner |
| 4. A filtered link changes once after hydration | Fixed without making the route dynamic: a small inline script (`DIRECTORY_FILTER_FLAG_SCRIPT`, hashed for the CSP like the others) marks `<html>` while the page parses when the link carries a filter that changes the list; two rules it adds hold the static list's place out of sight (`content-visibility: hidden`, one window high) with a note, "Applying the filters in the link…" / "Menggunakan penapis dalam pautan…"; the directory removes the mark in the commit that shows the filtered list, the script itself after 8 s (a failed or very slow start then shows the whole list, as before). Without JavaScript, nothing is hidden | New test: in every frame while the list is held, no tile is visible; the filtered list and its count follow; CLS ≤ 0.01; links without filters (or `?sort=suggested`) hold nothing. Route marker unchanged (static) |

### Item 1: F-T12

**Same session, before-build, first attempt, after** (`e2e/round14-board.spec.ts` F-T12, desktop, 5
repeats, one worker; the longest task while a page was added, per run):

| Build | Runs | Long tasks while paging (ms) | Passes |
|---|---|---|---|
| Before (F1, `e5a8562`) | 5 | none, none, 51, none, 51 | 3 of 5 |
| First attempt (transition, lighter rows, memoised counts) | 5 | 58, none, none, 55, 53 | 2 of 5 |
| **After** | 5 + 5 | none in any of ten runs alone (`r/ft12-cand2.log`; `r/ft12-final.log` on the final build); one task of 155 ms in the three-worker batch run (Tests) | **5 of 5** |

The first attempt's tree did not help on its own: a trace of the scroll append (`exp-append.cjs`, 7
runs, 4x CPU, tracing on) measured it heavier than the before-build (median longest task 72 against
51 ms; script 316 against 215 ms over the page, style 94 against 66, paint 131 against 105, layerize 86
against 64). The experiments that found the cause (stub of `Element.prototype.animate` in the page,
same harness): no entry animation, longest task 39 ms (34 to 47) and style, layout, paint and
layerize each halved; opacity only, 59 ms; no stagger delay, 49 ms. So the rows' entry animation, not
their render, made the long frames. **After**: longest task median 41 ms (40 to 46), script 212, style
44, layout 32, paint 55, layerize 28 ms.

The button path ("Show 30 more", `exp-button.cjs`, same harness): median longest task 66 ms before,
69 after under tracing (whose categories add 10 to 30 % to every task); in F-T12's own measurement
(the `longtask` observer, no tracing) no task passed 50 ms in ten runs. Its first two chunks still
start the rows that rise (the spec's motion), so its margin is thinner than the scroll path's
(decision 2).

Files: `flight-board-explorer.tsx` (the scroll page's rows have no entries; the chunk effect holds
after an animated batch; from the first attempt, the transition and the composition fields),
`board-motion.tsx` (`entryHoldMs`, the module's doc), `flight-row.tsx`, `airline-mark.tsx`,
`flight-status-pill.tsx` (first attempt: the row's container rules in `board-row`, fewer elements),
`e2e/round14-board.spec.ts` (new: a page added by scrolling mounts below the window and starts no
row animation; F-T14, the button path's 8 rising rows, unchanged and passing).

### Item 2: the stylesheet

| Step | Main stylesheet gzip -9 | gzip -6 | on the wire |
|---|---|---|---|
| Before (F1) | 42,282 | 42,613 | 44,522 |
| First attempt: `board-row`, `dir-tile`, 33 tokens out of `@theme static` | 41,945 (−337) | 42,261 | 44,170 |
| + false positives excluded (`.transform` alone declared five rotate and skew variables) | −240 | | |
| + filter and backdrop utilities as arbitrary properties (22 registered variables gone) | −514 | | |
| + gradients (`bg-[linear-gradient(to_top_in_oklab,…)]`, ten variables) | −216 | | |
| + tabular figures (`[font-variant-numeric:tabular-nums]`, five variables) | −122 | | |
| **After** | **40,848** (−1,434) | **41,157** | **43,120** (−1,402) |

(The middle rows are deltas of a stand-alone compile, `r/twc.cjs`, the way `@tailwindcss/turbopack`
compiles; the first and last rows are the builds.) **M-T9: 40,848 + 331 = 41,179 B, 88 B under
41,267.** Lighthouse's network model delivers 43,800 B in two round trips; the stylesheet is now 680 B
under it, and the first paint came back by one trip on every page measured (FCP median of 3, same
session: shop-dine 1,663 → 1,514 ms, `/en` 1,664 → 1,512, parking 1,515 → 1,366).

What replaced what (the computed values are the same; `cs-compare.cjs` read them on 13 pages at 390
and 1440 px, and the only differences on the pages whose markup did not change are a gradient's
`0%`/`100%` stops written out): `backdrop-blur-xl backdrop-saturate-150` →
`[backdrop-filter:blur(24px)_saturate(1.5)]` (header, phone bar), `backdrop-blur-md` →
`[backdrop-filter:blur(12px)]` (secondary button), `backdrop-blur-sm` → `[backdrop-filter:blur(8px)]`
(the board's hour dividers, the A to Z bar, a hub chip), `blur-xl`/`blur-lg` → `[filter:blur(24px)]`
/ `[filter:blur(16px)]`, `hover:brightness-90` → `hover:[filter:brightness(0.9)]`,
`bg-linear-to-t from-midnight to-transparent` → `bg-[linear-gradient(to_top_in_oklab,var(--color-midnight),transparent)]`
(and two more gradients), `tabular-nums` → `[font-variant-numeric:tabular-nums]` (11 files). Lightning
CSS still writes `-webkit-backdrop-filter` for Safari 16.4 to 17.

**By eye**: full-page screenshots of the home, both boards, search results, the directory and the
lounges at 390 and 1440 px, both languages, light and dark (48 pairs, same clock, reduced motion,
`shots.cjs`, `diff.py`): 42 identical; the six that differ (a Demo label shown or not under the
sticky divider, a hero photograph not yet decoded, 89 px of JPEG decoding in a home card) differ the
same way between two runs of the before-build. Hover (the colour mark), keyboard focus (the ring
6 px outside the plate), the press, and a board row's hover and focus, light and dark: pixel-identical
(`states.cjs`).

Files: `globals.css` (`@source not inline`, the first attempt's `board-row`, `dir-tile` and token
blocks), `button.tsx`, `site-header.tsx`, `mobile-bar.tsx`, `flight-board.tsx`, `outlet-directory.tsx`,
`section-hub.tsx`, `home-sections.tsx`, `airport-backdrop.tsx`, `deferred-image.tsx`,
`hero-media.tsx`, `service-frame.tsx`, the concierge and outlet pages, and the eleven files with
tabular figures; `design-system.md` and `src/fonts/index.ts` name the new class.

### Item 3: shop-dine LCP

Lighthouse mobile, 3 runs per build, interleaved in one session (`r/lh-session.txt`):

| `/en/kul/shop-dine` | Performance | LCP (ms) | FCP (ms) | TBT (ms) |
|---|---|---|---|---|
| Before, runs | 83, 94, 88 | 3,926, 2,813, 3,544 | 1,663, 1,675, 1,659 | 256, 128, 158 |
| After, runs | 85, 86, 87 | 3,919, 3,785, 3,545 | 1,514, 1,517, 1,510 | 165, 151, 182 |
| **Median** | 88 → 86 | **3,544 → 3,785** | **1,663 → 1,514** | 158 → 165 |

The same session's other pages: `/en` LCP 3,256 → 3,253, parking 3,075 → 3,268 (FCP −152 and −149).
The LCP element is the hero photograph (`img.hero-settle`), painted at about 300 to 500 ms in the
unthrottled trace; Lantern's estimate then rests on what was requested before it: the document
(86 KB on the wire, 47 KB of it the RSC payload, 14 KB of that the 214 places' data) and **37 scripts,
485 KB** (lounges: 34 scripts, 421 KB; parking: 34, 430 KB). The page's own first-load chunks are
Motion's component and animation code for the directory's glide (16 KB gzip), the directory itself
(17 KB) and a chunk that holds the gate panel's flight feed among other code (12 KB).

`content-visibility: auto` on the letter groups, measured through a proxy that injected the rule
into the page's HTML (same build, 3 runs each, interleaved): LCP 3,472 / 3,634 / 3,629 without,
3,652 / 3,584 / 3,945 with; TBT 113 / 151 / 329 without, 51 / 46 / 110 with; 26 fewer image requests
(the marks of skipped groups load later). No LCP gain; not shipped, because on the group it also
cancels the groups' scroll reveal (Reveal's first report reads a skipped list's empty box as in
view, so every group was shown at once), on the list it clips the tiles' focus rings and shadows (paint
containment) unless padded, and accurate placeholder heights for the A to Z jumps cost about 150 B
of the stylesheet that item 2 had just recovered. Decision 3.

### Item 4: a link with filters

`/en/kul/shop-dine?kind=dine` before: the static HTML's 214 tiles (React reveals the list's segment
before hydration), then, after hydration and a frame, 94. After: the list's place shows "Applying the
filters in the link…" (Malay: "Menggunakan penapis dalam pautan…") from the first paint, then the 94
tiles. The controls show the link's filters from the first render after hydration; the count line
("94 of 214 places") and the tiles appear together, in the commit that removes the mark. The new test (`round14-directory`, both projects, en and ms) samples every frame
while `<html>` carries the mark: no tile visible in any of them; CLS ≤ 0.01 (the held place is one
window high, below the controls; the page's content below it is out of view). The filters that count:
`q`, `kind`, `cat`, `cuisine`, `t`, `level`, `area`, `halal`, `open`, `near`, `price`, `gate`,
`filters`, and `sort=terminal|gate`. A link from the page's own glance panel navigates on the client,
where the script does not run (React renders it as plain text there) and the list is filtered from
its first render (by construction; not a separate test). The script and its
attribute live in `src/lib/inline-scripts-directory.ts`, not `inline-scripts.ts`, which the shell
imports: there the string added 0.25 KB gzip to every route's first load (measured, then moved).

Files: `src/lib/inline-scripts-directory.ts` (new), `next.config.ts` (CSP hash),
`outlet-directory.tsx` (`DirectoryFilterFlag`, the note, `data-directory-results`, the mark's
removal), `src/lib/i18n/features/commerce.ts` (`commercePages.directory.applying`, en and ms),
`e2e/round14-directory.spec.ts`.

### Measurements

| Check | Before (F1) | After |
|---|---|---|
| First-load CSS, both stylesheets, gzip -9 (M-T9 ≤ 41,267) | 42,613 B | **41,179 B** (met) |
| Main stylesheet on the wire (two trips: ≤ 43,800 B) | 44,522 B | **43,120 B** |
| First-load JS (`scripts/qa/first-load-js.mjs`): board / My journey / shop-dine / home | 235.2 / 230.2 / 226.2 / 205.8 KB | 234.9 / 229.8 / **226.5** / 205.4 KB (shop-dine +344 B: the directory's script and note; the other 46 routes −463 to +11 B) |
| Shop-dine HTML, raw / on the wire | 944,784 / 84,079 B | 878,051 / 83,138 B |
| F-T12 (no long task over 50 ms, 5 runs) | 3 of 5 pass | **5 of 5** |

### Tests

| Check | Result |
|---|---|
| `npx tsc --noEmit`, `npx eslint` | 0 errors, 0 problems |
| `npx vitest run` | **70 files, 1,061 tests pass** |
| Playwright, both projects, three workers, 11 specs: `round14-board`, `flights`, `flight-round5`, `round14-proportion`, `round14-motion`, `round14-directory`, `commerce`, `round14-logos`, `logo-round11`, `shell`, `smoke` (`r/e2e-run1.log`, the build before the last change below) | **526 passed, 1 failed, 99 skipped** (the projects' own skips), 23.2 min. The failure is F-T12 with one task of 155 ms while two other workers' browsers ran; alone it passes 10 of 10 (before and after the last change). F1's batch runs failed it the same way (57 and 54 ms) |
| Final build (the directory's script moved out of `inline-scripts.ts`, above): F-T12, desktop, 5 repeats, one worker (`r/ft12-final.log`) | **5 of 5**, no long task while paging, INP 24 to 56 ms |
| Final build: `round14-directory`, `commerce`, `smoke`, both projects (`r/e2e-run2.log`) | 86 passed, 14 skipped |
| New tests | `round14-board`: a page added by scrolling mounts below the window and starts no row animation (desktop). `round14-directory`: a link with filters never shows the unfiltered list (both projects, en and ms) |
| Route table (A-T12) | identical to the before-build's (184 lines; shop-dine still `○` per airport) |
| CSP | the new script's SHA-256 is in the report-only policy on `/en/kul/shop-dine` |

### Decisions for the owner

1. **A page added by scrolling no longer eases in** (spec 7.4 lists "a page added by scrolling or
   'Show 30 more'"). Its rows mount below the window, so nobody saw the rise; it cost the long tasks
   of F-T12. "Show 30 more", the next day and a refresh keep it.
2. **"Show 30 more"**: the rows after the first 8 follow 450 ms after them (once they have risen),
   not in the next frames. Under a trace its first two frames still reach 55 to 74 ms at 4x CPU;
   F-T12's own measurement passes. If the owner wants a wider margin: animate the first 5 rows
   instead of 8, or add the animated rows three at a time.
3. **Shop-dine LCP is not reduced.** The suggested means (lighter tiles, `content-visibility`) do
   not move Lighthouse's LCP, which rests on the bytes requested before the hero: options, with
   their size, are to load the directory's glide code (Motion's components, about 16 KB gzip) only
   when a result is small enough to glide, and the gate panel's flight feed (up to 12 KB) only for
   a reader with a saved departing flight; together about 140 ms of Lighthouse's estimate. Not done
   here (B6's motion design and the gate panel's loading states would change).
   `content-visibility: auto` would lower TBT by about 60 %, at the costs listed under item 3.
4. **A filtered link shows a note in the list's place until the list is filtered** (at most 8 s,
   then the whole list). The alternative, a server-filtered variant, makes the route dynamic.
5. **Tailwind's `transform`, `transition`, `filter`, `blur`, `backdrop-filter`, `tabular-nums` and
   `lining-nums` utilities are off** (`@source not inline` in `globals.css`): the code uses arbitrary
   properties instead. Using one again means taking it out of that list (and paying its variables).

### Unfinished

- Item 3 (decision 3).

## X1: the flights board, fix group G1 (12 December 2026)

Thirteen items from the review of the integrated build, all in the board's files (G1's scope:
`src/components/flights/**` but the ops status, `flights.ts`, the board's e2e specs). The detail,
with every measurement, is in `docs/qa/fixes/round14-fix-board.md`. Before-build `.next-r14x1-base`
(`746b024`, F2's commit) on port 3697, after-build `.next-r14x1` on port 3696; each item reproduced on
the first from its evidence and confirmed the same way on the second. Scratch: `r14/polish/X1`.

| Item | Done | Before → after |
|---|---|---|
| board-hold-note-cls (blocker) | The footer line's live and "Updates wait…" versions share one grid cell, the inactive one invisible and `aria-hidden` | Pointer on and off a row: 0.002 to 0.069 per transition → 0 (en, ms; 390, 768, 1440) |
| wt1-home-preview-chip-test-stale (blocker) | `data-status-label` on the status word; the test writes there and checks it wrote | pages-round11 chips: 4 of 4 fail → pass |
| board-times-out-of-order | Sorted by the time that applies when the list is built, each row's hour frozen with it (spec 5.6 Revised; **B3 decision 1 replaced**); a move a rebuild would make counts once towards "{n} updates" | Rows earlier than the row above in 60 rows: 4 and 6 → 0 |
| board-wide-duplicate-airline-name | The airline column only beside a logo plate | Rows at 1440 repeating the airline: up to 17 of the first 30 → 0 |
| board-show-more-late-shift | Rows still to draw keep their exact height from the click's first commit | 0.0094 (1920 × 1080), 0.0126 (1680 × 1050) at +525 to 552 ms → 0 |
| ft12-intermittent | Rising rows three a frame; F2's hold kept; no Motion component in the board's tree | F-T12 alone 10 of 10 (cold first run); longest task at 6x CPU 107 → 64 ms |
| mt9-first-load-js-board | The updates pill's motion (`RouteMotion`, `AnimatePresence`, `m.div`) in a lazy chunk; the day-list code out of the module the home imports | Board 234.9 → **217.0 KB** (round 13 + 12.3 KB: **M-T9 met**); home, journey, flight page −0.4 to −0.5 KB |
| board-load-shift | The window line's placeholder as wide as the default line; the freshness line and actions new elements on the first answer | 0.0052 / 0.0077 at 1440 → 0 (390, 1440; en, ms) |
| night-first-divider-not-now | "Now · {time}" on today's group holding the current hour, else today's first group reaching the board's start | 01:40 "From 02:00" → "Now · 01:40"; Penang 23:30 "From 22:00" → "Now · 23:30" |
| board-weave-ornament | Weave removed from the board | — |
| preview-gate-misaligned | Single-terminal rows keep a badge-sized slot in the wide row | "Gate" x 993/1025 → 1025 |
| codeshare-pill-overflow | 4 px gap and padding | 4 px past the cell → 2 px inside, 12 px to the place |
| malay-board-search-placeholder | "Kod atau bandar" | Cut at 360 and 390 → fits |

**Tests**: `tsc` and `eslint` 0; `vitest` 70 files, 1,064 tests. `round14-board`, `pages-round11`,
`flights`, `flight-round5`, both projects: 172 passed, 0 failed. Ten new tests in `round14-board`
("polish X1: the board"); 8 of them fail on the before-build. F-T12 alone, ten runs from a cold
server: 10 of 10. Whole suite, both projects, 3 workers: 1,357 passed, 2 failed, 173 skipped; F-T12
passed inside it. The two failures are `services-redesign2.spec.ts:46` (a PNG shop mark where the test
expects SVG), failing the same way on the before-build: not the board's (G2).

**Decisions for the owner** (detail in the fix log): (1) the board sorted by the time that applies;
(2) the first divider holds at least five flights (four left the fifth desktop row below the fold);
(3) "Now · {time}" can sit over later flights at night; (4) `RouteMotion` wraps only the updates
pill, in its own chunk; (5) the footer line always keeps room for the hold sentence (one line more on
phones); (6) single-terminal rows keep an empty badge slot before "Gate"; (7) Malay placeholder "Kod
atau bandar"; (8) rows still to draw are blank board surface for up to about 450 ms, below the rising
rows.

**For the next round**: a `br-*` hook for the badge slot in the `board-row` utility (`globals.css`,
G3), and the site header's intermittent early load shift (shell).

## X2: the shops directory, lounge cards, logos and motion, fix group G2 (12 and 13 December 2026)

Ten items from the review of the integrated build, in G2's files (`src/components/commerce/**`, the
facilities directory's filter rail, the shop-dine and lounges routes, their tests). The detail, with
every measurement, is in `docs/qa/fixes/round14-fix-directory.md`. Before-build `.next-r14x2-base`
(`301b0e2`, X1's commit) on port 3699, after-build `.next-r14x2` on port 3698; round 13's code
(`d5ccf48`) built in scratch only for the same-session Lighthouse reference. Each item reproduced on
the first from its evidence and confirmed the same way on the second. Scratch: `r14/polish/X2`.
`src/app/globals.css` and `src/lib/motion/**` unchanged.

| Item | Done | Before → after |
|---|---|---|
| nojs-directory-empty (blocker) | The tiles out of their Suspense boundary (React outlined it into a hidden `$RC` segment); the glide a lazy chunk only for small results | JavaScript off: 0 → 214 visible tiles, 2,974 → 19,598 px; `#az-m` lands under the bars (1440, 390) |
| type-sizes-shop-dine-over-8 (blocker) | Wordmark, long-name step, small line and outlet plate on scale steps by plate width (`@container/plate`); the wordmark's 1.12 line height restored (tailwind-merge had dropped it since F1) | shop-dine 11 / 11 → 8 / 8 sizes (390 / 1440), outlet page 9 → 8 |
| lounge-plate-text-under-12px (blocker) | The badge plate's name at 14/600, a fixed step; `place-listing.tsx`'s paragraphs (outside G2) handed on | 7.0 / 8.6 / 11.3 px → 14 px (17.5 at 125 %) |
| wt1-services-plate-png (blocker) | Originals tried once (HTTP 429, Retry-After 600 s, twice); the test expects PNG only for marks with a recorded Commons render | services-redesign2 fails → passes; **decision for the owner** |
| directory-identical-tiles | The plate's 12 px line says where a repeated name is ("Level 1A, gate J", lot codes when two share a place) and an outlet's own words under another brand's mark ("McCafé"); one casing per brand; the line follows the name in the link's name | lookalike tiles 39 → 0, repeated link names 20 → 0 (en, ms) |
| directory-replay-after-back | The directory holds its own query while its route is hidden; Motion measures only on the reader's changes (`layoutDependency`); tile entry as a once-only Web Animation | 25 or 26 frames with hidden or moved tiles (up to 600 px) → 0; the terminal choice steady |
| shop-dine-weight | The glide (Motion's components, `RouteMotion`, `domMax`) only for results of at most 48 tiles, after DOMContentLoaded; one-ink marks set near the window (`<noscript>` copy) | First-load JS 225.3 → 207.7 KB (≤ 218); Lighthouse requests 80 → 49, bytes 952 → 684 KB, TBT 151 → 45 ms, LCP 3,404 → 3,283 ms (before-build, same session); LCP still above round 13's code: **decision for the owner** |
| filter-rails-cut-mid-row | `RailCue` on both rails: a fade and a chevron at the visible end while more follows, the last row whole at the end, focus scrolled clear, a forced-colours line | by eye at 1440 × 900 and 1280 × 720, en and ms |
| arabica-percent-tile | "% Arabica" set under its mark; grouping and sorting by the name shown | under "A", a bare "%" → under "#", named |
| wt2-axe-target-size-at-end | The jump bar's sticky container ends with the last group | axe at the page end, 1440, light and dark, en and ms: 0 |

**Tests**: `tsc` and `eslint` 0; `vitest` 70 files, 1,066 tests. Final build, both projects, three
workers: `round14-directory`, `commerce`, `services-redesign2`, `round14-logos`, `round14-proportion`,
`round14-type`, `round14-motion`: 338 passed, 0 failed, 82 skipped. Twelve new tests in
`round14-directory` ("Polish X2: …"), 9 of them fail on the before-build; two new unit tests.

**Decisions for the owner** (detail in the fix log): (1) 35 marks stay Commons' PNG renders; (2) the
small line in the link's name right after the name, for WCAG 2.5.3; (3) one casing per brand on the
plate, "% Arabica" under "#"; (4) wordmarks at line height 1.12 as F1 specified (they had shown at
1.47); (5) the glide's code only when a result can glide; (6) one-ink marks load as their tiles come
near; (7) shop-dine's Lighthouse LCP and FCP still later than round 13's code (+280 ms LCP on six runs,
+148 ms FCP: the larger document, D-14, and round 14's scripts).

**For others**: `place-listing.tsx` (the lounges page's place cards) paragraphs without a `type-*`
utility (T-T5); the site header's early load shift (0.0026); M-T2 on the phone board (the chip counts
at opacity 0.75 at load, intermittent, also on the before-build).

## X3: shell, typography, alert strip, proportion and visual polish, fix group G3 (13 December 2026)

Twenty items from the review of the integrated build, in G3's files (`globals.css`, the shell,
common, home, airport, corporate, coming-soon, help, alerts, guides, art and design-system
components, the ops status, the facility card, the home, airport, credits, help, corporate and about
pages, the named dictionaries, the design guard and the round-14 type, proportion, alert and motion
specs). The detail, with every measurement, is in `docs/qa/fixes/round14-fix-shell.md`. Before-build
`.next-r14x3-base` (`00e863b`, X2's commit) on port 3701, after-build `.next-r14x3` on port 3700; each
item reproduced on the first from its evidence and confirmed the same way on the second. Scratch:
`r14/polish/X3`. `src/lib/time` unchanged.

| Item | Done | Before → after |
|---|---|---|
| credits-320-one-letter-per-line (blocker) | Facts one column (term above value) below 24rem of their column, `9rem` terms from there; items stacked under 320 px | Values under 60 px at 320: 5 / 17 (en / ms) → 0; under 120 px: 158 → 0 (also 390, 195); sideways scroll at 195: 52 / 42 → 0 |
| left-edge-bar-notice-card | Notice tile with a full 1 px outline in its tone; guard rule "left edge bar" (any colour, ≥ 2 px, named allowlist); T-T7 any-colour solid bar | Aerotrain card 3 px left only → 1 px all round (`/en`, `/ms/kul`, `/en/bki`, light and dark) |
| quick-actions-split-and-unequal | 8rem phone tiles, `grid-uniform`, two-line phone title slot, `overflow-wrap: normal`; grid in P-T1 to P-T7 | "Pengangkuta/n", "Penerbang/an" → none; rows 76 / 93 and 93 / 111 → equal at 320, 360, 390, 768, 1440 and 125 % |
| leadership-names-split-320 | Two columns from 22rem; row tiles below (one container rule, measured row reservations) | "Kamaruzzam/an", "Communica/tions" → none; P-T1, P-T3 at 320, 390, 1440 |
| malay-corporate-tabs-wrap | Tabs 8 px a side in one scrolling row with edge fades, current tab in view | Malay nav 88 px, "Hubungi" alone → 44 px, one row (1280, 1440) |
| footer-email-orphan | `AddressText` in the footer (ending `.com.my` kept whole); contacts full width on phones | "malaysiaairports.com.m / y" → one line at 320 and 390 |
| home-shop-lone-card | Two columns only for two or more airports | 237 px card beside an empty column → 486 × 352 |
| gateways-unequal-widths | `grid-uniform md:grid-cols-3` | 390 / 390 / 325 → 368 × 3 (1440); 2 + 1 → 3 × 225 (768) |
| strip-forced-colours-author-red | Octagon `forced-colors:text-[CanvasText]`; the chevron's forced rule on its own selector, LinkText | Author red → CanvasText / LinkText |
| body-paragraph-sizes | Leads `sm:type-body-lg`; the help callout's paragraph its own sizes | 19 px `type-body` leads → 0 on 13 pages (T-T5 test) |
| coming-soon-caps | Sentence case, no tracking | "COMING SOON" → "Coming soon" / "Akan datang" |
| help-heading-hierarchy | Every h2 `type-display-sm` | 19 to 40 px (and 14) → 24 px × 8; sizes 8 → 7 |
| leadership-cta-and-date-wrap | "Biography" / "Biodata" on one line; dates with no-break spaces at the call sites | 29 of 29 labels wrapped → 0; dates never split inside |
| leadership-source-link-line | The inline link variant (underlined, no touch box) | 32 px line → 20 px, underlined |
| orphan-link-icons | `ExternalLink` sets the arrow in a no-wrap span with the last character of its text | 3 / 4 / 48 arrows alone → 0 |
| empty-gaps-instead-of-not-published | "Hours and scope not published" in the not-published style | 3 + 3 blank note slots → 0 |
| about-table-and-limits | `py-3` cells, curly quotes, `grid-uniform` limitations | 3 px → 15 px; 90 / 115 → 115 |
| malay-gateway-meta-truncation | The place wraps, the code joined to the last word | Cut in Malay → never |
| hero-not-identity-tall-windows | `view-timeline-inset: 0px` on the hero (the `auto` inset took the page's 84 px scroll padding) | 1.00042 / −0.226 px at scroll 0 on 1920 × 1080 and taller → identity |
| docs-summary-stale | `round14.md`: "The polish round: the state now" | — |

**Tests**: `tsc` and `eslint` 0; `vitest` 72 files, 1,073 tests. Whole suite on the final build, both
projects, three workers: **1,420 passed, 0 failed**, 194 skipped (39.7 min). The new X3 tests: 25 fail on
the before-build. F-T12 alone: 8 of 8. Two axe checks that race a reveal fail now and then on both
builds (open item 3 of the fix log).

**Decisions for the owner** (detail in the fix log): (1) leadership under 384 px as row tiles;
(2) quick actions two a row on phones (+118 px on the airport page at 390); (3) "Biography" /
"Biodata"; (4) "Hours and scope not published" on contacts without a note; (5) every help h2 at 24 px;
(6) the guard's allowlist (two dotted rails, the flight card's dashed perforation in G1's file);
(7) corporate tabs at 8 px with a scrolling fallback; (8) credits terms above values in a narrow
column; (9) gateways three columns at 768; (10) M-T9 met with 18 B to spare and a measuring tool to
name; (11) section leads 17 px on phones, 19 from 640; (12) the about page's limitations equal on
phones too.

**For others**: `facilities/place-listing.tsx` paragraphs without a utility of their own (T-T5);
the flight card's 2 px dashed divider could be 1 px (G1).
