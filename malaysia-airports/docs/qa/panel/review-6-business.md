# Sixth review: business lens (airport digital executive)

Reviewer lens: MAHB's commercial and operational goals and the frequent traveller's tasks (flight status and journey
help, getting to and around the airport, parking, shopping and dining, lounges and services, the corporate site), and
how the product would earn revenue and cut contact-centre load. Independent of the other sixth-review reports and of
the other lenses' fifth-review reports, none of which were read.

Tags: **[measured]** = seen or counted by me on the running build in this session; **[verification]** = taken from
`docs/qa/verification.md` "Round thirteen", not re-measured; **[judgement]** = my opinion.

---

## 1. Verdict

**82.5% on the benchmark rubric, up 5.0 from my fifth-review 77.5%** (ux, info, ai and commerce +0.5 each; nothing
fell). This is the path my fifth review set out (section 6 there: ai and info to 80.0%, commerce to 80.5%, ux to 82.5%),
and I checked each step first-hand rather than taking the fix log's word for it. Still not ready for a closed KLIA
pilot. The reasons are the same team and MAHB items as before: no CI run on a runner, photo-led LCP over 2.5 s, the
flight feed and notices owner. A new phone defect on the shopping path is added (finding 1 below).

- **What round thirteen bought, first-hand.** One place model now sits behind the shops page, the KLIA overview, the
  flight page's near-gate link, search and the concierge. Shops and food lists **214 places** with MAHB's lots and
  hours. "Open now" is real: **206 of 214** open at 09:40 and **114 of 214** at 03:00. From D7 372 the link "Food and
  shops near your gate (estimated)" opens the **9 places in gate P's area**. The concierge answers **19 of my
  fifth review's 20 questions** (it answered 10 then). The KLIA overview has an operational line in the first screen
  at both sizes. The Penang label now reads "Official parking information", and the notices filter puts the 2027 fare
  under "Coming up".
- **What is still wrong or new.** On a phone, the shops page **pans 119 px sideways** whenever a filter is on,
  including on arrival from the flight page's near-gate link (188 px in Malay). On 20 questions I had not asked
  before, the concierge got 10 right, 5 partly right and 5 wrong. One wrong answer is the same kind that cost ai in
  review five: "Is there halal food at klia2?" gets "No food or drink outlets are published for KLIA Terminal 2". Lounges
  still have no price, nothing can be bought, notices still run "up to 7 Oct 2026", and alerts still work only while a
  page is open.
- **Against the benchmarks.** 82.5% puts this lens 3.5 points above Heathrow (79.0) and 0.5 below the composite of
  the best benchmark scores (83.0). This compares a prototype scored as designed, on labelled demonstration data, with
  live sites, and the matrix's uncertainty is about 3 points. The client should present it as "level with or ahead of
  the leaders on design, tasks and navigation; behind on live flight data and commerce", not as "best in the world".

---

## 2. What I ran

- **Session.** 6 December 2026, 14:32 to 14:48 UTC (22:32 to 22:48 Kuala Lumpur time). Build
  `kpW5LjzI8aQaHreJcviyk` as found in `.next` (verification's build 2; not rebuilt), served with
  `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3622` in its own process group (16853), stopped by that
  group at the end. `.data/` is shared and was left in place. No file under `src/`, `e2e/`, `scripts/` or the
  configuration was touched, and no git command was run.
- **Clock.** The brief suggested 09:40 on 22 November. The concierge uses the page clock for opening hours only within
  36 hours of the server clock, and the flight feed's dates run from yesterday to the day after tomorrow. To keep the
  hours checks valid and the results comparable with review five, every load fixed the browser clock to **09:40 on
  6 December, Kuala Lumpur time** (`page.clock.setFixedTime`), the same as review five. One extra board load at 09:40 on
  22 November worked ("KUL · Sunday, 22 November", Demonstration label). The "Open now" filter was also run at 03:00 on
  7 December.
- **Tools.** Playwright Chromium (`chromium.launch()`, no options), service workers blocked, time zone
  Asia/Kuala_Lumpur, a fresh `x-e2e-client-ip` per context, outbound hosts stubbed in the hand-off test. Scripts in the
  session scratchpad (`review-6/business/`).
- **Coverage.** 44 URLs at 1440 x 900 and 390 x 844 (**88 loads**): review five's set plus the Malay statement and the
  near-gate shops URL. Also: the KLIA overview at 1440, 1024 and 390 in both languages (positions, operational line);
  the board at 390 in both languages; D7 372 saved and followed through My journey and the home, with its calendar,
  Share and Follow controls; **40 concierge questions** on a phone (review five's 20 plus 20 new, 2 of the new ones in
  Malay); **16 site searches** (2 in Malay); **5 commercial hand-off clicks** with their beacons; the "Open now" filter
  at two times; and the shops page with filters on a phone in both languages.
- **Screenshots looked at: 11** (KLIA overview at 1440 in English and at 390 in Malay; home at 1440 and at 390 in Malay,
  dark; board at 390 in English and Malay; flight page at 390, dark; shops at 1440 with "Open now" on; near-gate shops
  at 390, three views).
- **Not done.** No Lighthouse or latency runs (other servers shared the machine; speed figures are verification's). No
  WebKit, real device, assistive technology or participants.

**Hygiene on the 88 loads [measured]:** 88 of 88 answered 200; 0 third-party requests; 0 console errors; one `h1` on
every page; 0 "Something went wrong"; 0 "No disruption". **1 sideways scroll** (finding 1).

---

## 3. Findings

### 3.1 What changed in my lens since the fifth review (verified)

| Area | Now [measured] | Effect |
|---|---|---|
| Shops and food (KLIA) | "94 places to eat or drink · 120 shops · 208 from Malaysia Airports' listing, 5 Dec 2026"; 214 places; hours published for 207 of 214; "Open now" gives 206 of 214 at 09:40 and 114 of 214 at 03:00; filters for level, side of security (66 before, 140 after), category and halal; cards show the lot, hours, an Official label and "Show on the floor plan"; "No price bands are published" | info, commerce, ux up |
| Near-gate path | D7 372: "Near gate P16, after security: Ahh Yum, Cafe Espresso, Asia Street Cooking", and "Food and shops near your gate (estimated)" opens `?gate=T2-P16&near=1&t=T2`, "9 of 214 places", Estimated badge | ux, ai, commerce up |
| KLIA overview | "At a glance: 214 shops and restaurants · From Malaysia Airports' listing, 5 Dec 2026"; operational line "Services: no notice in effect in our sources. · … coming up: KLIA Ekspres adult fare: RM65 from 1 January 2027 · From notices published up to 7 Oct 2026; no live feed" at 481 to 545 px at 1440 (basis visible) and 571 to 656 px at 390 | ux, info up |
| Concierge | Review five's 20 questions: **19** answered or fairly clarified (review five: 10). Examples: Caring Pharmacy "S2-3-A42, after security. 07:00 to 23:00, open now"; Burger King T1 "CPD-3-A04 … 06:00 to 00:00"; food near P16 by the plan's areas; "Di mana surau di KLIA?" on the English page answered in Malay; the lift "positions are not published … use the floor plan's step-free route"; the cat goes to the airline; "Dato' Mohd Izani Ghani is the Managing Director … appointed on 1 August 2024". Answers in 573 to 827 ms, on the device | ai up |
| Labels | KLIA and Penang parking links read "Official parking information (airports.malaysiaairports.com.my)"; notices "In effect now 4 · Coming up 1 · Ended 1" with the 2027 fare "Announced"; the queue answer's Demo line reads "This answer includes simulated queue estimates" | ux up |
| Facilities | "Nursing and baby care room · 4 places", with 78 published services in their groups; 2 "Not published yet" left | info up |
| Home | `h1` "Check your flight, plan your journey." (Malay to match); 4 blocks over the picture at 1440 (screen) | ui holds, firmer |
| Phone board | First row at 450 px; 3 whole rows and the top of a 4th above the bar in English and Malay (screens; review five: 2) | mobile, firmer |
| Flight tools | "Add to calendar" downloads `d7372-20261206-d.ics` ("D7 372 Kuala Lumpur to Perth (demonstration)", gate, check-in row, link back); Share sends title, a "not live" line and the URL; Follow says alerts arrive "only while a page of this site is open" | flight holds |
| Statement | "Last reviewed 6 December 2026, against this build after the thirteenth round of fixes" (en and ms) | nav, info |

### 3.2 What is still wrong, or new

| # | Finding | Evidence [measured] | Owner |
|---|---|---|---|
| 1 | **New: the shops page pans sideways on phones whenever a filter is on** | At 390 px, `scrollWidth` is 509 with any filter (`?t=T2`, `?gate=T2-P16&near=1`, `?gate=T1-C1&near=1`), 578 in Malay: the "Clear all" / "Kosongkan semua" button sits at 382 to 509 px beside a full-width "Filters (1)". A sideways swipe moves the visual viewport 119 px (screen). This is the page the flight page's near-gate link opens. Plain `/en/kul/shop-dine` does not overflow | Team (S) |
| 2 | **Concierge on new questions: 10 right, 5 partly right, 5 wrong** | Wrong: "Is there halal food at klia2?" → "No food or drink outlets are published for KLIA Terminal 2 in our sources yet" (the directory lists 100 Terminal 2 places, and the shops page explains halal correctly); "Where can I store my bags at KLIA?" → "No. There is no airside link between the terminals."; "Can I leave my luggage at KLIA?" → the transit hotel; "Where can I buy perfume at klia2?" → "I can't answer that" (search leads with "Perfume & Cosmetics"); "Who is the CEO of Malaysia Airports?" → the support line (search leads with Leadership). Partly right: halal in Terminal 1 names PAUL Le Cafe with "Location: Not published", while "Where is PAUL Le Cafe?" gives SAT-M-A17; "ATM near gate L" lists two Terminal 2 ATMs before security, not ranked by the gate; "gift at gate C" says where gate C is and stops; "chocolates near gate P16" asks which airport; "nasi lemak at klia2" lists five outlets without saying no source names dishes | Team |
| 3 | Concierge turns are long on a phone | 34 turns: 409 to 1,287 px, median 833; 6 of 34 at 600 px or less (review five: 439 to 1,178) | Team |
| 4 | Phone operational line hides its basis | At 390 in Malay the line is cut at "RM65…": the notice link's end and "tiada suapan langsung" are not shown (screen; verification R13-11 item 1 finds the same at 1024, 390 and 360). The line also says "no notice in effect" twice | Team (S) |
| 5 | Commerce still ends at the door | Lounges: "Level, opening hours, who may use it and price", no RM figure; parking: every rate "Estimated" or "Rates are not verified"; nothing can be booked or bought; Business with us: 7 "Dedicated channel: Not published" (review five recorded 6); the concierge answers "How much is the Plaza Premium lounge?" with its location ("CIP 21", before security, 24 hours) and says nothing about price | Team (lounge prices from operators' pages); MAHB and partners (booking, offers) |
| 6 | Small contradictions left | The statement's 21 November paragraph still lists "nursing rooms" as not in our sources, while facilities publish 4; the notices page and KLIA's Explore block say "verified content", while the concierge says "sourced content"; a "Services 0" tab on the shops page (services are on Facilities); the nasi lemak photograph still heads the shops page; Penang's shops page is a coming-soon page | Team (S) |
| 7 | Speed and release engineering [verification] | Lighthouse mobile median: home LCP 3.68 s, KLIA 3.14 s, shops 3.25 s; the home's phone clip grew from 300 to 516 KB; `/ms/kul` CLS 0.028 at 1440; shops HTML +158 KB raw; no CI run on a runner is recorded in Round thirteen | Team; owner decision on hero bytes |

### 3.3 Re-checked and holding

Day-of-travel guidance: D7 372 at 09:40 shows "Your next step: Check in: Row W, counters 1-6 · Check-in closes: 09:50
· Gate: P16 · Boarding: 10:05" with "Optional: Fast Track". Once saved, it reads "Now: Check in and drop your bags" on My
journey and on the home. Demonstration labels are on the board, the flight page, My journey and the queue answer.

Hand-offs: KLIA parking, Penang parking, the lounge operator, KLIA Ekspres tickets and Fast Track each opened with
`utm_source=malaysia-airports-concept&utm_medium=referral&utm_campaign=<name>` and sent a first-party `handoff` event
to `/api/metrics`.

Search: 14 of 16 led with the right entity. "nasi lemak" leads with places to eat (Serai Chicken Rice, Kopi
Kenangan), not car parks. "kuching parking" leads with "Parking at Kuching International Airport: not published". "ceo"
and "managing director" reach Leadership; "farmasi" reaches Caring Pharmacy. "left luggage" finds no service (none is
in the sources) and leads with "Baggage trolleys: not published yet".

Corporate: the board is listed as "The Chairman, the Managing Director and nine directors", retrieved 5 December 2026,
and the home figures carry "Official · As of 20 January 2026".

---

## 4. Scores

Scale 1 to 5 in half points; 3 = a competent major airport, 4 = strong with evidence, 5 = best in class, verified
first-hand. As before, ux, flight, mobile, nav, ai and ui are scored as designed (demonstration data not penalised);
info and commerce on what exists.

| Key | Weight | Review 5 | **Review 6** | Change | Confidence | First-hand evidence and reason |
|---|---|---|---|---|---|---|
| ui | 10% | 4.5 | **4.5** | 0 | Medium | Task-based `h1` and a four-block hero meet two of my four fifth-review items. The nasi lemak photograph over 214 KLIA outlets and the reused photographs remain, so 4.5 holds and does not reach 5 |
| ux | 20% | 4.0 | **4.5** | +0.5 | Medium | Every item I set is met first-hand: the place model behind the shops page and the near-gate link (flight → 9 places by gate area, "Open now" real); an operational line in the first screen at 1440 and 390; the Penang label, the 2027 fare under "Coming up", the queue Demo line. Held below 5 by finding 1 (sideways pan on the near-gate page on phones), finding 4, and parking, lounges and Fast Track that end in hand-offs |
| info | 15% | 3.5 | **4.0** | +0.5 | Medium-high | One source of truth: 214 outlets with MAHB's lots and hours, overview counts from the same model, 78 services, 4 baby care rooms; statement re-dated; status line restated with its basis. Held below 4.5 by notices "up to 7 Oct 2026", 0 verified parking rates, unpriced lounges, 36 of 39 airports thin (review five's count; Penang shops is a coming-soon page), and finding 6 |
| flight | 15% | 4.0 | **4.0** | 0 | Medium | Next step, labelled facts, saved state, gate-aware food, a working .ics and Share. Still no alert that reaches a closed browser ("Nothing reaches you when the browser is closed yet"), which was the core of my lift |
| mobile | 10% | 4.0 | **4.0** | 0 | Medium | Phone board 2 → 3½ rows; Malay and dark clean (screens). Held by finding 1 (new), concierge turns with a median of 833 px (my target was 600 or less), and photo-led LCP 3.14 to 3.68 s with a 516 KB phone clip [verification] |
| nav | 10% | 4.5 | **4.5** | 0 | Medium | 14 of 16 searches led with the right entity; statement re-dated; the header follows `?t=`. Search and concierge share the place index but still disagree on "perfume klia2" and "CEO", so the half-point I tied to one index is not earned |
| ai | 10% | 3.5 | **4.0** | +0.5 | Medium | The fifth review's failure is fixed: 19 of 20 of its questions answered, place answers with lot, side of security, hours read on the page clock and a plan link, replies in the question's language, airline policy routed to the airline. Held at 4.0 by finding 2: 10 of 20 new questions fully right, a false "not published" for food at klia2 asked as a halal question, and a confidently wrong bag-storage answer |
| commerce | 5% | 2.5 | **3.0** | +0.5 | Medium | The directory is now a credible retail tool: 214 outlets, "Open now", near your gate, side of security, plan links, and every hand-off tagged and counted. Honest parking labels. It is at the bottom of 3.0: lounge prices were skipped, the B2B channels remain "Not published", and nothing can be bought or reserved |
| perf | 5% | 3.5 | **3.5** | 0 | Medium | 88 clean loads, 0 third-party requests, 925 of 1,002 tests passed with 1 flaky [verification]. Held by LCP over 2.5 s, heavier home video and shops HTML, `/ms/kul` CLS 0.028, and no CI run |
| **Weighted** | | **77.5%** | **82.5%** | **+5.0** | Medium | (45 + 90 + 60 + 60 + 40 + 45 + 40 + 15 + 17.5) / 5 = 412.5 / 5 |

**Why ux rises despite finding 1.** I defined the ux lift in review five and every part of it is now true on the build.
The sideways pan is a layout bug on one page state with a small fix. It does not block the task (the list is readable
and usable), so I count it against mobile and as the first thing holding ux, not as a reason to withhold the half-point.
If it is still there when the product is shown to MAHB, I would mark ux back to 4.0.

**Why ai is 4.0 and not 4.5.** On review five's questions the concierge is now strong. On fresh questions it is right
half the time. Two of its answers would mislead a Muslim traveller or someone with bags to store, the two most common
needs at a Malaysian airport after flights. The rubric's 4.5 allows almost no material gaps.

### 4.1 Against Heathrow and the composite

Points are weight x score difference; the totals are divided by 5 to give percentage points.

| Dimension | This lens | Heathrow | Points vs Heathrow | Composite (best, MAHB excluded) | Points vs composite |
|---|---|---|---|---|---|
| ui | 4.5 | 3.5 | +10.0 | 4.0 | +5.0 |
| ux | 4.5 | 4.0 | +10.0 | 4.0 | +10.0 |
| info | 4.0 | 4.0 | 0 | 4.5 | −7.5 |
| flight | 4.0 | 4.5 | −7.5 | 4.5 | −7.5 |
| mobile | 4.0 | 4.0 | 0 | 4.0 | 0 |
| nav | 4.5 | 3.5 | +10.0 | 4.0 | +5.0 |
| ai | 4.0 | 4.0 | 0 | 4.0 | 0 |
| commerce | 3.0 | 4.5 | −7.5 | 4.5 | −7.5 |
| perf | 3.5 | 3.0 | +2.5 | 3.5 | 0 |
| **Total** | **82.5%** | **79.0%** | **+3.5 points** | **83.0%** | **−0.5 points** |

Matrix position in this lens: ahead of Heathrow 79.0, Haneda 77.5, Schiphol 77.0, Istanbul and Changi 76.5, and far
ahead of MAHB today, 42.5. The 3.5-point lead over Heathrow is only just larger than the matrix's uncertainty of about
3 points. It comes from design, tasks and navigation; Heathrow still leads where money and live data are (flight −7.5,
commerce −7.5).

---

## 5. Strengths and weaknesses in one view

**Strengths.** One place model for KLIA that the shops page, overview, flight page, search and concierge all read,
with MAHB's lots and hours; "Open now" and "near your gate" that work; day-of-travel guidance an operations team could
sign off; every commercial hand-off tagged and counted first-party with 0 third-party requests; a bilingual concierge
that answers named places in under a second on the device; a corporate site with dated, sourced facts; honest labels.

**Weaknesses, ranked.** (1) No live data and no alert delivery (MAHB). (2) Nothing can be bought or reserved, and
lounges and parking have no verified price (MAHB and partners; team for prices the operators publish). (3) Concierge
category and synonym gaps, including the halal and bag-storage answers. (4) The phone sideways pan on the filtered
shops page. (5) Speed and CI. (6) 36 of 39 airports thin (review five's count, not re-counted). (7) Small contradictions and copy slips (finding 6).

---

## 6. What still holds each score below 5

Each item below is what would raise **my** score on that dimension by the stated amount, if done and checked
first-hand. "Team" items need no MAHB system or live feed and invent no fact. Effort: S up to half a day, M up to two
days, L more.

| Dim. | Now | Team work (inside the prototype) | Effort | Gain | Needs MAHB data or systems |
|---|---|---|---|---|---|
| ux | 4.5 | **Fix the phone overflow on filtered shops pages** (keeps 4.5); let the operational line wrap so its basis shows at every width; Fast Track, lounge and parking flows that carry the traveller's dates and terminal into the hand-off | S + M | +0.5 (with MAHB) | Bookable parking, lounge and Fast Track; a moderated phone study in English and Malay |
| ai | 4.0 | **A category and synonym pass** tested by questions the team did not write: halal answers that explain "certification published for 1 of 214; others may be halal, ask at the outlet" in both terminals; perfume, gifts, chocolates and duty free mapped to the listing's categories; "CEO" to Leadership; left luggage and bag storage answered honestly ("not published") instead of misread; "near gate L" ranked by the gate area; gate P16 implying klia2; the halal card reading the merged PAUL Le Cafe record | M | +0.5 | — |
| info | 4.0 | Content minimum at Penang, Kota Kinabalu, Kuching and Langkawi from MAHB's public Shop, Dine and Services and parking pages; Penang Premium Parking rates from MAHB's own post, marked Official with its date; the statement's 21 November paragraph and the "verified content" lines brought into line with the place model | L | +0.5 | Notices CMS with a duty owner; official parking tariff; operator lounge facts |
| commerce | 3.0 | Lounge prices and access rules from the operators' public pages, dated, with a tagged "Book with the operator" hand-off; the concierge's price questions answered from them or with an explicit "price not published" | M | +0.5 | Parking booking that accepts dates and a referral code; lounge and Fast Track referral agreements; a reserve-and-collect or checkout under a partner (+1.0) |
| flight | 4.0 | Web push for saved flights on the demonstration feed (service worker, VAPID keys, a labelled demo sender for gate and delay changes; installed web app on iOS) | L | +0.5 | Official flight feed behind the provider interface, proven against failure states (+0.5) |
| mobile | 4.0 | Fix finding 1; concierge turns at 600 px or less (one lead line, cards collapsed); photo-led LCP at or under 2.5 s on phones, or the phone clip back near 300 KB | M | +0.5 | Field Core Web Vitals on a mid-range Android over Malaysian networks |
| nav | 4.5 | Search and concierge answering from one intent model as well as one place index, so "perfume klia2" and "CEO" cannot disagree; the airport switcher at 200 ms or less at 4x CPU, measured | M | +0.5 | — |
| ui | 4.5 | A KLIA retail or dining photograph over the shops page; distinct photographs for the lounges page and the smaller airports | M | +0.5 | MAHB-owned photography; approval of the name, wordmark and brand line |
| perf | 3.5 | Photo-led LCP at or under 2.5 s; the map route back under its budget; `/ms/kul` CLS fixed (reserve the airport-time width); the CI workflow run on a runner with WebKit and its budgets recorded | M | +0.5 | Hosting limits; field data (needed for 4.5) |

**Order for the next gain in this lens:** fix finding 1 first (S; it protects the ux half-point), then the ai pass
(ai 4.5: 83.5%), then lounge prices (commerce 3.5: 84.0%), then mobile (mobile 4.5: 85.0%). Past that, the largest
gains need MAHB: the flight feed and alert delivery (flight 4.5 to 5) and transactions (commerce 4.0 and above).
