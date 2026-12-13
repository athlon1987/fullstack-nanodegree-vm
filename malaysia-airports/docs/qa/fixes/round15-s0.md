# Round 15, foundation stream S0 fix log

Spec: `docs/design/round15-spec.md` (binding; its section 10 wins over older text). S0 owns the files listed under S0
in spec 7.2 and lands before streams A, B and C. Owner decisions D-1 to D-18: every default accepted (spec 9.2). The
four accepted mockup deviations win over the spec (Help tiles 106 px on phones; the Help menu's large column titled
"Get help"; the phone Transport answer card; the phone Transport controls).

Each S0 step appends its own section below.

## S0.1 baseline, budget script, fixtures

13 December 2026 (Kuala Lumpur 14 December). Worktree `/home/user/r15-m` (branch `r15-m`, code equal to HEAD
`93494fd`). Build `NEXT_DIST_DIR=.next-r15m1 npx next build`, served by `next start -p 3710`
(`METRICS_STORE=memory TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`). `MA_DEMO_ALERT` unset, which at HEAD means `on`
(round 14's default): the demonstration strip is on every page of this baseline, so every first-screen chrome
figure below includes it (44 px desktop, 57 px phone where it wraps to two lines).

### Files (all new, all S0's under spec 7.2)

| File | What |
|---|---|
| `scripts/qa/round15-budgets.mjs` | The budget script: audit 1's `measure.js` ported, with the spec's three new counting rules, the binding table of spec 1.2 encoded per page-type key (`BUDGETS`, `FIRST_SCREEN`, `CHROME`, `DESKTOP`, `SMALL_PRINT`, `MEDIA`, `TYPE_SIZES`, `ANSWER_TOP`, `NAV`), `pageTypeOf`, `measurePage`, `checkPage`, `checkPair`, and a pass/fail table printer. Usage is documented at its top. |
| `scripts/qa/round15-fixtures.ts` | Writes the two fixtures below from a build's manifests, the content layer and the served build (`npx tsx scripts/qa/round15-fixtures.ts --dist=.next-r15m1 --base=http://localhost:3710`). |
| `e2e/fixtures/round14-urls.txt` | CM-T3: 2,362 URLs with the status each answered at HEAD (redirects not followed) and the Location of each redirect. |
| `e2e/fixtures/round14-facts.json` | CM-T8: 556 fact records with the words that show them and the page that showed them at HEAD. |
| `e2e/support/round15.ts` | Shared helpers: page lists, viewport presets (390 x 844 touch, 1440 x 900), storage presets (light, reduced motion, KLIA chosen), the script's measurement and checks re-exported with types, server-HTML helpers (`htmlText`, `htmlIds`, `pageIndex`, `fetchHtml`), fixture readers, `recordOnPage`. |
| `e2e/round15-budgets.spec.ts` | BU-T1 to BU-T13 (spec 8.1), 128 tests (118 page tests, 2 media, 8 navigation sizes). |
| `e2e/round15-completeness.spec.ts` | CM-T2 to CM-T8 (spec 8.4; CM-T1 is S0.2's unit test), 30 tests. |

### The budget script: how it counts

Run against a production build:

```
node scripts/qa/round15-budgets.mjs --base=http://localhost:3710 [--pages=listed|types|/kul,/en/help]
     [--langs=en,ms] [--widths=390,1440] [--airports=none,kul] [--workers=2] [--demo-alert=home|on]
     [--out=<file.json>] [--shots=<dir>]
```

The default page set is spec 8's 49 listed pages (the three `/ms` ones are the same pages in Malay) plus the 10 other
guides, each in English and Malay at both widths with nothing chosen, and in English with KLIA chosen: 354
measurements in about 12 minutes with 2 workers. `--pages=types` adds every hub, picker and corporate page (BU-T1).
It exits 1 when a binding check fails; a missed "should" (6 type sizes on hubs and pickers) is shown with `?`.

Counting rules, from audit 1 with the spec's additions: a choice is a visible, outermost interactive element,
counted once per path for links (a `#fragment` no longer makes a path distinct; the query still does), once per name
for inputs and once per label for buttons; the skip link (`.sr-only`), hidden, `inert` and `aria-hidden` elements
and 1 x 1 boxes are not counted; the phone bar counts. The shell (concept banner, header, local nav, bottom bar) is
one group and the alert strip its own. Small print is a text run below 14 px, or a run of non-link 14 px text in a
secondary colour (`--color-ink-2`, `--color-ink-3`, or a `--color-muted` if S0.3 adds one), outside tags, the alert
strip, the concept banner and `[data-legal]`; a run is grouped by its nearest block-level host; a screen is each
844 / 900 px window from the top. Heights are the document's scroll height (the phone footer and bar spacer
included). The page is measured at scroll 0 after `networkidle`, with reduced motion on in both the browser and the
site's own setting, then scrolled 600 px for the sticky chrome.

Decisions taken where the spec says "should" or leaves room:

- **Page types come from the path** (spec 2.5's offered lists and spec 3's templates are encoded in `pageTypeOf`).
  A page may declare its budget type with `data-page-type`, but only when the value is one of the budget keys; any
  other value (for example the scroll-padding classes S0.3 sets per page type) is ignored and the path decides.
- **Groups without `data-block`** fall back to the audit's block rule (main's top-level blocks, and their children
  when a block is taller than a screen), refined to the nearest form, list, tab set, card or section inside the
  block. On the round-14 home this counts 7 groups on the phone (alert, shell, the hero's search, its chips row,
  "Search arrivals instead", the mode tabs, the notice card); audit 1 counted 6 with the banner and header apart,
  so 5 under the new shell rule. The fallback overcounts somewhat; the rebuilt pages should carry `data-block` on
  each block of `<main>`, and then the nearest `[data-block]` is the group.
- **Chrome** is the union of first-screen rows covered by the alert strip, the concept banner (`[data-concept-banner]`,
  else the bar holding the About this prototype link), the header, the local nav (`[data-local-nav]`, else round
  14's compact airport bar, `[data-airport-tabs]` and the corporate sub-nav) and the bottom bar, with 2 px of slack
  for hairline borders.
- **No scroll pass before measuring.** Reduced motion means reveals hide nothing, and scrolling to the end would
  make the board load more rows (its budget is "on load"). Heights match the audits to the pixel (home 10,422 with
  the audit's alert text, KLIA 9,591, transport 9,616, shops 32,109, corporate About 10,349).
- **The listed "one flight detail"** is `/kul/flights/:next`, resolved when a run starts to the first KLIA departure
  at least 3 hours ahead (from the feed). A fixed past id renders a short page (2,939 px at 390 for
  `mh2626-20261118-d`, against 6,856 px for a flight later today, the audit's figure).
- Tags are `[data-tag]`, else round 14's `[data-provenance]` and `[data-demo-marker]` (the outermost of nested
  ones); a "row" is the nearest `li`, `tr`, `article`, `[data-row]`, `[data-card]` or `details`.
- BU-6f reads `[data-notice-id]` and BU-6g `[data-block="departures-preview"]`; neither exists at HEAD, so both
  report 0 there (see "Requests for integration").

### S0.1 baseline

HEAD `93494fd`, English, nothing chosen unless stated; "✗" = over its spec 1.2 budget. "Height 390" includes the
1,818 px footer (Malay 1,889). The footer is 652 px at 1440 (Malay 708: over the 680 budget). First-screen
choices use the new once-per-path rule, so they are 1 or 2 lower than the audits' counts where a fragment link
duplicated a path.

| Page | Budget type | Height 390 EN | Height 390 MS | Height 1440 EN (ratio) | First-screen choices 390 / 1440 | Groups 390 / 1440 | Chrome 390 / 1440 | Sticky 390 / 1440 | 12 px / 14 px runs, worst screen (390) | Tags 1st | Visible h2 | Binding fails 390 / 1440 |
|---|---|---:|---:|---:|---|---|---|---|---|---:|---:|---|
| `/en` | home | 10,444 / 3,300 ✗ | 11,073 / 3,550 ✗ | 7,177 (0.69) | 19 / 27 (max 20 / 24) | 7 / 7 | 205 / 145 | 115 / 68 | 8 / 5 | 0 | 6 | 11 / 11 |
| `/en/about-this-prototype` | about-prototype | 15,041 / 7,000 ✗ | 16,484 / 7,500 ✗ | 8,418 (0.56) | 8 / 17 (max 15 / 18) | 4 / 4 | 205 / 145 | 115 / 68 | 23 / 5 | 0 | 7 | 10 / 10 |
| `/en/accessibility` | accessibility | 13,002 / 4,850 ✗ | 14,047 / 5,200 ✗ | 8,689 (0.67) | 10 / 17 (max 15 / 18) | 4 / 5 | 205 / 145 | 115 / 68 | 17 / 5 | 0 | 7 | 10 / 11 |
| `/en/accessibility/statement` | not-found | 404 (new route) | | | | | | | | | | |
| `/en/airports` | airports | 8,105 / 3,100 ✗ | 8,719 / 3,350 ✗ | 4,866 (0.6) | 12 / 25 (max 15 / 18) | 4 / 4 | 205 / 145 | 115 / 68 | 10 / 8 | 0 | 5 | 5 / 6 |
| `/en/bki` | hub-full | 8,005 / 2,800 ✗ | 8,121 / 3,000 ✗ | 4,590 (0.57) | 10 / 30 (max 19 / 23) | 4 / 6 | 205 / 176 | 172 / 117 | 20 / 3 | 0 | 7 | 10 / 12 |
| `/en/bki/transit` | transit-short | 6,694 / 2,100 ✗ | 6,974 / 2,250 ✗ | 3,960 (0.59) | 10 / 22 (max 18 / 24) | 2 / 3 | 262 / 247 | 115 / 117 | 12 / 4 | 0 | 6 | 12 / 11 |
| `/en/concierge` | concierge | 4,127 / 2,300 ✗ | 4,326 / 2,450 ✗ | 1,941 (0.47) | 16 / 31 (max 15 / 18) | 7 / 8 | 205 / 145 | 115 / 68 | 8 / 6 | 0 | 3 | 10 / 11 |
| `/en/corporate` | corporate | 9,197 / 2,550 ✗ | 9,360 / 2,750 ✗ | 5,058 (0.55) | 19 / 26 (max 21 / 25) | 5 / 5 | 205 / 145 | 115 / 68 | 23 / 5 | 0 | 6 | 11 / 10 |
| `/en/corporate/about` | corp-about | 10,349 / 5,300 ✗ | 10,781 / 5,700 ✗ | 10,945 (1.06) | 19 / 26 (max 15 / 18) | 4 / 4 | 302 / 189 | 115 / 68 | 48 / 11 | 0 | 9 | 12 / 11 |
| `/en/corporate/leadership` | corp-leadership | 12,428 / 4,150 ✗ | 12,637 / 4,450 ✗ | 5,348 (0.43) | 20 / 27 (max 15 / 18) | 5 / 5 | 302 / 189 | 115 / 68 | 7 / 4 | 0 | 4 | 13 / 12 |
| `/en/corporate/news` | corp-news | 12,083 / 3,350 ✗ | 12,237 / 3,600 ✗ | 5,187 (0.43) | 20 / 28 (max 15 / 18) | 5 / 5 | 302 / 189 | 115 / 68 | 43 / 5 | 0 | 3 | 12 / 11 |
| `/en/corporate/news/klia-aerotrain-returns` | news-article | 4,542 / 2,550 ✗ | 4,673 / 2,750 ✗ | 2,393 (0.53) | 20 / 32 (max 15 / 18) | 4 / 7 | 302 / 189 | 115 / 68 | 10 / 2 | 1 | 4 | 9 / 11 |
| `/en/credits` | credits | 34,573 / 2,500 ✗ | 37,371 / 2,700 ✗ | 16,868 (0.49) | 8 / 20 (max 15 / 18) | 3 / 4 | 205 / 145 | 115 / 68 | 7 / 11 | 0 | 19 | 5 / 6 |
| `/en/flights` | flights-picker | 6,390 / 2,200 ✗ | 6,795 / 2,400 ✗ | 3,992 (0.62) | 9 / 18 (max 15 / 18) | 3 / 4 | 205 / 145 | 115 / 68 | 25 / 2 | 0 | 3 | 6 / 6 |
| `/en/guides` | guides | 9,867 / 2,550 ✗ | 10,084 / 2,750 ✗ | 5,359 (0.54) | 11 / 21 (max 21 / 25) | 4 / 4 | 205 / 145 | 115 / 68 | 7 / 4 | 0 | 7 | 6 / 6 |
| `/en/guides/arriving` | guide | 14,157 / 4,500 ✗ | 15,015 / 4,850 ✗ | 7,614 (0.54) | 10 / 18 (max 15 / 18) | 4 / 4 | 205 / 145 | 115 / 68 | 21 / 4 | 0 | 7 | 8 / 8 |
| `/en/guides/baggage` | guide | 7,613 / 4,500 ✗ | 8,163 / 4,850 ✗ | 4,574 (0.6) | 10 / 20 (max 15 / 18) | 4 / 6 | 205 / 145 | 115 / 68 | 17 / 5 | 1 | 6 | 9 / 11 |
| `/en/guides/check-in` | guide | 8,560 / 4,500 ✗ | 8,912 / 4,850 ✗ | 4,922 (0.57) | 10 / 19 (max 15 / 18) | 4 / 6 | 205 / 145 | 115 / 68 | 13 / 5 | 0 | 7 | 9 / 11 |
| `/en/guides/departing` | guide-departing | 11,363 / 4,300 ✗ | 12,239 / 4,600 ✗ | 6,146 (0.54) | 10 / 20 (max 15 / 18) | 4 / 6 | 205 / 145 | 115 / 68 | 16 / 4 | 0 | 6 | 9 / 11 |
| `/en/guides/families` | guide | 7,165 / 4,500 ✗ | 7,563 / 4,850 ✗ | 3,998 (0.56) | 10 / 19 (max 15 / 18) | 4 / 6 | 205 / 145 | 115 / 68 | 16 / 3 | 0 | 6 | 9 / 11 |
| `/en/guides/first-time` | guide | 10,788 / 4,500 ✗ | 11,828 / 4,850 ✗ | 6,304 (0.58) | 10 / 19 (max 15 / 18) | 4 / 5 | 205 / 145 | 115 / 68 | 18 / 4 | 0 | 7 | 9 / 11 |
| `/en/guides/immigration-customs` | guide | 13,010 / 4,500 ✗ | 13,710 / 4,850 ✗ | 7,290 (0.56) | 10 / 21 (max 15 / 18) | 4 / 6 | 205 / 145 | 115 / 68 | 22 / 4 | 0 | 8 | 9 / 11 |
| `/en/guides/neurodivergent` | guide | 7,906 / 4,500 ✗ | 8,181 / 4,850 ✗ | 4,798 (0.61) | 10 / 20 (max 15 / 18) | 4 / 6 | 205 / 145 | 115 / 68 | 17 / 5 | 1 | 7 | 9 / 11 |
| `/en/guides/older-travellers` | guide | 7,192 / 4,500 ✗ | 7,504 / 4,850 ✗ | 4,289 (0.6) | 10 / 21 (max 15 / 18) | 4 / 6 | 205 / 145 | 115 / 68 | 18 / 3 | 1 | 6 | 9 / 11 |
| `/en/guides/reduced-mobility` | guide | 7,757 / 4,500 ✗ | 8,271 / 4,850 ✗ | 4,570 (0.59) | 10 / 20 (max 15 / 18) | 4 / 6 | 205 / 145 | 115 / 68 | 17 / 6 | 1 | 6 | 9 / 11 |
| `/en/guides/security` | guide-security | 7,909 / 4,950 ✗ | 8,303 / 5,300 ✗ | 4,528 (0.57) | 10 / 20 (max 15 / 18) | 4 / 6 | 205 / 145 | 115 / 68 | 19 / 5 | 1 | 6 | 9 / 11 |
| `/en/help` | help | 11,081 / 2,600 ✗ | 11,681 / 2,800 ✗ | 5,473 (0.49) | 12 / 22 (max 21 / 25) | 5 / 6 | 205 / 145 | 115 / 68 | 17 / 4 | 0 | 8 | 9 / 9 |
| `/en/help/baggage` | help-topic | 4,438 / 2,200 ✗ | 4,610 / 2,350 ✗ | 2,306 (0.52) | 11 / 23 (max 15 / 18) | 4 / 7 | 205 / 145 | 115 / 68 | 5 / 3 | 2 | 6 | 6 / 9 |
| `/en/help/contact` | help-contact | 5,338 / 2,000 ✗ | 5,499 / 2,150 ✗ | 2,576 (0.48) | 12 / 29 (max 15 / 18) | 5 / 9 | 205 / 145 | 115 / 68 | 15 / 4 | 0 | 6 | 9 / 11 |
| `/en/journey` | journey | 3,625 / 2,300 ✗ | 3,832 / 2,450 ✗ | 2,210 (0.61) | 8 / 17 (max 15 / 18) | 3 / 4 | 205 / 145 | 115 / 68 | 5 / 2 | 0 | 3 | 4 / 5 |
| `/en/kch` | hub-short | 7,716 / 1,800 ✗ | 7,854 / 1,950 ✗ | 4,676 (0.61) | 9 / 30 (max 19 / 23) | 3 / 6 | 205 / 194 | 172 / 117 | 22 / 5 | 0 | 7 | 10 / 12 |
| `/en/kch/transit` | transit-short | 5,962 / 2,100 ✗ | 6,214 / 2,250 ✗ | 3,633 (0.61) | 10 / 22 (max 18 / 24) | 2 / 3 | 261 / 247 | 115 / 117 | 12 / 4 | 0 | 6 | 12 / 11 |
| `/en/kul` | hub-full | 9,591 / 2,800 ✗ | 9,841 / 3,000 ✗ | 5,404 (0.56) | 11 / 32 (max 19 / 23) | 4 / 7 | 205 / 174 | 172 / 117 | 25 / 5 | 0 | 8 | 12 / 14 |
| `/en/kul/facilities` | facilities | 12,712 / 3,500 ✗ | 12,896 / 3,750 ✗ | 13,063 (1.03) | 16 / 28 (max 18 / 24) | 4 / 5 | 261 / 247 | 115 / 117 | 64 / 35 | 0 | 15 | 12 / 13 |
| `/en/kul/flights` | board | 5,389 / 5,000 ✗ | 5,501 / 5,400 ✗ | 3,502 (0.65) | 12 / 26 (max 24 / 34) | 3 / 3 | 261 / 247 | 115 / 117 | 8 / 0 | 1 | 0 | 9 / 8 |
| `/en/kul/flights/ak6336-20261214-d` | flight-detail | 6,856 / 3,600 ✗ | 7,519 / 3,900 ✗ | 3,404 (0.5) | 10 / 25 (max 18 / 24) | 5 / 6 | 205 / 145 | 115 / 68 | 18 / 3 | 1 | 4 | 10 / 10 |
| `/en/kul/lounges` | lounges | 11,645 / 4,100 ✗ | 12,090 / 4,400 ✗ | 6,459 (0.55) | 11 / 24 (max 18 / 24) | 3 / 4 | 261 / 247 | 115 / 117 | 25 / 17 | 0 | 6 | 12 / 11 |
| `/en/kul/map` | map | 8,791 / 3,100 ✗ | 8,952 / 3,350 ✗ | 13,964 (1.59) | 14 / 29 (max 24 / 34) | 4 / 5 | 261 / 247 | 115 / 117 | 12 / 12 | 0 | 3 | 11 / 12 |
| `/en/kul/meeting` | not-found | 404 (new route) | | | | | | | | | | |
| `/en/kul/parking` | parking | 9,732 / 2,800 ✗ | 10,097 / 3,000 ✗ | 5,457 (0.56) | 12 / 25 (max 18 / 24) | 4 / 5 | 261 / 247 | 115 / 117 | 22 / 7 | 1 | 5 | 13 / 14 |
| `/en/kul/shop-dine` | shop-dine | 32,109 / 4,100 ✗ | 34,592 / 4,400 ✗ | 19,599 (0.61) | 14 / 28 (max 24 / 34) | 5 / 6 | 261 / 247 | 115 / 117 | 7 / 6 | 0 | 4 | 12 / 11 |
| `/en/kul/shop-dine/eraman-duty-free-mall-terminal-1` | outlet | 4,565 / 2,650 ✗ | 4,818 / 2,850 ✗ | 2,426 (0.53) | 11 / 28 (max 18 / 24) | 3 / 6 | 261 / 247 | 115 / 117 | 8 / 6 | 1 | 3 | 9 / 10 |
| `/en/kul/transit` | transit-klia | 11,921 / 4,400 ✗ | 12,381 / 4,700 ✗ | 6,187 (0.52) | 11 / 24 (max 18 / 24) | 3 / 3 | 261 / 247 | 115 / 117 | 13 / 12 | 0 | 5 | 13 / 12 |
| `/en/kul/transport` | transport | 9,616 / 3,500 ✗ | 10,084 / 3,750 ✗ | 6,900 (0.72) | 11 / 24 (max 18 / 24) | 3 / 5 | 261 / 247 | 115 / 117 | 26 / 12 | 0 | 6 | 13 / 14 |
| `/en/map` | picker | 5,720 / 1,500 ✗ | 5,978 / 1,600 ✗ | 3,243 (0.57) | 9 / 19 (max 15 / 18) | 3 / 4 | 205 / 145 | 115 / 68 | 30 / 1 | 0 | 3 | 5 / 6 |
| `/en/notices` | notices | 4,538 / 1,850 ✗ | 4,789 / 2,000 ✗ | 2,507 (0.55) | 8 / 20 (max 15 / 18) | 3 / 5 | 205 / 145 | 115 / 68 | 59 / 6 | 1 | 9 | 9 / 11 |
| `/en/offline` | offline | 4,075 / 2,300 ✗ | 4,370 / 2,450 ✗ | 2,219 (0.54) | 8 / 18 (max 15 / 18) | 3 / 3 | 205 / 145 | 115 / 68 | 7 / 3 | 0 | 5 | 5 / 5 |
| `/en/pen` | hub-full | 8,159 / 2,800 ✗ | 8,342 / 3,000 ✗ | 4,639 (0.57) | 10 / 30 (max 19 / 23) | 4 / 6 | 205 / 194 | 172 / 117 | 13 / 3 | 0 | 7 | 10 / 12 |
| `/en/pen/map` | map | 10,831 / 3,100 ✗ | 11,018 / 3,350 ✗ | 6,463 (0.6) | 14 / 27 (max 24 / 34) | 4 / 5 | 261 / 247 | 115 / 117 | 12 / 9 | 0 | 3 | 11 / 11 |
| `/en/pen/shop-dine` | coming-soon | 5,883 / 1,600 ✗ | 6,205 / 1,750 ✗ | 3,592 (0.61) | 11 / 22 (max 15 / 18) | 3 / 5 | 261 / 247 | 115 / 117 | 7 / 4 | 0 | 4 | 9 / 10 |
| `/en/pen/transit` | transit-short | 5,492 / 2,100 ✗ | 5,744 / 2,250 ✗ | 3,231 (0.59) | 10 / 22 (max 18 / 24) | 2 / 3 | 261 / 247 | 115 / 117 | 9 / 3 | 0 | 5 | 11 / 10 |
| `/en/pen/transport` | transport | 5,727 / 3,500 ✗ | 6,022 / 3,750 ✗ | 4,574 (0.8) | 11 / 22 (max 18 / 24) | 3 / 4 | 261 / 247 | 115 / 117 | 26 / 14 | 0 | 3 | 11 / 10 |
| `/en/pkg` | hub-directory | 5,698 / 1,500 ✗ | 5,877 / 1,600 ✗ | 2,998 (0.53) | 10 / 23 (max 15 / 18) | 3 / 4 | 262 / 194 | 115 / 117 | 7 / 7 | 0 | 3 | 8 / 9 |
| `/en/pkg/meeting` | not-found | 404 (new route) | | | | | | | | | | |
| `/en/privacy` | privacy | 9,306 / 4,600 ✗ | 9,910 / 4,950 ✗ | 5,253 (0.56) | 9 / 18 (max 15 / 18) | 4 / 4 | 205 / 145 | 115 / 68 | 8 / 5 | 0 | 6 | 8 / 8 |
| `/en/search` | search | 2,792 / 1,950 ✗ | 2,891 / 2,100 ✗ | 1,672 (0.6) | 9 / 19 (max 15 / 18) | 4 / 4 | 205 / 145 | 115 / 68 | 5 / 0 | 0 | 0 | 4 / 5 |
| `/en/shop-dine` | picker | 5,439 / 1,500 ✗ | 5,668 / 1,600 ✗ | 3,214 (0.59) | 9 / 18 (max 15 / 18) | 3 / 4 | 205 / 145 | 115 / 68 | 25 / 1 | 0 | 3 | 5 / 5 |
| `/en/transit` | not-found | 404 (new route) | | | | | | | | | | |


`/en/kul/flights/:flight` is `ak6336-20261214-d` (AirAsia to Penang, 07:00); `/en/kul/meeting`, `/en/pkg/meeting`,
`/en/transit` and `/en/accessibility/statement` do not exist at HEAD (the first three are new routes; `/pkg/meeting`
is the designed 404 by design).

**Every guide** (spec 1.2's "Other guides" row asks S0.1 to record each): arriving 14,157 (Malay 15,015), baggage
7,613 (8,163), check-in 8,560 (8,912), departing 11,363 (12,239), families 7,165 (7,563), first-time 10,788
(11,828), immigration-customs 13,010 (13,710), neurodivergent 7,906 (8,181), older-travellers 7,192 (7,504),
reduced-mobility 7,757 (8,271), security 7,909 (8,303). Three guides are above the "4,438 to 9,867" range the spec's
row quotes from the audit: arriving, immigration-customs and first-time; the budget (4,500 / 4,850) is unchanged.

**KLIA chosen** (English): heights move by at most 87 px (home 10,478 at 390 and 7,175 at 1440; KLIA hub
unchanged). First-screen counts and groups are the same as with nothing chosen except on `/en/concierge` (+1 at
both widths), `/en/flights` and `/en/shop-dine` (+1 at 1440) and `/en/search` (+2 and one more group at both
widths), where the chosen airport adds a control. A sample:

|---|---|---|---|
| `/en` | 19 / 27 | 7 / 7 | 1 / 0 |
| `/en/airports` | 12 / 25 | 4 / 4 | 0 / 0 |
| `/en/bki` | 10 / 30 | 4 / 6 | 0 / 0 |
| `/en/corporate` | 19 / 26 | 5 / 5 | 2 / 1 |
| `/en/flights` | 9 / 19 | 3 / 4 | 0 / 0 |
| `/en/guides` | 11 / 21 | 4 / 4 | 0 / 0 |
| `/en/help` | 12 / 22 | 5 / 6 | 0 / 0 |
| `/en/kul` | 11 / 32 | 4 / 7 | 1 / 1 |
| `/en/kul/shop-dine` | 14 / 28 | 5 / 6 | 0 / 0 |
| `/en/kul/transport` | 11 / 24 | 3 / 5 | 0 / 1 |
| `/en/map` | 9 / 19 | 3 / 4 | 0 / 0 |
| `/en/pen` | 10 / 30 | 4 / 6 | 0 / 0 |


**Checks failed, all 354 measurements** (binding checks; each measurement runs about 30):

|---|---:|
| BU-1 | 180 / 183 |
| BU-1d | 0 / 165 |
| BU-1f | 220 / 330 |
| BU-1r | 3 / 165 |
| BU-2 | 115 / 330 |
| BU-2a | 127 / 330 |
| BU-2b | 0 / 330 |
| BU-4 | 315 / 315 |
| BU-5 | 323 / 330 |
| BU-5s | 243 / 330 |
| BU-6a | 618 / 660 |
| BU-6b | 27 / 660 |
| BU-6c | 384 / 984 |
| BU-6d | 216 / 330 |
| BU-6e | 141 / 660 |
| BU-6f | 0 / 324 |
| BU-6g | 0 / 330 |
| BU-6h | 126 / 330 |
| BU-6i | 6 / 78 |
| BU-7a | 27 / 660 |
| BU-7b | 66 / 330 |
| BU-8 | 0 / 330 |
| BU-8s | 0 / 48 |
| BU-T9 | 78 / 78 |

### The fixtures

**`e2e/fixtures/round14-urls.txt`** (CM-T3), from `.next-r15m1`'s route list, not the sitemap: 2,362 URLs, each
with the status HEAD answered (974 × 200, 1,034 × 307, 342 × 308, 6 × 404, 3 × 400, 3 × 405) and, for a redirect,
its Location. Groups (each URL listed once, in the first group that names it): 4 catch-all samples (`/api/nope`,
`/en/no-such-page`, `/ms/no-such-page`, `/no-such-file.txt`, all 404); 540 coming-soon pages (39 airports × 8
sections less the 42 with content, both locales); `SITEMAP_EXCLUDED` (10); the not-published redirect with its
parameters (2); one flight detail per board airport (21 × 2, departures of 18 November 2026, which keep
answering); 68 JSON, feed, plan and image routes (search index, concierge knowledge, journey content for the 6
airports with content, the 3 floor plans, each board's feed and the national feed with `date=2026-11-18`, the OG
image); `SHORTCUTS` (70); `AIRPORT_SHORTCUTS` for every airport (702); every legacy redirect source plus one
unknown path per old airport tree (600); the parameterless routes of `app-path-routes-manifest.json` (71: APIs,
icons, manifest, robots, sitemap); and the rest of `prerender-manifest.json` (253). Next.js's internal
`/_not-found` and `/_global-error` are left out: they redirect to a locale and answer 404 even at HEAD. Locale-less
shortcuts (`/contact`) are left out on purpose: they are two hops by design (`src/proxy.ts` adds the locale, then
the shortcut redirects), which CM-T3's no-chain rule would reject.

**`e2e/fixtures/round14-facts.json`** (CM-T8): 556 records. Per airport with content: 27 facilities (15, plus 9
lounges, 1 hotel, 2 rest areas), 8 curated outlets, 17 transport options, 7 car parks, 5 notices, and the 357
published places of the floor plans (114 shops, 94 restaurants, 103 facilities, 39 transport points, 7 lounges);
the network notices (2 demonstration ones); and every corporate fact: 4 key figures, 8 ownership, 2 profile, 3
brand, 5 group companies, 5 operating agreements, 4 recognition, 3 sustainability targets, 2 identity, 16 traffic
figures (with the release pattern), 2 projects and 4 project facts, 17 milestones, 5 carbon accreditations, 12
media items, 2 news items, 29 leaders and 10 report years. Each record carries its words (`needles`; English name,
label or title; a lot code in a place name, "Heinemann Duty Free (S5-1a-01a)", also gives the bare brand) and,
where the page that showed it also showed one, a `context` string (the location, the value, the period) that must
be on the same page, so a record cannot be satisfied by another that shares its name ("Prayer room"): 235 records
have one. The generator found **550 of 556 on some English page of HEAD** (541 by their words, matched case-
insensitively in the text and the `alt`, `aria-label` and `title` names, since the directory names a brand by its
logo); the 6 it did not are Terminal 2 floor-plan places that only the client-loaded `/en/kul/map/plan/T2` JSON
carries (taxi coupon counters, a sensory wall, and Asia Car, Xplore Drive, PRAC and Europcar car rental). Their
`foundAtHead` is `null` and CM-T8 does not ask for them.

### Tests run on the baseline build (to prove they execute)

Static checks: `npx tsc --noEmit` 0 errors (with the build's `.next-r15m1/types` added to `include` for the run,
then `tsconfig.json` restored), `npx eslint` 0 problems, `npx vitest run` 1,073 passed in 72 files (S0.1 adds no
unit test and changes no app code; a first run while the e2e suite loaded all four CPUs timed out
`engine.test.ts`'s property test at 5 s, and the unloaded run passed).

**`e2e/round15-completeness.spec.ts`** (desktop project, 2 workers, 23 minutes): 15 passed, 15 failed. The phone
crawls took 20 minutes each in that run, walking every page in reach to look for `/credits`; with the shell's
dialogs then opened once per kind of page instead of once per airport, and no `networkidle` wait (the links are in
the server HTML), the same `/en` phone crawl took 1.7 minutes with the same result.

| Test | On HEAD | Why |
|---|---|---|
| CM-T3, 11 groups, 2,362 URLs | **pass** | The fixture's own build |
| CM-T8, 550 records over every English page of the fixture and the sitemap (about 450) | **pass** | The fixture's own build |
| CM-T7 redirect Locations with a fragment | **pass** | The legacy Fast Track and car-rental fragments resolve |
| CM-T2 desktop, `/en` and `/ms` | **pass** | 153 sitemap pages each, all within 3 clicks (the header's 6 links and the footer reach them) |
| CM-T2 phone, `/en` and `/ms` | fail | `/en/credits` (`/ms/credits`) is linked only from the footer, which phones do not rely on (BU-3): not reached within 4 taps. The rest (152) are within 4 |
| CM-T4, 8 tests | fail | The 4 redirects do not exist at HEAD (S0.4; C1 for `#corporate-office`) |
| CM-T5 | fail | 17 of 47 canaries are not yet at their new homes: the labels and gaps sections, source coverage, car rental and the moved FAQs on About this prototype; the moved FAQs on `/privacy` and `/accessibility`; My needs on `/journey`; "Rest airside or landside" on `/kul/transit`; "Programmes are listed on the portal" on Careers; the corporate office address and investors line on `/help/contact`; the registration number on About; the targets on `/accessibility/statement` (a new route). The other 30 already hold their fact |
| CM-T6 | fail | `/en/corporate` (the company overview) is not in `/en/search/index.json` (a real gap at HEAD; `src/lib/search` is A's) |
| CM-T7 spec 2.10 anchors | fail | 5 of 14 do not exist yet: `labels`, `meeting-point`, `corporate-office`, `between-the-terminals` (HEAD's id is `between-terminals`), `notices-kul` |
| CM-T7 search, concierge and FAQ fragments, `en` and `ms` | fail | **A real defect at HEAD:** the concierge's knowledge links 30 guide sections per language as `/guides/<slug>#<section>`, but the guide pages give each section `id="section-<section>"`, so every one of those links lands at the top of the guide (`src/lib/concierge`, A's). Plus `#meeting-point` (new, C4) |

**`e2e/round15-budgets.spec.ts`** (desktop project, 2 workers, 11 minutes): 2 passed (`/en/pkg/meeting` and
`/ms/pkg/meeting` answer the designed 404), 126 failed, as expected on the round-14 design. Failures per acceptance
test across the 110 page tests that answer 200: BU-T1 110, BU-T2 70, BU-T3 69, BU-T4 110, BU-T5 110, BU-T6 100,
BU-T7 54, BU-T8 110 (no `data-local-nav` or `data-site-menu` at HEAD), BU-T9 26 (no `data-answer` at HEAD), BU-T10
42, BU-T11 30, BU-T12 0, BU-T13 2. The 6 new routes' tests (`/kul/meeting`, `/transit`,
`/accessibility/statement` in both languages) fail on their 404 status as well. BU-T11 without reduced motion: a
video on `/en`, `/en/kul` and `/en/flights` at 390, 2 Pause controls on `/en/kul/flights` and `/en/kul/transport`.
BU-T8: the phone Menu's level 1 has 22 controls (budget 10); the header test and the Sections test fail for want of
the round-15 attributes.

### Requests for integration

- **Attributes the script and tests read, beyond spec 7.3's list:** `data-notice-id="{id}"` on each rendered notice
  (BU-6f "a notice at most once": without it the check reports 0), and `data-concept-banner` on the concept banner
  row (the script falls back to the row holding the About this prototype link). I ask S0.3 to add both to 7.3's
  attribute list, and C3 / B3 to apply `data-notice-id`.
- **The departures preview** must carry `data-block="departures-preview"` (spec 8.1 BU-T7 names it) wherever B1's
  `DeparturesPreview` renders, and every block of `<main>` should carry a `data-block` name: without one the script
  falls back to a heuristic that overcounts groups (BU-2a).
- **`data-page-type` values:** the script uses a value only when it is one of its budget keys (`home`, `hub-full`,
  `hub-short`, `hub-directory`, `picker`, `flights-picker`, ... listed in `BUDGETS`). If S0.3's scroll-padding values
  are coarser (`airport`, `corporate`, `default`), nothing breaks: the path decides.
- **BU-T8's structural assumptions** (in `e2e/round15-budgets.spec.ts`, adjust there if A1 / A2 / B1 build
  differently): header menu buttons are `button[aria-controls][aria-expanded]` inside `[data-site-header]`, and
  each controlled panel's columns are its outermost `ul` / `ol`; the phone Menu opens from the bottom bar's last
  button as a `role="dialog"`, its level-2 rows are `button[aria-expanded="false"]` or `button[data-menu-level]`,
  and "‹ Menu" has the accessible name "Menu"; the Sections panel opens from `[data-local-nav] button[aria-expanded]`
  and is `[data-sections-panel]`.
- **CM-T2's crawl** opens, on one page of each kind (network, airport), the shell's dialogs
  (`[data-site-header] button[aria-haspopup="dialog"]` and the bottom bar's buttons), and on every airport page the
  local nav's `button[aria-haspopup="dialog"]`; links inside a closed `<details>`, a hidden panel its visible
  button controls (`aria-controls`) or a `data-reveal-group` cost one more tap each. Content that a button renders
  only after it is pressed, other than those dialogs, is not seen: A2's level-2 rows should be in the DOM (hidden)
  or behind `aria-controls`. A crawl walks at most 600 pages.
- **Overlap with S0.2:** S0.2 wrote `e2e/round15-redirects.spec.ts` (CM-T4) in the main copy; my completeness spec
  has CM-T4 too (Location and landing in view). Keep both or drop one at I1; they assert the same table.
- **Findings at HEAD for the owners:** the concierge's 30 dead guide anchors per language and `/corporate` missing
  from the search index (both A's, A5), and `/credits` reachable on a phone only through the footer (A2's
  "About this site" group fixes it).

### Expected failures in other streams' specs

None: S0.1 changed no app code and no existing spec. Its new specs fail on the round-14 design as listed above and
are expected to pass from integration (CM-T3, CM-T6 after A5's search fix, and CM-T8 must pass at every step).

### Unfinished

Nothing in S0.1's list. Not done on purpose: the README of `scripts/qa` does not yet list the two new scripts
(the step commits only its new files and this section; their usage is at the top of each file).

## S0.2, S0.4, S0.6: site tree, redirects, dictionaries

13 December 2026. Build `NEXT_DIST_DIR=.next-r15s01 next build`, served by `next start -p 3715`
(`METRICS_STORE=memory TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`).

### Files

New (all S0's, spec 7.2):

| File | What |
|---|---|
| `src/lib/nav/site-tree.ts` | The site tree: every destination, its one label, menus, phone Menu, footer, home grid, display order, `airportNav`, the resolvers. Client-safe. |
| `src/lib/nav/site-tree.server.ts` | `navData()`, `siteTreeInventory()`, `treePagePaths()`, `indexablePaths()`, `isSingleAirportPicker()`. Server only. |
| `src/lib/nav/section-order.ts` | `SECTION_DISPLAY_ORDER`, `SECTION_GROUPS`, `SectionId`, `inDisplayOrder` (re-exported by `site-tree.ts`; its own module so `sections.ts` can use it without a cycle). |
| `src/lib/nav/nav-data-context.tsx` | `NavDataProvider` and `useNavData()` (client). |
| `src/lib/nav/has-meeting-page.ts` | `hasMeetingPage`, `meetingAirports`, `MEETING_ROW_IDS`, `meetingRowFacts`. Server only. |
| `src/lib/nav/faq-href.ts` | `faqHref`, `faqTopicPath`. Client-safe. |
| `src/lib/nav/reach.ts` | The BU-3 depth model used by CM-T1 (`reachDepths`, `DEPTH_BUDGET`). |
| `src/lib/seo/round15-redirects.ts` | The 4 moves (`ROUND15_REDIRECTS`, `REDIRECT_SOURCES`, `MOVED_HELP_TOPICS`, `round15Redirects()`). No imports, loaded by `next.config.ts`. |
| `src/lib/i18n/features/{shell,home,airport,help}.ts` | Empty feature dictionaries for A, A, B and C (see "Dictionaries"); ownership passes to those streams. |
| Tests | `src/lib/nav/site-tree.test.ts`, `offered-sections.test.ts`, `site-tree.completeness.test.ts` (CM-T1), `has-meeting-page.test.ts`, `faq-href.test.ts`, `src/lib/seo/round15-redirects.test.ts`, `e2e/round15-redirects.spec.ts` (CM-T4) |

Changed: `src/components/shell/sections.ts` (`offeredForContent`, `transferNotes`, `isOffered`, `OfferedSections`,
`SECTION_HUBS.transit = '/transit'`, exported `HUB_SECTIONS` with Transit, `sameSectionPath` rewritten for D-7,
`PRIMARY_NAV`, `primaryNavHref`, `isPrimaryNavActive` marked `@deprecated`), `sections.server.ts` (`offeredSections`,
`offeredSectionMap`, `airportsOffering`), `sections.test.ts`, `src/lib/seo/site-routes.ts` (sitemap from the tree),
`seo.test.ts`, `next.config.ts` (the 4 redirects), `src/lib/i18n/en.ts` and `ms.ts` (`siteNav` and the four feature
namespaces). Nothing else; no other stream's file is touched.

### The site tree's public API (read this instead of the code)

Hrefs never carry the locale: pass them to `LocaleLink` / `localeHref`. Labels come back translated when you pass a
translator (`getT(lang)` on the server, `useT()` on the client).

**Availability data.** `NavData = { offered: Record<slug, SectionId[]>, meeting: slug[] }`.

```ts
// Server (any Server Component, metadata, sitemap, tests):
import { navData } from '@/lib/nav/site-tree.server';
const nav = navData(); // offered: offeredSections() for all 39 airports; meeting: ['kul', 'pen', 'bki']

// Client: a layout mounts the provider once (stream A in the root layout; B may also mount it in the
// airport layout until I1), then any Client Component reads it.
import { NavDataProvider, useNavData } from '@/lib/nav/nav-data-context';
<NavDataProvider value={navData()}>{children}</NavDataProvider>
const nav = useNavData(); // EMPTY_NAV_DATA without a provider: every link stays a network link
```

**One context for every resolver.** `NavContext = { t, nav, selection?, officialSiteUrl? }`. Leave `selection` out for
the server HTML (network links); pass the remembered airport after hydration (the swap keeps every item and size).
`officialSiteUrl` is the source registry's `mahb-airports-site` URL (`useShellData().officialSiteUrl` on the client);
without it the "Malaysia Airports website ↗" item is left out.

**Resolved models** (labels and hrefs, ready to render):

| Function | Returns | Used by |
|---|---|---|
| `siteMenuModels(ctx)` / `menuModel(id, ctx)` | `MenuModel { id, label, columns: { id, title, large, items: NavLink[] }[] }` for `flights`, `at-airport`, `guides`, `help` | A1 header menus |
| `phoneMenuModel(ctx)` | `PhoneGroupModel { id, label, preview?, titleHref?, rows: NavLink[] }[]` (4 menus, `more`, `about-site`) | A2 phone Menu |
| `footerModel(ctx)` | `FooterColumnModel { id, title, items: NavLink[] }[]` (6 columns) | A3 footer |
| `homeGridModel(ctx)` | `TileModel { key, label, name, icon, href, section? }[]` (9 tiles, D-12) | A6 home |
| `airportNav(slug, nav, { terminal? })` | `AirportNav { airport, overview, sections: { id, labelKey, tileLabelKey, icon, href }[], meeting, missing, changeAirportKey }` | B1 Sections panel, B3 hub grid and "Not in this prototype yet" line, A4 off airport pages |
| `meetingLinks(ctx)` | `{ airport, label, href }[]`: one link when the chosen airport has a page, else KLIA · Penang · Kota Kinabalu | the Meeting row anywhere (guides' "Meeting someone at", C4) |

`NavLink = { key, label, href, node?, section?, external?, yourAirport?, links? }`. `links` is set only on the Meeting
row with several airports: render `label` ("Meeting someone at:") then one link per entry. `yourAirport` marks the
chosen airport's board, hub or overview row. `section` lets a client mark the current page.

**Single hrefs.** `nodeHref(id, ctx)`; `sectionLinkHref(section, { nav, selection })` (network rule: into the chosen
airport where it offers the section, else the network link); `networkSectionHref(section, nav)` (picker, or straight
to the one airport that offers it: `shop-dine` -> `/kul/shop-dine` today, computed); `airportsOfferingIn(nav, section)`
(the airports a picker lists, registry order); `isSingleAirportSection(section, nav)`; `meetingPath(slug)`.

**Choosing an airport (D-7).** `sameSectionPath(pathname, next, nav.offered, nav.meeting)` from
`src/components/shell/sections.ts`: the same section at the new airport where it is offered (a flight detail counts as
Flights, an outlet as Shops and food, `/meeting` as Meeting where the new airport has one), otherwise the new
airport's hub; from a national picker that section or the hub; from anywhere else the hub. `null` only for an unknown
airport. KLIA is chosen with terminal All; a terminal passed in `next` is kept as `?t=`.

**Data, for code that needs ids.** `SITE_NODES` / `NodeId` (every destination; `siteNode(id)`), `SITE_MENUS`,
`PHONE_MENU`, `FOOTER_COLUMNS`, `HOME_GRID`, `GUIDE_NODES`, `HELP_TOPIC_NODES`, `CORPORATE_NODES`, `ABOUT_SITE_NODES`,
`SECTION_NODE`, `MAIN_AIRPORTS` (`kul, pen, bki, kch, lgk, szb`), `AIRPORT_COUNT` (39), `SECTION_DISPLAY_ORDER`,
`SECTION_GROUPS`, `menuForPath(pathname)` (the category of a page), `nodeForPath(pathname)`.

**Labels.** `nodeLabel(id, t, form)`: `'label'` is the destination's one label (its h1, tile and Sections name, P11);
`'menu'` is the P11 menu form where it differs ("Find a flight" for `/flights`, "All travel guides", "Help centre");
`'tile'` adds Malay soft hyphens (U+00AD after "Pener", "Kemu" and "Peng" in Penerbangan, Kemudahan, Pengangkutan). `stripSoftHyphens(text)` compares tile
text with labels and accessible names. `airportName(slug, lang)` is the place name ("KLIA", "Kota Kinabalu"). Section
h1s must equal `t(siteNode(SECTION_NODE[id]).labelKey)` (PG-T5). The hub's "Not in this prototype yet: {sections}."
line takes the `missing` labels lower-cased (`toLocaleLowerCase(lang)`), joined with ", ".

Example: the At the airport menu, server HTML and after hydration with Penang chosen:

```ts
menuModel('at-airport', { t: getT('en'), nav }).columns.map((c) => c.items.map((i) => i.href));
// [['/kul','/pen','/bki','/kch','/lgk','/szb','/airports'], ['/map','/facilities','/kul/shop-dine','/lounges','/transit'], ['/transport','/parking']]
menuModel('at-airport', { t, nav, selection: { airport: 'pen' } }).columns.map((c) => c.title);
// ['Choose an airport', 'In the terminal', 'At Penang']   (first column now starts "Penang · Overview", Your airport)
airportNav('bki', nav).sections.map((s) => s.id); // ['flights','facilities','lounges','transit','transport','parking']
airportNav('bki', nav).missing;                   // ['map', 'shop-dine']
```

**Other helpers.** `faqHref({ topic, id })` (`src/lib/nav/faq-href.ts`) is the only way to link a question: kept
topics `/help/{topic}#{id}`, moved ones `/about-this-prototype#{id}`, `/privacy#{id}`, `/accessibility#{id}` (no 308
hop). `hasMeetingPage(slug)` / `meetingAirports()` (server) decide the meeting pages; `MEETING_ROW_IDS` and
`meetingRowFacts(content, offered)` are the row rule `meetingRows` must agree with. `offeredSections(slug)`,
`offeredSectionMap()`, `airportsOffering(section)` (`sections.server.ts`) and `transferNotes(notes)` (`sections.ts`).

### S0.2: offeredSections, verified (LN-T5)

The rule is `offeredForContent(content, { hasFlights })` in `sections.ts` (client-safe, pure); `offeredSections(slug)`
in `sections.server.ts` reads the content. Spec 2.5 asked for the predicate "in `sections.ts`"; that file must stay
free of content, so the rule is there and the reader is beside `airportSections` (the existing split).

| Airport | Offered (display order) | Transit from |
|---|---|---|
| KUL | 8: flights, map, facilities, shop-dine, lounges, transit, transport, parking | 3 inter-terminal options; 2 transit notes (`kul-t1-transit-hotel`, `kul-inter-terminal-landside`); 1 immigration note (`kul-autogate-mdac`) |
| PEN | 6: flights, map, facilities, lounges, transport, parking | none (no transfer fact) |
| BKI | 6: flights, facilities, lounges, transit, transport, parking | `bki-sabah-immigration-arrival`, `bki-sabah-entry-slip`, `bki-domestic-departure-documents` |
| KCH | 2: flights, transit | `kch-domestic-departure-documents` |
| LGK, SZB and 15 more board airports | 1: flights | — |
| 18 airports (PKG, MKZ, ...) | 0 | — |

Corrections to the spec's figures: KLIA has **1** immigration note that counts, not 2 (`kul-departing-immigration-citizens`
is a suggestion, which the page and the rule both leave out); the result (KUL offers Transit) is the same.
`sectionsForContent` is unchanged (snapshot in `offered-sections.test.ts`) and `legacy-redirects.test.ts` passes
unchanged. The transit page's simple view and the rule agree (`transferNotes`; the test also reads the page's filter).

### S0.2: other changes

- `SECTION_HUBS.transit = '/transit'`; `HUB_SECTIONS` (now exported) gains `/transit` -> transit. `sectionHref('transit', null)`
  is `/transit`, which answers 404 on S0's branch until B5 builds the picker (see "Expected failures").
- `sameSectionPath` rewritten for D-7 (above). Its third parameter accepts the old `SectionAvailability` too (a
  superset), so today's header compiles and behaves sensibly until A4 passes `nav.offered`.
- `PRIMARY_NAV`, `primaryNavHref`, `isPrimaryNavActive` carry `@deprecated` (I2 deletes them once A1 no longer imports them).

### S0.4: redirects and the sitemap

- `next.config.ts` `redirects()` = `round15Redirects()` (first), legacy, shortcuts. curl on port 3715, both locales:
  `/{en,ms}/help/about-this-site` -> 308 `/{lang}/about-this-prototype`; `/help/privacy` -> 308 `/privacy`;
  `/help/accessibility` -> 308 `/accessibility`; `/corporate/contact` -> 308 `/{lang}/help/contact#corporate-office`;
  a query survives (`/en/help/privacy?x=1` -> `/en/privacy?x=1`); `/help/privacy` without a locale -> 307 `/en/help/privacy`
  (proxy) -> 308. `/en`, `/ms`, `/en/kul`, `/ms/kul`, `/en/help`, `/en/help/baggage`, `/en/help/contact`,
  `/en/about-this-prototype`, `/en/privacy`, `/en/accessibility`, `/en/shop-dine`, `/en/pen/transit`, `/en/facilities`: 200.
- No chains: no legacy or shortcut destination was one of the four sources, so none needed re-pointing; the test
  `round15-redirects.test.ts` now fails if one ever does, and checks that no legacy or shortcut rule matches a source.
- Sitemap: `sitemapPaths()` is the tree's indexable pages (`indexablePaths()`), with an explicit exclusion list
  (`SITEMAP_EXCLUDED` + `SITEMAP_REDIRECT_SOURCES` + computed not-offered pages and single-airport pickers,
  `sitemapExclusions()`). **153 -> 150 paths (306 -> 300 URLs)**: removed `/corporate/contact`, `/help/accessibility`,
  `/help/about-this-site`, `/help/privacy`, `/shop-dine` (one airport offers it), `/pen/transit`, `/lgk/transit`,
  `/szb/transit`; added `/transit`, `/accessibility/statement`, `/kul/meeting`, `/pen/meeting`, `/bki/meeting` (from the
  tree, before their routes exist; SU-T6 is expected to pass from I1). Checked in the served `/sitemap.xml` (300 `<loc>`).
  The sitemap no longer walks the route folders at build time (`staticRoutePaths()` stays for the tests); it is still `○`.
- Tree classification today: 150 indexable, 4 utility (journey, search, offline, design system), 1 single-airport
  picker (`/shop-dine`), 273 not-offered section pages, 5 redirects.
- "Pickers offered at one airport ... `noindex`": the picker pages are B's (`hubMetadata` in
  `src/components/coming-soon/section-hub.tsx`) and `next.config.ts` cannot compute it (no aliases or content there),
  so S0 provides `isSingleAirportPicker(section)` and B5 applies it (request below).

### S0.6: dictionaries

- New main-dictionary namespace `siteNav` (EN and MS, keys equal by type): `menus`, `columns` (incl. "Get help",
  "At {airport}"), `preview` (the phone Menu's level-1 lines, worded as in the mockup the owner saw), `labels` (every
  destination's one label, incl. the D-18 renames: Travel guides / Panduan perjalanan, Delayed or damaged bags / Bagasi
  lewat atau rosak, Packing and bags / Mengemas dan bagasi, Company overview / Gambaran syarikat, Display settings /
  Tetapan paparan), `tiles` (soft hyphens written as `\u00AD`: `Pener\u00ADbangan`, `Kemu\u00ADdahan`, `Peng\u00ADangkutan`), `home.explore`,
  `phoneMenu`, `footer` (column titles, "{phone} (group line)", Back to top), `localNav` (Sections / Bahagian, Flights,
  landmark names, Everything at, Change airport, Your airport, "Not in this prototype yet: {sections}.", "What we have so
  far"), `airportButton` (Choose airport, Change / Tukar, the three accessible names), `chooser` (incl. "KLIA ·
  Terminals 1 and 2"), `shared` (Sources and dates, What the labels mean, What we have not checked at {airport}, Back
  to {parent}, the credits line's Photograph(s) / Video / Credits / Photo credits for this page).
- Old keys are kept (`nav.plan` "Plan your journey" is still read by today's header; I deletes unused keys).
- The streams' new feature namespaces (spec 7.2: `features/shell.ts`, `home.ts` for A, `airport.ts` for B, `help.ts`
  for C) are created empty and wired as `shellPages`, `homePages`, `airportPages`, `helpPages`, because the main
  dictionaries are frozen after S0; each stream fills its own file. They are not scoped: `SCOPED_NAMESPACES` is in
  `src/lib/i18n/index.ts` (A's), so B and C ask A to scope a server-only namespace.

### Decisions taken (spec "should" items and gaps)

1. **Transport "a fare or a time"** counts a journey time, a frequency or published hours. Penang's six options have
   no structured fare or journey time, only frequencies (bus 102 every 75 min, 401E, 306); the strict reading would
   drop Penang's Transport, contradicting spec 2.5's "PEN 6", the Penang hub template and `transport-pen-car-rental`.
2. **Lounges** counts lounge, hotel and rest facilities (spec 2.5 "lounge or rest facility"; 3.8 lists hotel and rest
   names on Lounges). No airport changes today.
3. **Meeting rows** (`meetingRowFacts`): flight = offers Flights; getting there = offers Transport; short-stay parking
   = offers Parking; where to wait = a `meeting`/`landing` note (not a suggestion) or a published map; food = a `dine`
   outlet before security; facilities = offers Facilities; assistance = an `assistance` facility or note. KUL 6, PEN 5,
   BKI 4, KCH 1: pages at KUL, PEN, BKI as specified.
4. **"Help" and "Help centre"**: the home tile, `/help`'s h1 and the phone Menu title say "Help"; the spec's menu and
   footer tables say "Help centre". Modelled as `/help`'s label "Help" with the menu form "Help centre", like the P11
   forms; the lead should confirm it as a fourth P11 exception (NV-T4).
5. **Malay Lounges label "Ruang menunggu"** (not today's "Ruang menunggu (lounge)"): the tile must fit two lines at
   320 px (LG-T3) and the one label rule puts the same text in the h1. For the native editor.
6. **Phone level-1 preview lines** follow the mockup ("Find a flight, boards, meeting someone", "Maps, facilities, shops,
   lounges, transit, transport, parking", "Departing, security, arriving and 8 more", "Notices, contact, assistance, ask
   the concierge"), which the owner saw; the spec's shorter lines were placeholders.
7. **Meeting row with an airport that has no page** (Kuching chosen) still names the three airports, as with none chosen.
8. **NavData on the client** goes through a context in `src/lib/nav` (S0's) rather than `ShellProvider` (A's), so
   both A and B can read it without editing each other's files.
9. **CM-T1 as a unit test that passes now**: until the three new route files exist it asserts that exactly their pages
   (`/accessibility/statement`, `/transit`, the 3 meeting pages) are missing and everything else holds; with the routes
   present it asserts every tree page renders. It is never vacuous and needs no skip.
10. **CM-T4 e2e** is in `e2e/round15-redirects.spec.ts` (S0's; S0.1 writes `round15-completeness.spec.ts` in parallel,
    so I may fold it in). The "target in view" half needs C1's `#corporate-office` and is checked from I1.

### Ownership check of the step list (spec 7.2, asked of S0.2)

Every step of 7.4 touches only its own stream's files, with these points to watch (none needs an ownership change):

- Feature dictionaries: solved by S0 wiring the four new namespaces (above). Scoping a namespace needs A's
  `src/lib/i18n/index.ts`: B and C ask A.
- `NavDataProvider` must be mounted by a layout: A1 in `src/app/[lang]/layout.tsx`; B1 may mount it in
  `src/app/[lang]/[airport]/layout.tsx` meanwhile (nested providers with the same value are harmless).
- C2's corporate pages use the airport scroll mode: `ScrollChrome` (A's after S0) must select the mode from an
  attribute C can set in its own layout (`data-page-type`, S0.3), not from a list of paths in A's file.
- A3's footer breadcrumb replaces the content-area breadcrumbs, which live in B's and C's pages: each stream removes
  its own; A derives the footer trail from the path with the tree (`nodeForPath`, `airportName`, `nodeLabel`).
- A7 moves My needs to `/journey`: it imports B's needs component (no edit).
- `src/components/corporate/corporate-sections.ts` (C) still lists `/corporate/contact`; C1 removes it with the page.
- `src/components/home/journey-actions.ts` and `notice-strip.tsx` (A, deleted in I2) now link Transit to `/transit`.

### Measurements

- Unit tests: 78 files, 1,128 tests, all pass (HEAD: 72 files, 1,073 tests; +6 files, +55 tests).
- Depth model (CM-T1, nothing chosen): phone maximum 4 (the 14 news articles: Menu › More from Malaysia Airports ›
  Media centre › article), desktop maximum 3 (outlets, STOLport hubs). Spot checks equal spec 2.9 (`/transit` phone 3,
  desktop 1; `/kul/meeting` phone 3; `/kul/shop-dine` phone 1).
- Build: 928 static pages generated; `/sitemap.xml` and `/robots.txt` stay `○`; the four redirect sources' routes still build (`/[lang]/corporate/contact` until C1 deletes it).
- Budget script: not run for these steps; they change no page's layout (S0.1 owns the script and the baseline).

### Tests run

- `npx tsc --noEmit`, `npx eslint` (changed files and `src/lib/nav`, `src/lib/seo`, `src/lib/i18n`): 0 errors.
- `npx vitest run`: 78 files, 1,128 passed.
- e2e on port 3715, 2 workers: `smoke.spec.ts` + `shell.spec.ts` 100 passed, 4 skipped (their own device skips),
  0 failed; `round15-redirects.spec.ts` 2 passed, 2 skipped (desktop only); `corporate.spec.ts` +
  `round14-type.spec.ts` 106 passed, 5 skipped, 3 failed (expected, below). Rebuilt with the final tree (the empty
  feature dictionaries added) and re-run: `smoke` + `shell` + `round15-redirects` 102 passed, 6 skipped, 0 failed;
  the curl checks above repeated with the same results.

### Expected failures in other streams' specs (for integration)

| Old test | Why | Owner | Replacement |
|---|---|---|---|
| `e2e/corporate.spec.ts:31` (row `/en/corporate/contact`; fails the test at `:57` in both projects) | `/corporate/contact` is a 308 to `/help/contact#corporate-office` (D-16) | C | `e2e/round15-redirects.spec.ts:19` (308 and Location); C1 checks the landing |
| `e2e/round14-type.spec.ts:341` (`/corporate/contact` in the path list of the test at `:337`, desktop) | same | A | same |
| Link crawls (`scripts/qa/crawl-static.py`, SU-T6) | `/transit` (home "connections" tile, `notice-strip.tsx`), and `/transit`, `/accessibility/statement`, `/kul|pen|bki/meeting` in the sitemap answer 404 until B5 and C5 | B, C | SU-T6, expected to pass from I1 |
| CM-T1 full form | waits for the 3 route files | B, C | `site-tree.completeness.test.ts` switches to the full check by itself |

### Requests for integration and for the streams

- **A1/A2/A3/A4**: mount `<NavDataProvider value={navData()}>` in the root layout; render menus, phone Menu, footer
  and home grid from `siteMenuModels` / `phoneMenuModel` / `footerModel` / `homeGridModel` (server HTML without
  `selection`, swap after hydration with it); the chooser calls `sameSectionPath(path, next, nav.offered, nav.meeting)`
  and lists `MAIN_AIRPORTS` first; the airport button off airport pages opens B's `SectionsSheet`.
- **A5**: `faqHref` in `src/lib/search/documents.ts:413` and `src/lib/concierge/knowledge.server.ts:63`.
- **B1/B3**: the Sections panel and the hub grid both from `airportNav(slug, nav)`; the "Not in this prototype yet"
  line from `airportNav(...).missing`.
- **B4**: `transit/page.tsx` should filter its notes with `transferNotes(content.guidesNotes)` (one rule with the
  predicate); `faqHref` in `journey-content.ts:80` and `transport-data.server.ts:29`.
- **B5**: the meeting route's `generateStaticParams` from `meetingAirports()`, its guard `hasMeetingPage(slug)`, and
  `meetingRows` agreeing with `meetingRowFacts`; the pickers list `airportsOffering(section)`; `hubMetadata` sets
  `robots: { index: false, follow: true }` when `isSingleAirportPicker(section)` (`/shop-dine` today).
- **C1**: remove `about-this-site`, `privacy` and `accessibility` from `HELP_TOPICS` (their FAQs keep their ids and
  move to the pages `faqHref` names); delete `corporate/contact/page.tsx` and its `CORPORATE_SECTIONS` entry; `faqHref`
  in `who-handles.tsx:48`, `help-search.tsx:79`, `help/page.tsx:74`.
- **I**: delete `PRIMARY_NAV` and its helpers, the old nav keys once unused (`nav.plan`, `nav.atAirport`, `nav.transport`,
  `nav.corporate`, `shell.menu`, `shell.footer.*`, `footer.*` that the new footer does not read), and decide on scoping
  `homePages` / `helpPages`.
- **Lead**: confirm decision 4 ("Help" / "Help centre") and decision 5 (Malay "Ruang menunggu").

### Unfinished

Nothing in S0.2, S0.4 or S0.6. CM-T1's full form and SU-T6 pass from I1 by spec 7.3.
