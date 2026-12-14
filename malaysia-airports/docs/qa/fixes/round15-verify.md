# Round 15 verification: fixes (FX-AC, streams S0, A and C)

14 December 2026. Main working copy, branch `claude/mahb-airport-website-h870v8`, from `cfa3872`. Builds
`.next-fxac1` to `.next-fxac4` (ports 3780 to 3783), `METRICS_STORE=memory TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`,
`MA_DEMO_ALERT` unset. The lead's decisions L-1 to L-10 of 14 December are applied as given; the spec carries
each as "Lead amendment L-n (2026-12-14)" beside the rule it changes (1.2, BU-1, BU-2, BU-7). Owner decisions
D-1 to D-18 are unchanged. Files of stream B (spec 7.2) are not edited here; where a finding also needs B, the
row says so under "Left for B".

Each row: finding, cause, fix, test, and where (file:line at this commit).

## Spacers and counting (L-1, L-2, L-3, L-4, L-5; V2-01, V2-02, V2-04, V2-07, V2-08, V5-02)

| Finding | Cause | Fix | Test | Where |
|---|---|---|---|---|
| **L-1a, V2-01, V5-02** first-screen spacers | I1 gave `<main>` `min-h-[calc(100svh-…)]` "so the footer starts below the first screen" and I4 gave the Help centre, help topics, Company overview, Governance and the concierge a min-height of the window less the chrome; `/search` had two more (`max-md:min-h-[calc(100svh-5.5rem)]`, `min-h-[60vh]`). On short pages this left 200 to 500 px of blank band (`/en/map` 496 px at 390, 469 at 1440) | All removed. `<main>` keeps `flex-1` only (the footer sits at the foot of a page shorter than the window). The search page's server HTML is now its empty page itself (the field's box and the six quick links, `SearchFallback`), and its column keeps that content's own height (29.5 / 30 rem) while a query's results load | `round15-budgets.mjs` BU-1s (no viewport-based `min-height` in `<main>`, read from every applying style rule) and BU-1b (blank band before the footer at most 128 px), in every budget test; `round15-home.spec.ts` "V2-01, V5-02" | `src/app/[lang]/layout.tsx:101`; `src/app/[lang]/search/page.tsx:27`; `src/components/search/search-results.tsx:48`; `src/app/styles/r15-a.css` (`.concierge-first` gone); `src/app/styles/r15-c.css` (`.help-first`, `.help-topic-first`, `.corp-overview-first`, `.corp-gov-first` gone) |
| **V2-02** home gap | `.home-departures { margin-top: 7.5rem }` on phones, raised from 40 px to push the Demo link past the fold (A8): a 119 px band with "Departures at KLIA" under the bar | 2.5rem, the block gap `.home-airports` uses. Measured: `/en` 18 / 20 at 390 (KLIA chosen 18), 4 groups | `round15-home.spec.ts` "V2-02" (gap 40 px, EN and MS, nothing and KLIA chosen) | `src/app/styles/r15-a.css:456` |
| **L-1** counting rule | Spec 1.2 counted any box overlapping the window | Half-box rule (at least half of a choice's box inside the first screen and above the phone's bar; the bar's own items count), written into spec 1.2 as Lead amendment L-1 | `round15-budgets.mjs` `onFirstChoice`, used for choices, groups, search fields and BU-6e | `scripts/qa/round15-budgets.mjs:461-475` |
| **L-2** field and submit | A search or ask field and its submit button counted twice | The submit of a form that holds a visible text field is keyed as that field; spec 1.2 amended | the budget script (`fieldOfSubmit`) | `scripts/qa/round15-budgets.mjs:485` |
| **V2-04** radios without `value` | `keyOf` read `el.value`, "on" for every option without a `value` attribute, so Parking's stay switch (4 options) and Facilities' side switch (3) counted as one | `getAttribute('value') ?? label`; spec 1.2 clarified ("a radio or checkbox switch counts once per visible option") | the budget script; Parking at 390 now reads 20 / 18 EN, 19 / 18 MS (left for B, below) | `scripts/qa/round15-budgets.mjs:499` |
| **L-3, L-4, L-5** | | Facilities in the list-page class (24 / 34); Leadership exempt from BU-7b; the terminal map exempt from BU-1r; spec amended at BU-2, BU-7b and BU-1 | `firstScreenClass`, `BU7B_EXEMPT`, `BU1R_EXEMPT` | `scripts/qa/round15-budgets.mjs:245-266` |
| **V2-07** demo alert run passed vacuously | `MA_DEMO_ALERT` is inlined at build time; `--demo-alert=on` only raised the chrome allowance | With `--demo-alert=on` (and `MA_DEMO_ALERT=on` in the e2e run) every page must show the strip, else BU-5a fails with "build without MA_DEMO_ALERT=on"; spec BU-T4 says the second run needs such a build | BU-5a in `checkPage`, mapped to BU-T4 in `round15-budgets.spec.ts` | `scripts/qa/round15-budgets.mjs:1048` |
| **V2-08** client-only blocks measured early | The flight page's journey block mounts about a second after load; the departures preview shows placeholders until the feed answers; Offline access lists saved pages after hydration | `settle(page)`: waits for the journey block on flight pages, for the preview's rows, for the saved-pages list, then for `scrollHeight` to hold over two 500 ms polls (at most about 6 s) | used by `measurePage` (script and e2e) | `scripts/qa/round15-budgets.mjs:957` |

## Product and content (A, C)

| Finding | Cause | Fix | Test | Where |
|---|---|---|---|---|
| **V1-01** Help search ignored text typed before hydration | `useState('')` controlled input never adopted the DOM value (`SearchField` does, A-09) | A one-time effect adopts the field's value after mount | `round15-content.spec.ts` "V1-01" (scripts held, fill, release: "1 question found" / "soalan ditemui" with no more typing, EN and MS) | `src/components/help/help-search.tsx:81` |
| **V2-03** pages that overran without the spacers | See the measurements below | Governance: one row into About (`Ownership, board and Operating Agreements ›`, one path); the Help centre's common questions open in place (answer, then "More in {topic} ›"), so the first screen links each topic once (its tile); the concierge's contact row is the last row of "How answers are put together" (19 → 18 at 1440) | `corporate.spec.ts:228`; `round15-content.spec.ts:109` and PG-T13; `round15-home.spec.ts:330` | `src/app/[lang]/corporate/governance/page.tsx:114`; `src/components/help/common-questions.tsx`; `src/app/[lang]/help/page.tsx:86`; `src/app/[lang]/concierge/page.tsx:59` |
| **L-2** concierge fallback | With KLIA chosen, "AI wording and saved flight" was the 16th choice at 390 | Moved into "How answers are put together" (`ConciergeOptInButton`, an event the conversation listens for; the consent step takes focus) | `concierge.spec.ts:102-108, 134-137, 164-167` | `src/components/concierge/concierge-opt-in-button.tsx`; `src/components/concierge/concierge-chat.tsx:381` |
| **V3-03** 2 to 3 Demo labels per concierge answer | Flight card, fact and queue estimate each carried a Demo tag under the answer's banner | `DemoBannerShown` context: under the banner, Demo tags are left out (other provenance tags stay) | `concierge.spec.ts` "HO-T2" (EN, MS, 390, 1440: one `[data-demo-marker],[data-demo-banner]` per answer); `concierge.spec.ts:146`; `ask-round6.spec.ts:216` (the queue answer: its banner is the one Demo label) | `src/components/concierge/concierge-cards.tsx:20`; `src/components/concierge/concierge-answer.tsx:145` |
| **V3-04** tile names over their lines | Malay "Daftar masuk dan serahan bagasi"; at 320 a third of the width is narrower than "Check-in and bag drop", "Assistance and accessibility" | Malay label "Daftar masuk dan bagasi" (site tree, guide title, guides dictionary); below 22.5rem the guides, Help and Company overview grids take two columns; the Malay soft hyphen moved to "keboleh·capaian" (no orphan "an") | `round15-content.spec.ts` "V3-04 LG-T3" at 320, 390, 1440 | `src/lib/i18n/ms.ts:783`; `src/content/guides.ts:239`; `src/app/styles/r15-c.css` (end); `src/components/help/help-views.server.ts:145` |
| **V3-05** cut hints | Malay phone hint 294 px in a 288 px field; concierge placeholder 154 px in 140 at 320 | "Kelewatan, barang hilang" (197 px); placeholder "Your question" / "Soalan anda" | `round15-content.spec.ts` "V3-05" (320 and 390, both languages); `concierge.spec.ts:188` | `src/lib/i18n/features/help.ts:57`; `src/lib/i18n/features/concierge.ts:60, 453` |
| **V3-06** corporate facts lost | The round-15 rows dropped the facts' notes; the board and management sizes and "Leadership as of" left About | Our airports: figure notes under the figures, project notes in their rows; About: "the 11-member Board … the 18-member management team" (counted from the records) and "Leadership as of 5 December 2026"; Leadership: "the 17 executives"; About's sources: the registration number with its provenance and caveat | `corporate.spec.ts` "round 15 verify: corporate facts kept"; CM-T5 canaries | `src/app/[lang]/corporate/network/page.tsx:109, 137`; `src/app/[lang]/corporate/about/page.tsx:152, 174`; `src/app/[lang]/corporate/leadership/page.tsx:124` |
| **V3-07** official links lost | The sustainability page's official link was not carried over | "Sustainability on the corporate website ↗" restored | `corporate.spec.ts` "Sustainability links"; CM-T5 canary | `src/app/[lang]/corporate/sustainability/page.tsx:94` |
| **V3-09** flight 404 without notices | The proxy's cheap 404 is a self-contained page | The proxy adds the concept banner (to About this prototype) and the footer's legal paragraph (`data-legal`), both languages, still static and small | `round15-shell.spec.ts` "V3-09 HO-T1" | `src/proxy.ts:48-54`; `src/components/platform/flight-not-found-notices.ts` |
| **V4-02** focus lost after Sections › Change airport › Escape | `openOverlay` saved the "Change airport" link inside the closing panel as the return target | The return target of a control inside a panel is the control that opened the panel (`aria-controls`), and a hidden target falls back to it | `round15-shell.spec.ts` "V4-02" (local nav and header, 390 and 1440) | `src/components/shell/overlay-store.ts:55-97` |
| **V4-03, L-9a, V4-08** label and strip swap at first paint | The root layout is prerendered without the path; the page type marker arrives far below the header | An inline head script writes `data-page` (home, notices), `data-airport-path` and `data-chosen-airport` with the airport's name before the body is parsed; CSS shows "Change", the remembered airport's name and the home's strip from the first paint; the button clears the attributes once hydrated | `round15-shell.spec.ts` "L-9, V4-03, V4-08" (scripts held back) | `src/components/shell/first-paint-script.ts`; `src/app/[lang]/layout.tsx:84`; `src/app/styles/r15-a.css:118-170`; `src/components/shell/airport-switcher.tsx:69` |
| **V4-06** 125 % text | The phone hint was 4 px too wide; `overflow-wrap: anywhere` broke "Assistance" and "complaints" | At 125 % the field's padding and gap narrow by 12 px; below 48rem the Help and Company overview grids take two columns at that size | `round15-content.spec.ts` "V4-06 AX-T8" | `src/app/styles/r15-c.css:126, 140` |
| **V4-07** 0.01 ms transitions under reduced motion | `transition-duration: 0.01ms` still creates CSSTransition objects | `0s` and `transition-delay: 0s` under both sources (animations keep 0.01 ms: the board's Demo label is a scroll-driven animation that must fill its range) | `round15-shell.spec.ts` "V4-07 RM-T1" (each source: menus, swap, Sections sheet, chooser) | `src/app/globals.css:1930, 1953` |
| **V4-09** Menu close 40 px | `size-10` | `size-11` (44 px) | `round15-shell.spec.ts` "V4-09" | `src/components/shell/menu-sheet.tsx:57` |
| **V4-10** unnamed search landmark on Help | `form role=search` without a name | `aria-label` from the field's label | `round15-content.spec.ts` "V4-10 AX-T2" | `src/components/help/help-search.tsx:90` |
| **V5-03** flight number not on the boards | The search lists type-ahead matches only | A whole flight number that no listed flight carries is answered first ("No flight MH 1 on today's demonstration boards. Similar numbers:" or, with none, "Find a flight ›"); flight results grouped under Departures and Arrivals | `src/lib/search/flight-number.test.ts`; `round15-shell.spec.ts` "V5-03" | `src/lib/search/flight-number.ts`; `src/components/search/search-results.tsx:130` |
| **V5-05** separators starting a line (footer) | The separator was the first child of each airport's nowrap span | The separator follows the airport before it | `round15-shell.spec.ts` "V5-05" | `src/components/shell/footer-links.tsx:77` |
| **V5-07** Offline access grew without limit | Every saved page was a row | The two newest rows; the rest, the explanation and the Remove button in one closed row; the saved time in 14 px ink | `round15-home.spec.ts` "V5-07" (12 pages opened, 2 rows, the closed row, page ≤ 2,300 px) | `src/components/platform/saved-pages.tsx:43` |

## Tests and documents (V1-03, V1-05, V3-10, V3-12, V4-04, L-6)

| Finding | Cause | Fix | Where |
|---|---|---|---|
| **V1-03** A-03 race | The test counted the panel's rows before the network feed added the other airport's row | Waits for network idle and an unchanged row count over 500 ms; round15.md's "Expected failures" row corrected | `e2e/shell.spec.ts:211-230`; `docs/qa/fixes/round15.md:270` |
| **V1-01 (doc)** | round15.md called guides:125 "load" | Corrected | `docs/qa/fixes/round15.md:562` |
| **V3-10** `MA_DEMO_ALERT` is build-time | Docs said "no code change" without saying "rebuild" | README (environment variables), round15.md line 18 and spec D-1 say it is read at build time; D-1 itself unchanged | `README.md:289`; `docs/design/round15-spec.md` 9.2 D-1 |
| **V3-12** CM-T5 too coarse | 48 canaries for 53 Move or Merge rows | 35 more canaries (81) and a meta-test that every Move or Merge row of section 4 has a canary, the six navigation rows excepted with the test that checks each | `e2e/round15-completeness.spec.ts` "CM-T5 coverage (V3-12)" |
| **V4-04** SU-T4 measured against `a5472a6` | | round15.md re-based on `93494fd`: eight crossings, credits included, and the shared `[lang]` layout's +7.3 KB as the common cause | `docs/qa/fixes/round15.md` (First-load JavaScript) |
| **V1-05** rewritten assertions without a mapping | | The mapping below | this file |

### V1-05: old assertion → where it lives now (93494fd → this commit)

| Old (93494fd) | Now | Note |
|---|---|---|
| `corporate.spec.ts:37` home "company in numbers … links to every section" | `corporate.spec.ts:47` (Company overview: tiles, figures with a date and a tag) | same intent |
| `corporate.spec.ts:57` one h1, section navigation, axe | `corporate.spec.ts:68` (marks itself in the Sections panel) | local nav replaced the section navigation (spec 3.24) |
| `corporate.spec.ts:69` section navigation back to the passenger site | `corporate.spec.ts:89` (the name returns to the overview) | the passenger-site link is the logo and the footer (spec 3.24) |
| `corporate.spec.ts:84-91` About: "Leadership as of 5 December 2026", the Chairman and Managing Director headings | `corporate.spec.ts:375` (the date, the 11-member Board and 18-member team on About); the leaders' names: `corporate.spec.ts:123` | the leadership cards moved to Leadership (spec 3.26, HC-AB) |
| `corporate.spec.ts:214` governance: Board heading not under the header | `corporate.spec.ts:191` (the portraits' top in the first screen) | the Board heading is the portrait grid's (spec 3.26) |
| `corporate.spec.ts:224` media centre table | `corporate.spec.ts:243` (statistics list of 3, "All N periods" closed) | the table became rows (spec 3.26, HC-ME2) |
| `corporate.spec.ts:238` Business "Not published" | removed on purpose: spec 3.26 (HC-BU) moves the gap to About this prototype `#gaps` | |
| `guides.spec.ts:24` hub filter by who it applies to | removed on purpose: spec 3.18 (HC-G2), the index is 12 tiles under 4 headings, no filter; `guides.spec.ts:28` | |
| `guides.spec.ts:42` steps with provenance, sources, scope chips | `guides.spec.ts:45` ("Applies to" once, one tag per step) | scope chips became one line (spec 3.19) |
| `guides.spec.ts` help "Who to contact for common problems" table | removed on purpose: spec 4.6 HC-HC7 (the contact list is `/help/contact`); `round15-content.spec.ts:109` checks the one contact row | |
| `guides.spec.ts:131` feedback escalation steps | `guides.spec.ts:159` | same intent, plus the official feedback link |
| `guides.spec.ts:140` assistance, Butterfly Effect, settings, statement | `guides.spec.ts:173` | the Butterfly Effect is in the guides row (spec 3.27) |
| `guides.spec.ts:157` D-15 tappable number in the first phone screen | `guides.spec.ts:196` (reached from the first phone screen) | the number is the Contact tile's first row (spec 3.14) |
| `trust.spec.ts:68` the home card's deadline | `trust.spec.ts:71` and `:85` (the saved flight's deadline on My journey) | the home's saved-flight card left (spec 3.2, SH-H6) |
| `ask-round6.spec.ts:361` directory-only "No notices in our sources for this airport." | `ask-round6.spec.ts:379` (never "no notices right now", names where to check) | the sentence left with the hub's notices block (spec 3.5) |

## Measurements on the last build (`.next-fxac4`)

Budget script, my pages, EN and MS, 390 and 1440, nothing and KLIA chosen (`--pages` of the affected pages):
the home 18 / 20 and 21 / 24, 4 groups, the departures 40 px under the tiles; Help 18 / 21 and 20 / 25 with no
repeated path; Governance 13 / 15 and 18 / 18; the concierge 15 / 15 at 390 (nothing chosen) and 18 / 18 at
1440; Company overview 19 / 21 and 21 / 25; every page's blank band before the footer 32 to 104 px, and no
viewport-based `min-height` in `<main>` on any of them.

First-load JavaScript against HEAD `cfa3872` (`.next-r15v`): +0.8 KB on every route from the first-paint fix
(the airport button's three states and the attributes it clears), +1.2 on `/search` (the flight-number answer).
First-load CSS 48.5 KB gzip, unchanged within 0.1 KB: the only dead rules left in S0's and A's and C's sheets were
the retired `stagger-in` animation (removed); every other class and data attribute in `globals.css`, `r15-a.css`
and `r15-c.css` is referenced by the source.

BU-T4's second run (V2-07), on a build made with `MA_DEMO_ALERT=on` (`.next-fxac-on`) and `--demo-alert=on`,
EN, 390 and 1440, nothing and KLIA chosen: the strip shows on all 24 measurements of the home, KLIA, Shops and
food, the KLIA map, Kuching and Penang (BU-5a passes); the same pages on the normal build with `--demo-alert=on`
fail BU-5a on every page except the home ("build without MA_DEMO_ALERT=on"), so the run can no longer pass
without the strip. With the strip, the strip counted as its own group (BU-2a): the home 4 / 4, KLIA 3 to 4 / 4,
the map 4 / 4 and within BU-1; stream B's pages over budget are listed under "Left for B".

## Requests for the lead

1. **The footer on pages shorter than one window (L-1 follow-up).** With the spacers gone, a short page shows
   the footer on its first screen: on phones its folded headings (6 summaries, the group line and the email),
   at 1440 the open directory (about 50 links). BU-2 then reads 16 to 18 / 15 at 390 and 40 to 64 / 18 at 1440
   on the national pickers, coming-soon pages, directory-only hubs and short transit pages (stream B's), and on
   `/search` 16 / 15 at 390, Travel guides 31 / 25 at 1440 (EN), short help topics 25 to 28 / 18 at 1440. No
   page change brings the open footer under 18; the spec's own estimates (3.12 picker 11 / 13, 3.35) left it out.
   Options: (a) count the footer directory as one group and leave its links out of BU-2, as BU-6e already leaves
   persistent navigation out; (b) fold the footer's columns on desktop too on pages shorter than the window
   (breaks 2.7 and BU-3's desktop exception); (c) accept the overrun on those pages.
2. **Help topics at 390** (L-1): with "where next" and Sources and dates following the questions at the normal
   gap, a topic with three or four questions reads 16 or 17 / 15 and 5 groups (spec 3.15's ≤ 14 assumed they
   start on the second screen). The blocks are spec 3.15's ("‹ Help", the questions, Related, the exit row,
   Sources). Options: the exit row as one link ("Contact Malaysia Airports ›"), or the Related line inside
   the exit row; I did not cut either without the lead.
3. **The concierge with KLIA chosen at 390**: 16 / 15 after L-2's move, the 16th being "How answers are put
   together" (the next block, now on the first screen under L-1). The only further cut would be the
   "Answering for" chip's clear button.
4. **Malay "Ketidakupayaan tersembunyi"** stays three lines in its guide tile at 390 (the first word alone is
   wider than the tile); it needs a shorter label from the Malay editor (the Malay copy is a draft).
5. **L-6 shared growth**: the +7.3 KB of the shared `[lang]` layout is the four header menus with their panels,
   the phone Menu sheet and the airport button's states (chunks of `site-header`, `menu-sheet`,
   `airport-switcher`); loading the menu panels and the chooser on first open is a shell refactor I did not
   start in this step.

## Left for B (spec 7.2: B's files)

The Flights picker's `.picker-first` min-height (r15-b.css:1931, flagged by BU-1s); Parking at 390 (20 / 18 EN,
19 / 18 MS once radios count per option); the KLIA "Services · Terminal 1 ↗" link on Shops and food (V3-07);
the map's unnamed search landmark (V4-10); the local nav's 42 px "KLIA" link (V4-09); the hub title line's
orphan "·" (V5-05); the hub clock placeholder (L-9). With the demo alert on (BU-T4's second run, above):
Shops and food 5 / 4 groups at both widths (4 / 4 without the strip) and 4,130 / 4,100 px tall at 390; Kuching
(short hub) 1,842 / 1,800 px at 390; Penang (directory hub) 5 / 4 groups and BU-2 17 / 15 at 390, 27 to 28 / 18
at 1440 (already over without the strip: 17 / 15 and 38 to 40 / 18, the open footer of request 1).

## Tests run

All on build `.next-fxac4` (the final source; port 3783) unless noted, both Playwright projects (desktop, phone).

- `npx vitest run`: 100 files, 1,306 tests passed. The first run had one failure in
  `src/lib/concierge/engine.test.ts` (a property test with random input; no file of this change is imported by
  it); it passed on three reruns of the whole suite or the file.
- `npx tsc --noEmit`: no errors besides the 28 "Cannot find name 'PageProps' / 'LayoutProps'" that come from
  checking with the committed `tsconfig.json` (the generated route types live in the dist folders' `.next-*`
  lines, which are not committed). `npx eslint` on every changed `.ts`, `.tsx` and `.mjs` file: clean.
- `round15-shell`, `round15-content`, `round15-home`, `corporate`, `concierge`, `round15-completeness`, `shell`,
  `guides`: 541 passed, 113 skipped (project- or width-specific), 0 failed.
- `round14-alert`, `round14-motion`, `ask-round6`, `screens-round13`, `platform`, `round15-airport`, `smoke`,
  `polish-round10`, `round14-type`: 638 passed, 26 skipped, 4 failed, then rerun alone:
  `ask-round6.spec.ts:216` x 2 (V3-03 took the queue estimate's own Demo tag away; the test now asserts the
  answer's banner as its one Demo label) passed on both projects; `round15-airport.spec.ts:249` (CLS 0.0001
  when the Sections panel opens, the known flake in round15.md) passed on both; `round14-motion.spec.ts:429`
  M-T6 on `/en` (desktop, 1,109 ms against "< 1,100" under load; round15-a.md records the same at 1,115 and
  1,122 ms) failed once more at 1,109 ms on the first rerun and passed 8 of 8 (both M-T6 pages x 4, desktop,
  `--repeat-each=4`) once the machine's load fell (load average 5.6, from 11).
- Budget script: the affected pages on build 4 (measurements above) and BU-T4's second run on `.next-fxac-on`
  (port 3784).
