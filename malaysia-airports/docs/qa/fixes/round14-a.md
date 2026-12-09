# Round 14, Stream A fix log

Spec: `docs/design/round14-spec.md` (binding; "Revised:" paragraphs win). Stream A owns type, ornaments, the alert
strip, the motion foundation, site-wide motion and proportion (spec 9.1). Owner decisions D-1 to D-16: every default
accepted (task brief).

## A0: baselines and packages

Build of HEAD `d5ccf48` (the spec commit; the code is `4d794e4`'s): `NEXT_DIST_DIR=.next-r14a0 next build`, served by
`next start -p 3660` (`METRICS_STORE=memory TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`), 8 December 2026. The build
route table is kept as the A-T12 reference (every route's marker; A1's table is identical).

### Baselines

**First-load JavaScript** is the round-14 code map's measurement of `4d794e4` (not re-measured, as agreed;
`scripts/qa/first-load-js.mjs`, gzip -9, file `r14/codemap/first-load-js.json` in the session scratch folder):
shared 128.7 KB; home `/[lang]` 199.6; journey 224.7; map 209.8; airport overview 200.1; board 204.7; shop-dine
202.0; notices 174.1; content pages 166 to 171; 27 of 50 page routes over the 170 KB E-03 content budget.

**CSS** (first load, the same on every route; two files, node zlib gzip -9 like `first-load-js.mjs`):

| File | Raw | Gzip |
|---|---|---|
| main stylesheet | 264,768 B | 40,749 B |
| second stylesheet | 1,552 B | 595 B |
| **Total** | 266,320 B | **41,344 B (40.4 KB)** |

The code map measured 41,272 B on `4d794e4`. The 72 B difference is the spec itself: Tailwind's automatic source
detection scans `docs/**`, so class names quoted in `round14-spec.md` (`after:bg-gold`, `scroll-mt-28`, ...) were
generated as CSS. A1 stops that (`@source not '../../docs'`).

**Fonts per page** (Chromium, every font response's body; 19 listed pages of spec 10, 390 x 844 and 1440 x 900,
light theme, reduced motion):

| Pages | Files | Bytes |
|---|---|---|
| 13 of 19 at 390 and 18 of 19 at 1440 | Hanken Grotesk (preloaded) + Geist Mono | 34,704 + 14,416 = 49,120 |
| `/en/help`, `/en/corporate/leadership`, `/en/guides`, `/en/credits` at 390 | Hanken only | 34,704 |
| `/en/kul/shop-dine/charlotte-tilbury` at 1440 | Hanken + Geist Mono + Fraunces (the outlet monogram) | 116,424 |

One preload on every page: `hanken_grotesk_latin_wght_normal-s.p.3241148m1u9do.woff2`.

**Layout shift** (`scripts/qa/layout-shift.mjs http://localhost:3660 3`, `/en` and `/ms` on 390 x 844, Pixel 7 and
1440 x 900, 3 runs each):

| Run | Worst CLS |
|---|---|
| normal CPU | 0 on all 18 loads |
| `CPU=4` | 0.0106 (`/ms` desktop, one run of three: 0.0106 / 0 / 0.0004); every other load 0 |

**Type sizes** (`scripts/qa/type-sizes.mjs`, 310 pages: the sitemap plus My journey and a flight page, MH 2626 saved,
clock 18 November 09:40). A-14 (at most 8 sizes) was already failing at HEAD:

| Width | Distribution (sizes: pages) | Pages over 8 |
|---|---|---|
| 390 | 4: 2, 5: 2, 6: 92, 7: 125, 8: 85, **9: 4** | `/en/pen`, `/ms/pen`, `/en/bki`, `/ms/bki` (12 13 14 16 18 20 22 26 38) |
| 1440 | 4: 2, 6: 48, 7: 132, 8: 58, **9: 70** | 70: the hubs (`/en/facilities`, `/en/flights`, `/en/help`, ...), all guides, `/en/kul/map`, `/en/kul/transport`, `/en/kul/parking`, `/en/kul/transit`, every outlet page, `/en/corporate/about`, `/en/corporate/business` (typically 12 13 14 16 18 21 22 28 56) |

**axe** (`@axe-core/playwright` 4.14, the tags of `e2e/support/axe.ts`: WCAG 2.0/2.1/2.2 A and AA), the 19 listed
pages of spec 10 (`/en`, `/ms`, `/en/kul`, `/en/pen`, `/en/kul/flights`, `/ms/kul/flights`, `/en/kul/shop-dine`,
`/ms/kul/shop-dine`, `/en/kul/shop-dine/charlotte-tilbury`, `/en/kul/lounges`, `/en/kul/facilities`,
`/en/kul/parking`, `/en/kul/transit`, `/en/help`, `/en/corporate/leadership`, `/en/guides`, `/en/notices`,
`/en/credits`, `/en/about-this-prototype`) at 390 and 1440, light, reduced motion, after scrolling to the end:
**0 violations on all 38 scans**.

**Lighthouse**: round 13's reports in `docs/qa/lighthouse-round13/` are the reference (not re-run here).

**T-T8 reference** (font responses held 3 s, CLS summed to 5.5 s, 2 runs, method in A1): `/en/kul/flights` 0 at
390 and 0.00314 at 1440. The 0.00314 is not the font: it is the board's header row (`span.max-sm:sr-only`,
`div.contents`) settling about 0.5 s after load, with or without the delay.

### Packages

`npm install --save-exact motion@14.14.0` and `npm install --save-dev --save-exact svgo@4.1.0`. `npm ls motion svgo`:
`motion@14.14.0` (with `framer-motion@14.14.0`, `motion-dom@14.14.0`, `motion-utils@14.7.0`) and `svgo@4.1.0`.
`package.json` pins both exactly. `npm audit --omit=dev --audit-level=high`: 0 vulnerabilities (the two
development-only advisories, `cross-spawn` and `minimatch`, were already in the lockfile).

## A1: type foundation (spec 2.2 to 2.5, the 9.2 token list)

### What changed

1. **Inter subset.** `scripts/fonts/subset-inter.py` (new, kept so the cut can be repeated; fontTools 4.68 with
   brotli) cuts `src/fonts/inter-latin-wght-normal.woff2` from `files/inter-latin-wght-normal.woff2` of
   `@fontsource-variable/inter@5.3.1` (fetched with `npm pack` into the scratch folder, not a dependency; source
   SHA-256 `3100e775…4c62`, 48,256 B, 230 code points). Code points: the round-13 Hanken cmap (222, written into
   the script as ranges because the Hanken file is deleted) plus every character of `src/content/**` and
   `src/lib/i18n/**` (whole-line `//` comments and `/* */` blocks skipped, test files skipped): 228 wanted, **219
   kept**; 9 are not in the source font and stay with the fallback (U+00AD, U+0102, U+2215 from the Hanken set;
   U+036F, the end of a regular-expression range in `places/index.ts`; U+0627 U+0641 U+0645 U+0646 U+06CC, a
   photographer's name in Persian script in a photo credit). Axis `wght` 100-900 only. Layout features requested
   `kern, liga, calt, tnum, ccmp, locl, mark, mkmk`; kept `calt, ccmp, kern, locl, mark, mkmk, tnum` (this build
   of Inter has no `liga`). The whole `name` table is kept (`name_IDs='*'`, every language).
   **Final size: 43,036 bytes** (spec: 43,124 ± 2 KB; Hanken was 34,704). The output is byte-for-byte
   reproducible (run twice, same SHA-256 `dedf0c02…fc6c`; the head date is the source's).
2. **Licence in the font (T-T9).** The source has name IDs 0 (copyright) and 14 (`https://openfontlicense.org`)
   but **no ID 13** (licence description): the Google Fonts build drops it. The script writes the OFL's standard
   description into ID 13 ("This Font Software is licensed under the SIL Open Font License, Version 1.1. This
   license is available with a FAQ at: https://openfontlicense.org", the wording of upstream Inter's release), then
   re-opens its output and fails unless IDs 0, 13 and 14 are present and 13 names the SIL Open Font License, the
   axis is 100-900, `tnum` survived and the cmap is exactly the kept set. It records the three strings, the
   source and output hashes and sizes in `src/fonts/inter-coverage.json`. `src/fonts/OFL-Inter.txt` is the
   package's `LICENSE` unchanged (OFL 1.1 with the Inter copyright line).
3. **Coverage test (T-T3, T-T9).** `src/fonts/coverage.test.ts` (7 tests): every printable ASCII character and the
   copy's punctuation are covered; a deliberately uncovered character (`→`) is reported and comments are ignored
   (so the check cannot pass by accident); every character of the content and dictionaries is in the subset or in
   a 6-entry allowlist with a reason each (only characters the source font really lacks may be allowlisted); the
   font file matches the JSON's size and hash, is WOFF2, 41-45 KB, `wght` 100-900, keeps `tnum`; name IDs 0, 13
   and 14 name the Inter authors and the SIL OFL 1.1; `OFL-Inter.txt` is there.
4. **`src/fonts/index.ts`.** Inter: `weight '100 900'`, `style 'normal'`, `display 'optional'`, `preload true`,
   `variable '--font-inter'`, `adjustFontFallback 'Arial'`, `fallback ['Segoe UI', 'Roboto', 'Helvetica Neue',
   'Arial', 'sans-serif']`. Hanken removed (export and file). Fraunces (not preloaded) and Geist Mono (nothing
   points at it any more, so it is never requested) stay exported until A2 and A7 remove their last uses.
5. **`globals.css`.**
   - Family (2.2): `--font-sans: -apple-system, BlinkMacSystemFont, var(--font-inter), 'Segoe UI', Roboto,
     'Helvetica Neue', Arial, sans-serif`; `--font-heading: var(--font-sans)`. Mono token (2.3): `--font-mono:
     var(--font-sans)` with `--font-mono--font-feature-settings: 'tnum' 1, 'lnum' 1`, so the 164 `font-mono` uses
     keep aligned figures until they are removed.
   - Scale (2.4): every `type-*` utility re-set to the table (600 headings, display clamps between 390 and 1440,
     the round-13 `10.5cqi` cap kept on display and title sizes), tracking in one token per step
     (`--tracking-display-2xl` … `--tracking-caption`, plus `--tracking-display`), `type-data-*` in the sans family
     with tabular, lining figures and no capitals, `type-overline` rendering as `type-eyebrow` until A2 replaces
     its call sites, `type-serif-*` unchanged until A2. Body (`@layer base`): 17 px, 1.47, `-0.012em`. The plain
     `text-*` sizes moved onto the scale's steps (`text-base` 17, `text-lg` 19, `text-xs` 12, `text-sm` 14), so a
     stray `text-base` adds no size of its own.
   - **Clamp end points exact.** A first cut used rounded slopes, so `type-lead` computed 19.0005 px at 390 and
     `type-display-xl` 40.0006 px: each counted as a size of its own beside 19 and 40 and put 24 pages over A-14.
     Every slope is now rounded up and every intercept down, so each clamp is exactly its end value at 390 and
     at 1440 (checked: 2xl 43.9991 → 44, 80.0005 → 80; lead 18.9993 → 19, 21.0006 → 21).
   - Links (2.5): `link` (inside running text) is `primary-ink`, 500, a 1 px underline at rest offset 0.2em, 2 px
     on hover; `link-action` is `primary-ink`, 500, no underline at rest, underlined on hover and focus, and a
     trailing chevron (`::after`, a mask of Lucide `chevron-right` at 0.8em, `--icon-chevron-right`) that moves
     2 px right on hover and focus inside `motion-ok`; links that already carry an icon (`:has(svg)`) get no
     chevron; forced colours: `LinkText`, the chevron drawn in it. The gold thread is gone from both.
   - Tokens for Stream B (9.2): listed below.
   - `@source not '../../docs'`: Tailwind no longer generates utilities from class names quoted in the documents.
     I compared the class selectors of the A0 and A1 stylesheets: 46 disappeared, 11 because A1's own edits removed
     them (`font-[650]`, `text-[0.9375rem]`, ...) and 35 that occur in `src/` nowhere outside comments, or only
     inside a variant that is still generated (`after:bg-gold-ink`, `h-[2lh]`, `focus-ring-inset` beside
     `focus-visible:focus-ring-inset`, `animate-live-ring` beside `motion-ok:animate-live-ring`).
6. **Buttons** (`ui/button.tsx`): label weight 500 (was 600); `sm` 14 px with `tracking-body-sm`, `md` and `lg` 17
   px with `tracking-body` (`lg` was 17 px already and is only taller); no capitals.
7. **Action-link call sites.** `text-ink` and `font-semibold` overrode the utility's colour and weight on 68 lines
   in Stream A's files (they come later in the stylesheet), so they are removed there; quiet links that set
   `text-ink-2` on purpose (airport bar, 404 language links, flight search hint) keep it, and the concierge card
   on the dark board keeps `text-board-ink`. Stream B's files are listed under requests.
8. **Honesty label does not shrink (spec 1.2).** The concept banner text (`shell/site-header.tsx`) is set in
   `type-body-sm` (14 px, 500; it was 13 px caption and would have fallen to 12); the strip keeps `min-h-8`.
   Provenance tags already use `type-caption` at 600 (now 12 px, 600).
9. **Sizes off the scale in Stream A's files**, moved onto it: tabs 15 → 14 px; header navigation 15 → 14 px;
   the source note's "English" badge 13 → 12; the home journey modes on phones 13 → 14; the quick actions' phone
   titles 13 → 14 and their desktop hints 13 → 12; the home gateways heading 20 → 21 (its own `type-title-lg`);
   a 10 px design-system swatch letter → 12 (nothing below 12 px). Home `h1`: weight 650 → 600 and the 2xl
   tracking token (its size clamp, tuned in round 13 to keep the first screen, is unchanged until A2/A5).
10. **A-14 fixes.** The compact page header (flight board) sets its lead in the 17 px body size from `lg`, so the
    Malay lead stays one line beside the title (it wrapped at 19 px and pushed the fifth board row to 906 px at
    1440 x 900, `access-round6.spec.ts:159`); the floor-plan panel's headings (`map/**`: 7 headings and the two
    route-time figures) are `type-title-md` (19) instead of `type-title-lg` (21), which takes `/en/kul/map` from 9 sizes to 8
    at 1440 (the floor plan's SVG labels count three sizes of their own: 7.6, 8.7 and 12.5 px).
11. **Design-system copy** (`design-system/copy.ts`, `foundations.tsx`, the `designSystem.intro.type` keys in
    `en.ts` / `ms.ts`, Malay marked draft as the whole file is): the type descriptions and specimen values now
    describe SF/Inter and the new scale instead of Hanken, Fraunces and Geist Mono. The full specimen rewrite is
    A7's.
12. `eslint.config.mjs` ignores `.next-*/**` (the isolated build folders), so `npx eslint` does not lint build
    output.

### Environment note: this machine aliases the Apple font names to a system Inter

`/etc/fonts/conf.d/56-prefer-inter.conf` in this container maps `-apple-system`, `BlinkMacSystemFont`, `system-ui`,
`Segoe UI`, `Helvetica Neue` and `sans-serif` to an installed Inter (`/usr/share/fonts/opentype/inter`). So in this
container Chromium draws every page with the **system** Inter at the first family of the stack: the webfont is
preloaded and downloaded but `document.fonts` reports it `unloaded`, and a font-delay test passes trivially.
A normal Linux, Android or Windows machine has no such alias and uses the webfont. For the measurements below
that depend on the webfont, Chromium ran with `FONTCONFIG_FILE` pointing at a copy of the system configuration
without that one file (`r14/build/a/fc/fonts.conf` in the scratch folder); then `document.fonts` reports
`fontSans` `loaded` and the canvas uses it. **T-T1 as written will fail in this container unless the reviewers do
the same** (I recommend it for the `round14-type` spec: run that test's browser with such a `FONTCONFIG_FILE`).
Layout is the same either way (same Inter design and metrics).

### Measurements (build `.next-r14a1`, port 3661)

| Check | A0 | A1 |
|---|---|---|
| Route table (A-T12) | 160 route lines | identical markers on all 160 |
| CSS, gzip -9 | 41,344 B | **41,322 B** (40,733 + 589); the 40.3 KB end-of-round budget (41,267 B) is met in A7 when the reveal block, `rule-gold`, `draw-in`, `reveal-rule`, `arrive-flip` and the serif and mono tokens go |
| Font files per listed page (webfont path) | Hanken + Geist Mono, 49,120 B (Fraunces too on the outlet page: 116,424 B) | **Inter only, 43,036 B, one preload** on 37 of 38 page views; the outlet page at 1440 adds Fraunces (67,304 B) for Stream B's category monogram until B5/A2 |
| axe, 19 listed pages x 390/1440, light | 0 on 38 | **0 on 38** |
| axe, same, dark theme | not run | **0 on 38** |
| T-T8: font held 3 s, CLS (3 runs, webfont path) | board 1440: 0.00314 | `/en` 0 / 0 at 390 and 1440; `/en/kul/flights` 0.00084 at 390 (one run of three), 0.00208 at 1440. Worst **0.00208 ≤ 0.01**; the shift is the board header settling at about 0.5 s, not the font (it is there without the delay and at A0) |
| T-T8, container default (system Inter) | | worst 0.00231 (same board header shift) |
| `scripts/qa/type-sizes.mjs`, 310 pages, 390 | 4 pages over 8 (`/en/pen`, `/ms/pen`, `/en/bki`, `/ms/bki`) | **0 over 8** (4: 2, 5: 3, 6: 161, 7: 110, 8: 34) |
| `scripts/qa/type-sizes.mjs`, 310 pages, 1440 | 70 pages over 8 | **0 over 8** (4: 2, 5: 16, 6: 120, 7: 118, 8: 54) |
| `scripts/qa/layout-shift.mjs`, 3 runs | worst 0 | **worst 0** |
| the same at `CPU=4` | worst 0.0106 | **worst 0.0011** (`/ms` desktop, 0 / 0.001 / 0.0011) |

The first A1 build (before the clamp and map fixes) had 24 pages over 8 at 390 and 2 at 1440, all from the
19.0005 / 40.0006 px clamp values and the floor-plan page; that is what items 5 and 10 above fixed.

**By eye** (screenshots at 390 x 844 and 1440 x 900 of `/en`, `/en/kul`, `/en/kul/flights`, `/ms/kul/flights`, the
webfont in use; `r14/build/a/shots/a1b-*` in the scratch folder, A0 beside them as `a0-*`): one family throughout,
semibold headings with tighter tracking, the 17 px body visibly calmer than Hanken's 16 px; action links read as
brand-ink text with a small chevron ("Details ›"), links with their own arrow keep only that arrow; the Malay board
header lead now fits one line beside "Penerbangan"; the concept banner reads at 14 px. Still old until their
steps: uppercase tracked eyebrows with gold dashes ("SELAMAT DATANG", "INTERNATIONAL AIRPORT", "EXPLORE": A2), the
banner's gold lozenge (A2), the board's table with airline names now wrapping to two lines in Malay at 1440
(Stream B's B2 replaces the table with 64 px one-line rows).

### Tests run

- `npx tsc --noEmit`: 0 errors. `npx eslint src scripts eslint.config.mjs`: 0 problems. `npx vitest run`: 58 files,
  904 tests, all passed (57 files and 897 tests before; the new `coverage.test.ts` adds 7).
- E2e on the A1 build, both projects, 2 workers: `access-round6.spec.ts`, `ask-round6.spec.ts`, `shell.spec.ts`
  (whole files) and `flight-round5.spec.ts:239` (the type-size tests): **188 passed, 18 skipped (as before), 0
  failed**. The first run, before the fixes in items 5 and 10, failed two: `access-round6.spec.ts:159` "five board
  rows above a 900 px desktop fold (ms)" (906 > 900 px: the Malay lead wrapped at 19 px) and
  `ask-round6.spec.ts:388` at 390 px (the 19.0005 px lead). No test or threshold was changed.
- `scripts/design-tokens.mjs`: all 147 pairs x 8 themes pass (lowest text 4.84:1, UI 3.08:1; no colour changed in
  A1). It also showed that `src/components/design-system/token-data.ts` is stale from earlier rounds
  (`logo-plate` missing, the dark `ivory` old); I did not regenerate it here, A3 does when it adds the alert pairs.

### Tokens and utilities for Stream B (all in `src/app/globals.css`; B never edits it)

| Need (spec) | Token or utility | Value / use |
|---|---|---|
| Wide board row, 64 px (5.2) | `--spacing-row-board` | 4rem: `min-h-row-board` |
| Stacked row, 92 px | `--spacing-row-board-stacked` | 5.75rem: `min-h-row-board-stacked` |
| Narrow variant (200 % zoom) | `--spacing-row-board-narrow` | 7.125rem (114 px, four lines) as a starting value: B measures and asks A to change it |
| Hour divider | `--spacing-board-divider` | 2.25rem: `h-board-divider`; scroll margin `scroll-mt-[calc(var(--spacing-sticky)+var(--spacing-board-divider)+0.5rem)]` |
| `--row-h` (5.9) | `--row-h` on `:root` (stacked by default) and utilities `row-h-wide`, `row-h-stacked`, `row-h-narrow` | on the board container: `row-h-narrow @min-[17.5rem]:row-h-stacked @min-[60rem]:row-h-wide`; groups use `[contain-intrinsic-size:auto_calc(var(--rows)*var(--row-h)+var(--spacing-board-divider))]` |
| Airline plate, stacked (5.3) | `--size-mark-board-w`, `--size-mark-board-h` | 7rem x 1.375rem: `w-(--size-mark-board-w) h-(--size-mark-board-h)` |
| Airline plate, wide | `--size-mark-board-lg-w`, `--size-mark-board-lg-h` | 7.5rem x 2.25rem |
| Plate ground (5.3, 6.2) | `--color-logo-plate` (white in every theme and scope) and the `logo-plate` utility | `logo-plate` = white background plus a `CanvasText` border in forced colours; or `bg-logo-plate` alone |
| One-ink mark (6.2) | `logo-ink` utility | the element gets `style={{ '--logo-mask': \`url(${src})\` }}`; `currentColor` through the mask, `CanvasText` in forced colours, kept in print |
| Tile minimum (6.2) | `--size-tile-min` | 10.5rem: `grid-cols-[repeat(auto-fill,minmax(min(var(--size-tile-min),calc(50%-0.375rem)),1fr))]` |
| Equal boxes (4.2) | `grid-uniform`, `card-uniform`, `slot-1/2/3`, `clamp-1/2/3` | as spec 4.2; put the type utility on the slot element itself; `clamp-N` only on listing names, with `data-clamp="listing"` |
| Action link (2.5) | `link-action` | do not add `text-ink` or `font-semibold` to it (they override its colour and weight); a link with its own `<svg>` gets no chevron |
| Type | `type-title-sm` 17/600, `type-body-sm` 14, `type-caption` 12, `type-data-xl/lg/md/sm/xs` 24/19/14/14/12 tabular, `tracking-body`, `tracking-body-sm`, ... | the plate fallback name is `type-data-xs` size: 12 px 600 (spec 5.3: `text-xs font-semibold`) |
| Motion (CSS side; the JS tokens come with A4) | `--duration-fast` 140ms, `--duration-base` 240ms, `--duration-slow` 420ms, `--duration-reveal` 700ms, `--duration-crossfade` 160ms, `--duration-flash` 1200ms, `--ease-out`, `--ease-settle`, `--motion-rise` 1.5rem, `--motion-rise-row` 0.75rem, `--motion-lift` 0.125rem, `--motion-press` 0.98, `--motion-stagger` 60ms, `--motion-stagger-list` 30ms | e.g. `duration-(--duration-flash)`, `motion-ok:hover:-translate-y-(--motion-lift)`; every duration token is 0 under reduced motion as before |

### Unfinished (none of A1's items)

Every A1 item is done. Left for their own steps, as planned: ornaments, eyebrows, Fraunces call sites and `font-mono` in
A's files (A2); deleting the Fraunces and Geist Mono files, exports and tokens, the design-system specimens (A7).

### Requests to Stream B

1. `link-action` call sites in B's files still add `text-ink` (or `font-semibold`), which overrides the new
   `primary-ink` colour and weight 500: `flights/flight-not-found.tsx:63`, `flight-board-explorer.tsx:442`,
   `disruption-help.tsx:39`, `ops-status.tsx:258`, `flight-search-box.tsx:384, 389`, `journey-timeline.tsx:149`,
   `parked-car-card.tsx:201`, `flight-summary.tsx:84, 86, 93, 246`. Please drop them in B's next edit of each file.
2. Sizes off the new scale in B's files: `flights/flight-search-box.tsx:245` and `flights/flight-status-pill.tsx:57`
   (twice) use `text-[0.8125rem]` (13 px, no longer a step: 12 or 14). A-14 is met today without changing them.
3. The old board table now wraps airline names to two lines in Malay at 1440 (17 px body). B2's one-line rows
   replace it; until then `access-round6.spec.ts:159` passes (fifth row bottom within 900 px).
4. In this container, run any test that needs the Inter webfont (T-T1, a font-delay test) with a fontconfig that
   leaves out `/etc/fonts/conf.d/56-prefer-inter.conf` (see the environment note above).

## A4: motion library (spec 7, 1.2)

### Public API for Stream B (read this; the code need not be)

**Where to import from.** Never `motion/*` or `framer-motion` (ESLint rejects it outside `src/lib/motion/**`).

| Importer | Path | Why |
|---|---|---|
| Server Components, and Client Components that render `Reveal` | `@/lib/motion` | everything |
| Client Components that do not render `Reveal` (the board, the directory's interactive parts) | `@/lib/motion/client` | same exports minus `Reveal`. Measured: a Client Component importing `@/lib/motion` ships `Reveal` and its engine (+6.6 KB gzip on the floor plan in build 3) whether it renders one or not |

**`<Reveal>`** (site-wide scroll reveal; Server Component children stay server-rendered):

```tsx
<Reveal as="ul" stagger className="grid ...">{cards}</Reveal>            // children in turn, 60 ms apart, 6th+ together
<Reveal as="section" aria-labelledby="x">{...}</Reveal>                  // the block as one
<Reveal as="ul" stagger photo>{... <Image {...revealPhoto} /> ...}</Reveal> // photographs fade up from midnight, 1.06 -> 1, 1.1 s
<Reveal as="ul" stagger rise={16}>{noticeRows}</Reveal>                  // notices rise 16 px
```

- Props: `as` (`div` default; `section article aside header footer nav figure ul ol dl li p`), `stagger`, `photo`, `rise`
  (px, default 24), `ref`, and any HTML attribute (`id`, `className`, `aria-*`).
- Server HTML: `data-reveal=""`, nothing else. After the first IntersectionObserver report: `"done"` (any part in
  view or above, reduced motion, no IO/WAAPI, or already done when an `<Activity>` route is shown again) or
  `"hidden"` (wholly below the window: targets get inline `opacity:0; transform:translateY(24px); transition:none`,
  transform only where a target is or holds `.on-media`). Plays at 12 % of it in view, or once it has come 12 % of
  the window's height into view (tall blocks), 700 ms `EASE_OUT`; then `"done"` and the inline styles are put back
  exactly as they were (no `style=""` left). Shown at once on `focusin`, `beforeprint`, print media (CSS), reduced
  motion switching on, a throwing or rejecting `animate()`, a safety timer, a block scrolled past in one jump, and
  on unmount or `<Activity>` hide.
- Do not nest Reveals; never on the `h1`, the hero or the LCP element.

**`<RouteMotion features="animation" | "layout">`** wraps the board (`animation`, `domAnimation`) or the directory
(`layout`, `domMax`). `LazyMotion strict` + `MotionConfig` (reduced motion: `reducedMotion="always"` and
`transition={{ duration: 0 }}`). The features chunk is requested after hydration, once the browser is idle (2 s at
most, 200 ms without `requestIdleCallback`); until it arrives, and for good if it fails, `m` elements are plain and
static.

**`useMotionReady()`**: true inside `RouteMotion` once the features work and motion is allowed. The trap it exists
for: an `m` element mounted with `initial={{ opacity: 0 }}` before the features arrive (or after the chunk failed)
stays at opacity 0, because nothing animates it. So:

```tsx
const ready = useMotionReady();
<m.li initial={ready ? { opacity: 0, y: RISE_ROW } : false} animate={{ opacity: 1, y: 0 }} />  // appended rows
<m.li initial={false} animate={{ opacity: 1 }} />                                              // server-rendered rows
```

(`initial={false}` server-renders the `animate` values, e.g. `style="opacity:1"`: visible, never hidden.)

**`m`, `AnimatePresence`, `LayoutGroup`**: inside `RouteMotion` only. `m` offers `a article button div figure h2 h3
img li ol p section span time ul` (A adds more on request: one line in `src/lib/motion/components.ts` and in
`M_ELEMENTS` in `eslint.config.mjs`). `motion.*` does not exist here (strict `LazyMotion` would throw).

**Reduced motion**: `useSiteReducedMotion()` (hook; `true` on the server and during hydration, then the OS
setting OR the site's "Reduce motion", `ma:preferences:v1`, live), `prefersReducedMotion()` (read once, for
handlers and effects: use it for every `scrollIntoView` / `scrollTo` `behavior`), `subscribeReducedMotion(fn)`.

**Tokens** (seconds and px; they mirror the CSS tokens): `EASE_OUT [0.22,1,0.36,1]`, `EASE_SETTLE [0.16,1,0.3,1]`,
`DUR = { fast 0.14, base 0.24, slow 0.42, reveal 0.7, photo 1.1, crossfade 0.16, flash 1.2 }`, `RISE 24`,
`RISE_ROW 12`, `PHOTO_ZOOM 1.06`, `STAGGER 0.06`, `STAGGER_CAP 6`, `LIST_STAGGER 0.03`,
`SPRING_LAYOUT { type: 'spring', stiffness: 380, damping: 38 }`, `REVEAL_AT 0.12`, `revealPhoto` (spread it).

### Files

- New `src/lib/motion/`: `index.ts` (gateway), `client.ts` (gateway for Client Components), `tokens.ts`,
  `use-site-reduced-motion.ts` (the store), `reveal.tsx` (component), `reveal-engine.ts` (decisions, shared
  observers and listeners), `route-motion.tsx`, `components.ts` (`m`, `AnimatePresence`, `LayoutGroup`),
  `features-animation.ts` (`domAnimation`), `features-layout.ts` (`domMax`); tests `use-site-reduced-motion.test.tsx`
  (9), `reveal.test.tsx` (28), `reveal-motion.test.tsx` (1, Motion's real `useAnimate` against a WAAPI stand-in),
  `route-motion.test.tsx` (4), `gateway-lint.test.ts` (3, M-T1 fixtures).
- `src/lib/testing/dom.ts` (new): fake `matchMedia` and a hand-driven `IntersectionObserver` for jsdom tests.
- `src/components/map/use-reduced-motion.ts`: now a re-export of the store (spec 7.2 item 3), from its own module.
- `eslint.config.mjs`: the gateway rules (below). `vitest.config.ts`: includes `*.test.tsx`; DOM tests opt in with
  `// @vitest-environment jsdom`. `package.json`: `jsdom@31.0.1` (dev, exact; Node 22.23 meets its engines;
  `npm audit --omit=dev`: 0 vulnerabilities).
- `src/app/globals.css`: print rule (spec 7.2): `[data-reveal]` and, while hidden or playing, its children and
  `[data-reveal-photo]` print at `opacity: 1; transform: none !important`.
- `src/components/design-system/foundations.tsx`, `copy.ts`: a kept specimen, "Scroll reveal" (`#ds-reveal`, three
  cards, English and Malay; the Malay is marked draft) at the end of the Layout section, far below the fold.
- `e2e/round14-motion.spec.ts` (new, A's): 9 tests on the specimen, both projects.
- Not changed: `next.config.ts` and the CSP. Motion writes inline styles through the CSSOM and uses WAAPI, which
  `style-src` does not govern; the console showed no CSP message, error or warning on load and reveal.

### Decisions and deviations (with the numbers that forced them)

1. **`m` is assembled from named `motion/react-m` imports, not taken from `motion/react` (deviation from 7.1,
   "Revised: `m` comes from `motion/react`").** `motion/react` defines `const m = fm.m; const motion = fm.motion`
   over `import * as fm from 'framer-motion'`, and Turbopack keeps both (no module fragments): a temporary probe
   route that used `m` from there grew **+59.1 KB** gzip (the whole `motion` component, drag and layout included,
   in first load). With named element imports the same probe grew **+19.7 KB**. The spec's other worry (the
   16.6 KB `motion/react-m` *namespace*) does not apply to named imports; ESLint allows only the listed names
   (`allowImportNames`) and rejects `m`/`motion` from `motion/react`, every namespace import, `create`, and any
   other `motion/*` subpath. `experimental.turbopackModuleFragments` (the Turbopack fix for this) panics the
   build here ("ModuleId not found ... components.ts <internal part 0>"), so it is not an option.
2. **A second gateway, `@/lib/motion/client`.** Turbopack does not drop the barrel's `Reveal` re-export for Client
   Components (it does for `RouteMotion` once its module scope has no calls): the floor plan grew +6.6 KB through
   the barrel (build 3), +0.25 KB through the store's own module (build 4). Server Components are unaffected
   (their client references are per component: the design-system page did not get `RouteMotion`).
3. **Two shared observers.** `sight` (thresholds 0 and 0.12) makes the first-report decision and plays at 12 % of
   the block; `line` (root margin -12 % at the bottom) plays a hidden block once it has come 12 % of the window into
   view. Without it a 2,000 px grid on a phone would show a 240 px blank band before playing.
4. **Engine choices**: `transition: none` while hidden (a card's hover transition must not animate the hiding or the
   hand-over); the targets' own inline values are saved and restored, and an added `style` attribute removed; a block
   reported above the window (a jump past it) is shown without animation; a safety timer (longest delay + duration
   + 0.5 s) ends any reveal whose promise never settles; an unmount or `<Activity>` hide while hidden shows it for
   good (`"done"`), while a still-pending block (React Strict Mode's double effects) is simply let go and decides again.
   Closures instead of a class: 4.1 KB raw for the engine (`esbuild`), 1.9 KB gzip.
5. **RouteMotion loader**: one promise per feature set for the visit; a failed fetch leaves the route static (a
   never-settling promise, no unhandled rejection) and is retried on the next mount. "Ready" turns true a task after
   `LazyMotion` has installed the features. The chunk is still fetched under reduced motion (a later switch-off then
   animates without a wait); skipping it would save those visitors 21 to 37 KB.
6. The design-system specimen is kept as the live demonstration and as the e2e target for the foundation; the
   site-wide uses (24 `reveal-group`, 9 `reveal-photo`) are A5's.

### Measurements

All builds `NEXT_DIST_DIR=.next-r14a4*` of this working copy; first-load JS by `scripts/qa/first-load-js.mjs`
(gzip -9). Baseline = the A1 commit `8d18918` built here (`.next-r14a4base`; identical to the code map's
round-13 numbers: shared 128.7, home 199.6, board 204.6, shop-dine 202.0, design-system 219.1 KB).

**Final A4 build (what is committed):**

| Route | Baseline | A4 | Change |
|---|---|---|---|
| `/[lang]/design-system` (the Reveal specimen) | 219.1 KB | 224.5 KB | **+5,482 B** (budget +6 KB) |
| `/[lang]/[airport]/map` (store re-export) | 209.8 KB | 210.0 KB | +256 B |
| `/[lang]/[airport]/transport` (store re-export) | 193.2 KB | 193.5 KB | +250 B |
| every other route (45), shared 128.7 | | | unchanged (within 20 B) |
| page routes over 170 KB / over 250 KB | 27 / 0 | 27 / 0 | no new crossing (D-13 crossings come with A5) |
| first-load CSS | 41,322 B | 41,364 B | +42 B (the print rule) |
| route table (A-T12) | 69 lines | identical markers | |

- **What Reveal costs a route.** Turbopack module diff for the design-system route: **5,511 B** gzip of new modules
  (motion-dom's WAAPI path about 3.4 KB, our engine, component and store about 2.1 KB; `esbuild` puts the same at
  5,292 B). The route number moves with Turbopack's chunk layout: near-identical Reveal code measured +7,115,
  +7,010 and +6,859 B in builds 1 to 3 (while the floor plan still pulled it through the barrel), +5,482 B in
  build 4, +6,942 B with the floor plan on `@/lib/motion/client`, and +5,482 B in the final build. So the +6 KB budget
  ("Reveal + mini + AlertTimeState") leaves about 0.5 KB for `AlertTimeState` on a good layout and nothing on a bad one.
- **RouteMotion (temporary probe, reverted, never committed):** `RouteMotion` + `m` + `AnimatePresence` +
  `LayoutGroup` on `/terms` (`animation`) and `/privacy` (`layout`):

  | Probe variant | `/terms` | `/privacy` | `/design-system` (Reveal only) |
  |---|---|---|---|
  | `m` from `motion/react` | +59,136 B | +59,450 B | +16,005 B |
  | named `motion/react-m`, through `@/lib/motion` | +22,428 B | +22,362 B | +16,004 B |
  | named `motion/react-m`, deep imports (as `@/lib/motion/client` will be) | **+19,697 B** | **+19,812 B** | **+15,157 B** |

  The shell is about twice the spec's estimate under Turbopack (`esbuild`: 9.6 KB). And as soon as two routes use
  it, Turbopack's chunk batching put 10.4 KB of motion-dom modules that only the shell needs (frame loop, motion
  values, value types, colour parsing, `MotionConfigContext`) into chunks the Reveal-only route also loads (module
  diff of `/design-system`, probe 3): +15.2 KB instead of +5.5 KB. **Risk for A5/A7 and B4/B6**: once the board and
  the directory use `RouteMotion`, every Reveal page may carry part of the shell. Re-measure after B4.
- **Async features (probe):** `domAnimation` 20.6 KB + a 0.4 KB loader; `domMax` 20.6 + 15.9 + 0.4 KB (gzip),
  both ≤ 52 KB; the rest is already in first load. Network (1440 x 900): `/en/terms` requested the chunk at 302 ms
  (DOMContentLoaded 191 ms, load 235 ms); `/en/privacy` at 370 ms (181 / 232); `/en/design-system` none. With the
  chunk aborted: `useMotionReady()` false, an added row appears at opacity 1 with no animation (M-T12 at library
  level). With reduced motion: ready false, an added row appears at once, no animation.
- **By eye** (`r14/build/a/a4/shots/a4-{1440,390}-{mid,done}.png`): 180 ms after scrolling to it, the first card is
  nearly in place, the second half-way, the third still low and faint: a calm 60 ms cascade; finished, the three
  cards sit flush with no trace. Nothing else on the page moves.

### Proof on the page (Playwright, `e2e/round14-motion.spec.ts`, build `.next-r14a4`, port 3662)

**18 passed** (9 tests x desktop 1440 x 900 and phone 390 x 844):
server HTML has `data-reveal=""` and no style, opacity or translate in the specimen (M-T3); after hydration the
specimen is `hidden` (cards opacity 0, `matrix(1,0,0,1,0,24)`); scrolled to, Reveal-started WAAPI animations on
opacity and transform run and it is `done` within 1.2 s with no inline style, states exactly
`hidden → playing → done`, no replay after scrolling away and back (M-T6); a window one pixel shorter than the
specimen's top hides it (control), one pixel taller (its top row of pixels in view) never does, nor does opening
the page at `#ds-reveal` (M-T2 rule 1; the boundary probed at 13,658 / 13,659 px at 1440 and 23,396 / 23,397 px
at 390); no element with text in the first viewport is below opacity 1 after load + 100 ms; reduced motion, the
system setting and the site setting (`ma:preferences:v1`) separately: `done` at once, no animation after scrolling
to it (M-T5); focus inside the hidden block shows it before the next frame (M-T8); print emulation (no
`beforeprint`) shows the hidden cards through the CSS rule and `beforeprint` ends in `done` (M-T7); axe (WCAG 2.2 A
and AA tags) on the specimen once played and under reduced motion: 0 violations. Console: no error or warning on
load, reveal and the Malay page.

### Tests run

- `npx tsc --noEmit` 0 errors; `npx eslint` 0 problems; `npx vitest run` **63 files, 949 tests passed** (A1: 58 and 904;
  +5 files, +45 tests).
- E2e on the final build, 2 workers, both projects: `round14-motion.spec.ts` 18 passed; `map.spec.ts`,
  `transport.spec.ts`, `polish-round10.spec.ts` (map markers under reduced motion), `floor-plan-round11.spec.ts`
  (the store's two users): 96 passed, 7 skipped (as written), **1 failed: `map.spec.ts:69` desktop** "at least 480 px
  of drawing on the first screen": 475.8 px. It fails identically (475.84375) on the A1 build (`.next-r14a4base`,
  port 3664), so it is not A4's: A1's 17 px body type made the map header 4.2 px taller, and A1's run did not include
  `map.spec.ts`. Left unchanged for A2 (which rewrites that header's eyebrow) and A6; no threshold touched.

### Unfinished

Nothing of A4. Carried: the `map.spec.ts:69` regression from A1 (above), for A2/A6.

### Requests to Stream B

1. Import from `@/lib/motion/client` in Client Components that do not render `Reveal`; `@/lib/motion` elsewhere.
2. Entry animations only through `useMotionReady()`; `initial={false}` on every server-rendered `m` element.
3. Budget: the `RouteMotion` shell measured +19.7 KB on a route (above), against "about 6 + 4 KB" in 7.3, so the
   board's and shop-dine's +16 KB is at risk before any row or tile code. Please measure in B4 and B6 and write
   the numbers in `round14-b.md`. If it does not fit, the cheaper route for the board's choreography (appended rows,
   filter crossfade, value fade) is `useAnimate` of `motion/react-mini`, which `Reveal` already ships on every page
   (A can add a `useEntry` helper to the library on request); the directory's glide needs `domMax` or a WAAPI FLIP
   like the transport planner's. That is a decision for the owner, not taken here.
4. Need an `m` element that is not in the list? Ask A (one line in two files).

## A2: ornaments, eyebrows, Fraunces and font-mono (spec 2.5, 2.6, 2.7)

Build `.next-r14a2` of this working copy (three builds; every number below is from the last, which has every change),
served by `next start -p 3663`. Carried in from A4 and finished here: `map.spec.ts:69` (475.8 px of the floor plan on the first screen at 1440
x 900, the test asks for 480), item 9 below.

### What changed

1. **Every ornament in spec 2.6, the revised rows included** (file: what went, what replaced it):
   - Short gold dashes before eyebrows, all 15 rows of the table: `airport-header`, `section-heading` (`reveal-rule`),
     `page-header`, `panels`, `airport-switcher-dialog`, `service-frame`, `home-sections` (`draw-in`), `guides/page-hero`
     (`draw-in`), `section-hub` (three), `coming-soon-page` (two), `brand-statement`, `design-system/parts`, the
     design-system page. Nothing replaces them: the eyebrow sits 8 px (`mb-2` / `mt-2` on the heading) above its heading.
   - Gold `after:` underlines under key figures (`corporate/fact-list`, `about-this-prototype`): gone; the figure is
     `type-display-sm` (the second about-page card already was), so the two cards now match.
   - Gold lozenges: the concept banner ends with a Lucide `chevron-right` (xs, `aria-hidden`, nudges 2 px on hover where
     motion is allowed) after its unchanged words; the footer statement's lozenge is gone.
   - Left-edge gold bars: the corporate phone menu's current item is the system's selected pill (`fill`, `ink`, 600,
     `aria-current`); the guide's "On this page" list has no rail and no hover bar, only `ink-2` to `ink` on hover.
   - `rule-gold` hairlines (footer, home network band, hub map band, coming-soon plan, guide hero band, the 404,
     `ui/separator`): the footer has a white 12 % hairline (a border, so forced colours draw it), the guide hero band a
     neutral `line` hairline (visible in the dark theme only, where band and page are close), the rest space.
     `Separator` loses its `gold` variant (no caller used it).
   - Current-item underlines (revised row): the header navigation's is `after:bg-ink` with `forced-color-adjust: none`
     and CanvasText in forced colours. The corporate tabs' is `after:bg-on-inverse`: **deviation from the row's
     `after:bg-ink`**, because the corporate row sits on the inverse (midnight) band, where `ink` is navy on navy (about
     1.1:1); `on-inverse` is the band's own ink, the same idea. CanvasText in forced colours there too.
   - Gold hairlines not drawn with `rule-gold` (revised row): `corporate-nav` (`h-px bg-gold/60` to `bg-line`) and the
     ivory section's `border-gold/35` (to `border-line`).
   - Gold dot bullets on the offline page (revised row): a plain `list-disc`, markers in `ink-3`.
   - Footer links' gold hover underline (revised row): `hover:decoration-current`. Also `decoration-gold` in
     `language-switch` (plain variant), `airport-bar` (name hover) and `corporate/section-index` (card hover), which the
     T-9 guard names and the table did not list.
   - Not in the table, same family, removed: the airport header backdrop's "fine gold horizon" (two gradient hairlines,
     photo and midnight variants) and the board demo banner's inset gold top line (`common/demo-data-banner`).
   - Kept on purpose (last row): the guide hero's gold ring art, gold-soft badges and chips, the gold button, airport code
     pills, count badges; also gold data on midnight (home and explore counts, the home board's times, the network map's
     markers), which mark things, not labels.
2. **No gold labels; eyebrows (2.5).** Every eyebrow listed in 2.5 and every other `type-eyebrow` with gold text in A's
   files (`journey-modes`, `arrival-checklist`, `map/place-details`, `corporate/network` twice, the hub and coming-soon
   bands) is `ink-2`; inside `.on-media` scopes `ink-2` resolves to the light secondary ink (#e3e7f2, and the
   high-contrast value there), which I used instead of `on-midnight-dim` (#d6dbe9) so high contrast keeps working. The
   footer's column titles are `ink` (white on midnight): they head lists of `ink-2` links and need the step up.
   The capitalised, tracked kickers (`type-caption … tracking-[0.12–0.16em] uppercase`) on the airport hero, the home
   hero, the hub and coming-soon heroes and their photo cards are `type-eyebrow`, sentence case. The arrival checklist's
   heading lost the icon before it ("no rule, dash or icon before them"). One eyebrow removed outright: the airport
   page's "Explore" over "Explore KLIA" said the heading twice. The rest stay: each names a group the heading does not.
   Other gold labels made plain: the 404 code (`ink-2`, both 404 pages), the coming-soon plan's "01–04" (`ink-2`, and no
   `font-mono`), the terms page's section numbers (`ink-2`), the milestone years (`ink`), the home headline's gold second
   half (headings are never gold: the line is one colour now).
3. **Action links (2.5).** `link-action` itself changed in A1. Here: the fast-track "Book" link on the airport page lost
   its `text-gold-bright` override (it now matches "Details" beside it), and the photo cards' "Open →" cues on the hubs
   and coming-soon pages are `primary-ink`, weight 500, instead of gold 600.
4. **Fraunces (2.7).** The 404's Malay line is `type-display-sm` (no `font-display`, no italic: Inter is shipped upright
   only, so the italic was synthesised); the brand quotes are `type-display-md`, 600, 8 px under their label (the
   `!important` size override that kept the serif at the section size is gone: it is the section size now); the
   design-system page shows a sans pull-quote specimen instead of the serif one ("Pull quote" / "Petikan utama", note in
   both languages, Malay marked draft as the rest of that file) and the scale list has no serif row. Left for B:
   `commerce/category-art.tsx:72` (spec: B's typographic tile). The Fraunces file, export and `type-serif-*` utilities
   stay until A7 because of that call site.
5. **`font-mono` in A's files (2.7):** `airport/network-map` (three, SVG labels and the tooltip code), `ui/input` (`mono`
   prop now only `tabular-nums`), `home/departing-now`, `coming-soon/section-hub` (two), `coming-soon-page`; the airport
   chip's inline CSS in `shell/route-airport-chip` reads `var(--font-sans)` with tabular figures instead of
   `var(--font-mono)`, so A7 can delete the token. Visually nothing moves: `--font-mono` already pointed at the sans
   stack (A1).
6. **`type-overline`** call sites (design-system ×3, guide hero, reading TOC, concierge chat, help topic) are
   `type-eyebrow`; the utility is deleted.
7. **globals.css:** deleted `rule-gold`, `type-overline`, the `reveal-rule` keyframes, the `draw-in` and `reveal-rule`
   animation rules, and their entries in the print list and the paused-trigger selector. First-load CSS 41,364 → **41,111
   B** gzip (−253 B), under the 40.3 KB end-of-round budget (41,267 B) already.
8. **`src/design-guards.test.ts` (T-9, new).** Parses every `src/**/*.{ts,tsx}` with the TypeScript compiler, takes each
   string and template literal (comments never count), splits it into class tokens and each token into variants and
   utility, and applies the 2.7 rules: `font-mono`, `font-serif`, `font-display`, `type-serif-*`, `type-overline`,
   `rule-gold`, `reveal-rule`, `draw-in`, `after:bg-gold*`, `decoration-gold*`, and in one string `rotate-45` + gold
   background, `h-px` + gold background (covers `h-px w-[5-8]` and `h-px bg-gold`, gold arbitrary gradients too),
   `type-eyebrow` + `text-gold*`, `border-t|b|y` + `border-gold*`, `border-l|s-*` + a gold border. Every hit is reported
   as `file:line rule (tokens)`.
   - **Skipped by flag until A7**: `ENFORCED = false` at the top of the file (A7 sets it to `true`); the scan runs on
     demand with `DESIGN_GUARDS`: `stream-a` (src minus spec 9.1's Stream B paths, `flights/my-journey.tsx` kept), `all`,
     or a list of path prefixes (`!` excludes, the last match wins). The five rule tests always run (each round-13
     ornament as written is caught; the kept gold things, the replacements, a CSS custom property, `route-draw` and a
     comment are not; template literals and line numbers; variant parsing; the stream filter keeps and drops the right
     files).
   - `DESIGN_GUARDS=stream-a npx vitest run src/design-guards.test.ts`: **0 hits** in Stream A's 512 files.
   - Control, the same test against this branch's HEAD before A2 (`git archive HEAD`, scratch folder): **80 hits in 39 of
     A's files** (19 gold dashes or hairlines, 15 gold eyebrows, 8 `font-mono`, 7 `type-overline`, 7 `rule-gold`, 5
     `decoration-gold`, 4 `reveal-rule`, 4 `after:bg-gold`, 3 `type-serif`, 2 `rotate-45` lozenges, 2 `draw-in`, 1
     `font-serif`, 1 `font-display`, 1 gold section border, 1 gold left bar).
   - `DESIGN_GUARDS=all`: 14 hits, all in Stream B's files (listed under requests).
9. **`map.spec.ts:69` (carried from A4).** At 1440 x 900 KLIA's terminal switch broke "5 levels · 135 places" before
   "places", which made the switch, and so the page's title row, 63 px tall. The switch's hint keeps to one line from
   `lg` (`map-explorer.tsx`); the title row is 52 px and the plan starts at 413 px: **487 px** of plan on the first screen
   (was 475.8; the test asks for 480). The visible "135 / places" break is gone too.
10. **`e2e/round14-type.spec.ts` (new, A's).** T-T7 on the rendered pages: no element of at most 40 x 2 px with a gold
    background, no rotated gold square (the `rotate` property and `transform`), no gold left bar (left border gold, right
    not), no eyebrow or footer column title with a gold computed colour, no gold `::after` on a current navigation item;
    "gold" is any of the element's own resolved gold tokens (light, dark, media), colours normalised on a canvas so
    `oklab()` mixes (`bg-gold/60`) count. Pages: the 12 of spec 10's listed pages that A owns (A7 adds B's board,
    directory, lounges, outlet and credits pages). A control injects the four round-13 ornaments and expects exactly the
    four rules. Also: the header and corporate current items keep a 2 px mark in their own ink, CanvasText in forced
    colours (S-T9's header half); the concept banner's text equals the dictionary strings exactly in both languages,
    then the `aria-hidden` chevron, at 14 px.

### Measurements

| Check | A4 | A2 |
|---|---|---|
| Route table (A-T12) | 184 route lines | identical markers (both A2 builds) |
| First-load CSS, gzip -9 | 41,364 B | **41,111 B** (40,522 + 589) |
| First-load JS per route | | −23 to +29 B per route (class-string changes in client components). **One E-03 crossing** (D-13 asks for each to be listed): `/[lang]/corporate/leadership` 174,056 → 174,085 B against the 174,080 B (170 KB) budget, 5 B over; 28 of 50 page routes over 170 KB (27 before), none over 250 KB |
| `map.spec.ts:69`, plan on the first screen at 1440 x 900 | 475.8 px (fail) | **487 px** (pass) |
| Design guard, Stream A's files | (control on HEAD: 80 hits) | **0 hits** |
| `scripts/qa/type-sizes.mjs` (A-14), 310 pages, 390 | 0 over 8 (A1) | **0 over 8** (4: 2, 5: 3, 6: 159, 7: 116, 8: 30) |
| the same at 1440 | 0 over 8 (A1) | **0 over 8** (4: 2, 5: 16, 6: 125, 7: 112, 8: 54); `/ms/lgk/flights` timed out once while both streams loaded the machine and measured 6 sizes on its own |

Against A1's type-size run, `/en/corporate/network` and `/ms/corporate/network` gained one size (24 px: the key-figure cards are
`type-display-sm` now): 6 to 7 at 390 and 7 to 8 at 1440, at the limit and not over it. Twelve lost one: the corporate
hub and about page in both languages at 390 (the serif quote's own 26 px clamp size is gone: the quote is the section's
28 px now), and eight airport overview pages at 1440 (a 13 px size; not traced, as A4's changes also sit between the two
runs).

**By eye** (`r14/build/a/a2/shots/` in the scratch folder: `a2-{390,1440}-*` for `/en`, `/en/kul`,
`/en/corporate/leadership`, `/en/about-this-prototype`, `/en/guides`, the `/en/parking` hub and `/en/corporate`; `d-*`
for the footer light and dark, the corporate phone menu light and dark, the `/en/lgk/parking` coming-soon page, a guide's
reading layout and dark hero, the 404, the offline page, the brand quotes and the design-system hero; `a2map-*` for the
floor plan): every heading stands on its own, its eyebrow (where there is one) a quiet grey line 8 px above it, and no
gap is left where a dash was (the eyebrows no longer carry `flex gap` for one). The concept banner reads "Concept
prototype, not an official Malaysia Airports website ›". The header's current section has a short ink rule; the
corporate row's a white one; the corporate phone menu's current item is a light pill (navy in the dark theme). The footer
reads as Apple's does: white column titles over grey links, no gold rule (a faint white line shows where the footer
meets a dark page). The brand quotes are large semibold sans in quotation marks, calmer than the light serif. The hub's
and coming-soon page's photo cards read "International airport KUL", sentence case, with a light-periwinkle "Open →".
Still gold, as intended: the gold buttons, the airport code pills, the "Coming soon" badge, counts on dark cards. Still
to come in other steps: the leadership grid's unequal card heights and the "Read / biography" wrap at six columns (A6).

### Tests run

- `npx tsc --noEmit`: 0 errors. `npx eslint`: 0 problems. `npx vitest run`: **64 files, 954 passed, 1 skipped** (A4: 63
  files, 949 passed; the new guard file adds 5 rule tests and the skipped scan).
- `DESIGN_GUARDS=stream-a npx vitest run src/design-guards.test.ts`: 6 passed, 0 hits (512 files). `DESIGN_GUARDS=all`: 14
  hits, all Stream B's. Control on HEAD before A2: 80 hits in A's files (item 8).
- `e2e/round14-type.spec.ts` (new): 31 passed, 1 skipped (the navigation-mark test is desktop only), both projects.
- E2e on the final A2 build, 2 workers, both projects, every spec whose pages A2 touched (`shell`, `corporate`, `guides`,
  `platform`, `pages-round11`, `smoke`, `map`, `map-round11`, `floor-plan-round11`, `polish-round10`, `polish2-round10`,
  `polish-round5`, `screens-round13`, `access-round6`, `ask-round6`, `layout-round4`, `services-redesign2`,
  `verify-round6`, `verify-round7`, `trust`, `logo-round11`, `round14-type`, `round14-motion`, `motion-round11`,
  `concierge`, `transport`, `handoffs`, and `flight-round5.spec.ts:239`): **884 tests: 798 passed, 18 failed, 68
  skipped** (30.7 min). Of the 18:
  - `access-round6.spec.ts:54` (en, desktop: "Try again" detached during the click while both streams loaded the
    machine) passed 12 of 12 on a rerun (`--repeat-each 3`, both projects): flaky, not A2's.
  - **17 fail identically on the A4 baseline** (this branch's HEAD `319b95c` built from `git archive` in the scratch
    folder, `.next-r14a2base`, port 3664; same spec files, same received values). They were already failing before A2
    and A2 neither causes nor fixes them; A1 and A4 did not run these files. See "Pre-existing failures" below.
- `map.spec.ts:69` (carried from A4): passes on both projects (487 px of plan at 1440 x 900).

### Pre-existing failures (found in A2, identical on the A4 baseline; not fixed here)

All in Stream A's files except where noted; most likely from A1's scale (17 px body, 14 px tabs, larger leads), since
A1's and A4's own runs did not include these files. Each needs a layout decision of its own, so they are listed for the
next Stream A step that touches the area (A6 proportion, or A7):

| Test | Received (A2 = A4 baseline) | Limit |
|---|---|---|
| `polish2-round10.spec.ts:16`, the Malay section bar on `/ms/bbn/shop-dine`, `/ms/kch/parking`, `/ms/mzv/transport` at 1280, 1440 and 1920 (9 tests, desktop) | scroll width 1245, 1248, 1249 px | client width 1240 px |
| `layout-round4.spec.ts:59`, the floor plan's top on a phone (`/en/kul/map`, both projects) | y 312.8 / 313.8 px | 300 px |
| `layout-round4.spec.ts:108`, Malay at 360 px and 125 % text on `/ms/kul` (both projects) | "malaysiaairports" (the contacts' e-mail domain) breaks mid-word twice | no word broken |
| `screens-round13.spec.ts:155`, Malay bottom-bar labels at 112 and 125 % text (both projects) | a label wider than its item | inside its item |
| `screens-round13.spec.ts:64`, Malay phone board: four rows above the bottom bar at 390 x 844 (both projects; the board is Stream B's, the test file A's) | fourth row bottom 816.5 px | the bar's top + 1, 786 px |

### Unfinished

Nothing of A2. The 17 pre-existing failures above are not A2's work and are left for the next Stream A step in each
area (the phone board's four-row rule is F-T13, Stream B's B2/B3). Deliberately left for A7 (spec 9.3): deleting
`--font-mono`, `--font-serif` / `--font-display`, the `type-serif-*` utilities and the Fraunces file and export (B's
monogram still uses them), turning `ENFORCED` on in `design-guards.test.ts`, and adding B's listed pages to
`round14-type.spec.ts`.

### Requests to Stream B

1. Gold eyebrows (spec 2.5; T-9 hits): `commerce/directory-notes.tsx:33, 104`, `commerce/rest-explainer.tsx:30`,
   `flights/flight-summary.tsx:145, 223`, `flights/journey-empty.tsx:78`, `flights/saved-flight-card.tsx:194, 201`. Use
   `text-ink-2` (inside an `.on-media` scope it resolves to the light secondary ink).
2. `font-mono` (T-9 hits): `flights/flight-row.tsx:242`, `flights/flight-status-hero.tsx:101, 193`,
   `flights/flight-status-pill.tsx:56`. The figures are tabular already (`tabular-nums` or `type-data-*`); drop the class.
3. Serif monogram (T-9 hits): `commerce/category-art.tsx:72` (`type-serif-xl` / `-lg`), the typographic tile of 6.3.
4. Gold not caught by the guard's patterns, same family as 2.6: the inset gold top line on
   `flights/saved-flight-card.tsx:44` (`shadow-[inset_0_1px_0_0_var(--color-gold…)]`), and the airline label above the
   flight page's heading in `app/[lang]/[airport]/flights/[flightId]/page.tsx:138` (`text-gold-bright`, a label). Please
   also look at `commerce/lounge-card.tsx:45` (the landside heading in `text-gold-ink`): if gold there means "landside",
   it is a state and may stay; if it is decoration, `ink`.
5. `flightPages.look.exploreKicker` ("Explore" / "Terokai", `features/flights.ts:406, 799`) has no user any more: the
   airport page's eyebrow repeated its heading and is gone. Delete it in your next edit of that file.
6. `screens-round13.spec.ts:64` (Malay phone board, fourth row bottom 816.5 px against 786) already fails on A4's build;
   B2's 92 px stacked rows and F-T13 decide it. If B's replacement test supersedes it, list it in `round14-b.md` as
   spec 9.1 asks, and A removes or rewrites it in A7.
7. To see what is left at any time: `DESIGN_GUARDS=all npx vitest run src/design-guards.test.ts` (14 hits today, all
   yours).

## A3: critical alert strip (spec 3, 8.3's footer line, the A-T token pairs)

Builds `.next-r14a3` of this working copy (four builds; the numbers are from the last, which has every change), served by
`next start -p 3664`; one more build with `MA_DEMO_ALERT=off` (`.next-r14a3off`, port 3665) for A-T3's optional check. Nothing was left unfinished by A0, A1, A4 or A2 ("Unfinished: nothing"); A2's 17 pre-existing
failures were left for the steps that own their areas, and the ones my runs touched are listed under "Tests run".

### What changed

1. **Data model (3.2).** `NoticeSchema` (`src/content/types.ts`) gains `stripText` (both languages) and `updatedAt`. A
   `superRefine` makes a `critical` notice carry `stripText.en` and `stripText.ms` of at most `STRIP_TEXT_MAX` = 110
   characters each and, unless it is a demonstration, `updatedAt` (one source was already required of every notice).
   Zod 4 attaches the refinement to the object itself, so `z.infer`, `strictObject` and the airport content schema are
   unchanged.
2. **`stripAlerts(notices, buildTime)`** (`src/content/notices.ts`, pure): critical notices not ended at the build time,
   whatever their start (the revised 3.2: no 24 h horizon), all of them when the time is `NaN`; most recent `updatedAt`
   first (a notice without one, the demonstration, after every real one), ties in `sortNotices` order.
3. **Build time shared.** `src/lib/build-time.server.ts` (new, `server-only`) holds `BUILD_TIME` (from `MA_BUILD_TIME`);
   `notice-views.server.ts`'s `liveAtBuild` and the strip both read it (spec 3.7: no second parse). `scopeOf` is exported
   from `notice-views.server.ts` for the strip's scope words.
4. **The demonstration alert (3.3, D-1).** `DEMO_ALERTS` in `notices.ts`, not in `NETWORK_NOTICES`: the table's id, texts,
   `provenance: 'demo'`, `sources: ['prototype-method']`, no dates. `SHOW_DEMO_ALERT = process.env.MA_DEMO_ALERT !== 'off'`;
   `next.config.ts` inlines `MA_DEMO_ALERT: process.env.MA_DEMO_ALERT ?? 'on'` beside `MA_BUILD_TIME`. Only the strip and the
   notices page's example panel read it (`getNotices()` does not include it, so the concierge, search, the airport
   pages, the home hero strip and the notices list never see it); `validateAllContent()` validates it with the network
   notices.
5. **`src/components/alerts/`** (new):
   - `alert-data.server.ts`: `currentStripAlerts()` (`stripAlerts([...getNotices(), ...DEMO_ALERTS], BUILD_TIME)`),
     `stripShownId()`, `alertWhen` / `alertPeriod` (the period in fixed words, Malaysia time named once: "From Sun 13 Dec,
     06:00 until 18:00 (Malaysia time)" / "Dari Ahd 13 Dis, 06:00 hingga 18:00 (waktu Malaysia)"), `toStripView` (one
     language's plain data for the strip) and `noticesPageInputs` (the notices page's list and its example, A-T11).
   - `alert-strip.tsx`: `AlertStrip` (root layout), `AlertStripView` (also the design-system specimens) and
     `GlobalAlertStrip` (the global 404). A Server Component: `<section data-alert-strip aria-label="Critical alerts">`
     ("Amaran kritikal"), no heading, no live region. Band `critical-bg` with a 1 px `critical-border` foot, 44 px tall for
     one line with the border inside (`flex min-h-11 flex-col justify-center`, `py-2`), `max-w-wide`, `px-4 sm:px-6`;
     the octagon (20 px, `critical-fg`, `aria-hidden`) in its own column level with the first line; "Alert" 14 px 600
     `critical-fg`; the scope for airport and terminal alerts only ("KLIA Terminal 1:", 600); `stripText` 14 px 400 `ink`,
     never clamped, then " · " and the period; the demo `ProvenanceTag` (short); "Details ›" (`link-action` in
     `critical-fg`, named "Details: {title}"); "+n more" to `/notices` when there are several. High contrast: a 2 px
     `critical-fg` border and the label underlined; forced colours: a CanvasText border, the icon left to the browser.
     Printed (no `data-print="hidden"`).
   - `alert-time-state.tsx` (`'use client'`): both lines in one grid cell (`[grid-area:1/1]`), the one not in force
     `invisible` and `aria-hidden`; the server HTML shows the alert line; rendered only for an alert with a `validTo`, so on
     today's content no client code runs in the strip. The ended line ("Ended Sun 13 Dec, 18:00. See notices.") replaces
     the words and the period and keeps the label, scope, Demo tag and links, so the cell is the height of the taller.
   - `demo-alert-panel.tsx`: the notices page's example (3.3): `<section id="demo-critical-alert"
     aria-labelledby="demo-critical-alert-title">`, the octagon, "Alert · Whole network", the Demo tag, the `h2` "Example of a
     critical alert" / "Contoh amaran kritikal", the body and a note that it is not listed or counted, all visible with no
     disclosure; `scroll-mt-[calc(var(--spacing-sticky)+1rem)]` and a 2 px `critical-border` ring as `:target`.
6. **Placement (3.4).** `src/app/[lang]/layout.tsx`: `SkipLink` → `AlertStrip` → `SiteHeader` (concept banner, sticky
   header). Not sticky. `src/app/global-not-found.tsx` renders `GlobalAlertStrip` (spec 3.4's "should"): the English line,
   the Malay line beside it in `lang="ms"`, "Details" to `/en/notices#…` and "Butiran" to `/ms/notices#…`.
7. **Details leads to `/{lang}/notices#{id}` (3.8)** by a plain `<a>`, not `LocaleLink`: the app router moves with
   `history.pushState`, which never updates `:target`, so the arrival ring would not show after a client navigation
   (probe on this build, `scripts/target-probe.cjs` in the scratch folder: `router.push('/en/notices#demo-critical-alert')`
   scrolls to the panel, y 352, but `:target` is false; the strip's anchor gives the same scroll and `:target` true). A document navigation sets `:target`,
   honours the target's `scroll-margin`, works before hydration and, on the notices page itself, is a fragment jump; the
   notices page is prerendered (`○`). It also leaves the strip with no client component, so it renders on the global 404,
   which has no `I18nProvider`.
8. **Notices page (3.3, 3.8).** The list, the status card and the severity filter receive `getNotices()` only; the example
   panel sits above the filters. In `notice-list.tsx`: a critical notice's `<details>` is `open` in the server HTML, its
   closed line says "Alert" in `critical-fg` (the octagon badge was already there), "Updated {date, time}" follows the
   period when `updatedAt` is set; every demo notice shows its Demo tag on the closed line too (today: the "simulated
   flight information" notice); each item has `scroll-mt-[calc(var(--spacing-sticky)+1rem)]` (was `scroll-mt-28`) and a
   2 px `critical-border` ring while it is `:target` (inset in the compact list). `NoticeView` carries `updatedAt`.
9. **Home hero strip (3.5).** `pickHeadlineNotice(notices, now, airport, shownInStrip)` skips the alert the strip shows;
   the home page passes `stripShownId()` through `HomeHero` → `HomeHeroBand` → `NoticeStrip`.
10. **About this prototype.** A row "Critical alert strip: demonstration example" / "Jalur amaran kritikal: contoh
    demonstrasi" (status: the Demo tag; "Marked "Example only" and Demo; no disruption is real"), shown while
    `SHOW_DEMO_ALERT` is on (`corporate.spec.ts:264` still passes).
11. **Footer trademark line (8.3).** `footer.logoTrademarks` after the Malaysia Airports line, both languages, verbatim
    from the spec. (B's credits section is B8.)
12. **`ProvenanceTagView`** (`common/provenance-tag-view.tsx`, new): the tag's markup without hooks; `ProvenanceTag` now
    renders it with `useT()`. The strip and the panel render it with the server translator. Same classes and
    `data-*` attributes as before; the unused `PROVENANCE_ICONS` export moved with it.
13. **Strings.** A scoped namespace `alertStrip` (in `SCOPED_NAMESPACES`: read only by Server Components, never sent with
    every page's client dictionary; `i18n.test.ts` lists it with no client readers), `noticesPage.alert` / `.updated`,
    `footer.logoTrademarks`, `designSystem.groups.alertStrip`, `designSystem.notes.alertStrip`, the about row in
    `features/corporate.ts`. Malay in both draft-marked files, as elsewhere.
14. **Design-system specimens (A-T7).** In the status section: "Critical alert strip", two `AlertStripView`s from one
    fixture (a planned KLIA T1 closure, `provenance: 'demo'`, "+1 more"), one forced active, one forced ended; plain
    blocks (`data-alert-strip-specimen`, no landmark).
15. **Contrast (A-T9).** `scripts/design-tokens.mjs` group `alertStrip` (label from `designSystem.groups.alertStrip` on the
    design-system page): `ink`, `demo-fg` on `critical-bg` (text), `demo-border` and `focus` on `critical-bg` (UI);
    `critical-fg` on `critical-bg` and `critical-border` on `page` were already in the status group. `token-data.ts`
    regenerated (it also picks up the stale values A1 noted: `logo-plate`, the dark `ivory`).
16. **Tests.** `src/content/notices.test.ts` (new, 18), `src/components/alerts/alert-strip.test.tsx` (new, 15, jsdom),
    `e2e/round14-alert.spec.ts` (new), `e2e/support/alert-strip.ts` (new: `hideAlertStrip`, the A-T3 injected style), and
    the injected style in seven first-screen tests of six A files (`shell`, `layout-round4`, `access-round6`, `map`,
    `corporate`, `screens-round13`; below).

### Decisions and deviations

- **Plain anchors for Details** (item 7), with the reason measured.
- **"Until" names the day** ("Until Sun 13 Dec, 18:00"), not the spec's "Until 18:00": the strip is built once per deploy
  and cannot know which day a bare time means to the reader. With both ends on one day the end is the time alone
  ("From Sun 13 Dec, 06:00 until 18:00").
- **"Ended {time}" is "Ended Sun 13 Dec, 18:00. See notices."** for the same reason, and drops the period.
- **The band's 1 px border is inside the 44 px** so a one-line strip is 44 px, not 45 (A-T6 "<= 44 px").
- **Details' target** is a `::before`, not the link's own box: 67 x 28 px (en; 69 in Malay) with a fine pointer, 44 px
  tall on phones and touch screens (16 px above the 20 px line, 8 px below, inside the band's padding, never over the concept banner);
  `link-action`'s own 44 px minimum would have made the phone strip a 44 px line plus a 20 px line.
- **`critical-border` against the page: 3.38:1 light, 5.04:1 dark** (10.96 and 14.27:1 in high contrast), so the strip's
  edge is carried by its border as well as the tint; kept at 1 px.
- **The home hero leaves room for the strip** (not in the spec's step list; found by `motion-round11.spec.ts:224`). The
  hero is sized to the window (`--hero-min: calc(100svh - 2rem)` from 768 px), so the strip pushed its foot 44 px below
  the fold: at 1440 x 900 the credit sat at y 901 to 945 and the quick actions ended at 897. `globals.css` now has
  `--alert-strip-h` (0, or `2.75rem` under `html[data-alert-strip-shown]`, which the root layout sets when it renders a
  strip) and the hero subtracts it: hero foot at 901 (as with no strip), quick actions end at 853 (1440 x 900) and 673
  (1280 x 720). The hero's content leaves 81 to 267 px of slack under the new minimum at 768 to 1440 px in both languages,
  day and night (measured), so the minimum still decides its height and nothing parsed later moves it.
- **Not dismissible** (D-2), **one alert, no rotation**, **network-wide** (D-16): as specified.

### Measurements (final build `.next-r14a3`, port 3664)

| Check | A2 / A0 | A3 |
|---|---|---|
| Route table (A-T12) | A0: 185 route lines (103 `○`, 64 `◐`, 10 `ƒ`, 8 `●`) | **identical marker on all 185** (all four A3 builds and the `MA_DEMO_ALERT=off` build) |
| Strip height, demo alert, 100 % text | | 1440 and 768: **44 px, one line** (en and ms); 390: **57 px, two lines** (58 in high contrast, 2 px border); 320: 77 px, three lines; 195 px (200 % zoom) and 125 % text: every word, the Demo tag and Details inside the window, no horizontal scroll |
| Details target | | the link 59 x 20 px (en) / 61 x 20 (ms); its hit area **67 x 28 px** with a fine pointer and **44 px tall** on phones and touch |
| Contrast, `alertStrip` group (light / dark / HC light / HC dark) | | `ink` on `critical-bg` 15.65 / 13.65 / 16.87 / 14.76; `demo-fg` 10.24 / 11.16 / 13.63 / 11.88; `demo-border` (UI) 3.27 / 5.72 / 13.63 / 10.87; `focus` (UI) 5.89 / 7.90 / 8.06 / 9.94; with the existing `critical-fg` on `critical-bg` 6.06 / 7.60 / 9.34 / 10.03 and `critical-border` on `page` 3.38 / 5.04 / 10.96 / 14.27. `scripts/design-tokens.mjs`: **151 pairs x 8 themes, all pass** (lowest text 4.84, UI 3.08, unchanged) |
| First-load JS, gzip -9 | A2 | **+147 to +314 B per page route** (median +168 B on every route: the root layout's new client reference, `AlertTimeState`, and the `ProvenanceTag` split, not traced further; the notice list's changes add to `/notices` +314 and the airport page +309). Shared 128.7 KB unchanged. **No new crossing of 170 KB**: 28 of 50 page routes over it, as in A2 (D-13 asks for each crossing to be listed: none); nearest below: `/corporate/business` 134 B, `/about-this-prototype` 167 B under. None over 250 KB |
| First-load CSS, gzip -9 | 41,111 B | **41,399 B (+288 B)**: the strip, the target rings, the hit areas, the hero variable. This is **132 B over** the 40.3 KB end-of-round budget (41,267 B) that A2 had met; A5 and A7 delete the CSS reveal block, `arrive-flip` and the serif and mono tokens (A1's list), which is several KB |
| `scripts/qa/layout-shift.mjs`, 3 runs | A1 worst 0 | **worst 0** (all 18 loads) |
| the same at `CPU=4` | A0 0.0106, A1 0.0011 (`/ms` desktop) | **0.0119** (`/ms` desktop, one run of three: 0 / 0.0119 / 0); a probe with sources (8 loads) shows it is the home's quick actions row moving up 8 px at about 0.5 to 0.8 s (0.001 in 3 of 8 loads), the same row as A0's 0.0106; the strip is above it and static. Under W-T3's 0.028 |
| A-14 type sizes (`type-sizes.mjs`, pages A3 changed: `/en`, `/ms`, notices, about, `/kul`, `/pen`, `/bki`, both languages) | | 0 over 8 at 390 and 1440; every page has A2's count, except two airport overviews at 1440 where a 13 px size flickers between runs as A2 recorded (`/en/kul` 7 to 8, `/ms/pen` 8 to 7). The strip sits outside `main`, which the rule counts |
| `MA_DEMO_ALERT=off` build (`.next-r14a3off`, port 3665; A-T3's optional job, run once) | | **0 of 306 sitemap pages** have a strip element, the `data-alert-strip-shown` attribute or the example panel; `/en/notices` has no `demo-critical-alert`, the about page no strip row, the global 404 no strip; the footer's logo line stays |

**By eye** (`r14/build/a/a3/shots/` in the scratch folder): `strip-{320,390,768,1440}-{en,ms}-{light,dark,hc,hcdark}`
and `-forced` (contact sheets `a3/sheet-*.png`), `notices-target-*`, `notices-ms-top-*`, `ds-specimens-*`,
`global-404-*`, `about-row-*`, `footer-*`, `home-*`. A quiet pink band above the navy concept banner: the red octagon,
"Alert" in red semibold, the sentence in navy, the amber Demo pill and a red "Details ›"; one line from 768 px, two at
390, three at 320, wrapping under the text and never under the icon; nothing cut in any language. Dark: deep maroon with
pale pink label and link. High contrast: the label underlined, a 2 px red foot. Forced colours: white band, black text,
a blue link and a black rule. Following Details lands on the example panel below the sticky header with a 2 px coral
ring. The specimens' active and ended strips are the same height. The global 404 shows the English line over the Malay
one. The home's first screen at 1440 x 900 keeps the hero whole with the strip (quick actions and credit visible).
Found, not A3's: at 768 px in Malay the concept banner's short label ("Prototaip konsep, bukan rasmi") wraps to two lines
beside the utility links (the banner's 14 px since A1; the strip does not touch it); noted for A6/A7.

### Tests run

- `npx tsc --noEmit` 0 errors; `npx eslint` 0 problems; `npx vitest run` **66 files, 987 passed, 1 skipped** (A2: 64 and
  954; +2 files, +33 tests: `notices.test.ts` 18, `alert-strip.test.tsx` 15). `DESIGN_GUARDS=stream-a`: 0 hits.
- Unit coverage of the A-T items the e2e run cannot see: A-T3 (`vi.stubEnv('MA_DEMO_ALERT', 'off')`: `DEMO_ALERTS` empty,
  `AlertStrip` and `GlobalAlertStrip` render nothing), A-T2 (no `role` alert/status, no `aria-live`, no heading), A-T4
  (`NoticeList` with a critical fixture: `<details open>`, "Alert", "Updated 8 Dec, 08:00", the ring and scroll margin;
  a demo notice's tag on its closed line), A-T7 (`AlertTimeState` with the clock before and after `validTo`: the text
  becomes "Ended …", both lines stay in one grid cell, the inactive one `invisible` and `aria-hidden`), A-T8 (severity,
  ended before the build, future start kept, `NaN`, `updatedAt` order with `sortNotices` ties, the three scopes, zod
  rejects a missing or over-110 line in either language and a missing `updatedAt`, `DEMO_ALERTS` not in `getNotices()`),
  A-T10 (`pickHeadlineNotice` returns the next notice or none), A-T11 (`noticesPageInputs` equal with the demo on and
  off), the period words in both languages.
- `e2e/round14-alert.spec.ts` (new): **85 passed, 3 skipped** (the three server-HTML tests run on one project), both
  projects: A-T1 (all 306 sitemap pages' server HTML: skip link, then the named strip, then the header; the global 404;
  a not-found page), A-T2, A-T3 (Example only first, Demo tag; the injected style removes the strip before first paint,
  the page starts exactly the strip's height higher, no shift), A-T4 (en and ms: from Details to the panel, `:target`,
  below the sticky header, ringed, body and tag visible, no disclosure), A-T5 (skip link, Details, banner, then the logo;
  the focus ring), A-T6 (1440, 768, 390, 320, 195 px and 125 % text at 390 and 1440, en and ms: nothing clamped or
  clipped, words, tag and Details inside the window; one line and <= 44 px at 1440, <= 2 lines at 390), the targets,
  A-T7 (design-system specimens equal at 390 and 1440, en and ms), A-T9 (axe on the 19 listed pages with the strip,
  light; the strip alone in dark and both high-contrast themes: 0 violations), A-T11 (en and ms), high contrast, forced
  colours, print.
- First-screen and A3-named specs on the final build (`e2e-a3-big.txt` and `e2e-a3-rerun.txt` in the scratch folder):
  every spec except `ask-round13` and `speed-round5` (31 files, 1,104 tests, 2 workers, 34.8 min): **1,002 passed, 26
  failed, 76 skipped**; then, on the final build, `round14-alert`, `shell`, `motion-round11` and
  `layout-round4.spec.ts:60`: **206 passed, 6 skipped, 2 failed** (`layout-round4.spec.ts:60`, below), and the four
  changed first-screen tests by title (`access-round6` fold en and ms, `corporate` leadership, `map` route plan,
  `screens-round13` four rows): **8 passed, 2 skipped (desktop-only tests on the phone project), 2 failed** (the Malay
  four-row case, 816.5 px against 786, exactly A2's pre-existing value). Of the 26:
  - **Caused by the strip, fixed in A3** (first-screen rules of earlier rounds, now measured with A-T3's injected style
    from `e2e/support/alert-strip.ts`; no threshold changed): `access-round6.spec.ts:159` (five board rows above a
    900 px fold, ms), `corporate.spec.ts:164` (leadership faces on the first screen, both projects), `map.spec.ts:69`
    (480 px of plan at 1440 x 900: 443 with the strip, 487 without), `screens-round13.spec.ts:64` en (four phone board
    rows, both projects; F-T13 asks for three with the alert, Stream B's spec; the helper is applied to the browser
    context because the test opens a second page for its 125 % check). Before this run, the core run of the four
    named files had failed `shell.spec.ts:49` (x3 sizes) and `:70` (A-01: the h1 within 200 px on phones) in both
    projects for the same reason; fixed the same way. `layout-round4.spec.ts:60` hides it too (it still fails, below).
  - **Fixed in A3 in the product**: `motion-round11.spec.ts:224` en and ms (the home hero's credit below the fold; the
    hero now leaves room for the strip, see decisions). Passes unchanged.
  - **Flaky under load**: `shell.spec.ts:577` (ms, night, 4x CPU) measured 0.0174 once (the quick actions row, as above)
    while Stream B was building; it passed in the core run and in the re-run (all 8 CLS cases, both projects).
  - **Pre-existing, identical to A2's list, not A3's** (the strip hidden where it is a first-screen rule):
    `layout-round4.spec.ts:60` (plan top 312.8 / 313.8 px on a phone with the strip hidden, as in A2) and `:112`, the
    nine `polish2-round10.spec.ts:16` Malay section bars, `screens-round13.spec.ts:64` ms (the phone board, F-T13) and
    `:155` (Malay bar labels at 112 and 125 %).
- `shell.spec.ts`, `layout-round4.spec.ts`, `polish-round5.spec.ts`, `trust.spec.ts` (the four the step names): all pass
  except the two pre-existing `layout-round4` tests. `shell.spec.ts:577` (A-T6's CLS <= 0.01 on the home at 4x CPU,
  this file's `:572` before A3 added lines) passes unchanged in both projects.

### Unfinished

Nothing of A3. Carried, not A3's: `layout-round4.spec.ts:60` (the floor plan's top on a phone, 313 px against 300, with
or without the strip) and the other A2 pre-existing failures above; the Malay concept banner wrapping at 768 px; CSS 132 B
over the end-of-round budget until A5/A7 delete the old reveal CSS.

### Requests to Stream B

1. **F-T13 with the alert**: `screens-round13.spec.ts:64` now measures the no-alert board (strip hidden with
   `hideAlertStrip` from `e2e/support/alert-strip.ts`). Please assert F-T13's "at least three complete rows with the demo
   alert" in `round14-board.spec.ts`, and use `hideAlertStrip(page)` (before `goto`) in any of B's tests that measure the
   first screen without an alert, rather than changing a threshold. The helper also zeroes `--alert-strip-h`.
2. **Credits page (8.3, B8)**: the footer's logo trademark line is in (`footer.logoTrademarks`); the credits section and
   the Inter line are yours. A page of yours that links to `/notices#…` should use a plain `<a>` if it wants `:target`
   (the router's `pushState` does not set it).
3. The strip is in every page's first screen: your screenshots and first-screen numbers for the board and the directory
   now include 44 px (desktop) or 57 px (390 phone) above the concept banner while `MA_DEMO_ALERT` is on.

## A5: reveals across the site and the home hero's scroll effect (spec 7.4 to 7.6)

Two builds `.next-r14a5` of this working copy, served by `next start -p 3665`: build 1 with `Reveal` as A4 left it
(`useAnimate` of `motion/react-mini`), build 2 (final, every number below unless marked "build 1") with Motion's
animator loaded on demand (decision 1). Nothing was left unfinished by A0 to A4 ("Unfinished: nothing of A3"); the
pre-existing failures A2 and A3 listed belong to other steps' areas and none is in the files this step ran.

### What changed

1. **`SectionHeading` is a reveal** (`common/section-heading.tsx`): `<Reveal stagger>` (the words, then the action 60 ms
   later). Every page that uses it (home, airport overview, help, help topics, accessibility, corporate through
   `PageSection`, guides) gets its section headings settling into place below the fold. Its own doc says never to put it
   inside another `Reveal`; reveal the grid beside it instead.
2. **Every `reveal-group` and `reveal-photo` in Stream A's files is now `Reveal`** (19 and 8 uses; the last
   `reveal-group`, `flights/ops-status.tsx:158`, is Stream B's):
   - home (`home/home-sections.tsx`): the board preview as one block (it was the rows flipping in); the destinations rail
     and the gateways `Reveal stagger photo`; the figures on the network band `Reveal as="dl" stagger` (on midnight: a
     rise, never a fade); the shop showcase `stagger photo` (the photo layer fades up from the card's midnight; the card
     gained `bg-midnight` under its photo so the fade is from midnight, not from ivory); the concierge sample
     conversation `stagger`. The band's own `reveal-scope` went (the map inside is its own scope).
   - airport overview (`app/[lang]/[airport]/page.tsx`): at a glance, Explore (`photo`: the photographs fade up from the
     cards' midnight while the cards rise), services, key facts, contacts; the notices panel
     (`airport/notice-list.tsx`, also the notices page) `Reveal as="ul" stagger rise={16}`.
   - airports directory (`airport/airport-directory.tsx`): the photo cards `stagger photo` (the mosaic at the top, the
     LCP, never), the list of the others as one block (search and filters change its rows).
   - section hubs and coming-soon pages (`coming-soon/section-hub.tsx`, `coming-soon-page.tsx`): photo cards `stagger
     photo`, the compact list, the plan's promises on midnight (`as="ol"`, a rise), "Ready now" and "Elsewhere". The plan
     band's `reveal-scope` went (it only triggered the promises); the hub's "Coming soon" band keeps its own (the map).
   - transport planner (`transport/transport-planner.tsx`): the ranked options `Reveal as="ol" stagger photo` (the ref
     the sort glide uses passes through).
   - photographs: `revealPhoto` (`data-reveal-photo`) replaces the `reveal-photo` class on `ui/card.tsx` (`CardMedia`),
     `ui/media-card.tsx`, `transport-option-card.tsx`, the directory, the hubs and coming-soon cards. Where the image is a
     `DeferredImage` (swapped in when near the window), the attribute is on the image's layer, not the image
     (`home/destination-card.tsx`, the Explore cards, the shop showcase), so the element that fades exists when the block
     hides.
3. **Card grids and sections of spec 7.4's page list that had no reveal** now have one (`Reveal stagger` unless noted):
   facilities (each group's cards, the placeholder cards, the place listing's rows), help (topics, contacts), help topics
   (contacts), transit (six grids), parking (car parks), guides (each group, `photo`; related guides `photo`; airport
   notes; the next-step cards), accessibility (facility cards), corporate home (leaders), governance, network projects,
   careers, contact, about (leaders), section index, media list, about this prototype (three grids), the airport
   overview's quick actions and board preview (`airport/airport-flight-tools.tsx`; `home/mode-quick-actions.tsx` reveals
   on a page, never over the home hero, where the row is part of the hero, M-5 rule 1).
4. **Home hero scroll effect (7.4, M-T13)**: the hero section names a view timeline (`view-timeline: --home-hero block`);
   a new layer around the picture (`[data-hero-picture]` in `home/hero-backdrop.tsx`, so the drift's `transform` and the
   settle's `scale` keep theirs) grows 1 → 1.06 and the headline block (`[data-hero-words]`) rises 32 px, over
   `animation-range: exit 0% exit 100%`, `fill-mode: both`, keyframe 0 % the identity, transform only. Inside the motion
   guard (both settings) and `@supports (animation-timeline: view())`; printed without it. Tokens
   `--motion-hero-exit-zoom: 1.06`, `--motion-hero-exit-rise: -2rem`.
5. **`arrive-flip` off in A's places (7.6)**: "Departing now" in the hero no longer flips its rows in (M-5 rule 1); a
   board preview inside a `Reveal` (home, airport overview) settles as one block and its rows do not flip as well
   (`[data-reveal] .arrive-flip { animation: none }`). The board page's own rows are Stream B's.
6. **Dead CSS removed** (`globals.css`): the `reveal-photo` keyframes, rule, style-query and print entries, and the
   `--motion-photo-zoom` token (no user left in either stream's files). The motion system's header comment now says
   what stays and why. Tailwind no longer scans `e2e/` and `scripts/` (`@source not`), as A1 did for `docs/`: test and
   QA strings made utilities (85 B gzip).
7. **`Reveal` loads Motion's animator on demand** (decision 1): `src/lib/motion/reveal-animator.ts` (new) imports
   `animate` of `motion/mini` when the first block on a page hides; `reveal.tsx` no longer calls `useAnimate`;
   `reveal-engine.ts` takes the animator (`current()`, `load()`), asks for it in `hide()`, and in `play()` waits
   `ANIMATOR_WAIT` (400 ms) for a late animator, then shows the block without animation (a failed load likewise).
   ESLint allows `motion/mini` inside `src/lib/motion/**` (message and M-T1 fixtures updated); the gateway docs
   (`index.ts`) name the plain `@/lib/motion/tokens` module for files in a Client Component's graph that need only
   `revealPhoto` (`ui/card.tsx`, `ui/media-card.tsx`, `transport-option-card.tsx`).
8. **Tests**: `src/lib/motion/reveal.test.tsx` mocks the animator module and adds three tests (asked for only when a
   block hides, never in view or under reduced motion; late arrival plays; not in time or not loadable shows the block);
   `reveal-motion.test.tsx` loads the real animator exactly as the browser does; `gateway-lint.test.ts` covers
   `motion/mini` inside and outside the folder. `e2e/round14-motion.spec.ts` gains 12 site-wide tests (below); its A4
   specimen test waits for the network to settle before scrolling (the animator is its own chunk now).

### Decisions and deviations

1. **Motion's animator is not first-load JavaScript (deviation from 7.2's "built on `useAnimate` from
   `motion/react-mini`").** Build 1 put `Reveal` with `useAnimate` on 41 routes at +5.5 to +6.7 KB over the code map:
   **14 routes over 7.3's "round-13 baseline + 6 KB"** (`/[lang]/[airport]/parking` +6,730 B, `/airports` +6,695,
   `/[airport]/lounges` +6,619 (B's), `/[airport]/facilities` +6,594, `/[airport]` +6,590, `/[airport]/transit` +6,582,
   `/[airport]/transport` +6,536, `/[airport]/map` +6,500, `/notices` +6,493, `/[lang]` +6,465, `/guides` +6,219,
   `/help` +6,201, `/guides/[topic]` +6,157, `/help/[topic]` +6,151), as A4 had warned ("nothing left on a bad layout").
   The animation itself is `animate` of `motion/mini`, the same `animateMini` that `useAnimate` scopes (same WAAPI calls:
   `reveal-motion.test.tsx` checks keyframes, milliseconds, the cubic-bezier and `fill: both` through it), in its own
   chunk (5,852 B gzip) requested when the first block hides: never on a page where nothing is below the fold, never
   under reduced motion (network log: `/en/help` with motion asks for it 278 ms after DOMContentLoaded; with reduced
   motion and on `/en/terms`, not at all). The reveal's first-load cost fell from 5.5 to 6.7 KB to **2.1 to 3.5 KB**.
2. **Never above the fold, never text over media** are the engine's (A4) and hold on every page (M-T2, M-T10 below);
   the hero's quick actions, "Departing now" and the home mosaic's lead photograph are never in a reveal.
3. **A board preview reveals as one block**, not row by row: it arrives lazily (its rows mount after the reveal has
   decided), and a block-level fade does not depend on when they come. So does the airports directory's list of the
   other airports (the search changes its rows). The facilities groups and the transport options stay staggered
   although filters change their cards: the engine hides only the children present when it decides, so a card that
   arrives later is never hidden, at worst it does not animate.
4. **The hero's layers carry an identity transform at rest** (keyframe 0 % with `fill-mode: both`, as 7.4 says), which
   makes the picture layer and the headline block stacking contexts. Checked by pixels at scroll 0 (1440, 1600 and 390
   wide; the drift, settle and clip frozen; the effect on and off): 467 to 770 pixels differ by more than 8 of 255, all
   in the picture's last two columns (x 1438 to 1439) and in glyph anti-aliasing; nothing changes layer order (the
   feathered scrim behind the words stays under the search panel and "Departing now"). M-T13 accepts
   `matrix(1, 0, 0, 1, 0, 0)` as the identity at scroll 0 and asks for `none` exactly under reduced motion.
5. **M-T5 ignores one scroll-driven animation**: the board's floating Demo label is switched by a view timeline
   (`board-demo-hidden`, redesign 3, verification V6 item 2) that animates `visibility` only, a state rather than motion, and is
   needed under reduced motion too (honesty label). The test fails on any scroll-driven animation of anything else.
6. **M-T3 recognises one non-motion inline opacity 0**: the native input a Radix control keeps for forms
   (`position:absolute;pointer-events:none;opacity:0;margin:0;transform:translateX(-100%)`, on shop-dine, facilities and
   map pages), hidden from everyone. Any other `opacity:0`, any `translateY`, `translate3d` or `scale(` in a style
   attribute fails, and every `data-reveal` in server HTML must be exactly `""` with no `style`.

### Measurements (final build)

**First-load JavaScript** (`scripts/qa/first-load-js.mjs`, gzip -9, against the code map's round-13 numbers):

| Route | Code map | Build 1 | Final | Final − code map | 170 KB |
|---|---|---|---|---|---|
| `/[lang]/design-system` | 219.2 | 225.7 | 222.8 | +3,721 B | over before |
| `/[lang]/[airport]/map` | 209.8 | 216.1 | 213.0 | +3,317 B | over before |
| `/[lang]/[airport]/flights` | 204.7 | 211.1 | 207.2 | +2,624 B | over before |
| `/[lang]/[airport]/shop-dine` | 202.0 | 208.6 | 204.5 | +2,488 B | over before |
| `/[lang]/[airport]` | 200.1 | 206.6 | 202.6 | +2,479 B | over before |
| `/[lang]` | 199.6 | 205.9 | 201.7 | +2,140 B | over before |
| `/[lang]/[airport]/transport` | 193.2 | 199.6 | 196.2 | +3,014 B | over before |
| `/[lang]/[airport]/parking` | 192.8 | 199.3 | 196.2 | +3,482 B | over before |
| `/[lang]/privacy` | 190.1 | 195.4 | 192.2 | +2,153 B | over before |
| `/[lang]/[airport]/facilities` | 185.4 | 191.8 | 188.8 | +3,509 B | over before |
| `/[lang]/[airport]/transit` | 185.4 | 191.8 | 187.7 | +2,419 B | over before |
| `/[lang]/[airport]/lounges` | 182.8 | 189.3 | 185.2 | +2,397 B | over before |
| `/[lang]/airports` | 181.7 | 188.2 | 184.1 | +2,487 B | over before |
| `/[lang]/help/[topic]` | 179.9 | 185.9 | 182.1 | +2,190 B | over before |
| `/[lang]/accessibility` | 178.4 | 184.1 | 180.5 | +2,144 B | over before |
| `/[lang]/notices` | 174.1 | 180.4 | 176.5 | +2,477 B | over before |
| `/[lang]/guides/[topic]` | 172.8 | 178.8 | 175.0 | +2,316 B | over before |
| `/[lang]/help` | 171.3 | 177.4 | 173.9 | +2,687 B | over before |
| `/[lang]/guides` | 170.9 | 176.9 | 173.2 | +2,365 B | over before |
| `/[lang]/corporate/about` | 170.3 | 176.2 | 172.5 | +2,293 B | over before |
| `/[lang]/corporate/leadership` | 170.0 | 175.8 | 172.1 | +2,199 B | **crosses** |
| `/[lang]/corporate/business` | 169.7 | 175.5 | 171.8 | +2,210 B | **crosses** |
| `/[lang]/about-this-prototype` | 169.7 | 175.4 | 171.8 | +2,209 B | **crosses** |
| `/[lang]/corporate/careers` | 169.4 | 175.1 | 171.6 | +2,211 B | **crosses** |
| `/[lang]/corporate/contact` | 169.4 | 175.1 | 171.6 | +2,211 B | **crosses** |
| `/[lang]/corporate/governance` | 169.4 | 175.1 | 171.6 | +2,211 B | **crosses** |
| `/[lang]/corporate/network` | 169.4 | 175.1 | 171.6 | +2,211 B | **crosses** |
| `/[lang]/corporate/news/[slug]` | 169.4 | 175.1 | 171.6 | +2,211 B | **crosses** |
| `/[lang]/corporate/news` | 169.4 | 175.1 | 171.6 | +2,211 B | **crosses** |
| `/[lang]/corporate` | 169.4 | 175.1 | 171.6 | +2,211 B | **crosses** |
| `/[lang]/corporate/sustainability` | 169.4 | 175.1 | 171.6 | +2,211 B | **crosses** |
| `/[lang]/facilities` | 166.2 | 171.7 | 168.4 | +2,224 B | under |
| `/[lang]/flights` | 166.2 | 171.7 | 168.4 | +2,224 B | under |
| `/[lang]/lounges` | 166.2 | 171.7 | 168.4 | +2,224 B | under |
| `/[lang]/map` | 166.2 | 171.7 | 168.4 | +2,224 B | under |
| `/[lang]/parking` | 166.2 | 171.7 | 168.4 | +2,224 B | under |
| `/[lang]/shop-dine` | 166.2 | 171.7 | 168.4 | +2,224 B | under |
| `/[lang]/transport` | 166.2 | 171.7 | 168.4 | +2,224 B | under |

- Every other route is within 0.2 KB of the code map (A3's strip): `journey`, the flight page, `search`, `concierge`,
  the outlet page, `offline`, `credits`, `not-published`, `terms`, the catch-all. Shared 128.7 KB unchanged.
- **Spec 7.3's +6 KB budget: met on every route** (largest +3,721 B, the design-system page, which still has A4's
  specimen; it is 1.9 KB lighter than A3's build because `useAnimate` left its first load). Build 1 had 14 routes over.
  The board and shop-dine (+16 KB budget, B's) carry +2.6 and +2.5 KB of A's so far. No route crosses 250 KB.
- **The 170 KB content-page budget (E-03, D-13: each crossing listed)**: 38 of 48 page routes over it (code map 27).
  **11 routes cross it in A5**: `/[lang]/corporate/leadership` 170.0 → 172.1 KB, `/corporate/business` 169.7 → 171.8,
  `/about-this-prototype` 169.7 → 171.8, and `/corporate`, `/corporate/careers`, `/contact`, `/governance`, `/network`,
  `/news`, `/news/[slug]`, `/sustainability` 169.4 → 171.6 each. Build 1 would also have taken the seven network hubs
  (`/[lang]/facilities`, `/flights`, `/lounges`, `/map`, `/parking`, `/shop-dine`, `/transport`) to 171.7; with the
  on-demand animator they stay under, 166.2 → 168.4. Under 170 now: those seven, `not-published` 168.1, `terms` 166.3,
  the catch-all 164.3.
- **The animator chunk**: 5,852 B gzip, requested after DOMContentLoaded (`/en/help`: DCL 522 ms, the chunk at 800 ms).

**First-load CSS**: **41,406 B** gzip (A3 41,399; build 1 41,491 before the `@source` exclusions). The reveal-photo
block and token left (about 130 B), the hero's scroll effect and the `[data-reveal] .arrive-flip` rule came in (about
220 B), the source exclusions saved 85 B. **139 B over** the 40.3 KB end-of-round budget (41,267 B), as A3 recorded;
what is left to delete is listed for A7 below (most of it waits for Stream B).

**By eye** (Playwright video, motion allowed, 1440 x 900 and 390 x 844, a wheel scroll in 120 px steps with a pause
every 960 px; `r14/build/a/a5/video/` in the scratch folder, contact sheets `*-sheet-*.png`): a calm cascade on every page. Home (`video/home-1440-sheet-*.png`, frames 0.2 s apart): the board preview
rises as one block; the destination rail's cards rise in turn as dark midnight tiles and their photographs fade up
over about a second (by 0.8 s after a card starts, the photo is in), the words on them at full contrast throughout;
the gateways do the same; the figures on the network band rise; each section heading settles as it comes in. KLIA (`kul-1440-sheet-*.png`, stills `shots/kul-explore-{150,450,1500}.png`): Explore's
four photo cards rise with their photographs coming up out of midnight, then "What do you need at KLIA?" and its
six tiles cascade left to right (450 ms in, the first four are in place, the fifth and sixth still faint and low), the board preview
fades up as one panel, services, key facts and contacts follow; nothing in the first screen moves. Facilities
(`facilities-1440-sheet-*.png`): each group's cards fade and rise as the group comes in, the filter column stays
still. Phone (`home-390-sheet-1.png`): the same on one column; the rail's tiles rise from midnight before their
photographs. The hero's scroll effect (`shots/hero-exit-1440-{0.25,0.5}.png`): half-way out, the picture has
grown and the headline has risen (M-T13 measures 1.005 to 1.06 and up to 32 px at 60 % out); no edge shows. Finished, everything sits flush with no trace; I saw no
flicker, no jump and no blank band at the speed scrolled (about 2,400 px a second). Judgement: calm and
consistent; the photo cards (midnight first, then the picture) are the strongest moment.

### Tests run

- `npx tsc --noEmit` 0 errors; `npx eslint` 0 problems; `npx vitest run` **66 files, 990 passed, 1 skipped** (A3: 987;
  +3 animator tests). Two runs while the build and both streams' browsers loaded the machine timed out
  `concierge/engine.test.ts`'s property test (its 5 s limit); it passed in the full runs before and after (no file
  it reads was touched here).
- **`e2e/round14-motion.spec.ts`** (both projects, 2 workers, build 2): **146 passed, 2 skipped, 4 failed**; the four
  then passed on a re-run after fixing the tests (runs 3 and 4: 8 and 8 passed): M-T3 asked for more than 1,000
  reveals in the sitemap's HTML (there are 838 over 306 pages; it now asks for more than one per page); M-T6 timed
  the grid with the test's round trips (1,244 ms) and then, on the page's clock, 1,068 ms against < 1,000: five
  contacts are 940 ms as specified (240 ms delay + 700 ms), the rest was the promise and frame hand-over while the
  load average was 8 to 10 (it now asks every animation's delay + duration ≤ 1,000 ms, which is the spec's bound,
  and the measured end < 1,100 ms); two phone M-T5 runs (site setting, `/en`, `/en/kul`) timed out in
  their scroll loop while the load average was 10 and passed on the re-run. Build 1 (`useAnimate`): 133 passed;
  its 17 failures were all in the new tests' first drafts (12: B's pages have no reveals yet; the Radix input of
  decision 6; the identity matrix at rest, twice; M-T14 clicked a hidden link on phones; the credits page's length).
  What the file checks now, per M-T: **M-T2** the 19 listed pages at 1440 x 900 and 1440 x 700 (desktop) and 390 x 844
  and 390 x 600 (phone), after load + 100 ms and in the frame after every reveal decision: no element in the window
  with text of its own is below opacity 1 or moved by a reveal; every Stream A page of the list has reveals and none
  is nested. **M-T3** all 306 sitemap pages' server HTML: every `data-reveal` exactly `""` with no style; no motion
  opacity 0, `translateY`, `translate3d` or `scale(` in any style attribute. **M-T5** the 19 pages x both settings x
  both projects, scrolled to the end: no WAAPI animation of transform or opacity, no scroll-driven animation of
  anything but `visibility`, every reveal `done` at opacity 1. **M-T6** `/en/help` contacts and the KLIA contacts:
  hidden, then WAAPI opacity and transform, done within the bounds above, no inline style left. **M-T7** `/en`
  printed after a partial scroll: every reveal, its children and photographs at opacity 1 and no transform. **M-T8**
  `/en/kul`: Tab into a hidden block, read synchronously in `focusin`: done, opacity 1. **M-T10** `/en`, `/en/kul`,
  `/en/parking`: no `element.animate` with opacity on text over media (patched before load), no CSS opacity
  animation on it while scrolling. **M-T13** identity at scroll 0 (`none` or the identity matrix), at 60 % of the
  hero out the picture at 1.005 to 1.06 and the words up 1 to 32 px at opacity 1; under both reduced-motion
  settings `none` at 0 and scrolled, no `hero-exit` animation. **M-T14** home half-scrolled, a client navigation to
  Help and back in the same document: every visible reveal `done`, opacity 1, nothing animating. The A4 specimen
  tests still pass (one now waits for the network to settle before scrolling: the animator is its own chunk).
- **`motion-round11.spec.ts`, `polish-round10.spec.ts`, `polish2-round10.spec.ts`** (both projects): **69 passed,
  16 skipped (as written), 9 failed**: the nine are `polish2-round10.spec.ts:16`, the Malay section bar at 1280,
  1440 and 1920 (scroll width 1245, 1248, 1249 against 1240), exactly A2's pre-existing values; not A5's.
- Specs whose pages A5 put reveals on (`transport` with the planner's sort glide, `corporate` with the leadership
  first screen and Board heading, `guides`, `shell` with the home CLS at 4x CPU, `smoke` with axe on the home and an
  airport page), both projects: **184 passed, 4 skipped (as written), 0 failed**.
- `scripts/qa/layout-shift.mjs`, 3 runs: **worst CLS 0** (18 loads); at `CPU=4`: **worst 0** (A3: 0.0119 once).
- By eye and by pixels: as above (videos, stills, the stacking check `shots/hero-*-{on,off}.png`).

### Unfinished

Nothing of A5. Left for others, as listed: the Malay section bar (`polish2-round10.spec.ts:16`, A2's list), the CSS
budget (139 B over until A7 deletes what Stream B still uses), Stream B's reveals and `ops-status`. Not done in A5 and
worth a look in A6/A7: the facilities groups' `h2` and the PlaceListing title stay still while their cards reveal
(only `SectionHeading` reveals headings); a heading reveal there would be a small change if the owner wants it.

### For A7: CSS kept because Stream B's files still use it

- `.reveal-group` (its `reveal-rise` rule, the trigger, the style-query and print entries; the `--reveal-i` nth-child
  rules stay for `stagger-in`): `flights/ops-status.tsx:158` (on the airport overview, the home's status card and the
  transit planner).
- `.arrive-flip` (keyframes, nth-child delays, the motion-ok rules, `[data-arrived]`, the style-query and print
  entries) and `useArrivedRows`: `flights/flight-board.tsx:157, 387` (B2/B3 remove them on their branch).
- Then the style-query block reduces to the network map's (`.network-route`, `.network-marker > *`), and `reveal-scope`
  stays for the map only (7.6). The mono and serif tokens wait for B's monogram (A2's list).

### Requests to Stream B

1. `flights/ops-status.tsx:158`: `<ul className="reveal-group …">` → `<Reveal as="ul" stagger className="…">` from
   `@/lib/motion` (it is a Client Component that renders `Reveal`, so the main gateway). Then A7 deletes `.reveal-group`.
2. Spec 7.4's reveals on your pages: the directory's letter groups below the fold, the outlet page's "More in
   {category}", the lounges grid, the credits sections. Use `<Reveal stagger>` (and `photo` with `revealPhoto` on a
   photograph's element or layer); never on the first screen's rows or tiles, never nested (a `SectionHeading` is
   already a reveal). `Card`'s `CardMedia` already carries `revealPhoto`.
3. Budget: `Reveal` now costs a route 2.1 to 3.5 KB of first load (Motion's animator, 5.9 KB, comes on demand), so
   the board and shop-dine have about 13.5 KB of their +16 KB left for `RouteMotion`, which A4 measured at +19.7 KB.
4. A Client Component that needs only `revealPhoto` (or another token) and renders no `Reveal` can import
   `@/lib/motion/tokens`, a module of constants and nothing else (A did so for `ui/card.tsx`, which your outlet card
   imports). Not measured against `@/lib/motion/client` for that case; the plain module cannot cost more.

## A6: proportion, every box of a grid the same size (spec 4, 10.3)

Builds of this working copy: `.next-r14a6base` (HEAD `cda83b2`, before any change: the "before" numbers, served on
3666), then `.next-r14a6` (three builds, port 3666: the code map's "after" measurement and the first test runs),
`.next-r14a6b` (port 3667) and `.next-r14a6c` (port 3668, the committed code: first-load JS, CSS, the route table and
the final test runs). Layout was iterated on `next dev -p 3667` (`.next-r14a6dev`). Nothing was left unfinished by A0 to
A5. The 13 pre-existing failures A2 listed (the Malay section bar, the floor plan's top on a phone, the e-mail domain
at 360 px and 125 %) are still there and still not this step's (see "Tests run").

### What changed

**Utilities** (`src/app/globals.css`). `slot-1/2/3` became one functional utility, `slot-*` (`min-height: calc(N *
1lh)`, the same output for 1 to 3), because measured copy needs more than three lines in several grids and spec 4.3
says to raise a reservation rather than cut text. A reservation may change with the breakpoint (`slot-6
min-[24rem]:slot-5 xl:slot-4`): a one-column phone list is as tall as its tallest card anyway (`grid-uniform`), so a
larger phone reservation costs no height and keeps the lines aligned. The utility also sets `vertical-align: top` on
a "Not published" mark that is the slot's only child (an inline-flex box 3 px below the baseline made one line 1.15
lines). `grid-uniform`, `card-uniform` and `clamp-1/2/3` are A1's, unchanged.

**One shared piece.** `src/components/common/all-details.tsx` (new): the "All details" disclosure **below** a grid of
summarised cards (spec 4.2.7), a server-renderable `<details>`, never inside a card (opening it there would grow the
whole grid).

**The grids** (every listed grid carries `data-proportion="<name>"`, which the new spec reads):

| # | Grid | File(s) | What the card is now |
|---|---|---|---|
| 1 | KLIA car parks | `parking/car-park-card.tsx`, `car-park-list.tsx` | Name (slot 3/2), kind and terminal, then three facts in slots: simulated space (the chip's own height), getting to the terminal ("Not published" in its slot), and the rate line, the one sentence the price matrix, concierge and FAQ use (round 4, 6.1.3), which is the daily maximum wherever a source gives one; the premium warning above the footer; official page, booking link, tag and date in the footer. `CarParkDetails` in "All details: bays, payment, features and what our sources say" below: bays, accessible bays, EV, payment, features, rate bands, free period, what our sources say |
| 2, 6 | Ways between terminals (transit page, transport page, and the transport page's "Inside the terminal") | `transport/transfer-card.tsx` (new, Server Components), `terminal-transfers.tsx`, `[airport]/transit/page.tsx` | One card on both pages: operator, name, one sentence (new content field `summary`, below), fare (figure only) and frequency in slots, official page and date in the footer. `TransferDetails` in "All details: description, hours, where to board, payment and access" below |
| 3 | Long layover | `transit/page.tsx` (`RestCard`) | Name, terminal, area, where ("Not published" in its slot), description, then the tag at the foot |
| 4, 5 | Leaving the airport; first flight late (and the simple transit page's notes) | `guides/fact-card.tsx` (`uniform` mode), `transit/page.tsx` | Title and body in slots, the provenance tag in a footer row (it sat beside or under the title by title length) |
| 9 | Facilities place lists | `facilities/place-listing.tsx` | Name `clamp-2` `data-clamp="listing"` (the link's accessible name already carries it whole and the floor plan shows it), terminal, level and side, hours ("Hours not published" in its line), then the location, the card's one free-length text, last, links at the foot |
| 10 | Facility cards | `facilities/facility-card.tsx`, `facilities-directory.tsx`, `facility-values.tsx` | Name, kind and terminal, the description's first sentence (`lede`, new in `src/lib/format.ts`, unit-tested), then location (level folded in), hours (without its note) and accessibility in slots; map and booking links and the tag in the footer. `FacilityDetails` in "All details: {group}" below each group: the whole description, hours with their note, who can use it, area, operator. A group whose hours a source gives in words reserves the longer hours slot |
| 11 | Help topics | `app/[lang]/help/page.tsx` | Icon, title (slot 2), the count on its own line, summary (slot 3) |
| 12 | Contacts (help and airport overview) | `help/contact-list.tsx`, `[airport]/page.tsx` | Label, number or address (never clamped; `overflow-wrap: anywhere`), note, each in a slot; sources at the foot |
| 13 | At a glance | `[airport]/page.tsx` | Label, value, note in slots |
| 14 | Leadership (Board, management, and the committees) | `corporate/leader-card.tsx`, `corporate/leadership/page.tsx` | Portrait 4:5, name and title in slots measured per grid (`grid="board" | "management"`), the appointment line kept (empty) where there is none, so the biography buttons of a row line up |
| 15 | Guides hub, related guides, the hub's next steps, a guide's airport notes | `guides/guide-card.tsx`, `guide-index.tsx`, `next-step-cards.tsx`, `guides/[topic]/page.tsx` | Every guide card: a 3:2 picture slot (the photograph, or the midnight band with its icon and pattern art), steps, title, summary; the words no longer sit on the photograph. One column count on the whole hub (no 2-column wide feature card, no 2-up groups), so every guide card is the same size |
| 16 | News (media centre and the corporate home's teasers) | `corporate/media-list.tsx` | The media centre is a 1/2/3-column grid of equal cards (was a list of rows): date and kind, topic, title, summary in slots, "Read more" and sources at the foot |
| 17 | Corporate facts (recognition, the network in 2025, how busy) | `corporate/fact-list.tsx` | Figure (slot 2, never clamped), label, note in slots; provenance at the foot |
| 18 | Map: places not on the plan | `map/map-explorer.tsx` | Name, kind, where, hours ("Hours not published" in its line) in slots; nothing clamped (these cards link nowhere) |
| 19 | My journey panels | `flights/my-journey.tsx` | `grid-uniform`: the two panels the same height, content at the top |
| – | Corporate section index | `corporate/section-index.tsx` | Spec 4.4 called it already uniform; it was in English (219 px) but not in Malay (210 to 230 px). Now `grid-uniform` with slots |

**Content and strings.** `src/content/types.ts`: `TransportOption.summary` (optional; one sentence for a summarised
card). `src/content/airports/kul.ts`: summaries for the KLIA train and free shuttle between the terminals and the
Aerotrain, in English and Malay. New strings, English and Malay (the Malay files' draft marking applies):
`transportPages.parking.allDetails`, `transportPages.terminals.allDetails`, `mapPages.facilities.allDetails`,
`common.labels.hoursNotPublished`.

**Tests.** `e2e/round14-proportion.spec.ts` (new), P-T1 to P-T7 on 14 pages (every grid above) and the board.
`e2e/transport.spec.ts:98` and `e2e/guides.spec.ts:205`: the shuttle's boarding points and Fast Track's "Not
published in our sources: what it includes" moved from the card into "All details" (spec 4.2.7, the behaviour
changed); each test now opens the disclosure and asserts the same text in the same section.

### Decisions and deviations (with reasons)

1. **Reservations are measured, per grid and per breakpoint**, in English and Malay at 320, 390 and 1440 px (a slot
   audit on the dev server, then the new spec on the build), and set to the longest text's line count: English pays
   Malay's longer lines (a late-flight answer is 8 lines in English and 10 in Malay at 1440). The alternative, a
   reservation per language, would need a `:lang()` variant on every slot; not worth it. The audit also read the
   other airports' pages built from the same components (Penang's car parks and facilities, Kota Kinabalu's and
   Kuching's transit and facilities): their longer texts raised three reservations, and the spec now reads three of
   them. Where one list's text is much longer than another's, the list chooses: a car-park list whose longest "getting
   to the terminal" runs over 60 characters (Penang's, up to 150) reserves 5 lines on a phone and 4 from 384 px,
   KLIA's 2; a facility group with hours in words reserves 10, 8 and 7 lines (320, 390, 1440), the others 2 and 1;
   a facility group's "Location" reserves 1 line when its longest is 30 characters or fewer, 3/2 up to 60, else 4/3/4
   (a group of "Not published" locations had 4 empty lines at 1440 before this).
2. **Media slots only where there are pictures.** Spec 4.4 asks for "media 3:2" on grids 3 (layover) and 10
   (facility cards); the content has no photograph of any rest place or facility, and a 3:2 slot holding an icon would
   add about 230 px to every card at 390 px (the facilities page was cut from 15,451 px in round 6). Grid 15 has its
   3:2 slot on every card, as specified.
3. **Facility cards show the description's first sentence** (`lede`), the whole description is in "All details"
   below the group. Descriptions run from 74 to 452 characters (Lost & Found, Fast Track); in full, every card of a
   group would have reserved up to 18 lines at 320 px. The hours' note went with it; the facility's kind mark went
   too (the kind is the line under the name and the group's heading), which gave the name the card's width.
4. **Car parks: the third key fact is the rate line**, not a bare "daily maximum": it states the daily maximum
   wherever a source gives one and says plainly when none is published or verified, and it keeps "one fact, one
   answer" with the matrix, the concierge and the FAQ (`ask-round4.spec.ts` and `polish-round5.spec.ts` read it on
   the card).
5. **Grids 2 and 6 share one card**, 2 facts (fare, frequency) plus a one-sentence summary, against 4.4's "2 facts"
   and "3 facts": the same two services on two pages now look the same. Boarding points went to "All details"
   (two notes per service, 4 to 6 lines). The cards are Server Components: a client version cost the transit route
   4.2 KB of first-load JavaScript (191.9 KB, over spec 7.3's round-13 + 6 KB) and the server one 0.4 KB.
6. **Only listing names clamp.** Grid 9's names (`clamp-2`, with the full name in the link's accessible name and on
   the floor plan). The kind-and-terminal line under them is a slot, not a clamp. Grid 18's names are slots: those
   cards link nowhere, so nothing on them may clamp (spec 4.3).
7. **The free-length text goes last.** In the place lists the location (one to five lines) follows the hours, so a
   short location leaves its space at the foot of the card, not in the middle.
8. **Guide scopes left the cards** ("Antarabangsa · Domestik · Berlepas · Ketibaan" took four lines at 320 px); the
   hub's scope filter and each guide's header still show them. The hub's "Start here" pill sits on the picture.
9. **The media centre became a grid** (spec 4.4: 1/2/3 columns), so its summaries reserve 11 lines at 1440 and 15 at
   320 px (the longest, in Malay). Shorter summaries leave white space under them, above "Read more".
10. **Grid 20 (transport options, P2) is not built.** The planner's card carries the C-02 touts warning beside
    taxis and e-hailing, the dated fare timeline ("Changes to RM 65 on 1 January 2027") and the coupon counters,
    which `transport.spec.ts:39, 60, 125` and the touts rule require on the card. Summarising it to 4.4's "mode,
    title, 3 facts, price, footer" moves safety copy off the card: that is a design decision for A7 with the owner,
    not a proportion fix. Left as it is (315 to 683 px at 390), listed below.

### Measurements: the code map's method, before and after

`measure.cjs` of the code map, copied to the scratch folder (`r14/build/a/a6/scripts/`; only its base URL and an
optional page list differ), 31 pages, 390 x 844 and 1440 x 900, en and ms, reduced motion, after a full scroll.
Cells: box heights in px within the grid, min to max (Δ = max minus min; "row" = worst difference between boxes
side by side). The grid count where a page has several (13 place-list groups).

| # | Grid | en 390 before → after | en 1440 before → after | ms 390 before → after | ms 1440 before → after |
|---|---|---|---|---|---|
| 1 | Car parks | 760–999 (Δ239) → 643 | 660–761 (row 101) → 445 | 826–1019 → 643 | 660–801 (row 141) → 445 |
| 2 | Transit: between the terminals | 506–552 → 561 | 332–378 (row 46) → 387 | 504–612 → 561 | 352–418 (row 66) → 387 |
| 3 | Transit: long layover | 272–388 → 399 | 224–316 (row 92) → 379 | 292–408 → 399 | 244–336 (row 92) → 379 |
| 4 | Transit: leaving the airport | 152–280 → 290 | 112–220 (row 108) → 230 | 178–280 → 290 | 112–220 (row 108) → 230 |
| 5 | Transit: first flight late | 260–280 → 372 | 260–280 (row 20) → 352 | 322–362 → 372 | 322–342 (row 20) → 352 |
| 6 | Transport: between the terminals | 353–368 → 525 | 331–346 (row 15) → 387 | 368 → 525 | 331–346 (row 15) → 387 |
| 9 | Place lists (13 grids) | 147–219, worst grid Δ56 → 188–260, every grid Δ0 | 147–219, Δ40 → 188–260, Δ0 | 163–255, Δ68 → 220–280, Δ0 | 163–235, Δ68 → 204–260, Δ0 |
| 10 | Facility cards (first group; 1440: each group; final build) | 443–473 (Δ30) → 512 | 573–578 (Δ5); lounge 653, rest 494, assistance 635, calm 622, other 646 → 540, 540, 508, 468, 500, 600 | 473–493 → 512 | 578–598 (Δ20) → 540 |
| 11 | Help topics | 164–204 → 246 | 218–238 (rows) → 254 | 164–204 → 246 | 238–258 → 254 |
| 12 | Help contacts | 130–196 → 232 | 178–184 → 220 | 130–212 → 232 | 184–198 → 220 |
| 12 | Airport contacts (KLIA) | 79–154 (Δ75) → 160 | 140–142 → 160 | 79–160 → 160 | 142–160 → 160 |
| 13 | At a glance (KLIA) | 92–132 → 132 | 140 → 156 | 92–108 → 132 | 156 → 156 |
| 14 | Board of Directors | 356–393 → 435 | 401 → 443 | 350–388 → 429 | 395 → 437 |
| 14 | Management team | 396–477 → 523 | 427–485 → 531 | 392–491 → 517 | 419–499 → 525 |
| 14 | Board committees | 142–204 → 204 | 162–204 → 204 | 142–204 → 204 | 184–204 → 204 |
| 15 | Guides hub "Before you fly" | 280–448 → 461 | (photo feature) → 490 | 280–448 → 461 | → 490 |
| 15 | Guides hub "Borders and arriving" | 322–448 → 461 | 416 → 490 (620 in the first A6 build, before one column count) | 344–448 → 461 | 416 → 490 |
| 15 | Guides hub "Travelling with extra needs" | 280–326 → 461 | 376 → 490 | 280–346 → 461 | 392 → 490 |
| 15 | Hub next steps | 244–264 → 290 | 260 → 286 | 244–264 → 290 | 260 → 286 |
| 15 | Related guides (baggage) | 280–448 → 461 | 416 → 426 | 280–448 → 461 | 416 → 426 |
| 16 | Media centre | 290–515 (rows) → 458 | 217–292 → 454 (3 columns) | 339–565 → 458 | 217–317 → 454 |
| 17 | Recognition (about) | 186–218 → 302 | 190–206 → 318 | 210–238 → 302 | 214–234 → 318 |
| 17 | The network in 2025 (corporate) | 182–250 → 294 | 266 → 310 | – | – |
| 18 | Map: not on the plan | 167–227 → 292 | 155–215 → 280 | 167–227 → 292 | 155–215 → 280 |
| – | Corporate section index | 210 → 230 | 218 → 238 | 210–230 → 230 | 218–238 → 238 |
| 20 | Transport options (not built) | 315–683 | 531–655 | 330–683 | 550–695 |

Every box of every listed grid is now the same height (Δ0) and width at both widths in both languages; a slot audit
of the 29 grids at 320, 390 and 1440 px found no slot over its reservation. The cost is height: a grid is as tall as
its tallest box, so the short boxes grew to it and reserved lines stand empty under short titles and summaries; boxes
shrank where cards were summarised (car parks 999 → 643 px at 390 and 761 → 445 at 1440; facility groups at 1440 by
46 to 167 px, the rest area group grew 14). The heaviest are the media
centre (14 cards of 458 px at 390, 6,619 px for the list) and the management team (531 px tiles at 1440: the
longest name takes 4 lines in a 190 px tile).

**First-load JavaScript** (`scripts/qa/first-load-js.mjs`, gzip -9, final build against A5's): transit 187.7 →
188.1 KB, parking 196.2 → 196.7, facilities 188.8 → 189.1, transport 196.2 → 196.1, guides 173.2 → 172.6 and a guide
175.0 → 174.5 (the guide card no longer imports `MediaCard`), every other route within ±0.1 KB (the `lede` helper and
the new i18n keys). All within spec 7.3 (for example round-13 transit 185.4 KB + 6 KB). No route crosses 170 KB that
was under it.

**First-load CSS**: 41,833 B gzip (41,244 + 589), A5 41,406 B: **+427 B** (the slot utilities with their breakpoint
variants and the cards' new classes), 566 B over the 40.3 KB end-of-round budget, which A7 meets by deleting the old
reveal block, `arrive-flip` and the serif and mono tokens (several KB, A1's list).

**Route table**: identical to the base build's, marker for marker (A-T12).

### Screenshots looked at (by eye, `r14/build/a/a6/shots/{before,after,final}/`)

Element captures of every grid, before and after, at 390 and 1440 in English and Malay (100 and 106 files): car parks
(1440 en, 390 ms), transfers (1440 en, ms), layover (1440 ms), late (1440 en), place lists (1440 ms), facility cards
(390 ms, 1440 ms), help topics (1440 ms), glance (390 ms), management (1440 en), guides hub (1440 en), media centre
(1440 en), map's unplaced places (1440 ms). Boxes equal and lines aligned in every one. What the eye found and what
changed because of it: the place lists' gap between a short location and the hours (decision 7); the "Borders"
group's two 590 px guide cards beside 390 px ones (one column count); the section index's empty second title line
(slot 1). What stays and is the price of equal boxes: space under short summaries and titles where a neighbour's is
long, three "Not published" lines on facilities that publish nothing, and four-line names in a few leadership tiles.

### Tests run

- `npx tsc --noEmit`: 0 errors. `npx eslint`: 0 problems. `npx vitest run`: **66 files, 993 passed, 1 skipped** (A5: 990;
  the three new `lede` tests in `src/lib/format.test.ts`).
- `e2e/round14-proportion.spec.ts` (new) on the A6 build, desktop project (it sets its own viewports; skipped in the
  phone project by design): **43 passed** (14 pages x P-T1/P-T3/P-T4/P-T6/P-T7, P-T2 and P-T5, plus the board's P-T7),
  13.0 min. Re-run on the final build with 17 pages: 52 of 52, below.
- Existing specs on the final build, both projects, 2 workers (the files whose pages this step changed, and the
  round-14 specs): see the totals below. Five tests failed for one reason that is A5's, not A6's, and are now
  robust: a test acted on a block while A5's `Reveal` was settling it into place or while the page drew a list
  again, and either a click landed beside its target or axe read text mid-fade at a lower contrast.
  `access-round6.spec.ts:235` (the planner card's disclosure: the click is sent once the list's reveal is `done`),
  `polish-round5.spec.ts:78` (axe once the car-park grid's reveal is `done`: opening the sources jumps past the
  cards, which then fade up for about a second), `map.spec.ts:195` (axe once every block in the window is `done`;
  the "Show on map" click retried until the map opens, since clearing the filters draws the groups again) and my own
  `guides.spec.ts:204` ("All details: Other" opened until its text shows: the directory is drawn again once it has
  read its URL). The reveal and re-draw were there before A6 (A5 did not run these files); each test asserts what it
  did before. Re-run after the change, both projects, repeated: **20 passed, 0 failed** (map and parking 3 times
  each: 12 of 12; the disclosure twice: 4 of 4; Fast Track twice: 4 of 4).
- Final runs on `.next-r14a6c` (port 3668, the committed code; no source or test file changed after it was built),
  2 workers, 26 spec files in all:
  - Desktop, `round14-proportion`, `round14-type`, `screens-round13`, `services-redesign2`, `smoke`, `transport`,
    `trust`, `verify-round6`, `shell`: **170 passed, 2 failed** (20.6 min). `round14-proportion.spec.ts`: **52 of 52**
    (17 pages x P-T1/P-T3/P-T4/P-T6/P-T7, P-T2 and P-T5, plus the board's P-T7; three more pages than the first run:
    `/pen/parking`, `/pen/facilities`, `/bki/transit`, added when the slot audit found other airports' longer texts).
  - Desktop, `access-round6`, `ask-round4`, `corporate`, `guides`, `handoffs`, `layout-round4`, `map`,
    `pages-round11`, `polish-round5`, `round14-motion`: **209 passed, 4 skipped, 2 failed** (5.0 min).
  - Phone, `transport`, `polish-round5`, `ask-round4`, `guides`, `handoffs`, `layout-round4`, `map`, `verify-round6`,
    `services-redesign2`, `corporate`, `smoke`, `access-round6`, `pages-round11`, `screens-round13`, `trust`,
    `round14-type`, `round14-motion`: **285 passed, 11 skipped, 4 failed** (7.4 min).
  - The 8 failures are all on A2's pre-existing list, with A2's values: `layout-round4.spec.ts:60` and `:112` (both
    projects), `screens-round13.spec.ts:65` ms (the phone board's fourth row ends at 816.5 px against 786, exactly A2's
    figure; F-T13, Stream B's) and `:160` ms (the Malay bottom-bar label "Penerbangan" wider than its item at 125 %
    text), both projects. The last two are `:64` and `:155` in A2's and A3's tables (A3 added lines above them).
    `polish2-round10.spec.ts:16` (9 tests, desktop, pre-existing) is not in these files; it failed identically in the
    earlier run on build a6 and does not touch a grid this step changed.
  - Earlier runs on builds a6 and a6b were stopped part-way when a fix went in (their partial logs are in the scratch
    folder): they found the five timing-sensitive tests above, and once, under load from both streams' runs,
    `round14-motion.spec.ts:414` M-T6 on `/en/kul` (the grid's reveal finished 1,128 ms after it started, against the
    test's 1,100 ms limit: A5's timing, 7 of 8 passed when re-run alone). On the final build it passed in both projects.
- `npx tsc --noEmit` 0 errors, `npx eslint` 0 problems and `npx vitest run` **66 files, 993 passed, 1 skipped** again
  at the end, with the machine idle. (Earlier, while both streams' e2e runs loaded the machine to a load average of
  12.7, `concierge/engine.test.ts`'s property test timed out at its 5 s limit, as in A5's loaded runs; alone, 68 of 68
  passed.)

### Unfinished

- **Grid 20, transport options (P2)**: not built, for the reason in decision 10. For A7: a summarised planner card
  (rank, mode, name, fare today and journey time, frequency, footer) with the touts warning kept on taxi and
  e-hailing cards as a reserved line, and the timeline, hours, boarding and payment in "All details" below the list;
  `transport.spec.ts:39, 60, 125` and `polish-round5.spec.ts:159, 170, 205` need the matching edits.
- **Facility groups on a phone**: with no filter, a group shows its first card and keeps the rest behind "Show N
  more" (round 6). The cards behind it are their own uniform grid, equal among themselves but not to the first card
  when their texts differ. One grid with the extra cards hidden until asked would make them equal too; it changes the
  round-6 disclosure (find in page, no-JavaScript reading), so it is left for A7 with the owner's view.
- Carried, not A6's (A2's list): `polish2-round10.spec.ts:16` (the Malay section bar, 9 tests), `layout-round4.spec.ts:60`
  (the floor plan's top on a phone) and `layout-round4.spec.ts:112` (the contacts' e-mail domain at 360 px and 125 %
  text in Malay: the address now wraps anywhere instead of `break-all`, which is spec 4.4's rule for e-mail
  addresses, and "malaysiaairports" still breaks inside the word at that width; a fix is a layout decision, such as
  dropping the icon column on a phone or breaking only after "@").
- The CSS budget (566 B over until A7 deletes the old reveal CSS and the serif and mono tokens).

### Requests to Stream B

1. **P-T7 reads the board.** `round14-proportion.spec.ts` checks that no time, gate or price on the board is clamped
   or cut at 320, 390 and 1440 px and at 125 % text. It selects rows by `[data-flight-row]` (your B2) or, until your
   branch is merged, `main [data-flight-id]`; please keep `data-flight-row` on each row.
2. **Your grids in the same test.** Lounges (grid 7) and the directory (grid 8) are yours: if you put
   `data-proportion="lounges"` and `data-proportion="directory"` on their grids, A7 adds `/en/kul/lounges` and
   `/en/kul/shop-dine` to the spec's page list and the same seven checks run on them (equal boxes, `grid-auto-rows:
   1fr`, slots within their reservations, every `clamp-N` with `data-clamp="listing"` and its full text in the
   card's link). The lounges page already shows A's `PlaceListing`, now uniform (`place-list`).
3. **Grid 19's two cells are yours.** `ParkedCarCard` and `SavedPlaces` now stretch to one height on My journey
   (`grid-uniform` in `my-journey.tsx`); their content stays at the top. A `self-start`, `h-fit` or fixed height on
   either root would break P-T1 on `/journey`.
4. For information: `TransportOption` has a new optional `summary` (one sentence for a summarised card); the
   `slot-*` utility now takes any whole number (`slot-5`, `min-[24rem]:slot-4`) and keeps a lone "Not published"
   mark on one line.

## I1: merge and integrate (8 December 2026)

Stream B's branch `r14-b` merged into this one (`git merge --no-edit r14-b`, merge commit `c7fb504`): **no
conflicts**, because no file was changed by both streams since their common base `319b95c`. Then B's A7 list,
every request to Stream A in both logs, every unfinished item, the design-system page and the two design
documents. Builds `.next-r14i1` (the candidates and, rebuilt after each late fix, the final one; port 3680),
`.next-r14i2` and `.next-r14i3` (measurement variants, same port in turn); `.next-r14i0` is A6's head (`c56f0e2`,
exported into a scratch copy) for the "A6" column of the first-load JS table.
Commits: `058cbd2` (the integration), then this log and `docs/qa/fixes/round14.md`.

### Files

| File | Change |
|---|---|
| `src/fonts/index.ts`; `src/fonts/fraunces-latin-opsz-{normal,italic}.woff2`, `geist-mono-{basic,latin}-wght-normal.woff2` | Only Inter is left (`fontVariables = fontSans.variable`); the four retired files are deleted (**186,368 B** out of the repository: Fraunces 67,304 + 81,520, Geist Mono 14,416 + 23,128) |
| `src/app/globals.css` | Deleted: `--font-serif`, `--font-display`, `--font-mono` (with their feature and variation settings), `type-serif-xl/lg/md`, the `.reveal-group` block (trigger, nth-child delays, style-query and print entries), `arrive-flip` (keyframes, delays, `[data-arrived]`, style-query and print entries), `hazard-stripes` (and its forced-colours rule), the `pattern-rebung` tokens, utilities and forced-colours entries. `--font-*: initial` drops Tailwind's default serif and mono families, so `font-serif` and `font-mono` generate nothing. `--spacing-row-board-narrow` **8.625rem** (B2 request 1) with the 17rem/58rem comment and the container-descendant note on `--row-h` (B2 request 2, B4 request 7). Both reduced-motion blocks zero `--duration-crossfade` and `--duration-flash` (B6 request 3). `@source not` for `*.test.ts(x)` (class names quoted in tests were generated as CSS). The page-wide `main:has(…) :is(…)` rules are replaced (below, F-T12) |
| `src/design-guards.test.ts` | `ENFORCED = true`: the T-9 guard (gold labels, eyebrows, ornaments, serif, mono, off-scale sizes) runs over all of `src/`: **0 hits** |
| `src/lib/i18n/en.ts`, `ms.ts` | **180 unused keys per language** deleted (a TypeScript AST scan of every static key and template-key prefix in `src/`, then an AST remover, so values and comments around them stay intact), B's list among them: `flights.board.origin`, `.destination`, `.earlier`, `.earlierShort`, `.later`, `flights.search.viewFlight`, `nav.concierge`. New: `shellExtras.bottomBar.flights` ("Flights" / "Pener­bangan", draft), the design-system copy below |
| `src/lib/i18n/features/flights.ts` (B's) | **33 unused `flightPages` keys** deleted with the same scan: B9's ten leftovers (`title`, `board.filtersLabel`, `board.terminalLabel`, `board.allTerminals`, `detail.lead`, `detail.checkInOpens`, `detail.checkInCloses`, `timeline.unavailable`, `timeline.journeyOver`, `alerts.body`), `look.exploreKicker` (A2 request 5) and 22 more |
| `src/components/shell/sections.test.ts` | The `ms.nav.concierge` assertion goes with the key (the concierge's label is `shellExtras`' since round 6) |
| `e2e/access-round6.spec.ts`, `trust.spec.ts`, `smoke.spec.ts`, `polish2-round10.spec.ts`, `services-redesign2.spec.ts` | B's A7 table: `access-round6:159` (en, ms), `:171` (390, 1440) and `:291` deleted with a pointer to their replacements in `round14-board.spec.ts`; `trust:132` reads `[data-flight-row]`; `smoke:102` reads the row's link name (`MH 123, Malaysia Airlines, to … (XXX), …`, spec 5.7); `polish2:93` (item 15, `arrive-flip`) deleted for F-T14 with its `flipping` helper; `services-redesign2:44` rewritten for the logo plate (every plate image a `/_next/static/media/*.svg` with `alt=""`, the Eraman plate in type) |
| `e2e/round14-type.spec.ts` | `PAGES` adds B's board (en, ms), directory (en, ms), outlet page, lounges and credits: 19 pages (A2's list) |
| `e2e/round14-proportion.spec.ts` | `LISTED` adds `/kul/lounges` (grid 7) and `/kul/shop-dine` (grid 8, every letter group a grid) (A6 request 2). Three corrections from running them, each to spec 4.3's own table, which the test had read more narrowly because A's grids had no such case: a one-line meta of listing data ("Cafe · T1 · After security", `clamp-1`) is exempt from the link-name check ("each part is repeated on the target"); a heading that is a listing name (`data-clamp="listing"`, the lounge cards) may clamp like any listing name, while curated titles still never do; an e-mail address must look like one (`name@domain.tld`), so the mall's own spelling "gateway@klia2" is not an essential value |
| `e2e/round14-board.spec.ts` (B's) | "One Demo marker in every view" counts what is under the sticky section pill bar as covered too: with the alert strip on, the board's banner sat 10 px under the bar at one scroll position (the replaced round-13 test had the same rule for the header only) |
| `src/components/flights/flight-board.tsx` (B's) | `row-h-narrow @min-[17rem]/board:row-h-stacked @min-[58rem]/board:row-h-wide` (the token now holds the measured 8.625rem; B set it inline); `STATE_ROW` 7.125rem |
| `src/components/flights/flight-board-explorer.tsx` (B's) | `data-owns-fragment` on the board's root (B4 request 4) |
| `src/components/flights/ops-status.tsx` (B's) | `reveal-group` → a plain list (the A5 request was `Reveal`; see decision 4) |
| `src/components/commerce/outlet-directory.tsx`, `src/app/[lang]/[airport]/lounges/page.tsx` (B's) | `data-proportion="directory"` / `"lounges"` on the grids (A6 request 2) |
| `src/components/commerce/lounge-card.tsx` (B's) | The "where" and "who may use it" facts reserve three lines below `lg` (`slot-3 lg:slot-2`): on a phone "Contact Pier, International Departures, Level 2, near Gate G" and the Malay "access not published" line take three (P-T3). The name clamps only when the card has its floor-plan link (whose label carries the full name, spec 4.3); Kepler, DaySleeper and Travel Club have no link, so their names reserve the same lines (`slot-3 lg:slot-2`) and show whole (P-T5 found them clamped under text spacing with no link to the full name) |
| `src/components/shell/route-focus.tsx` | A page that owns fragments naming no id marks its root `data-owns-fragment`; RouteFocus then leaves focus to the page and moves to the `h1` only if, 1.5 s later, focus is still on `<body>` or on an element with no box (B4 request 4) |
| `src/components/common/breadcrumbs.tsx`, `src/lib/seo/schemas.ts`, `seo.test.ts` | BreadcrumbList items drop the query and fragment (`…/flights`, not `…/flights?dir=d#…`) (B4 request 5), with a unit test |
| `src/components/ui/segmented-control.tsx` | The hint keeps the segment's full colour (no `opacity-80`) (B6 request 2) |
| `src/lib/motion/reveal-engine.ts` | The hand-back reads the `style` attribute before removing it (decision 9: M-T6) |
| `src/lib/motion/index.ts` | No longer re-exports `RouteMotion`, `useMotionReady`, `m`, `AnimatePresence`, `LayoutGroup` (they come from `@/lib/motion/client`): see measurements |
| `src/components/home/departing-now.tsx` | The row link's name is the board's (`flightRowName`, spec 5.7: "MH 2626, Malaysia Airlines, to Penang (PEN), …"), not "View flight status" (B2 request 6) |
| `src/components/common/address-text.tsx` (new), `help/contact-list.tsx`, `app/[lang]/[airport]/page.tsx` | E-mail and web addresses (the `mailto:` and external contact links) break after `@`, `/` and `.` only, at the last opportunity that fits, never inside a word (pre-existing `layout-round4:112`; decision 10) |
| `src/components/map/map-explorer.tsx` | On phones the terminal switch reads "T1 · T2" (the full name stays for screen readers), so it shares the title's row and the plan starts 48 px higher (pre-existing `layout-round4:60`) |
| `src/components/airport/section-nav.tsx` | Pills `lg:px-2.5` (from 3): the Malay section bar fits at 1280, 1440 and 1920 px on the longest airports (pre-existing `polish2-round10:16`, 9 cases) |
| `src/components/shell/mobile-bar.tsx` | The bottom bar's flights label is `shellExtras.bottomBar.flights` with a soft hyphen in Malay ("Pener-bangan" at 125 %) (pre-existing `screens-round13:160`) |
| `src/components/shell/site-header.tsx` | The utility strip's "Corporate site" link from `lg` only: at 768 px the Malay strip and the 14 px banner label did not fit one row and "Prototaip konsep, bukan rasmi" wrapped (carried from A3). The link stays in the menu and the footer |
| `src/components/facilities/facility-card.tsx`, `facilities-directory.tsx` | Below `md` the card footer is two reserved rows (links 44 px, meta 32 px, each kept when any card of the group has it), so the first card of a phone group and the cards behind "Show N more" (their own grid) are the same height (A6 unfinished item 2, without changing the round-6 disclosure) |
| `src/components/art/patterns.tsx`, `ui/separator.tsx`, `design-system/showcase.tsx`, `corporate/careers/page.tsx`, `home/home-sections.tsx` | The pucuk rebung rule is retired (spec 2.6: no gold rule): `RebungRule`, the `rebung` and `gold` Separator variants, the careers band and the specimens go |
| `src/components/platform/assets/render-brand-assets.mjs`, `src/app/[lang]/opengraph-image.png` | The share image is set in Inter only, without the gold dash, sentence-case foot; re-rendered (the icons did not change) |
| `src/components/design-system/board-sample.tsx`, `directory-sample.tsx` (new), `foundations.tsx`, `copy.ts`, `src/app/[lang]/design-system/page.tsx` | Specimens: the board's airline plates (AK, JL, SQ, MH at both sizes on the board surface, with a link to the live board), the directory's logo plates (KFC, McDonald's, and the Eraman plate in type), an "Equal boxes" group (`grid-uniform`, `slot-N`) and "Labels without ornaments"; the motion token list matches `tokens.ts`. Both specimens are Server Components (decision 5). en + ms (draft) copy |
| `docs/design/design-system.md`, `docs/design/direction.md` | Version 2.3: type (one family, the scale, tabular figures), labels without ornaments, motion (Motion, `Reveal`, `RouteMotion`, tokens, the reduced-motion rules), and new sections 20 alert strip, 21 equal boxes, 22 flights board, 23 shops directory and logos; direction's history, gold rule, "stop doing" and v2.3 additions |

### Decisions

1. **F-T12 and the `:has()` rules (lead decision of 17:30).** `main:has([data-airport-chrome='full']) :is(…)` and
   `main:has([data-flight-page]) :is(…)` hid the compact airport bar; their subject was a descendant of `<main>`
   behind a descendant combinator, so every insertion in `<main>` invalidated its whole subtree. The bar is a
   sibling before `[data-airport-page]`, so one rule with the bar as subject does the same:
   `:is([data-airport-chrome='compact'], [data-airport-header-skeleton]):has(~ [data-airport-page] :is([data-airport-chrome='full'], [data-flight-page]))`.
   The two `main [data-airport-page]:has([data-flight-page])` rules (the sticky offset) and
   `html:has([data-airport-tabs])…` stay: their subject is the element itself (no descendant combinator after the
   `:has()`), and the recalculation counts below show no page-wide restyle left. B suggested a server-set
   attribute instead; the sibling rule does the same with no new data passed between the airport layout and its
   pages and no change to the server markup.
2. **ROW_CHUNK.** Three rows per frame instead of five was measured (5 runs) and was no better (below); B's 5 stays.
3. **Dictionary scan.** Removed only keys no static key and no template prefix in `src/` can reach; the scan
   listed `nav.concierge` and the design-system's round-13 board headers too. The same scan found nothing
   unused in the other feature dictionaries that was not already on a list.
4. **`ops-status`, no `Reveal`.** The list sits on the airport overview, the home's status card and the transit
   planner, often in or near the first screen; its rows are skeletons until the client fills them, and a
   reveal would hide them first (spec 7.4: never hide what may be in the first viewport). As a Client Component
   rendering `Reveal` it also cost the flights and journey routes about 2 KB; a plain list costs nothing.
5. **Design-system specimens are Server Components.** A live `FlightBoard` and `OutletTile` put the route at
   235.1 KB first load (+10.4 KB); server-rendered `AirlineMark` and `LogoPlate` show the same plates at 224.0 KB.
6. **`@/lib/motion` barrel.** After the merge every Reveal page carried `RouteMotion`'s client code (+11.7 KB);
   the barrel now exports only what a page that renders `Reveal` needs.
9. **M-T6 and an empty `style=""`.** On the final build M-T6 failed on `/en/help` and `/en/kul` in both projects
   (not load, as first thought): after the reveal the cards carried `style=""`. Traced in the test: the reveal
   removes its three properties and then the attribute, and nothing writes afterwards; the cause is Chromium's
   lazy style attribute. Once Motion's `onfinish` has set the final values through the CSSOM, the attribute is
   out of date, `removeAttribute('style')` finds nothing to remove, and the next read serialises the empty
   inline style into `style=""` (reproduced in a blank page: remove the properties, `removeAttribute`, read:
   `""`; read first: `null`). The engine now reads the attribute before removing it (`reveal-engine.ts`,
   `finish`). Nothing visible changes; the cards end as the server sent them.
10. **Addresses.** The first `AddressText` made the part after `@` one unbreakable block; at 320 px that took
   three lines ("info@" / "malaysiaairports." / "com.my") in a two-line slot (P-T3). Break opportunities after
   every `@`, `/` and `.` let the line end at the last one that fits: two lines, no word split.
7. **Logos (privacy).** The fetch used the same plain client name as Stream B; the User-Agent with the
   repository URL approved for Wikimedia was not sent (the session's privacy rule keeps project details out of
   outside requests unless the owner asks in person).
8. **B's files edited here** (all for integration, each above): `flight-board.tsx`, `flight-board-explorer.tsx`,
   `ops-status.tsx`, `outlet-directory.tsx`, `lounges/page.tsx`, `lounge-card.tsx`, `features/flights.ts`,
   `round14-board.spec.ts`.

### Measurements

**Route table (A-T12).** The final `.next-r14i1`: 218 lines, 167 routes with a marker (102 `○`, 50 `◐`, 8 `ƒ`,
7 `●`), identical to A0's round-13 build log route by route (`diff` empty); the earlier candidates were too.

**First-load JavaScript** (`scripts/qa/first-load-js.mjs`, gzip -9, KB). Round 13 is the code map's `4d794e4`;
A6 is A6's head built here; "merge" is `c7fb504` as merged; budget is round 13 + 6 KB (content) or + 16 KB (board,
directory), D-13:

| Route | Round 13 | A6 | Merge `c7fb504` | **I1** | I1 − round 13 | Budget (7.3) | 170 KB (E-03) |
|---|---|---|---|---|---|---|---|
| `/[lang]/[airport]/flights` | 204.7 | 207.3 | 235.6 | 235.2 | +30.5 | **over by 14.5** | over |
| `/[lang]/journey` | 224.7 | 225.0 | 231.2 | 231.2 | +6.5 | **over by 0.5** | over |
| `/[lang]/[airport]/shop-dine` | 202.0 | 204.5 | 229.6 | 228.6 | +26.6 | **over by 10.6** | over |
| `/[lang]/design-system` | 219.2 | 222.9 | 235.1 | 224.0 | +4.8 | within | over |
| `/[lang]/[airport]/map` | 209.8 | 213.0 | 224.5 | 213.3 | +3.5 | within | over |
| `/[lang]/[airport]/flights/[flightId]` | 205.3 | 205.5 | 209.1 | 209.2 | +3.9 | within | over |
| `/[lang]/[airport]` | 200.1 | 202.6 | 218.1 | 206.0 | +5.9 | within | over |
| `/[lang]` | 199.6 | 201.7 | 217.9 | 205.5 | +5.9 | within | over |
| `/[lang]/search` | 193.9 | 194.1 | 197.4 | 197.5 | +3.6 | within | over |
| `/[lang]/[airport]/transport` | 193.2 | 196.1 | 207.8 | 196.0 | +2.8 | within | over |
| `/[lang]/[airport]/parking` | 192.8 | 196.7 | 208.1 | 195.7 | +2.9 | within | over |
| `/[lang]/privacy` | 190.1 | 192.3 | 203.7 | 192.4 | +2.3 | within | over |
| `/[lang]/[airport]/facilities` | 185.4 | 189.1 | 200.4 | 189.0 | +3.6 | within | over |
| `/[lang]/[airport]/transit` | 185.4 | 188.1 | 200.4 | 188.2 | +2.8 | within | over |
| `/[lang]/[airport]/shop-dine/[outlet]` | 183.2 | 183.4 | 199.1 | 187.3 | +4.1 | within | over |
| `/[lang]/concierge` | – | 186.0 | 186.0 | 186.1 |  |  | over |
| `/[lang]/airports` | 181.7 | 184.1 | 196.6 | 184.2 | +2.5 | within | over |
| `/[lang]/[airport]/lounges` | 182.8 | 185.2 | 194.2 | 182.5 | -0.3 | within | over |
| `/[lang]/help/[topic]` | 179.9 | 182.1 | 194.2 | 182.4 | +2.5 | within | over |
| `/[lang]/accessibility` | 178.4 | 180.6 | 192.3 | 180.7 | +2.3 | within | over |
| `/[lang]/notices` | 174.1 | 176.6 | 188.7 | 176.7 | +2.6 | within | over |
| `/[lang]/guides/[topic]` | 172.8 | 174.5 | 186.4 | 174.6 | +1.8 | within | over |
| `/[lang]/help` | 171.3 | 174.0 | 185.7 | 173.7 | +2.4 | within | over |
| `/[lang]/offline` | – | 173.6 | 173.6 | 173.7 |  |  | over |
| `/[lang]/guides` | 170.9 | 172.6 | 184.5 | 172.7 | +1.8 | within | over |
| `/[lang]/corporate/about` | 170.3 | 172.6 | 184.5 | 172.6 | +2.3 | within | over |
| `/[lang]/corporate/leadership` | 170.0 | 172.2 | 184.1 | 172.3 | +2.3 | within | crosses (D-13) |
| `/[lang]/corporate/business` | 169.7 | 171.9 | 183.8 | 172.0 | +2.3 | within | crosses (D-13) |
| `/[lang]/about-this-prototype` | 169.7 | 171.9 | 183.7 | 172.0 | +2.3 | within | crosses (D-13) |
| `/[lang]/corporate/careers` | 169.4 | 171.7 | 183.3 | 171.8 | +2.4 | within | crosses (D-13) |
| `/[lang]/corporate/contact` | 169.4 | 171.7 | 183.3 | 171.8 | +2.4 | within | crosses (D-13) |
| `/[lang]/corporate/governance` | 169.4 | 171.7 | 183.3 | 171.8 | +2.4 | within | crosses (D-13) |
| `/[lang]/corporate/network` | 169.4 | 171.7 | 183.3 | 171.8 | +2.4 | within | crosses (D-13) |
| `/[lang]/corporate/news/[slug]` | 169.4 | 171.7 | 183.3 | 171.8 | +2.4 | within | crosses (D-13) |
| `/[lang]/corporate/news` | 169.4 | 171.7 | 183.3 | 171.8 | +2.4 | within | crosses (D-13) |
| `/[lang]/corporate` | 169.4 | 171.7 | 183.3 | 171.8 | +2.4 | within | crosses (D-13) |
| `/[lang]/corporate/sustainability` | 169.4 | 171.7 | 183.3 | 171.8 | +2.4 | within | crosses (D-13) |
| `/[lang]/credits` | 170.4 | 170.5 | 170.6 | 170.7 | +0.3 | within | over |
| `/[lang]/facilities` | 166.2 | 168.4 | 179.9 | 168.4 | +2.2 | within | under |
| `/[lang]/flights` | 166.2 | 168.4 | 179.9 | 168.4 | +2.2 | within | under |
| `/[lang]/lounges` | 166.2 | 168.4 | 179.9 | 168.4 | +2.2 | within | under |
| `/[lang]/map` | 166.2 | 168.4 | 179.9 | 168.4 | +2.2 | within | under |
| `/[lang]/parking` | 166.2 | 168.4 | 179.9 | 168.4 | +2.2 | within | under |
| `/[lang]/shop-dine` | 166.2 | 168.4 | 179.9 | 168.4 | +2.2 | within | under |
| `/[lang]/transport` | 166.2 | 168.4 | 179.9 | 168.4 | +2.2 | within | under |
| `/[lang]/airports/not-published` | – | 168.1 | 168.1 | 168.2 |  |  | under |
| `/[lang]/terms` | – | 166.3 | 166.4 | 166.5 |  |  | under |
| `/[lang]/[...rest]` | – | 164.3 | 164.3 | 164.4 |  |  | under |

Over budget: the board (+14.5 over, accepted by the lead under D-13 at 17:30: Motion on the board), shop-dine
(+10.6 over: `RouteMotion`, the tile and plate code; B5/B6 listed it) and My journey (+0.5 over: the plate in
the saved-flight cards, B2's +2 KB). The merge itself had put +11.7 to +17 KB on every Reveal page (`/help`
185.7, corporate 183.4, home 219.1, design system 235.1); decisions 5 and 6 took that back, and B9's outlet page
(199.6, 10.4 over) and lounges (194.5, 5.7 over) are now within (187.3 and 182.5). The design system (224.0)
is within its +6. 38 of 48 page routes are over the 170 KB content budget (round 13: 27); the 11 that cross it
(the corporate pages and "About this prototype") carry A5's +2.3 KB `Reveal` (D-13: listed).

**First-load CSS** (node zlib gzip -9, the two stylesheets, A0's method): **42,358 B** (42,027 + 331) on the final
build; candidate `.next-r14i3` 42,434 B. B9 measured 43,141 B and A6 41,833 B on their branches. The end-of-round
budget (M-T9, 40.3 KB = 41,267 B) is **not met by 1,091 B**. Everything the spec named is gone (the reveal
style-query block, `rule-gold`, `draw-in`, `reveal-rule`, `arrive-flip`, the serif and mono tokens, plus
`hazard-stripes`, `pattern-rebung` and the tests' class names); what is over is B's new row and directory
classes (B's log: +893 B for the row's container-query and grid classes in B2, +205 B in B3, +654 B in B5/B6).
Every class left in the stylesheet is used in `src/` (a scan of the built CSS against the source: none
orphaned). Cutting a kilobyte more means fewer container-query variants on the board row, B's design.

**F-T12 (board, 4x CPU, page added).** Trace of "Show 30 more" on `/en/kul/flights` (Chromium, 4x):
before (B's numbers) one recalculation per insertion of **1,850** elements, "Affected by :has()" on `<html>` and the
airport wrapper, "invalidates subtree" on `<main>`. After the change: **227 to 507** elements per insertion. The test (median of 5, as the lead asked): **not met**,
1 of 5 runs passes; per-run longest task while a page is added: none, 89, 109, 102, 58 ms (median 89). With
three rows per frame: none, 164, 69, 54, 88 ms (median 69, not better: more commits). What is left is the
board's own work: each five-row commit is 38 to 67 ms of `FunctionCall` (React render and the rows'
`animate()`) plus 20 to 59 ms of layout at 4x, and the last commit's `:last-child` change on the hour group
restyles the group (2,753 elements once).

**S-T11 (Lighthouse mobile TBT ≤ 200 ms on `/en/kul/shop-dine`): met.** `scripts/qa/lighthouse.mjs`, mobile defaults,
3 runs on the final build with the machine otherwise idle (load average 1.9): TBT 178, 113 and 187 ms, median
**178** (B9: 259; B6: 518 and 758); LCP 4.05, 3.64 and 3.63 s; performance 84, 88 and 87; CLS 0. The page-wide
`:has()` restyles were most of what B9 had left (B5/B6 request 1).

### Tests run

- `npx tsc --noEmit`: 0 errors. `npx eslint .`: 0 problems. `npx vitest run`: **69 files, 1,053 tests, all pass**
  (the merge: 1,052; +1 BreadcrumbList test). The design guard runs over all of `src/` with 0 hits.
- Playwright, `--trace off --workers 2`, both projects unless noted (`round14-proportion` sets its own widths and
  runs on the desktop project only):
  - First integration candidate: round 14's and B's specs (`round14-type`, `-alert`, `-motion`, `-board`,
    `-directory`, `-logos`, `commerce`, `flights`, `flight-round5`): **475 passed, 38 skipped, 7 failed**: F-T12
    (measurements), "one Demo marker" at 1440 (fixed in the test) and M-T6 ×4 (decision 9). A's regression specs
    (`polish2-round10`, `layout-round4`, `screens-round13`, `services-redesign2`, `trust`, `smoke`,
    `access-round6`, `shell`, `corporate`, `map`, `floor-plan-round11`, `guides`, `polish-round5`, `transport`):
    **429 passed, 28 skipped, 1 failed** (`access-round6:54` "Try again", en, which times out under load since A2;
    it passes on the final build). The 15 pre-existing failures B listed (`layout-round4:60` and `:112` in both
    projects, `polish2-round10:16` ×9, `screens-round13:160` in both projects) all passed in that run, and
    `layout-round4` again on the final build after decision 10 changed the addresses.
  - `round14-proportion`, all 58 tests with B's two grids added: **51 passed, 7 failed**: the contact addresses
    at 320 px (decision 10), the lounge card's location and, under text spacing, its names, and the two test
    rules corrected above (meta lines, "gateway@klia2"). Each fixed, then rerun below.
  - Final build `.next-r14i1` (the last code; earlier finals of this step differed only in the lounge card and
    the reveal's hand-back): `round14-motion` **149 passed, 2 skipped, 1 failed**: M-T6 on `/en/kul` (desktop)
    finished 1,121 ms after it started against the test's 1,100 ms (the timing A6 also saw once, 1,128 ms); M-T6
    repeated: 12 of 12, then 7 of 8 (one at 1,190 ms): 2 of 24 runs over. No `style=""` any more. `round14-alert`, `round14-type`,
    `layout-round4`, `services-redesign2`, `smoke`: 347 passed, 7 skipped, 4 failed (the M-T6 cases, fixed since);
    then `round14-type` 49 passed, 1 skipped and `layout-round4` 32 of 32. `access-round6:54` (en, ms), "one Demo
    marker" (390, 1440) and F-T13: 10 of 10. `round14-proportion` on `/help`, `/kul`, `/kul/lounges` and
    `/kul/shop-dine` (the pages whose grids I1 touched or added): 8 of 8. Lounge cards (`round14-directory:577`,
    `commerce:337`): 4 of 4.
- Logo fetch: see Unfinished.

### Requests to Stream A from Stream B, and unfinished items: what happened to each

| Item | Outcome |
|---|---|
| B0: `svgo@4.1.0` exact devDependency | Done in A0 (`package.json`) |
| B2 1, 2; B4 7: `--spacing-row-board-narrow`, `--row-h` comment | Done (Files) |
| B2 3, B4 1, B6 5, B9 A7 table: old tests | Done (Files) |
| B2 4: four pre-existing failures in A's specs | Fixed (Files) |
| B2 5: budget measured together | Done (table above) |
| B2 6, B4 6, B9: main-dictionary keys; "Departing now" | Done |
| B4 2, B6 1: page-wide `:has()` rules | Done (decision 1); F-T12 still over (measurements) |
| B4 3: Motion on the board | Lead decision 17:30: accepted (D-13); nothing to do |
| B4 4: `RouteFocus` and fragments without an id | Done (`data-owns-fragment`) |
| B4 5: BreadcrumbList URLs | Done, unit test |
| B6 2: `SegmentedControl` hint opacity | Done |
| B6 3: `--duration-crossfade` under reduced motion | Done (and `--duration-flash`) |
| B9 2: footer link under the fixed header at the page's end (axe `target-size`) | Not changed: it is axe reading one scroll position (the page scrolled to its very end, the fixed header over the footer's last row). A keyboard user's focus scrolls the link clear of the header (`scroll-padding-top` is the header's height plus 1rem), and at any other scroll position it is whole. Judged not a 2.5.8 failure; for the owner's view in W-T2 |
| B9 3: `ServiceIntro` aside slot | Not built: optional ("if A wants every service page on one frame"); the outlet page's own intro works |
| B9 4: `services-redesign2:44` wording | Done |
| B0-B9: logo downloads, `current: 'check'` marks | Retried with the same command (`fetch.mjs --reuse-checks --deadline-minutes=150`, from 19:34 UTC): HTTP 429 on every download (waits of 900 s), and the API answered 429 to the category checks; **nothing new**. 30 brands and 6 airlines still pending, the six `check` marks unchecked; the tiles and credits show type plates for them (the design's fallback) |
| B3/B4 2: F-T13 with the alert | Passes on the integration build (strip on) |
| B5/B6 1, B9 2: S-T11 TBT | **Met** on the final build: median 178 ms (measurements) |
| B5/B6 5: a filtered URL changes after hydration | Left: the page is static by design (route marker ○); a server-filtered variant would change the route table (A-T12). For the owner |
| B5/B6 4, B2 4: deviations (tile 138 px, five-line narrow row, lounge plate width) | Recorded by B; nothing to change |
| B9 1: L-T3 (footer trademark line) | Passes on the integration build |
| B9 3: S-T7 at the margin | Passed in the round-14 run above |
| A1: Fraunces and Geist Mono files, exports, tokens; specimens | Done |
| A2: `ENFORCED` on; B's pages in `round14-type` | Done |
| A3: Malay banner at 768 px | Fixed (`site-header.tsx`) |
| A5: `.reveal-group`, `arrive-flip`, serif and mono CSS | Deleted |
| A5: facilities headings that stay still while their cards reveal | Not done: optional ("if the owner wants it") |
| A6: grid 20 (transport options, P2) | Not built: summarising the planner card moves the touts warning and the fare timeline off the card the round-5 tests and C-02 rely on; spec 4.4 lists grid 20 as P2 ("should"). For the owner |
| A6: facility groups on a phone | Done (reserved footer rows), the round-6 disclosure unchanged |
| A6: CSS budget | See measurements |

### Unfinished

1. **F-T12** (no long task over 50 ms while a page of rows is added, median of 5 at 4x CPU): not met, median
   89 ms after the `:has()` work (decision 1). The cause is now the board's own render per commit (request 1).
2. **First-load CSS** 1,091 B over the 40.3 KB end-of-round budget (M-T9): see measurements and request 2.
3. **First-load JS over budget** (D-13, for the owner): the board +14.5 (accepted by the lead), shop-dine +10.6,
   My journey +0.5 KB over their budgets.
4. **Logos**: 30 brands and 6 airlines (MY, BA, KE, EY, BI, CI) still not downloaded; the six `current: 'check'`
   marks (AirAsia X, Firefly, Royal Brunei, KFC, Dunkin', Michael Kors) not checked against the lead's category
   rule. I1 retried from 19:37 to 21:08 UTC (`fetch.mjs --reuse-checks --deadline-minutes=150`, the plain client
   name): six attempts 15 minutes apart, each refused with HTTP 429; the 16 local files still match their
   SHA-1. Stopped before the commit; nothing changed. To finish: the command above when Wikimedia stops
   answering 429, then `node scripts/logos/build.mjs`, the contact sheet and `npx vitest run src/content/logos.test.ts`.
5. **Grid 20** (transport options, P2 "should"): not built (decision 10 of A6); for the owner.
6. **Optional, not built**: `ServiceIntro`'s aside slot (B9 request 3) and a reveal for the facilities groups'
   headings (A5); neither is a spec requirement.
7. **Not run in I1** (the verification step's): the full Playwright suite in both projects (W-T1), axe on every
   listed page in both modes (W-T2), the CLS set (W-T3), Lighthouse on the six `lighthouserc.json` URLs (W-T4),
   forced-colours screenshots (W-T5) and the reviewers' 12 screens (W-T6).
8. **For the owner**: a filtered shop-dine URL changes once after hydration (B5/B6 item 5, the page is static by
   design); the footer link that axe finds under the header at the page's very end (B9 request 2, judged not a
   failure).

### Requests to Stream B

1. **F-T12, the board's own work.** With the page-wide restyles gone, each five-row commit is 38 to 67 ms of
   script (React's render of five rows and their `animate()` calls) plus 20 to 59 ms of layout at 4x CPU. Ideas,
   for B's judgement: commit rows in a `startTransition` so React can yield between them; start the rows'
   entry animations after the commit's paint (one `requestAnimationFrame`) rather than inside it; fewer
   elements and container-query classes per row (about 30 elements and 150 classes today).
2. **CSS budget.** The row's container-query and grid classes are the largest part of what is over 40.3 KB
   (B2: +893 B). If the narrow, stacked and wide layouts can be expressed with fewer variant classes, A can add
   one `@utility` per layout to `globals.css` on request.
3. **Edited in B's files** (decision 8): `flight-board.tsx` (`row-h-narrow` again, `STATE_ROW`),
   `flight-board-explorer.tsx` (`data-owns-fragment`), `ops-status.tsx` (plain list), `outlet-directory.tsx` and
   `lounges/page.tsx` (`data-proportion`), `lounge-card.tsx` (three-line location and access below lg; the name clamps
   only with the floor-plan link), `features/flights.ts` (33 unused keys), `round14-board.spec.ts` (the pill bar
   counts as cover). Please merge this branch before B's next edit of any of them.
4. **Lounge cards without a floor-plan link** show their name whole (spec 4.3: a listing name clamps only where
   a link reaches the full name). If B prefers the clamp there, the operator and booking links' accessible names
   could carry the lounge's name ("Operator's page: Kepler"), which would also make those links distinct out of
   context.
5. **First-screen tests with the alert strip on**: count the sticky section pill bar (`[data-airport-tabs]`, inside
   `<main>` from `md`) as cover, as the Demo-marker test now does.

## I2: the whole suite, measurements and screens (8 and 9 December 2026)

The whole Playwright suite in both projects, the round's measurements (spec 10.8, W-T1 to W-T6) and the reviewers'
twelve screens. A first attempt ran from 21:56 to 00:30 UTC and was cut off by a container restart; its outputs
were kept and this section covers both parts. Builds: **`.next-r14i2`** (port 3681), built at 23:16 from the
working tree with every change below; no product file changed after it, so every number here is from that one
build and no `.next-r14i3` was needed. **`.next-r14i4`**: round 13's code (`d5ccf48`, the spec commit, whose code is
`4d794e4`) exported with `git archive` into the scratch folder (with a hard-linked `node_modules`: Turbopack does not
follow a symlinked one), port 3683, only for same-session Lighthouse references. Scratch:
`r14/build/i/i2` (first attempt) and `r14/build/i/i2r` (resumed part), with every script used.

### Files

| File | Change |
|---|---|
| `e2e/access-round6.spec.ts` | "Try again" (item 1, P8): the lazy chunks keep failing until the page has seen the click on "Try again" (a capture listener marks it; the route lets chunks through once marked), instead of restoring the connection before the click. Decision 1 |
| `e2e/round14-alert.spec.ts` | A-T3's no-alert geometry test: the shifts are summed over those as tall as the strip (a rise of at least half its height) with the same 0.001, and every shift within the shell's 0.01; each run's shifts are attached as an annotation. Decision 2 |
| `src/components/ui/timeline.tsx`; `src/components/flights/journey-timeline.tsx` (B's) | The thread to the next step is hidden on the last step by a child selector (`[:last-child>&]:hidden`, `[:last-child>*>&]:hidden`) instead of `group-last/step:hidden`. Decision 3 |
| `src/components/home/home-sections.tsx` | The network section's "Browse the directory and map" button has 20 px sides below `sm` (24 px from `sm`), so its label stays on one line in the 310 px column of a 390 px phone (W-T6, `round14-map-390`) |
| `docs/design/redesign-preview/round14-*.jpg` (12, new) | W-T6: the twelve round-ten screens retaken (measurements) |
| `docs/qa/lighthouse-round14/` (new) | W-T4: the final session's 13 page summaries (9 pages of this build; 4 `r13-*` of round 13's code in the same session) and the `_summary` |
| `docs/qa/fixes/round14-a.md`, `docs/qa/fixes/round14.md` | This section; the combined summary's state, crossings and open items |

### Decisions

1. **`access-round6` "Try again" (the known load-dependent failure).** Cause, from traces: the saved-flight part also
   retries on its own (5, 10 and 20 s, `src/lib/retrying-import.ts`). The test restored the connection *before*
   clicking "Try again", so under load a timer that fired in between loaded the card first and the button went
   away under the click (`locator.click` timed out on a detached element). The product behaves as specified; the
   test raced it. The connection now comes back *with* the click, which is what the test means ("Try again
   fetches the card afresh"). Rate before: **3 of 24** runs at three workers (1 of 4 in the first whole-suite run,
   2 of 20 in a five-fold repeat); after: **0 of 44** (40 of 40 in a ten-fold repeat at three workers, 4 of 4 in
   the second whole-suite run).
2. **A-T3's shift check (a new round-14 test, written down per W-T1).** The phone run failed once in 12 with a
   total of 0.0024 against 0.001: the shifts were the page's own hydration (the header's right-hand group and the
   phone bar moving a few pixels), not the strip, whose removal would move the whole page by the strip's height in
   one entry. The strip's part keeps its 0.001; the rest is held to the shell's own CLS limit (0.01, the threshold
   `shell.spec.ts:572` uses). This is a narrower test of the strip, not a relaxed one for the page: the page's
   CLS is covered by the shell and CLS tests (W-T3), which pass unchanged. For the owner to confirm.
3. **`group-last/step:` compiles to `:last-child *`** (round 14 F-T12 trace): any element whose last-child state
   changed restyled its whole subtree; on the board, when a page of rows opened a new hour group, one
   recalculation touched **2,753** elements (82 ms at 4x CPU). The child selectors do the same job with no
   descendant combinator. Edited in B's `journey-timeline.tsx` as the integrator (request 1).
4. **No product change for Lighthouse** (W-T4, measurements): on the same machine in the same session, round 13's
   code and this build differ on the home by +78 and +216 ms LCP (two sessions) and 0 to +1 performance point, and
   against round 13's report the final session's home passes (LCP −124 ms, performance +12). What is ours and
   consistent is **first paint +145 to +160 ms on every page**, traced to the main stylesheet crossing a slow-start
   boundary in Lighthouse's network model (below). Clearing it needs ≥ 456 B out of the main stylesheet; the one
   cut available in A's files without design work (the 35 theme variables nothing reads) saves 307 B, so it is
   left with the M-T9 CSS budget it belongs to (request 2, owner item).
5. **The footer link axe flags at the end of a phone page is not a WCAG 2.5.8 failure** (W-T2, measurements): it is
   the sticky header, not the phone bar, and the link is entirely out of view in the state axe reads. Nothing
   changed in the product; the bottom spacer the phone bar needs is already there (the footer's own 4.5rem plus the
   safe area).
6. **Two suite timeouts with no product cause found** (first whole-suite run: T-T7 `/en/guides` phone, A-T9
   `/ms/kul/shop-dine` desktop; the five-fold repeat: A-T9 `/en/kul/parking` and `/en/credits`, T-T7
   `/en/kul/shop-dine`, all phone). Each stopped inside the tests' scroll loop (one `requestAnimationFrame` per
   window height). A probe running that loop (`scripts/hangprobe.cjs`, 4x CPU, three in parallel) caught the
   renderer's main thread blocked in a condition wait, with CDP calls to it not returning, in **5 of about 120**
   loads of the site's pages and **0 of 72** loads of a static page, then **0 of 135** in a later run with a thread
   dump armed. Rates: **2 of 1,508** tests (first run), **3 of 380** (repeat), **0 of 1,508** (second run). Not
   hidden: recorded as an open item for the verification step (it may be the headless shell).

### Measurements

**W-T1, the whole suite** (`--workers 3`, both projects, `.next-r14i2`, `PLAYWRIGHT_BASE_URL` on port 3681):

| Run | Passed | Failed | Skipped | Time |
|---|---|---|---|---|
| First (21:58, the build before decisions 1 to 3) | 1,339 (desktop 727, phone 612) | **5**: `access-round6:54` ms desktop (decision 1), A-T9 `/ms/kul/shop-dine` desktop and T-T7 `/en/guides` phone (timeouts, decision 6), A-T3 phone (decision 2), F-T12 desktop (below) | 164 | 40.3 min |
| Second (23:17, this build) | **1,344** (desktop 730, phone 614) | **0** | 164 (desktop 24, phone 140: the projects' own skips, e.g. CDP-only tests on the desktop project) | 38.1 min |

`tsc --noEmit` 0 errors, `eslint` 0 problems, `vitest run` **69 files, 1,053 tests** (re-run at 01:42 on the tree being
committed). Route table: identical to I1's final (218 lines, every route with its round-13 marker, A-T12).

**F-T12** (board, 4x CPU, no long task over 50 ms while a page is added, median of 5): after decision 3, the longest
task per run was 76, 51, 73, 74 ms and none: **median 73 ms, not met** (I1: 89 ms). It passed in the second
whole-suite run (no long task; INP 32 and 64 ms). What is left is the board's render per five-row commit (I1).

**Type sizes** (T-T4, A-14, `scripts/qa/type-sizes.mjs`, every sitemap page plus My journey and a flight page):
390 px, 310 pages, distribution {4: 2, 5: 45, 6: 173, 7: 64, 8: 26}; 1440 px, 310 pages, {4: 2, 5: 60, 6: 132,
7: 80, 8: 36}: **no page over 8** at either width.

**CLS** (W-T3): every CLS test in the suite passed at its threshold in the second run (`shell.spec.ts:572`,
`access-round6:333`, `map.spec:253`, `polish-round5:156`, `concierge:188`, `flight-round5:164/255`,
`motion-round11:273`). `scripts/qa/layout-shift.mjs`, 3 loads each: `/en` and `/ms` at 390, the Pixel 7 and 1440:
**worst 0**; with `CPU=4` on `/en`, `/ms`, `/en/kul`, `/ms/kul`, both directories, both maps, the board and
parking at 390 and 1440: **worst 0.0055** (the board at 1440, the date line growing from 36 to 39 px when its
"Updated" time is filled in after hydration), ≤ 0.028.

**W-T2, axe** (WCAG 2.2 A and AA tags, the 19 listed pages with `/en/kul/shop-dine/charlotte-tilbury` as the
outlet page, 390 and 1440, light and dark, `scripts/axe-wt2.cjs`): **152 scans; 120 with 0 violations**. Reduced
motion (76 scans, scanned at the top after a scroll through, nothing hidden): **0**. Motion allowed, scrolled to
the end, 1.5 s (76 scans): 1440 **0** (38); 390: **one node in 32 of 38**, always the same: `target-size` on the
footer's "Travel notices" link ("partially obscured, smallest space 91.3 × 13.1 px"). Why it is not a failure:

- The cover is the **sticky header**, not the phone bar: at the end of a phone page the footer (1,572 px tall)
  puts that link at y −13 to 31, behind the header (0 to 56). axe subtracts the header's logo link (a separate
  target, its related node) from the link's box and is left with the strip from −13 to 0, which is above the
  window: the link is in fact wholly out of view there.
- It follows the scroll position, not the page: scanning `/en` 10, 30, 40, 50, 60 and 80 px above the end flags
  whichever footer link crosses the header's edge ("My journey", "The network"); 20, 120, 200 and 400 px above the
  end are clean. The three Malay pages are clean at the end because their labels put no link across that edge.
- The phone bar covers nothing (`scripts/barcheck.cjs`, all 19 pages at the end of the scroll): the last text
  ("Back to top", the language links) ends **60.6 to 61.5 px** above the bar at 390 × 844 and 100 % text, 149.6
  to 150.5 px at 125 %, 119 to 150 px at 320 × 640 (compact bar). The footer's bottom padding below `md`
  (`4.5rem` + safe area) is the spacer; a larger one would only change which link crosses the header's edge.
- In use, keyboard focus scrolls a footer link clear of the header (`scroll-padding-top`, 2.4.11), and the links
  are 44 px rows at every other scroll position. I1 recorded the same node (B9 request 2).

**First-load JavaScript** (`scripts/qa/first-load-js.mjs`): identical to I1's final table except My journey,
231.3 KB (+0.1; budget 230.7, **over by 0.6**). **First-load CSS** (node gzip -9, the two stylesheets): **42,352 B**
(42,021 + 331), **1,085 B over** M-T9's 41,267 B (I1: 42,358).

**W-T4, Lighthouse** (`scripts/qa/lighthouse.mjs`, mobile defaults, 3 runs per page, medians; Chromium at
`/opt/pw-browsers/chromium`; the image optimiser warm: S2 and S3 after a warm-up pass, S1 after the whole suite). Three sessions: S1 at 23:56 (first attempt, this build
only), S2 at 01:12 (this build and round 13's code, three pages) and **S3 at 01:27 (the reference set, in
`docs/qa/lighthouse-round14/`)**:

| Page | Round 13 report: perf / LCP | **S3 this build**: perf / LCP / FCP / TBT / CLS | S3 round 13's code: perf / LCP / FCP | S2 this / r13: LCP | S1: perf / LCP |
|---|---|---|---|---|---|
| `/en` (lighthouserc) | 76 / 3.68 s | **88 / 3.55 s** / 1.66 s / 169 / 0 | 88 / 3.34 s / 1.52 s | 3.40 / 3.33 s | 86 / 3.97 s |
| `/ms` (lighthouserc) | – | **90 / 3.36 s** / 1.66 s / 101 / 0 | | | 89 / 3.55 s |
| `/en/kul/flights` (lighthouserc) | – | **98 / 1.37 s** / 1.37 s / 149 / 0 | | | 99 / 1.36 s |
| `/en/journey` (lighthouserc) | – | **100 / 1.36 s** / 1.36 s / 52 / 0 | | | 100 / 1.36 s |
| `/en/guides/baggage` (lighthouserc) | – | **99 / 1.51 s** / 1.51 s / 101 / 0 | | | 99 / 1.52 s |
| `/en/kul/parking` (lighthouserc) | – | **94 / 3.07 s** / 1.52 s / 51 / 0.003 | | | 92 / 3.33 s |
| `/en/kul` | 83 / 3.14 s | 89 / 3.14 s / 1.52 s / **237** / 0.003 | 92 / 3.32 s / 1.36 s | 3.11 / 3.11 s | 91 / 3.34 s |
| `/en/kul/shop-dine` | 81 / 3.25 s | 89 / 3.63 s / 1.67 s / 143 / 0 | 87 / 3.34 s / 1.37 s | 3.47 / 3.07 s | 88 / 3.48 s |
| `/en/kul/map` | 83 / 1.53 s | 95 / 1.67 s / 1.67 s / **210** / 0.003 | 99 / 1.52 s / 1.52 s | | 99 / 1.67 s |

- **The gate** (the six `lighthouserc.json` URLs against round 13's report, which has only `/en` of them): S3
  `/en` performance **+12**, LCP **−124 ms**: met; CLS ≤ 0.003 and TBT ≤ 169 ms on all six: met. In S1 the home's
  LCP was 3.97 s (+292 ms), which is why S2 and S3 were run: round 13's own code measures 3.33 to 3.34 s in S2 and
  S3 against its report's 3.68 s, so sessions move by about ±0.3 s and the report is only a coarse reference.
  The thresholds that were already failing (reported, not gated): performance ≥ 95 on `/en`, `/ms`, parking;
  LCP ≤ 2.5 s on `/en`, `/ms`, parking.
- **Against round 13's code in the same session**: the home's LCP +78 ms (S2) and +216 ms (S3); performance +1 and
  0. `/en/kul`: LCP 0 and −176 ms, performance −3 in both. `/en/kul/shop-dine`: LCP **+402 and +291 ms**,
  performance 0 and +2. `/en/kul/map` (LCP is the first paint): +152 ms, performance −4.
- **The cause of what is consistent** (first paint +145 to +160 ms on every page; shop-dine +294 ms): Lighthouse's
  network model starts each connection with 10 segments of 1,460 B and doubles it per 150 ms round trip, so a
  response of up to 43,800 B arrives in two trips. Round 13's main stylesheet was **43,014 B** on the wire
  (header included), this build's is **44,256 B**: it needs a third trip, and the first paint waits for it
  (this build's home paints first at 1,661 to 1,673 ms in every run of S2, S3 and four traced runs, whatever the main thread did). Not the CPU:
  the style and layout task before the first paint is lighter in this build (median of 7 Playwright loads: 82 ms
  against 102 ms). Not the font: the Inter preload is `non_blocking` and outside the first-paint graph (and, on this
  machine, a fontconfig rule maps `-apple-system` to an installed Inter, so pages render in the system copy and the
  web font is fetched but unused here). Shop-dine adds two document trips (HTML 81.4 KB against 69.5 KB: the
  directory with no cap, D-14) and 13 more script requests, 39 against 26 (D-13). The map's LCP is its first paint, hence +152 ms.
- TBT over 200 ms on two pages that are not in the gate (`/en/kul` 237, the map 210; S1 86 and 64; round 13's
  code in S3: 81 and 105): S3 alone; listed.

**W-T5, forced colours and high contrast** (`scripts/wt5.cjs`, `wt5-tile.cjs`, scratch `i2r/wt5/`): the strip, a
board row (CX 767, a type plate), a directory tile with a one-ink mark (KFC, beside a type plate) and the lounge
card grid, in Chromium's forced colours (dark and light) and the site's high-contrast setting: boundaries are
drawn (`CanvasText` borders on plates and cards, the strip's rule), all text is readable, the one-ink mark shows
as `CanvasText` (white on black, black on white), the Demo tag is outlined.

**W-T6, the twelve screens** (`docs/design/redesign-preview/round14-*.jpg`, the round-ten sizes: header 1440 × 100,
home 1440 light and dark and 390 × 844, menu 390, footer 1440, credits sources, maps at 1440 and 390 en light and
ms dark, icons, share image; device scale 1, JPEG 82). Looked at each one. Found and fixed: "Browse the directory and
map" wrapped to two lines in the 390 px network section (home-sections, above). Checked and left: the header
crop starts at the site header (the alert strip now sits above the concept banner; round ten's crop framed the
same bars); the peninsula panel on the phone is the narrower one by design since round eleven (Borneo has 30 of
the 39 airports); the icons and the share image are the files in `src/app` (unchanged icons; the share image
re-rendered in I1).

### Budget crossings (end of I2)

| Budget | Value | Crossing | Status |
|---|---|---|---|
| First-load JS, board (round 13 + 16 KB) | 235.2 KB | +14.5 KB | Accepted by the lead under D-13 (17:30) |
| First-load JS, shop-dine (+16 KB) | 228.6 KB | +10.6 KB | For the owner (D-13; B5/B6) |
| First-load JS, My journey (+6 KB) | 231.3 KB | +0.6 KB | For the owner (the plate in saved flights, B2) |
| 170 KB content budget (E-03) | 38 of 48 routes over | 11 routes cross it (corporate, about this prototype) | D-13: listed (`Reveal`, +2.3 KB) |
| First-load CSS, M-T9 (41,267 B) | 42,352 B | +1,085 B | Open (request 2); also the first-paint trip below |
| Lighthouse first paint against round 13's code | +145 to +160 ms (shop-dine +294) | the main stylesheet 456 B past 43,800 B | Open (request 2) |
| Lighthouse LCP against round 13's code, same session | home +78 / +216 ms; shop-dine +402 / +291 ms; map +152 ms | over 150 ms in S3 on three pages (only the home is in the gate, and it meets the gate against the report) | For the owner |
| Lighthouse performance ≥ 95 (already failing, reported) | `/en` 88, `/ms` 90, parking 94 | 3 of 6 | Reported, not gated (W-T4) |
| Lighthouse LCP ≤ 2.5 s (already failing, reported) | `/en` 3.55, `/ms` 3.36, parking 3.07 s | 3 of 6 | Reported, not gated |
| Lighthouse TBT ≤ 200 ms | 6 gated pages ≤ 169 ms; `/en/kul` 237, map 210 | 2 non-gated pages, S3 only | Listed |
| F-T12 (no long task > 50 ms, median of 5) | 73 ms | +23 ms | Open (Stream B, I1 request 1) |

### Tests run

- Whole suite twice (above). Targeted: `access-round6:54` ×10 at three workers in both projects (40 of 40, after
  decision 1) and ×5 before it (18 of 20); A-T9, T-T7, A-T3 and `round14-alert:142` ×5 (the repeat above); F-T12 ×5
  after decision 3 (1 of 5).
- `tsc`, `eslint`, `vitest` as above; type sizes, `layout-shift.mjs` (normal and `CPU=4`), first-load JS, the W-T2
  sweep, the end-of-page bar check at 390 and 320 px and 100 and 125 % text, axe at offsets from the end, three
  Lighthouse sessions (84 runs, plus 8 single runs with traces), the W-T5 and W-T6 screens.
- No product file changed after the second whole-suite run, so no spec was re-run for this commit.

### Unfinished

1. **First paint and the CSS budget** (request 2): 456 B out of the main stylesheet brings Lighthouse's first
   paint back by one round trip (about 150 ms) on every page; 1,085 B meets M-T9.
2. **F-T12**: median 73 ms (Stream B, I1 request 1).
3. **The scroll-loop timeouts** (decision 6): 0 of 1,508 in the last whole run, 5 of 1,888 before; cause not found.
4. Logos, grid 20 and the owner's items as listed in I1 (unchanged).

### Requests to Stream B

1. **Edited in B's file**: `src/components/flights/journey-timeline.tsx` (decision 3: the thread's last-step rule
   as a child selector). Please merge this branch before B's next edit of it.
2. **CSS on the wire**: the main stylesheet is 44,256 B transferred, 456 B past the two-round-trip size in
   Lighthouse's model (43,800 B); round 13's was 43,014 B. The board row's and the directory's container-query and
   grid classes (B2 +893 B, B3 +205 B, B5/B6 +654 B) are where a cut of that size can come from without touching
   other pages; A can add one `@utility` per row layout on request (I1 request 2).
3. **Shop-dine on a phone**: Lighthouse LCP +291 to +402 ms against round 13's code in the same session: the HTML
   grew from 69.5 to 81.4 KB (the uncapped A–Z list, D-14) and 13 more script requests (39 against 26) load before the
   photograph paints (`RouteMotion` with layout features and the tile code, D-13). For the owner with D-13 and D-14; ideas, for
   B's judgement: stream the letter groups below the first screen, or load the layout features after the first
   paint.
