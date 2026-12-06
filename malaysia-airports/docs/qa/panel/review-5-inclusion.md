# Fifth review: inclusion lens

Reviewer: accessibility specialist (WCAG 2.2 AA, keyboard, zoom and reflow, text spacing, reduced motion), reading as
a Malay-speaking first-time traveller and as an older or disabled traveller. Lens: accessibility, Bahasa Malaysia
quality and parity, honest labels, and resilience when scripts or connections fail.
Build: `FHgasgMH7VP-BeyuixLIB` (round twelve, build 2) left in `.next`, served by me, not rebuilt. I read section 1, 2,
7 and 9 of `review-4.md`, my own `review-4-inclusion.md`, the benchmark matrix, and verification Rounds ten to twelve.
I did not read any other fifth-review file.

## Verdict in brief

**Weighted score: 75.0 per cent** (fourth review, this lens: 76.0; third 75.5). Rounds ten to twelve added a great
deal, and most of it is built accessibly: the floor plan works fully by keyboard in both languages, the moving heroes
have a working Pause and switch off under reduced motion or Data Saver, and axe finds 0 violations on 76 loads. But
almost none of the fourth review's inclusion items were done (two of about twenty: the skip link and the "may have
moved" 404). The concierge has also fallen behind the site: it says the klia2 pharmacy and money changers are "not
published" when the plan and search list them from MAHB's own directory. ai drops half a point, and nothing else
moves. In my lens the shortest route to 80 per cent is four bundles of team work (section "What would lift each
score"). None of them needs MAHB.

**Fixed since review four (first-hand)**

- The skip link now has padding: 181 x 49 px in English, 247 x 49 px in Malay.
- A thin airport's unpublished page is now a coming-soon page with what already works ("Parking at Kuching"). It no
  longer shows a 404 saying the page "may have moved".
- The step-free route no longer names invented lifts in its steps. It says "Step-free: use a lift or ramp; ask staff
  if you cannot see one."
- The map's place list marks the demonstration lifts "Demo".

**Unchanged (first-hand)**

- **The accessibility statement** still says "Last reviewed 22 November 2026, after the sixth round of fixes", in
  both languages. That is now six rounds out of date, and it says nothing about the video heroes or the floor plan.
- **The From and To lists** still leave the 10 places whose position is invented unmarked (three lifts, two toilets, prayer room, ATMs,
  information counter, shuttle). The plan's lift button is named "Lifts to Levels 3 and 1. Lift. Level 5" with no
  "illustrative".
- **The concierge** still answers "lift near gate C" and "lif di pintu C" with the Aerotrain. It still answers a Malay
  question on the English page in English, and still sends a pet question to MAHB's group line.
- **Board times** still wrap inside the number under WCAG 1.4.12 spacing: 40 of 43 at 390 and at 360 px.
- **Larger text**:
  - At 200 per cent device text, Malay `h1`s still break mid-word on 4 pages.
  - From 112 per cent site text, the bottom bar shows icons only.
  - At 125 per cent, no flight row is on the first board screen (first row at 787 px in English and 825 px in Malay;
    the bar starts at 786).
  - The hub's needs control is still at 4,820 px (English) and 5,274 px (Malay).
- **The notices filter** still counts the 2027 fare under "In effect now 5 · Coming up 0".
- **"Verified content"** still signs answers and the notices page.
- **Malay copy**: "ke Penang", "penerbangan simpanan" and "kurang tiga minit" are all still there.

**New problems found**

- **The concierge contradicts the product's own published data.** Of 9 questions about places that the plan and
  search now publish, it gets 2 right, 2 partly right and 5 wrong:
  - "Is there a pharmacy in klia2?" and "Di mana farmasi di KLIA Terminal 2?" get "not published". Caring Pharmacy is
    published: L3 airside, lot S2-3-A42, 07:00 to 23:00, and search finds it.
  - "Where can I change money at klia2?" gets "not published". Travelex and Global Exchange are published on L2.
  - "Where is Kapten Batik?" gets the group helpline.
  - "Where is McCafe in KLIA Terminal 1?" gets "No. There is no airside link between the terminals."
- **Without JavaScript**, the board stays on "Loading the board" and the flight page on "Working out your next step".
  Search shows no results. None of the three has a `noscript` note, although the concierge has one.
- **At 200 per cent device text**, the leadership page keeps two columns on a phone. Names and dates break mid-word,
  in both languages: "Zamz/uri", "Norm/ah", "Pengar/ah", "Oktobe/r" (screenshot 04).
- **The home's Pause control** is the 41st Tab stop at 1440 px. The video plays all that time.

This is not ready for public launch. In my lens a closed KLIA pilot is acceptable once the statement is re-checked and
re-dated, the concierge agrees with the plan, and participants with access needs are recruited. The MAHB conditions
(P6, P7) and CI (P1) still apply.

---

## What I ran

- **Session.** 6 December 2026, 09:31 to 09:52 UTC (17:31 to 17:52 in Kuala Lumpur). Board, flight and notices checks
  fixed the browser clock to **09:40 on 6 December, Kuala Lumpur time**; I used 05:30 for one journey check. The
  server clock was real.
- **Server.** `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3604`, in its own process group (9293), which
  I stopped at the end. I left `.data/` in place because it is shared. I made no change to code, ran no build and ran
  no git command.
- **Browser.** Playwright Chromium (`chromium.launch()`), a fresh context per load, a unique `x-e2e-client-ip` per
  context, time zone Asia/Kuala_Lumpur, 1440 x 900 and 390 x 844, English and Malay, light and dark.
- **Checks:**
  1. axe-core 4.14.1 (WCAG 2.0 to 2.2 A and AA), plus one `h1`, `lang` and sideways scroll, on **76 loads**: 38 URLs
     including the plan (T1, T2), shops, leadership, network, Flights, coming-soon, Langkawi video and the 404s, at
     two widths, a third of them dark.
  2. Keyboard walks with the obscured-focus test from review four, about **740 Tab stops** in all:
     - the floor plan at three sizes, 75 stops each;
     - the plan at 400 per cent on 9 pages, 30 stops each;
     - the concierge after a question at 1152 x 720 (125 per cent zoom), 60 stops;
     - level and terminal pills, 3 sizes.
  3. Keyboard tasks:
     - the plan: roving focus, Enter, Escape, From and To, step-free switch, the phone sheet's Escape;
     - the board: skip link, filter, save and open, in Malay;
     - the hero Pause, and whether the choice persists.
  4. **21 concierge questions** in English and Malay. Each answer was checked against `src/content` (read only).
  5. Searches: pharmacy, farmasi, lift, kapten batik, accessible toilet, calm room.
  6. Reflow at 400 per cent (320 x 256) on 9 pages. WCAG 1.4.12 spacing at 390 on 9 pages and at 360 on the board.
     200 per cent device text, injected before load, on 10 pages. Site text at 112 and 125 per cent.
  7. **JavaScript disabled** on 12 pages.
  8. An English-prose scan of 16 Malay pages, and a read of Malay leadership, plan and shops text.
  9. Forced colours (Chromium emulation) on the plan and the Malay board.
  10. **8 screenshots** looked at (in `shots/`).
- **Taken from verification** rather than measured: speed (R11-7, R12-8), and text contrast over moving heroes (R11-5:
  6,864 run-frames, all at 5.87:1 or more after the credit fix). Other reviewers were running on this machine.
- **Not done.** No physical screen reader, no WebKit or iOS, no real phone, no participants, no magnifier software, no
  timing.

---

## Fourth-review items, re-checked

| Item (review four) | Now | First-hand evidence |
|---|---|---|
| Statement re-dated after the redesign (P10) | **Unchanged, now worse** | "Last reviewed 22 November 2026, after the sixth round of fixes." The Malay is the same. No mention of the video heroes, the Pause control or the floor plan. |
| Demonstration places marked in the map's lists (P11) | **Improved, not closed** | Place list: "Lifts to Levels 3 and 1 · Lift · … Demo". From and To (199 options each) still give "Lifts to Levels 3 and 1 · Level 5", "Toilets · Level 5", "Prayer room · Level 5", "ATMs · Level 3", "Information counter · Level 5" and others with no marker. The plan button's accessible name for the lift has no "illustrative"; its only cue is a dashed ring a screen reader cannot convey. |
| Step-free route through invented lifts | **Fixed in the steps** | Step 3: "Step-free: use a lift or ramp; ask staff if you cannot see one." The route announcement ("Route found: about 11 minutes in 7 steps.") does not change when step-free is switched on, so nothing new is announced. |
| Concierge lift intent | **Unchanged** | "Where is the nearest lift to gate C?" leads with "The automated train inside Terminal 1…". "Adakah lif di pintu C?" leads with "Tren automatik…". |
| Concierge terminal carry-over, language, pet | **Unchanged** | "Di mana tandas OKU di KLIA?" after a T2 turn: a T2 answer, then a T1 counter card. "Di mana surau di KLIA?" on `/en`: answered in English. "Can I bring my cat on the plane?": MAHB's group line. |
| Board times under 1.4.12 | **Unchanged** | 40 of 43 times wrap at 390 (en and ms) and at 360. |
| Malay `h1` at 200 per cent device text | **Unchanged** | "penerbangan" (`/ms`), "Antarabangsa" (`/ms/kul`), "Penerbangan" (`/ms/kul/flights`, `/ms/flights`), plus "kebolehcapaian" (`/ms/accessibility`). 0 sideways scroll on all 10 pages. |
| Bottom bar at larger site text | **Unchanged** | Labels visible at 100 per cent. At 112 and 125 per cent they collapse to 1 x 1 screen-reader text: icons only. |
| First board row at 125 per cent | **Unchanged** | 787 px (en) and 825 px (ms); the bar starts at 786. |
| Hub's needs control | **Unchanged** | 4,820 px (en) and 5,274 px (ms) at 125 per cent. On the flight page it is at 1,891. |
| Skip link padding | **Fixed** | 12 px 16 px padding; 49 px tall. |
| Notices filter and the 2027 fare | **Unchanged** | "In effect now 5 · Coming up 0 · Ended 1" (ms: "Berkuat kuasa sekarang 5 · Akan datang 0"). |
| "Verified content" wording | **Unchanged** | Notices: "from our verified content". Concierge: "Put together in your browser from verified content", including over an "Estimated" taxi card. |
| 404 for an unpublished airport page | **Fixed** | `/en/kch/parking` returns 200: "Parking at Kuching", "This page is being prepared…", what already works, exits. In Malay too. |
| Malay copy residuals | **Unchanged** | Journey steps: "Penerbangan AK 6336 ke Penang dipaparkan…" (the `h1` says "ke Pulau Pinang"); "penerbangan simpanan"; "kurang tiga minit". |
| Board "Saved" announcement | **Unchanged** | `aria-pressed` turns true; the live region says only "16 penerbangan ditunjukkan". |
| Moderated study with AT users | **Not started** | No session is recorded in `docs/qa`. |

## Rounds ten to twelve, in this lens

| Feature | Verdict | First-hand evidence |
|---|---|---|
| **Floor plan** (T1 7 levels and 198 places, T2 5 levels and 135) | **Accessible; strong** | The plan is `role="group"` named "Schematic map: Level 5: departures". Each place is a `role="button"` named with name, kind and level, and demo ones carry "(illustrative position)". It uses roving focus: one Tab stop, then arrows move between places (Check-in Row B → S & CO → Kitchen Open House), and Tab leaves. Instructions are written in both languages. The move-the-map buttons give an alternative to dragging (2.5.7). "Skip to the list of places" works, and a live count reads "50 places / 198". Enter opens details ("Opening hours and Accessibility: Not published"; "A source places it in this part of the terminal"). On the phone, the list sheet takes focus and Escape returns it to "Senarai tempat 50 tempat di Aras 5". 0 obscured stops in 225 (the flagged level pills are 0 per cent covered). Orchid rings show, and forced colours hold (screenshot 05). Labels are legible at 1440 (screenshot 03). |
| **Published places** (318, MAHB's listing) | **Real content gain; not used by the concierge** | Search finds "Caring Pharmacy", "Kapten Batik" and Calm Rooms (T1 and T2), and marks the lifts "(illustrative position)". Shops pages tag MAHB's verbatim strings `lang="en"` ("SATELLITE BUILDING MEZZANINE, SAT-M-A17"). The concierge contradicts this data (verdict above). |
| **Moving heroes** | **Meets 2.2.2; Pause is deep in the Tab order** | Each video is muted, `aria-hidden`, `tabindex=-1` and has no controls. "Pause the background video" / "Jeda video latar" (40 or 44 px) changes to "Play…" / "Mainkan…", and the choice persists: the next page loads no clip. Under OS reduced motion no clip is fetched. The code also blocks video on Data Saver. Tab stops to reach Pause: 41 (home at 1440), 19 (Langkawi), 23 (Malay phone). Caption honesty: "Illustrative video: Oil palm plantations…". |
| **Network maps** | **Good** | Each map is `role="img"` with a full bilingual label, followed by airport lists (18 and 14 items). |
| **Leadership** | **Good, except at large text** | 29 portraits, each with an alt in both languages ("Potret … Pengerusi"). Buttons are named "Read biography : Name". At 200 per cent device text on a phone, 40 heading words break mid-word (screenshot 04). |
| **Coming-soon and hub pages** | **Good** | Plain language and exits, in Malay as well. |
| **Malay parity** | **Strong** | 0 untagged English prose on 16 Malay pages, including the plan, shops, outlet, leadership, network, Flights, coming-soon and Langkawi. The new Malay reads naturally ("Beliau mempengerusikan UEM Edgenta Berhad dari Mei 2019 hingga September 2026."). |
| **Resilience without scripts** | **Mixed** | Pages that keep their content: map (15,657 characters, plan and list), shops, leadership, accessibility hub. The concierge shows "The concierge needs JavaScript. The official contacts on this page work without…". Pages that are blank: the board ("Loading the board"), the flight page ("Working out your next step") and search. |

---

## Scores

Convention as in review four: info and commerce are scored on what exists. The other dimensions judge the design as
if production data were connected. Demonstration data is not penalised for being simulated.

| Key | Weight | Review four (this lens) | **Now** | Change | Confidence | Evidence |
|---|---|---|---|---|---|---|
| ui | 10% | 4.0 | **4.0** | 0 | medium | Calm and legible. The plan is clear at 1440 and in dark, high contrast and forced colours. Pause and captions are honest. axe 0 on 76 loads. The skip link is fixed. Held by: board times split under spacing; Malay `h1`s and leadership names break mid-word at 200 per cent device text; icon-only bar from 112 per cent. |
| ux | 20% | 4.0 | **4.0** | 0 | medium | Up: the plan is now the page, with written steps and an honest step-free line; coming-soon pages replace dead ends. Held by: no flight on the first board screen at 125 per cent; the hub's needs control at 4,820 / 5,274 px; the map page is 13,406 px at 1440 (the full place list); Pause is 41 stops in. |
| info | 15% | 3.0 | **3.0** | 0 | high | Up: 318 places with MAHB's published locations and hours, Calm Rooms, a Satellite prayer room, Caring Pharmacy. Down: the concierge contradicts that data 5 times in 9; 10 invented positions are unmarked in From and To; the lift's accessible name has no "illustrative"; "verified content"; the notices miscount; the statement is six rounds old. The access facts a wheelchair user needs are still absent (MAHB). |
| flight | 15% | 4.0 | **4.0** | 0 | medium | The keyboard board flow works in Malay: the skip link reaches `MAIN`, "20 penerbangan ditunjukkan" is announced, save sets `aria-pressed`, and focus goes to "MH 2436 ke Pulau Pinang". Forced colours hold (screenshot 06). Held by: no "Saved" announcement; times split under spacing; no flight at 125 per cent; a blank board without scripts; alerts need the page open (MAHB). |
| mobile | 10% | 4.0 | **4.0** | 0 | medium | 0 sideways scroll on 38 phone loads and at 400 per cent; the plan fills 60 per cent of the phone screen; the sheet's Escape works; phone clips are about 300 KB. TBT 200 ms or less on 12 of 12 pages [R11-7] (was 2 of 10). Held by: photo-led LCP 3.03 to 3.69 s [R11-7, R12-8]; interaction latency not re-measured since round nine; the icon-only bar; the leadership grid at large text. |
| nav | 10% | 4.5 | **4.5** | 0 | medium | The plan is a model keyboard and screen-reader-named control. Search finds the published places and marks the lifts. 0 obscured in about 740 stops; 0 traps; the skip link is fixed. Not 5: no screen-reader or WebKit evidence; From and To unmarked; search blank without scripts. |
| ai | 10% | 4.0 | **3.5** | **−0.5** | medium | 21 questions. On access questions it behaves as in review four, with the same misses: lift (both languages), pet, language, T2 to T1. On 9 questions about places the product now publishes: 2 right, 2 partial, 5 wrong (pharmacy in both languages, money changers, Kapten Batik, McCafé). An assistant that says "not published" about a pharmacy the same site lists is giving a wrong answer, not just a thin one. Personalisation (needs, "Act now") still works. |
| commerce | 5% | 2.5 | **2.5** | 0 | low | Outside my lens. Nothing can be bought. Shops show MAHB's listing with honest provenance. |
| perf | 5% | 3.5 | **3.5** | 0 | low | Not measured by me. TBT improved [R11-7]. Photo-led LCP is still over 2.5 s; R12's host was slower and does not compare. Reliability: lazy-script failures were fixed in review four, but the board, flight page and search are blank without scripts. Accessibility 100 in every Lighthouse run [R12-8]. |
| **Weighted** | | **76.0%** | **75.0%** | **−1.0** | medium | (4.0x10 + 4.0x20 + 3.0x15 + 4.0x15 + 4.0x10 + 4.5x10 + 3.5x10 + 2.5x5 + 3.5x5) / 5 = 375 / 5 |

**Change from review four.** Only ai moved (−0.5, −1.0 point). The rounds' work is real, but in my lens it landed
where the score was already 4 or 4.5:

- **Already strong:** the plan's keyboard model (nav), motion control (ui), Malay parity.
- **Carried:** the defects that held ui, ux, info and flight are carried unchanged.
- **New:** the new data created a new inconsistency (ai, info).

### Against Heathrow and the composite

| | ui | ux | info | flight | mobile | nav | ai | commerce | perf | Weighted |
|---|---|---|---|---|---|---|---|---|---|---|
| This lens | 4.0 | 4.0 | 3.0 | 4.0 | 4.0 | 4.5 | 3.5 | 2.5 | 3.5 | **75.0%** |
| Heathrow (matrix) | 3.5 | 4.0 | 4.0 | 4.5 | 4.0 | 3.5 | 4.0 | 4.5 | 3.0 | **79.0%** |
| Composite (best non-MAHB per dimension) | 4.0 | 4.0 | 4.5 | 4.5 | 4.0 | 4.0 | 4.0 | 4.5 | 3.5 | **83.0%** |
| MAHB today | 2.5 | 2.0 | 2.0 | 2.5 | 2.0 | 2.0 | 2.0 | 2.5 | 1.5 | 42.5% |

- **Against Heathrow: −4.0 points.**
  - In the product's favour: nav +2.0, ui +1.0, perf +0.5.
  - Against: info −3.0, commerce −2.0, flight −1.5, ai −1.0.
- **Against the composite: −8.0 points.** info −4.5, commerce −2.0, flight −1.5, ai −1.0, nav +1.0.
- In this lens the product sits behind Heathrow, Haneda (77.5), Schiphol (77.0), Changi and Istanbul (76.5), and level
  with Hong Kong (75.5) within the matrix's uncertainty.

---

## What would lift each score

Each item below is inside the prototype: no MAHB systems, no live feeds and no invented facts; MAHB's public website
may be a source. Gains are the rise in **my** score on that dimension. Effort: **S** = up to half a day, **M** = up to
two days, **L** = more.

**Shortest route to 80 per cent in this lens: A + B + C + D**, which gives +5.5 points (80.5 per cent). All four are
team work, about 5 to 7 days.

| Bundle | Dimension | Change | Effort | Gain | Weighted |
|---|---|---|---|---|---|
| **A** | ai 3.5 → 4.0 | Make the concierge answer from the same data as the plan and search: the 318 published places and the facilities file. "Where is X / is there a Y in T1 or T2" should lead with the published location, hours, side of security and a "Show on map" link to `?t=…&poi=…`. Then: <ul><li>route lift questions to an honest "lift positions are not published; the plan's lifts are illustrative" plus the step-free route;</li><li>answer in the language of the question;</li><li>send pet and baggage-rule questions to the airline;</li><li>keep one terminal per answer and its cards.</li></ul> Add a 40-question bilingual regression set (the 21 here included) that must all lead correctly in the unit tests. | M | +0.5 | +1.0 |
| **B** | info 3.0 → 3.5 | One fact, one answer, and honest labels everywhere: <ul><li>A plus a test that the concierge, search and plan agree for every published place;</li><li>"(illustrative position)" on all 10 invented positions in From and To and in the plan buttons' accessible names (lifts included);</li><li>"our sourced content" for "verified content";</li><li>announced notices counted under "Coming up";</li><li>the statement re-checked against this build and re-dated in both languages, covering the video Pause, the plan's keyboard model and the known residuals;</li><li>transcribe any accessibility facilities that MAHB's public KLIA pages already publish, with source and retrieval date, keeping "not published" where they do not.</li></ul> | M | +0.5 | +1.5 |
| **C** | ux 4.0 → 4.5 | Access tasks within the first screens at larger text: <ul><li>a flight row on the first board screen at 125 per cent (a compact board header on phones);</li><li>the hub's needs control within the first 1,500 px at 125 per cent (a "Tell us what you need" block near the top);</li><li>the map page's place list collapsed by category, so the 1440 page is about 6,000 px, not 13,406;</li><li>the hero Pause as the first control inside the hero (Tab stop 1 to 3 after the skip link);</li><li>a "Saved to My journey" announcement on the board;</li><li>the flight page's next step as labelled facts.</li></ul> | M | +0.5 | +2.0 |
| **D** | ui 4.0 → 4.5 | Larger-text polish: <ul><li>board times on one line under 1.4.12 (`white-space: nowrap` on the time, or a column that grows);</li><li>`h1` and card-heading sizes clamped, `hyphens: manual` and `overflow-wrap: normal`, so 200 per cent device text never splits a Malay or personal name;</li><li>the leadership grid falls to one column when text is enlarged (container query on the card width);</li><li>short visible bottom-bar labels at 112 and 125 per cent ("Utama", "Carian"…), wrapping to two lines before dropping to icons.</li></ul> Re-run the 1.4.12 and 200 per cent scans on 15 pages, both languages. | S to M | +0.5 | +1.0 |
| E | flight 4.0 → 4.5 | <ul><li>Server-render the board's first window (demo data, labelled), with a `<noscript>` line, so the board and flight page read without scripts or after a failed bundle.</li><li>A polite announcement when a saved flight's status or gate changes while the page is open, testable on demonstration data (e.g. "AK 6336 now departs 07:55, gate J3").</li><li>Plus bundle D's time fix and bundle C's "Saved" announcement.</li></ul> | M | +0.5 | +1.5 |
| F | mobile 4.0 → 4.5 | <ul><li>Bring the photo-led first screens to LCP 2.5 s or less (a smaller AVIF poster, or text as the largest paint).</li><li>Re-measure and fix interaction latency (header airport switcher, journey-mode switch) to 200 ms or less at 4x CPU.</li><li>Plus bundle D's bar labels and leadership grid.</li></ul> | M to L | +0.5 | +1.0 |
| G | nav 4.5 → 5.0 | <ul><li>Run the e2e and axe suites in WebKit on a CI runner.</li><li>A documented team pass with NVDA plus Chrome, VoiceOver on iOS and TalkBack over the board, plan, concierge and needs, with fixes.</li><li>Search results server-rendered for `?q=` so search works without scripts.</li><li>Bundle B's From and To markers.</li></ul> 5 needs first-hand best-in-class evidence, and this is the part the team can supply. | L | +0.5 | +1.0 |
| H | perf 3.5 → 4.0 | <ul><li>Bundle F's LCP and latency work.</li><li>Bundle E's server-rendered board.</li><li>CI with the speed budgets running (P1).</li></ul> | M to L | +0.5 | +0.5 |
| I | commerce 2.5 → 3.0 | Outside my lens; low confidence. Show the published hours on outlet cards (PAUL 24 hours; Kapten Batik 06:00 to 00:00 are in the data). Then a labelled, accessible demonstration of a pre-filled parking or Fast Track hand-off: dates and product carried, an error-tolerant form, keyboard and screen-reader complete. | L | +0.5 | +0.5 |

**What only MAHB, its partners or government can unlock**

- **info toward 4.0.** Located accessibility facts for T1 and T2:
  - accessible toilets, surveyed lifts, wheelchair and buggy points, accessible bays;
  - the step-free status of KLIA Ekspres, KLIA Transit, buses and taxis;
  - the airport assistance service, its booking lead time and CARE hours;
  - an accessibility contact with a response time;
  - AirAsia, AirAsia X and Batik Air assistance rules;
  - Immigration wording on departure autogates for citizens and older travellers.
- **flight to 4.5 and beyond.** The official flight feed (P6), and alert delivery by web push (including iOS) and
  e-mail.
- **nav to 5.0, fully.** A moderated study with disabled participants that MAHB recruits and supports (OOS-15).
- **commerce.** Booking, tariffs and referral agreements.
- **mobile and perf.** Field Core Web Vitals on mid-range Android over Malaysian networks, and lighter MAHB-owned
  footage and photography.
- **Malay.** Native editorial review (OOS-14).

---

## Reproduce

Scripts are in `/tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/review-5/inclusion/`
and screenshots in its `shots/` folder. Run each script with `NODE_PATH=/opt/node-tools/node_modules node <script>`
against `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3604`.

| Script | What it checks |
|---|---|
| `sweep.mjs` | axe and basics on 76 loads |
| `resid.mjs` | notices, the board under spacing, 200 per cent device text, 125 per cent |
| `bar2.mjs`, `misc2.mjs` | the bottom bar, skip link, notices, Malay journey, search |
| `ask.mjs`, `ask2.mjs` | 21 concierge questions |
| `plan1.mjs` to `plan4.mjs`, `lvl.mjs`, `misc3.mjs` | the floor plan by keyboard; the sheet; leadership; coming-soon; concierge focus |
| `hero.mjs` | Pause, persistence, reduced motion |
| `nojs.mjs` | JavaScript disabled |
| `reflow.mjs`, `sp2.mjs` | 400 per cent and 1.4.12 on new pages |
| `malay.mjs` | English prose on Malay pages |
| `misc1.mjs` | network maps, portraits, shops strings |
| `shots1.mjs`, `forced.mjs` | screenshots, forced colours |
