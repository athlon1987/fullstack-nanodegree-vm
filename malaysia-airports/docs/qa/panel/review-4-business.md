# Fourth review: business lens (airport digital executive)

Reviewer lens: an airport digital executive who has run passenger digital at a major hub. Judged: operational
usefulness, flight information, commercial value, multi-airport coverage, brand and launch risk. Independent of the
other two fourth-review reports, which were not read.

Tags: **[measured]** = seen or counted by me on the running build in this session; **[verification]** = taken from
`docs/qa/verification.md` Round nine, not re-measured; **[judgement]** = my opinion.

---

## 1. Verdict

**Not ready for public launch. Still not ready for a closed KLIA pilot**, though the team's share of the pilot
conditions is now smaller. Ready for stakeholder demonstrations, as a labelled concept on demonstration data, and for
a moderated usability study on phones.

- **What changed since the third review, first-hand.** The two team pilot conditions I and the chair found are fixed:
  with a saved flight, a failed script fetch now costs one card, not the page, and "Try again" recovers (P8); the
  concierge's question box no longer hides the focused control (P9). Search and the concierge now answer the
  cross-airport and "right now" questions that failed in the third review. The future fare is "Announced; applies
  from 1 January 2027". The redesign gives the product a premium, credible look on the pages a passenger meets first.
- **What has not moved.** Everything that depends on MAHB: demonstration flights, notices in code, no verified parking
  price, nothing to buy, 8 outlets at KLIA, 3 of 39 airports with service sections, alerts only while a page is open.
- **What got worse.** Speed, measured in the lab by verification: the five photo-led first screens paint at 2.89 to
  3.35 s (round five: every page at or under 1.22 s), TBT is at or under 200 ms on 2 of 10 pages, and 31 of 45
  interaction runs exceed 200 ms (round five: 2 of 30). CI has still never run on a runner.
- **Score.** 77.0% on the benchmark rubric, up 3.0 points from my third-review 74.0%: ui +0.5, nav +0.5, ai +0.5. No
  other dimension moved. This is expert judgement on a prototype with demonstration data, not a user study.

---

## 2. Method

- **Session.** 5 December 2026, 01:17 to about 01:30 Kuala Lumpur time (4 December 17:17 to 17:30 UTC), with the
  report written afterwards. Build `z7n3XEhNmKBMP1J5FiHO5` (Round nine's build 2, as found in `.next`), served with
  `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3402`; stopped by its process group (32732) at the end,
  and the `.data/` folder it wrote deleted.
- **Clock.** The session fell in the late-night window, so **every check except one ran with the browser clock fixed
  to 09:40 on 5 December, Kuala Lumpur time** (`page.clock.setFixedTime`). The one exception is the board at the real
  time (01:28): it showed 7 departures between 01:18 and 07:28, with the Demo label, so it was not empty.
- **Tools.** Playwright Chromium (`chromium.launch()` with no options), service workers blocked, a fresh client
  address per context, outbound hosts stubbed in the hand-off test. Scripts in the session scratch folder only.
- **Not done.** No Lighthouse or latency runs of my own: other servers shared the machine, so speed figures are
  Round nine's. No WebKit, iPhone Safari or real device. No assistive technology. No study participants.
- **Disclosure.** While checking for leftover files I ran one read-only `git status --porcelain` (output discarded).
  It changed nothing, but the brief said not to run git.
- **Screenshots looked at** (16, in the session scratch folder `review4-business/`): home desktop and phone, KLIA
  overview desktop and phone, board desktop, flight page phone, My journey phone with a saved flight, parking
  desktop, shops and food desktop, lounges phone, 39-airport directory desktop, Penang phone, corporate hub desktop,
  Lawas phone, concierge answer phone, home with every lazy script failing.

### Pages checked (35 URLs x 2 viewports = 70 loads, plus interactions)

1440 x 900 and 390 x 844: `/en`, `/ms`, `/en/airports`, `/en/kul`, `/ms/kul`, `/en/pen`, `/en/bki`, `/en/kch`, `/en/lgk`,
`/en/lwy` (directory only), `/en/kul/flights`, `/ms/kul/flights`, two flight pages (AK 6336, MH 2626), `/en/journey`,
`/en/kul/parking`, `/en/pen/parking`, `/en/kul/shop-dine`, `/en/kul/lounges`, `/en/kul/transport`, `/en/kul/map`,
`/en/kul/facilities`, `/en/kul/transit`, `/en/kch/parking`, `/en/lgk/transport`, `/en/guides`, `/en/help`,
`/en/concierge`, `/en/notices`, `/en/corporate`, `/en/corporate/business`, `/en/corporate/contact`,
`/en/corporate/network`, `/en/accessibility`, `/en/credits`.

Also: home and My journey with MH 2626 saved (both sizes); the failed-script test on `/en` and `/en/journey`; Tab
through the concierge at 1280 x 720, 1440 x 900 and 390 x 844; 10 concierge questions on a phone (one in Malay); 10
site searches; 7 commercial hand-off clicks; the MH 2070 (London) flight page; `/ms/kul/flights/ak6336-20261205-d`.

**Hygiene on the 70 loads [measured]:** 0 sideways scroll; 0 third-party requests; console errors only on the two
expected 404s; an `h1` on every page; 0 "No disruption"; 0 "Something went wrong".

---

## 3. Item checks on the running build

### 3.1 Pilot conditions P1 to P10 (third review)

| ID | Condition | Status now | Evidence |
|---|---|---|---|
| P1 | CI with TBT budgets met or agreed (team) | **Not met; worse on speed** | [verification] No CI run on a runner is recorded after round seven (G8 carried over); TBT at or under 200 ms on 2 of 10 pages (flight page 466 to 500 ms); no revised budget recorded |
| P2 | Commercial measurement durable (team) | **Met** (re-confirmed) | [measured] 7 clicks on 4 hand-off kinds (parking booking at KLIA and Penang, lounge operator, rail tickets, Fast Track on the overview, the flight page and facilities): each opened with `utm_source=malaysia-airports-concept`, `utm_medium=referral` and a campaign, and each sent a first-party `handoff` beacon |
| P3 | Status-line semantics (team) | **Met** | [measured] 0 "No disruption" in 70 loads; KLIA "Services now": "From notices published up to 7 Oct 2026. No live operations feed is connected yet." and "Status not available" per service |
| P4 | Day-of-travel residuals (team) | **Met** (spot-checked) | [measured] MH 2626 saved, 09:40: "Check-in closes 09:50 · Now: Check in and drop your bags" on the home and My journey; MH 2070: "Check in: Economy: Row H, counters 1-18 · Check-in closes 10:15 · Boarding 10:30", gate "not yet assigned"; AK 6336 departed 55 min late, one time basis |
| P5 | One fact, one answer (team) | **Met** | [measured] Parking page "≤ RM 32 a day … Estimate: at most, not verified"; concierge "For 3 days, at most RM 96 at Long Term Car Park (LTCP), from the daily maximum in our sources. Rates not verified." |
| P6 | Official flight feed (MAHB) | **Not met** | [measured] `/api/flights?airport=kul` returns `"mode":"demo"`, source "Synthetic schedule generated by this prototype" |
| P7 | Named notices owner, feed or CMS (MAHB) | **Not met** | Notices are still `src/content/notices.ts`; the newest operational notice behind KLIA's status is dated 7 Oct 2026 |
| P8 | No lazy part replaces a page; "Try again" recovers (team) | **Fixed** | [measured] With MH 2626 saved and **every** lazy script failing at once (22 on `/en`, 12 on `/en/journey`): `<main>` kept 4,856 and 5,646 characters, 0 "Something went wrong"; the card said "This part has not loaded yet because the connection dropped…"; after unblocking, "Try again" brought the saved flight back on both pages. Screenshot viewed |
| P9 | Concierge focus not hidden (team) | **Fixed** | [measured] 45 Tab stops each at 1280 x 720, 1440 x 900 and 390 x 844: 0 focused controls covered (centre-point hit test) |
| P10 | Accessibility statement true and dated after the fixes (team) | **Partly met** | [measured] "Last reviewed 22 November 2026, after the sixth round of fixes"; that predates the whole visual redesign (rounds seven to nine), so it has not been re-reviewed against the pages now served. [verification] axe 0 on 312 loads; open: skip links lose padding, the phone bar crosses a map button at 412 x 915 |

### 3.2 My third-review weaknesses (review-3-business.md, section 6)

| # | Weakness | Status | Evidence [measured unless marked] |
|---|---|---|---|
| 1 | No live operational data | **Unchanged** | `mode: demo`; queue times labelled "demo estimates"; notices in code |
| 2 | Nothing can be bought | **Unchanged** | Every commercial action is an outbound link; lounge cards 0 prices; shops 0 prices |
| 3 | Price-first parking page has no verified price | **Unchanged** | "≤ RM 32 a day … not verified"; 23 to 24 "not verified" lines on the KLIA page; the booking link is the MAHB parking information page with no dates |
| 4 | Multi-airport depth | **Unchanged** | Section links: KUL 8, PEN 5, BKI 5, KCH 1 (flights), LGK 1, SZB 1, LWY 0; directory: 19 airports "Flights only", 18 "Directory only"; `/en/kch/parking` and `/en/lgk/transport` 404 |
| 5 | Saved flight makes the home fragile | **Fixed** | P8 above |
| 6 | Release engineering and speed budgets | **Worse** | [verification] Photo-led LCP 2.89 to 3.35 s (5 of 10 pages over 2.5 s; round five 0 of 10); performance 95+ on 4 of 10; TBT ≤ 200 ms on 2 of 10; 31 of 45 interaction runs over 200 ms (header airport switcher 288 to 480 ms); CI not run. First-load JS is better: 17 of 40 routes at or under 170 KB (round five: 18 of 39) and 0 over 250 |
| 7 | Thin retail and lounge content | **Unchanged** (presentation improved) | KLIA shops and food: "1 place to eat or drink", "7 shops", "8 places named sources confirm"; 0 hours or prices; monogram tiles gone (0 found) |
| 8 | Alerts do not reach a closed browser | **Unchanged** | Product copy: "Alerts in this prototype are demonstrations … They only arrive while this page is open." |
| 9 | Operator voice and sourcing | **Unchanged** | Travel Club Lounge "Listed by lounge programmes (Maybank's lounge list and DragonPass), not by the operator" |
| 10 | Answers that miss the question | **Fixed** for every case I quoted | "kuching parking" leads with "Parking at Kuching International Airport: not published"; "langkawi taxi" the same; concierge queue question: "There is no live queue data yet … Immigration (leaving) at Terminal 1, about 10 min. These are not measurements."; "Announced; applies from 1 January 2027" |

### 3.3 My third-review new findings (section 3.6)

| # | Finding | Status | Evidence |
|---|---|---|---|
| 1 | Saved flight blanks the home | **Fixed** | P8 |
| 2 | Search returns another airport's page | **Fixed** | See 3.2 item 10 |
| 3 | Concierge "now", advertising, 3-day parking, Fast Track | **Fixed** | Advertising: "A dedicated channel for advertising enquiries is not published in our sources…"; 3 days: RM 96; Fast Track: "an optional service you book on a separate website, myairportfasttrack.com" as the first line |
| 4 | Future change badged "In effect now" | **Fixed** | `/en/notices`: "Announced; applies from 1 January 2027"; the 5 "In effect now" notices are current ("Until further notice") |
| 5 | Terminal 2 retail close to empty | **Unchanged** (MAHB data) | 8 outlets in total at KLIA |
| 6 | Copy defects | **Mostly fixed** | Lawas: "No notices in our sources for this airport."; Malay flight `h1` "AK 6336 ke Pulau Pinang" matches the board; **unchanged**: the English home `h1` is still the slogan "Your journey, beautifully connected." while the Malay `h1` is a task ("Semak penerbangan, rancang perjalanan anda.") |

### 3.4 Redesign claims in my lens

| Claim | Status | Evidence |
|---|---|---|
| Real, licensed photography with credits | **Holds, with brand caveats** | Credit pill on every photo seen; `/en/credits` lists 30 images [verification: 30 of 30]. But the same KLIA Terminal 1 aerial heads the overview, parking, the corporate hub and the directory card; Lawas, a directory-only airport, uses a generic aircraft-wing photo, not the place (other directory-only airports not checked); a nasi lemak photo sits over "1 place to eat or drink" |
| Hamad/Dubai premium feel | **Largely holds** [judgement] | Home, KLIA, Penang, board, flight page and corporate hub screenshots read as one premium product; service pages now carry a photo band |
| Answer-first kept through the redesign | **Holds** | Phone: KLIA flight search in the first screen (third review: 2,236 px); flight page next step and status in the first screen; parking "≤ RM 32 a day" card in the first desktop screen |
| Honesty labels kept and quieter | **Holds** | Board: "Demonstration data · Simulated, not live. Do not use this data to plan travel."; "Demo" on the home's departures card, saved flight card and concierge flight answer |
| Board density | **Holds** | 6 flight rows and 2 hour headers above the 900 px fold on desktop (screenshot; third review: about two) |
| One page top | **Holds** [verification] | `h1` at x 148 / 16 on 36 pages |
| Hygiene | **Holds** | [verification] axe 0 on 312 loads; CLS 10 of 10; text over photos ≥ 4.85:1. [measured] 0 sideways scroll, 0 third-party requests on 70 loads |

### 3.5 New findings in this review

| # | Finding | Owner | Evidence |
|---|---|---|---|
| 1 | **The redesign cost speed** that rounds three to five had won | Team, owner decision on hero bytes | [verification] see 3.2 item 6 |
| 2 | **KLIA's status rests on notices two months old** | MAHB (notices owner) | "From notices published up to 7 Oct 2026" on 5 December; correct and honest, but an operations lead would read it as stale |
| 3 | **Desktop overviews show no operational state in the first screen** | Team (design) [judgement] | At 1440 x 900, KLIA "Services now" starts at y 1,043 and notices at 1,484; Penang 969 and 1,327. The home does carry a notice strip in its first screen |
| 4 | **"Book parking online" does not always lead to booking** | Team (label); MAHB (link) | Penang's button opens `airports.malaysiaairports.com.my/en/penang`, the airport's general page |
| 5 | **Photography is a brand and rights item, not only a design item** | MAHB brand and legal | CC BY-SA images need attribution and share-alike for edited versions; a live MAHB site would normally use owned photography without visible credit pills |
| 6 | Concierge labels a queue answer "includes simulated flight data" | Team | Queue answer, Terminal 1: the Demo line says flight data, the content is queue estimates |

---

## 4. Scores

Scale 1 to 5 in half points; 3 = competent major airport, 4 = strong with evidence, 5 = best in class with
first-hand evidence. As in earlier rounds, ux, flight, mobile, nav, ai and ui are scored as if production data were
connected; info and commerce on what exists. No dimension can reach 5 on demonstration data.

| Key | Weight | Third review (this lens) | **This review** | Change | Confidence | Reason |
|---|---|---|---|---|---|---|
| ui | 10% | 4.0 | **4.5** | +0.5 | Medium | Real photography and one card language make home, KLIA, board, flight page and corporate hub look premium and credible on both sizes; held below 5 by one aerial reused on four surfaces, a generic photo on directory-only Lawas, food photography over one outlet, and a slogan `h1` |
| ux | 20% | 4.0 | **4.0** | 0 | Medium | Day-of-travel guidance right in every state tried and the saved-flight failure fixed; but commercial tasks end in hand-offs, interaction latency regressed in the lab, and no usability study has been run |
| info | 15% | 3.0 | **3.0** | 0 | High | Honest but no deeper: 0 verified parking rates, 8 outlets, lounges sourced from programmes, 36 of 39 airports flights-only or directory-only, notices as of 7 Oct 2026 |
| flight | 15% | 4.0 | **4.0** | 0 | Medium | Board now shows 6 flight rows above the fold, flight page leads with the next step and optional Fast Track, Malay names consistent; held because alerts still stop when the page closes and every flight is simulated |
| mobile | 10% | 4.0 | **4.0** | 0 | Medium | Answer-first phone screens (KLIA flight search now in the first screen), facilities 10,034 px (was 15,451), 0 sideways scroll; held by photo-led phone LCP of 2.89 to 3.35 s and TBT over budget [verification] |
| nav | 10% | 4.0 | **4.5** | +0.5 | Medium | 10 of 10 searches I ran led with the right entity or a "not published for this airport" line with a contact; the directory labels depth for all 39 airports; held below 5 by a slow airport switcher (288 to 480 ms) and 404s at missing section URLs |
| ai | 10% | 3.5 | **4.0** | +0.5 | Medium | 8 of 10 questions answered directly and in scope (the other two asked which airport first, then answered), including "right now" queues with a no-live-data line and an honest Malay "not published"; still a fixed knowledge file with long phone answers |
| commerce | 5% | 2.5 | **2.5** | 0 | High | Attribution works on every hand-off clicked, but nothing can be bought, no price is verified, lounges have no price or booking, KLIA lists 8 outlets, and 7 B2B lines say "Dedicated channel: Not published" |
| perf | 5% | 3.5 | **3.5** | 0 | Medium | Reliability improved first-hand (P8) and hygiene is excellent, but lab speed regressed with the redesign (LCP, TBT, interaction latency) and CI has never run [verification] |
| **Weighted** | | **74.0%** | **77.0%** | **+3.0** | Medium | 385 of 500 weighted points |

**Why these moved.** ui: the client's redesign request was met in the screenshots I looked at; the third review's 4.0
was for a calm but plain interface. nav: the one nav weakness I held against it in the third review (cross-airport
queries returning other airports' pages) is fixed, and every search I tried now says what is not published.
ai: from about half of ten questions answered as asked to eight of ten. perf held: the reliability defect that took
it down is fixed, but the speed loss from the photography offsets it.

**Projection** [judgement, not a score]. With MAHB's flight feed, notices CMS, tariff and dated booking link, lounge and
Fast Track data, the content minimum and alert delivery, plus the team's speed and CI work: info 4.0, commerce 3.5,
flight 4.5, perf 4.0 would give about 83%, level with the best-of-each composite (83.0%).

---

## 5. Strengths [measured unless marked]

1. **Day-of-travel guidance an operations team could sign off**: "Check-in closes 09:50 · Now: Check in and drop your
   bags" for a saved flight; exact counter rows and boarding time for MH 2070; one time basis on delays.
2. **Resilient where it matters**: a returning passenger on weak Wi-Fi keeps the page; the failed card explains itself
   and recovers.
3. **A network-wide honesty model**: "Status not available", "not published for Kuching", "No notices in our sources
   for this airport", "Rates not verified", Demo labels on every flight surface. This is the content contract a CMS
   should adopt.
4. **Search and concierge now say what they do not know**, by airport, with a contact, in both languages.
5. **Commercial measurement in place**: every outbound commercial link is tagged and counted first-party, with 0
   third-party requests.
6. **Premium presentation** [judgement]: the home, KLIA and corporate hub would not embarrass MAHB beside Hamad or
   Changi, and the board and flight page are clearer than either.
7. **One template for 39 airports**, with depth stated on the directory rather than hidden.

---

## 6. Ten most significant remaining weaknesses (this lens)

1. **No live operational data and no alert delivery** (MAHB: OOS-01, OOS-02, OOS-10). Every flight, gate, queue and
   status is simulated; alerts arrive only while the page is open.
2. **Nothing can be bought** (MAHB and partners; team for E-09). Parking, lounges, Fast Track and retail all end in
   outbound links; commerce is level with MAHB today.
3. **Network depth** (MAHB: OOS-05, OOS-06). Only KUL, PEN and BKI have service sections; Kuching and Langkawi, both
   international, are flights-only; 18 airports are directory-only.
4. **Thin retail and lounge content behind premium photography** (MAHB; team for the mismatch). 8 outlets at KLIA, no
   hours or prices; a food photo over "1 place to eat or drink"; lounges without price or booking.
5. **Speed regressed with the redesign; CI never run** (team; owner decision on hero weight) [verification]. LCP 2.89
   to 3.35 s on five photo-led pages, TBT ≤ 200 ms on 2 of 10, 31 of 45 interaction runs over 200 ms.
6. **Parking without a verified price or a dated booking link** (MAHB: OOS-03; team for labels). "≤ RM 32, not
   verified"; Penang's "Book parking online" opens the airport's general page.
7. **Notices governance** (MAHB owner; team rebuild rule). Notices live in code; KLIA's status rests on notices dated 7
   Oct 2026; [verification] an ended notice sits in the home's static HTML until the clock is read.
8. **Brand and photography rights** (MAHB brand and legal: OOS-08, OOS-14). Wikimedia CC BY-SA images with visible
   credits, one aerial reused on four surfaces, a generic photo on Lawas, the English home `h1` a
   slogan, MAHB's name and wordmark not yet approved for use.
9. **Operator-grade sourcing and native Malay review** (MAHB). Lounges sourced from lounge programmes; MAHB's own
   building from third-party guides; Malay not reviewed by a native editor.
10. **No operational state in the desktop overview's first screen** (team, design) [judgement]. "Services now" and
    notices start below the 900 px fold on KLIA and Penang; during a disruption an operator needs a slot above it.

---

## 7. Launch blockers

### 7.1 Fixable by the delivery team

1. **CI and budgets** (P1; E-06, A-09, E-01, E-02): run the workflow on a runner with WebKit and the chaos and contract
   tests; agree budgets that include the redesign and meet them or record the waiver.
2. **Photo-led LCP** (verification N6 item 1): owner decision on hero bytes or a text largest paint, then bring the
   five photo-led pages to 2.5 s or less.
3. **Interaction latency** (N6 item 2): the header airport switcher, the home's journey-mode switch and the flight
   page's long task, to 200 ms or less at 4x CPU.
4. **Accessibility statement re-reviewed after the redesign**, dated, in both languages (P10).
5. **Honest commercial labels**: "Official parking information" where the target is not a booking page; the queue
   answer's Demo line naming queue data.
6. **Notice build rule**: leave notices that have ended out of the static HTML, or rebuild when one ends (N6 item 5).
7. **A disruption slot above the fold on airport overviews**, fed by the same notices.
8. **Per-route CSP and payment policy** for any partner checkout (E-09).
9. **Stable test suite**: fix the map test's intermittent `target-size` result (N6 item 3).
10. **Moderated usability study** on phones in English and Malay (the team runs it; MAHB recruits, OOS-15).

### 7.2 Dependent on MAHB data, systems or partners

1. **Official flight feed** behind the provider interface, proven against the failure states (OOS-01) [pilot, P6].
2. **Operations status and queue feeds and a notices CMS** with a named duty owner and bilingual approval (OOS-02)
   [pilot, P7].
3. **Official parking tariff and a booking link that accepts dates and a referral code** (OOS-03).
4. **Fast Track and lounge commercial data and agreements**; referral codes and confirmed conversions (D-02, OOS-04,
   OOS-13).
5. **Content minimum for every international airport**, Kuching and Langkawi first, and a concessionaire feed with
   hours, location, price band and halal status (OOS-05, OOS-06).
6. **Alert delivery** by web push, including iOS, and e-mail (OOS-10).
7. **Brand, legal and photography**: approval of the name and wordmark, MAHB-owned or licensed photography for every
   airport, native Malay review (OOS-08, OOS-14).
8. **Accessibility facts and airline assistance rules** (OOS-07, D-04, D-07).
9. **Hosting and field data**: edge limits, the client-address header, `security.txt`, field Core Web Vitals on a
   mid-range Android over Malaysian networks (OOS-11, OOS-12, OOS-15).
10. **B2B enquiry channels** for retail space, advertising, route development, cargo and Aeropolis (D-17).

**Position.** A closed KLIA pilot is reasonable once 7.1 items 1 to 3 are done or formally waived and MAHB has delivered
7.2 items 1 and 2. Of the ten pilot conditions, six are met (P2 to P5, and now P8 and P9), P10 is partly met, P1 is
not, and MAHB's P6 and P7 are unchanged. Public launch across the network needs all of 7.2 except the B2B
channels, and 7.1 items 1 to 9.
