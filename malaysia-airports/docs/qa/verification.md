# Verification of the fix round

Owner: release and verification. Date: 21 November 2026. Scope: the five fix packages (A to E, logs in
`docs/qa/fixes/`) checked together against a production build (`next build` + `next start -p 3100`), and every P0
and P1 item of `docs/qa/fix-backlog.md` checked against its acceptance criterion.

**Result:** the build, the types, lint, 495 unit tests, 321 end-to-end tests, the axe scans and the link checks all
pass on the final build. Of the 101 P0 and P1 items, **73 are verified**, **27 are not verified** (most are partial
fixes waiting on another package's hand-off, MAHB data, or a performance target), and **1 has regressed**
(E-03, first-load JavaScript). Six product regressions from this round were found and fixed (section 3). The
mobile performance target (Lighthouse 95, TBT 200 ms) is still not met (section 2.4).

## 1. Clean-up before the checks

- Package D's dev server (`next dev -p 3204`, `NEXT_DIST_DIR=.next-D`, PIDs 22217 and 4233) was still running from
  this checkout. It was stopped by PID and `.next-D` was deleted. No other server was listening on ports 3201 to 3210.
- `tsconfig.json` still listed the `.next-A` to `.next-E` type folders that the engineers' dev servers had added
  (10 lines). They were removed; the file is valid JSON and `tsc` is clean.
- The production server used for every check below was started as
  `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100` (section 3, item 7) and stopped by PID at the end.

## 2. Results

### 2.1 Static checks, unit tests and build

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors |
| `npx eslint .` | 0 problems |
| `npx vitest run` | 32 files, **495 passed**, 0 failed (one assertion added, section 3) |
| `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build` | Succeeds in about 43 s; 371 static pages. First build: **4 Turbopack warnings** (sitemap traced the whole project); fixed, final build **0 warnings** |
| `npm audit --omit=dev` / `npm audit` | 0 vulnerabilities / 0 vulnerabilities |

### 2.2 End-to-end and accessibility (production build, desktop 1440x900 and phone Pixel 7 390x844)

| Run | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|
| 1 (as delivered by the packages) | 301 | **22** | 5 | 8 from the shared rate-limit bucket, 2 axe Level A failures, 4 parking-page defects or races, 4 out-of-date expectations, 2 board-row checks (newly enabled), 2 early-focus losses (A-03 on the phone, en and ms) |
| 5 (final build, final specs) | **321** | **0** | 7 | 328 tests, 5.6 min |

The 7 skips: the A-01 "first board row inside 664 px" check, kept as `fixme` on both projects because it still
fails (section 4, item 4), and 5 deliberate project-specific skips (calendar download on the phone, desktop-only
keyboard and width checks, the 1280x720 home check). No test was deleted, skipped or loosened to get green;
section 3 lists every spec change.

**Axe: 0 violations.** 49 scan call sites in the 10 specs (several loop over pages), on both projects. Every spec
now uses the shared tag list of `e2e/support/axe.ts` (wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa). Before this
round five specs left out `wcag21a`, and the shell spec's `withRules()` call replaced its tag set, so it ran one
rule only. The full list found one real Level A failure (section 3, item 1), now fixed.

Scripted accessibility checks on top of axe: reflow at 320 px with 112% and 125% text in light, dark and light
high contrast on 18 pages (108 loads, 0 sideways scroll); focus indicators measured in four themes (A-06, A-22).

### 2.3 Links (same approach as `docs/engineering/handoffs/integration.md`)

| Crawl | Result |
|---|---|
| Static HTML: seeds = every `<loc>` in `/sitemap.xml` (276, both languages) | **378 pages, 1,002 unique links, 0 broken, 0 missing anchors, 0 links through redirects** |
| Rendered in Chromium after hydration (sitemap plus 9 client-heavy pages: My journey with a saved flight, place and parked car; flight pages; board with `?dir=a`; search results; offline) | **285 pages, 1,547 unique links, 1,071 targets, 194 fragment links, 0 broken, 0 missing anchors, 0 redirected** |
| Search index: every document in `/en` and `/ms/search/index.json` | **434 documents, 308 pages, 170 anchors, 0 broken, 0 missing** |
| Canonical and hreflang (E-14) on every sitemap URL | 276 of 276 name themselves canonical with `en` and `ms` alternates (through the `Link` header; see E-14) |

Crawlers send a fresh `x-e2e-client-ip` per request so the per-route rate limits cannot show up as broken links.
Scripts: the integration round's `crawl.py` and `crawl-rendered.cjs`, plus a search-index check, run from the
session scratch folder (not in the repository).

### 2.4 Lighthouse mobile (3 runs each, median; before = `docs/qa/performance.md`, 18 November)

Same tool and settings as the baseline (`tools/lh.js`: Lighthouse 13.6, Moto G Power emulation, simulated slow 4G,
4x CPU), on a shared 4-vCPU container with nothing else running. Raw summaries: `docs/qa/lighthouse-after/`.

| Page | Performance before → after (runs) | LCP before → after | TBT before → after | CLS before → after | KB before → after | Requests before → after |
|---|---|---|---|---|---|---|
| `/en` | 56 → **90** (89/90/90) | 4.8 s → **1.2 s** | 1,391 → **421 ms** | 0 → 0 | 701 → 607 | 45 → 38 |
| `/ms` | 65 → **91** (90/91/91) | 1.3 → 1.2 s | 1,978 → **385 ms** | 0.161 → **0** | 703 → 609 | 45 → 38 |
| `/en/kul` | 78 → 80 (78/81/80) | 1.1 → **4.4 s** (1.1/4.4/4.4) | 992 → 272 ms | 0 → 0.003 (0.234 in run 1) | 768 → 619 | 64 → 38 |
| `/en/kul/flights` | 81 → 91 (91/93/74) | 1.1 → 1.1 s (4.4 in run 3) | 790 → 360 ms | 0 → 0.003 | 676 → 600 | 51 → 35 |
| `/en/kul/map` | 68 → 74 (76/74/74) | 4.4 → **4.6 s** | 679 → 393 ms | 0.003 → 0.003 | 686 → 630 | 51 → 37 |
| `/en/kul/transport` | 89 → 93 (76/93/93) | 1.3 → 1.2 s | 429 → 324 ms | 0 → 0.003 | 720 → 622 | 56 → 36 |
| `/en/guides` | 91 → 94 (94/96/93) | 1.1 → 1.1 s | 391 → 293 ms | 0 → 0 | 606 → 571 | 43 → 35 |
| `/en/concierge` | 91 → 93 (93/95/93) | 1.1 → 1.1 s | 612 → 311 ms | 0 → 0 | 597 → 717 | 40 → 42 |
| `/en/journey` | 64 → **96** (96/96/96) | 4.5 → **1.1 s** | 845 → 233 ms | 0 → 0 | 577 → 556 | 38 → 33 |

Accessibility is 100 on all nine pages in every run. SEO is 66 by design (the prototype sends `noindex`).

Against the brief: performance 95 or more on **1 of 9** pages (`/en/journey`); TBT 200 ms or less on **0 of 9**
(233 to 421 ms, 2 to 5 times lower than before); LCP 2.5 s or less on 7 of 9 (not `/en/kul` and the map, where the
prerendered body is still revealed by React's `$RC` script after the fallback); CLS 0.1 or less on 9 of 9 medians
(one `/en/kul` run 0.234). Budgets: first-load JavaScript for `/en` 274.8 KB gzip against 250 (fail, and up from
263.0); guidance pages 571 and 622 KB against 500 (fail); 40 requests or fewer on 8 of 9 (`/en/concierge` 42).

Other production measurements (Playwright, Pixel 7 unless stated):

| Measure | Result |
|---|---|
| Interaction latency at 4x CPU, worst per run (3 runs) | Board typing "MH" **56/64/64 ms**; home journey mode **136/136/120 ms**; board Departures/Arrivals **360/320/440 ms**; home airport switcher open and close **296/280/328 ms**; `/en/kul` switcher **320/320/288 ms** (target 200) |
| First-load JavaScript, gzip (build manifests, same script as performance-08) | `/en` 274.8 KB (was 263.0); flight page 294.7 (275.3); board 281.7 (267.4); corporate 258.5 (250.3); zod and the content schemas still in a 35.4 KB shell chunk on all 39 routes |
| HTML, gzip | `/en` 71 KB (was 78); board 55 (60); journey 50 (68); concierge 52 (57); content pages 52 to 75 (target 40) |
| Fonts on the home page | 122 KB: Hanken Grotesk 34.7, Fraunces 67.3 (preloaded, `font-display: optional`), Geist Mono 23.1; italic dropped (was 206 KB) |
| RSC prefetches per mobile load, 15 pages | 2 to 5 (was 8 to 24); desktop board 3 prefetches, 44 KB (was 39, 235 KB) |
| Service worker, first visit to `/en` | 61 requests, 710 KB, `/en` fetched twice, Cache Storage 1.8 MB (was 138 requests, 1.07 MB, `/en` three times, 2.5 MB) |
| Desktop CLS (2 loads each) | `/en` 0.002, `/ms` 0.001, `/en/kul` 0.01 (0.30 to 0.37 before the fix in section 3), `/en/concierge` 0 |

## 3. Regressions and defects found, and what was changed

Product code (each the smallest change that fixes it; every edited line carries a "verification round" comment):

1. **Phone bar "Journey" link failed WCAG 2.5.3 (Level A) once anything was saved.** The visible text read "1Journey"
   (badge before label, no space) and the name was "My journey: 1 saved item". Found only once the phone specs used
   the full tag list. `src/components/shell/mobile-bar.tsx`: label first in the DOM (the icon keeps its place with
   `order-first`), a space between them, and a new `shell.bottomBar.journeyCount` string in `src/lib/i18n/en.ts`
   and `ms.ts` ("Journey: 1 saved item" / "Perjalanan: 1 item disimpan"). Axe clean in both languages; screenshots
   show the bar unchanged.
2. **`/en/kul/parking` scrolled sideways (439 px at 320 px, 125% text) and clipped the 7-day column** (C's new price
   matrix, as A reported). `src/components/parking/parking-price-matrix.tsx`: the `overflow-hidden` card is now the
   existing `TableScroll` region. 108 reflow loads at 320 px: 0 sideways scroll.
3. **The home page shifted by CLS 0.16 (en) and 0.18 (ms) when a flight was saved** (A-08). The flag script and the
   `saved-flight-size` class existed, but no CSS used either, so nothing was reserved. `src/app/globals.css`: the
   reserved height by breakpoint, language and text size, measured on this build. Now CLS 0 in both languages, card
   at 273 to 478 px at 390x844, above the journey modes.
4. **The concierge tagged outlet facts "Official" from a magazine report** (the new duty-free answer, B-08), against
   D-01's rule. `src/lib/concierge/engine.ts`: outlet statements take Official only when an authoritative source
   backs them (`isAuthoritativeSource`). `engine.test.ts` asserts it (failed before the fix).
5. **Build warnings: the sitemap's route-folder walk traced the whole project** (1,187 files, 1,081 outside
   `node_modules`) into the server output (E-15). `src/lib/seo/site-routes.ts`: `turbopackIgnore` on the four
   file-system calls (the sitemap is prerendered). 0 warnings; sitemap byte-identical (276 URLs); 168 files traced.
6. **Desktop `/en/kul` CLS 0.30 to 0.37** (E-02 not met for the overview): its own Suspense fallback painted the
   footer in view, then the prerendered body pushed it off. `src/app/[lang]/[airport]/page.tsx`: the fallback is
   `min-h-dvh`. Now 0.01.

Test and CI harness (no test removed, skipped or made weaker):

7. **Rate limits locked parallel tests out** (8 failures: flight pages and the codeshare check answered 429). With no
   trusted client address configured, every visitor shares one bucket (60 in a burst, then 1 a second, for flight
   pages and the board feed), as `docs/engineering/handoffs/platform.md` documents. The e2e server is now configured
   like production: `playwright.config.ts` sends a per-worker `x-e2e-client-ip`, the managed `webServer` sets
   `TRUSTED_CLIENT_IP_HEADER`, and so does the CI e2e step
   (`.github/workflows/malaysia-airports-ci.yml`). Section 4 lists the deployment risk.
8. **CI would have skipped the C-06 status-code test** (it skips when `PLAYWRIGHT_BASE_URL` is set without
   `E2E_STATUS_CODES`). The CI e2e step now sets `E2E_STATUS_CODES: '1'`.
9. **Axe tag lists**: 7 specs now import the shared list; the shell spec no longer overrides it with `withRules()`.
10. **Expectations that predated other packages' content changes:** 22 facilities, not 20 (D-02 added two Fast Track
    records); the Long Term Car Park row locator anchored and the warning text updated to D-06's rule wording; the
    A-24 test now fails only when a citation title reads the same on the English page and is not marked `lang="en"`
    (D-03 translated this prototype's own source titles, which must not be marked English).
11. **Timing races in tests**: A-24 and A-30 read with non-waiting calls (`count()`, `allTextContents()`) while React
    still holds the page body in its hidden segment; both now wait for the element first (A-30 failed 4 of 8 phone
    repeats before, 16 of 16 passed after). The A-03 test waits for the overview to load before using its search, as
    its first half already did; the early-input loss it hit is a product issue (section 4, item 3).
12. **A-01 board-row test**: enabled, then returned to `fixme` with the measured values (864 px on the phone
    project, 893 px on the desktop project, at 390x664) because the criterion is not met.

## 4. Open issues, ranked

1. **Mobile performance target not met** (E-01, E-02, E-03, A-09). Lighthouse 74 to 96 (1 of 9 pages at 95), TBT
   233 to 421 ms everywhere; LCP 4.4 to 4.6 s on `/en/kul` and the map because their prerendered body is revealed
   by `$RC` after a page-level Suspense fallback; first-load JavaScript grew to 274.8 KB on `/en` (zod, the content
   schemas and the demo generator are still in the shell: hand-offs from E to A, B and D). As configured, the CI
   Lighthouse step (`lighthouserc.json`) will fail.
2. **Interactions over 200 ms at 4x CPU** (A-09, B-06): airport switcher open and close 280 to 328 ms, board direction
   switch 320 to 440 ms. Board typing (56 to 64 ms) and the journey modes (120 to 136 ms) are within target.
3. **Input before hydration is lost on airport pages.** `AirportFlightTools` and the bottom bar render inside Suspense
   fallbacks that React replaces instead of hydrating (they read `useSearchParams` and `usePathname`). On `/en/kul` at
   4x CPU, text typed right after DOMContentLoaded was lost in 5 of 6 runs and focus dropped (on `/en`, 6 of 6
   kept). A Menu tap on the phone bar was lost once in 8 repeats under load, because the early-tap recorder stops
   at hydration while the bar's buttons are swapped in later. Fix as recommended at integration: read URL state with
   `useSyncExternalStore` so these trees hydrate.
4. **A-01 not complete**: the first board row is at 864 px at 390x664 (target 664), under the lead, direction tabs,
   search, status chips, demo banner and table heading (B's board toolbar). The English flight-page h1 is at 201 px
   (target 200).
5. **Rate limiting depends on deployment configuration.** Without `TRUSTED_CLIENT_IP_HEADER` or `TRUSTED_PROXY_HOPS`,
   all visitors share one bucket: about 60 flight-page or board-feed requests in a burst, then one a second, for the
   whole site. Make the server log a warning or refuse to start in production without it, and add both variables to
   the deployment checklist.
6. **Hand-offs between packages not done** (these keep 14 items partial): B-01 status lines and queue estimates on the
   home notice strip and KLIA overview (A); B-09 home search still on the browser generator (A); B-15 concierge entry
   in the phone Search sheet (A); C-05 home shop strip still offers "Open now" (A); C-06 `ensureStatic` on the
   flights page (B); D-02 Fast Track on the KLIA overview (A); D-05 the full "not verified" block still on parking,
   facilities and transport (C); D-08 transit steps reading the Aerotrain notice (C); D-09 Malay airport names:
   the `<title>` and h1 of every Malay airport overview are English, and English place names remain on `/ms`,
   `/ms/airports` and `/ms/notices` (A); D-13 the home arrival rule (A); A-21 page titles still differ from the
   section nouns ("Departures and arrivals", "Getting to and from KLIA"); E-11, E-14 and E-17 adoption by page
   owners.
7. **Density and weight**: A-14 chips not reduced (Facilities 23 provenance tags, 23 source toggles, 36 "not
   published" mentions at 390 px, against about 21, 21 and 27 before; 8 to 9 type sizes); E-12 service-worker first
   visit 61 requests and 710 KB, `/en` downloaded twice, Cache Storage 1.8 MB; E-11 HTML 50 to 75 KB gzip.
8. **Low**: E-09 the enforced CSP still allows inline script (report-only policy in place); flight-route 404s send
   `public, max-age=300` (page 404s are within E-22's 60 s); every page's `Link` header lists the canonical URL three
   times; D-14 reading level about grade 9.5 and ease 50.5 by a scripted estimate, with several notes over 25 words;
   the saved-flight card and flight summary repeat the boarding time ("Board from 10:50 10:50"); Geist Mono still
   loads on the home page (23 KB); the WebKit phone project and the CI workflow have not run (E-06).
9. **Needs MAHB or partner data (out of scope)**: airline assistance rules (D-04), the Immigration Department's
   wording for departing citizens (D-07), taxi counter, rail entrance and e-hailing places on the map (C-08), the
   Fast Track price, hours and seller (D-02), parking tariff and dated booking link (C-01), and the rest of the
   backlog's OOS list.

## 5. Acceptance, per P0 and P1 item

Status: **V** verified on the production build, **NV** not verified (criterion not fully met or not observable here),
**R** regressed. "e2e" means a named Playwright test passed in the final run on both projects unless stated.

| Count | P0 (48) | P1 (53) | All (101) |
|---|---|---|---|
| Verified | 33 | 40 | 73 |
| Not verified | 14 | 13 | 27 |
| Regressed | 1 | 0 | 1 |

### Package A

| ID | P | Status | Evidence (production build) |
|---|---|---|---|
| A-01 | P0 | NV | Compact bar 56 px and no full banner on 9 sub-pages x 3 viewports x 2 languages (54); h1 at 184 px, except the English flight page at 201 px; at 125% text the h1 is clear of the bar on 18 of 18; banner kept on the overview. First board row 864 px at 390x664 (target 664). e2e first-screen tests run; board-row test is `fixme` |
| A-02 | P0 | V | e2e "A-02" with the full tag list (includes label-content-name-mismatch) on `/en/kul`, `/en/kul/flights`, `/ms/kul/map`, `/en/concierge`; shared tags now in every spec |
| A-03 | P0 | V | e2e "A-03" (topic shows site results and "See all"; Enter opens search; route opens search; one exact flight number opens the flight; en and ms) |
| A-04 | P0 | V | e2e "A-04" (every phone preview row has a demo marker in view; narrow banner one line, at most 48 px) |
| A-05 | P0 | V | e2e "A-05" (focus on the new h1 after 3 client navigations) |
| A-06 | P0 | V | Active option: 2 px focus-colour outline at 6.92, 7.95, 9.47 and 11.06:1 against the list and 5.68 to 9.68:1 against the option (light, dark, light HC, dark HC); field ring in e2e and in a dark-theme screenshot |
| A-07 | P0 | V | e2e "A-07" (Subang tiles say not published and lead to an honest state); `sections.test.ts` |
| A-08 | P0 | V | After fix 3: CLS 0 in en and ms (was 0.16 and 0.18); card at 273 to 478 px above the modes at 390x844 with status, terminal, gate, arrive-by and next step (screenshot); e2e "A-08" |
| A-09 | P0 | NV | TBT `/en` 421 ms, `/ms` 385 ms (target 200); switcher open and close 280 to 328 ms; journey mode 120 to 136 ms; early taps on the home kept (e2e, 6 of 6 typing runs); overview early input lost (section 4, item 3) |
| A-10 | P0 | V | CLS 0 (mobile) and 0.001 to 0.002 (desktop) on `/en` and `/ms`, 3 runs each, with and without Fraunces; Fraunces preloaded; italic removed; home fonts 122 KB. Geist Mono still loads on the home page |
| A-11 | P0 | V | e2e "A-11" (320x568 at 125%: header and bar give way); h1 clear of the bar at 125% on 18 of 18 |
| A-12 | P0 | V | `search.test.ts` first results for the listed queries, including "fast track" and "laluan pantas" to the Fast Track record; "Accessible parking: not published yet" result seen in the palette |
| A-13 | P0 | V | 9 section tabs fit with none clipped at 1280, 1440 and 1920 in en and ms; e2e Malay bottom-bar labels on one line at 360 px |
| A-14 | P0 | NV | At 390 px: Facilities 23 provenance tags, 23 source toggles, 36 not-published mentions; Transport 10, 10 and 26 (evidence before: about 21, 21, 27 and 22). Target 40% fewer. 8 to 9 type sizes |
| A-15 | P1 | V | e2e "A-15" (desktop header and phone menu); seen in the desktop screenshot |
| A-16 | P1 | V | After fix 2: 18 pages at 320 px, 112% and 125%, 3 themes (108 loads), 0 sideways scroll; e2e "A-16" |
| A-17 | P1 | V | One airport chooser in the home first screen; Arriving switches the search to arrivals with "Search departures instead" (screenshot) |
| A-18 | P1 | V | Arriving shows "Before you land": MDAC within three days, free on the official portal, Official tag (screenshot); Malay "Sebelum mendarat" |
| A-19 | P1 | V | 2 to 5 RSC prefetches per mobile load on 15 pages; desktop board 3 prefetches, 44 KB; no prefetch on save-data, 2g or 3g (`locale-link.tsx`) |
| A-20 | P1 | V | First notice at 374 px at 390x664 on `/en/kul`; `preview-filter.test.ts` |
| A-21 | P1 | NV | `sections.test.ts` passes for nav and tabs, but page titles still differ from the section nouns ("Departures and arrivals", "Getting to and from KLIA"); B, C and D hand-offs open |
| A-22 | P1 | V | Banner link focus ring 3 px at 11.1:1 in all four themes |
| A-23 | P1 | V | e2e "A-23" ("/" alone does nothing; Ctrl+K opens) |
| A-24 | P1 | V | 138 Malay pages: 0 English citation titles without `lang="en"`; e2e "A-24" (updated for translated titles) |
| A-25 | P1 | V | One term ("Concierge") in `ms.ts` and the concierge dictionary; native sign-off is OOS-14 |
| A-26 | P1 | V | `/en/airports` at 390x844: last used (Penang) at 372 px, KLIA T1 at 438, T2 at 502, 56 to 58 px tall, above the first filter (618 px) |
| A-27 | P1 | V | e2e "A-27" (each preview row one link, at least 44 px, at 360 px and 125%) |
| A-28 | P1 | V | Demo note "These flights are simulated. Do not use them to plan travel." in both dictionaries |
| A-29 | P1 | V | e2e commerce "honours the home page filters" |
| A-30 | P1 | V | e2e "A-30" (BreadcrumbList matches the visible trail on `/en/kul/parking`) |
| A-31 | P1 | V | Code: `secure` added on https (`language-switch.tsx`); not observable over local http |

### Package B

| ID | P | Status | Evidence |
|---|---|---|---|
| B-01 | P0 | NV | Status lines with "No disruption reported in our sources" on the flight page and transit, demo queue estimates on the flight page; not on the home notice strip or the KLIA overview (A hand-off) |
| B-02 | P0 | V | `journey.test.ts` (check-in close + 1 min, boarding, departure + 1 min, landed, cancelled) |
| B-03 | P0 | V | e2e "answers first on a 360 px phone" (en and ms, 100% and 125%); screenshot: next step and gate in the first screen |
| B-04 | P0 | V | e2e Follow with e-mail and the no-notifications alternatives; delivery to a closed browser is OOS-10 |
| B-05 | P0 | V | e2e board rows labelled in view on `/en/kul`, `/ms/kul`, `/en/pen` boards, and the flight values |
| B-06 | P0 | NV | Board keystrokes 56 to 64 ms at 4x CPU; board direction switch 320 to 440 ms (target 200); row cap e2e |
| B-07 | P0 | V | Empty state in server HTML (e2e); with a saved flight CLS 0.036 (mobile) and 0.007 (desktop), 2 loads each; Lighthouse `/en/journey` LCP 1.1 s |
| B-08 | P0 | V | API: fare (KLIA Ekspres RM 55 until 31 December, Estimated), AirAsia to Terminal 2, Fast Track (en and ms), duty free, Aerotrain status, how early, departing immigration and step-free each lead with a direct statement; outlet tag fixed (section 3, item 4) |
| B-09 | P0 | NV | Board and flight page keep last-known data and fail clearly (e2e); home search and previews still use the browser generator (A hand-off); official feed is OOS-01 |
| B-10 | P0 | V | e2e "says when the scheduled time has changed, in words" |
| B-11 | P0 | V | e2e "My needs adds the assistance step and step-free map links"; control also on `/accessibility` |
| B-12 | P0 | V | `journey.test.ts` card and timeline agree |
| B-13 | P0 | V | Flight page links `shop-dine?gate=T1-G10&t=T1`, `parking?t=T1&from=…`, `transport?t=T1`; hand-luggage and lounge toggles present; optional Fast Track step |
| B-14 | P0 | V | Codeshare 308 to the operating flight; malformed, oversized and unknown ids 404 in 1.3 KB; valid page `s-maxage=60` |
| B-15 | P1 | NV | Privacy line and field in server HTML and CLS at most 0.05 (e2e); concierge entry in the phone Search sheet not added (A hand-off) |
| B-16 | P1 | V | e2e "leads with flights still to leave" |
| B-17 | P1 | V | `journey.test.ts` meeting kind; pick-up point and fee need MAHB data |
| B-18 | P1 | V | e2e pause and resume, announced |
| B-19 | P1 | V | e2e "announces a change to a saved flight once" (passes once the rate-limit harness is fixed) |
| B-20 | P1 | V | e2e question field in view after answers at 1280x800 and 390x844 |
| B-21 | P1 | V | Flight number in lining figures; route stated once above the status card (screenshot). The h1 is not set to tabular figures |

### Package C

| ID | P | Status | Evidence |
|---|---|---|---|
| C-01 | P0 | V | e2e matrix first, warning in its row, dates beside the booking link, matrix in the first phone screen; reflow fixed (section 3, item 2). Tariff and deep link are OOS-03 |
| C-02 | P0 | V | Coupon-counter warning under the lead and beside taxi and e-hailing (screenshot, en and ms); coupon taxi listed; ticket link to kliaekspres.com; e2e "C-02" |
| C-03 | P0 | V | e2e verdict card under the form, within one phone screen, announced |
| C-04 | P0 | V | e2e "C-04" and `map-logic.test.ts` |
| C-05 | P0 | NV | Shop and dine page drops filters that cannot match (e2e); the home strip still offers "Open now" (A hand-off) |
| C-06 | P1 | NV | e2e on `next start`: 39 airports x 7 sections plus overview, 200 or 404 on the first and repeat request with a "Page not found" title. Flights left out until B adds `ensureStatic` |
| C-07 | P1 | V | e2e nursing room placeholder reached in two interactions |
| C-08 | P1 | NV | Named level change, immigration and customs (e2e); route cannot end at the taxi counter, rail entrance or e-hailing pick-up (map places need sources) |
| C-09 | P1 | V | e2e and `map-logic.test.ts` unique option labels |
| C-10 | P1 | V | e2e heading order |

### Package D

| ID | P | Status | Evidence |
|---|---|---|---|
| D-01 | P0 | V | `content.test.ts` source policy and `validateAllContent()`; the concierge outlet tag now follows the same rule (section 3, item 4) |
| D-02 | P0 | NV | Records per terminal with "Not published" fields; search, concierge (en and ms), flight step and legacy 308s to `#kul-t1-fast-track` and `#kul-t2-fast-track` all work; not shown in the KLIA overview services area (A hand-off); price, hours and seller need MAHB data |
| D-03 | P0 | V | 138 Malay pages: none of the audited English strings in the main content |
| D-04 | P0 | NV | Hub lists missing facts with request channels (e2e); airline assistance rules not added (need airline data) |
| D-05 | P0 | NV | About this prototype lists gaps once per airport (e2e); the full block is still on parking, facilities and transport (C hand-off) |
| D-06 | P0 | V | Preferred Parking warning stated as a rule ("Staying more than a day? Use the Long Term Car Park"); source policy in `content.test.ts`. Brand and legal review OOS-08 and OOS-14 |
| D-07 | P0 | NV | A departing note for citizens is in the guide, timeline and concierge, but it says the rules are not published: the Immigration Department's own wording is missing |
| D-08 | P1 | NV | Title without "Planned:", accessible alternative stated, clock tests pass; transit steps do not yet read the notice (C hand-off) |
| D-09 | P1 | NV | Malay airport overview titles and h1 English on all 39 (`/ms/pen`: "Penang International Airport"); English place names on `/ms`, `/ms/airports`, `/ms/notices` (A hand-off) |
| D-10 | P1 | V | Clock tests at 2026-12-31T23:00, 2027-01-01T00:10 and 2027-01-15 in `content.test.ts` |
| D-11 | P1 | V | e2e "no map link while toilets are unpublished" |
| D-12 | P1 | V | `content.test.ts` (ISO dates or undated, flags records older than 12 months) |
| D-13 | P1 | NV | Transit planner reads `TRANSIT_ASSUMPTIONS`; the home "be at the airport by" line does not read `ARRIVAL_TIME_RULE` (A hand-off) |
| D-14 | P1 | NV | Scripted estimate on `/en/guides/immigration-customs`: grade 9.5, reading ease 50.5 (targets 9 and 55); several per-airport notes over 25 words |
| D-15 | P1 | V | e2e "Help puts a tappable Malaysia Airports number in the first phone screen" |

### Package E

| ID | P | Status | Evidence |
|---|---|---|---|
| E-01 | P0 | NV | Lighthouse 74 to 96 (section 2.4); budgets enforced in `lighthouserc.json` and CI, which would fail today |
| E-02 | P0 | NV | Root `loading.tsx` removed; desktop CLS at most 0.01 on the four pages (after fix 6); LCP 4.4 s on `/en/kul` and 4.6 s on the map; `$RC` reveals remain on static pages |
| E-03 | P0 | R | First-load JS `/en` 274.8 KB gzip (was 263.0, target 250); content pages 257 to 282 (target 170); zod and content schemas still in the shell |
| E-04 | P0 | V | Declared 5,000 bytes: 413; 50 MB chunked stream: 413, server RSS unchanged (749 MB before and after) |
| E-05 | P0 | V | One trusted address with rotating `X-Forwarded-For`: 200 x 10, then 429 |
| E-06 | P0 | NV | Workflow, Dependabot, shared axe tags and audit gate exist; two CI gaps fixed (section 3, items 7 and 8); not run in CI here, WebKit project not run locally |
| E-07 | P0 | V | `text/plain` 415, look-alike JSON type 415, `Sec-Fetch-Site: cross-site` 403, other origin 403, same origin 200 |
| E-08 | P0 | V | Per client: `/api/flights` 429 from request 61 of 300, `/api/health` from 11, flight pages from 61; edge rules in `docs/engineering/edge/` (deployment OOS-11) |
| E-09 | P1 | NV | Report-only policy with the script hash and `require-trusted-types-for 'script'` reporting to `/api/csp-report` (204); enforced policy still allows `'unsafe-inline'` |
| E-10 | P1 | V | `max_tokens` 240, question redacted in its own block with tags escaped, spend caps and breaker in `rate-limit.ts`; red-team cases in `server.test.ts` |
| E-11 | P1 | NV | No corporate dictionary keys on passenger pages; HTML 50 to 75 KB gzip (target 40) |
| E-12 | P1 | NV | First visit 61 requests, 710 KB, `/en` fetched twice, Cache Storage 1.8 MB (targets 60, 600 KB, once, 1 MB) |
| E-13 | P1 | V | `security.md` sections carry "Verified against the code on 21 November 2026"; cache names `ma-v1-pages`, `ma-v1-static` as documented |
| E-14 | P1 | NV | 276 of 276 sitemap URLs carry canonical and both alternates, but only in the `Link` header (canonical repeated); `pageMetadata` not adopted by pages |
| E-15 | P1 | V | Sitemap 276 URLs (was 240); `seo.test.ts` compares it with the routes |
| E-16 | P1 | V | Fast Track 308s to the record anchors (present on the page); Wi-Fi and KLIA car rental 307; Penang car rental 308 to `#transport-pen-car-rental` (present) |
| E-17 | P1 | NV | `/api/metrics` and the store exist; pages have not adopted the measurement attributes and the privacy text (hand-offs) |
| E-18 | P1 | V | `storage.test.ts` and `locale.test.ts` (tampered `href` dropped; only https, mailto and tel pass) |
| E-19 | P1 | V | Out-of-range date 400; repeated `airport` or `dir` 400; unknown `/api/*` JSON 404; HEAD 200 |
| E-20 | P1 | V | `npm audit --omit=dev` and `npm audit`: 0 |
| E-21 | P1 | V | `/api/health` returns `{"status":"ok","build":"…"}` only |
| E-22 | P1 | V | `/en/no-such-page`, `/no-such-file.txt`, `/en/zzz`: 404 with `s-maxage=60`. Flight-route 404s use `public, max-age=300` (section 4, item 8) |
| E-23 | P1 | V | `import 'server-only'` in `rephrase.server.ts` and `knowledge.server.ts` |
| E-24 | P1 | V | One `Intl.NumberFormat` per language cached in `translate.ts` |

## 6. Files changed in this round

`src/lib/seo/site-routes.ts`, `src/components/shell/mobile-bar.tsx`, `src/lib/i18n/en.ts`, `src/lib/i18n/ms.ts`,
`src/components/parking/parking-price-matrix.tsx`, `src/app/globals.css`, `src/app/[lang]/[airport]/page.tsx`,
`src/lib/concierge/engine.ts`, `src/lib/concierge/engine.test.ts`; `e2e/shell.spec.ts`, `smoke.spec.ts`,
`commerce.spec.ts`, `concierge.spec.ts`, `flights.spec.ts`, `map.spec.ts`, `transport.spec.ts`;
`playwright.config.ts`; `tsconfig.json`; `../.github/workflows/malaysia-airports-ci.yml`; new:
`docs/qa/lighthouse-after/` and this file.

## 7. How to reproduce

```bash
npx tsc --noEmit && npx eslint . && npx vitest run
NEXT_PUBLIC_SITE_URL=http://localhost:3100 APP_VERSION=$(git rev-parse --short HEAD) npx next build
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100 &   # stop it by its PID afterwards
npx playwright test --trace off                                     # reuses the server on 3100
```

---

# Round two

Owner: release and verification. Date: 21 November 2026. Scope: the second fix round
(`docs/qa/fixes/round2-performance.md`, `docs/qa/fixes/round2-handoffs.md`) checked together on a production build
(`NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build`, served by
`TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100`), every P0 and P1 item that round one left
not verified or regressed re-checked against its acceptance criterion, and every item the two round-two logs
claim checked again. Round one above is unchanged.

**Result:** types, lint, 503 unit tests, the build (0 warnings), `npm audit`, **348 end-to-end tests (0 failed)**,
the axe scans (0 violations) and the link crawls (0 broken links, 0 missing anchors) all pass on the final build.
Of the 101 P0 and P1 items, **85 are verified** (was 73), **16 are not verified** (was 27) and **none has
regressed** (E-03 moved from regressed to not verified). Three product defects were found and fixed (section
R3): one from before this round that round two's log described as intended (canonical `Link` headers copied
between pages and growing with every regeneration), one regression from round two (flight-page heading pushed to
244 px on phones) and one gap in a claimed hand-off (D-09, the airport overview board in English on `/ms`). Mobile
Lighthouse is 95 or more on 8 of 9 pages (was 1 of 9); TBT is 200 ms or less on 2 of 9; `/en/kul/transport`
has an LCP of 4.3 s because its body is still revealed by `$RC` (section R5, issue 1).

## R1. Clean-up before the checks

- No server was listening on ports 3211 or 3212 and no process from this checkout was running; no `.next-r2*`
  folder existed and `tsconfig.json` and `next-env.d.ts` named only `.next` (the round-two engineers had cleaned up).
- For one before-and-after check (section R3, fix 1) a second build was made in `.next-v2check` and served on port
  3213, then stopped by PID; the folder was deleted and the two `.next-v2check` lines that build added to
  `tsconfig.json`, and its paths in `next-env.d.ts`, were restored. A server started without trust settings on
  port 3213 (rate limits, section R2.5) was also stopped by PID. Final state: only `.next`, nothing listening.
- Every check below ran on port 3100 with the trusted client header, stopped by PID at the end.

## R2. Results

### R2.1 Static checks, unit tests and build

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors (also after every change below) |
| `npx eslint .` | 0 problems |
| `npx vitest run` | 32 files, **503 passed**, 0 failed (round one 495) |
| `npm audit --omit=dev` / `npm audit` | 0 vulnerabilities / 0 vulnerabilities |
| `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build` | Succeeds, 369 static pages, **0 warnings**; 43 s from cold, 18 to 22 s for the three rebuilds after the fixes |

### R2.2 End-to-end and accessibility (production build, desktop 1440x900 and phone Pixel 7 390x844, `--trace off`)

| Run | Build | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|---|
| 1 | As delivered by round two | 344 | 0 | 6 | 350 tests, 5.9 min |
| 2 | After fixes 1 and 2, two tests added | 348 | 0 | 6 | 354 tests, 6.1 min |
| 3 | After fix 3, one assertion added | 346 | **2** | 6 | My new D-09 assertion was too broad: it also matched a cited English source title ("AIP Malaysia: Aerodrome WMKP Penang International Airport", correctly marked English). Narrowed to the board's subtitle line, the line the defect was in; no existing assertion was changed |
| 4 (final) | Final build, final specs | **348** | **0** | 6 | 354 tests, 6.1 min |

The 6 skips are deliberate and project-specific: 5 as in round one (calendar download on the phone, two
keyboard-only and one wide-screen check on the phone, the 1280x720 home check on the phone) and the round-two
B-15 check on desktop (the Search sheet is a phone control). The A-01 board-row test, `fixme` after round one, runs
and passes on both projects. No test was deleted, skipped or loosened (section R3 lists the spec changes).

**Axe: 0 violations.** 50 scan call sites in 11 specs (several loop over pages), all with the shared tag list of
`e2e/support/axe.ts` (wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa), on both projects. Lighthouse accessibility is
100 on every one of the 27 runs. Scripted checks repeated on the final build: reflow at 320 px with 112% and 125%
text in three themes on 18 pages (108 loads, 0 sideways scroll); focus outline of the active search option 6.92 to
11.06:1 and the banner link ring 3 px at 11.1:1 in four themes (unchanged).

### R2.3 Links (same scripts as section 2.3; fresh client address per request)

| Crawl | Result (final build) |
|---|---|
| Static HTML from the 276 sitemap URLs | **438 pages, 1,154 unique links, 0 broken, 0 missing anchors, 0 links through redirects** (round one 378 pages, 1,002 links) |
| Rendered in Chromium after hydration (sitemap plus the 9 client-heavy pages) | **285 pages, 1,559 unique links, 1,071 targets, 206 fragment links, 0 broken, 0 missing anchors, 0 redirected** |
| Search index, `/en` and `/ms` | **434 documents, 308 pages, 170 anchors, 0 broken, 0 missing** |
| Canonical and hreflang on every sitemap URL | 276 of 276 name themselves canonical with `en` and `ms` alternates; **exactly one canonical per response on 276 of 276** after fix 1 (before it: 6 to 11 per page, growing); in the HTML `<head>` on 152 of 276 (home, airport overviews and sections), by the `Link` header only on the other 124 |

Both crawls were run twice, on the build as delivered and on the final build, with the same counts.

### R2.4 Lighthouse mobile (3 runs, median; `tools/lh.js`, Lighthouse 13.6, Moto G Power, simulated slow 4G, 4x CPU)

Before = round one (`docs/qa/lighthouse-after/`); after = this round, measured on the build with fixes 1 and 2
(fix 3 changes only the airport name text on Malay pages). Raw summaries: `docs/qa/lighthouse-round2/`. Shared
4-vCPU container with nothing else running.

| Page | Performance before → after (runs) | LCP before → after | TBT before → after (runs) | CLS before → after | KB before → after | Requests |
|---|---|---|---|---|---|---|
| `/en` | 90 → **97** (99/97/96) | 1.23 → 1.08 s | 421 → **204 ms** (116/204/221) | 0 → 0.003 | 607 → 576 | 38 → 40 |
| `/ms` | 91 → **96** (94/98/96) | 1.23 → 1.09 s | 385 → **227 ms** (297/177/227) | 0 → 0.025 | 609 → 578 | 38 → 40 |
| `/en/kul` | 80 → **96** (94/96/96) | **4.38 → 1.07 s** | 272 → 233 ms (283/233/231) | 0.003 → 0.003 | 619 → 626 | 38 → 45 |
| `/en/kul/flights` | 91 → **95** (95/95/95) | 1.07 → 0.92 s | 360 → 257 ms (257/272/249) | 0.003 → 0.003 | 600 → 571 | 35 → 39 |
| `/en/kul/map` | 74 → **97** (97/94/97) | **4.57 → 1.07 s** | 393 → 201 ms (201/285/194) | 0.003 → 0.003 | 630 → 606 | 37 → 41 |
| `/en/kul/transport` | 93 → **81** (81/94/79) | 1.22 → **4.27 s** (4.27/1.07/4.38) | 324 → 291 ms (248/291/294) | 0.003 → 0.003 | 622 → 597 | 36 → 40 |
| `/en/guides` | 94 → **97** (97/98/96) | 1.07 → 1.07 s | 293 → **192 ms** (192/159/237) | 0 → 0 | 571 → 548 | 35 → 38 |
| `/en/concierge` | 93 → **95** (93/96/95) | 1.07 → 0.92 s | 311 → 268 ms (310/213/268) | 0 → 0 | 717 → 690 | 42 → 45 |
| `/en/journey` | 96 → **98** (97/98/98) | 1.06 → 0.92 s | 233 → **171 ms** (196/166/171) | 0 → 0 | 556 → 527 | 33 → 36 |

Against the brief: performance 95 or more on **8 of 9** medians (was 1 of 9; not `/en/kul/transport`); TBT 200 ms
or less on **2 of 9** (guides 192, journey 171; `/en` 204 and the map 201 just over; was 0 of 9); LCP 2.5 s or
less on 8 of 9 (not transport); CLS 0.1 or less on 9 of 9. Budgets: first-load JavaScript for `/en` 232.6 KB gzip
against 250 (**pass**, was 274.8); guidance pages 548 to 597 KB against 500 (fail); 40 requests or fewer on 5 of 9
(`/en/kul` and `/en/concierge` 45, the map 41). The CI Lighthouse step (`lighthouserc.json`) would still fail on
TBT, on the transport LCP and on bytes.

Transport, diagnosed with `docs/qa/lighthouse/scripts/lhx.js` (summary in
`docs/qa/lighthouse-round2/diagnostics/`): the LCP element is the touts warning, which sits in a hidden segment
(`<div hidden id="S:5">`) revealed by React's `$RC` script; in the slow runs it painted about 300 ms after first
paint and after DOMContentLoaded, so the simulation places LCP after the scripts. Round two removed this pattern
from the overview, the board and the map only. A scan of all 276 sitemap URLs finds the `h1` inside such a
segment on **116**: guide topics (22) and help topics (22), corporate sub-pages (28), and shop and dine (18),
facilities, transport, parking and lounges (6 each) and transit (2). See section R5, issue 1.

Congested airport Wi-Fi profile (E-02; `lhx.js --profile=airport-wifi,250,1500,500,4`, 3 runs, summaries in
`docs/qa/lighthouse-round2/airport-wifi/`): `/en` LCP **2.55 s** (2.63/2.55/2.54; baseline 2.90), performance 82,
TBT 447 ms; board LCP **2.69 s** (2.69/2.69/2.66; baseline 2.76), performance 82. Target 2.5 s: not met (first
paint alone is 2.55 s on this profile).

### R2.5 Other production measurements (Playwright, Pixel 7 unless stated)

| Measure | Round one | Round two (final build) |
|---|---|---|
| Interaction latency at 4x CPU, worst per run (3 runs; `r2/inp.cjs` method) | Board typing 56/64/64; board Departures/Arrivals 360/320/440; home journey mode 136/136/120; home switcher 296/280/328; `/en/kul` switcher 320/320/288 ms | Board typing **40/80/40**; board direction **88/128/144**; home journey mode **152/104/104**; home switcher **136/144/160**; `/en/kul` switcher **168/192/128** ms: **every run under 200 ms** |
| Input before hydration (scripts delayed 2.5 s, 4x CPU, 6 loads per case) | `/en/kul` typing lost in 5 of 6 | `/en/kul` typing **0 of 6 lost**, Menu tap 0 of 6; board typing 0 of 6, Menu tap 0 of 6; every input landed before hydration, 141 to 363 ms after DOMContentLoaded |
| First-load JavaScript, gzip (build manifests, 41 routes) | `/en` 274.8; flight page 294.7; board 281.7; corporate 258.5 | `/en` **232.6**; `/en/kul` 233.4; board 235.9; map 236.6; transport 225.4; parking 229.4; concierge 223.3; guides 213.1; guide topic 213.0; corporate 211.5; **flight page 252.0** and **`/en/journey` 256.7** (the two over 250); framework 128.6 of every row |
| zod and the demo generator in client chunks | zod and content schemas in a 35.4 KB shell chunk on all 39 routes | zod in **0** client chunks; the demo flight generator (airline and route tables, 17.1 KB gzip chunk) still in the first load of **all 39** page routes |
| HTML, gzip | `/en` 71; board 55; journey 50; concierge 52; content pages 52 to 75 KB | `/en` 60.0, `/ms` 61.5, `/en/kul` 56.4, board 37.5, journey 37.2, concierge 37.2, airports 37.5; section pages 48.7 to 62.3; guides 43.7 to 54.4; help 54.9; corporate 45.7; **flight page 93.7** (target 40 for content pages) |
| Service worker, first visit to `/en` (E-12) | 61 requests, 710 KB, `/en` twice, Cache Storage 1.8 MB | 60 requests, **652 KB**, `/en` **twice**, Cache Storage **1,580 KB** (24 entries) |
| RSC prefetches per mobile load, 15 pages | 2 to 5; desktop board 3, 44 KB | **2 to 4**; desktop board 2, 26 KB; desktop home 2, 39 KB |
| Fonts on the home page | 122 KB | 122 KB (Hanken Grotesk 34.7, Fraunces 67.3, Geist Mono 23.1). Since fix 1 the two preloads are `<link rel="preload">` tags in the `<head>` instead of a `Link` header |
| CLS, home with and without Fraunces (A-10; 3 loads each) | 0 (mobile), 0.001 to 0.002 (desktop) | `/en` 0.003 and `/ms` **0.029** (mobile); `/en` **0.018** and `/ms` 0.015 to **0.023** (desktop). Cause, traced: the round-two status row's summary text arrives after hydration and wraps to two lines in Malay on a phone; on desktop a notice card in the strip grows by 20 px after hydration. Within every target (0.05 and 0.1); section R5, issue 11 |
| Desktop CLS (E-02, 2 loads each) | `/en` 0.002, `/ms` 0.001, `/en/kul` 0.01, concierge 0 | `/en` 0.018, `/ms` 0.023, `/en/kul` 0.011, concierge 0 |
| Saved flight on the home (A-08) / My journey (B-07) | CLS 0 / 0.036 mobile, 0.007 desktop | CLS **0** in en and ms, card 273 to 477 px (en) and 313 to 585 px (ms) / 0.036 mobile, 0.007 desktop |
| A-01 positions (9 sub-pages including the flight page x 3 viewports x 2 languages, after fix 2) | h1 184 px except the English flight page at 201; board row 864 px | **54 of 54**: compact bar at most 56 px, h1 at most **184 px**; at 125% text 18 of 18 headings clear of the bar; full banner on the overview only; first board row **614 px** (en) and 614 to 662 px (ms) at 360x800, 390x664 and 390x844 |
| Density at 390 px (A-14) | Facilities 23 tags, 23 source toggles, 36 "not published"; Transport 10, 10, 26; 8 to 9 type sizes | Facilities **8** tags, 21 toggles, 29 "not published", 8 type sizes; Transport **6**, 9, 17, **9** type sizes |
| Reading level, immigration and customs guide (D-14) | Grade 9.5, ease 50.5 | Grade 9.5, ease 50.5; 6 sentences over 25 words (targets 9, 55, none) |
| Rate limits without trust settings (server on port 3213 started without either variable) | All visitors in one bucket | One `[rate-limit]` warning in the start-up log (none on the configured server); one address: 200 x 60, then 429 from request 61; a second address straight after: 200; rotating forged addresses: 429 from request 551 of the rotation, about 600 in all (the site-wide ceiling, 10 x 60) |
| 404 caching (E-22) | Flight-route 404s `public, max-age=300` | Flight-route 404s `public, max-age=0, s-maxage=60`; page 404s `s-maxage=60` (`/en/no-such-page`, `/no-such-file.txt`, `/en/zzz`, `/en/lgk/map`) |
| CSP | Report-only with one hash | Report-only with **4** script hashes and `require-trusted-types-for 'script'`; enforced policy still `script-src 'self' 'unsafe-inline'` |

## R3. Defects found and fixed in this round

Each is the smallest change that fixes it, marked "verification round two" in the code, with a test that fails
without it.

1. **Canonical `Link` headers were copied between pages and grew without limit (pre-existing; round two's log
   called the header intended).** Every page answered with two `Link` headers: the canonical and hreflang set from
   `next.config.ts`, and a second one holding the same set **6 to 8 more times** plus the font preloads. Watched
   for 2.5 minutes, `/en/privacy` went from 8 to 9, 10 and 11 canonicals, one more each time the page was
   regenerated (`s-maxage=60`): the header grows by about 250 bytes a minute per busy page, without limit, until a
   CDN or proxy header limit rejects the response. Flight pages, which share one regenerated shell, named **other
   visitors' flights** as canonical (a request for `ak6336-20261121-d` answered with canonicals for
   `mh2626-20261118-d`, `mh184-20261121-d` and `mh2626-20261121-d`), which also discloses which flight pages others
   looked at. Cause, in Next.js 16.4: when React adds its own `Link` preload header (the fonts), the prerender stores
   the response's whole `Link` value, including the configured rules, in the regenerated page, and serving it adds
   the configured value again. Fix: `reactMaxHeadersLength: 0` in `next.config.ts`; React then puts the two font
   preloads in the HTML `<head>` and only the configured rules set `Link`. After: exactly one canonical on every
   page through three regeneration windows (3.7 minutes) and on 7 flight pages in a row; the e14 crawl finds 0
   pages with a repeated canonical (was 276); fonts still preloaded, home CLS within target (R2.5). Test:
   `platform.spec.ts` "a flight page names only itself as canonical, whichever flight pages were served before"
   (no preload entries in `Link`, one self-canonical per flight and section page). Run against a build without the
   fix (`.next-v2check`, port 3213) it failed on both projects; with it, it passes.
2. **The flight page's heading was at 244 px on phones (regression from round two).** The hand-offs engineer's
   outlet change (`globals.css` keeps four-item breadcrumb trails on phones so outlets keep "< Shops and food") also
   showed "< Flights" above the flight page's heading (Home, airport, Flights, flight is also four items), moving
   the `h1` from 184 px (the performance engineer's measurement) to 244 px in both languages and at all three
   viewports. A-01 requires 200 px or less; the A-01 e2e loop covers the section pages but not the flight page, so
   it was not caught. Fix: `src/app/[lang]/[airport]/flights/[flightId]/page.tsx` hides the trail on phones for
   this page only (`max-sm:[&_[data-page-breadcrumbs]]:hidden`); outlets keep their back link (screenshot checked).
   After: 184 px on 6 of 6. Test: `shell.spec.ts` "a flight page starts with its own heading on a phone" (3
   viewports x 2 languages).
3. **D-09 incomplete: the airport overview's board named the airport in English on Malay pages.** `/ms/kul` and
   `/ms/pen` showed "Kuala Lumpur International Airport" and "Penang International Airport" under "Berlepas", also
   in the board's accessible name ("Berlepas: Penang International Airport. Data demonstrasi."); the full board
   sent the English name in its server HTML on `/ms/*/flights` until hydration. `board-preview.tsx` and
   `flight-board-explorer.tsx` now pass the airport through `localizeAirport`. After: the Malay crawl (138 pages)
   finds none of the checked English names (Federal Territory, Penang, Malacca, Singapore, Kuala Lumpur
   International Airport) outside `lang="en"` (was 2 pages). Test: the `handoffs.spec.ts`
   D-09 test also checks the overview board's subtitle line on `/ms/pen`.

Corrections to the round-two logs, from these checks: the hand-offs log's statement that the `Link` header has "no
duplicate header" (item 8) was not true on any build checked here (fix 1); the performance log's flight-page `h1`
at 184 px did not survive the hand-offs round (fix 2); D-09 "done for the places listed" missed the overview board
(fix 3); "performance 95 or more on 5 of 5" holds for those five pages, but the brief's nine pages give 8 of 9.

Files changed: `next.config.ts`, `src/app/[lang]/[airport]/flights/[flightId]/page.tsx`,
`src/components/home/board-preview.tsx`, `src/components/flights/flight-board-explorer.tsx`; tests
`e2e/platform.spec.ts`, `e2e/shell.spec.ts`, `e2e/handoffs.spec.ts` (one test added to each of the first two, one
assertion block added to the D-09 test; nothing removed or relaxed); new `docs/qa/lighthouse-round2/` and this
section.

## R4. Acceptance, all 101 P0 and P1 items

| Count | P0 (48) | P1 (53) | All (101) |
|---|---|---|---|
| Verified | 39 (was 33) | 46 (was 40) | **85** (was 73) |
| Not verified | 9 (was 14) | 7 (was 13) | **16** (was 27) |
| Regressed | 0 (was 1) | 0 | **0** (was 1) |

The 73 items verified in round one stay verified: their named e2e and unit tests pass in the final run, and the
scripted checks above were repeated for those a round-two change could touch (A-06, A-08, A-10, A-13, A-16, A-17,
A-18, A-19, A-20 first notice at 374 px, A-22, A-26, B-07, B-21, C-02, E-05, E-08, E-22). Changes and
re-checks:

| ID | P | Round one → two | Evidence (final production build) |
|---|---|---|---|
| A-01 | P0 | NV → **V** | 54 of 54 combinations (R2.5), board row 614 px; e2e A-01 tests including the board row and the new flight-page test pass on both projects (after fix 2) |
| A-09 | P0 | NV → NV | Interactions all under 200 ms in 3 of 3 runs; 0 of 6 early inputs lost; early-tap e2e pass. **TBT `/en` 204 ms and `/ms` 227 ms** (target 200) |
| A-14 | P0 | NV → NV | Provenance tags −65% (Facilities) and −40% (Transport) meet the 40%; source toggles −9% and −10% do not; Transport shows 9 type sizes (at most 8) |
| A-21 | P1 | NV → **V** | Titles and h1 use the section nouns in both languages ("Flights" / "Penerbangan", "Transport to and from KLIA", "Transit and connections at KLIA", "Terminal map", "Shops and food"); `sections.test.ts` guards all eight sections |
| B-01 | P0 | NV → **V** | Overview: Aerotrain, train and shuttle, immigration lines with "No disruption reported in our sources as of 15:06; check the signs" and demo queue estimates (T1 5 and 12 min, T2 7 and 8 min); home strip row "Services at KLIA now"; flight page C30: "Aerotrain to the C gates: Planned from 28 Nov" in the gate step and immigration line with demo queue estimates; transit step; e2e B-01 |
| B-06 | P0 | NV → **V** | Board keystrokes 40 to 80 ms and direction switch 88 to 144 ms at 4x CPU, 3 runs; row cap e2e; cache tests in `providers.test.ts` and `time.test.ts` |
| B-09 | P0 | NV → NV | Board, flight page and home search show last-known data or an error with retry (e2e, including the new failing-feed test for the home search); but the generator is still in every route's client bundle and the home previews still compute flights in the browser, against "flights are served from the server ... (which also removes the generator from client bundles)"; chaos and contract tests not run in CI; official feed OOS-01 |
| B-15 | P1 | NV → **V** | Concierge in the phone Search sheet (e2e, phone); concierge CLS 0 (Lighthouse, 3 runs); rest as round one |
| C-05 | P0 | NV → **V** | Home shop strip offers only filters KLIA can serve (no "Open now"), e2e C-05; shop and dine page as round one |
| C-06 | P1 | NV → **V** | e2e on `next start` now includes `flights`: every airport and section pair 200 or 404 on first and repeat request with a matching title; unknown airports get the site shell and "Page not found" title |
| C-08 | P1 | NV → NV | Unchanged: the route cannot end at the taxi counter, rail entrance or e-hailing pick-up (map places need MAHB data) |
| D-02 | P0 | NV → **V** | KLIA overview "Services you can book": one Fast Track card per terminal with what is not published and the booking site (e2e D-02); search, concierge, optional timeline step per terminal (`journey.test.ts`) and legacy redirects as round one. Price, hours and seller are "Not published", as the criterion allows |
| D-04 | P0 | NV → NV | Unchanged: airline assistance rules not added |
| D-05 | P0 | NV → **V** | Parking, facilities and transport carry one short line (heading, one sentence, "See the gaps at KLIA") linking to `/about-this-prototype#gaps-kul`; no block on map, shop and dine, transit, lounges or the flight page; e2e D-05 |
| D-07 | P0 | NV → NV | Unchanged: the Immigration Department's wording is missing; no traveller option |
| D-08 | P1 | NV → **V** | The transit gate step and the flight page's C-gate step read the Aerotrain notice (e2e D-08; flight page above); clock tests pass |
| D-09 | P1 | NV → **V** | After fix 3: 138 Malay pages, none with the checked English state, place or airport names outside `lang="en"`; Malay h1 and `<title>` on all airport pages (`/ms/pen` "Lapangan Terbang Antarabangsa Pulau Pinang"); e2e D-09. Native review remains OOS-14 |
| D-13 | P1 | NV → **V** | `JourneyTeaser` reads `ARRIVAL_TIME_RULE` from the server with its sources; e2e D-13 |
| D-14 | P1 | NV → NV | Grade 9.5, ease 50.5, 6 sentences over 25 words |
| E-01 | P0 | NV → NV | 8 of 9 pages at 95 or more, but TBT over 200 ms on 7 of 9, transport at 81; the CI budget step has not run and would fail |
| E-02 | P0 | NV → NV | Desktop CLS at most 0.023 on the four pages; LCP fixed on `/en/kul` and the map; but 116 sitemap pages still reveal the h1 through `$RC`, transport LCP 4.27 s, Wi-Fi profile LCP 2.55 s and 2.69 s |
| E-03 | P0 | **R → NV** | `/en` 232.6 KB (target 250, pass); zod out of all client chunks; dialogs load on first open; content and guidance pages 209 to 236 KB (target 170); generator in the shell chunk set; icon registry not tree-shaken |
| E-06 | P0 | NV → NV | Unchanged: the CI workflow and the WebKit project have not run |
| E-09 | P1 | NV → NV | Four hashes in the report-only policy; the enforced policy keeps `'unsafe-inline'` |
| E-11 | P1 | NV → NV | Content pages 44 to 62 KB gzip, flight page 93.7 KB (target 40) |
| E-12 | P1 | NV → NV | 60 requests (target 60, pass), 652 KB (600), `/en` twice (once), Cache Storage 1,580 KB (1 MB) |
| E-14 | P1 | NV → NV | Canonical and both alternates on 276 of 276 (one per response after fix 1), but `pageMetadata` is used by the home, airport overviews and sections only (152 of 276 in the HTML) |
| E-17 | P1 | NV → NV | Privacy section and switch (e2e E-17), campaign parameters on `data-handoff` links (parking, transport tickets, lounges, Fast Track); answer state declared for three tasks only (flight board, flight page, parking prices), not for transport fares, Fast Track, lounges, arrive-by time or MDAC |
| E-05, E-08 | P0 | V → V | Configured: `server.test.ts` (rotating `X-Forwarded-For` gets 429 after 10 behind a trusted proxy; a 300-request burst to `/api/flights` gets 429 after 60) passes; unconfigured: per-address buckets, site-wide ceiling at about 600 and the start-up warning, measured on a live server (R2.5) |
| E-22 | P1 | V → V | Flight-route 404 now `max-age=0, s-maxage=60` as well (R2.5) |

The 16 not verified: P0 A-09, A-14, B-09, D-04, D-07, E-01, E-02, E-03, E-06; P1 C-08, D-14, E-09, E-11, E-12, E-14,
E-17.

## R5. Open issues, ranked

"Team" = fixable by the delivery team. "MAHB" = depends on MAHB data, systems or partners.

1. **Pages still revealed by `$RC` after a fallback; transport LCP 4.3 s** (E-02, E-01; P0). Team. 116 of 276
   sitemap URLs hold the `h1` in a hidden segment (guide and help topics, corporate sub-pages, shop and dine,
   facilities, transport, parking, lounges, transit); `/en/kul/transport` scores 81 with LCP 4.27 s in 2 of 3 runs.
   Apply round two's static shell (no page-level Suspense, URL state through `use-url.ts`) to these routes.
2. **TBT over 200 ms on 7 of 9 pages** (A-09, E-01; P0). Team. Medians 201 to 291 ms; `/en` 204, `/ms` 227. With
   issue 1 and the byte budgets (548 to 597 KB on guidance pages, 41 to 45 requests on the map, overview and
   concierge), the CI Lighthouse step would fail.
3. **First-load JavaScript and the browser flight generator** (E-03, B-09; P0). Team. Content and guidance pages
   209 to 236 KB gzip (target 170); `/en/journey` 256.7 and the flight page 252.0 over 250; the generator chunk
   (17.1 KB gzip) loads on all 39 page routes because the home board preview, journey teaser, saved-flight card,
   site search and commerce gate still generate flights in the browser; icon registry. Connecting the official
   feed is MAHB (OOS-01).
4. **CI and WebKit never run** (E-06; P0). Team: run the workflow on a CI runner with WebKit installed.
5. **Service worker first visit** (E-12; P1). Team. 652 KB, `/en` downloaded twice, 1.58 MB cached.
6. **HTML weight** (E-11; P1). Team. Content pages 44 to 62 KB gzip, flight page 93.7 KB (target 40).
7. **Density** (A-14; P0). Team (design owner's call on per-section source lists). Source toggles −9% and −10%;
   Transport 9 type sizes.
8. **Canonical in the HTML on 124 more routes** (E-14; P1). Team. Guides, help, airports directory, notices,
   corporate and the rest rely on the `Link` header (correct since fix 1).
9. **Answer states for the other top tasks** (E-17; P1). Team. Transport fares, Fast Track, lounges, arrive-by,
   MDAC. Partner-confirmed bookings are MAHB and partners (OOS-13).
10. **Enforced CSP keeps `'unsafe-inline'`** (E-09; P1). Team (platform decision): per-page framework scripts
    cannot be hashed in Next.js 16.4 and nonces need per-request rendering.
11. **Home layout shift from the round-two status row and notice strip** (low; within targets). Team. Desktop
    0.018 to 0.023, `/ms` phone 0.029 (round one at most 0.002): reserve the summary line, render the notice card's
    final text on the server.
12. **Congested Wi-Fi LCP 2.55 and 2.69 s** (E-02; low). Team: first paint itself is 2.55 s on that profile, so
    fewer render-blocking bytes before first paint.
13. **Reading level** (D-14; P1). Team (content editor, both languages); Malay sign-off is MAHB (OOS-14).
14. **Low, from the round-two logs, still open**: 404 bodies render on the client (crawlers and visitors without
    JavaScript see the shell and the title but not the "Page not found" text); the Arrivals tab says landed flights
    "have already left"; phones no longer show that sentence. Team.
15. **Rate limits behind an undeclared CDN** (deployment). MAHB: set `TRUSTED_CLIENT_IP_HEADER` or
    `TRUSTED_PROXY_HOPS` on the hosting platform (the server now warns at start-up) and deploy the edge rules
    (OOS-11).
16. **Facts only MAHB or partners can supply**: airline assistance rules for AirAsia, AirAsia X, Batik Air and the
    top carriers (D-04; airlines) and the located accessibility facts (OOS-07); the Immigration Department's wording
    for departing citizens and a traveller option (D-07); taxi counter, rail entrance and e-hailing places on the
    map (C-08); Fast Track price, hours and seller (D-02, shown as not published); parking tariff and dated booking
    link (C-01); pick-up point and fee (B-17); native Malay review (OOS-14). MAHB.

## R6. How to reproduce

```bash
npx tsc --noEmit && npx eslint . && npx vitest run && npm audit --omit=dev
NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100 &   # stop it by its PID afterwards
npx playwright test --trace off                                     # reuses the server on 3100
node tools/lh.js docs/qa/lighthouse-round2 3 en=http://localhost:3100/en ...   # session scratch tools folder
```

The crawls, interaction, early-input, layout and density scripts are the round-one and round-two scripts
(`crawl.py`, `crawl-rendered.cjs`, `search-index.cjs`, `e14.py`, `ms-crawl.py`, `inp.cjs`, `early.cjs`,
`routejs.js`, `acc-layout.cjs`, `acc-perf.cjs`, `a14-d14.cjs`, `count.cjs`), run from the session scratch folder
(not in the repository), plus `rc.py` (which sitemap pages hold the `h1` in a hidden segment) and `ratelimit.cjs`.

---

# Round three

Owner: release and verification. Date: 21 November 2026. Scope: the third fix round
(`docs/qa/fixes/round3-performance.md`) checked on a production build (`.next` deleted first, then
`NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build`, served by
`TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100`), every P0 and P1 item that round two left not
verified re-checked against its acceptance criterion, every item the round-three log claims checked again, and the
round-two re-checks repeated where a round-three change could touch them. Rounds one and two above are unchanged.

**Result:** types, lint, 504 unit tests, `npm audit`, the build (0 warnings), **348 end-to-end tests (0 failed)**,
the axe scans (0 violations), the link crawls (0 broken links, 0 missing anchors) and the canonical check (one per
response on 276 of 276) all pass on the final build. **No product regression needed a fix and no code or test was
changed in this round.** Every round-three claim that can be measured here holds: **0 of 276** sitemap pages hold
the `h1` in a `$RC`-revealed segment (was 116), transport LCP **1.10 s** (was 4.27 s), parking **1.11 s**, the demo
generator is in the first load of **0** routes (was 39), no route is over 250 KB of first-load JavaScript (was 2),
home CLS is **0** everywhere, and Arrivals says "already arrived". Lighthouse mobile is 95 or more on **7 of 10**
pages, LCP 2.5 s or less on **10 of 10** (round two 8 of 9) and TBT 200 ms or less on **3 of 10**; `/en` 257 ms and
`/ms` 245 ms. The acceptance count does not move: **85 verified, 16 not verified, 0 regressed** of 101, because
each remaining item still misses at least one part of its criterion (section T4). Two numbers moved the wrong way,
both in items that were already not verified (section T3).

## T1. Clean-up before the checks

- No process from this checkout was running and nothing listened on ports 3100 to 3299 (round three's servers on
  3221 to 3223 had been stopped); there was no `.next-r3*` folder, and `tsconfig.json` and `next-env.d.ts` named
  only `.next` and matched the copies the round-three engineer saved before the round. Nothing to remove.
- The default `.next` (from round two) was deleted and rebuilt from clean. The only server used, on port 3100 with
  the trusted client header, was stopped by PID at the end; its log has no warning or error. The final build is left
  in `.next` for the next team, to be served with `next start` (build ID `MtgRkGApHKutmCFmH-yix`).
- One read-only `git status` was run at the start by mistake (this round's brief says not to run git); it changed
  nothing. No other git command was run.

## T2. Results

### T2.1 Static checks, unit tests and build

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors (before the build and again after it, with the new route types) |
| `npx eslint .` | 0 problems |
| `npx vitest run` | 32 files, **504 passed**, 0 failed (round two 503; round three added the section-list test) |
| `npm audit --omit=dev` / `npm audit` | 0 vulnerabilities / 0 vulnerabilities |
| `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build` | Succeeds from clean in 37 s, **0 warnings**, 365 static pages (round two 369: the four outlet fallback shells are no longer generated, because the 16 listed outlet pages are now fully static, `○`; every other row of the route table is as in round two) |

### T2.2 End-to-end and accessibility (production build, desktop 1440x900 and phone Pixel 7 390x844, `--trace off`)

| Run | Build | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|---|
| 1 (final) | As delivered by round three | **348** | **0** | 6 | 354 tests, 6.1 min, 2 workers |

One run was enough: nothing failed, so nothing was changed. The 6 skips are round two's deliberate project-specific
ones (calendar download, two keyboard-only checks and the wide-screen tab check on the phone; the 1280x720 home check
on the phone; B-15 on desktop). C-06 ran (status codes on `next start`). The round-three log's one spec change (B-09
in `e2e/handoffs.spec.ts`) was read: the test still blocks every feed request, still requires the search's own
notice with "We could not load flight information." and a working "Try again", and now also requires the board
preview's notice (two in all). It is narrower in where it looks, not weaker in what it asserts.

**Axe: 0 violations.** 50 scan call sites in 11 specs, all with the shared tag list (wcag2a, wcag2aa, wcag21a,
wcag21aa, wcag22aa), on both projects. Lighthouse accessibility is 100 on all 42 runs of this round (30 main, 6 on
the Wi-Fi profile, 6 diagnostic). Reflow at 320 px with 112% and 125% text in three themes on 18 pages: 108 loads,
0 sideways scroll.

### T2.3 Links (same scripts as round two; fresh client address per request)

| Crawl | Result (final build) |
|---|---|
| Static HTML from the 276 sitemap URLs | **438 pages, 1,154 unique links, 0 broken, 0 missing anchors, 0 links through redirects** (identical to round two) |
| Rendered in Chromium after hydration (sitemap plus the 9 client-heavy pages) | **285 pages, 1,516 unique links, 1,028 targets, 206 fragment links, 0 broken, 0 missing anchors, 0 redirected**; repeat run 1,503 links, 1,015 targets, the same zeros |
| Search index, `/en` and `/ms` | **434 documents, 308 pages, 170 anchors, 0 broken, 0 missing** |
| Canonical and hreflang on every sitemap URL | 276 of 276 name themselves canonical with `en` and `ms` alternates; **exactly one canonical per response on 276 of 276** (one `Link` header with one canonical; where the `<head>` also has one, on 152, it is the same URL; no preload entries in `Link`). Same on four flight pages and a 404, and again 40 minutes later, after many regeneration windows |

The rendered totals differ from round two (1,559 links, 1,071 targets) and between the two runs. The part that
varies is most likely the flight-page links: the crawl fixes the browser clock at 18 November 09:40, and the home
previews, teaser and search now take their rows from the server feed (at the server's time) instead of generating
them in the browser at that clock. In the second run, whose list was saved, 306 targets are flight pages and 709
are other pages; round two's lists were not kept, so the split cannot be compared directly.

### T2.4 Lighthouse mobile (3 runs, median; `tools/lh.js`, Lighthouse 13.6, Moto G Power, simulated slow 4G, 4x CPU)

Before = round two (`docs/qa/lighthouse-round2/`); for parking, which round two did not measure, before = the
round-three engineer's run on the unchanged round-two build (`round3-performance.md`, item 1). After = this round's
final build. Raw summaries: `docs/qa/lighthouse-round3/`. KB = 1,024 bytes, as in round two's table (the round-three
log divides by 1,000, so its `/en` "622 KB" is 607 here). Shared 4-vCPU container with nothing else running.

| Page | Performance before → after (runs) | LCP before → after | TBT before → after (runs) | CLS before → after | KB before → after | Requests |
|---|---|---|---|---|---|---|
| `/en` | 97 → **95** (95/95/96) | 1.08 → 1.11 s | 204 → **257 ms** (257/265/230) | 0.003 → **0** | 576 → 607 | 40 → 42 |
| `/ms` | 96 → **95** (94/95/98) | 1.09 → 1.10 s | 227 → **245 ms** (288/245/146) | 0.025 → **0** | 578 → 609 | 40 → 42 |
| `/en/kul` | 96 → **92** (92/92/93) | 1.07 → 1.08 s | 233 → **353 ms** (353/356/312) | 0.003 → 0 | 626 → 634 | 45 → 47 |
| `/en/kul/flights` | 95 → **93** (93/93/97) | 0.92 → 0.92 s | 257 → 304 ms (304/333/198) | 0.003 → 0.003 | 571 → 584 | 39 → 42 |
| `/en/kul/map` | 97 → **97** (92/98/97) | 1.07 → 1.07 s | 201 → 207 ms (344/142/207) | 0.003 → 0 | 606 → 604 | 41 → 41 |
| `/en/kul/transport` | 81 → **93** (89/95/93) | **4.27 → 1.10 s** (1.10/1.11/1.09) | 291 → 301 ms (434/266/301) | 0.003 → 0.003 | 597 → 607 | 40 → 42 |
| `/en/kul/parking` | 79 → **95** (95/98/94) | **4.13 → 1.11 s** (1.11/1.07/1.13) | 355 → 255 ms (255/140/293) | 0 → 0 | 602 → 602 | 44 → 44 |
| `/en/guides` | 97 → **99** (96/99/99) | 1.07 → 1.06 s | 192 → **103 ms** (217/103/95) | 0 → 0 | 548 → 543 | 38 → 38 |
| `/en/concierge` | 95 → **97** (97/99/96) | 0.92 → 0.92 s | 268 → **186 ms** (186/140/220) | 0 → 0 | 690 → 696 | 45 → 45 |
| `/en/journey` | 98 → **98** (96/98/98) | 0.92 → 0.92 s | 171 → **179 ms** (212/154/179) | 0 → 0 | 527 → 521 | 36 → 36 |

Against the brief: performance 95 or more on **7 of 10** medians (not `/en/kul` 92, the board 93, transport 93;
round two 8 of 9); LCP 2.5 s or less on **10 of 10** (round two 8 of 9: transport is fixed); CLS 0.1 or less on 10
of 10 (largest 0.003); TBT 200 ms or less on **3 of 10** (guides 103, journey 179, concierge 186; round two 2 of 9),
INP's lab proxy still over target on `/en` (257), `/ms` (245), the overview (353), the board (304), transport (301),
parking (255) and the map (207). Budgets: first-load JavaScript for `/en` 228.7 KB gzip against 250 (pass);
guidance pages 543 to 607 KB against 500 (fail on all four measured) and 38 to 44 requests against 40 (fail on
transport, parking and the map). The CI Lighthouse step (`lighthouserc.json`) would still fail: TBT on `/en`, `/ms`,
the board and parking, performance on the board, bytes and requests on parking.

**How much of the drop on `/en/kul`, the board and `/en` is real.** None of the three pages lost anything in its
first paint or layout (LCP, CLS, requests and bytes within a few percent); the difference is TBT, which this
container moves by ±60 to 100 ms between sessions. Evidence: (1) the round-three engineer measured the *unchanged
round-two build* at `/en/kul` 92 with TBT 351 ms (386/338/351), against round two's 96 and 233 ms on that same build;
(2) a second set of 3 runs here, with diagnostics (`docs/qa/lighthouse-round3/diagnostics/`), gave `/en/kul` **94**
(TBT 279/250/346) and `/en` 222/643/345 ms (the 643 run includes a 436 ms task from Lighthouse's own evaluation
script); Lighthouse's CPU benchmark index varied from 2,234 to 2,861 across those runs. The long tasks are the ones
round three named: the HTML document (150 to 190 ms at 4x), React DOM's chunk (`01t2i9pe5vz2-`, tasks of 113 to 220
ms) and the Next.js runtime chunk (147 to 228 ms); none is attributable to the new feed request. Pooled over the six
runs, `/en/kul` TBT has a median of 329 ms and `/en` of 261 ms: above 200 either way, so A-09 and E-01 are not met
regardless of the noise.

Congested airport Wi-Fi profile (E-02; `lhx.js --profile=airport-wifi,250,1500,500,4`, 3 runs, summaries in
`docs/qa/lighthouse-round3/airport-wifi/`): `/en` LCP **2.57 s** (2.57/2.61/2.57; round two 2.55), performance 79,
TBT 558 ms; board LCP **2.68 s** (2.69/2.65/2.68; round two 2.69), performance 79. LCP equals first paint on both:
not met (target 2.5 s).

### T2.5 First-load JavaScript and `$RC` reveals

First-load JavaScript, gzip KB (build manifests, `routejs.js`; 39 page routes; framework 128.7 in every row). The
numbers are **identical to the round-three log's final build** on every route.

| Route | Round two | Round three |
|---|---|---|
| `/en/journey` | **256.7** | **243.6** |
| flight page | **252.0** | **246.7** |
| `/en` | 232.6 | 228.7 |
| `/en/kul` | 233.4 | 229.4 |
| board / map | 235.9 / 236.6 | 228.7 / 227.4 |
| parking / transport | 229.4 / 225.4 | 222.2 / 216.2 |
| concierge | 223.3 | 216.1 |
| guides hub / guide topic | 213.1 / 213.0 | 202.4 / 203.8 |
| corporate news story | 211.5 | 202.3 |
| over 250 KB, of 39 | **2** | **0** |
| content and guidance pages (target 170) | 209 to 236 | **198.6 to 227.4** |

- The demo generator (searched for its `"Boeing 737-800"` airline-table entry) is in one client chunk of 8.8 KB gzip
  that is in the first load of **0** routes. It is loaded only by the concierge: on idle once the chat is shown,
  for answers built on the device (before consent, nothing is sent to the server). zod is in 0 client chunks. The
  icon registry chunk (22.8 KB gzip) is still in the first load of all 39 routes.
- **`h1` in a hidden segment revealed by `$RC`: 0 of 276 sitemap pages** (round two 116; `rc.py`). On 276 of 276 the
  `h1` comes before the first hidden segment (transport: `<h1>` at byte 21,424, first hidden segment at 154,075).
  Reveals left: 1,264 in all, 3 on 110 pages (language switch, menu) and 4 to 10 on airport pages (also the compact
  airport header, its terminal chooser and section links, phone and desktop copies), all after the main content.
  The round-three log's "every page still has 3" is true of non-airport pages only. Flight pages, which are rendered
  per request, still stream their `h1` in a hidden segment; E-02 allows that on dynamic segments.

### T2.6 Other production measurements (Playwright, Pixel 7 unless stated)

| Measure | Round two | Round three (final build) |
|---|---|---|
| Interaction latency at 4x CPU, worst per run (`inp.cjs`, 3 runs) | Board typing 40/80/40; board direction 88/128/144; home journey mode 152/104/104; home switcher 136/144/160; `/en/kul` switcher 168/192/128 ms | Board typing **88/64/48**; board direction **160/112/120**; home journey mode **104/120/104**; home switcher **128/120/128** (6 more runs: 120 to 168); `/en/kul` switcher **160/224/160** (6 more runs: 104/136/136/152/144/**224**). 2 of 9 `/en/kul` switcher runs at 224 ms, the pointer-down that opens the dialog; every other interaction under 200 ms |
| Input before hydration (scripts delayed 2.5 s, 4x CPU, 6 loads per case) | 0 of 6 lost in every case | **0 of 6 lost** in every case (`/en/kul` typing and Menu tap, board typing and Menu tap); every input landed before hydration, 137 to 340 ms after DOMContentLoaded |
| Home CLS (A-10; with and without Fraunces, 3 loads each, phone and desktop, en and ms) | `/en` 0.003 and `/ms` 0.029 (phone); `/en` 0.018, `/ms` 0.015 to 0.023 (desktop) | **0 in all 24 loads**; `shift.cjs` 0 in all 36 loads (390x844, 412x839, 1440x900, en and ms, normal and at 4x CPU with a slow network); Lighthouse CLS 0 in all 6 home runs |
| Saved flight on the home (A-08; card now fed by the server feed) | CLS 0, card 273 to 477 px (en) and 313 to 585 px (ms) | **CLS 0** in en and ms, phone and desktop, also at 4x CPU; card 273 to 477 px (en) and 313 to 585 px (ms) at 390x844, 400 to 546 px on desktop, with status, terminal, gate, arrive-by and next step; the placeholder holds the card's height while the feed answers |
| My journey with a saved flight (B-07) | 0.036 mobile, 0.007 desktop | 0.036 mobile, 0.007 desktop (0.034 and 0.006 at 4x CPU) |
| Desktop CLS (E-02, 2 loads each) | `/en` 0.018, `/ms` 0.023, `/en/kul` 0.011, concierge 0 | `/en` **0**, `/ms` **0**, `/en/kul` 0.011, concierge 0 |
| Fonts on the home page | 122 KB | 122 KB (Hanken Grotesk 34.7, Fraunces 67.3, Geist Mono 23.1) |
| Flight feed requests | Home search only | Home: **1** batched request (`/en/flights/feed?…&airports=kul,pen,bki,kch,lgk,szb`, 16 KB), the same in Malay; `/en/kul`: 1 (9 KB); phone and desktop alike. After a service-worker install and an offline reload the home preview still shows its 16 rows |
| A-01 positions (9 sub-pages including the flight page x 3 viewports x 2 languages) | 54 of 54, h1 at most 184 px | **54 of 54**: compact bar at most 56 px, h1 at most **184 px**; 18 of 18 headings clear of the bar at 125% text; full banner on the overview only |
| Other placement checks (`acc-layout.cjs`: A-13, A-16, A-17, A-18, A-20, A-26, B-21, C-02, D-05) | Round two's run of the same script | **Identical values** on every block (for example the first notice at 374 px on `/en/kul`, the touts warning at 570 px in English and 654 px in Malay, 9 section tabs unclipped at 1280 to 1920 px) |
| B-01 status lines | Overview, home strip row, flight page | Overview: three "No disruption reported in our sources" lines and demo queue estimates (security / immigration T1 13 and 18 min, T2 16 and 20 min), the same in Malay; home "Services at KLIA now"; flight page: status line and queue estimates (security 13, immigration 18 min) |
| Arrivals set-aside sentence (two arrivals marked completed in the feed answer, 1440x900) | "have already left" | "2 flights have already arrived. Use Earlier to see them." / "2 penerbangan telah tiba. Gunakan Lebih awal untuk melihatnya."; Departures: "1 flight has already left." |
| HTML, gzip | `/en` 60.0, `/ms` 61.5, `/en/kul` 56.4, board 37.5, journey 37.2, concierge 37.2; section pages 48.7 to 62.3; guides 43.7 to 54.4; flight page 93.7 KB | `/en` 60.1, `/ms` 61.6, `/en/kul` 56.4, board 37.5, journey 37.1, concierge 37.2, airports 37.6; section pages 48.2 to 61.5; guides 43.8 to 54.7; help 54.9; notices 40.8; privacy 44.5; corporate 45.7; **flight page 93.8** |
| Service worker, first visit to `/en` (E-12) | 60 requests, 652 KB, `/en` twice, Cache Storage 1,580 KB (24 entries) | **62** requests, **685 KB**, `/en` twice (the page's 63 KB download and the worker's 2 KB revalidation), Cache Storage 1,571 KB (24 entries). The home's feed answer (18 KB) is one of the new requests; the round-three log attributes the rest of the increase to the `/journey` chunks the home no longer shares |
| RSC prefetches per mobile load, 15 pages | 2 to 4; desktop board 2 (26 KB), home 2 (39 KB) | Identical |
| 404s (12 paths, first and repeat request: unknown guide, help topic, news story, outlet, airport, airport and section pairs) | — | **404** both times with the site shell and "Page not found" / "Halaman tidak ditemui" as the title; `s-maxage=60`; flight-route 404 `max-age=0, s-maxage=60`. The `<main>` of the server HTML is empty: the "Page not found" text is rendered in the browser (round two's issue 14, still open) |
| Density at 390 px (A-14, `a14-d14.cjs`) and reading level (D-14) | Facilities 8 tags, 21 toggles, 8 type sizes; Transport 6, 9, 9 type sizes; grade 9.5, ease 50.5 | Identical to round two's run of the same script |
| Malay pages (D-03, D-09, A-24; 138 pages) | 0, 0, 1 | D-03 0; airport titles and h1 Malay on all; D-09: one match, "Rapid Penang" on `/ms/pen/transport`, which is the bus operator's name (also used in Malay), not a place name; A-24 1 (`/ms/kul`, a link whose text is its address), as in round two |
| CSP | Report-only with 4 hashes; enforced `'unsafe-inline'` | Unchanged |

## T3. Regressions and defects

No product regression was found that needed a fix, so no product code, test or configuration was changed in this
round. What moved the wrong way, both in items that were already not verified:

1. **Service-worker first visit: 62 requests and 685 KB** (round two 60 and 652 KB; E-12 targets 60 and 600 KB). The
   home now fetches its board preview from the server feed (one 18 KB request) and, by the round-three log's account
   ("home bytes +32 KB"), loads `/journey` chunks it no longer shares. This is the intended cost of taking the generator
   out of the browser (B-09, E-03); a preview-sized feed answer would recover most of it (T5, issue 5).
2. **`/en/kul` airport switcher: 2 of 9 runs at 224 ms at 4x CPU** (round two at most 192 in 3 runs). The other 7
   runs are 104 to 160 ms and the home switcher stays at 120 to 168 ms. Borderline, not reproducible on demand.

Not regressions: the lower Lighthouse medians on `/en/kul`, the board and `/en` (T2.4: TBT only, within the
container's session-to-session spread, and the same build measured 92 at `/en/kul` in round three's own before
runs); the lower rendered-crawl link totals (T2.3: most likely the flight-page links, all of which answer 200).

Corrections to the round-three log: transport's median here is 93 (89/95/93), not 95, though its LCP fix holds
(1.10 s in 3 of 3 runs); "every page still has 3 small `$RC` reveals" holds for non-airport pages only (airport
pages have 4 to 10, T2.5). Every other number in the log that was re-measured here matched (first-load JavaScript
to the 0.1 KB, the 0 of 276 scan, the 404s, home CLS, the single batched feed request, the Arrivals sentence).

Files changed in this round: this section of `docs/qa/verification.md` and the new `docs/qa/lighthouse-round3/`
(ten page summaries, `airport-wifi/`, `diagnostics/`). No product or test file was changed.

## T4. Acceptance, all 101 P0 and P1 items

| Count | P0 (48) | P1 (53) | All (101) |
|---|---|---|---|
| Verified | 39 (round two 39) | 46 (46) | **85** (85) |
| Not verified | 9 (9) | 7 (7) | **16** (16) |
| Regressed | 0 | 0 | **0** |

The 85 items verified in round two stay verified: their named e2e and unit tests pass in the final run, and the
scripted checks were repeated for those a round-three change could touch (A-01, A-04 and A-27 by e2e, A-08, A-10,
A-13, A-16, A-17, A-18, A-19, A-20, A-26, B-01, B-07, B-21, C-02, C-06 by e2e, D-05, D-09, D-13 by e2e, E-22). Every
item round two left not verified, re-checked against its criterion:

| ID | P | Round two → three | Evidence (final production build) |
|---|---|---|---|
| A-09 | P0 | NV → NV | No flight pool built in the browser (the home reads the feed); 0 of 6 early inputs lost in each case; mode switch 104 to 120 ms, home switcher 120 to 168 ms, board direction 112 to 160 ms; but **TBT `/en` 257 ms and `/ms` 245 ms** (target 200, median of 3) and 2 of 9 `/en/kul` switcher runs at 224 ms |
| A-14 | P0 | NV → NV | Unchanged: provenance tags −65% and −40% meet the 40%; source toggles do not; Transport 9 type sizes (at most 8) |
| B-09 | P0 | NV → NV | Now met: the home previews, teaser, saved-flight card, gate panel, site search, board and flight page all take flights from the server feed; the generator is in no route's first load; board, flight page and home search show last-known data or an error with retry (e2e). Not met: the concierge still generates flights in the browser for its on-device answers (a lazy 8.8 KB chunk), and the chaos and contract tests (`providers.test.ts`) have not run in CI (E-06). Official feed OOS-01 |
| D-04 | P0 | NV → NV | Unchanged: airline assistance rules not added (airline data) |
| D-07 | P0 | NV → NV | Unchanged: the Immigration Department's wording for departing citizens is missing |
| E-01 | P0 | NV → NV | 7 of 10 pages at 95 or more (overview 92, board 93, transport 93); TBT over 200 ms on 7 of 10; guidance pages over 500 KB; the CI budget step has not run and would fail |
| E-02 | P0 | NV → NV | Now met: the `h1` and lead in the first flush on 276 of 276 static pages (0 revealed by `$RC`, was 116); desktop CLS at most 0.011 on the four pages; Lighthouse LCP 0.92 to 1.11 s on all ten pages (transport 1.10, parking 1.11). Not met: congested Wi-Fi LCP **2.57 s** on `/en` and **2.68 s** on the board (target 2.5 s; first paint is the LCP) |
| E-03 | P0 | NV → NV | `/en` 228.7 KB (pass); 0 routes over 250 (was 2); zod and the generator out of the shell; dialogs on first open; but content and guidance pages **198.6 to 227.4 KB** (target 170) and the icon registry (22.8 KB) on all 39 routes |
| E-06 | P0 | NV → NV | Unchanged: the CI workflow and the WebKit project have not run |
| C-08 | P1 | NV → NV | Unchanged: the route cannot end at the taxi counter, rail entrance or e-hailing pick-up (MAHB places) |
| D-14 | P1 | NV → NV | Grade 9.5, ease 50.5, 6 sentences over 25 words |
| E-09 | P1 | NV → NV | Unchanged: four hashes report-only; enforced policy keeps `'unsafe-inline'` |
| E-11 | P1 | NV → NV | Content pages 40.8 (notices) to 61.5 KB (transit) gzip, flight page 93.8 KB (target 40) |
| E-12 | P1 | NV → NV | 62 requests (target 60; was 60), 685 KB (600), `/en` twice (once), Cache Storage 1,571 KB (1 MB) |
| E-14 | P1 | NV → NV | One self-canonical with both alternates on 276 of 276 responses, but `pageMetadata` (canonical in the HTML) on 152 of 276 |
| E-17 | P1 | NV → NV | Unchanged: answer state declared for the board, flight page and parking prices only |

The 16 not verified: P0 A-09, A-14, B-09, D-04, D-07, E-01, E-02, E-03, E-06; P1 C-08, D-14, E-09, E-11, E-12, E-14,
E-17. Of these, B-09 and E-02 are now each one part short (the concierge's on-device flights and CI; the congested
Wi-Fi first paint).

## T5. Open issues, ranked

"Team" = fixable by the delivery team. "MAHB" = depends on MAHB data, systems or partners.

1. **TBT over 200 ms on 7 of 10 pages; performance under 95 on the overview, board and transport** (A-09, E-01; P0).
   Team. Medians 207 to 353 ms (`/en` 257, `/ms` 245); the long tasks are the 300 KB HTML document (150 to 190 ms at
   4x), React hydration and the Next.js runtime. Candidates as before: fewer hydrated Client Components on the first
   screens, the icon registry, smaller documents (issue 6).
2. **First-load JavaScript on content and guidance pages** (E-03; P0). Team. 198.6 to 227.4 KB gzip against 170;
   128.7 KB of every route is the framework, so the target needs the icon registry (22.8 KB on all 39 routes) and the
   shell's client islands cut, or the target revisited with the design owner.
3. **CI and WebKit never run** (E-06; P0). Team: run the workflow on a CI runner with WebKit. It also closes the last
   part of B-09 that is not code (the chaos and contract tests running in CI).
4. **Congested Wi-Fi LCP 2.57 and 2.68 s** (E-02; P0; the last part of E-02). Team: first paint is the LCP on that
   profile, so fewer render-blocking bytes before it (20 KB of CSS, two preloaded fonts, 38 to 60 KB of HTML).
5. **Byte and request budgets** (E-01, E-12). Team. Guidance pages 543 to 607 KB and up to 44 requests; the home is
   31 KB heavier than in round two (the feed answer and, per the round-three log, `/journey` chunks) and the first visit
   with the service worker is 62 requests and 685 KB. A preview-sized feed answer (8 rows, not whole days for six
   airports, about 200 KB of JSON) and fewer precached pages would cover most of it. The CI Lighthouse step would fail as configured.
6. **HTML weight** (E-11; P1). Team. Content pages 41 to 62 KB gzip, flight page 93.8 KB (target 40).
7. **The concierge's on-device flights** (B-09; P0). Team: answer flight questions from the feed (a GET that carries
   no question, so no consent issue), which also drops the last client chunk with the generator. Connecting the
   official feed is MAHB (OOS-01).
8. **Density** (A-14; P0). Team (design owner's call on per-section source lists). Source toggles −9% and −10%;
   Transport 9 type sizes.
9. **Canonical in the HTML on 124 more routes** (E-14; P1). Team. The `Link` header is correct on every route.
10. **Answer states for the other top tasks** (E-17; P1). Team. Partner-confirmed bookings are MAHB (OOS-13).
11. **Enforced CSP keeps `'unsafe-inline'`** (E-09; P1). Team (platform decision; nonces need per-request rendering).
12. **Reading level** (D-14; P1). Team (content editor, both languages); Malay sign-off is MAHB (OOS-14).
13. **Low**: 404 bodies render in the browser (the server HTML has the shell and the "Page not found" title but an
    empty `<main>`); the `/en/kul` switcher at 224 ms in 2 of 9 throttled runs; a 404 response names itself as
    canonical in its `Link` header; on phones the home status row is now two lines in English too and the board's
    set-aside sentence is left to screen readers (both deliberate). Team.
14. **Rate limits behind an undeclared CDN** (deployment). MAHB: set `TRUSTED_CLIENT_IP_HEADER` or
    `TRUSTED_PROXY_HOPS` on the hosting platform (the server warns at start-up when neither is set) and deploy the
    edge rules (OOS-11).
15. **Facts only MAHB or partners can supply**: airline assistance rules (D-04; airlines) and located accessibility
    facts (OOS-07); the Immigration Department's wording for departing citizens (D-07); taxi counter, rail entrance and
    e-hailing places on the map (C-08); Fast Track price, hours and seller (D-02, shown as not published); parking
    tariff and dated booking link (C-01); pick-up point and fee (B-17); native Malay review (OOS-14). MAHB.

## T6. How to reproduce

```bash
npx tsc --noEmit && npx eslint . && npx vitest run && npm audit --omit=dev
rm -rf .next && NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100 &   # stop it by its PID afterwards
npx playwright test --trace off                                     # reuses the server on 3100
node tools/lh.js docs/qa/lighthouse-round3 3 en=http://localhost:3100/en ...   # session scratch tools folder
```

The crawls and checks are round two's scripts (`crawl.py`, `crawl-rendered.cjs`, `search-index.cjs`, `ms-crawl.py`,
`htmlsize.py`, `inp.cjs`, `early.cjs`, `acc-layout.cjs`, `acc-perf.cjs`, `a14-d14.cjs`, `lhx.js`) and round three's
(`rc.py`, `segs.py`, `routejs.js`, `shift.cjs`), plus `e14b.py` (canonical count per response), `a08.cjs` (saved
flight on the home, phone and desktop), `b01.cjs`, `arrivals.cjs`, `feedreq.cjs` and `offline.cjs`, run from the
session scratch folder (not in the repository).

---

# Round four

Owner: release and verification. Date: 21 November 2026 (measurements 21:45 to 23:45 Kuala Lumpur time). Scope:
the three round-four packages (`docs/qa/fixes/round4-trust.md`, `round4-ask.md`, `round4-layout.md`), checked on a
production build (`.next` deleted, then `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build`, served by
`TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100`); every claim in the three logs, each of the
re-review's items 6.1.1 to 6.1.10 (`docs/qa/panel/re-review.md`) and the four gallery defects
(`docs/prototype/README.md`, "Observations made while capturing", notes 1 to 4) checked against that build; the
round-three re-checks repeated where a round-four change could touch them; the measurement scripts moved into the
repository (`scripts/qa/`); and the CI workflow's jobs run locally as far as this container allows. Rounds one to
three above are unchanged.

**Result.** Types, lint, **554 unit tests** (7 of 7 runs), `npm audit` (0 and 0), the build (0 warnings, 365 static
pages), **434 end-to-end tests: 428 passed, 0 failed, 6 skipped** on the final build (the same 6 skips as round
three), the axe scans (**0 violations**, 59 call sites in 12 specs), the link crawls (**0 broken links, 0 missing
anchors**, 0 redirects), one canonical per response on 276 of 276, and **0 of 276** pages with the `h1` revealed by
`$RC`. The first run on the delivered build had **2 failures** (one new test, both projects): a test that read a
car-park card before React revealed the streamed copy; fixed in the test, which now asserts more, not less. Two
cross-package inconsistencies were fixed (the concierge still said "No disruption … reported" and Malay privacy and
offline copy still said "concierge"), and the CI step that runs Lighthouse budgets was broken by its configuration
(`Cannot use assertMatrix with other options`) and is fixed. Two board tests failed in CI-mode runs at night (the
board's window has no demonstration departures from about 22:55 to 05:05) and now pin the clock, as the flight specs
do. **Acceptance of re-review 6.1 items 1 to 10: 9 verified, 1 partly (6.1.7 density), 0 not verified, 0 regressed;
gallery notes 1 to 4 verified.** The backlog count does not move: **85 verified, 16 not verified, 0 regressed** of 101 (F5).
Lighthouse: performance 95 or more on **7 of 10** pages, LCP 2.5 s or less on 10 of 10, TBT 200 ms or less on 3 of
10, as in round three; transport (93 → 96) and parking (95 → 97) improved, and the concierge fell (97 → 93, TBT 186 →
311 ms; a second set gave 95 and 262 ms).

## F1. Clean-up before the checks

- Nothing from this checkout was running and nothing listened on ports 3231 to 3233 (or 3100): the three
  round-four dev servers had been stopped by their engineers. There was no `.next-r4*` folder, and `tsconfig.json` and
  `next-env.d.ts` named only `.next` and were identical to the copies saved before round three. Nothing to remove.
- `.next` (round three's build, `MtgRkGApHKutmCFmH-yix`) was deleted and rebuilt from clean twice: once as
  delivered, and once after this round's changes (F3). The final build, `ygqxXIFcmSWq51rkxYSGE`, is left in `.next`.
- Every server was stopped by its PID. The CI-style build (`.next-ci`), its two lines in `tsconfig.json` and
  `next-env.d.ts`, the Lighthouse CI reports (`.lighthouseci`, moved to the session scratch folder; a summary is in
  `docs/qa/lighthouse-round4/ci-budgets/`), `playwright-report/` and the metric file the servers wrote (`.data/`,
  git-ignored) were removed at the end; `tsconfig.json` and `next-env.d.ts` match round three's copies again.
- One read-only `git status --porcelain` was run by mistake (inside a command that listed files); it changed
  nothing. No other git command was run.

## F2. Results

### F2.1 Static checks, unit tests and build

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors (before and after each build, and after this round's changes) |
| `npx eslint .` | 0 problems (includes the new `scripts/qa/`) |
| `npx vitest run` | 36 files, **554 passed**, 0 failed, in **7 of 7** runs (round three 504). The intermittent failure two engineers saw (one in four runs) did not occur here |
| `npm audit --omit=dev` / `npm audit` | 0 vulnerabilities / 0 vulnerabilities |
| `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build` | Succeeds from clean in 41 to 42 s, **0 warnings**, 365 static pages; the route table is identical to round three's |

### F2.2 End-to-end and accessibility (production build, desktop 1440x900 and phone Pixel 7 390x844, `--trace off`)

| Run | Build | Tests | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|---|---|
| 1 | As delivered by round four | 434 | 426 | **2** | 6 | `ask-round4.spec.ts` "the parking page, the concierge and the help FAQ say the same …", desktop and phone (F3, item 1) |
| 2 | Final build, after F3 items 1 to 3 | 434 | **428** | **0** | 6 | 7.3 min, 2 workers, 22:33 to 22:40 |
| 3 | CI mode (`CI=true`, retries 1), CI-style build | 434 | 426 | **2** | 6 | About 23:00 to 23:08: two board tests on the phone, failed and failed on retry (F3, item 4) |
| 4 | CI mode, after F3 item 4 | 434 | **428** | **0** | 6 | 23:08 to 23:15, inside the window that failed in run 3; 0 flaky |
| 5 (final) | Final build, final tests | 434 | **428** | **0** | 6 | 23:36 to 23:43 |

The 6 skips are round two's project-specific ones, as in round three. 80 tests are new in round four
(`trust.spec.ts` 15, `ask-round4.spec.ts` 9 and `layout-round4.spec.ts` 16, on both projects). The spec changes the
round-four logs declare were read: each changes an expectation to the new intended behaviour (status `unknown`
instead of `clear`, `past` instead of `done`, the Malay `h1`, "Tanya Kami", the Terminal 1 parking note, the map's
two regions, the offline toast that must agree with the status card) and none removes an assertion.

**Axe: 0 violations.** 59 scan call sites in 12 specs (round three 50 in 11), all with the shared tag list (wcag2a,
wcag2aa, wcag21a, wcag21aa, wcag22aa), on both projects. Lighthouse accessibility is **100 on all 39 runs** of this
round. Reflow at 320 px with 112% and 125% text in three themes on 18 pages: 108 loads, 0 sideways scroll.

### F2.3 Links (`scripts/qa/`; a fresh client address per request)

| Crawl | Result (final build) |
|---|---|
| Static HTML, 276 sitemap URLs (`crawl-static.py`) | **438 pages, 1,170 unique links, 0 broken, 0 missing anchors, 0 links through redirects** (round three 1,154 links: the new contacts anchors and section links) |
| Rendered in Chromium after hydration (`crawl-rendered.mjs`, round three's settings: clock 18 November 09:40, MH 2626 saved) | **285 pages, 1,535 unique links, 1,027 targets, 226 fragment links, 0 broken, 0 missing anchors, 0 redirected** (round three 1,516, 1,028, 206). With the real clock (21 November, 22:00): 1,312 links, 804 targets, 226 fragments, the same zeros |
| Search index, `/en` and `/ms` (`search-index.mjs`) | **446 documents** (434; the three honest "not published" results and the parking pages, in both languages), 308 pages, 172 anchors, **0 broken, 0 missing** |
| Canonical and hreflang (`canonical.py`) | 276 of 276 name themselves canonical with `en` and `ms` alternates; **exactly one canonical per response on 276 of 276** (one `Link` header; where the `<head>` also has one, on 152, it is the same URL); flight pages and 404s one each |

### F2.4 Lighthouse mobile (3 runs, median; `scripts/qa/lighthouse.mjs`, Lighthouse 13.6, Moto G Power, simulated slow 4G, 4x CPU)

Before = round three (`docs/qa/lighthouse-round3/`); after = this round, on the build as delivered (the final build
differs only in two concierge sentences and ten Malay strings; its first-load JavaScript is the same to 0.1 KB).
Raw summaries: `docs/qa/lighthouse-round4/`. KB = 1,024 bytes. Shared 4-vCPU container, nothing else running;
Lighthouse's CPU benchmark index ranged from 1,499 to 2,715 across this round's runs.

| Page | Performance before → after (runs) | LCP before → after | TBT before → after (runs) | CLS | KB before → after | Requests |
|---|---|---|---|---|---|---|
| `/en` | 95 → **94** (90/94/96) | 1.11 → 1.11 s | 257 → **295 ms** (398/295/233) | 0 → 0 | 607 → 628 | 42 → 43 |
| `/ms` | 95 → **95** (89/95/96) | 1.10 → 1.08 s | 245 → **268 ms** (462/268/242) | 0 → 0 | 609 → 630 | 42 → 43 |
| `/en/kul` | 92 → **94** (95/94/87) | 1.08 → 1.09 s | 353 → **281 ms** (263/281/503) | 0 → 0 | 634 → 650 | 47 → 48 |
| `/en/kul/flights` | 93 → **95** (97/95/93) | 0.92 → 0.91 s | 304 → 263 ms (207/263/303) | 0.003 → 0.003 | 584 → 592 | 42 → 42 |
| `/en/kul/map` | 97 → **97** (95/98/97) | 1.07 → 1.08 s | 207 → 205 ms (240/162/205) | 0 → 0.003 | 604 → 609 | 41 → 41 |
| `/en/kul/transport` | 93 → **96** (96/96/96) | 1.10 → 1.07 s | 301 → **219 ms** (219/245/218) | 0.003 → 0.003 | 607 → 600 | 42 → **40** |
| `/en/kul/parking` | 95 → **97** (93/97/98) | 1.11 → 1.12 s | 255 → **188 ms** (304/188/144) | 0 → 0.003 | 602 → 608 | 44 → 44 |
| `/en/guides` | 99 → **98** (95/98/99) | 1.06 → 1.07 s | 103 → 175 ms (254/175/119) | 0 → 0 | 543 → 548 | 38 → 38 |
| `/en/concierge` | 97 → **93** (93/91/95) | 0.92 → 0.92 s | 186 → **311 ms** (311/375/264) | 0 → 0 | 696 → 705 | 45 → 45 |
| `/en/journey` | 98 → **98** (97/98/99) | 0.92 → 0.92 s | 179 → 179 ms (182/179/135) | 0 → 0 | 521 → 526 | 36 → 36 |

Against the brief: performance 95 or more on **7 of 10** medians (not `/en` 94, `/en/kul` 94, concierge 93; round
three 7 of 10, a different three); LCP 2.5 s or less on **10 of 10**; CLS 0.1 or less on 10 of 10 (largest 0.003);
TBT 200 ms or less on **3 of 10** (parking 188, guides 175, journey 179). Budgets: every guidance page measured is
over 500 KB (548 to 609); requests at most 40 now pass on transport (40) and fail on the map (41) and parking (44).

A second set with diagnostics on the final build (`docs/qa/lighthouse-round4/diagnostics/`): concierge **95** (TBT
207/262/353), `/en` **96** (224/231/334), `/en/kul` **93** (325/229/309). Pooled over the six runs, `/en` TBT has a
median of 264 ms (round three 261) and `/en/kul` 295 ms (round three 329): no change beyond the container's spread.
The concierge's six runs (207 to 375, median 287 ms) are all above round three's median (186) and five of the six
above its highest run (its three were 140 to 220), so its rise is probably real, by roughly 80 to 100 ms; its
first-load JavaScript grew 1.0 KB and its longest tasks are React DOM's chunk (201 ms) and the HTML document (139 ms). It is recorded as a wrong-way number (F3) and in open issue 1.

The CI budget step, run locally (F7), also measured two pages this table does not: **a flight page (performance 68 to
75, LCP 4.2 to 4.9 s, its streamed `h1`)** and the board **at 23:17, when its window held no departures (76 to 78, LCP
4.7 s: the empty-state message, painted after the feed answers)**. The flight page measured 64 and LCP 4.4 s in the
original QA (`docs/qa/lighthouse/mobile/flight-detail.json`), so that is not new, but no round since has measured it.

### F2.5 First-load JavaScript and `$RC` reveals

First-load JavaScript, gzip KB (`scripts/qa/first-load-js.mjs`; 39 page routes; framework 128.7 in every row).

| Route | Round three | Round four (final build) |
|---|---|---|
| flight page | 246.7 | **249.1** (0.9 under the 250 budget) |
| `/en/journey` | 243.6 | 246.0 |
| `/en` | 228.7 | 229.5 |
| `/en/kul` | 229.4 | 230.2 |
| board / map | 228.7 / 227.4 | 229.2 / 227.9 |
| parking / transport | 222.2 / 216.2 | 223.2 / 217.1 |
| concierge | 216.1 | 217.1 |
| guides hub / guide topic | 202.4 / 203.8 | 202.6 / 204.5 |
| corporate news story | 202.3 | 203.0 |
| over 250 KB, of 39 | 0 | **0** |
| content and guidance pages (target 170) | 198.6 to 227.4 | **198.8 to 227.9** |

- The trust log's "the home's first JavaScript is unchanged" holds for `TopicStatus` itself (its chunk is in the
  first load of 0 routes); the home grew 0.8 KB from other round-four code in its shared chunks.
- The demo generator is in one 8.9 KB chunk in the first load of **0** routes; zod in 0 client chunks; the icon
  registry (22.8 KB) still in all 39.
- **`h1` in a hidden segment revealed by `$RC`: 0 of 276 sitemap pages** (`rc-scan.py`); 1,264 reveals in all, the
  same distribution as round three (3 on 110 pages, up to 10 on airport pages), all after the `h1`.

### F2.6 Other production measurements (Playwright, Pixel 7 unless stated)

| Measure | Round three | Round four (final build) |
|---|---|---|
| Interaction latency at 4x CPU, worst per run (`interaction-latency.mjs`, 3 runs) | Board typing 88/64/48; direction 160/112/120; home mode 104/120/104; home switcher 128/120/128; `/en/kul` switcher 160/224/160 | Board typing **48/96/104**; direction **88/96/72**; home mode **104/144/112**; home switcher **136/152/160**; `/en/kul` switcher **176/128/144**. All under 200 ms |
| Input before hydration (round three's `early.cjs`, scripts delayed 2.5 s, 4x CPU) | 0 of 6 lost per case | **0 of 10 lost** in each of the four cases; every input landed before hydration |
| Home CLS (`layout-shift.mjs`, `/en` and `/ms`, three viewports, 3 loads) | 0 in all loads | **0 in all 36 loads** (18 normal, 18 at 4x CPU with a slow network); Lighthouse CLS 0 in all 9 home runs |
| Saved flight on the home (MH 2626 at 09:40, delayed; round three's `a08.cjs` with a fixed clock) | CLS 0; card 273 to 477 px (en), 313 to 585 px (ms) | **CLS 0** in en and ms, phone and desktop, also at 4x CPU; card 295 to 499 px (en) and 325 to 597 px (ms) at 390x844 (the same heights as round three, 22 and 12 px lower), 400 to 546 and 454 to 600 px on desktop |
| My journey with a saved flight (B-07) | 0.036 mobile, 0.007 desktop | 0.040 mobile, 0.008 desktop |
| Desktop CLS, 1440x900, 3 loads (E-02's four pages) | `/en` 0, `/ms` 0, `/en/kul` 0.011, concierge 0 | **The same**. Newly measured: airport section pages 0.025 to 0.026 (the section-tab row arrives after a skeleton sized for the compact bar and pushes the page down 48 px; the code is unchanged this round), the board 0.039, transport **0.045 to 0.049** (that shift plus the new fare row settling to today's fare). All phones 0 |
| Flight feed requests | Home 1 batched request (16 KB); `/en/kul` 1 (9 KB) | **The same** with the clock at 18:00. At 22:30 the home and overview make 2 (today and tomorrow: 16 + 13 KB; 8 + 7 KB): the previews take the next morning's flights late in the evening |
| Service worker, first visit to `/en` (E-12; round three's `sw.cjs`) | 62 requests, 685 KB, Cache Storage 1,571 KB | At an 18:00 clock **62 requests, 691 KB**, `/en` twice, Cache Storage 1,588 KB (24 entries); at 22:30, 63 and 706 KB (the next-day feed) |
| HTML, gzip KB | `/en` 60.1, `/ms` 61.6, `/en/kul` 56.4, board 37.5, flight page 93.8; sections 48.2 to 61.5; guides 43.8 to 54.7; concierge 37.2 | `/en` 61.6, `/ms` 63.1, `/en/kul` 58.8, board 38.9, **flight page 96.7**; sections 49.5 to 63.7; guides 45.8 to 56.6; help 56.9; concierge 38.5; journey 38.5; airports 39.8; notices 42.1; corporate 47.0; privacy 45.9 |
| Placement script (round three's `acc-layout.cjs`) | A-01 54 of 54, A-20 first notice 374 px, touts warning 570 / 654 px | A-01 **54 of 54** (bar at most 56 px, `h1` at most 184 px; 18 of 18 clear at 125%); A-13 9 tabs unclipped at 1280 to 1920 px in both languages (one Malay load was read before React revealed the streamed header: 2 of 16 loads at the `load` event, 0 of 16 0.8 s later); A-16, A-17, A-18, A-20 (374 px), A-26 (first filter 618 px) and D-05 **identical**; C-02 warning at **777 px (en) / 860 px (ms)**, moved down by the new fare row and still before every taxi and e-hailing option (first taxi option 2,766 px) |
| Malay pages (138; D-03, D-09, A-24) | 0, 1 (Rapid Penang), 1 | **Identical** |
| Density and reading level (round three's `a14-d14.cjs`) | Facilities 8 tags, 21 toggles, 8 sizes; Transport 6, 9, 9; grade 9.5, ease 50.5 | Facilities 8, **11**, **7**; Transport **5**, **4**, **8**; grade 9.5, ease 50.5 |
| Arrivals set-aside sentence | "2 flights have already arrived …" | Identical, both languages |
| 404s | 12 paths 404 with shell and title; `<main>` empty in the server HTML | Every `MissingPage` 404 (unknown airport, airport section, guide, help topic, news story, outlet; `/en/no-such-page`, `/ms/tiada-halaman`) and the global 404: **404 with the site shell, the title and the "Page not found" `h1` in the server HTML**, 0 failed boundaries, 0 console errors. The `[lang]/[...rest]` catch-all (`/en/nothing/here`, `/en/kul/zzz`, `/en/a/b/c`) still answers 404 with Next's empty error document (`<html id="__next_error__">`, no shell or title until the browser renders it, with the site's default title): unchanged code, open issue 7 |
| Durable metric store (6.1.9) | In memory | The servers wrote `.data/metrics.json` (10 keys, 127 counts from the e2e beacons); after a restart the authenticated `/api/health` listed the same keys with the stored counts |

## F3. Regressions, defects and changes in this round

Changed in this round (each run through `tsc`, `eslint`, the unit tests and the e2e suite afterwards):

1. **Test defect, `e2e/ask-round4.spec.ts`** (run 1, both projects). On a production build the parking page's car
   park list is in the static shell as the Suspense fallback and streams again with the URL's state, so until React
   reveals the streamed copy, `#car-park-kul-long-term-car-park` exists twice (one in a hidden segment) and the
   test's strict locator found two rate lines. The test was written against `next dev`, which does not prerender a
   shell. Fixed in the test: it first asserts that the card exists **once** (waiting for the reveal), then the same
   equality as before. Stricter, not looser; product unchanged.
2. **Cross-package inconsistency, 6.1.1.** The concierge (ask package) still answered a status question with "No
   disruption to the {service} is reported in our sources" while the status lines (trust package) say "Status not
   available"; the trust log left it to the concierge's owner and nobody changed it. Now "Status not available for
   the {service}: our sources have no notice about it, and no live operations feed is connected. Check the signs at
   the airport or ask at an information counter." and the Malay equivalent
   (`src/lib/i18n/features/concierge.ts`, `serviceStatusClear`, en and ms). Two expectations in
   `src/lib/concierge/engine.test.ts` changed to the new sentence (intended, commented). The grounding property test
   passes (the phrasebook is read from the same dictionary).
3. **Cross-package inconsistency, 6.1.10.** Malay copy outside the ask package's areas still called the concierge
   "concierge" while the navigation, the page and the panel say "Tanya Kami": 9 strings in the Malay privacy (7),
   terms (1) and about-this-prototype (1) copy (`features/corporate.ts`) and 1 on the offline page
   (`features/platform.ts`) now say "Tanya Kami".
   Only storage key names (`ma:concierge-…`) still contain the word on Malay pages.
4. **Test defect, `e2e/shell.spec.ts`** (run 3, CI mode, phone). "The first board row is inside the first 664 px"
   and "a flight saved from the board appears above the journey modes" used the real clock; from about 22:55 to
   05:05 Kuala Lumpur time (14:55 to 21:05 UTC, a quarter of a CI runner's day) the KLIA board's window holds no
   demonstration departures, so both failed, with their retry. They now fix the browser clock to the busy morning the
   flight specs use (the feed answers for that instant); the assertions are unchanged. Pre-existing; first seen
   because this round ran late.
5. **Workflow error, `lighthouserc.json`** (the CI step "Lighthouse budgets"). Lighthouse CI 0.16 refuses
   `aggregationMethod` beside `assertMatrix` ("Cannot use assertMatrix with other options") and exits 1 before any
   assertion is evaluated, so the step could never report a budget. `aggregationMethod: "median-run"` moved into each
   of the three matrix entries; the assertions are unchanged and now evaluate (F7).

Wrong-way numbers, not fixed (none crosses a target that was met in round three):

- Concierge Lighthouse 97 → 93 and 95, TBT about +80 to 100 ms (F2.4).
- Transport desktop CLS 0.045 to 0.049 from the new fare row and the late section tabs (target 0.1).
- HTML +1.3 to 2.9 KB gzip on every page and first-load JavaScript +0.2 to +2.4 KB per route (the flight page is
  0.9 KB under 250); service-worker first visit +6 KB; My journey mobile CLS 0.036 → 0.040.
- `e2e/shell.spec.ts` A-03 ("one exact flight number opens that flight") can time out waiting for network idle on
  `/en/kul` when its worker's single client address has been rate-limited (429 on the board feed): 0 failures in
  four full-suite runs, but 1 in 2 isolated runs of `shell.spec.ts` and 6 of 46 when repeated. A test-harness
  interaction (one address per worker, twice the feed requests late at night), not a product change; open issue 10.

## F4. Acceptance: re-review 6.1 and the gallery notes

Evidence from the final build: the e2e assertions plus `scripts/qa/acceptance-round4.mjs` (numbers, clock fixed at
18 November 09:40 where flights matter) and 15 screenshots looked at (`/en/kul` status card 1440; home saved-flight
card 390; flight summary and delay step 390; board 1440; transport 390; map 390; concierge parking answer 390;
`/en/airports` 1440; Lawas 390; `/ms` 390; accessibility statement 390; `/en/no-such-page` 1440 dark; Ipoh preview
390; offline page 390 after an early disconnect).

| 6.1 item | Verdict | Evidence (final production build) |
|---|---|---|
| 1 Status-line semantics | **Verified** (concierge part after F3 item 2) | `/en/kul` and `/ms/kul`: 0 "Checked hh:mm", 0 "No disruption", 3 lines "Status not available" / "Status tidak tersedia", the Aerotrain line "Notice dated 7 Oct 2026", lead "From notices published up to 7 Oct 2026. No live operations feed is connected yet.", where to check with a link to the official contacts; flight page and transit (en, ms): 0 and 0, "From notices published up to 7 Oct 2026; no live feed."; home strip "status not available (no live feed)" or, with the planned Aerotrain notice, "1 service has a notice" (screenshot `/ms`); concierge "Status not available for the train between Terminal 1 and Terminal 2: …" (en, ms). The concierge sentence carries no notices date |
| 2 Day-of-travel residuals | **Verified**; other airlines' notice periods need airline data | MH 2626 at 09:40 (scheduled 10:50, now 12:00): home card "Check-in closes 11:00 · Now: Check in and drop your bags" (no 07:50, no past 09:00); My journey "Check-in closes 11:00", "Now"; flight summary "Delayed: now 12:00 · … · Check-in closes 11:00 · Boarding 11:15"; 12 steps, **0 "Done:"**, 4 "Past:"; delay step "Flight status:" with "The times below follow the new departure time, 12:00"; arrive-by 09:00 on the new basis; "Act now: If nobody has arranged assistance yet, contact Malaysia Airlines now …"; at 18:00 the day before, the sourced 48-hour warning; an AirAsia flight inside two days: "we do not know how much notice AirAsia needs" (no invented hours); "Your needs: wheelchair, older traveller." |
| 3 One fact, one answer | **Verified**; tariff needs MAHB (OOS-03) | Price table: Long Term "Rates not verified: our sources give a daily maximum of RM 32; …" with 3 cells marked not verified, Terminal 1 and Terminal 2 their own sentences, Preferred Parking none; concierge lead "No parking rates at KLIA are verified. The lowest daily maximum in our sources is RM 32, at Long Term Car Park (LTCP)." and the cards' lines equal the page's (e2e); help FAQ contains the line and not the old wording; `content.test.ts` "one fact, one answer" passes |
| 4 Concierge | **Verified** | Weather and durian: "I can’t answer that from our verified content. For a definite answer, contact Malaysia Airports customer support (group line), +60 3 8777 0000.", no cards, contacts shown; wheelchair + AirAsia (en, ms): AirAsia's rules not published, no Calm Room card, no Malaysia Airlines rule; Malaysia Airlines named: its 48-hour rule; "tandas OKU", accessible toilet, smoking: one grammatical "not published" phrase per category; lift: step-free not published, with the map; the 2027 fare change has no "In effect"; collapsed phone heights **788, 968, 1,163, 1,181, 923, 881 px** (identical to the log; round three up to 2,301) with "Show N more items" (`aria-expanded`) |
| 5 Search relevance | **Verified** | "Fast Track (Terminal 1)" and "(Terminal 2)"; "smoking"/"merokok" 1 honest result; "wifi" and "Wi-Fi" 2 results, honest first; "taxi" 1 result, no liquids rule; "accessible toilet" and "tandas OKU" lead with "not published yet"; "surau" prayer rooms only; "parking" leads with "Parking at KLIA: prices and car parks"; home field "No flights match “parking”. Pages that do are listed below, first: Parking at KLIA: prices and car parks.", 0 "0 flights found" |
| 6 Answer-first and placement | **Verified** (one residual noted by its package) | Transport fare at **433 px (en), 495 px (ms)** at 390x844 (was 1,658 / 1,846), above the warning (711 / 774); Malay at 125% text 881 px, still above the warning (1,211); transit summary at 454 px and in view after the layover changes; map From at 544 px, **0** elements over the disclaimer; desktop board first row **798–850 px (en), 819–871 px (ms)**; Follow **1,321** / My needs **1,375** px (ms 1,317 / 1,425), under 1,688; at 320x256 `--spacing-sticky` 0 px and the composer static; facilities at 320 px and 125%: 0 clipped chips (en, ms); Malay mid-word breaks 0 (e2e) |
| 7 Density (A-14) | **Partly** | One source list per section on facilities (21 → 11 toggles), transport (9 → 4), transit (16 → 6); map tags 42 → 19 and Demo 18 → 4 (one per level); type sizes facilities 7, transport 8. Not met: parking unchanged (8 toggles, 4 Demo labels; the layout log's recommendation was not applied); the flight page still has 21 tags, 7 toggles and 8 Demo labels; the home, `/ms`, the KLIA overview and the flight page show **9** type sizes (A-14: at most 8 on any page) |
| 8 Thin and directory-only airports | **Verified** (team part); airline and own contact for 33 airports need MAHB data | Lawas: 0 mode radios, "This airport's own phone number: Not published …", airlines not published; KLIA "Malaysia Airlines, All Nippon Airways (ANA), Batik Air Malaysia and 13 more"; `/en/airports` and `/ms/airports`: 39 depth chips, **3 / 18 / 18**, with the legend (screenshot) |
| 9 Measurement (E-17) | **Verified** | `data-handoff`: parking-booking (2 on parking), fast-track-booking (facilities 2, overview 2, flight timeline 1), lounge-operator (3), rail-tickets (1); e2e confirms `utm_campaign` on click and the beacon; the file store kept its counts across a server restart (F2.6). Answer states for the other top tasks remain E-17's open part |
| 10 Statement and Malay copy | **Verified** (Malay elsewhere after F3 item 3); contact and response time need MAHB | Statement (en, ms): "Last reviewed 21 November 2026, after the fourth round of fixes", focus behaviour, 200 and 400% zoom, WebKit not tested, no "focus stays where it was", the contact sentence and the official channels; Malay `h1` "Semak penerbangan, rancang perjalanan anda."; "Tanya Kami" in title, `h1` and nav; the short placeholder "Penerbangan" fits (screenshot at 390) |

| Gallery note | Verdict | Evidence |
|---|---|---|
| 1 React #419 on three 404s | **Verified** | `/en/no-such-page`, `/ms/tiada-halaman`, `/en/guides/no-such-guide`: **404** on `next start`, the `h1` in the server HTML, 0 failed boundaries outside `<noscript>`, **0 console errors** (screenshot of the first in dark mode) |
| 2 Next-day rows without a date | **Verified** | Ipoh at 11:00 on 18 November: 15:30 (no label), "09:25 Tomorrow", "10:45 Tomorrow" (screenshot) |
| 3 Offline page against its toast | **Verified, on the production worker** (the trust log could not run it) | Offline at DOMContentLoaded, before the worker was ready: card "Nothing is saved on this device yet: the connection dropped before offline saving was ready …" and toast "You are offline: nothing is saved on this device yet" (screenshot); back online, the registration was retried and the worker controls the page; offline after it was ready: card "Pages you open are saved …" and toast "You are offline: showing saved information" |
| 4 "MH 2" | **Verified** | 9 results: demonstration flights and two "Malaysia Airlines (MH)" airline entries (Penang; KLIA Terminal 1); no result on the digit alone (a fact-check re-run with the clock at 09:40 on 18 November and at 00:15 on 22 November gave 10, made up the same way). The KLIA entry's summary reads "KLIA Terminal 1 · [object Object] · …" (found in that fact-check; open issue 10) |

**The round-four logs' own numbers.** Every number re-measured here matched, except: Follow, My needs and the needs
control are 4 px higher than the trust log's (1,321 / 1,375 / 1,871 px against 1,325 / 1,379 / 1,875), and parking
shows 4 Demo labels against the layout log's 5 (a different count of the same page), and the ask log gives
`e2e/ask-round4.spec.ts` 10 tests where the file has 9 (with `concierge.spec.ts`'s 11, its "20 of 20"). "The
home's first JavaScript is unchanged" is true of the lazily loaded `TopicStatus` only (F2.5). The layout log's "the production status code
needs a production run": the three 404s answer 404 on `next start`.

**Round-three items a round-four change could touch**, re-checked: A-01, A-04 and A-27 (e2e), A-08 (CLS 0), A-10
(CLS 0), A-12 and B-08 (search and engine tests, e2e), A-13, A-16, A-17, A-18, A-20, A-26, B-02 and B-07 (journey
states: `past` is not `done`, and no step tells the passenger to go anywhere after departure; e2e and
`journey.test.ts`), B-21, C-02 (warning still before every taxi option), C-06 (404s on `next start`, e2e), D-02 (Fast
Track card and timeline step, now with the booking hand-off), D-05, D-09, D-13, E-22. All still met. **B-01** is met
under the re-review's revised wording: its criterion's "No disruption reported in our sources as of hh:mm" is exactly
what 6.1.1 asked to replace with the notices' date and "Status not available".

## F5. Acceptance, all 101 P0 and P1 items

| Count | P0 (48) | P1 (53) | All (101) |
|---|---|---|---|
| Verified | 39 (round three 39) | 46 (46) | **85** (85) |
| Not verified | 9 (9) | 7 (7) | **16** (16) |
| Regressed | 0 | 0 | **0** |

No item changes state. Movement inside the 16:

| ID | P | Round four evidence |
|---|---|---|
| A-14 | P0 | Closer: source toggles −48% (facilities) and −56% (transport) against round three, type sizes 7 and 8 there. Still not met: 9 type sizes on the home, `/ms`, the overview and the flight page ("at most 8 on any page") |
| D-04 | P0 | Malaysia Airlines' 48-hour rule now drives a warning and the concierge, and other airlines get an honest "not published, ask the airline"; the criterion's AirAsia, AirAsia X, Batik Air and top-carrier rules are still missing (airline data) |
| E-17 | P1 | Every listed commercial hand-off now measured, with campaign parameters, and the counts are durable; answer states still only for the board, flight page and parking prices |
| E-06 | P0 | The workflow's jobs were run locally (F7) and one configuration error fixed; it has still not run on a CI runner, and WebKit has not run |
| A-09, E-01, E-02, E-03 | P0 | As F2.4 and F2.5: TBT `/en` 295 and `/ms` 268 ms; 7 of 10 pages at 95; a flight page at 68 to 75 with LCP 4.2 to 4.9 s; content pages 198.8 to 227.9 KB. Congested Wi-Fi LCP not re-measured (nothing before first paint changed but 1 to 3 KB of HTML) |
| B-09, D-07, C-08, D-14, E-09, E-11, E-12, E-14 | P0/P1 | Unchanged (E-11 and E-12 a few KB heavier, F2.6) |

The 16 not verified: P0 A-09, A-14, B-09, D-04, D-07, E-01, E-02, E-03, E-06; P1 C-08, D-14, E-09, E-11, E-12, E-14,
E-17.

## F6. Measurement scripts, now in the repository

The QA report noted the measurement scripts lived only in session scratch folders. Clean versions are now in
`scripts/qa/` with a README (what each measures, how to run it against a local build, dependencies, how to read the
numbers); every path is an argument or relative, and every one was used for this round:

| Script | Measures | Used for |
|---|---|---|
| `crawl-static.py` | Server-HTML link crawl: status, redirects, anchors | F2.3 |
| `crawl-rendered.mjs` | Link crawl after hydration, with `--clock` and `--flight` | F2.3 |
| `search-index.mjs` | Search-index documents and anchors | F2.3 |
| `canonical.py` | Canonical and `hreflang`, canonicals per response | F2.3 |
| `rc-scan.py` | Pages whose `h1` is revealed by `$RC` | F2.5 |
| `first-load-js.mjs` | First-load JavaScript per route from the build manifests | F2.5 |
| `lighthouse.mjs` | Lighthouse harness (median of N; desktop preset, applied-throttling profiles, diagnostics) | F2.4 |
| `interaction-latency.mjs` | Event Timing at 4x CPU for five interactions | F2.6 |
| `layout-shift.mjs` | Home CLS on three viewports, optional 4x CPU and slow network | F2.6 |
| `acceptance-round4.mjs` | The numbers behind the F4 table | F4 |

No dependency was added to `package.json`: the Node scripts use the project's `@playwright/test`, the Python scripts
the standard library, and Lighthouse is installed in a separate folder and named with `LIGHTHOUSE_CLI` (README). The
older one-off checks (`early.cjs`, `a08.cjs`, `sw.cjs`, `acc-layout.cjs`, `a14-d14.cjs`, `ms-crawl.py`,
`htmlsize.py`, `feedreq.cjs`, `arrivals.cjs`) were run from round three's copies in the session scratch folder, with
a clock argument added to three of them, for comparability; they are not in the repository.

## F7. CI, run locally (`.github/workflows/malaysia-airports-ci.yml`)

| Job / step | Result here |
|---|---|
| verify: checkout, Node 22 | Not applicable / Node 22.23.4 |
| Install (`npm ci`) | **Pass**, run in a scratch copy of `package.json` and the lockfile (the checkout's `node_modules` was not replaced): 486 packages, 0 vulnerabilities, one deprecation warning (`eslint@9.39.5`) |
| Audit production dependencies (gate) / all (report) | **Pass** / **Pass** (0 and 0) |
| Route types, type check, lint, unit tests | **Pass** (`npx next typegen`, `tsc` 0, `npm run lint` 0, `npm test` 554 of 554) |
| Production build (`npm run build`, `APP_VERSION` set, no `NEXT_PUBLIC_SITE_URL`) | **Pass** (into `.next-ci`, so the measured `.next` was kept; 0 warnings) |
| Install browsers | **Not run** (this round's brief: no `playwright install`). Chromium is present; WebKit is not |
| End-to-end (desktop, phone, WebKit phone; `CI=true`, `E2E_STATUS_CODES=1`, trusted client header) | Desktop and phone **pass** (run 4: 428 passed, 0 failed, 0 flaky, 6 skipped) after F3 item 4 (run 3 had 2 failures at night). **WebKit cannot run here**: with `PLAYWRIGHT_WEBKIT=1` the suite has 651 tests and every `webkit-phone` test stops at `browserType.launch: Executable doesn't exist at /opt/pw-browsers/webkit-2359/pw_run.sh` |
| Lighthouse budgets (Lighthouse CI 0.16.0, 7 URLs x 3) | Collected 21 runs (locally with Playwright's Chromium and `--no-sandbox`, as root). **The step was wrong**: assert stopped with "Cannot use assertMatrix with other options" (F3 item 5). After the fix the assertions evaluate and **fail, as the budgets predict: 14 failures** — TBT on `/en` (260), `/ms` (210), the board (332), parking (224) and the flight page (356); script bytes on `/en` and `/ms` (360 KB transferred against 256 KB: Lighthouse counts every script fetched in the load window, not first-load JavaScript); performance and LCP on the board (76, 4.7 s at 23:17 with an empty window) and the flight page (75, 4.7 s); bytes on the baggage guide (566 KB) and parking (623 KB, 41 requests). Journey passes everything. Summary: `docs/qa/lighthouse-round4/ci-budgets/` |
| Keep reports | Not applicable (GitHub artifact upload) |
| CodeQL | **Cannot run here**: a GitHub-hosted action; no CodeQL CLI in the container |
| Secret scan (gitleaks, full history) | **Cannot run here**: no Docker daemon, and the scan reads the git history, which this round's brief does not allow. A pattern scan of the working tree (private keys, AWS, GitHub, Slack, Google and Anthropic-style keys; `node_modules` and build output excluded) found nothing |

So on a runner the workflow would now fail only where the product misses its budgets (the Lighthouse step) and,
until WebKit runs once, nobody knows whether the WebKit project passes. The CI build sets no
`NEXT_PUBLIC_SITE_URL` (canonicals name `http://localhost:3000`); no test depends on it, so this was left as is.

## F8. Open issues, ranked

"Team" = fixable by the delivery team. "MAHB" = depends on MAHB data, systems or partners.

1. **TBT over 200 ms on 7 of 10 pages; performance under 95 on `/en` (94), `/en/kul` (94) and the concierge (93);
   the concierge about 80 to 100 ms slower than in round three** (A-09, E-01; P0). Team. Long tasks are the HTML
   document and React DOM's and the Next.js runtime's chunks; the CI budget step fails on TBT on five URLs.
2. **Flight page LCP 4.2 to 4.9 s, performance 68 to 75; the board 4.7 s when its window is empty at night** (E-01,
   E-02; P0). Team. The flight page streams its `h1` (dynamic segment); the board's empty-state message is painted
   only after the feed answers. Both are in the CI budget set.
3. **CI and WebKit never run on a runner** (E-06; P0). Team. Every step that can run here passes except the budgets;
   run the workflow once with WebKit, and keep the chaos and contract tests in it (the last code part of B-09).
4. **First-load JavaScript on content pages 198.8 to 227.9 KB** (target 170) and the flight page at 249.1 KB, 0.9
   KB under 250 (E-03; P0). Team: the icon registry (22.8 KB on all 39 routes) and the shell's client islands.
5. **Density on the parking and flight pages, and 9 type sizes on the home, `/ms`, the overview and the flight page**
   (A-14, 6.1.7; P0). Team (design owner): apply the layout log's parking recommendation (one source list, one Demo
   marker) and the same to the flight page.
6. **Byte, request and HTML budgets** (E-01, E-11, E-12). Team. Guidance pages 548 to 609 KB; HTML 38 to 64 KB gzip
   (flight page 96.7); service-worker first visit 62 requests and 691 KB.
7. **The `[lang]/[...rest]` catch-all 404s send Next's empty error document** (no shell, no title, no "Page not found"
   in the HTML; the browser renders the body under the site's default title). Team (low): render `MissingPage` there,
   as the other routes now do.
8. **Congested Wi-Fi LCP 2.57 and 2.68 s** (E-02; last measured in round three). Team.
9. **The concierge's on-device flights** (B-09; P0). Team; the official feed is MAHB (OOS-01).
10. **Low, team**: desktop CLS 0.025 on airport section pages (section tabs arrive after a compact-bar skeleton) and
    0.045 to 0.049 on transport; e2e A-03 sensitive to rate limiting of its worker's address (give each test its own
    address, or wait for the field rather than network idle); the Malay transport fare at 881 px at 125% text; the
    "LGK" label clipped at the left edge of the `/en/airports` schematic map at 1440 px; `.lighthouseci/` is not
    git-ignored; two search-index airline summaries show "[object Object]" in both languages (`airline:kul:mh`,
    `airline:pen:cx`: the check-in text is passed unpicked in `src/lib/search/documents.ts`; found in the
    documentation fact-check); no canonical in the HTML on 124 routes (E-14), answer states for the other top
    tasks (E-17), enforced CSP keeps `'unsafe-inline'` (E-09), reading level (D-14).
11. **Rate limits behind an undeclared CDN** (deployment). MAHB: set `TRUSTED_CLIENT_IP_HEADER` or
    `TRUSTED_PROXY_HOPS` and deploy the edge rules (OOS-11).
12. **Facts only MAHB, airlines or partners can supply**: assistance rules and notice periods for AirAsia, AirAsia X,
    Batik Air and the other carriers (D-04); the operating airline and own phone line of the 33 airports without a
    content file (6.1.8); an accessibility contact and response time (6.1.10); a live operations feed and notices CMS
    so status lines can carry a checked time again (OOS-02); the parking tariff (OOS-03); the Immigration
    Department's wording for departing citizens (D-07); taxi, rail and e-hailing places on the map (C-08); Fast Track
    price, hours and seller (D-02); located accessibility facts (OOS-07); native Malay review, including "Tanya Kami"
    and the new `h1` (OOS-14). MAHB.

## F9. How to reproduce

```bash
npx tsc --noEmit && npx eslint . && npx vitest run && npm audit --omit=dev
rm -rf .next && NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100 &   # stop it by its PID afterwards
npx playwright test --trace off
mkdir -p out   # or any folder outside the repository (scripts/qa/README.md)
python3 scripts/qa/crawl-static.py http://localhost:3100 out/crawl-static.json
node scripts/qa/crawl-rendered.mjs --out=out/crawl-rendered.json --clock=2026-11-18T09:40:00+08:00 --flight=mh2626-20261118-d
node scripts/qa/search-index.mjs && python3 scripts/qa/canonical.py http://localhost:3100 out/canonical.json
python3 scripts/qa/rc-scan.py http://localhost:3100 out/rc-scan.json && node scripts/qa/first-load-js.mjs .next out/fljs.json
LIGHTHOUSE_CLI=<separate install>/node_modules/lighthouse/cli/index.js node scripts/qa/lighthouse.mjs docs/qa/lighthouse-round4 3 en=http://localhost:3100/en ...
node scripts/qa/interaction-latency.mjs && node scripts/qa/layout-shift.mjs && CPU=4 NET=1 node scripts/qa/layout-shift.mjs
node scripts/qa/acceptance-round4.mjs
```

Files changed in this round: `e2e/ask-round4.spec.ts` and `e2e/shell.spec.ts` (F3 items 1 and 4),
`src/lib/i18n/features/concierge.ts` and `src/lib/concierge/engine.test.ts` (item 2),
`src/lib/i18n/features/corporate.ts` and `src/lib/i18n/features/platform.ts` (item 3), `lighthouserc.json` (item
5), the new `scripts/qa/` (11 files) and `docs/qa/lighthouse-round4/`, and this section.

# Round five

Owner: release and verification. Date: 22 November 2026 (measurements 02:37 to 05:50 Kuala Lumpur time). Scope:
the three round-five packages (`docs/qa/fixes/round5-speed.md`, `round5-flight.md`, `round5-polish.md`), checked on
a production build (`.next` deleted, then `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build`, served by
`TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100`); every claim in the three logs checked against
that build; round four's verified 6.1 items and gallery notes repeated where a round-five change could touch them;
the full suite run three ways (as configured, in CI mode as the workflow runs it, and with the browser clock at
night); and the CI workflow's jobs run locally as far as this container allows. Rounds one to four above are
unchanged.

**Result.** Types, lint, **581 unit tests** (577 as delivered, 7 of 7 runs; 4 added here), `npm audit` (0 and 0),
the build (0 warnings, 363 static pages), **526 end-to-end tests: 512 passed, 0 failed, 14 skipped** on the final
build with the real clock, in CI mode and with the browser clock at night, the axe scans (**0
violations** in 55 call sites in 14 specs, plus 68 scans of the states round five added; one intermittent
`target-size` result in one night run, not reproduced in 236 repeats, G3 item 5), the link crawls (**0 broken
links, 0 missing anchors**, 0 redirects), **exactly one canonical per response and one in the head on 276 of 276**
(152 in round four), and **0 of 276** pages with the `h1` revealed by `$RC`. **One regression was found and fixed**:
when the platform runtime's script (made lazy in this round) could not be fetched, every page, the offline page
included, was replaced by "This page couldn't load"; the flight page's new lazy parts did the same inside the page
(G3 item 1). A related round-five slip, "My needs" tapped before its lazy control arrives jumping to nothing, is
fixed too (item 2). **Acceptance of the 18 round-five claims: 16 verified, 2 partly, 0 not verified, 0 regressed
on the final build** (the delivered build regressed gallery note 3's offline page, G3); of round four's re-checks,
6.1.7 stays partly and gallery note 3 is now partly, the rest verified. The backlog count does not move: **85
verified, 16 not verified, 0 regressed** of 101 (G5); A-14, B-09, E-03, E-11, E-12 and E-14 are closer. Lighthouse:
performance 95 or more on **8 of 10** pages in the first set and 7 of 10 in the second (round four 7 of 10); LCP 2.5
s or less on 10 of 10, and now on **the flight page (1.22 s, performance 94 and 96; round four 68 to 75 and 4.2 to
4.9 s)** and **the empty night board (0.92 s, 95 to 96; round four 76 to 78 and 4.7 s)**; TBT 200 ms or less on 2 and
4 of 10 (round four 3 of 10). The concierge's round-four rise is gone (TBT 311 → 183 ms pooled, performance 97 to
98); on the other pages TBT stays within this container's spread of round four, and the budget step fails 10
assertions (round four 14).

## G1. Clean-up before the checks

- Nothing from this checkout was running and nothing listened on ports 3241 to 3243 or 3251 to 3253 (or 3100): the
  three engineers had stopped their servers. There was no `.next-r5*` folder, and `tsconfig.json` and
  `next-env.d.ts` named only `.next` (the polish engineer had restored `next-env.d.ts`, as the other two logs say
  its owner should). Nothing to remove.
- `.next` (round four's build `ygqxXIFcmSWq51rkxYSGE`) was deleted and rebuilt from clean three times: as delivered
  (`xsWRXXv7gNRBuBLswkjlO`), after G3 item 1 (`o8PZoev6Xy67wES104dOL`) and after G3 item 2. The final build,
  `b4AW-Kxsx1vSRiJq7KWD0`, is left in `.next`.
- Every server was stopped by its process group. The CI-style build (`.next-ci`), the lines Next.js added for it to
  `tsconfig.json` and `next-env.d.ts` (both files restored from copies taken before), the Lighthouse CI reports
  (`.lighthouseci`, moved to the session scratch folder; a summary is in `docs/qa/lighthouse-round5/ci-budgets/`),
  `playwright-report/`, `test-results/` and the metric file the servers wrote (`.data/`, git-ignored) were removed
  at the end.
- One `git --version` ran by mistake inside a longer command line (it prints the program's version and reads no
  repository). No other git command was run.

## G2. Results

### G2.1 Static checks, unit tests and build

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors (incremental, then a full `--incremental false` check; again after each change in G3) |
| `npx eslint .` | 0 problems (includes `scripts/qa/`) |
| `npx vitest run` | As delivered: 40 files, **577 passed**, 0 failed, in **7 of 7** runs (round four 554). Final: 41 files, **581 passed** (G3 item 1 adds `src/lib/retrying-import.test.ts`) |
| `npm audit --omit=dev` / `npm audit` | 0 vulnerabilities / 0 vulnerabilities |
| `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build` | Succeeds from clean in 36 to 38 s, **0 warnings**, 363 static pages (round four 365: the catch-all's prerendered fallbacks `◐ /en/[...rest]` and the others became `○ /en/not-found` and `○ /ms/not-found`, the polish package's intended change; the rest of the route table is identical) |

### G2.2 End-to-end and accessibility (production build, desktop 1440x900 and phone Pixel 7 390x844, `--trace off`)

| Run | Build | Clock | Tests | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|---|---|---|
| 1 | As delivered | Real, 02:38 to 02:46 | 522 | **508** | **0** | 14 | See the note on the night window below |
| 2 | After G3 item 1 (+4 tests) | Real, 04:00 to 04:08 | 526 | **512** | **0** | 14 | |
| 3 | CI mode (`CI=true`, retries 1, 2 workers, `E2E_STATUS_CODES=1`), CI-style build | Real, 04:15 to 04:22 | 526 | **512** | **0** | 14 | 0 flaky |
| 4 | After G3 item 1 | Browser 22 Nov 23:30 | 526 | 509 | 3 | 14 | 2 are a harness artefact, 1 intermittent (G3 item 4) |
| 5 | After G3 item 1 | Browser 18 Nov 23:30 | 526 | 511 | 1 | 14 | Intermittent axe `target-size` (G3 item 5) |
| 6 (final) | Final | Real, 04:57 to 05:05 | 526 | **512** | **0** | 14 | |
| 7 (final) | Final | Browser 18 Nov 23:30 | 526 | **512** | **0** | 14 | |

**The night window.** Round four put the board's empty window at about 22:55 to 05:05. On 22 November the first
departure is at 07:00 and the board looks six hours ahead, so with the real clock the window is empty only from
about 22:55 to 01:00: runs 1 to 3 saw a board with rows. The night runs (4, 5 and 7) therefore fix **the browser
clock** at 23:30 Kuala Lumpur time for every page whose test does not pin its own clock: `scripts/qa/night-clock.cjs`
(new, G6) wraps `@playwright/test` so each test context gets an init script that shifts `Date` (time keeps running);
the feed answers for the browser's instant, so the board shows "No departures between 23:20 and 05:30". Tests that
pin a clock keep theirs. Run 4 used 22 November and showed why the date must be the pinned tests' date (18
November): see G3 item 4.

The 14 skips are round four's 6 project-specific ones plus 8 new deliberate ones (the header tooltip and concierge
panel on the phone, the phone type-size budget on desktop, the four desktop section-shift checks on the phone).
92 tests are new in round five: `speed-round5.spec.ts` 24 (4 of them added here, G3), `flight-round5.spec.ts` 26
and `polish-round5.spec.ts` 42, on both projects. The spec changes the logs declare were read: A-03 in
`shell.spec.ts` gets its own client address and waits for hydration (assertions unchanged), and
`transport.spec.ts` expects "Simulated space" where the Preferred Parking card said "Demo" (the intended change).
None removes an assertion. A-03 with `--repeat-each=5`: **30 of 30**, both projects. The two regression tests of G3:
12 of 12 on repeat; 6.1.6's "My needs" test 20 of 20 after G3 item 2.

**Axe: 0 violations** in every run except one intermittent result in run 5 (G3 item 5). 55 scan call sites in 14
specs (round four 54 in 13; first reported as 60 in 13 and 59 in 12, a count that included six local helper
definitions and missed `shell.spec.ts`'s own helper), all with the shared tag list (wcag2a, wcag2aa, wcag21a,
wcag21aa, wcag22aa), on both projects. The new speed and flight specs scan nothing, so the states round five added were scanned here
(`acceptance-round5.mjs axe`, the same tags): the night board (en, ms), the flight page before the feed answers
and after, the catch-all 404s (en, ms), parking and transport (en, ms), `/en/airports`, `/en`, `/ms`, `/en/kul`,
My journey with a saved flight, the concierge's "could not be loaded" answer, each in light and dark at 390 and
1440 px (66 scans on the final build), and the header tooltip open in light and dark (2 scans): **0 violations**.
Lighthouse accessibility is
**100 in every run** of this round that scores it.

### G2.3 Links, search index and canonicals (`scripts/qa/`; a fresh client address per request)

| Check | Result (final build) |
|---|---|
| Static HTML, 276 sitemap URLs (`crawl-static.py`) | **438 pages, 1,170 unique links, 0 broken, 0 missing anchors, 0 links through redirects** (identical to round four) |
| Rendered in Chromium after hydration (`crawl-rendered.mjs`, round three's settings: clock 18 November 09:40, MH 2626 saved) | **285 pages, 1,541 unique links, 1,033 targets, 226 fragment links, 0 broken, 0 missing anchors, 0 redirected** (round four 1,535, 1,027, 226; the delivered build 1,524, 1,016, 226). The totals move with the demonstration-flight links the thin airports' previews show when they are read (the README's caveat); `/en/btu`, `/en/myy` and `/en/twu` each list 12 flights, all answering 200 |
| Search index, `/en` and `/ms` (`search-index.mjs`) | **446 documents** (223 per language), 308 pages, 172 anchors, **0 broken, 0 missing**; **0 documents with "[object Object]"** (2 per language in round four) |
| Canonical and hreflang (`canonical.py`, stricter this round, G6) | 276 of 276 self-canonical with `en` and `ms` alternates; **exactly one canonical `<link>` in the head on 276 of 276** (round four 152) and none elsewhere in the document; **one canonical per response on 276 of 276** (one `Link` header, the same URL); flight pages (en, ms) and four 404s the same. Hreflang alternates are in the head on 152 and in the `Link` header on 276 |
| `$RC` (`rc-scan.py`) | **`h1` in a hidden segment: 0 of 276**; 1,264 reveals, round four's distribution (3 on 110 pages, up to 10 on airport pages), all after the `h1` |

### G2.4 Lighthouse mobile (`scripts/qa/lighthouse.mjs`, Lighthouse 13.6, Moto G Power, simulated slow 4G, 4x CPU; 3 runs, median)

Before = round four (`docs/qa/lighthouse-round4/`). Set 1 = the build as delivered, 02:48 to 02:55 Kuala Lumpur time
(`docs/qa/lighthouse-round5/`); set 2 = the final build, 05:14 to 05:21, on every page within 2 points or 20 ms of a
target (`docs/qa/lighthouse-round5/second-set/`, with diagnostics). The final build differs from the delivered one
only in the failure paths of G3 (first-load JavaScript +0.1 to 0.2 KB). At both times the board's window held
departures (from 07:00), as in round four's table; the empty night board is measured separately below. KB = 1,024
bytes. Shared 4-vCPU container, nothing else running (set 2 began just after an e2e run, load average 3.6 and
falling); Lighthouse's CPU benchmark index ranged from 1,276 to 2,913.

| Page | Performance before → set 1 → set 2 (runs) | LCP before → after | TBT before → set 1 → set 2 (runs) | CLS | KB before → after | Requests |
|---|---|---|---|---|---|---|
| `/en` | 94 → **95** (95/95/95) → **95** (95/95/93) | 1.11 → 1.09 s | 295 → 257 (251/257/257) → 272 (272/263/311) | 0 | 628 → 624 | 43 → 43 |
| `/ms` | 95 → **94** (94/93/94) → **91** (86/97/91) | 1.08 → 1.12 s | 268 → 293 (293/307/274) → 377 (541/204/377) | 0 | 630 → 625 | 43 → 43 |
| `/en/kul` | 94 → **94** (93/95/94) → **93** (92/93/95) | 1.09 → 1.11 s | 281 → 301 (316/270/301) → 323 (335/323/243) | 0 | 650 → 621 | 48 → **44** |
| `/en/kul/flights` (rows) | 95 → **96** (94/96/97) → **96** (99/94/96) | 0.91 → 0.92 s | 263 → 212 (283/212/200) → 242 (98/292/242) | 0.003 | 592 → 587 | 42 → 41 |
| `/en/kul/map` | 97 → **96** (95/96; one `NO_NAVSTART`) → **94** (94/95/93) | 1.08 → 1.07 s | 205 → 257 (257/242) → 288 (288/259/302) | 0.003 → 0 to 0.003 | 609 → 605 | 41 → **40** |
| `/en/kul/transport` | 96 → **95** (96/95/95) → **97** (93/98/97) | 1.07 → 1.07 s | 219 → 268 (231/268/273) → **183** (332/170/183) | 0.003 | 600 → 594 | 40 → 39 |
| `/en/kul/parking` | 97 → **96** (96/95/98) → **95** (91/97/95) | 1.12 → 1.11 s | 188 → 221 (221/261/170) → 273 (367/199/273) | 0 to 0.003 | 608 → 602 | 44 → 43 |
| `/en/guides` | 98 → **98** (98/99/98) | 1.07 → **0.91 s** | 175 → **162** (162/110/167) | 0 | 548 → 539 | 38 → 37 |
| `/en/concierge` | 93 → **97** (97/96/97) → **98** (97/99/98) | 0.92 → 0.92 s | 311 → 209 (209/239/182) → **169** (183/130/169) | 0 | **705 → 558** | 45 → **39** |
| `/en/journey` | 98 → **99** (99/98/99) | 0.92 → 0.91 s | 179 → **126** (126/170/125) | 0 | 526 → 519 | 36 → 35 |

Against the brief: performance 95 or more on **8 of 10** medians in set 1 (not `/ms` 94, `/en/kul` 94) and 7 of 10
with set 2 (not `/ms` 91, `/en/kul` 93, the map 94); round four 7 of 10. LCP 2.5 s or less on **10 of 10** (largest
1.15 s). CLS 0.1 or less on 10 of 10 (largest median 0.003). TBT 200 ms or less on **2 of 10** in set 1 (guides,
journey) and 4 of 10 with set 2 (concierge 169, transport 183); round four 3 of 10. Bytes: every guidance page
measured is over 500 KB (539 to 605); 40 requests or fewer now on the map (40) and transport (39), not parking (43).

**Pooled over both sets** (six runs), TBT medians: `/en` 260 ms (round four's pooled six 264), `/ms` 300, `/en/kul`
308 (295), concierge **183** (round four's pooled six 287), board 227, map 259, transport 250, parking 241. Across
sessions, only the concierge (about −100 ms) and My journey (−53 ms, three runs) move beyond this container's 60 to
100 ms spread; the map, transport and parking read 30 to 50 ms above round four's three runs, inside it. The speed
log's interleaved comparison (each page on the final and the baseline build in turn, five rounds) is the better test
of the direction and found −58 to −68 ms on `/en`, `/ms` and `/en/kul`; it could not be repeated here (the baseline
build no longer exists). Set 2's longest tasks are React DOM's and the framework's chunk (`01t2i9pe5vz2-.js`, 215 to
233 ms) and the HTML document (156 to 232 ms), as the speed log says.

Pages round four measured separately (in its budget step), now in the table's conditions:

| Page | Round four | Set 1 | Set 2 |
|---|---|---|---|
| Flight page (`/en/kul/flights/ak6336-20261122-d`) | 68 to 75, LCP 4.2 to 4.9 s (budget step) | **94** (93/94/96), **LCP 1.22 s**, TBT 301 (301/301/236), CLS 0.003, 674 KB, 48 requests | **96** (98/93/96), 1.22 s, 218 (159/316/218), 0.003 |
| Empty night board, English (browser clock 23:30; `lh-clock.mjs`, performance only, `board-night-2330/`) | 76 to 78, LCP 4.7 s (23:17) | **96** (95/97/96), **LCP 0.92 s**, TBT 235, CLS 0.012 | **95** (95/95/93), 0.92 s, 272, 0.003 |
| Empty night board, Malay | not measured | **96** (96/98/95), 0.91 s, 246, 0.005 (one run 0.026) | **96** (96/95/97), 0.91 s, 225, 0.005 (one run 0.026) |

The flight package's open question, its `lighthouse.mjs` medians of 86 to 87 on the flight page, did not recur: 94
and 96 here with the same harness, LCP the `h1` at 1.22 s. Accessibility is 100 in every run; best practices 96 and
SEO 66, as in round four.

Congested airport Wi-Fi (`--profile=airport-wifi,250,1500,500,4`, 3 runs, `airport-wifi/`, with diagnostics): `/en`
LCP **2.57 s** (2.570/2.556/2.582; round three 2.57), performance 85, TBT 357 ms; the board **2.65 s**
(2.659/2.642/2.652; round three 2.68), 86. LCP is the first paint on both, behind 23 KB of render-blocking CSS
(about 1.2 s of it on this profile). Not met (2.5 s).

### G2.5 First-load JavaScript (`scripts/qa/first-load-js.mjs`, gzip KB; 39 page routes; framework 128.7 in every row)

| Route | Round four | Round five (final build) |
|---|---|---|
| shared shell (the catch-all route minus the framework) | 70.1 | **33.0** |
| flight page | 249.1 | **198.3** |
| `/en/journey` | 246.0 | 212.2 (the largest) |
| `/en` (budget 250) | 229.5 | **195.7** |
| `/en/kul` | 230.2 | 196.3 |
| board / map | 229.2 / 227.9 | 197.6 / 194.7 |
| parking / transport | 223.2 / 217.1 | 188.1 / 180.8 |
| concierge | 217.1 | 182.0 |
| guides hub / guide topic | 202.6 / 204.5 | **165.5 / 167.5** |
| corporate news story | 203.0 | **166.0** |
| at 170 or less (content and guidance target), of 39 | 0 | **18** |
| over 250, of 39 | 0 | **0** |

- The speed log's numbers hold to 0.1 KB on the delivered build; G3 item 1 adds 0.1 to 0.2 KB per route.
- lucide-react is in **0** client chunks (the icons are one 144-symbol sprite, `icons.<hash>.svg`, 92 to 149
  `<use>` references per page and no icon geometry in the RSC payload); the demonstration generator is in **0**
  client chunks (its constants are only in the server bundle); zod in 0.
- Over 170: 21 routes (the home among them, whose budget is 250), from 170.3 (offline) to 212.2 (journey).

### G2.6 Other production measurements (Playwright, Pixel 7 unless stated)

| Measure | Round four | Round five (final build unless stated) |
|---|---|---|
| Interaction latency at 4x CPU, worst per run (`interaction-latency.mjs`, 2 sets of 3) | Board typing 48/96/104; direction 88/96/72; home mode 104/144/112; home switcher 136/152/160; `/en/kul` switcher 176/128/144 | Board typing 48/88/88 and 40/64/32; direction 120/88/120 and 80/104/128; home mode 120/**232**/112 and 160/112/104; home switcher 176/136/184 and 160/160/152; `/en/kul` switcher **224**/160/152 and 136/176/152. **2 of 30 runs over 200 ms**, both in the first set (round four 0 of 15; round three 2 of 9) |
| Input before hydration (round three's `early.cjs`, scripts delayed 2.5 s, 4x CPU) | 0 of 10 lost per case | **0 of 10 lost** in each of the four cases |
| Home CLS (`layout-shift.mjs`, `/en` and `/ms`, three viewports, 3 loads) | 0 in 36 loads | **0 in all 36 loads** (18 normal, 18 at 4x CPU with a slow network) |
| Desktop CLS, 1440x900, 3 loads (E-02's pages) | `/en` 0, `/ms` 0, `/en/kul` 0.011, concierge 0 | **The same**; My journey 0; all phones 0 |
| Desktop CLS on airport section pages (parking, facilities, lounges, shop-dine, map, transit, PEN parking) | 0.025 to 0.026 | **0.0004 to 0.0005**, 0 inside `<main>` (the rest is the header's airport switcher) |
| Desktop CLS, transport (en / ms) | 0.045 to 0.049 | **0.0004 / 0.0012**, 0 inside `<main>` |
| Desktop CLS, board and flight page (clock 18 November 09:40) | board 0.039 | board **0.008**; flight page **0.009** (0.097 on the flight package's baseline) |
| Night board (clock 23:30), CLS | not measured | 0 on phones (en, ms); **0.023 (en), 0.041 (ms) at 1440**: the board header, the status row and the empty-state title move sideways when the feed answers |
| Service worker, first visit to `/en` at an 18:00 clock (round four's `sw.cjs`) | 62 requests, 691 KB, Cache Storage 1,588 KB (24 entries), `/en` twice | **61 requests, 643 KB, Cache Storage 1,376 KB** (23 entries), `/en` twice |
| HTML, gzip KB (round four's `htmlsize.py`) | `/en` 61.6, `/ms` 63.1, `/en/kul` 58.8, board 38.9, flight page 96.7; sections 49.5 to 63.7; guides 45.8 to 56.6; help 56.9; concierge 38.5; journey 38.5; airports 39.8; notices 42.1; corporate 47.0; privacy 45.9 | `/en` **53.5**, `/ms` 54.8, `/en/kul` 49.4, board 32.1, flight page **85.6**; sections 41.6 to 57.0; guides 38.1 to 48.8; help 48.3; concierge 36.9; journey 32.0; airports 33.3; notices 35.6; corporate 39.3; privacy 38.8 (8 of 22 pages at 40 or less) |
| Placement (`acceptance-round4.mjs placement`) | Transport fare 433 / 495 px (en / ms), warning 711 / 774; Malay at 125% 881 px (warning 1,211); first taxi option 2,766 px | Fare **431 / 493**, warning 736 / 798; **Malay at 125% 717 px** (warning 1,266), English at 125% 616 px; first taxi option 2,791 px (C-02 holds); board first row, Follow, My needs and the needs control **identical** to round four |
| Density at 390 px (`acceptance-round4.mjs density`) | Facilities 8 tags, 11 toggles, 7 sizes; Transport 5, 4, 8; Parking 8 tags, 8 toggles, 4 Demo labels | Facilities and Transport identical; Transit 20, 6, 6; Map 19, 1, 7; **Parking 4 tags, 3 toggles, 0 Demo labels on cards (1 banner), 7 sizes** |
| A-14 type sizes on every sitemap page plus My journey and a flight page, MH 2626 saved (`type-sizes.mjs`, new) | not measured | **390 px: 272 of 280 pages at 8 or fewer**; 9 on `/en` and `/ms` (with a saved flight, its card adds 12 px), the corporate hub, corporate news and about-this-prototype (both languages). 1440 px: 269 of 280; 9 or 10 on the home, My journey, the corporate hub and about, about-this-prototype and the terminal map (its scaled SVG labels) |
| Catch-all 404s (`/en/kul/zzz`, `/en/nothing/here`, `/en/a/b/c`, `/ms/kul/zzz`, `/ms/tiada/halaman`) | 404 with Next.js's empty error document | **404 on the first and repeat request with the shell, the skip link, the title, the `h1`, `noindex` and one canonical** in the server HTML; browser title "Page not found \| …" / "Halaman tidak ditemui \| …"; no React error (the console shows the document's 404 and, at times, the header's language link prefetching the other language's 404, as on every `MissingPage` 404 since round four) |
| Congested airport Wi-Fi (`lighthouse.mjs --profile=airport-wifi,250,1500,500,4`) | Round three: `/en` 2.57 s, board 2.68 s | **`/en` LCP 2.57 s** (2.570/2.556/2.582), performance 85; **board 2.65 s** (2.659/2.642/2.652; rows, 02:55), 86. Still the first paint; 23 KB of render-blocking CSS ahead of it. Not met (2.5 s) |
| A failed lazy script (new check, G3 item 1) | not measured | Delivered build: **24 of 24 page/viewport pairs** replaced by "This page couldn't load". Final build: 0 of 24; the flight page keeps its answer; the runtime's script is fetched again (3 requests) and the worker registers |

## G3. Regressions, defects and changes in this round

Changed in this round (each followed by `tsc`, `eslint`, the unit tests and the e2e runs above):

1. **Regression (speed package), fixed: a script that could not be fetched took the whole page down.** The platform
   runtime became its own script this round (`platform-runtime-lazy.tsx`, `React.lazy` inside an Activity
   boundary, no error boundary). `React.lazy` keeps a rejected import, so when the runtime's chunk could not be
   fetched (the connection dropped while the page was starting: common on airport Wi-Fi), the error reached the
   root boundary and **every page, the offline page included, was replaced by "This page couldn't load"** with no
   site shell, and stayed so after the connection returned (reproduced by failing that one chunk once on `/en` and
   `/en/offline`; with every lazy chunk failing, all 24 page/viewport pairs tested). The flight page's new lazy parts
   (timeline, needs control, not-found states, journey builder) did the same at the page level ("Something went
   wrong"). Found while finding out why gallery note 3's offline check no longer showed its card or toast. Fix: a new
   `src/lib/retrying-import.ts` (an import that never rejects: it tries again when the browser is back online, or
   after a pause doubling from 5 s to a minute), used by `platform-runtime-lazy.tsx` (plus a boundary that renders
   nothing if the runtime itself throws) and `flight-detail.tsx`. Tests: `src/lib/retrying-import.test.ts` (4) and
   two tests in `e2e/speed-round5.spec.ts` ("a script that cannot be fetched does not take the page down": the
   offline page and the flight page keep their content with every lazy chunk failing, and the runtime and the
   timeline arrive when the connection returns), 12 of 12 on repeat. First-load JavaScript +0.1 to 0.2 KB.
   Not changed (pre-existing since rounds two and three, open issue 2): the home's saved-flight card and My
   journey's clear control are also lazy, and with a saved flight a failed fetch of theirs still shows "Something
   went wrong" in the page.
2. **Robustness slip (flight package), fixed: "My needs" tapped before its control arrived jumped to nothing.** The
   needs control became a lazy chunk this round and carried the only `#needs-control` anchor, so a tap in that
   moment left the page where it was and the control appeared off screen (the 6.1.6 test failed once in 25 runs,
   run 4). The placeholder that holds the control's room now carries the anchor (`flight-detail.tsx`); the e2e test
   above taps "My needs" while the chunk is failing and checks the control is in view before and after it arrives.
   6.1.6's own test then passed 20 of 20.
3. **Measurement scripts** (`scripts/qa/`, G6): `acceptance-round4.mjs` read the home status strip's hidden
   width-reserving variants as text ("1 service has a notice 2 services have a notice …"); it now skips
   `visibility: hidden`, and reads "1 service has a notice" (real clock) and "status not available (no live feed)"
   (20 December), as the page shows. `canonical.py` now also fails without exactly one canonical `<link>` in the
   head. `lighthouse.mjs` sends its own client address per run, as the README says every script does.
   `layout-shift.mjs` takes `PATHS` and `VIEWPORTS`.
4. **Night run 4: two failures from the harness, one intermittent.** `flights.spec.ts` "announces a change to a
   saved flight once" pins its clock with `page.clock.install` (fake timers); with the night shift on another date
   (22 November) the shifted date still reached the page in places and its saved 18 November flight was dropped as
   days old (4 of 4 with that date; 2 of 2 with the shift on 18 November at 11:14 or 23:30). `night-clock.cjs`
   therefore defaults to 18 November, the pinned tests' date. The same test also fails when repeated (14 of 20 with
   `--repeat-each=10`): its board refreshes about 18 times from the worker's one client address while the clock runs
   forward, and the fourth repeat meets the feed's rate limit (429), after which the board correctly shows
   "Showing the last flight information we received … Try again"; with a fresh address per repeat, 4 of 4 pass.
   That is round four's A-03 issue (open issue 9), not a product change. The trust.spec 6.1.6 failure is item 2.
5. **Night run 5: one intermittent axe result.** `concierge.spec.ts` "works in Bahasa Malaysia" (desktop) reported
   `target-size` on the privacy row's "Susunan kata AI dan penerbangan simpanan" button (36 px tall, so partly
   covered at that instant, probably mid-scroll under the sticky header). Not reproduced in 236 repeats (8 with the
   real clock, 28 at night, 200 under load at night with `ask-round4.spec.ts`). Recorded, not changed.

The round-five logs' own open questions, answered:

- **Flight log, open 1** (`lighthouse.mjs` medians 86 to 87 on the flight page): on a quiet machine the harness gives
  **94** (93/94/96) and 95 in a probe, LCP 1.21 to 1.22 s, CLS 0 to 0.003, every request 200. The 86 to 87 were
  the shared machine's load; the harness itself is consistent with the other drivers.
- **Flight log, "after the last build"** (the summary placeholder height): on this build the Malay flight page's
  CLS at 390 px is 0 and the Lighthouse runs show 0 to 0.003.
- **Speed log, the platform test that "can race with the worker's installation"**: it passed in all seven full runs.

Wrong-way numbers, not fixed (`/ms` performance, the map's in set 2, parking's TBT and two interaction runs now miss
targets they met in round four):

- Lighthouse TBT medians on the map (205 → 257 and 288 ms), transport (219 → 268, then 183) and parking (188 → 221
  and 273), and `/ms` performance 95 → 94 and 91 (one run at 86, TBT 541): within this container's spread (G2.4), not
  attributed to a change.
- Interaction latency: 2 of 30 worst-interaction runs over 200 ms (home mode 232, `/en/kul` switcher 224), both in
  one set; round four had 0 of 15.
- Gallery note 3: with the runtime out of the first load, a connection that drops before its script arrives gets
  the offline page's card but no toast until the script arrives (G4).
- Night board at 1440 px: CLS 0.023 (en) and 0.041 (ms), measured for the first time.

## G4. Acceptance: the round-five claims, re-review 6.1 and the gallery notes

Evidence from the final build: the e2e assertions, `scripts/qa/acceptance-round5.mjs` (new) and
`acceptance-round4.mjs`, the measurements above, and 15 screenshots looked at (flight page before the feed
answers, 390; flight page filled, 1440; night board 390 en and 390 ms dark; `/en/kul/zzz` 1440 dark; parking card
390; Malay transport at 125% text 390; the airports map at 1440 and 320; the concierge with the feed blocked 1440;
the home 390; the header tooltip 1440; `/ms` 1440 dark; My journey's timeline 390; and the "This page couldn't load"
screen of G3 item 1).

| Package, item | Log's claim | Verdict | Evidence (final build unless stated) |
|---|---|---|---|
| Speed 1, TBT and performance (A-09, E-01) | Partly fixed | **Partly**, as claimed (one of its changes regressed; fixed here, G3 item 1) | The concierge's round-four rise is gone: performance 93 → 97 and 98, TBT 311 → 209 and 169 (183 pooled), 705 → 558 KB, 45 → 39 requests. `/en` 95 in both sets (claimed 96); `/ms` 94 and 91 (claimed 95); `/en/kul` 94 and 93 (claimed 92). TBT on `/en`, `/ms` and `/en/kul` 257 to 377 ms, above 200 as the log says, and not measurably lower than round four across sessions (G2.4). Icons render without hydrating (G2.5); header tooltip below; `$RC` 0 of 276; home CLS 0 |
| Speed 2, first-load JavaScript (E-03) | Partly fixed | **Verified** (the numbers; the target still missed, as claimed) | Shell 70.1 → 32.9 KB as delivered (33.0 final), every route 19.6 to 51.0 KB lighter, **18 of 39** at 170 or less, 0 over 250, journey 212.0 the largest; identical to the log to 0.1 KB |
| Speed 3, the concierge's flights from the feed (B-09) | Fixed | **Verified** | On the device the answer requests `/en/flights/feed` (`/ms/…` in Malay) and reads "MH 785 shows as scheduled in the demonstration data. Your airline has the real status. …" with the demonstration banner; no script the page loads contains the generator. `/api/concierge` answers with the feed's own flight (id, status, scheduled and estimated times equal). Feed blocked: "Flight information could not be loaded just now, so I cannot check MH 785. If you are offline, try again …" / "Maklumat penerbangan tidak dapat dimuatkan sekarang, …" (for "delayed?" it follows the delay rights, under "What we do not know"); never "not found" (screenshot) |
| Speed 4, bytes, HTML and the worker (E-01, E-11, E-12) | Partly fixed | **Verified** | HTML gzip as the log (`/en` 53.5, `/en/kul` 49.4, guides 38.1, concierge 36.9); the concierge's copy only on the concierge page (e2e); worker first visit 61 requests, 643 KB, Cache Storage 1,376 KB; guides hub 539 KB, baggage guide 545 KB (512 not met, as claimed) |
| Speed 5, the home's type sizes (A-14) | Fixed | **Partly** | 8 at 390 px on `/en` and `/ms` (11 13 14 16 18 20 22 26) and 9 at 1440, as claimed; but **9 at 390 px when a flight is saved** (the saved-flight card adds 12 px), a state the log did not count |
| Speed, icons as one sprite (cross-package) | — | **Verified** | 0 client chunks with lucide; one 144-symbol sprite; drawn in light, dark and on the phone bar (screenshots); e2e |
| Speed, tooltip without Radix (cross-package) | — | **Verified** | e2e (hover, keyboard focus, Escape, hoverable, inside the window); axe 0 with it open, light and dark; beside its trigger (screenshot) |
| Speed, the platform runtime as its own script | — | **Regressed as delivered, fixed** | G3 item 1 |
| Flight 1, the flight page's LCP (E-01, E-02) | Fixed | **Verified** | `h1` inline at byte 22,540 (en) and 22,668 (ms), before the first hidden segment (46,600); the log's 19,517 grew by the polish package's head canonical. Performance 94 and 96, LCP 1.22 s (the `h1`), CLS 0 to 0.003 with `lighthouse.mjs`; budget step 93 to 95, LCP 1.21 to 1.23 s. Before the feed answers the card shows the timetable facts and placeholders (screenshot). 404 with "We could not find this flight" for `/en/bbn/…`, `/ms/tod/…`, `/en/kul/flights/zz9999-…` and `/en/zzz/…` |
| Flight 2, the board at night | Fixed | **Verified** | Browser clock 23:30: LCP 0.92 s (en) and 0.91 s (ms), performance 95 to 96 (round four 76 to 78, 4.7 s); "Loading the board" in the server HTML; the empty state fills that block and offers both steps, in English and Malay (screenshots). Residual shift: 0 to 0.026 on phones; 0.023 (en) and 0.041 (ms) at 1440 px (G2.6) |
| Flight 3, the flight page's first-load JavaScript | Fixed | **Verified** | 249.1 → 198.1 KB as delivered (198.3 final) |
| Flight 4, density (A-14, 6.1.7) | Fixed on the counts; chips partly | **Verified**, as claimed | Flight page at 390 / 1440: provenance tags 18 / 17, Demo labels 6 / 5 with **at most 1 per view**, source toggles 2, one timeline source list, 5 filter chips, **8 type sizes**; My journey 15 / 14, 5 / 4 (at most 1 per view), 1 toggle, 8 / 9 sizes; overview 8 sizes, 2 Demo labels in one phone view (not in the item). Identical to the log |
| Flight 5, desktop CLS on section pages | Fixed | **Verified** | 0.0004 to 0.0005 on seven section pages, 0 inside `<main>`; flight page 0.009 (log 0.0045), board 0.008 (log 0.0157) |
| Flight 6, e2e A-03 and rate limits | Fixed | **Verified** | 30 of 30 with `--repeat-each=5`, both projects; the same remedy is still missing in another test (G3 item 4) |
| Polish 1, catch-all 404s | Fixed | **Verified** | G2.6; five paths, first and repeat request (screenshot `/en/kul/zzz`, 1440, dark) |
| Polish 2, search index | Fixed | **Verified** | 0 of 223 documents per language with "[object Object]"; both airline summaries plain text in both languages |
| Polish 3, parking density (A-14, 6.1.7) | Fixed | **Verified** | At 390 px, English and Malay: 3 source toggles (1 in the list, 2 section lists), **0 Demo tags on cards**, 1 Demo marker and 1 banner in the list, 4 chips (the simulated space only), 4 provenance tags, 8 rate lines, "Simulated space" / "Ruang simulasi" on 4 of 4 cards, 7 type sizes (8 at 1440), 11.2 / 11.9 screens; the parking-booking hand-off kept (screenshot) |
| Polish 4, the transport fare row | Fixed | **Verified** | Desktop CLS 0.0004 (en) and 0.0012 (ms), 0 inside `<main>`; at 125% on a phone the fare's text is at 717 to 749 px (ms) and 616 to 648 (en), beside the option's name (screenshot), above the warning (1,266 / 1,142); at 1440 and 125% 689 to 721; two dated lines with and without JavaScript ("from RM 55" before the date is read); Lighthouse transport 95 and 97 |
| Polish 5, `/en/airports` map labels | Fixed | **Verified** | 0 of 5 labels outside the drawing at 320, 360, 390, 640, 768, 1024, 1280, 1440 and 1920 px and at 200% zoom (640, 720, 960 px); LGK to the right of its marker (screenshots at 1440 and 320) |
| Polish 6, canonical in the head (E-14) | Fixed | **Verified** | G2.3 |
| Polish 7, `.gitignore` | No change needed | **Verified** | `/.lighthouseci/`, `/test-results/`, `/playwright-report/`, `/.data/` and `/.next-*/` are listed (file read) |

Of the 18 numbered claims: **16 verified, 2 partly (speed 1 and 5), 0 not verified, 0 regressed** on the final build.

**Re-review 6.1 and the gallery notes, re-checked** (`acceptance-round4.mjs`, all blocks, final build):

| Item | Round four | Round five | Evidence |
|---|---|---|---|
| 6.1.1 Status lines | Verified | **Verified** | `/en/kul` and `/ms/kul`: 0 checked times, 0 "No disruption", 4 "Status not available", the Aerotrain notice dated 7 Oct 2026; flight page and transit "From notices published up to 7 Oct 2026; no live feed."; home strip "1 service has a notice" (real clock) and "status not available (no live feed)" (20 December); concierge unchanged |
| 6.1.2 Day of travel | Verified | **Verified** | The same texts on the restructured flight page: summary "Delayed: now 12:00 · … · Check-in closes 11:00 · Boarding 11:15", 12 steps, 0 "Done:", 4 "Past:", the delay step first, "Act now: …", AirAsia's notice period not invented |
| 6.1.3 One fact, one answer | Verified | **Verified** | The parking cards' reworked rate lines equal the price table's and the concierge's ("Rates not verified: our sources give a daily maximum of RM 32; …", 3 unverified cells); 8 rate lines; help FAQ unchanged |
| 6.1.4 Concierge | Verified | **Verified** | Same answers and phone heights (788 to 1,181 px); engine now loaded on intent; flight answers from the feed (B-09) |
| 6.1.5 Search | Verified | **Verified** | Same results; "MH 2" 9 results; the airline summaries now read "KLIA Terminal 1 · Level 5. International Economy: Row H, counters 1 to 18. …" |
| 6.1.6 Answer first, placement | Verified | **Verified** (after G3 item 2) | As G2.6; the Malay fare at 125% now on the first screen |
| 6.1.7 Density | Partly | **Partly** | Parking and the flight page now done (G4 table); type sizes 8 on the home, `/ms`, the overview and the flight page at 390 px, but 9 on the home with a saved flight |
| 6.1.8 Thin airports | Verified | **Verified** | Lawas, KLIA's airlines, 39 depth chips 3 / 18 / 18 unchanged; flight URLs at airports without a board now 404 |
| 6.1.9 Measurement | Verified | **Verified** | `data-handoff`: parking-booking 2 on the reworked parking page, fast-track 2/2/1, lounge 3, rail 1 |
| 6.1.10 Statement and Malay | Verified | **Verified** | Unchanged; "Tanya Kami"; the Malay placeholder fits |
| Gallery 1, React #419 on 404s | Verified | **Verified** | 4 `MissingPage` 404s: 404, `h1` in the HTML, 0 failed boundaries, 0 console errors; the catch-all now the same |
| Gallery 2, next-day rows | Verified | **Verified** | Ipoh at 11:00: "", "Tomorrow", "Tomorrow" |
| Gallery 3, offline page and toast | Verified | **Partly** (regressed as delivered, G3 item 1) | Offline at DOMContentLoaded, before the worker was ready: the card says "Nothing is saved on this device yet: the connection dropped before offline saving was ready …"; back online, the registration is retried and the worker controls the page; the next drop shows "You are offline: showing saved information". Missing against round four: the toast "You are offline: nothing is saved on this device yet", which now needs the runtime's own script and so waits for the connection (open issue 8). In one earlier run the drop came before the first-load scripts had arrived and the page kept its server text ("Checking your connection and what is saved."), a race that round four's run did not meet |
| Gallery 4, "MH 2" | Verified | **Verified** | 9 results; the "[object Object]" in the KLIA entry's summary is gone (polish item 2) |

**The round-five logs' own numbers.** Every number re-measured here matched, within the container's noise for
Lighthouse, except: the speed log's Lighthouse medians (interleaved, `/en` 96 and 228 ms, `/ms` 95 and 254, `/en/kul`
92 and 257,
concierge 98 and 157) read better than this round's sets (95 / 257 and 272, 94 and 91 / 293 and 377, 94 and 93 / 301 and
323, 97 and 98 / 209 and 169); its "8 type sizes on the home" holds without a saved flight only; the flight page's `h1`
is at byte 22,540, not 19,517 (the polish package's head canonical came later), and its desktop CLS is 0.009 against
the flight log's 0.0045 (the board 0.008 against 0.0157); the night board scores 95 to 96 against the flight log's 93
(en) and 90 (ms); and the Malay fare at 125% is at 717 to 749 px (its text) against the polish log's 720 to 770 (its
cell). The flight log's "e2e 143 passed" and the polish log's "144 passed" were partial runs; all three packages'
specs pass together in the full runs above.

## G5. Acceptance, all 101 P0 and P1 items

| Count | P0 (48) | P1 (53) | All (101) |
|---|---|---|---|
| Verified | 39 (round four 39) | 46 (46) | **85** (85) |
| Not verified | 9 (9) | 7 (7) | **16** (16) |
| Regressed | 0 | 0 | **0** (on the final build; the delivered build's G3 item 1 was fixed in this round) |

No item changes state. Movement inside the 16:

| ID | P | Round five evidence |
|---|---|---|
| B-09 | P0 | Now one part short: every flight answer, the concierge's included, comes from the server feed through the provider interface, and the generator is in no client chunk. Left: the chaos and contract tests running in CI (E-06). Official feed OOS-01 |
| A-14 | P0 | Closer: parking and the flight page as the layout log recommended (one source list per section, at most one Demo marker per view); 8 type sizes on the home, `/ms`, the overview and the flight page at 390 px. Not met: "at most 8 on any page": 8 of 280 pages have 9 at 390 px (the home with a saved flight, the corporate hub, corporate news, about-this-prototype) and 11 at 1440 px |
| E-03 | P0 | Closer: shell 70.1 → 33.0 KB; 18 of 39 routes at 170 KB or less (0); still 21 over, from 170.3 to 212.2 KB |
| A-09, E-01 | P0 | Unchanged state. TBT `/en` 257 and 272 ms, `/ms` 293 and 377 (target 200, median of 3); performance 95 or more on 8 and 7 of 10 pages; the concierge now 97 to 98 with TBT 169 to 209; the flight page 94 to 96 with LCP 1.22 s (was 68 to 75 and 4.2 to 4.9 s) and the empty night board LCP 0.92 s (was 4.7); the budget step fails 10 assertions (14); interaction latency 2 of 30 runs over 200 ms |
| E-02 | P0 | Unchanged: congested Wi-Fi LCP 2.57 s (`/en`) and 2.65 s (board), the first paint |
| E-11 | P1 | Closer: HTML 6.5 to 11.1 KB smaller per page (the concierge 1.6); 8 of 22 measured pages at 40 KB gzip or less; the root dictionary still carries `flightPages` (15 KB) |
| E-12 | P1 | Closer: 61 requests (target 60), 643 KB (600), Cache Storage 1,376 KB (1 MB), `/en` still downloaded twice |
| E-14 | P1 | Closer: one canonical in the head on 276 of 276; but `pageMetadata` is still not used on 124 pages, whose hreflang alternates are in the `Link` header only |
| E-06, D-04, D-07, C-08, D-14, E-09, E-17 | P0/P1 | Unchanged |

The 16 not verified: P0 A-09, A-14, B-09, D-04, D-07, E-01, E-02, E-03, E-06; P1 C-08, D-14, E-09, E-11, E-12, E-14,
E-17.

## G6. Measurement scripts

Every script in `scripts/qa/` was used. Changes (README updated):

| Script | Change |
|---|---|
| `acceptance-round5.mjs` | **New**: the numbers behind G4 (blocks concierge, html, typesizes, flightpage, notfound404, board, density, parking, search, fare, maplabels, sections, axe) |
| `type-sizes.mjs` | **New**: A-14's type-size count on every sitemap page at 390 and 1440 px, with a saved flight |
| `night-clock.cjs` | **New**: a `--require` preload that runs the unchanged suite with the browser clock at night (G2.2) |
| `acceptance-round4.mjs` | Fixed: the home strip reading skips `visibility: hidden` text (G3 item 3) |
| `canonical.py` | Stricter: exactly one canonical `<link>` in the head and in the document is now part of the pass rule |
| `lighthouse.mjs` | Each run sends its own `x-e2e-client-ip` |
| `layout-shift.mjs` | `PATHS` and `VIEWPORTS` options (used for E-02's pages and the night board) |

One-off helpers run from the session scratch folder, not in the repository: round four's `sw.cjs`, `early.cjs` and
`htmlsize.py` (unchanged, for comparability), the flight package's `lh-clock.mjs` (Lighthouse's API with a shifted
browser clock, for the night board), and probes for the lazy-chunk failure (G3 item 1), the night board's shift
sources and the A-19 prefetch.

## G7. CI, run locally (`.github/workflows/malaysia-airports-ci.yml`)

| Job / step | Result here |
|---|---|
| verify: checkout, Node 22 | Not applicable / Node 22.23.4 |
| Install (`npm ci`) | **Pass**, in a scratch copy of `package.json` and the lockfile (the checkout's `node_modules` was not replaced): 486 packages in 23 s, one deprecation warning (`eslint@9.39.5`); `npm audit --omit=dev` there 0 |
| Audit production dependencies (gate) / all (report) | **Pass** / **Pass** (0 and 0) |
| Route types, type check, lint, unit tests | **Pass** (`npx next typegen`, `tsc` 0, `eslint` 0, 581 of 581) |
| Production build (`npm run build`, `APP_VERSION` set, no `NEXT_PUBLIC_SITE_URL`) | **Pass** (into `.next-ci`, 0 warnings, 363 pages) |
| Install browsers | **Not run** (no `playwright install` in this brief). Chromium is present; WebKit is not |
| End-to-end (desktop, phone, WebKit phone; `CI=true`, `E2E_STATUS_CODES=1`, trusted client header) | Desktop and phone **pass**: 512 passed, 0 failed, 0 flaky, 14 skipped (run 3). **WebKit cannot run here** (no WebKit browser in the container), as in round four |
| Lighthouse budgets (Lighthouse CI 0.16.0, lighthouserc.json's 6 URLs plus a current flight page, x 3) | Collected 21 runs (04:23 to 04:26; the board had rows). **10 assertion failures** (round four 14): script bytes on `/en` and `/ms` (354,754 transferred against 256,000) with TBT 232 and 213 ms; the baggage guide's total bytes (558 KB against 512); parking's performance 92, TBT 338 ms and bytes 617 KB; the flight page's performance 94 and TBT 286 ms. **No longer failing**: the board (95/97/97, LCP 0.92 to 0.94 s), parking's request count (40) and the flight page's LCP (1.22 s, was 4.7). My journey passes everything (99 to 100). Summary: `docs/qa/lighthouse-round5/ci-budgets/` |
| Keep reports | Not applicable (GitHub artifact upload) |
| CodeQL | **Cannot run here** (GitHub-hosted action; no CodeQL CLI) |
| Secret scan (gitleaks, full history) | **Cannot run here** (no Docker daemon; it reads the git history, which this brief does not allow) |

So on a runner the workflow would fail only where the product misses its budgets (the Lighthouse step), and the
WebKit project has still never run.

## G8. Open issues, ranked

"Team" = fixable by the delivery team. "MAHB" = depends on MAHB data, systems or partners.

1. **TBT over 200 ms on most pages; performance under 95 on `/ms` (94, 91) and `/en/kul` (94, 93)** (A-09, E-01;
   P0). Team. Pooled six-run TBT medians: `/en` 260, `/ms` 300, `/en/kul` 308, map 259, transport 250, parking 241,
   board
   227, flight page 268 ms; under 200 only on the concierge (183), the guides hub (162) and My journey (126). The
   longest tasks are React DOM's and the framework's chunk and the HTML document; the budget step fails on TBT on `/en`,
   `/ms`, parking and the flight page, and on script bytes on `/en` and `/ms` (354 KB against 256 KB: Lighthouse
   counts every
   script fetched in its load window, not first-load JavaScript). The speed log's next
   candidates stand: fewer Client Components on the home's first screen and the overview, scoping `flightPages` out of
   the root dictionary, fonts (127 KB).
2. **A script that cannot be fetched still replaces the page's content in two places** (resilience; found this round,
   pre-existing since rounds two and three). Team. With a saved flight, a failed fetch of the home's saved-flight card
   or
   of My journey's clear control shows "Something went wrong" in the page; the overlays' idle preloads leave unhandled
   rejections. Use `retryingImport` (G3 item 1) for every `React.lazy` that renders on page load, and add those pages to
   the e2e test.
3. **CI and WebKit have never run on a runner** (E-06; P0), and with them the chaos and contract tests, the last part of
   B-09. Team. Every step that can run here passes except the budgets.
4. **First-load JavaScript over 170 KB on 21 of 39 routes** (E-03; P0). Team. From 170.3 KB (offline) to 212.2 (My
journey);
   the shell is 33.0 KB, so what is left is each route's own code (tailwind-merge in the
   shell, 8.5 KB, could go too).
5. **Type sizes and density** (A-14, 6.1.7; P0). Team (design owner). At 390 px, 9 sizes on the home with a saved
   flight, the corporate hub, corporate news and about-this-prototype (both languages); at 1440 px, 11 pages over 8,
   including the home and My journey. Parking and the flight page are done.
6. **Byte, request and HTML budgets** (E-01, E-11, E-12). Team. Guidance pages 539 to 605 KB (target 500 to 512),
   parking 43 requests; HTML gzip over 40 KB on 14 of 22 measured pages (`/en` 53.5, flight page 85.6); the worker's
   first visit 61 requests and 643 KB (60, 600), Cache Storage 1,376 KB (1 MB), and `/en` still downloaded twice. The
   A-19
   prefetch and the idle overlays (about 130 KB) are a product decision (speed log).
7. **Congested Wi-Fi LCP 2.57 s (`/en`) and 2.65 s (board)** (E-02; P0; its last part). Team. The first paint is the
   LCP; 23 KB of render-blocking CSS and two preloaded fonts come before it.
8. **The offline toast waits for the runtime's script** (gallery note 3; low to medium). Team. Since the runtime left
   the first load, a connection that drops before its script arrives gets no "You are offline" notice on any page until
   the connection returns (the offline page's card is right). Keep a minimal connectivity listener for the toast in the
   shell, or fetch the runtime with the first load on slow connections.
9. **Low, team**: the night board at 1440 px shifts sideways when the feed answers (CLS 0.023 en, 0.041 ms); 2 of 30
   worst-interaction runs over 200 ms (home mode 232, `/en/kul` switcher 224); `flights.spec.ts` "announces a change to
   a saved flight once" shares its worker's client address and meets the feed's rate limit when repeated (give it its
   own address, as A-03 now has); one intermittent axe `target-size` result on the concierge's privacy-row button in a
   full night run, not reproduced in 236 repeats; hreflang alternates in the head on 152 of 276 pages (`pageMetadata`
   not used on 124 pages; the `Link` header has them on all, E-14); the header's airport switcher shifts 0.0004 to
   0.005
   after hydration; unknown paths' 404 renders are kept in Next.js's route cache (bound it in the deployment); answer
   states for the other top tasks (E-17); the enforced CSP keeps `'unsafe-inline'` (E-09); reading level (D-14).
10. **Rate limits behind an undeclared CDN** (deployment). MAHB: set `TRUSTED_CLIENT_IP_HEADER` or `TRUSTED_PROXY_HOPS`
    and deploy the edge rules (OOS-11).
11. **Facts only MAHB, airlines or partners can supply**: assistance rules and notice periods for AirAsia, AirAsia X,
    Batik Air and the other carriers (D-04); the operating airline and own phone line of the 33 airports without a
    content file (6.1.8); an accessibility contact and response time (6.1.10); a live operations feed and notices CMS
    (OOS-02); the official flight feed (OOS-01); the parking tariff (OOS-03); the Immigration Department's wording for
    departing citizens (D-07); taxi, rail and e-hailing places on the map (C-08); Fast Track price, hours and seller
    (D-02); located accessibility facts (OOS-07); native Malay review (OOS-14). MAHB.

## G9. How to reproduce

```bash
npx tsc --noEmit && npx eslint . && npx vitest run && npm audit --omit=dev
rm -rf .next && NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100 &   # stop it by its process group afterwards
npx playwright test --trace off
NODE_OPTIONS="--require ./scripts/qa/night-clock.cjs" E2E_NIGHT=2026-11-18T23:30:00+08:00 npx playwright test --trace off
mkdir -p out   # or any folder outside the repository (scripts/qa/README.md)
python3 scripts/qa/crawl-static.py http://localhost:3100 out/crawl-static.json
node scripts/qa/crawl-rendered.mjs --out=out/crawl-rendered.json --clock=2026-11-18T09:40:00+08:00 --flight=mh2626-20261118-d
node scripts/qa/search-index.mjs && python3 scripts/qa/canonical.py http://localhost:3100 out/canonical.json /en/kul/flights/<id> /en/kul/zzz
python3 scripts/qa/rc-scan.py http://localhost:3100 out/rc-scan.json && node scripts/qa/first-load-js.mjs .next out/fljs.json
LIGHTHOUSE_CLI=<separate install>/node_modules/lighthouse/cli/index.js node scripts/qa/lighthouse.mjs docs/qa/lighthouse-round5 3 en=http://localhost:3100/en ...
node scripts/qa/interaction-latency.mjs && node scripts/qa/layout-shift.mjs && CPU=4 NET=1 node scripts/qa/layout-shift.mjs
PATHS=/en/kul,/en/concierge,/en/journey VIEWPORTS=desktop,phone node scripts/qa/layout-shift.mjs
node scripts/qa/acceptance-round4.mjs && node scripts/qa/acceptance-round5.mjs && node scripts/qa/type-sizes.mjs http://localhost:3100 out/type-sizes.json
```

Files changed in this round: `src/lib/retrying-import.ts` and `src/lib/retrying-import.test.ts` (new),
`src/components/platform/platform-runtime-lazy.tsx` and `src/components/flights/flight-detail.tsx` (G3 items 1 and
2), `e2e/speed-round5.spec.ts` (two tests added), `scripts/qa/` (three new scripts, four changed, the README),
`docs/qa/lighthouse-round5/`, and this section.

# Round seven: visual redesign, stage one

Owner: release and verification. Date: 22 to 23 November 2026 (measurements 00:26 to 02:45 Kuala Lumpur time on 23
November, so the boards were in their night window). Scope: stage one of the visual redesign (design system, photo
library, shell, home, airport overview, flight board, flight page, My journey, airports directory; logs
`docs/qa/fixes/redesign1-home.md`, `redesign1-flights.md`, `redesign1-polish.md`, `docs/design/critique-redesign1.md`,
`docs/design/photography.md` and the design-system and images hand-offs), checked on a production build (`.next`
deleted, then `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build`, served by
`TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100`). Round six's code is in this build; its verification
was paused before its report (round six's own tests cite its sections as "H"), so this round uses **S** for its
sections, and this is also the first full run of round six's specs on a production build. Rounds one to five above
are unchanged.

**Result.** Types, lint, **614 unit tests** (1 skipped by design: the photo library's count test, while the library is
empty; 8 of 8 clean runs), `npm audit` (0 and 0) and the build (0 warnings, 366 static pages) pass. End to end, the
delivered build gave **639 passed, 3 failed, 30 skipped of 672**; the final build gives **642 passed, 0 failed, 30
skipped**, plus 16 of 16 in a new spec. **Three regressions were found and fixed** (S3): the redesigned phone flight
row painted its pieces over each other and collapsed its flight link to 0 px on a 360 px phone and at 112 to 125%
text (57 of 72 width, text-size, language and page cases; on the Malay home even at 390 px); the new queue-estimate
card broke Malay words mid-word at 360 px and 125%; and the redesigned header left the concierge's privacy button half
covered after the first answer (axe `target-size`, 20 of 20 phone runs). **axe: 0 violations** in every scan of the
final run, in 16 scans of the style guide (the only page that shows images) and in 80 scans of a probe build with
test photographs, in light, dark and both high-contrast themes at 390 and 1440 px. Links: **0 broken, 0 missing
anchors**; canonicals 278 of 278; hreflang now in the head on **278 of 278** (round five 152); `$RC` reveals the `h1`
on **0 of 278**. **No photograph exists yet**: the library is empty, `public/images` does not exist, no page serves an
`<img>`, and the credits page says so in both languages. Lighthouse (8 pages, 3 runs): **LCP 2.5 s or less on 8 of 8**
(1.21 to 1.51 s, text or the first paint in every case), but **0.25 to 0.31 s later than round five on every page**
(render-blocking CSS 22.6 KB in one file → 31.0 KB plus a separate 2.3 KB font-face file); performance 95 or more on
6 of 8 (not `/en` 94, the flight page 91); 0 image bytes. **With test photographs in the hero slots (a probe build,
S2.5), the photograph becomes the LCP element at 3.9 s (home), 4.4 s (KLIA) and 4.2 s (flight page)**, still 3.5 to
3.9 s with a 10 KB image, and two hero texts fall below their contrast minimum over a bright photograph (the home
`h1`'s gold line 1.3:1, KLIA's "Find a flight at KLIA" 2.6:1, against 3:1). Neither is shipped today, because no
photograph is; both must be solved before photographs are added (S5 items 1 and 2).

## S1. Clean-up before the checks

- Nothing from this checkout was running: the process list had no node, Next.js, Playwright or Chromium process. (`ss`
  is not installed in this container, so the first port check proved nothing on its own; listening ports were then
  read from `/proc/net/tcp`: nothing on 3100 or 3280 to 3295.) There was no `.next-*` folder, and `tsconfig.json` and
  `next-env.d.ts` named only `.next` (copies kept in the session scratch folder and compared at the end: identical).
- `.next` held build `q73mIArNv4R358u47yGGh` (03:05, before the redesign); it was deleted and rebuilt from clean five
  times: as delivered (`-HHOEickjmbTcvLGLMj-F`), after the first fixes (`gUKPcxYlmQXM2kA2jNlw8`), two intermediate
  attempts at the flight row (`uXhrj5N4YlHbLou5jcDGd`, `5kAqSFDUnpplxth0Ei5mC`, S3 item 1), and the final build,
  **`mtoowUsZs-pq4uj8BqLJH`, left in `.next`**.
- The photo probe (S2.5) built into `.next-photo` and served on port 3101 from a temporarily edited
  `src/content/images.ts` and five test images in `public/images/probe/`. Afterwards `images.ts` was restored (SHA-256
  identical to before), `public/images` and `.next-photo` were deleted, and `tsconfig.json` and `next-env.d.ts`, to
  which Next.js had added `.next-photo` lines, were restored from the start copies (SHA-256 identical).
- Every server was stopped by its process group. Playwright's output went to the session scratch folder;
  `test-results/` (an older `.last-run.json`) and the metric file the servers write (`.data/`, git-ignored) were
  removed at the end. Scripts, logs and screenshots stayed in the session scratch folder.
- One `git status` ran by mistake inside a longer command line (its output was discarded; it reads the repository and
  may refresh the index's file-time cache). No other git command was run.

## S2. Results

### S2.1 Static checks, unit tests and build

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors (full check with `--incremental false`, before and after the fixes) |
| `npx eslint .` | 0 problems (final tree, `scripts/qa/` and the new spec included) |
| `npx vitest run` | 43 files, **614 passed, 1 skipped**, in **8 of 8** clean runs (5 before the fixes, 3 on the final tree). The skipped test is the photo library's "has a photo for every use the redesign needs", skipped by design while the library is empty. The concierge engine property test the images log reported as flaky passed in all 9 runs (the probe run included). (One run during the photo probe failed 2 tests in `images.test.ts` because of the probe's test entries, as expected; not counted) |
| `npm audit --omit=dev` / `npm audit` | 0 vulnerabilities / 0 vulnerabilities |
| `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build` | Succeeds from clean in 42 to 44 s, **0 warnings**, **366 static pages** (round five 363: the route table differs only by `/[lang]/credits`, its two pages and its fallback shell) |

### S2.2 End-to-end and accessibility (production build, desktop 1440x900 and phone Pixel 7 390x844, `--trace off`)

| Run | Build | Clock | Tests | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|---|---|---|
| 1 | As delivered | Real, 00:26 to 00:41 | 672 | 639 | **3** | 30 | S3 items 1 to 3 |
| Repeats | After the first fixes | Real | 30 | 30 | 0 | 0 | The three failing tests, `--repeat-each=5`, both projects |
| 2 (final) | Final | Real, 01:11 to 01:26 | 672 | **642** | **0** | 30 | 14.9 min, 2 workers |
| New spec | Final | Pinned (18 Nov 09:40) | 16 | **16** | 0 | 0 | `e2e/verify-round7.spec.ts` (S4), both projects |

- 672 tests against round five's 526: round six's `ask-round6`, `access-round6` and `verify-round6` specs and the
  redesign's own additions. The 30 skips are all deliberate project-specific ones (desktop-only tests on the phone
  project and the reverse): round five's 14 plus 16 in round six's specs. No test was skipped for this round.
- The concierge's "works in Bahasa Malaysia" failure is the element round five recorded once as an intermittent
  desktop result (G3 item 5); on the delivered redesign it failed **20 of 20** times on the phone (S3 item 3).
- The two fixes the polish log checked only on its dev server, "access-round6 item 10" (night board CLS at 1440 px, en
  and ms) and shell A-13 (`/ms/kul` section tabs at 1280 px), **pass on this production build**. So do the shell,
  smoke and 404 tests the design-system and home logs saw failing under dev-server load.
- **axe: 0 violations in run 2**: the shared helper at 55 call sites in 14 specs plus 7 local `AxeBuilder` scans,
  with the shared tags (wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa), on both projects.
- **Text over images** (axe cannot judge text over a picture; it lists such text as "needs review", 39 to 145 nodes
  per page in this round). A pixel check (`media-contrast.mjs`, session scratch folder) scrolls each image into view, takes the
  text runs painted above it (visible, not inside a closed `<details>`, not visually hidden), makes all text
  transparent, and compares each run's colour with every pixel under its line box; pass is a 5th-percentile ratio of
  4.5 or more (3 for large text). On the final build only the style guide (`/en` and `/ms/design-system`, `noindex`,
  not in the sitemap) shows images: four generated gradient samples, one of them a white "high-key" field kept as the
  worst case. **16 scans (light, dark, high-contrast light and dark; 390 and 1440 px; en and ms): axe 0, 53 to 58
  text runs over images per scan, 0 under the minimum**; lowest 4.85:1 (high-contrast light), 6.2 (light), 7.61
  (dark), 8.63 (high-contrast dark). The probe build's photographs are in S2.5.

### S2.3 Links, search index, canonicals and `$RC` (`scripts/qa/`; a fresh client address per request)

| Check | Result (final build) |
|---|---|
| Static HTML (`crawl-static.py`) | **278 sitemap URLs** (round five 276: the two credits pages), 440 pages, **1,178 unique links, 0 broken, 0 missing anchors, 0 redirected, 0 pages not 200** |
| Search index (`search-index.mjs`) | **470 documents** (round five 446), 318 pages, 172 anchors, **0 broken, 0 missing** |
| Canonical and hreflang (`canonical.py`, plus the flight page `ak6336-20261123-d` in both languages, `/en/kul/zzz`, `/ms/kul/zzz` and `/en/credits`) | **278 of 278** self-canonical with `en` and `ms` alternates; exactly one canonical `<link>` in the head and in the document, and one per response (one `Link` header) on 278 of 278; the extra paths the same (the 404s answer 404). **Hreflang alternates in the head on 278 of 278** (round five 152; E-14's remaining part, closed by round six) |
| `$RC` (`rc-scan.py`) | **`h1` in a hidden segment: 0 of 278**; no page without an `h1` in its HTML; 1,270 reveals (3 on 112 pages, up to 10) |
| Images in the server HTML (`img-scan.py`, session scratch folder) | **0 of 278 pages** carry an `<img>`, a `/_next/image` or `/images/` reference, or an image preload |

### S2.4 Lighthouse mobile (`scripts/qa/lighthouse.mjs --diagnostics`, Lighthouse 13.6, Moto G Power, simulated slow 4G, 4x CPU; 3 runs, median)

Final build, 01:54 to 02:00 Kuala Lumpur time, nothing else running; results in `docs/qa/lighthouse-redesign1/`.
Before = round five (`docs/qa/lighthouse-round5/`, set 1 / set 2). At this hour the board shows the 02:15 red-eye
departure and then the next morning's flights (the redesign's night extension). The flight page is AK 6336 on 23
November (round five: the same flight on 22 November). KB = 1,024 bytes. **Image bytes: 0 on every page.**

| Page | Performance before → now (runs) | LCP before → now; LCP element now | TBT before → now (runs) | CLS | KB before → now | Requests | First-load JS, gzip KB (round five → now) |
|---|---|---|---|---|---|---|---|
| `/en` | 95 / 95 → **94** (94/93/94) | 1.09 → **1.37 s**; the `h1` | 257 / 272 → 278 (278/305/270) | 0 | 624 / 607 → 672 | 43 → 44 | 195.7 → 208.7 |
| `/ms` | 94 / 91 → **98** (92/99/98) | 1.12 → **1.37 s**; the `h1` | 293 / 377 → **167** (349/133/167) | 0 | 625 / 608 → 673 | 43 → 44 | 195.7 → 208.7 |
| `/en/kul` | 94 / 93 → **96** (96/96/94) | 1.11 → **1.37 s**; the `h1` | 301 / 323 → 217 (202/217/271) | 0 | 621 / 611 → 668 | 44 → 46 | 196.3 → 209.1 |
| `/en/kul/flights` | 96 / 96 → **97** (95/98/97) | 0.92 → **1.22 s**; first paint | 212 / 242 → **193** (248/180/193) | 0.003 → 0.005 | 587 / 569 → 627 | 41 → 44 | 197.6 → 208.0 |
| Flight page | 94 / 96 → **91** (89/91/95) | 1.22 → **1.51 s**; the `h1` "AK 6336 to Penang" | 301 / 218 → 359 (422/359/252) | 0.003 → 0 | 674 → 723 | 48 → 51 | 198.3 → 208.7 |
| `/en/journey` | 99 → **100** (100/100/99) | 0.91 → **1.22 s**; the lead | 126 → **71** (71/65/116) | 0 | 519 → 560 | 35 → 37 | 212.2 → 224.2 |
| `/en/airports` | not measured → **98** (98/99/96) | **1.22 s**; the lead | **169** (169/134/238) | 0 | 563 | 35 | 170.9 → 182.9 |
| `/en/credits` (new) | **100** (100/100/100) | **1.21 s**; the lead | **83** (91/69/83) | 0 | 547 | 38 | 170.7 |

- Against the brief: **LCP 2.5 s or less on 8 of 8** (largest 1.51 s); performance 95 or more on **6 of 8** (not `/en`
  94, the flight page 91); TBT 200 ms or less on **5 of 8** (not `/en` 278, `/en/kul` 217, the flight page 359); CLS
  0.1 or less on 8 of 8 (largest 0.005). Accessibility 100, best practices 96 and SEO 66 in every run, as in round five.
- **Every page's LCP is 0.25 to 0.31 s later than in round five.** LCP equals the first paint on every page, and the
  first paint waits for render-blocking CSS: round five had one stylesheet of 22.6 KB (161 ms of blocking in
  Lighthouse's estimate); this build has two, the main sheet of 31.0 KB (462 ms) and a new 2.3 KB sheet holding the
  `next/font` face rules (162 ms). The HTML also grew (`/en` 56.0 → 66.5 KB transferred, the flight page 89.0 → 99.4).
  Still well inside 2.5 s on this profile; on congested Wi-Fi (E-02, round five 2.57 s on `/en`, not re-measured here)
  it will be worse.
- TBT moved both ways within this container's 60 to 100 ms spread (`/ms` and `/en/kul` lower, the flight page higher,
  its three runs 422/359/252), so no change is attributed to the redesign. The longest tasks are still the
  framework's chunk (`3iz8_hoapa1o_.js`, 176 to 236 ms) and the HTML document.

### S2.5 Photographs: what is served, the credits page, and a probe with test photographs

**What is served.** `src/content/images.ts` lists 0 photographs (`IMAGE_COUNT` 0); `public/images` does not exist; no
sitemap page carries an `<img>` (S2.3); the only images on the site are the style guide's four generated gradient
samples (bundled under `/_next/static/media`, no licence needed, `noindex`). **The credits page lists every image in
`public/images`, which is none**: `/en/credits` and `/ms/credits` answer 200 with one `h1`, 0 images, and the lead
"This site does not show any photographs yet. When it does, each one will be listed here with its photographer,
licence and source." / "Laman ini belum memaparkan sebarang gambar. …"; the footer links to it in both languages.
The licence rule itself (`ALLOWED_LICENCES`, CC0, public domain, CC BY and CC BY-SA 2.0 to 4.0) is enforced by
`images.test.ts` on every entry and has nothing to check yet.

**The probe.** To answer "LCP with the hero photographs" and "contrast over photographs" for the real slots, a
separate build (`.next-photo`, port 3101; S1) registered five photo-like test images (a sky gradient with multi-scale
noise so they compress like photographs: 2560x1600 JPEG, 887 to 936 KB each, 74 to 79 KB as the 750 px WebP the
phone profile requests) as the home hero, KLIA's hero (also the flight page's band) and the four destination cards,
in a dark "dusk" variant and a white "high-key" variant (about 10 KB at 750 px). Nothing of it remains (S1).

| Page (probe) | Performance | LCP (runs) | LCP element | TBT | Image bytes (requests) | Total KB |
|---|---|---|---|---|---|---|
| `/en` | 84 (84/85/82) | **3.95 s** (3.95/3.94/3.95) | the hero photograph, preloaded, `fetchPriority="high"` | 207 | 302 KB (5: the hero 75 KB and four destination cards at 640 px, 55 to 58 KB each, though below the fold) | 970 |
| `/en/kul` | 84 (84/85/83) | **4.39 s** (4.41/4.10/4.39) | KLIA's hero photograph (preloaded) | 132 | 75 KB (1) | 743 |
| Flight page | 81 (81/82/78) | **4.17 s** (4.17/4.17/4.47) | the band's photograph, behind its 72% veil, not preloaded (load delay 286 ms in the trace) | 250 | 75 KB (1) | 801 |
| `/en/airports` | 97 (96/98/97) | 1.37 s, the lead (cards below the fold) | text | 190 | 388 KB (5 at 750 px) | 952 |
| `/en/credits` | 99 (99/100/99) | 1.22 s, the lead | text | 108 | 75 KB (5 thumbnails at 256 px) | 628 |
| `/en`, high-key images (10 KB hero) | 87 | **3.85 s** (4.25/3.58/3.85) | the hero photograph | 141 | 44 KB (5) | 712 |
| `/en/kul`, high-key images | 89 | **3.50 s** (3.50/3.47/3.77) | the hero photograph | 143 | 10 KB (1) | 678 |

So **the 2.5 s LCP target is not met once a hero photograph is added** (3.9 to 4.4 s), and image weight is only part of
it: with a 10 KB image the home is still at 3.85 s and KLIA at 3.50 s. Observed without throttling the photograph
paints at 250 to 360 ms; under the simulated slow 4G it waits behind the first load's two stylesheets, three preloaded
fonts (127 KB) and about 370 KB of script. Summaries: `docs/qa/lighthouse-redesign1/photo-probe/` (and `highkey/`);
their URLs name port 3101, the probe. Lab estimates with synthetic images; to be repeated with the real photographs.

**Contrast over photographs (probe: home, KLIA, the flight page and the directory; light, dark, high-contrast light
and dark; 390 and 1440 px; 32 scans per variant, the dusk scans of the home and KLIA repeated once the check skipped
visually hidden text).** axe: **0 violations in all 80 scans** (and 11 to 145 "needs review" text nodes per page,
which is why the pixel check exists).

| Slot | Dark "dusk" photographs | White "high-key" photographs |
|---|---|---|
| Home hero (headline, search card, journey modes, quick-action tiles, notice strip) | 0 runs under the minimum; lowest 4.97:1 (the gold `h1` line, large text) and 6.15 (the search placeholder) | **The `h1`'s gold line "beautifully connected." (`rgb(232, 203, 140)`, large text) at 1.27 to 1.38:1 in all 8 theme and width cases** (3:1 needed); every other run passes: the glass panels and tiles carry their own contrast |
| KLIA hero (name, code, time, terminal control, "Find a flight at KLIA", the search card) | 0 under; lowest 5.04:1 ("Find a flight at KLIA") | **"Find a flight at KLIA" (white) at 2.58 to 2.65:1 in all 8 cases**; the rest passes |
| Flight page band (72% veil) | 0 under; lowest 8.4:1 | 0 under; lowest 8.4:1 |
| Directory photo cards | 0 under; lowest 9.28:1 | 0 under; lowest 8.76:1 |

The scrim behind the home headline is tuned for white text and does not cover the gold line's needs; KLIA's
"Find a flight" heading sits on the photograph with no scrim of its own. Both pass today because the art behind them
is dark, as the critique warned ("must be re-measured on each real photo, not assumed from the fill").

### S2.6 First-load JavaScript and CSS (`scripts/qa/first-load-js.mjs`, gzip KB; 40 page routes; framework 128.7)

- Shared shell (the catch-all route minus the framework) 33.0 → **35.8**; the redesigned routes **+8 to +13 KB**: home
  195.7 → 208.7, overview 196.3 → 209.1, board 197.6 → 208.0, flight page 198.3 → 208.7, My journey 212.2 → **224.2**
  (the largest), directory 170.9 → 182.9; airport section pages +8 to +9; other pages +2.5 to +3.5.
- At 170 or less (content and guidance target): **15 of 40** (round five 18 of 39); over 250: 0; the home's budget of
  250 holds. The final build's fixes changed these by 0.1 KB at most.
- CSS: the main stylesheet 181 KB raw, **29.6 KB gzip** in the first-load table (round five 20.7), plus the 0.6 KB
  gzip font-face sheet (S2.4).

### S2.7 Screens looked at

14 screens from the final build at the real clock (02:07), Playwright Chromium: the home 1440 light (en) and 390 dark
(ms); KLIA 1440 dark (en) and 390 light (ms, scrolled); the board 1440 light (en) and 390 dark (ms); the flight page
(AK 6336) 1440 light (en) and 390 dark (ms); My journey with that flight saved, 390 light (en) and 1440 dark (ms); the
directory 1440 light (en) and 390 dark (ms, scrolled); the credits page 1440 dark (en) and 390 light (ms). Each has one
`h1`, 0 images, no sideways scroll and no console error. Seen: the critique's must-fix items 1 (the night board shows
the red-eye departure and the next morning instead of an empty state), 3 (one quiet demo line on the board and the
flight card), 4 (time, status and gate on the flight page's first screen at both sizes), 5 (KLIA's "Services now"
tiles) and 6 (the Malay header pill on one line) hold; item 2 (photography) is blocked, as its log says. Also seen: in
Malay at 390 px the directory's airport-type control breaks over two rows ("STOLport" alone on the second; S5 item 6),
and the phone flight rows of S3 item 1 before and after (8 more captures).

## S3. Regressions found and fixed

Each fix was followed by `tsc`, `eslint`, a clean build and the tests named; then the full run 2 above.

1. **Phone flight rows painted over each other (flights package, polish item 9), fixed.** The redesigned row
   (`src/components/flights/flight-row.tsx`, used by the board and the home's preview on narrow widths) is two fixed
   lines. Its left parts (the city with the airport code; the airline badge and flight number) and its right parts
   (the status pill; the airport, terminal and gate) could neither shrink nor wrap, so on a 360 px phone with normal
   text the flight number ran under the airport badge ("QR 863" under "KUL"), and at 112 to 125% text the city link
   collapsed to **0 px** (so it was not visible, failing shell A-27 at 360 px and 125%), the code slid under the pill,
   and parts stuck out of the card. Measured on the delivered build: overlaps, collapsed links or parts outside the
   card in **57 of 72 cases** (320, 360, 390 and 412 px; 100, 112 and 125% text; en and ms; the home, the board and
   the overview), including the Malay home preview at 390 px with normal text. Fix: each line wraps instead of
   overlapping. The badge and flight number never shrink; the airline name (with its dot) has no width of its own and
   fills what is left, truncating first; the gate block and save button move together to the next line,
   right-aligned, when they do not fit, and wrap inside when wider than the line; the status pill moves to its own
   line and wraps its label only when wider than the line; the city keeps at least 4.5rem. After: **0 of 72**; at 390
   px with normal text English rows stay at their designed 69 and 73 px, and Malay home rows grow to 97 px only where
   they used to overlap. Two intermediate builds were needed: a fixed 6.5rem minimum for the badge and number wrapped
   the 390 px board (101 px rows), and relying on the flex item's automatic minimum let Chrome squeeze the number
   below its content (59 px for 80). New regression spec: S4.
2. **Queue estimates broke Malay words mid-word (flights package, polish item 6), fixed.** In KLIA's "Services now",
   each queue row kept the wait time ("kira-kira 5 min", 158 px in the data type at 125%) from shrinking, so at 360 px
   and 125% text the checkpoint name got 73 px and "Pemeriksaan keselamatan" and "Imigresen (berlepas)" broke inside
   words (`layout-round4` 6.1.6, "no word breaks mid-word", failed). Fix
   (`src/components/flights/ops-status.tsx`): the row wraps, and the time moves under the name, right-aligned, only
   when both do not fit. The test passes 5 of 5 on both projects and in run 2.
3. **The concierge's privacy button left half under the redesigned header (shell, with the concierge page), fixed.**
   After the first answer the page scrolls the new turn to the top (2rem under the header), which leaves the privacy
   line's "AI wording and saved flight" button ("Susunan kata AI dan penerbangan simpanan") under the header. The
   redesigned header's larger airport pill and round buttons now overlap it, so axe reported `target-size` (serious;
   12.7 px of the 52 px target unobscured) on **20 of 20** phone runs of "works in Bahasa Malaysia" (round five saw it
   once, on the desktop, G3 item 5). The header itself is fully hit-testable (no tap passes through it; 686 points
   sampled). Fix (`src/components/concierge/concierge-chat.tsx`): on the page, the first answer brings the privacy
   line into view with the question below it, unless the line is taller than a third of the window (the opt-in form
   open); later answers and the panel scroll as before. 5 of 5 on both projects and in run 2.

Wrong-way numbers, not fixed (S5): LCP 0.25 to 0.31 s later on every page; first-load JavaScript +8 to +13 KB on the
redesigned routes; performance 94 on `/en` (95) and 91 on the flight page (94 and 96); and, with test photographs,
LCP 3.5 to 4.4 s and two hero texts under their contrast minimum over a bright photograph.

## S4. Tests changed in this round, and why

- **No existing test was changed, skipped or deleted in this round.**
- **Added `e2e/verify-round7.spec.ts` (16 tests, 16 of 16 on the final build):** for the home preview and the board,
  in English and Malay, at 360 px with normal text and 390 px at 125%, on both projects, every visible flight row has
  no two pieces painted over each other (boxes clipped by any truncating parent), no piece outside the row, and a
  flight link at least 8 px wide. The same check, run as a probe on the delivered build, failed in all 8 of these
  width, text-size, language and page cases.
- **Changed by the redesign packages (read and checked here, as their logs record).** `e2e/access-round6.spec.ts`
  item 10 now waits for the night board's first flight link instead of the empty state, because KLIA's board has a
  red-eye band at 23:30; its limit (CLS 0.01 or less at 1440 px) is unchanged. `e2e/flight-round5.spec.ts`'s night
  test became "a quiet night extends the board to the next flights, in the block already painted": at 23:30 on
  Penang's board it asserts the line "No departures between hh:mm and hh:mm. The next departures:", flight rows, both
  "Show earlier flights" and "Show later flights", the board block in the first paint and no largest paint after the
  feed's delay (unchanged limits). Both reflect intended changes and loosen no limit; the consequence is that the
  empty night state is no longer exercised by any test (S5 item 6).

## S5. Open issues, ranked

"Team" = fixable by the delivery team. "Owner" = needs the owner's decision. "MAHB" = depends on MAHB.

1. **LCP with hero photographs: 3.9 s (home), 4.4 s (KLIA) and 4.2 s (flight page) in the probe, against 2.5 s**
   (S2.5). Team, before any photograph ships. Lighter images alone do not reach it (3.5 to 3.9 s with a 10 KB image).
   Candidates: AVIF and a lower quality (`images.formats` and `images.qualities`, the images hand-off), a smaller phone
   rendition; fewer bytes competing in the first load (two stylesheets, 127 KB of fonts, 370 KB of script); not making
   a veiled background the LCP on the flight page; on phones, a hero whose largest element stays text. The destination
   cards' images also load with the home (four at 640 px, 227 KB) though they are below the fold. Re-measure with the
   real photographs.
2. **Contrast over bright photographs** (S2.5). Team (design owner). With a white test photograph the home `h1`'s gold
   line is at 1.27 to 1.38:1 and KLIA's "Find a flight at KLIA" at 2.58 to 2.65:1, in every theme. Give both a scrim
   (or move them onto the glass panel) that holds 3:1 for large text and 4.5:1 otherwise over any photograph, as
   `docs/design/photography.md` requires, and re-measure on each real photograph. The flight band and the directory
   cards hold (8.4:1 or more).
3. **No photographs** (critique must-fix 2). Owner. The library is empty because Wikimedia refused the research
   requests; the four ways to unblock it are in `docs/design/photography.md`. Until then the site shows the designed
   no-photo state, and the client should be told so before the meeting.
4. **The redesign's weight on every page** (A-09, E-01, E-03). Team. LCP +0.25 to 0.31 s everywhere (render-blocking
   CSS 22.6 → 31.0 KB plus a separate font-face sheet); performance 94 on `/en` and 91 on the flight page; TBT over
   200 ms on `/en` (278), `/en/kul` (217) and the flight page (359); first-load JavaScript +8 to +13 KB on the
   redesigned routes, 15 of 40 routes at 170 KB or less (18 of 39). Merge the font-face rules into the main sheet (or
   inline them), trim the CSS, and look at the redesigned Client Components on the home and flight page.
5. **Congested Wi-Fi LCP (E-02) not re-measured.** Team. Round five measured 2.57 s on `/en`; with about 47% more
   render-blocking CSS it is likely worse. Measure it with `lighthouse.mjs --profile=airport-wifi,250,1500,500,4`.
6. **Low, team:** in Malay at 390 px the directory's airport-type control breaks over two rows; the empty night board
   state is no longer covered by a test (add one with a status filter or an airport whose next flights are beyond the
   extension); at 320 px with 125% text a flight row is now three to four lines (up to 190 px) where it used to
   overlap; the polish log's open items stand: My journey's heading, count and demo line above the card on phones,
   the home's phone first screen (a product decision, item 19), the directory's empty top right on desktops, the
   timeline's "next three steps" control.
7. **Carried over from round five** (G8): CI and WebKit have never run on a runner (E-06), the offline toast waits
   for the runtime's script, the rate limits behind an undeclared CDN, and the facts only MAHB, airlines or partners
   can supply. Round six's own report was never written; this round ran its specs (all pass) but did not re-check its
   claims one by one.

## S6. How to reproduce

```bash
npx tsc --noEmit && npx eslint . && npx vitest run && npm audit --omit=dev
rm -rf .next && NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100 &   # stop it by its process group afterwards
npx playwright test --trace off
mkdir -p out   # or any folder outside the repository (scripts/qa/README.md)
python3 scripts/qa/crawl-static.py http://localhost:3100 out/crawl-static.json && node scripts/qa/search-index.mjs
python3 scripts/qa/canonical.py http://localhost:3100 out/canonical.json /en/kul/flights/<id> /en/kul/zzz /en/credits
python3 scripts/qa/rc-scan.py http://localhost:3100 out/rc-scan.json && node scripts/qa/first-load-js.mjs .next out/fljs.json
B=http://localhost:3100; LIGHTHOUSE_CLI=<separate install>/node_modules/lighthouse/cli/index.js node scripts/qa/lighthouse.mjs \
  docs/qa/lighthouse-redesign1 3 --diagnostics en=$B/en ms=$B/ms en-kul=$B/en/kul en-kul-flights=$B/en/kul/flights \
  flight-page=$B/en/kul/flights/<id> en-journey=$B/en/journey en-airports=$B/en/airports en-credits=$B/en/credits
```

The photo probe (S2.5) is not repeatable from the repository by design: it needs test images and a temporary edit
of `src/content/images.ts`, which were removed. With real photographs in the library, run the same Lighthouse command
and the contrast check on the home, KLIA, a flight page and the directory instead.

Files changed in this round: `src/components/flights/flight-row.tsx` (S3 item 1),
`src/components/flights/ops-status.tsx` (S3 item 2), `src/components/concierge/concierge-chat.tsx` (S3 item 3),
`e2e/verify-round7.spec.ts` (new, S4), `docs/qa/lighthouse-redesign1/` (new), and this section.

# Round seven, addendum: photographs

Owner: release and verification. Date: 23 November 2026 (checks 10:50 to 11:45 Kuala Lumpur time, a weekday morning,
so the boards were full). Scope: the photo library (`docs/design/photography.md`, 30 licensed photographs) as wired in
by `docs/qa/fixes/redesign1b-integrate.md` and polished by `docs/qa/fixes/redesign1b-polish.md` after
`docs/design/critique-redesign1b.md`, checked on a production build of the current tree (`.next` deleted, then
`NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build`, served by
`TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100`). The sections of round seven above are unchanged;
this addendum uses **SA** for its sections. Methods and scripts as in round seven (S6) and `scripts/qa/README.md`.

**Result.** Types, lint, **616 unit tests with none skipped** (the photo library's count test now runs:
`images.test.ts` 7 of 7), `npm audit` (0 and 0) and the build (0 warnings, 366 static pages) pass. End to end: **665
passed, 1 failed, 30 skipped of 696**; the one failure is round five's known race in the offline-indicator test (the
toast and the status card agreed when it failed; 20 of 20 on repeat), not a product regression, so **no code and no
test was changed**. **axe: 0 violations** in every scan of the suite and in 96 further scans (12 pages, 4 themes, 2
widths). **Text over photographs: 2,388 text runs measured, 0 under the minimum, lowest 4.93:1** (home, KLIA, Penang,
Subang as the fallback airport, the directory and the credits page; light, dark and both high-contrast themes; 390 and
1440 px; English and Malay). The failures reported before are closed: "Find a flight at …" is at 8.43 to 18.51:1
(photo log 2.37 to 4.26), the airport code at 8.32 to 18.34:1 (photo log 2.73 to 3.73), the home's gold line at 5.13
to 11.52:1 (round seven's probe 1.27 to 1.38). Links: **0 broken, 0 missing anchors**; canonicals and hreflang 278 of
278; `$RC` reveals the `h1` on **0 of 278**. **Every file in `public/images` (30 files, 11,765,206 bytes) is on
`/en/credits` and `/ms/credits`** with its author, an allowed licence, the licence link and the Commons source; all
556 image URLs in the server HTML answer 200 as AVIF. Lighthouse (8 pages, 3 runs): **LCP 2.5 s or less on 4 of 8**;
the four pages whose hero is a photograph miss it: `/en` **3.52 s**, `/ms` **3.79 s**, `/en/kul` **3.77 s**, `/en/pen`
**3.93 s** (round seven, before photographs: 1.37 s on the first three), performance 87 to 90. With applied (not
simulated) slow-4G throttling the same heroes paint at 2.11 to 2.15 s. The other four are at 1.21 to 1.51 s, as in
round seven except the directory (1.22 → 1.37 s, its lead still the LCP, now beside photo cards).

## SA1. Clean-up before the checks

- Nothing from this checkout was running: no node, Next.js, Playwright or Chromium process, and `/proc/net/tcp` listed
  no listener on 3100 or 3280 to 3299 (the only listeners were 2024 and two high ports outside this checkout).
- No `.next-*` folder existed (the photo, integrate and polish logs had removed theirs). `tsconfig.json` and
  `next-env.d.ts` named only `.next` and matched the copies the polish log took at its start (SHA-256); copies were
  kept in the session scratch folder and compared at the end: identical.
- `.next` held round seven's final build (`mtoowUsZs-pq4uj8BqLJH`, from before the photographs). It was deleted and
  rebuilt once: **`uG6-03kAe4LxFllBFdyZ0`, left in `.next`**. The image optimizer's cache inside it was empty when the
  end-to-end run started.
- The server was stopped by its process group at the end. Playwright wrote to the session scratch folder (`--output`);
  no `test-results/` was created. The metric file the server writes (`.data/`, git-ignored; it was already there from
  the polish pass) was removed at the end. No git command was run.

## SA2. Results

### SA2.1 Static checks, unit tests and build

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors (full check, `--incremental false`) |
| `npx eslint .` | 0 problems |
| `npx vitest run` | 43 files, **616 passed, 0 skipped** (round seven 614 passed, 1 skipped). `src/content/images.test.ts` **7 of 7**, including "has a photo for every use the redesign needs" (at least 24 photographs; home, destination and discover lists and the fallback all resolve), which was skipped while the library was empty |
| `npm audit --omit=dev` / `npm audit` | 0 vulnerabilities / 0 vulnerabilities |
| `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build` | Succeeds from clean in 41 s, **0 warnings**, **366 static pages** (as round seven) |

### SA2.2 End-to-end and accessibility (production build, desktop 1440x900 and phone Pixel 7 390x844, `--trace off`)

| Run | Clock | Tests | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|---|---|
| Full suite, once | Real, 10:53 to 11:08 | 696 | **665** | **1** | 30 | 14.7 min, 2 workers, image cache cold |
| The failed test, `--repeat-each=10` | Real | 20 | **20** | 0 | 0 | Both projects |

- 696 tests: round seven's 672, its own `verify-round7` spec (16) and the four CLS tests the polish pass added to
  `flight-round5.spec.ts` (8). The 30 skips are the same deliberate project-specific ones as in round seven.
- **The failure** (`platform.spec.ts` "the indicator appears when the connection drops, and agrees with the status
  card", desktop): the test reads the card's saving state once, right after going offline, and then checks the toast.
  The service worker took control in between, so the test took its "nothing saved" branch while the toast said
  "showing saved information". At the moment of failure both the card ("Pages you open are saved on this device", 2
  saved pages) and the toast said "saved": the product agreed with itself. This is the race `round5-speed.md` recorded
  (reading both states in one step would make the test stable). 20 of 20 on repeat. Not changed here (SA5 item 5).
- **axe: 0 violations** in run 1: the shared helper (`e2e/support/axe.ts`, tags wcag2a, wcag2aa, wcag21a, wcag21aa,
  wcag22aa) in 14 specs plus 7 local `AxeBuilder` scans, on both projects. The failed test stops before its own scan;
  that scan passed in all 20 repeats. The contrast check below ran axe with the same tags on each of its **96 page
  loads: 0 violations**, and 0 console errors.
- The suite ran against a cold image optimizer (fresh build): first AVIF encodes did not time out any test.

### SA2.3 Text over photographs (pixel check; `photo-contrast.mjs`, session scratch folder)

**Method.** Load the page with the preference set (light, dark, high-contrast light, high-contrast dark), scroll
through so every deferred photograph loads, wait for every image to decode, run axe; then collect every visible text
node whose line boxes (clipped by overflowing ancestors) overlap a photograph (an `<img>` from `/images/` through
`next/image`, a `DeferredImage` placeholder, or a section band's wash); make all text transparent; capture **viewport**
screenshots with each run placed in view (no full-page capture, so no resize of the viewport; the phone tab bar hidden,
the sticky header hidden below the top of the page). The text colour is resolved through a canvas (any CSS colour
space), multiplied by the opacity of its ancestors, blended over each pixel under the run, and the contrast ratio
computed per pixel. Pass: the **1st percentile** of those ratios at 4.5:1, or 3:1 for large text (as the integrate and
polish logs, which took the brightest 1 % of the pixels; round seven's S2.2 used the 5th percentile, also recorded:
lowest 4.94). Pages: `/en`, `/ms`, `/en/kul`, `/ms/kul`, `/en/pen`, `/ms/pen`, `/en/szb`, `/ms/szb` (Subang, which has
no photograph of its own and shows the fallback, the wing above islands), `/en/airports`, `/ms/airports`,
`/en/credits`, `/ms/credits`; 390 x 844 (phone profile) and 1440 x 900, device scale 1. **Negative control:** the same
script on `/en/kul`, `/en/pen` and `/en` (1440, light) with every scrim's background removed reports 68 of 175 runs
under the minimum (lowest 1.01:1; "Find a flight at KLIA" 1.65:1), while axe still reports 0 violations on those
pages, which is why this check exists.

| Pages (en and ms) | Runs (8 cases) | Under | Lowest at 390: light / dark / HC light / HC dark | Lowest at 1440: light / dark / HC light / HC dark |
|---|---|---|---|---|
| Home | 1,076 | **0** | 5.13 / 5.15 / 5.29 / 5.29 | **4.93** / 5.07 / 6.52 / 6.52 |
| KLIA overview | 432 | **0** | 8.07 / 8.07 / 8.89 / 8.89 | 6.15 / 6.97 / 7.77 / 7.77 |
| Penang overview | 280 | **0** | 7.69 / 7.69 / 9.43 / 9.43 | 6.15 / 6.21 / 10.33 / 10.33 |
| Subang overview (fallback photograph) | 248 | **0** | 9.43 / 9.43 / 15.12 / 15.12 | 6.15 / 6.97 / 12.53 / 12.53 |
| Airports directory | 352 | **0** | 9.28 / 9.28 / 10.00 / 10.00 | 9.28 / 9.28 / 9.85 / 9.85 |
| Photo credits | 0 (30 thumbnails, no text over them) | 0 | | |

- **Lowest overall: 4.93:1**, the Malay journey-mode caption "Balai ketibaan" (13 px at 80 % opacity, on the glass
  mode switch over the home photograph, 1440 px, light); English "Arrivals hall" 5.09. Passes, with the least margin.
- Named texts: home `h1` 5.13 to 19.35:1 (the gold line "beautifully connected." / "rancang perjalanan anda." 5.13 to
  11.52); the header wordmark over the phone hero 5.29 or more (the polish fix holds); every airport `h1` 8.02 or more;
  **"Find a flight at …" 8.43 to 18.51:1 and the airport code (KUL, PEN, SZB) 8.32 to 18.34:1 in every case**, at
  1440 px included (the photo library's two open failures, 2.37 to 4.26 and 2.73 to 3.73, are closed); the photo credit
  pills 10.93 or more. 128 large-text runs, lowest 5.13. Results: `rd1b-verify/contrast/` in the session scratch folder.

### SA2.4 Links, search index, canonicals, `$RC`, images and credits (`scripts/qa/`; a fresh client address per request)

| Check | Result |
|---|---|
| Static HTML (`crawl-static.py`) | **278 sitemap URLs**, 440 pages, **1,178 unique links, 0 broken, 0 missing anchors, 0 redirected, 0 pages not 200** (as round seven). The footer's "Photo credits" link to `/en/credits` and `/ms/credits` is in it |
| Search index (`search-index.mjs`) | **470 documents**, 318 pages, 172 anchors, **0 broken, 0 missing** |
| Canonical and hreflang (`canonical.py`, plus the flight page `ak6336-20261123-d` in both languages, `/en/kul/zzz`, `/ms/kul/zzz`, `/en/credits`) | **278 of 278** self-canonical with `en` and `ms` alternates; one canonical `<link>` in the head and in the document and one `Link` header on 278 of 278; the extra paths the same (the 404s answer 404). **Hreflang `en` and `ms` in the head on 278 of 278** (`hreflang-head.py`, session scratch folder) |
| `$RC` (`rc-scan.py`) | **`h1` in a hidden segment: 0 of 278**; no page without an `h1` in its HTML; 1,270 reveals (as round seven) |
| Images in the server HTML (`img-scan.py`, session scratch folder) | **84 of 278 pages** carry an `<img>` (the home, the 39 airport overviews and the directory in both languages, and the credits pages), 150 `<img>` elements, an image preload on 80 pages (the home and the overviews). **556 distinct image URLs, every one 200 and `image/avif`**, covering all 30 files; quality 65 for heroes (56 URLs), 60 for directory cards (50), 75 for the credits thumbnails (450 srcset entries). The home's destination and discover cards and the overview's Explore cards are not in the HTML (`DeferredImage`, requested near the viewport after hydration) |
| Credits cover the files (`credits-check.mts`, session scratch folder) | `public/images`: **30 files, 11,765,206 bytes** (limit 14 MB), 30 library entries, no file without an entry and no entry without a file. `/en/credits` and `/ms/credits` answer 200 with **30 thumbnails each**, and each item carries that file's author, licence name, licence link, Commons source link and its description in the page's language. **Licences: CC BY-SA 4.0 x 17, CC BY-SA 3.0 x 8, CC BY-SA 2.0 x 1, CC BY 4.0 x 2, CC0 1.0 x 2**, all in `ALLOWED_LICENCES`; no NC, ND or GFDL-only |
| `images.test.ts` | **7 of 7**, the count test enabled (SA2.1) |

### SA2.5 Lighthouse mobile (`scripts/qa/lighthouse.mjs --diagnostics`, Lighthouse 13.6, Moto G Power, simulated slow 4G, 4x CPU; 3 runs, median)

Final build, 11:20 to 11:27 Kuala Lumpur time, nothing else running; results in `docs/qa/lighthouse-redesign1b/` (the
eight `*.json` summaries at the top of the folder; the integrate and polish sets stay in `before/`, `after/`,
`after-applied-throttling/` and `polish/`). The image optimizer's cache was warmed first for these pages at the
Lighthouse size and two others, as the integrate log did (a first AVIF encode takes 0.3 to 2.7 s). R5 = round five
(`docs/qa/lighthouse-round5/`), R7 = round seven before photographs (`docs/qa/lighthouse-redesign1/`). The flight page
is AK 6336 on 23 November (round five: 22 November). KB = 1,024 bytes.

| Page | Performance R5 → R7 → now (runs) | LCP R5 → R7 → now (runs); LCP element now | TBT now (runs); R7 | CLS | Image KB (requests) | KB / requests: R7 → now |
|---|---|---|---|---|---|---|
| `/en` | 95 → 94 → **90** (90/88/90) | 1.09 → 1.37 → **3.52 s** (3.51/3.77/3.52); the hero photograph (`klia-t1-roof`) | 127 (127/135/120); 278 | 0 | 13.8 (1) | 672 / 44 → 674 / 52 |
| `/ms` | 94 → 98 → **87** (87/86/88) | 1.12 → 1.37 → **3.79 s** (3.79/4.07/3.77); the hero photograph | 81 (158/81/81); 167 | 0 | 13.8 (1) | 673 / 44 → 676 / 52 |
| `/en/kul` | 94 → 96 → **88** (88/88/87) | 1.11 → 1.37 → **3.77 s** (3.33/3.77/3.78); the hero photograph (`klia-t1-airfield`) | 139 (219/137/139); 217 | 0 | 12.2 (1) | 668 / 46 → 677 / 49 |
| `/en/pen` (new here) | **87** (86/87/89) | **3.93 s** (3.93/3.93/3.65); the hero photograph (`pen-terminal`) | 102 (155/96/102) | 0 | 20.2 (1) | 675 / 46 |
| `/en/kul/flights` (board) | 96 → 97 → **97** (97/98/96) | 0.92 → 1.22 → **1.22 s**; the first paint (text) | 203 (203/147/235); 193 | 0.005 | 0 | 627 / 44 → 616 / 41 |
| Flight page | 94 → 91 → **95** (97/95/94) | 1.22 → 1.51 → **1.51 s**; the `h1` "AK 6336 to Penang" | 241 (191/241/266); 359 | 0.004 | 0 (the band is a wash from the placeholder) | 723 / 51 → 731 / 50 |
| `/en/journey` | 99 → 100 → **100** (100/100/99) | 0.91 → 1.22 → **1.21 s**; the empty state's paragraph | 63 (61/63/103); 71 | 0 | 3.4 (1, the window photograph) | 560 / 37 → 573 / 39 |
| `/en/airports` | not measured → 98 → **96** (96/95/97) | 1.22 → **1.37 s**; the lead | 205 (205/242/175); 169 | 0 | 79.6 (5 cards) | 563 / 35 → 651 / 45 |

- Against the brief: **LCP 2.5 s or less on 4 of 8** (not the four photographic heroes); performance 95 or more on
  **4 of 8** (the board, the flight page, My journey, the directory); TBT 200 ms or less on 5 of 8 (not the board 203,
  the flight page 241, the directory 205, each within this container's 60 to 100 ms spread of round seven's figures);
  CLS 0.1 or less on 8 of 8 (largest 0.005). Accessibility 100 and best practices 96 in every run; SEO 66 to 69 (the
  prototype is `noindex`).
- **Against the integrate and polish logs** (same method, their own builds): `/en` 3.52 / 3.50 → 3.52 s; `/en/kul`
  3.53 / 3.49 → 3.77 s (its three runs 3.33 to 3.78, the polish log's 3.31 to 3.77: the same spread, a different
  median); the flight page 1.51 / 1.52 → 1.51; My journey 1.22 / 1.21 → 1.21; the directory 1.37 → 1.37. `/ms` and
  `/en/pen` were not measured with photographs before: both are later than `/en` (3.79 and 3.93 s).
- **Why the heroes miss 2.5 s** is as the integrate log found (its section 2.1): in this build the hero is in the
  static HTML, preloaded with high priority, 12 to 21 KB of AVIF, and observed (unthrottled) it paints in the first
  frame with the text (FCP = LCP = 246 to 295 ms; load delay 31 to 40 ms, render delay 136 to 182 ms). Lighthouse's
  simulation counts every request that finished before that paint (about 280 KB of script, 127 KB of fonts, the icon
  sprite) for an image LCP, but only the HTML and CSS for a text LCP. **With applied slow-4G throttling and 4x CPU**
  (`--profile=slow4g-applied,150,1638,750,4`, 3 runs, session scratch folder) the hero photograph is the LCP at
  **2.13 s** (`/en`), 2.11 (`/ms`), 2.13 (`/en/kul`) and 2.15 (`/en/pen`), under 2.5 s; integrate measured 2.07 and
  2.14.

### SA2.6 First-load JavaScript and CSS (`scripts/qa/first-load-js.mjs`, gzip KB; 40 page routes; framework 128.7)

- Round seven → now: home 208.7 → **209.6**, overview 209.1 → **209.7**, board 208.0 → 208.1, flight page 208.7 →
  208.9, **My journey 224.2 → 229.2** (+5.0: the route now loads `next/image`'s client code for the empty state's
  photograph, 18.6 KB gzip in a chunk only this route loads), directory 182.9 → **184.0**, credits 170.7 → 170.7; every
  other route unchanged.
- At 170 or less (content and guidance target): **15 of 40** (as round seven); over 250: 0; the home's budget of 250
  holds. CSS in the first load 29.6 → **31.3 KB** gzip (the scrims and art-direction rules).

### SA2.7 Screens looked at

14 screens from the final build at the real clock (11:37), Playwright Chromium, device scale 1: the home 1440 light
(en), 390 light (en) and 390 dark (ms), and the destination cards at 1440 dark (en, scrolled); KLIA 1440 dark (en) and
390 light (ms); Penang 1440 light (en) and 390 dark (ms); Subang 390 light (en) and 1440 dark (ms); the directory 1440
light (en) and 390 dark (ms), scrolled to the photo cards; the credits page 390 light (en) and 1440 dark (ms),
scrolled. Each has one `h1`, no sideways scroll, every photograph in view loaded (none broken) and no console error.
Seen: the phone home now shows the Terminal 1 roof canopies as a band under the header with the headline at its foot;
KLIA's phone header shows sky and the Terminal 1 roofline, Penang's the terminal, hills and towers; Subang shows the
wing above islands, decorative, with nothing in the frame claiming to be Subang; the directory's Kota Kinabalu and
Langkawi cards no longer cut a sign; the credits list photographer, licence, changes and the Commons link under each
thumbnail. Also seen: **on the airport heroes at 1440 px the feathered scrim reads as a soft-edged dark panel** ending
at about x = 1,050 px, with the photograph clearly brighter to its right (on Subang's sky the brightness rises from
about 60 to 140 over 110 px at y = 300); most visible on Subang and KLIA (SA5 item 4).

## SA3. Regressions found and fixed

None. The one end-to-end failure is a known timing race in the test (SA2.2), no other check failed, and no product
file was changed in this addendum.

Wrong-way numbers, not fixed (SA5): LCP on the four photographic heroes 3.52 to 3.93 s (round seven 1.37 s, before
photographs) and their performance 87 to 90; total weight on the directory +88 KB (563 → 651) and on the home +8
requests (44 → 52, the photographs and the image preloads); My journey's first-load JavaScript +5.0 KB.

## SA4. Tests changed in this addendum, and why

- **No test was changed, skipped or deleted**, and no test was added.
- Read and checked: the polish pass's four new tests in `e2e/flight-round5.spec.ts` (CLS on the flight page and My
  journey at 390 and 1440 with the clock fixed at 09:44) pass on both projects in run 1; `images.test.ts`'s count test
  now runs and passes. The integrate log changed no test; the polish log added the four and changed none.

## SA5. Open issues, ranked

"Team" = fixable by the delivery team. "Owner" = needs the owner's decision. "Photo library" = the library's owner.

1. **LCP on the photographic heroes: `/en` 3.52 s, `/ms` 3.79, `/en/kul` 3.77, `/en/pen` 3.93, against 2.5 s**
   (Lighthouse mobile, simulated; performance 87 to 90). Team (shell, fonts) or owner. With applied slow-4G throttling
   they paint at 2.11 to 2.15 s, so the gap is in how the simulation charges an image LCP for everything downloaded
   before the first frame. What would close it is in `redesign1b-integrate.md` 2.4: less JavaScript before the first
   paint (about 280 KB, 16 chunks), not preloading Fraunces (67 KB) for the wordmark, a cheaper first style
   calculation (181 KB stylesheet), or a phone hero whose largest element is text (a product decision against the
   photographic first screen). Round seven's S5 item 1 is reduced (probe 3.9 to 4.4 s → now 3.5 to 3.9 s), not closed.
2. **First AVIF encode is slow** (integrate open item 2). Platform. This round warmed the optimizer before Lighthouse;
   in production each size of each photograph waits 0.3 to 2.7 s for its first visitor unless the images are cached at
   the edge or warmed after each deployment.
3. **Redesign weight on the remaining budgets.** Team. TBT just over 200 ms on the board (203), the flight page (241)
   and the directory (205), within the run-to-run spread; first-load JavaScript at 170 KB or less on 15 of 40 routes;
   My journey 229.2 KB (+5.0); render-blocking CSS 31.3 KB gzip (round five 20.7). Round seven's S5 item 4 stands.
4. **The airport heroes' scrim shows its edge at 1440 px** (SA2.7). Team (design). The words pass contrast (SA2.3),
   but on bright skies the feathered scrim reads as a dark panel ending at about x = 1,050 px, against the critique's
   aim of a bright photograph with a local scrim. A wider or shaped feather, or per-photograph framing, would hide it;
   re-run the pixel check after any change. Related, not done by the polish pass: grading the 30 library files
   (critique item 3).
5. **Intermittent end-to-end test** (SA2.2). Team (platform package). `platform.spec.ts` "the indicator appears when
   the connection drops" reads the saving state and the toast at two moments; when the worker takes control between
   them it fails although the page is consistent (1 of 696 here, 20 of 20 on repeat; first recorded in round five).
   Read both in one step, keeping both assertions.
6. **`docs/design/photography.md` is behind the code.** Photo library. It still lists the home hero as `klia-t1-canopy`
   first and KLIA's as the canopy (the code leads with `klia-t1-roof` and `klia-t1-airfield`), says `klia-t1-airfield`
   and `bki-airfield` are in no list (they are KLIA's hero and Explore card and Kota Kinabalu's directory card), and
   does not name `DIRECTORY_IMAGES` or `EXPLORE_IMAGES` (the polish log says so too).
7. **Hero resolution, and the owner's checks before a public launch.** Photo library and owner. The polish pass moved
   the home hero to `klia-t1-roof` (1,920 x 1,440) and KLIA's to `klia-t1-airfield` (1,920 x 1,011), and Kuching's
   hero `kch-terminal` is 1,920 px wide too, while the other airport heroes and the fallback are 2,560 px: on a 1440 px
   window at device scale 2 (2,880 px wanted) these three are served at most at 1,920 px and upscaled. The photo log
   processed the roof and airfield files at card size and could not fetch Kuching's larger version (HTTP 429);
   re-export the three at 2,560 px where the originals are larger. Before a public launch, compare the Langkawi
   departures entrance (2014) and the Kota Kinabalu terminal front (2015) with the airports today, and tell the client
   these are Wikimedia Commons photographs under CC licences, credited on `/credits`, until Malaysia Airports' own
   photography replaces them.
8. **Not re-checked here, carried over:** the dev-server warning the photo log saw ("params accessed outside Suspense"
   on airport pages; this round used only the production build, which logged no console error in 110 page loads);
   congested Wi-Fi LCP (round seven S5 item 5); the critique's ranked improvements the polish pass did in part or not
   at all (its table: item 3's grading, 8, 9's "Beyond the airport" strip, 10, 12 to 16, 18 to 21); and round seven's
   S5 items 6 and 7.

## SA6. How to reproduce

```bash
npx tsc --noEmit && npx eslint . && npx vitest run && npm audit --omit=dev
rm -rf .next && NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100 &   # stop it by its process group afterwards
npx playwright test --trace off --output=<folder outside the repository>
python3 scripts/qa/crawl-static.py http://localhost:3100 out/crawl-static.json && node scripts/qa/search-index.mjs
python3 scripts/qa/canonical.py http://localhost:3100 out/canonical.json /en/kul/flights/<id> /ms/kul/flights/<id> /en/kul/zzz /ms/kul/zzz /en/credits
python3 scripts/qa/rc-scan.py http://localhost:3100 out/rc-scan.json && node scripts/qa/first-load-js.mjs .next out/fljs.json
# warm the image optimizer for these pages first (load each at 412x823 and 1440x900, scrolling through)
B=http://localhost:3100; LIGHTHOUSE_CLI=<separate install>/node_modules/lighthouse/cli/index.js node scripts/qa/lighthouse.mjs \
  docs/qa/lighthouse-redesign1b 3 --diagnostics en=$B/en ms=$B/ms en-kul=$B/en/kul en-pen=$B/en/pen \
  en-kul-flights=$B/en/kul/flights flight-page=$B/en/kul/flights/<id> en-journey=$B/en/journey en-airports=$B/en/airports
```

The pixel contrast check (`photo-contrast.mjs <base> <out.json> <width> light,dark,light-more,dark-more <paths>`), the
image scan, the credits check, the head-hreflang check and the screen captures are in the session scratch folder
(`rd1b-verify/scripts/`), as round seven's media check was; they are not part of `scripts/qa/`.

Files changed in this addendum: `docs/qa/lighthouse-redesign1b/` (eight page summaries and a `_summary-*.json` at the
top of the folder, new) and this section. No product or test file was changed.

# Round seven, addendum two: fixes

Owner: release and verification. Date: 23 November 2026 (checks 13:20 to 14:10 Kuala Lumpur time, a weekday
afternoon). Scope: the fix pass `docs/qa/fixes/redesign1c.md` (the airport hero shade, the hero choice and the colour
grade, the hero load time, the photo-led directory, the offline-indicator test and `docs/design/photography.md`),
checked against the open issues of "Round seven, addendum: photographs" (SA5) on a production build of the current
tree (`.next` deleted, then `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build`, served by
`TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100`). The sections above are unchanged; this addendum
uses **SB** for its sections. Methods and scripts as in SA6 and `scripts/qa/README.md`.

**Result.** Types, lint, **616 unit tests**, `npm audit` (0 and 0) and the build (0 warnings, 366 static pages) pass.
End to end: **668 passed, 0 failed, 30 skipped of 698** (the 30 skips are the same tests as in SA2.2), so **no product
regression and no code or test changed** here; the offline-indicator test passed in the run and **20 of 20** on
repeat. **axe: 0 violations** in every scan of the suite and in 104 further page loads. **Text over photographs:
2,292 text runs measured on the brief's pages, 0 under the minimum and 0 under 4.5:1 even for large text, lowest
5.36:1** (SA2.3: 2,388, lowest 4.93). The fix log's shade measurement reproduces to the digit, and on screen the
panel edge of SA5 item 4 is gone. Links: **0 broken, 0 missing anchors**; canonicals and hreflang 278 of 278; `$RC`
reveals the `h1` on **0 of 278**. **Every file in `public/images` (30 files, 12,004,275 bytes) is on the credits
pages**, each item saying "colour-graded" ("warna dilaraskan"), licences unchanged. Lighthouse (8 pages, 3 valid runs
each): the four photographic heroes are faster than in SA2.5 (`/en` 3.52 → **3.33 s**, `/ms` 3.79 → **3.32**,
`/en/kul` 3.77 → **3.04**, `/en/pen` 3.93 → **3.05**; performance **91 to 93**) but **none reaches 2.5 s**, and the
directory, whose first screen is now photographs, went from 1.37 to **3.74 s** (performance 96 → **85**). **LCP 2.5 s
or less on 3 of 8** (SA2.5: 4 of 8). The fix pass's own target (LCP 2.5 s or less with performance 90 or more on
`/en`, `/en/kul`, `/en/pen`) is **met on performance and missed on LCP**, as its log says.

## SB1. Clean-up before the checks

- Nothing from this checkout was running: no node, Next.js, Playwright, Chromium or Lighthouse process, and
  `/proc/net/tcp` listed no listener on 3100 or 3280 to 3299 (only 2024 and two high ports outside this checkout).
  The fix pass had stopped its servers on 3296 and 3297.
- No `.next-*` folder existed (the fix log removed `.next-rd1c` and `.next-rd1c-dev`). `tsconfig.json` and
  `next-env.d.ts` named only `.next` and matched the SHA-256 the fix log gives (`bd034e40…`, `1862ac4b…`); copies were
  kept in the session scratch folder and compared at the end: identical. No `.data/`, `test-results/` or
  `playwright-report/` was in the folder.
- `.next` held the previous addendum's build (`uG6-03kAe4LxFllBFdyZ0`, from before this fix pass). It was deleted and
  rebuilt once: **`aiZUN86VEcYRRrkB6dAVq`, left in `.next`**.
- At the end the server was stopped by its process group (no listener left on 3100 or 3280 to 3299), and the metric
  file it writes (`.data/metrics.json`, git-ignored) was removed with its folder. Playwright and Lighthouse's extra
  runs wrote to the session scratch folder. No git command was run.

## SB2. Results

### SB2.1 Static checks, unit tests and build

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors (full check, `--incremental false`; `tsconfig.tsbuildinfo` not rewritten) |
| `npx eslint .` | 0 problems (no build folder other than `.next`, so nothing to ignore) |
| `npx vitest run` | 43 files, **616 passed, 0 skipped** (as SA2.1; `images.test.ts` now also requires "colour-graded" in each credit's `modified`) |
| `npm audit --omit=dev` / `npm audit` | 0 vulnerabilities / 0 vulnerabilities |
| `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build` | Succeeds from clean in 40 s, **0 warnings**, **366 static pages** (as SA2.1) |

### SB2.2 End-to-end and accessibility (production build, desktop 1440x900 and phone Pixel 7 390x844, `--trace off`)

| Run | Clock | Tests | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|---|---|
| Full suite, once | Real, 13:22 to 13:38 | 698 | **668** | **0** | 30 | 15.5 min, 2 workers, image cache cold |
| The offline-indicator test, `--repeat-each=10` | Real | 20 | **20** | 0 | 0 | Both projects, after Lighthouse |

- 698 tests: SA2.2's 696 and the fix pass's new `smoke.spec.ts` test on both projects ("the directory opens with
  photographs above the filters, and the search still narrows them": passed on desktop and phone). The 30 skips are
  **the same 30 tests** as in SA2.2 (compared by title and project).
- `platform.spec.ts` "the indicator appears when the connection drops, and agrees with the status card" (SA5 item 5)
  passed in the run on both projects and 20 of 20 on repeat. Compared with the copy of the spec from before the fix
  pass (session scratch folder): the four assertions are the same, the toast's text is read from visible
  `[role="status"]` and `<output>` elements as `getByRole('status')` did, and the only change is that the card's
  saving state and the statuses come from one snapshot. **Not loosened.**
- **axe: 0 violations** in run 1: the shared helper (`e2e/support/axe.ts`, tags wcag2a, wcag2aa, wcag21a, wcag21aa,
  wcag22aa) in 14 specs plus 7 local `AxeBuilder` scans, on both projects. The contrast check below ran axe with the
  same tags on each of its **104 page loads** (96 for the brief's pages, 8 for Langkawi): **0 violations**, 0 console
  errors.

### SB2.3 Text over photographs, and the hero shade (pixel checks; session scratch folder)

**Text.** `photo-contrast.mjs`, unchanged from SA2.3 (same method, the 1st percentile of the per-pixel ratios; pass
4.5:1, or 3:1 for large text), on `/en`, `/ms`, `/en/kul`, `/ms/kul`, `/en/pen`, `/ms/pen`, `/en/szb`, `/ms/szb`
(Subang, the fallback photograph `wing-window`), `/en/airports`, `/ms/airports`, `/en/credits`, `/ms/credits`; light,
dark, high-contrast light and high-contrast dark; 390 x 844 (phone profile) and 1440 x 900, device scale 1: 96 loads,
every one with one `h1`.

| Pages (en and ms) | Runs (8 cases) | Under | Lowest at 390: light / dark / HC light / HC dark | Lowest at 1440: light / dark / HC light / HC dark |
|---|---|---|---|---|
| Home (now Mount Kinabalu) | 1,076 | **0** | 6.74 / 6.74 / 6.74 / 6.74 | **5.36** / 5.37 / 9.05 / 9.17 |
| KLIA overview (now the 2026 aerial) | 432 | **0** | 7.27 / 7.27 / 9.09 / 9.09 | 6.15 / 6.97 / 7.99 / 7.99 |
| Penang overview | 280 | **0** | 7.85 / 7.85 / 9.67 / 9.67 | 6.15 / 6.83 / 10.44 / 10.44 |
| Subang overview (fallback photograph) | 248 | **0** | 9.49 / 9.49 / 15.13 / 15.13 | 6.15 / 6.97 / 12.79 / 12.79 |
| Airports directory (now photo-led) | 256 | **0** | 9.28 / 9.28 / 11.14 / 11.14 | 9.28 / 9.28 / 9.71 / 9.71 |
| Photo credits | 0 (30 thumbnails, no text over them) | 0 | | |

- **2,292 runs, 0 under the minimum; 0 under 4.5:1 counting large text too.** Lowest overall **5.36:1**, the home's
  gold line "rancang perjalanan anda." (Malay, 61 px, 1440, light; English "beautifully connected." 5.48), the same
  run and value the fix log reports as its lowest. SA2.3's lowest, the journey-mode caption "Balai ketibaan" at 4.93,
  is no longer lowest. The lowest normal-size run is the search box's placeholder on its own panel, 6.15.
- Named texts: home `h1` 5.36 to 18.11:1; the airport `h1` on KLIA, Penang and Subang **7.32 or more**; "Find a flight
  at …" 8.48 or more; the airport codes 9.28 or more; "All airports" 6.83 or more; the clock's "MYT (UTC+8)" 7.12 or
  more; the header wordmark over the phone hero 6.74. 136 large-text runs, lowest 5.36.
- **Langkawi** (not in the brief's list; checked because of the sign seen in SB2.7): `/en/lgk` and `/ms/lgk` at 1440
  in the four themes, 224 runs, **0 under, lowest 6.15**; the `h1` 9.17:1 or more, "All airports" 8.30 or more.

**The shade (SA5 item 4).** The fix log's `edge.mjs` (session scratch folder: every word and control hidden, the band
captured with and without the scrims, the darkening per column as their ratio, the steepest change over 60 px), run on
this build: KLIA 0.08 / 0.09 / 0.06 at 1280 / 1440 / 1920 px, Penang 0.08 / 0.08 / 0.07, Kota Kinabalu 0.11 / 0.10 /
0.08, Subang 0.09 / 0.10 / 0.07, Kuching 0.14 / 0.14 / 0.10: **the fix log's table to the digit** (SA's panel edge:
0.21). At the right edge KLIA keeps 132 of 153 (86 %) at 1440. On screen (SB2.7) the fall reads as light falling off
on KLIA, Penang, Subang and Langkawi, with no edge.

### SB2.4 Links, search index, canonicals, `$RC`, images and credits (`scripts/qa/`; a fresh client address per request)

| Check | Result |
|---|---|
| Static HTML (`crawl-static.py`) | **278 sitemap URLs**, 440 pages, **1,178 unique links, 0 broken, 0 missing anchors, 0 redirected, 0 pages not 200** (as SA2.4) |
| Search index (`search-index.mjs`) | **470 documents**, 318 pages, 172 anchors, **0 broken, 0 missing** |
| Canonical and hreflang (`canonical.py`, plus the flight page `ak6336-20261123-d` in both languages, `/en/kul/zzz`, `/ms/kul/zzz`, `/en/credits`) | **278 of 278** self-canonical with `en` and `ms` alternates; one canonical in the head, in the document and in the `Link` header on 278 of 278; the extra paths the same (the 404s answer 404). Hreflang `en` and `ms` in the head on **278 of 278** (`hreflang-head.py`) |
| `$RC` (`rc-scan.py`) | **`h1` in a hidden segment: 0 of 278**; no page without an `h1` in its HTML. Reveals **1,320** (SA2.4: 1,270): **+4 on `/en` and `/ms`** (the four code-split home sections: board preview, journey teaser, concierge questions, shop and dine strip) and **+1 on 42 overviews** (the code-split flight tools); every other page unchanged. See SB6 item 4 |
| Images in the server HTML (`img-scan.py`) | 84 of 278 pages carry an `<img>`, 150 `<img>` elements, an image preload on 80 pages (as SA2.4). **555 distinct image URLs, every one 200 and `image/avif`** (SA: 556), covering all 30 files; quality 65 for heroes (56 URLs), 60 for directory cards (49), 75 for the credits thumbnails (450) |
| Credits cover the files (`credits-check.mts`) | `public/images`: **30 files, 12,004,275 bytes** (limit 14 MB; the fix log's figure), 30 library entries, no file without an entry and no entry without a file. `/en/credits` and `/ms/credits` answer 200 with **30 thumbnails each**, each item with its author, licence name, licence link, Commons source and description in the page's language. **Licences: CC BY-SA 4.0 x 17, CC BY-SA 3.0 x 8, CC BY-SA 2.0 x 1, CC BY 4.0 x 2, CC0 1.0 x 2** (as SA2.4). Every item's changes say "colour-graded" (26 "Resized, colour-graded and compressed", 4 "Cropped, …"; Malay "warna dilaraskan" on 30 of 30), and the note on changes describes the grade in both languages |

### SB2.5 Lighthouse mobile (`scripts/qa/lighthouse.mjs --diagnostics`, Lighthouse 13.6, Moto G Power, simulated slow 4G, 4x CPU; 3 runs, median)

Final build, 13:49 to 13:56 Kuala Lumpur time, nothing else running; the image optimizer warmed first for these pages
at three sizes (`warm.mjs`, as SA2.5). Results in `docs/qa/lighthouse-redesign1c/`: the eight `*.json` summaries at
the top of the folder. To keep the fix pass's own numbers, **its "after" set (five summaries and two
`_summary-*.json`) was moved from the top of the folder into `after/`**; its `before/` is untouched. My journey's
first set had one run fail with Lighthouse's `NO_NAVSTART` (two valid runs); it was run again with three valid runs,
which is the summary given, and both `_summary-*.json` files are in the folder. 1b = SA2.5
(`docs/qa/lighthouse-redesign1b/`); "fix" = the fix log's build 3 (`after/`). The flight page is AK 6336 on 23
November, as in SA2.5. KB = 1,024 bytes.

| Page | Performance 1b → fix → now (runs) | LCP 1b → fix → now (runs); LCP element now | TBT now (runs); 1b | CLS (runs) | Image KB (requests) | KB / requests: 1b → now |
|---|---|---|---|---|---|---|
| `/en` | 90 → 90 → **92** (92/92/89) | 3.52 → 3.03 → **3.33 s** (3.08/3.33/3.63); the hero photograph (`mount-kinabalu`) | 104 (169/78/104); 127 | 0 | 15.4 (1) | 674 / 52 → 599 / 55 |
| `/ms` | 87 → 91 → **91** (90/94/91) | 3.79 → 3.34 → **3.32 s** (3.33/3.02/3.32); the hero photograph | 95 (142/80/95); 81 | 0 | 15.4 (1) | 676 / 52 → 601 / 55 |
| `/en/kul` | 88 → 89 → **93** (93/87/93) | 3.77 → 3.48 → **3.04 s** (3.04/3.49/3.03); the hero photograph (`klia-t1-aerial`) | 111 (111/208/101); 139 | 0 (0.004/0/0) | 20.2 (1) | 677 / 49 → 628 / 51 |
| `/en/pen` | 87 → 90 → **92** (92/88/93) | 3.93 → 3.35 → **3.05 s** (3.33/3.04/3.05); the hero photograph (`pen-terminal`) | 104 (89/295/104); 102 | 0 (0/0.004/0) | 20.3 (1) | 675 / 46 → 616 / 48 |
| `/en/kul/flights` (board) | 97 → not measured → **98** (98/98/96) | 1.22 → **1.22 s**; the first paint (text) | 157 (157/148/235); 203 | 0.004 | 0 | 616 / 41 → 547 / 42 |
| Flight page | 95 → not measured → **96** (94/96/96) | 1.51 → **1.52 s**; the `h1` "AK 6336 to Penang" | 227 (288/227/219); 241 | 0.003 | 0 | 731 / 50 → 661 / 51 |
| `/en/journey` | 100 → not measured → **100** (100/100/100) | 1.21 → **1.22 s**; the empty state's paragraph | 59 (59/60/58); 63 | 0 | 3.6 (1) | 573 / 39 → 491 / 39 |
| `/en/airports` | 96 → 86 → **85** (86/85/85) | 1.37 → 3.73 → **3.74 s** (3.73/3.74/3.76); a card photograph (observed LCP 268 ms after an FCP of 200 ms) | 201 (201/219/200); 205 | 0 | 65.9 (5 cards) | 651 / 45 → 556 / 45 |

- Against the brief: **LCP 2.5 s or less on 3 of 8** (the board, the flight page, My journey; SA2.5: 4 of 8, the
  directory has moved out); performance 95 or more on **3 of 8** (the same three; the directory dropped from 96 to
  85); TBT 200 ms or less on **6 of 8** (not the flight page 227, the directory 201); CLS 0.1 or less on 8 of 8
  (largest 0.004: the board's three runs, and single runs on KLIA, Penang and the flight page). Accessibility 100 and
  best practices 96 in every run; SEO 66 to 69 (the prototype is `noindex`).
- **The fix pass's claims.** Fonts before the first paint: 3 fonts, **55 KB** (56,361 bytes; SA2.5: about 127 KB), so
  every page measured carries 49 to 95 KB less than in SA2.5. Performance on `/en`, `/en/kul`, `/en/pen` is 92, 93,
  92: **90 or more, met**. LCP **missed** on all three (3.33, 3.04, 3.05 s). The medians differ from the fix log's
  (`/en` 3.03 there, 3.33 here; `/en/kul` 3.48 there, 3.04 here) with run spreads of 0.3 to 0.6 s in both sessions;
  both agree that every photographic hero is between 3.0 and 3.5 s, 0.2 to 0.9 s faster than SA2.5. Lantern's byte
  accounting (the fix log's 421.8 → 368.5 KB) was not re-derived here. Requests rose by 3 on the home (52 → 55) and by
  2 on the two overviews measured.
- **Applied throttling** (`--profile=slow4g-applied,150,1638,750,4`, 3 runs, session scratch folder, not in `docs/`):
  the new heroes paint at **1.88 s** (`/en`), 1.89 (`/ms`), 1.94 (`/en/kul`) and 1.94 (`/en/pen`), and the directory
  at 2.03 s, all under 2.5 s (SA2.5, the old heroes: 2.11 to 2.15 s). The gap to the simulated figures is the same
  accounting as before: an image LCP is charged for every request finished before the frame, a text LCP only for the
  HTML and CSS (FCP is 1.36 to 1.37 s on all four hero pages, where the photograph and the words paint together).

### SB2.6 First-load JavaScript and CSS (`scripts/qa/first-load-js.mjs`, gzip KB; 40 page routes; framework 128.7)

- SA2.6 → now: home 209.6 → **201.7**, overview 209.7 → **200.5**, board 208.1 → 207.2, flight page 208.9 → 208.1, My
  journey 229.2 → 228.9, directory 184.0 → **183.4**, credits 170.7 → 169.9. The fix log's home, overview and
  directory figures are confirmed.
- At 170 or less (content and guidance target): **17 of 40** (SA2.6: 15: the credits page, 170.7 → 169.9, and the
  guide pages, 170.3 → 169.5, crossed the line, as the shared chunks are 0.8 KB smaller on every route); over 250: 0;
  the home's budget of 250 holds. CSS in the first load 31.3 → **31.8 KB** gzip.

### SB2.7 Screens looked at

10 screens from the final build at the real clock (14:05), Playwright Chromium, device scale 1, first screen: the home
1440 light (en) and 390 dark (ms); KLIA 1440 light (en) and 390 light (ms); Penang 1440 dark (ms) and 390 light (en);
the directory 1440 light (en) and 390 dark (ms); and two the fix log names, Subang 1440 dark (en) and Langkawi 1440
light (en). Each has one `h1`, no sideways scroll, every photograph in view loaded (none broken) and no console error.
Seen:

- **Home**: Mount Kinabalu in warm evening light behind the headline at 1440, the jagged ridge either side of
  "Departing now"; on the phone the summit fills the band under the header. A clear step up from the overcast roof.
- **KLIA**: the aerial's terminal roof and the pier with aircraft in the open right half; the shade falls off with no
  edge; on the phone the terminal fills the band. **Penang** (Malay, dark): the long `h1` runs onto the brighter
  towers but stays crisp; no edge. **Subang**: the sky brightens evenly to the right; the panel SA2.7 saw (brightness
  60 → 140 over 110 px) is gone.
- **Directory**: at 1440 the page opens on a five-card mosaic with KLIA large, above the search and filters; on the
  phone a row of tall cards with the next one peeking. Also seen: the scrims leave little of the four smaller
  photographs at 1440 (Langkawi's beach and Kuching's terminal read as near-dark tiles), and on the phone the KLIA
  card in Malay is mostly words and links over a dark photograph (SB6 item 2).
- **Langkawi**: the burned-in "Perlepasan / Departure" sign sits directly behind "Langkawi International Airport" at
  1440 px too, not only at 1920 as the fix log saw; legible (9.17:1 or more, SB2.3) but busy (SB6 item 3).

## SB3. Regressions found and fixed

None. Every check passed, so no product or test file was changed in this addendum.

Wrong-way numbers, not fixed (SB6): the directory's LCP 1.37 → 3.74 s and performance 96 → 85 (the photo-led first
view the brief asked for); `$RC` reveals 1,270 → 1,320 (the code-split sections); requests +3 on the home and +2 on
the overviews; CSS in the first load +0.5 KB gzip; TBT on the flight page 227 and the directory 201, within the
container's spread of SA2.5's 241 and 205.

## SB4. Acceptance of the fix pass (`docs/qa/fixes/redesign1c.md`) and of SA5

| Item | Claim | Verified here | Verdict |
|---|---|---|---|
| 1, SA5 item 4 | One full-width shade from 1024 px; steepest change 0.06 to 0.11 (Kuching 0.10 to 0.14); 0 of 3,559 runs under 4.5:1, lowest 5.36; axe 0 | Edge table reproduced to the digit; 0 of 2,292 runs under 4.5:1, lowest 5.36 (the same run); axe 0 in 104 loads; no edge seen on four airports | **Accepted; SA5 item 4 closed** |
| 2 | Home hero `mount-kinabalu`, KLIA `klia-t1-aerial` (2,560 px files); 30 files graded, 12,004,275 bytes; every credit says "colour-graded", licences unchanged | LCP elements and credits name the new heroes; 30 files and the byte count match; 30 of 30 items say so in both languages; licence counts as SA2.4 | **Accepted** (SA5 item 7: the home and KLIA no longer upscale) |
| 3, SA5 item 1 | LCP 2.5 s with performance 90 not met; fonts 130 → 55 KB; first-load JS home 201.7, overview 200.5 | Fonts 55 KB; JS figures exact; performance 92 / 93 / 92; LCP 3.33 / 3.04 / 3.05 s | **Accepted as reported: target missed; SA5 item 1 reduced, not closed** |
| 4 | Directory opens with five photographs above the filters; search acts on them; LCP 3.73 s, performance 86 | Seen at 1440 and 390; the new test passes on both projects; 3.74 s, 85 | **Accepted** (wrong-way number recorded) |
| 5, SA5 item 5 | Offline test reads one snapshot, all assertions kept; 20 of 20 | Passed in the full run on both projects; 20 of 20; assertions compared with the earlier spec | **Accepted; SA5 item 5 closed** |
| 6, SA5 item 6 | `photography.md` matches the code | Home and airport hero lists, `PLACE_PREFERENCE`, `DIRECTORY_IMAGES`, `EXPLORE_IMAGES` compared with `src/content/images.ts`: they match | **Accepted; SA5 item 6 closed** |
| Tests | tsc 0, eslint 0, vitest 616 / 616; nine specs 336 passed, 0 failed, 14 skipped | Same static results; the whole suite 668 / 0 / 30 of 698 | **Accepted** |
| Clean-up | No server, no `.next-*`, config files restored, `.data/` removed, `.next` untouched | As found in SB1 | **Accepted** |

## SB5. Tests changed in this addendum, and why

- **No test was changed, skipped or deleted**, and no test was added.
- Read and checked: the fix pass's change to `platform.spec.ts` (not loosened, SB2.2), its new `smoke.spec.ts`
  directory test (passes on both projects), and the stricter `images.test.ts` (passes).

## SB6. Open issues, ranked

"Team" = fixable by the delivery team. "Owner" = needs the owner's decision. "Photo library" = the library's owner.

1. **LCP on photographic first screens: `/en` 3.33 s, `/ms` 3.32, `/en/kul` 3.04, `/en/pen` 3.05 and now
   `/en/airports` 3.74, against 2.5 s** (Lighthouse mobile, simulated; performance 91 to 93 on the heroes, 85 on the
   directory). Owner, or team at framework level. With applied slow-4G throttling they paint at 1.88 to 2.03 s. The
   fix pass took what a polish pass can (fonts 127 → 55 KB, four below-the-fold chunks deferred); what is left is the
   first-load script, CSS and HTML that Lantern charges an image LCP, or a first screen whose largest paint is text,
   which the brief rules out. SA5 item 1 reduced (0.2 to 0.9 s), not closed; the directory is a new instance.
2. **The directory's photo-led first view.** Team (design) and owner. Performance 96 → 85 and LCP 1.37 → 3.74 s
   (item 1). Seen in SB2.7: at 1440 the four smaller cards' scrims leave their photographs nearly dark, and on a phone
   the KLIA card in Malay is mostly words over a dark photograph; a lighter or shorter scrim on the tiles, or fewer
   words on the phone card, would show more of the pictures. Re-run the pixel check after any change (its lowest
   there is 9.28, so there is room).
3. **Langkawi's hero carries a burned-in sign behind the words** at 1440 px as well as 1920 (fix log open item 2).
   Owner or photo library: lead with `langkawi-beach` (already its directory card) or replace the file with Malaysia
   Airports' own photograph; the text passes (9.17:1 or more), so this is about a busy background, not contrast.
4. **The code-split sections are hidden until React's inline script reveals them.** Team. The home's board preview,
   journey teaser, concierge questions and shop and dine strip, and the overview's flight tools, arrive in `hidden`
   segments that `$RC` moves into place while the page parses (reveals 1,270 → 1,320; no `h1` among them, 0 of 278).
   With JavaScript on this is invisible to the visitor; with it off, the home's `main` shows 3,343 of the 4,638
   characters it shows with JavaScript (7 hidden segments, 4 of them new), and crawlers that do not run scripts read
   that text as hidden. Low; if it matters, render these sections' HTML outside the Suspense boundaries.
5. **First AVIF encode is slow** (SA5 item 2). Platform. This round warmed the optimizer before Lighthouse; in
   production each size of each photograph waits for its first visitor unless images are cached at the edge or
   warmed after each deployment. The re-exported files make every cached size new.
6. **Remaining budgets.** Team. TBT just over 200 ms on the flight page (227) and the directory (201), within the
   run-to-run spread; first-load JavaScript at 170 KB or less on 17 of 40 routes; My journey 228.9 KB; render-blocking
   CSS 31.8 KB gzip (round five 20.7). SA5 item 3 stands, slightly better.
7. **Carried over, not changed here:** Kuching's hero `kch-terminal` is still a 1,920 px file (SA5 item 7; the home
   and KLIA are now 2,560 px); the owner's checks before a public launch (the Langkawi 2014 and Kota Kinabalu 2015
   photographs against the airports today; the client told these are Commons photographs credited on `/credits`);
   `aircraft-terminal-1` unused; the KLIA terminal chips and header pill moving a few pixels when the clock fills in
   (single Lighthouse runs at 0.004); the dev-server warning, congested Wi-Fi LCP and the critique items listed in
   SA5 item 8.

Closed by the fix pass and confirmed here: SA5 items 4 (the shade's panel edge), 5 (the intermittent test) and 6
(`photography.md`).

## SB7. How to reproduce

```bash
npx tsc --noEmit --incremental false && npx eslint . && npx vitest run && npm audit --omit=dev
rm -rf .next && NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100 &   # stop it by its process group afterwards
npx playwright test --trace off --output=<folder outside the repository>
python3 scripts/qa/crawl-static.py http://localhost:3100 out/crawl-static.json && node scripts/qa/search-index.mjs
python3 scripts/qa/canonical.py http://localhost:3100 out/canonical.json /en/kul/flights/<id> /ms/kul/flights/<id> /en/kul/zzz /ms/kul/zzz /en/credits
python3 scripts/qa/rc-scan.py http://localhost:3100 out/rc-scan.json && node scripts/qa/first-load-js.mjs .next out/fljs.json
node warm.mjs http://localhost:3100 /en /ms /en/kul /en/pen /en/kul/flights /en/kul/flights/<id> /en/journey /en/airports
B=http://localhost:3100; LIGHTHOUSE_CLI=<separate install>/node_modules/lighthouse/cli/index.js node scripts/qa/lighthouse.mjs \
  docs/qa/lighthouse-redesign1c 3 --diagnostics en=$B/en ms=$B/ms en-kul=$B/en/kul en-pen=$B/en/pen \
  en-kul-flights=$B/en/kul/flights flight-page=$B/en/kul/flights/<id> en-journey=$B/en/journey en-airports=$B/en/airports
node photo-contrast.mjs $B out.json <390|1440> light,dark,light-more,dark-more /en /ms /en/kul /ms/kul /en/pen /ms/pen /en/szb /ms/szb /en/airports /ms/airports /en/credits /ms/credits
node edge.mjs $B <1280|1440|1920> /en/kul /en/pen /en/bki /en/szb /en/kch
```

The pixel contrast check, the shade measurement (`edge.mjs`, from the fix pass), the image scan, the credits check,
the head-hreflang check, the JavaScript-off check (`nojs.mjs`), the optimizer warm-up and the screen captures are in
the session scratch folder (`rd1c-verify/scripts/`); they are not part of `scripts/qa/`.

Files changed in this addendum: `docs/qa/lighthouse-redesign1c/` (eight page summaries and two `_summary-*.json` at
the top of the folder, new; the fix pass's set moved, unchanged, into `after/`) and this section. No product or test
file was changed.

# Round eight: visual redesign, stage two

Owner: release and verification. Date: 23 November 2026 (checks 17:11 to 18:40 Kuala Lumpur time, a weekday
evening). Scope: stage two of the visual redesign, as built (`docs/qa/fixes/redesign2-services.md`,
`docs/qa/fixes/redesign2-content.md`), critiqued (`docs/design/critique-redesign2.md`, 6.9 / 10) and polished
(`docs/qa/fixes/redesign2-polish.md`): the seven airport service pages and the outlet page, the guides, help,
concierge, search, notices, accessibility, about, privacy, terms, offline and corporate pages. Checked on production
builds of the current tree (`.next` deleted, then `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build`, served
by `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100`). Methods and scripts as in SB7 and
`scripts/qa/README.md`; the sections above are unchanged, and this round uses **V** for its sections.

**Result.** Types, lint, **616 unit tests**, `npm audit` (0 and 0) and the build (0 warnings, 366 static pages) pass.
End to end, the whole suite gave **675 passed, 1 failed, 30 skipped of 706** (the 30 skips are the same tests as in
SB2.2). The failure is **not a stage-two regression**: the board's "every board row has a demo label in view" on a
phone, an intermittent timing race in the round-six floating Demo label that stage two did not touch (1 in 20 and 1 in
30 with 4 workers, 0 in 30 with 2; V3). A trial fix did not help and was reverted, so **no product or test
file is changed by this round**. The polish's late change to the map (the "route continues" strip moved under the
drawing after its last build, checked only on a development server) is now **confirmed on production** (map with a
route: CLS 0.0074 at 1440, was 0.244 on the polish's build 3). **axe: 0 violations** in every scan of the suite, in
**312 page loads** of 39 page types (English and Malay, light and dark, 390 and 1440 px) and in the 384 loads of the
pixel check. **Text over photographs: 4,468 text runs on 48 pages, 0 under 4.5:1** (large text held to 4.5:1 too),
lowest 4.85:1 (the guides hub's "Start here" pill in high-contrast light, the content log's figure); all 32 pages
measured start their `h1` at x 148 at 1440 px. Links: **0 broken, 0 missing anchors**; canonicals and hreflang 278 of
278; `$RC` reveals the `h1` on **0 of 278** (reveals 1,320, the same on every page as SB2.4). Credits cover all 30
files.
**Lighthouse (10 pages, 3 runs): LCP 2.5 s or less on 5 of 10.** The new photographs cost first paint: transport
1.07 → **3.25 s** and parking 1.11 → **3.05 s** (round five; their largest paint is now the polish's place band,
performance 95 and 96 → 91), the guides hub 0.91 → **3.18 s** (performance 98 → 93); the home (3.62 s) and KLIA
(3.33 s) are within the run spread of SB2.5. Map, concierge, help, board and flight page paint text at 1.22 to 1.51 s.
First-load JavaScript at 170 KB gzip or less fell from **17 to 4 of 40 routes** (the content pages' header now ships
`next/image`'s client code even without a photograph). These are recorded as open issues (V6), not fixed here.

## V1. Clean-up before the checks

- Nothing from this checkout was running: no node, Next.js, Playwright, Chromium or Lighthouse process, and
  `/proc/net/tcp` listed no listener on 3100 or 3340 to 3360 (only 2024 and two high ports outside this checkout). The
  stage-two engineers had stopped their servers (3341, 3342, 3344, 3351, 3352, 3353, 3354).
- No `.next-*` folder existed (the stage-two logs and the critique say they deleted theirs). `tsconfig.json` and
  `next-env.d.ts` named only `.next` and matched the SHA-256 of SB1 (`bd034e40…`, `1862ac4b…`); copies were kept in
  the session scratch folder and compared at the end: identical.
- `.next` still held addendum two's build (`aiZUN86VEcYRRrkB6dAVq`, from before stage two). It was deleted and rebuilt
  three times (V3): **`8ehcndFClgaEcb51XVknw`** (the full suite), `qtrhq_6_dmszfgYr3c7Om` (the trial, discarded) and
  **`SZ6ewsjzdVLVrbOp5ih2f`, left in `.next`**. Builds 1 and 3 are the same source; their 66 client chunks (scripts
  and CSS) have identical content-hashed names.
- Two git-ignored leftovers were in the folder: `.data/metrics.json` (written by an earlier server) and
  `test-results/.last-run.json` (an earlier Playwright run, 07:15 UTC). Both were removed at the end, with the
  `.data/` my own server wrote. Playwright and Lighthouse's extra runs wrote to the session scratch folder.
- The tree was not clean when the round began: the polish's last three files (`redesign2-polish.md`,
  `map/map-canvas.tsx`, `shell/route-focus.tsx`) were uncommitted. They were measured as found. No git command that
  changes anything was run in this round (only `status`, `diff`, `log`, `show`). An automatic commit
  (`4b27438`, 17:41 Kuala Lumpur time) recorded those three files **and this round's trial edit of
  `flights/flight-board.tsx`**, which was reverted afterwards (V3): the working tree's `flight-board.tsx` is identical
  to the version before this round (`687fbd2`), so `git status` shows it modified until the next commit.
- At the end the server was stopped by its process group (no listener left on 3100 or 3340 to 3360).

## V2. Results

### V2.1 Static checks, unit tests and build

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors (full check, `--incremental false`; `tsconfig.tsbuildinfo` not rewritten) |
| `npx eslint .` | 0 problems (no build folder other than `.next`) |
| `npx vitest run` | 43 files, **616 passed, 0 skipped** (as SB2.1) |
| `npm audit --omit=dev` / `npm audit` | 0 vulnerabilities / 0 vulnerabilities |
| `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build` | Succeeds from clean in 43 to 44 s, **0 warnings**, **366 static pages** (as SB2.1), three times |

### V2.2 End-to-end and accessibility (production build, desktop 1440x900 and phone Pixel 7 390x844, `--trace off`)

| Run | Build | Tests | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|---|---|
| Full suite, once | 1 | 706 | **675** | **1** | 30 | 17:13 to 17:29, 16.0 min, 2 workers. The failure: phone, `flights.spec` "every board row has a demo label in view (`/ms/kul/flights?dir=d`)" (V3) |
| That test, `--repeat-each=5`, both projects, all three boards | 1 | 30 | 30 | 0 | 0 | 2 workers |
| That test, phone, Malay KLIA board, `--repeat-each=20` | 1 | 20 | 19 | 1 | 0 | 4 workers; the same row failed |
| That test, phone, all three boards, `--repeat-each=10` | 3 | 30 | 29 | 1 | 0 | 4 workers; the failure on `/en/pen/flights?dir=d` |
| `verify-round6` "the overview's link to its contacts moves focus there", `--repeat-each=10` | 3 | 40 | **40** | 0 | 0 | The test the services log saw fail 4 of 6 (fixed by the polish in `shell/route-focus.tsx`) |

- 706 tests: SB2.2's 698, the polish's new `map.spec.ts` test ("with a route set, the drawing starts on the first
  screen") on both projects, and the new `services-redesign2.spec.ts` (3 tests) on both. Every new test passed. The
  30 skips are **the same 30 tests** as in SB2.2 (compared by title and project).
- The full suite ran on build 1. Build 3, which is in `.next`, is the same source with the same client chunks; the
  two tests above were repeated on it, and every other check in this section ran on build 3.
- **axe in the suite: 0 violations**: the shared helper (`e2e/support/axe.ts`, tags wcag2a, wcag2aa, wcag21a,
  wcag21aa, wcag22aa) in 15 specs plus 7 local `AxeBuilder` scans, on both projects.
- **axe on every page type** (`axe-sweep.mjs`, session scratch folder; the same tags; theme set through the site's
  own preference): home, KLIA overview, board, flight page, My journey, the map with a route and Kota Kinabalu's map
  ("no map yet"), transport (KLIA and Penang), parking, facilities, shops and food, an outlet page, lounges, transit
  (KLIA and Penang), guides hub, a guide with a photograph (departing) and one without (security), help and a help
  topic, concierge, search results, notices, accessibility, about this prototype, privacy, terms, offline, the
  corporate hub, about, careers, news and a news item, the airports directory and its "not published" page, credits,
  the style guide and a 404: **39 page types x English and Malay x light and dark x 390 and 1440 px = 312 loads,
  0 violations**, 0 px sideways scroll, exactly one `h1` on every page. 304 answered 200 and the 8 deliberate 404s
  answered 404; the only console errors were on those 404 loads (the document's own 404; three of the four 1440 px
  loads logged a second 404 that a later probe logging every response did not reproduce).

### V2.3 Text over photographs (pixel check; `photo-contrast-v2.mjs`, session scratch folder)

The method of SB2.3 (every visible text run whose line boxes overlap a photograph, a placeholder wash or a photo's
blur wash; text made transparent; the 1st percentile of the per-pixel ratios; pass 4.5:1, or 3:1 for large text) with
one correction. **Method fix:** the first run of the unchanged script failed four phone-bar labels ("Home", "Flights",
"Journey", "Menu", 1.0 to 4.0:1) on `/en/guides` and `/ms/guides` at 390 px: the script hides the fixed bottom bar for
every slice, so the bar's own labels were measured against the photograph under the bar, not against the bar.
Version 2 measures labels inside a fixed or sticky element in the lower half of the screen at scroll 0 with that
element showing (its frosted fill is their background); every other run is measured as before. With it the four labels
measure **7.66:1 or more** (40 bar runs over photographs, all on the guides hub, where a card photograph sits under
the bar on the first phone screen). The four process runs were restarted with v2; all numbers below are v2.

Pages (each in English and Malay unless stated): home, KLIA, Penang and Subang overviews, the airports directory,
credits, the guides hub, the first-time, departing and arriving guides, the corporate hub, about, network and business,
KLIA's transport, parking, facilities, shops and food, lounges and transit, Penang's transport (English), lounges
(Malay) and transit, Kota Kinabalu's parking (English) and facilities (Malay), and My journey (its 160 px empty-state
picture has no text over it): **48 pages x light, dark, high-contrast light and high-contrast dark x 390 (phone
profile) and 1440 px = 384 loads**, device scale 1, each with one `h1`. (A first list also held
`/ms/szb/facilities`, which does not exist and answered 404; it was replaced by `/ms/bki/facilities`.)

| Pages (en and ms) | Runs | Under | Lowest at 390: light / dark / HC light / HC dark | Lowest at 1440: light / dark / HC light / HC dark |
|---|---|---|---|---|
| Home | 1,076 | **0** | 6.74 / 6.74 / 6.74 / 6.74 | **5.36** / 5.37 / 9.05 / 6.52 |
| KLIA, Penang, Subang overviews | 960 | **0** | 7.27 / 7.27 / 9.09 / 9.09 | 6.15 / 6.83 / 7.99 / 7.99 |
| Airports directory | 256 | **0** | 9.28 / 9.28 / 11.14 / 11.14 | 9.28 / 9.28 / 9.71 / 9.71 |
| Guides hub (new) | 336 | **0** | 7.07 / 7.66 / **4.85** / 7.79 | 7.07 / 7.61 / **4.85** / 7.86 |
| Three guides with a photograph (new) | 576 | **0** | 6.78 / 6.78 / 7.92 / 7.92 | 6.47 / 6.47 / 8.97 / 8.97 |
| Corporate hub, about, network, business (new) | 360 | **0** | 7.08 / 7.08 / 8.27 / 8.27 | 6.12 / 6.12 / 8.48 / 8.48 |
| Service pages with the place band: KLIA (six), Penang (three), Kota Kinabalu (two) (new) | 904 | **0** | 8.53 / 8.53 / 8.53 / 8.53 | 8.04 / 8.04 / 8.04 / 8.04 |
| Photo credits, My journey | 0 (no text over a picture) | 0 | | |

- **4,468 runs, 0 under the minimum; 0 under 4.5:1 counting large text too.** Lowest overall **4.85:1**, the guides
  hub's gold "Start here" / "Mula di sini" pill (13 px) in high-contrast light, the run and value the content log
  reports as its lowest. Lowest in the light and dark themes: **5.36:1**, the home's gold line, unchanged from SB2.3 to
  the digit, as are the overview, directory and Subang figures. One home figure differs: in high-contrast dark at 1440
  the lowest is now a "Final call" / "Panggilan terakhir" status chip in the departing-now preview (6.52:1), a status
  that depends on the clock (SB2.3 ran in the early afternoon, when no flight showed it); the headline is 9.17:1 as
  before.
- The service pages' only text over a photograph is the place band's credit pill ("Photo: Yu Chu Chin, CC BY-SA 4.0",
  "Foto: HundenvonPenang, …", "Photo: CEphoto, Uwe Aranas, …"), 8.04:1 or more, plus the airport bar over its
  photograph wash and, from 1024 px, the key-answer panel where it rises over the band (measured over its own solid
  fill): 8.04:1 or more. The KLIA Ekspres photograph and the lounges panel's photograph carry no text.
- **axe: 0 violations and 0 console errors on all 384 loads.**

### V2.4 Links, search index, canonicals, `$RC`, images and credits (`scripts/qa/`; a fresh client address per request)

| Check | Result |
|---|---|
| Static HTML (`crawl-static.py`) | **278 sitemap URLs**, 468 pages (SB: 440), **1,280 unique links (SB: 1,178), 0 broken, 0 missing anchors, 0 redirected, 0 pages not 200** |
| Search index (`search-index.mjs`) | **470 documents**, 318 pages, 172 anchors, **0 broken, 0 missing** (as SB2.4) |
| Canonical and hreflang (`canonical.py`, plus the flight page `ak6336-20261123-d` in both languages, `/en/kul/zzz`, `/ms/kul/zzz`, `/en/credits`) | **278 of 278** self-canonical with `en` and `ms` alternates; exactly one canonical in the head, in the document and in the `Link` header on 278 of 278; the extra paths the same (the 404s answer 404). Hreflang `en` and `ms` in the head on **278 of 278** (`hreflang-head.py`) |
| `$RC` (`rc-scan.py`) | **`h1` in a hidden segment: 0 of 278**; no page without an `h1` in its HTML. Reveals **1,320, identical page by page to SB2.4**: stage two added no Suspense segment. On the pages with a new photograph the `h1` starts about 3.7 to 3.8 KB later in the HTML (transport 23,216 → 27,037 bytes, parking, the guides hub and the corporate hub alike), still in the first flush |
| Images in the server HTML (`img-scan.py`) | **140 of 278 pages** carry an `<img>` (SB: 84), 250 `<img>` elements (SB: 150), an image preload on **124 pages** (SB: 80). **641 distinct image URLs, every one 200 and `image/avif`** (SB: 555), covering all 30 files; quality 60 (95 URLs; the place band asks for 60), 65 (96) and 75 (450, the credits thumbnails). The 56 new pages: 20 guide pages, 8 corporate pages and 28 service pages (KLIA, Penang and Kota Kinabalu). Of the 44 new preloads, 28 are on service pages, and there the preloaded image is the place band, the airport's own photograph (checked on all 32 service pages that answer 200, including Penang's and Kota Kinabalu's transit pages, which are not in the sitemap): React's server renderer preloads an image that is not lazy (V6 item 1) |
| Credits cover the files (`credits-check.mts`) | `public/images`: **30 files, 12,004,275 bytes** (as SB2.4), 30 library entries, no file without an entry and no entry without a file. `/en/credits` and `/ms/credits` answer 200 with **30 thumbnails each**, each item with its author, licence, licence link, source and description in the page's language. **Licences: CC BY-SA 4.0 x 17, CC BY-SA 3.0 x 8, CC BY-SA 2.0 x 1, CC BY 4.0 x 2, CC0 1.0 x 2** (unchanged). Stage two added no photograph; every one it shows is a library file already credited |

### V2.5 Lighthouse mobile (`scripts/qa/lighthouse.mjs --diagnostics`, Lighthouse 13.6, Moto G Power, simulated slow 4G, 4x CPU; 3 runs, median)

Final build, 18:12 to 18:20 Kuala Lumpur time, nothing else running; the image optimizer warmed first for these pages
at three sizes (`warm.mjs`, as SB2.5). Results in `docs/qa/lighthouse-redesign2/` (ten page summaries and one
`_summary-*.json`); every page had 3 valid runs. R5 = round five (`docs/qa/lighthouse-round5/`, before the redesign);
1c = SB2.5 (`docs/qa/lighthouse-redesign1c/`, measured only on the home, KLIA, the board and the flight page). Help
had not been measured before. The flight page is AK 6336 on 23 November, as in SB2.5 (round five's was the same flight
on 22 November). KB = 1,024 bytes.

| Page | Performance R5 → 1c → now (runs) | LCP R5 → 1c → now (runs); LCP element now | TBT now (runs); R5 | CLS now (runs) | KB / requests: R5 → now |
|---|---|---|---|---|---|
| `/en` | 95 → 92 → **89** (89/90/87) | 1.09 → 3.33 → **3.62 s** (3.62/3.50/3.62); the hero photograph | 131 (122/131/191); 257 | 0 | 624 / 43 → 619 / 57 |
| `/en/kul` | 94 → 93 → **90** (90/92/87) | 1.11 → 3.04 → **3.33 s** (3.50/3.07/3.33); the hero photograph | 165 (113/165/273); 301 | 0 (0.004/0/0) | 621 / 44 → 618 / 50 |
| `/en/kul/map` | 96 → **98** (99/98/96) | 1.07 → **1.37 s** (1.37/1.36/1.37); the `h1` | 149 (116/149/210); 257 | 0 (0.004/0/0) | 605 / 40 → 585 / 43 |
| `/en/kul/transport` | 95 → **91** (91/91/91) | 1.07 → **3.25 s** (3.25/3.26/3.04); **the place band** (`terminal-1-aerial`) | 145 (145/143/182); 268 | 0 (0.004/0/0) | 594 / 39 → 618 / 47 |
| `/en/kul/parking` | 96 → **91** (91/94/91) | 1.11 → **3.05 s** (3.26/3.05/3.05); **the place band** | 140 (140/84/179); 221 | 0 | 602 / 43 → 602 / 48 |
| `/en/guides` | 98 → **93** (94/91/93) | 0.91 → **3.18 s** (2.87/3.39/3.18); the hero photograph (`terminal-1-canopy`) | 81 (107/56/81); 162 | 0 | 539 / 37 → 576 / 48 |
| `/en/concierge` | 97 → **99** (99/99/100) | 0.92 → **1.36 s** (1.37/1.36/1.36); the lead paragraph | 77 (122/67/77); 209 | 0 | 558 / 39 → 538 / 42 |
| `/en/help` | not measured → **98** (95/98/99) | **1.37 s** (1.37/1.37/1.36); the lead paragraph | 142 (249/142/135) | 0 | 516 / 40 |
| `/en/kul/flights` (board) | 96 → 98 → **96** (97/96/96) | 0.92 → 1.22 → **1.22 s** (1.22/1.22/1.22); the first paint (text) | 226 (205/226/226); 212 (1c 157) | 0.005 (all three) | 587 / 41 → 566 / 44 |
| Flight page | 94 → 96 → **94** (92/96/94) | 1.22 → 1.52 → **1.51 s** (1.52/1.51/1.51); the `h1` | 263 (324/217/263); 301 (1c 227) | 0.004 (0/0.004/0.004) | 674 / 48 → 664 / 51 |

- Against the brief: **LCP 2.5 s or less on 5 of 10** (map, concierge, help, board, flight page; round five: 9 of 9
  measured), performance 95 or more on **4 of 10** (map 98, concierge 99, help 98, board 96), TBT 200 ms or less on
  **8 of 10** (not the board, 226, or the flight page, 263; both within the container's spread of 1c's 157 and 227),
  CLS 0.1 or less on **10 of 10** (largest 0.005, the board). Accessibility 100 and best practices 96 in every run;
  SEO 66 to 69 (the prototype is `noindex`).
- **What moved, and why.** First paint moved from about 0.9 to 1.2 s (round five) to 1.22 to 1.52 s with stage one
  (fonts and CSS before the first paint; SB2.5). Stage two did not move it further on the four pages SB2.5 measured
  (FCP home 1.37 → 1.37 s, KLIA 1.37 → 1.37, board 1.22 → 1.22, flight page 1.52 → 1.51), and the other six pages
  paint first at 1.36 to 1.37 s like them. The three pages that now open on a photograph pay Lantern's image
  accounting: **transport and parking** (the place band is the largest paint on a 412 px phone: 412 x 140 px), and the
  **guides hub** (its hero). Observed in the browser, their LCP is 235 to 258 ms, with the photograph and the words
  painting together. With applied slow-4G throttling (`--profile=slow4g-applied,150,1638,750,4`, 3 runs, session
  scratch folder, not in `docs/`), they paint at **1.94 s** (transport), 1.92 (parking), 1.91 (guides) and 1.92 (home).
- The home (3.33 → 3.62 s) and KLIA (3.04 → 3.33 s) moved by 0.3 s, within the 0.3 to 0.6 s run spread SB2.5 saw
  (their 1c runs were 3.08/3.33/3.63 and 3.04/3.49/3.03), but on the wrong side; the home also carries 20 KB more
  (CSS and the shared script chunk) and 2 more requests.

### V2.6 First-load JavaScript and CSS (`scripts/qa/first-load-js.mjs`, gzip KB; 40 page routes; framework 128.7)

- SB2.6 → now: home 201.7 → **202.4**, overview 200.5 → 200.5, board 207.2 → 207.2, flight page 208.1 → 208.1, My
  journey 228.9 → 228.6, map 202.5 → 202.9, transport 188.4 → 190.3, parking 195.7 → 195.9, shops 196.2 → 196.3. The
  service pages moved by 0.1 to 1.9 KB.
- **The content pages grew by 5.2 to 6.5 KB each**: search 190.4 → **196.8**, concierge 184.7 → **190.9**, privacy
  188.7 → 193.5, help topic 178.4 → 184.1, notices 172.0 → 178.3, offline 172.0 → 177.6, guide pages 169.5 →
  **176.1**, guides hub 167.5 → **173.7**, about this prototype 168.1 → 173.6, nine corporate routes 167.9 →
  **173.1** (business 168.1 → 173.7), terms 164.6 → 169.9. Their route chunk went from 1 to 4 KB to 6 to 10 KB gzip
  and now carries `next/image`'s client code (its `data-nimg` marker is in each chunk, also on terms, privacy,
  notices, help topics, search, concierge and offline, which show no photograph): `guides/page-hero.tsx` imports
  `HeroMedia` statically, so every page that uses `PageHero` ships it.
- At 170 or less (content and guidance target): **4 of 40** (SB2.6: 17): credits 169.9, terms 169.9, the "not
  published" airports page 167.5 and the catch-all 163.6. Over 250: 0; the home's budget of 250 holds. CSS in the first
  load 31.8 → **33.9 KB** gzip (36,024 bytes on the wire for the main sheet in Lighthouse).

### V2.7 Layout shift, page tops and lengths (Playwright, production build 3)

- **Layout shift** (`scripts/qa/layout-shift.mjs`, CPU 4x, 2 runs, 390 x 844 and 1440 x 900): the map with
  `?from=l5-kerb&to=g-gates-c` **0.0063 / 0.0074 at 1440** (the polish's build 3: 0.244; its development-server
  figure after the strip move: 0.0076) and 0.0036 at 390; in Malay 0.0038 / 0.0022 and 0.0067. Transport, parking,
  facilities, shops, lounges and transit 0.0036 at 390 (the site header's own, as the polish log says) and 0.0006 to
  0.0022 at 1440; guides hub, help, concierge, search `?q=lounge`, notices and the corporate hub 0 to 0.0007. Worst
  **0.0074**.
- **Page tops** (`page-tops.mjs`, 32 pages): the `h1` starts at **x 148 on every page at 1440** and x 16 at 390 (the
  polish's "one page-top contract"). On the six service pages with a place band it sits at y 538 at 1440 (under the
  220 px band) and **y 188 at 390** (A-01's 200 px holds). `/en/search?q=lounge` opens with nothing focused (no
  autofocus; the empty search page keeps it). The map with a route: the drawing at **y 423 to 842 at 1440 x 900** (all
  of it on the first screen; the polish's build 3: 476 to 895) with the "route continues" strip under it at y 903, and
  **y 418 to 773 at 390 x 844** (355 px of drawing on the first screen; build 3: from y 483).
- **Page lengths at 390 px**: corporate about 15,185, facilities 14,483, about this prototype 12,202, the map with a
  route 11,406, accessibility 10,954, transit 10,694, parking 10,118 (the critique: facilities 14,673, map 11,721,
  accessibility 10,902, transit 10,480, parking 10,033).

### V2.8 Screens looked at

14 screens from the final build at the real clock (18:28 to 18:29), Playwright Chromium, device scale 1, first screen
unless stated: transport 1440 light (en) and 390 dark (ms); parking 390 light (en); facilities 1440 dark (ms); the map
with a route 1440 light (en) and 390 dark (ms); shops and food 1440 dark (en); lounges 390 light (ms); transit 390 dark
(en); the guides hub 1440 light (en); the departing guide 390 light (ms); help 1440 dark (en); the concierge answering
"How much does parking cost at KLIA?" 1440 light (en, scrolled to the answer); the corporate hub 390 dark (ms). Two more
to check item 6 of the critique: the shops cards 1440 light and the lounge cards 390 dark. The 14 each have one `h1`,
no sideways scroll, every photograph in view loaded (none broken) and no console error. Seen:

- **Service pages**: the KLIA aerial band with its credit pill and the key answer rising over its lower edge (fares on
  transport, "Most looked for" on facilities, "At a glance" on shops); on phones the band follows the title and the
  answer follows the band, in both languages and themes. They read as one product with the overview. The same aerial
  crop opens all six KLIA service pages. On the lounges phone page two photographs stack on the first screen (the band,
  then the panel's Terminal 1 canopy).
- **Parking** (phone): "Prices at a glance" right under the band; each matrix row has the car park across the full
  width and the three stays under it. **Transit** (phone, dark): the pinned verdict "Looks workable · Our estimate 55
  min to 1 h 50 min; your time 2 h" wraps at word boundaries.
- **Map**: with a route the whole drawing is on the first desktop screen and most of it on the phone's; the From field
  still cuts "Departures drop-off · Lev…" at 1440 (the known limit). The route line runs through the label "Rows F and
  G" ("Barisan F dan G" in Malay) at both widths (V6 item 4).
- **Shops and lounges cards**: a round category medallion beside the name, no monograms and no picture in any card
  (8 and 9 cards, 0 images); lounge cards open with "After security" over a coloured top edge.
- **Content pages**: the guides hub's canopy photograph and the departing guide's roof canopy are crisp, with the words
  on the scrim; help in dark mode leads with the two call lines in a card where the ringed emblem was (its scam callout
  keeps an olive-brown fill in dark mode); the concierge's answer is one sentence bubble followed by cards at the
  conversation's width; the Malay corporate `h1` takes three lines over the photograph on a phone.

## V3. Regressions, defects and changes in this round

**No stage-two regression was found.** One intermittent failure was investigated:

- **`flights.spec` "every board row has a demo label in view", phone.** Failed once in the full run on the Malay KLIA
  board (row "Kuala Terengganu TGG, Pintu ditutup", the third row) and again under load (above). The test centres each
  row, waits two animation frames and asks whether a Demo marker is in view. Since round six one Demo label floats over
  the stuck hour header once the board's banner has scrolled out of view (`flights/flight-board.tsx`,
  `useBannerInView`), following the page's scroll event. A probe that runs the test's own logic at 6x CPU
  (`board-race.mjs`, scratch) reproduced it (1 in 15) and showed why: centring the third row moves the banner from
  in view (bottom 98 px) to out of view (bottom -11 px) in one step, and in every failing run Chromium delivered the
  scroll event one frame later than usual, so the label appeared in the third frame, after the test had looked. The
  board, the banner and the label were not changed in stage two; the race needs a jump past the banner and a late
  scroll event, so it shows only under load. **Trial fix, reverted:** committing the label in the same frame
  (`flushSync`) did not change the rate (5 in 40 and 1 in 12 under the probe on that build), because the delay is the
  scroll event's, not React's; the edit was undone (V1). **Not fixed and the test not changed** (V6 item 2).

Wrong-way numbers, not fixed (V6): LCP on transport, parking and the guides hub (photographs now lead them); first-load
JavaScript on the content pages (+5.2 to 6.5 KB gzip; 4 of 40 routes at 170 KB or less); CSS +2.1 KB gzip;
requests +8 on transport, +5 on parking, +11 on the guides hub (photographs and their preloads).

## V4. Acceptance of stage two

| Source | Claim | Verified here | Verdict |
|---|---|---|---|
| Services log | tsc 0, eslint 0, vitest 616 / 616; 174 e2e passed on its build | Same static results; the whole suite 675 / 1 / 30, the failure outside its pages | **Accepted** |
| Services log | axe 0 in 112 loads; no sideways scroll | axe 0 in 312 loads of 39 page types and in 384 photo-page loads; 0 px sideways | **Accepted** |
| Services log | No word broken mid-word at 360 px and 125 % text | Not re-measured in this round (the `verify-round7` 360 px and 125 % flight-row tests pass) | **Not re-checked** |
| Services log | `verify-round6` contacts focus failed 4 of 6 on its build | Fixed by the polish (`shell/route-focus.tsx`); **40 of 40** here | **Closed** |
| Services log, polish 7 | Only the KLIA Ekspres card has a photograph on transport; no outlet or lounge photograph; the shops panel has none (polish), the lounges panel keeps KLIA's canopy, Penang's none | `services-redesign2` passes on both projects; screens (V2.8) | **Accepted** |
| Content log | 800 runs over photographs, 0 under 4.5:1, lowest 4.85 (high-contrast light) | 1,272 runs on its guides and corporate pages, 0 under 4.5:1, lowest **4.85** (the same pill) | **Accepted** |
| Content log | axe 0; search and notices shift 0 after its fixes; corporate type sizes 7 / 8 | axe 0; search and notices 0 / 0; the A-14 type-size tests in `ask-round6` pass in the suite | **Accepted** |
| Polish 1 | Place band on six service pages (220 / 176 / 140 px), credit pill only, not preloaded | Six pages, 220 and 140 px seen, credit 8.04:1 or more; but **React preloads the band** (V2.4) and it is now the LCP on transport and parking (V2.5) | **Accepted, with the LCP cost recorded** (V6 item 1) |
| Polish 2, 3 | `h1` at x 148 on every page at 1440; emblems replaced by content | 32 of 32 pages at x 148; help seen leading with its call lines (notices and accessibility not looked at) | **Accepted** |
| Polish 4 | Map route in the first view; the strip moved under the drawing after build 3, checked on a dev server only (0.0076) | **Production**: drawing at y 423 to 842 (1440) and 418 to 773 (390); CLS 0.0074 / 0.0036; `map` and `layout-round4` pass | **Accepted** (the late change now verified on production) |
| Polish 6 | No monogram tiles on shops and lounges | Medallions seen; 0 images in 17 cards | **Accepted** |
| Polish 8, 10, 11 | Parking key answer from 1024 px and the phone table; the four phone wraps; no autofocus on search results | Seen on the phone; transit summary unbroken; nothing focused on `/en/search?q=lounge` | **Accepted** |
| Polish result table | Full suite on its build 3: 674 passed, 0 failed, 32 skipped | 675 / 1 / 30 here (the failure is V3's; the 30 skips are SB2.2's, two fewer than the polish counted) | **Accepted** |
| Critique must-fixes 1 to 6 | | All six addressed; left open by the logs and seen here: the map's From and To still cut long names at 1440, the map's dashed drawing (item 5) | **Accepted** |

## V5. Tests changed in this round, and why

- **No test was changed, skipped or deleted in this round**, and no test was added.
- Read and checked: stage two's test changes. `layout-round4.spec.ts` "map on a phone" (intended appearance change,
  commented in the spec: the drawing now comes before From and To, on the first screen; the disclaimer-above-drawing,
  no-chip-overlap and route-region assertions stay); `map.spec.ts`, a new test that the drawing starts on the first
  screen with a route; `services-redesign2.spec.ts`, new (its shops-panel assertion changed by the polish for an
  intended change, commented). None of them loosens an assertion.

## V6. Open issues, ranked

"Team" = fixable by the delivery team. "Owner" = needs the owner's decision.

1. **LCP on photographic first screens now includes three more pages: transport 3.25 s, parking 3.05 s, the guides hub
   3.18 s** (round five 1.07, 1.11, 0.91 s; performance 95, 96, 98 → 91, 91, 93), on top of the home 3.62 s and KLIA
   3.33 s (SB6 item 1). Owner, then team. On the service pages the largest paint is the decorative place band (critique
   must-fix 1); the polish log says the band is "not preloaded", but React's server renderer preloads every image
   that is not lazy, so the band is preloaded on every service page that has one (32). Applied slow-4G throttling
   paints them at 1.91 to 1.94 s. Options: accept, as for the heroes; or make the band smaller than the title block on
   phones (it is 412 x 140 px there), or `loading="lazy"` with a fixed-height placeholder so the words stay the
   largest paint; re-run Lighthouse after any change.
2. **Intermittent board test on phones** (V3): "every board row has a demo label in view" fails about 1 in 20 to 1 in
   30 with 4 workers (0 in 30 with 2, and once in the full run). Team, the board's owner. The product shows no Demo
   label for one frame after a jump scroll on a busy phone; the test samples two frames after the scroll. Options:
   drive the floating label's visibility from CSS (a scroll-driven animation on the banner, with today's script as
   the fallback), or have the test wait for the page's scroll event before sampling (a test change, to be recorded as
   such). Until then a CI run with retries absorbs it (`retries: 1` on CI).
3. **First-load JavaScript on content pages +5.2 to 6.5 KB gzip** (V2.6): 4 of 40 routes at 170 KB or less (SB2.6:
   17). Team. Move `PageHero`'s photograph form into its own module (or pass the media in as a slot) so pages without
   a photograph do not ship `next/image`. CSS in the first load 33.9 KB gzip (round five 20.7).
4. **Map** (critique item 5, polish "not done"): the From and To fields cut long names at 1440 ("Departures drop-off ·
   Lev…"), and the route line crosses the label "Rows F and G" / "Barisan F dan G" at 1440 and 390. Team (design).
5. **Repetition and length on the service pages.** Team (design) and owner. The same KLIA aerial crop opens all six
   KLIA service pages and the overview; the lounges phone page stacks two photographs on its first screen; pages are
   long on phones (facilities 14,483 px, corporate about 15,185).
6. **Carried over, not changed here:** SB6 items 2 to 7 (the directory's photo-led first view and LCP 3.74 s; the
   Langkawi sign; the code-split home and overview sections in `$RC` segments, still 1,320 reveals; the first AVIF
   encode; TBT just over 200 ms on the board and the flight page; Kuching's 1,920 px hero; the owner's checks before
   launch), and the critique's items left partly done by the polish (13 facilities filter bar, 14 honesty labels on
   guides and corporate, 17 notices grouped by status, 24 home first view, 25 motion). The dark-mode scam callout on
   help keeps the olive-brown fill the polish removed from the transport warning.

Closed in this round: the services log's `verify-round6` contacts-focus failure (40 of 40) and the polish's
unverified late change to the map (confirmed on production).

## V7. How to reproduce

```bash
npx tsc --noEmit --incremental false && npx eslint . && npx vitest run && npm audit --omit=dev
rm -rf .next && NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100 &   # stop it by its process group afterwards
npx playwright test --trace off --output=<folder outside the repository>
npx playwright test e2e/flights.spec.ts --project=phone -g "every board row has a demo label in view" --repeat-each=10 --workers=4 --trace off
PATHS='/en/kul/map?from=l5-kerb&to=g-gates-c,/en/kul/transport,...' VIEWPORTS=phone,desktop CPU=4 node scripts/qa/layout-shift.mjs http://localhost:3100 2 verbose
python3 scripts/qa/crawl-static.py http://localhost:3100 out/crawl-static.json && node scripts/qa/search-index.mjs
python3 scripts/qa/canonical.py http://localhost:3100 out/canonical.json /en/kul/flights/<id> /ms/kul/flights/<id> /en/kul/zzz /ms/kul/zzz /en/credits
python3 scripts/qa/rc-scan.py http://localhost:3100 out/rc-scan.json && node scripts/qa/first-load-js.mjs .next out/fljs.json
node warm.mjs http://localhost:3100 /en /en/kul /en/kul/map /en/kul/transport /en/kul/parking /en/guides /en/concierge /en/help /en/kul/flights /en/kul/flights/<id>
B=http://localhost:3100; LIGHTHOUSE_CLI=<separate install>/node_modules/lighthouse/cli/index.js node scripts/qa/lighthouse.mjs \
  docs/qa/lighthouse-redesign2 3 --diagnostics en=$B/en en-kul=$B/en/kul en-kul-map=$B/en/kul/map en-kul-transport=$B/en/kul/transport \
  en-kul-parking=$B/en/kul/parking en-guides=$B/en/guides en-concierge=$B/en/concierge en-help=$B/en/help \
  en-kul-flights=$B/en/kul/flights flight-page=$B/en/kul/flights/<id>
node axe-sweep.mjs $B out.json <390|1440> light,dark en,ms
node photo-contrast-v2.mjs $B out.json <390|1440> light,dark,light-more,dark-more <the 48 paths of V2.3>
```

The axe sweep, the pixel contrast check (v2, and the unchanged v1 it corrects), the page-top and board-race probes,
the image scan, the credits check, the head-hreflang check, the optimizer warm-up and the screen captures are in the
session scratch folder (`rd2-verify/scripts/`); they are not part of `scripts/qa/`.

Files changed in this round: `docs/qa/lighthouse-redesign2/` (new: ten page summaries and one `_summary-*.json`) and
this section. No product or test file was changed (the trial edit of `flights/flight-board.tsx` was reverted; V1).

# Round eight, addendum: closing polish

Owner: release and verification. Date: 23 November 2026 (checks 20:31 to 22:50 Kuala Lumpur time, a weekday night,
so the boards were thin: most "next flights" were tomorrow's). Scope: the closing polish, as logged in
`docs/qa/fixes/redesign3-phone.md` (concierge, terminal map, service-page photographs, phone page length) and
`docs/qa/fixes/redesign3-perf.md` (first-load JavaScript, photo-led LCP, the board's floating Demo label), compared with
round eight above (V1 to V7). Checked on production builds of the current tree (`.next` deleted, then
`NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build`, served by
`TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100`). Methods and scripts as in V7 and
`scripts/qa/README.md`; the sections above are unchanged, and this addendum uses **VA** for its sections.

**Result.** Types, lint, **626 unit tests**, `npm audit` (0 and 0) and the build (0 warnings, 366 static pages) pass.
The whole suite **with 4 workers** gave **676 passed, 0 failed, 30 skipped of 706** on the tree as found and on the
final build (the same 30 skips as V2.2). Two intermittent failures that 4 workers expose, the ones the two logs each
saw once, were traced to **product defects older than this polish and fixed** (VA3): the airport header's loading
placeholder was 8 px short on touch screens of 768 px and wider (the transport layout-shift test, 1 in 20 here), and a
board fetched for one part of a page did not report its failure to the other parts waiting for it (B-09, the home's
board preview stuck on "Loading"; 1 of the 2 full runs before the fix). After the fixes: the shift test **60 of 60**, B-09 **99 of
100** (the one failure is a different race in the test's retry step, VA3), the board's Demo label test **120 of
120**. **axe: 0 violations** in **312 page loads** of 39 page types (English and Malay, light and dark, 390 and 1440
px), in **40 loads with every new disclosure opened** and in the 384 loads of the pixel check. **Text over
photographs: 4,476 runs on 48 pages, 0 under 4.5:1**, lowest 4.85:1 (the same pill as V2.3); the six new KLIA bands
carry only their credit pill, 8.02:1 or more. Links **0 broken, 0 missing anchors**; canonicals and hreflang 278 of
278; `$RC` reveals the `h1` on **0 of 278** (1,320 reveals, identical page by page to V2.4); credits cover all 30
files. **First-load JavaScript: 17 of 40 routes at 170 KB gzip or less** (V2.6: 4), none over 250. **Lighthouse (10
pages, 3 runs): LCP 2.5 s or less on 5 of 10**, as in V2.5: the five photo-led pages are at 2.81 to 3.48 s (a second
set in the same session: 2.94 to 3.48 s), 1.95 to 2.07 s with applied slow-4G throttling. Phone page lengths match the
phone log to the pixel (corporate About 15,185 → **9,353**, facilities 14,483 → **10,034**). Two layout shifts are
new to this round's measurements (VA6): the **map with a route moves 24 px at 1440 when the From name wraps after
hydration** (CLS 0.0074 → 0.044 English, 0.052 Malay; a regression of the polish, under the brief's 0.1, not fixed
here), and the **home at 1440 on a 4x slower CPU** (0.04 to 0.44 in 12 loads, over 0.1 in 9; first measured in this
way since the redesign, and not attributed to the polish).

## VA1. Clean-up before the checks

- Nothing from this checkout was running: no node, Next.js, Playwright, Chromium or Lighthouse process, and
  `/proc/net/tcp` listed no listener on 3360 to 3380 (only 2024 and two high ports outside this checkout). The two
  engineers had stopped their servers (the performance log names 3362, 3371 and 3372).
- No `.next-*` folder existed. `tsconfig.json` and `next-env.d.ts` named only `.next` and matched the SHA-256 of V1
  (`bd034e40…`, `1862ac4b…`); copies were kept in the session scratch folder and compared after each build and at the
  end: identical.
- `.next` held round eight's final build (`SZ6ewsjzdVLVrbOp5ih2f`, from before the polish). It was deleted and rebuilt
  three times: **build 1 `Tkaw6RjVOOTeNhnFOLtIM`** (the tree as found: the first full run), build 2
  `Xl_Jim7LBkkNpMm7G-CKL` (VA3 fix 1) and **build 3 `t0PJAL7qyWXXDYErRY4us`** (VA3 fix 2), **left in `.next`**; every
  check from 21:14 on ran on build 3.
- `.data/metrics.json` (git-ignored, written at 20:26 by one of the engineers' servers) was in the folder; it was
  removed at the end with what this round's server wrote. Playwright and Lighthouse's extra runs wrote to the session
  scratch folder; no `test-results/` was left.
- **No git command was run in this round.** The logs report one read-only `git diff --stat` (phone) and one read-only
  `git status` (performance) against the team's rule; nothing was changed by them.
- At the end the server was stopped by its process group (no listener left on 3100 or 3360 to 3380).

## VA2. Results

### VA2.1 Static checks, unit tests and build

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors (`--incremental false`; `tsconfig.tsbuildinfo` not rewritten), on the tree as found and after each fix |
| `npx eslint .` | 0 problems (no build folder other than `.next`) |
| `npx vitest run` | 44 files, **626 passed, 0 skipped** (V2.1: 43 and 616; `photo.test.ts` adds 8, the map's phone framing and label tests 2), before and after the fixes |
| `npm audit --omit=dev` / `npm audit` | 0 vulnerabilities / 0 vulnerabilities |
| `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build` | Succeeds from clean in 43 to 44 s, **0 warnings**, **366 static pages**, three times |

### VA2.2 End-to-end and accessibility (production build, desktop 1440x900 and phone Pixel 7 390x844, `--trace off`, 4 workers)

| Run | Build | Tests | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|---|---|
| Full suite | 1 | 706 | **676** | 0 | 30 | 20:33 to 20:44, 11.4 min |
| `polish-round5` transport fare-row shift (CLS 0.01), `--repeat-each=10` | 1 | 20 | 19 | **1** | 0 | phone project, Malay, 0.012 (the phone log saw 0.031); VA3 fix 1 |
| `flights.spec` "every board row has a demo label in view", `--repeat-each=10` | 1 | 60 | 60 | 0 | 0 | both projects, three boards |
| Transport fare-row shift, `--repeat-each=20` | 2 | 40 | **40** | 0 | 0 | after fix 1 |
| Full suite | 2 | 706 | 675 | **1** | 30 | 20:55 to 21:07. Desktop `handoffs.spec` B-09: one feed-error notice instead of two (the home's board preview said "Loading"); VA3 fix 2 |
| Full suite | 3 | 706 | **676** | 0 | 30 | 21:14 to 21:26, 11.4 min |
| B-09, `--repeat-each=20`, then `--repeat-each=30` | 3 | 100 | **99** | 1 | 0 | the failure: phone, the "Try again" click (VA3) |
| Transport fare-row shift / board Demo label, `--repeat-each=10` | 3 | 20 / 60 | **20 / 60** | 0 | 0 | |

- The 30 skips are **the same 30 tests** as in V2.2, in all three full runs (compared by title and project). No test
  was added, so the count is still 706.
- **axe in the suite: 0 violations** (the shared helper and the local `AxeBuilder` scans, both projects).
- **axe on every page type** (`axe-sweep.mjs` of V2.2, session scratch folder): **39 page types x English and Malay x
  light and dark x 390 and 1440 px = 312 loads, 0 violations**, 0 px sideways scroll, exactly one `h1` everywhere; 304
  answered 200 and the 8 deliberate 404s 404. Console errors only on the 404 loads; at 1440 each logged a second 404
  line, as in V2.2, which a probe logging every response (with the stored preferences and an axe pass) did not
  reproduce.
- **axe on the new disclosures, opened** (`axe-open.mjs`, scratch): every `<details>` in `<main>` opened on the
  concierge ("How answers are put together"), facilities ("Show N more: …") and corporate About (the earlier
  milestones and the folded lists), transit, plus the concierge after a first answer ("How much does parking cost at
  KLIA?" / "Berapa harga letak kereta di KLIA?"); 390 and 1440, light and dark, English and Malay: **40 loads, 580
  disclosures opened, 0 violations**, 0 console errors, 0 sideways scroll. The phone log's Malay `target-size` fix holds.

### VA2.3 Text over photographs (pixel check; `photo-contrast-v2.mjs` of V2.3, unchanged)

The 48 pages and four themes of V2.3 at 390 and 1440 px (384 loads; Kota Kinabalu's facilities in Malay as there).
The script finds photographs by their optimizer URL, which `Photo` writes as `next/image` did, so it needed no change.

| Pages (en and ms) | Runs | Under | Lowest at 390: light / dark / HC light / HC dark | Lowest at 1440: light / dark / HC light / HC dark |
|---|---|---|---|---|
| Home | 1,076 | **0** | 6.72 / 6.72 / 6.72 / 6.72 | **5.36** / 5.37 / 9.05 / 9.17 |
| KLIA, Penang, Subang overviews | 960 | **0** | 7.42 / 7.42 / 9.09 / 9.09 | 6.15 / 6.83 / 7.99 / 7.99 |
| Airports directory | 256 | **0** | 9.28 / 9.28 / 11.14 / 11.14 | 9.28 / 9.28 / 9.71 / 9.71 |
| Guides hub, three guides with a photograph | 912 | **0** | 6.86 / 6.86 / **4.85** / 7.79 | 6.47 / 6.47 / **4.85** / 7.86 |
| Corporate hub, about, network, business | 360 | **0** | 7.08 / 7.08 / 8.27 / 8.27 | 6.12 / 6.12 / 8.48 / 8.48 |
| Service pages with the place band (KLIA six, Penang three, Kota Kinabalu two) | 912 | **0** | **8.02** / 8.02 / 8.02 / 8.02 | 8.04 / 8.04 / 8.04 / 8.04 |
| Photo credits, My journey | 0 (no text over a picture) | 0 | | |

- **4,476 runs, 0 under the minimum, 0 under 4.5:1 counting large text.** Lowest **4.85:1**, the guides hub's "Start
  here" / "Mula di sini" pill in high-contrast light (V2.3: the same); in light and dark **5.36:1**, the home's gold
  line (V2.3: the same). The phone bar's labels over a photograph: 40 runs, 7.66:1 or more.
- The six KLIA bands now show six photographs (VA4); their only text is the credit pill, **8.02:1** or more (the KLIA
  Ekspres band's "Foto: Wei Kakurai, CC BY-SA 4.0" at 390), with the airport bar over its wash and, from 1024 px, the
  key-answer panel on its own fill. **axe: 0 violations and 0 console errors on all 384 loads.**

### VA2.4 Links, search index, canonicals, `$RC`, images and credits (`scripts/qa/`; a fresh client address per request)

| Check | Result |
|---|---|
| Static HTML (`crawl-static.py`) | **278 sitemap URLs**, 468 pages, **1,280 unique links, 0 broken, 0 missing anchors, 0 redirected, 0 pages not 200** (as V2.4) |
| Search index (`search-index.mjs`) | **470 documents**, 318 pages, 172 anchors, **0 broken, 0 missing** (as V2.4) |
| Canonical and hreflang (`canonical.py`, plus AK 6336 on 23 November in both languages, `/en/kul/zzz`, `/ms/kul/zzz`, `/en/credits`) | **278 of 278** self-canonical with `en` and `ms`; exactly one canonical in the head, in the document and in the `Link` header on 278 of 278; the extra paths the same (the 404s answer 404). Hreflang in the head **278 of 278** |
| `$RC` (`rc-scan.py`) | **`h1` in a hidden segment: 0 of 278.** Reveals **1,320, identical page by page to V2.4**. The `h1` starts -169 to +176 bytes from V2.4's place (the concierge +176, its new header), still in the first flush |
| Images in the server HTML (`img-scan.py`) | **140 of 278 pages** carry an `<img>` (as V2.4), **246** `<img>` elements (V2.4: 250: the lounges panel's and the KLIA Ekspres card's photographs are gone), an image preload on **124 pages** (as V2.4). **669 distinct image URLs, every one 200 and `image/avif`** (V2.4: 641), all 30 files; quality 50 (24 URLs, the bands' phone renditions), 55 (36, the heroes' phone renditions), 60 (99), 65 (60), 75 (450, credits). No `data-nimg` in the HTML of the 15 pages checked; on the 11 photo-led ones exactly **one image preload, `fetchPriority="high"`, of the page's own photograph** (transport `klia-ekspres`, facilities `terminal-1-roof`, shops `nasi-lemak`, lounges and guides `terminal-1-canopy`, transit `taxiing-terminal-1`, parking and the corporate hub the aerial); none on the map, concierge, help and terms |
| Credits (`credits-check.mts`) | `public/images`: **30 files, 12,004,275 bytes**, 30 entries, none missing either way; `/en/credits` and `/ms/credits` 200 with **30 thumbnails each** and every item's author, licence, licence link, source and description. Licences unchanged (CC BY-SA 4.0 x 17, 3.0 x 8, 2.0 x 1, CC BY 4.0 x 2, CC0 1.0 x 2). The polish added no photograph |

### VA2.5 Lighthouse mobile (`scripts/qa/lighthouse.mjs --diagnostics`, Lighthouse 13.6, Moto G Power, simulated slow 4G, 4x CPU; 3 runs, median)

Build 3, 22:16 to 22:24 Kuala Lumpur time, nothing else running (load average about 2 with Lighthouse), the optimizer
warmed first at three sizes (`warm.mjs`). Results in `docs/qa/lighthouse-redesign3/` (ten page summaries and one
`_summary-*.json`; every page 3 valid runs). A second set of the same ten pages followed at 22:25 to 22:33 (session
scratch, not in `docs/`), to show this session's spread. R8 = V2.5; perf = the performance log's build 3 (five pages).
The machine's benchmark index was the same as in V2.5 (median 1,983 against 2,022).

| Page | Performance R8 → now (runs) | LCP R8 → perf → now (runs); second set; LCP element | TBT now (runs); second set; R8 | CLS | KB / requests R8 → now |
|---|---|---|---|---|---|
| `/en` | 89 → **87** (80/87/89) | 3.62 → 3.04 → **3.48 s** (3.89/3.47/3.48); 3.04; the hero photograph | 220 (357/220/145); 109; 131 | 0 | 619 / 57 → 607 / 54 |
| `/en/kul` | 90 → **87** (88/82/87) | 3.33 → 3.03 → **3.03 s** (3.03/3.02/3.04); 3.47; the hero photograph | 311 (297/465/311); 261; 165 | 0.004 | 618 / 50 → 611 / 50 |
| `/en/kul/map` | 98 → **94** (94/97/93) | 1.37 → **1.36 s**; 1.37; the `h1` | 273 (273/187/323); 146; 149 | 0 | 585 / 43 → 574 / 42 |
| `/en/kul/transport` | 91 → **90** (90/90/88) | 3.25 → 3.07 → **3.33 s** (3.07/3.33/3.36); 3.03; the band (`klia-ekspres`) | 201 (201/142/238); 182; 145 | 0.004 | 618 / 47 → 593 / 45 |
| `/en/kul/parking` | 91 → **89** (82/89/90) | 3.05 → 3.04 → **3.33 s** (3.35/3.03/3.33); 3.48; the band | 248 (405/248/173); 190; 140 | 0.003 | 602 / 48 → 587 / 47 |
| `/en/guides` | 93 → **95** (95/95/94) | 3.18 → 2.97 → **2.81 s** (2.81/2.81/2.80); 2.94; the hero photograph | 110 (87/110/153); 130; 81 | 0 | 576 / 48 → 555 / 46 |
| `/en/concierge` | 99 → **98** (99/97/98) | 1.36 → 1.37 → **1.37 s**; 1.36; the lead line | 156 (131/193/156); 169; 77 | 0 | 538 / 42 → 514 / 39 |
| `/en/help` | 98 → **98** (99/90/98) | 1.37 → **1.37 s**; 1.37; the lead paragraph | 143 (84/387/143); 181; 142 | 0 | 516 / 40 → 507 / 38 |
| `/en/kul/flights` (board) | 96 → **95** (95/92/96) | 1.22 → **1.21 s**; 1.21; the first paint (text) | 255 (255/344/219); 222; 226 | 0.001 | 566 / 44 → 554 / 43 |
| Flight page (AK 6336, 23 November) | 94 → **90** (92/87/90) | 1.51 → **1.51 s**; 1.51; the `h1` | 385 (324/486/385); 365; 263 | 0.001 | 664 / 51 → 652 / 50 |

- Against the brief: **LCP 2.5 s or less on 5 of 10** (map, concierge, help, board, flight page; as V2.5), performance
  95 or more on **4 of 10** (guides 95, concierge 98, help 98, board 95; V2.5: 4, the map 94 now, the guides hub 95),
  TBT 200 ms or less on **3 of 10** in this set and **7 of 10** in the second (V2.5: 8), CLS 0.1 or less on **10 of
  10** (largest 0.004). Accessibility 100 and best practices 96 in every run; SEO 66 to 69 (`noindex`).
- **LCP did not move**, as the performance log says: the five photo-led pages are at 2.81 to 3.48 s here and 2.94 to
  3.48 s in the second set, each page within the 0.3 to 0.45 s spread of its own runs and of the other set (home 3.48
  and 3.04, KLIA 3.03 and 3.47, parking 3.33 and 3.48). The guides hub is the nearest, 2.81 s (V2.5 3.18). With
  **applied** slow-4G throttling (`--profile=slow4g-applied,150,1638,750,4`, 3 runs, scratch) they paint at **1.96 s**
  (home), 1.98 (KLIA), 2.05 (transport), 2.07 (parking) and 1.95 (guides hub): under 2.5 s, as in V2.5 (1.91 to 1.94)
  and the performance log (1.91 to 2.09). Observed in the browser the photograph paints with the first paint (266 to
  396 ms); every page's weight fell (7 to 25 KB, the prefetched chunks of linked routes too) and requests by 0 to 3.
- **TBT** moved up on most pages in both sets (KLIA 261 and 311, the flight page 365 and 385, the map 146 and 273, the
  concierge 156 and 169 against 165, 263, 149 and 77 in V2.5), with the same machine benchmark. The performance log's
  own build 3 measured the concierge at 174 and KLIA at 259 too, so the rise predates this round's two fixes (the hook
  change adds one map lookup per render). The help page's runs (84, 387, 143) show the session's spread; VA6 item 4.

### VA2.6 First-load JavaScript and CSS (`scripts/qa/first-load-js.mjs`, gzip KB; 40 page routes; framework 128.7)

- Build 1 (as found) reproduces the performance log's table to the 0.1 KB: **17 of 40 routes at 170 or less** (V2.6:
  4): the nine corporate routes 167.9 to 168.3, about this prototype 168.1, the guides hub **169.4**, help **169.8**,
  credits 169.9, the "not published" airports page 167.5, terms 164.6 and the catch-all 163.6. Over 250: 0.
- V2.6 → build 3: home 202.4 → **196.6**, overview 200.5 → 196.5, board 207.2 → 202.2, flight page 208.1 → 203.0, My
  journey 228.6 → 224.0, map 202.9 → 198.3, transport 190.3 → 192.0 (+1.7, the route's own components), parking 195.9
  → 190.7, shops and food 196.3 → **197.3** (+1.0), facilities and transit 188.4 and 188.6 → 183.4, lounges 180.7 →
  180.7, search 196.8 → 192.1, concierge 190.9 → 185.0, privacy 193.5 → 188.7, guide pages 176.1 → 171.2, notices
  178.3 → 172.5, offline 177.6 → 172.0. VA3 fix 2 adds **0.1 KB** to the seven routes that load the flight feed hook
  (home, overview, board, flight page, My journey, search, shops and food); the 17 are unchanged.
- CSS in the first load 33.9 → **34.1 KB** gzip (the board label's view-timeline rules).

### VA2.7 Layout shift, page tops and lengths (Playwright, build 3)

- **Layout shift** (`scripts/qa/layout-shift.mjs`, CPU 4x, 2 runs, 390 x 844 and 1440 x 900): concierge (en, ms)
  **0 / 0**; corporate About 0 to 0.0001; transport, facilities, shops and food, lounges, transit and parking 0.0036 at
  390 (the site header's airport pill; Malay facilities 0.0067, the same pill) and 0.0006 to 0.0013 at 1440 (the
  pill); the map without a route 0.0036 / 0.0006. **The map with a route: 0.0036 at 390, but 0.0436 at 1440 (en) and
  0.0525 (ms), also unthrottled** (V2.7: 0.0063 / 0.0074): VA6 item 3. **The home at 1440: 0.25 to 0.44** in these 4
  loads at 4x CPU (0.04 to 0.44 in 12 with `home-cls-clock.mjs`; unthrottled 0.042 en, 0.029 ms at this hour, 0 with
  the browser clock at noon): VA6 item 1. Phones 0 on the home.
- The transport test's own conditions (the Pixel 7 profile at 1440 x 900, clock fixed at 21 November 10:00, 4x CPU,
  `transport-cls.mjs`, scratch): build 1 **0.0059 (en) and 0.0063 (ms)** in 8 of 8 loads, a 10 px drop of everything
  under the airport header at about 1 s, and the same on parking, the map, the board and Penang (8 px); build 2
  **0.0005 to 0.0009** in 12 of 12 (KLIA's transport in both languages, Penang's transport and the map: only the site
  header's pill, as on the desktop profile).
- **Page tops** (`page-tops-rd3.mjs`, 36 pages): the `h1` starts at **x 148 at 1440 and x 16 at 390 on every page but
  the concierge**, whose compact header puts its sparkle tile first (the tile at x 148 and 16, the `h1` at **x 220 and
  72**). Service pages with a band: `h1` at y 538 (1440) and y 188 (390), as V2.7. The concierge's question
  field at **y 533** and its first three suggestions on the first phone screen (the log: 528 and 633). The map with a
  route: the drawing at **y 418 to 702 at 390 x 844** (V2.7: 418 to 773; the log: 418 to 702) and the "route
  continues" strip at y 867; at 1440 **y 423 to 842**, strip at 903 (unchanged). The zoom and pan bar's buttons are at y
  765 to 809 on a 390 x 844 phone, where the fixed phone bar starts at y 785 (VA6 item 5).
- **Page lengths at 390 px** (English unless stated; V2.7 → now): corporate About 15,185 → **9,353** (ms 9,702),
  facilities 14,483 → **10,034** (ms 10,455), concierge 4,222 → **3,654** (ms 3,898), transport 8,548 → 8,388, lounges
  9,255 → 9,111, the map with a route 11,406 → 11,359, the map 10,024 → 9,953: **every figure in the phone log's table
  reproduces exactly**. Unchanged: about this prototype 12,202, credits 11,100, accessibility 10,954, transit 10,694,
  parking 10,118. At 1440 facilities 11,800 → 11,280 and the concierge 2,339 → 1,847.

### VA2.8 Screens looked at

12 screens from build 3 at the real clock (22:40 to 22:41), Playwright Chromium, device scale 1, first screen unless
stated: the concierge 390 light (en), 390 dark (ms) after a first answer, 1440 light (en) with "How answers are put
together" open; the map with a route 390 light (en) and 1440 dark (ms), and Level 5 without a route 390 dark (en);
transport 390 dark (ms) and 1440 light (en); facilities 390 light (en) and 1440 dark (ms); lounges 390 light (en) and
1440 dark (ms). Each had one `h1`, no sideways scroll, every photograph in view loaded and no console error. Seen:

- **Concierge.** On the phone the title, the short line, the quiet "How answers are put together" line, "Answering
  for", the privacy line, the question field and three suggestions share the first screen; nothing of the old midnight
  band is left. After an answer in Malay the page scrolls to the "Menjawab untuk" row right under the site header, the
  sentence bubble and the first card follow, and the field sticks above the phone bar. On desktop the open disclosure
  holds the full lead and the three numbered steps in a quiet card; the conversation card and the legend and contacts
  column follow. The header starts at the page's text edge; the conversation is not centred (the log's open item 5).
- **Map.** On the phone the drawing frames Level 5's places in a 5:4 box with little empty band; with the route,
  "Rows F and G" is left out rather than crossed (its marker stays) and appears beside its marker without the route.
  The zoom and pan bar shows only its upper half above the phone bar. At 1440 in Malay "Kawasan menurunkan penumpang
  berlepas · Aras 5" fills **three lines** of the From field (no cut name any more), "Barisan F dan G" is left out
  beside the route, and the whole drawing is on the first screen.
- **Service photographs.** Transport opens on the KLIA Ekspres train (at 1440 the 220 px band crops the cab to its
  lower half, still clearly the train); facilities on the Terminal 1 roof, which at 390 reads as sky and one column top,
  as the log says (its open item 4), and at 1440 as a column and the roof's edge; lounges on the C-gates canopy, **one
  photograph on the first phone screen**, the "At a glance" panel without one. Each band keeps its credit pill.

## VA3. Regressions, defects and changes in this round

Two intermittent failures were investigated to their cause. Both causes are **product defects older than the
closing polish** (their files were last changed on 21 and 22 November), exposed by running with 4 workers; both are
fixed, with no test changed.

1. **The airport header's placeholder was too short on touch screens 768 px and wider**
   (`src/app/[lang]/[airport]/layout.tsx`). The phone log's one failure and this round's 1 in 20: the transport
   fare-row test (CLS 0.01 or less at 1440 px) on the phone project. A probe with the test's own conditions and 4x CPU
   (`transport-cls.mjs`, `transport-grow.mjs`, scratch) showed everything under the airport header dropping 10 px about
   1 s after load: the header streams in after the first paint, and its loading placeholder sized the section pill bar
   for a mouse (48 px), while with a touch pointer the pills are 44 px tall (`touch:h-11` in `SectionNav`) and the bar is
   56 px (KLIA's terminal pills add 2 px to the band). The same shift was on parking, the map, the board and Penang,
   none of them touched by the polish; on a desktop profile there was none. **Fix:** the placeholder's bar is
   `touch:h-14` (one class; the comment above it records why). After: 0.0005 to 0.0009 in 12 of 12 probe loads, the test
   **40 of 40** (build 2) and **20 of 20** (build 3).
2. **A board fetched for one part of a page did not report its failure to the other parts waiting for it**
   (`src/lib/providers/use-flight-feed.ts`). Full run 2 and the performance log's one failure: B-09, "the home flight
   search says so when the flight feed fails" counted one error notice instead of two (the board preview below said
   "Loading"). Since round two a board already in flight for another component is not requested twice; when that
   shared request failed, only the component that sent it learned of it, and the other said "Loading" until the next
   30-second refresh (the search box likewise, when the preview had asked first). Reproduced every time by delaying
   the search's failing request by 3 s (`b09-race.mjs`, scratch): the preview "Loading" for more than 10 s, **3 of 3**.
   **Fix:** a record of the last failure per board and 30-second bucket, shared by every use of the hook: a page whose
   boards failed in someone else's request now says so at once (error, or stale with last-known rows); asking again
   ("Try again", or a new bucket) clears it, so every page that showed the failure shows "Loading" again; older
   buckets are dropped. After: both notices together at 3.1 to 3.4 s, **5 of 5**, the preview sending no request of
   its own; B-09 **99 of 100**; the full suite 676 / 0 / 30; 0.1 KB gzip on seven routes.
   The one remaining B-09 failure (phone, 1 in 100) is a different race in the test's last step: between the test
   removing its failing route and clicking "Try again" in the search's error notice, the search had already loaded
   results ("40 flights found"; a refresh, such as the 30-second one, landed in that window), so the notice it clicks
   had become a stale-data notice. Not changed (VA6 item 7).

Measured and **not fixed** here (VA6): the map with a route at 1440 (the polish's From field), the home at 1440 on a
slow CPU, TBT up on several pages, the zoom bar under the phone bar.

## VA4. Acceptance of the closing polish

| Source | Claim | Verified here | Verdict |
|---|---|---|---|
| Phone 1 | Concierge: compact header; question field and three suggestions on the first phone screen; "How answers are put together" as a native disclosure; privacy line visible; answer scrolls from "Answering for"; Malay axe fix | Field at y 533, three suggestions in view (screen); disclosure opened with axe 0 in 40 loads; Malay answer seen from "Menjawab untuk"; concierge shift 0; 4,222 → 3,654 px | **Accepted** (the `h1` now at x 220 / 72 after the tile: VA6 item 6) |
| Phone 2 | Map: phone view frames the places, 5:4 box, drawing y 418 to 702, zoom bar on the first screen; labels never cross the route; From and To show the whole name; 1440 unchanged | 418 to 702 and 423 to 842 measured; "Rows F and G" left out with the route at 390 and 1440 (ms); full names on two (en) and three (ms) lines; but the zoom buttons sit half under the phone bar, and the From field grows after hydration (CLS 0.044 / 0.052 at 1440) | **Accepted, with a regression recorded** (VA6 items 3 and 5) |
| Phone 3 | Each KLIA service page opens with its own photograph; parking keeps the aerial; lounges one photograph; the KLIA Ekspres card no longer repeats the train; other airports unchanged | Preloads and screens: `klia-ekspres`, `terminal-1-roof`, `nasi-lemak`, `terminal-1-canopy`, `taxiing-terminal-1`, aerial; 246 `<img>` (-4); `services-redesign2` passes; Penang and Kota Kinabalu bands as V2.3; credit pills 8.02:1 or more | **Accepted** |
| Phone 4 | 390 px lengths: corporate About 9,353, facilities 10,034; first answers, honesty labels and "Not published yet" stay visible; nothing hidden without JavaScript | Every figure reproduced to the pixel; the disclosures open without script (native `<details>`) and pass axe opened | **Accepted** |
| Phone, tests | Three specs changed for intended appearance changes, none loosened | Read (VA5) | **Accepted** |
| Phone, checks | 465 passed, 26 skipped, 1 failed (transport shift under 4 workers) | Cause found and fixed (VA3 item 1) | **Closed** |
| Perf 1 | 17 of 40 routes at 170 KB or less, none over 250; no `data-nimg` where `Photo` is used | 17 of 40 to the 0.1 KB; no `data-nimg` on 15 pages | **Accepted** (margins: help 169.8, guides hub 169.4) |
| Perf 2 | LCP not improved (about 3.0 s simulated; 1.9 to 2.1 s applied); one high-priority preload of the LCP photograph per photo-led page; phone renditions at 50 and 55 | 2.81 to 3.48 s (two sets), 1.95 to 2.07 s applied; one `fetchPriority="high"` preload on 11 of 11 photo-led pages; q50 and q55 URLs answer 200 | **Accepted** (not improved, as the log says) |
| Perf 3 | The board's Demo label decided by CSS; its test 300 of 300 after a recorded test change | 60 of 60 on builds 1 and 3 with 4 workers and in three full runs; the test change read (VA5) | **Accepted**; V6 item 2 closed |
| Perf, checks | Full suite 673 / 1 / 32; the failure B-09, 10 of 10 on repeat | B-09's cause found and fixed (VA3 item 2) | **Closed** |
| Both logs, clean-up | Build folders deleted; `tsconfig.json` and `next-env.d.ts` restored; the other engineer's server left alone | No `.next-*`; both files match V1's hashes; no listener on 3360 to 3380 | **Accepted** |

## VA5. Tests changed in this round, and why

- **No test was changed, skipped or deleted in this addendum**, and none was added.
- Read and checked, the polish's test changes:
  - `services-redesign2.spec.ts`: transport now checks the band shows `klia-ekspres` and that no option card carries a
    photograph (stricter than before), shops the band's `nasi-lemak`, lounges the canopy in the band and none in the
    panel. Intended appearance changes, each commented.
  - `guides.spec.ts` (D-02): below 768 px it opens "Show 2 more: Other" before looking for Fast Track; the Fast Track
    and "Not published" assertions are unchanged.
  - `layout-round4.spec.ts` (E-17): the facilities case opens `#kul-t1-fast-track`, so the card is in view on phones;
    the hand-off assertion is unchanged.
  - `flights.spec.ts` (`unlabelledInView`, the performance log): after each jump the helper waits for the page's
    `scroll` event (500 ms cap, only when the position changed), then two frames as before; the assertion is unchanged.
    It is the option V6 item 2 named; it changes when the test samples, not what it requires.
- None of them loosens an assertion.

## VA6. Open issues, ranked

"Team" = fixable by the delivery team. "Owner" = needs the owner's decision.

1. **The home at 1440 px moves on a slow CPU.** Team (the home's owner). With a 4x slower CPU the first paint comes
   while the hero's HTML is still being parsed; the hero's content is anchored to the bottom of the first screen, so
   as "Departing now" and the "What are you doing today?" switch are laid out, the headline and the search rise by
   about 350 px (`home-frames.mjs`, scratch): **CLS 0.04 to 0.44** in 12 loads, over the brief's 0.1 in 9. On a
   normal CPU it is 0 by day; late in the evening (this round's hour) "Departing now" briefly shows fewer than three
   rows while tomorrow's board loads and shrinks by 37 px (**0.042** English, 0.029 Malay; 0 with the clock at noon).
   Phones 0; Lighthouse (a phone) 0. Not measured this way since round five (0 then, before the redesign); the hero's
   layout is round seven's and this polish changed only how its photograph is written, so this is not attributed to the
   polish. Options: anchor the hero's words to the top from 1440 px with a fixed minimum height, or reserve the
   switch's and the panel's room before they are parsed; keep "Departing now" at three rows' height while tomorrow's
   board loads.
2. **LCP on photo-led first screens** (V6 item 1): home 3.48 / 3.04 s, KLIA 3.03 / 3.47, transport 3.33 / 3.03,
   parking 3.33 / 3.48, guides hub 2.81 / 2.94 (two sets); 1.95 to 2.07 s with applied slow-4G. Owner, then team: the
   performance log's section 2 explains why the simulation charges these pages for every byte before their first paint
   and what would move it (about 100 KB less before the paint, or text as the largest paint).
3. **The map with a route moves at 1440 when the From name wraps** (a regression of this polish). Team (the map's
   owner). The page is static, so its HTML shows "Choose a place"; after hydration the route from the address fills
   From and To, and the From field grows from one line to two (English) or three (Malay), pushing To and the
   step-free switch down 24 to 48 px: **CLS 0.0436 / 0.0525** at 1440 (V2.7: 0.0074), unthrottled too; 0.0036 at 390,
   where the fields are below the first screen. Under the brief's 0.1 and only for visitors who arrive with a route in
   the address. Options: reserve the field's lines from `lg` up; write the chosen names into the HTML (a dynamic render
   of this route, or a small script before hydration); or keep one line in the field and the full name under it.
4. **TBT up in this session**: KLIA 261 / 311 ms, the flight page 365 / 385, the board 222 / 255, the concierge 156 /
   169 (V2.5: 165, 263, 226, 77), with the same machine benchmark; the performance log's own final build measured the
   concierge at 174 and KLIA at 259, before this round's fixes. TBT 200 ms or less on 3 and 7 of 10 in two sets (V2.5:
   8). Team: profile KLIA, the flight page and the concierge in one quiet session before and after the polish.
5. **The map's zoom and pan bar is half under the phone bar** on the first phone screen (buttons y 765 to 809, the
   fixed bar from y 785): visible, usable after a small scroll. Team (design).
6. **The concierge's `h1` starts after its tile** (x 220 at 1440, x 72 at 390) where every other page's starts at x 148
   and 16 (V2.7's page-top contract). Owner (design) decides whether the tile counts as the start.
7. **B-09's retry step can miss its button** (1 in 100 here, VA3): the page may already have recovered between the
   test removing its failing route and the click. Team (the test's owner): click the retry of whichever feed notice
   the search shows, recorded as a test change; no product change needed.
8. **Carried over, not changed here:** the phone log's open items (the facilities filter bar at 1440, critique item
   13; the map's visual upgrade and route animation, items 5 and 25; transit 10,694 and parking 10,118 px on phones;
   the facilities band reads as sky at 390, a lower focal point in `images.ts`; the desktop concierge not centred);
   the performance log's thin margins (help 169.8, guides hub 169.4 KB; the next routes need the shell's airport data
   and tailwind-merge out of the client) and CSS 34.1 KB; V6 item 6 (the directory's LCP, the Langkawi sign, 1,320
   `$RC` reveals, the first AVIF encode, Kuching's 1,920 px hero, the owner's checks before launch, critique items 14,
   17 and 24); the 1440 px 404 loads' second console line (V2.2, VA2.2).

Closed in this addendum: V6 item 2 (the board's Demo label: CSS-driven, 120 of 120 here), V6 item 3 (17 of 40
routes at 170 KB or less), V6 item 4 in part (full place names; the route no longer crosses "Rows F and G", but item 3
above), V6 item 5 in part (six photographs, one on the lounges phone screen, About and facilities 31 to 38 % shorter),
the phone log's transport-shift failure and the performance log's B-09 failure (both causes fixed, VA3).

## VA7. How to reproduce

```bash
npx tsc --noEmit --incremental false && npx eslint . && npx vitest run && npm audit --omit=dev
rm -rf .next && NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100 &   # stop it by its process group afterwards
npx playwright test --trace off --workers=4 --output=<folder outside the repository>
npx playwright test e2e/polish-round5.spec.ts -g "the fare row does not move the page" --repeat-each=20 --workers=4 --trace off
npx playwright test e2e/handoffs.spec.ts -g "B-09" --repeat-each=30 --workers=4 --trace off
npx playwright test e2e/flights.spec.ts -g "every board row has a demo label in view" --repeat-each=10 --workers=4 --trace off
PATHS='/en/concierge,/en/kul/map?from=l5-kerb&to=g-gates-c,/en/kul/facilities,/en/corporate/about,/en' VIEWPORTS=phone,desktop CPU=4 \
  node scripts/qa/layout-shift.mjs http://localhost:3100 2 verbose
python3 scripts/qa/crawl-static.py http://localhost:3100 out/crawl-static.json && node scripts/qa/search-index.mjs
python3 scripts/qa/canonical.py http://localhost:3100 out/canonical.json /en/kul/flights/<id> /ms/kul/flights/<id> /en/kul/zzz /ms/kul/zzz /en/credits
python3 scripts/qa/rc-scan.py http://localhost:3100 out/rc-scan.json && node scripts/qa/first-load-js.mjs .next out/fljs.json
B=http://localhost:3100; LIGHTHOUSE_CLI=<separate install>/node_modules/lighthouse/cli/index.js node scripts/qa/lighthouse.mjs \
  docs/qa/lighthouse-redesign3 3 --diagnostics en=$B/en en-kul=$B/en/kul en-kul-map=$B/en/kul/map en-kul-transport=$B/en/kul/transport \
  en-kul-parking=$B/en/kul/parking en-guides=$B/en/guides en-concierge=$B/en/concierge en-help=$B/en/help \
  en-kul-flights=$B/en/kul/flights flight-page=$B/en/kul/flights/<id>
node axe-sweep.mjs $B out.json <390|1440> light,dark en,ms && node axe-open.mjs $B out.json
node photo-contrast-v2.mjs $B out.json <390|1440> light,dark,light-more,dark-more <the 48 paths of V2.3>
CPU=4 node transport-cls.mjs $B 4 pixel7 && FEED_DELAY=3000 node b09-race.mjs $B 5
```

The axe sweeps, the pixel check, the page-top, layout-shift, frame-trace and race probes, the image scan, the credits
and hreflang checks, the optimizer warm-up and the screen captures are in the session scratch folder
(`rd3-verify/scripts/`); they are not part of `scripts/qa/`.

Files changed in this addendum: `src/app/[lang]/[airport]/layout.tsx` (the header placeholder's touch height, VA3
item 1), `src/lib/providers/use-flight-feed.ts` (failures shared between the components waiting for a board, VA3
item 2), `docs/qa/lighthouse-redesign3/` (new: ten page summaries and one `_summary-*.json`) and this section. No test
was changed.

# Round nine: final verification

Owner: release and verification. Date: 4 December 2026 (checks 22:47 on 4 December to 01:18 on 5 December Kuala Lumpur
time, a weekday night, so the boards were thin late on). Scope: the closing fix (`docs/qa/fixes/closing-fix.md`: the
home on a slow CPU, the map's From field and controls, the concierge title, the facilities band, B-09), compared with
round eight's addendum (VA1 to VA7), and the final state of the product against the brief. Checked on production
builds of the current tree (`.next` deleted, then `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build`, served
by `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100`). Methods and scripts as in VA7 and
`scripts/qa/README.md`; the sections above are unchanged, and this round uses **N** for its sections.

A first attempt at this round (23 November, 00:24 to 02:12 Kuala Lumpur time on the 24th) stopped before writing
anything here. It left two things in the tree, both read and kept track of below: a change to
`src/components/home/notice-strip.tsx` (the closing fix's open item 1, commented "Verification round nine"; N3 item 3)
and ten Lighthouse summaries in `docs/qa/lighthouse-final/` measured on a build that its own change then replaced.
Those summaries were deleted and the folder measured again (N2.5). Everything below was measured in this session.

**Result.** The closing fix holds: its six items and the tests it added are accepted (N4), and its two
measurable open items are closed (the home's notice strip at 1024 to 1439 px, by this round's first attempt; first-load
JavaScript, 17 of 40 routes at 170 KB or less). Two defects were found and fixed: the ended Aerotrain notice's chip at
4.11:1 on the notices page (axe on 4 of 312 loads, then 0) and a focus test that pressed Enter before React had
attached to the link on this slower machine (a test precondition; 180 of 180). On the final build (build 2, left in
`.next`): tsc and eslint 0, vitest 626 of 626, `npm audit --omit=dev` 0; Playwright, 724 tests, the last full run
**693 passed, 31 skipped, 0 failed**, with one intermittent failure in an earlier run (the map test's axe
`target-size`, 4 of 40 repeated; N6 item 3); axe 0 on 39 page types in both languages, both themes and both widths; 0
of 4,480 text-over-photograph runs under 4.5:1; CLS 0.031 or less in 120 loads with a 4x slower CPU; 0 broken links;
canonical and hreflang 278 of 278; no `h1` revealed by `$RC`. Against the brief, accessibility, CLS, links and the
home's first-load budget are met; LCP (5 of 10 pages), Lighthouse performance 95 (4 of 10), TBT (2 of 10) and the lab
stand-in for INP (31 of 45 interaction runs over 200 ms, measured for the first time since the redesign) are not, and
task success cannot be measured in a prototype.

## Summary: the final state against the brief

| Brief target | Final state (build 2) | Met? |
|---|---|---|
| WCAG 2.2 AA, automated (axe: 0 violations) | axe **0** on 312 loads (39 page types x English and Malay x light and dark x 390 and 1440 px) and on 40 loads with 572 disclosures opened; 0 in the e2e suite but the map test's intermittent `target-size` (N6 item 3); Lighthouse accessibility **100** in every run | **Yes** (one intermittent test result open) |
| Text contrast 4.5:1, over photographs too | **4,480** pixel-checked runs on 48 pages x 4 themes x 2 widths, **0 under 4.5:1**, lowest 4.85:1; the ended-notice chip fixed (N3 item 1) | **Yes** |
| LCP 2.5 s or less (lab, Lighthouse mobile) | **5 of 10** pages (1.22 to 1.51 s); the five photo-led pages **2.89 to 3.35 s** | **No** (N6 item 1) |
| INP 200 ms or less (lab stand-in: interaction latency at 4x CPU; TBT) | Worst interaction at 4x CPU: **31 of 45 runs over 200 ms** (the header's airport switcher 288 to 480 ms, the home's journey-mode switch 224 to 368, the board 64 to 256); TBT 200 ms or less on 2 of 10 (167 to 500 ms) | **No** in the lab (N6 item 2) |
| CLS 0.1 or less | Lighthouse **10 of 10** (largest 0.005); 4x CPU, five pages at 1440 and 390: **120 of 120** (largest 0.031); the home at 1024 and 1280: 24 of 24 under 0.01; KLIA at 1024 up to 0.097 (N6 item 4) | **Yes** (KLIA at 1024 close) |
| Lighthouse performance 95 or more | **4 of 10** (map 95, concierge 96, help 96, board 95); others 86 to 93 | **No** (N6 items 1 and 2) |
| Lighthouse accessibility 95 or more | **100** on 10 of 10, every run | **Yes** |
| No broken internal links | **0 broken** of 1,280 links in the static HTML (468 pages), of 1,454 after hydration (287 pages) and of 470 search documents; 0 missing anchors | **Yes** |
| E-03 first-load JS: home 250 KB gzip or less, content pages 170 or less | Home **196.8**; 0 of 40 routes over 250; **17 of 40** at 170 or less (the corporate pages, guides hub, help, credits, terms) | Home **yes**; content pages **partly** |
| Canonical, hreflang, `h1` in the first flush | 278 of 278 self-canonical with `en` and `ms`; hreflang in the head 278 of 278; `h1` in a hidden segment 0 of 278 | **Yes** |
| Tests | tsc 0, eslint 0, vitest **626 of 626**; Playwright, 724 tests, three full runs: 692, 692 and **693 passed**, 31 skipped, **1, 1 and 0 failed** (the two timing results of N3; the last run on the final build clean); repeated: A-05 180 of 180, B-09 60 of 60, the map test 36 of 40 | **Yes**, with one intermittent test (N6 item 3) |
| Dependencies | `npm audit --omit=dev` **0**; with development packages 1 critical (`cross-spawn` under `eslint`, Windows only; N6 item 6) | **Yes** for the app |
| Mobile responsiveness | 0 px sideways scroll on all 312 axe-sweep loads (390 and 1440 px) and on the 15 screens; the e2e reflow tests pass; the phone bar clear of the map's controls at 390 x 844 (412 x 915: N6 item 8) | **Yes** |
| Operational data accuracy | Flights, gates, queues and alerts are demonstration data, labelled "Demo" where shown (prototype); the home's HTML shows an ended notice until the clock is read (N6 item 5) | **Not applicable** (prototype) |
| Critical task completion 95% or more; unaided task success 90% or more | Need real participants (QA report section 2) | **Not measurable in a prototype** |

## N1. Clean-up before the checks

- The machine had just been restarted (up 2 minutes): no node, Next.js, Playwright, Chromium or Lighthouse process, and
  `/proc/net/tcp` listed no listener on 3380 to 3395 or 3100 (only 2024 and two high ports outside this checkout), so
  no process group needed stopping.
- No `.next-*` folder existed. `tsconfig.json` and `next-env.d.ts` named only `.next` and matched the SHA-256 of V1
  (`bd034e40…`, `1862ac4b…`); copies were kept in the session scratch folder and compared after each build and at the
  end: identical. `tsconfig.tsbuildinfo` was not rewritten (`tsc --incremental false`).
- `.next` held the first attempt's last build (`HPu0gC-u0HofhSp4EYfxz`, 23 November). It was deleted and rebuilt
  twice: **build 1 `eha0SsqgYwSjcTlgRyFNu`** (the tree as found) and **build 2 `z7n3XEhNmKBMP1J5FiHO5`** (N3 item 1),
  **left in `.next`**; every check from 23:24 on ran on build 2.
- No `.data/` and no `test-results/` were in the folder. Playwright wrote to the session scratch folder; the
  `.data/metrics.json` the server wrote while serving was deleted at the end, with the server stopped by its process
  group.
- Lighthouse 13.6.0 was no longer installed outside the repository (the restart cleared `~/.cache`); it was installed
  again with `npm install --prefix ~/.cache/qa-lighthouse lighthouse@13.6.0`, as `scripts/qa/README.md` says. Nothing
  was added to `package.json`.
- **No git command was run.**
- This machine was slower than in round eight: a cold build took 133 s (round eight 43 to 44 s; build 2, warm, 49 s)
  and the whole suite 12.3 to 13.3 min with 4 workers (VA2.2 11.4 min), with a load average of up to 10 on 4 vCPUs
  during the runs. Both intermittent test results of N3 are timing-dependent.

## N2. Results

### N2.1 Static checks, unit tests and build

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors (`--incremental false`), on the tree as found and after each change |
| `npx eslint .` | 0 problems (no build folder other than `.next`) |
| `npx vitest run` | 44 files, **626 passed, 0 skipped** (as VA2.1 and the closing fix), before and after the N3 fix |
| `npm audit --omit=dev` | **0 vulnerabilities** |
| `npm audit` (with development packages) | **1 critical**, new since VA2.1 (0 then): `cross-spawn` 7.0.6, pulled in only by `eslint` 9.39.5, two advisories about spawning batch files **on Windows** (GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh). Not in the deployed app; not changed here (N6 item 6) |
| `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build` | Succeeds from clean, **0 warnings**, **366 static pages**, twice (133 s cold, 49 s warm) |

### N2.2 End-to-end and accessibility (production build, desktop 1440x900 and phone Pixel 7 390x844, `--trace off`, 4 workers)

| Run | Build | Tests | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|---|---|
| Full suite | 1 | 724 | 692 | **1** | 31 | 22:53 to 23:06, 13.0 min. Desktop `shell.spec` A-05 "focus lands on the new heading after /en" (N3 item 2) |
| A-05, `--repeat-each=10` | 1 | 60 | 57 | **3** | 0 | desktop: two from `/en`, one from `/en/guides` |
| A-05, `--repeat-each=30`, after the test change (N5) | 1 | 180 | **180** | 0 | 0 | |
| Full suite | 2 | 724 | 692 | **1** | 31 | 23:26 to 23:40, 13.3 min. Desktop `map.spec` "search a place…": axe `target-size` on the breadcrumbs' Home link (N3 item 4) |
| Map "search a place…", `--repeat-each=20` | 2 | 40 | 36 | **4** | 0 | the same axe result, desktop only |
| Full suite | 2 | 724 | **693** | **0** | 31 | 00:52 to 01:05 on 5 December, 12.3 min |
| B-09, `--repeat-each=30` | 2 | 60 | **60** | 0 | 0 | both projects (the closing fix's item 6) |

- **724 tests** (VA2.2: 706; the closing fix added 18: four home layout-shift tests, two map layout-shift tests and one
  phone-bar test, and two concierge title tests, each in both projects). The **31 skips** are VA2.2's 30 (compared by
  title and project) plus the new phone-bar test in the desktop project, which is written for the phone.
- **axe in the suite**: 0 violations in every run except the map test's intermittent `target-size` result (N3 item 4).
- **axe on every page type** (`axe-sweep.mjs` of V2.2, the flight page AK 6336 of 4 December): **39 page types x
  English and Malay x light and dark x 390 and 1440 px = 312 loads**. Build 1: **4 violations**, `color-contrast` on
  `/en/notices` and `/ms/notices` in the light theme at both widths (N3 item 1). Build 2: **0 violations**, 0 px
  sideways scroll, exactly one `h1` everywhere; 304 answered 200 and the 8 deliberate 404s 404. Console errors only on
  the 404 loads (a second line at 1440, as in VA2.2).
- **axe with every disclosure opened** (`axe-open.mjs`): concierge (before and after a first answer), facilities,
  corporate About and transit, 390 and 1440, light and dark, English and Malay: **40 loads, 572 disclosures opened, 0
  violations**, 0 console errors, 0 sideways scroll (VA2.2: 580; transit now has 6 disclosures, not 7, because the
  Aerotrain notice of 28 November to 1 December has ended and is no longer listed there).

### N2.3 Text over photographs (pixel check; `photo-contrast-v2.mjs` of V2.3, unchanged; build 2)

The 48 pages and four themes of V2.3 at 390 and 1440 px (384 loads; Kota Kinabalu's facilities in Malay as there).

| Pages (en and ms) | Runs | Under | Lowest at 390: light / dark / HC light / HC dark | Lowest at 1440: light / dark / HC light / HC dark |
|---|---|---|---|---|
| Home | 1,080 | **0** | 6.72 / 6.72 / 6.72 / 6.72 | **5.23** / 5.28 / 9.17 / 9.29 |
| KLIA, Penang, Subang overviews | 960 | **0** | 7.42 / 7.42 / 9.09 / 9.09 | 6.15 / 6.83 / 7.99 / 7.99 |
| Airports directory | 256 | **0** | 9.28 / 9.28 / 11.14 / 11.14 | 9.28 / 9.28 / 9.71 / 9.71 |
| Guides hub, three guides with a photograph | 912 | **0** | 6.86 / 6.86 / **4.85** / 7.79 | 6.47 / 6.47 / **4.85** / 7.86 |
| Corporate hub, about, network, business | 360 | **0** | 7.08 / 7.08 / 8.27 / 8.27 | 6.12 / 6.12 / 8.48 / 8.48 |
| Service pages with the place band (KLIA six, Penang three, Kota Kinabalu two) | 912 | **0** | **8.02** / 8.02 / 8.02 / 8.02 | 8.04 / 8.04 / 8.04 / 8.04 |
| Photo credits, My journey | 0 (no text over a picture) | 0 | | |

- **4,480 runs, 0 under the minimum, 0 under 4.5:1 counting large text; axe 0 and console errors 0 on all 384
  loads.** Lowest **4.85:1**, the guides hub's "Start here" / "Mula di sini" pill in high-contrast light (VA2.3 and
  V2.3: the same). In light and dark the lowest is now the home headline's gold second line at 1440, **5.23:1 to
  5.31:1** (VA2.3: 5.36:1; 61 px text, for which 3:1 would do, and above 4.5:1 all the same). The home has 1,080 runs
  (VA2.3: 1,076).
- The facilities band's credit pill after the closing fix's focal-point move (`terminal-1-roof` at y 0.8): **8.03:1 at
  390 and 8.99:1 at 1440**, as the closing fix says (8.03 / 8.99).

### N2.4 Links, search index, canonicals, `$RC`, images and credits (`scripts/qa/`; build 2; a fresh client address per request)

| Check | Result |
|---|---|
| Static HTML (`crawl-static.py`) | **278 sitemap URLs**, 468 pages, **1,280 unique links, 0 broken, 0 missing anchors, 0 redirected, 0 pages not 200** (as VA2.4) |
| Rendered in Chromium after hydration (`crawl-rendered.mjs`, clock 4 December 23:57, MH 2074 of 4 December saved) | **287 pages, 1,454 unique links, 933 targets, 261 fragment links, 0 broken, 0 missing anchors, 0 redirected** (the totals move with the hour's demonstration flights, as the README says) |
| Search index (`search-index.mjs`) | **470 documents**, 318 pages, 172 anchors, **0 broken, 0 missing** (as VA2.4) |
| Canonical and hreflang (`canonical.py`, plus AK 6336 of 4 December in both languages, `/en/kul/zzz`, `/ms/kul/zzz`, `/en/credits`) | **278 of 278** self-canonical with `en` and `ms`; exactly one canonical in the head, in the document and in the `Link` header; the extra paths the same (the 404s answer 404). Hreflang `en` and `ms` in the head **278 of 278** |
| `$RC` (`rc-scan.py`) | **`h1` in a hidden segment: 0 of 278**; no page without an `h1` in its HTML. Reveals **1,320** (as VA2.4) |
| Images in the server HTML (`img-scan.py`) | **140 of 278 pages** carry an `<img>`, **246** `<img>` elements, an image preload on **124 pages**, **669 distinct image URLs, every one 200 and `image/avif`**, all 30 files referenced (as VA2.4) |
| Credits (`credits-check.mts`) | `public/images`: **30 files, 12,004,275 bytes**, 30 entries, none missing either way; `/en/credits` and `/ms/credits` 200 with **30 thumbnails each** and every item complete; licences unchanged (CC BY-SA 4.0 x 17, 3.0 x 8, 2.0 x 1, CC BY 4.0 x 2, CC0 1.0 x 2) |

### N2.5 Lighthouse mobile (`scripts/qa/lighthouse.mjs --diagnostics`, Lighthouse 13.6, Moto G Power, simulated slow 4G, 4x CPU; 3 runs, median)

Build 2, 00:34 to 00:43 on 5 December Kuala Lumpur time, nothing else running (load average about 1), the optimizer
warmed first at three sizes (`warm.mjs`). Results in **`docs/qa/lighthouse-final/`** (ten page summaries and one
`_summary-*.json`; every page 3 valid runs; the first attempt's ten files, measured on a build since replaced, were
deleted first). A second set of the same ten pages followed at 00:43 to 00:52 (session scratch, not in `docs/`; the
parking page 2 valid runs), with today's AK 6336 (5 December) added. R8 = VA2.5 (`docs/qa/lighthouse-redesign3/`).
Lighthouse's CPU benchmark index: **1,375 to 2,374, median 1,870** (set 2: 1,206 to 2,523, median 1,939; VA2.5's
median 1,983), so this machine was a little slower and less steady than in round eight. KiB as in VA2.5.

| Page | Performance R8 → now (runs); set 2 | LCP R8 → now (runs); set 2; LCP element | TBT now (runs); set 2; R8 | CLS | KiB / requests R8 → now |
|---|---|---|---|---|---|
| `/en` | 87 → **86** (77/86/89); 92 | 3.48 → **3.04 s** (3.49/3.04/2.61); 3.18; the hero photograph | 348 (554/348/331); 115; 220 | 0 | 607 / 54 → 612 / 54 |
| `/en/kul` | 87 → **87** (87/89/81); 83 | 3.03 → **3.35 s** (3.35/3.03/3.63); 3.04; the hero photograph | 265 (252/265/371); 367; 311 | 0.004 | 611 / 50 → 616 / 50 |
| `/en/kul/map` | 94 → **95** (95/95/95); 95 | 1.36 → **1.37 s**; 1.37; the `h1` | 247 (247/253/241); 241; 273 | 0.004 | 574 / 42 → 581 / 42 |
| `/en/kul/transport` | 90 → **90** (89/90/92); 89 | 3.33 → **3.04 s** (3.04/3.04/3.05); 3.04; the band (`klia-ekspres`) | 226 (262/226/153); 247; 201 | 0 | 593 / 45 → 598 / 45 |
| `/en/kul/parking` | 89 → **88** (91/88/87); 92 | 3.33 → **3.33 s** (3.07/3.48/3.33); 3.04; the band | 198 (198/174/249); 191; 248 | 0.004 | 587 / 47 → 592 / 47 |
| `/en/guides` | 95 → **93** (93/91/94); 94 | 2.81 → **2.89 s** (2.81/3.10/2.89); 2.80; the hero photograph | 167 (172/167/137); 124; 110 | 0 | 555 / 46 → 560 / 46 |
| `/en/concierge` | 98 → **96** (96/90/98); 96 | 1.37 → **1.37 s**; 1.37; the privacy line ("Answers come from our verified content…") | 206 (206/393/167); 224; 156 | 0 | 514 / 39 → 519 / 39 |
| `/en/help` | 98 → **96** (97/95/96); 93 | 1.37 → **1.37 s**; 1.37 (one run 3.18); the lead paragraph | 230 (190/263/230); 257; 143 | 0 | 507 / 38 → 511 / 38 |
| `/en/kul/flights` (board) | 95 → **95** (90/95/95); 97 | 1.21 → **1.22 s**; 1.21; the first paint (text) | 266 (398/261/266); 205; 255 | 0.005 | 554 / 43 → 559 / 43 |
| Flight page (AK 6336, 4 December) | 90 → **87** (92/87/85); 88 | 1.51 → **1.51 s**; 1.52; the `h1` | **500** (342/500/598); 466; 385 | 0.001 | 652 / 50 → 668 / 51 |
| Flight page (AK 6336, 5 December; set 2 only) | 89 (82/95/89) | 1.52 s; the `h1` | 445 (691/251/445) | 0.001 | 657 / 50 |

- Against the brief: **LCP 2.5 s or less on 5 of 10** in both sets (map, concierge, help, board, flight page; as VA2.5),
  performance 95 or more on **4 of 10** (map 95, concierge 96, help 96, board 95; set 2: 3, help 93; VA2.5: 4),
  TBT 200 ms or less on **2 of 10** (parking 198, guides hub 167; set 2: 3, the home 115 too; VA2.5: 3 and 7), CLS
  0.1 or less on **10 of 10** (largest 0.005). **Accessibility 100 in every run**; best practices 96; SEO 66 to 69
  (`noindex`, by design).
- **LCP** on the five photo-led pages: 2.89 to 3.35 s here and 2.80 to 3.18 s in set 2 (VA2.5: 2.81 to 3.48 and 2.94
  to 3.48), each within its own runs' spread (the home 2.61 to 3.49 in one set). Observed in the browser the photograph
  paints with the first paint (239 to 366 ms). Unchanged in kind: the simulation charges these pages for the bytes
  before their first paint (VA6 item 2).
- **TBT**: medians 167 to 348 ms on nine pages, and **466 to 500 ms on the flight page** (VA2.5: 385 and 365; today's
  flight 445); single runs spread widely (in set 2, KLIA 313 to 612, the map 194 to 417, the board 185 to 412), with a lower and
  wider benchmark index than in round eight. The flight page's longest task is in a chunk every route loads (322 ms;
  232 in VA2.5) and its script bytes are +3.5 KiB, so the rise is not traced to a change in this round or the closing
  fix; VA6 item 4 stands (N6 item 2).
- Weight: +4 to +7 KiB on nine pages (CSS 34.1 → 34.3 KB gzip; first-load JS +0.2 KB on the home, +0.9 on the map,
  N2.6) and +16 KiB on the flight page (one more request of Lighthouse's "other" type, +11 KiB); requests unchanged
  elsewhere.
- **Interaction latency** (`scripts/qa/interaction-latency.mjs`, Pixel 7, 4x CPU, worst interaction per run; three
  sets of 3 at 01:07 to 01:12, the first just after a test run, the third with the load average under 1): board typing
  72/104/208, 240/88/224, 144/64/256; board direction 88/112/104, 104/96/144, 88/96/104; **home journey mode**
  232/240/288, 232/224/368, 288/312/312; **home airport switcher** 288/328/344, 384/296/296, 480/368/328; **KLIA
  switcher** 288/384/432, 312/376/400, 312/384/344. **31 of 45 runs over 200 ms** (round five, G2.6, before the
  redesign: 2 of 30; rounds seven and eight did not measure it). Every switcher and mode run is over. With every
  Event Timing entry (`inp-probe.mjs`, scratch): the switcher's click handler runs 136 to 173 ms and the rest of its
  280 to 368 ms is rendering what opens; with every `backdrop-filter` turned off it is the same (280 to 352 ms). The
  mode switch's handler runs 35 to 60 ms of its 184 to 392 ms. N6 item 2.

### N2.6 First-load JavaScript and CSS (`scripts/qa/first-load-js.mjs`, gzip KB; 40 page routes; framework 128.7)

- The closing fix's open item 2 (the module move not measured): **17 of 40 routes at 170 or less** again (VA2.6: 17;
  the closing fix's build 3: 15), as it expected: the ten corporate routes 167.9 to 168.3, about this prototype 168.1,
  the guides hub **169.4**, help **169.8** (build 3 of the closing fix: 170.2), credits **169.9** (170.3), the "not
  published" airports page 167.5, terms 164.6 and the catch-all 163.6. **Over 250: 0.** Builds 1 and 2 are identical
  to the 0.1 KB (N3 item 1 changes only class names).
- VA2.6 → now: home 196.6 → **196.8**, map 198.3 → **199.2** (the two map scripts now in the map's own chunk),
  concierge 185.0 → **185.0**, overview 196.5, board 202.2, flight page 203.0, My journey 224.0 (the largest; under
  250), transport 192.0, parking 190.7, shops and food 197.3, facilities and transit 183.4, lounges 180.7, search
  192.1, privacy 188.7, guide pages 171.2, notices 172.5, offline 172.0; the design-system reference page 218.5.
- CSS in the first load 34.1 → **34.3 KB** gzip (+0.2: the closing fix's and the notice strip's new classes; builds 1
  and 2 the same).
- Against E-03: the home **196.8 against 250**, met; content pages 170 or less on the 17 lightest routes, but not on the
  23 others (the guide pages 171.2, notices 172.5, the airport service pages 180.7 to 199.2): **partly met**, as in
  VA2.6.

### N2.7 Layout shift with a 4x slower CPU, page tops and the phone bar (build 2)

`cls5.mjs` (session scratch; the method of the closing fix's `home-cls.mjs`: every shift without recent input from
the start of the load until 4 s after `load`, CDP CPU throttling 4x, a fresh client address per load), Desktop Chrome
at 1440 x 900 and Pixel 7 at 390 x 844, the browser clock fixed by day (4 December 12:00) and by night (23:40) Kuala
Lumpur time, English and Malay, three loads each: **12 loads per page and width, 120 in all**, 00:13 to 00:27 on 5
December (the browser in the container's own time zone, UTC, as in the e2e suite).

| Page | 1440 x 900: English / Malay | 390 x 844: English / Malay | Over 0.1 |
|---|---|---|---|
| Home | **0 / 0 to 0.0012** (10 of 12 at 0) | **0 / 0.0046** | 0 of 24 |
| KLIA overview | 0.0030 to 0.0035 / **0.0312** | 0.0036 / 0.0067 | 0 of 24 |
| KLIA transport | 0.0006 / 0.0009 | 0.0036 / 0.0067 | 0 of 24 |
| Map with a route (`?from=l5-kerb&to=g-gates-c`) | **0.0006 to 0.0022 / 0.0009 to 0.0028** | 0.0036 / 0.0043 to 0.0067 | 0 of 24 |
| Concierge | **0 / 0** | **0 / 0** | 0 of 24 |

- **All 120 loads at 0.1 or less** (the brief's E-02); the largest is KLIA's overview in Malay at 1440, **0.0312** (N6
  item 4). FCP 204 to 628 ms with the slower CPU.
- **The home** (VA2.7: 0.25 to 0.44 at 1440; the closing fix: 0 in 12 of 12 at both widths): 1440 English 0 in 6 of 6,
  Malay 0 to 0.0012 (the header's buttons and the search panel's link, sideways, at 0.5 s); 390 English 0, **Malay
  0.0046 in 6 of 6**: the notice strip's notice text grows from two lines to three at about 3.7 s. The home's static
  HTML still shows the Aerotrain notice of 28 November to 1 December, which has ended; once the clock is read the
  strip shows the next notice (Kota Kinabalu's immigration check), a line longer in Malay at 390 (the same with the
  browser on the real clock; N6 item 5).
- **Mid widths, the home** (the closing fix's open item 1; the notice-strip change of N3 item 3), 1280 x 900 and 1024
  x 900, the same clocks and languages, 24 loads: **1280: 0 in 12 of 12** (closing fix: 2 of 12 over 0.01, max 0.011);
  **1024: 0.0011 to 0.0083, none over 0.01** (closing fix: 3 of 12 over 0.01, max 0.022). The 0.0011 is the
  service-status row settling at about 2.9 s; one load in each language adds 0.006 to 0.007 from the header's buttons
  at about 0.5 s.
- **The map's From field** (the closing fix's item 2; VA6 item 3): the field's shift at about 0.5 s is **0.0004 to
  0.0010** at 1440 (the closing fix: 0.0004 to 0.0009; VA2.7: 0.0436 / 0.0525), the rest the header's pill (0.0006 to
  0.0009) and, in one load, a 0.0016 move of the route's step chips.
- **KLIA's overview** on the same build, unthrottled, one load per case (`cls5.mjs` with `CPU=1`): with the browser in
  UTC, 1440 English 0.003 / Malay **0.031**, 1280 0.004 / **0.013**, 1024 **0.079 / 0.097**; with the browser in
  `Asia/Kuala_Lumpur`, 1440 0.0013 / 0.0017, 1280 0.0022 / **0.0115**, 1024 **0.054 / 0.0116**. Two causes, both in
  code this round and the closing fix did not touch (`src/components/airport/airport-header.tsx`,
  `src/components/common/local-time.tsx`, the section tab bar): the hero's clock adds "MYT (UTC+8)" after hydration
  when the visitor's time zone is not Malaysia's, which wraps the code / time / terminals / "All airports" row in Malay
  at 1440 and in both languages at 1024 (the hero grows 40 to 44 px); and at 1024 (English) and 1280 (Malay) the section
  tab bar under the hero wraps a tab to a second line after hydration (38 px). Measured for the first time; N6 item 4.
- **Page tops** (`page-tops-rd3.mjs`, 36 pages, AK 6336 of 4 December): the `h1` starts at **x 148 at 1440 and x 16 at
  390 on all 36 pages, the concierge included** (VA2.7: the concierge 220 and 72; the closing fix's item 4), the
  concierge's `h1` at y 187 (1440) and 169 (390). Service pages with a band: y 538 and 188, as VA2.7. The home's `h1`
  at y 163 at 1440 (the closing fix: 163). The map with a route: the drawing at **y 418 to 702 at 390 x 844** and 423
  to 842 at 1440 x 900, the "route continues" strip at y 771 and 903, as VA2.7 and the closing fix.
- **The phone bar** (`zoombar.mjs`, `focus-obscured.mjs`): on 390 x 844 the zoom and pan buttons sit at **y 715 to
  759** (bar 711 to 763), the phone bar from y 785, with and without a route and in Malay: 26 px clear (the closing
  fix's item 3; VA6 item 5). Tabbing through the map (107 and 118 stops) at 390 x 844 and 412 x 915: **no control
  obscured when focused**; at 412 x 915 with a route the strip's "To Gates" / "Ke Pintu" button (y 826 to 870) is
  crossed by the bar (y 856) at load, as the closing fix's open item 4 says.

### N2.8 Screens (`shots9.mjs`, build 2, session scratch)

Fifteen screens: the home at 1440 (English by night; Malay by day, dark), 390, 1280 x 720 and 1024 x 768; the map
with a route at 390 and at 1440 (Malay, dark); the concierge at 1440 and at 390 (Malay, dark); facilities at 390 and
at 1440 (dark); KLIA's overview at 1024 and at 1440 (Malay, dark); travel notices at 390 and at 1440 (Malay), whole
page. Each with
one `h1`, no sideways scroll, no broken image and no console error. Looked at: the notices page lists four notices
in effect, then the KLIA Ekspres fare announced for 1 January 2027, then the ended Aerotrain notice last, with its
"Ended" / "Tamat" chip at full strength and only its round badge faded (N3 item 1); the home at 1024 x 768 has its
notice on two lines beside "Getting to the airport" and "Terminal guidance", the services row below, all on the first
screen (N3 item 3); the concierge's title starts on the page's left edge under the breadcrumbs, the sparkle tile after
it (the closing fix's item 4); on the 390 x 844 map with a route the zoom and pan row sits above the phone bar.

## N3. Regressions and defects found, and what was done

1. **An ended notice failed contrast on the notices page (WCAG 1.4.3), fixed.** The Aerotrain notice of 28 November
   to 1 December ended on 1 December, so `/en/notices` and `/ms/notices` (the only pages that list ended notices)
   now show one, last. The compact list faded the whole ended row to 75% opacity, and its "Ended" / "Tamat" chip fell
   to **4.11:1** in the light theme: axe `color-contrast` (serious) on both languages at 390 and 1440 on build 1 (4 of
   312 loads), not seen before because no notice had ended. Fix (`src/components/airport/notice-list.tsx`): an ended
   notice is no longer faded as a whole, in the compact list and in the card list; its chip, the chip's icon and the
   order (ended notices last) say it has ended, and only the decorative round badge is faded (60%). Build 2: axe **0**
   on all 312 loads; the e2e notices tests pass; the screen in N2.8. Unit tests unchanged (626).
2. **`shell.spec` A-05 "focus lands on the new heading" failed once in the first full run, a test timing fix.** With 4
   workers on this slower machine the test pressed Enter on the page's link before React had attached to it, so the
   browser loaded the next page as a new document and focus stayed on its `body` (a probe: 4 of 24 loads under load
   were new documents; `--repeat-each=10`: 3 of 60 failed, desktop). The test waited for an idle network, which on
   this machine did not mean a hydrated link. It now waits for React to have attached to the link itself, as its
   neighbour A-03 already does (`waitForHydratedField`); **the assertions are unchanged** (N5). After the change: 180 of
   180 with `--repeat-each=30`, and 2 of 2 full runs on build 2. The product's own focus handling is unchanged and
   correct once hydrated.
3. **The home's notice strip at 1024 to 1439 px (the closing fix's open item 1), kept and verified.** The first
   attempt at this round changed `src/components/home/notice-strip.tsx` (commented "Verification round nine") and
   recorded nothing; this round read the change, kept it and measured it: from 1024 px the strip's two link columns
   have a floor just under their own width (English 14.2 and 13 rem, Malay 16 and 12.7 rem), so the notice column is
   final at the first paint. With 4x CPU: **1280 x 900 0 in 12 of 12** (the closing fix: 2 of 12 over 0.01) and **1024
   x 900 at most 0.0083, none over 0.01** (3 of 12 over 0.01, max 0.022); 1440 unchanged (0 to 0.0012). The four
   home layout-shift tests pass in both projects; the strip at 1024 x 768 in N2.8.
4. **The map test's axe scan fails intermittently on `target-size` (desktop), not fixed; open (N6 item 3).** "Search a
   place, read its details and get written directions to it" failed once in build 2's first full run (not in its
   second) and in **4 of 40** with `--repeat-each=20` (desktop only; a probe of the test's steps: 2 of 12 with four at
   once). "Route here" focuses
   the From field and the browser scrolls it into view; depending on timing the page ends at `scrollY` 126 or 171, and
   at 126 the breadcrumbs' Home link shows 7 px under the sticky section bar, which axe counts as a 24 px target
   mostly covered (serious). The link works and is never focused there; no test was changed. Not seen in VA2.2's
   runs; the closing fix changed the From field (its item 2), which is where the scroll is decided.

## N4. Acceptance of the closing fix (`docs/qa/fixes/closing-fix.md`)

| Item | Claim | Measured here (build 2 unless said) | Verdict |
|---|---|---|---|
| 1. The home on a slower CPU (VA6 item 1) | CLS 0 in 12 of 12 at 1440 and at 390, 4x CPU, day and night, both languages | 1440: 0 in 10 of 12, the other two 0.0004 and 0.0012 (Malay, the header's buttons and the search panel's link, sideways); 390: English 0 in 6 of 6, **Malay 0.0046 in 6 of 6** (the notice strip swaps the ended Aerotrain notice for a longer one; N6 item 5, not the closing fix's code); `h1` at y 163 at 1440; the four home tests pass | **Accepted** (all under the test's 0.01 and the brief's 0.1) |
| 2. The map's From field (VA6 item 3) | 0.0004 to 0.0009 at 1440 with a route (was 0.0436 / 0.0525) | The field's shift **0.0004 to 0.0010**; the page 0.0006 to 0.0028 at 1440 (the header's pill, the route's chips once), 0.0036 to 0.0067 at 390 | **Accepted** |
| 3. The zoom and pan bar and the phone bar (VA6 item 5) | Buttons at y 715 to 759 on 390 x 844, clear of the bar at 785; no focus obscured | **y 715 to 759**, bar from 785, with and without a route and in Malay; 0 focused controls obscured in 107 and 118 Tab stops at 390 x 844 and 412 x 915; the phone-bar test passes | **Accepted** |
| 4. The concierge title (VA6 item 6) | `h1` at x 148 / 16 | **x 148 / 16** (y 187 / 169), like the other 35 pages; screen in N2.8 | **Accepted** |
| 5. The facilities band (VA6 item 8) | The Terminal 1 canopies, not sky; credit pill 8.03:1 / 8.99:1 | The canopies (screen); the credit pill **8.03:1 at 390, 8.99:1 at 1440** | **Accepted** |
| 6. B-09's retry step (VA6 item 7), a test change | 100 of 100 | Every full run here (3 of 3, both projects) and **60 of 60** with `--repeat-each=30` | **Accepted** |
| 7. Tests added (9 x 2 projects) | No test skipped or deleted | 724 tests (706 + 18); 31 skips = VA2.2's 30 + the phone-bar test in the desktop project; every added test passes | **Accepted** |
| Open 1. The notice strip at 1024 to 1439 px | Not fixed | Fixed by this round's first attempt and verified here (N3 item 3): 1280 0 in 12, 1024 at most 0.0083 | **Closed** |
| Open 2. First-load JS after the module move | Expected 17 of 40 at 170 KB or less | **17 of 40**, help 169.8, credits 169.9 (N2.6) | **Closed** |
| Open 3. Skip links lose their padding | Open | Unchanged: `focus:not-sr-only` still in `skip-link.tsx` and `map-canvas.tsx` line 358 | **Open** (N6 item 7) |
| Open 4. Phone heights other than 844 | Open | Confirmed: at 412 x 915 with a route the strip's button (y 826 to 870) is crossed by the bar (856) at load; focus never obscured | **Open** (N6 item 8) |
| Open 5. Routes away from the drawn level; the header's pill | Open | The pill 0.0006 to 0.0009 at 1440 and 0.0036 / 0.0067 at 390 on every airport page measured | **Open** (low; N6 item 9) |
| Open 6. The hero's leftover room below the strip | A design check is due | Not changed; a design call, not judged here (the home at 1024 x 768 in N2.8) | **Open** (design; N6 item 9) |
| Open 7. VA6 items 2, 4 and 8 | Not in scope | LCP and TBT in N2.5 | **Open** (N6 items 1 and 2) |

## N5. Tests changed in this round

- `e2e/shell.spec.ts`, "A-05 focus after a client-side navigation" (its cases "focus lands on the new heading after
  /en" and after the other pages): before pressing Enter on the page's link, the test now waits for React to have
  attached to that link (`waitForHydratedField`, the helper A-03 uses), with a comment saying why (N3 item 2). Its
  steps and assertions are unchanged. No test was skipped, deleted or loosened; no test was added.

## N6. Open issues, ranked

"Team" = fixable by the delivery team. "Owner" = needs the owner's decision.

1. **LCP on photo-led first screens** (VA6 item 2, V6 item 1). Owner, then team. The five photo-led first screens
   paint their photograph at **2.89 to 3.35 s** (home 3.04, KLIA 3.35, transport 3.04, parking 3.33, guides hub 2.89;
   set 2 2.80 to 3.18) in Lighthouse's simulation, against 2.5 s; the other five pages 1.22 to 1.51 s. Performance 95
   or more on 4 of 10. The performance log's section 2 explains why the simulation charges these pages for every byte
   before their first paint and what would move it (about 100 KB less before the paint, or text as the largest paint);
   with applied slow-4G throttling they painted at 1.95 to 2.07 s in VA2.5 (not repeated here).
2. **Interactions and TBT over 200 ms in the lab** (VA6 item 4; the brief's INP). Team. `interaction-latency.mjs`
   (Pixel 7, 4x CPU; three sets of 3, the last on a quiet machine): **31 of 45 runs over 200 ms** (round five, before
   the redesign: 2 of 30; not measured in rounds seven and eight). Opening the header's airport switcher takes 288 to
   480 ms on the home and 288 to 432 on KLIA, the home's journey-mode switch 224 to 368, typing in the board's search
   64 to 256 and its direction tabs 88 to 144. A probe (`inp-probe.mjs`, scratch) puts the switcher's time about
   half in its click handler (136 to 173 ms of processing) and half in rendering what it opens; with every backdrop
   blur turned off it is the same (280 to 352 ms). TBT 200 ms or less on 2 and 3 of 10 in two sets (VA2.5: 3 and 7);
   the flight page **466 to 500 ms** (VA2.5: 365 and 385). Field INP cannot be measured in a prototype; these are
   lab risks. Team: profile the switcher's open, the journey-mode switch and the flight page's long task in one quiet
   session.
3. **The map test's axe scan fails now and then on `target-size`** (N3 item 4): once in build 2's first full run, 4 of
   40 repeated, desktop only. Team (the map's owner). After "Route here" the browser's own focus scroll decides where
   the page stops (`scrollY` 126 or 171 at 1440 x 900), and at 126 the breadcrumbs' Home link peeks 7 px out from
   under the sticky section bar. Option: when "Route here" moves focus to From, bring the route planner to a fixed
   place first (scroll it into view with the page's scroll padding, then focus with `preventScroll`), so the page
   always stops in the same place; then repeat the test 40 times. Until then the suite is not reliably green on a
   loaded machine.
4. **KLIA's overview moves after hydration from 1024 to 1440 px** (N2.7), measured for the first time: Malay at 1440
   **0.031** when the visitor's time zone is not Malaysia's (0.0017 when it is), and at 1024 **0.054 to 0.097**
   (English in Malaysia's time zone 0.054; Malay outside it 0.097, just under the brief's 0.1); Penang, Kota Kinabalu
   and Subang 0.055 to 0.057 at 1024 in English (the first attempt's figures, on the same airport code). Team (the
   airport header's owner). Causes: "MYT (UTC+8)" added to the hero's clock after hydration wraps the hero's row; one
   section tab wraps to a second line after hydration at 1024 (English) and 1280 (Malay). Options: keep the zone
   label's room in the HTML (or write "MYT" there and fill only the time), let "All airports" take its own line from
   `lg` up, and make the tab bar's first paint the width it will have.
5. **The home's static HTML shows a notice that has ended** (N2.7): the Aerotrain notice of 28 November to 1
   December is in the home's HTML (and the first paint) until the clock is read, then the strip shows Kota Kinabalu's
   notice; 0.0046 of layout shift at 390 in Malay, and a few hundred milliseconds of an out-of-date notice on a slow
   phone. By design the server does not read the clock; the HTML is from the build. Team (content and the strip's
   owner): rebuild when a notice ends, or leave notices whose end has passed at build time out of the HTML.
6. **`npm audit` (with development packages): 1 critical**, `cross-spawn` 7.0.6 under `eslint` 9.39.5 (Windows batch
   files; development only, not in the deployed app; `--omit=dev` 0). Team: update `eslint` when a release with a
   fixed `cross-spawn` is out, or pin it with an `overrides` entry.
7. **Both skip links lose their padding when shown** (the closing fix's open item 3): `focus:not-sr-only` resets it;
   the site's "Skip to main content" shows at about 149 x 25 px and the map's at 151 x 21. Team: add `focus:px-4
   focus:py-2.5` to both.
8. **Phone heights other than 844** (the closing fix's open item 4): at 412 x 915 with a route, the "To Gates" strip
   button (y 826 to 870) is crossed by the phone bar (y 856) at load; keyboard focus is never obscured. Team (design).
9. **Low:** the site header's airport pill moves 0.0006 to 0.0067 on every airport page (VA2.7); routes that start
   away from the drawn level add 0.005 to 0.006 at 1440; the hero's leftover room moved below the strip (the closing
   fix's open items 5 and 6; the last is a design call).
10. **Carried over, not changed here:** VA6 item 8 (the phone log's open items but the facilities band, now done; the
    performance log's thin margins: help 169.8, guides hub 169.4, credits 169.9 KB; CSS now 34.3 KB; V6 item 6; the
    1440 px 404 loads' second console line). The brief's task-success targets cannot be measured in a prototype.

Closed in this round: VA6 items 1, 3, 5, 6 and 7 (the closing fix, accepted in N4), the facilities band of VA6 item
8, the closing fix's open items 1 (the notice strip, N3 item 3) and 2 (first-load JS measured), and the ended notice's
contrast (N3 item 1).

## N7. How to reproduce, and the files changed

```bash
npx tsc --noEmit --incremental false && npx eslint . && npx vitest run && npm audit --omit=dev
rm -rf .next && NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100 &   # in its own process group; stop it by the group
npx playwright test --trace off --workers=4 --output=<folder outside the repository>
npx playwright test e2e/shell.spec.ts -g "A-05" --repeat-each=30 --workers=4 --trace off
npx playwright test e2e/map.spec.ts -g "search a place" --repeat-each=20 --workers=4 --trace off
npx playwright test e2e/handoffs.spec.ts -g "B-09" --repeat-each=30 --workers=4 --trace off
python3 scripts/qa/crawl-static.py http://localhost:3100 out/crawl-static.json && node scripts/qa/search-index.mjs
node scripts/qa/crawl-rendered.mjs --out=out/crawl-rendered.json --clock=<now, +08:00> --flight=<a flight of today>
python3 scripts/qa/canonical.py http://localhost:3100 out/canonical.json /en/kul/flights/<id> /ms/kul/flights/<id> /en/kul/zzz /ms/kul/zzz /en/credits
python3 scripts/qa/rc-scan.py http://localhost:3100 out/rc-scan.json && node scripts/qa/first-load-js.mjs .next out/fljs.json
B=http://localhost:3100; LIGHTHOUSE_CLI=<separate install>/node_modules/lighthouse/cli/index.js node scripts/qa/lighthouse.mjs \
  docs/qa/lighthouse-final 3 --diagnostics en=$B/en en-kul=$B/en/kul en-kul-map=$B/en/kul/map en-kul-transport=$B/en/kul/transport \
  en-kul-parking=$B/en/kul/parking en-guides=$B/en/guides en-concierge=$B/en/concierge en-help=$B/en/help \
  en-kul-flights=$B/en/kul/flights flight-page=$B/en/kul/flights/ak6336-20261204-d
node axe-sweep.mjs $B out.json <390|1440> light,dark en,ms && node axe-open.mjs $B out.json
node photo-contrast-v2.mjs $B out.json <390|1440> light,dark,light-more,dark-more <the 48 paths of V2.3>
CPU=4 node cls5.mjs $B out.json 3 1440,390 day,night en,ms && CPU=4 PAGES=/ node cls5.mjs $B out.json 3 1280,1024 day,night en,ms
CPU=1 PAGES=/kul [TZID=Asia/Kuala_Lumpur] node cls5.mjs $B out.json 1 1440,1280,1024 day en,ms
node page-tops-rd3.mjs $B out.json && node zoombar.mjs && node focus-obscured.mjs $B '<map paths>' 390x844,412x915
node scripts/qa/interaction-latency.mjs $B 3 && node inp-probe.mjs $B 3
```

The axe sweeps, the pixel check, `cls5.mjs`, the page-top, phone-bar, focus and interaction probes (`inp-probe.mjs`,
`home-ms-390.mjs`), the second Lighthouse set, the image scan, the credits and
hreflang checks, the optimizer warm-up and the screen captures are in the session scratch folder
(`close-verify/try2/scripts/`, from `rd3-verify/scripts/` and the closing fix's scripts); they are not part of
`scripts/qa/`.

Files changed in this round: `src/components/airport/notice-list.tsx` (an ended notice is not faded as a whole, N3 item
1), `e2e/shell.spec.ts` (A-05 waits for the hydrated link, N3 item 2 and N5), `src/components/home/notice-strip.tsx`
(the link columns' floors from 1024 px, made by this round's first attempt and kept, N3 item 3),
`docs/qa/lighthouse-final/` (new: ten page summaries and one `_summary-*.json`) and this section. `.next` holds build
2. No git command was run.

# Round ten: map, motion, logo and coming-soon pages

Owner: release and verification. Date: 5 December 2026 (checks 17:21 to 20:05 Kuala Lumpur time, a Saturday
evening). Scope: the client's four round-ten requests as built and logged in `docs/qa/fixes/`: **1** a smoother
Malaysia map (Natural Earth 1:10m coastlines; `round10-brand-map.md` section 3), **2** motion (`round10-motion.md`,
with Polish 0 to 3 after critique rounds 10-0 to 10-3), **3** the real Malaysia Airports logo (`round10-brand-map.md`
section 2) and **4** a page for every missing section: coming-soon pages at the real URLs, seven network pages and
the retired "not published" notice (`round10-pages.md`), compared with Round nine (N1 to N7). Checked on production
builds of the current tree (`NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build` into `.next`, served by
`TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100`). Methods and scripts as in N7 and
`scripts/qa/README.md`; this round numbers its items **R10-1** onwards.

**Result.** The four requests are delivered as logged and **accepted**, after two regressions from the polish
passes were fixed here in product code (R10-11: the home's type-size rule broken by the network map's labels, and the
header's airport button without a name before hydration; no test changed). Every airport x section URL in both
languages is a page (**702 of 702** answer 200, 538 of them coming-soon pages), the seven network pages answer in both
languages, the retired notice URL redirects, the logo and its ownership are on every page and credited, and the
motion hides nothing: complete under reduced motion, in print and without scroll-driven animations on all 180 loads,
the `h1` never animated. On build 2: **axe 0** on 464 loads (58 page types, coming-soon and network pages included,
both languages and themes) and on 40 loads with every disclosure open; text over photographs **0 under 4.5:1** in
10,322 runs, mid-animation included (lowest 5.23); **0 broken links** in both crawls; CLS **0.1 or less on all 168**
throttled loads; first-load JS within +1.4 KB of round nine. The final full suite: **716 passed, 47 skipped, 1
failed**, the map test's intermittent `target-size` of round nine (N6 item 3; 12 of 40 repeated with four workers, 0
of 20 with one; code unchanged since round nine). Open, ranked in R10-14: LCP over 2.5 s on photo-led pages and the
directory's TBT of 355 ms, the two intermittent tests, the critique's design items, KLIA's overview shift outside
Malaysia's time zone (as round nine), and 224 MB of static HTML.

## R10-1. Results against Round nine

| Check | Round nine (N2) | Round ten (build 2, final) |
|---|---|---|
| tsc, eslint | 0, 0 | **0, 0** |
| vitest | 44 files, 626 passed | **49 files, 662 passed**, 0 skipped |
| `npm audit --omit=dev` | 0 | **0** |
| `npm audit` (with development packages) | 1 critical (`cross-spawn` under `eslint`) | **1 critical, 1 low** (`cross-spawn` now 3 advisories; `minimatch` 11.0.6 to 11.0.9 under `@typescript-eslint/typescript-estree`, new) |
| `next build` | 366 static pages; 133 s cold, 49 s warm | **925 static pages**, 0 warnings; **48 s** cold (build 1), 29 s warm (build 2) |
| Static HTML in `.next` | (round-ten pages log: 348 files, 72.6 MB) | **907 files, 224.2 MB** |
| Playwright (4 workers, `--trace off`) | 724 tests: 693 passed, 31 skipped, 0 failed | **764 tests: 716 passed, 47 skipped, 1 failed** (the map test's intermittent `target-size`, N6 item 3: 12 of 40 when repeated with four workers, 0 of 20 with one) |
| axe sweep | 312 loads (39 page types), 0 violations | **464 loads (58 page types), 0 violations** |
| axe with every disclosure open | 40 loads, 572 disclosures, 0 | **40 loads, 572 disclosures, 0** |
| Text over photographs, settled | 4,480 runs on 48 pages, 0 under 4.5:1, lowest 4.85 | **6,494 runs** on 48 pages (light, dark) and 37 new hero pages (four themes), **0 under 4.5:1**, lowest **5.23** |
| Text over photographs, mid-animation | not measured | **3,828 runs** (first frame and halfway, 12 pages, light and dark, 390 and 1440), **0 under 4.5:1**, lowest **5.29** |
| CLS, 4x CPU | 120 loads on 5 pages, largest 0.031 | **168 loads on 7 pages** (the directory, a coming-soon page and a network page added), **0 over 0.1**, largest **0.034** (KLIA in Malay at 1440, as N6 item 4); the home 0 in 24 of 24 |
| Static link crawl | 278 sitemap URLs, 468 pages, 1,280 links, 0 broken | **292 sitemap URLs, 1,028 pages, 3,482 links, 0 broken**, 0 missing anchors, 0 redirected |
| Rendered crawl | 287 pages, 1,454 links, 0 broken | **301 pages, 1,791 links, 0 broken**, 0 missing anchors |
| Airport x section URLs (39 x 9 x 2) | 278 sitemap pages; missing sections 404 | **702 of 702 answer 200** (538 coming-soon pages) |
| Search index | 470 documents, 318 pages, 0 broken | **470 documents** (450 searchable, 20 gap templates), 674 pages, 172 anchors, **0 broken**; the 20 templates filled for 39 airports: 780 links, 0 broken |
| Canonical and hreflang | 278 of 278 | **292 of 292**, hreflang in the head 292 of 292 |
| `$RC` | `h1` hidden 0 of 278; 1,320 reveals | **`h1` hidden 0 of 292** and **0 of 538** coming-soon pages; 1,578 reveals on the sitemap pages |
| Credits | 30 files, 12.0 MB | **46 files, 14.6 MB**, 46 entries and thumbnails per language, Natural Earth and the logo credited |
| Lighthouse (10 pages, median of 3) | performance 95+ on 4 of 10, LCP 2.5 s or less on 5 of 10 | **12 pages**: performance 95+ on **5 of 12**, LCP 2.5 s or less on **5 of 12** (the same five; photo-led pages 3.03 to 3.77 s), TBT 200 ms or less on 11 of 12 on a machine 1.7 times faster; accessibility 100 in all 36 runs; **the directory 80, TBT 355 ms** |
| First-load JS, home | 196.8 KB gzip | **197.4** |
| Routes at 170 KB or less | 17 of 40 | **22 of 47** (the seven network pages at 165.0; help 170.2 and credits 170.3 now just over) |
| First-load CSS | 34.3 KB gzip | **37.5** |

## R10-2. Clean-up before the checks

- No process listened on ports 3380 to 3499 or 3100 (`/proc/net/tcp` listed only 2024 and two high loopback ports
  outside this checkout) and no `next`, Playwright, Chromium or Lighthouse process was running, so no process group
  needed stopping.
- No `.next-*` folder, no `.next` and no `.data/` existed. `tsconfig.json` and `next-env.d.ts` named only `.next`
  and matched the SHA-256 of N1 (`bd034e40…`, `1862ac4b…`); copies were kept in the session scratch folder and
  compared after each build and at the end: identical. `tsconfig.tsbuildinfo` was not rewritten (`tsc --incremental
  false`; its SHA-256 the same at the start and the end).
- With no `.next`, `tsc` first reported 28 errors (`LayoutProps`, `PageProps`: the route types Next.js generates);
  `npx next typegen` (the first step of the project's `check` script) generated them into `.next/types`, and `tsc`
  then reported 0. `.next` was then built twice: **build 1 `Az4pW-2smJeoGHItMyoIO`** (the tree as found) and **build
  2 `BeITRI65XRuMfqh-GxKur`** (R10-11 items 1 and 2), **left in `.next`**; every check from 17:39 on ran on build 2.
- A stale attempt at this round (scratch outputs from 14:11, before Polish 2 and 3 changed the tree) was set aside;
  nothing from it is used here.
- Lighthouse 13.6.0 is installed outside the repository (`~/.cache/qa-lighthouse`), as `scripts/qa/README.md`
  says. Playwright wrote to the session scratch folder. Nothing was added to `package.json`.
- **No git command was run.**

## R10-3. Static checks, unit tests and build

| Check | Result |
|---|---|
| `npx tsc --noEmit --incremental false` | **0 errors** (after `next typegen`, R10-2), on the tree as found, after each change and at the end |
| `npx eslint .` | **0 problems**, at the start and at the end (no build folder other than `.next`) |
| `npx vitest run` | **49 files, 662 passed, 0 skipped** (N2.1: 44 files, 626; the fix logs added 36 tests: five new files, and additions or deliberate changes in six others, R10-12), at the start and at the end |
| `npm audit --omit=dev` | **0 vulnerabilities** |
| `npm audit` (with development packages) | **1 critical, 1 low**, development only: `cross-spawn` 7.0.x under `eslint` (now three advisories: GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh and GHSA-w3gc-668g-rf8f, all about spawning on Windows) and, new, `minimatch` 11.0.6 to 11.0.9 under `@typescript-eslint/typescript-estree` (GHSA-3924-r96c-gp9w, low). Not in the deployed app (R10-14 item 9) |
| `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build` | Succeeds, **0 warnings**, **925 static pages** (N2.1: 366; the 538 coming-soon pages and 14 network pages are new). Build 1 from no `.next`: **48 s** (compile 8.7 s, 925 pages in 21.8 s). Build 2, warm: **29 s** (compile 1.4 s, pages 19.0 s). Static HTML **907 files, 224.2 MB** (the pages log: 72.6 MB before round ten; R10-14 item 8) |

This machine was faster and quieter than in round nine (N1: a cold build 133 s): load average 2 to 3 on 4 vCPUs
during the parallel scans, under 1 for Lighthouse and the layout-shift runs.

## R10-4. End-to-end and accessibility (production build, desktop 1440 x 900 and phone Pixel 7 390 x 844, `--trace off`, 4 workers)

| Run | Build | Tests | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|---|---|
| Full suite | 1 | 764 | 706 | **11** | 47 | 17:24 to 17:36, 11.9 min. **6** A-14 type-size tests (R10-11 item 1) and **5** axe `button-name` results on airport pages (R10-11 item 2) |
| The nine failing tests and the home's axe test, `--repeat-each=5` | 2 | 90 | **80** | **0** | 10 | 17:40 to 17:42, after both fixes; the 10 skips are `speed-round5`'s phone-only A-14 tests in the desktop project |
| **Full suite, final** | 2 | 764 | **716** | **1** | 47 | 19:40 to 19:52, 11.0 min. The 1: the map test's axe scan, `target-size` on the breadcrumbs' Home link under the sticky section bar (N6 item 3; R10-14 item 2). The same 47 skips as the first run (compared by title and project) |
| The map test, `--repeat-each=40`, desktop, 4 workers | 2 | 40 | 28 | **12** | 0 | 19:52 to 19:53; every failure the same `target-size` (round nine: 4 of 40, N6 item 3) |
| The same, 1 worker, `--repeat-each=20` | 2 | 20 | **20** | 0 | 0 | 19:55 to 19:57 |
| `polish-round10` "every hub line is drawn to its end" (`/en` and `/en/airports`, both projects), `--repeat-each=10`, 4 workers | 2 | 40 | 39 | **1** | 0 | 19:53 to 19:55; `/en/airports` on the desktop, lines `kul-lgk` and `kul-bki` short at the probe (Polish 2's open item; R10-14 item 2) |

- **764 tests** (N2.2: 724): the fix logs added `polish-round10.spec.ts` (4 tests) and `polish2-round10.spec.ts` (16),
  each in both projects. The **47 skips** are N2.2's 31 (compared by title and project) plus the 16 tests of
  `polish2-round10.spec.ts` in the phone project, which it skips by design (`test.skip(project !== 'desktop')`, "desktop
  widths").
- **axe on every page type** (`axe-sweep.mjs` of N7, extended; the flight page AK 6336 of 5 December): round nine's 39
  page types, the seven network pages (`/flights`, `/facilities`, `/map`, `/lounges`, `/shop-dine`, `/transport`,
  `/parking`) and twelve round-ten airport pages (eleven coming-soon pages across all eight sections that can be
  coming soon: `/kch/parking`, `/mzv/transport`, `/bbn/shop-dine` (a STOLport), `/lbu/transport`, `/szb/lounges`,
  `/mkz/flights`, `/twu/map`, `/tgg/facilities`, `/mkm/transit`, `/pkg/parking`, `/lgk/transport`; and Kuching's
  overview with its coming-soon cards) **x English and Malay x light and dark x 390 and 1440 px = 464 loads**, build 2,
  17:54 to 18:13: **0 violations**, 0 px sideways scroll, exactly one `h1` on every load; 456 answered 200 and the 8
  deliberate 404s (`/kul/zzz`) 404. Console errors only on the 404 loads (as N2.2).
- **axe with every disclosure opened** (`axe-open.mjs`, unchanged; the disclosures now open smoothly, the motion log's
  `disclose`): concierge (before and after a first answer), KLIA facilities, corporate About and KLIA transit, 390 and
  1440, light and dark, English and Malay: **40 loads, 572 disclosures opened, 0 violations**, 0 console errors, 0
  sideways scroll (as N2.2).
- **axe in the suite**: in the final run every test's axe scan passed but the map test's (`target-size`, above); build
  1's A-14 and `button-name` failures did not recur (80 of 80 runs in the repeat on build 2, its 10 skips by design, and every one in the final run).

## R10-5. Text over photographs (pixel check; `photo-contrast-v2.mjs` of N7 with two round-ten options; build 2)

The method of V2.3 (each text run's area captured with the text made transparent, its colour blended over each pixel,
the 1st percentile of the per-pixel ratios; 4.5:1, or 3:1 for large text). Two changes to the session copy
(`photo-contrast-r10.mjs`): the wait for images is capped at 5 s (the header's reversed logo is a hidden lazy image
that never loads; the motion log noted the same), and `ANIM` chooses the animation state measured: `end` (the
default) finishes every animation, a fraction pauses each finite animation at that point of its delay and duration;
`ANIM_RESTART=1` first restarts every CSS animation on the page, so the hero's settle and the reveals that already
played during the load are measured at that point too.

| Set | Loads | Runs | Under 4.5:1 | Lowest (where) |
|---|---|---|---|---|
| N2.3's 48 pages, light and dark, 390 and 1440, settled | 192 | 2,226 | **0** | **5.23** at 1440 (the home's gold headline line in Malay, 61 px; N2.3 5.23); at 390 **6.86** (the arriving guide) |
| New heroes: one page per distinct hero photograph of the coming-soon and network pages (35 photographs, found by reading the hero of all 269 coming-soon and 14 network pages) plus both shops-and-food network pages, 37 pages in both languages, **four themes** (light, dark, high-contrast light and dark), 390 and 1440, settled | 296 | 4,268 | **0** | **6.39** at 1440 (Mukah flights in Malay, the 21 px lead); 7.30 in the high-contrast themes; **7.29** at 390 (the KUL tile on the network pages) |
| Twelve pages with the round's motion over photographs (home, KLIA, KLIA transport and parking, the directory, guides hub, corporate, two coming-soon pages, two network pages, Labuan's map page on the aviation photograph), light and dark, 390 and 1440, paused at the first frame and halfway, as found after the load and scroll pass | 96 | 1,916 | **0** | 5.29 (the home headline at 1440) |
| The same, every animation restarted first (`ANIM_RESTART=1`): the hero at its starting zoom, card photographs not yet faded up, rows and cards held below their place | 96 | 1,912 | **0** | **5.41** halfway, 5.61 at the first frame (the home headline at 1440; the hero at its starting zoom) |

- **0 runs under 4.5:1 in any set; axe 0 and console errors 0 on every load** (680 loads). The photograph
  credits, My journey and the credits page have no text over a picture.
- The new heroes' lowest is the coming-soon lead in Malay at 1440 (6.39:1); every caption pill ("Illustrative
  photograph of the region…") 6.48:1 or more. The fix logs measured 6.31 (pages log) and 7.16 to 9.09 (Polish 3)
  with a different method (the 95th-percentile luminance of the box); this check found nothing lower than 6.39.

## R10-6. Links, section URLs, redirects, search index, canonicals, `$RC`, images and credits (build 2; a fresh client address per request)

| Check | Result |
|---|---|
| Static HTML, both languages (`crawl-static.py`) | **292 sitemap URLs** (N2.4: 278; the 14 network pages are new), **1,028 pages** reached by following every link (the coming-soon pages included), **3,482 unique links, 0 broken, 0 missing anchors, 0 redirected, 0 pages not 200** (N2.4: 468 pages, 1,280 links) |
| Rendered in Chromium after hydration (`crawl-rendered.mjs`, clock 5 December 19:00, MH 2074 of 5 December saved) | **301 pages, 1,791 unique links, 1,256 targets, 261 fragment links, 0 broken, 0 missing anchors, 0 redirected** (N2.4: 287 pages, 1,454 links) |
| Every airport x section URL (`sections-check.py`, session scratch: 39 airports from the directory x the overview and eight sections x English and Malay, redirects not followed) | **702 of 702 answer 200**, each with exactly one `h1` and none titled "Page not found". **538 are coming-soon pages** (269 per language, `data-coming-soon`), every one titled "…: coming soon" / "…: akan datang". Content per section (English): overview 39, flights 21 (18 coming soon), map, facilities, transport, parking and lounges 3 each, shops and food 1, transit 6 (Kuching, Langkawi and Subang keep their own transit page) |
| The seven network pages per language | **14 of 14 answer 200**, one `h1` each |
| The retired "not published" URL (`src/proxy.ts`) | **308** to the real page: `?airport=kch&section=parking` to `/en/kch/parking` (and `/ms/…`), `szb/parking` to `/en/szb/parking`, `lgk/transport` to `/en/lgk/transport`; an unknown section to the airport (`/ms/kul`); an unknown airport, or no parameters, to `/en/airports`. All 7 as `round10-pages.md` says |
| Typed-address shortcuts | **307**: `/en/contact` to `/en/help/contact`, `/ms/parkir` to `/ms/parking`, `/en/kul/arrivals` to `/en/kul/flights?dir=a` |
| Deliberate 404s | `/en/zzz/parking`, `/ms/zzz/transport`, `/en/zzz`, `/en/kul/zzz`: **404**. `/en/KUL` also 404 (the pages log's open item; R10-14) |
| Search index (`search-index.mjs`, changed here: R10-11 item 3) | **470 documents** (as N2.4): 450 page and anchor documents and 20 "not published" gap templates, which the engine fills with the airport a visitor asks about. **674 pages, 172 anchors, 0 broken, 0 missing**; the 20 templates filled for each of the 39 airports: **780 links, 0 broken** |
| Canonical and hreflang (`canonical.py`; plus AK 6336 of 5 December in both languages, `/en/kul/zzz`, `/ms/kul/zzz`, `/en/credits`, `/en/kch/parking`, `/ms/kch/parking`, `/en/bbn/shop-dine`, `/ms/mzv/transport`) | **292 of 292** self-canonical with `en` and `ms`; exactly one canonical in the head, in the document and in the `Link` header; the extra paths the same (the coming-soon pages are canonical to themselves; the 404s answer 404). Hreflang `en` and `ms` in the head **292 of 292** |
| `$RC` (`rc-scan.py`) | **`h1` in a hidden segment: 0 of 292**; no page without an `h1` in its HTML; reveals **1,578** (N2.4: 1,320 on 278). The 538 coming-soon pages (session scan): **0** with the `h1` in a hidden segment, the `h1` before the first hidden segment on all, 6 reveals each |
| Images in the server HTML (`img-scan.py`, with the coming-soon pages added) | **830 pages** (292 sitemap and 538 coming-soon), every one with an `<img>` and an image preload; **4,448** `<img>` elements; **1,193 distinct image URLs, every one 200 and `image/avif`**; all **46** files referenced (N2.4: 140 of 278 pages, 669 URLs, 30 files) |
| Credits (`credits-check.mts`, extended) | `public/images`: **46 files, 14,648,617 bytes** (the 14 MiB unit-test ceiling has 31 KB left; R10-14), 46 entries, none missing either way; `/en/credits` and `/ms/credits` 200 with **46 thumbnails each** and every item complete; licences CC BY-SA 4.0 x 23, 3.0 x 11, 2.0 x 3, CC BY 4.0 x 3, 2.0 x 3, CC0 1.0 x 3. **Natural Earth** (linked, public domain) and **the logo** (its source file linked, Malaysia Airports named as owner, the image shown) are credited on both pages, and the footer's trademark line is in both languages |

## R10-7. Lighthouse mobile (`scripts/qa/lighthouse.mjs --diagnostics`, Lighthouse 13.6, Moto G Power, simulated slow 4G, 4x CPU; 3 runs, median)

Build 2, 19:30 to 19:39, nothing else running (load average 0.3 to 1.2), the optimizer warmed first at three sizes
(`warm.mjs`). Results in **`docs/qa/lighthouse-round10/`** (twelve page summaries and one `_summary-*.json`; every
page 3 valid runs): N2.5's ten pages, the directory and one coming-soon page (Kuching parking). R9 =
`docs/qa/lighthouse-final/`. **Lighthouse's CPU benchmark index: 2,482 to 3,408, median 3,131** (N2.5: 1,375 to
2,374, median 1,870): this machine ran about 1.7 times faster than in round nine. TBT is the main thread's observed
long-task time multiplied by the simulated slowdown, so it falls on a faster machine; **TBT and the performance score
are not comparable with round nine's**, and the gains below are mostly the machine's. LCP is simulated from the
network and moves little.

| Page | Performance R9 → now (runs) | LCP R9 → now (runs); LCP element | TBT now (runs); R9 | CLS R9 → now | KiB / requests R9 → now |
|---|---|---|---|---|---|
| `/en` | 86 → **89** (81/89/91) | 3.04 → **3.33 s** (3.33/3.63/3.32); the hero photograph | 104 (447/104/86); 348 | 0 → 0 | 612 / 54 → 636 / 54 |
| `/en/kul` | 87 → **91** (93/91/90) | 3.35 → **3.47 s** (3.10/3.47/3.56); the hero photograph | 73 (68/73/97); 265 | 0.004 → 0 | 616 / 50 → 620 / 49 |
| `/en/kul/map` | 95 → **100** (100/100/100) | 1.37 → **1.36 s**; the `h1` | 46 (46/37/48); 247 | 0.004 → 0.003 | 581 / 42 → 593 / 42 |
| `/en/kul/transport` | 90 → **94** (94/94/91) | 3.04 → **3.03 s** (2.96/3.03/3.40); the page's photograph | 66 (105/66/59); 226 | 0 → 0 | 598 / 45 → 622 / 46 |
| `/en/kul/parking` | 88 → **93** (94/93/92) | 3.33 → **3.11 s** (3.10/3.11/3.33); the page's photograph | 43 (43/49/41); 198 | 0.004 → 0 | 592 / 47 → 605 / 47 |
| `/en/guides` | 93 → **93** (93/92/96) | 2.89 → **3.12 s** (3.12/3.32/2.80); the hero photograph | 43 (42/43/61); 167 | 0 → 0 | 560 / 46 → 581 / 46 |
| `/en/concierge` | 96 → **100** (100/100/100) | 1.37 → **1.36 s**; the privacy line | 48 (84/48/41); 206 | 0 → 0 | 519 / 39 → 539 / 39 |
| `/en/help` | 96 → **100** (100/100/100) | 1.37 → **1.36 s**; the lead paragraph | 78 (78/80/74); 230 | 0 → 0 | 511 / 38 → 532 / 38 |
| `/en/kul/flights` (board) | 95 → **99** (100/99/98) | 1.22 → **1.21 s**; the first paint (text) | 124 (73/124/145); 266 | 0.005 → 0.001 | 559 / 43 → 573 / 43 |
| Flight page (AK 6336; R9 of 4 December, now of 5 December) | 87 → **99** (99/99/99) | 1.51 → **1.51 s**; the `h1` | 85 (85/82/111); 500 | 0.001 → 0 | 668 / 51 → 671 / 50 |
| `/en/airports` (new in the set) | **80** (81/80/76) | **3.77 s** (3.77/3.77/3.78); a photograph (Lighthouse did not name the element; its phases show an image) | **355** (354/355/500) | 0 | 626 / 49 |
| `/en/kch/parking`, coming soon (new) | **94** (94/94/91) | **3.05 s** (3.05/3.04/3.48); the hero photograph | 46 (42/46/50) | 0 | 631 / 50 |

- Against the brief: **LCP 2.5 s or less on 5 of 12** (map, concierge, help, board, flight page: round nine's five;
  the seven photo-led pages 3.03 to 3.77 s), performance 95 or more on **5 of 12** (round nine 4 of 10), TBT 200 ms
  or less on **11 of 12** (round nine 2 of 10; the machine), CLS 0.1 or less on **12 of 12** (largest 0.003).
  **Accessibility 100 in all 36 runs**; best practices 96 on every page (as round nine; the logo adds no finding); SEO
  69 (`noindex`, by design).
- **LCP**: on round nine's five photo-led pages 3.03 to 3.47 s (round nine 2.89 to 3.35): the home +0.29 s, KLIA +0.12, the guides
  hub +0.22, transport −0.01, parking −0.22, each within or at the edge of its own runs' spread (the home 3.32 to 3.63
  now, 2.61 to 3.49 in round nine). Every page is heavier by 3 to 24 KiB: on the home the HTML +11 KB, images +22 KB
  (three requests where round nine had one), scripts −12 KB, fonts −4 KB (one file fewer), CSS +3 KB. N6 item 1 stands (R10-14 item 1).
- **The directory is the outlier**: performance 80, LCP 3.77 s and **TBT 355 ms on the fast machine** (the other
  eleven pages 43 to 124). Its longest task, 411 ms, is in the shared framework chunk at about 4.2 s (hydration), and
  style and layout take 822 ms of main-thread time (the home 1,240, the board 450). Redesign round 1c measured the
  same page at 85, 3.74 s and **TBT 201 ms on a slower machine** (benchmark about 2,100;
  `docs/qa/lighthouse-redesign1c/`), so its main-thread work has grown since; the round's network map (39 markers
  with codes, labels and routes) hydrates with the 39 cards. Open (R10-14 item 1).
- The coming-soon page (Kuching parking) is like the other photo-led service pages: 94, LCP 3.05 s (the hero
  photograph), TBT 46 ms.

## R10-8. First-load JavaScript and CSS (`scripts/qa/first-load-js.mjs`, gzip KB; 47 page routes; framework 128.7)

- **Over 250: 0.** **22 of 47 routes at 170 or less** (N2.6: 17 of 40): the seven network pages **165.0** each (new;
  less than the corporate pages), the ten corporate routes and about this prototype 168.3 to 168.6, the guides hub
  **169.8**, the "not published" page 167.9 (now only a redirect), terms 165.0 and the catch-all 164.0. **Help 170.2 and
  credits 170.3 crossed the line** (N2.6: 169.8 and 169.9; the logo component and shared code, +0.4 each).
- N2.6 → now, the routes measured in round nine: home 196.8 → **197.4**, map 199.2 → **199.9**, concierge 185.0 →
  185.5, overview 196.5 → 197.9, board 202.2 → 203.2, flight page 203.0 → 203.7, My journey 224.0 → 224.7 (the
  largest; under 250), transport 192.0 → 191.9, parking 190.7 → 191.4, shops and food 197.3 → 198.0, facilities 183.4
  → 184.0, transit 183.4 → 184.1, lounges 180.7 → 181.3, search 192.1 → 192.5, privacy 188.7 → 189.1, guide pages
  171.2 → 171.6, notices 172.5 → 173.0, offline 172.0 → 172.4, design system 218.5 → 218.9. **Largest growth 1.4 KB
  (the airport overview)**; every route within +1.4 KB. The airports directory, not listed in round nine (the brand
  log: 178.9 before the map work), is **180.8**.
- CSS in the first load 34.3 → **37.5 KB** gzip (+3.2: the motion system, the coming-soon and network page styles and
  the map's code and label rules; one 36.9 KB stylesheet and one of 0.6 KB).
- Against E-03: the home **197.4 against 250**, met; content pages 170 or less on 22 of 47 routes, not on the 25 others
  (the guide pages 171.6, notices 173.0, help 170.2, credits 170.3, the airport service pages 181.3 to 199.9):
  **partly met**, as in N2.6.

## R10-9. Layout shift with a 4x slower CPU (build 2)

`cls5.mjs` of N7 (session scratch; every shift without recent input from the start of the load until 4 s after `load`,
CDP CPU throttling 4x, a fresh client address per load), Desktop Chrome at 1440 x 900 and Pixel 7 at 390 x 844, the
browser clock fixed by day (5 December 12:00) and by night (23:40) Kuala Lumpur time, English and Malay, three loads
each, the browser in the container's time zone (UTC, as in N2.7 and the e2e suite): **seven pages, 24 loads each, 168
in all**, 19:06 to 19:22, nothing else running. N2.7's home, KLIA, KLIA transport and map with a route, and new: the
directory, a coming-soon page (Kuching parking) and a network page (`/parking`).

| Page | 1440 x 900: English / Malay | 390 x 844: English / Malay | Over 0.1 | N2.7 (1440; 390) |
|---|---|---|---|---|
| Home | **0 / 0** | **0 / 0** | 0 of 24 | 0 / 0 to 0.0012; 0 / 0.0046 |
| KLIA overview | 0.0023 / **0.0307 to 0.0342** | **0 / 0** | 0 of 24 | 0.0030 to 0.0035 / 0.0312; 0.0036 / 0.0067 |
| KLIA transport | 0.0004 / 0 to 0.0006 | 0 / 0 to 0.0043 (5 of 6 at 0) | 0 of 24 | 0.0006 / 0.0009; 0.0036 / 0.0067 |
| Map with a route (`?from=l5-kerb&to=g-gates-c`) | 0.0004 / 0.0006 | **0 / 0** | 0 of 24 | 0.0006 to 0.0022 / 0.0009 to 0.0028; 0.0036 / 0.0043 to 0.0067 |
| Airports directory (new) | 0 / 0 to **0.0106** (5 of 6 at 0) | 0 / 0 | 0 of 24 | not measured |
| Kuching parking, coming soon (new) | 0 to 0.0017 / 0.0006 | 0 / 0 | 0 of 24 | new page |
| Parking network page (new) | 0 to 0.0016 / 0 | 0 / 0 | 0 of 24 | new page |

- **All 168 loads at 0.1 or less** (the brief's E-02); **119 at 0**; 7 over 0.01: KLIA's overview in Malay at 1440 (6 of
  6) and one directory load. FCP 148 to 580 ms with the slower CPU. The new pages add nothing: the coming-soon and
  network pages move only by the header's airport pill or the top utility bar's links, sideways, at 1440 (0.0006
  to 0.0017), 0 at 390.
- **Better than round nine at 390 on every page**: the home in Malay **0.0046 → 0** (6 of 6; the ended notice no
  longer opens the home, Polish 1 item 8, R10-14's closing line), KLIA 0.0036 / 0.0067 → 0 / 0, the map 0.0036 /
  0.0067 → 0 / 0; the header pill's move on airport pages (N6 item 9) is down to 0.0004 to 0.0006 at 1440 and one
  load of 0.0043 at 390 (KLIA transport in Malay; Polish 3 measured the same 0.0043).
- **KLIA's overview in Malay at 1440: 0.0307 to 0.0342**, as round nine (0.0312) and for the same reason (N6 item 4,
  carried as R10-14 item 7): at about 2.1 to 2.7 s, as the page hydrates, the hero's clock adds "MYT (UTC+8)" because
  the browser is not in Malaysia's time zone, the code / time / terminals row wraps in Malay and the hero grows 40 px,
  moving the section tabs and the band below (`div.relative.overflow-hidden` 461 → 501 px).
- **The directory** (new in this set): one load of 12 in Malay at 1440 **0.0106**, the rest 0; 24 more loads at 1440
  (19:22 to 19:25): 19 at 0, the others **0.0006 to 0.0045** (one the header's buttons), all in the first 0.35 to
  0.6 s. A probe names the source: the mosaic's lead card (KLIA), whose text block settles about 50 to 100 px lower (Polish 3 measured 0 / 0).
  Its terminal links stay (both in the HTML and after hydration). Small, under the brief's limit by a factor of ten;
  not traced further (R10-14 item 7).
- **KLIA's overview at three desktop widths**, unthrottled, one load per case (N2.7's method), 19:24 to 19:26: with the
  browser in UTC, 1440 English 0.0019 / Malay **0.0301**, 1280 0.0024 / **0.0112**, 1024 **0.0775 / 0.090** (N2.7:
  0.003 / 0.031, 0.004 / 0.013, 0.079 / 0.097); with the browser in `Asia/Kuala_Lumpur`, 1440 0.0007 / 0.0008, 1280
  0.0009 / 0.0096, 1024 **0.0525** / 0.0087 (N2.7: 0.0013 / 0.0017, 0.0022 / 0.0115, 0.054 / 0.0116). Polish 3's
  "UTC+8" placeholder took a little off where the visitor is in Malaysia's zone; the two causes of N6 item 4 remain:
  the zone label added after hydration when the visitor is elsewhere (the hero grows 40 px), and a section tab that
  wraps to a second line after hydration at 1024 in English and 1280 in Malay (38 px).

## R10-10. Motion: reduced motion, no scroll-driven animations, print (`motion-states.mjs`, session scratch; build 2)

Eighteen pages (the home in both languages, KLIA, its board, its map with a route, KLIA transport, KLIA facilities in
Malay, a flight page, the directory, two coming-soon pages (Kuching parking; Bario transport in Malay), two network
pages (parking; flights in Malay), the concierge, guides hub, corporate hub, help and notices) at 1440 x 900 and 390 x
844, each in five states, one fresh browser context per load (**180 loads**):

- **reduce-system**: the system's `prefers-reduced-motion: reduce`; **reduce-site**: the site's own Display setting
  (stored preference, `data-motion="reduce"`), the system at no preference; **print**: print media;
- **nosupport**: motion allowed, but every `@supports (animation-timeline: view() | scroll())` made false by rewriting
  the page's CSS as it is served (the inlined styles in the HTML and the stylesheet), as a browser without
  scroll-driven animations (Firefox today) reads it. Chromium's own flags cannot turn the feature off (tried; `CSS.supports`
  stays true). The replacement is an invalid value: a first attempt used a dashed function, which Chromium takes as a
  custom function whose validity is deferred, so the condition stayed true (every reveal still waited); that run was
  discarded and the check made to fail when the reveals' trigger animation still exists;
- **motion**: motion allowed and supported, measured at rest without scrolling and again after a scroll pass and
  2.5 s, which is taken as the page's **settled state**.

For each load: every element with a motion class (`hero-settle`, `draw-in`, `answer-rise`, `arrive-flip`,
`bubble-in`, `unfurl`, `route-draw`, `stagger-in`, `reveal-group` and its children, `reveal-scope`, `reveal-photo`,
`reveal-rule`, the network map's lines and markers) not at its final state (a transform, translate or scale, opacity
under 1, a clip-path or a dash offset), every text element with an effective opacity under 1, the `h1`'s state, and
every animation seen on the way with the properties it animates. A state is complete when it has nothing that the
settled state does not have (numbers in text, such as the board's live counts, normalised).

| State | Loads | Complete (as the settled state) | `h1` not final | Finite animations present |
|---|---|---|---|---|
| reduce-system | 36 | **36** | 0 | 1 load (KLIA facilities in Malay at 390: 6 colour transitions of 0.01 ms, not yet run; the page complete) |
| reduce-site | 36 | **36** | 0 | the same load |
| print | 36 | **36** | 0 | 0 |
| nosupport, at rest | 36 | **36** | 0 | (the page-open motion only: hero settle, hairline, fares card) |
| nosupport, after a scroll pass | 36 | **36** | 0 | |
| motion, at rest (no scroll) | 36 | (by design: content below the fold waits) | **0** | |

- **Every page renders complete without motion**, from either preference source and in print, and **no animation
  hides content where scroll-driven animations are not supported**: with the CSS rewritten, the reveals do not apply
  at all and every page is at its final state from the first frame; nothing waits for a scroll.
- With motion allowed and no scrolling, what waits for its reveal is only below the fold (0 to 96 elements per page:
  the home 93 to 96, the network pages 63 to 89, the directory 62, KLIA 22) and it waits **in place, at full colour**:
  held 1.75 rem lower, hairlines not yet drawn, card photographs not yet faded up. **No text faded**: in all 180 loads
  no animation set the opacity of an element with text (the opacity animations seen are on photographs, the header's
  bar layer, the board's live ring, the map's markers and the loading shimmer), and no text had an effective opacity
  under 1 that the settled state does not have. The map's codes are uncovered by `clip-path`, at full colour.
- **The `h1` is never animated**: on all 180 loads it is at opacity 1, untransformed and visible from the first
  measurement, and no animation targets it or an ancestor of it (0 of 180). With `$RC` it is never in a hidden segment
  (R10-6).
- Under reduced motion only these keep running, none hiding anything: the scroll-linked header bar over the home's
  hero (it switches at the first pixel instead of fading, as `site-header.tsx` says) and the board's demonstration
  label (a scroll-linked visibility switch, round eight). In print the live status rings loop (decorative).

## R10-11. Regressions and defects found, and what was done

1. **The network map broke the home's type-size rule (A-14, at most 8 sizes), fixed.** Build 1's first full run
   failed `access-round6` "at most 8 type sizes on the home with a saved flight" (390 and 1440, both projects) and
   `speed-round5` "/en and /ms use at most 8 type sizes on a phone": **10 sizes** instead of 8. The home's network
   band draws the five gateway labels and the codes in drawing units (`--nm-px`), so their computed sizes were off the
   type scale and differed between the two panels: 15.456 and 14.8615 px at 1440, 12.3648 and 23.184 px at 390 (the
   directory had four such sizes). Introduced by the polish passes' map labels and codes; their e2e runs did not
   include `access-round6` or `speed-round5` (the brand and map pass's run did, and passed). Fix
   (`src/app/globals.css`, network map sizing; `src/components/airport/network-map.tsx`): a label's and a code's font
   size is now 13 px (the scale's smallest size) and it is scaled about its own anchor (`scale` with
   `transform-box: view-box`, `transform-origin` the anchor, set per text in the component) to exactly the size on
   screen it had (12 and 10 px at each container band's lower edge; a new `--nm-k`, drawing units per screen pixel,
   beside each band's `--nm-px`); the halos keep their width. Checked: every label's box on screen **unchanged to the
   pixel** on `/en`, `/en/airports` and `/en/parking` at 1440, 1280, 1024 and 390 (before and after, 12 cases), every
   map text computed at 13 px; the A-14 tests 30 of 30 with `--repeat-each=5` (and their 10 skips by design); the round-five label tests, the
   map unit tests and `polish-round10` pass; the motion check (R10-10) sees the labels' scale as their final state.
2. **The header's airport button had no name before hydration (axe `button-name`, critical), fixed.** Five axe
   results in build 1's full run, all on airport pages and all `button-name` on the header's airport switcher
   (`guides` "another airport gets an honest page", `smoke` "an airport page" in both projects and "a
   directory-only airport page", `map` "an airport without a map"). Polish 2 (item 8) made the button's first paint
   show the airport (`route-airport-chip.tsx`: the code and short name drawn by `::before` and `::after`) and removed
   its "Choose airport" words with `display: none` until the airport is set; when axe scanned before hydration, which
   a loaded machine makes likely, the button had no text that axe reads. Fix: the words stay in the button, visually
   hidden instead of removed, so the name before hydration is what it was before Polish 2; the first paint is
   unchanged (the code and name). Checked: axe **0** on 14 airport-page loads with the page's scripts blocked (the
   state axe met), the button's text "Choose airport" / "Pilih lapangan terbang"; the four tests and the home's axe test 50 of 50
   with `--repeat-each=5`; `polish2-round10` "the header names the airport of the page without scripts" passes.
3. **The search-index check counted the new "not published" templates as broken links; the check was fixed, not
   the product.** Round ten's gap documents (`gap-section:` ids, 20 over both languages) carry `/{airport}/parking`
   and the like, which the search engine fills with the airport the visitor names (`src/lib/search/engine.ts`);
   requested literally they 404 (10 "broken" in the first run). In round nine they pointed at the notice page, which
   answered 200 whatever the airport, so the check passed without testing anything. `scripts/qa/search-index.mjs` now
   fills each template with all 39 airports from the directory and checks those links (780, 0 broken); every other
   document is checked as before (comment "Round 10 (verification)" in the script).

No product test was changed, skipped or loosened in this round. Builds 1 and 2 differ only by items 1 and 2.

## R10-12. Tests changed in round ten, checked against the fix logs

Every e2e spec and unit test file was compared with round nine's commit (`4f9a54d`), read from the object store
without running git. Each change of an asserted behaviour is listed in a fix log, and each matches the client's
request:

| Test | Change | Fix log | Matches the request? |
|---|---|---|---|
| `e2e/map.spec.ts`, status test | Every airport x section pair 200 (was: missing pairs 404 "Page not found"); coming-soon titles; more than 200 coming-soon pages; `/en/zzz/parking` still 404 | `round10-pages.md` | Yes (4: "make the pages", no broken links). Not loosened: it now checks 702 URLs for 200 where it checked 404s |
| `e2e/shell.spec.ts` A-05 and A-07 | The home's "Shops and food" tile → `/en/shop-dine` (focus assertions unchanged); Subang's parking tile "coming soon" → `/en/szb/parking` | `round10-pages.md` | Yes (4) |
| `e2e/ask-round6.spec.ts` (gap results) | The gap result's link is the real page (`/en/kch/parking`, `/en/lgk/transport`, `/ms/kch/parking`) | `round10-pages.md` | Yes (4) |
| `e2e/services-redesign2.spec.ts` | KLIA transport's band photograph is the Terminal 1 airfield (was the cab glass); the same assertions | `round10-motion.md`, Polish 2 | Yes (the critique's request behind 2 and 4; equally strict) |
| `src/components/shell/sections.test.ts` | Every section link is the section's own URL; Subang `/szb/parking`; no airport → the network page; the 308 target | `round10-pages.md` | Yes (4); stricter (more assertions) |
| `src/lib/search/search.test.ts` | Gap hrefs `/kch/parking`, `/lgk/transport` (titles unchanged) | `round10-pages.md` | Yes (4) |
| `src/lib/i18n/i18n.test.ts` | `comingSoonPages: []` in the reader map (required by its type) | `round10-pages.md` | Yes (no assertion weakened) |
| `src/content/images.test.ts` | New files and licences; no author ending in "…" (stricter) | brand-map, Polish 0 to 3 | Yes |
| `src/components/airport/network-map.test.ts` | Additions only (coastline, islands, markers on land, routes) | `round10-brand-map.md` | Yes (1) |
| `src/components/coming-soon/coming-soon-photos.test.ts` | Kuantan and Tioman on their own shores, Alor Setar on Kedah's rice fields; Kota Kinabalu's card `mount-kinabalu`; every section's card | `round10-motion.md`, Polish 3 | Yes (4; the critique's issues 2 and 4) |
| `src/components/home/preview-filter.test.ts` | Additions (`previewSpread`) | Polish 3 | Yes |

New: `e2e/polish-round10.spec.ts`, `e2e/polish2-round10.spec.ts`, `coming-soon-model.test.ts`,
`network-map-codes.test.ts`, `shortcut-redirects.test.ts`, `notice-views.server.test.ts` and the photographs test above.
No test was skipped (the only new skip is `polish2-round10`'s project condition, by design), deleted or loosened.

## R10-13. Acceptance of the round-ten fix logs

| Log and claim | Measured here (build 2) | Verdict |
|---|---|---|
| Pages (request 4): every airport x section URL a page; 269 coming-soon pages per language; the notice URL 308s; shortcuts 307; 1,028 pages, 0 non-200 | **702 of 702** 200, **538** coming-soon pages, one `h1` each, titled "coming soon"; the 7 redirects and 3 shortcuts as logged; the static crawl **1,028 pages, 0 broken**; the 14 network pages 200; axe 0 on 11 coming-soon pages and the 7 network pages in both languages, themes and widths | **Accepted** |
| Pages: first-load JS of the network pages 165.0, less than the corporate pages | **165.0** each | **Accepted** |
| Pages: static HTML 907 files, 211.4 MB | **907 files, 224.2 MB** now (Polish 1 to 3 added to the shared shell since) | **Accepted**; the growth is an open item (R10-14 item 8) |
| Brand (request 3): the official logo everywhere the brand appears; ownership stated; credits | The logo, its source and Malaysia Airports as owner credited on `/en` and `/ms/credits`; the footer's trademark line in both languages; `platform` (manifest, icons, OG) and the header tests pass; axe 0 on 464 loads; Lighthouse best practices 96 on all 12 pages (as round nine) | **Accepted** |
| Map (request 1): Natural Earth 1:10m coastlines, one scale for both panels; credited | Natural Earth credited (linked, public domain) on both credits pages; the map unit tests (islands, markers on land, routes, path bytes) pass; the directory's HTML carries no coastline (the static file) | **Accepted** |
| Motion (request 2): CSS only; compositor properties; text never fades; nothing hidden before it plays; reduced motion, print and Firefox get the final state; the `h1` is not animated | R10-10: **complete in every state on 180 loads**, 0 opacity animations on text, the `h1` never animated, every animated property a transform, translate, scale, opacity (photographs and marks), clip-path or dash offset; no layout animated (CLS R10-9) | **Accepted** |
| Polish 3: first-load JS (home 197.4, airports 180.8, overview 197.9, parking 191.4, notices 173.0) | **The same to the 0.1 KB** | **Accepted** |
| Polish 3: CLS with 4x CPU, worst 0.0043 on 12 pages | On the pages and languages it measured the same or lower (KLIA transport in Malay at 390 0.0043 in 1 of 6 loads; the home, the directory in English, Kuching parking and the parking hub 0 to 0.0017); not the worst on the site: KLIA in Malay at 1440 **0.0307 to 0.0342** (not in its set; N6 item 4) and the directory in Malay at 1440 once **0.0106** | **Accepted** for its set; the two exceptions are open (R10-14 item 7) |
| Polish 3: text over photographs, lowest 5.29 (home); new heroes 7.16 to 9.09 | Lowest **5.23** (the Malay home, not in Polish 3's set; English 5.29); new heroes **6.39** and up, 0 under 4.5:1 in 10,322 runs | **Accepted** |
| Polish 2 open: "every hub line is drawn to its end" flaky under four workers | Passed in both full runs (4 of 4 each); repeated 10 times on both pages and projects with four workers **39 of 40**, the failure on `/en/airports` (desktop), two lines short at the probe | **Open**, as logged (R10-14 item 2) |
| Polish 3 open items (Borneo on a phone, the lone ready card, the board's loading message, a licensed Labuan photograph) | Confirmed open; carried with critique 10-4 (R10-14 item 4) | **Open** |

## R10-14. Open issues, ranked

"Team" = fixable by the delivery team. "Owner" = needs the owner's decision.

1. **LCP and TBT on photo-led first screens** (N6 items 1 and 2, carried). Owner, then team. R10-7: LCP **3.03 to 3.77 s** on the seven photo-led pages (home 3.33, KLIA 3.47,
   transport 3.03, parking 3.11, guides hub 3.12, Kuching parking 3.05, the directory 3.77), 1.21 to 1.51 s on the other
   five, against 2.5 s. TBT is now 200 ms or less on 11 of 12 pages, on a faster machine; **the directory's 355 ms**
   (its longest task 411 ms, in hydration; redesign 1c: 201 ms on a slower machine) is the page to profile first. The lab
   interaction latency of N6 item 2 (the header's airport switcher, the home's journey-mode switch) was not measured
   again in this round.
2. **The intermittent tests: the suite is not reliably green under four workers.** Team (the map's owner).
   (a) The map test's axe scan (`map.spec.ts` "search a place, read its details and get written directions to it",
   desktop): `target-size` on the breadcrumbs' Home link, which peeks a few pixels out from under the sticky section
   bar when the page stops at certain heights after "Route here" (N6 item 3, the mechanism unchanged). **1 failure in
   the final full run; 12 of 40 when repeated with four workers** (round nine: 4 of 40), **0 of 20 with one worker**;
   a probe of the same steps (four pages at once in one browser, with and without reduced motion, 24 loads) stopped
   at the same place every time, the breadcrumbs wholly under the bars. The map's components that move the focus
   (`map-explorer.tsx`, `place-details.tsx`, `route-planner.tsx`) are byte for byte as in round nine's commit, so
   this is not a round-ten regression and was not changed here; the option of N6 item 3 stands: bring the route
   planner to a fixed place before focusing From with `preventScroll`, then repeat the test 40 times. (b) `polish-round10` "every hub line
   is drawn to its end" on `/en/airports` (desktop): **39 of 40** repeated (Polish 2's open item; its fix: drop the
   ring from the marker pop, or let `playMap` wait for the map's animations). Neither test was loosened.
3. **The fare text changes while KLIA's fares card rises** (critique 10-4, issue 12). Team. The static HTML of
   `/en/kul/transport` says "from RM 55 …"; after hydration the same slot says "RM 55", and since Polish 3 the card
   rises (`answer-rise`) while that happens. Not a layout shift here (R10-9), but a visible text change in the first
   second. Options in the critique: start the rise after hydration, or keep the first paint's words.
4. **The critique's design items after Polish 3** (`docs/design/critique-round10-4.md`, 8.5 of 10, no blockers).
   Owner and team: the hub map band (the map shrank to 683 x 307 px beside the chips at 1440); KLIA's jets card on
   251 of 269 coming-soon pages per language; Borneo the smaller panel on a phone (318 x 209 against 288 x 355; Polish 3
   item 6); the generic transport promise on island and remote airports; the aviation photograph on Pangkor and
   Labuan (14 pages per language); Kapit's wharf on 27 of 269 pages (10.0 %, at the unit test's ceiling); the lone
   "Ready now" card; the flights hub's grey cards on a phone; Kuantan's beach cropped at 1440; one phone hero order;
   motion still quiet at normal speed on service pages; the home's small network band. The critique's half-day list
   before the client meeting is issues 2 (KLIA's card by section), 6 (below) and 1 (the hub band).
5. **Dimmed gateway codes on the network pages' map at 45 % opacity** (critique 10-4, issue 6). Team, minutes. On
   `/en/parking` "LGK" and "KCH" are drawn at 45 % over the navy sea, about 2:1. Text that is part of a picture with
   significant other visual content is exempt from WCAG 1.4.3, so axe and this round's checks do not count it, but the
   design system's own rule says text never fades. Fix as the critique says: dim the marker's shapes, not its code.
6. **`/en/KUL` answers 404** (the pages log's open item). Team. Upper-case airport codes need a case-sensitive
   check in `src/proxy.ts`; a `next.config` redirect would also catch `/en/kul`.
7. **Layout shift after hydration on KLIA's overview from 1024 to 1440 px** (N6 item 4), and on the directory. Team.
   KLIA unchanged in kind (R10-9): with the browser outside Malaysia's time zone, Malay at 1440 **0.031 to 0.034**,
   1024 **0.078 / 0.090**; in Malaysia's zone 1024 English **0.053**. The options of N6 item 4 stand (keep the zone
   label's room in the HTML; make the tab bar's first paint the width it will have). New and small: the directory's
   lead card at 1440 settles 50 to 100 px lower early in the load in 5 of 36 loads (0.0006 to 0.0106).
8. **Static output 224 MB of HTML** (907 files; 72.6 MB before round ten). Team. 538 coming-soon pages of about 260
   KB each, most of it the shared shell and airport layout (the pages log). Not a user-facing cost (each page is 48 KB
   gzip), but builds, deploy uploads and caches grow; trimming the shell helps every page.
9. **`npm audit` (with development packages): 1 critical, 1 low** (N6 item 6, plus a new low). Team. `cross-spawn`
   under `eslint` (Windows only; now three advisories) and `minimatch` 11.0.6 to 11.0.9 under
   `@typescript-eslint/typescript-estree`; `--omit=dev` 0. Update `eslint` and `typescript-eslint`, or pin both with
   `overrides`.
10. **Thin margins:** help 170.2 and credits 170.3 KB first-load JS crossed the 170 KB content-page line (+0.4 each);
    CSS 37.5 KB (+3.2); `public/images` 14,648,617 bytes, 31 KB under the 14 MiB unit test (a Labuan photograph needs
    a file out first; Polish 3).
11. **Carried, unchanged:** both skip links lose their padding when shown (N6 item 7: `focus:not-sr-only` still in
    `skip-link.tsx` and `map-canvas.tsx`); phone heights other than 844 (N6 item 8); the low items of N6 item 9; the
    brief's task-success targets cannot be measured in a prototype.

Closed in this round: the three defects of R10-11 (two in product code, one in a QA script), and N6 item 5 in effect
(the home's visible HTML no longer carries the Aerotrain notice that ended on 1 December: Polish 1 item 8,
`liveAtBuild` in `notice-views.server.ts` with the build time from `next.config.ts`; checked on build 2's `/en` and
`/ms`, where those dates are only in the data the browser filters).

## R10-15. How to reproduce, and the files changed

```bash
npx next typegen && npx tsc --noEmit --incremental false && npx eslint . && npx vitest run && npm audit --omit=dev
rm -rf .next && NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100 &   # in its own process group; stop it by the group
npx playwright test --trace off --workers=4 --output=<folder outside the repository>
npx playwright test e2e/access-round6.spec.ts e2e/speed-round5.spec.ts -g "type sizes" --repeat-each=5 --workers=4 --trace off
python3 scripts/qa/crawl-static.py http://localhost:3100 out/crawl-static.json && node scripts/qa/search-index.mjs
node scripts/qa/crawl-rendered.mjs --out=out/crawl-rendered.json --clock=2026-12-05T19:00:00+08:00 --flight=<a flight of today>
python3 scripts/qa/canonical.py http://localhost:3100 out/canonical.json /en/kch/parking /ms/kch/parking /en/bbn/shop-dine …
python3 scripts/qa/rc-scan.py http://localhost:3100 out/rc-scan.json && node scripts/qa/first-load-js.mjs .next out/fljs.json
B=http://localhost:3100; LIGHTHOUSE_CLI=<separate install>/node_modules/lighthouse/cli/index.js node scripts/qa/lighthouse.mjs \
  docs/qa/lighthouse-round10 3 --diagnostics en=$B/en en-kul=$B/en/kul en-kul-map=$B/en/kul/map \
  en-kul-transport=$B/en/kul/transport en-kul-parking=$B/en/kul/parking en-guides=$B/en/guides \
  en-concierge=$B/en/concierge en-help=$B/en/help en-kul-flights=$B/en/kul/flights \
  flight-page=$B/en/kul/flights/ak6336-20261205-d en-airports=$B/en/airports en-kch-parking=$B/en/kch/parking
python3 -I sections-check.py $B out.json                      # 702 section URLs, hubs, redirects, 404s
node axe-sweep.mjs $B out.json <390|1440> light,dark en,ms && node axe-open.mjs $B out.json
node photo-contrast-r10.mjs $B out.json <390|1440> light,dark[,light-more,dark-more] <paths>   # ANIM=0|0.5, ANIM_RESTART=1
DATE=2026-12-05 CPU=4 PAGES='/,/kul,/kul/transport,/kul/map?from=l5-kerb&to=g-gates-c,/airports,/kch/parking,/parking' \
  node cls5.mjs $B out.json 3 1440,390 day,night en,ms
node motion-states.mjs $B out.json <1440|390> reduce-system,reduce-site,print,nosupport,motion <the 18 paths of R10-10>
```

The section, axe, pixel, layout-shift and motion scripts, the image and `$RC` scans of the coming-soon pages, the
credits and hreflang checks and the optimizer warm-up are in the session scratch folder (`r10-verify/scripts/`); they
are not part of `scripts/qa/`.

Files changed in this round: `src/app/globals.css` and `src/components/airport/network-map.tsx` (the network map's
labels and codes drawn at 13 px and scaled about their anchors, R10-11 item 1), `src/components/shell/route-airport-chip.tsx`
(the airport button's words visually hidden instead of removed before hydration, R10-11 item 2),
`scripts/qa/search-index.mjs` (the gap templates filled for each airport, R10-11 item 3), `docs/qa/lighthouse-round10/`
(new: twelve page summaries and one `_summary-*.json`) and this section. `.next` holds build 2
(`BeITRI65XRuMfqh-GxKur`). No git command was run.

# Round eleven: maps, defects, corporate leadership, hero motion, logo, floor plans and speed

Owner: release and verification. Date: 5 to 6 December 2026 (checks 23:00 to 01:10 UTC, 07:00 to 09:10 Kuala Lumpur
time on 6 December, a Sunday morning). Scope: everything `docs/qa/fixes/round11.md` logs for the short round eleven the
client approved and the three requests added to it: **the five open points** (the Malay board preview, the network
map's size and faint codes, KLIA's card on every coming-soon page, Borneo on phones, photo-led LCP: "Map and network
pages", "Page defects", "Speed"), **request 1** the corporate leadership from MAHB's own site ("Corporate pages"),
**request 2** moving heroes on the key pages ("Hero motion"), **request 3** the logo always in full colour ("Full-colour
logo"), **the added request** detailed floor plans ("Floor plans: data" and "interface"), and **Polish 0** after
critique 11-0, read with critique 11-1 (8.0 of 10, no blockers). Compared with Round ten (R10-1 to R10-15). Checked on
production builds of the current tree (`NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build` into `.next`, served
by `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100`), and, for like-for-like speed and size figures,
on round ten's tree built on this machine in this session. Methods and scripts as R10-15 and `scripts/qa/README.md`;
this round numbers its items **R11-1** onwards. All flight, queue and status data is demonstration data.

**Result.** The round's work is delivered as logged and **accepted**, after three defects found here were fixed in
product code, none of them in a test (R11-12): the moving heroes gave the guides hub a second status region (the
`guides` test failed in both projects), keyboard zoom on the floor plan lost part of each quickly pressed step (its
test failed 20 of 20 with four workers), and Polish 0's move of KLIA transport's photo credit put it, and part of the
Pause button at 1024 px, under the fares card (the credit measured 1.38:1). On the final build (build 3): **872 of 946
tests pass, 73 skipped by design, 1 failed**, the home's "Try again" resilience test, intermittent under four workers
since this round (4 of 40 repeated, 0 of 20 with one worker; each time the saved flight had arrived and the button the
test clicked had gone). Round ten's two intermittent tests are gone (the map test **40 of 40**, round ten 28 of 40; the
hub line 40 of 40). **axe 0** on 536 loads of 67 page types; text over photographs and over the moving heroes **0
under 4.5:1** after the fix (lowest 5.87); **0 broken links** in both crawls; **702 of 702** airport x section URLs
answer 200 and "Ready now" agrees with them; capital airport codes redirect; CLS 0.1 or less on all 168 throttled loads;
every page complete under reduced motion, in print and without scroll-driven animations, and no clip, drift or Pause
button under reduced motion. The leadership names and titles match MAHB's own pages **29 of 29**, ten floor-plan points
match MAHB's listing **10 of 10**, and every clip and portrait is credited. Against round ten rebuilt and measured on
this machine, the directory's TBT fell from 465 to 108 ms, but **the client's 2.5 s LCP target for photo-led pages is
not met** (3.06 to 3.62 s simulated, against 2.80 to 3.77; the poster or photograph is the LCP element and paints at
first paint). Open, ranked in R11-14: that target, the floor plan still a small schematic panel (critique 11-1's next
step), the intermittent test, the home clip's turn and the Flights page's phone clip, faces on the leadership page,
three photographs, and thin first-load JS margins.

## R11-1. Results against Round ten

| Check | Round ten (R10-1) | Round eleven (final) |
|---|---|---|
| tsc, eslint | 0, 0 | **0, 0** |
| vitest | 49 files, 662 passed | **54 files, 748 passed**, 0 skipped |
| `npm audit --omit=dev` / with development packages | 0 / 1 critical, 1 low | **0 / 1 critical, 1 low** (unchanged) |
| `next build` | 925 static pages; 48 s cold, 29 s warm | **928 static pages**, 0 warnings; **51 s** cold, 32 s warm |
| Static HTML in `.next` | 907 files, 224.2 MB | **910 files, 228.9 MB** |
| Playwright (4 workers, `--trace off`) | 764 tests: 716 passed, 47 skipped, 1 failed | **946 tests: 872 passed, 73 skipped, 1 failed** (the intermittent "Try again" of R11-14 item 4); build 1 had 4 failures: 3 from two product defects fixed here (R11-12 items 1 and 2) and the same intermittent |
| `map.spec` "search a place", 40 repeats, 4 workers | 28 of 40 | **40 of 40** |
| `polish-round10` hub line, 40 runs, 4 workers | 39 of 40 | **40 of 40** |
| axe sweep | 464 loads (58 page types), 0 violations | **536 loads (67 page types), 0 violations** (and 12 more on KLIA transport, build 3) |
| Text over photographs, settled | 6,494 runs, 0 under 4.5:1, lowest 5.23 | **2,046 runs** on R10-5's 48 pages (light and dark, 390 and 1440): **2 under 4.5:1 on build 2**, KLIA transport's credit hidden under the fares card (fixed, R11-12 item 3), **0 on build 3**; lowest otherwise **5.96** |
| Text over moving pictures | mid-animation 3,828 runs, lowest 5.29 | **6,864 run-frames** over the 15 moving heroes (8 frames each) and **924** runs mid-animation: 0 under 4.5:1 apart from the covered credit (fixed), lowest **5.87** |
| CLS, 4x CPU | 168 loads on 7 pages, 0 over 0.1, largest 0.034 | **168 loads on 7 pages, 0 over 0.1, largest 0.032** (KLIA in Malay at 1440, as before); the directory 0.0106 → 0.0045 |
| Static link crawl | 292 sitemap URLs, 1,028 pages, 3,482 links, 0 broken | **306 sitemap URLs, 1,034 pages, 3,530 links, 0 broken**, 0 missing anchors |
| Rendered crawl | 301 pages, 1,791 links, 0 broken | **315 pages, 1,948 links, 0 broken**, 0 missing anchors |
| Airport x section URLs | 702 of 702 answer 200 (538 coming soon) | **702 of 702** (538 coming soon); "Ready now" equals the content pages on every airport |
| Capital airport codes (`/en/KUL`) | 404 | **308** to the lower-case URL, path and query kept |
| Search index | 470 documents, 0 broken | **940 documents** (the plans' places), **0 broken**; 780 template links, 0 broken |
| Canonical and hreflang | 292 of 292 | **306 of 306** |
| `$RC` | `h1` hidden 0 of 292 and 0 of 538 | **0 of 306** and **0 of 538** |
| Credits | 46 files; Natural Earth and the logo | the same, plus **3 clips and 28 portraits** in both languages |
| Lighthouse (12 pages, median of 3; round ten **rebuilt and measured on this machine in this session**) | performance 95+ on 5 of 12, LCP 2.5 s or less on 5 of 12 (photo-led 2.80 to 3.77 s), TBT 200 ms or less on 11 of 12 (the directory **465 ms**) | performance 95+ on **5 of 12**, LCP 2.5 s or less on **5 of 12** (photo-led **3.06 to 3.62 s**), TBT 200 ms or less on **12 of 12** (the directory **108 ms**); accessibility 100 in all 36 runs |
| First-load JS, home | 197.4 KB gzip | **199.5** (+2.1); every route at most +2.1 except the map (+6.8, the floor plan) |
| Routes at 170 KB or less | 22 of 47 | **21 of 48** |
| First-load CSS (same script) | 37.1 KB gzip | **39.4** |
| Leadership against MAHB's pages (new) | | **29 of 29** names and titles |
| Floor-plan points against MAHB's listing (new) | | **10 of 10** (spot-check) |

## R11-2. Clean-up before the checks

- No process listened on ports 3380 to 3530 or 3100 (`/proc/net/tcp` listed only 2024 and two high loopback ports
  outside this checkout), and no `next`, Playwright, Chromium or Lighthouse process was running, so no process group
  needed stopping. Leftover `server.pid` files in the round's scratch folders named processes that no longer existed.
- No `.next-*` folder, no `.data/`, no `test-results/` and no `__pycache__` existed in the repository. `tsconfig.json`
  and `next-env.d.ts` named only `.next` and matched the SHA-256 of R10-2 (`bd034e40…`, `1862ac4b…`); copies were kept
  in the session scratch folder and compared after each build and at the end: identical. `.next` held round ten's
  build 2 (`BeITRI65XRuMfqh-GxKur`) and was rebuilt.
- `npx next typegen` refreshed the route types (the leadership page and the plan route are new); `tsc` reported 0
  before and after it.
- Lighthouse 13.6.0 is installed outside the repository (`~/.cache/qa-lighthouse`), as `scripts/qa/README.md` says.
  Playwright wrote to the session scratch folder. Nothing was added to `package.json`.
- **No git command was run, except one read-only `git status`** typed by mistake at 00:11 UTC while listing a folder
  (its output discarded; it changes no tracked file). The comparisons with round ten (tests, the same-machine baseline
  build) read round ten's last commit (`580aa3d`, "Round ten: prototype gallery refreshed") and the round-eleven
  work-in-progress commits straight from the object store, read-only (`gitlib.py`, `testdiff.py`, `gitextract.py` in the
  session scratch folder).

## R11-3. Static checks, unit tests and build

| Check | Result |
|---|---|
| `npx tsc --noEmit --incremental false` | **0 errors**, on the tree as found (before and after `next typegen`), after each change and at the end |
| `npx eslint .` | **0 problems**, at the start and at the end |
| `npx vitest run` | **54 files, 748 passed, 0 skipped** (R10-3: 49 files, 662; the round added five files and 86 tests, and changed ten files, R11-13), at the start and at the end |
| `npm audit --omit=dev` | **0 vulnerabilities** |
| `npm audit` (with development packages) | **1 critical, 1 low**, development only, unchanged from round ten (`cross-spawn` under `eslint`; `minimatch` under `@typescript-eslint/typescript-estree`) |
| `NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build` | Succeeds, **0 warnings**, **928 static pages** (R10-3: 925; the leadership page in both languages and the plan route's file). Build 1 from no `.next` (`FNpJi4XqK_TvN7SvCYUgq`): **51 s** (compile 8.8 s, TypeScript 17.8 s, 928 pages in 21.9 s). Build 2, warm (`zdSArSbjoVdE19Ko9IYP8`, R11-12): **32 s** (pages 20.3 s). Static HTML **910 files, 228.9 MB** (R10-3: 907 files, 224.2 MB) |
| Media | `public/images` photographs **46 files, 14,648,617 bytes** (unchanged; 31 KB under the 14 MiB test); `public/images/corporate` **28 portraits, 158,171 bytes** (4.3 to 8.4 KB each); `public/video` **15 files, 9,043,205 bytes** |

The machine: 4 vCPUs, load average 10 to 14 while the full suite ran with four workers (higher than round ten's 2
to 3, the hero clips decoding in every browser), under 1 for Lighthouse and the layout-shift runs (R11-7, R11-9).

## R11-4. End-to-end and accessibility (production builds, desktop 1440 x 900 and phone Pixel 7 390 x 844, `--trace off`, 4 workers)

| Run | Build | Tests | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|---|---|
| Full suite | 1 | 946 | 869 | **4** | 73 | 23:04 to 23:19 UTC, 14.6 min, load average 10 to 14. `guides` hub (both projects; R11-12 item 1), `floor-plan-round11` keyboard zoom (desktop; item 2), `access-round6` "Try again" on the Malay home (desktop; R11-14 item 4) |
| `floor-plan-round11` keyboard test, `--repeat-each=20` | 1 | 20 | **0** | **20** | 0 | the defect of R11-12 item 2 (one worker: 3 of 3 passed) |
| `access-round6` "the home keeps its content…", `--repeat-each=10` (en and ms, both projects) | 1 | 40 | 38 | **2** | 0 | both the Malay home on the desktop |
| `floor-plan-round11` keyboard test, `--repeat-each=20` | 2 | 20 | **20** | 0 | 0 | after the fix |
| `guides` and `motion-round11`, whole specs | 2 | 78 | **78** | 0 | 0 | after the fix |
| `map.spec` "search a place, read its details and get written directions to it", desktop, `--repeat-each=40` | 2 | 40 | **40** | **0** | 0 | round ten: 28 of 40 (the `target-size` flake; page defects item 10) |
| `polish-round10` "every hub line is drawn to its end" (`/en`, `/en/airports`, both projects), `--repeat-each=10` | 2 | 40 | **40** | **0** | 0 | round ten: 39 of 40 |
| `access-round6` "the home keeps its content…", `--repeat-each=10` | 3 | 40 | 36 | **4** | 0 | all four the Malay home (3 desktop, 1 phone); the same mechanism (R11-14 item 4) |
| The same, **one worker**, `--repeat-each=5` | 3 | 20 | **20** | 0 | 0 | |
| **Full suite, final** | 3 | 946 | **872** | **1** | 73 | 00:49 to 01:03 UTC, 13.5 min, nothing else running. The 1: `access-round6` "Try again" on the English home (desktop), the intermittent of R11-14 item 4 (the saved flight had arrived; the button the test clicked had gone). Every round-eleven spec passed, and every other spec. The same 73 skips as build 1 (by spec and project) |

- **946 tests** (R10-4: 764): per project the round added `floor-plan-round11` (13), `logo-round11` (8), `map-round11`
  (32), `motion-round11` (24), `pages-round11` (11) and three `corporate` tests: 91 tests in each of the two projects.
  The **73 skips** are round ten's 47 (compared by spec and project) plus 26 project conditions of the new specs, by
  design (`floor-plan-round11` 3, `logo-round11` 2, `map-round11` 19, `pages-round11` 2: phone-only or desktop-only
  tests).
- **axe on every page type** (`axe-sweep.mjs` of R10-4 with nine round-eleven page types: the leadership page, the
  governance library, Langkawi's video overview, Penang's drift overview, Kuching's transit page, KLIA Terminal 2's
  plan (`?t=T2&level=L2`, the fetched plan), a published shop's card on the plan (`?poi=starbucks-cpi-4-a03`),
  Penang's plan and a search for "starbucks"; the flight page AK 6336 of 6 December), after a scroll pass back to the
  top (`SCROLL=top`): **67 page types x English and Malay x light and dark x 390 and 1440 px = 536 loads**, build 2,
  23:38 to 23:59 UTC: **0 violations**, 0 px sideways scroll, exactly one `h1` on every load; 528 answered 200 and the
  8 deliberate 404s (`/kul/zzz`) 404. Console errors only on the 404 loads. KLIA transport's two pages again on build 3
  after R11-12 item 3: 12 loads (390, 1024 and 1440, both languages and themes), **0 violations**.
- **axe in the suite**: every spec's own axe scans pass in the final run (the floor plans in both languages and
  themes, the leadership page with a biography open, the moving heroes on nine pages, the map figures, the logo pages).

## R11-5. Text over photographs and moving heroes (pixel check of R10-5; builds 2 and 3)

The method of R10-5 (`photo-contrast-r10.mjs`: each text run's area captured with the text made transparent, its
colour blended over each pixel, the 1st percentile of the per-pixel ratios; 4.5:1, or 3:1 for large text), and for the
moving heroes the motion log's per-frame version (`clip-contrast.mjs`: the clip paused at evenly spaced frames and the
drift set to the same fraction of its cycle; 8 frames here).

| Set | Loads | Runs | Under 4.5:1 | Lowest (where) |
|---|---|---|---|---|
| R10-5's 48 pages, light, 390 and 1440, settled (build 2) | 96 | 933 | **2**, both KLIA transport's photo credit under the fares card (1.38:1, English and Malay at 1440; R11-12 item 3) | otherwise **5.96** at 1440 (the home's gold headline line), **6.86** at 390 (the arriving guide; R10-5: 6.86) |
| The same 48 pages, dark, 390 and 1440, settled (12 on build 2, 36 on build 3) | 96 | 1,113 | **0** | **6.01** at 1440 (the home), **6.86** at 390 (the arriving guide) |
| KLIA transport after the fix (R11-12 item 3), English and Malay, light, 390 and 1440 settled, and light and dark at 1440 over 8 drift positions (build 3) | 8 | 6 settled runs, 64 run-frames | **0** | the credit **10.72** (was 1.38), the fares line 18.4 |
| The 15 moving heroes (video: the home and KLIA in both languages, Langkawi, Flights in both languages; drift: Penang, Kuching, Kota Kinabalu, KLIA transport, the corporate home in both languages, parking, the guides hub), light and dark, 390 and 1440, **8 frames each** (build 2) | 60 | **6,864** run-frames | **8**, all KLIA transport's covered credit at 1440 light (as above) | otherwise **5.87** at 1440 (the home's headline line, frame 0; the motion log 5.69, R10-5 5.23), **6.45** at 390 (the corporate menu in Malay, dark; the motion log 6.45) |
| R10-5's twelve motion pages, every animation restarted and paused halfway (`ANIM=0.5 ANIM_RESTART=1`), light and dark, 390 and 1440 (build 3) | 48 | 924 | **0** | **6.15** at 1440 (the home), 7.07 at 390 |

- **0 runs under 4.5:1 on build 3**: the only failures were the covered credit, a layout defect rather than a
  colour one (in the dark theme the card is dark, so the same hidden text "passed"; hit-testing found it, R11-12 item
  3). Every caption pill and every line over a moving picture is 5.87:1 or more; no scrim needed strengthening, as the
  motion log found.
- axe 0 and console errors 0 on every load of the settled sets (the script runs axe on each load).

## R11-6. Links, section URLs, redirects, search index, canonicals, `$RC`, images and credits (build 2; a fresh client address per request)

| Check | Result |
|---|---|
| Static HTML, both languages (`crawl-static.py`) | **306 sitemap URLs** (R10-6: 292; new: the leadership page and five transit pages per language, and Penang's map), **1,034 pages** reached, **3,530 unique links, 0 broken, 0 missing anchors, 0 redirected, 0 pages not 200** (R10-6: 1,028 pages, 3,482 links) |
| Rendered in Chromium after hydration (`crawl-rendered.mjs`, clock 6 December 09:00 Kuala Lumpur, AK 6336 of 6 December saved) | **315 pages, 1,948 unique links, 1,368 targets, 292 fragment links, 0 broken, 0 missing anchors, 0 redirected** (R10-6: 301 pages, 1,791 links) |
| Every airport x section URL (`sections-check.py`, extended: 39 airports x the overview and eight sections x English and Malay, redirects not followed) | **702 of 702 answer 200**, one `h1` each, none titled "Page not found". **538 coming-soon pages** (269 per language), each titled "…: coming soon" / "…: akan datang". Content per section (English): overview 39, flights 21, map, facilities, transport, parking and lounges 3 each, shops and food 1, **transit 6** (KLIA, Penang, Kota Kinabalu, Langkawi, Kuching, Subang: as round ten counted them, but the five outside KLIA are now sections, in the sitemap and site search, where round ten served some of them as empty states; the whole prototype stays `noindex` by design) |
| "Ready now" against the pages (new: page defects item 4) | On every coming-soon page of the 38 airports that have one, "Ready now" lists exactly the overview and the airport's content pages, in both languages (74 of 76 airport-language pairs exactly; the other 2 are Kota Kinabalu, whose `/map` answers the "No map for Kota Kinabalu yet" page: not a coming-soon page, marked "coming soon" in the section bar, correctly not in "Ready now"). KLIA has no coming-soon page. Transit is content for the six airports above and is listed under "Ready now" and in the section bar for each (also `pages-round11` and `section-agreement.test.ts`, all 39 airports) |
| The seven network pages per language | **14 of 14 answer 200**, one `h1` each |
| Upper-case airport codes (new: page defects item 7) | **308** to the lower-case URL, path and query kept: `/en/KUL` to `/en/kul`, `/en/KUL/parking?t=T1`, `/ms/Kch/transit?x=1`, `/en/kUl/flights`, `/ms/PEN/map`, `/en/MZV`. Unknown codes stay 404 (`/en/ZZZ`, `/en/ZZZ/parking`). Round ten: `/en/KUL` 404 |
| The retired "not published" URL and the typed-address shortcuts | As round ten: the 7 `308`s and the 3 `307`s |
| Deliberate 404s | `/en/zzz/parking`, `/ms/zzz/transport`, `/en/zzz`, `/en/kul/zzz`: **404** |
| Search index (`search-index.mjs`) | **940 documents** (R10-6: 470; the floor plans' published places, one per brand or facility per terminal, 237 per language, less the retired gaps), the 20 gap templates filled for the 39 airports (780 links), **1,152 pages, 172 anchors, 0 broken, 0 missing** |
| Canonical and hreflang (`canonical.py`; plus AK 6336 of 6 December in both languages, `/en/kul/zzz`, `/ms/kul/zzz`, `/en/credits`, `/en/kch/parking`, `/ms/kch/parking`, `/en/bbn/shop-dine`, `/ms/mzv/transport`, both leadership pages, `/en/kch/transit`, the T2 plan file) | **306 of 306** self-canonical with `en` and `ms`; exactly one canonical in the head, in the document and in the `Link` header; the extra paths the same (the 404s answer 404) |
| `$RC` (`rc-scan.py`; `rc-soon.py` for the coming-soon pages) | **`h1` in a hidden segment: 0 of 306** and **0 of 538** coming-soon pages; the `h1` before the first hidden segment on every coming-soon page; reveals 1,656 on the sitemap pages (R10-6: 1,578 on 292) |
| Images in the server HTML (`img-scan.py`, the coming-soon pages added) | **844 pages**, every one with an `<img>` and an image preload; **4,774** `<img>` elements; **1,344 distinct image URLs, every one 200 and `image/avif`**; **77 files** referenced (46 photographs, 28 portraits, 3 clip posters) |
| Credits (`credits-check.mts` and `credits-r11.mts`) | Photographs as round ten: **46 files, 14,648,617 bytes**, 46 entries, 46 thumbnails per language, every item complete; Natural Earth and the logo credited, the footer's trademark line in both languages. New: **the 3 clips** (author, licence and its link, Commons source, poster) and **the 28 portraits** (each name, "Photograph: Malaysia Airports Holdings Berhad", the published image link, retrieved 5 December 2026) on `/en/credits` and `/ms/credits`; every file in `public/video` (15) and `public/images/corporate` (28) belongs to a credited clip or portrait and none is missing |

## R11-7. Lighthouse mobile (`scripts/qa/lighthouse.mjs --diagnostics`, Lighthouse 13.6, Moto G Power, simulated slow 4G, 4x CPU; 3 runs, median)

Build 3, 00:29 to 00:39 UTC, then **round ten's tree built on this machine** (`r10tree`, served on 3110) 00:39 to 00:49,
the same twelve pages and keys as R10-7 (the flight page AK 6336 of 6 December on both), nothing else running, the
optimizer warmed first on each (`warm.mjs`). Results in **`docs/qa/lighthouse-round11/`** (twelve page summaries and
one `_summary-*.json`; every page 3 valid runs). **Lighthouse's CPU benchmark index: round eleven 2,847 to 3,381,
median 3,063; round ten here 2,110 to 3,361, median 3,034; round ten's committed runs (R10-7) 2,482 to 3,408, median
3,131**: the three sets ran on a machine of about the same speed, so the columns compare. LCP is simulated from the
network and moves little; TBT moves by 60 to 100 ms between runs (`scripts/qa/README.md`).

| Page | Performance R10 here → R11 (runs) | LCP R10 here → R11 (runs); LCP element | TBT R10 here → R11 (runs) | CLS | KiB / requests R10 here → R11 |
|---|---|---|---|---|---|
| `/en` | 91 → **90** (92/88/90) | 3.33 → **3.62 s** (3.32/3.77/3.62); the clip's poster | 107 → **68** | 0 → 0 | 634 / 54 → **982** / 56 (the 343 KB phone clip, loaded after `load`) |
| `/en/kul` | 93 → **91** (92/91/88) | 3.12 → **3.32 s** (3.32/3.32/3.62); the clip's poster | 83 → **107** | 0 → 0.003 | 619 / 49 → **943** / 49 (the clip) |
| `/en/kul/map` | 100 → **100** (100/100/92) | 1.37 → **1.52 s** (1.52/1.51/3.33); the honesty chip (text) | 56 → 47 | 0.003 → 0.003 | 593 / 42 → 619 / 40 |
| `/en/kul/transport` | 91 → **93** (93/91/93) | 3.40 → **3.06 s** (3.06/3.40/3.06); the place band's photograph | 79 → 94 | 0.003 → 0.003 | 622 / 46 → 615 / 44 |
| `/en/kul/parking` | 93 → **92** (92/92/92) | 3.11 → **3.32 s** (3.33/3.32/3.32); the place band's photograph | 47 → 63 | 0 → 0.003 | 604 / 47 → 597 / 45 |
| `/en/guides` | 95 → **93** (95/93/92) | 2.80 → **3.17 s** (2.79/3.17/3.32); the hero photograph | 52 → 48 | 0 → 0 | 580 / 46 → 581 / 46 |
| `/en/concierge` | 100 → **100** | 1.36 → **1.36 s**; the privacy line | 53 → 43 | 0 → 0 | 539 / 39 → 538 / 39 |
| `/en/help` | 99 → **100** | 1.37 → **1.36 s**; the lead paragraph | 91 → 44 | 0 → 0 | 531 / 38 → 531 / 38 |
| `/en/kul/flights` (board) | 99 → **99** | 1.22 → **1.21 s**; the first paint (text) | 134 → 112 | 0 → 0 | 554 / 41 → 547 / 39 |
| Flight page (AK 6336 of 6 December) | 99 → **98** | 1.51 → **1.67 s**; the `h1` | 119 → 110 | 0 → 0.001 | 670 / 50 → 663 / 49 |
| `/en/airports` | 77 → **93** (90/93/93) | 3.77 → **3.10 s** (3.47/3.10/3.10); the lead card's photograph | **465 → 108** | 0 → 0 | 625 / 49 → 626 / 49 |
| `/en/kch/parking`, coming soon | 91 → **91** (89/94/91) | 3.40 → **3.48 s** (3.70/3.04/3.48); the hero photograph | 52 → 47 | 0 → 0 | 631 / 50 → 620 / 48 |

- **Against the brief, round eleven**: LCP 2.5 s or less on **5 of 12** (map, concierge, help, board, flight page: the
  same five as round ten); the seven photo-led pages **3.06 to 3.62 s** (round ten here: 2.80 to 3.77). Performance 95
  or more on **5 of 12** (round ten here 5 of 12). TBT 200 ms or less on **12 of 12** (round ten here 11 of 12: the
  directory's 465). CLS 0.1 or less on 12 of 12 (largest 0.003). **Accessibility 100 in all 36 runs**; best practices
  96 and SEO 69 (`noindex`, by design) on every page, as round ten.
- **The directory is fixed** (the speed log's hydration change): TBT **465 → 108 ms**, performance 77 → 93, LCP 3.77
  → 3.10 s, against round ten built here; round ten's committed figures were 355 ms and 80.
- **The client's 2.5 s target for photo-led pages is not met** (R11-14 item 1). Run for run the photo-led pages move
  within their spread (the home's runs 3.32 to 3.77 now, 3.32 to 3.63 for round ten here; KLIA transport 3.06 to 3.40
  in both; the guides hub 2.79 to 3.32 now against 2.80 to 2.82). The medians of the home (+0.29 s), KLIA (+0.20),
  KLIA parking (+0.21), the guides hub (+0.37) and Kuching parking (+0.08) are higher, transport's lower (−0.34); the
  LCP element is the poster or hero photograph on every one, painted at first paint in the observed trace (the home:
  FCP = LCP = 265 ms), as the speed log analysed. The home and KLIA now move **943 to 982 KiB** in Lighthouse's
  phone load because their clip (the 343 KB phone rendition) loads after `load` while the hero is in view; it is not
  in the LCP path.
- **Text-led pages**: the map page's LCP is now the honesty chip at **1.52 s** (round ten 1.37, the `h1`): its document
  carries Terminal 1's plan, **86.4 KB gzip against round ten's 57.7 KB** (served by both builds here). The flight
  page's 1.51 → **1.67 s** is not its document (102.8 KB gzip against 102.5); the stylesheet, the other render-blocking
  resource of a text paint, grew by 2.3 KB gzip (R11-8), the likely cause. Both remain well under 2.5 s; the map
  page's third run measured 3.33 s (performance 92), which Lighthouse attributed to the same chip.

## R11-8. First-load JavaScript and CSS (`scripts/qa/first-load-js.mjs`, gzip KB; 48 page routes; framework 128.7)

Measured on builds 2 and 3 (identical to the 0.1 KB) and, with the same script, on round ten's tree built on this
machine in this session (`r10tree`, build `4ANqZjVU4Bpzb_-_UNqXc`, from commit `580aa3d`): that build gives round ten's
published figures to the 0.1 KB (home 197.4, map 199.9, airports 180.8, network pages 165.0), so the deltas below are
like for like.

| Route | Round ten | Round eleven | Change | Why (fix log) |
|---|---|---|---|---|
| `/[lang]/[airport]/map` | 199.9 | **206.7** | **+6.8** | the floor-plan interface (+4.8 logged), Polish 0's badges and view rules (+0.9), the shared hero toggle chunk (+0.9), this round's zoom fix (+0.1) |
| `/[lang]` (home) | 197.4 | **199.5** | +2.1 | the hero toggle (+0.9) and the round's other home changes (board preview, network band, offline notice, header), +0.1 this verification |
| `/[lang]/corporate/about` | 168.6 | **170.2** | +1.6 | the shared toggle and the leaders' cards with the biography sheet |
| `/[lang]/corporate/leadership` (new) | | **169.9** | | the biography sheet (`BioToggle`, Polish 0 +0.3) |
| Airport pages (overview, board, flight page, transport, parking, shops and food, facilities, transit, lounges, outlet) | 181.3 to 203.7 | 182.4 to 204.8 | **+1.0 to +1.1** each | the shared toggle module (logged: 0.86 to 0.95 KB) |
| Corporate pages, guides, help, notices, offline, accessibility, search, privacy, the seven network pages, terms, about this prototype | | | **+0.9 to +1.1** each | the same |
| `/[lang]/airports` | 180.8 | **181.6** | +0.8 | the per-band codes and pointer cells (logged 0.8) and the `?then=` leaf (+0.06) |
| My journey, concierge, credits, design system, "not published", catch-all | | | −0.3 to +0.1 | |

- **Over 250: 0.** The largest is still My journey (**224.4**). Home **199.5 against E-03's 250**: met.
- **21 of 48 routes at 170 KB or less** (round ten 22 of 47): the guides hub (169.8 → **170.8**) and corporate About
  (168.6 → **170.2**) crossed the content-page line; the new leadership page is under it (169.9); help (171.2) and
  credits (170.3) were already over. E-03 for content pages: **partly met**, as in round ten.
- **CSS in the first load 37.1 → 39.4 KB gzip** on the same script (+2.3: the floor plan, hero motion, logo, leadership
  and network-map rules).
- The toggle's 0.9 KB ships on every route that renders `PageHero` or `HeroMedia`, motion or not (the motion log's open
  item); this round's fix adds 0.1 KB to it.

## R11-9. Layout shift with a 4x slower CPU (`cls5.mjs` of R10-9; build 3)

R10-9's method and pages, unchanged: every shift without recent input from the start of the load until 4 s after
`load`, CDP CPU throttling 4x, a fresh client address per load, Desktop Chrome at 1440 x 900 and Pixel 7 at 390 x 844,
the browser clock fixed by day (6 December 12:00) and by night (23:40) Kuala Lumpur time, English and Malay, three
loads each, the browser in the container's time zone (UTC): **seven pages, 24 loads each, 168 in all**, 00:21 to 00:28
UTC, nothing else running.

| Page | 1440 x 900: English / Malay | 390 x 844: English / Malay | Over 0.1 | R10-9 (1440; 390) |
|---|---|---|---|---|
| Home | 0 to 0.0035 / 0 to 0.0032 | **0 / 0** | 0 of 24 | 0 / 0; 0 / 0 |
| KLIA overview | 0.0023 / **0.0309 to 0.0321** | 0 to 0.0023 / 0 | 0 of 24 | 0.0023 / 0.0307 to 0.0342; 0 / 0 |
| KLIA transport | 0.0004 to 0.0028 / 0.0006 | 0 / 0 to 0.0043 (5 of 6 at 0) | 0 of 24 | 0.0004 / 0 to 0.0006; 0 / 0 to 0.0043 |
| Map with a route (`?from=l5-kerb&to=g-gates-c`) | 0.0004 to 0.0011 / 0.0006 to 0.0019 | 0 / 0 to 0.0043 (5 of 6 at 0) | 0 of 24 | 0.0004 / 0.0006; 0 / 0 |
| Airports directory | **0 / 0 to 0.0045** (5 of 6 at 0) | 0 / 0 | 0 of 24 | 0 / 0 to 0.0106; 0 / 0 |
| Kuching parking, coming soon | 0 to 0.0003 / 0.0006 | 0 / 0 | 0 of 24 | 0 to 0.0017 / 0.0006; 0 / 0 |
| Parking network page | **0 / 0** | 0 / 0 | 0 of 24 | 0 to 0.0016 / 0; 0 / 0 |

- **All 168 loads at 0.1 or less** (E-02); 6 over 0.01, all KLIA's overview in Malay at 1440 (0.0309 to 0.0321), as
  rounds nine and ten and for the same reason (N6 item 4, R11-14 item 9): at about 2.3 s the hero's clock adds its
  zone label because the browser is not in Malaysia's time zone, the row wraps in Malay and the hero grows 40 px
  (`div.relative.overflow-hidden` 461 → 501). FCP 152 to 700 ms with the slower CPU. The largest, 0.0321, is under
  round ten's 0.0342.
- **Better than round ten**: the directory in Malay (its worst 0.0106 → 0.0045, the speed log's hydration change), the
  parking network page (0.0016 → 0) and Kuching parking (0.0017 → 0.0003).
- **New, small**: the home at 1440 by night, **0.0021 + 0.0014** in 3 of 6 loads per language: at 2.3 to 2.9 s the
  board preview's rows move down one row (64 px, `li.flex.h-16` 189 → 253) as the night board fills in
  (`arrive-flip`). Round ten measured 0 on the home in all 24 loads. Under the brief's limit by a factor of thirty;
  recorded (R11-14 item 9).
- The moving heroes add no shift: the clips fade in over their posters (`motion-round11` asserts CLS 0.01 or less
  while the clip arrives), and no shift above traces to a hero.

## R11-10. Motion: reduced motion, no scroll-driven animations, print (`motion-states.mjs` of R10-10 with the heroes added; build 3)

R10-10's eighteen pages (the flight page now AK 6336 of 6 December) and four round-eleven pages (the leadership page,
Langkawi's video overview, Penang's drift overview and KLIA Terminal 2's plan), at 1440 x 900 and 390 x 844, each in
R10-10's five states (reduce-system, reduce-site, print, nosupport with every `@supports (animation-timeline: …)` made
false in the served CSS, and motion at rest and after a scroll pass), one fresh browser context per load: **220 loads**.
The script now also records, per load, the hero's drift animations, its clip (`src`, shown, playing) and its Pause
button. A state is complete when it has nothing out of place or faded that the settled state (motion, after the scroll
pass) does not have (`motion-diff.py`).

| State | Loads | Complete (as the settled state) | `h1` not final | Hero: clip attached / drift running / Pause shown |
|---|---|---|---|---|
| reduce-system | 44 | **44** | 0 | **0 / 0 / 0** |
| reduce-site | 44 | **44** | 0 | **0 / 0 / 0** |
| print | 44 | **44** | 0 | 0 / 0 / 0 |
| nosupport, at rest and after a scroll pass | 44 | **44** | 0 | 10 / 10 / 20 (as motion) |
| motion, at rest (no scroll) | 44 | (by design: content below the fold waits) | **0** | 10 / 10 / 20 |

- **Every page renders complete without motion**, from either preference source and in print, and nothing waits for a
  scroll where scroll-driven animations are not supported (the rewritten CSS: 2 conditions per page made false), on
  all 22 pages at both widths, the four new ones included: 43 of 44 page-width pairs have nothing extra in any state;
  the 44th is round ten's KLIA facilities in Malay at 390, whose 6 colour transitions of 0.01 ms are still listed
  under reduced motion (the page complete, as R10-10).
- **The heroes follow the rules in every state.** Under reduced motion (system or Display setting) and in print: **no
  clip attached, no drift running and no Pause button** on any of the 132 loads. With motion allowed (and in the
  nosupport state, where motion is allowed too) the five video pages of the set (`/en`, `/ms`, `/en/kul`, `/en/lgk`,
  `/ms/flights`) attach and show their clip at both widths (10 of 10) and stop drifting once it plays, the five drift
  pages (`/en/parking`, `/en/guides`, `/en/corporate`, `/en/kul/transport`, `/en/pen`) drift (10 of 10), and all ten
  show their Pause button (20 of 20).
- **No text fades and the `h1` is never animated**: 0 opacity animations on an element with text and 0 animations on
  the `h1` or an ancestor on all 220 loads; the `h1` at opacity 1, untransformed and visible from the first
  measurement. With `$RC` it is never in a hidden segment (R11-6).
- With motion allowed and no scrolling, what waits for its reveal is only below the fold (0 to 106 elements per page:
  the Malay Flights network page 106, the home 96, the parking network page 80, KLIA 22): it waits in place, and no
  animation fades text (above).

## R11-11. The round-eleven claims, checked against the builds (2 and 3)

### Map and network pages (critique 10-4 issues 1, 3, 6, 15)

| Claim | Measured here (`r11-probe.mjs` maps block: six pages x 1440, 1280, 1024, 390, 360) | Verdict |
|---|---|---|
| Network pages and the home draw the map at the directory's size: panels 362 x 446 and 678 x 446 at 1280 to 1920 (were 228 and 431 on the network pages, 208 and 392 on the home); 291 x 359 and 547 x 359 at 1024 | `/en/parking`, `/en/flights`, `/ms/parking`, `/en`: **362 x 446 and 678 x 446** at 1440 and 1280, **291 x 359 and 547 x 359** at 1024; the directory 367 x 452 and 689 x 453 (1024: 297 x 366, 557 x 366) | **Accepted** |
| Every code that fits: 39 names at 1280 and up, 38 at 1024, 33 or 34 at 390 (was 5 outside the directory) | **39 / 39 / 38 / 33 / 33** names (1440, 1280, 1024, 390, 360) on the network pages and the home; the directory **39 / 39 / 38 / 34 / 33** | **Accepted** |
| No faded name; every name 19.4:1 (LGK and KCH were 4.49:1 against their halo, about 2:1 against the land) | **0 faded** texts on all 30 loads; the faintest name **19.36:1** against the midnight behind its halo, on every page and width | **Accepted** |
| Not ready is a dashed outline, the key matches | **36** dashed markers on `/en/parking` and `/ms/parking` (36 airports without a parking page), **18** on `/en/flights` (18 without a board), none on the home or the directory; `map-round11` asserts dashed outlines for exactly the not-ready airports and the key (passed) | **Accepted** |
| Borneo the larger panel on phones: 310 x 204 against 155 x 191 at 390 (was 318 x 209 against 288 x 355) | **310 x 204 against 155 x 191** at 390 on the network pages and the home; **280 x 184 against 140 x 173** at 360; the directory 318 x 209 against 159 x 196 | **Accepted** |
| No two directory click targets overlap (6 pairs at 390 before) | `polish2-round10` pixel hit-test and `map-round11` pass in the final run | **Accepted** |
| "Semenanjung" whole at 360 px and 125 % (Polish 0 blocker 3) | `layout-round4` "Malay at 360 px and 125% text" passes in both projects in the final run | **Accepted** |
| `/[lang]/airports` first-load JS 181.6 KB | **181.6** (R11-8) | **Accepted** |

### Page defects

| Item and claim | Measured here | Verdict |
|---|---|---|
| 1. Malay home board preview: table 1,142 in 1,142 at 1280, 1440 and 1920, 940 in 940 at 1024; no chip cut | `/ms` with the board at 09:10 Kuala Lumpur time: **1,142 in 1,142** at 1920, 1440 and 1280, **940 in 940** at 1024, **0 chips cut**, labels "Menaiki pesawat", "Panggilan terakhir", "Daftar masuk ditutup"; at 390 the stacked rows fit, 0 px sideways; English the same; `pages-round11` (longest Malay labels too) passes | **Accepted** |
| 2. Card photographs: most used 21 to 22 %, KLIA's most used about 12 to 20 %, no page repeating a photograph; Kapit's wharf 21 pages; Pangkor and Labuan still on the aviation photograph | Over the 269 English coming-soon pages (`soon-cards.py`): most used card **Khoo Kongsi 60 pages (22.3 %)**, then the Blue Mansion 58, Mount Kinabalu 57, Kota Kinabalu terminal and airfield 56 each, **KLIA's most used `terminal-1-aerial` 55 (20.4 %)** (round ten: KLIA's jets on 251, 92.6 %); **0 pages repeat a photograph**; hero `kapit-wharf` **21** pages (7.8 %); the wing photograph opens **Pangkor 8, Labuan 6 and Sibu 3** pages | **Accepted**; Pangkor, Labuan and Sibu open (R11-14) |
| 3. Island and remote transport promises | `/en/lbu/transport` "To and from the island", `/ms/mzv/transport` "Melalui udara, sungai dan jalan raya", no "Bus, taxi, e-hailing" (`pages-round11`, passed) | **Accepted** |
| 4. Transit agrees everywhere; five transit pages now indexed | R11-6: "Ready now" equals the content pages for every airport; transit is content for KLIA, Penang, Kota Kinabalu, Langkawi, Kuching and Subang; the five outside KLIA are in the sitemap, self-canonical and 200 | **Accepted** (the side effects are as the log says) |
| 5. "Ready now" for overview-only airports is a panel beside the cards | `pages-round11` item 5 passes (the panel has a background, left of and level with the cards on a desktop) | **Accepted** |
| 6. KLIA fare "from RM 55 per person" before and after hydration | `pages-round11` item 6 (JavaScript off and on, same text) passes | **Accepted** (round ten's open item 3 closed) |
| 7. Capital airport codes 308 | R11-6: 6 of 6 | **Accepted** (round ten's open item 6 closed) |
| 8. Offline notice leaves the end of the page clear | `pages-round11` item 8 passes | **Accepted** |
| 9. About this prototype tables fit a phone; the chooser lists "sabah" without cutting | `pages-round11` item 9 (both) passes | **Accepted** |
| 10. Map flake (axe `target-size` on the breadcrumbs' Home link) fixed | `map.spec` "search a place…" **40 of 40** with four workers on build 2 (round ten: 28 of 40; the log's own before could not reproduce it) | **Accepted** (round ten's open item 2a closed) |
| 11. Skip links keep their padding | `pages-round11` item 11 passes (padding at least 16 px, height at least 44) | **Accepted** (round ten's open item 11, first part, closed) |
| "Ready now" column widened to 24rem after build 2, not built | In this build; item 5's test passes | **Accepted** |

### Corporate pages (client request 1)

| Claim | Measured here | Verdict |
|---|---|---|
| 11 directors and 18 managers, every name and title as published, 28 portrait addresses match | MAHB's Board of Directors and Management Team pages fetched once more at 23:05 UTC with a generic browser User-Agent (no project name, no contact details; two requests 4 s apart), the names, designations and image addresses read from the data each page ships (`corp-parse.py`), compared with `src/content/leadership.ts` (`leaders-compare.py`): **11 and 18 published, 11 and 18 here; 29 of 29 names** (spelling identical, capitals and the apostrophe form aside, as the content file says) **and 29 of 29 titles match**, including Adam Nicholas Wilson's "Chief Operating Officer, KL International Airport" and Hani Ezra Hussin's "Deputy Chief Commercial Officer"; nobody published is missing. **28 of 29 cards show the image the page publishes**; the Managing Director's management card reuses his Board portrait (the Management Team page publishes a different photograph of him, `Dato Izani_new_2025.jpg`): his card is correct, the image source is the other page's | **Accepted**, one note (R11-14) |
| Sources and retrieval dates shown; biographies open by keyboard | Each group's source line "…retrieved 5 December 2026. The list may have changed since…" in the static HTML (English and Malay, "diambil pada 5 Disember 2026"); 29 portraits with "Portrait of …" / "Potret …" alt text; 29 biography dialogs in the HTML, closed; `corporate` "leadership … keyboard biographies" (Enter opens the named sheet, focus on Close, Escape returns focus to the button, axe with it open) passes in both projects in the final run | **Accepted** |
| Governance: report library 2014 to 2023, 37 PDF links; integrity pages linked | **37** PDF links in "Reports by year", all on MAHB's storage; each answered **200** to a HEAD request (generic User-Agent, 1.5 s apart: 37 of 37); the whistleblowing and anti-bribery links present | **Accepted** |
| Leadership `○`, first-load JS 169.9 KB | `○` for `/en` and `/ms`; **169.9** (R11-8) | **Accepted** |
| Corporate navigation one row from 1280 (changed after the corporate agent's last build) | `corporate` 28 tests pass in the final run on this build, axe on every corporate page | **Accepted** |

### Full-colour logo (client request 3)

| Claim | Measured here | Verdict |
|---|---|---|
| Only the full-colour logo, no reversed version anywhere | The build's static media hold two logo files, `mahb-logo` and `mahb-symbol`; their fills are exactly `#f26d24`, `#1664a8`, `#231f20` (the symbol: the first two): no white. Across all 910 static HTML files, **5,164 references to `mahb-logo` and 1,728 to `mahb-symbol`, 0 to any other logo file**; the reversed files are gone from the source; the only "reversed" in any page is the design-system note saying it is never used. The Open Graph card (looked at) carries the full-colour logo on a white plate | **Accepted** |
| Header: white bar with navy ink in light, midnight bar with the logo on a white tab in dark | Looked at `/en` at 1440 in light and dark (the dark tab white, full height, the logo in colour over the moving hero) and `/ms/help` dark at 390; `logo-round11` (no reversed file on nine pages in both themes, every logo on solid white, the header logo's pixels, header words 4.5:1 or more over the worst backdrop) passes in the final run; axe 0 on every page type in both themes (R11-4) | **Accepted** |

### Floor plans (client's added request)

| Claim | Measured here | Verdict |
|---|---|---|
| Counts per terminal and category (data log) | From the registered maps (`plans-dump.mts`): **KLIA T1 160 drawn** (shop 59, dine 51, money changer 11, SIM 5, car rental 5, rest 4, sensory walls 4, ATM 3, baggage 3, taxi 3, clinic 2, lounge 2, 1 each of calm room, lost and found, parking, porter, prayer room, shower, smoking, other) and **13 listed** (ATM 5, car rental 2, nursing 2, 1 each of lounge, prayer, rest, smoking); **klia2 133 drawn** (shop 55, dine 43, money changer 7, sensory walls 4, rest 4, baggage 3, 2 each of ATM, clinic, lounge, SIM, 1 each of bus, calm room, lost and found, other, pharmacy, porter, shower, smoking, taxi) and **21 listed**; hours on **146** and **119** points; candidates Penang **10 / 20** (registered, as the interface log says), Langkawi **5 / 22**, Kota Kinabalu **20 / 3**, Kuching **7 / 15**: **every figure as logged** | **Accepted** |
| Every point has a source; positions say how precise they are | **0** published points without a source on any plan; precision `zone` or `landmark` on every published point (T1 153 zone, 7 landmark; klia2 129 and 4), none `exact`; each plan has its basis line | **Accepted** |
| Points match MAHB's published listing | Spot-check of **10 points** not in the critiques' 18 (MAHB's Shop, Dine & Services pages for T1 and klia2, loaded in Chromium with a generic browser User-Agent, "Load More" clicked like a visitor at 2.5 s intervals; 161 and 125 records came through): T1 Burger King MTB-4-L01, Kepler LB-2-L01, Food Garden MTB-2-L03, Travelex CPD-3-A03, Menara Clinic SAT-P-A07; klia2 A&W S6-3-A04, Caring Pharmacy S2-3-A42 (07:00 to 23:00), Starbucks S2-3-L01, Napzone S2-3a-L02, Clinic Menara S2-2-L01: **10 of 10 match** on name, lot, level or area, side (MAHB's Public and Passenger) and hours, the category in our words. Two notes: Napzone's level 3A is read from its lot (MAHB's location says "LEVEL 3 - DEPARTURE HALL"), and Clinic Menara is listed twice by MAHB under two categories, merged here as the log says | **Accepted** |
| Levels, filters, search, deep links, keyboard zoom, route hand-off | `floor-plan-round11` (terminal switching and loading, levels, a filter on plan and list and in the address, search to a card with source and date, deep links, the route hand-off, keyboard zoom and the single marker tab stop, the phone sheet, axe on three plan pages in both languages and themes) passes in the final run, after R11-12 item 2 | **Accepted** after the fix |
| `/en/kul/map` carries Terminal 1 only, 681 KB raw, 86 KB gzip; first-load JS 206.6 | **688 KB raw, 86.4 KB gzip**, Terminal 2's places not in it (the T2 plan is the 118 KB static `/[lang]/kul/map/plan/T2`, 200); first-load JS **206.7** (+0.1, R11-12 item 2) | **Accepted** |
| Site search agrees with the plans (Polish 0 blocker 1) | The search index's 940 documents check clean (R11-6); `search.test.ts`, `ask-round4` and `ask-round6` pass | **Accepted** |

### Hero motion (client request 2)

| Claim | Measured here (`r11-probe.mjs` heroes and blocked blocks; ffprobe) | Verdict |
|---|---|---|
| Video on the home, KLIA, Langkawi and the Flights network page; a slow drift of the photograph on Penang, Kota Kinabalu, Kuching, KLIA transport, the six other network pages and the corporate home (and the guides hub) | On 20 loads per width: `data-hero-motion="video"` on `/en`, `/ms`, `/en/kul`, `/ms/kul`, `/en/lgk`, `/en/flights`, `/ms/flights`; `"drift"` on `/en/pen`, `/en/bki`, `/en/kch`, `/en/kul/transport`, the six network pages, `/en/corporate`, `/ms/corporate` and `/en/guides`; the drift animation running where motion is allowed | **Accepted** |
| The clip is attached only after `load` and while in view; one rendition; muted, looped, hidden from assistive technology | Each video page requested **exactly one file** (the 1280 px WebM at 1440, the 480 px phone WebM at 390 on the home, KLIA and Langkawi); `src` empty in the static HTML (`preload="none"`); `muted`, `loop`, `aria-hidden="true"` on every clip; `motion-round11` (the clip requested only after `load`, paused out of view and in a hidden tab, CLS 0.01 or less while the clip arrives) passes in the final run; R11-10: no clip under reduced motion or in print on 132 loads | **Accepted** |
| Never under reduced motion (system or the site's Display setting), Save-Data, 2G, or a phone on 3G | 24 loads (`/en`, `/en/kul`, `/en/lgk`, `/en/flights` x six modes): **no clip requested** under the system setting, the site setting, Save-Data, 2G and a phone on 3G; one under neither. Under reduced motion (either source) no Pause button and no drift; under Save-Data, 2G and phone 3G the poster drifts and the button shows | **Accepted** |
| A Pause control on every moving hero, named in both languages, keyboard operable, 40 px (44 on touch), in one place | On all 20 key pages at 1440 the button sits at **x 1388, 40 x 40, 8 px above the hero's foot** (on KLIA transport, since R11-12 item 3, 8 px above the rising answer's edge); at 390 at the top right of the band, **44 x 44** (KLIA transport's band at 390 has its own, the desktop band's hidden); names "Pause the background video" / "Jeda video latar" and "Pause the background motion" / "Jeda gerakan latar"; `motion-round11` (Pause by keyboard, its name and status, the next key page paused, Play resumes) passes | **Accepted** |
| No audio track; total public/video size | **12 video files, 1 stream each, all video (VP9 or H.264), no audio stream**; MP4s `faststart` (the `moov` box first); `public/video` **9,043,205 bytes** with the posters (15 files; the motion log's 10.99 MB was before Polish 0 re-encoded the phone renditions to 0.29 to 0.35 MB), under the 15 MB budget | **Accepted** |
| Credit for every clip | `/en/credits` and `/ms/credits` credit all three clips; each video hero carries "Video: author, licence" (`/en` and `/en/lgk` "Tommy Creation, CC BY 3.0", `/en/kul` and `/en/flights` "Meandkancil2020, CC BY-SA 4.0") | **Accepted** |
| The poster is the LCP element; LCP no worse than round ten | R11-7 | see R11-7 |
| Contrast over sampled frames | R11-5 | see R11-5 |
| Phone renditions; the Flights page on a phone | At 390 the Flights network page requests **the desktop `klia-approach.webm` (808,627 bytes)** for its 1.6:1 band (critique 11-1 issue 5, as `HeroClip phoneCrop={false}` documents) | **Open** (R11-14) |

### Speed and Polish 0

| Claim | Measured here | Verdict |
|---|---|---|
| Speed: the directory hydrates instead of being rebuilt; TBT 377 → 139 ms, performance 80 → 92, LCP 3.77 → 3.10 s | Lighthouse, same machine (R11-7): TBT **465 → 108 ms**, performance **77 → 93**, LCP **3.77 → 3.10 s** (round ten built here → build 3); the lead card's photograph is the LCP element; CLS 0 to 0.0045 in Malay at 1440 (R11-9, round ten 0.0106) | **Accepted** |
| Speed: the six other photo-led pages unchanged at about 3.0 to 3.4 s simulated; the poster or photograph is the LCP element | R11-7 | **Accepted** as a description; the target is not met (R11-14 item 1) |
| Polish 0 blocker 1: search agrees with the plans (one result per brand per terminal; gaps retired only where a plan draws the kind) | R11-6 (940 documents, 0 broken); `search.test.ts`, `ask-round4`, `ask-round6` pass | **Accepted** |
| Polish 0 blocker 2: sparse levels open as a named row in the middle | `map-logic.test.ts` "sparse levels open on their places" (5 tests) passes; `floor-plan-round11` passes | **Accepted** (not re-measured on screen here; critique 11-1 looked) |
| Polish 0 issue 2: the drone loops are boomerangs | `videos.test.ts` (a boomerang lasts twice its segment plus 1.2 s) passes; durations here 8.14 s and 7.14 s (ffprobe) | **Accepted**; the home clip's turn is critique 11-1 issue 2 (R11-14 item 5) |
| Polish 0 issue 5: phone renditions 0.29 to 0.35 MB; a phone on 3G keeps the poster | The three phone WebMs 299,669 to 343,109 bytes, MP4s 291,987 to 350,054; no clip requested for a phone on 3G (R11-11, hero motion) | **Accepted** |
| Polish 0 issue 10: Pause in one place, x 1388 at 1440, covering nothing | x 1388, 8 px above the hero foot on all 20 key pages; covering nothing on ten key pages at 768 to 1920 px, **except KLIA transport, where the answer covered the credit and part of the button** (R11-12 item 3, fixed) | **Accepted after the fix** |
| Polish 0 issue 11: klia2 S6 lots' "Published location" verbatim | A&W S6-3-A04 reads "Level 3, international departure level, lot S6-3-A04" against MAHB's "LEVEL 3 – INTERNATIONAL DEPARTURE LEVEL" (spot-check) | **Accepted** for klia2; Terminal 1 still paraphrased (R11-14 item 3) |
| Polish 0 issue 12: one spelling of the Chairman's name | `corporate` asserts no heading with "Tan Sri Dr." and the published form in the timeline; passes | **Accepted** |

## R11-12. Regressions and defects found, and what was done

1. **The moving heroes broke the guides hub's status line (regression from "Hero motion"), fixed in product code.**
   Build 1's full run failed `guides` "hub lists guides and filters by who they apply to" in both projects:
   `getByRole('main').getByRole('status')` found **two** status regions, the hub's "11 guides" count and an empty
   `<span role="status">` inside the hero, which `HeroMotionToggle` renders to confirm Pause/Play. Every large
   `PageHero` with a photograph drifts since round eleven, the guides hub's included, so the hub gained a second
   status region in `<main>`. Reported by "Floor plans: interface" and Polish 0 as a failure outside their work
   ("the guides hub's two status regions") and left open; the motion log's e2e set did not include `guides`. Fix
   (`src/components/ui/hero-motion-toggle.tsx`): the confirmation stays a polite `role="status"` line, but is a
   page-level announcement rendered at the end of `<body>` through a portal from hydration on (`useHydrated`,
   `createPortal`); it is empty until the button is pressed, so nothing is announced on load and the static HTML no
   longer has it. Checked on build 2: `guides` and `motion-round11` **78 of 78** (motion's "Pause stops the clip, is
   named and announced" still finds exactly one status "Background video paused"); the static HTML of `/en/guides`
   has no hero status span; axe 0 on every page type (R11-4); first-load JS +0.1 KB on the routes with a hero.
2. **Keyboard zoom on the floor plan lost part of each step when keys were pressed quickly (product defect), fixed.**
   Build 1's full run failed `floor-plan-round11` "keyboard: the plan zooms with plus and minus…" (desktop), and
   repeated with four workers it failed **20 of 20** (one worker: 3 of 3 passed). A probe of the test's steps
   (`kb-probe4.mjs`) showed why: each zoom (`+`, `-`, the buttons) started from the frame being drawn, and a new step
   cancels the running 280 ms animation, so `+ + +` pressed faster than the animation ended short of three steps (in two
   of four parallel runs of the probe); at that zoom the place nearest the middle of Gates is still a dot, not a named
   marker. Fix (`src/components/map/map-canvas.tsx`): a pan or zoom step starts from where the previous step is heading
   while its animation runs (`stepFrom`, within 320 ms of it), so three presses are always three steps; drag, pinch and
   wheel are unchanged. Checked on build 2: the test **20 of 20** with four workers; `map.spec` "search a place…" 40 of
   40 and the rest of the floor-plan spec in the final run (R11-4).
3. **KLIA transport's photo credit hidden under the fares card, and its Pause button partly covered at 1024 px
   (regression from Polish 0 issue 10), fixed in product code.** The settled pixel check (R11-5) measured "Photo:
   Pangalau, CC BY-SA 4.0" on `/en/kul/transport` and `/ms/kul/transport` at **1.38:1** in the light theme at 1440, and
   the clip check on every frame. Hit-testing the corner at five widths (`toggle-cover.mjs`): at 1024, 1280 and 1440 the
   credit was under "Published fares to KL Sentral" (15, 15 and 9 of 15 points covered; only "CC BY-SA 4.0" showed), and
   at 1024 the Pause button too (3 of 15 points). Polish 0 moved the place band's credit from the top right to the
   bottom right beside the new Pause button, the corner that the answer panel covers from `lg` up as it rises 4.25rem
   over the band (`ServiceIntro`, `answer-rise lg:-mt-[4.25rem]`; the component's own comment says so). Round ten's
   build, served here, has the credit at the top right, uncovered. It hid an attribution the CC BY-SA licence requires
   and part of the motion control (WCAG 2.2.2). No other page was affected: of ten key pages at 768 to 1920 px only KLIA
   transport's credit or button was covered. Fix (`src/components/facilities/service-frame.tsx`): where an answer rises
   over the band, the credit and the Pause button are placed in the band's corner above the answer's top edge from `lg`
   (`answerOver`); below `lg` and on every other hero nothing moves. Checked on build 3: the credit and the button
   covered at **0 of 15** points at 768, 1024, 1280, 1440 and 1920 in both languages (screenshot at 1024 looked at: the
   pill and the button sit above the card); the credit **10.72:1** or more settled and over 8 drift positions in both
   themes; axe 0 on KLIA transport at 390, 1024 and 1440 in both languages and themes (12 loads); first-load JS
   unchanged to the 0.1 KB.

No test was changed, skipped or loosened in this round's verification (the test files are byte for byte those of the
round's last commit, `02fe9f8`). Build 2 differs from build 1 by items 1 and 2, build 3 from build 2 by item 3.

## R11-13. Tests changed in round eleven, checked against the fix log

Every e2e spec, unit test and `scripts/qa/` file was compared with round ten's last commit (`580aa3d`), read from the
object store without running git (`testdiff.py`): **17 changed, 10 new, 0 deleted**; `scripts/qa/` unchanged. Each
change of an asserted behaviour is listed in `docs/qa/fixes/round11.md`, and each follows a client request of this
round or a critique item the round took on:

| Test | Change | Fix-log section | Matches the request? |
|---|---|---|---|
| `e2e/corporate.spec.ts` | About: "Board not published" and "Tan Sri Dr. Azmil Khalid" become the published name, the network fact and the link to the new page; leadership in the page lists; new leadership (11 and 18 cards, sources, 29 portraits with alt text, the biography sheet by keyboard: Enter opens, focus to Close, Escape returns), Malay and governance tests | Corporate pages; Polish 0 issues 8 and 12 | Yes (request 1). Stricter: more assertions; the inline biography became a named dialog |
| `e2e/map.spec.ts` | Honesty chip "Schematic floor plan, not to scale"; filters open the phone sheet and read `category=`; "an airport without a map" moves from Penang to Kota Kinabalu; the phone-bar test leaves out the drawing (one tab stop) and adds the card-fits-the-screen assertion | Floor plans: interface | Yes (the floor plans). The one exclusion is offset by a new, stricter assertion |
| `e2e/layout-round4.spec.ts` | The chip's words; the shared-tag test opens the phone sheet | Floor plans: interface | Yes |
| `e2e/polish2-round10.spec.ts` | Hub chip precondition: the ring hidden (codes are drawn now); directory overlap by pixel hit-testing (Voronoi cells) | Map and network pages | Yes (the map items); equally strict |
| `e2e/ask-round4.spec.ts`, `e2e/ask-round6.spec.ts` | "smoking", "pharmacy", "farmasi", "charging", "money changer" lead with the published places, no "not published" line | Polish 0 blocker 1 | Yes (the floor plans; search agrees with them) |
| `e2e/guides.spec.ts` | KLIA gaps note "Checked … on 5 December 2026" | Floor plans: data | Yes |
| `src/components/airport/network-map-codes.test.ts` | Rewritten for per-band placement; stricter coverage (every band, title discs, pointer cells) | Map and network pages | Yes |
| `src/components/coming-soon/coming-soon-model.test.ts` | "Ready now" equals the airport's sections (was: allowed a separate transit item); island and remote promises | Page defects items 3 and 4 | Yes; stricter |
| `src/components/coming-soon/coming-soon-photos.test.ts` | Additions: card spread (no photograph over 25 %), section fit | Page defects item 2; Polish 0 issue 6 | Yes |
| `src/components/corporate/corporate-content.test.ts` | Sources read from `LEADERS`; report library test | Corporate pages | Yes |
| `src/components/map/map-logic.test.ts` | Level order and food count; zoom limit 8 (was 6); first view frames the places on a wide frame too; labels from zoom 1; 19 new floor-plan tests | Floor plans: data, interface; Polish 0 | Yes |
| `src/content/content.test.ts` | One schematic T1 map with 25 to 40 points becomes the T1 and T2 plans (198 and 135 places) | Floor plans: data | Yes |
| `src/content/images.test.ts` | `public/images/corporate` left out of the 14 MB photograph budget (its own list and budget in `leadership.test.ts`) | Corporate pages | Yes; the photographs' budget unchanged |
| `src/lib/i18n/i18n.test.ts` | `heroMotion: []` in the scoped-namespace map | Hero motion | Yes; no assertion weakened |
| `src/lib/map/map.test.ts` | Nearest smoking room from Row B is the published Satellite lounge (was none) | Floor plans: data | Yes |
| `src/lib/search/search.test.ts` | Money changer, pharmacy, smoking, charging gaps retired where a plan draws them; new floor-plan search tests (no gap covers a drawn kind) | Polish 0 blocker 1 | Yes; the new rule is stricter |

New: `e2e/floor-plan-round11.spec.ts`, `e2e/logo-round11.spec.ts`, `e2e/map-round11.spec.ts`,
`e2e/motion-round11.spec.ts`, `e2e/pages-round11.spec.ts`, `src/components/shell/section-agreement.test.ts`,
`src/components/ui/hero-motion-rules.test.ts`, `src/content/floor-plans.test.ts`, `src/content/leadership.test.ts` and
`src/content/videos.test.ts`. No test was skipped (the new skips are project conditions of the new specs, by design:
26, R11-4), deleted or loosened.

## R11-14. Open issues, ranked

"Team" = fixable by the delivery team. "Owner" = needs the owner's decision.

1. **LCP on the photo-led first screens is still over 2.5 s in Lighthouse's simulation** (R10-14 item 1, the client's
   round-eleven point). Owner, then team. R11-7: LCP **3.06 to 3.62 s** on the seven photo-led pages (home 3.62, KLIA
   3.32, transport 3.06, parking 3.32, guides hub 3.17, Kuching parking 3.48, the directory 3.10), against 2.80 to 3.77
   for round ten built here; 1.21 to 1.67 s on the other five. The speed log's analysis stands and was not contradicted
   here:
   the poster or hero photograph is the LCP element on every photo-led page, preloaded, 9 to 15 KB; Lantern charges the
   route's head scripts, so the simulated floor is about 3.0 s however small the picture. The client's target is
   **not met in this method and not proven on devices**: record real-device filmstrips (critique 11-1 issue 11) before
   calling it either way.
2. **The floor plan is still a small schematic panel, not "a detailed map of the floorplan"** (critique 11-1 issues
   1, 3 and 4). Owner and team. At 1440 the drawing is 726 x 419 beside a 24 rem column; on a 390 phone it starts about
   550 px down; the satellite levels name a quarter to a half of their places at the first view and are fields of
   identical icons; the walk graph's dotted corridors cross the halls. The data under it is exact (R11-11) and the
   honesty labels are right; this is the next piece of work the critique sizes at about two days.
3. **Smaller floor-plan items** (critique 11-1 issues 8 and 9). Team, an hour each. "Published location" on Terminal 1
   is our paraphrase of MAHB's zone and location strings, not the strings (klia2's S6 lots were fixed in Polish 0);
   the phone list sheet closes on Escape only from its header bar (`map-explorer.tsx`, the `onKeyDown` on the header
   `div`), not from the list that receives focus when it opens.
4. **The intermittent "Try again" test on the home** (`access-round6` item 1). Team. Failed **once in each full run**
   (build 1: Malay, desktop; build 3: English, desktop), **4 of 40** repeated with four workers on build 3 (all Malay, 3
   desktop and 1 phone) and 2 of 40 on build 1, **0 of 20** with one worker. Not a product failure: in every failure the
   saved flight did arrive (the screenshot shows MH 2626), but the import's own 5-second retry fired between the test
   setting the connection back and its click, so the button it was clicking had gone (once Playwright also reported
   `<html>` intercepting the click while the slot re-rendered). New this round: round ten passed it in every run. A
   likely cause is the extra main-thread work of the hero clip, which plays during the test since the home moves; not
   proven, and the test was not changed. The fix belongs in the test (accept the card arriving by itself as well as by
   the click), which only its owner may change through a fix log.
5. **The moving heroes' remaining critique items** (critique 11-1 issues 2, 5, 10 and 12). Owner and team. The home
   clip whips into a turn and rewinds every 8 s (critique 11-1 measured the largest frame step at 3.0x the median
   before the turn; not re-measured here); the Flights
   network page sends a phone the 808 KB desktop clip; KLIA's desktop clip is soft (upscaled from 854 px) and shows the
   airline's winglet tip; the home hero is crowded, the clip visible only in a strip at 1440. Penang, Kuching, Kota
   Kinabalu, KLIA transport and six network pages drift a photograph until Malaysia Airports' own footage exists.
6. **Leadership opens on text, not faces** (critique 11-1 issue 6). Team. At 1440 the first screen ends before the
   first portrait. One data note from this check: the Managing Director's management card uses his Board portrait,
   while the Management Team page publishes a different photograph of him; both are his published photographs.
7. **Photographs** (critique 11-1 issue 7; round ten's item 4). Owner. Pangkor (8 pages), Labuan (6) and Sibu (3)
   still open on the wing photograph; Penang's heritage photographs sit on its terminal-map, lounges and facilities
   cards; no photograph of KLIA's shops or restaurants for KLIA's shops-and-food cards. `public/images` is 31 KB under
   its 14 MiB test, so new photographs need room first.
8. **Thin margins.** Team. First-load JS: the guides hub (170.8) and corporate About (170.2) crossed the 170 KB
   content-page line, every route with a hero carries the toggle's 0.9 KB, and the map route grew 6.8 KB (still 43 KB
   under 250); CSS 39.4 KB (+2.3). Static HTML **910 files, 228.9 MB** (round ten 224.2 MB).
9. **CLS on KLIA's overview outside Malaysia's time zone** (N6 item 4, R10-14 item 7). Team. R11-9: KLIA's overview in
   Malay at 1440 **0.0309 to 0.0321** with the browser outside Malaysia's zone (the zone label added after hydration,
   the row wrapping; N6 item 4's options stand). New and small: the home at 1440 by night, 0.0021 + 0.0014 as the board
   preview's rows fill in (3 of 6 loads per language).
10. **`npm audit` (with development packages): 1 critical, 1 low** (R10-14 item 9, unchanged). Team. `cross-spawn`
    under `eslint` and `minimatch` under `@typescript-eslint/typescript-estree`; `--omit=dev` 0.
11. **Carried:** the Malay corporate titles and biography summaries are ours (MAHB's Malay pages carry English) and,
    like all Malay copy, wait for the native-speaking editor; phone heights other than 844 (N6 item 8); the brief's
    task-success targets cannot be measured in a prototype.

Closed in this round (each checked above): round ten's open items 2 (the map test's `target-size`: 40 of 40; the hub
line: 40 of 40), 3 (the fare text), 5 (faded codes), 6 (`/en/KUL`), 11's skip links, and from item 4 the hub map band,
KLIA's card on most coming-soon pages, Borneo on phones and the generic transport promise on island and remote
airports; the directory's TBT of item 1 (R11-7).

## R11-15. How to reproduce, and the files changed

```bash
npx next typegen && npx tsc --noEmit --incremental false && npx eslint . && npx vitest run && npm audit --omit=dev
rm -rf .next && NEXT_PUBLIC_SITE_URL=http://localhost:3100 npx next build
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3100 &   # in its own process group; stop it by the group
npx playwright test --trace off --workers=4 --output=<folder outside the repository>
npx playwright test e2e/map.spec.ts -g "search a place, read its details" --project=desktop --repeat-each=40 --workers=4 --trace off
npx playwright test e2e/polish-round10.spec.ts -g "every hub line is drawn to its end" --repeat-each=10 --workers=4 --trace off
npx playwright test e2e/floor-plan-round11.spec.ts -g "keyboard: the plan zooms" --project=desktop --repeat-each=20 --workers=4 --trace off
python3 scripts/qa/crawl-static.py http://localhost:3100 out/crawl-static.json && node scripts/qa/search-index.mjs
node scripts/qa/crawl-rendered.mjs --out=out/crawl-rendered.json --clock=2026-12-06T09:00:00+08:00 --flight=ak6336-20261206-d
python3 scripts/qa/canonical.py http://localhost:3100 out/canonical.json /en/corporate/leadership /ms/corporate/leadership …
python3 scripts/qa/rc-scan.py http://localhost:3100 out/rc-scan.json && node scripts/qa/first-load-js.mjs .next out/fljs.json
B=http://localhost:3100; LIGHTHOUSE_CLI=<separate install>/node_modules/lighthouse/cli/index.js node scripts/qa/lighthouse.mjs \
  docs/qa/lighthouse-round11 3 --diagnostics en=$B/en en-kul=$B/en/kul en-kul-map=$B/en/kul/map \
  en-kul-transport=$B/en/kul/transport en-kul-parking=$B/en/kul/parking en-guides=$B/en/guides \
  en-concierge=$B/en/concierge en-help=$B/en/help en-kul-flights=$B/en/kul/flights \
  flight-page=$B/en/kul/flights/ak6336-20261206-d en-airports=$B/en/airports en-kch-parking=$B/en/kch/parking
# session scratch (r11-verify/scripts): round ten's scripts, extended for this round
python3 -I sections-check.py $B out.json          # 702 section URLs, "Ready now" against the pages, redirects (capitals), 404s
SCROLL=top node axe-sweep.mjs $B out.json <390|1440> light,dark en,ms      # 67 page types
node photo-contrast-r10.mjs $B out.json <390|1440> light,dark <paths>      # ANIM=0.5 ANIM_RESTART=1 for mid-animation
FRAMES=8 node clip-contrast.mjs $B out.json <390|1440> light,dark <the 15 moving heroes>
DATE=2026-12-06 CPU=4 PAGES='/,/kul,/kul/transport,/kul/map?from=l5-kerb&to=g-gates-c,/airports,/kch/parking,/parking' \
  node cls5.mjs $B out.json 3 <1440|390> day,night en,ms
node motion-states.mjs $B out.json <1440|390> reduce-system,reduce-site,print,nosupport,motion <22 paths>
node r11-probe.mjs $B out.json maps,board,heroes,blocked && node toggle-cover.mjs $B <paths>
python3 -I corp-parse.py … && python3 -I leaders-compare.py …   # leadership against MAHB's pages (generic User-Agent)
node mahb-listing.mjs <MAHB Shop, Dine & Services URL> <dir> 16 && python3 -I spot-compare.py …   # floor-plan spot-check
python3 -I gitextract.py <repo root> 580aa3d <dir>   # round ten's tree, read-only from the object store, built on 3110
```

The section, axe, pixel, motion, probe, leadership, floor-plan and git-reading scripts are in the session scratch folder
(`r11-verify/scripts/`); they are not part of `scripts/qa/`. Nothing fetched from MAHB was written into the repository.

Files changed in this round's verification: `src/components/ui/hero-motion-toggle.tsx` (the Pause/Play confirmation
as a page-level status line, R11-12 item 1), `src/components/map/map-canvas.tsx` (pan and zoom steps from the step in
progress, R11-12 item 2), `src/components/facilities/service-frame.tsx` (the place band's credit and Pause button
above a rising answer, R11-12 item 3), `docs/qa/lighthouse-round11/` (new: twelve page summaries and one
`_summary-*.json`) and this section. `.next` holds build 3 (`RiwQtkK-XruwaBN91DyS0`). No git command was run apart
from the one read-only `git status` of R11-2.

# Round twelve: the floor plan as the page, faces on the leadership page, shops and food, hero clips

Owner: release and verification. Date: 6 December 2026 (checks 06:37 to 07:58 UTC, 14:37 to 15:58 Kuala Lumpur
time). Scope: everything `docs/qa/fixes/round12.md` logs: part 1, **the floor plan becomes the page** (commit `9317d5b`,
"Floor plan"), and part 2's two logs, **leadership, shops and food, About, map bytes** and **hero clips and motion
control**. Compared with Round eleven (R11-1 to R11-15). Checked on production builds of the current tree
(`NEXT_PUBLIC_SITE_URL=http://localhost:3556 npx next build` into `.next`, served by
`TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3556`): **build 1 `VdI50wzagFssfolghkPAC`** (the tree as the
fix agents left it) and, after the one fix of R12-6, **build 2 `FHgasgMH7VP-BeyuixLIB`**, which stays in `.next`. A lean
round: one baseline was not rebuilt (round eleven's figures are R11's own), and six screenshots were looked at. Methods
and scripts as R11-15; this round numbers its items **R12-1** onwards. All flight, queue and status data is
demonstration data.

**Result.** The round's work is delivered as logged and **accepted**, after one defect found here was fixed in product
code (R12-6): on phones the leadership page's Board heading ("Board of Directors", "Lembaga Pengarah") was half hidden
under the header once its entrance animation ended, from part 2's last spacing change, which had been checked only on
the dev server. The full suite passed on both builds: **882 of 958 tests on build 2, 76 skipped by design, 0
failed** (build 1: 882 passed, 76 skipped, 0 failed); round eleven's intermittent "Try again" test passed in both runs.
**axe 0** on 64 loads of the round's 8 page types (English and Malay, 1440 and 390, light and dark) and on the 8
leadership loads of build 2; **CLS at most 0.0043** on 48 throttled loads (largest the Malay plan at 390). Every figure
the fix logs give for the first screen was reproduced to the pixel: the plan 1142 x 647 at y 413 (1440) and 390 x 590 at
y 275 (390), the Chairman's portrait at 636 to 855, the Malay home's Pause button at 853 to 893. A phone now downloads
one clip of at most 640 px on every page with a moving hero (the Flights page **299,249** bytes, was 808,627), and the
home clip's largest frame step within 1 s of a turn is **1.16x to 1.48x** its median (was 2.90x). Not met or not
proven: the map's first-load JS is **209.4 KB**, 0.7 KB over part 2's target (+2.7 on round eleven); Lighthouse ran on a
host about 40 % slower than round eleven's (CPU benchmark median 1,850 against 3,063), so its TBT figures do not
compare, and on it the map's TBT is **400 ms**; photo-led LCP stays over 2.5 s (home 3.69 s). Open, ranked in R12-12.

## R12-1. Results against Round eleven

| Check | Round eleven (R11-1) | Round twelve |
|---|---|---|
| tsc, eslint | 0, 0 | **0, 0** (at the start and after the fix) |
| vitest | 54 files, 748 passed | **54 files, 767 passed**, 0 skipped |
| `next build` | 928 static pages, 0 warnings | **928 static pages**, 0 warnings; build 1 79 s (over round eleven's `.next`), build 2 40 s |
| Static HTML in `.next` | 910 files, 228.9 MB | **910 files, 229.2 MB** |
| Playwright (4 workers, `--trace off`) | 946 tests: 872 passed, 73 skipped, 1 failed (intermittent) | **958 tests: 882 passed, 76 skipped, 0 failed** on build 2 (21.7 min); build 1 **882 passed, 76 skipped, 0 failed** (20.2 min) |
| axe (WCAG 2.0 to 2.2 A and AA) | 536 loads, 0 violations | **64 loads** (8 page types x en, ms x 1440, 390 x light, dark) **+ 8** (leadership, build 2): **0 violations**, every load 200, one `h1`, no sideways scroll, no console error |
| CLS, 4x CPU | 168 loads, largest 0.032 (KLIA overview, Malay, 1440) | **48 loads** on the round's pages (R12-7), **largest 0.0043**, 0 over 0.01 |
| First-load JS, home / map | 199.5 / 206.7 KB gzip | **199.5 / 209.4** (+0.0 / +2.7); every other route within +0.2 |
| First-load CSS | 39.4 KB gzip | **39.8** |
| Routes at 170 KB or less | 21 of 48 | **21 of 48** |
| Lighthouse (median of 3) | 12 pages; home perf 90, LCP 3.62 s, TBT 68; map 100, 1.52 s, 47 | 4 pages on a slower host (R12-8): home **78, 3.69 s, 459**; map **90, 1.51 s, 400**; Flights 89, 3.03 s, 176; leadership 91, 3.18 s, 190; accessibility 100 in all 12 runs |
| Video a phone downloads (390 x 844) | home 343,109; `/flights` 808,627 (desktop file) | home **300,087**; KLIA 339,311; Langkawi 299,669; `/flights` **299,249**; one file each, at most 640 px wide |
| Home clip, largest step within 1 s of a turn / median | 2.90x (fix log; not re-measured in R11) | **1.16x to 1.48x** across the four files; loop seam 0.32x to 1.03x |
| `public/` | 23,849,993 bytes | **23,734,551** (`public/video` 17 files, 8,927,763) |

## R12-2. Clean-up before the checks

- No process listened on ports 3550 to 3556 (`/proc/net/tcp`: only 2024 and two high loopback ports, as in R11-2), and
  no `next`, Playwright or Lighthouse process was running. No `.next-*` folder, no `.data/` and no `__pycache__` existed.
- **One leftover: `test-results/`** (a `.last-run.json` of 05:29 UTC, "passed", from a Playwright run of the part-1
  check); deleted.
- `tsconfig.json` is byte-identical to the committed one (`9317d5b`, read from the object store, no git command), and
  `next-env.d.ts` (ignored by git) names only `.next`; copies were kept in the session scratch folder and compared after
  each build: identical.
- `.next` held round eleven's build 3 (`RiwQtkK-XruwaBN91DyS0`), which build 1 replaced. No git command was run.

## R12-3. Static checks, unit tests and build

| Check | Result |
|---|---|
| `npx tsc --noEmit` | **0 errors**, at the start and after the fix |
| `npx eslint` | **0 problems** (whole tree at the start; the two changed files after the fix) |
| `npx vitest run` | **54 files, 767 passed, 0 skipped** (R11: 748; this round added the plan's first-view, published-location, outlet and clip tests) |
| `next build` | **928 static pages, 0 warnings**, both builds. Build 1 `VdI50wzagFssfolghkPAC`: 79 s (compile 12.4 s, TypeScript 22.5 s, pages 33.2 s). Build 2 `FHgasgMH7VP-BeyuixLIB`: 40 s (pages 28.6 s). Leadership, About this prototype and corporate About are still `○` in both languages |
| `npm audit` | not re-run this round (R11-3: 0 with `--omit=dev`; 1 critical, 1 low in development packages) |

## R12-4. End-to-end and accessibility (production builds, desktop 1440 x 900 and phone Pixel 7 390 x 844, `--trace off`, 4 workers)

| Run | Build | Tests | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|---|---|
| Full suite | 1 | 958 | **882** | **0** | 76 | 06:41 to 07:02 UTC, 20.2 min (R11: 14.6 min for 946); no retries configured, none needed |
| `corporate.spec` "leadership shows the faces…", with R12-6's new assertion | 1 | 2 | 0 | **2** | 0 | the defect of R12-6, both projects, at 390 |
| `corporate.spec`, whole | 2 | 30 | **30** | 0 | 0 | after the fix |
| Full suite | 2 | 958 | **882** | **0** | 76 | 07:31 to 07:53 UTC, 21.7 min; the new assertion passes in both projects |

- The 76 skips are the specs' own phone-only and desktop-only conditions and `map.spec`'s C-06 status sweep (needs
  `E2E_STATUS_CODES`), as in round eleven (73) plus this round's new single-project tests.
- **axe sweep** (`axe-sweep.mjs` of R11-15, `SCROLL=top`, the clock fixed at 09:00 Kuala Lumpur time, a fresh client
  address per load): the home, `/flights`, `/corporate/leadership`, `/kul/shop-dine`, PAUL Le Cafe's page,
  `/about-this-prototype` (the About page this round changed), `/corporate/about` (the leader cards' other layout) and
  `/kul/map`, in English and Malay, 1440 and 390, light and dark: **64 loads, 0 violations**, all 200, one `h1` each, 0
  sideways scroll, 0 console errors. Build 2, leadership again (en, ms x 1440, 390 x light, dark): **8 loads, 0
  violations**, and the Board heading clear of the header at every point measured, English and Malay.

## R12-5. First-load JavaScript and CSS (`scripts/qa/first-load-js.mjs`, gzip KB; 48 page routes; framework 128.7)

Against round eleven's build 2 (R11-8) and part 1's final build (the coordinator's check, `r12-check/fljs.json`). Build 2
measures the same as build 1 on every route, to the byte.

| Route | Round eleven | Part 1 | Round twelve | Change on R11 | Why (fix log) |
|---|---|---|---|---|---|
| `/[lang]/[airport]/map` | 206.7 | 210.7 | **209.4** | **+2.7** | the plan's layout and first view (part 1, +4.0); doorways, gate frontages, check-in islands and the two inline scripts moved to the server (part 2, −1.2) |
| `/[lang]/[airport]/shop-dine` | 199.1 | 199.1 | **199.3** | +0.2 | outlet locations from the listing, the plans' counts |
| `/[lang]/[airport]/shop-dine/[outlet]` | 182.4 | 182.4 | **182.6** | +0.2 (+216 B on part 1) | the same |
| `/[lang]` (home) | 199.5 | 199.5 | **199.5** | +3 B on part 1 | the clip's `turnEase` |
| Every other route | | | | **−0.1 to +0.1** | |

- **Over 250: 0.** The largest is still My journey (224.4). **21 of 48 routes at 170 KB or less**, as round eleven.
- **The map's target is not met**: part 2 aimed at 208.7 (part 1's open item 1: back within +2 KB of round eleven) and
  reached 209.4 (214,465 bytes). Still 46 KB under the 256 KB Lighthouse script budget.
- **CSS 39.4 → 39.8 KB** gzip (+0.4: the plan's layout, the leadership tiles, the hero safeguards; +153 B on part 1).

## R12-6. Defect found and fixed

1. **The leadership page's Board heading was half hidden on phones** (part 2, "Leadership", the spacing change after
   build 2 that was checked only on the dev server). Below 640 px the content column is pulled 16 px into the header's
   bottom padding (`-mt-4`); the header (`PageHero`: `relative isolate overflow-hidden bg-page`) is positioned and the
   column was not, so the header painted over it. While the heading's entrance (`reveal-rise`, 760 ms, a transform) ran,
   the transform lifted it above the header; at 0.5 s it had settled at y 469.7 under the header's foot at 485.7, and
   `elementFromPoint` at 10, 20, 35 and 50 % of its height hit the header, in English and Malay, at 390 and 360 px (at
   1024 and 1440 the column has no negative margin). The screenshot showed only the lower half of "Lembaga Pengarah".
   The e2e test measured the portraits, not the heading, and a check taken during the entrance passes, which is why
   nothing failed.
   - **Fix** (`src/app/[lang]/corporate/leadership/page.tsx`): the column is `relative`, so it paints above the header.
     No layout change: the portraits stay at 648 to 861 (English) and 669 to 882 (Malay) at 390 x 844, first-load JS and
     CSS are unchanged to the byte, CLS 0 to 0.0001 on build 2 (12 throttled loads).
   - **Test**: `e2e/corporate.spec.ts` "leadership shows the faces in the first screen at 1440 and on a phone" now also
     waits for the heading's entrance to finish and asserts that no point of the Board heading lies under another
     element. It **failed on build 1** (both projects, at 390) and **passes on build 2**. Logged in the fix log under
     "Verification fixes".

## R12-7. Layout shift with a 4x slower CPU (`cls5.mjs` of R10-9 with a 09:00 clock; build 1)

R10-9's method: every shift without recent input from the start of the load until 4 s after `load`, CDP CPU throttling
4x, a fresh client address per load, Desktop Chrome 1440 x 900 and Pixel 7 390 x 844, the browser clock fixed at 09:00
Kuala Lumpur time on 6 December, three loads each: **4 pages x 2 widths x 2 languages x 3 = 48 loads**, 07:02 to
07:07 UTC, nothing else running. All 200; FCP 260 to 544 ms.

| Page | 1440 x 900: English / Malay | 390 x 844: English / Malay |
|---|---|---|
| Home | **0 / 0** | **0 / 0** |
| `/flights` | 0 / 0 to 0.0001 | 0 / 0 |
| `/corporate/leadership` | 0 to 0.0001 / 0 to 0.0005 | 0 / 0 |
| `/kul/map` | 0.0004 to 0.0010 / 0.0006 to 0.0016 | **0.0023 / 0.0043** (all three loads) |

- **All 48 at 0.0043 or less**, 0 over 0.01. The largest, the Malay plan at 390, is one shift of the time chip's row
  (`div.ml-auto.flex`) at 1.24 s; part 1 measured 0.0023 for the English plan at 390, which this run repeats exactly.
- The home is 0 in every load (the media log measured at most 0.0011 with its own method); round eleven's night-board
  shift (R11-9) was not re-measured (this run is by day).

## R12-8. Lighthouse mobile (`scripts/qa/lighthouse.mjs --diagnostics`, Lighthouse 13.6, Moto G Power, simulated slow 4G, 4x CPU; 3 runs, median)

Build 1, 07:07 to 07:11 UTC, nothing else running, the optimizer warmed first (`warm.mjs`). Results in
**`docs/qa/lighthouse-round12/`** (four page summaries and one `_summary-*.json`; every page 3 valid runs). **This host
is slower than round eleven's**: Lighthouse's CPU benchmark index **1,444 to 2,020, median about 1,850** (an idle
re-run: 1,627), against round eleven's 2,847 to 3,381, median 3,063. Simulated TBT multiplies each observed task by 4,
so it grows faster than the host slows: **the TBT and performance figures here do not compare with R11-7's**. LCP is
simulated from the network and compares.

| Page | Performance (runs) | LCP (runs); element | TBT (runs) | CLS | KiB / requests | Round eleven (R11-7) |
|---|---|---|---|---|---|---|
| `/en` | **78** (78/73/85) | **3.69 s** (3.71/3.69/3.25); the clip's poster | 459 (459/648/327) | 0 | 940 / 56 | 90; 3.62 s; 68; 982 / 56 |
| `/en/flights` (new here) | **89** (89/92/89) | **3.03 s** (3.03/3.03/3.35); the hero photograph | 176 (261/167/176) | 0 | 863 / 44 (the 299 KB band clip) | |
| `/en/corporate/leadership` (new here) | **91** (87/91/92) | **3.18 s** (3.49/3.04/3.18); the Chairman's portrait | 190 (203/190/93) | 0 | 620 / 48 | |
| `/en/kul/map` | **90** (90/85/91) | **1.51 s** (1.54/1.51/1.51); the `h1` | **400** (400/584/360) | 0.003 | 626 / 40 | 100; 1.52 s; 47; 619 / 40 |

- **Accessibility 100 in all 12 runs**; best practices 96 and SEO 69 (`noindex`, by design), as round eleven.
- **Main-thread work, scaled by the benchmark** (total main-thread time x benchmark index, median runs): the home
  10.4 million against round eleven's 10.9 (**−5 %**, the same work on a slower host); the map **8.3 million against 7.4
  (+12 %)**: the plan's layout (`planLayout`, `firstView`) and the larger drawing add real work, but most of its TBT
  rise from 47 to 400 ms is the host. Its two longest tasks are React's (the framework chunk, 267 and 149 ms).
- **LCP**: the home 3.62 → 3.69 s and the map 1.52 → 1.51 s, within their spread; Flights (3.03 s) and leadership
  (3.18 s: the portraits are now in the first screen and the Chairman's is the LCP element) are photo-led and over the
  client's 2.5 s target, like every photo-led page since round ten (R12-12 item 1).

## R12-9. Hero clips (build 1)

- **Bytes a phone downloads** (`r12-probe.mjs video`, Pixel 7 at 390 x 844, the load plus 9 s, CDP byte counts, English
  and Malay): the home **300,087** (`langkawi-coast-phone.webm`, 480 x 360), `/kul` **339,311** (`klia-approach-phone`),
  `/lgk` **299,669** (`langkawi-cenang-phone`), `/flights` **299,249** (`klia-approach-band.webm`, **640 x 360**); one
  file per page, all playing, each a single 206 response of the whole file; `/pen` and `/kch` request none (a drifting
  photograph). The widest file any phone page requests is 640 px.
- **The home clip's turns** (`turnsteps.py`: mean absolute luma difference between consecutive frames at 320 px wide,
  grey, over the whole loop including the seam from the last frame to the first; the turns found as the two slowest
  points half a loop apart): 218 frames, 7.27 s.

  | File | Median step | Largest within 1 s of turn 1 / turn 2 | Loop seam | Largest anywhere |
  |---|---|---|---|---|
  | `langkawi-coast.webm` (1280 x 720) | 2.04 | **1.44x / 1.19x** | 0.32x | 1.97x |
  | `langkawi-coast.mp4` | 2.05 | **1.48x / 1.47x** | 0.48x | 1.94x |
  | `langkawi-coast-phone.webm` (480 x 360) | 2.36 | **1.16x / 1.41x** | 0.47x | 1.91x |
  | `langkawi-coast-phone.mp4` | 2.34 | **1.32x / 1.21x** | 1.03x | 2.01x |

  Every within-turn maximum sits about 1 s from the turn, in the drift, not at the turn; the steps shrink into each turn
  and the seam is no larger than a median step. The media log's own figures (1.09x to 1.49x) use a different turn
  finder; both stay under 1.5x.
- **KLIA's winglet tip** (`redtip.py`: pixels with R > 100 and R > 1.6 G and B, at least 6 in a frame; `r12-probe.mjs
  klia`: the source rows `object-fit: cover` puts on screen): the tip lies in source rows 13 to 67 of the 720 and shows in
  all 240 frames of the file. On `/en/kul` the first visible source row is **84 at 1440 x 900** and **162 at 1920 x
  1080** (0 frames show red), **45 at 1280 x 720** (94 frames; 112 if the crop starts 5 rows higher) and **10 at 1024 x
  768 and 820 x 1180** (all 240). `/en/flights` frames the clip lower (`object-position: 30% 50%`): first row 83 at 1280,
  so no red there.

## R12-10. The round-twelve claims, checked against the builds

### Floor plan (part 1, commit `9317d5b`)

| Claim | Measured here | Verdict |
|---|---|---|
| The drawing at 1440 x 900 is 1142 x 647 at x 149, y 413, the content's full width; 487 px on the first screen | **1142 x 647 at 149, 413** on `/en/kul/map`, with a route and in Malay (`r12-probe.mjs map`); `map.spec` asserts it | **Accepted** |
| At 390 x 844 the drawing is 390 x 590 at y 275, 510 px above the phone bar | **390 x 590 at y 275** (498 tall with a route), the bar at 785: 510 px | **Accepted** |
| Terminal switch with levels and places, honesty chip and zoom in the card's top edge, list and directions under the plan | seen at 1440 and 390 (dark): "7 levels · 198 places", "Schematic floor plan, not to scale" on the drawing | **Accepted** |
| Names at the first view: 39 of 50 on T1 Level 5 at 1440 … ; every level at least 40 % at 1440, 25 % at 390 | not re-counted; the unit test "the plan names its places at the first view" (12 levels, both widths) passes; the 1440 screenshot of Level 5 names most places, none overlapping | **Accepted** on the unit test |
| Doorways, check-in rows B, D, F and G, H, Aerotrain, gate frontages; nothing invented | the rows and doorways drawn on Level 5 (screenshot); unit tests pass | **Accepted** |
| 318 places carry `asPublished` | 172 in `kul-t1.ts`, 145 in `kul-t2.ts`, the Calm Room in `kul.ts`: **318**; the floor-plans unit test passes | **Accepted** |
| The phone sheet closes on Escape from anywhere and returns focus; the filter pill never wraps alone | `floor-plan-round11` passes in both full runs | **Accepted** |
| The place card never covers its place (0 of 4) | not re-measured; the suite passes | **Accepted** on the coordinator's check |
| CLS 0.0004 to 0.0023 | 1440 **0.0004 to 0.0016**; 390 **0.0023** (English), **0.0043** (Malay, not measured by part 1) | **Accepted**, with the Malay figure |
| First-load JS 210.5 (210.7 on the final tree), over its +2 KB budget | 210.7 on part 1's tree; **209.4** now after part 2 | **Accepted**; still over (R12-12 item 2) |

### Leadership, shops and food, About, map bytes (part 2)

| Claim | Measured here | Verdict |
|---|---|---|
| 1440 x 900: the Chairman's and Managing Director's portraits at 636 to 855, English and Malay | **636 to 855**, both, both languages | **Accepted** |
| 390 x 844: first portrait 648 to 861 (half at 755) in English, 669 to 882 (half at 776) in Malay, the bar at 785 | **648 to 861** and **669 to 882**, the bar at **785** | **Accepted** |
| The final spacing change was checked on the dev server only | it hid the top of the Board heading on phones (R12-6) | **Rejected as delivered; fixed here** |
| Leadership still `○` in both languages; MAHB's credit unchanged | `○` for `/en` and `/ms` on both builds | **Accepted** |
| PAUL Le Cafe and Kapten Batik show the listing's location verbatim, Official, after security, and a link to the plan with terminal and level | "SATELLITE BUILDING MEZZANINE, SAT-M-A17" on the list and the outlet page (Official, After security); links `?t=T1&level=SATM&poi=paul-le-cafe-sat-m-a17` and `?t=T1&level=GATES&poi=kapten-batik-sat-p-a10`, in both languages | **Accepted** |
| 7-Eleven CAFe names the two published 7-Eleven stores instead of "Location not published" | the text names MTB-5-L20 and CPBB-2-L01 and L02 and says the listing does not say which, in both languages | **Accepted** |
| Links to the plans' lists: Terminal 1 110 shops and restaurants, Terminal 2 98 | "Terminal 1: 110 shops and restaurants", "Terminal 2: 98" (Malay "kedai dan restoran"), linking `?t=T1&category=shops,food` and `T2` | **Accepted** |
| About this prototype: the maps row "Published places, approximate positions" | the strings in `corporate.ts` (en, ms); `corporate.spec` asserts the row; axe 0 on the page | **Accepted** |
| Map first-load JS 209.4 KB (−1.2), target 208.7 not reached | **209.4** (214,465 bytes) | **Accepted**; target not met |
| CLS: leadership 0, shops 0.0004, About 0, map 0.0023 | leadership 0 to 0.0005; map as above | **Accepted** |
| axe 0 on 40 runs | 0 on this round's 72 loads | **Accepted** |

### Hero clips and motion control (part 2)

| Claim | Measured here | Verdict |
|---|---|---|
| Home clip: loop 7.3 s; largest step within 1 s of a turn 1.09x to 1.49x (was 2.90x) | 7.27 s, 218 frames; **1.16x to 1.48x** with this check's turn finder; seam 0.32x to 1.03x | **Accepted**, figures by method |
| Largest step anywhere 1.9x, in the drift | **1.91x to 2.01x** (the phone MP4 2.01x) | **Accepted with a note**: 2.0x on one file |
| A phone on `/flights` downloads 299,249 bytes, not 808,627; no phone page requests a file wider than 640 px | **299,249** (body; 301,085 with headers), 640 x 360; every phone page one file, at most 640 px | **Accepted** |
| KLIA's winglet tip: 0 of 240 frames at 1440 x 900 and 1920 x 1080; 108 at 1280 x 720 (top edge); tablets show it | 0 and 0; **94 to 112** at 1280 x 720 depending on the exact top crop; 240 of 240 at 1024 x 768 and 820 x 1180 | **Accepted** |
| `/ms` 1440 x 900: Pause 853 to 893, credit 862 to 884, strip foot 851; 1280 x 720 673 to 713 / 682 to 704 / 659; 1920 x 1080 Pause 977 to 1017; light and dark the same | **exactly these**, light and dark; `/en` the same Pause positions | **Accepted** |
| Every clip and poster the same size or smaller; `public/` 23,734,551 bytes | the file sizes match the table; `public/` **23,734,551**, `public/video` **8,927,763** (17 files) | **Accepted** |
| Band renditions have no sound track | `klia-approach-band.webm` 640 x 360, no audio stream | **Accepted** |
| First-load JS: home +3 B, the shop-dine routes +216 and +237 B (not theirs), CSS +139 B | home **+3 B**; the outlet page **+216 B** on part 1; CSS **+153 B** on part 1 (with part 2's pages work) | **Accepted** |
| Home CLS at most 0.0011; axe 0 on 16 variants | home **0** in all 12 loads; axe 0 | **Accepted** |
| `tsconfig.json` and `next-env.d.ts` left without temporary lines | identical to the committed file; `next-env.d.ts` names `.next` only | **Accepted** |

## R12-11. Tests changed in round twelve, checked against the fix log

All changes below are listed in `docs/qa/fixes/round12.md` and assert the new behaviour; none was skipped, deleted or
loosened. 958 e2e tests (R11: 946).

- **Part 1**: `layout-round4` "map on a phone" (the chip inside the drawing; drawing top at or above y 300 and 60 % of
  the screen); `map.spec` "with a route set…" (the drawing at least 1100 px wide and 480 px on the first screen, was the
  whole 419 px) and "no map control is cut…" (`[data-plan-card]`); `floor-plan-round11` two tests wait for the Gates
  plan; added: Escape from the list and a filter chip, the handle's filter pill.
- **Part 2, pages**: `commerce.spec` "search, type and halal filters" ("satellite" now finds Kapten Batik, whose
  published location is the Satellite Building); `corporate.spec` About this prototype asserts the maps row; added: the
  leadership first-screen test, PAUL Le Cafe's location and plan link, the KLIA outlets unit test.
- **Part 2, media**: `motion-round11` "the clip is attached only after the load…" (`/en/flights` on a phone requests
  `-band.webm`); added: no phone clip wider than 720 px, Pause and credit on the first screen; `videos.test.ts` length
  rule uses `turnEase`; added band and key-page checks.
- **Verification**: `corporate.spec` leadership first-screen test extended (R12-6).

## R12-12. Open issues, ranked

"Team" = fixable by the delivery team. "Owner" = needs the owner's decision.

1. **LCP on photo-led first screens is over 2.5 s** (R11-14 item 1). Owner, then team. The home 3.69 s, Flights 3.03 s,
   leadership 3.18 s (its first screen now leads with portraits, so a portrait is the LCP element); the map 1.51 s. Not
   proven on devices: record real-device filmstrips (critique 11-1 issue 11).
2. **The map route's weight and main-thread work** (part 1 open 1, part 2 open 1). Team. First-load JS **209.4 KB**
   (+2.7 on round eleven, 0.7 over part 2's target); main-thread work about +12 % scaled by host speed; TBT 400 ms on
   this slower host (47 on round eleven's). Next steps as logged: compute more of the layout on the server, share one
   name scorer between `firstView` and the drawing; re-measure Lighthouse on a host like round eleven's.
3. **KLIA's winglet tip at 1280 x 720 and tablet widths** (media open 1 and 2). Owner (footage), then team. 94 to 112 of
   240 frames at 1280 x 720, all frames at 1024 and 820 px; the desktop clip is a 1.63x upscale of 854 px footage. The fix
   is MAHB's own footage or the 720p Commons original.
4. **The floor plan's thin margins** (part 1 open 3 to 6). Team. Gates names 41 % at 1440 and klia2 Level 2 25 % at 390,
   against 40 % and 25 % in the test; some places are left out of the first view until zoomed; at 1440 x 900 the drawing
   runs 160 px past the first screen; a click in the same frame as the pointer's arrival can be lost.
5. **The home's first screen in Malay holds only for what was measured** (media open 3). Team. Another journey mode or
   a longer notice can run the hero past `--hero-min`; the Pause button and credit stay on screen, but at 1280 to 1439 px
   the credit can then overlap the notice strip's right end. The Malay quick-action cards are a line taller.
6. **The intermittent "Try again" test** (R11-14 item 4). Team. Passed in both full runs here (2 of 2); not repeated 40
   times, so not closed.
7. **Photographs** (R11-14 item 7). Owner. Pangkor, Labuan and Sibu open on the wing photograph; no photograph of KLIA's
   shops; `public/images` is 31 KB under its 14 MiB test.
8. **Thin margins** (R11-14 item 8). Team. CSS 39.8 KB (+0.4); static HTML 229.2 MB; the Malay leadership portrait clears
   the phone bar by 9 px (part 2 open 3); the home clip's largest step anywhere is 2.0x its median on the phone MP4.
9. **Published hours not shown** for PAUL Le Cafe (24 hours) and Kapten Batik (06:00 to 00:00) (part 2 open 4). Team.
10. **CLS on KLIA's overview outside Malaysia's time zone** (R11-14 item 9). Team. Not re-measured this round.
11. **`npm audit` with development packages: 1 critical, 1 low** (R11-14 item 10). Team. Not re-run this round.
12. **Carried**: the Malay copy waits for the native-speaking editor (the corporate titles and summaries are ours);
    phone heights other than 844; the brief's task-success targets cannot be measured in a prototype; `next dev` reports
    `instant-shell-url-data` for the map route (part 1 open 7).

**Closed in this round** (each checked above): round eleven's item 2 (the floor plan is now the page: full width at
1440, 60 % of a phone's screen, names at the first view, a building rather than a network), item 3 (MAHB's published
location strings verbatim; the phone sheet's Escape), item 6 (faces in the leadership page's first screen, in both
languages), and from item 5 the home clip's turn, the Flights page's phone clip (808,627 → 299,249 bytes) and KLIA's
winglet at 1440 and 1920 (it remains at 1280 and on tablets, item 3 above). Not closed from item 5: the drifting
photographs on the pages without footage.

## R12-13. How to reproduce, and the files changed

```bash
npx tsc --noEmit && npx eslint && npx vitest run
NEXT_PUBLIC_SITE_URL=http://localhost:3556 npx next build
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3556 &   # in its own process group; stop it by the group
PLAYWRIGHT_BASE_URL=http://localhost:3556 npx playwright test --workers=4 --trace off --reporter=line --output=<folder outside the repository>
node scripts/qa/first-load-js.mjs .next out/fljs.json
B=http://localhost:3556; LIGHTHOUSE_CLI=<separate install>/node_modules/lighthouse/cli/index.js node scripts/qa/lighthouse.mjs \
  docs/qa/lighthouse-round12 3 --diagnostics en=$B/en en-flights=$B/en/flights \
  en-corporate-leadership=$B/en/corporate/leadership en-kul-map=$B/en/kul/map
# session scratch (r12-verify/scripts): round eleven's scripts and four new ones
DATE=2026-12-06 CPU=4 PAGES='/,/flights,/corporate/leadership,/kul/map' node cls5.mjs $B out.json 3 <1440|390> morning en,ms
SCROLL=top node axe-sweep.mjs $B out.json <1440|390> light,dark en,ms '/{L}' '/{L}/flights' '/{L}/corporate/leadership' \
  '/{L}/kul/shop-dine' '/{L}/kul/shop-dine/paul-le-cafe' '/{L}/about-this-prototype' '/{L}/corporate/about' '/{L}/kul/map'
node r12-probe.mjs $B out.json <video|home|lead|map|shops|klia>
python3 -I turnsteps.py public/video/langkawi-coast*.{webm,mp4} && python3 -I redtip.py public/video/klia-approach.webm 0,40,45,84
python3 -I fljs-compare.py <r11 fljs.json> <part-1 fljs.json> out/fljs.json
```

Files changed in this round's verification: `src/app/[lang]/corporate/leadership/page.tsx` (the column `relative`,
R12-6), `e2e/corporate.spec.ts` (the Board heading not covered, R12-6), `docs/qa/fixes/round12.md` ("Verification
fixes"), `docs/qa/lighthouse-round12/` (new: four page summaries and one `_summary-*.json`) and this section. `.next`
holds build 2 (`FHgasgMH7VP-BeyuixLIB`). No git command was run.

# Round thirteen: one place model, a concierge grounded in it, first screens

Owner: release and verification. Date: 6 December 2026 (checks 12:34 to 14:25 UTC, 20:34 to 22:25 Kuala Lumpur time).
Scope: everything `docs/qa/fixes/round13.md` logs: **Concierge and search**, **Places** and **First screens and
polish**. Compared with Round twelve (R12-1 to R12-13); round twelve's first-load JS and HTML were measured from its
own build 2 (`FHgasgMH7VP-BeyuixLIB`), still in `.next` at the start, before it was replaced. Production builds of the
current tree (`NEXT_PUBLIC_SITE_URL=http://localhost:3616 npx next build`, served by
`TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3616`): **build 1 `1yoWXjEyM2QjXYKqPdO8X`** (the tree as
the fix agents left it) and, after the five fixes of R13-2, **build 2 `kpW5LjzI8aQaHreJcviyk`**, which stays in
`.next`. Five screenshots were looked at. Items are numbered **R13-1** onwards. Flight, queue and status data are
demonstration data.

**Result.** The round is **accepted after five fixes made here** (R13-2), each a failure that repeated when its test
ran alone on build 1: "Is my flight on time?" answered with the watch shop "Time"; a KLIA question answered with
Penang's "Shower facility"; the KLIA overview shifted 0.021 at 1440; the parking pages scrolled sideways at 320 px and
125 % text; the facilities quick find "Nursing and baby care room · 4 places" did not open its group. On build 2 the
full suite gave **925 passed, 1 failed (passed 6 of 6 alone), 76 skipped** of 1,002; **axe 0** on 64 loads; the 20
places spot-checked agree between the plan, their page, search and the concierge except where noted (R13-9), and all
24 of review five's failing questions now answer from the plans. **Not met or not proven**: the operational line hides
its "no live feed" basis below 1440 px (line clamp); `/ms/kul` at 1440 shifts **0.028** (airport-time chip, older
than this round); the home's 4x-CPU CLS test fails intermittently in Malay (0.013 to 0.017); photo-led LCP is
still over 2.5 s. Ranked in R13-11.

## R13-1. Checks against Round twelve

| Check | Round twelve (R12-1) | Round thirteen |
|---|---|---|
| Clean-up | `test-results/` deleted | **`test-results/`** (a `.last-run.json` of 12:34 UTC, "passed") deleted. No `.next-*` folder, no listener on 3610 to 3616, no `__pycache__`; `tsconfig.json` has no `.next-*` line and `next-env.d.ts` names only `.next` (copies kept; identical after both builds) |
| tsc, eslint | 0, 0 | **0, 0** (whole tree, before and after the fixes) |
| vitest | 54 files, 767 | **57 files, 837** at the start; **839** after the fixes (2 added, R13-2) |
| `next build` | 928 pages, 0 warnings | **928 pages, 0 warnings**: build 1 75 s, build 2 58 s |
| Static HTML in `.next` | 910 files, 229.2 MB | **910 files, 231.5 MB** |
| Playwright (4 workers, `--trace off`) | 958: 882 passed, 76 skipped, 0 failed | **1,002**: build 1 **915 passed, 11 failed**, 76 skipped (25.9 min); build 2 **925 passed, 1 failed**, 76 skipped (23.9 min) |
| axe (WCAG 2.0 to 2.2 A, AA) | 72 loads, 0 | **64 loads, 0 violations** (R13-6) |
| CLS, 4x CPU | 48 loads, max 0.0043 | **48 loads**: 45 at 0.0064 or less; `/ms/kul` at 1440 **0.0278 to 0.0284** (R13-5) |
| First-load JS, home / map / shops and food | 199.5 / 209.4 / 199.3 KB | **199.5 / 209.5 / 201.8** (+67 B / +96 B / **+2,579 B**); every other route +0.7 KB or less (R13-4) |
| First-load CSS | 39.8 KB | **40.1** (40,774 → 41,110 B gzip) |
| Lighthouse mobile, median of 3 | home 78, 3.69 s, 459 ms | home **76, 3.68 s, 584 ms** on a slower host (R13-7) |
| Video a phone downloads, home | 300,087 B | **516,359 B** (`klia-rimba-phone.webm`, 480 x 360) |

## R13-2. Defects found and fixed

All five are logged in `docs/qa/fixes/round13.md`, "Verification fixes".

1. **Concierge: "Is my flight on time?" and "Is AK6336 on time?" led with the watch shop "Time"** (SAT-P-A43). A
   one-word place name (weight 7) outranked the phrase "on time". `speed-round5.spec.ts:46` failed in both projects,
   alone too. Fix in `understand.ts`: a one-word name inside another topic's multi-word phrase does not name the place.
   Build 2: both are flight-status answers ("AK 6336 shows as departed in the demonstration data…"), Malay too;
   "Where is Time in KLIA Terminal 1?" still finds the shop.
2. **Concierge: a name only another airport publishes answered for that airport.** "Is there a shower facility at
   klia2?" → "Shower facility is listed for Penang: Level 2, CIC toilet". Found by the 20-place check (R13-9). Fix in
   `engine.ts` (`place`): the topic's answer for the airport asked about. Build 2: "Published for KLIA Terminal 2:
   Shower facility (Satellite Building), …".
3. **KLIA overview, 1440, English: CLS 0.020 to 0.024** (`motion-round11.spec.ts:273`, 0.0238). The operational
   line's notice link was `link-action` (inline-flex, 2 rem tall): when the clock filled the line in it grew from 64 to
   75 px and moved the flight search 11 px. Fix in `ops-line.tsx`: the inline `link` style. Build 2: **0.0023** (3
   loads, 4x CPU; the header's own shifts). The line is now 481 to 545 at 1440 x 900 and 571 to 656 at 390 x 844.
4. **Parking pages scrolled sideways at 320 px and 125 % text: 473 px** (`shell.spec.ts:395`; KLIA, Penang and Kota
   Kinabalu). The new label's host, "airports.malaysiaairports.com.my", is one 32-character word and widened the
   calculator's column to 412 px. Fix: the four links that carry the host may break inside it. Build 2: the test's 15
   pages pass in both projects (on build 1 it stopped at the first parking page); at 320 px the button is a tall pill that breaks the host
   across three lines (seen; R13-11 item 6).
5. **Facilities: "Nursing and baby care room · 4 places" did not open its group.** The client router scrolled to
   `#places-nursing-room` inside a closed `<details>`, which stayed closed (the first room hidden, 10,782 px down).
   Fix in `facility-quick-finds.tsx`: those rows are plain same-document links, whose fragment navigation opens the
   group and scrolls to it (same `href`). Build 2: the group opens with its 4 rooms in view (seen at 390).

Tests: `e2e/map.spec.ts` C-07 asserted behaviour "Places" changed on purpose (the nursing room under "Not published
yet", its filter button); it now asserts the accessible toilet is still unpublished, the nursing room is not, and the
quick find opens the group with 4 rooms in view, axe clean. New: two unit tests in `questions.test.ts` (items 1, 2).

## R13-3. End-to-end (desktop 1440 x 900, phone Pixel 7 390 x 844)

| Run | Build | Tests | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|---|---|
| Full suite | 1 | 1,002 | 915 | **11** | 76 | 12:41 to 13:07 UTC |
| The 11, alone (1 worker) | 1 | 16 | 8 | **7** | 1 | real: `map` C-07 (2), `motion-round11:273` (1), `shell:395` (2), `speed-round5:46` (2); passed alone: `access-round6:54` "Try again" (en, ms), `speed-round5:128` tooltip, `concierge:67` |
| Affected specs (8 files) | 2 | 244 | 232 | 2 | 10 | the four real failures pass; `speed-round5:128` and `shell:572` failed under 4 workers |
| Those two, 3 times each, alone | 2 | 30 | 26 | 1 | 3 | `shell:572` home CLS (desktop, ms, day, 0.0126) once: R13-11 item 3 |
| Full suite | 2 | 1,002 | **925** | **1** | 76 | 13:38 to 14:02 UTC; `commerce:150` (PAUL Le Cafe's plan link) passed 6 of 6 alone |

The 76 skips are the specs' own conditions, as in round twelve. `flights.spec.ts:263` and `handoffs.spec.ts:11`,
which the places log saw fail once, passed in both full runs.

## R13-4. First-load JavaScript (`first-load-js.mjs`, gzip; 50 routes) against round twelve's build 2

| Route | Round twelve | Build 2 | Change | Agent |
|---|---|---|---|---|
| `/[lang]/[airport]/shop-dine` | 204,048 | 206,627 | **+2,579 B** (route budget 4 KB) | places |
| `/[lang]/[airport]` (overview) | 203,750 | 204,413 | +663 B | places (ops line, tile) |
| `/[lang]/search` | 198,169 | 198,597 | +428 B | concierge |
| `/[lang]/[airport]/shop-dine/[outlet]` | 187,029 | 187,365 | +336 B | places |
| `/[lang]/[airport]/lounges` | 186,754 | 186,990 | +236 B | places |
| `/[lang]/concierge` | 189,986 | 190,199 | +213 B | concierge |
| `/[lang]/[airport]/flights`, `/[lang]/journey`, map, parking, flight page | | | +77 to +148 B | screens, concierge (header sync) |
| Every other route | | | −4 to +67 B | shared strings |

Build 1 → build 2: parking +16 B (the fix), every other route −2 to 0 B. Largest route My journey 224.5 KB; 23 of 50
routes at 170 KB or less (round twelve 23). HTML, prerendered, round twelve → build 2 (raw / gzip): `/en/kul/shop-dine`
310,598 / 54,327 → **469,124 / 66,445**; `/en/kul/facilities` 427,773 / 60,854 → **614,795 / 73,202**;
`/en/kul/lounges` 340,798 → 364,304; `/en/kul` 357,777 → 363,874; `/en` 416,191 → 417,836. The concierge's lazy
`/en/concierge/knowledge.json` is 878,210 B (135,683 gzip; places 268,430 B).

## R13-5. Layout shift with a 4x slower CPU (`cls5.mjs`, clock 09:00 Kuala Lumpur time on 7 December; build 2)

3 loads per case, 48 loads, all 200, FCP 256 to 868 ms, 14:02 to 14:07 UTC, nothing else running.

| Page | 1440: English / Malay | 390: English / Malay |
|---|---|---|
| Home | 0 / 0 to 0.0004 | 0 / 0 |
| `/kul` | **0.0023** (build 1: 0.021) / **0.0278 to 0.0284** | 0.0023 / 0.0043 to 0.0064 |
| `/kul/shop-dine` | 0.0004 to 0.0013 / 0.0006 | 0 to 0.0023 / 0 to 0.0043 |
| `/kul/map` | 0.0004 to 0.0021 / 0.0006 to 0.0029 | 0.0023 / 0.0043 |

- **`/ms/kul` at 1440: 0.0264 at about 3.3 s**, every load. The airport-time chip changes from "Waktu lapangan
  terbang UTC+8" to "… 09:00 MYT (UTC+8)" when the clock arrives, which pushes "Semua lapangan terbang" to a second row
  (the header block 197–441 → 197–481) and moves the operational line and the flight search 40 px. English fits on
  one row. Not from this round's files (round eleven measured 0.032 on this page); not fixed: no build was left.
- The places log's `/ms/kul` 0.0292 "at 390" is not reproduced at 390 (0.0043 to 0.0064: the header switcher and the
  bar); it matches this 1440 shift.
- Home, separately (the `shell.spec.ts:572` clocks of 24 November, 4 loads per case, 32 loads): 0 to 0.0031 except
  **one Malay load at 1440 by night, 0.0165**: the quick-action row at the hero's foot grew from 68 to 181 px and its
  top moved up 113 px at 1.0 s. `shell.spec.ts:572` failed 2 of its 40 runs on build 2 (0.0136, phone, Malay, night;
  0.0126, desktop, Malay, day, the same row): intermittent, and new with the four-block hero (round twelve: 0 on every
  home load).

## R13-6. axe (`axe-sweep.mjs`, WCAG 2.0 to 2.2 A and AA, clock 09:00 on 7 December; build 2)

The home, the KLIA overview, KLIA shops and food, KLIA facilities, the concierge, the concierge with a place answer
("Where is Caring Pharmacy?" / "Di mana Caring Pharmacy?"), `/kul/map` and the accessibility statement; English and
Malay; 1440 and 390; light and dark: **64 loads, 0 violations**, all 200, one `h1` each, no sideways scroll, no
console error.

## R13-7. Lighthouse mobile (`scripts/qa/lighthouse.mjs --diagnostics`, 3 runs, median; build 2)

14:15 to 14:19 UTC after warming the image optimizer. Results in **`docs/qa/lighthouse-round13/`**. CPU benchmark
index 1,262 to 1,856 (median about 1,650; round twelve about 1,850), so TBT and performance do not compare; LCP does.

| Page | Performance (runs) | LCP (runs); element | TBT | CLS | KiB / requests | Round twelve |
|---|---|---|---|---|---|---|
| `/en` | **76** (76/74/79) | **3.68 s** (3.21/3.71/3.68); the clip's poster | 584 | 0 | 1,164 / 57 | 78; 3.69 s; 459; 940 / 56 |
| `/en/kul` | **83** (83/89/74) | **3.14 s**; the hero's poster | 427 | 0.003 | 956 / 50 | |
| `/en/kul/shop-dine` | **81** (81/82/68) | **3.25 s**; the page photograph | 460 | 0 | 608 / 42 | |
| `/en/kul/map` | **83** (69/94/83) | **1.53 s**; the `h1` | 679 (one run 7,378) | 0.003 | 627 / 40 | 90; 1.51 s; 400 |

Accessibility **100** in all 12 runs. The home transfers 224 KiB more than in round twelve: the longer rimba clip.

## R13-8. Hero media and motion (build 2)

- **Bytes a phone downloads** (390 x 844, load plus 9 s, both languages): the home **516,359** (`klia-rimba-phone.webm`,
  480 px; the file is 514,523 B), `/kul` 341,147, `/lgk` 301,505, `/flights` 301,085 (640 px band); `/pen` and `/kch`
  none (a drifting photograph). One file per page, each a single 206 response.
- **Home motion** (en, ms x 390, 1440): under reduced motion (system setting and the site's Display setting) **no
  video request, no running animation, no Pause button**; under Save-Data **no video request**, the poster drifts
  (`hero-drift`) with its Pause button; by default the clip plays (desktop `klia-rimba.webm`, phone `-phone.webm`).

## R13-9. Places across surfaces, and review five's questions (build 2; build 1 in brackets)

**20 published places** chosen across kinds and both terminals (dine, shop, money changer, SIM, clinic, prayer room,
baby care, lounge, ATM, car rental in Terminal 1; dine, shop, pharmacy, money changer, SIM, shower, lounge, transit
hotel, charging, calm room in Terminal 2; 4 not drawn): the plan's card or list, the page for its kind, search and the
concierge ("Where is X in KLIA Terminal N?"), compared on the published location or lot.

- **Plan = page: 18 of 20.** Hertz Car Rental (counter B10) is on no page: transport places are plan-only (places
  open issue). The Terminal 2 Calm Room's facility card reads "Mezzanine Floor (Level 3A) of the Departure Hall" with
  "Not published: Level" beside it; the plan reads "Level 3A (Mezzanine Floor), Departure Hall".
- **Search: 19 of 20** (the Calm Room returns the facility record's wording, same place).
- **Concierge: 19 of 20** (build 1: 18). Travelex Terminal 2 has four published counters; the answer names two
  (S2-2-A34a, S6-2-A17), not the S2-3-L20b chosen here: correct, not complete. The shower was R13-2 item 2.
- **24 of review five's failing questions** (12 English, 12 Malay: pharmacy, money changers, SIM, Kapten Batik, McCafé,
  Burger King's hours, Starbucks after security, food near P16, the lift, the pet, the managing director, gate C12,
  "Di mana surau di KLIA?" on the English page) against the production API: **24 of 24 lead with the plan's answer**
  on both builds; none says "not published". "Di mana surau di KLIA?" is answered in Malay.

## R13-10. The round-thirteen claims

| Claim (fix log) | Verdict | Measured |
|---|---|---|
| Place model: 327 places, T1 173, T2 154, 293 drawn, 208 shops and restaurants | **Accept** | same, from `getPlaces('kul')` |
| Shops and food lists 214; PAUL Le Cafe and Kapten Batik once | **Accept** | "214 places"; e2e `commerce` passes |
| "Showing 6 of 114", phone page 7,929 px | **Accept** | 7,929 px at 390 on build 2 |
| Near gate P16: 9 places, Estimated; flight page link to `?gate=T2-P16&near=1&t=T2` | **Accept** | "Showing 6 of 9"; link and its Malay label on D7 372 |
| "Open now" on the Kuala Lumpur clock | **Accept** | 206 of 214 at 09:30 |
| Overview: Shops and food 214, At a glance tile | **Accept** | "214 shops and restaurants · From Malaysia Airports' listing, 5 Dec 2026" |
| Facilities: 78 services in closed groups; baby care "4 places" | **Accept with note** | 78 rows in 16 groups; the quick find did not open its group (fixed, R13-2 item 5) |
| Lounges page lists 7; no lounge prices | **Accept** | 7 rows; no RM figure |
| Ops line 481–556 at 1440, 571–679 at 390, "no live feed" | **Accept with note** | exact on build 1; 481–545 and 571–656 after R13-2 item 3. The basis "…; no live feed" is **hidden by the line clamp at 1024, 390 and 360** (both languages); visible at 1440 |
| CLS 0.0004 to 0.0024 except `/ms/kul` at 390, whose line shift was fixed after build 2 (dev only) | **Reject in part** | at 390 confirmed: 0.0043 to 0.0064, the header's. Not "everywhere else": `/en/kul` at 1440 was **0.021** on build 1, from the same line's link (fixed here), and `/ms/kul` at 1440 is **0.028** (time chip, R13-5) |
| Parking links "Official parking information (host)", en and ms | **Accept with note** | as claimed; they caused the 320 px reflow failure (fixed, R13-2 item 4) |
| First-load JS: shops +2,565 B, overview +589 B, others ≤ +323 B | **Accept** | +2,579, +663, ≤ +428 B against round twelve's own build |
| HTML: shops 468,885 B, facilities 619,883 B in production; no production "before" | **Accept with note** | 469,124 and 614,795 on build 2; round twelve's: 310,598 and 427,773 |
| Concierge: 20 reported questions pass; agreement test over 300+ places | **Accept with note** | 24 of 24 live; two errors the set missed (R13-2 items 1, 2) |
| Concierge and search unit tests 141 → 190; total 837 | **Accept** | 837, then 839 |
| Concierge JS +221 B, search +387 B; knowledge 882 KB (135.6 KB gzip) | **Accept** | +213 B, +428 B; 878,210 B (135,683 gzip) |
| Search: stop words, exact names first, "nasi lemak" leads with food; header follows `?t=` | **Accept** | `ask-round13` passes on both builds |
| Axe: 16 runs (concierge), 44 (places), 68 (screens), 0 violations | **Accept** | 64 loads here, 0 |
| Home hero four blocks, `h1` "Check your flight, plan your journey.", Pause first | **Accept** | `h1` measured; `smoke`, `motion-round11` pass |
| KLIA and rimba clip; phone file 514,523 B; `public/video` 22 files 13,382,520 B | **Accept** | same; 516,359 B on the wire |
| `public/images` 47 photographs, 14,668,129 B (11,935 under 14 MiB) | **Accept** | same |
| Phone board, labelled facts, 200 % text, bar labels, klia2 Level 3, notices 4/1/1, statement re-dated | **Accept** | `screens-round13` (30 tests) and the changed specs pass on both builds |
| Home CLS 0 at 4x CPU | **Accept with note** | 0 to 0.0004 at 09:00; intermittent 0.0126 to 0.0165 in Malay (R13-5) |
| Home Lighthouse en 81, 3.33 s, 441 ms | **Accept with note** | 76, **3.68 s**, 584 ms on a slower host; LCP not reproduced (runs 3.21 to 3.71 s) |
| CSS 39.8 → 40.1 KB | **Accept** | 40,774 → 41,110 B |

## R13-11. Open issues, ranked (owner in brackets)

1. **The operational line hides "no live feed" below 1440 px** (places; team). Two clamped lines from 640 px, three on
   phones: the basis is cut at 1024, 390 and 360 in both languages, and at 360 (English) and 390 (Malay) the notice
   link too. Let the line wrap (reserve its height for the longest language) or move the basis to its own line.
2. **`/ms/kul` at 1440: CLS 0.028** (overview header; team). Reserve the airport time's width before the clock (for
   example a fixed-width "--:-- MYT (UTC+8)") so "Semua lapangan terbang" does not drop a row. Older than this round.
3. **Home CLS in Malay, intermittent: 0.0126 to 0.0165** (screens; team). The quick-action row at the hero's foot grows
   68 → 181 px at 0.6 to 1 s; `shell.spec.ts:572` failed 2 of 40 runs on build 2. Reserve the row's final height.
4. **Photo-led LCP over 2.5 s** (owner, then team): home 3.68 s, KLIA overview 3.14 s, shops and food 3.25 s. TBT is
   not comparable on this host (benchmark about 1,650).
5. **Weight**: the home's phone clip 300 → 516 KB (screens: owner's choice of the longer loop); shops and food HTML
   +158 KB raw (+12 KB gzip) and facilities +187 KB (+12 KB gzip), card data in the HTML and the RSC payload (places).
6. **Parking buttons at 320 px and 125 % text** (places; team): no sideways scroll now, but the primary button wraps
   the host over three lines into a tall pill. Put the host on its own caption line.
7. **Data consistency** (places; content): transport places (Hertz and 21 more) appear only on the plan; the Terminal 2
   Calm Room card says "Level not published" beside "Level 3A"; Sama-Sama Express (Terminal 2, "Satellite Building
   International Departure – Level 3") and Plaza Premium Lounge ("CIP 21") are marked before security, as the listing
   records them, which the plans and pages repeat (check against the source); the concierge names 2 of the 4 Terminal 2
   Travelex counters.
8. **Intermittent tests under 4 workers** (team): `access-round6:54` "Try again" (both languages on build 1; the button
   was detached on every attempt), `speed-round5:128`, `concierge:67`, `commerce:150`; each passed alone.
9. **Carried from round twelve**: the map route's weight (209.5 KB), KLIA's winglet at 1280 px and tablets,
   photographs (owner), `npm audit` with development packages, the Malay copy awaiting a native editor.

## R13-12. How to reproduce, and the files changed

```bash
npx tsc --noEmit && npx eslint && npx vitest run
NEXT_PUBLIC_SITE_URL=http://localhost:3616 npx next build
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3616 &   # own process group
PLAYWRIGHT_BASE_URL=http://localhost:3616 npx playwright test --workers=4 --trace off --reporter=line --output=<outside the repository>
node scripts/qa/first-load-js.mjs .next out/fljs.json
B=http://localhost:3616; LIGHTHOUSE_CLI=<separate install>/node_modules/lighthouse/cli/index.js node scripts/qa/lighthouse.mjs \
  docs/qa/lighthouse-round13 3 --diagnostics en=$B/en en-kul=$B/en/kul en-kul-shop-dine=$B/en/kul/shop-dine en-kul-map=$B/en/kul/map
# session scratch (r13-verify/scripts): round twelve's cls5, axe-sweep (plus a concierge answer state), r12-probe, warm;
# new: consistency.mjs (20 places), questions.mjs (24 questions), claims.mjs, motion-home.mjs, reflow.mjs, opsclip.mjs
DATE=2026-12-07 CPU=4 PAGES='/,/kul,/kul/shop-dine,/kul/map' node cls5.mjs $B out.json 3 1440,390 morning en,ms
SCROLL=top node axe-sweep.mjs $B out.json 1440,390 light,dark en,ms '/{L}' '/{L}/kul' '/{L}/kul/shop-dine' \
  '/{L}/kul/facilities' '/{L}/concierge' '/{L}/concierge?ask' '/{L}/kul/map' '/{L}/accessibility'
```

Files changed in this round's verification: `src/lib/concierge/understand.ts`, `src/lib/concierge/engine.ts`,
`src/lib/concierge/questions.test.ts`, `src/components/airport/ops-line.tsx`,
`src/components/parking/{parking-calculator,parking-price-matrix,car-park-card}.tsx`,
`src/components/facilities/facility-quick-finds.tsx`, `e2e/map.spec.ts` (C-07), `docs/qa/fixes/round13.md`
("Verification fixes"), `docs/qa/lighthouse-round13/` (new) and this section. `.next` holds build 2
(`kpW5LjzI8aQaHreJcviyk`). No git command was run.

# Round thirteen, polish

Owner: release and verification (independent check). Date: 6 December 2026 (checks 16:55 to 18:30 UTC, 00:55 to 02:30
Kuala Lumpur time on 7 December). Scope: the eight review-six defects P1 to P8 that `docs/qa/fixes/round13.md`, "Polish
after review six", logs as fixed. Each was measured first with my own scripts on the panel's build
(`kpW5LjzI8aQaHreJcviyk`, round thirteen's build 2, still in `.next` at the start) and then on a fresh production
build of the current tree: **`TdxSD14naCW8tSMyGndkk`** (`NEXT_PUBLIC_SITE_URL=http://localhost:3632 npx next build`),
which stays in `.next`. Both were served by `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip METRICS_STORE=memory npx next
start -p 3632` in its own process group. Browser clock 09:00 on 7 December, Kuala Lumpur, unless noted. Items are
numbered **R13P-1** onwards. Flight, queue and status data are demonstration data.

**Result.** **All eight items accepted** on the new build; nothing was fixed here and no second build was needed. Full
suite **926 passed, 0 failed, 76 skipped** of 1,002; **axe 0** on 72 loads; `/ms/kul` at 1440 now shifts **0.0014 to
0.0026** at 4x CPU (was 0.028). Two small concierge misroutes and one display cost remain (R13P-5).

## R13P-1. Static checks, unit tests, build

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors |
| `npx eslint src e2e`, and `npx eslint` (whole tree) | 0 problems, 0 problems (no `.next-*` folder was left by the fix agent) |
| `npx vitest run` | **57 files, 853 passed** (839 + 14: the 13 "review six" cases and the guard test in `questions.test.ts`; the 40-question set and the place agreement test pass) |
| `next build` | **928 pages, 0 warnings**, 1 min 26 s; 910 static HTML files. `tsconfig.json` and `next-env.d.ts` identical to the copies taken before the build |
| First-load JS (`first-load-js.mjs`, gzip) against the panel build (my run on `kpW5LjzI8aQaHreJcviyk` matched R13-4 exactly on all 50 routes) | overview `/[lang]/[airport]` 204,413 → 204,918 (**+505 B**); facilities +247; shops and food 206,627 → 206,863 (+236); outlet page +230; design system, parking, transit, flights, map, flight page, transport, lounges +209 to +227; 22 routes +47 to +58 (dictionary strings); the rest +0 to +2. CSS 41,110 → 41,272 B (+162) |

## R13P-2. End-to-end (4 workers, `--trace off`, desktop 1440 x 900 and phone Pixel 7 390 x 844)

| Run | Tests | Passed | Failed | Skipped | Time |
|---|---|---|---|---|---|
| Full suite, new build | 1,002 | **926** | **0** | 76 | 25.2 min (17:33 to 17:58 UTC) |

No failure, so nothing was re-run alone. The 76 skips are the specs' own conditions, as in R13-3. `shell.spec.ts:572`
(home CLS), which the fix log saw fail once, passed in both projects.

## R13P-3. axe, CLS, screenshots

- **axe** (`axe-sweep.mjs`, WCAG 2.0 to 2.2 A and AA): shops and food (plain, near gate P16, `?kind=service`), the KLIA
  overview, notices, the accessibility statement, the Flights hub, the concierge and the concierge with a halal answer
  ("Is there halal food at klia2?" / "Ada makanan halal di klia2?"); en and ms × 1440 and 390 × light and dark:
  **72 loads, 0 violations**, all 200, one `h1` each, no sideways scroll, no console error.
- **CLS, 4x CPU** (`cls5.mjs`, 3 loads per case, browser time zone UTC as in R13-5; extra loads in brackets):

  | Page | 1440 en | 1440 ms | 390 en | 390 ms |
  |---|---|---|---|---|
  | Home `/` | 0, 0, **0.0139** | 0, 0, 0 | 0 | 0 |
  | `/kul` | 0.0012 to 0.0031 (11 loads: 0.0011 to 0.0038, median 0.0017) | 0.0014 to 0.0022 (11 loads: 0.0014 to 0.0026) | 0.0023 | 0 to 0.0043 |
  | `/kul/shop-dine` | | | 0.0023 | |

  The 11 loads per language at 1440 include 5 more in UTC and 3 in the Kuala Lumpur time zone. Over all 31 `/kul` and
  shop loads, **no shift came from the operational line or the header's time row**: the sources are the header's
  airport switcher (`div.ml-auto.flex`, up to 0.0043, the R13-5 figure), the hero's Pause button, the flight search's
  example chips (up to 0.0008) and the tab bar. The home's 0.0139 is the quick-action row at the hero's foot
  (h 16 → 159 at 0.5 s), R13-11 item 3, not this pass.
- **Screenshots looked at (15):** shops and food at 360 with filters on (near gate P16, en and ms; every filter on with
  the panel open, en and ms; Malay at 125 % with Terminal 1's levels open); the KLIA overview's
  first screen at 1440 (en, Kuala Lumpur time zone; ms, UTC) and 390 (en; ms, UTC) and Malay at 1024 (UTC); the Flights
  hub's card grid at 125 % (en 390) and 200 % (ms 390, ms 1440) and the featured cards at 200 % (en 1440, ms 390). Nothing new
  looks wrong. "Clear all" sits beside the toggle in English and under it in Malay; long level and category chips wrap
  inside their pill. Two visible costs, both expected: the Malay operational line at 390 holds one empty line under its
  text, and in the Kuala Lumpur time zone the English chip shows a gap of about 50 px after "09:00" (the reserved zone).

## R13P-4. The eight items (panel build → new build, my measurements)

| Item | Verdict | Measured |
|---|---|---|
| **P1** "Services 0" chip | **Accept** | Panel: "All 214 · Dine 94 · Shop 120 · Services 0" (Malay "… Perkhidmatan 0"). New, en and ms at 1440: "All 214 · Dine 94 · Shop 120" / "Semua 214 · Makan 94 · Beli-belah 120"; `?kind=dine` the same three chips. `?kind=service` keeps the chip, pressed ("Services 0" / "Perkhidmatan 0"), with "No services are in this directory yet" / "Belum ada perkhidmatan dalam direktori ini". Only KLIA has a directory today (Penang, Kota Kinabalu, Kuching, Langkawi and Subang are coming-soon pages, 200); the rule is per directory, not per airport |
| **P2** Shops pan sideways on phones | **Accept** | 252 loads per build: 320, 360, 390 × en, ms × 100, 125 % site text × 16 URLs (none, `t=T1`, `t=T2`, `kind`, `cat`, two `level`s, both `area`s, `halal`, `open`, the flight page's `?gate=T2-P16&near=1&t=T2`, `?gate=T1-C1&near=1`, `q`, `sort`, all filters at once) plus the filter panel opened in 5 states. Panel: **198 of 252** overflow (144 of 192 closed, 54 of 60 with the panel open), widest 624 px (ms, 125 %, 390); the near-gate link 439 to 624 px in 12 of 12; "Clear all" at 382 to 509 (en 390). New: **0 of 252**, `scrollWidth` = viewport in every case, all 60 panels opened |
| **P3** Operational line clamped | **Accept, with a cost** | en, ms × 1440, 1024, 390, 360 × 100, 125 % site text, 200 % device text (24 cases). Panel: the basis "…; no live feed" hidden in **21 of 24**, the notice link in 16, up to 714 px hidden (ms 200 % 360); "no notice in effect" twice. New: status, link and basis visible in **24 of 24**, no line clamp anywhere in the line, "no notice in effect" once ("Services: no notice in effect in our sources. · Coming up: KLIA Ekspres adult fare: RM65 from 1 January 2027 · From notices published up to 7 Oct 2026; no live feed", and its Malay). Heights at 100 %: 64 at 1440 (unchanged), 64/85 at 1024 (en/ms), 106/148 at 390, 127/148 at 360. Height is the same before and after the clock at 1440 and 390, en and ms, for clocks of 7 and 25 December and 2 January 2027 (the "Newest notice in effect" state). CLS: above, none from the line; `/en/kul` at 1440 median 0.0017 (the R13-5 figure was 0.0023); two of 11 loads were 0.0031 and 0.0038, both from the header. **Cost:** the reserved states leave empty space under the text: about one line (24 to 30 px) in 5 of the 16 cases at 100 and 125 % (all at 390 and 360), one to two lines (48 to 90 px) in 6 of the 8 cases at 200 % |
| **P4** Wording; the statement's nursing rooms | **Accept** | Panel: "from our verified content" on notices, "Only sections with verified content are shown" on the KLIA overview (and the Malay "kandungan kami yang disahkan", "kandungan yang disahkan"); 2 to 4 further copies in each page's HTML. New: "verified content" **0** times on `/notices`, `/kul`, `/accessibility`, `/concierge` in visible text and in the HTML, en and ms; "our sourced content" / "kandungan bersumber kami" once on notices and once on the overview. The statement's paragraph still opens "Checked on 21 November 2026", no longer lists nursing rooms among the places not in our sources, and ends "Nursing and baby care rooms are published now: Malaysia Airports lists them in 4 places, …" (Malay to match); "Last reviewed 6 December 2026" / "Kali terakhir disemak pada 6 Disember 2026" unchanged |
| **P5** Concierge misses | **Accept** | Production API (`api.cjs`): 28 questions on the panel build, the same 28 and 6 more variants on the new one, and 7 through the concierge page ("Answered on this device"). (a) "Is there halal food at klia2?", "… after security at klia2?", "… in KLIA Terminal 2?", "Ada makanan halal di klia2?" and its after-security form: panel "No food or drink outlets are published for KLIA Terminal 2"; new "Halal status is published for only some outlets, none of them in KLIA Terminal 2: ask at the outlet. Food and drink published for KLIA Terminal 2: A&W, Ahh Yum, …" with Terminal 2 cards, all after security. (b) "Is there halal food near gate P16?" (KLIA) and two Malay forms: panel PAUL Le Cafe (Terminal 1); new "Near gate P16 at KLIA Terminal 2, by the floor plan's areas: Ahh Yum, Asia Street Cooking, …", cards marked "Gate P area (estimated)", also with Terminal 1 as the page's terminal and when "KLIA Terminal 1" is picked in the page's clarify. (c) "Is there halal food in KLIA Terminal 1?" (and Malay, and the business review's "…in Terminal 1 after security?"): card location "Satellite Building, mezzanine, lot SAT-M-A17" (panel: not published), "Halal certified", with "Other places to eat may be halal too…". (d) "Who runs Malaysia Airports?", "Siapa yang menguruskan Malaysia Airports?", "Who is the CEO of Malaysia Airports?", "Siapa CEO Malaysia Airports?", "Who leads MAHB?": leadership, "Dato' Mohd Izani Ghani is the Managing Director of Malaysia Airports, appointed on 1 August 2024" (panel: the feedback website, "cannot answer", the support line); "Who runs the airport taxi service at KLIA?" stays transport. (e) "Ada kedai ubat di klia2?", "Ubat sakit kepala boleh beli di mana di klia2?": Caring Pharmacy, lot S2-3-A42, after security, 07:00 to 23:00 (panel: "cannot answer"); "Boleh bawa ubat dalam beg kabin?" keeps its baggage answer. (f) "Can I take my power bank on the plane?", "Is a power bank allowed on board?", "Can I bring a power bank in my checked luggage?" and two Malay forms: airline-policy, Malaysia Airlines' rule and "Ask your airline" with no MAHB contact (panel, English: the MAHB group line); "Where can I charge my power bank at KLIA?" and "Di mana boleh cas power bank di klia2?" give the charging stations (panel: the airline answer) |
| **P6** Flights hub cards split names | **Accept** | en, ms × 1440, 1024, 768, 390, 360, 320 × 100, 112, 125 % site text and 200 % device text (48 cases), words of 5 letters or more inside the "also ready" card grid. Panel: splits in **28 of 48** cases, 780 split words (210 in the names), from "Terengganu" at 1024 and 112 % to one letter per line at 200 %. New: **0 in 48 of 48**. Columns at 100 % unchanged (4 at 1440 and 1024, 2 at 768, 390 and 360); 320 px goes to 1 column; 125 % gives 3 at 1024 and 1 at 390; 200 % gives 2 at 1440 and 1024, 1 below |
| **P7** "Not published: Level" beside a level | **Accept** | Cards whose missing-facts line names Level ("Aras") while the location names a level, floor or mezzanine. Panel, each language: **7** facility cards (Calm Room T2, Plaza Premium Lounge and First, three Golden Lounges, Sama-Sama Express), **6** lounge cards and **4** of 7 outlet pages (PAUL Le Cafe "mezzanine", Kapten Batik "passenger level", 7-Eleven Cafe, Gateway klia2). New: **0** on all three. The Calm Room reads "Location: Mezzanine Floor (Level 3A) of the Departure Hall. Not published: Opening hours and Accessibility". "Level" stays unpublished where the location names no floor (6 facility cards, 3 lounges, 3 outlet pages) |
| **P8** `/ms/kul` shifts when the clock arrives | **Accept** | Header row measured with scripts off (the server's paint) and on, en and ms × 1440, 1280, 1024, 768, 390 × UTC and Kuala Lumpur time zones (plus London at 1440). Panel: the time chip widened in 12 of 22 cases (Malay 192 → 292 px, English 119 → 219); at 1440 in Malay "Semua lapangan terbang" dropped a row (row 38 → 78 px) and the operational line moved 481 → 521; at 1024 in English the same (+40 px). New: **0 of 22** move: chip 241 px (ms) and 168 px (en) from 1280 px and below 640, 192/119 from 640 to 1279 (no zone there), row and link positions identical before and after. "09:00 UTC+8" for a visitor outside Malaysia, "09:00" in Malaysia. CLS at 1440, 4x CPU: **`/ms/kul` 0.0014 to 0.0026** (11 loads), `/en/kul` 0.0011 to 0.0038 (11 loads): under 0.005 in both languages |

## R13P-5. Open issues, ranked (owner in brackets)

1. **Concierge edge cases** (team). "Who is the CEO of AirAsia?" and "Who is the CEO of Batik Air?" now answer with
   Malaysia Airports' Managing Director. The pass's "CEO" rule extends a pattern that was already there: "Who is the
   managing director of AirAsia?" and "Who is the chairman of Malaysia Airlines?" already answered with Malaysia
   Airports' leaders. Each answer names Malaysia Airports. "Where can I charge my power bank before my flight at
   KLIA?" gets the airline answer, because "flight" counts as a carrying word. On the panel build every
   "charge my power bank" question got the airline answer. "Di mana kedai ubat di KLIA Terminal 1?" (like "Where is the
   pharmacy in KLIA Terminal 1?") names Terminal 2's Caring Pharmacy without saying that Terminal 1 has none published.
   That is the older place-answer behaviour.
2. **Operational line, reserved space** (team; the fix log's trade-off). One empty line (24 to 30 px) under the text in
   5 of 16 cases at 100 and 125 % (phones), one to two (48 to 90 px) in 6 of 8 at 200 %; seen in Malay at 390. And a page clock set before
   the build (the panel's 22 November review clock) is outside the reserved states: `/en/kul` at 390 grows 106 → 127 px
   when the clock arrives, CLS 0.0072 at 4x CPU (0.0049 from the line). Real visitors' clocks are after the build.
3. **Airport-time chip** (team; trade-off). In Malaysia's time zone the chip keeps the zone's width with no zone shown (a
   gap of about 50 px after "09:00" at 1440, English); from 640 to 1279 px a visitor outside Malaysia sees "09:00"
   without "UTC+8".
4. **Copy outside P4** (content). About this prototype's KLIA note "Checked against this site on 5 December 2026" still
   lists nursing rooms as not published and says the outlets' lots and hours are "not yet in the shop and dine
   directory" (`kul-content-gaps`, en and ms); "verified content" remains on the privacy page's concierge note and the
   about page's provenance table.
5. **200 % device text, pre-existing** (team). Sideways scroll at 320 px on `/kul` (357 px; Malay 362, and 361 at
   360), shops and food (333) and the Flights hub (333), from the hero media, the terminal control, the tab bar and the
   search field; the Flights hub at 768 and 1024 (1,012 to 1,078 px). Words still split outside the airport cards
   (the "coming soon" band's heading at 1024, the demonstration note, a featured card's eyebrow).
6. **Carried**: the home's quick-action row shift (0.0139 in 1 of 6 loads here; R13-11 item 3), the header's own
   0.0023 to 0.0043, the R13-11 list.

## R13P-6. How to reproduce, and the files changed

```bash
npx tsc --noEmit && npx eslint src e2e && npx eslint && npx vitest run
NEXT_PUBLIC_SITE_URL=http://localhost:3632 npx next build
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip METRICS_STORE=memory setsid npx next start -p 3632 &   # own process group
PLAYWRIGHT_BASE_URL=http://localhost:3632 npx playwright test --workers=4 --trace off --reporter=line --output=<outside the repository>
node scripts/qa/first-load-js.mjs .next out/fljs.json
# session scratch (r13-polish-check/scripts), NODE_PATH=/opt/node-tools/node_modules:
ITEMS=p1,p2,p3,p4,p6,p7,p8 LABEL=new node items.cjs     # P1 to P8 except P5; LABEL=panel on the panel build
LABEL=new node api.cjs                                  # P5, 34 questions on POST /api/concierge (28 on the panel build)
node ui-ask.cjs; node ui-clarify.cjs; node opsgap.cjs; node opsclock.cjs; node shots.cjs; node hubmain.cjs; node over200.cjs
DATE=2026-12-07 CPU=4 PAGES='/,/kul' node cls5.mjs http://localhost:3632 out.json 3 1440,390 morning en,ms
SCROLL=top ASKQ_EN='Is there halal food at klia2?' ASKQ_MS='Ada makanan halal di klia2?' node axe-sweep.mjs \
  http://localhost:3632 out.json 1440,390 light,dark en,ms '/{L}/kul/shop-dine' '/{L}/kul/shop-dine?gate=T2-P16&near=1&t=T2' \
  '/{L}/kul/shop-dine?kind=service' '/{L}/kul' '/{L}/notices' '/{L}/accessibility' '/{L}/flights' '/{L}/concierge' '/{L}/concierge?ask'
```

Files changed in this check: this section only. `.next` holds **`TdxSD14naCW8tSMyGndkk`**. The server was stopped by
its process group; no `test-results/` or `.data/` was left in the repository; `tsconfig.json` and `next-env.d.ts` are
unchanged. No git command was run.

# Round thirteen, follow-ups

Owner: release and verification (independent check). Date: 6 December 2026 (checks 19:25 to 20:30 UTC, 03:25 to
04:30 Kuala Lumpur time on 7 December). Scope: the five follow-ups F1 to F5 that `docs/qa/fixes/round13.md`, "Follow-ups
after the polish check", logs as fixed. Each was measured with my own scripts on three production builds: the polish
check's build (`TdxSD14naCW8tSMyGndkk`, still in `.next` at the start, served once for the "before" answers and then
replaced), **build 1** of the tree as handed over (`Ih1_iUNjWS8XSTRRnQ44D`) and **build 2** after this check's fix
(**`MZfEH8zJn5Smrqgk4EaYw`**, `NEXT_PUBLIC_SITE_URL=http://localhost:3642 npx next build`), which stays in `.next`.
Each was served by `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip METRICS_STORE=memory npx next start -p 3642` in its own
process group. Page checks ran with the browser clock at 09:00 on 7 December, Kuala Lumpur; `POST /api/concierge` used
the server clock (about 03:30 Kuala Lumpur time), which changes only "open now" / "closed now" and the order of open
places. Items are numbered **R13F-1** onwards. Flight, queue and status data are demonstration data.

**Result.** **F3, F4 and F5 accepted as handed over. F1 and F2 accepted after a fix here**: build 1 answered every
question in the brief correctly, but the F1 change sent three questions about an airline's counter, lounge or lost
luggage to "I cannot say who leads AirAsia" (they had their own answers before), the F2 change sent two
carrying questions that mention a charger to the charging stations, and two charging forms were still not general
(R13F-5). Fixed in `src/lib/concierge/understand.ts`, 9 new unit tests, checked on build 2: exactly those 9 answers
changed among 130 questions asked on both builds. Full suite **925 passed, 1 failed, 76 skipped** of 1,002 (the
failure is the transport page's intermittent CLS test, which passed alone 3 of 3); axe **0** on 40 loads.

## R13F-1. Static checks, unit tests, builds

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors (as handed over, and after the fix) |
| `npx eslint` (whole tree) | 0 problems (as handed over, and after the fix); no `.next-*` folder was left by the fix agent |
| `npx vitest run` | As handed over: **57 files, 884 passed** (853 + 31, as the fix log says). After the fix: **57 files, 893 passed** (+9, block "follow-up check" in `questions.test.ts`) |
| `next build`, build 1 (`Ih1_iUNjWS8XSTRRnQ44D`) | 928 pages, 0 warnings, 1 min 19 s; 910 static HTML files |
| `next build`, build 2 (`MZfEH8zJn5Smrqgk4EaYw`) | 928 pages, 0 warnings, 1 min 1 s; 910 static HTML files. `tsconfig.json` (equal to HEAD) and `next-env.d.ts` identical to the copies taken before the first build |
| First-load JS (`first-load-js.mjs`, gzip), build 2 against the polish check's build (its `fljs-new.json`) | all 50 routes **−2 to 0 B**; CSS unchanged (41,272 B). The fix agent's "unchanged on all 50 routes" holds. The concierge's on-demand engine chunk is 23,112 B gzip on build 2 |

## R13F-2. End-to-end (4 workers, `--trace off`, desktop 1440 x 900 and phone Pixel 7 390 x 844)

| Run | Tests | Passed | Failed | Skipped | Time |
|---|---|---|---|---|---|
| Full suite, build 2 | 1,002 | **925** | **1** | 76 | 25.7 min (19:46 to 20:11 UTC) |
| `polish-round5.spec.ts:156`, phone project, alone (3 runs) | 3 | 3 | 0 | 0 | 11 s each |

The failure is `polish-round5.spec.ts:156` (transport page at 1440 x 900 in the phone project, CLS budget 0.01 when the
date is read): Malay **0.093** in the full run. It passed in each of 3 runs alone, so it is **intermittent, not
caused by this round**: no file the follow-ups or this check changed is on the transport page. My own measurement
(`cls-transport.cjs`, the test's method, browser clock 21 November): 0 in 12 of 12 loads without throttling; at 4x
CPU 0.0020 to 0.0023 in 6 of 8 loads and **0.0305 (en) and 0.0467 (ms)** in 2, both from the page header block moving
3 px (210 to 213) in the same frame as the header's airport switcher (`div.ml-auto.flex`), the header shift R13P-5
item 6 carries. The fix agent saw the same test fail 2 of 28 times on its build (0.030, 0.0146). The 76 skips are the
specs' own conditions, as in R13P-2. `speed-round5.spec.ts:128` (the header search tooltip), the fix agent's other
intermittent failure, passed (desktop; the phone project skips it by design).

## R13F-3. axe

`axe-sweep.mjs` (WCAG 2.0 to 2.2 A and AA, the suite's tags), each page scrolled through and back to the top:
About this prototype, Privacy, the concierge, the concierge with the F1 answer ("Who is the CEO of AirAsia?" / "Siapa
CEO AirAsia?") and with the F3 answer ("Where is the pharmacy in KLIA Terminal 1?" / "Di mana kedai ubat di KLIA
Terminal 1?"); en and ms × 1440 and 390 × light and dark: **40 loads, 0 violations**, all 200, one `h1` each, no
sideways scroll, no console error.

## R13F-4. The five items (before → build 1 → build 2, my measurements)

Questions went to `POST /api/concierge` (`api.cjs`, `{question, lang, airport: "kul", terminal?}`, a fresh client
address each): 112 on the polish check's build, 131 on build 1, 144 on build 2 (130 on both builds). The same
questions run through the engine in a unit-test harness (`probe.test.ts`, clock 09:00) matched the production API on
108 of 111; the other three differ only in the order of open places at the server's clock. Through the concierge page (`ui-ask.cjs`,
answered on the device, as the page does): 19 questions × 1440 and 390 on build 1, 29 × 1440 and 390 on build 2,
and 8 questions with no airport × 1440 and 390 answered through the page's own "Which airport?" choice
(`ui-clarify.cjs`). On build 2: 0 page errors, 0 sideways scroll, the same lead at 1440 and 390 for every question,
and the prototype banner on every load ("Concept prototype, not official" on phones).

| Item | Verdict | Measured |
|---|---|---|
| **F1** Other companies' leaders | **Accept after fix** | Before, the five questions in the brief ("Who is the CEO of AirAsia?", "…of Batik Air?", "Who is the managing director of AirAsia?", "Who is the chairman of Malaysia Airlines?", "Siapa CEO AirAsia?") named Dato' Mohd Izani Ghani or Tan Sri (Dr) Azmil Khalid. Builds 1 and 2: all five lead "I cover Malaysia Airports' own leadership only, so I cannot say who leads AirAsia [Batik Air Malaysia, Malaysia Airlines]. Its own website or annual report names its leaders." (Malay "Saya hanya merangkumi kepimpinan Malaysia Airports sendiri, …"), on the API and the page at 1440 and 390. Build 2: **28 of 28** other-company questions (the five, and 23 of mine: Petronas, Singapore Airlines, Changi Airport Group, Maybank in Malay, Grab's director, Firefly, AirAsia's chairman, Batik Air's managing director, "Siapa CEO Batik Air?", "Siapakah pengerusi AirAsia?", "Siapa Pengarah Urusan Malaysia Airlines?", "Siapa CEO Malaysia Airlines sekarang?", "Who runs AirAsia (X, now)?", "Who heads Firefly?", "Who is the boss of AirAsia?", "Who is in charge of Malaysia Airlines?", "Siapa yang memimpin AirAsia?", "Siapa ketua Batik Air?"…) carry no Malaysia Airports leader's name anywhere in the answer (text, statements, cards, actions) and no support-line escalation. Malaysia Airports kept: 17 of 17 ("Who is the CEO?", "…of Malaysia Airports (now)?", "Malaysia Airports' CEO", "…of Kuala Lumpur International Airport?", "…of KL International Airport?", "chief executive of Penang International Airport", "chairman of MAHB", "Who leads MAHB?", "Who runs Malaysia Airports?", "Who is the managing director?", "Siapa CEO (baru) Malaysia Airports?", "Siapa yang menguruskan Malaysia Airports?", "Siapa Pengerusi Lembaga Pengarah?", "Siapa pengerusi Malaysia Airports Holdings Berhad?", "Siapa Pengarah Urusan?"); "Who runs the airport taxi service at KLIA?" stays transport. **Build 1 defect** (R13F-5 item 1): three questions about an airline's counter, lounge or lost luggage became the other-company answer |
| **F2** Charging a power bank | **Accept after fix** | Before: "Where can I charge my power bank before my flight at KLIA?" gave "In your cabin bag, not your checked bag, on Malaysia Airlines." and the Malay "…sebelum penerbangan saya di KLIA?" the checked-baggage rule. Builds 1 and 2: "Published for KLIA Terminal 2: Charging stations (domestic departures) and Charging stations (international departures)." (Malay "Diterbitkan untuk KLIA Terminal 2: Stesen mengecas …"), no airline hand-off, API and page. Also charging stations on build 2: "…at KLIA?", "plug in … before my flight", "a socket … before boarding", "charge my laptop before my flight", "Di mana boleh cas power bank di klia2?", "…before boarding the plane?", "…before I get on the plane?", "Di mana boleh cas power bank sebelum (naik / menaiki) pesawat?", "My power bank is flat, where can I charge it before my flight?", "Power bank saya habis bateri, di mana boleh cas?". Airline's rule kept (Malaysia Airlines' dated rule, "Ask your airline", no Malaysia Airports contact): "Can I take my power bank on the plane?", "Is a power bank allowed on board?", "…in my checked luggage?", "Can I charge my power bank on the plane (before take-off)?", "Can I use my power bank during the flight?", "Boleh saya bawa power bank dalam pesawat?", "Bolehkah saya cas power bank dalam pesawat?", and with a charger, "Can I bring my power bank and charger in my checked luggage?", "Can I pack a power bank charger in my cabin bag?", "Boleh bawa power bank dan pengecas dalam bagasi?". "Charge" as a fee stays with its topic (car park twice, parking per day, lounge fee, restaurant service charge, KLIA Ekspres). **Build 1 defects** (R13F-5 items 2 to 4) |
| **F3** A place asked for in a terminal that has none | **Accept** | Before: "Caring Pharmacy is in KLIA Terminal 2: …" for both questions, nothing said about Terminal 1. Build 1 = build 2: "No pharmacy is published for KLIA Terminal 1. Caring Pharmacy is in KLIA Terminal 2: Level 3, departure level (airside), lot S2-3-A42, after security. 07:00 to 23:00, open now by the published hours." and "Tiada farmasi yang diterbitkan untuk KLIA Terminal 1. Caring Pharmacy terletak di KLIA Terminal 2: …", API and page (1440, 390). The same opening for "Is there a pharmacy?" with Terminal 1 as the context (API) and after picking "KLIA Terminal 1" on the page, "Ada farmasi?" (page), "Ada farmasi di Terminal 1?", "Ubat sakit kepala boleh beli di mana di Terminal 1?"; "No charging point is published for KLIA Terminal 1. Published for KLIA Terminal 2: …" (en, ms "Tiada tempat mengecas peranti …", and "before boarding the plane" picked as Terminal 1); "No information counter is published for KLIA Terminal 2. Published for KLIA Terminal 1: Airport information counter." (en, ms "Di mana kaunter pertanyaan di klia2?", "Di mana kaunter maklumat?" on Terminal 2, and the page's choice); named places lead with "Caring Pharmacy is not in KLIA Terminal 1 in Malaysia Airports' listing." (en, ms) and "Kapten Batik is not in KLIA Terminal 2 …". Controls, no "none" sentence where the asked terminal has the place: prayer room, ATM, money changer (en, ms), SIM, smoking room, nursing room (en, ms), shower (both terminals), surau, clinic, rest area, hotel, calm room, Burger King. Not published in either terminal stays "Our sources do not publish … at KLIA Terminal 1 yet" (Wi-Fi, play area, accessible toilet, toilets, drinking water, viewing gallery). Today only the pharmacy and charging stations (Terminal 2) and the information counter (Terminal 1) are published in one terminal; the unit sweep covers every kind |
| **F4** The KLIA note on About this prototype | **Accept** | Before (`/en`, `/ms/about-this-prototype` HTML): "nursing rooms are" 2, "not yet in the shop and dine directory" 2. Builds 1 and 2, visible text with every `details` open and HTML, en and ms: both 0; the list now reads "…; prices at shops and restaurants; …; where toilets, accessible toilets and lifts are; Wi-Fi details." (Malay "…; lokasi tandas, tandas OKU dan lif; …"), opens "Checked against this site on 5 December 2026" with the caption "Checked 5 Dec 2026", and ends "Updated on 6 December 2026: two items have left this list. Nursing and baby care rooms are published in 4 places (see the KLIA facilities page), and the shops and food directory lists 214 KLIA places, with their lots and opening hours where Malaysia Airports publishes them." (Malay "Dikemas kini pada 6 Disember 2026: …"). That matches the accessibility note's pattern above it (P4). Checked against the pages: KLIA facilities "Nursing and baby care room · 4 places"; Shops and food "All 214 · Dine 94 · Shop 120". The extra Penang change: Penang's facilities page lists 4 prayer rooms (domestic departure, international departure, arrival concourse, VIP room), and its note now ends "Updated on 6 December 2026: prayer rooms have left this list. Malaysia Airports publishes 4 at Penang …" (Malay to match): accepted. Open: R13F-6 item 1 |
| **F5** "Verified content" | **Accept** | Before: "verified content" 2 (about) and 4 (privacy) in the HTML, "kandungan yang disahkan" 2 and 4. Builds 1 and 2: 0 in visible text and HTML of all four pages. Visible now: "Grounded in our sourced content" (provenance table, Status column, Concierge answers row) and "It goes to this prototype's own server, which answers from our sourced content. The question is not logged or stored there." (Malay "Berasaskan kandungan bersumber kami", "…yang menjawab daripada kandungan bersumber kami. …"). Both read naturally; "Verified, with sources" and "Verified where published" beside it describe checked facts and stay. In `src`, "verified content" remains only in three code comments |

## R13F-5. Defects found on build 1, fixed here (`src/lib/concierge/understand.ts`)

Each was compared with the polish check's build first, so "new" means the follow-up changed a right answer.

1. **F1, new: an airline's counter, lounge or lost luggage answered as its leadership.** With no role in the question,
   any airline named anywhere plus any "who runs / who manages / who is in charge" phrase made a leadership question.
   "Who manages the AirAsia check-in counters?" (before: "Check-in counters for AirAsia at KLIA are not published in
   our sources", check-in), "Who runs the Malaysia Airlines lounge at KLIA?" (before: the lounge list) and "Who is in
   charge of AirAsia lost luggage at klia2?" (before: lost property, "Report missing checked baggage to your airline
   …") all became "I cover Malaysia Airports' own leadership only, so I cannot say who leads AirAsia [Malaysia
   Airlines]". "Siapa yang menguruskan kaunter AirAsia di klia2?" did too (before and after: no answer, the support
   line). Fix: `asksWhoLeadsAirline()`: the airline counts only right after the verb ("who runs AirAsia", "is in
   charge of Malaysia Airlines", "siapa yang memimpin AirAsia"), followed by nothing but a company or time word.
   Build 2: the four have their earlier answers back; every other-company question in R13F-4 is unchanged.
2. **F2, new: a charger in a carrying question sent it to the charging stations.** "Can I bring my power bank and
   charger in my checked luggage?" and "Can I pack a power bank charger in my cabin bag?" (before: Malaysia Airlines'
   rule) answered "Published for KLIA Terminal 2: Charging stations …"; on the page with no airport they asked "Which
   airport is this about?". Fix: taking, packing or a bag word keeps the airline's rule unless the question asks where.
3. **F2, not general: charging "before boarding the plane" got the airline's rule** (as before the follow-up). "Where
   can I charge my power bank before boarding the plane?" and "Di mana boleh cas power bank sebelum naik pesawat?"
   matched the on-board exception through "plane" / "pesawat". Fix: "before" or "sebelum" up to four words ahead of
   plane, aircraft, pesawat or board(ing) is not on board. "Can I charge my power bank on the plane before take-off?"
   keeps the airline's rule.
4. **F2, not general: "My power bank is flat, where can I charge it before my flight?" went to Malaysia Airports'
   support line** (before: the airline's rule): "charge it" is not a category phrase, so no topic scored. Fix: a power
   bank with a charging word is the charging category.

Build 2 against build 1 on the 130 questions asked on both: **9 answers changed, exactly these**; 121 identical. New
unit tests: `questions.test.ts`, "follow-up check" (9 tests, each question above plus the "who runs <airline>" guard).

## R13F-6. Open issues, ranked (owner in brackets)

1. **KLIA note, "most Terminal 2 facilities in the facilities directory"** (content; the fix log's open item). True of
   the directory's own records (4 in Terminal 2, 18 in Terminal 1), but the same facilities page's "Services Malaysia
   Airports lists" (78 places) now shows Terminal 2's prayer rooms (2), baby care rooms (2), clinics (2), Caring
   Pharmacy, ATMs (2), money changers (7), SIM shops (2), charging stations (2), showers (4), rest areas (4) and
   baggage services (3). A reader can take the line to mean those are missing. It needs rewording and its own dated
   update line; not done here because it is a content judgement, not one of the five items.
2. **Concierge edge cases** (team). "Who is the CEO of Capital A?" now answers "…cannot say who leads Capital": the
   name stops at "A" (before: Malaysia Airports' Managing Director; the kind of answer is right, the name is cut).
   "Who is the CEO of the airline?" names no company and keeps Malaysia Airports' Managing Director, and "who is the
   grab ceo" (lower case, company first, not an airline we know) is not recognised: both in the fix log. Unchanged
   from before the follow-ups: "Siapa bos AirAsia?" and "Who founded AirAsia?" get Malaysia Airports' support line;
   "Who is the Chief Operating Officer of KL International Airport?" gets a notices answer (the title is matched only
   whole, with its ", KL International Airport"); "Where can I buy medicine in KLIA Terminal 1?" gets the support line
   (English "medicine" is not a pharmacy word; Malay "ubat" is); "Where can I charge my power bank before checking in
   my luggage?" is a check-in answer about power banks in checked baggage.
3. **Transport page CLS test, intermittent** (team). `polish-round5.spec.ts:156` failed once in the full run (ms
   0.093) and passed alone 3 of 3; at 4x CPU the page shifts 0.03 to 0.047 in 2 of 8 loads, from the header block
   and the airport switcher (R13F-2). Not this round's change, but it now fails often enough to need a look.
4. **Carried** from R13P-5: the operational line's reserved space (item 2), the airport-time chip (item 3), 200 %
   device text (item 5), the home's quick-action row shift and the R13-11 list (item 6). R13P-5 items 1 and 4 are
   this round's F1 to F5.

## R13F-7. How to reproduce, and the files changed

```bash
npx tsc --noEmit && npx eslint && npx vitest run
NEXT_PUBLIC_SITE_URL=http://localhost:3642 npx next build
TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip METRICS_STORE=memory setsid npx next start -p 3642 &   # own process group
PLAYWRIGHT_BASE_URL=http://localhost:3642 npx playwright test --workers=4 --trace off --reporter=line --output=<outside the repository>
node scripts/qa/first-load-js.mjs .next out/fljs.json
# session scratch (r13fv/scripts), NODE_PATH=/opt/node-tools/node_modules:
npx vitest run --config vitest.probe.config.mts      # probe.test.ts: the engine on a question list (PROBE_IN, PROBE_OUT)
node api.cjs http://localhost:3642 qall2.json out.txt # POST /api/concierge, 144 questions
node api-full.cjs http://localhost:3642 qother.json   # other-company answers: no Malaysia Airports name, no escalation
node ui-ask.cjs http://localhost:3642 qui2.json 1440,390 out.json; node ui-clarify.cjs http://localhost:3642
node pages.cjs http://localhost:3642 out/; node fac.cjs http://localhost:3642 out.json   # F4, F5 and the counts behind F4
SCROLL=top ASKQ_EN='Who is the CEO of AirAsia?' ASKQ_MS='Siapa CEO AirAsia?' node axe-sweep.mjs http://localhost:3642 out.json \
  1440,390 light,dark en,ms '/{L}/about-this-prototype' '/{L}/privacy' '/{L}/concierge' '/{L}/concierge?ask'
SCROLL=top ASKQ_EN='Where is the pharmacy in KLIA Terminal 1?' ASKQ_MS='Di mana kedai ubat di KLIA Terminal 1?' \
  node axe-sweep.mjs http://localhost:3642 out.json 1440,390 light,dark en,ms '/{L}/concierge?ask'
node cls-transport.cjs http://localhost:3642 6 1; node cls-transport.cjs http://localhost:3642 4 4
```

Files changed in this check: `src/lib/concierge/understand.ts`, `src/lib/concierge/questions.test.ts`,
`docs/qa/fixes/round13.md` ("Follow-up check fixes") and this section. `.next` holds **`MZfEH8zJn5Smrqgk4EaYw`**. The
server was stopped by its process group; no `test-results/` or `.data/` was left in the repository; `tsconfig.json`
and `next-env.d.ts` are unchanged. No git command was run except `git show HEAD:malaysia-airports/tsconfig.json`
(read-only), as the brief allows.
