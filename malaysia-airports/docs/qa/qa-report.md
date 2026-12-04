# Quality assurance report

Product: working concept redesign of the Malaysia Airports (MAHB) passenger and corporate websites, after its visual
redesign.
Owner: head of quality. Date: 5 December 2026 (Kuala Lumpur time).
Build assessed: the production build in `.next` (build ID `z7n3XEhNmKBMP1J5FiHO5`; Next.js 16.4.6, React 19.3.0,
Tailwind CSS 4.3.3), the final build of verification round nine ([`verification.md`](verification.md), "Round nine",
sections N1 to N7), scored by the fourth review ([`panel/review-4.md`](panel/review-4.md)). A private deployment for
the client is at https://mahb-concept.vercel.app, behind Vercel Authentication; no figure in this report was measured
on that deployment. This edition replaces the edition of 22 November, which described the round-five build before the
visual redesign; earlier rounds' figures are kept as history where the report compares rounds.

This is the document to read to judge how good the product is and what remains. It adds no new testing: every
figure comes from the QA evaluations of 18 November, the four review panels (18, 21 and 22 November and 5 December),
the fix rounds and the redesign's fix logs and critiques, and verification on production builds. Each section names
its source.

**How to read it.**

- **[measured]** means a tool or script produced the number on a production build. **[judgement]** means expert
  assessment. Unlabelled statements of status come from [`verification.md`](verification.md).
- **Before** means the QA evaluations of 18 November 2026 (for links, the integration crawl of 17 November).
  **Round five** means verification round five, 22 November, on build `b4AW-Kxsx1vSRiJq7KWD0`, the last build before
  the redesign. **Now** means verification round nine, 4 and 5 December 2026, on the build above. **R1** to **R9** are
  the verification rounds; round six's verification was paused for the redesign, and rounds seven and eight have
  addenda (sections S, SA, SB, V and VA of `verification.md`). **[fourth review]** marks a finding of the fourth
  review panel and **[chair]** one its chair checked on the running build; neither was re-measured by verification.
  **[third review]** marks a finding of the third review (22 November).
- **Prototype-only** marks a condition that exists because this is a prototype on demonstration data (for example
  simulated flights, or Commons photographs standing in for MAHB's own) and is expected to go away with production
  data, not a defect of the design.
- **Team** means the delivery team can fix it. **MAHB** means it depends on MAHB data, systems or partners. **Owner**
  means it needs a decision by the product or design owner first.
- All browser testing ran in Chromium (desktop 1440 x 900 and a Pixel 7 profile at 390 x 844, plus other widths).
  WebKit, iPhone Safari, real devices and physical screen readers were not used anywhere. Round nine ran on a slower
  machine than round eight (Lighthouse's CPU benchmark index, median 1,870 against 1,983).
- **The rounds.** Fix rounds one to five worked on the QA backlog and the first three panels. Round six worked on the
  third review's pilot conditions. The visual redesign followed (stages one and two, their polish passes, the closing
  polish and the closing fix), verified in rounds seven, eight and nine (section 10).

---

## 1. Summary verdict

**Ready for:** stakeholder demonstrations, as a labelled concept on demonstration data, and a **moderated usability
study on phones in English and Malay**, including NVDA, VoiceOver on iOS, TalkBack and magnifier users, with MAHB
recruiting and signing off (OOS-15). The plan is [`usability-study-plan.md`](usability-study-plan.md). The fourth
review reached the same position and advises fixing its new label condition, P11, first, so that sessions do not run
into known label defects ([`panel/review-4.md`](panel/review-4.md), section 8). For a demonstration, show the board in
a Kuala Lumpur morning (it is thin late at night), and be ready to say that the photographs are licensed Wikimedia
Commons images, not MAHB's, and that lab speed regressed with them.

**Not ready for:** a public launch, a closed pilot at KLIA, or any use in which real passengers act on its flight,
gate or status information without a moderator. All three lenses of the fourth review reached this independently. The
evidence below supports that limit and does not support more.

**What is proven** [measured, Chromium, production build, round nine unless stated]:

- The build has 0 type errors, 0 lint problems and 0 build warnings (366 static pages). All 626 unit tests in 44 files
  pass, none skipped. Of 724 end-to-end tests on the desktop and phone projects, the last full run passed 693, with
  31 deliberate project-specific skips and 0 failures. Each of the two earlier full runs had one timing failure: one
  was a test precondition, now fixed (180 of 180 afterwards), and one is open (below). No test was skipped, deleted or
  loosened.
- axe-core reports 0 violations on 312 page loads (39 page types x English and Malay x light and dark x 390 and
  1440 px) and on 40 loads with all 572 disclosures opened, after one fix made in round nine (an ended notice's chip
  at 4.11:1). Lighthouse accessibility is 100 on every run. **Text over photographs:** 4,480 pixel-checked text runs
  on 48 pages, in four themes at two widths, 0 under 4.5:1; the lowest is 4.85:1.
- The third review's two team defects are fixed [fourth review, first-hand in all three lenses]. A failed script
  download no longer replaces a page, and "Try again" recovers (P8). The concierge's question box no longer hides the
  focused control (P9: 0 of 45 Tab stops covered at three window sizes; 0 of 610 in 13 situations, 125% and 400% zoom
  among them). Focus now moves to the target of in-page links and search selections.
- The link crawls find 0 broken internal links and 0 missing anchors: 468 static pages and 1,280 links, 287 rendered
  pages and 1,454 links, and 470 search-index documents. Canonical and hreflang are correct on 278 of 278 sitemap
  pages, and no page's `h1` is in a hidden segment (0 of 278).
- Layout shift: Lighthouse CLS is at most 0.005 on 10 of 10 pages; with a 4x slower CPU, 120 of 120 loads of five
  pages are at 0.1 or less (largest 0.0312).
- First-load JavaScript: the home 196.8 KB gzip against 250; no route over 250 KB; 17 of 40 routes at 170 KB or
  less; CSS 34.3 KB. The redesign's speed cost is not in script size (section 5).
- **Photographs:** 30 licensed Wikimedia Commons photographs (12.0 MB of source files), every one listed on
  `/en/credits` and `/ms/credits` with its author, licence, source and the note "colour-graded"; all 669 image
  addresses in the server HTML answer 200 as AVIF. Page tops are aligned: the `h1` starts at x 148 (1440 px) and x 16
  (390 px) on 36 of 36 pages measured.
- Day-of-travel guidance, status-line wording, one fact one answer and durable commercial measurement hold on the
  redesigned pages (pilot conditions P2 to P5) [fourth review].
- Content provenance: the source policy is enforced by tests, and demonstration data carries a "Demo" label wherever
  flights appear. Production dependencies have 0 known vulnerabilities.

**What is measured and not met:**

- **Speed, after the redesign.** LCP is 2.5 s or less on 5 of 10 pages in Lighthouse's simulation (round five 10 of
  10); the five pages whose first screen is led by a photograph take 2.89 to 3.35 s. With applied slow-4G
  throttling the same five painted at 1.95 to 2.07 s in round eight (not repeated in round nine). Lighthouse
  performance is 95 or more on 4 of 10 (round five 7 to 8 of 10). TBT is 200 ms or less on 2 of 10, and the flight
  page is at 466 to 500 ms. Interaction latency at 4x CPU, the lab stand-in for INP: 31 of 45 runs over 200 ms (round
  five 2 of 30); opening the header's airport switcher takes 288 to 480 ms and the home's journey-mode switch 224 to
  368 ms. Section 5.
- **One intermittent test.** The terminal map test "search a place…" fails on axe `target-size` in 4 of 40 repeats
  (desktop only): when the browser's focus scroll after "Route here" stops at `scrollY` 126 instead of 171, the
  breadcrumbs' Home link shows 7 px under the sticky bar. The suite is not reliably green on a loaded machine.
- **Layout shift near the limit** on the KLIA overview after hydration: 0.031 at 1440 px in Malay, and up to 0.097 at
  1024 px when the visitor's time zone is not Malaysia's ("MYT (UTC+8)", added after hydration, wraps the hero's row,
  and a section tab wraps to a second line).
- **Labels that slip** [chair; the fourth review's condition P11]. Demonstration lifts are
  unmarked in the map's place list, and lifts, toilets, prayer rooms and ATMs in its From and To lists. The notices filter counts the announced 2027 fare
  as "In effect now". Answers signed "from verified content" carry third-party "Estimated" cards. Penang's "Book
  parking online" opens the airport's general page.
- **The accessibility statement** reads "Last reviewed 22 November 2026, after the sixth round of fixes" [chair],
  before the redesign replaced every page (P10).
- **Legibility under user settings** [fourth review]. On a phone, 40 of 44 board times split inside the number under
  WCAG 1.4.12 text spacing [chair]; three Malay `h1`s break mid-word at 200% device text; the bottom bar loses its
  labels from 125% text; the skip links show without padding.
- First-load JavaScript is over 170 KB on 23 of 40 routes. `npm audit` with development packages reports 1 critical
  (`cross-spawn` under `eslint`, Windows only, not in the deployed app).
- **Not re-measured since round five,** so the round-five figures stand: LCP on the congested airport Wi-Fi profile
  2.57 s (`/en`) and 2.65 s (board) against 2.5 s; HTML over 40 KB gzip on 14 of 22 pages; the service worker's
  first visit 61 requests and 643 KB against 60 and 600; the CI Lighthouse step failing 10 assertions.
- The backlog has not been re-counted since round five: 85 of 101 P0 and P1 items verified, 16 not, 9 of them P0. The
  backlog's own rule is that all 48 P0 items close before any public pilot.

**What is not proven, because it cannot be in this setting:**

- Field Core Web Vitals: there is no traffic.
- Task success with real passengers: no study has run in any round. A study plan is written.
- What screen-reader users experience: no physical assistive technology was used.
- Behaviour on Safari and iOS: the WebKit project has never run (this container has no WebKit browser).
- The CI pipeline: its jobs were last run locally in round five, and it has never run on a runner.
- The accuracy of operational data: every flight, gate, check-in row, queue time and alert is demonstration data, and
  the official flight provider is a stub (prototype-only).
- Whether MAHB will use these photographs or its own: a brand and legal decision (OOS-08, OOS-14), not a test.

**Why not a public launch** [judgement, on the evidence above and the fourth review]:

1. **Operational data.** There is no live flight or operations source. `/api/flights` answers `"mode":"demo"`
   [chair]; notices are a file in the code, and KLIA's status rests on notices published up to 7 October 2026
   (MAHB: P6, P7).
2. **Speed.** The photo-led first screens and the interaction handlers put LCP, TBT and interaction latency over the
   brief's lab targets, and CI with budgets has never run (Owner decision on hero bytes, then Team: P1).
3. **Content depth and commerce.** 0 verified parking prices, 8 KLIA outlets, 3 of 39 airports with service
   sections, nothing to buy; the premium frame makes the thin content more visible (MAHB and partners).
4. **Assisted travel.** No located accessible toilets, surveyed lifts or step-free transport facts, no airline
   assistance rules beyond Malaysia Airlines', and no accessibility contact (MAHB, airlines).
5. **Labels.** Several surfaces still label demonstration or third-party facts less carefully than the product
   promises (Team: P11, small).
6. **Evidence.** There is no real-user, assistive-technology, Safari or field evidence, and CI has not run on a runner
   (Team, with MAHB recruiting).
7. **The panel.** All three lenses of the fourth review independently judged the product not ready for public launch
   and not yet ready for a closed KLIA pilot. The panel median is 77.0% (third review 75.5%): 2.0 points below
   Heathrow (79.0%), 6.0 below the composite of the best benchmarks (83.0%) and 13.5 below the strategy's target
   (90.5%).

The second review recommended a **closed pilot at KLIA** with real passengers, on conditions the third review
numbered P1 to P10 ([`panel/review-3.md`](panel/review-3.md), section 4). The fourth review checked them on the
round-nine build and added P11 ([`panel/review-4.md`](panel/review-4.md), section 4):

| # | Condition | Owner | Status after round nine and the fourth review |
|---|---|---|---|
| P1 | CI run on a runner, with the TBT budgets met or agreed anew | Team | **Not met; worse on speed.** No run on a runner; TBT 200 ms or less on 2 of 10 pages; flight page 466 to 500 ms; 31 of 45 interaction runs over 200 ms; no revised budget recorded; the map test intermittent. It now also needs an owner decision on photo-led LCP |
| P2 | Durable commercial measurement | Team | **Met.** 7 clicks on 4 hand-off kinds, each tagged and each counted by a first-party beacon |
| P3 | Status-line wording | Team | **Met.** 0 "No disruption" and 0 "Checked hh:mm" on 70 loads |
| P4 | Day-of-travel residuals | Team | **Met.** Check-in, gate and "Act now" lines right on delayed and on-time flights in all three lenses |
| P5 | One fact, one answer (parking rates) | Team | **Met**, residual closed: the concierge's long-stay answer carries "Rates not verified" |
| P6 | Official flight feed, proven against failure states | MAHB | **Not met** (OOS-01): `"mode":"demo"` [chair] |
| P7 | A named owner for notices, with an operations feed or notices CMS | MAHB | **Not met** (OOS-02) |
| P8 | No lazy part replaces a page after a failed script fetch, and "Try again" recovers | Team | **Met** (round six; all three lenses, every lazy script failing at once and one at a time) |
| P9 | The concierge's question box does not hide the focused control | Team | **Met** (round six; 0 of 45 and 0 of 610 Tab stops covered) |
| P10 | The accessibility statement is true and dated after those fixes | Team | **Partly met.** Its sentences held where tested; dated 22 November, before the redesign |
| P11 | Honest labels on every surface a pilot participant uses (added by the fourth review) | Team | **Not met** (small): the four slips above, and the concierge's queue answer, whose Demo line names flight data |

I agree with these conditions. 6 of the 10 are met (the third review found 4 of 7 met). The team's remaining share is
P1, P10 and P11, and only P1 is large; MAHB's share, P6 and P7, has not moved in three reviews. Until they are met,
moderated sessions are the ceiling [judgement].

---

## 2. The brief's acceptance targets

The brief sets Core Web Vitals as 75th-percentile **field** values on mobile. A prototype with no traffic can only
show lab values; those indicate risk and do not confirm or refute the field target. Task-success targets need
real participants. Both are marked accordingly. Methods are listed under the table.

| Target (brief) | Before (18 Nov) | Round five (22 Nov, before the redesign) | Now (round nine, 4 to 5 Dec) | Status |
|---|---|---|---|---|
| **WCAG 2.2 AA** | 8 of 55 criteria fail (1.3.1, 1.4.11, 2.1.4, 2.2.2, 2.4.3, 2.4.7, 2.5.3, 3.1.2); 15 findings, 4 high | All 8 fixed and verified; axe 0 at 55 call sites in 14 specs and in 68 further scans. The third review found the concierge's sticky box covering the focused suggestion (at best a marginal pass of 2.4.11), focus left on the page body after in-page links, and two untrue sentences in the statement | axe 0 on 312 loads of every page type and on 40 loads with 572 disclosures opened; 0 in the suite but the map test's intermittent `target-size` (4 of 40 repeats). Text over photographs 0 under 4.5:1 in 4,480 runs. The concierge and in-page focus defects fixed (P9). Open: the statement dated before the redesign (P10); board times split under 1.4.12 text spacing (40 of 44 on a phone), Malay `h1`s broken at 200% device text, bottom-bar labels lost from 125% text, skip links without padding [fourth review] | **Partly met.** The automated checks are clean but for one intermittent test. Conformance cannot be claimed: no screen reader, no WebKit, the manual audit of 18 November not repeated on the redesigned pages, the statement not re-dated, and no accessibility contact (MAHB publishes none) |
| **LCP 2.5 s or less** (p75, field) | Lab: 9 of 15 pages pass; 6 at 4.1 to 4.8 s. Congested Wi-Fi 2.8 to 2.9 s | Lab: 10 of 10 at 0.91 to 1.12 s; a flight page 1.22 s; the empty night board 0.92 s. Congested Wi-Fi 2.57 s (`/en`) and 2.65 s (board) | Lab, simulated: **5 of 10**. Text-led pages 1.22 to 1.51 s (board, flight page, map, concierge, help); photo-led pages 2.89 to 3.35 s (home 3.04, KLIA 3.35, transport 3.04, parking 3.33, guides hub 2.89; second set 2.80 to 3.18). Applied slow-4G throttling: the photo-led pages 1.95 to 2.07 s (round eight). Congested Wi-Fi not re-measured | **Not met in Lighthouse's simulation** (5 of 10); met on the five photo-led pages under applied slow-4G throttling (round eight). Field: **not measurable in a prototype** |
| **INP 200 ms or less** (p75, field) | Worst interaction per page: board 784 ms, home 408 ms; 4 of 6 pages over. Up to 1,472 ms during hydration | 2 of 30 runs over 200 ms (232 and 224 ms). 0 of 10 inputs lost before hydration in each of four cases. TBT over 200 ms on 8 and 6 of 10 pages in two sets | **31 of 45 runs over 200 ms** at 4x CPU: header airport switcher 288 to 480 ms, home journey mode 224 to 368, board typing 64 to 256, board direction 88 to 144. TBT 200 ms or less on 2 of 10 (3 in a second set); flight page 466 to 500 ms. Input before hydration not re-measured | **Not met in the lab.** Field: **not measurable in a prototype** |
| **CLS 0.1 or less** (p75, field) | `/ms` 0.161; desktop 0.23 to 0.29 on four pages; My journey 0.11 to 0.23; concierge 0.14 (phone) | Lighthouse at most 0.003 on 10 of 10; desktop section pages 0.0004 to 0.0005; the empty night board at 1440 px 0.023 and 0.041 | Lighthouse at most 0.005 on 10 of 10. With 4x CPU, day and night clocks, both languages, 1440 and 390 px: 120 of 120 loads of five pages at 0.1 or less (largest 0.0312, KLIA in Malay at 1440); the home at 1280 and 1024 px under 0.01 in 24 of 24. Unthrottled, KLIA at 1024 px up to 0.097 outside Malaysia's time zone | **Met in the lab**, with KLIA at 1024 px close to the limit. Field: **not measurable in a prototype** |
| **Lighthouse performance 95 or more** (mobile) | 0 of 15 (56 to 92) | 8 of 10 and 7 of 10 in two sets | **4 of 10** (map 95, concierge 96, help 96, board 95; the others 86 to 93); 3 of 10 in a second set | **Not met** |
| **Lighthouse accessibility 95 or more** | 100 on 15 mobile and 2 desktop pages | 100 on every run | 100 on every run | **Met** (automated check only) |
| **Mobile responsiveness** | About 440 px of airport chrome above every task answer on phones; sideways scroll at 320 px with 125% text | No sideways scroll found; transport fare at 431 px and transit verdict at 454 px on a phone. Not met: the overview's flight search at 2,236 px; about two board rows above a 900 px desktop fold | 0 px sideways scroll on 312 loads at 390 and 1440 px; the e2e reflow tests pass. KLIA's flight search at 571 px on a phone; transport fare and transit verdict on the first phone screen; 5 to 6 board rows above a 900 px desktop fold; the map's controls clear of the phone bar at 390 x 844 [fourth review; verification]. Not met: phone pages of 10,000 to 11,300 px; the hub's needs control at 4,820 px at 125% text; no board row on the first phone screen at 125% text; "Services now" at 1,043 px on the desktop KLIA overview [chair]; at 412 x 915 the map's "To Gates" strip crossed by the phone bar at load | **Partly met.** Met for layout and for the answer's place on the key phone tasks in Chromium; not for page length, larger text or the desktop overview's operational state; WebKit and real devices untested |
| **Critical task completion 95% or more** | Simulated walkthrough: 28 of 36 runs (78%) | Not re-measured as a set | Not re-measured. The fourth review judged the day-of-travel tasks achievable with little friction, every purchase still a hand-off, and the tasks an assisted traveller depends on still failing for lack of data [judgement] | **Not measurable in a prototype.** Needs the study in [`usability-study-plan.md`](usability-study-plan.md) |
| **Unaided task success 90% or more** | Simulated: 26 of 36 runs (72%) | Not re-measured | Not re-measured | **Not measurable in a prototype** |
| **Broken internal links: none** | 0 at integration (6 found and fixed then): 380 pages, 978 links | 0 broken: static 438 pages and 1,170 links; rendered 285 pages and 1,541 links; 446 search documents | 0 broken, 0 missing anchors: static 468 pages and 1,280 links; rendered 287 pages and 1,454 links; 470 search documents | **Met** |
| **Operational data accuracy** | Flight data generated in the browser; 9 records tagged "Official" on news or blogs; demo values on screen with no label in view | Demonstration data (prototype-only); the official provider throws; the concierge reads the server feed; static facts under an enforced source policy. The third review found the 2027 fare badged "In effect now" and demonstration lifts unmarked in search | Still demonstration data (`"mode":"demo"`); notices as of 7 October 2026. The third review's label findings fixed in round six; the fourth review found new slips (P11; section 7) | **Not measurable in a prototype.** Provenance and labelling of static content: met in the tested scope, except the P11 slips |

Methods:

- **WCAG.** axe-core in Playwright (`wcag2a` to `wcag22aa`) inside the e2e specs, plus an axe sweep of every page type
  and a sweep with every disclosure opened; a pixel check of text over photographs; the manual audit of keyboard,
  focus, contrast, reflow and motion (18 November); the inclusion lenses of the second, third and fourth reviews.
- **LCP, performance, TBT, CLS.** Lighthouse 13.6 mobile (simulated slow 4G, 4x CPU), median of 3, two sets in round
  nine; applied slow-4G throttling (`--profile=slow4g-applied,150,1638,750,4`) in round eight; a layout-shift observer
  in Playwright with 4x CPU (120 loads).
- **INP.** Event Timing in Playwright (Pixel 7, 4x CPU, worst interaction per run; three sets of 3 in round nine).
- **Mobile.** Playwright Chromium emulation; the acceptance scripts; the panel's measurements.
- **Links.** Static and rendered crawls seeded from the sitemap; the search-index check (`scripts/qa/`).

---

## 3. Automated testing

Sources: [`../engineering/handoffs/integration.md`](../engineering/handoffs/integration.md) (17 November, before
QA); [`verification.md`](verification.md), sections 2, R2, T2, F2, F6, F7, G2, G6, G7, S2, SA2, SB2, V2, VA2 and N2.

### 3.1 What exists

| Suite | Covers | At integration (17 Nov) | Round five (22 Nov) | Round nine (4 to 5 Dec) |
|---|---|---|---|---|
| Types and lint | `tsc --noEmit`, ESLint | 0 errors, 0 problems | 0 errors, 0 problems | 0 errors, 0 problems |
| Unit (Vitest) | Content validation and source policy; journey timeline states; board model and flight changes; feed providers, including failure and last-known data; concierge engine and server (rate limits, red-team prompts); search ranking; sitemap, redirects, canonical and security headers; storage and link sanitising; parking, transport, transit and map logic; i18n; time; the durable metric store; the retrying import; since the redesign, the photo library and its credits (`images.test.ts`) | 29 files, 363 passed | 41 files, 581 passed | **44 files, 626 passed, 0 skipped** (round seven 614 with 1 skipped while the photo library was empty; then 616 and 626) |
| End-to-end (Playwright) | Round five's 17 specs (shell, smoke, flights, concierge, commerce, transport, map, guides and help, corporate, platform, hand-offs, round four's and round five's specs), plus round six's `ask-round6`, `access-round6` (among them the saved-flight state with every lazy script failing) and `verify-round6`, round seven's `verify-round7` (flight rows at narrow widths and large text), `services-redesign2`, and the closing fix's tests (layout shift on the home and the map, the phone bar, the concierge title) | 178 tests: 176 passed, 2 skipped | 526 tests: 512 passed, 0 failed, 14 skipped | **724 tests: 693 passed, 0 failed, 31 skipped** in the last full run (deliberate, project-specific skips), desktop and phone, 4 workers; the two earlier full runs 692 passed and 1 failed each (section 3.2) |
| Accessibility (axe-core) | Shared tag list `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa` in `e2e/support/axe.ts`, run inside the specs; a sweep of every page type | 41 call sites, 0 violations (5 specs omitted `wcag21a`) | 55 call sites in 14 specs, 0 violations, plus 68 scans of round five's new states | 0 violations in every run but the map test's intermittent `target-size`; sweep of 312 loads (39 page types x 2 languages x 2 themes x 2 widths), 0 after one fix; 40 loads with 572 disclosures opened, 0 |
| Text over photographs (new) | Every text run drawn over a photograph against the pixels behind it, in light, dark and both high-contrast themes, at 390 and 1440 px, English and Malay | n/a | n/a | 384 loads of 48 pages, 4,480 runs, 0 under 4.5:1 (large text held to 4.5:1 as well); lowest 4.85:1 |
| Scripted accessibility | Reflow at 320 px with 112% and 125% text; focus-indicator contrast; focus hidden by sticky bars | n/a | Round four: 108 loads, 0 sideways scroll; focus outlines 6.92 to 11.06:1 | Reflow set not repeated; 0 px sideways scroll on the 312 sweep loads; on the map, 0 focused controls hidden in 107 and 118 Tab stops at 390 x 844 and 412 x 915 |
| Link checks | Static crawl from every sitemap URL; rendered crawl after hydration; search index; canonical and hreflang per response; images in the server HTML | 0 broken | 0 broken, 0 missing anchors; one canonical on 276 of 276; hreflang in the head on 152 | 0 broken, 0 missing anchors, 0 redirects; canonical and hreflang in the head on 278 of 278; `h1` in a hidden segment on 0 of 278; 669 image addresses, all 200 and AVIF; credits 30 of 30 |
| Content | `validateAllContent()` and the content tests; a Malay crawl for English text outside `lang="en"` | 0 issues | Unit tests pass; Malay crawl 0 audited English strings | Unit tests pass; the Malay crawl was not repeated after the redesign (the fourth review's inclusion lens scanned the Malay prose of 20 pages) |
| Dependencies | `npm audit --omit=dev` and `npm audit` | | 0 and 0 | 0, and **1 critical** with development packages (`cross-spawn` 7.0.6 under `eslint` 9.39.5; Windows only) |

The integration-time axe count looked clean only because the tag lists were incomplete. Making them complete in
verification round one exposed a real Level A failure (section 4).

### 3.2 Gaps in the automation

- **CI has never run on a runner.** The CI workflow,
  [`.github/workflows/malaysia-airports-ci.yml`](../../../.github/workflows/malaysia-airports-ci.yml), has steps for
  types, lint, unit tests, build, the end-to-end tests on desktop, phone and WebKit phone, the Lighthouse budgets, an
  `npm audit` gate, CodeQL and gitleaks (E-06). Rounds four and five ran its jobs locally; the Lighthouse step failed
  10 assertions in round five. Rounds six to nine did not run them. On round nine's figures the Lighthouse step would
  fail on LCP and TBT as well [judgement, from section 5]. WebKit, CodeQL and gitleaks could not run in the container.
- **WebKit has never run.** With `PLAYWRIGHT_WEBKIT=1` every `webkit-phone` test stops at browser launch: the
  container has no WebKit build.
- **One test is intermittent.** The map test "search a place, read its details and get written directions to it"
  fails on axe `target-size` in 4 of 40 repeats (desktop). After "Route here" the browser's own focus scroll decides
  whether the page stops at `scrollY` 126 or 171; at 126 the breadcrumbs' Home link shows 7 px under the sticky
  section bar. The link works and is never focused there. Fix: bring the route planner to a fixed place before
  focusing From (scroll it into view, then focus with `preventScroll`), then repeat the test 40 times (Team).
- **Timing on slower machines.** Round nine's machine was slower than round eight's, and running with 4 workers
  exposed timing: `shell.spec` A-05 pressed Enter before React had attached to the link (3 of 60 on repeat); it now
  waits for the hydrated link, as A-03 does, with its assertions unchanged (180 of 180). Running with 4 workers in round
  eight's addendum also exposed two older product defects, since fixed (section 10.9). CI should run with several
  workers too [judgement].
- **Some checks still live outside the repository.** The crawls, search-index, canonical, `$RC`, first-load
  JavaScript, Lighthouse, interaction-latency and night-clock scripts are in `scripts/qa/`. The axe sweeps, the pixel
  check of text over photographs, the 4x-CPU layout-shift script, the page-top, phone-bar, focus and interaction
  probes, the image scan, the credits and hreflang checks and the warm-up of the image optimiser were run from session
  scratch copies and are not committed; nor are round five's service-worker, early-input and HTML-size checks.
- **The night window.** Since round seven the board extends a quiet night to the next flights, so the empty night
  state is no longer exercised by any test. Round nine's three full runs were at night on the real clock (22:53 to
  01:05 Kuala Lumpur time) and passed but for the two timing results above; `scripts/qa/night-clock.cjs` still runs
  the suite with the browser clock at night.
- **Performance is not part of the test run.** Lighthouse and the interaction measurements are manual lab runs; the
  CI budget step is the only automated performance check, and it has not run on a runner. Speed drifted the wrong way
  through the redesign with no gate to stop it (section 5).

### 3.3 How to run them

From `malaysia-airports/`, as in [`verification.md`](verification.md), sections G9 and N7:

```bash
npm ci
npx next typegen                                            # route types; tsc fails without them on a clean checkout
npx tsc --noEmit --incremental false && npx eslint . && npx vitest run   # types, lint, 626 unit tests
npm audit --omit=dev && npm audit
rm -rf .next && NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100 &   # in its own process group; stop it by the group
npx playwright test --trace off --workers=4 --output=<folder outside the repository>   # desktop and phone; axe inside
npx playwright test e2e/map.spec.ts -g "search a place" --repeat-each=20 --workers=4 --trace off   # the intermittent test
NODE_OPTIONS="--require ./scripts/qa/night-clock.cjs" E2E_NIGHT=2026-11-18T23:30:00+08:00 npx playwright test --trace off   # at night
PLAYWRIGHT_WEBKIT=1 npx playwright test --project=webkit-phone   # after `npx playwright install webkit`; never run yet
npm run budgets                                             # Lighthouse CI budgets (lighthouserc.json); port 3100 must be free; not run since round five
# crawls, canonical, $RC, first-load JavaScript, Lighthouse, latency: see scripts/qa/README.md
```

The server must trust the test client header. Without it, every worker shares one rate-limit bucket and the flight
pages answer 429. Set `E2E_STATUS_CODES=1` when `PLAYWRIGHT_BASE_URL` points at an external server, or the status-code
test (C-06) skips. Delete the `.data/` folder the server writes when the run is over.

---

## 4. Accessibility

Sources: [`accessibility.md`](accessibility.md) (18 November); [`verification.md`](verification.md), rounds one to
nine (N2.2, N2.3 and N2.7 for the final build); [`panel/re-review-inclusion.md`](panel/re-review-inclusion.md)
(21 November); [`panel/review-3-inclusion.md`](panel/review-3-inclusion.md) (22 November);
[`panel/review-4-inclusion.md`](panel/review-4-inclusion.md) and [`panel/review-4.md`](panel/review-4.md), sections
1.3, 1.4 and 4 (5 December); [`fixes/round4-layout.md`](fixes/round4-layout.md),
[`fixes/round4-trust.md`](fixes/round4-trust.md), [`fixes/round5-polish.md`](fixes/round5-polish.md),
[`fixes/round6-ask.md`](fixes/round6-ask.md) and [`fixes/round6-access.md`](fixes/round6-access.md).

### 4.1 Before

The audit covered 55 WCAG 2.2 A and AA criteria: **36 pass, 8 fail, 11 not applicable** (no media, sign-in or
personal-data forms). Strengths at the time [measured]:

- All nine critical journeys could be completed with the keyboard alone.
- Dialogs contained and returned focus.
- Reduced motion was honoured.
- 0 contrast failures in five display modes.
- 0 of 2,520 focus stops were hidden by sticky bars.

### 4.2 The failing criteria and what happened to them

| Criterion | Level | Finding (before) | Backlog | Status after |
|---|---|---|---|---|
| 1.3.1 Info and Relationships | A | Delayed times shown only by strike-through ("17:25 18:20"); one heading out of order on transport | B-10, C-10 | Verified: hidden text "Scheduled 18:20, now 18:55"; heading order test passes |
| 1.4.11 Non-text Contrast | AA | Active search option 1.22:1 (light), 1.03:1 (dark); focus ring on the yellow demo banner 1.09 to 1.16:1 in dark themes | A-06, A-22 | Verified: 2 px outline at 6.92 to 11.06:1 in four themes; banner ring 3 px at 11.1:1 |
| 2.1.4 Character Key Shortcuts | A | "/" opened search with no way to turn it off | A-23 | Verified: "/" alone does nothing; Ctrl+K opens search |
| 2.2.2 Pause, Stop, Hide | A | Board auto-updated every 30 s with no pause | B-18 | Verified: pause and resume, announced |
| 2.4.3 Focus Order | A | After an in-page link, the next Tab jumped to the footer | A-05 | Verified: focus on the new `h1` after client navigation |
| 2.4.7 Focus Visible | AA | Active search option invisible in dark theme; search field without a ring | A-06 | Verified (as 1.4.11) |
| 2.5.3 Label in Name | A | Airport switcher shows "KUL" but was named "Change airport. Currently KLIA", on every airport page | A-02 | Verified: name starts with the visible text. A second failure (phone bar "1Journey") was found in verification round one and fixed |
| 3.1.2 Language of Parts | AA | English source titles on 77 of 123 Malay pages without `lang="en"` | A-24 | Verified on 138 Malay pages; one remaining match is a link whose text is its own web address |

Of the audit's five other findings, four are verified: reflow at large text (A-16), sticky bars at large text
(A-11), announced board changes (B-19) and the concierge field in view after an answer (B-20). The fifth, reading
level (D-14, section 7), is not verified; it is not an AA criterion.

### 4.3 What remains

**Fixed and verified in round four** (the inclusion re-review's points; [`verification.md`](verification.md), F4):

- **Assistance state.** The timeline no longer announces "Done:" on steps nothing confirmed. Inside Malaysia
  Airlines' 48-hour notice period it says "Act now" and whom to contact; for airlines whose notice period is not
  published (AirAsia, for example) it says so rather than inventing one. The fourth review found this still true on
  the redesigned flight page, by keyboard, in both languages.
- **Magnification and large text.** At 320 x 256 (400% zoom) sticky offsets follow the header and the concierge form
  is no longer sticky; facility chips at 320 px with 125% text: 0 clipped (was 7).
- **Accessibility statement.** English and Malay, with the focus behaviour, the zoom levels in the test scope,
  WebKit and screen readers listed as not tested, and the official general contact channels.

**Fixed and verified in round five** ([`verification.md`](verification.md), G2.2 and G4): the Malay transport fare
at 125% text on the first phone screen; the "LGK" label inside the `/en/airports` map; 0 axe violations in 68 scans of
the states round five added.

**Fixed in round six, confirmed by the fourth review** [fourth review, first-hand; verification ran round six's specs
in round seven, all passing, but did not re-check its claims one by one]:

- **Focus hidden by the concierge's question box (P9).** 0 of 45 Tab stops covered at 1280 x 720, 1440 x 900 and
  390 x 844 (business and design lenses); 0 of 610 in 13 situations, 125% and 400% zoom among them (inclusion). Round
  six measured 2 to 5 hidden stops per window size and language before the fix and 0 after.
- **Focus after in-page links and search selections.** Focus now lands on the target's anchor or `h1`, in both
  languages, on the phone and the desktop. The fourth review counted 0 keyboard traps in about 1,400 stops and no
  obscured focus at 400% zoom.
- **Malay mid-word breaks** at 360 px and 125% text: 0 (inclusion). With the root text doubled (200% device text) the
  bottom bar no longer breaks.
- **The statement** was re-dated "Last reviewed 22 November 2026, after the sixth round of fixes"; its sentences held
  where the inclusion lens tested them.

**Through the redesign** [measured; rounds seven to nine]:

- Verification found three accessibility regressions in stage one of the redesign and had them fixed before the
  client saw it: flight rows whose pieces painted over each other, with the flight link collapsed to 0 px at 360 px
  and 112 to 125% text (57 of 72 cases, then 0; a new spec guards it); Malay queue rows broken mid-word at 360 px and
  125%; and the concierge's privacy button half under the new header (axe `target-size` on 20 of 20 phone runs, then 0).
- Round nine found one more: the ended Aerotrain notice's "Ended" chip at 4.11:1 on the notices page, because the
  whole row was faded. Now only the decorative badge is faded; axe 0 on 312 of 312 loads.
- Dark and both high-contrast themes were in every sweep and in the pixel check. On a 390 x 844 phone the map's zoom
  and pan buttons sit clear of the phone bar, and no focused control is hidden at 390 x 844 or 412 x 915.

**Still open:**

- **The statement's date (P10).** It predates the redesign, which replaced every page. Re-check it against this build
  and re-date it in both languages, after the board-time fix below, or say that defect is open. Team; a pilot
  condition.
- **Legibility under user settings** [fourth review]. Under WCAG 1.4.12 text spacing on a phone, 40 of 44 board times
  wrap inside the number [chair]. Three Malay `h1`s break mid-word at 200% device text. The bottom bar loses its labels
  from 125% text. The skip links show without padding (about 149 x 25 px and 151 x 21 px). At 125% text no flight row
  is on the first phone screen of the board, and the hub's needs control is at 4,820 px (5,274 in Malay). Team.
- **Demonstration places in the map's lists** [chair]. The place list marks toilets, the prayer room, ATMs and the
  shuttle "(illustrative position)", but not its three lifts ("Lifts to Levels 3 and 1", "5 and 1", "3 and 5"); the From and To lists name seven
  demonstration places with no marker, and step-free routes run through invented lifts. The concierge answers "Where
  is the nearest lift to gate C?" with the Aerotrain, in both languages [chair]. Team (P11 for the markers).
- **The map test's intermittent `target-size` result** (section 3.2). Team.
- **No assistive technology with people.** No physical screen reader (NVDA, JAWS, VoiceOver, TalkBack) or speech input
  has been used; announcements are inferred from the accessibility tree and live-region recordings. No WebKit or iOS
  Safari run, no test with disabled participants, and the manual WCAG audit of 18 November predates every redesigned
  page. Team, with MAHB recruiting (OOS-15); the plan is [`usability-study-plan.md`](usability-study-plan.md).
- **No accessibility contact.** MAHB publishes neither an accessibility contact nor a response time, so the statement
  says so. MAHB.
- **Missing facts for assisted travellers.** No located accessible toilets, surveyed lifts, wheelchair points,
  accessible bays or step-free status per transport mode; no airport assistance service or CARE hours; no assistance
  rules for AirAsia, AirAsia X or Batik Air (D-04, D-07, C-08, OOS-07). Only Malaysia Airlines' 48-hour rule is
  sourced. The product says "not published", honestly. MAHB, airlines, Immigration Department.

### 4.4 Text over photographs

The client asked for real photography, which puts text on pictures whose pixels vary. Verification measured it with
a pixel check (session scratch, `photo-contrast-v2.mjs`): every text run drawn over a photograph, against the pixels
behind it, in light, dark, high-contrast light and high-contrast dark, at 390 and 1440 px, in English and Malay. Large
text was held to 4.5:1 as well, though 3:1 would satisfy WCAG 1.4.3.

| Round | What was measured | Runs | Under the minimum | Lowest |
|---|---|---|---|---|
| Seven (probe build with test photographs) | Home and KLIA heroes | | 2 hero texts | Home `h1` gold line 1.3:1; KLIA's "Find a flight at KLIA" 2.6:1 (minimum 3:1) |
| Seven, addendum (photographs added) | Home, KLIA, Penang, Subang, directory, credits | 2,388 | 0 | 4.93:1 |
| Seven, addendum two (colour grade, local scrims) | The brief's pages | 2,292 | 0 | 5.36:1 |
| Eight (stage two) | 48 pages | 4,468 | 0 | 4.85:1 |
| Eight, addendum | 48 pages | 4,476 | 0 | 4.85:1 |
| **Nine (final)** | **48 pages, 384 loads** | **4,480** | **0** | **4.85:1** |

On the final build the lowest is the guides hub's "Start here" pill in high-contrast light (4.85:1). In light and
dark the lowest is the home headline's gold second line at 1440 px, 5.23 to 5.31:1 (61 px text). The KLIA, Penang
and Subang overviews are at 6.15:1 or more, the service pages' credit pills at 8.02:1 or more, and the facilities
band's credit pill at 8.03:1 (390 px) and 8.99:1 (1440 px). The fourth review's inclusion lens measured white hero
text at 8.39:1 or better [fourth review].

How it was made safe: the first photographs sat under three stacked veils and looked murky (critique 6.4), so the
polish passes (redesign 1b and 1c) moved to local scrims under the words and one colour grade for the whole
library, and verification re-checked every page. [judgement] The check covers two widths in Chromium; other widths, where a photograph is
cropped differently, and real-device rendering were not measured. The script is not in `scripts/qa/`, so a new or
replaced photograph (MAHB's own, for example) needs it run again by hand. It should be committed.

---

## 5. Performance

Sources: [`performance.md`](performance.md) (baseline, raw data in [`lighthouse/`](lighthouse/)); verification
rounds one to nine (raw data in [`lighthouse-after/`](lighthouse-after/), [`lighthouse-round2/`](lighthouse-round2/)
to [`lighthouse-round5/`](lighthouse-round5/), [`lighthouse-redesign1/`](lighthouse-redesign1/),
[`lighthouse-redesign1b/`](lighthouse-redesign1b/), [`lighthouse-redesign1c/`](lighthouse-redesign1c/),
[`lighthouse-redesign2/`](lighthouse-redesign2/), [`lighthouse-redesign3/`](lighthouse-redesign3/) and, for the final
build, [`lighthouse-final/`](lighthouse-final/)); the fix logs, in particular
[`fixes/redesign3-perf.md`](fixes/redesign3-perf.md) (photo-led LCP) and
[`fixes/round6-access.md`](fixes/round6-access.md) (the inline-CSS trial).

### 5.1 Method and caveats

- **Settings.** Lighthouse 13.6 mobile (Moto G Power emulation, simulated slow 4G: 150 ms RTT, 1.6 Mbps, 4x CPU),
  3 runs per page, median reported. Since the photographs, the image optimiser is warmed before each batch, so the
  first AVIF encode is not what is measured. The photo-led pages were also measured with **applied** throttling at
  the same settings (`--profile=slow4g-applied,150,1638,750,4`) in round eight. Interaction latency was measured with
  the Event Timing API in Playwright (Pixel 7, 4x CPU throttling).
- **Server.** `next start` on localhost: no TLS, no CDN, gzip only. Since the redesign the site has images: 30
  photographs served from the same origin through Next.js's image optimiser as AVIF. It has no analytics or third
  parties; a production site that adds any will be slower.
- **Spread.** TBT varies between sessions and machines. Round nine's CPU benchmark index ran from 1,375 to 2,374
  (median 1,870; round eight 1,983), and the load average reached 10 on 4 vCPUs during test runs (Lighthouse ran with
  nothing else running). Single runs should not be quoted, and differences of a few points between rounds are within
  the spread. The large changes are not: LCP on the photo-led pages from about 1.1 s to about 3 s, and interaction runs
  over 200 ms from 2 of 30 to 31 of 45.
- **The page set changed in round eight.** The ten pages are now the home, the KLIA overview, the map, transport,
  parking, the guides hub, the concierge, help, the board and a flight page; round five's `/ms` and My journey are no
  longer in the set, and help is new.
- **Not re-measured since round five:** the congested Wi-Fi and Malaysian median profiles, input before hydration,
  HTML size, the service worker's first visit, the CI Lighthouse step and guidance-page transfer. Shop and dine,
  transit, corporate and the airport directory have not been re-measured by Lighthouse since the baseline (the
  directory was measured in round seven's addenda).

### 5.2 Lighthouse mobile by round (median of 3 runs)

**Rounds one to five, before the redesign.**

| Page | Performance: before → R1 → R2 → R3 → R4 → R5 (set 1 / set 2) | LCP (s) | TBT (ms) |
|---|---|---|---|
| `/en` | 56 → 90 → 97 → 95 → 94 → **95 / 95** | 4.8 → 1.2 → 1.08 → 1.11 → 1.11 → **1.09** | 1,391 → 421 → 204 → 257 → 295 → **257 / 272** |
| `/ms` | 65 → 91 → 96 → 95 → 95 → **94 / 91** | 1.3 → 1.2 → 1.09 → 1.10 → 1.08 → **1.12** | 1,978 → 385 → 227 → 245 → 268 → **293 / 377** |
| `/en/kul` | 78 → 80 → 96 → 92 → 94 → **94 / 93** | 1.1 → 4.4 → 1.07 → 1.08 → 1.09 → **1.11** | 992 → 272 → 233 → 353 → 281 → **301 / 323** |
| `/en/kul/flights` (board) | 81 → 91 → 95 → 93 → 95 → **96 / 96** | 1.1 → 1.1 → 0.92 → 0.92 → 0.91 → **0.92** | 790 → 360 → 257 → 304 → 263 → **212 / 242** |
| `/en/kul/map` | 68 → 74 → 97 → 97 → 97 → **96 / 94** | 4.4 → 4.6 → 1.07 → 1.07 → 1.08 → **1.07** | 679 → 393 → 201 → 207 → 205 → **257 / 288** |
| `/en/kul/transport` | 89 → 93 → 81 → 93 → 96 → **95 / 97** | 1.3 → 1.2 → 4.27 → 1.10 → 1.07 → **1.07** | 429 → 324 → 291 → 301 → 219 → **268 / 183** |
| `/en/kul/parking` | 83 → n/m → 79\* → 95 → 97 → **96 / 95** | 1.2 → n/m → 4.13\* → 1.11 → 1.12 → **1.11** | 677 → n/m → 355\* → 255 → 188 → **221 / 273** |
| `/en/guides` | 91 → 94 → 97 → 99 → 98 → **98** | 1.1 → 1.1 → 1.07 → 1.06 → 1.07 → **0.91** | 391 → 293 → 192 → 103 → 175 → **162** |
| `/en/concierge` | 91 → 93 → 95 → 97 → 93 → **97 / 98** | 1.1 → 1.1 → 0.92 → 0.92 → 0.92 → **0.92** | 612 → 311 → 268 → 186 → 311 → **209 / 169** |
| `/en/journey` | 64 → 96 → 98 → 98 → 98 → **99** | 4.5 → 1.1 → 0.92 → 0.92 → 0.92 → **0.91** | 845 → 233 → 171 → 179 → 179 → **126** |
| **Pages meeting the target** | 95+: 0/15 → 1/9 → 8/9 → 7/10 → 7/10 → **8/10 / 7/10** | 2.5 s: 9/15 → 7/9 → 8/9 → 10/10 → 10/10 → **10/10** | 200 ms: 0/15 → 0/9 → 2/9 → 3/10 → 3/10 → **2/10 / 4/10** |

n/m: not measured. \*Parking was not in round two's set; these are the round-two build as measured at the start of
round three. R4 is the build as delivered by round four; the final build differs only in two concierge sentences
and ten Malay strings. R5 gives set 1 / set 2 (set 1 the build as delivered in round five, set 2 its final build); the guides hub and My journey were measured in set 1
only, and verification reports one LCP per page. CLS: 14 of 15 pages at 0.1 or less before (`/ms` 0.161), then 9 of 9,
9 of 9, 10 of 10, 10 of 10 and 10 of 10 (largest median 0.003). Accessibility was 100 on every page in every round.
SEO is 66 by design: the prototype sends `noindex`.

Round four's second set suggested that the concierge's TBT rise of roughly 80 to 100 ms was real
([`verification.md`](verification.md), F2.4). Pooled over the six runs of round five's two sets, TBT medians are
`/en` 260 ms (round four's pooled six 264), `/ms` 300, `/en/kul` 308 (295), the concierge **183** (287), the board
227, the map 259, transport 250 and parking 241 ms. Across sessions only the concierge (about −100 ms) and My journey
(−53 ms, three runs) move beyond the container's 60 to 100 ms spread. The speed log's interleaved comparison, the
better test of direction, found −58 to −68 ms on `/en`, `/ms` and `/en/kul`; verification could not repeat it,
because the baseline build no longer exists (G2.4).

Pages measured with this harness for the first time in round five (median of 3; set 1, then set 2):

| Page | Round four | R5 performance | LCP | TBT (ms) | CLS |
|---|---|---|---|---|---|
| Flight page (`/en/kul/flights/ak6336-20261122-d`) | 68 to 75, LCP 4.2 to 4.9 s (CI budget step) | **94 / 96** | **1.22 s** | 301 / 218 | 0.003 |
| Empty night board, English (browser clock 23:30) | 76 to 78, LCP 4.7 s (CI budget step, 23:17) | **96 / 95** | **0.92 s** | 235 / 272 | 0.012 / 0.003 |
| Empty night board, Malay | not measured | **96 / 96** | 0.91 s | 246 / 225 | 0.005 |

What moved the numbers, by round:

- **Round one.** Demonstration boards are generated on the server and cached, so typing no longer rebuilds them.
  The root loading fallback was removed. The
  display font is preloaded and the italic dropped. Prefetching was cut from 8 to 24 requests to 2 to 5 per load.
- **Round two.** URL state now hydrates (no page-level Suspense on the overview, board and map). zod left every
  client chunk. Dialogs load on first open.
- **Round three.** The `h1` is no longer revealed late by React's `$RC` script on any of the 276 sitemap pages (it
  was on 116). The demonstration flight generator is out of every route's first load.
- **Round four** was not a performance round. Transport (93 → 96) and parking (95 → 97) improved, transport with
  fewer source toggles and 2 fewer requests. The concierge fell (97 → 93, TBT 186 → 311 ms): its first-load
  JavaScript grew 1.0 KB, and its longest tasks are React DOM's chunk (201 ms) and the HTML document (139 ms).
- **Round five.** The icons became one sprite (lucide-react in 0 client chunks), the header tooltip dropped Radix,
  the platform runtime loads as its own script, and the concierge's copy left the root dictionary (HTML 6.5 to 11.1 KB
  smaller per page, the concierge page itself 1.6 KB). The shared shell's first-load JavaScript fell from 70.1 to
  33.0 KB. The concierge's round-four fall is recovered (93 → 97 and 98; 705 → 558 KB). The flight page puts its
  `h1` in the server HTML before the first hidden segment (LCP 4.2 to 4.9 → 1.22 s), and the night board sends a
  "Loading the board" block that its empty state fills (LCP 4.7 → 0.92 s).

Two things moved the wrong way in round one: `/en/kul` LCP went from 1.1 to 4.4 s (the map stayed at 4.4 to 4.6 s),
and first-load JavaScript grew. Both were recovered in round two. In round two transport went to LCP 4.27 s, which
round three recovered. In round four the concierge moved the wrong way (above); round five recovered it. In round
five the map, transport and parking read 30 to 50 ms of TBT above round four's three runs, and `/ms` scored 94 and 91
(one run 86, TBT 541 ms); verification places all of these within the container's spread, not attributed to a
change. The platform runtime's new lazy script regressed every page on a failed fetch; verification fixed it
(section 10.9).

**Rounds seven to nine: the visual redesign.** Round nine's set (`docs/qa/lighthouse-final/`, median of 3, every page
3 valid runs) against round five and round eight's addendum (VA2.5). R5 counts in the last row are for round five's
own set of ten pages.

| Page | Performance: R5 (set 1 / set 2) → R8 → **R9** | LCP (s): R5 → R8 → **R9** | LCP element now | TBT (ms): R8 → **R9** | CLS R9 |
|---|---|---|---|---|---|
| `/en` | 95 / 95 → 87 → **86** | 1.09 → 3.48 → **3.04** | hero photograph | 220 → **348** | 0 |
| `/en/kul` | 94 / 93 → 87 → **87** | 1.11 → 3.03 → **3.35** | hero photograph | 311 → **265** | 0.004 |
| `/en/kul/map` | 96 / 94 → 94 → **95** | 1.07 → 1.36 → **1.37** | the `h1` | 273 → **247** | 0.004 |
| `/en/kul/transport` | 95 / 97 → 90 → **90** | 1.07 → 3.33 → **3.04** | place band (KLIA Ekspres) | 201 → **226** | 0 |
| `/en/kul/parking` | 96 / 95 → 89 → **88** | 1.11 → 3.33 → **3.33** | place band | 248 → **198** | 0.004 |
| `/en/guides` | 98 → 95 → **93** | 0.91 → 2.81 → **2.89** | hero photograph | 110 → **167** | 0 |
| `/en/concierge` | 97 / 98 → 98 → **96** | 0.92 → 1.37 → **1.37** | the privacy line (text) | 156 → **206** | 0 |
| `/en/help` | n/m → 98 → **96** | n/m → 1.37 → **1.37** | the lead paragraph | 143 → **230** | 0 |
| `/en/kul/flights` (board) | 96 / 96 → 95 → **95** | 0.92 → 1.21 → **1.22** | the first paint (text) | 255 → **266** | 0.005 |
| Flight page (AK 6336) | 94 / 96 → 90 → **87** | 1.22 → 1.51 → **1.51** | the `h1` | 385 → **500** | 0.001 |
| **Pages meeting the target** | 95+: 8/10, 7/10 → 4/10 → **4/10** | 2.5 s: 10/10 → 5/10 → **5/10** | | 200 ms: 3/10 → **2/10** | **10/10** |

A second set in the same session gave performance 95 or more on 3 of 10, TBT 200 ms or less on 3 of 10 (the home 115
ms), the photo-led pages 2.80 to 3.18 s and the flight page 466 ms. Accessibility was 100 and best practices 96 in
every run; SEO is 66 to 69 by design (`noindex`). Page weight in Lighthouse's count is 511 KiB (help) to 668 KiB (the
flight page).

How LCP moved through the redesign [measured]:

- **Round seven (stage one, no photographs yet):** LCP 2.5 s or less on 8 of 8, but 0.25 to 0.31 s later on every
  page than round five, because the render-blocking CSS grew from 22.6 KB in one file to 31.0 KB plus a 2.3 KB
  font-face file. A probe build with test photographs put the hero LCP at 3.9 to 4.4 s.
- **Addendum (photographs added):** 4 of 8; the four photographic heroes 3.52 to 3.93 s.
- **Addendum two (redesign 1c: hero priority, colour grade, photo-led directory):** the heroes 3.04 to 3.33 s, but the
  directory, now led by photographs, went from 1.37 to 3.74 s; 3 of 8.
- **Round eight (stage two):** 5 of 10; transport, parking and the guides hub joined the photo-led pages (3.05 to
  3.25 s), and first-load JavaScript at 170 KB or less fell to 4 of 40 routes.
- **Round eight's addendum (the closing polish):** first-load JavaScript back to 17 of 40 routes; the LCP photograph
  given one high-priority preload and smaller phone renditions; LCP unchanged within the run spread (2.81 to 3.48 s).
- **Round nine:** 5 of 10, as in round eight.

### 5.3 Photo-led LCP: why the simulation misses 2.5 s, and what would close it

**Measured.** Five pages lead with a photograph: the home, the KLIA overview and the guides hub (a hero photograph),
and transport and parking (a place band). In Lighthouse's simulation they paint at 2.89 to 3.35 s (second set 2.80 to
3.18 s); the five text-led pages at 1.22 to 1.51 s. Observed in the browser, unthrottled, the photograph paints with
the first paint (239 to 366 ms in round nine). **With applied slow-4G throttling and 4x CPU**, where the photograph
really competes with the scripts for a slow link, the five painted at **1.95 to 2.07 s** in round eight's addendum
(home 1.96, KLIA 1.98, transport 2.05, parking 2.07, guides hub 1.95) and at 1.89 to 2.11 s in the performance log;
this was not repeated in round nine.

**Why** [measured attribution, from the performance log's trace, [`fixes/redesign3-perf.md`](fixes/redesign3-perf.md),
section 2]:

1. When the largest paint is text and paints with the first paint, Lighthouse 13's simulation (Lantern) reuses its
   first-paint estimate, which counts only the render-blocking requests (HTML, CSS, fonts): about 1.37 s. That is why
   the map, concierge, help and board pages score 1.2 to 1.5 s.
2. When it is an image, the simulation counts every request that finished before the observed paint in the
   unthrottled trace. On localhost all 14 first-load scripts have arrived and run before the first paint, so the
   photograph's paint is charged for the whole first load: on a transport run, 439 KB on the wire (HTML 64, CSS 38,
   fonts 55, images 38, icon sprite 9, manifest 2 and **222 KB of script**). At the simulated 1.6 Mbps that is the 1.7 s
   between first paint and LCP. The photograph itself is 16 to 21 KB of it.
3. So making the photograph smaller does not help. The closing polish cut the phone renditions by 22 to 27% (quality
   50 and 55) and gave the LCP image the only high-priority preload; the result stayed inside the 0.3 s run spread.

**What would close it** [judgement, on the log's options; verification N6 item 1; fourth review, section 9.1 item 1]:

- **Text as the largest paint** on a phone (a band smaller than the title block, about 40 px, or no hero photograph)
  would give about 1.4 s, but undoes the direction the client chose. I do not recommend it.
- **About 100 KB less before the first paint** on these pages: split the stylesheet per route (38 KB), move the
  shell's airport data to the server, drop tailwind-merge from client code (8.4 KB), a narrower Hanken Grotesk weight
  range (36 KB), fewer Client Components on the first screens. The framework and shared chunks are 120 KB of script,
  so this is a framework-level project, not a polish item.
- **Agree the measure with the owner.** The brief's target is a field value at the 75th percentile; neither the
  simulation nor applied throttling confirms it. The owner can record that photo-led pages are judged on applied
  throttling and, once there is traffic, on field data.

This is an owner decision first, then team work. My recommendation is the second option, with the third recorded as
an interim budget until field data exist.

### 5.4 Budgets

From the product strategy, section 7, and [`lighthouserc.json`](../../lighthouserc.json). R6 to R8 are left out where
they did not measure the budget; R9 is the final build.

| Budget | Target | Before | R1 | R2 | R3 | R4 | R5 | R9 (now) | Status |
|---|---|---|---|---|---|---|---|---|---|
| Home first-load JavaScript (gzip, build manifests) | 250 KB | 263.0 | 274.8 | 232.6 | 228.7 | 229.5 | 195.7 | **196.8** | Met |
| Routes over 250 KB of first-load JavaScript | none | every route (250 to 275) | most (largest: flight page 294.7) | 2 (252.0, 256.7) | 0 (largest 246.7) | 0 (largest: flight page 249.1) | 0 (largest: My journey 212.2) | **0** (largest: My journey 224.0; flight page 203.0) | Met |
| Content and guidance pages, first-load JavaScript | 170 KB | 250 to 275 (all routes) | 257 to 282 | 209 to 236 | 198.6 to 227.4 | 198.8 to 227.9 | 18 of 39 routes at 170 or less | **17 of 40 at 170 or less** (corporate 167.9 to 168.3, guides hub 169.4, help 169.8, credits 169.9); 23 over (guide pages 171.2, notices 172.5, airport service pages 180.7 to 199.2). Round eight had 4 of 40 | Not met (23 of 40 over) |
| First-load CSS (gzip) | no budget | | | | | | 22.6 (one file) | **34.3** | Recorded: it is render-blocking, so it bears on first paint |
| Home fonts | 150 KB | 206 | 122 | 122 | 122 | n/m | n/m | n/m | Met (R3) |
| Home transfer | 1,000 KB | 701 to 703 | 607 to 609 | 576 to 578 | 607 to 609 | 628 to 630 | 624 to 625 | **612 KiB** (Lighthouse) | Met |
| Guidance-page transfer | 500 KB | 582 to 720 | 571 to 622 | 548 to 597 | 543 to 607 | 548 to 609 | 539 to 605 | n/m on guide pages (the guides hub 560 KiB) | Not met (R5); not re-checked |
| Requests per page | 40 | 11 of 15 over | 8 of 9 within | 5 of 9 within | 2 of 10 within | 3 of 10 within | 5 of 10 within | **2 of 10 within** (help 38, concierge 39; home 54, flight page 51, KLIA 50) | Not met |
| HTML per content page (gzip) | 40 KB | home 79 | 50 to 75 | 44 to 62; flight page 93.7 | 41 to 62; flight page 93.8 | 38.5 to 63.7; flight page 96.7 | 32.0 to 57.0; flight page 85.6 (8 of 22 at 40 or less) | n/m | Not met (R5) |
| Service worker, first visit | 60 requests, 600 KB, `/en` fetched once, cache 1 MB | 138, 1.07 MB, 3 times, 2.5 MB | 61, 710 KB, twice, 1.8 MB | 60, 652 KB, twice, 1.58 MB | 62, 685 KB, twice, 1.57 MB | 62, 691 KB, twice, 1.59 MB | 61, 643 KB, twice, 1.38 MB | n/m | Not met (R5) |

The photographs added requests (round eight: +8 on transport, +5 on parking, +11 on the guides hub, the photographs
and their preloads) but not script: first-load JavaScript is level with round five. The R5 and R9 transfer figures are given as
recorded; R9's are in Lighthouse's KiB.

The CI Lighthouse step (7 URLs, 3 runs each) was run locally in rounds four and five. In round four its
configuration was wrong, and after the fix it failed 14 assertions. In round five it failed **10 assertions**:
script bytes on `/en` and `/ms`, TBT on `/en` and `/ms`, the baggage guide's total bytes, parking's performance, TBT
and bytes, and the flight page's performance and TBT ([`lighthouse-round5/ci-budgets/`](lighthouse-round5/ci-budgets/)).
It has not been run since. On round nine's figures it would also fail on LCP for the photo-led pages and on TBT on
more pages [judgement].

### 5.5 Network profiles (3 runs each, median)

| Profile | Page | Before: performance, LCP, TBT | R3 | R5 | After the redesign |
|---|---|---|---|---|---|
| Malaysian median mobile (154 / 35 Mbps, 40 ms RTT, 4x CPU, applied) | `/en` | 74, 1.2 s, 1,539 ms | n/m | n/m | n/m |
| | board | 77, 1.2 s, 1,091 ms | n/m | n/m | n/m |
| Congested airport Wi-Fi (1.5 / 0.5 Mbps, 250 ms RTT, 4x CPU, applied) | `/en` | 63, 2.9 s, 1,956 ms | 79, **2.57 s**, 558 ms | 85, **2.57 s**, 357 ms | n/m. Round six, before the redesign: 2.61 s; 1.62 s with inline CSS (not kept) |
| | board | 69, 2.8 s, 1,264 ms | 79, **2.68 s**, 469 ms | 86, **2.65 s** | n/m. Round six: 2.67 s; 1.54 s with inline CSS (not kept) |
| Lighthouse slow 4G, **applied** (150 ms RTT, 1.6 Mbps, 4x CPU) | five photo-led pages | n/m | n/m | n/m | LCP **1.95 to 2.07 s** (round eight's addendum) |

The Malaysian median profile is drawn from Ookla medians; the baseline showed that the network is not the bottleneck
there. The Wi-Fi profile is the evaluator's own model of a crowded gate area and leaves out packet loss and captive
portals, so real congested Wi-Fi is likely worse. On it the first paint is itself the LCP, behind the render-blocking
CSS and two preloaded fonts. Round six tried Next.js's experimental inline CSS: on the Wi-Fi profile LCP fell to 1.62
s (`/en`) and 1.54 s (board), but on the default mobile profile it rose by 213 and 310 ms on every run, because
Next.js sends the styles twice (in the head and in the page payload); by the rule that a change must not harm the
normal profile, it was not kept. The redesign then grew the stylesheet from 22.6 to 34.3 KB gzip, so Wi-Fi LCP is
unlikely to be better than round five's 2.57 to 2.65 s [judgement]. It should be re-measured.

### 5.6 Interaction latency (worst interaction per run, Pixel 7, 4x CPU)

| Interaction | Before | R1 | R2 | R3 | R4 | R5 (2 sets of 3) | **R9** (3 sets of 3) |
|---|---|---|---|---|---|---|---|
| Board: typing a flight number | 784 ms (worst on page) | 56 to 64 | 40 to 80 | 48 to 88 | 48 to 104 | 32 to 88 | **64 to 256** (4 of 9 over 200) |
| Board: Departures and Arrivals | (as above) | 320 to 440 | 88 to 144 | 112 to 160 | 72 to 96 | 80 to 128 | **88 to 144** |
| Home: journey mode | 408 ms (worst on page) | 120 to 136 | 104 to 152 | 104 to 120 | 104 to 144 | 104 to 232 | **224 to 368** (9 of 9 over) |
| Home: airport switcher | (as above) | 280 to 328 | 136 to 160 | 120 to 168 | 136 to 160 | 136 to 184 | **288 to 480** (9 of 9 over) |
| `/en/kul`: airport switcher | 248 ms (worst on page) | 288 to 320 | 128 to 192 | 104 to 224 | 128 to 176 | 136 to 224 | **288 to 432** (9 of 9 over) |
| Input before hydration (scripts delayed 2.5 s) | interactions during hydration up to 1,472 ms | typing lost in 5 of 6 loads | 0 of 6 lost | 0 of 6 lost | 0 of 10 lost in each of four cases | 0 of 10 lost in each of four cases | n/m |

In round nine **31 of 45** worst-interaction runs exceeded 200 ms (round five 2 of 30; rounds seven and eight did not
measure it). The three sets ran at 01:07 to 01:12, the third with a load average under 1; every switcher and
journey-mode run was over in all three. Attribution [measured, a probe with every Event Timing entry, session
scratch]: the switcher's click handler runs 136 to 173 ms, and the rest of its 280 to 368 ms is rendering what opens;
with every `backdrop-filter` turned off it is the same (280 to 352 ms), so the frosted glass is not the cause. The
journey-mode switch's handler runs 35 to 60 ms of its 184 to 392 ms.

### 5.7 Remaining causes [measured attribution; remedies are judgement]

- **Photo-led LCP.** Section 5.3. Owner, then Team.
- **Interaction latency.** About half of the switcher's time is its own click handler and half the render of what
  opens; the journey-mode switch is mostly render. Profile both, and the flight page's long task, in one quiet session
  and bring them to 200 ms or less at 4x CPU, for example by doing less work in the handlers and deferring the
  non-urgent part of each update (verification N6 item 2). Team.
- **TBT.** Medians 167 to 348 ms on nine pages and 466 to 500 ms on the flight page, whose longest task (322 ms; 232
  in round eight) is in a chunk every route loads; its script bytes rose 3.5 KiB, so the rise is not traced to a
  change. The framework is 128.7 KB of every route's first load. Round five's candidates still apply: fewer Client
  Components on the first screens, `flightPages` scoped out of the root dictionary, the fonts, tailwind-merge out of
  the shell. Team, or revised budgets agreed with the owner.
- **Congested Wi-Fi LCP.** Render-blocking CSS, now 34.3 KB, and two preloaded fonts before the first paint. Options
  not yet tried: a smaller critical stylesheet for the first paint, or early hints (`103`) at the CDN. Team; the
  second needs the hosting (MAHB).
- **Bytes and requests.** The photographs and their preloads add requests; round five's points on prefetched routes,
  idle overlays and the service worker were not re-checked. Team.
- **Reliability of lazy parts. Fixed in round six (P8).** Every lazy part that renders on load now uses the retrying
  import, error boundaries are scoped to the card, and "Try again" imports again rather than re-rendering a cached
  failure; `access-round6` tests the saved-flight state with every lazy script failing, and all three lenses of the
  fourth review confirmed it.
- **For comparison** [measured, in different conditions]. The benchmark sites were measured over the internet with
  third parties blocked; the prototype on localhost. Before the fixes the prototype's home was already 47 times
  lighter than MAHB's (0.70 MB against 32.7 MB) and scored 56 against MAHB's 9. With its photographs it is 612 KiB in
  Lighthouse's count. Its main-thread work was then the weak point, and still is.

---

## 6. Usability

Sources: [`usability.md`](usability.md) (18 November); [`panel/re-review.md`](panel/re-review.md) (21 November);
[`panel/review-3.md`](panel/review-3.md) (22 November); [`panel/review-4.md`](panel/review-4.md) (5 December);
[`verification.md`](verification.md), rounds four to nine; [`usability-study-plan.md`](usability-study-plan.md).

### 6.1 Method and its limits

- **What was done.** One UX research lead ran a heuristic review and scripted walkthroughs of each of the nine
  personas' two top tasks, on a phone and a desktop viewport: 18 tasks, 36 runs, in Chromium. This counts steps and
  finds problems.
- **What it cannot show.** It cannot show how often real passengers succeed, how long they take or how they feel.
- **Limits:**
  - The evaluator had read the code.
  - Pages responded almost instantly on localhost.
  - No assistive technology was used.
  - The feed-failure state could not be triggered at the time.
  - Malay was checked by string matching and one task run in Malay.
- The counts are a floor on friction, not a prediction of success rates.

### 6.2 Results

**Before** [measured, simulated]: 28 of 36 runs succeeded (78%), 4 were partial and 4 failed. 26 of 36 succeeded
without a wrong turn (72%). The strategy's interaction target was met on 9 of 18 tasks on a phone and 10 of 18 on
desktop. The prototype beat MAHB today outright on flight lookup (one interaction, any airport, any terminal),
assistance, the Calm Room, liquids and baby food, and the saved flight.

The walkthrough set was **not re-run as a whole after the fixes or the redesign**, so there is no "after" rate. The
redesign replaced every screen the walkthrough saw; the tasks themselves are unchanged. What has changed on the tasks
that fell short:

| Task (before) | Result before | Fix and status now | What still limits it |
|---|---|---|---|
| P2-T2: what to submit before landing | Success after a wrong turn: "arrival card" in the home search gave "0 flights found" | A-03 verified: the home search falls through to site results | None found |
| P3-T1: nearest nursing room, KLIA T1 | Partial | C-07 verified: an honest placeholder, reached in two interactions | No location published (MAHB) |
| P4-T2: is the Aerotrain running now? | Partial: planned closure only | B-01 verified: status lines on the overview, home and flight page. Round four: "Status not available" where no notice exists, and the notices' own date. Round six: no "Estimated" chip on any notice; the notices page lists ended notices last | No live operations feed; KLIA's status rests on notices published up to 7 October 2026 (MAHB, OOS-02) |
| P8-T2: Subang parking daily cap | Failed: the tile silently opened the overview | A-07 verified: the tile says "not published" and leads to an honest state | No Subang parking data (MAHB, OOS-06) |
| P9-T2: Terminal 1 car park, 2 to 3 hours | Failed: rates not verified | C-01 verified: price-first layout. Round four: one sentence per car park on the page, in the concierge and in the help FAQ. Round six: the concierge's long-stay answer carries its qualifier, and a 3-day question gets "For 3 days, at most RM 96 … Rates not verified" [fourth review] | No KLIA rate is verified (MAHB, OOS-03). Penang's "Book parking online" opens a general page [chair] (Team) |
| Answers below the first phone screen (P5-T1, P7-T1 and others) | Arrive-by time 8 scrolls down at 125% text; transfer verdict at 4,279 px | Round five: the transport fare and transit verdict on the first phone screen. Round six and the redesign: KLIA's flight search at 571 px on a phone (third review 2,236); 5 to 6 board rows above a 900 px desktop fold (about two); the map's drawing at 418 px [fourth review] | Phone pages of 10,000 to 11,300 px; the hub's needs control at 4,820 px at 125% text; no board row on the first phone screen at 125% text; "Services now" at 1,043 px on the desktop KLIA overview [chair] (Team) |

[judgement] Two of the four non-successes would still fail with real users today, because the facts are missing.
They are now failures the product admits honestly rather than dead ends. The brief's 95% and 90% targets cannot be
claimed from any evidence that exists.

**After the redesign** [fourth review, expert judgement, not a study; [`panel/review-4.md`](panel/review-4.md), Q4].
The day-of-travel tasks (flight status, the KLIA Ekspres fare, when to arrive, where to check in, the Terminal 1 to
Terminal 2 verdict) can be completed with little friction. Saving and returning to a flight works again: the
resilience defect the third review found is fixed (P8). Following a flight is still partial (alerts only while a page
is open), every purchase still ends in a hand-off, and the tasks an assisted traveller depends on still fail for lack
of data. A new question, "a lift near gate C", fails: the concierge answers with the Aerotrain in both languages, and
the map's lifts are invented and unmarked in its lists [chair].

### 6.3 The study MAHB must run

The study design is in [`usability.md`](usability.md), section 7. A plan MAHB can run, with participant quotas, tasks
and success criteria, consent under the PDPA, a schedule and the route from findings to the backlog, is
[`usability-study-plan.md`](usability-study-plan.md) (re-review 6.1.13; OOS-15: the team runs it; MAHB funds,
recruits and signs it off). Its tasks are written as scenarios, not interface words, so they still apply to the
redesigned screens. In outline:

- **Pilot** (week 1): 5 sessions.
- **Formative round** (weeks 2 to 3): moderated think-aloud with 44 participants (32 across the persona groups and
  12 NVDA, VoiceOver, TalkBack and magnifier users), in Malay and English. **This can start on the round-nine build**
  (`z7n3XEhNmKBMP1J5FiHO5`); the fourth review agrees, and advises fixing P11 (honest labels) first so that sessions
  do not run into known label defects, and recruiting and supporting participants with access needs.
- **Summative benchmark** (weeks 5 to 6): timed, on the launch candidate, with the **official flight feed on
  staging**, about 64 phone participants per core task. A matched baseline group runs the same tasks on the current
  MAHB site.
- **Measures:**
  - task success and unaided success, with adjusted-Wald intervals;
  - time on task;
  - the Single Ease Question and SUS;
  - comprehension of "Official", "Estimated", "Not published" and "Demonstration data", and of round four's
    wording ("Status not available", "Past:", "Rates not verified");
  - trust ratings.
- **Decision rules:**
  - The 90% unaided target passes for a task only with at least 62 successes in 64.
  - The pooled 95% target needs at least 497 of 512 attempts.
  - Any core task below target goes back for a fix and a retest; it is not averaged away.
- **Duration:** about 8 weeks, after about 2 weeks of approvals and set-up.

---

## 7. Content integrity and provenance

Sources: [`content-integrity.md`](content-integrity.md) (18 November); verification; the inclusion and business
re-reviews; the third review ([`panel/review-3.md`](panel/review-3.md), sections 1.4 and 7); the fourth review
([`panel/review-4.md`](panel/review-4.md), sections 1.4, 4 and 7); [`../design/photography.md`](../design/photography.md).

The product's promise is threefold: no invented facts, demonstration data always labelled, and the kind of guidance
always labelled. The labels used are Official, Estimated, Suggestion, Not published and Demonstration data.

**Before** [measured]. The audit made 496 renders (248 pages at two widths). It extracted 6,835 values (544 unique)
across money, phone numbers, times, dates, counts, places, routes and airlines, and traced each one to
`src/content`. It found **no fabricated values**, and its 13 findings were all labelling or wording (4 high):

- Most flight rows on long boards and phone layouts, and the gate, belt and counter values on the flight page, were
  on screen with no demo label in view (3 high).
- 9 records carried "Official" while resting only on news reports or blogs, among them the KLIA Ekspres fare, the
  Aerotrain closure and the Mavcom refund rule (high).
- Malay pages showed English airport and place names and team-written English.
- Notices went stale on the wrong date.
- Dates were missing or in free text.

**After.** All 13 content-integrity findings map to backlog items, and all of those items are verified. Reading
level, raised by the accessibility audit, is shown in the same table because it is a content matter; it is not
verified:

| Area | Items | Status and evidence |
|---|---|---|
| Source policy | D-01 | Verified. A content test rejects "Official" without an authoritative source; social posts never back Official. Verification round one found the concierge tagging outlet facts "Official" from a magazine; it was fixed and is now tested |
| Demo labels in view | A-04, B-05 | Verified. A demo marker is in view on every phone preview row and every board row; flight values are labelled |
| Malay | D-03, D-09, A-24 | Verified on 138 Malay pages: none of the audited English strings, and airport names and `h1` in Malay. Verification round two found the overview board still naming the airport in English and fixed it. Native review is OOS-14 (MAHB) |
| Time-sensitive content | D-08, D-10, D-12, D-13 | Verified. Clock tests at the fare and notice boundaries; ISO dates; records older than 12 months flagged; the arrival rule read from sourced content |
| Reading level | D-14 | Not verified. Immigration and customs guide at grade 9.5 and reading ease 50.5 (targets 9 and 55), with 6 sentences over 25 words |

**Found by the panel, fixed in round four** [measured; [`verification.md`](verification.md), F4]. Neither was a
regression of a fixed item.

- The status lines said "Checked hh:mm" with the current clock time and "No disruption reported" when their only
  source was dated notices held in code. Now: 0 "Checked hh:mm" and 0 "No disruption" on the KLIA overview, flight
  page and transit page in English and Malay; lines without a notice say "Status not available", and the lead gives
  the notices' date ("From notices published up to 7 Oct 2026. No live operations feed is connected yet."). The
  concierge's status sentence was brought into line by verification itself.
- The concierge said the parking rates were "not yet verified" while the parking page showed the Long Term Car
  Park's daily maximum without that mark. Now the page, the concierge and the help FAQ give one sentence per car park
  ("Rates not verified: our sources give a daily maximum of RM 32; …"), and a content test ("one fact, one answer")
  fails when they disagree.

**Round five** [measured; [`verification.md`](verification.md), G4]. The search index no longer shows "[object
Object]" in the Malaysia Airlines and Cathay Pacific summaries (0 of 223 documents per language). The parking cards
name the simulated space "Simulated space" / "Ruang simulasi" in words, with one Demo marker and the banner for the
list. The concierge's flight answers now come from the server feed, labelled as demonstration data, and say "could
not be loaded" rather than "not found" when the feed fails. The re-checks of 6.1.1 (status lines) and 6.1.3 (one fact,
one answer) still pass.

**Found by the third review, fixed in round six** [fourth review, first-hand]:

- The 2027 KLIA Ekspres fare reads "Announced; applies from 1 January 2027" ("Diumumkan; berkuat kuasa mulai 1
  Januari 2027"), and no notice carries an "Estimated" chip.
- Search marks demonstration places "illustrative" (the map's own lists do not; below).
- The concierge's long-stay answer carries the "not verified" qualifier.
- A directory-only airport says "No notices in our sources for this airport." rather than a statement about
  operations.
- Malay: the flight page's `h1` reads "AK 6336 ke Pulau Pinang", as the board does. Residuals: "ke Penang" in the Malay
  journey steps, "penerbangan simpanan" and "kurang tiga minit" [fourth review]. Native review remains OOS-14 (MAHB).

**Found by the fourth review, not yet fixed** (team; the fourth review's pilot condition P11) [chair where marked]:

- The map's place list leaves its three lifts ("Lifts to Levels 3 and 1", "5 and 1", "3 and 5") unmarked, and its From and To lists name seven demonstration
  places (three lifts, two toilets, a prayer room, ATMs) with no "(illustrative position)"; step-free routes run
  through invented lifts [chair].
- The notices filter reads "In effect now 5 · Coming up 0 · Ended 1", counting the announced 2027 fare as in effect,
  although the row itself says "Announced" [chair].
- Answers are signed "Put together in your browser from verified content" while showing cards marked "Estimated"
  from third parties [chair].
- The concierge's queue answer labels its Demo line as flight data (business lens).
- On `/en/pen/parking`, "Book parking online" (twice) and "Book Premium Parking on the official site" open the
  airport's general page, not a booking page [chair].
- A 404 for a page an airport does not publish says the page "may have moved".
- The home's static HTML shows a notice that has ended until the browser reads the clock (verification N6 item 5).

None of these is a fabricated value; each is a label or wording that can mislead, and each is a small change.

**Photographs** [measured; [`verification.md`](verification.md), N2.4;
[`../design/photography.md`](../design/photography.md)]:

- 30 photographs from Wikimedia Commons, each looked at before it was chosen, with its licence and author read from
  its file page, and colour-graded as one set. Each carries a credit pill on the image and is listed on `/en/credits`
  and `/ms/credits` with author, licence, licence link, Commons source and "colour-graded"; the pages say the
  photographs are not MAHB's. 30 of 30 files are listed in both languages. Licences: CC BY-SA 4.0 (17), CC BY-SA 3.0
  (8), CC BY-SA 2.0 (1), CC BY 4.0 (2) and CC0 1.0 (2).
- Each service page opens on a photograph of its subject. But one KLIA Terminal 1 aerial heads four pages (the KLIA
  overview, parking, the corporate hub and the airports directory), the lounges page reuses the guides hub's
  photograph, directory-only Lawas shows a generic aircraft wing, and the home shows Mount Kinabalu, not an airport
  [chair].
- [judgement] The photographs are a prototype-only stand-in. For a live MAHB site, the CC BY-SA images need
  attribution and share their licence with edited (colour-graded) versions; an airport operator would normally use
  owned photography without credit pills. Which way to go is MAHB's brand and legal decision (OOS-08, OOS-14).

**What content cannot fix without MAHB** (OOS-03, OOS-05, OOS-06, OOS-08, OOS-14):

- Only KLIA, Penang and Kota Kinabalu (3 of 39 airports) go beyond an overview and a board; `/en/kch/parking` and
  `/en/lgk/transport` answer 404.
- No KLIA parking rate is verified; KLIA lists 8 outlets and 1 prayer room; toilets and autogate rules are not
  published; lounges are sourced from lounge programmes.
- The notices are a file in the code, published up to 7 October 2026.
- The arrival steps cite third-party guides for MAHB's own building.
- The Malay is a draft until a native editor signs it off.

**Prototype-only.** These are expected to go away with production data:

- the demonstration flights, gates, belts, check-in rows, queues and alerts, and the thin board late at night;
- the illustrative map positions and "Demo" lifts (their missing marker in the map's lists is a product defect,
  above);
- the "Not published" placeholders;
- the "Concept prototype, not official" banner;
- the Commons photographs, standing in for MAHB's own.

---

## 8. Security and privacy

Sources: [`security.md`](security.md) (18 November); verification, rounds one to nine;
[`../engineering/security.md`](../engineering/security.md); the fourth review (5 December).

**Before** [measured]. The review found 17 issues: 2 high, 6 medium and 9 low. Its verdict was "not ready for
production as it stands". The front end was already well hardened:

- a strict CSP with no third parties, and the full header set;
- no XSS in 48 probes;
- framing refused and no open redirect;
- nothing personal in the service-worker caches;
- no committed secrets.

The weaknesses were in the small server surface.

**After.** 14 of 17 are fixed and verified, on the production build [measured] except security-13, which is checked
in code only:

| Finding | Backlog | Evidence after |
|---|---|---|
| security-01 (high): body buffered before the 4 KB check (200 MB request: +565 MB memory) | E-04 | Declared 5,000 bytes → 413; a 50 MB chunked stream → 413, server memory unchanged |
| security-02 (high): rate limit keyed on a client-supplied `X-Forwarded-For` | E-05 | Behind a trusted address, rotating forged values → 200 x 10, then 429 |
| security-03: any site could make visitors post to the concierge | E-07 | `text/plain` and look-alike JSON → 415; cross-site and other origins → 403 |
| security-04: AI wording guard let addresses and injected tags through; no spend cap | E-10 | `max_tokens` 240, question redacted and escaped, spend caps and breaker; red-team unit tests. The AI path stays off without a key |
| security-05, -06: flight pages for any id; no rate limits outside the concierge | B-14, E-08 | Codeshares 308; malformed ids 404 in 1.3 KB; 429 from request 61 per client on `/api/flights` and flight pages |
| security-09, -11, -12, -15, -16, -17 | E-18, E-21, E-22, E-19, E-13, E-23 | Tampered links dropped; health check returns status and build only; 404s cached 60 s; API hygiene; documentation matches code; `server-only` guard |
| security-10: dev-dependency advisories | E-20 | `npm audit` 0 and 0 in round five. Round nine: `--omit=dev` 0; 1 critical in a development package (below) |
| security-13: `lang` cookie without `Secure` | A-31 | In code on https; not observable over local http |

**The redesign added no third party.** The 30 photographs are files in `public/images`, served from the same origin
through the image optimiser as AVIF (669 addresses, every one 200, in round nine), and the business lens of the fourth
review saw 0 third-party requests while clicking the commercial hand-offs. The end-to-end platform tests (headers, CSP,
API refusals, rate limits, canonical, sitemap, 404 caching) pass in round nine's suite.

**Still open:**

- **Inline script allowed.** The enforced CSP still allows `'unsafe-inline'` scripts, and `Permissions-Policy` sets
  `payment=()` by default, which the third review's chair confirmed on the round-five build, which is unchanged in the
  round-nine code, and which would block a partner checkout (E-09; Team, as a platform decision). A report-only policy with 4 script hashes and Trusted Types is in
  place. Next.js 16.4 cannot hash its per-page framework scripts, and nonces need per-request rendering. A future
  checkout would also need a per-route payment policy.
- **Automated security checks have not run in CI.** The `npm audit` gate passed when the CI jobs were run locally in
  rounds four and five, and they have not run since; CodeQL and gitleaks could not run in the container (a GitHub-hosted
  action; no Docker, and the history scan was outside those rounds' briefs). A pattern scan of the working tree for
  keys found nothing (E-06; Team).
- **A development-only advisory.** `npm audit` with development packages reports 1 critical, new in round nine:
  `cross-spawn` 7.0.6, pulled in only by `eslint` 9.39.5, about spawning batch files on Windows. It does not reach
  the deployed app (`npm audit --omit=dev` 0). Update `eslint` when a fixed release is out, or pin `cross-spawn` with
  an `overrides` entry (Team).
- **No disclosure route.** `security.txt` waits for a real contact (OOS-12; MAHB).

**Found and fixed during verification** (round two). Every page answered with a second `Link` header that repeated
the canonical set 6 to 8 more times and grew by one copy each time the page was regenerated. On flight pages it named
**other visitors' flight pages** as canonical, which disclosed which flights others had looked at. The fix is one
configuration setting. Afterwards there is exactly one canonical per response on all 276 sitemap URLs and on
repeated flight pages, and an end-to-end test guards it.

**Deployment dependencies** (MAHB, OOS-11):

- Rate limiting works per visitor only if the host declares the client-address header (`TRUSTED_CLIENT_IP_HEADER`
  or `TRUSTED_PROXY_HOPS`). Without it, the server warns at start-up and falls back to per-address buckets under a
  site-wide ceiling of about 600 requests.
- The edge and WAF rules are written as configuration in `docs/engineering/edge/` and are not deployed.

**Privacy.**

- Saved flights, places and preferences stay on the device and can be cleared.
- No concierge questions are logged.
- Measurement is aggregate, with a privacy section and an off switch; since round four the counts are kept in a
  durable aggregate store (E-17, partial).
- The security review advises launching the concierge in deterministic mode, with no model provider.

The review lists regulatory points to confirm with MAHB's counsel; they are not legal advice. Under the PDPA 2010
as amended in 2024, these include breach notification, a data protection officer and cross-border transfer rules if
a model provider is used. A privacy impact assessment is advised before the AI path is enabled. Under the Cyber
Security Act 2024, the live flight-data integration path could matter if MAHB systems are designated national
critical information infrastructure.

**Not tested:**

- TLS and HSTS in effect;
- a CDN or WAF in front of the site;
- the real model's resistance to prompt injection;
- a penetration test of a staging deployment;
- the private Vercel deployment (behind Vercel Authentication): its TLS, headers and client-address configuration
  were not checked by any QA round.

---

## 9. Review panel

Sources: [`panel/panel-summary.md`](panel/panel-summary.md) (round one, 18 November);
[`panel/re-review.md`](panel/re-review.md) and its three lens reports (second review, 21 November);
[`panel/review-3.md`](panel/review-3.md), [`review-3.json`](panel/review-3.json) and its three lens reports (third
review, 22 November, on the round-five build); [`panel/review-4.md`](panel/review-4.md),
[`review-4.json`](panel/review-4.json), [`review-4-business.md`](panel/review-4-business.md),
[`review-4-design.md`](panel/review-4-design.md) and [`review-4-inclusion.md`](panel/review-4-inclusion.md) (fourth
review, 5 December, on the round-nine build). Benchmarks come from `docs/research/benchmarks/matrix.json`; the
fourth review's chair recomputed every comparison figure and none needed correcting. The panel's rounds are not
related to the fix rounds of the same number.

The scores are calibrated expert judgement on a 1 to 5 rubric, not measurements. ui, ux, flight, mobile, nav and ai
are scored as if production data were connected; info and commerce on what exists. The perf score uses lab figures
from verification; no reviewer re-measured performance in the third or fourth review, so the fourth review's
unanimous perf 3.5 is one piece of evidence read three times. Every review ran in Chromium only. The matrix's stated
uncertainty is about 3 points.

| Dimension (weight) | Round one (average) | Second review (median) | Third review (median) | **Fourth review (median)** | MAHB today | Heathrow | Best benchmark | Strategy target |
|---|---|---|---|---|---|---|---|---|
| ui: UI and brand (10%) | 4.00 | 4.0 | 4.0 | **4.5** | 2.5 | 3.5 | 4.0 | 4.5 |
| ux: task efficiency (20%) | 3.83 | 4.0 | 4.0 | 4.0 | 2.0 | 4.0 | 4.0 | 4.5 |
| info: completeness and accuracy (15%) | 3.00 | 3.0 | 3.0 | 3.0 | 2.0 | 4.0 | 4.5 | 4.5 |
| flight: live flight and journey (15%) | 4.00 | 4.0 | 4.0 | 4.0 | 2.5 | 4.5 | 4.5 | 5.0 |
| mobile (10%) | 3.50 | 4.0 | 4.0 | 4.0 | 2.0 | 4.0 | 4.0 | 4.5 |
| nav: navigation, search, accessibility (10%) | 3.83 | 4.0 | 4.0 | **4.5** | 2.0 | 3.5 | 4.0 | 4.5 |
| ai: personalisation and AI (10%) | 3.17 | 3.5 | 4.0 | 4.0 | 2.0 | 4.0 | 4.0 | 4.0 |
| commerce (5%) | 2.00 | 2.5 | 2.5 | 2.5 | 2.5 | 4.5 | 4.5 | 4.0 |
| perf: performance, security, reliability (5%) | 3.50 | 4.0 | 4.0 | **3.5** | 1.5 | 3.0 | 3.5 | 5.0 |
| **Weighted** | **70.8%** | **74.5%** | **75.5%** | **77.0%** | **42.5%** | **79.0%** | **83.0%** (composite) | **90.5%** |

| | Round one | Second review | Third review | Fourth review |
|---|---|---|---|---|
| Reviews | Executive and commerce 72.5%; first-time traveller and accessibility 68.5%; design director and frequent traveller 71.5% | Business 74.5%; design 75.5%; inclusion 74.5% (mean 74.8%) | Business 74.0%; design 79.5%; inclusion 75.5% (mean 76.3%) | Business 77.0%; design 81.0%; inclusion 76.0% (mean 78.0%: +1.7 on the third review, +7.2 like for like on round one). No dimension differs by a point or more; four differ by half a point (ui, ux, mobile, ai), each checked by the chair on the build |
| Verdict | "Not ready for public launch." "We would fund it to launch, not launch it as is" | Not ready for public launch, from all three lenses. Business: "ready for a closed pilot with MAHB data" | Not ready for public launch, unanimous. Not yet ready for a closed KLIA pilot (4 of 7 conditions met; three added). Ready for demonstrations and a moderated usability study | Not ready for public launch, unanimous. Not yet ready for a closed KLIA pilot: 6 of 10 conditions met, P10 partly, P1, P6 and P7 not; P11 added. Ready now for stakeholder demonstrations and a moderated usability study on phones in English and Malay with assistive-technology users |
| Position in the benchmark set | Level with Dubai (71.0%) and Hamad (69.0%); behind eight of ten benchmarks | Level with Incheon (74.5%); behind six. Only Heathrow's lead exceeded the matrix uncertainty | Level with Hong Kong (75.5%); behind five (Heathrow 79.0, Haneda 77.5, Schiphol 77.0, Istanbul 76.5, Changi 76.5). Only Heathrow's lead exceeded the matrix uncertainty | Behind Heathrow (79.0%) and Haneda (77.5%); level with Schiphol (77.0%); ahead of Istanbul and Changi (76.5%), Hong Kong, Incheon, Dubai, Hamad and Munich. Every difference with the top six, Heathrow's included, is now within the matrix's uncertainty |
| Projections (judgement) | 77 to 79.5% with MAHB data and launch gates | About 79 to 80% with the team's fixes and MAHB data | About 80% from business and from inclusion | About 83% from business (MAHB's feed, notices CMS, tariff, lounge and Fast Track data, content minimum and alert delivery, plus the team's speed and CI work); about 80% from inclusion; none from design (it scores 81.0%). None reaches 90.5% |

**What moved in the fourth review** [fourth review, sections 2 and 3]. The panel median rose 1.5 points:

- **ui 4.0 → 4.5** (business and design): real, credited photography and one card, pill and chip language make the
  home, KLIA, the board, the flight page and the corporate hub read as one premium product. Inclusion held 4.0 on
  legibility under user settings. Not 5: the busy home hero (seven blocks over the photograph at 1440 px [chair]), the
  English slogan `h1`, reused photographs, caveat-heavy cards.
- **nav 4.0 → 4.5** (business and inclusion; design already 4.5): every search gap the third review's chair confirmed
  is closed, focus moves to the target after in-page links and search selections, and the keyboard walk found no trap.
- **perf 4.0 → 3.5** (design and inclusion; business already 3.5): reliability is better (P8), speed is worse
  (section 5), CI has never run.
- ai rose in two lenses without moving the median; info and flight have not moved in four reviews.

**What the panel said about the redesign** [fourth review, section 3.2]. Gains: the client's complaint is answered
in all three lenses (design: "it now matches or exceeds the references' visual quality"; business: the home, KLIA and
corporate hub "would not embarrass MAHB beside Hamad or Changi"); truthful, credited photography; legibility held;
answer-first layouts kept and improved; quieter honesty labels; aligned page tops. Costs: lab speed; thin content made
more visible; photography as a brand and rights item; a busier home hero than the references; a new layout shift on
the KLIA overview.

The third review's ten weaknesses, as judged in the fourth review:

- **Fixed: two.** The saved-flight failure; the focus defects (the statement not yet re-dated).
- **Largely or mostly fixed: three.** Concierge and search intents (residuals); hierarchy, length and density;
  notice, copy and Malay residuals.
- **Worse: one.** Release engineering and speed (CI still not run).
- **Unchanged: four**, each mainly dependent on MAHB: live data and alert delivery; content depth and sourcing (now
  more visible); nothing to buy; assisted-travel facts and assistive-technology evidence.

Earlier rounds, as history: of round one's ten weaknesses, the second review judged nine improved (two only in part),
one unchanged and none worse; of the second review's ten, the third review judged one fixed, seven improved in part,
two unchanged and none worse.

The gap to Heathrow is 2.0 points (third review 3.5; second 4.5): info −3.0, commerce −2.0 and flight −1.5, offset by
+4.0 on ui and nav and +0.5 on perf. The gap to the composite is 6.0 points (7.5): info −4.5, commerce −2.0, flight
−1.5, ui +1.0, nav +1.0. The whole remaining gap is in info, commerce and flight, and each depends mainly on MAHB, its
partners or its feeds [the panel's judgement]. Commerce is level with MAHB today for the fourth review running.

**What the fourth review asks before launch** ([`panel/review-4.md`](panel/review-4.md), section 9): 12 team items
(speed and CI, the statement and honest labels for the pilot; then the concierge, the home hero, caveat presentation,
operational state above the fold, length, larger-text and spacing polish, map ergonomics, the per-route CSP and
payment policy, and the usability study) and 10 items dependent on MAHB (the flight feed, operations and notices,
the parking tariff and booking link, lounge and Fast Track data, the content minimum, located accessibility facts,
airline assistance rules and Immigration wording, alert delivery, brand, legal and photography, and B2B, hosting and
recruitment). They are folded into sections 11 and 12.

## 10. Defects fixed, round by round

### 10.1 The backlog

The five QA evaluations raised 86 findings, the three panels 64, and an earlier documentation review 14: **164 in
all**. They were merged into **105 backlog items** in five work packages with disjoint file ownership
([`fix-backlog.md`](fix-backlog.md)):

- **By severity:** 6 critical, 30 high, 46 medium and 23 low.
- **By priority:** 48 P0, 53 P1 and 4 P2.
- **Out of scope:** the 4 P2 items, C-11, D-16, D-17 and E-25, need MAHB or partner data. They are listed with 11
  other MAHB dependencies as OOS-01 to OOS-15.

### 10.2 Items verified, by round, severity and priority

A verified item meets every part of its acceptance criterion on the production build, by a named test or a
measurement. Several items still listed as not verified had most of their work done; see the notes.

| Round | Critical | High | Medium | Low | P0 | P1 | Verified |
|---|---|---|---|---|---|---|---|
| Round one (packages A to E) | 3 | 22 | 29 | 19 | 33 | 40 | **73** (27 not verified, 1 regressed: E-03) |
| Round two (performance; hand-offs, density and low items) | 2 | 2 | 7 | 1 | 6 | 6 | **12** (E-03 regression cleared) |
| Round three (performance) | 0 | 0 | 0 | 0 | 0 | 0 | **0** (closed parts of B-09, E-02 and E-03; see 10.4) |
| Round four (trust, ask, layout) | 0 | 0 | 0 | 0 | 0 | 0 | **0** (A-14, D-04, E-17 and E-06 moved closer; re-review items closed; see 10.5) |
| Round five (speed, flight page, polish) | 0 | 0 | 0 | 0 | 0 | 0 | **0** (A-14, B-09, E-03, E-11, E-12 and E-14 moved closer; see 10.6) |
| Rounds six to nine (pilot conditions; the visual redesign) | | | | | | | **Not re-counted.** Verification did not re-check the 101 items one by one after round five (sections 10.7 and 10.8) |
| **Verified in total** (as of round five) | **5** | **24** | **36** | **20** | **39** | **46** | **85 of 101** |
| Not verified | 1 | 5 | 9 | 1 | 9 | 7 | 16 |

### 10.3 By package

| Package | P0 and P1 items | Verified in round one | Verified in round two | Not verified | Logs |
|---|---|---|---|---|---|
| A. Shell, home, search, design system | 31 | 27 | 2 (A-01, A-21) | 2 (A-09, A-14) | [`fixes/A.md`](fixes/A.md) |
| B. Flights, journey, concierge | 21 | 17 | 3 (B-01, B-06, B-15) | 1 (B-09) | [`fixes/B.md`](fixes/B.md) |
| C. Airport sections | 10 | 7 | 2 (C-05, C-06) | 1 (C-08) | [`fixes/C.md`](fixes/C.md) |
| D. Content, copy, guides, help, corporate | 15 | 7 | 5 (D-02, D-05, D-08, D-09, D-13) | 3 (D-04, D-07, D-14) | [`fixes/D.md`](fixes/D.md) |
| E. Platform, performance, security | 24 | 15 | 0 | 9 (E-01, E-02, E-03, E-06, E-09, E-11, E-12, E-14, E-17) | [`fixes/E.md`](fixes/E.md) |
| **All** | **101** | **73** | **12** | **16** | |

Logs by round:

- **Round one.** Packages A to E in parallel, after an attempt interrupted by a usage limit
  ([`fixes/_interrupted-attempt.md`](fixes/_interrupted-attempt.md)).
- **Round two.** [`fixes/round2-performance.md`](fixes/round2-performance.md) closed A-01 and B-06.
  [`fixes/round2-handoffs.md`](fixes/round2-handoffs.md) closed the other ten. An interrupted first attempt changed
  92 files ([`fixes/_round2-interrupted.md`](fixes/_round2-interrupted.md)); that work was reviewed and kept.
- **Round three.** [`fixes/round3-performance.md`](fixes/round3-performance.md).
- **Round four.** Three packages in parallel against the re-review's section 6.1 and the gallery notes:
  [`fixes/round4-trust.md`](fixes/round4-trust.md) (status lines, day of travel, placement, thin airports),
  [`fixes/round4-ask.md`](fixes/round4-ask.md) (one fact one answer, concierge, search) and
  [`fixes/round4-layout.md`](fixes/round4-layout.md) (answer-first, density, measurement, the statement, 404s).
- **Round five.** Three packages in parallel against the open performance and density items and verification's
  low items: [`fixes/round5-speed.md`](fixes/round5-speed.md) (TBT, first-load JavaScript, the concierge's flights
  from the feed, bytes, HTML and the service worker, the home's type sizes),
  [`fixes/round5-flight.md`](fixes/round5-flight.md) (the flight page's LCP and first-load JavaScript, the board at
  night, density on the flight page, desktop CLS on section pages, e2e A-03) and
  [`fixes/round5-polish.md`](fixes/round5-polish.md) (the catch-all 404s, the search index, parking density, the
  transport fare row, the airports map labels, the canonical in the head, `.gitignore`).
- **Round six.** [`fixes/round6-ask.md`](fixes/round6-ask.md) and [`fixes/round6-access.md`](fixes/round6-access.md)
  (section 10.7).
- **The visual redesign.** Stage one [`fixes/redesign1-home.md`](fixes/redesign1-home.md),
  [`fixes/redesign1-flights.md`](fixes/redesign1-flights.md) and [`fixes/redesign1-polish.md`](fixes/redesign1-polish.md);
  the photographs [`fixes/redesign1b-integrate.md`](fixes/redesign1b-integrate.md) and
  [`fixes/redesign1b-polish.md`](fixes/redesign1b-polish.md); [`fixes/redesign1c.md`](fixes/redesign1c.md); stage two
  [`fixes/redesign2-services.md`](fixes/redesign2-services.md), [`fixes/redesign2-content.md`](fixes/redesign2-content.md)
  and [`fixes/redesign2-polish.md`](fixes/redesign2-polish.md); the closing polish
  [`fixes/redesign3-phone.md`](fixes/redesign3-phone.md) and [`fixes/redesign3-perf.md`](fixes/redesign3-perf.md); and
  [`fixes/closing-fix.md`](fixes/closing-fix.md) (section 10.8).

### 10.4 What round three did

Round three moved no item to verified, because each remaining item still misses at least one part of its criterion.
It closed the largest remaining causes [measured]:

- The `h1` revealed late on 116 of 276 pages → **0**. Transport LCP 4.27 → 1.10 s; parking LCP 4.13 → 1.11 s.
- The demonstration flight generator in the first load of 39 routes → **0**. No route over 250 KB (was 2).
- Home CLS → **0** in every load (was up to 0.029).
- Arrivals no longer says landed flights "have already left".

B-09 and E-02 are now each one part short. For B-09, the concierge still generates flights on the device, and CI
has not run. For E-02, congested Wi-Fi LCP is still over target.

### 10.5 What round four did

Round four moved no backlog item to verified: the count stays **85 verified, 16 not verified, 0 regressed**. It was
aimed at the panel's re-review rather than the backlog, and closed [measured; [`verification.md`](verification.md),
F4]:

- Re-review section 6.1, items 1 to 10: **9 verified, 1 partly** (6.1.7 density: facilities toggles 21 → 11,
  transport 9 → 4, transit 16 → 6; parking and the flight page unchanged; 4 pages at 9 type sizes).
- The four gallery defects: 404s with the `h1` in the server HTML and 0 console errors; "Tomorrow" on next-day
  preview rows; the offline card and toast agree before the service worker is ready; "MH 2" returns only flights and
  Malaysia Airlines' own entries.
- Inside not-verified items: A-14 (source toggles −48% on facilities, −56% on transport), D-04 (Malaysia Airlines'
  48-hour rule drives a warning; other airlines get an honest "not published"), E-17 (every listed commercial
  hand-off measured with campaign parameters; durable counts) and E-06 (the CI jobs run locally; one configuration
  error fixed). Each still misses part of its criterion.
- The measurement scripts are now in the repository (`scripts/qa/`).

### 10.6 What round five did

Round five moved no backlog item to verified: the count stays **85 verified, 16 not verified, 0 regressed**. Of its
18 claims, **16 are verified and 2 partly** (TBT on the home, `/ms` and `/en/kul`; the home's type sizes, which are 9
with a saved flight). It closed [measured; [`verification.md`](verification.md), G2 to G5]:

- **The flight page and the night board.** The flight page's `h1` is in the server HTML before the first hidden
  segment: LCP 4.2 to 4.9 → 1.22 s, performance 94 and 96, first-load JavaScript 249.1 → 198.3 KB. The empty night
  board sends a "Loading the board" block that its empty state fills: LCP 4.7 → 0.92 s.
- **Shared JavaScript and bytes.** The shell 70.1 → 33.0 KB; 18 of 39 routes at 170 KB or less (0); icons as one
  sprite (lucide-react in 0 client chunks); HTML 6.5 to 11.1 KB smaller per page (the concierge 1.6); the service
  worker's first visit 62 → 61 requests and 691 → 643 KB. The concierge's round-four TBT rise is gone (pooled 287 → 183 ms; 705 → 558 KB).
- **The concierge's flights** come from the server feed through the provider interface; the demonstration
  generator is in no client chunk (B-09 is now one part short: the chaos and contract tests in CI).
- **Density.** Parking: 4 provenance tags, 3 source toggles, 0 Demo tags on cards, 7 type sizes at 390 px. The
  flight page: at most 1 Demo label per view, 2 source toggles, 8 type sizes.
- **Polish.** Catch-all 404s with the shell, `h1`, title, `noindex` and one canonical in the server HTML;
  "[object Object]" gone from the search index; the Malay transport fare at 125% text 881 → 717 px; desktop CLS on
  airport section pages 0.025 → 0.0004 to 0.0005 and on transport 0.045 to 0.049 → 0.0004 to 0.0012; 0 of 5 map
  labels outside the drawing; one canonical in the head on 276 of 276 (152); e2e A-03 30 of 30 on repeat.
- **Re-checks.** Re-review 6.1.1 to 6.1.6 and 6.1.8 to 6.1.10 remain verified; 6.1.7 (density) stays partly met;
  gallery note 3 (the offline page and its toast) is now partly met, because the toast waits for the runtime's script.

What it did not close: TBT over 200 ms on most pages, congested Wi-Fi LCP, first-load JavaScript over 170 KB on 21
routes, the HTML, byte and worker budgets, 9 type sizes on 8 pages at 390 px, and CI on a runner. The third review
then found the saved-flight failure to be page-level and the concierge focus defect; round six fixed both (section
10.7).

### 10.7 What round six did

Round six (21 to 22 November) worked on the third review's team pilot conditions and its section 9.1, in two
packages: [`fixes/round6-ask.md`](fixes/round6-ask.md) (concierge focus, focus after search selections, concierge
intents and length, search, notice semantics, corporate type sizes, hreflang in the head) and
[`fixes/round6-access.md`](fixes/round6-access.md) (resilience of lazy parts, in-page focus and the statement,
hierarchy and density, Malay residuals, device font scaling, low items, an inline-CSS trial). Its verification was
paused for the redesign and its report never written. Round seven ran its specs on a production build (all pass)
and confirmed hreflang in the head on 278 of 278, but did not re-check its claims one by one. The fourth review
checked the ones that bear on the pilot first-hand:

- **P8 met.** Lazy parts now fail inside their own card, load again when the connection returns, and "Try again"
  imports again. Round six measured 0 of 13 scripts on `/en` and `/ms` and 0 of 10 on My journey replacing the main
  area (2 of 14 and 2 of 10 before); the fourth review blocked every lazy script at once and one at a time, and the main area
  kept its content.
- **P9 met**, and focus moves to the target after in-page links and search selections (section 4.3).
- **The concierge and search** answer the third review's quoted questions as asked (taxi, weather, queue "right now",
  Fast Track, gate C12, 3-day parking; "pharmacy", "kuching parking", "lift", "charging"); round six measured phone
  turns of 322 to 1,012 px (500 to 1,163 before).
- **Notices and copy:** "Announced; applies from 1 January 2027", no "Estimated" chip on a notice, the long-stay
  qualifier, the directory-only airports' wording, "Pulau Pinang" in the Malay flight `h1`.
- **Hierarchy:** the overview's flight search on the first phone screen; five board rows above a 900 px desktop fold;
  one Demo marker per board view; corporate pages at 8 type sizes (9 before); hreflang in the head on 152 → 278
  pages.
- **Not kept:** Next.js's inline CSS, which cut congested Wi-Fi LCP to 1.62 s but slowed the default profile by 213
  to 310 ms (section 5.5). E-02 stays open.
- The accessibility statement was re-dated 22 November "after the sixth round of fixes"; the redesign followed, so P10
  is only partly met.

### 10.8 What the visual redesign did (rounds seven to nine)

The client judged the round-five interface "really bad, so basic", and chose real licensed photography, a Hamad or
Dubai premium feel, Apple or Airbnb clean polish and a modern travel-app experience. Direction v2
([`../design/direction.md`](../design/direction.md)) kept every structural, data and accessibility rule of the first
design and replaced its visual language: deep navy, ivory and amber, cinematic photography, one card, pill and chip
system, a boarding-pass flight card and a phone bar with search at its centre. The specification is
[`../design/design-system.md`](../design/design-system.md), and the photo library
[`../design/photography.md`](../design/photography.md). Each stage was critiqued by an executive creative director
before the client saw it, and verified on a production build.

| Step (23 November unless stated) | What changed | Creative director's critique | Verification |
|---|---|---|---|
| Stage one (22 Nov): [`redesign1-home`](fixes/redesign1-home.md), [`redesign1-flights`](fixes/redesign1-flights.md), [`redesign1-polish`](fixes/redesign1-polish.md) | Design system; shell (utility strip, header, phone bar, menu sheet, footer); home; airport overview; board; flight page; My journey; directory. No photographs yet | **5.8 / 10** ([`critique-redesign1.md`](../design/critique-redesign1.md)): clearly better than the first design (about 3.5) but "not a single photograph" | Round seven (S): 3 regressions found and fixed (section 10.9); LCP 8 of 8 but 0.25 to 0.31 s later; a probe with photographs at 3.9 to 4.4 s, with two hero texts under their contrast minimum |
| Photographs: [`redesign1b-integrate`](fixes/redesign1b-integrate.md), [`redesign1b-polish`](fixes/redesign1b-polish.md) | 30 Commons photographs, the credits page, framing per page | **6.4 / 10** ([`critique-redesign1b.md`](../design/critique-redesign1b.md)): "real airport" on the desktop, but the photographs hidden under veils and barely seen on the phone | Addendum (SA): 0 of 2,388 text runs under the minimum; LCP 4 of 8 (heroes 3.52 to 3.93 s) |
| Fix pass 1c: [`redesign1c`](fixes/redesign1c.md) | Cinematic heroes with local scrims; one colour grade for the library; hero load priority; a photo-led directory | | Addendum two (SB): lowest contrast 5.36:1; heroes 3.04 to 3.33 s; the directory 1.37 → 3.74 s; LCP 3 of 8 |
| Stage two: [`redesign2-services`](fixes/redesign2-services.md), [`redesign2-content`](fixes/redesign2-content.md) | The seven airport service pages, the outlet page, guides, help, concierge, search, notices, accessibility, corporate and the remaining pages in the same system | **6.9 / 10** ([`critique-redesign2.md`](../design/critique-redesign2.md)): one component language; the photo-led pages "feel like Hamad", the service pages "like a well-made SaaS help centre" | |
| Stage two polish: [`redesign2-polish`](fixes/redesign2-polish.md) | The critique's must-fixes and ranked improvements, among them a photographic place band on the service pages | | Round eight (V): no regression; 4,468 runs at 4.85:1 or more; LCP 5 of 10; first-load JavaScript at 170 KB or less on 4 of 40 routes |
| Closing polish: [`redesign3-phone`](fixes/redesign3-phone.md), [`redesign3-perf`](fixes/redesign3-perf.md) | Concierge, terminal map, service-page photographs and phone page length; server-rendered photographs; LCP image priority and quality; the board's Demo label decided by CSS | | Round eight addendum (VA): 2 older product defects found and fixed; 17 of 40 routes at 170 KB or less; LCP unchanged (applied slow-4G 1.95 to 2.07 s); two new layout shifts recorded |
| Closing fix: [`closing-fix`](fixes/closing-fix.md) | The home on a slow CPU, the map's From field and controls, the concierge title, the facilities band, B-09's retry step | | Round nine (N): all six items accepted; 2 defects found and fixed, 1 intermittent test open |

The creative director's last score, 6.9 of 10, was given before the stage-two polish and the closing polish; no
critique scored the final build. The latest judgement of the look is the fourth review's ui median, 4.5 of 5 (third
review 4.0), from three independent lenses. The two scales differ and should not be compared directly. Items the
critiques raised that remain open, according to the fourth review: the home hero's seven blocks over the photograph,
the English slogan `h1` (left to the brand owner, OOS-08), reused photographs, caveat-heavy cards, and 9 type sizes on
six desktop pages.

### 10.9 Defects found by verification itself

Each round's verification also found defects that were not in the backlog, or that the fix logs described wrongly.

- **Round one: 6 product defects, all fixed.**
  - A new WCAG 2.5.3 Level A failure on the phone bar.
  - Sideways scroll on parking at 320 px.
  - Home CLS of 0.16 and 0.18 when a flight was saved.
  - The concierge tagging magazine facts "Official".
  - Build warnings from the sitemap tracing the whole project.
  - Desktop `/en/kul` CLS of 0.30 to 0.37.

  Six test-harness problems were also fixed, among them shared rate-limit buckets and incomplete axe tag lists. No
  test was removed, skipped or loosened.
- **Round two: 3 product defects, all fixed.**
  - The canonical `Link` header that grew and leaked other visitors' flight pages. It was pre-existing; the
    hand-offs log had called the header intended.
  - The flight-page `h1` pushed to 244 px on phones, a regression of round two.
  - D-09 incomplete on the overview board.

  The verifier also corrected statements in both round-two logs.
- **Round three: no product regression needed a fix.**
  - Two figures moved the wrong way inside items already not verified: the service worker's first visit (62
    requests, 685 KB) and the `/en/kul` switcher (224 ms in 2 of 9 runs).
  - Two statements in the round-three log were corrected: transport's median is 93, not 95, and "every page still
    has 3 `$RC` reveals" holds for non-airport pages only.
- **Round four: no product regression; 2 inconsistencies between packages, 2 test defects and 1 workflow error, all
  fixed.**
  - The concierge still said "No disruption … reported" while the status lines said "Status not available"; it now
    says "Status not available" in English and Malay.
  - 10 Malay strings in the privacy, terms, about-this-prototype and offline copy still said "concierge"; they now
    say "Tanya Kami".
  - A new parking test, written against the dev server, read a car-park card before React revealed the streamed copy
    on a production build; it now first asserts the card exists once (stricter, not looser).
  - Two board tests failed at night, when the board's window has no demonstration departures; they now fix the clock,
    with the assertions unchanged.
  - The CI Lighthouse step stopped on a configuration error before evaluating any budget; fixed, with the
    assertions unchanged.
  - Wrong-way numbers, not fixed: the concierge's Lighthouse score (97 → 93; TBT up about 80 to 100 ms), transport's
    desktop CLS (0.045 to 0.049), HTML +1.3 to 2.9 KB and first-load JavaScript +0.2 to 2.4 KB per route, the service
    worker's first visit +6 KB, My journey mobile CLS 0.036 → 0.040. None crosses a target met in round three.
  - Every log figure re-measured matched, except Follow and My needs (4 px higher than logged), the parking page's
    Demo labels (4, not 5) and the ask log's count of its new e2e tests (9, not 10).
- **Round five: 1 regression and 1 robustness slip, both fixed; harness and script corrections.**
  - **Regression (speed package).** The platform runtime became a lazy script with no error boundary. When its
    script could not be fetched, every page, the offline page included, was replaced by "This page couldn't load"
    and stayed so after the connection returned (24 of 24 page and viewport pairs with every lazy script failing);
    the flight page's new lazy parts did the same within the page. Found while checking why gallery note 3 no longer
    showed its card or toast. Fixed with `retryingImport`, an import that tries again when the browser is back
    online, with 4 unit tests and 2 e2e tests (0 of 24 afterwards).
  - **Robustness slip (flight package).** "My needs" tapped before its lazy control arrived jumped to nothing (1 in
    25 runs); the placeholder now carries the anchor (20 of 20 afterwards).
  - **Not fixed, pre-existing since rounds two and three.** The home's saved-flight card and My journey's clear
    control are also plain lazy imports. Verification recorded that a failed fetch shows "Something went wrong" in
    the page; the third review's chair found that it replaces the whole main area and that "Try again" does not
    recover. Fixed in round six (P8; section 10.7).
  - **Harness.** Two night-run failures came from the clock shift's date and one from a test sharing its worker's
    rate-limit bucket; one axe `target-size` result appeared in one night run and not in 236 repeats. None is a
    product change; the night-clock script now defaults to the pinned tests' date. Three measurement scripts were
    corrected (the home strip's hidden text, the head-canonical rule, a client address per Lighthouse run).
  - **Logs' numbers.** All matched within noise except: the speed log's interleaved Lighthouse medians read better
    than verification's two sets; its "8 type sizes on the home" holds only without a saved flight; the flight
    page's `h1` is at byte 22,540, not 19,517; its desktop CLS is 0.009 (log 0.0045); the night board scores 95 to
    96 (log 93 and 90); the Malay fare's text is at 717 to 749 px (log 720 to 770). Two logs' e2e counts were
    partial runs.
  - **Wrong-way numbers, not fixed** (four now miss a target they met in round four: `/ms` performance, the map's in the
    second set, parking's TBT and two interaction runs): TBT on the map, transport and parking and `/ms` performance
    (94 and 91), within the container's spread; 2 of 30 interaction runs over 200 ms; the night
    board's desktop CLS of 0.023 and 0.041, measured for the first time; the offline toast now waits for the
    runtime's script.
- **Round six:** its verification was paused for the redesign and its report never written (section 10.7).
- **Round seven (stage one of the redesign): 3 regressions, all fixed.**
  - The redesigned phone flight row painted its pieces over each other, and at 360 px or 112 to 125% text the flight
    link collapsed to 0 px: 57 of 72 width, text-size, language and page cases, then 0. A new spec,
    `verify-round7`, guards it (16 tests).
  - Queue estimates broke Malay words mid-word at 360 px and 125% text.
  - The concierge's privacy button sat half under the redesigned header after the first answer (axe `target-size`
    on 20 of 20 phone runs).

  No existing test was changed, skipped or deleted by verification. Two tests were changed by the redesign packages
  for intended changes (the night board now extends to the next flights), with their limits unchanged; since then the
  empty night state is not tested.
- **Round seven's two addenda (photographs; fix pass 1c): no regression.** One known race in the offline-indicator
  test (20 of 20 on repeat). Recorded, not fixed: LCP on the photographic heroes, and the directory 1.37 → 3.74 s.
- **Round eight (stage two): no regression; one intermittent test.** The board's "every row has a demo label in view"
  failed under load (1 in 20) because of a late scroll event; a trial fix was reverted. The closing polish then made
  the label a CSS decision (120 of 120 in verification).
- **Round eight's addendum (closing polish): 2 older product defects, exposed by 4 workers, fixed.** The airport
  header's loading placeholder was 8 px short on touch screens 768 px and wider, so pages shifted about 1 s after load
  (the transport shift test 1 in 20, then 60 of 60); and a board request shared by two parts of a page reported its
  failure to only one of them, so the home's preview stayed on "Loading" (B-09, then 99 of 100, and 100 of 100 after
  the closing fix corrected the test's own race). Recorded and then fixed by the closing fix: the map's From field
  shifting at 1440 px (0.044 and 0.052) and the home moving on a 4x slower CPU (0.04 to 0.44; over 0.1 in 9 of 12).
- **Round nine (final): 1 product defect and 1 test precondition fixed; 1 intermittent test open.**
  - The ended Aerotrain notice's chip at 4.11:1 on the notices page (axe on 4 of 312 loads), not seen before because
    no notice had ended; now 0.
  - `shell.spec` A-05 pressed Enter before React had attached to the link on the slower machine (3 of 60); it now
    waits for the hydrated link, with its assertions unchanged (180 of 180).
  - The map test's intermittent `target-size` result (4 of 40), not fixed (section 3.2).
  - Measured for the first time: the KLIA overview's shift after hydration (up to 0.097 at 1024 px), interaction
    latency after the redesign (31 of 45 runs over 200 ms), and the home's static HTML showing an ended notice.
  - Kept and verified: a change to the home's notice strip left by an interrupted first attempt at this round (1280
    px 0 in 12 of 12; 1024 px at most 0.0083).

[judgement] The fix logs' own statuses were more optimistic than independent verification in every round. Package D
reported D-14 fixed and package E reported E-02 fixed; neither met its criterion on the production build. The
round-two hand-offs log said the `Link` header had no duplicate; every page carried 7 to 11 canonicals. In round
four two inconsistencies fell between packages, and the packages had run their tests only against dev servers. In
round five a speed change regressed every page on a failed script fetch, which no package's tests covered. In the
redesign, stage one's packages missed three regressions at narrow widths and large text, and running the suite with 4
workers exposed two older product defects. Speed was measured at every step of the redesign and drifted the wrong way
as photographs were added, with no gate to stop it. Keep a separate verification step, on a production build, for
every round; test failure states (failed scripts, failed feeds, the night window), narrow widths and large text as
well as the paths that work; and make the speed budgets a gate in CI (P1).

---

## 11. Remaining limitations, ranked

Ranked by risk to a passenger acting on the product and by how much they block a pilot or launch [judgement].
"Prototype-only" items are listed where they bear on readiness. Evidence is from [`verification.md`](verification.md),
round nine (N2 to N6), and the fourth review ([`panel/review-4.md`](panel/review-4.md), sections 4, 7 and 9), unless
stated. **[pilot]** marks a condition for the closed KLIA pilot (section 1).

| # | Limitation | Evidence | Backlog | Who |
|---|---|---|---|---|
| 1 | **No live operational data and no alert delivery.** Every flight, gate, check-in row, queue and alert is demonstration data; `/api/flights` answers `"mode":"demo"`; notices are a code file, published up to 7 October 2026; alerts arrive only while a page is open **[pilot: P6, P7]** | Fourth review weakness 1 [chair] | B-04, B-09; OOS-01, OOS-02, OOS-10 | **MAHB** (flight feed, operations feed, notices CMS and owner, push and e-mail); **Team** (the chaos and contract tests in CI) |
| 2 | **The redesign's speed cost, and no CI.** LCP 2.5 s or less on 5 of 10 pages in the simulation (photo-led 2.89 to 3.35 s; 1.95 to 2.07 s with applied throttling); performance 95 or more on 4 of 10; TBT 200 ms or less on 2 of 10, flight page 466 to 500 ms; 31 of 45 interaction runs over 200 ms; CI never run on a runner; the map test intermittent (4 of 40) **[pilot: P1]** | Sections 3.2 and 5; N6 items 1 to 3; fourth review weakness 2 | E-02, E-03, E-06, E-11, E-12 | **Owner** (photo-led LCP and budgets), then **Team** |
| 3 | **No evidence from real users, assistive technology, Safari or the field.** No usability study in any round; no physical screen reader; no WebKit or iPhone; no real device; no field Core Web Vitals; the manual WCAG audit predates the redesign | Sections 2, 4 and 6 | E-06; OOS-15 | **Team** (CI, WebKit, the AT pass, the audit); **MAHB** (recruitment, sign-off, hosting for field data) |
| 4 | **Content depth, verified prices and operator-grade sourcing**, more visible under the premium frame. 3 of 39 airports beyond an overview and a board; Kuching parking and Langkawi transport 404; 0 verified KLIA parking rates; 8 KLIA outlets; 1 prayer room; lounges from lounge programmes; provenance paragraphs on every card | Section 7; fourth review weakness 3 | D-16; OOS-03, OOS-05, OOS-06, OOS-13 | **MAHB**; **Team** (caveat presentation: one line per section, a chip per card) |
| 5 | **Facts for assisted travellers missing.** Located accessible toilets, surveyed lifts, wheelchair points, step-free status per transport mode, the airport's assistance service, the rules of airlines other than Malaysia Airlines, the Immigration Department's wording; no accessibility contact | Section 4.3; fourth review weakness 5 | D-04, D-07, C-08; OOS-07 | **MAHB**, airlines, Immigration Department |
| 6 | **Labels that slip.** Demonstration places unmarked in the map's lists; the notices filter counting the announced fare as in effect; "verified content" over third-party estimates; the queue answer's Demo line; "Book parking online" to a general page; a 404 that says an unpublished page "may have moved" **[pilot: P11]** | Section 7 [chair]; fourth review weakness 6 | none (found in the fourth review) | **Team** (small) |
| 7 | **Nothing can be bought.** Parking, lounges, Fast Track and retail end in outbound links; no referral codes; no B2B channels. The enforced CSP keeps `'unsafe-inline'` and `payment=()` | Fourth review weakness 4 | E-09, E-17; C-11; OOS-04, OOS-13; D-17 | **MAHB** and partners; **Team** (per-route CSP and payment policy) |
| 8 | **The statement's date, and legibility under user settings.** Statement dated before the redesign; board times split under 1.4.12 text spacing (40 of 44 on a phone); three Malay `h1`s broken at 200% device text; bottom-bar labels lost from 125% text; skip links without padding **[pilot: P10, the statement]** | Section 4.3 [chair]; fourth review weakness 10 | A-05 (residual) | **Team**; **MAHB** (the contact) |
| 9 | **Concierge and search residuals.** A lift near gate C answered with the Aerotrain in both languages; a Malay question on the English page answered in English; a pet question sent to MAHB's line, not the airline; Terminal 2 and 1 carried over wrongly; phone turns up to 1,178 px; stop words counted in search ranking | Fourth review weakness 7 [chair] | A-12; re-review 6.1.4 | **Team** |
| 10 | **Home hero, brand line and photography.** Seven blocks over the home photograph at 1440 px against one field and one row at Hamad; the English slogan `h1`; one KLIA aerial on four pages; the lounges page reuses the guides hub photograph; CC BY-SA images with visible credits instead of owned photography | Section 7 [chair]; fourth review weakness 8 | none | **Team** (hero layout); **MAHB** (brand, legal and photography: OOS-08, OOS-14) |
| 11 | **Length and hierarchy residuals.** Phone pages of 10,034 to 11,290 px (map, accessibility, transit, parking, facilities); the flight page's next step as one dot-joined line; about two rows on the phone board; no operational state above the desktop overview's fold ("Services now" at 1,043 px); the needs control at 4,820 px at 125% text; 9 type sizes on six desktop pages | Fourth review weakness 9 [chair] | A-14 | **Team** (design owner) |
| 12 | **Layout shift and stale static notices.** The KLIA overview shifts after hydration: 0.031 at 1440 px in Malay, up to 0.097 at 1024 px outside Malaysia's time zone; the home's static HTML shows an ended notice until the clock is read | N6 items 4 and 5 | E-02 (CLS part met) | **Team** |
| 13 | **Deployment security configuration.** Per-visitor rate limits need the client-address header declared; edge and WAF rules not deployed; no `security.txt`; the private Vercel deployment not security-tested | Section 8 | E-08; OOS-11, OOS-12 | **MAHB** (hosting), with the team's checklist |
| 14 | **Budgets not re-measured since round five.** Congested Wi-Fi LCP (2.57 and 2.65 s then; the stylesheet has grown since); HTML over 40 KB on 14 of 22 pages; the service worker's first visit; guidance-page bytes; first-load JavaScript over 170 KB on 23 of 40 routes | Section 5.4 | A-09, E-01, E-02, E-03 | **Team** |
| 15 | **Low.** At 412 x 915 the map's "To Gates" strip crossed by the phone bar at load (focus never hidden); the header's airport pill shifts 0.0006 to 0.0067 on airport pages; `cross-spawn` under `eslint` (development only); unknown paths' 404 renders kept in the route cache (bound it in the deployment); reading level (immigration guide at grade 9.5) | N6 items 6 to 9; sections 4.3 and 7 | E-14, D-14 | **Team** |

Closed since the 22 November edition of this report: the failed-script defect that blanked a returning passenger's
pages (former row 2; P8); the concierge's focus defect and focus after in-page links (most of former row 4; P9; the
statement's date remains); most concierge and search intents (former row 9); the third review's label findings
(former row 10, now replaced by P11's); the overview's flight search on a phone and the desktop board's fold (part of
former row 13); hreflang in the head (278 of 278) and 9 type sizes on the corporate pages (from former rows 13 and
15). New since that edition: rows 2 (the redesign's speed cost, which absorbs former row 7), 6, 10 and 12, and the
legibility items in row 8.

---

## 12. Recommended next quality steps

In order. Steps 1 to 4 are the conditions for a closed pilot with real passengers: the fourth review's P1, P6, P7,
P10 and P11, which I adopt. I would also complete steps 5 and 6 first. The rest stand between such a pilot and a
public launch. P2 to P5, P8 and P9 are met and should be re-checked in every verification round.

1. **Honest labels** (Team) [pilot, P11]. "(illustrative position)" on every demonstration place in the map's place
   list and its From and To options; announced notices counted under "Coming up"; "our sourced content" instead of
   "verified content"; the queue answer's Demo line naming queue estimates; "Official parking information" where the
   link is not a booking page; a "not published for this airport" page instead of a 404 for thin airports. Small;
   do it before the usability study.
2. **Make the statement true for this build** (Team) [pilot, P10]. Fix the board times under text spacing
   (`white-space: nowrap`, or a column that grows), then re-check every sentence of the statement against the
   round-nine build or later and re-date it in English and Malay, with the accessibility contact once MAHB names one.
3. **Speed and CI** (Owner, then Team) [pilot, P1]:
   - an owner decision on photo-led LCP (section 5.3), recorded as a budget;
   - profile the header's airport switcher, the home's journey-mode switch and the flight page's long task, and bring
     each to 200 ms or less at 4x CPU;
   - run the CI workflow on a runner, with WebKit, the chaos and contract tests and several workers; make the
     Lighthouse step a real gate with at least 5 interleaved runs per page;
   - make the map test deterministic (bring the route planner to a fixed place before focusing From) and repeat it 40
     times;
   - re-measure congested Wi-Fi LCP, and commit the checks still in session scratch (axe sweeps, the pixel check of
     text over photographs, the 4x-CPU layout-shift script, the probes).
4. **Connect the official flight feed on staging and name an owner for notices** (MAHB, OOS-01 and OOS-02) [pilot,
   P6 and P7]. Run the chaos and contract tests against the real feed, and add a freshness check that fails when data
   is older than its label says.
5. **Run the formative usability round**, as planned in [`usability-study-plan.md`](usability-study-plan.md): 44
   moderated sessions in Malay and English, including assistive-technology users, on the round-nine build or later,
   with the demonstration data stated, after step 1. MAHB recruits and supports participants with access needs; the
   team fixes the issue list before the summative round.
6. **Accessibility pass with assistive technology** (Team, independent specialist):
   - NVDA with Chrome, VoiceOver on iOS Safari, TalkBack, and a magnifier at 200% and 400%, on the critical journeys;
   - a full manual WCAG 2.2 AA audit of the redesigned build (the audit of 18 November predates every redesigned
     page).
7. **Close the remaining team items** in section 11: the concierge (the lift intent, the language of the reply,
   airline-policy questions to the airline, one terminal per answer, about 600 px per phone turn); the home hero (at
   most four blocks over the photograph); caveat presentation (one provenance line per section); a disruption slot
   above the fold on airport overviews; length and hierarchy; larger-text and spacing polish (Malay `h1`s at 200%,
   bottom-bar labels, skip-link padding); KLIA's hydration shift and ended notices out of the static HTML; a distinct
   lounges photograph; map ergonomics; `eslint` or `cross-spawn`. Re-verify each round independently on a production
   build, with several workers, failure states, narrow widths and large text.
8. **Security before exposure** (Team, with MAHB hosting):
   - a penetration test of a staging deployment behind the real CDN and WAF;
   - confirm the client-address header and the edge rules (OOS-11), and publish `security.txt` (OOS-12);
   - decide the nonce-based CSP and per-route payment policy (E-09);
   - a privacy impact assessment before any AI provider is enabled.
9. **Content operations and photography** (MAHB):
   - operator sources for MAHB's own facilities; the terminal car-park tariff and a booking link that accepts dates;
   - the accessibility and assistance facts, including the airlines' notice periods;
   - the operating airline and own phone line of the airports without a content file; Kuching and Langkawi to the
     content minimum;
   - native Malay review;
   - a decision on photography: MAHB-owned or licensed photographs for every airport, or approval of the Commons set
     with its credits (OOS-08, OOS-14). Re-run the pixel check of text over photographs on any new photograph.

   Then run the content-integrity crawl again, with the strategy's accuracy measures (100% of items sourced and
   dated, under 2% past their review date, zero page, calculator and barrier discrepancies) as a monthly check.
10. **Summative usability benchmark** on the launch candidate with the official feed on staging, against the current
    MAHB site ([`usability-study-plan.md`](usability-study-plan.md), stage 3). The brief's 95% and 90% task targets
    are judged here, task by task, with the stated decision rules.
11. **Field measurement from day one of any public exposure** (MAHB hosting, Team instrumentation). Use
    consent-aware real-user Core Web Vitals (LCP, INP, CLS at the 75th percentile on mobile) and Chrome UX Report
    data once eligible, which also settles the photo-led LCP question on real networks. Spot-check on mid-range
    Android phones on Malaysian mobile networks and on terminal Wi-Fi.
