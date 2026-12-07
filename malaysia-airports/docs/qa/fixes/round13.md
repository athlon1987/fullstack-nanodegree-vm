# Round thirteen fix log

## Concierge and search

Brief: review five lowered ai from 4.0 to 3.5 because the concierge contradicted the floor plans ("not published" for
Caring Pharmacy, the klia2 money changers and SIM counters, Kapten Batik, McCafé, food near gate P16), and listed
intent residuals (lift, gate C12, language, pets, leadership, queue label, "verified content") and search noise
("nasi lemak" led with car parks; a deep link left the header on the other terminal, gallery observation 22).

### What changed

1. **One place source.** `src/lib/search/places.ts` `publishedPlaces()` adapts the places agent's model
   (`@/content/places`, `getPlaces`) to a serialisable `PlaceRecord` and adds the plans' gate areas. Site search
   (`buildSearchDocuments`) and the concierge knowledge pack (`knowledge.places`) both read it; pure helpers in
   `src/lib/search/place-query.ts` (`namedPlaces`, `rankPlaces`, `gateTier`, `openAt`, `areaWordsIn`). Listed places the
   plans cannot draw are now search results too (ranked below drawn places).
2. **Place answers** (`engine.ts` `answerFromPlaces`): lead with the published location, side of security and
   published hours ("open now"/"closed now by the published hours" on the page clock: the client sends `clock`, the API
   accepts it within 36 hours of its own), a place card (location, hours, Open now badge, "Show on the floor plan"),
   one terminal per answer with the other offered as a follow-up, at most two cards. "Near gate P16" ranks by the
   plan's area for the gate, then the gate's building, with an `estimated` statement and a "Gate P area (estimated)"
   badge. Facility questions use the plan when no facility record exists in that terminal; dining uses the plan
   (halal questions keep the outlet records). A lot code picks one outlet ("Starbucks S2-3-L01").
3. **Intents** (`understand.ts`): `place` (a published name; multi-word names outrank topic words, so "What time does
   Burger King open?" is a place question), `lift` (lift positions not published, the plans' lifts illustrative, link
   to the plan's step-free route at the gate), `airline-policy` (pets, baggage allowances: "ask your airline", no MAHB
   line), `leadership` (from `LEADERS`: "Dato’ Mohd Izani Ghani is the Managing Director …, appointed on 1 August
   2024"). Gate questions lead with the gate's area ("Gate C12 is in the Satellite Building, KLIA Terminal 1."), then
   the Aerotrain. Answers are in the question's language (`questionLang`); the answer text carries `lang` when it
   differs from the page. The queue answer's Demo banner names queue estimates (`demoKind`). "verified content" →
   "our sourced content" (concierge strings, en and ms). The not-published facility answer keeps its information
   card in the asked terminal.
4. **Search** (`engine.ts`): stop words left out of the query (unless only stop words were typed); an exact title
   ×3, a typed name of two or more words inside a title ×1.5; dishes and food words join the food synonyms.
5. **Header terminal** (`src/components/airport/airport-title.tsx`): `SyncAirportContext` follows `?t=` through client
   navigations (`useTerminalParam`), so a search result or answer card on the other terminal's plan sets the header.

### Numbers (before → after)

| Measure | Before | After |
|---|---|---|
| Concierge and search unit tests | 141 | 190 (40-question set + 4, agreement test, 3 search) |
| Questions the review-five panel reported wrong (pharmacy in both languages, money changers in both, SIM, Kapten Batik, McCafé, Burger King's hours, Starbucks after security and near gate C, food near P16, at klia2 and at the Satellite Building, lift in both languages, gate C12, pet, Malay on the English page, managing director, queue label) | wrong or "not published" (review five) | all pass in the 40-question set |
| Published places where concierge, search and the plan agree on the location (unit test) | not tested | every place (more than 300) |
| First-load JS `/[lang]/concierge` (gzip, round-twelve final → this build) | 189,986 B | 190,207 B (+221) |
| First-load JS `/[lang]/search` | 198,168 B | 198,555 B (+387) |
| First-load JS airport routes from the header sync (flights, transit, map) | — | +4 to +7 B |
| Every route (shared dictionary strings; other agents' work is in the same build) | — | +21 to +25 B |
| `/en/concierge/knowledge.json` (lazy, loaded only for on-device answers) | about 609 KB (estimated: this build less the new parts) | 882 KB (135.6 KB gzip; places 268.6 KB, 21.9 KB gzip; leaders 5.4 KB) |
| Axe, WCAG 2.2 AA: concierge with a place answer and search; en/ms × 1440/390 × light/dark | — | 0 violations in 16 runs |
| CLS with 4x CPU on those 16 runs | — | 0 to 0.0051 |

Routes over +1.5 KB in the same build are not from these files (`/[lang]/[airport]/shop-dine` +2,544 B, places agent).

### Tests changed deliberately

- `src/lib/concierge/engine.test.ts`: "says plainly it cannot answer" now expects "our sourced content"; "Where can I
  smoke?" at KLIA now expects the plan's smoking lounges (it expected "not published" while the plan lists them); the
  answer-strings helper reads place cards.
- `e2e/ask-round4.spec.ts`: two "verified content" patterns → "sourced content".
- `e2e/ask-round6.spec.ts`: "Where can I eat near gate C?" now leads "Near gate C at KLIA Terminal 1, by the floor
  plan’s areas:" with the "Gate C area (estimated)" badge.
- New: `src/lib/concierge/questions.test.ts`, the round-13 block in `src/lib/search/search.test.ts`,
  `e2e/ask-round13.spec.ts` (6 tests, desktop and phone: 12 of 12 passed against the production build).

### E2E against the production build

`concierge`, `ask-round4`, `ask-round6`: 107 passed, 2 failed (the parking hand-off link, relabelled by another
agent's parking work, and the gate C expectation, updated above). `ask-round6`, `shell`, `platform`, `polish-round5`:
191 passed, 25 failed while the axe and CLS script ran beside them; the 25 re-run with 2 workers: 23 passed, 2 failed
(A-16 reflow on `/en/kul/parking`, 473 px at 320: parking page, not these files).

### Open

- "nasi lemak" in the concierge still says it cannot answer: no source publishes which outlet serves a dish. Search
  leads with places to eat.
- klia2 has no gate points on its plan, so "Where is gate P16?" gets no area lead (ranking by gate P still works).
- "Excess Baggage" is a published counter at KLIA Terminal 1: questions naming it get the counter, not the airline line.
- Language detection is a word list: a question with few marker words keeps the page's language.
- The information-card terminal fix was made after the production build: covered by unit tests only.

## Places

Brief: one source of truth for the places Malaysia Airports publishes. Review five found the KLIA floor plans (327
published places, 208 of them shops and restaurants, with MAHB's verbatim locations, lots, hours and side of security)
ignored by the rest of the site: the shops page listed 8 outlets, the overview said "Shops and food 8", the flight
page's near-gate link showed 2 Terminal 2 places not near gate P16, and the facilities page said "Not published yet"
for baby care rooms the plans publish.

What changed:

1. **Place model** (`src/content/places/index.ts`), derived from the plans, never copied: every map point with a
   `precision` plus every `unplaced` listing (327: Terminal 1 173, Terminal 2 154; 293 drawn). Each place has name,
   kind and group (shop, dine, lounge, transport, facility), published category keys, terminal, level, area (with the
   area's published names and gate letters), the prototype's location and MAHB's verbatim zone and location, lots,
   side, hours, halal only where a curated outlet publishes it (PAUL Le Cafe), provenance, sources, `asOf`
   (2026-12-05) and the floor-plan link (`/kul/map?t=T2&level=L3&poi=…`, or the plan's list for a place it cannot
   draw). Read-only helpers for the concierge, documented at the top of the module: `getPlaces`, `getPlace`,
   `placeFacts` (where, hours, side, halal and source in both languages), `findPlaces(query, filters)` (English and
   Malay words, terminal aliases "klia1"/"klia2" from MAHB's own page titles, lots), `placeCounts`, `isPlaceOpenAt`
   (Kuala Lumpur clock; unknown hours are never open) and `placesNearGate` (airside places whose published area names
   the gate's letter: 9 for P16, 37 for C gates).
2. **KLIA Shops and food is the directory** of all 208 listed shops and restaurants plus the 6 curated outlets the
   listing does not name (214). PAUL Le Cafe and Kapten Batik merge into their listing records (one card, their own
   page, level and hours from the listing). New filters: floor-plan level (per terminal), "Only near your gate"
   (Estimated, from the gate's published area; dropped when the area has no places), categories from the listing
   (a place with two categories matches either), "Open now" (now offered: hours are published for most places; the
   card says "Hours not published" otherwise and such a place is never open). Cards show the location, hours,
   halal (where published), one Official label (was twice), the source and "Show on the floor plan"; listing places
   have no page of their own, so the plan link is their one link. Groups show 6 cards (first) or 3 (others) with
   "Show N more" and "Showing 6 of 114", so the phone page is 7,929 px (dev, 390 wide) instead of the 11,023 px a flat
   first draft gave. Server-rendered; listing cards carry no search text, slug or level name (built on the client
   from fields the filters already need). The "Partial directory" note is replaced by "Every shop and restaurant
   Malaysia Airports lists" with the read date, the plans' links and the official directory.
3. **Counts and summaries read the model**: the overview's Shops and food (214), Facilities and Lounges counts and a
   new "At a glance" tile ("214 shops and restaurants · From Malaysia Airports' listing, 5 Dec 2026"); the facilities
   page lists the 78 published services that are not facility records (pharmacy, money changers, SIM and phone shops,
   clinics, prayer and baby care rooms and more) in one `<details>` per kind with counts, its quick finds count them
   ("Nursing and baby care room · 4 places", was "Not published yet"), and its "not published" cards skip kinds the
   plans publish; the lounges page lists the 7 lounges and the transit hotel MAHB lists, linking to a card above when
   one describes the same lounge. The flight page's food step links to "Food and shops near your gate (estimated)"
   (`?gate=T2-P16&near=1&t=T2`, 9 places) and names three places from the gate's published area.
4. **Operational line** on the KLIA overview's first screen (`OpsLine`): services status and the newest notice in
   effect (or, when none is, the next one coming up, so "RM65 from 1 January 2027" is not called in effect), from the
   same dated notices as the tiles, with "From notices published up to 7 Oct 2026; no live feed". Top at 481 px and
   bottom at 556 px at 1440 x 900; 571 to 679 px at 390 x 844 (the search heading follows at 580 and 699).
5. **Honest commercial labels**: every parking link that is MAHB's information page (all of them: KLIA, Penang, Kota
   Kinabalu) now reads "Official parking information (airports.malaysiaairports.com.my)" or "Official information for
   {car park} (host)", in English and Malay (was "Book parking online"). Lounge prices: **skipped**; no operator page
   was fetched and dated in this round, so the lounges page says access and prices are set by each operator.

Measurements (first-load JS gzip, `node scripts/qa/first-load-js.mjs`; "before" is the compile at the start of this
work, which already held other agents' changes of that moment, so deltas on routes I did not touch are theirs):

| Route | Before | After | Change |
|---|---|---|---|
| `/[lang]/[airport]/shop-dine` | 204,048 B | 206,613 B | +2,565 B (budget for this route: 4 KB) |
| `/[lang]/[airport]` (overview) | 203,749 B | 204,338 B | +589 B |
| `/[lang]/[airport]/lounges` | 186,753 B | 186,976 B | +223 B |
| `/[lang]/[airport]/shop-dine/[outlet]` | 187,029 B | 187,352 B | +323 B |
| `/[lang]/[airport]/parking` | 197,042 B | 197,105 B | +63 B |
| `/[lang]/[airport]/facilities`, flight page | | | +5 B, +4 B |

HTML: on the dev server (same method before and after) `/en/kul/shop-dine` 389,375 to 567,099 B, `/en/kul` 378,268 to
384,647 B, `/en/kul/facilities` 609,367 to 815,354 B, `/en/kul/lounges` 424,241 to 449,758 B. Production after
(prerendered): `/en/kul/shop-dine` 468,885 B (66,387 B gzip), `/en/kul/facilities` 619,883 B (73,238 B gzip),
`/en/kul/lounges` 364,909 B (56,468 B gzip), `/en/kul` 363,634 B (62,392 B gzip). No production "before" HTML: the
first build stopped at type checking on another agent's work in progress.

Checks: `tsc --noEmit` clean; `eslint src e2e` clean; vitest 57 files, 837 tests passed. Axe (WCAG 2.2 AA tags) on
production build 2: 44 runs (overview, shops, shops near P16, facilities, lounges, parking; en and ms; 1440 and 390;
light and dark), 0 violations. CLS at 4x CPU on build 2: 0.0004 to 0.0024 on every page and size except `/ms/kul` at
390 (0.0292): the operational line's text moved when the clock filled it in (0.0082) plus a header shift (0.0043, the
airport switcher, not this work). Fixed after build 2 by remounting the line's text (`key`); on the dev server the
line's shift is gone and only the header's remains. Not re-measured on a production build (two-build limit). E2E on
build 2: commerce, transport, services-redesign2 (54), ask-round4, flight-round5, flights, handoffs (128): all pass;
`flights.spec.ts:263` (typing under 2 s) and `handoffs.spec.ts:11` failed once under 4 workers and passed when re-run
alone. The flight page (D7 372, gate P16, clock 09:30 on 6 December) shows "Food and shops near your gate
(estimated)" to `?gate=T2-P16&near=1&t=T2` and "Near gate P16, after security: Ahh Yum, Cafe Espresso, Asia Street
Cooking".

Tests changed on purpose (behaviour changed): `e2e/commerce.spec.ts` (the note is the listing note, 214 places and
"Showing 6 of 114"; "Open now" is now applied on a Kuala Lumpur clock instead of dropped; new test for the gate link),
`e2e/services-redesign2.spec.ts` (baby care rooms count 4 places and open their group; toilets still "Not published
yet"), `e2e/transport.spec.ts` and `e2e/ask-round4.spec.ts` (parking link names), `src/lib/journey/journey.test.ts`
(food link `near=1` and its label). New: `src/content/places/places.test.ts` (11), 
`src/components/facilities/place-agreement.test.ts` (7: every published kind is on its page once, the overview counts
match, no published kind is "not published"), three directory tests in `commerce-view.test.ts`.

Open:

- Lounge prices not added (no operator page fetched and dated).
- Transport places (taxi, bus, car rental, parking: 22) are on the plan only; the transport and parking pages read
  their own records.
- `/ms/kul` CLS fix verified on dev only; the header switcher's 0.0043 shift remains (not this work).
- HTML grew: the facilities listing (78 places) and the directory's card data are in the HTML and the RSC payload.
- Curated outlets other than PAUL Le Cafe and Kapten Batik are not merged: the listing does not say which record
  they are (7-Eleven CAFe has two candidates; "Eraman Duty Free" at Terminal 2 may be the Eraman Duty-Free Mall,
  unconfirmed), so they stay separate cards.

## First screens and polish

Brief: review five's ui, ux, flight, mobile and inclusion lifts for the first screens (`docs/qa/panel/review-5-design.md`
section 5, `review-5-inclusion.md` bundles B to D, `docs/design/critique-round11-1.md` issue 12) and the client's request
for the home's motion: "KLIA and rimba".

### What changed

1. **Home hero, four blocks** (`src/components/home/home-sections.tsx`). Over the moving picture: the headline, the
   search, "Departing now" (from 1440 px) and one row of quick actions at the foot of the hero's fixed height. The journey
   modes, the notice strip with KLIA's service lines, the saved flight and the arrival checklist moved to a midnight band
   right below the hero (`HomeHeroBand`, `data-home-band`). English `h1` "Check your flight, plan your journey." (was
   "Your journey, beautifully connected."; the slogan keys stay for the client), matching the Malay. The Pause button is
   the hero's first control (first in its HTML, under the header's right end at every size); the credit is placed
   absolutely in room the container keeps under the row, so nothing parsed late moves the row.
2. **"KLIA and rimba"** (`src/content/videos.ts` `klia-rimba`, `src/content/images.ts` `endau-rompin-canopy`). Commons
   search per `docs/design/photography.md` (exact User-Agent, Wikimedia hosts only, 6.5 s between previews; 18 requests,
   3 refused): Toni Wöhrl's *Vegetation (treetops) at Endau-Rompin National Park*, CC BY-SA 4.0, 2017. Graded like the
   set; library file 1,440 x 960. One 11.9 s loop: the round-12 KLIA landing, a 2 s cross-fade into the canopy drifting
   40 x 30 px, 3.9 s of canopy, a 2 s cross-fade back. Phone file 480 x 360 (same `phoneZoom` as KLIA's), desktop
   1280 x 720, poster its first frame. Credit line "Video: Meandkancil2020, CC BY-SA 4.0 · Photo: Toni Wöhrl, CC BY-SA 4.0"
   ("Foto" in Malay); `/credits` adds a "Photograph in the loop" row (`SiteVideo.still`). The home no longer uses
   `langkawi-coast`; the Langkawi overview keeps `langkawi-cenang`; `langkawi-coast` is on no page (files and credit
   kept; "Used on" updated). Reduced motion, Save-Data, slow connections and Pause use the unchanged rules.
   `public/images`: ten large files re-encoded at quality 76 to make room (photography.md, "Status").
3. **Phone board** (`flight-board.tsx`, `flight-board-explorer.tsx`, `flight-row.tsx`, flights `page.tsx`). Below 640
   px the board header is one row: "Updated" plus "Earlier" and "Pause" (short visible labels; names unchanged: "Show
   earlier flights", "Pause live updates"); the time window and "KUL · date" are read out, not shown; "Show earlier
   flights" leaves its own row; the page title is read out but not shown (the airport bar and the tabs open the page);
   tighter tabs, gaps, hour headings and row padding. Times never wrap (`whitespace-nowrap`; the time column grows).
   From about 150 % text a row stacks its time above the place (container query), so a city is never split.
4. **Flight page next step** (`flight-summary.tsx`): the step in bold, then labelled facts, each kept whole: "Status:
   Delayed, now 12:00", "Check-in closes: 11:00", "Boarding: 11:15", "Gate:", "Belt:" (both languages). The fixed frame
   is five lines on phones and three from 640 px (was three and two), so no fact is clipped.
5. **Larger text.** Every display, serif and title size is capped by its width (`min(…, 10.5cqi)`; `type-title-sm`
   9cqi) in `globals.css`, and the home `h1` too, so a 14-letter Malay word fits at 200 %; at 100 % the cap binds on no
   heading on the 20 pages measured at 390 and 1440. Leadership grid columns follow its width in rem (container query):
   2/3/5/6 columns at 100 % as before, one column on a phone from about 150 % text. The help page's escalation cards are
   size containers. Bottom bar: at 112 and 125 % text (root 18 to 20 px, window 640 px or taller) it keeps its labels
   (`data-compact-chrome="labels"`), wrapping if needed; icons only for short windows and text above 125 %; the Flights
   column is a little wider so "Penerbangan" fits at 360 px.
6. **Floor plans** (`src/components/map/**`). Each plan opens on its departure level (`MapView.defaultLevel`, the
   highest level whose English name says "departures": klia2 Level 3, not 3A). The chosen level tab is brought into view
   also when the terminal changes and after fonts settle. Demonstration positions carry "(illustrative position)" /
   "(kedudukan ilustrasi)" in the From and To options and in the plan buttons' accessible names.
7. **Honesty.** Accessibility statement re-checked and re-dated "6 December 2026, against this build after the
   thirteenth round of fixes" (both languages), with new "Moving headings" (Pause, reduced motion, data saver) and
   "Terminal plans" (keyboard model, illustrative positions) paragraphs and a corrected plans limitation. The notices
   status counts an announced change (the 2027 fare) under "Coming up".

### Numbers (before → after)

| Check | Before | After (build 1, `.next-r13screens-prod`) |
|---|---|---|
| Blocks over the home picture, 1440 | 7 | **4** (headline, search, Departing now, quick actions) |
| Tab stops to the home's Pause (inside the hero) | after the search, modes, tiles, strip | **first control in the hero** |
| Phone board, 390 x 844, first row / rows above the bar (en) | 622 px / 2 | **450 px / 4** (4th row ends 755, bar 785) |
| Same, Malay | 622 px / 2 | **450 px / 4** (4th ends 783) |
| First row at 125 % text (en / ms), bar top | 787 / 825 vs 786 (off screen) | **560–711 / 593–743** vs 782 |
| Board times wrapping under 1.4.12 (390 and 360) | 40 of 43 | **0** (e2e) |
| Words split at 200 % text in headings and title-styled text, 9 pages, Malay and English (my scan) | 121 | **13**: the KLIA overview's 8 card-heading words (places area), 1 help card word, and an e-mail address and a handle in paragraphs (twice) |
| Leadership at 200 %, phone | 2 columns, names split | **1 column, 0 split** |
| Bottom bar labels at 112 / 125 % | icons only | **visible, 5 of 5, inside their items** (en, ms, 360 px) |
| klia2 plan opens on | Level 3A (3 places) | **Level 3: departures** |
| Notices at review five's time (6 Dec 2026 17:31 KL): In effect / Coming up / Ended | 5 / 0 / 1 | **4 / 1 / 1** (the 2027 fare under Coming up) |
| Home Lighthouse mobile (median of 3): perf, LCP, TBT | R12-8: 78, 3.69 s, 459 ms | **en 81, 3.33 s, 441 ms; ms 77, 3.22 s, 497 ms**; LCP element still the poster (8.6 KB AVIF at 750 px); accessibility 100 |
| CLS, 4x CPU, home en/ms 1440 and 390 | 0 | **0** |
| CLS, 4x CPU, board 390 (en / ms), 1440; flight page (its date) 390 / 1440 | | **0.0035 / 0.0068, 0.0028; 0.0033–0.0047 / 0.0042** |
| CLS, 4x CPU, map T2 1440 / 390 ms; leadership; accessibility | | **0.0015 / 0.0138**; 0; 0 to 0.0019 |
| First-load JS gzip (`first-load-js.mjs`; before = R12-5) | home 199.5, map 209.4, leadership 169.9, credits 170.3, corporate/about 170.2 | **199.5, 209.6 (+0.12), 169.9, 170.4, 170.2**; board 204.4 and flight page 204.9 (no R12 figure; R12 says ±0.1 of R11); CSS 39.8 → **40.1** |
| `public/images` (photographs) | 46 files, 14,648,617 B | **47 files, 14,668,129 B** (11,935 B under 14 MiB) |
| `public/video` | 17 files, 8,927,763 B | **22 files, 13,382,520 B** (budget 15 MB); a phone loads 514,523 B (WebM) on the home, was 300,087 |
| axe (`e2e/screens-round13.spec.ts`) | | **68 loads, 0 violations**: 17 pages, en and ms, 1440 and 390, light and dark |

### Tests changed deliberately

- `e2e/smoke.spec.ts`: the English `h1` is "Check your flight, plan your journey."; the first-screen test asserts the
  modes and the notice are in the band that starts where the hero ends (were in the first screen over the hero); the
  1280 x 720 test asserts the `h1` and the quick actions instead of the notice link.
- `e2e/motion-round11.spec.ts` (round 12's Pause and credit test): the credit is checked clear of the quick actions and
  inside the hero (was: clear of the notice strip, which left the hero), and Pause must be the hero's first control.
- `e2e/flight-round5.spec.ts`, `e2e/trust.spec.ts`: "Status: Delayed, now 12:00" and "Check-in closes: 11:00" (were
  "Delayed: now 12:00" and "Check-in closes 11:00").
- `e2e/access-round6.spec.ts`, `e2e/layout-round4.spec.ts`: the statement's new date in both languages, plus its Pause
  and "illustrative position" content.
- `e2e/floor-plan-round11.spec.ts`: klia2 opens on "Level 3: departures" (was Level 3A).
- `src/content/videos.test.ts`: a loop with a photograph (`still`) is checked as segment plus photograph covering the
  loop, the photograph credited in the library and named in the crop note (other clips unchanged).
- New: `e2e/screens-round13.spec.ts` (15 tests x 2 projects: board rows, 1.4.12 times, labelled facts, 200 % text,
  leadership columns, bar labels, klia2 level, illustrative options, level tab, notices count, axe).

### Checks

`tsc --noEmit` clean; eslint clean on the changed files; vitest **57 files, 837 tests** passed. Build 1 (928 pages,
exit 0). E2E against build 1: `screens-round13` 30 + 4 axe passed; smoke, motion-round11, floor-plan-round11,
flight-round5, trust, layout-round4, access-round6: 266 run, 249 passed, 13 skipped, 4 failed: the klia2 level test
(updated, then 2 of 2 passed) and the round-11 clip CLS test on `/en/kul` at 1440 (desktop, outside this brief, below);
flights, shell, map, map-round11, corporate, ask-round6: 289 passed, 37 skipped, 4 failed in two tests outside this
brief (below).

### Open

- **Home LCP 3.22 to 3.33 s** on Lighthouse mobile (was 3.62 to 3.69), still over 2.5 s. The poster is already 8.6 KB;
  the simulated delay is bandwidth shared with the scripts and the 42 KB render-blocking CSS. Making the headline the
  largest paint on phones would need a poster too small to look sharp (under about 200 px wide); not done.
- The canopy part of the clip is re-encoded from the round-12 KLIA files (one more generation) and capped at 1 Mbps on
  desktop; the phone file grew from 300 to 515 KB (11.9 s instead of 7.3 s; still after `load`).
- `langkawi-coast` (2.9 MB) is on no page; delete it, or give it a Langkawi page, if the client prefers.
- At 390 px the phone board fits four rows with 2 px to spare in Malay (a wrapped status pill makes a row taller);
  other times of day may give three and a half.
- Not in this area, seen while testing build 1: `/en/kul` CLS 0.021 at 1440 (the overview's flight search moves 11 px at
  1.1 s; same in the round-11 clip test), `/en/kul/parking` scrolls sideways at 320 px and 125 % (the parking form,
  473 px), and the facilities "Not published yet" test (map.spec C-07); a deep link to a past flight (MH 2626 of 18
  November, opened on 7 December) shifts 0.28 to 0.77 when the feed answers; the header's tools shift 0.002 to 0.004 on
  phones; `/en/notices` shifts 0.027 at 390 only when the browser clock is earlier than the build.
- One help-card heading word ("menyelesaikan") still splits at 200 %; the KLIA overview's card headings (8 words) are
  the places agent's.

## Verification fixes

Found by the independent verification on production build 1 (`1yoWXjEyM2QjXYKqPdO8X`; each failure repeated when its
test ran alone), fixed in product code and checked on build 2 (`kpW5LjzI8aQaHreJcviyk`). Details in
`docs/qa/verification.md`, "Round thirteen".

1. **"Is my flight on time?" answered with the watch shop "Time"** (concierge). The place intent (a published name,
   weight 7) outranked the flight-status phrase "on time" (weight 1, plus 3 for a flight number), so "Is AK6336 on
   time?" and "Is my flight on time?" led with "Time is in KLIA Terminal 1: … SAT-P-A43". `speed-round5.spec.ts:46`
   failed in both projects. Fix (`src/lib/concierge/understand.ts`): a one-word place name inside another topic's
   multi-word phrase ("on time", "what time") does not name the place. After: both are flight-status answers;
   "Where is Time in KLIA Terminal 1?" still finds the shop.
2. **A name only another airport publishes answered for that airport** (concierge). "Is there a shower facility at
   klia2?" answered "Shower facility is listed for Penang: Level 2, CIC toilet" (Penang's record is named "Shower
   facility"; KLIA's carry their area in the name). Fix (`src/lib/concierge/engine.ts`, the `place` handler): when
   the question or page is about an airport that has none of the named records, the topic's own answer is given.
   After: "Published for KLIA Terminal 2: Shower facility (Satellite Building), …".
3. **Layout shift on the KLIA overview at 1440 (English): 0.020 to 0.024.** The operational line's notice link used
   `link-action` (inline-flex, 2 rem tall), so when the clock filled the line in, it grew from 64 to 75 px and moved the
   flight search 11 px (`motion-round11.spec.ts:273`, 0.0238). Fix (`src/components/airport/ops-line.tsx`): the inline
   `link` style. After: 0.0023 on three throttled loads (4x CPU), the header's own small shifts only.
4. **Parking pages scrolled sideways at 320 px and 125 % text (473 px).** The new labels name the host
   ("airports.malaysiaairports.com.my", one 32-character word), which widened the calculator column to 412 px
   (`shell.spec.ts:395`, KLIA, Penang and Kota Kinabalu, both languages). Fix (`parking-calculator.tsx`,
   `parking-price-matrix.tsx`, `car-park-card.tsx`): the four links that carry the host may break inside it
   (`[overflow-wrap:anywhere]`). After: the A-16 test's 15 pages pass in both projects (on build 1 it stopped at the
   first parking page; a probe of 19 pages found only the parking pages over).
5. **"Nursing and baby care room · 4 places" did not open its group** (facilities quick finds). The client router
   scrolled to `#places-nursing-room` inside a closed `<details>`, which stayed closed: the first room stayed hidden,
   10,782 px down. Fix (`src/components/facilities/facility-quick-finds.tsx`): rows that open a group of Malaysia
   Airports' list are plain same-document links, whose fragment navigation opens the `<details>` and scrolls to it
   (same `href` as before).

Tests changed:

- `e2e/map.spec.ts` "a parent reaches the nursing-room answer in two interactions (C-07)": it asserted the behaviour
  "Places" changed on purpose (the nursing room under "Not published yet" and its filter button). It now asserts that
  the accessible toilet is still unpublished, the nursing room is not, and the quick find opens the group with its 4
  rooms in view, with no axe violation. Failed on build 1 in both projects; passes on build 2.
- New: `src/lib/concierge/questions.test.ts`, "verification, round 13" (2 tests: "on time" is not the shop "Time"; a
  name only another airport publishes does not answer for the airport asked about).

Numbers: unit tests 837 → 839. First-load JS, build 1 → build 2: `/[lang]/[airport]/parking` +16 B, every other route
−2 to 0 B. End-to-end, full suite: build 1 915 passed, 11 failed, 76 skipped; build 2 925 passed, 1 failed (passed 6
of 6 alone), 76 skipped.

## Polish after review six

Eight visible defects that review six found on build 2 (`kpW5LjzI8aQaHreJcviyk`, the build the panel scored; sources:
`docs/qa/panel/review-6-business.md`, `review-6-design.md`, `review-6-inclusion.md` and verification R13-5, R13-9,
R13-10, R13-11). Each was reproduced first with a Playwright script (dev server, then the production builds), fixed,
and measured again on production build `.next-r13p2` (served on 3630 with `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip`,
`METRICS_STORE=memory`). Clock 09:00 on 7 December, Kuala Lumpur; CLS with `Emulation.setCPUThrottlingRate` 4 and a
`layout-shift` observer for 5 s after load. `.next` (build 2) was not touched.

### P1. "Services 0" on KLIA's Shops and food

- **Was:** the type chips read "All 214 · Dine 94 · Shop 120 · Services 0" ("Perkhidmatan 0" in Malay): services are
  on Facilities, so the chip could only lead to an empty list.
- **Fix** (`src/components/commerce/outlet-directory.tsx`): a type the directory has no place of gets no chip, unless the
  link selects it (`?kind=service`), which keeps its chip and the existing empty state with the lounges link.
- **After:** en and ms "All 214 · Dine 94 · Shop 120" (Malay "Semua 214 · Makan 94 · Beli-belah 120");
  `?kind=service` shows the chip and "No services are in this directory yet" / "Belum ada perkhidmatan dalam direktori ini".

### P2. Shops and food panned sideways on phones with any filter on

- **Was:** the full-width "Filters (1)" toggle could not shrink (`shrink-0` from the button base) and "Clear all" sat
  beside it: 117 of 168 phone loads overflowed (3 widths × 2 languages × 100 and 125 % × 14 URLs); at 390 px
  `scrollWidth` 509 (English) and 578 (Malay), up to 624 at 125 % in Malay, including the flight page's near-gate link
  `?gate=T2-P16&near=1&t=T2` (`scrollWidth` 439 to 624 px in all 12 cases). With that fixed, the open filter panel still overflowed on
  the long level chips ("Level 2: arrivals and international departures": 383 px at 320, 478 at 125 %).
- **Fix** (`outlet-directory.tsx`): the toggle row wraps; the toggle grows from `12rem` and may shrink, so "Clear all"
  sits beside it when both fit (English at 390) and under it otherwise (Malay, 320 px, larger text). The wrapping
  category, level and security chips are `max-w-full`, so a long label wraps inside its chip.
- **After:** **0 of 204** phone loads scroll sideways (320, 360, 390; en, ms; 100 and 125 %; 13 URLs: no filter, each
  filter on its own, the near-gate link, both gates, a query, a sort, every filter on at once; plus the filter panel
  opened with every filter on and for each terminal's levels). Near-gate link: `scrollWidth` = viewport in all 12 cases.

### P3. The KLIA overview's operational line was clamped and said "no notice in effect" twice

- **Was:** two clamped lines from 640 px, three on phones. The end of the line was hidden in **21 of 24** cases (en, ms ×
  100 %, 125 %, 200 % device text × 1440, 1024, 390, 360): hidden text 21 px (en 1024, 390), 42 (en 360), 63 (ms 390),
  131 (ms 125 % 390), up to 714 (ms 200 % 360); only 1440 at 100 % (and English 125 % at 1440) showed "no live feed".
  It read "Services: no notice in effect in our sources. · No notice in effect; coming up: …".
- **Fix** (`src/components/airport/ops-line.tsx`, `src/lib/i18n/en.ts`, `ms.ts`; `PLANNED_HORIZON_MS` exported from
  `src/lib/providers/demo-operations.ts`): no clamp; the line wraps. "Coming up:" / "Akan datang:" replaces "No notice
  in effect; coming up:", and with nothing current or coming the notice part is left out, so "no notice in effect" is
  said once (`servicesNone`). To keep the height still when the clock fills the line in, every state the line can show
  from this build on (it changes only at a notice's start, end or 14-day "planned" horizon; three states for KLIA now) is
  laid out invisibly (`aria-hidden`, `visibility: hidden`) in the same grid cell as the live text, on the server and in
  the browser alike: the box is as tall as the longest of them at any width, language and text size.
- **After:** the whole line (status, notice link, basis) is visible in **24 of 24** cases; "no notice in effect" once.
  Heights at 100 %: 64 px at 1440 (unchanged), 64/85 at 1024 (en/ms), 106/148 at 390, 127/148 at 360. CLS on
  `/en/kul` at 1440, 4x CPU: **0.0011 to 0.0018** (7 loads, UTC and Kuala Lumpur time zones; was 0.0023), `/ms/kul`
  0.0014 to 0.0020; no layout-shift source in the line in 36 throttled loads on the final build (en, ms × 1440, 1024,
  390; UTC and Kuala Lumpur time zones).
- **Cost:** at some widths the box reserves a line for a later state (from 1 January 2027 "Newest notice in effect: …"
  is longer than "Coming up: …"), so there can be one empty line inside the box.

### P4. "Verified content" wording; the statement's nursing rooms

- **Was:** "from our verified content" on the notices page and "Only sections with verified content are shown" on the
  KLIA overview (Malay "kandungan kami yang disahkan", "kandungan yang disahkan"); the accessibility statement's
  21 November paragraph listed nursing rooms as not in our sources while the facilities page publishes 4 baby care rooms.
- **Fix:** `en.ts`, `ms.ts` ("our sourced content" / "kandungan bersumber kami", as the concierge says);
  `src/content/airports/kul.ts` (`kul-accessibility-gaps`): nursing rooms leave the "not in our sources yet" list and the
  `nursing-room` gap, and the paragraph says they are published now, in 4 places (selected toilets of the Main Terminal
  Building and the Satellite Building in each terminal), pointing to the facilities page. Its "Checked on 21 November"
  date and the statement's "Last reviewed 6 December 2026" are unchanged.
- **After:** "verified content" 0 times on `/notices`, `/kul`, `/accessibility`, `/concierge` in both languages; "sourced
  content" once on each of the first two; nursing rooms not in the statement's unpublished list (en, ms).

### P5. Concierge misses (`src/lib/concierge/understand.ts`, `engine.ts`, `src/lib/i18n/features/concierge.ts`)

| Question | Before (build 2) | After |
|---|---|---|
| (a) "Is there halal food at klia2?", "…after security at klia2?", "Ada makanan halal di klia2?" | "No food or drink outlets are published for KLIA Terminal 2" (en, ms) | "Halal status is published for only some outlets, none of them in KLIA Terminal 2: ask at the outlet. Food and drink published for KLIA Terminal 2: A&W, Ahh Yum, …" with two directory cards (after security when asked) |
| (b) "Is there halal food near gate P16?" (KLIA), and in Malay | PAUL Le Cafe, Terminal 1 | Terminal 2, ranked by gate P's area: "Near gate P16 at KLIA Terminal 2 …: Ahh Yum, Asia Street Cooking, …", Estimated note |
| (c) "Is there halal food in KLIA Terminal 1?" | PAUL Le Cafe card "Location: Not published" | "Halal certification is published for PAUL Le Cafe in KLIA Terminal 1. Other places to eat may be halal too …"; card location "Satellite Building, mezzanine, lot SAT-M-A17", after security, 24 hours, Halal certified |
| (d) "Who runs Malaysia Airports?", "Siapa yang menguruskan Malaysia Airports?" (also "Who is the CEO …?") | the feedback website (en); "cannot answer" (ms) | leadership: the Managing Director, Dato’ Mohd Izani Ghani (from 1 August 2024), then the Chairman |
| (e) "Ada kedai ubat di klia2?", "Ubat sakit kepala boleh beli di mana di klia2?" | "cannot answer" | Caring Pharmacy, S2-3-A42, after security, 07:00 to 23:00 |
| (f) "Can I take my power bank on the plane?" | MAHB's group line | the airline's rule: "In your cabin bag, not your checked bag, on Malaysia Airlines." with the dated rule, "Other airlines set their own rules", and "Ask your airline" (no MAHB contact); the Malay question too |

- (a)–(c): halal questions answer from the outlet records that publish halal status (certified only), in the asked
  terminal, with the directory's places to eat when none there; the outlet card takes its merged listing record's
  location, side and hours (`mapPoint`) where the curated record has none. (b): at an airport with several terminals a
  gate letter names its terminal by the floor plans' gate areas (`gateTerminal`), before the flight's or the page's.
- (d): "who runs / leads / heads / manages", "CEO", "chief executive" and their Malay forms, with the company named (or
  a chief executive asked for), go to the leadership intent, which names the Managing Director and the Chairman.
- (e): "kedai ubat" is a pharmacy phrase; "ubat" alone means a pharmacy unless the question is about carrying it
  ("Boleh bawa ubat dalam beg kabin?" keeps its baggage answer).
- (f): power-bank questions that ask about flying with one go to the airline-policy intent, which leads with the
  published power-bank rule (FAQ and guide step) and the airline hand-off; "Where can I charge my power bank?" is the
  charging facility ("charge my power bank" joins the charging phrases).
- Production API, the 11 questions above: all answered as in the table (`POST /api/concierge`).

### P6. Flights hub airport cards split names mid-word at larger text

- **Was:** a fixed `grid-cols-2` (four from 1024 px): words split in **28 of 48** cases (en, ms × 100, 112, 125 %, 200 %
  device text × 1440, 1024, 768, 390, 360, 320), 842 split words: at 125 % 4 at 390 and 7 at 360, at 200 % one letter
  per line ("Terengganu", "Kinabalu", "antarabangsa").
- **Fix** (`src/components/coming-soon/section-hub.tsx`): at most two columns (four from 1024 px), each at least
  `9.75rem` (`14rem` from 640 px), so larger text gives fewer, wider columns; a card still too narrow for the name beside
  its code puts the name on its own line (`flex-wrap`, name `basis-[5.75rem]`).
- **After:** **0 split words in 48 of 48** cases. Columns at 100 % unchanged at 1440 (4), 1024 (4), 768 (2), 390 (2),
  360 (2); 320 px goes to one column (it split "International" and "Terengganu" at 100 %). At 125 %: 4 at 1440, 3 at
  1024, 1 at 390.

### P7. "Not published: Level" beside a location that names the level

- **Was:** the Terminal 2 Calm Room card read "Mezzanine Floor (Level 3A) of the Departure Hall" and "Not published:
  Level"; the same pattern on **7** facility cards (Calm Room T2, Plaza Premium Lounge and First, three Golden Lounges,
  Sama-Sama Express) and **6** lounge cards, in both languages.
- **Fix:** `locationNamesLevel()` in `src/lib/format.ts`; the facility card (`facility-card.tsx`), the lounge card
  (`lounge-card.tsx`) and the outlet page (`outlet-details.tsx`) list the level only when it is published or the
  location does not already name the floor.
- **After:** 0 such cards on `/kul/facilities` and `/kul/lounges`, en and ms.

### P8. `/ms/kul` at 1440 shifted 0.028 when the clock arrived

- **Was:** the airport-time chip grew from "Waktu lapangan terbang UTC+8" (192 px) to "… 09:00 MYT (UTC+8)" (292 px)
  for a visitor outside Malaysia's time zone, and "Semua lapangan terbang" dropped a row (row 38 → 78 px, link
  406 → 449 px): CLS 0.028 at 4x CPU (verification R13-5).
- **Fix** (`src/components/common/local-time.tsx`, `src/components/airport/airport-header.tsx`): `reserve` lays the
  widest clock ("00:00", tabular figures, and the zone) invisibly in the same grid cell as the live clock, so the chip
  keeps its width from the first paint; the reserved chip shows the zone as the offset alone ("09:00 UTC+8", the same
  "UTC+8" the placeholder shows), so the Malay row fits on one line at 1440; from 640 to 1279 px, where the row has no
  room for a zone beside the terminals and "All airports", the zone is left out (`zoneClassName`).
- **After:** chip 241 px (ms) and 168 px (en) before and after the clock, in the UTC and Kuala Lumpur time zones; row
  38 px, link at 406 px throughout. CLS at 1440, 4x CPU: **`/ms/kul` 0.0014 to 0.0020**, `/en/kul` 0.0011 to 0.0018
  (7 loads each); the remaining shifts are the header's airport switcher, the utility bar, the hero's Pause button and
  the flight search's example chips (sub-0.001 each).

### Tests changed deliberately

- `src/lib/concierge/questions.test.ts`: new block "review six" (13 cases: (a) to (f), English and Malay, run through the
  same checks as the 40-question set, and one test that carrying medicine stays a baggage question and charging a power
  bank stays a facility). The 40-question set and the place agreement test are unchanged and pass.
- No e2e spec needed a change.

### Checks (production build `.next-r13p2`)

- `npx tsc --noEmit`, `npx eslint` (ignoring the scratch build folders): clean. `npx vitest run`: **853 passed** (839 + 14).
- E2E, desktop and phone projects, 4 workers: commerce, ask-round13, screens-round13, shell, motion-round11, smoke,
  services-redesign2, trust, map-round11, concierge, ask-round4, map: **369 passed, 1 failed, 26 skipped** on the final
  build (370 passed on build 1, which differed only in the header chip's zone between 640 and 1279 px). The failure was
  `shell.spec.ts:572` (home CLS, phone, Malay, day): 0.0193 at 1.9 s from the home flight search's status line
  ("Searching …" and its "Search … instead" link), a component these fixes do not touch (verification R13-5 also saw
  this test fail intermittently on build 2, 2 of 40); it passed **24 of 24** when run again three times per case.
- axe (`@axe-core/playwright`, WCAG 2.0 to 2.2 A and AA): the KLIA overview, shops and food (plain, near gate P16,
  `?kind=service`), facilities, lounges, an outlet page, the Flights hub, notices, the accessibility statement and the
  concierge with a halal answer; en and ms × 1440 and 390 × light and dark: **88 loads, 0 violations**, all 200, no
  sideways scroll.
- First-load JS (gzip) against `.next`: `/[lang]/[airport]` +505 B, facilities +247 B, shops and food +236 B, the outlet
  page +230 B, other routes +1 to +227 B (dictionary strings and the clock component).
- Files changed: `src/components/commerce/{outlet-directory,lounge-card,outlet-details}.tsx`,
  `src/components/airport/{ops-line,airport-header}.tsx`, `src/components/common/local-time.tsx`,
  `src/components/coming-soon/section-hub.tsx`, `src/components/facilities/facility-card.tsx`, `src/lib/format.ts`,
  `src/lib/providers/demo-operations.ts`, `src/lib/concierge/{understand,engine,questions.test}.ts`,
  `src/lib/i18n/{en,ms}.ts`, `src/lib/i18n/features/concierge.ts`, `src/content/airports/kul.ts`, this section.
  Reproduction scripts (session scratch, `r13-polish/`): `repro.cjs` (P1 to P4, P6 to P8), `cls.cjs`, `axe-sweep.cjs`,
  `api.cjs` (P5 on the production API). No git command was run.

### Open

- `/en/kul` at 1024 (4x CPU): 0.0155 on every load at about 4 s, when the flight search's example chips re-wrap after
  the board loads ("Route KUL-HKG" drops a row, 38 px; the hero's credit and Pause button move with it). Not from these
  files; not fixed.
- `/en/kul` at 390: 2 of 7 throttled loads 0.0204 (0.018 at 0.7 s from the flight search's status line: "Searching
  departures at KLIA" and "Search arrivals instead" swap places); `/ms/kul` at 390: one load of 13 measured 0.026 (build
  1) when the header's terminal chips moved 52 px at 0.6 s (the title re-wrapping as the font arrived). The usual figure is the header's
  0.0023 / 0.0043. Not from these files.
- The Flights hub at 200 % device text still scrolls sideways at 320, 768 and 1024 px (333 to 1,078 px), as before;
  the airport cards are not the cause.
- "Verified" remains in the about page's provenance table ("Grounded in the verified content") and the privacy page's
  concierge note; review six did not raise them.

## Follow-ups after the polish check

Five small defects the independent check of the polish pass left open (verification "Round thirteen, polish", R13P-5
items 1 and 4). Each was reproduced first on the dev server (`POST /api/concierge` with `{"question","lang","airport":
"kul","terminal"?}` and the About and Privacy pages), fixed, and measured again on production build **`.next-r13f2`**
(`8ZoH3LVDs0fcjMA0EknYb`), served on 3640 with `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip` and `METRICS_STORE=memory`,
through the API and through the concierge page at 1440 x 900 and 390 x 844. Clock 09:00 on 7 December, Kuala Lumpur.
`.next` (the check's build) was not touched; a copy of it served the comparison re-runs below and was then deleted.

### F1. Leadership questions about other companies answered with Malaysia Airports' leaders

- **Was:** "Who is the CEO of AirAsia?", "…of Batik Air?", "Who is the managing director of AirAsia?", "Who is the
  chairman of Malaysia Airlines?", "Siapa CEO AirAsia?" and 10 more forms (Firefly, Emirates, Grab, Petronas, Maybank,
  "AirAsia's CEO", "the AirAsia CEO", Malay "pengerusi", "Pengarah Urusan" and "ketua pegawai eksekutif" forms): **15 of 16** named
  Dato' Mohd Izani Ghani or Tan Sri (Dr) Azmil Khalid as their leader; "Who runs AirAsia?" gave Malaysia Airports'
  group line.
- **Fix** (`src/lib/concierge/understand.ts`, `engine.ts`, `types.ts`, `src/lib/i18n/features/concierge.ts`):
  `otherCompanyAsked()` finds the company a leadership question names: after the role ("CEO of AirAsia", "Siapa CEO
  AirAsia", "pengerusi Malaysia Airlines"), before it ("the AirAsia CEO", "AirAsia's CEO"), or an airline we know named
  anywhere ("Who runs AirAsia?"). The roles are a CEO and the titles Malaysia Airports publishes. Malaysia Airports,
  MAHB, its board, committees and airports (KLIA, Penang…) are not another company. Such a question gets
  `leaderOtherCompany`: "I cover Malaysia Airports' own leadership only, so I cannot say who leads AirAsia. Its own
  website or annual report names its leaders." (Malay to match). It names no Malaysia Airports leader and no longer
  adds Malaysia Airports' support line, which cannot answer it either.
- **After** (production API, then the page): the 16 questions all lead with that sentence and the company's name
  (Batik Air reads "Batik Air Malaysia", its name in our airline records), 0 Malaysia Airports names in text,
  statements or cards, no "Talk to a person" block. Unchanged: "Who is the CEO?", "…of Malaysia Airports?", "…of
  MAHB?", "…of KLIA?", "Who runs Malaysia Airports?", "Who leads MAHB?", "Who is the managing director (of Malaysia
  Airports)?", "Who is the chairman of Malaysia Airports Holdings Berhad?", "Siapa CEO / pengerusi / Pengarah Urusan
  Malaysia Airports?" (12 questions) still name the Managing Director or the Chairman; "Who runs the airport taxi
  service at KLIA?" stays transport.

### F2. Charging a power bank "before my flight" got the airline's carrying rule

- **Was:** "flight" counted as a carrying word, so "Where can I charge my power bank before my flight at KLIA?",
  "Where can I plug in my power bank before my flight?" and "Di mana boleh cas power bank sebelum penerbangan di
  klia2?" answered "In your cabin bag, not your checked bag, on Malaysia Airlines." with "Ask your airline".
- **Fix** (`understand.ts`): a power-bank question with a charging word (charge, charging, recharge, charger, plug,
  socket, power point, cas, mengecas, soket, palam) is a charging question unless it is about the aircraft itself
  (plane, on board, during the flight, pesawat, semasa penerbangan…): "Can I charge my power bank on the plane?" stays
  the airline's rule, because the published rule is about using one in flight. Without a charging word, a power-bank
  question is still the airline's (take, bring, pack, checked bag). The charging category also takes "plug in",
  "socket", "power point", "charge my", "recharge", "cas telefon", "soket" and "palam".
- **After:** the three questions, "Is there a socket to charge my power bank before boarding?" and "Where can I plug
  in my laptop?" give the two published charging stations (KLIA Terminal 2), no airline hand-off. Still the airline's
  rule, with Malaysia Airlines' dated rule and no Malaysia Airports contact: "Can I take my power bank on the plane?",
  "Is a power bank allowed on board?", "Can I bring a power bank in my checked luggage?", "Can I charge my power bank
  on the plane?", "Boleh saya bawa power bank dalam pesawat?", "Bolehkah saya cas power bank dalam pesawat?".
  "Boleh bawa ubat dalam beg kabin?" keeps its baggage answer; "Will the car park charge my card twice?" stays parking.

### F3. A place asked for in one terminal, published only in the other

- **Was:** "Where is the pharmacy in KLIA Terminal 1?" and "Di mana kedai ubat di KLIA Terminal 1?" led with "Caring
  Pharmacy is in KLIA Terminal 2: …"; the line "Nothing is published for KLIA Terminal 1; these are in another
  terminal." came only as a detail behind "More" on a phone. The same for "Where can I charge my phone in KLIA Terminal
  1?" and, from the facility records, "Where is the information counter in KLIA Terminal 2?", which read "Published for
  KLIA: Airport information counter." (the terminal unnamed; the note sat under "What we do not know").
- **Fix** (`engine.ts`, `text.ts`, `src/lib/i18n/features/concierge.ts`): the answer now leads with what the asked
  terminal lacks, then names the other terminal: `facilityNoneInTerminal` "No {kind} is published for {terminal}." with
  a noun per category (`facilityKind`, both languages: "pharmacy"/"farmasi", "charging point"/"tempat mengecas
  peranti", "information counter"/"kaunter pertanyaan" …); a named place keeps "Caring Pharmacy is not in KLIA Terminal
  1 in Malaysia Airports' listing." and now leads with it. The sentence is also the first detail, labelled Suggestion.
  The facility-record answer names the terminal its records are in. `facilityOtherTerminal` is no longer used and was
  removed.
- **After:** "No pharmacy is published for KLIA Terminal 1. Caring Pharmacy is in KLIA Terminal 2: Level 3, departure
  level (airside), lot S2-3-A42, after security. 07:00 to 23:00, open now by the published hours." and "Tiada farmasi
  yang diterbitkan untuk KLIA Terminal 1. Caring Pharmacy terletak di KLIA Terminal 2: …" (also with Terminal 1 as the
  page's terminal and no terminal in the question); "No charging point is published for KLIA Terminal 1. Published for
  KLIA Terminal 2: Charging stations …"; "No information counter is published for KLIA Terminal 2. Published for KLIA
  Terminal 1: Airport information counter." (Malay to match). A unit test asks every kind KLIA publishes in one
  terminal only (today the pharmacy and the charging stations in Terminal 2, the information counter in Terminal 1)
  in the other terminal, in both languages.

### F4. About this prototype: the KLIA note still listed nursing rooms and outlet hours

- **Was:** the KLIA note "Checked against this site on 5 December 2026" listed "where toilets, accessible toilets, lifts
  and nursing rooms are" and "prices at shops and restaurants (their names, lots and published opening hours are on the
  terminal floor plans, not yet in the shop and dine directory)", while the facilities page lists 4 baby care rooms and
  Shops and food lists 214 KLIA places (location 213 of 214, opening hours 207 of 214). The automatic check behind the
  page ("it cannot say something is missing while a page shows it") counted only facility and outlet records, not the
  floor plans' places, so it passed.
- **Fix:** `src/content/airports/kul.ts` (`kul-content-gaps`, en and ms): both items leave the list ("prices at shops
  and restaurants"; "where toilets, accessible toilets and lifts are"), and a dated line follows the list: "Updated on
  6 December 2026: two items have left this list. Nursing and baby care rooms are published in 4 places (see the KLIA
  facilities page), and the shops and food directory lists 214 KLIA places, with their lots and opening hours where
  Malaysia Airports publishes them." (Malay "Dikemas kini pada 6 Disember 2026: …"). "Checked 5 Dec 2026" stays: the
  rest of the list was checked then. The note's machine-readable gaps drop `nursing-room` and `outlet-hours`.
  `coverageConflicts()` in `src/content/types.ts` now also counts the floor plans' published places (points not marked
  demo, and listed places), so a note can no longer list an area a plan publishes.
- **Also found by the stronger check:** the Penang note listed "prayer rooms" as not verified while Penang's
  facilities page lists 4 (Malaysia Airports' Penang facilities page). `src/content/airports/pen.ts`: prayer rooms
  leave the list, with "Updated on 6 December 2026: prayer rooms have left this list. Malaysia Airports publishes 4 at
  Penang (see the Penang facilities page)." (Malay to match), and the `prayer-room` gap goes. Nothing else was flagged.
- **After:** `/en` and `/ms/about-this-prototype` show the updated notes; "nursing rooms are", "lif dan bilik
  penjagaan bayi" and "not yet in the shop and dine directory" 0 times in the visible text.

### F5. "Verified content" on the privacy and about pages

- **Was:** the privacy page's concierge note "which answers from the verified content" ("daripada kandungan yang
  disahkan") and the about page's provenance table "Grounded in the verified content" ("Berasaskan kandungan yang
  disahkan").
- **Fix** (`src/lib/i18n/features/corporate.ts`): the polish pass's wording, "our sourced content" / "kandungan
  bersumber kami": "It goes to this prototype's own server, which answers from our sourced content." and "Grounded in
  our sourced content" (Malay "yang menjawab daripada kandungan bersumber kami", "Berasaskan kandungan bersumber kami").
  "Verified, with sources" and "Verified where published" stay: they describe facts checked against a source.
- **After:** "verified content" / "kandungan yang disahkan" 0 times in the HTML of `/privacy` and
  `/about-this-prototype`, en and ms, and in no dictionary string (new i18n test).

### Tests changed deliberately

- `src/lib/concierge/questions.test.ts`: new block "polish check follow-ups" (29 tests): the 14 other-company
  questions (no Malaysia Airports name, no support line), one guard with 14 Malaysia Airports questions plus the taxi
  question, 5 charging questions, one guard for carrying and on-board use (6 questions), baggage medicine and "charge my
  card", 7 other-terminal questions in English and Malay, and the per-kind sweep. The 40-question set, the place
  agreement test and the review-six block are unchanged and pass.
- `src/content/content.test.ts`: "fails when a gaps note names an area that has published records" now adds the
  `outlet-hours` gap to its copy of the KLIA content (the real note no longer lists it); new test that the floor plans'
  places are counted and that the KLIA note carries the dated update in both languages.
- `src/lib/i18n/i18n.test.ts`: no dictionary string says "verified content" or "kandungan yang disahkan".

### Checks

- `npx tsc --noEmit`: 0 errors. `npx eslint --ignore-pattern '.next-*/**'`: 0 problems. `npx vitest run`: **57 files,
  884 passed** (853 + 31).
- Production builds: `.next-r13f` (`TLmW2renA8qGBYe3Y7Gr2`) and, after the support-line change in F1,
  `.next-r13f2` (`8ZoH3LVDs0fcjMA0EknYb`): 928 pages, 0 warnings each.
- First-load JS (gzip, `first-load-js.mjs`, against `.next`): all 50 routes −4 to 0 B; CSS unchanged. The concierge's
  on-demand chunks (engine and dictionary, loaded when a question is answered on the device) grow by about 1.8 KB.
- E2E on `.next-r13f2`, desktop and phone, 4 workers, `--trace off`: the specs that open the concierge, About this
  prototype, privacy or accessibility pages (ask-round13, ask-round4, ask-round6, concierge, handoffs, layout-round4,
  platform, polish-round5, shell, speed-round5, transport, verify-round6, corporate, guides, pages-round11,
  access-round6, screens-round13): **568 tests, 540 passed, 2 failed, 26 skipped** (16.1 min). Both failures are
  on pages these changes do not touch and are intermittent. `speed-round5.spec.ts:128` (the header search button's
  tooltip closes when the pointer moves onto it, desktop): re-run alone, 1 of 3, 1 of 4 and 1 of 10 failed on this
  build, and 0 of 4 then **7 of 10** on a copy of the check's build `TdxSD14naCW8tSMyGndkk` served on 3641 (2
  workers). `polish-round5.spec.ts:156` (transport page CLS when the date is read, phone project, en 0.030 against a
  0.01 budget): re-run alone, 1 of 26 failed on this build (0.0146) and 0 of 20 on the check's build. The transport
  page only links to the gaps list; it does not show it.
- Files changed: `src/lib/concierge/{understand,engine,text,types,questions.test}.ts`,
  `src/lib/i18n/features/{concierge,corporate}.ts`, `src/lib/i18n/i18n.test.ts`, `src/content/types.ts`,
  `src/content/airports/{kul,pen}.ts`, `src/content/content.test.ts`, this section. Scripts (session scratch,
  `r13f/scripts`): `api.cjs`, `api2.cjs` (production API), `ui-ask.cjs` (the concierge page, 1440 and 390).

### Open

- "Who is the CEO of the airline?" names no company, so it keeps Malaysia Airports' leadership answer. An English
  question typed in lower case with the company before the role and not an airline we know ("who is the grab ceo") is
  not recognised either; with "of" ("ceo of grab") or in Malay word order ("siapa ceo grab") it is.
- The KLIA note still lists "most Terminal 2 facilities in the facilities directory". The automatic check cannot test
  that line (it is not one category), and the facilities page's Services list now names Terminal 2 places (prayer and
  baby care rooms, the pharmacy, charging stations): worth a content review before the note is next dated.
- The concierge's on-device chunks are about 1.8 KB (gzip) larger: the company check and 52 short category nouns.

## Follow-up check fixes

Found by the independent check of the follow-ups on production build 1 (`Ih1_iUNjWS8XSTRRnQ44D`, the tree above as
handed over), each compared with the polish check's build (`TdxSD14naCW8tSMyGndkk`, served before it was replaced).
Fixed in `src/lib/concierge/understand.ts` and checked on build 2 (`MZfEH8zJn5Smrqgk4EaYw`). Details in
`docs/qa/verification.md`, "Round thirteen, follow-ups".

1. **An airline's counter, lounge or lost luggage became "I cannot say who leads AirAsia"** (F1, new). Any airline
   named anywhere, plus any "who runs / manages / is in charge" phrase, counted as a leadership question about that
   airline. "Who manages the AirAsia check-in counters?" (was check-in), "Who runs the Malaysia Airlines lounge at
   KLIA?" (was the lounge list) and "Who is in charge of AirAsia lost luggage at klia2?" (was lost property) all
   answered "I cover Malaysia Airports' own leadership only, so I cannot say who leads …". Fix: with no role named,
   an airline counts only as the object of the verb, with nothing after it but a company or time word
   (`asksWhoLeadsAirline`). After: the three keep their topic again; "Who runs AirAsia?", "Who runs AirAsia now?",
   "Who heads Firefly?", "Who is the boss of AirAsia?", "Siapa yang memimpin AirAsia?" and "Siapa ketua Batik Air?"
   still get the other-company answer.
2. **A charger in the bag sent a carrying question to the charging stations** (F2, new). "Can I bring my power
   bank and charger in my checked luggage?" and "Can I pack a power bank charger in my cabin bag?" (the airline's
   rule before) answered "Published for KLIA Terminal 2: Charging stations …", because "charger" is a charging word.
   Fix: taking, packing or a bag word keeps the airline's rule unless the question asks where. After: both, and
   "Boleh bawa power bank dan pengecas dalam bagasi?", give Malaysia Airlines' rule and "Ask your airline".
3. **Charging "before boarding the plane" still got the airline's rule** (F2, not general). "Where can I charge my
   power bank before boarding the plane?" and "Di mana boleh cas power bank sebelum naik pesawat?" matched the
   on-board exception ("plane", "pesawat"). Fix: "before" or "sebelum" up to four words ahead of plane, aircraft,
   pesawat or board(ing) is not on board. After: both give the two charging stations; "Can I charge my power bank on
   the plane (before take-off)?" and "Bolehkah saya cas power bank dalam pesawat?" keep the airline's rule.
4. **"My power bank is flat, where can I charge it before my flight?" went to the support line** (F2, not
   general): "charge it" is not a category phrase, so no topic scored. Fix: a power bank with a charging word is the
   charging category. After: the charging stations, also for "Power bank saya habis bateri, di mana boleh cas?".

Tests: `src/lib/concierge/questions.test.ts`, block "follow-up check" (9 tests). `npx vitest run`: 57 files, 893
passed.

## Next-step card on phones (review, 6 December 2026)

A screen-recording review of the flight page at 390 px found two faults in the "Your next step" card on
`/en/kul/flights/mh2626-20261118-d`:

1. **"counters" ended one line and "1-18" began the next.** `keepRanges` kept the range itself on one line, but not
   the word before it. Fix: `keepRanges(text, { withWord: true })` keeps the word before a range with it ("counters
   1-18", "kaunter 1-18"); the text and what screen readers hear are unchanged. A range with no space before it
   ("S2-3-A42") keeps only the range.
2. **A blank band inside the card.** The sentence had a fixed height of five lines on phones (three from 640 px) so
   nothing below moved when the answer arrived (polish 1b, CLS). An English answer needs four lines, so the card
   showed an empty line or two above "See this step". Fix: the fixed room now belongs to an unseen twin of the card
   (`Reserve`: the same frame, link row and Fast Track row, `aria-hidden` and `inert`) that shares a grid cell with
   the visible card. The cell is as tall as the longest answer from the first paint, and the visible card fits its
   words. The "See this step" and Fast Track rows now arrive with the answer as new boxes; a departed or cancelled
   flight leaves the Fast Track row out instead of hiding it.

After, at 390 px with the clock at 09:40 on 18 November 2026: the English card is 286 px tall (311 before, with the
blank band); the Malay card fills the cell (311 px); the demo status card below starts 12 px higher than before and
does not move when the answer arrives.

Checks: `tsc --noEmit` clean; `eslint` on the three files clean; `npx vitest run` 57 files, 894 passed (one new
test in `keep-ranges.test.ts`). Production build in `.next-n3chk`, then `trust`, `flight-round5`, `screens-round13`,
`access-round6` and `flights` specs on desktop and phone: 198 passed, 9 skipped, 1 failed. The failure is
`access-round6.spec.ts:54` (the home's saved flight after "Try again"), which this change does not touch. Repeated
five times per language on both builds, run alternately: this build 3 and 2 failures in 20, the build of `b51c549`
2 and 3 in 20. The test is flaky under load on both and is left open with the transport-page shift test.

## No page calls Malaysia Airports a client (7 December 2026)

This prototype was built by one person, unasked, to show to Malaysia Airports. Malaysia Airports has not
commissioned it. Three places on the site still said its material was used "at the client's request" or was "client
material", in both languages. That is not true and would mislead the people it is shown to, so each one now says what
is true: whose the material is, that the prototype uses it only to illustrate the idea, and that this is not an
official Malaysia Airports website. No new string claims permission.

### What changed (`src/lib/i18n`)

1. **Credits, "The Malaysia Airports name and logo"** (`creditsPages.sources.brandBody`, `/en/credits`, `/ms/credits`).
   - Before (en): "The Malaysia Airports name and logo are trademarks of Malaysia Airports Holdings Berhad. At the
     client's request they are used in this private concept presentation, which is still not an official Malaysia
     Airports website."
   - After (en): "The Malaysia Airports name and logo are trademarks of Malaysia Airports Holdings Berhad. This concept
     prototype uses them only to illustrate the idea, and is not an official Malaysia Airports website."
   - Before (ms): "Nama dan logo Malaysia Airports ialah tanda dagangan Malaysia Airports Holdings Berhad. Atas permintaan
     pelanggan, ia digunakan dalam persembahan konsep peribadi ini, yang tetap bukan laman web rasmi Malaysia
     Airports."
   - After (ms): "Nama dan logo Malaysia Airports ialah tanda dagangan Malaysia Airports Holdings Berhad. Prototaip konsep
     ini, yang bukan laman web rasmi Malaysia Airports, menggunakannya hanya untuk menggambarkan idea." (Changed in
     the check below.)
2. **Design system, "Brand mark" note** (`designSystem.notes.logo`, first sentence only, `/en/design-system`,
   `/ms/design-system`).
   - Before (en): "The Malaysia Airports logo, used at the client's request in this private concept."
   - After (en): "The Malaysia Airports logo, a trademark of Malaysia Airports Holdings Berhad, used only to illustrate the
     idea."
   - Before (ms): "Logo Malaysia Airports, digunakan atas permintaan pelanggan dalam konsep peribadi ini."
   - After (ms): "Logo Malaysia Airports, tanda dagangan Malaysia Airports Holdings Berhad, digunakan hanya untuk
     menggambarkan idea."
   - The rest of the note (full colour, white plate, clear space) is unchanged. The page already carries the "Concept
     prototype, not an official Malaysia Airports website" marker.
3. **Credits, "Leadership portraits"** (`corporatePages.leadership.creditsBody`, `/en/credits`, `/ms/credits`). The
   source is the one the leadership page names in its source line, the Malaysia Airports corporate website, and every
   portrait in the list below keeps its "Published image" link to the file there.
   - Before (en): "The 28 portraits on the leadership page are Malaysia Airports' own photographs, published on its
     corporate website. They are client material used in this private prototype with this credit, not Creative
     Commons, and are re-encoded at 360 pixels."
   - After (en): "The 28 portraits on the leadership page are Malaysia Airports' own photographs from its corporate
     website, not Creative Commons, re-encoded at 360 pixels. They are shown only to illustrate the idea, and this is
     not an official Malaysia Airports website."
   - Before (ms): "28 potret di halaman kepimpinan ialah gambar Malaysia Airports sendiri, yang diterbitkan di laman web
     korporatnya. Ia bahan pelanggan yang digunakan dalam prototaip peribadi ini dengan kredit ini, bukan Creative
     Commons, dan dikodkan semula pada 360 piksel."
   - After (ms): "28 potret di halaman kepimpinan ialah gambar Malaysia Airports sendiri dari laman web korporatnya,
     bukan Creative Commons, dan dikodkan semula pada 360 piksel. Ia dipaparkan hanya untuk menggambarkan idea, dan
     laman ini bukan laman web rasmi Malaysia Airports." (Changed in the check below.)

The Malay reuses the phrases these files already use ("prototaip konsep", "bukan laman web rasmi Malaysia Airports",
"dari Wikimedia Commons" for a website as a source). Lengths were checked in the browser, not guessed: a first
wording of items 2 and 3 added a line to the Malay portraits paragraph (390 and 1440 px) and to both design-system
notes at 390 px, so it was shortened until every changed paragraph has no more lines than before (table below).

### The sweep

`grep -rn -i -E "client|pelanggan|klien|commission|ditauliahkan|on behalf of|bagi pihak"` over `src/lib/i18n`,
`src/content`, `src/components`, `src/app` and `public`, every hit read, then a second pass for anything implying
approval or a request ("commissioned", "endorse", "approved by", "at the request", "permission", "on behalf",
"atas permintaan", "kebenaran", "persetujuan", "disokong", "made for", "partner", "licensed"). A small test also walked
all 3,509 leaf strings of each dictionary for the same words. Only the six strings above were claims. Left as they
are, and why:

- **Code words and comments**: `'use client'`, Client Components, `clientDictionary`, `clientX`, `TRUSTED_CLIENT_IP_HEADER`,
  the rate limiter's client keys, and comments such as "Round 11 (client request 2)" and the `leadership.ts` header.
  None reaches a page.
- **Passengers' customer service**: "Khidmat pelanggan Malaysia Airports" (`ms.ts`, and the footer's "Khidmat pelanggan
  Malaysia Airports (talian kumpulan)" from `src/content/airports.ts`), "Prototaip ini tiada khidmat
  pelanggan" (terms), "talian pelanggan kumpulan" (BKI, PEN content), the FAQ's "Talian khidmat pelanggan kumpulan",
  and "pengalaman pelanggan" (customer experience) in a published biography.
- **Other true statements**: "Malaysian Aviation Commission (Mavcom)" (a regulator); "Prototaip ini tidak boleh
  menjawab bagi pihak lapangan terbang" (the prototype cannot answer for the airport); "not operated or endorsed by
  Malaysia Airports" and "It is not ... endorsed by Malaysia Airports" (terms and about pages, both denials); scam
  warnings about fake "requests" / "permintaan"; "Demonstration flight alerts use your browser's permission prompt".
- **The footer's trademark line** on every page ("... trademarks of Malaysia Airports Holdings Berhad, used in this
  private concept presentation. The logo is traced from the file on malaysiaairports.com.my."): it makes no client,
  request or permission claim, and the line before it says the site is an independent concept prototype, not an
  official Malaysia Airports website.
- **`public/`** holds only images and video (no manifest, text, JSON or SVG files); the manifest (`src/app/manifest.ts`)
  takes its words from the dictionaries, and the share image's alt text says "Concept prototype".

### The new test

`src/lib/i18n/i18n.test.ts`, block "no page calls Malaysia Airports a client (round 13)", 2 tests:

1. Walks every string of the English and Malay dictionaries, feature dictionaries included (it checks the three
   changed keys are reached), and fails on any of: the old wording (`client's request`, `client material`,
   `permintaan pelanggan`, `bahan pelanggan`); the word "client" in English; "klien" or "pelanggan" in Malay; or
   "commissioned by/for", "at the request of", "on behalf of Malaysia Airports", "with/by (the) permission of",
   "ditauliahkan", "atas permintaan", "bagi pihak Malaysia Airports", "dengan izin/kebenaran (daripada) Malaysia
   Airports". "Client Components", "client-side", "use client" and "khidmat pelanggan" are removed before the check.
2. Fixtures: each of the six replaced sentences and three invented claims must be caught; "Khidmat pelanggan Malaysia
   Airports: {value}.", "Prototaip ini tiada khidmat pelanggan.", a Client Components sentence and the "bagi pihak
   lapangan terbang" sentence must not be.

Proved against the real files as well: with one Malay string put back the first test failed on
`ms corporatePages.leadership.creditsBody`; with all six put back it listed 14 findings across the six keys; with the
new text both pass.

### Checks

- `npx tsc --noEmit`: clean. `npx eslint` (whole tree, after `.next-cw` was deleted): clean. `npx vitest run`: 57
  files, 896 passed (894 before, plus the 2 new tests).
- Production build in `.next-cw` (928 pages), served on port 3647. Each changed paragraph measured at 390 and 1440 px
  with the new text, then with the old text put back in the same element:

  | Page | Paragraph | 390 px lines, before → after | 1440 px lines, before → after |
  |---|---|---|---|
  | `/en/credits` | name and logo | 9 → 8 | 5 → 4 |
  | `/en/credits` | leadership portraits | 6 → 6 | 3 → 3 |
  | `/ms/credits` | name and logo | 10 → 9 | 5 → 4 |
  | `/ms/credits` | leadership portraits | 6 → 6 | 3 → 3 |
  | `/en/design-system` | brand mark note | 7 → 7 | 4 → 4 |
  | `/ms/design-system` | brand mark note | 9 → 9 | 5 → 5 |

  Screenshots of each area at both widths were looked at: the text sits where the old text did, beside the logo
  plate on the credits page and above the logo samples on the design system.
- The served HTML of the four pages (curl): the old wording 0 times each; "client" 0 times each, scripts included;
  "pelanggan" 0 times on the English pages and 2 on each Malay page, both "Khidmat pelanggan Malaysia Airports
  (talian kumpulan)", the support line's label in the site footer (once in the markup, once in its React data).
- Playwright, the specs that open these pages (`logo-round11`, `motion-round11`, `screens-round13`), desktop and phone,
  3 workers: 98 passed, 2 skipped (the phone-menu logo test skips on desktop by design).
- axe (`@axe-core/playwright`, the WCAG 2.2 AA tags of `e2e/support/axe.ts`) on the four pages at 390 and 1440 px: 0
  violations on each.

### Open

- **The terms and "About this prototype" pages still say the site's mark is "an original drawing, not an official
  logo"** (`corporatePages.terms.sections.s5.body`, `corporatePages.prototype.what.markBody`, both languages), and
  the design system's `designSystem.notes.mark` describes the retired mark. Since round ten the header, footer and
  credits show Malaysia Airports' own logo, so these lines are now wrong. Not a client claim, so not changed here.
- **README.md and several documents still say "at the client's request"** (`README.md`, `docs/design/design-system.md`,
  `docs/design/direction.md`, `docs/design/photography.md`, `docs/engineering/architecture.md`,
  `docs/prototype/README.md`, `docs/strategy/roadmap.md`, `docs/qa/fixes/round10-*.md`). Not page text, so outside
  this change, but anyone given the repository would read them.

### Check

A second engineer checked this change independently. The six new strings are true: none claims a client, a request,
permission, approval or endorsement, and both credits keep the trademark credit. The new test exists and works: with
the HEAD text put back in all four files it failed with the same 14 findings, and it passed again once the files were
restored. Two Malay sentences were reworded. In the name-and-logo credit, "..., dan bukan laman web rasmi Malaysia
Airports" could be read as "to illustrate the idea, and not the official website", so the denial is now a relative
clause, as the old text had it ("Prototaip konsep ini, yang bukan laman web rasmi Malaysia Airports, menggunakannya
hanya untuk menggambarkan idea."). In the portraits credit, the list now ends with "dan dikodkan semula" (a Malay list
needs "dan" before its last item, and the old text had it), and the bare "dan ini bukan laman web rasmi" became "dan
laman ini bukan ...", the phrase the file already uses for this site. English and the design-system notes are
unchanged. Built into `.next-cw2` (928 pages) and served on port 3648. Lines measured as before, with the HEAD text, the
engineer's text and the new text put in turn into the same paragraph: the Malay name-and-logo credit is 10, 9 and 9
lines at 390 px, and 5, 4 and 4 at 1440 px; the Malay portraits credit is 6 lines at 390 px and 3 at 1440 px with
each text. Screenshots at 390 px looked at. A second sweep over `src` (also "atas permintaan", "kebenaran",
"persetujuan", "approved by", "endorsed", "partner", "consent", "made for", "on request") and over all 910
prerendered HTML pages of the build found no other claim. The About this prototype pages in both languages say only
that the site is independent, not official and not endorsed. `npx tsc --noEmit` clean, `npx eslint` clean (after
`.next-cw2` was deleted), `npx vitest run` 57 files, 896 passed. Playwright `logo-round11`, `screens-round13`,
`pages-round11` and `corporate`, desktop and phone, against port 3648: 94 passed, 4 skipped. axe (WCAG 2.2 AA tags)
on the four pages at 390 and 1440 px: 0 violations.

### The logo is not "an original drawing"

The check also found that the About this prototype and Terms pages still said the site's mark was "an original
drawing, not the official logo" (`corporatePages.prototype.what.markBody` and `corporatePages.terms.sections.s5.body`,
both languages). Since round 10 the header, footer and Credits page show Malaysia Airports' own logo, so the pages
contradicted what a reader sees. Both now say: "The Malaysia Airports logo is a trademark of Malaysia Airports Holdings
Berhad, used here only to illustrate the idea." (Malay: "Logo Malaysia Airports ialah tanda dagangan Malaysia Airports
Holdings Berhad, digunakan di sini hanya untuk menggambarkan idea."). The unused `designSystem.notes.mark` in both
dictionaries says the same. A third test in the same block fails if any dictionary string calls the logo an original
drawing or mark ("original drawing", "logo-like mark", "lukisan asli", "tanda asli", "tanda seperti logo").
