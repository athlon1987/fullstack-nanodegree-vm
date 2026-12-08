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
