# Round fourteen: combined summary (8 and 9 December 2026)

Spec: `docs/design/round14-spec.md` (binding; "Revised:" paragraphs win). Owner decisions D-1 to D-16: every default
accepted. Two streams worked on disjoint files (spec 9.1) and were merged in step I1 (the spec's A7). The detail,
with every number, is in the two stream logs:

- `docs/qa/fixes/round14-a.md`: A0 baselines, A1 type, A4 motion library, A2 ornaments, A3 alert strip, A5 reveals,
  A6 proportion, **I1 merge and integration**, **I2 the whole suite, measurements and screens** (the last section).
- `docs/qa/fixes/round14-b.md`: B0 logo pipeline, B1+B2 airline plates and board rows, B3+B4 seamless scroll and
  board motion, B5+B6 shops directory and its motion, B7+B8+B9 outlet page, credits, tests; the lead decisions of
  15:30 and 17:30.

Commits on this branch: A0 `dbbb157`, A1 `8d18918`, A4 `319b95c`, A2 `d85f3b1`, A3 `499a285`, A5 `cda83b2`, A6
`c56f0e2`; Stream B's B0 `32ec9c4` and `651c926`, B1+B2 `1fc9575`, B3+B4 `553dd23`, B5+B6 `4a07dde`, B7+B8+B9
`06bc2d8`; the merge `c7fb504`, the integration `058cbd2`, its log `678a40e`, I2 `0aa0fb5`; then the polish round:
F1 `e5a8562`, F2 `746b024`, X1 `301b0e2`, X2 `00e863b` and X3 (this summary's last update).

**Read the polish round's section first**: it gives the state now. The sections "State at the end of I1" and
"State at the end of I2" below are the record of 8 and 9 December and several of their numbers have since changed.

## What the owner gets

| Owner request (spec 1) | Delivered |
|---|---|
| 1. Type like Apple.com | One family: San Francisco on Apple devices (`-apple-system`), self-hosted Inter elsewhere (subset with its licence). An Apple-like scale (12, 14, 17, 19, 21, 24 px and display sizes), 17 px body, tabular figures for times and gates. Fraunces, Hanken Grotesk and Geist Mono are gone (files, exports, tokens; Tailwind's default serif and mono too); a guard test keeps them out of `src/` |
| 2. No ornaments | No gold dashes, diamonds, edge bars or hairlines, no gold labels and no pucuk rebung bands; labels are sentence case in `ink-2`. Gold marks a thing (the one premium button, badges, airport code pills, figures on midnight), never a label |
| 3. A critical alert strip | Server-rendered strip above the concept banner for `critical` notices, red-tinted, "Details" to the notice; one labelled demonstration alert (`MA_DEMO_ALERT`), shown on the notices page as an example and never counted |
| 4. Every box of a grid the same size | 19 of the spec's 20 grids (all but grid 20, P2) on reserved slots (`slot-N`), `grid-auto-rows: 1fr`, fixed media ratios; only listing names clamp, never times, gates, prices or addresses |
| 5. Motion | `motion@14.14.0` behind one gateway (`src/lib/motion`): scroll reveals site-wide (`Reveal`), `RouteMotion` on the board (rows, filters, the updates pill) and the directory (layout glide); both reduced-motion settings make everything still |
| 6. A better flights board | One list row per flight in two layouts, airline plates with real marks where Commons has them, codeshares, a seamless scroll through the day (pages of 30, earlier and tomorrow, a frozen order with a refresh pill), hash return to a row |
| 7. A better shops directory | Logo tiles (one-ink marks) and typographic plates, A to Z groups with a jump bar, filters on the left, sorting, lounges as uniform cards, a new outlet page and a credits section for every mark |

## The polish round (9 to 13 December 2026): the state now

After I2 the lead reviewed the integrated build (verification passes V1 to V5) and the work went to
five fix steps, each with its own log: **F1** (directory tiles, airline plates, the missing logos)
and **F2** (speed and the stylesheet), both in `docs/qa/fixes/round14-polish.md`; then three fix
groups on disjoint files: **X1** the flights board (`round14-fix-board.md`), **X2** the shops
directory, lounge cards, logos and motion (`round14-fix-directory.md`), **X3** the shell, type, alert
strip, proportion and visual polish (`round14-fix-shell.md`). `round14-polish.md` has a short section
per step. Measured on X3's final build (`.next-r14x3`, 13 December) unless named:

| Check | Now | Was (I2) |
|---|---|---|
| `tsc`, `eslint`, `vitest` | 0, 0; **72 files, 1,073 tests** | 69 files, 1,053 |
| Whole Playwright suite, both projects, three workers | **1,420 passed, 0 failed**, 194 skipped (X3's final build, 39.7 min) | 1,344 passed, 0 failed |
| First-load CSS, both stylesheets (M-T9 ≤ 41,267 B) | **41,249 B, met** (`gzip -9 -c`; F2 brought it to 41,179, X2 41,133, X3 +116) | 42,352 B (+1,085 over) |
| First-load JS: board / My journey / shop-dine / home | **217.2 / 229.6 / 208.0 / 205.3 KB**: the board within D-13 since X1 (round 13 + 12.5), My journey within its +6 KB, shop-dine within ≤ 218 since X2; 38 of 50 routes over the 170 KB content budget (D-13, as at I1) | 235.2 / 231.3 / 228.6 / 205.8 |
| F-T12 (no long task over 50 ms while a page of rows is added, 4x CPU) | **met**: 8 of 8 repeats alone and inside the whole run on X3's final build (X1: 10 of 10 from a cold server) | not met (median 73 ms); V4: 6 of 8 |
| Logos | **51 of 52** licence-checked marks shipped (all 18 airlines, 33 of 34 brands); 35 of them are Commons' own PNG renders (the originals' host answered HTTP 429), 16 SVG; The Coffee Bean & Tea Leaf (20.4 : 1) fits no box and keeps the typographic plate | 16 of 52 |
| Route table (A-T12) | every marker as round 13's | same |

What the polish round changed, in one line each (the detail and the before/after numbers are in the logs):

- **F1**: the directory tile carries the name as a wordmark on the plate (no repeated name row), three
  reserved meta lines never cut; airline plates fitted by a plate rule; 35 missing marks from Commons'
  renders.
- **F2**: F-T12's long tasks cut (a page added by scrolling no longer eases in); the stylesheet under
  M-T9 (the board row's and the tile's variants as two utilities, Tailwind's false positives
  excluded); filtered directory links.
- **X1**: thirteen board items: no layout shift from the hold note or "Show 30 more", rows in time
  order, the airline name once, the board's first-load JS within budget, the night's first divider.
- **X2**: the directory without JavaScript (the tiles were in a hidden segment), the plate's type on
  scale steps, legible lounge plates, look-alike tiles told apart, no replay after Back, the glide's
  code only for small results.
- **X3**: credits at 320 px, the last left-edge bar (blue) and a guard for any colour, quick actions
  and leadership names that never break inside a word and boxes of equal size, Malay corporate tabs on
  one line, the footer address, the home's shop card and gateways, forced colours on the strip, body
  and heading sizes, "Coming soon" in sentence case, the hero at scroll 0 on tall windows.

Decisions the polish steps took for the owner (each with its alternative in its log):

- F1: CSS growth for the tile (later recovered by F2); Etihad's name on the small plate (as Emirates and
  Royal Brunei); KFC's 2026 file accepted; one-ink marks no longer cross-fade in the dark theme; lounge
  plates keep a three-line clamp; the board's "was 09:15" left out where it does not fit, never cut;
  the tile's spare space in its middle; S-T7 at 4x CPU at the margin.
- F2: a page added by scrolling does not ease in; "Show 30 more" eases its first 8 rows, the rest 450 ms
  later; a filtered link shows a note until the list is filtered; Tailwind's transform, transition,
  filter, backdrop and numeric utilities are off (arbitrary properties instead). F2's item 3 (shop-dine
  LCP) was taken up by X2 (the glide loads only for small results; LCP still above round 13's code).
- X1 (eight) and X2 (seven): `round14-polish.md`, X1 and X2. X3 (twelve): `round14-fix-shell.md`.

### Open items for the owner (polish round)

1. **The facilities directory loses an early tap at 4x CPU.** After hydration it reads the URL (its
   filters) and draws itself again, which replaces the "All details" disclosure a reader may already
   have opened; at 4x CPU a tap in the first second can be lost. Pre-existing since round 13, and
   hidden in the suite by the `toPass` retry in `e2e/guides.spec.ts:213-221`. Options: keep the
   disclosure's open state across the redraw (key it by group), or render the filtered state on the
   server (the route would become dynamic).
2. **M-T4 with JavaScript off on the board and the home's live previews**: the board's rows and the
   home's flight preview are rendered in the browser by spec 5.1 (Revised), as in round 13, so a
   full-page capture with JavaScript off has blank regions there. Either M-T4 takes an exception for
   client-rendered live data (recommended: the data is demonstration data read at the reader's clock),
   or each of those regions gets a bilingual `<noscript>` line ("Flight times need JavaScript" /
   "Masa penerbangan memerlukan JavaScript") with a link to the official site.
3. **The footer link under the sticky header at the page's very end** (axe `target-size`, I2's open
   item 5): still judged not a 2.5.8 failure (one scroll position, the link wholly out of view).
4. **Paragraphs of the place cards** (facilities and lounges pages) inherit 14 px from the card without
   a type utility of their own: T-T5 as written flags them (X3 open item 1).
5. **M-T9's measure**: met by GNU `gzip -9` (18 B to spare); Node's zlib gives about 160 B more for the
   same files. One tool should be named in the spec; the next stylesheet change needs bytes found
   elsewhere (X3 decision 10).
6. Of I2's open items below: 1 (F-T12), 2 (logos), 4 (a link with filters, F2) and 6 (first paint, F2's
   stylesheet) are superseded by the rows above; 3 (grid 20), 5 (item 3 here), 7 (scroll-loop
   timeouts) and 8 (A-T3's shift check) stand.

## State at the end of I1 (build `.next-r14i1`)

| Check | Result |
|---|---|
| `tsc`, `eslint`, `vitest` | 0 errors, 0 problems, **69 files, 1,053 tests pass** |
| Design guard over all of `src/` (T-9) | on, 0 hits |
| Route table (A-T12) | every route has its round-13 marker (218 lines, diff empty) |
| Playwright (I1's runs on the candidates and the final build) | round 14's motion, alert, type, board, directory, proportion and lounge specs and A's regression specs in the areas I1 touched pass, except F-T12 (below) and M-T6 on `/en/kul` (desktop) at the margin of its 1,100 ms timing (1,121 and 1,190 ms in 2 of 24 runs; A6 saw the same once). Numbers in round14-a.md, I1 |
| F-T12 (no long task over 50 ms while a page of rows is added, median of 5) | **not met**: median 89 ms (1 of 5 runs passes); page-wide restyles fixed (1,850 → 227 to 507 elements per insertion); what is left is the board's own render per five-row commit |
| S-T11 (Lighthouse mobile TBT ≤ 200 ms on `/en/kul/shop-dine`) | **met**: 178, 113, 187 ms, median 178 (B9: 259) |
| First-load JS (spec 7.3, D-13) | within budget on every route but three: the board 235.2 KB (+14.5 over; accepted by the lead under D-13), shop-dine 228.6 (+10.6 over), My journey 231.2 (+0.5 over). 38 of 48 page routes are over the 170 KB content budget (round 13: 27); the 11 new crossings are `Reveal`'s +2.3 KB on corporate and "about" pages (D-13) |
| First-load CSS (M-T9, ≤ 40.3 KB = 41,267 B) | **42,358 B** (42,027 + 331): over by 1,091 B |
| Logos | 16 of 52 licence-checked marks shipped; 30 brands and 6 airlines still pending (Wikimedia's download host answered HTTP 429 to most requests all day, and to every one of I1's retries); those show the typographic plate, which the design supports |

## State at the end of I2 (build `.next-r14i2`)

| Check | Result |
|---|---|
| W-T1 | `tsc`, `eslint` 0; `vitest` **69 files, 1,053 tests**. The whole Playwright suite in both projects at three workers: first run 1,339 passed, 5 failed; after the fixes, **1,344 passed (desktop 730, phone 614), 0 failed**, 164 skipped (the projects' own skips) |
| Flakes, with rates | `access-round6` "Try again": 3 of 24 before (a race in the test, not the product), **0 of 44** after. A scroll-loop timeout in T-T7 and A-T9: 5 of 1,888 runs before the last whole run, 0 of 1,508 in it; cause not found (the renderer's main thread blocked; never on a static page) |
| F-T12 | **Not met**: median 73 ms (I1: 89; the `:last-child *` restyle of 2,753 elements is gone) |
| Type sizes (T-T4) | 310 pages at 390 and 1440: none over 8 |
| CLS (W-T3) | every CLS test passes; `layout-shift.mjs` worst 0, and 0.0055 at 4x CPU (≤ 0.028) |
| axe (W-T2) | 152 scans of the 19 listed pages: 0 with reduced motion and 0 at 1440. With motion allowed at 390, scanned at the page's very end, 32 scans flag one node: the footer's "Travel notices" link behind the **sticky header** (the link is wholly out of view there; the flag moves with the scroll offset and is absent on the Malay pages). Not a 2.5.8 failure (round14-a.md, I2). Nothing sits under the phone bar at the end of any page (60 to 150 px clear) |
| Lighthouse (W-T4) | Gate met against round 13's report: `/en` performance 88 (+12), LCP 3.55 s (−124 ms); the six URLs CLS ≤ 0.003, TBT ≤ 169 ms. Against round 13's code in the same session: the home LCP +78 / +216 ms, first paint **+145 to +160 ms on every page** (the main stylesheet is 44,256 B on the wire, 456 B past the two-round-trip size of 43,800 B in Lighthouse's model; round 13: 43,014 B); shop-dine LCP +291 / +402 ms (HTML +12 KB, 13 more scripts) |
| Forced colours (W-T5) | the strip, a board row, a one-ink tile and the lounge grid: boundaries and readable text in forced colours (dark and light) and the site's high contrast |
| Screens (W-T6) | `docs/design/redesign-preview/round14-*.jpg`, the twelve round-ten screens; one fix (the network button's label on one line at 390 px) |
| First-load JS / CSS | as I1, but My journey 231.3 KB (+0.6 over); CSS 42,352 B (+1,085 over M-T9) |

## Crossings listed under D-13 (each accepted or for the owner)

- `/[lang]/[airport]/flights` +30.5 KB on round 13 (budget +16): Motion on the board (`RouteMotion`, 17.9 KB).
  Accepted by the lead (17:30).
- `/[lang]/[airport]/shop-dine` +26.6 KB (budget +16): `RouteMotion` with layout features, the tile and plate
  code. For the owner (B listed it in B5/B6).
- `/[lang]/journey` +6.6 KB (budget +6; 231.3 KB at I2): the airline plate in saved flights.
- First-load CSS over 40.3 KB by 1,085 B at I2 (1,091 B at I1): the board row's container-query classes and the
  directory's (B2 +893 B, B3 +205 B, B5/B6 +654 B), after A7 deleted every rule the spec named. I2 found what it
  costs: the main stylesheet is 456 B past the size Lighthouse's model delivers in two round trips, so every page's
  first paint is about 150 ms later than round 13's in the same session.
- Lighthouse, same session as round 13's code (I2): shop-dine LCP +291 to +402 ms (its HTML +12 KB with the
  uncapped list, D-14, and 13 more scripts, D-13); the map +152 ms (its LCP is the first paint); the home +78 and
  +216 ms in two sessions (the gate against round 13's report is met). TBT over 200 ms in one session on `/en/kul`
  (237) and the map (210), neither in the gate.
- The 170 KB content budget: 11 more routes cross it (`Reveal`).

## Open items for the owner

1. **F-T12** (board, 4x CPU): the remaining long tasks are React's render of five rows and their entry animation
   (38 to 67 ms of script plus 20 to 59 ms of layout per commit). Options: accept, render pages of rows in
   smaller commits with `startTransition`, or lighter rows (fewer elements and container-query classes).
2. **Logos**: rerun `NODE_USE_ENV_PROXY=1 node scripts/logos/fetch.mjs --reuse-checks` when Wikimedia stops
   answering 429, then `node scripts/logos/build.mjs`, the contact sheet and `npx vitest run src/content/logos.test.ts`;
   six marks flagged `current: 'check'` await the lead's category rule.
3. **Grid 20** (transport options, P2 "should"): not built; summarising the planner card would move the touts
   warning and the fare timeline off the card.
4. **Shop-dine with filters in the URL** changes once after hydration (the page is static by design).
5. **Footer link under the sticky header at the page's very end** (axe `target-size`, one scroll position, 32 of
   152 W-T2 scans): judged not a failure, with the evidence in round14-a.md, I2 (the phone bar covers nothing).
6. **First paint +150 ms in Lighthouse** (I2): cut at least 456 B from the main stylesheet (1,085 B meets M-T9). The
   board row's and the directory's variant classes are where it can come from (round14-a.md, I2, request 2).
7. **Scroll-loop timeouts** (I2): 5 of 1,888 runs of T-T7 and A-T9 timed out with the renderer's main thread blocked,
   0 of 1,508 in the last whole run; cause not found.
8. **A-T3's shift check** (I2, decision 2): the strip's own shifts keep 0.001, the page's other shifts are held to the
   shell's 0.01: for the owner to confirm.

## Run in I2

Everything I1 had left for the verification step: the whole suite in both projects (W-T1), axe on every listed page
in both modes (W-T2), the CLS set (W-T3), Lighthouse on the six `lighthouserc.json` URLs with round 13's code as a
same-session reference (W-T4, `docs/qa/lighthouse-round14/`), forced colours and high contrast (W-T5) and the
twelve screens (W-T6). Numbers and decisions: round14-a.md, I2.
