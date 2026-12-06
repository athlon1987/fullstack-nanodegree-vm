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
