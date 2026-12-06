# Fifth review: business lens (airport digital executive)

Reviewer lens: MAHB's commercial and operational goals and the frequent traveller's tasks (flight status and journey
help, getting to and around the airport, parking, shopping and dining, lounges and services, the corporate site), and
how the product would earn revenue and cut contact-centre load. Independent of the other fifth-review reports, which
were not read.

Tags: **[measured]** = seen or counted by me on the running build in this session; **[verification]** = taken from
`docs/qa/verification.md` Rounds ten to twelve, not re-measured; **[judgement]** = my opinion.

---

## 1. Verdict

**77.5% on the benchmark rubric, up 0.5 from my fourth-review 77.0%** (info +0.5, ai −0.5; nothing else moved).
Still a strong demonstration product; still not ready for a closed KLIA pilot, for the same team and MAHB reasons as the
fourth review (CI never run on a runner, photo-led LCP over 2.5 s, statement not re-dated, flight feed and notices owner).

- **What rounds ten to twelve bought, first-hand.** A real in-terminal directory: the KLIA floor plans carry
  Malaysia Airports' published places with their lots and hours (Terminal 1 "7 levels · 198 places", Terminal 2
  "5 levels · 135 places"); site search reaches them ("pharmacy klia2" opens Caring Pharmacy's card with "LEVEL 3 -
  DEPARTURE LEVEL (AIRSIDE), S2-3-A42"); MAHB's full-colour logo; a leadership page with 29 published names and
  portraits; 702 airport-section URLs that all answer (coming-soon pages instead of 404s). This is the largest content
  gain in five reviews and it lifts info.
- **What the same rounds did not connect.** The new place data reaches the map and search but **not the shops page, the
  KLIA overview, the flight page's "Browse food and shops" link or the concierge**. The shops page still opens with
  "1 place to eat or drink · 7 shops · 8 places named sources confirm" and "With opening hours 0 of 8"; the concierge
  says "No food or drink outlets are published for KLIA Terminal 2 in our sources yet" while the Terminal 2 plan lists
  them with hours. The product now contradicts itself on the questions that drive retail revenue, which costs ai.
- **What has not moved.** Demonstration flights, notices in code ("From notices published up to 7 Oct 2026" on
  6 December), no verified parking price, nothing to buy, lounges without price, 6 "Dedicated channel: Not published"
  lines on the business page, alerts only while a page is open, the English `h1` slogan, the accessibility statement
  dated 22 November.
- **Path to 80% in this lens, inside the prototype** (section 6): one place model, fed by the plans' published places,
  behind the shops page, the near-gate link and the concierge would lift ai and info by 0.5 each (+2.5 points, to
  80.0%); adding lounge prices from the operators' public pages and honest commercial labels lifts commerce to 3.0
  (80.5%). This is about two days of engineering, and needs no MAHB system.

---

## 2. What I ran

- **Session.** 6 December 2026, 09:15 to 09:28 UTC (17:15 to 17:28 Kuala Lumpur time), build
  `FHgasgMH7VP-BeyuixLIB` as found in `.next` (not rebuilt), served with
  `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3602` in its own process group (1055), stopped by that
  group at the end. `.data/` is shared with the other reviewers and was left in place.
- **Clock.** Every page load fixed the browser clock to **09:40 on 6 December, Kuala Lumpur time**
  (`page.clock.setFixedTime`); the server clock was real.
- **Tools.** Playwright Chromium (`chromium.launch()`, no options), service workers blocked, time zone
  Asia/Kuala_Lumpur, a fresh `x-e2e-client-ip` per context, outbound hosts stubbed in the hand-off test. Scripts in the
  session scratchpad (`review-5/business/`).
- **Coverage.** 43 URLs x 1440 x 900 and 390 x 844 (**86 loads**): home, airport overviews (KLIA, Penang, Kota
  Kinabalu, Kuching, Langkawi, Lawas), board (en, ms), My journey, parking (KLIA, Penang, Kuching, Langkawi), shops and
  food (KLIA en and ms, Penang), lounges, transport, map, facilities, transit, guides, help, concierge, notices, the
  Flights and Parking network pages, nine corporate pages including leadership, and the accessibility statement. Also:
  a flight saved and followed through My journey and the home; **20 concierge questions** on a phone (one on the Malay
  page, one in Malay on the English page); **12 site searches**; 4 commercial hand-off clicks with their beacons; a
  floor-plan deep link in Malay on a phone; dark mode on two phone pages; text dumps of 15 pages.
- **Screenshots looked at: 12** (home en 1440, home ms 390 dark, KLIA 1440, board 1440, plan card 1440, shops 1440,
  flight page 390, leadership 1440, business 1440, Flights network page 1440, Kuching parking coming-soon 390 dark,
  plan in Malay 390).
- **Not done.** No Lighthouse or latency runs (other servers shared the machine; speed is verification's). No WebKit,
  real device, assistive technology or participants.

**Hygiene on the 86 loads [measured]:** 86 of 86 answered 200; 0 sideways scroll; 0 third-party requests; 0 console
errors; one `h1` on every page; 0 "Something went wrong"; 0 "No disruption".

---

## 3. Findings

### 3.1 What changed in my lens since the fourth review

| Area | Now [measured unless marked] | Effect |
|---|---|---|
| In-terminal places | Plans: T1 198 places on 7 levels, T2 135 on 5; Terminal 1 shops and food list shows "Open 24 hours" 14 times and "Daily, hh:mm" 16 times; place card shows MAHB's published location and lot verbatim; Malay deep link on a phone opens Paul Le Cafe's card. [verification: 318 places carry the published string; 10 of 10 spot-checked against MAHB's listing] | info up |
| Search | "starbucks", "burger king", "sim card klia2" (Celcom, Maxis), "pharmacy klia2", "money changer" (Global Exchange, Travelex), "lost and found", "managing director" (Leadership) all lead with the right entity; "advertising" leads with Business with us | nav holds at 4.5, firmer |
| Corporate site | Leadership: 11 directors and 18 managers with source and retrieval date; corporate home figures with "Official · As of 20 January 2026"; scam alert and the Chief Procurement Officer on Business with us | info, ui |
| Brand | MAHB's full-colour logo on a white plate in light and dark (screens) | ui holds at 4.5 |
| Thin airports | 702 of 702 section URLs answer [verification]; Kuching parking is a coming-soon page that says what it will show and where to check today; network pages draw dashed markers for airports without a page | nav, honesty; no new facts |
| Motion | Video or drifting heroes with a Pause button and credit; one clip of at most 640 px on a phone [verification] | ui neutral; perf cost below |

### 3.2 What did not connect (new findings)

| # | Finding | Evidence [measured] | Owner |
|---|---|---|---|
| 1 | **Shops page ignores the plans' published places** | "1 place to eat or drink · 7 shops · 8 places named sources confirm"; "With opening hours 0 of 8"; "We do not offer 'Open now' … because that information is not published"; it links out to "KLIA Terminal 1: 110 shops and restaurants", "Terminal 2: 98" on the plan instead. The KLIA overview still says "Shops and food 8" | Team |
| 2 | **Concierge contradicts the plans** on the commercial questions | "Where can I eat near gate P16 at klia2?" → "No food or drink outlets are published for KLIA Terminal 2"; SIM card at klia2, pharmacy at klia2, "pengurup wang di klia2" → "not published"; "Starbucks after security at KLIA Terminal 1?" → "I can't answer that"; "What time does Burger King in Terminal 1 open?" → a flight-status answer; "Who is the managing director?" → "I can't answer" | Team |
| 3 | **Flight page's near-gate shopping link leads nowhere useful** | D7 372 (gate P16, T2): "Browse food and shops" opens the shops page with 2 places at Terminal 2 (gateway@klia2, before security; Eraman, location not published) | Team |
| 4 | Fourth-review label items unchanged | Penang "Book parking online" opens `airports.malaysiaairports.com.my/en/penang`; notices filter "In effect now 5" with 4 rows in effect and the 2027 fare "Announced"; queue answer "includes simulated flight data" | Team |
| 5 | Operational state still below the desktop fold | KLIA at 1440 x 900: "Find a flight" 481 px, "Services now" 1,043, "Notices for KLIA" 1,484 (identical to the fourth review); on a phone "Services now" at 1,299 | Team |
| 6 | Speed and release engineering not recovered [verification] | Photo-led LCP 3.03 to 3.69 s (home 3.69 s, R12-8); map first-load JS 209.4 KB and TBT 400 ms on a slower host; no CI run on a runner is recorded in Rounds ten to twelve | Team; owner decision on hero bytes |

### 3.3 Re-checked and holding

Day-of-travel guidance: D7 372 at 09:40, "Your next step: Check in: Row W, counters 1-6 · Check-in closes 09:50 · Gate
P16 · Boarding 10:05", "Optional: Fast Track"; saved, it reads "Now: Check in and drop your bags" on My journey and the
home. Board: 6 flight rows and 2 hour headers in the first desktop screen (screenshot) with "Demonstration data · Simulated, not live. Do not use this data to
plan travel." `/api/flights?airport=kul` → `"mode":"demo"`. Hand-offs: parking (KLIA, Penang), lounge operator and rail
each carry `utm_source=malaysia-airports-concept&utm_medium=referral` and a campaign, and each POSTs a first-party
`handoff` event to `/api/metrics`. Concierge, the 12 questions of the kinds I asked in the fourth review: 9 answered
directly or with a fair clarifying question ("There is no live queue data yet…", "Parking is not published for Kuching
yet", T1 to T2, Fast Track, the KLIA Ekspres fare in Malay, RM 96 for 3 days' parking, the advertising channel "not
published", taxi and Plaza Premium asking which airport). The three misses are the fourth review's residuals: "nearest lift to gate C" answered with the Aerotrain;
"Di mana surau di KLIA?" on the English page answered in English; "Can I bring my cat on the plane?" sent to MAHB's
group line.

---

## 4. Scores

Scale 1 to 5 in half points; 3 = competent major airport, 4 = strong with evidence, 5 = best in class verified
first-hand. As before, ux, flight, mobile, nav, ai and ui are scored as designed (demonstration data not penalised);
info and commerce on what exists.

| Key | Weight | Review 4 | **Review 5** | Change | Confidence | First-hand evidence |
|---|---|---|---|---|---|---|
| ui | 10% | 4.5 | **4.5** | 0 | Medium | Real MAHB logo, leadership portraits and motion keep the premium reading on every screen looked at; held by the slogan `h1`, the seven-block home hero, a nasi lemak photograph over "1 place to eat or drink", Commons photography |
| ux | 20% | 4.0 | **4.0** | 0 | Medium | Plan deep links and day-of-travel steps are strong; held by findings 1, 3, 4 and 5: shopping tasks end on an 8-item list, labels slip, no operational slot above the desktop fold, hand-offs only |
| info | 15% | 3.0 | **3.5** | +0.5 | Medium-high | 318 MAHB-published places with lots and, for most, hours; 29 of 29 leaders; dated corporate figures. Held below 4 by surfaces that contradict it (findings 1 and 2), 0 verified parking rates, lounges without price, notices "up to 7 Oct 2026", 36 of 39 airports thin |
| flight | 15% | 4.0 | **4.0** | 0 | Medium | Unchanged and good: next step, gate link to the plan, saved-flight state; held by alerts only while the page is open |
| mobile | 10% | 4.0 | **4.0** | 0 | Medium | Plan usable at 390 in Malay; first screens answer-first; held by photo-led LCP 3.03 to 3.69 s and concierge turns of 439 to 1,178 px |
| nav | 10% | 4.5 | **4.5** | 0 | Medium | 12 of 12 searches led with the right entity or an honest "not published" line; no 404 at any section URL; held by search and concierge disagreeing and the statement's date |
| ai | 10% | 4.0 | **3.5** | −0.5 | Medium | Personalisation holds (saved flight, gate-aware links, needs); the concierge answered 9 of 12 questions of the fourth review's kinds but 1 of 8 place and leadership questions (a paid lounge at klia2), and 4 of the 7 misses state "not published" for places the site's own plan publishes |
| commerce | 5% | 2.5 | **2.5** | 0 | High | Tagged hand-offs and beacons work; nothing can be bought, no price verified, lounges unpriced, the shops page shows 8 outlets, 6 B2B lines "Not published" |
| perf | 5% | 3.5 | **3.5** | 0 | Medium | 86 clean loads, 0 failed tests in Round twelve [verification]; held by photo-led LCP over 2.5 s, the map's weight and no CI run |
| **Weighted** | | **77.0%** | **77.5%** | **+0.5** | Medium | (45 + 80 + 52.5 + 60 + 40 + 45 + 35 + 12.5 + 17.5) / 5 = 387.5 / 5 |

**Why ai fell when nothing in the concierge regressed.** In the fourth review "not published" was true; it is now false
for places the plan publishes, and those are the questions a frequent traveller and MAHB's retail team ask most. A
false "not published" misleads; the rubric's 4 allows few material gaps. Wiring the plan data in restores 4.0
(section 6).

### 4.1 Against Heathrow and the composite

| Dimension | This lens | Heathrow | Points vs Heathrow | Composite (best, MAHB excluded) | Points vs composite |
|---|---|---|---|---|---|
| ui | 4.5 | 3.5 | +10.0 | 4.0 | +5.0 |
| ux | 4.0 | 4.0 | 0 | 4.0 | 0 |
| info | 3.5 | 4.0 | −7.5 | 4.5 | −15.0 |
| flight | 4.0 | 4.5 | −7.5 | 4.5 | −7.5 |
| mobile | 4.0 | 4.0 | 0 | 4.0 | 0 |
| nav | 4.5 | 3.5 | +10.0 | 4.0 | +5.0 |
| ai | 3.5 | 4.0 | −5.0 | 4.0 | −5.0 |
| commerce | 2.5 | 4.5 | −10.0 | 4.5 | −10.0 |
| perf | 3.5 | 3.0 | +2.5 | 3.5 | 0 |
| **Total** | **77.5%** | **79.0%** | **−1.5 points** | **83.0%** | **−5.5 points** |

Matrix position in this lens: behind Heathrow 79.0, level with Haneda 77.5, ahead of Schiphol 77.0, Istanbul and
Changi 76.5, and far ahead of MAHB today, 42.5. Heathrow, Haneda and Schiphol are within the matrix's uncertainty of
about 3 points.

---

## 5. Strengths and weaknesses in one view

**Strengths.** KLIA's in-terminal directory is now MAHB-grade and searchable; day-of-travel guidance an operations team
could sign off; honesty labels everywhere; first-party measurement of every commercial hand-off with 0 third-party
requests; a corporate site with dated, sourced figures and the real leadership; MAHB's own logo.

**Weaknesses, ranked.** (1) The new place data is not behind the shops page, the near-gate link or the concierge;
(2) no live data and no alert delivery (MAHB); (3) nothing can be bought, no verified price (MAHB and partners; team
for prices that operators publish); (4) speed and CI; (5) 36 of 39 airports thin, coming-soon pages in their place;
(6) labels that slip; (7) no operational slot above the desktop fold.

---

## 6. What would lift each score

Each item below is what would raise **my** score on that dimension by the stated amount, if done and checked
first-hand. "Inside the prototype" items need no MAHB system or live feed and invent no fact; MAHB's public website is
used as a source where named. Effort: S up to half a day, M up to two days, L more.

**The single largest lever** is one place model for KLIA, built from the plans' 318 published places (name, category,
terminal, level, airside or landside, lot, published location, hours, halal where published), used by the shops page,
the KLIA overview counts, the flight page's near-gate link, the concierge and search. It carries the first lift on
ai, info and commerce, and part of ux: +3.0 percentage points with the commerce item, taking this lens to 80.5%.

| Dim. | Now | Change inside the prototype | Effort | Gain |
|---|---|---|---|---|
| ai | 3.5 | **Concierge answers place questions from the plan data**: "Starbucks after security in T1", "pharmacy at klia2" with its published hours, "eat near gate P16" ranked by gate area and open now on the page clock, each with a link to the plan card; no surface may say "not published" for a place a plan publishes (add a test that asks every category per terminal) | M | +0.5 |
| ai | 4.0 after the above | Concierge residuals: lift questions answered with the step-free route and "lift positions are not published"; reply in the language of the question; airline-policy questions routed to the airline; "what time does X open" read as a place question; leadership and corporate facts answered from the corporate content; the queue answer's Demo line naming queue estimates; one lead line and at most two cards on a phone | M | +0.5 |
| info | 3.5 | **One source of truth for places**: the shops page, the overview's "Shops and food 8" and "At a glance" read the plan data (208 shops and restaurants), with MAHB's published hours shown (PAUL Le Cafe 24 hours, Kapten Batik 06:00 to 00:00 and the rest), and "Open now" enabled where hours are published; plus the statement re-checked and re-dated and the KLIA status line restated against the newest dated notice | M | +0.5 |
| info | 4.0 after the above | Content minimum at the four other international airports from MAHB's public Shop, Dine and Services and parking pages (Penang, Kota Kinabalu, Kuching, Langkawi; candidates are already registered); Penang Premium Parking rates from Malaysia Airports' own post of 9 October 2025 marked Official with its date; KLIA's tariff marked Official only if MAHB's parking page publishes it | L | +0.5 |
| commerce | 2.5 | **Shops page as a retail directory** over the 208 MAHB-listed outlets (category, terminal, airside or landside, hours with open now, halal where published, near your gate) and the flight page's "Browse food and shops" filtered to the gate's area; lounge prices and access rules from the operators' public pages (for example Plaza Premium's walk-in prices) with a dated source and a tagged "Book with the operator" hand-off; "Official parking information" wherever the target is not a booking page; the six B2B "Dedicated channel" lines filled from MAHB's corporate site where it publishes a channel | M | +0.5 |
| ux | 4.0 | The place model above behind the near-gate link and the shops page; an operational slot in the airport overview's first screen (services status and current notices, both sizes); the fourth review's label items (Penang booking label, notices filter counting the 2027 fare under "Coming up", queue Demo line) | M | +0.5 |
| ui | 4.5 | Task-based English `h1` matching the Malay one (brand owner to agree); home hero cut to four blocks with the notice and services strips below the photograph; a KLIA retail or dining photograph instead of the nasi lemak over the shops page; distinct photographs for the lounges page and for Pangkor, Labuan and Sibu | M | +0.5 |
| flight | 4.0 | Alerts that reach a closed browser on the demonstration feed: web push (service worker, VAPID keys, a labelled demo sender for gate and delay changes on saved flights; installed web app on iOS), plus calendar (.ics) export and a share link for a saved flight | L | +0.5 |
| mobile | 4.0 | Photo-led LCP at or under 2.5 s on phones (text as the largest paint, or posters about 100 KB lighter before the paint); concierge turns at or under about 600 px; a compact phone board header that shows four or more rows | M | +0.5 |
| nav | 4.5 | Search and concierge on one index so they cannot disagree; "kuching parking" leading with the coming-soon page's "Where to check today"; the header airport switcher at or under 200 ms at 4x CPU, measured; the statement re-dated | M | +0.5 |
| perf | 3.5 | Photo-led LCP at or under 2.5 s on all photo-led pages; the map's first-load JS back under its target and its TBT within budget on a host like Round eleven's; the CI workflow run on a runner with WebKit and its budgets recorded | M | +0.5 |

**Order for 80% in this lens:** the ai and info items marked in bold (77.5 → 80.0%), then commerce (80.5%), then ux
(82.5%). The ai item and the info item share most of their code.

### 6.1 What only MAHB data or systems could unlock

| Dim. | Needs MAHB, its partners or its feeds | Gain in this lens |
|---|---|---|
| flight | Official flight feed behind the provider interface, proven against the failure states | +0.5 |
| info | Notices CMS and operations status with a named duty owner; official parking tariff; lounge and Fast Track facts from the operators under agreement; a concessionaire feed with prices and offers | +0.5 |
| commerce | Parking booking that accepts product, dates and a referral code; lounge and Fast Track referral agreements with confirmed conversions; a checkout or reservation under a partner's payment policy | +1.0 |
| ux, mobile | A moderated usability study on phones in English and Malay that MAHB recruits for and signs off | +0.5 (ux) |
| ui | MAHB-owned photography and approval of the name, wordmark and a task-based brand line | supports the ui item above |
| perf | Hosting limits and field Core Web Vitals on a mid-range Android over Malaysian networks | needed for 4.5 |

None of these is needed to reach 80% in this lens.
