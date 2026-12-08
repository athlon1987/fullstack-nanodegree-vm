# Round fourteen: combined summary (8 December 2026)

Spec: `docs/design/round14-spec.md` (binding; "Revised:" paragraphs win). Owner decisions D-1 to D-16: every default
accepted. Two streams worked on disjoint files (spec 9.1) and were merged in step I1 (the spec's A7). The detail,
with every number, is in the two stream logs:

- `docs/qa/fixes/round14-a.md`: A0 baselines, A1 type, A4 motion library, A2 ornaments, A3 alert strip, A5 reveals,
  A6 proportion, **I1 merge and integration** (the last section).
- `docs/qa/fixes/round14-b.md`: B0 logo pipeline, B1+B2 airline plates and board rows, B3+B4 seamless scroll and
  board motion, B5+B6 shops directory and its motion, B7+B8+B9 outlet page, credits, tests; the lead decisions of
  15:30 and 17:30.

Commits on this branch: A0 `dbbb157`, A1 `8d18918`, A4 `319b95c`, A2 `d85f3b1`, A3 `499a285`, A5 `cda83b2`, A6
`c56f0e2`; Stream B's B0 `32ec9c4` and `651c926`, B1+B2 `1fc9575`, B3+B4 `553dd23`, B5+B6 `4a07dde`, B7+B8+B9
`06bc2d8`; the merge `c7fb504` and the integration `058cbd2`.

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

## Crossings listed under D-13 (each accepted or for the owner)

- `/[lang]/[airport]/flights` +30.5 KB on round 13 (budget +16): Motion on the board (`RouteMotion`, 17.9 KB).
  Accepted by the lead (17:30).
- `/[lang]/[airport]/shop-dine` +26.6 KB (budget +16): `RouteMotion` with layout features, the tile and plate
  code. For the owner (B listed it in B5/B6).
- `/[lang]/journey` +6.5 KB (budget +6): the airline plate in saved flights.
- First-load CSS over 40.3 KB by 1,091 B: the board row's container-query classes and the directory's (B2 +893 B,
  B3 +205 B, B5/B6 +654 B), after A7 deleted every rule the spec named.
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
5. **Footer link under the fixed header at the page's very end** (axe `target-size`, one scroll position): judged
   not a failure; recorded.

## Not run in I1 (for the verification step)

The full Playwright suite in both projects (W-T1; I1's runs, more than 1,500 tests in the areas it touched, are listed in round14-a.md), axe on every
listed page in both modes (W-T2), the CLS set (W-T3), Lighthouse on the six `lighthouserc.json` URLs (W-T4),
forced-colours screenshots (W-T5) and the reviewers' 12 screens (W-T6).
