# Fourth review: inclusion lens

Reviewer: accessibility specialist (WCAG 2.2 AA, assistive technology), reading as a Malay-speaking first-time
traveller. Lens: accessibility, language quality, plain language, trust and the honesty of data labels.
Build: the round-nine build left in `.next` (build 2, `z7n3XEhNmKBMP1J5FiHO5`), served by me. I did not read the other
fourth-review reports. Earlier scores are treated as history; every score below is for what I saw on this build.

## Verdict in brief

**Measured.** All three team pilot conditions the third review added in this lens are now fixed or nearly so on the
running build:

- **P9, concierge focus: fixed.** In 10 configurations (English and Malay at 1440 x 900, 1280 x 720, 1152 x 720 and
  1024 x 576, the last two being 125 per cent zoom of the first two, and 390 x 844), 450 Tab stops left 0 focused
  items 30 per cent or more covered. After a ten-question conversation at 1280 x 720, 120 more stops also left 0.
- **In-page and palette focus: fixed.** "My needs" on the flight page and the hub's contents links move focus to
  the target section in both languages. A palette selection moves focus to the chosen answer.
- **P8, lazy parts: fixed in my test.** With a saved flight, I blocked each lazily loaded script in turn, 18 on
  `/en` and 10 on `/en/journey`. None replaced the page, and the `h1` stayed every time.
- **P10, the statement: partly met.** Its sentences held where I tested them. But it is still dated "22 November
  2026, after the sixth round of fixes", which is before the visual redesign changed every page.

Automated checks were clean. axe (WCAG 2.0 to 2.2 A/AA) found **0 violations on 70 loads** (35 pages, desktop and
phone). Every load had one `h1`, the right `lang` and no sideways scroll. Reflow holds at 200 and 400 per cent zoom
on 12 pages. Reduced motion, from the device or the site's own setting, removes every transition. Malay pages show
0 English prose outside `lang="en"` (20 pages) and 0 mid-word breaks at 360 px with 125 per cent text.

**Also measured, and new.**

- The concierge answers "Where is the nearest lift to gate C?" and "Adakah lif di pintu C?" with the Aerotrain.
- The map's own place list still names the demonstration lifts with no "illustrative position" marker, and its
  From and To lists leave 7 demonstration lifts, toilets, prayer rooms and ATMs unmarked.
- With WCAG 1.4.12 text spacing on a phone, 40 of 47 board times break inside the number ("09:0" / "0").
- At 200 per cent device text, three Malay `h1`s break mid-word.
- Verification round nine records slower phones after the redesign: TBT 200 ms or less on 2 of 10 pages, and 31 of
  45 lab interactions over 200 ms.

**Judgement.** For keyboard, magnifier and Malay-reading users this is now the strongest build the panel has seen.
It is careful about what it does not know. For a wheelchair user it is still not enough to travel on: the facts are
MAHB's and the airlines' to publish. No screen reader, no WebKit and no disabled participant has used it. Weighted
score: **76.0 per cent** (third review, this lens: 75.5; second: 74.5). It is not ready for public launch. In my lens
a closed KLIA pilot is acceptable once the statement is re-checked and re-dated for this build, and participants
with access needs are recruited and supported. The panel's MAHB conditions (P6, P7) and CI (P1) still apply.

---

## Method

- **Session.** 4 December 2026, 17:51 to 18:25 UTC: **01:51 to 02:25 Kuala Lumpur time, 5 December**.
- **Server.** `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3404` on build 2, stopped by its process
  group (12472). The `.data/metrics.json` it wrote was deleted. I edited no code and ran no git, build or dev
  command.
- **Clock.** The session fell in the night window, so for board, flight-page and status checks I fixed the
  browser clock with `page.clock` to **08:30 on 5 December, Kuala Lumpur time**. I used 05:30 for one needs check,
  so that AK 6336 was still to depart. The server clock was real (about 02:00). One unfixed load at 01:52 checked
  the night board. It was not empty: TK 65 delayed, MH 2144 on final call, then 07:00 onwards, under "Departures:
  01:42 to 07:52".
- **Browser.** Playwright Chromium (`chromium.launch()`, no options), a fresh context per page, a distinct
  client-address header, time zone Asia/Kuala_Lumpur.
- **Display settings.** 125 per cent text, dark, high contrast and in-app reduced motion were set through the
  site's own stored preference (`ma:preferences:v1`). OS reduced motion was emulated by Playwright.
- **Zoom and text size.** Browser zoom was emulated by viewport size:
  - 200 per cent as 640 x 400 and 720 x 450;
  - 400 per cent as 320 x 200 and 360 x 225;
  - 125 per cent of 1440 x 900 and of 1280 x 720 as 1152 x 720 and 1024 x 576.

  Device text at 200 per cent was emulated by putting `html{font-size:200%}` into the HTML before load (a first
  attempt that added it after load was misleading, and I discarded it).
- **What I ran** (scripts in the session scratchpad, not in the repository):
  1. axe-core 4.14.1 (`wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`) plus `h1`, `lang`, title, sideways-scroll,
     console-error and label counts on 35 pages at 1440 x 900 and 390 x 844 (70 loads).
  2. Tab walks with an obscured-focus test (a 5 x 5 grid on the focused box against `elementFromPoint`) and a
     focus-style record:
     - concierge: 10 configurations x 45 stops, and 2 x 60 stops after a conversation;
     - board: 4 sizes x 70 stops;
     - map with a route: 5 sizes x 60 stops;
     - flight page: 2 x 70 stops;
     - 400 per cent zoom: 4 pages x 40 stops.

     Stops flagged by the script were checked by screenshot.
  3. Keyboard-only tasks:
     - board: skip link, filter, save, open a flight, "My needs" and setting a need;
     - map: From and To by arrow keys, the step-free switch, and the route announcement;
     - concierge: 21 questions in English and Malay;
     - search palette: Ctrl+K, a Malay query, then a selection.
  4. Blocking each lazily loaded script with a saved flight (28 cases).
  5. Reflow and large-text checks on 12 pages:
     - 400 and 200 per cent zoom;
     - 200 per cent device text at 390 and 1280;
     - 125 per cent text at 360 with a word-break scan;
     - WCAG 1.4.12 text spacing at 390.
  6. Reduced-motion counts on 5 pages, in three modes.
  7. Text-over-photo contrast. I hid the text and took the 99th-percentile background pixel under each hero `h1`: 5
     pages x 2 widths x 2 themes. Only the white text was measured, not the gold accent words.
  8. An English-prose scan of 20 Malay pages, and a reading of Malay home, overview, guide, concierge and flight text.
  9. A rough Flesch–Kincaid estimate on 5 English pages, using my own syllable heuristic (approximate).
  10. 15 screenshots, all looked at.
- **Not done.**
  - No physical screen reader (NVDA, JAWS, VoiceOver, TalkBack), no WebKit or iOS Safari, no real phone, no
    participants, no forced-colours mode, no screen magnifier software.
  - No performance measurement: other servers share this machine, so performance is quoted from verification round
    nine.
  - Accessible names and announcements were read from the DOM and live regions. That shows what a screen reader is
    given, not how it is experienced.

## Pages checked (49 distinct URLs)

English: `/en`, `/en/kul`, `/en/kul/flights`, `/en/kul/flights/ak2248-20261205-d`, `/en/kul/flights/ak6336-20261205-d`,
`/en/kul/map` (with and without a route), `/en/kul/transport`, `/en/kul/parking`, `/en/kul/facilities`, `/en/guides`,
`/en/guides/reduced-mobility`, `/en/guides/first-time`, `/en/accessibility` (hub and statement), `/en/concierge`,
`/en/help`, `/en/search?q=` (lift, pharmacy, kuching parking, wheelchair), `/en/notices`, `/en/credits`, `/en/journey`,
`/en/kch`, `/en/kch/parking` (404), `/en/no-such-page` (404), `/en/corporate`, `/en/about-this-prototype`.

Malay: `/ms`, `/ms/kul`, `/ms/kul/flights`, `/ms/kul/flights/ak2248-20261205-d`, `/ms/kul/flights/ak6336-20261205-d`,
`/ms/kul/map`, `/ms/kul/transit`, `/ms/kul/transport`, `/ms/kul/parking`, `/ms/kul/facilities`, `/ms/kul/lounges`,
`/ms/kul/shop-dine`, `/ms/guides/older-travellers`, `/ms/guides/reduced-mobility`, `/ms/accessibility`,
`/ms/concierge`, `/ms/help`, `/ms/help/accessibility` (palette target), `/ms/notices`, `/ms/credits`, `/ms/journey`,
`/ms/kch`, `/ms/corporate`, `/ms/search?q=` (lif, kerusi roda), `/ms/tiada-halaman` (404).

---

## Item checks

Status: **fixed**, **improved**, **unchanged** or **worse**, with first-hand evidence unless marked [verification].

### The third review's pilot conditions (P1 to P10), in this lens

| Condition | Status | Evidence |
|---|---|---|
| P1 CI with TBT budgets (team) | **Not met** [verification] | Round nine runs the suite locally, not on a CI runner with WebKit. TBT is 200 ms or less on 2 of 10 pages and the flight page is at 466 to 500 ms. No revised budget is recorded. |
| P2 Commercial measurement (team) | Not re-examined | Outside my lens. |
| P3 Status-line semantics | **Still met** | The overview reads "From notices published up to 7 Oct 2026. No live operations feed is connected yet." and "Status not available · demo estimates below"; the Malay reads "Status tidak tersedia · anggaran demo di bawah". On 70 loads there were 0 "Checked hh:mm" and 0 "No disruption" (the "Checked 17 November 2026" matches are guide review dates). |
| P4 Day-of-travel | **Still met** | AK 6336 at a fixed 05:30: "Flight AK 6336 is delayed: new time 07:55 … if AirAsia tells you to keep to the original check-in time, do that". With the wheelchair need set: "Act now: … we do not know how much notice AirAsia needs". The Malay reads "Tindakan segera: …". |
| P5 One fact, one answer | **Fixed** (the residual) | The concierge's parking answer now carries the qualifier: "Kadar belum disahkan: sumber kami memberikan maksimum harian RM 32; kadar sejam belum dipastikan." |
| P6 Official flight feed (MAHB) | **Not met** | `/api/flights?airport=kul` returns `"mode":"demo"`, "Synthetic schedule generated by this prototype". |
| P7 Named notices owner (MAHB) | **Not met** | Notices are still `src/content/notices.ts` and `src/content/airports/*.ts`. |
| P8 No lazy part replaces a page; "Try again" recovers | **Fixed** (in my test) | Saved flight; each of 18 lazy scripts on `/en` and 10 on `/en/journey` blocked in turn. In 0 of 28 was "Something went wrong" shown or the page replaced. The `h1` stayed and `<main>` held 4,367 to 4,949 characters. "Try again" was not exercised because no error appeared. |
| P9 Concierge focus not hidden | **Fixed** | Before a question the composer is static and first; afterwards it sticks with matching scroll padding. 0 of 450 stops obscured (10 configurations), 0 of 120 after a conversation, 0 at 400 per cent zoom (320 x 200, Malay). axe found 0 on `/en` and `/ms/concierge` at both widths. Screenshot 01. |
| P10 Statement true and dated after the fixes | **Partly met** | True where I tested it: focus to the `h1` after navigation; in-page links move focus; the question box does not cover focus at 125 per cent zoom on a laptop; nothing focused is hidden at 400 per cent; reduced motion; the known limitations (no screen-reader sessions, WebKit not tested, Malay awaiting a native editor). But it says "Last reviewed 22 November 2026, after the sixth round of fixes", while rounds seven to nine (23 November to early December) redesigned every page. Its 1.4.12 line ("without text being cut off") is technically true, but board times split on phones (weakness 7). |

### The third review's ten weaknesses in this lens

| # | Weakness | Status | Evidence |
|---|---|---|---|
| 1 | Assisted-travel facts missing (MAHB, airlines) | **Unchanged** | "Our sources do not publish where the accessible toilets are at KLIA Terminal 1 yet." "The assistance rules of AirAsia are not published in our sources." Honest, but there is nothing to act on. |
| 2 | No assistive-technology evidence | **Unchanged** | The statement: "no one has used the site with NVDA, JAWS, VoiceOver or TalkBack … Safari on iPhone and iPad (WebKit) has not been tested yet". |
| 3 | Concierge composer hides the focused suggestion | **Fixed** | See P9. |
| 4 | Departure autogates: facts absent; the Malay concierge answered the wrong question | **Ranking fixed; facts unchanged** | "Can my elderly mother use the autogate when leaving Malaysia?", "Bolehkah ibu saya yang warga emas guna autogate semasa berlepas?" and "Siapa boleh guna autogate berlepas di KLIA?" all lead with "Sumber kami tidak menerbitkan siapa yang boleh menggunakan autogate berlepas …" and "tanya pegawai imigresen". No visitor or MDAC content leads. |
| 5 | In-page links leave focus on `<body>` | **Fixed** | Hub contents (`#statement`, `#not-published`) in English and Malay: focus lands on the `SECTION` at y 200. "My needs" / "Keperluan saya" on the flight page: focus lands on the needs section (y 184 to 196, 0 per cent covered). A palette selection goes to `/ms/help/accessibility#wheelchair-request` with focus on that answer. |
| 6 | Length, and the hub's needs control | **Improved overall; hub control worse** | At 390 px and 125 per cent text: hub 16,058 (en) / 17,515 (ms), was 17,614 / 19,186; facilities 14,447, was 21,242; transport 12,812, was 16,938; flight page's needs control 1,706 / 1,850, was 1,870 to 2,142. The hub's needs control is now at 4,820 / 5,274, was 4,465 / 4,947. |
| 7 | Malay residuals | **Improved** | Word-break scan at 360 px and 125 per cent text, 12 pages: 0 mid-word breaks in Malay. Only hyphen breaks ("ulang-alik", "kedua-dua") and URLs remain (screenshot 08). The flight `h1` reads "AK 6336 ke Pulau Pinang". Remaining: "Penerbangan AK 6336 ke **Penang** dipaparkan di KLIA Terminal 2" in the Malay journey steps; "Susunan kata AI dan **penerbangan simpanan**" on the concierge; "dalam masa **kurang tiga minit**" in the older-travellers guide. |
| 8 | Demonstration lifts named like real ones | **Improved, not closed** | Search: "Lifts to Levels 3 and 1 (illustrative position)" and "Lif ke Aras 3 dan 1 (kedudukan ilustrasi)". The map's place list still says "Lifts to Levels 3 and 1 · Lift · Public area", unmarked, while toilets and prayer rooms there are marked. The From and To lists mark none: 7 unmarked ("Lifts to Levels 3 and 1 · Level 5", "Toilets · Level 5", "Prayer room · Level 5", "ATMs · Level 3" …). The drawing carries "Schematic demonstration map, not a floor plan". |
| 9 | Text-only enlargement beyond 125 per cent | **Fixed for the bars; residual** | With 200 per cent device text before load: 0 sideways scroll at 390 and 1280; the bottom bar compacts to icons with 0 overlapping labels (screenshot 07). Residuals: Malay `h1`s break mid-word ("penerbanga / n,", "Antarabangsa", "Penerbangan"). From 125 per cent site text the bottom bar shows icons only (screenshots 08, 15). |
| 10 | Mid-range phones and failure states | **Failure states fixed; speed worse** | P8 above. Speed [verification round nine]: LCP over 2.5 s on the five photo-led pages (2.89 to 3.35 s); TBT 200 ms or less on 2 of 10; the flight page 466 to 500 ms; 31 of 45 interaction runs over 200 ms at 4x CPU (round five: 2 of 30). |

### Section 9.1 items in this lens (third review)

| Item | Status | Evidence |
|---|---|---|
| 9.1.3 Focus and the statement | **Mostly fixed** | Focus parts fixed (above). The statement is not re-dated after the redesign (P10). |
| 9.1.4 Concierge intent (lens part) | **Improved** | 9 of 11 access-related questions led with the right answer or an honest "not published". "Book me a taxi" / "Tempahkan teksi": "I can't book a taxi for you … coupon at a counter". "How long is the security queue now?": "There is no live queue data yet … demonstration estimates". Misses: the lift question in both languages (Aerotrain card). "Di mana tandas OKU di KLIA?", asked after a T2 question, answers for "Terminal 2", then shows a Terminal 1 counter card. |
| 9.1.5 Search | **Fixed in my sample** | "pharmacy": "Pharmacies: not published yet … Ask at an information counter". "kuching parking" leads with "Parking at Kuching International Airport: not published". "lift" and "lif" are marked illustrative. "kerusi roda" leads with the guide and the help answer. |
| 9.1.6 Notice semantics | **Fixed, one inconsistency** | The 2027 fare reads "Announced; applies from 1 January 2027" on the row and the overview. But the filter counts "In effect now 5 / Coming up 0", which includes that fare. |
| 9.1.8 Malay residuals | **Improved** | See weakness 7. |
| 9.1.9 Device font scaling | **Fixed** | See weakness 9. |
| 9.1.12 Moderated study with AT users | **Not started** | No session recorded anywhere in `docs/qa`. |

### The redesign's claims in this lens (`docs/design/direction.md`, critique 2, verification round nine)

| Claim | Status | Evidence |
|---|---|---|
| 4.5:1 text, including over photographs | **Confirmed in my sample** | White hero text against the 99th-percentile background pixel: 12.22 to 15.48:1 at 390 and 8.39 to 10.04:1 at 1440, light and dark, on 5 photo heroes (home en and ms, KLIA, guides, corporate). The gold accent words were not measured separately; verification's minimum is 4.85:1 across 4,480 runs. Photo credit pills are legible (screenshot 08). |
| Visible focus, orchid | **Confirmed** | `2px solid rgb(166, 21, 127)` on links and buttons. Board cards ring as a whole (screenshot 03). The level pills ring the visible label of their `sr-only` radio (05). The step-free switch rings its track (06). Stops my script flagged "no ring" were all one of these three patterns. |
| Reduced motion | **Confirmed** | Elements with a transition over 10 ms: 74 to 203 per page normally; **0** on all 5 pages with OS reduced motion and with the site's setting. Animations: 0 in both. |
| Demonstration data labelled on every view | **Confirmed on pages checked; map lists excepted** | The board has one "Demo · Simulated, not live" block per view plus the caption "Departures: 08:20 to 14:30. Demonstration data.". Queue estimates carry "Demo". The concierge's queue answer is "Demo · … not measurements". The concept banner appears on 70 of 70 loads. Exception: weakness 8. |
| Truthful, credited photography | **Confirmed** | `/en/credits` lists 30 photographs with photographer, licence, changes and source, and says "These are not Malaysia Airports' own photographs … A production site would use photography licensed by Malaysia Airports" (screenshot 13). Hero pills read, for example, "Foto: Bahnfrend, CC BY-SA 4.0". |
| High contrast and dark | **Confirmed visually** | The Malay board at 390, dark, high contrast and 125 per cent is legible, with the Demo block intact (screenshot 15). Forced colours not tested. |
| Keyboard use, no traps | **Confirmed** | Board, map, concierge, palette and flight page completed by keyboard alone. 0 traps in about 1,400 Tab stops. |
| Skip link | **Works; cramped** [verification open item 7 confirmed] | 149 x 25 px (desktop) and 215 x 25 px (Malay phone): the padding is lost when shown. It meets the 24 px minimum. |

### Other first-hand findings

- **Board by keyboard, English at 1440 and Malay at 390** (screenshot 02):
  - The skip link reaches `<main>`. Typing "Penang" / "Pulau Pinang" announces "20 flights shown" / "20 penerbangan
    ditunjukkan".
  - "Save AK 6336 to My journey" goes from `aria-pressed="false"` to `"true"`. The board itself announces no
    "Saved"; the flight page shows "Saved to My journey."
  - Enter on the row opens the flight with focus on its `h1`.
- **Map by keyboard.** Arrow keys set From and To; "Route found: about 3 minutes in 3 steps." / "Laluan ditemui:
  kira-kira 4 minit dalam 3 langkah." is announced. The step-free switch toggles `aria-checked` with Space. The
  written steps are an ordered list. 0 focused controls are obscured by sticky content at five sizes. The only flags
  are map markers partly under their own labels in the drawing.
- **Needs.** Setting "Kerusi roda" by keyboard announces "Langkah perjalanan anda kini mengambil kira: Kerusi roda."
  It adds "Aturkan bantuan dengan AirAsia … Kami belum menerbitkan tempoh notisnya".
- **404.** The text is plain, with three exits, in both languages (screenshot 14). `/en/kch/parking` says "The page
  may have moved". It never existed: Kuching parking is not published, which search says plainly.
- **Plain language.** A rough Flesch–Kincaid grade of 6.9 (help) to 9.0 (first-time guide). 24 of 193 sentences
  are over 25 words: 9 on transport and 7 each on the first-time guide and the hub.
  - Example: "Search summaries of the official taxi information list counters in the International Arrival Hall, …".
  - The English home `h1` is still the brand line "Your journey, beautifully connected." (screenshot 11). The Malay
    `h1` is the task "Semak penerbangan, rancang perjalanan anda."
- **Trust wording.**
  - The concierge signs every answer "Put together in your browser from verified content" / "daripada kandungan
    yang disahkan". The notices page says "from our verified content". Yet many cards in those answers are
    "Estimated: … a detail reported only by third parties".
  - Status lines on 5 December rest on "notices published up to 7 Oct 2026", under the heading "Services now" /
    "Perkhidmatan sekarang". This is honest, but old.
- **Larger text on the board.** At 125 per cent text on 390 x 844, the first flight row starts at y 786 (en) / 824
  (ms). That is under the bottom bar's top edge, so no flight is on the first screen.
- **Hub.** "Through your airline" and "Through the airport" both link to `#assistance-title`.

---

## Scores

Convention as before: info and commerce are scored on what exists; the other dimensions judge the design as if
production data were connected. Anchors: 3 competent major airport; 4 strong, with evidence; 5 best-in-class
reference with first-hand evidence. No dimension can reach 5 where live data is the point.

| Key | Weight | Third review (this lens) | Now | Change | Confidence | Reason |
|---|---|---|---|---|---|---|
| ui | 10% | 4.0 | **4.0** | 0 | medium | Calm, consistent and legible. Orchid rings on every stop; photo text 8.4:1 or more; dark and high contrast hold; 0 axe findings on 70 loads. Held at 4 by board times splitting under text spacing, Malay `h1` mid-word breaks at 200 per cent device text, an icon-only bar from 125 per cent, and a cramped skip link. |
| ux | 20% | 4.0 | **4.0** | 0 | medium | Assistance is a working keyboard flow in both languages ("Act now", AirAsia notice unknown). Pages are 9 to 32 per cent shorter at 125 per cent. But the hub's needs control moved further down (4,820 / 5,274 px), and at 125 per cent the board shows no flight on the first phone screen. |
| info | 15% | 3.0 | **3.0** | 0 | high | Honest by construction: "not published", status lines, Demo labels, credits. The facts an assisted traveller needs are still absent. Demonstration lifts are unmarked in the map's lists; "verified content" overstates sources the cards call third-party. |
| flight | 15% | 4.0 | **4.0** | 0 | medium | Board, filter announcement, save with `aria-pressed`, focus to the flight `h1`, delay-aware steps and one Demo block per view, all first-hand. Alerts need the page open (OOS-10); no change announcement could be tested; the board gives no "Saved" announcement. |
| mobile | 10% | 4.0 | **4.0** | 0 | medium | 0 sideways scroll on 35 phone loads and at 400 per cent. The bar survives 200 per cent device text. Concierge answers are one lead plus "Show N more". Not higher: verification records TBT 200 ms or less on 2 of 10 pages and 31 of 45 interactions over 200 ms, which hit mid-range Android users hardest. |
| nav | 10% | 4.0 | **4.5** | +0.5 | medium | Every nav defect the third review named in this lens is fixed first-hand: in-page focus, palette focus, the focus obscured by the composer, "lift" unmarked in search, plus "pharmacy" and "kuching parking". Skip link, focus to `h1`, 0 traps, 0 obscured at 400 per cent. Not 5: no screen-reader or WebKit evidence, and the map's lists still unmarked. |
| ai | 10% | 4.0 | **4.0** | 0 | medium | 9 of 11 access questions lead correctly in two languages; the Malay autogate defect is fixed; it says when it cannot book or has no live data. It misses "lift near gate C" in both languages and mixes T2 and T1 after a context carry-over. |
| commerce | 5% | 2.5 | **2.5** | 0 | low | Outside my lens; not re-examined. Nothing can be bought. |
| perf | 5% | 4.0 | **3.5** | −0.5 | low | Not measured by me (shared machine). Verification round nine shows a regression since round five: LCP over 2.5 s on 5 of 10 pages, performance 95 or more on 4 of 10, lab interactions over 200 ms in 31 of 45 runs. Reliability improved first-hand (P8). Accessibility 100 in every Lighthouse run. |
| **Weighted** | | **75.5%** | **76.0%** | **+0.5** | medium | No dimension at 5. With MAHB's accessibility facts, an AT study and the team items below, I would expect about 80 per cent (judgement). |

**Change from the third review.** The only changes are nav (+0.5) and perf (−0.5), both on evidence:

- **nav.** The focus defects that held it back are gone, and I confirmed each by keyboard.
- **perf.** The redesign's heavier, photo-led pages and slower interactions are recorded in verification round
  nine. The weight difference (nav 10 per cent, perf 5 per cent) gives the net +0.5.
- **The rest.** Several real fixes in ux, info and ai did not reach a half point. Each is matched by a gap still
  open or newly found: the hub's needs control, the map's lists, the lift intent.

---

## Strengths (measured unless marked)

1. **Keyboard and focus.**
   - The concierge, the third review's worst focus case, now has 0 obscured stops in 610. That covers 13
     situations: 10 sizes, two walks after a conversation, and 400 per cent zoom.
   - Board, map, flight page, palette and hub work by keyboard alone in English and Malay, with announcements in
     the page language ("20 penerbangan ditunjukkan", "Laluan ditemui …").
   - Focus goes to the `h1` after navigation, and to the target after in-page links and palette selections.
2. **Clean automated baseline across the redesign.** axe 0 on 70 loads (35 pages, two widths). One `h1`, the
   right `lang` and no sideways scroll on every load. 0 obscured focus at 400 per cent on four pages. Reflow holds
   at 200 and 400 per cent and under 1.4.12 spacing, with no content lost.
3. **Honest labels.**
   - Status lines carry the notices' own date and say "no live feed".
   - Queue estimates and every board view say "Demo"; the night board explains its range.
   - The concierge says "I can't book a taxi for you" and "There is no live queue data yet".
   - Missing access facts are named, with who to ask.
   - The credits page says the photographs are not MAHB's.
4. **Malay a first-timer can use.** 0 English prose outside `lang="en"` on 20 Malay pages. 0 mid-word breaks at
   360 px and 125 per cent. A task-based Malay home `h1`. Malay status messages for needs and routes. The autogate
   answer now speaks to a departing citizen with an older parent.
5. **Comfort settings work.** Reduced motion removes all motion from either source. Dark and high contrast stay
   legible over photographs and on the board. The bottom bar survives 200 per cent device text.
6. **Resilience.** No lazily loaded part can replace a page any more (0 of 28 blocked scripts).

---

## Ten most significant remaining weaknesses (this lens)

1. **The facts an assisted traveller travels on are still missing** (MAHB, airlines; OOS-07, D-04, D-07). Located
   accessible toilets, surveyed lifts, wheelchair and buggy points, accessible bays, and the step-free status of
   KLIA Ekspres, KLIA Transit, buses and taxis are all absent. So are the airport's assistance service and booking
   lead time, an accessibility contact with a response time, AirAsia, AirAsia X and Batik Air rules, and Immigration
   wording on departure autogates. The product says so plainly, but a wheelchair user flying AirAsia from T2 still
   has nothing specific to act on.
2. **No assistive-technology or WebKit evidence** (team; MAHB recruits, OOS-15). No NVDA, JAWS, VoiceOver or
   TalkBack session, no iOS Safari, no disabled participant, no forced-colours or magnifier-software check.
   Everything here is inferred from the DOM in Chromium.
3. **Slower on mid-range phones since the redesign** (team; owner for LCP) [verification round nine]. TBT is 200 ms
   or less on 2 of 10 pages; the flight page is at 466 to 500 ms; 31 of 45 interaction runs are over 200 ms (the
   header's airport switcher 288 to 480 ms); LCP is 2.89 to 3.35 s on photo-led pages. Delay hits older, anxious and
   motor-impaired users hardest, and they are more likely to have older phones.
4. **Demonstration places still unmarked in the map's own lists** (team). The map's place list shows "Lifts to
   Levels 3 and 1 · Lift", unmarked, beside "Toilets (illustrative position)". The From and To lists mark none of 7
   lifts, toilets, prayer rooms and ATMs. A step-free route is planned through lifts whose positions are invented,
   so for a wheelchair user this is the place not to guess.
5. **The concierge misses lift questions and mixes terminals** (team). "Where is the nearest lift to gate C?" and
   "Adakah lif di pintu C?" lead with the Aerotrain, with nothing about lifts or the step-free map. "Di mana tandas
   OKU di KLIA?", after a T2 question, answers for Terminal 2 and then shows a Terminal 1 counter card.
6. **The accessibility statement predates the build it describes** (team). It says "Last reviewed 22 November 2026,
   after the sixth round of fixes", but the redesign (rounds seven to nine) replaced every page afterwards. Its
   sentences held where I tested them. It now needs a dated re-check against this build, in both languages, and
   the time-split issue below.
7. **Board times split under user text spacing** (team). With WCAG 1.4.12 spacing at 390 and 360 px, 40 of 47
   times wrap inside the number ("09:0" / "0") in a 60 px column (screenshot 10); 0 at 1440. No character is lost,
   so this is not a strict 1.4.12 failure. But the departure time is the board's most important fact, and these
   users are the ones who change spacing.
8. **Larger-text residuals** (team).
   - At 200 per cent device text, three Malay `h1`s break mid-word ("penerbanga / n,", "Antarabangsa",
     "Penerbangan"; screenshot 07).
   - From 125 per cent site text the bottom bar drops its visible labels (icons only).
   - At 125 per cent no flight is on the first phone screen of the board (first row y 786 / 824).
   - The hub's own needs control has moved further down (4,820 / 5,274 px).
9. **Trust wording that overstates or confuses** (team).
   - "Put together … from verified content" / "kandungan yang disahkan" signs answers that contain cards marked
     "Estimated … reported only by third parties".
   - The notices filter counts the 2027 fare under "In effect now" while its row says "Announced; applies from 1
     January 2027".
   - "Services now" rests on notices published up to 7 October.
   - A 404 for an unpublished airport page says the page "may have moved".
10. **Malay and English copy residuals** (team; native review is MAHB's, OOS-14).
    - "ke Penang" in Malay journey steps, beside "ke Pulau Pinang" in the `h1`.
    - "penerbangan simpanan" on the concierge.
    - "kurang tiga minit" (for "kurang daripada tiga minit").
    - The English home `h1` is still the brand line, which says nothing about the task (brand owner, OOS-08).
    - 24 English sentences over 25 words on five pages.

---

## Launch blockers

### Fixable by the delivery team

1. **Assistive-technology study and WebKit.** Run the suite in WebKit on a CI runner, then a moderated study on
   phones with NVDA, VoiceOver on iOS, TalkBack and magnifier users, in English and Malay. The team runs it; MAHB
   recruits (OOS-15).
2. **Re-check and re-date the accessibility statement for this build** (weakness 6), in both languages. Add the
   time-split fix first, or state it.
3. **Mark every demonstration place in the map's place list and its From and To options** (weakness 4): lifts,
   toilets, prayer rooms, ATMs. Use the "(illustrative position)" wording search already uses.
4. **Concierge lift intent and terminal context** (weakness 5). "lift / lif / elevator" with a gate or terminal
   should lead to an honest "lift positions are not published; the map's lifts are illustrative" line and the
   step-free map. Keep the terminal of the answer and its cards the same.
5. **Mid-range phone speed** (weakness 3). Profile the airport switcher, the journey-mode switch and the flight
   page's long task, and meet the TBT budgets or record agreed ones (P1). The owner decides the LCP target on
   photo-led pages.
6. **Text spacing on the board** (weakness 7). Keep times on one line (`white-space: nowrap` on the time, or a column
   that grows with the text). Re-run with 1.4.12 spacing at 360 and 390.
7. **Copy and trust wording** (weaknesses 9, 10).
   - Replace "verified content" with "our sourced content".
   - Count announced notices under "Coming up".
   - Show a "not published for this airport" page in place of a 404 for thin airports.
   - Fix "Penang" in the Malay steps, "penerbangan yang disimpan" and "kurang daripada tiga minit".
8. **Recommended, not WCAG failures** (weakness 8).
   - Clamp `h1` sizes so 200 per cent device text cannot split a Malay word.
   - Keep short visible labels in the bottom bar at 112 and 125 per cent where they fit.
   - Bring a flight row onto the first board screen at 125 per cent.
   - Raise the hub's needs control.
   - Restore the skip links' padding.

### Dependent on MAHB data, systems or partners

1. **Located accessibility facts for KLIA T1 and T2** (OOS-07): accessible toilets, surveyed lifts, wheelchair and
   buggy points, accessible bays, and the step-free status of every transport mode. Map places for the taxi
   counter, rail entrances and e-hailing pick-up (C-08).
2. **The airport's assistance service** (what it offers, how to book, lead time), CARE chat hours, and an
   **accessibility contact with a response time** for the statement.
3. **Airline assistance rules and notice periods** for AirAsia, AirAsia X, Batik Air and the other main carriers
   (D-04).
4. **Immigration Department wording** on departure autogates for citizens and on counters for older travellers
   (D-07).
5. **Official flight and operations feeds** (OOS-01, OOS-02), with a named notices owner, so status lines can carry
   a real time. **Alert delivery** beyond an open page (OOS-10).
6. **Native Malay editorial review**, and brand and legal sign-off, including the English home line (OOS-14,
   OOS-08).
7. **Participant recruitment** for the assistive-technology study, with support for participants with access needs
   (OOS-15).

## Prototype-only versus product

**Prototype-only** (expected to go with production data; not counted against ux, flight, mobile, nav, ai or ui):

- demonstration flights, gates, check-in rows and queue times;
- the night-board window;
- illustrative map positions;
- unverified parking rates;
- the concept banner;
- the concierge's fixed knowledge file.

**Product defects** (stay after MAHB connects its data):

- the labelling of illustrative places in the map's lists;
- the concierge's lift intent and terminal context;
- the statement's date;
- the board's time column under text spacing;
- the larger-text residuals;
- interaction speed;
- the trust wording and copy residuals.

## Reproduce

Scripts and outputs are in the session scratchpad. The repository is unchanged apart from this file.

- Scripts: `/tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/r4i/`.
- Screenshots (15): `/tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/review4-inclusion/`.

| Script | What it checks |
|---|---|
| `sweep.mjs` | axe and basics, 70 loads |
| `concierge.mjs`, `ask.mjs` | Tab walks and 21 questions |
| `board3.mjs` | Keyboard board flow and "My needs" |
| `map.mjs`, `map2.mjs` | Map by keyboard |
| `hub.mjs`, `hub2.mjs` | In-page focus and the statement |
| `reflow.mjs`, `root200b.mjs` | Zoom, device text and word breaks |
| `spacing5.mjs` | 1.4.12 time wrapping |
| `misc.mjs` | Reduced motion, skip link, 404 |
| `photo.mjs` | Photo contrast |
| `resil2.mjs` | Blocked lazy scripts |
| `palette.mjs` | Ctrl+K |
| `malay.mjs`, `malay2.mjs` | Malay scan and reading |
| `pos.mjs` | Lengths and positions |
| `fk.py` | Reading level |

Run with `NODE_PATH=/opt/node-tools/node_modules node <script>` against
`TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3404`.
