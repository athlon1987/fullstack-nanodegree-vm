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
