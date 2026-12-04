# Fourth review, after the visual redesign: design director

Date: 5 December 2026 (session 01:33 to about 01:55 Kuala Lumpur time; 4 December 17:33 to 17:55 UTC). Reviewer: one of
three independent reviewers. Lens: UX and visual design director, judging against Hamad, Dubai and Changi and against
Apple-level polish: hierarchy, typography, imagery, density, interaction quality, mobile ergonomics, navigation,
search and the AI concierge. I have not read the other fourth-round reviews.

## Verdict

The redesign answers the client's complaint. The product no longer looks "basic": every page now speaks one visual
language (navy, ivory and amber, one card and pill system, credited photography of the place), the page tops line up
(the `h1` starts at x 148 on all 18 desktop pages I measured and at x 16 on all 26 phone loads, 22 pages plus 4 in dark mode), and dark mode holds.
Most of the third review's design defects are fixed on the running build:

- **Hierarchy.** KLIA's flight search is now in the first screen (phone 571 px, was 2,236). The desktop board shows
  5 rows above a 900 px fold (was 1). The map's drawing starts at 418 px on a phone and 423 px on desktop (critique:
  1,173 and 686).
- **Search.** "pharmacy", "charging", "money changer" and "wifi" give "not published yet" lines. "kuching parking"
  leads with "Parking at Kuching International Airport: not published". Lifts are marked "(illustrative position)".
  Focus lands on the chosen place after a palette selection.
- **Concierge.** It says "I can't book a taxi for you. Airport taxis are paid for by coupon at a counter before you
  ride." It declines weather, and says "There is no live queue data yet" for queue questions.
- **Robustness.** No focus stop is hidden by the concierge composer at 1280 x 720, 1440 x 900 or 390 x 844. Blocking
  any of 18 late script chunks on a home with a saved flight never blanks the page.

It is not yet best-in-class, for four reasons:

- **The premium frame exposes thin content.** A large food photograph sits over "1 place to eat or drink · 7 shops",
  and each shop and lounge card carries a paragraph of caveats.
- **The redesign cost speed** [verification, Round nine]. LCP is 2.89 to 3.35 s on the five photo-led pages (third
  review: 1.22 s or less on 10 of 10), and 31 of 45 interaction runs take over 200 ms at 4x CPU.
- **The home hero is busier than Hamad's or Changi's.** It stacks seven blocks over the photograph, under a brand-line
  English `h1`.
- **What depends on MAHB is unchanged.** There is no live data, no alert delivery when the page is closed, a schematic
  map and nothing to buy.

**Rubric total: 81.0%** (judgement, medium confidence), up from my third-review 79.5%. **Readiness**: not ready for
public launch. In my lens it is ready for stakeholder demonstrations and a moderated usability study now. For the
closed KLIA pilot, the design items are small; the speed regression should be fixed or new budgets agreed first, and
the pilot still needs MAHB's flight feed and a notices owner.

## 1. Method

- **Build and server.** The production build in `.next` (build ID `z7n3XEhNmKBMP1J5FiHO5`, Round nine's build 2),
  served by `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3403`, with a fresh client address per
  context. I stopped the server by its process group. Afterwards I deleted `.data/`, which held only test-traffic
  metrics. It was already there when my server started (another reviewer's server on port 3401 was running then), and
  my server also wrote to it; no server was running when I deleted it. No source, test or config file was changed. No
  git, `next build` or `next dev` was run.
- **Tooling.** Playwright Chromium, `chromium.launch()` with no options. Phone: 390 x 844, `isMobile`, touch.
  Desktop: 1440 x 900. Scale 1, time zone Asia/Kuala_Lumpur.
- **Clock.** The session fell in the night window (01:33 MYT), so every page load used
  `page.clock.setFixedTime(2026-12-05T09:40+08:00)`, a Kuala Lumpur morning, to give the demonstration board flights.
- **Measurements.**
  - `h1` position, page height, sideways scroll and distinct font sizes (elements with their own text in `main`,
    SVG labels included).
  - The y positions of the key controls.
  - The height and lead line of each concierge turn.
  - Palette result counts and titles.
  - `document.activeElement` after Tab and after a palette selection.
  - Click-to-dialog time for the header switcher.
  - Blocked-chunk behaviour.
- **Screens.** 15 contact sheets, all looked at, in
  `/tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/review4-design/`
  (01 to 06 and 14 to 15 phone, 07 to 11 desktop, 12 and 13 against `hamad-home-*`, `dubai-home-*-first-view` and
  `changi-home-mobile`).
- **Sources.** Speed, contrast and axe figures are from `docs/qa/verification.md` Round nine. My own timings come from
  a shared machine and are indicative only.
- **Read first.** `review-3.md` (section 7, section 9.1, P1 to P10 in `review-3.json`; it has no `round6_check`),
  `review-3-design.md` and `docs/design/critique-redesign2.md`.

## 2. Pages and views checked (27 page types, 70 views)

**Phone (first, 390 x 844).**

- Overviews: home, home with a saved flight, KLIA overview (top and at 760 px), Penang, Kuching.
- KLIA services: terminal map with a route (top, at 330 and at 700 px), transport, parking, facilities (top and at
  1,500 px), shops and food (top and its list), lounges (top and its list), transit.
- Flights: the board, and the delayed flight page OD 1146 (5 Dec) with Save.
- Content: guides hub, departing guide, help, notices, accessibility, corporate hub, credits, the search page
  (`?q=lounge`).
- Concierge and palette: 10 English concierge questions and 2 Malay ones on `/ms/concierge`; the palette with 11
  queries.
- Malay: home, KLIA, concierge.
- Dark: home, KLIA, transport, board.

**Desktop (1440 x 900).**

- Home and KLIA (each at the top and at 820 px).
- KLIA services: map with a route, transport, parking, shops and food, lounges, facilities, transit.
- Content: guides hub, departing guide, help, notices, corporate hub, accessibility, search page.
- Flights: the board, and the flight page with Save.
- Concierge (10 questions) and palette (11 queries).
- Malay home and My journey.

**Focus sweep.** 45 Tab stops on the concierge at 1280 x 720, 1440 x 900 and 390 x 844.

## 3. Item checks

### 3.1 The third design review's ten weaknesses

| # | Weakness (third review) | Status | First-hand evidence |
|---|---|---|---|
| 1 | No live data or alert delivery (MAHB) | **Unchanged** | `/api/flights?airport=kul` returns `"mode":"demo"`. A Demo bar sits on the board, the flight page and the home card. Follow is unchanged |
| 2 | Concierge misreads intents and runs long | **Improved** | Taxi to KLIA: "I can't book a taxi for you. Airport taxis are paid for by coupon at a counter…". Fast Track leads with the answer. Weather: "I can't give weather forecasts: check a weather service." Gate C12 is placed at KLIA's Satellite Building via the Aerotrain. Turns are 367 to 1,178 px on a phone (third: 500 to 1,163); Fast Track is longest |
| 3 | KLIA overview buries flight search; "In effect now" on a 2027 fare; "Estimated" on a notice | **Fixed** | "Find a flight at KLIA" at 571 px on a phone (field at 697) and 481 px inside the desktop hero. The notice reads "Announced; applies from 1 January 2027". "Estimated" appears on `/en/notices` only in the legend |
| 4 | Search gaps, noise and focus | **Fixed, one residual** | pharmacy, charging, money changer and wifi each give a "not published yet" line. "grab" leads to "E-hailing (Grab and other apps)". "kuching parking" and "langkawi taxi" lead with "not published" lines. "lift" results say "(illustrative position)". After selecting "prayer room", focus is on `article#kul-t1-calm-room`. Residual: "lost and found" also returns "Buses and coaches", with "and" highlighted, and the Baggage guide |
| 5 | Desktop board shows one row above the fold | **Fixed** | 5 full rows above 900 px. One Demo bar per view (1 marker on the phone board) |
| 6 | Page length and density | **Improved** | Phone lengths: facilities 10,034 px (was 15,451), accessibility 10,954 (12,273), transport 8,388 (11,952), home 8,894 (8,726). Type sizes: 6 to 8 on every phone page; 9 on six desktop pages (map, transport, parking, guide, help, transit) |
| 7 | Map ergonomics; chip over a label | **Improved** | Drawing top at 418 px (phone) and 423 px (desktop); no chip over a label in my captures. Still a schematic; the phone drawing is only 284 px tall; the gates leg needs a "To Gates" tap |
| 8 | Hierarchy and copy polish | **Partly fixed** | Fixed: Save now reads "Saved" with "Saved to My journey · Open My journey"; the notice chip is gone. Unchanged: the English `h1` is still "Your journey, beautifully connected." (the Malay one is task-based); the next step is still one dot-joined line ("Delayed: now 10:45 · Check in: Row L, counters 7-12 · Check-in closes 10:00 · Gate A7 · Boarding 10:15") |
| 9 | Robustness and responsiveness | **Mixed** | Lazy failure fixed on the home (0 of 18 blocked late chunks blanked `main` or showed "Something went wrong"). Speed worse [verification]: LCP 2.89 to 3.35 s on 5 pages, TBT 200 ms or less on 2 of 10, 31 of 45 interaction runs over 200 ms. My unthrottled switcher open took 160 to 221 ms |
| 10 | Content thinness behind good design (MAHB) | **Unchanged** | "1 place to eat or drink · 7 shops · 8 places named sources confirm"; "Prayer room (surau) 1 place"; "Toilets: Not published yet"; `/en/kch/parking` and `/en/lgk/transport` still 404 (unlinked); the departure autogate rules are "not published" |

### 3.2 Third-review panel items in my lens (section 7, items 6, 8, 9 and 10)

- **Search and concierge (item 6).** Improved, as rows 2 and 4 above.
- **Focus (item 8).**
  - The concierge composer hides 0 of 45 focus stops at 1280 x 720, 1440 x 900 and 390 x 844.
  - Focus moves to the destination after a palette selection.
  - Not checked: "My needs" and the hub's contents links.
- **Hierarchy and density (item 9).** Fixed:
  - The overview phone screen now opens with the hero and flight search, not the 100-word notice.
  - The desktop board shows 5 rows.
  - There is one Demo marker per board view.
  - Phone pages use at most 8 type sizes.
  - The map drawing is in view.

  Unchanged: the English `h1`.
- **Malay (item 10).** I saw no mid-word breaks on the Malay home, KLIA overview or concierge at 390 px, a small
  sample. Malay questions on `/ms/concierge` are answered in Malay. A Malay question asked on the English concierge is
  answered in English.

### 3.3 Pilot conditions P1 to P10 (my lens first-hand; others noted)

| Condition | Status | Evidence |
|---|---|---|
| P1 CI and TBT budgets (team) | **Not met** [verification] | TBT 200 ms or less on 2 of 10 pages; flight page 466 to 500 ms; Round nine records no CI runner run |
| P2 Commercial measurement (team) | Not checked | Business lens |
| P3 Status-line semantics | **Met, holds** | "Status not available · demo estimates below"; "From notices published up to 7 Oct 2026. No live operations feed is connected yet." |
| P4 Day-of-travel residuals | **Met, holds** | Delayed OD 1146 at 09:40: "Check-in closes 10:00 · Gate A7 · Boarding 10:15"; the home card reads "Now: Check in and drop your bags" |
| P5 One fact, one answer | **Met; residual closed** | Concierge: "No parking rates at KLIA are verified. The lowest daily maximum in our sources is RM 32, at Long Term Car Park (LTCP)." Parking: "Estimate: at most, not verified" |
| P6 Official flight feed (MAHB) | **Not met** | `mode: demo`, "Synthetic schedule generated by this prototype" |
| P7 Notices owner (MAHB) | **Not met** | Notices are still `src/content/notices.ts`; no owner is named |
| P8 No lazy part replaces a page | **Met on the home** | 0 of 18 late chunks blocked one at a time, with a saved flight. My journey not checked |
| P9 Concierge focus not hidden | **Met** | 0 of 45 Tab stops covered at each of three sizes |
| P10 Statement true and dated | **Improved, not complete** | "Last reviewed 22 November 2026, after the sixth round of fixes". That predates the redesign and the closing fix. Its sticky-content claim held in my P9 check |

### 3.4 The redesign's claims in my lens (critique-redesign2 must-fix list and direction)

| Claim | Status | Evidence |
|---|---|---|
| A sense of place on the service pages | **Fixed** | Each of the seven service pages has a credited photo band: the KLIA Ekspres train, the KLIA aerial, the roof, a nasi lemak plate, a Batik aircraft. Residuals: lounges reuse the guides hub's timber-roof photograph; phone bands are about 140 px strips; the desktop transport crop is mostly the train's windscreen |
| One page top, no emblem filler | **Fixed** | `h1` x 148 on 18 of 18 desktop pages and x 16 on 26 of 26 phone loads (22 pages, 4 of them also in dark). The ringed emblems are gone from help, notices and search; the concierge keeps a small sparkle medallion |
| Map route in the first view | **Fixed** | 418 px (phone), 423 px (desktop) |
| No monogram tiles on shops and lounges | **Fixed** | Icon medallions on every card |
| Parking's empty intro and cramped phone table | **Fixed** | The desktop key-answer card reads "≤ RM 32 a day … Book parking online ↗". The phone table rows read cleanly |
| No magenta ring on first load | **Fixed** | `/en/search?q=lounge` loads with focus on `body`. The plum ring is now only the focus indicator in the palette, which is correct |
| Truthful, credited photography; text over photos readable | **Confirmed** | Credit pills on every photo seen. Lowest contrast 4.85:1 in 4,480 runs [verification] |
| Dark mode | **Holds** | Home, KLIA, transport and board read well; cards lift off true navy |
| Premium, modern travel-app feel | **Largely met** | The board and flight page read like a boarding pass. The palette and bottom bar feel like an app. The home hero is busier than the references (section 6, item 4) |

## 4. Scores

Scale 1 to 5 in half points (3 competent major airport, 4 strong with evidence, 5 best-in-class reference with
first-hand evidence). As before:

- **info** and **commerce** are scored on what exists;
- **ux**, **flight**, **mobile**, **nav**, **ai** and **ui** are scored as designed, assuming production data;
- **perf** rests on [verification] Round nine.

No dimension gets 5.

| Key | Weight | Third review (design) | **Now** | Change | Confidence | Reason |
|---|---|---|---|---|---|---|
| ui | 10% | 4.0 | **4.5** | +0.5 | Medium | One consistent, photo-led system on every page, aligned page tops, a strong dark mode and a boarding-pass flight card; it now matches or exceeds the references' visual quality. Not 5: an overloaded home hero, the English brand-line `h1`, a reused photograph, the map's wireframe look and caveat-heavy cards |
| ux | 20% | 4.5 | **4.5** | 0 | Medium | Overview search, board fold, map view, "Saved" and palette focus are all fixed first-hand. Not 5: phone pages of 10,000 to 11,300 px, the run-on next step, and no usability study |
| info | 15% | 3.0 | **3.0** | 0 | High | Sourcing and dating stay exemplary. Completeness is unchanged: 8 KLIA outlets, 1 prayer room, toilets and autogate rules not published, unverified parking rates, and two airport sections still 404 |
| flight | 15% | 4.0 | **4.0** | 0 | Medium | The board's first desktop screen is fixed (5 rows, one Demo bar) and the delayed flight reads clearly. Still capped: demonstration data and no alerts once the page is closed |
| mobile | 10% | 4.5 | **4.5** | 0 | Medium | Better ergonomics: flight search at 571 px on the overview, the map drawing at 418 px, 0 hidden focus stops, Malay and dark both clean. The speed regression on photo pages and interactions [verification] cancels any rise; concierge turns are up to 1,178 px |
| nav | 10% | 4.5 | **4.5** | 0 | Medium | The palette, bottom bar and Menu remain the best in the set, and every search gap I named before is closed. Not 5: stop-word noise ("lost and found" returns "Buses and coaches"), the intermittent map target-size result, and no assistive-technology study |
| ai | 10% | 4.0 | **4.5** | +0.5 | Medium | Each failure the third review named is fixed first-hand (taxi, Fast Track lead, weather, gate C, queue "now"), and answers come back in about 150 to 230 ms on the device. Not 5: turns up to 1,178 px, a pet question sent to MAHB's line, and taxi without an airport asks for one instead of stating the coupon rule |
| commerce | 5% | 2.5 | **2.5** | 0 | High | "Book parking online ↗" is a marked hand-off; nothing can be bought, and prices are unverified |
| perf | 5% | 4.0 | **3.5** | −0.5 | Low | [verification] LCP 2.5 s or less on 5 of 10 pages (third review: 10 of 10); performance 95 or more on 4 of 10; TBT 200 ms or less on 2 of 10; lab interaction latency over 200 ms in 31 of 45 runs (round five: 2 of 30). CLS and accessibility 100 are fine |
| **Weighted** | | **79.5%** | **81.0%** | **+1.5** | Medium | |

Arithmetic: (4.5×10 + 4.5×20 + 3.0×15 + 4.0×15 + 4.5×10 + 4.5×10 + 4.5×10 + 2.5×5 + 3.5×5) / 5 = 405 / 5 =
**81.0%**.

**What moved** (first-hand unless marked):

- **ui +0.5.** The third review held ui at 4.0 for the brand-line `h1`, the run-on next step, heavy mono runs, a map
  chip over a label, an "Estimated" chip and repeated Demo chips. Four of those six are gone, and the whole site now
  has a premium, credited, consistent visual system (sections 3.1 and 3.4). The `h1` and the run-on line remain, so
  not 5.
- **ai +0.5.** All five named misreads are fixed in English, and the Malay concierge answers in Malay.
- **perf −0.5** [verification]. The photography and redesign moved LCP and interaction latency the wrong way.
- **mobile held.** The ergonomic fixes would justify a rise, but the speed regression falls hardest on phones.

Against the matrix this sits above Heathrow (79.0%) and below the composite (83.0%). The lead is within the matrix's
stated uncertainty of about 3 points, and six dimensions are scored as designed. It is judgement, not measurement.

## 5. Strengths (first-hand)

- **One product, page to page.** The same page top, card, pill, chip and medallion language appears on all 27 page
  types, in light and dark and in English and Malay. Each service page opens on a credited photograph of its subject.
- **A flight experience that feels like an app.**
  - The navy board has amber mono times, a struck-through old time beside the new, a status chip with an icon, and
    counts on the filters (Scheduled 31, Check-in 14, Delayed 3).
  - The flight page is a boarding pass: "10:45, Scheduled 09:45 · 60 minutes later", Terminal, Gate A7, Boarding
    10:15, Gate closes 10:35.
- **Answer-first service pages.**
  - Transport: "RM 55 per person · Journey 28 min · RM 65 from 1 Jan 2027".
  - Parking: "≤ RM 32 a day … Book parking online".
  - Transit: "Looks workable · Our estimate 55 min to 1 h 50 min; your time 2 h".
  - Facilities: "Most looked for".
- **Search that knows its gaps.** It shows "not published" lines for absent facilities and other airports, scopes
  results to "KLIA / All airports", groups them by type, and moves focus to the destination.
- **An honest, fast concierge.** On-device answers in about 150 to 230 ms. It says what it cannot do ("I can't book a
  taxi…", "I can't give weather forecasts…", "There is no live queue data yet"), names AirAsia's unpublished
  assistance rules, and answers Malay in Malay.
- **Mobile shell.**
  - A five-item bottom bar with Search at its centre and a Journey badge.
  - Sections in a sheet.
  - A sticky composer that hides nothing.
  - Flight search in the first screen of the home, the overview and the Kuching overview.
- **Hygiene** [verification]. axe 0 on 312 loads, 4,480 photo-contrast runs at 4.85:1 or more, 0 broken links, CLS at
  most 0.005 in Lighthouse.

## 6. Ten most significant remaining weaknesses (my lens)

Ranked by how badly each fails a top task or the premium brief. "Team" = delivery team; "MAHB" = MAHB data, systems
or partners.

1. **No live operational data or alert delivery.**
   - Every flight, gate and queue value is demonstration data.
   - Follow reaches no one once the page is closed.

   (MAHB: OOS-01, OOS-02, OOS-10)
2. **The premium frame exposes thin, caveat-heavy content.**
   - Shops and food puts a large food photograph over "1 place to eat or drink · 7 shops".
   - KLIA lists one prayer room. Toilets are "not published".
   - Each shop or lounge card spends 3 to 5 lines on provenance ("Exact location not confirmed: one source places it
     in the Satellite Building, another…"), so the page reads as research notes, not a Hamad-style directory.

   (MAHB for the directory, OOS-05 and OOS-13; team for the caveat presentation)
3. **The redesign cost speed** [verification].
   - The five photo-led pages paint at 2.89 to 3.35 s.
   - The header's airport switcher opens in 288 to 480 ms and the journey-mode switch in 224 to 368 ms at 4x CPU.
   - The flight page's TBT is 466 to 500 ms.
   - On congested airport Wi-Fi this is the first impression.

   (Team, after an owner decision on budgets)
4. **The home hero is overloaded and still brand-led.**
   - At 1440 px there are seven blocks over the photograph: the headline, the search card, "Departing now", the mode
     pills, six task tiles, the notice strip and the services strip.
   - Hamad has one field and one row of tiles; Changi has one line and one field.
   - The photograph is Mount Kinabalu, not an airport.
   - The English `h1` is "Your journey, beautifully connected." (Malay: "Semak penerbangan, rancang perjalanan anda.").

   (Team; brand owner for the `h1`)
5. **Concierge residuals.**
   - Turns of 367 to 1,178 px on a phone (Fast Track 1,178, parking 877).
   - "Can you book me a taxi?" with no airport asks you to pick from seven airports rather than stating the coupon rule.
   - "Can I bring my cat on the plane?" is sent to MAHB's support line, not the airline.
   - The gate C12 answer opens with a description of the Aerotrain, not "Gate C12 is in the Satellite Building".
   - A Malay question on the English page gets an English answer.

   (Team)
6. **Phone page length.**
   - Map 11,290 px, accessibility 10,954, transit 10,642, parking 10,118, facilities 10,034, guide 9,085 and home
     8,894. Changi and Hamad keep these to a few screens with progressive disclosure.

   (Team)
7. **The map looks like a diagram.**
   - Dashed-circle icons and a navy line.
   - The phone drawing is 284 px tall.
   - The route to the gates needs a "To Gates" tap.
   - The desktop map test is intermittently red on target-size [verification].

   (Team for the layout; MAHB for a surveyed map, OOS-07)
8. **Flight-page and phone-board hierarchy.**
   - "Your next step" is still one dot-joined line of five facts.
   - On a phone the board's Demo bar, time window, "Show earlier flights" and group header push the first row to about
     650 px, so only two rows show above the bottom bar.

   (Team)
9. **Search ranking noise.** Stop words count: "lost and found" also returns "Buses and coaches" and the Baggage guide.
   (Team)
10. **Small visual inconsistencies a client will notice.**
    - The lounges page reuses the guides hub's photograph.
    - Nine type sizes on six desktop pages.
    - KLIA's overview shifts after hydration at 1024 to 1440 px (CLS up to 0.097 at 1024 outside Malaysia's time zone)
      [verification].
    - The skip links lose their padding when shown [verification].

    (Team)

## 7. Launch blockers

### Fixable by the delivery team

1. **Speed back within budget, or new budgets agreed and recorded** (pilot, P1).
   - LCP 2.5 s or less on the photo-led first screens (fewer bytes before the paint, or text as the largest paint).
   - The header switcher and the journey-mode switch under 200 ms at 4x CPU.
   - The flight page's long task.
   - CI on a runner.
2. **The home hero.**
   - At most four blocks over the photograph: headline, search, "Departing now" and one row of tasks.
   - The notice and services strips below the hero.
   - A task-based English `h1`, once the brand owner agrees (OOS-08).
3. **Caveat presentation.** One provenance line per section and a chip per card, with the detail behind "Sources",
   instead of paragraphs on every shop and lounge card.
4. **Concierge.**
   - A lead line and at most two cards on a phone (about 600 px).
   - The coupon rule when no airport is chosen.
   - Airline-policy questions routed to the airline.
   - Answer-first gate lines.
   - Replies in the language of the question.
5. **Phone length.** Collapsed groups or section summaries on the map, accessibility, transit, parking and facilities
   pages.
6. **The flight next step as labelled facts**, and a compact phone board header that shows at least four rows.
7. **The map.**
   - A deterministic scroll after "Route here", so the suite is reliably green.
   - A taller phone drawing.
   - The full multi-level route without an extra tap.
8. **Search.** Ignore stop words in ranking.
9. **Polish.**
   - KLIA's hydration shift.
   - Skip-link padding.
   - A distinct lounges photograph.
   - At most 8 type sizes on the six desktop pages.
   - Re-date the accessibility statement after the redesign (P10).
10. **A moderated usability study** on phones in English and Malay, with assistive-technology users. The team runs it;
    MAHB recruits and signs it off (OOS-15).

### Dependent on MAHB data, systems or partners

1. **Feeds.** The official flight feed, the operations status and queue feeds, and a named notices owner with a CMS
   (OOS-01, OOS-02; pilot P6 and P7).
2. **Alert delivery** by web push, including iOS, and by e-mail (OOS-10).
3. **A surveyed terminal map** with located facilities, including accessible toilets and every prayer room (OOS-07).
4. **A complete outlet and facility directory** for KLIA and the other international airports, with Kuching parking and
   Langkawi transport (OOS-05, OOS-06, OOS-13).
5. **Commercial facts and booking.** A verified parking tariff with dated booking, Fast Track terms, and lounge access
   and prices (OOS-03, OOS-04).
6. **Rules from Immigration and the airlines.** Departure autogate eligibility and carriers' assistance rules (D-04).
7. **Brand, legal and native Malay review**, and MAHB's own photography if it is to replace the licensed Commons set
   (OOS-08, OOS-14).

**Prototype-only, not counted as defects:**

- demonstration flights, gates, queues and alerts;
- illustrative map positions;
- unverified car-park figures;
- "not published" facts;
- the on-device concierge's fixed knowledge file;
- the "Concept prototype, not official" banner;
- the browser clock fixed to 09:40 MYT for this review.
