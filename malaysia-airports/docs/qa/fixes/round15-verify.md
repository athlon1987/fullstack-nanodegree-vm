# Round 15 verify: fix log

The verifiers' findings (V1 to V5) and the lead's decisions L-1 to L-10 (14 December 2026), fixed by stream.
Each entry: finding id, cause, fix, test, `file:line`. FX-AC (streams S0, A and C) worked in the main copy; FX-B
(stream B) in a worktree. The final step merged both and folds its own changes into the last section.

## FX-AC (streams S0, A and C)


14 December 2026. Main working copy, branch `claude/mahb-airport-website-h870v8`, from `cfa3872`. Builds
`.next-fxac1` to `.next-fxac4` (ports 3780 to 3783), `METRICS_STORE=memory TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`,
`MA_DEMO_ALERT` unset. The lead's decisions L-1 to L-10 of 14 December are applied as given; the spec carries
each as "Lead amendment L-n (2026-12-14)" beside the rule it changes (1.2, BU-1, BU-2, BU-7). Owner decisions
D-1 to D-18 are unchanged. Files of stream B (spec 7.2) are not edited here; where a finding also needs B, the
row says so under "Left for B".

Each row: finding, cause, fix, test, and where (file:line at this commit).

### Spacers and counting (L-1, L-2, L-3, L-4, L-5; V2-01, V2-02, V2-04, V2-07, V2-08, V5-02)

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

### Product and content (A, C)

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

### Tests and documents (V1-03, V1-05, V3-10, V3-12, V4-04, L-6)

| Finding | Cause | Fix | Where |
|---|---|---|---|
| **V1-03** A-03 race | The test counted the panel's rows before the network feed added the other airport's row | Waits for network idle and an unchanged row count over 500 ms; round15.md's "Expected failures" row corrected | `e2e/shell.spec.ts:211-230`; `docs/qa/fixes/round15.md:270` |
| **V1-01 (doc)** | round15.md called guides:125 "load" | Corrected | `docs/qa/fixes/round15.md:562` |
| **V3-10** `MA_DEMO_ALERT` is build-time | Docs said "no code change" without saying "rebuild" | README (environment variables), round15.md line 18 and spec D-1 say it is read at build time; D-1 itself unchanged | `README.md:289`; `docs/design/round15-spec.md` 9.2 D-1 |
| **V3-12** CM-T5 too coarse | 48 canaries for 53 Move or Merge rows | 35 more canaries (81) and a meta-test that every Move or Merge row of section 4 has a canary, the six navigation rows excepted with the test that checks each | `e2e/round15-completeness.spec.ts` "CM-T5 coverage (V3-12)" |
| **V4-04** SU-T4 measured against `a5472a6` | | round15.md re-based on `93494fd`: eight crossings, credits included, and the shared `[lang]` layout's +7.3 KB as the common cause | `docs/qa/fixes/round15.md` (First-load JavaScript) |
| **V1-05** rewritten assertions without a mapping | | The mapping below | this file |

#### V1-05: old assertion → where it lives now (93494fd → this commit)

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

### Measurements on the last build (`.next-fxac4`)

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

### Requests for the lead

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

### Left for B (spec 7.2: B's files)

The Flights picker's `.picker-first` min-height (r15-b.css:1931, flagged by BU-1s); Parking at 390 (20 / 18 EN,
19 / 18 MS once radios count per option); the KLIA "Services · Terminal 1 ↗" link on Shops and food (V3-07);
the map's unnamed search landmark (V4-10); the local nav's 42 px "KLIA" link (V4-09); the hub title line's
orphan "·" (V5-05); the hub clock placeholder (L-9). With the demo alert on (BU-T4's second run, above):
Shops and food 5 / 4 groups at both widths (4 / 4 without the strip) and 4,130 / 4,100 px tall at 390; Kuching
(short hub) 1,842 / 1,800 px at 390; Penang (directory hub) 5 / 4 groups and BU-2 17 / 15 at 390, 27 to 28 / 18
at 1440 (already over without the strip: 17 / 15 and 38 to 40 / 18, the open footer of request 1).

### Tests run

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

## FX-B (stream B: airport pages, sections, board, directory, map, pickers)

14 December 2026. Branch `r15-fx-b` from `cfa3872` (`claude/mahb-airport-website-h870v8`), worktree
`/home/user/r15-fx-b`. Builds `NEXT_DIST_DIR=.next-fxb0` (the base, to reproduce) and `.next-fxb1` to `.next-fxb7`
(`.next-fxb7` is the commit's code), each served by `next start` on 3785 to 3788 with
`METRICS_STORE=memory TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`. The machine was shared with other fixers'
builds and suites (load average 9 to 20), so the timing figures below are noisier than round 15's.
D-1 to D-18 are unchanged, as are the concept-prototype banner and the trademark credit.

### What a visitor sees now

- **Facilities:** the search follows the Before/After security switch and its count is the list's length;
  a side tapped or a word typed before the page's scripts arrive is kept (V1-02).
- **Parking:** the published facts are back: bays, KLIA Terminal 1's features, Penang Premium Parking's
  announced bands with who announced them and when. "To the terminal" says only the walk; a car park
  without prices says so once (V3-01, V5-04). KLIA's daily maximum is "Estimated" and "(not verified)" on
  the hub and the meeting page, as on the Parking page (V2-05).
- **Terminal map:** each control is one line on a phone, so the drawing fills 60 % of the first screen
  again; at 1440 every level tab is whole; a place reached with Tab is brought onto the drawing; Kota
  Kinabalu's map page is the one coming-soon page (V1-04, V5-06, V4-11, V2-06).
- **Flights board:** nothing moves at hydration on 412 to 430 px phones; each row has its flight's id, so
  the flight page's "back to the board" link lands on the row; with wider letter spacing a long status
  ("Daftar masuk dibuka") is no longer cut at the row's edge (V4-01, V3-11, V1-06).
- **Shops and food:** Kind and Category work after an in-app link; the "Official unless marked otherwise"
  line is gone (its meaning is in Sources and dates): the first tile is at y 528 at 390×844 in English
  (the verifier measured about 550). Filters answer in 64 to 232 ms at 4x CPU (was 584 to 856) (V5-01,
  V5-12, V3-08, L-7).
- **Transport:** "Lowest price" lists the bus before the train (V5-13). **Lounges:** one line of links to
  each terminal (V5-08). **Short hubs:** one or two tiles fill the row (V5-14). **Pickers:** tiles are as tall
  as their two lines; the Flights tiles say "Departures and arrivals · KUL"; `/flights` has no blank band,
  and its 15 other boards are one "More airports with a board" disclosure (V5-17, L-1b).
- **No JavaScript:** the airport bar is in every page's HTML, with a "Sections" link to the hub's grid (L-8).
- **Lighter:** the Flights picker's search field and the parking "Where did I park?" sheet load when needed:
  `/[lang]/flights` 194.3 → 172.8 KB, `/[lang]/[airport]/parking` 203.9 → 191.2 KB first-load JS (L-6a).

### Findings

| Id | Cause | Fix (file:line) | Test (file:line) |
|---|---|---|---|
| V1-02 | `matches` filtered the kinds by the search text only, so the list and its "N places match" ignored the side switch (KLIA ATM, After security: "11 places match", 3 shown). React state started from the defaults at hydration, so a side chosen or text typed before the scripts arrived was dropped. | The search list keeps the side (`visibleOn(entry, side)`) and the count is `matches.length` (`src/components/facilities/facility-kinds.tsx:60`); on mount `adoptEarlyInput` (a `useEffectEvent`) reads the checked switch option and the field's value from the DOM (`facility-kinds.tsx:69`). | `e2e/round15-sections.spec.ts:330` (After + "atm": 3 places, 3 rows, no "Before security"; Both restores 11) and `:349` (scripts held: side tapped first → ATM 3, money changer 12; text typed first filters). |
| V1-04 | Round 14 changed the switch and level-tab hint class from `type-caption` to `type-body-sm`; `map-explorer.tsx` still hid only `.type-caption` on phones, so the terminal switch and each level tab wrapped to two lines and pushed the drawing to y 338 (52.9 % of the first screen). `layout-round4` had been loosened to 50 % to fit. | Phones hide the hint by its current class and keep each control on one line; level tabs are one row that scrolls sideways under 40rem (`src/components/map/map-explorer.tsx:216`, `:925`). | `e2e/layout-round4.spec.ts:83` back to ≥ 60 % (en and ms; y ≤ 300 + 48 stays for the local nav, spec 3.2); `e2e/map.spec.ts:403` (each switch and tab label ≤ 48 px tall at 390). SU-T2 list below. |
| V1-06 | Round 15 dropped the hubs and sections from `round14-proportion` P-T2 (125 % text) and P-T5 (WCAG 1.4.12 text spacing), naming a replacement that did not exist. Restoring it found one cut: the wide board row's status column is a fixed 10rem, and with the text-spacing style a Malay status ("Daftar masuk dibuka", 192 px) ran 32 px past it and was cut at the row's edge (hub departures preview, 1440). | The replacement tests (below). The status column grows to its status, never under 10rem, the destination giving way; nothing changes at the default spacing (`src/app/styles/r15-b.css:2314`, over `board-row` in globals.css). | `e2e/round15-airport.spec.ts:963-1031` (`LG-T3 and WCAG 1.4.12 on the hubs and sections`): 13 hub and section pages (en and ms), text-spacing style and 125 % text, both projects: no sideways scroll, no cut text, equal tiles. Cut text follows round 14's rules: a scroll container cuts nothing; a name may be cut where its card's link names it whole (P-T5, P-T6: the `aria-hidden` airline and lounge plates); a time, price, e-mail or phone number never (P-T7); a 1 px visually hidden element is skipped. `round14-proportion.spec.ts:42` should name it (request A-4). |
| V1-07 | The facilities switch check in `map.spec.ts` compared counts with `>=`, so a dead switch passed; its comment said 9 ATMs before security. | Strict counts for KLIA ATMs: Both 11, After 3, Before 9, Both 11 again; comment corrected (8 before, 2 after, 1 with no side; prayer rooms 4 before, 5 after). | `e2e/map.spec.ts:217`. |
| V1-11, L-7 | Board (F-T12): each appended chunk of 5 rows restyles 1,861 to 2,886 elements (a Chrome trace's `UpdateLayoutTree`). The cause is three shared Tailwind `:has()` utilities whose invalidation covers the whole document on every insertion: `@max-[21rem]:group-has-[[data-no-airport]]/hdr:hidden|block` (`src/components/shell/site-header.tsx:79-80`, A), `group-has-[input:placeholder-shown]:hidden` (`src/components/ui/search-field.tsx:152`, S0) and `has-[:checked]:bg-ink` (`src/components/ui/segmented-control.tsx:84`, S0). Directory (S-T7): `showModal()` on Filters makes the page inert, restyling every element (191 ms of 250 ms), and every letter group was styled and laid out off screen. | Directory, in B's files: the letter groups use `content-visibility: auto` with a computed intrinsic size from their tile count (`src/app/styles/r15-b.css:2279`, only with `@media (scripting: enabled)`: without scripts a letter link is the browser's own jump, which the estimates put off its heading; `--tiles` set at `src/components/commerce/directory-groups.tsx:76`); `showModal()` runs after the press has painted (`src/components/commerce/filter-sheet.tsx:38`). A jump-bar letter draws every group once before it measures, so it lands on its heading although the groups above were estimates (the phone jump test missed "M" by a screen 1 run in 2 without it; `src/components/commerce/outlet-directory.tsx:860`). Board: needs the three shared files (requests A-1, S0-1, S0-2), which halve the work; even then a chunk costs 53 to 99 ms, so F-T12 stays failing: cause and numbers under Measurements (L-7 "if it cannot be fixed, document"). Directory: S-T7 from 584 to 856 ms down to 64 to 232 ms; only "open Filters" is still over 200, and within it once the shared rules go. | F-T12 (`e2e/round14-board.spec.ts:717-720`) and S-T7 (`e2e/round14-directory.spec.ts:535-537`), thresholds unchanged; results under Measurements. |
| V2-05 | `hubFacts` tagged the car park's daily maximum with the car park's own provenance ("Official") while the Parking page tags the figure "Estimated" and "not verified" (`rateFacts().verified` false). | One constant for the figure's tag, `PARKING_FIGURE_PROVENANCE` (`src/lib/parking.ts:194`); the hub row and the meeting row use it and add "(not verified)" / "(belum disahkan)" when the rate is not verified (`src/components/airport/hub-facts.ts:141`, `src/components/airport/meeting-rows.server.ts:90`). | `src/components/airport/hub-facts.test.ts:95`, `meeting-rows.test.ts:60-69`; `e2e/round15-airport.spec.ts:522` (hub tag = Parking page tag, en and ms). |
| V2-06 | The map route generated params for every airport and rendered round 14's `MapUnavailable` ("No map for … yet") where an airport has no plans. | Only airports with a map section get params; an airport without plans gets `ComingSoonRoute` (`src/app/[lang]/[airport]/map/page.tsx:24`, `:73`). `map-unavailable.tsx`, `mapEmptyState` and the four `map.none*` keys are deleted. | `e2e/map.spec.ts:144` (bki/map is the coming-soon template, noindex, ready-at link); `e2e/round15-airport.spec.ts:805` (bki/map = kch/map's template, en and ms). |
| V2-12, L-9b | The hub clock's placeholder was "UTC+8", wider than the "00:00" that sizes its slot, so " airport time" moved left when the time arrived, at every width. | The placeholder is "--:--" (`src/components/airport/hub-live.tsx:34`). The header's "Change" (L-9a) and the phone bar's 8 px icon pill are stream A's (requests A-2, A-3). | `e2e/round15-airport.spec.ts:273` (6x CPU: no layout-shift source inside the hub title). |
| V3-01 | The round-15 parking answer kept only prices and walks: bay counts, KLIA T1's features and Penang Premium Parking's tariff were in the data but no longer rendered; `rateBandText` printed amounts where a band has a published label. | Phone rows: To the terminal, bays (`data-fact="bays"`), features (`data-fact="features"`), announced bands with "As announced by {publisher}, {date}" (`src/components/parking/parking-answer.tsx:350`). Desktop: one closed "Car park details" row after the table (`parking-answer.tsx:243`). Labelled bands print their label (`src/components/parking/car-park-values.tsx:69`). | `e2e/round15-sections.spec.ts:210` (KUL bays and features; PEN bands and announcement in en and ms; phone row facts; desktop details closed then open). CM-T8 extension requested (S0-3). |
| V3-08, V5-12 | `ProvenanceDefault` ("Official unless marked otherwise") still printed in the map list and the shops directory; the short transit pages tagged their basics without a Sources and dates. | Lines removed (`src/components/map/place-list.tsx:139`, `src/components/commerce/outlet-directory.tsx:709`); the meaning of an untagged item is a note in the page's Sources and dates (`map-explorer.tsx:1211`, `src/app/[lang]/[airport]/shop-dine/page.tsx:102`). Every short transit page has its Sources and dates with the method source (`src/app/[lang]/[airport]/transit/page.tsx:121-131`). `/offline` is stream A's (request A-5). | `e2e/round15-sections.spec.ts:1041` (HO-T5 on 17 tagged B pages, en and ms: one Sources and dates, no default line, no "unless marked otherwise" outside it, label note present); `e2e/layout-round4.spec.ts:226` rewritten. |
| V3-11 | Board rows carried `data-flight-id` but no `id`, so the flight page's back link (`#mh2074-20261215-d`) had no target; a journey step link could point at a step that was not rendered. The `#board-end-d` misses are the script's race (A's file). | `<li id={flightId}>` (`src/components/flights/board-motion.tsx:126`); the step anchor falls back to the last rendered step (`src/components/flights/flight-summary.tsx:215`). | The rendered crawl with a 3 s `waitForFunction` per fragment (patched copy; the script change is request A-6): result under Measurements. |
| V4-01 | Before hydration the phone toolbar's pause slot was an 80 px skeleton; the real Pause is 44 px, so at 412 to 470 px "Earlier" wrapped and the toolbar grew by a row, then shrank (52 px shift, CLS 0.22). | The skeleton is `size-11` (44 px), the Pause button's size (`src/components/flights/flight-board-explorer.tsx:1080`). | `e2e/round15-airport.spec.ts:912` (412×839 and 430×932: Filter row's y identical with scripts held and after; CLS ≤ 0.01 at 4x). Board added to `layout-shift.mjs` paths: request A-7. |
| V4-11 | A plan item focused with Tab kept the view; at 390 the item could be outside the drawing (x −43). | On focus, if the item's box is outside the frame, the view centres on it (`src/components/map/map-canvas.tsx:824`). | `e2e/map.spec.ts:417` (reduced motion, 40 arrow presses, each focused item inside `[data-plan-frame]`). |
| V5-01 | `useOwnSearchParams` took the directory's own path from the first URL it read; on a client navigation the directory renders before Next.js writes the new URL, so its "own" path was the previous page and every later read was "away": the filters stayed on the held, empty query. | The own path comes from the route (`/${lang}/${airport}/shop-dine`), trailing slash ignored (`src/components/commerce/outlet-directory.tsx:203`, `:212`). | `e2e/round15-sections.spec.ts:1074` (from a hub tile and from the Sections panel: phone Cafes "37 of 214 places", desktop Dining "94 of 214 places"). |
| V5-04 | "To the terminal" printed the car park's first feature when no walk was published ("24/7 CCTV"); Preferred Parking had no prices and showed a row of dashes. | Walk or "–" with a screen-reader "Not published" (`WalkValue`, `parking-answer.tsx:147`, `:219`); no prices = one cell: phone "No price published", desktop across the three day columns "No price published: ask at the car park" (`parking-answer.tsx:131`, `:209`). | `e2e/round15-sections.spec.ts:247`. |
| V5-06 | At 1440 the seven KLIA level tabs ran in one scrolling row; the fifth sat under the "Schematic floor plan" chip and the zoom buttons. | From 40rem the tabs wrap (`map-explorer.tsx:925`). | `e2e/map.spec.ts:383` (every tab whole, inside the bar, under neither the chip nor the controls). |
| V5-08 | KLIA Terminal 2's lounges began about two phone screens down, after Terminal 1's eight tiles, with no way to jump. | One line of in-page links per terminal with its count, at airports with more than one terminal (`src/app/[lang]/[airport]/lounges/page.tsx:101`; `r15-b.css:2252`). | `e2e/round15-sections.spec.ts:419`. |
| V5-13 | Unpriced options sorted after priced ones by name, so "Lowest price" read train (RM 55), taxi, then the bus (about RM 12 to 18). | Unpriced options are ordered by a typical cost per mode, never by name (`TYPICAL_COST_BY_MODE`, `src/lib/transport.ts:75`). | `src/lib/transport.test.ts:88`; `e2e/round15-sections.spec.ts:97` (KLIA Ekspres then T1 buses; e-hailing before the coupon taxi). |
| V5-14 | A hub with one or two sections laid them in the three-column tile grid: one third-width tile beside two empty cells. | `hub-grid-few hub-grid-{n}` on the grid (`src/app/[lang]/[airport]/page.tsx:163`; `r15-b.css:2242`). | `e2e/round15-airport.spec.ts:558` (lgk: 1 tile, kch: 2 tiles, each row filled). |
| V5-17, L-1b | Picker tiles had a fixed min-height (6.5rem, 8rem from 64rem), about 50 px empty under two lines; the Flights tiles had only the code as their value line. `/flights` had the "window less the chrome" spacer (`picker-first`); without it the 15 "More airports with a board" rows came up into the first screen (BU-2 at 1440: 33 choices with HEAD's counting, budget 18). | No fixed height (`r15-b.css:1879`) and no spacer (`r15-b.css:1930`, `src/components/coming-soon/section-picker.tsx:74`); L-1's "change the page (merge or cut), never the spacing": the 15 rows are one closed `<details>` whose summary (the h2, the count, a chevron) is one choice (`section-picker.tsx:91-120`, `r15-b.css` `.picker-more-summary`); Flights tiles read "Departures and arrivals · KUL" (`src/components/coming-soon/picker-values.server.ts:53`). | `src/components/coming-soon/picker-values.test.ts:80`; `e2e/round15-airport.spec.ts:709` (blank under a tile's text ≤ 24 px; six Flights values match the line) and the `/en/flights` test (rows in a closed disclosure; opening it shows all 15). The first-screen counting rule (L-1, L-2) is FX-AC's; first-screen choices after it are under Measurements. |
| L-6a | The Flights picker imported the full `FlightSearchBox` (palette, flight index) into its first load; the parking page loaded the parked-car sheet with the page. | `LazyFlightSearchBox`: `React.lazy` with a server fallback that is a plain GET form to `/search`, the same box and height (`src/components/flights/flight-search-lazy.tsx:27`, `:33`); the chip loads the sheet on first press and preloads on hover or focus (`src/components/parking/parked-car-sheet.tsx:15`, new `parked-car-dialog.tsx`). | `e2e/round15-airport.spec.ts:735` (lazy field and no-JS form the same height ±1 px; the no-JS form submits to `/en/search?q=MH`); first-load JS below. |
| L-8 | The local nav sat in a `<Suspense>` that read `params`, so React outlined it (`B:2` template + hidden `S:2`, moved by `$RC`): without JavaScript the bar was an empty frame. | The bar renders in place (`src/app/[lang]/[airport]/layout.tsx:31`); without scripting the Sections button is hidden and a `<noscript>` link goes to the hub's grid, `#hub-everything` (`src/components/airport/local-nav.tsx:99`; `r15-b.css:2234`). JS behaviour unchanged. | `e2e/polish2-round10.spec.ts:42` passes; `e2e/round15-airport.spec.ts:295` (no JS, en and ms: name link, fallback to `/{lang}/kul#hub-everything`, lands on the grid; with JS: no fallback, button works). |

### SU-T2 relaxations (V1-04)

Round 15 changed three thresholds outside SU-T2's list without naming them; one hid a real shrink, now fixed.

| Test | Threshold | Status | Reason |
|---|---|---|---|
| `e2e/layout-round4.spec.ts:83` | plan share of the first phone screen ≥ 60 % (was relaxed to 50 %) | restored to 60 % | the page is fixed (V1-04) |
| `e2e/layout-round4.spec.ts:83` | plan top y ≤ 300 → ≤ 300 + 48 | kept | the airport bar above every section (spec 3.2, LN-1) |
| `e2e/round14-motion.spec.ts:389` (M-T3) | reveals in the sitemap HTML > paths.length → > 40 | kept, not B's | spec 1.4: pages are shorter, with fewer reveal blocks |
| `e2e/round14-type.spec.ts:342` | help centre h2 count > 5 → > 0 | kept, not B's | spec 3.13: Help is a short hub of tiles |

The list belongs in `docs/qa/fixes/round15.md` under SU-T2 (request I-1).

### Old assertions rewritten

| Where | Old | New |
|---|---|---|
| `e2e/layout-round4.spec.ts:226` | a `[data-provenance-default]` line in the map list | none in the list; one label note in Sources and dates (V3-08) |
| `e2e/round15-sections.spec.ts:713` (`visibleTiles`) | `checkVisibility({ contentVisibilityAuto: true })` | `checkVisibility({ visibilityProperty: true })`: a tile below the fold in a `content-visibility: auto` group is shown, not hidden; the closed `until-found` group (`content-visibility: hidden`) still counts as hidden (L-7) |
| `e2e/map.spec.ts:144` | bki/map shows "No map for Kota Kinabalu yet" | the coming-soon template (V2-06) |
| `e2e/layout-round4.spec.ts:83` | plan ≥ 50 % of the first screen | ≥ 60 % (V1-04) |
| `src/components/airport/hub-facts.test.ts`, `meeting-rows.test.ts` | KLIA "at most RM 32 a day", tag Official | "… (not verified)", tag Estimated (V2-05) |
| `src/components/coming-soon/picker-values.test.ts:80` | Flights value "KUL" | "Departures and arrivals · KUL" (V5-17) |

### Measurements

All on `.next-fxb7` (the commit's code) unless named; desktop project at 1440×900, phone at 390×844 (Pixel 7).

**First-load JS** (`scripts/qa/first-load-js.mjs`, gzip KB; base = `cfa3872` built as `.next-fxb0`):

| Route | Round 14 (`a5472a6`) | Base | Now |
|---|---|---|---|
| `/[lang]/flights` (picker) | 169.6 | 194.3 | **172.8** (the other pickers: 172.1) |
| `/[lang]/[airport]/parking` | 196.9 | 203.9 | **191.2** |
| `/[lang]/[airport]/flights` | | 221.3 | 221.3 |
| `/[lang]/[airport]` | | 192.4 | 192.4 |
| `/[lang]/[...rest]` (no chunks of its own) | | 171.8 | 171.8 |
| First-load CSS | 41.4 | 47.4 | 47.8 (stream B's additions; dead CSS is FX-AC's L-6b) |

**L-7 / V1-11, S-T7** (`round14-directory.spec.ts:481`, 4x CPU, 114 T1 tiles; interactions Dining, Cafes, All,
open Filters, Before security, close): base 584 to 856 ms (round15.md), the verifier 624 and 632 plus a second
interaction at 240 to 304. Now, one worker, twice: `[96, 88, 80, 232, 112, 192]` and `[120, 80, 96, 208, 120, 152]`;
three workers: `[96, 88, 64, 200, 120, 152]`. Only "open Filters" is still over 200 (200 to 232 ms); CLS 0.0012. With
the three shared `:has()` rules removed in the page (CSSOM, the same build): open Filters 104 ms, every interaction
≤ 160 ms. One idle long task of 53 to 66 ms appeared in two of three runs, on a machine at load 3 to 10.

**L-7 / V1-11, F-T12** (`round14-board.spec.ts:657`): still failing. One worker, twice: long tasks while paging
`[92, 98, 104]` and `[98, 152]` ms; interactions `[64, 288, 88]` and `[64, 304, 104]` (INP 288 to 304, "Show 30 more").
A trace of three pages added: 10 long tasks of 99 to 204 ms, style recalculation 802 ms over 14 recalcs of 2,691 to
2,914 elements each. With the three `:has()` rules removed (requests A-1, S0-1, S0-2): 7 long tasks of 53 to 99 ms,
style 229 ms (75 to 630 elements per recalc), layout 193 ms. The shared fix halves the work but does not reach
50 ms: what remains is React rendering and laying out each chunk of rows, for the next board pass (B).

**V1-04**: KLIA plan at 390×844: top y 273, 512 px above the phone bar, 60.7 % (en and ms; was y 338, 52.9 %).

**V5-12**: first shops tile at y 528 (en) and 584 (ms) at 390×844.

**V4-01**: at 412×839 and 430×932 the board's Filter row is at the same y with scripts held and after hydration;
CLS at 4x CPU ≤ 0.01 (the skeleton was 80 px, Pause is 44 px; base: 52 px shift, CLS 0.22).

**V3-11, rendered crawl** (the proposed `crawl-rendered.mjs`, request A-6, with a fallback that loads the link
itself before declaring a fragment missing, since a board row exists when the address names it): 309 pages,
1,938 links, 1,388 targets, 247 fragment links, **0 broken, 0 missing anchors**. With the script as committed:
4 missing (the two `#board-end-d` races and the two back links to `#mh2074-20261215-d`).

**BU-2 and BU-1r on B's pages** (`round15-budgets.spec.ts` with HEAD's counting; L-1/L-2 counting is FX-AC's):

| Page | Now (HEAD counting) | After L-2 (field + submit = 1) | Lead decision |
|---|---|---|---|
| `/en/flights`, nothing chosen | 17/15 @390, 19/18 @1440 | 16/15, 18/18 | at 390 one over: the "More airports" summary |
| `/en/flights`, KLIA chosen | 16/15 @390, 19/18 @1440 | 15/15, 18/18 | within |
| `/en/kul/facilities` | 21/18 @390, 25/24 @1440 (as base) | | L-3: list budget 24/34, within |
| `/en/kul/map`, `/ms/kul/map` | BU-1r 1.25 and 1.23 (base 1.22) | | L-5: exempt |

Without the disclosure the picker would be 20/15 and 33/18 (HEAD counting).

### Requests for the final step (files outside stream B)

Each names the file, the change and why. Stream A: `src/components/shell`, `src/app/[lang]/offline`,
`scripts/qa`; S0: `src/components/ui`, `src/components/common`, the completeness spec; I: `round15.md`.

| # | File | Change | Finding |
|---|---|---|---|
| A-1 | `src/components/shell/site-header.tsx:79-80` | Replace `@max-[21rem]:group-has-[[data-no-airport]]/hdr:hidden` and `…:block` with a `data-no-airport` attribute on the header itself and `group-data-[no-airport]/hdr:` variants. A `:has()` rule makes Chrome restyle the whole document on every DOM insertion. | L-7, V1-11 (F-T12) |
| S0-1 | `src/components/ui/search-field.tsx:152` | Replace `group-has-[input:placeholder-shown]:hidden` on the clear button with `peer-placeholder-shown:hidden` (the input as the `peer`, before the button) or with the field's own `value` state. | L-7, V1-11 |
| S0-2 | `src/components/ui/segmented-control.tsx:84` | Replace `has-[:checked]:bg-ink` with a `data-checked` attribute set from the controlled value (`data-checked:bg-ink`). | L-7, V1-11 |
| A-2 | `src/components/shell/airport-switcher.tsx` | The server renders "Change" on airport routes (L-9a; FX-AC's item). With it and B's clock, LN-T2 is 0 at 390 too. | L-9, V2-12 |
| A-3 | `src/components/shell` (phone bar) | The phone bar's icon pill moves 8 px at about 900 ms after load: give it its final size in the server CSS. | V2-12 |
| A-4 | `e2e/round14-proportion.spec.ts:42` | The comment should name the new describe, `round15-airport.spec.ts` "LG-T3 and WCAG 1.4.12 on the hubs and sections". | V1-06 |
| A-5 | `src/app/[lang]/offline/page.tsx` | The page tags one fact without a Sources and dates: add the one disclosure (or drop the tag), and add `/offline` to HO-T5. | V3-08 |
| A-6 | `scripts/qa/crawl-rendered.mjs:124` | Wait for the fragment instead of checking once: `const found = await fragPage.waitForFunction((id) => Boolean(document.getElementById(id)), frag, { timeout: 3000 }).then(() => true, () => false);` (the board's `#board-end-d` is rendered after hydration). | V3-11 |
| A-7 | `scripts/qa/layout-shift.mjs` | Add `/en/kul/flights` at 412×839 and 430×932 to its paths. | V4-01 |
| S0-3 | `e2e/round15-completeness.spec.ts` (CM-T8), `docs/qa/round14-facts.json` | Add the car parks' bays, features and announced rate bands, so a dropped fact fails CM-T8. | V3-01 |
| S0-4 | `src/components/common/provenance-tag.tsx:31`, `shared-provenance.ts:5` | `ProvenanceDefault` has no caller any more: delete it and the comment that names it. | V3-08, V5-12 |
| I-1 | `docs/qa/fixes/round15.md` | Add the SU-T2 relaxations list above. | V1-04 |
| I-2 | `docs/qa/fixes/round15.md` | L-9: the shifts happen at every width (390 and 1440), not only at 1440. | V2-12 |
| I-3 | `docs/qa/fixes/round15.md` | Record F-T12's INP and S-T7's second slow interaction (Measurements above). | V1-11 |
| I-4 | `docs/qa/fixes/round15.md` | Record the rendered crawl under SU-T6 (Measurements above). | V3-11 |
| I-5 | `docs/qa/fixes/round15.md` | The six routes at +6.1 to +7.0 KB share their cause with `/[lang]/[...rest]` (171.8 KB, no chunks of its own): the root layout and shell grew (A's files). Parking is now below round 14 (191.2 KB). | L-6 |
| Lead-1 | (decision) | `/flights` at 390 with no airport chosen is 16/15 after L-2: the "More airports with a board" summary is the sixteenth choice. Accept it, or move the 15 boards to `/airports` (one link, a cut). | L-1 |
| Lead-2 | (decision) | F-T12 stays over its 50 ms budget after the shared fix (53 to 99 ms per added chunk at 4x CPU, React rendering and layout of the rows): a later board pass (B) can add rows in smaller slices or keep them off the main thread's critical path; the threshold is unchanged. | L-7 |
| L-6b | `src/app/globals.css` | FX-AC's dead-CSS pass: `r15-b.css` has no dead class; candidates in `globals.css`: `scrim-header`, `scrim-left`, `stagger-in`. | L-6 |

### Tests run

Builds `.next-fxb3` → `.next-fxb7` (each change re-built, then the affected specs re-run), 3 workers unless named, both
projects (`desktop`, `phone`), `PLAYWRIGHT_BASE_URL` on 3788, results under the scratch folder.

| Run | Specs | Result |
|---|---|---|
| fxb3 | `round15-sections`, `round15-airport`, `map`, `layout-round4`, `polish2-round10` (538) | 485 passed, 26 skipped, 27 failed: `layout-round4:214` ×2 (old assertion, rewritten), the new LG-T3 ×17 (found the status column; rule aligned with P-T5 to P-T7), PG-T8 ×8 (tile counter, jump bar) |
| fxb4 | LG-T3, PG-T8, map list | 68 passed; PG-T8 phone jump test 1 of 2 (fixed in fxb5) |
| fxb5 | PG-T8 | 16 passed |
| fxb5 | `round14-board`, `round14-directory`, `commerce`, `transport`, `pages-round11`, `round15-completeness`, `round14-proportion`, `map-round11`, `floor-plan-round11`, `flights`, `flight-round5`, `round15-budgets` | 486 passed, 16 failed: F-T12 (above); `round14-directory:586/872/891` (content-visibility without scripts: now gated, pass in fxb7); 12 budget pages (concierge and leadership, not B's, as base; flights, facilities, maps: table above) |
| fxb7 | `round14-directory` (all), PG-8, PG-10, PG-11 pickers, V5-14, L-6, PG-T8 | 81 passed, 1 failed (S-T7, above) |
| fxb7, 1 worker ×2 | S-T7, F-T12 | 4 failed (numbers above) |
| fxb7 | budgets of 13 B pages | 10 passed, 6 failed (table above) |
| vitest | all | 99 files, 1,307 tests passed (two CPU-bound tests timed out at 5 s while the suites ran at load 19; both pass alone) |
| static | `tsc --noEmit`, `eslint` on every changed file | clean |

Not committed: `tsconfig.json` and `next-env.d.ts` (the builds rewrite them; restored), `.next-fxb*`, `test-results`.
