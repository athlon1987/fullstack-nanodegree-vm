# Sixth review, after round thirteen: design director

Date: 6 December 2026. The session ran from about 22:10 to 22:45 Kuala Lumpur time (14:10 to 14:45 UTC). Reviewer: one
of the panel's independent reviewers. Lens: visual and interaction design, judged against Changi, Hamad, Dubai, Heathrow
and Schiphol. It covers hierarchy, type, motion, photography, the floor plans, phone layouts, dark mode and Malay. I
have not read the other sixth-round reviews or the other lenses' fifth reviews.

## Verdict

Round thirteen did most of what my fifth review asked for in its "one source of truth" and first-screen items:

- **Home.** The hero now carries four blocks over the clip: the headline, the search, "Departing now" and one row of
  tasks. The English `h1` is a task: "Check your flight, plan your journey." The clip is the new "KLIA and rimba" loop,
  with Pause as the hero's first control (screens 01, 02, 09).
- **One place model.** KLIA's Shops and food page is now a directory of 214 places. It says "94 places to eat or
  drink · 120 shops", has real filters and links to the plan. The facilities and lounges pages and search read the
  same places. So does the concierge, which now gives the lot, side of security and hours (screens 06, 07, 13, 14).
- **First screens.** KLIA's overview now has an operations line above the desktop fold. The klia2 plan opens on
  Level 3 (37 names, was 3). The flight page's next step is a set of labelled facts. The phone board's first row moved
  up from 631 px to 450 px (screens 03, 04, 05, 08, 10).

The product is still not best in class:

- **Visual system.** The cards are still caveat-heavy. The plan is still a pin board with some unnamed icons. Seven
  desktop pages still use 9 or 10 type sizes. The logo tile still reads as a sticker in dark mode and on phones.
- **Phones.** Pages got longer, not shorter: lounges 11,108 px, facilities 11,294 px, accessibility 11,742 px.
  Concierge turns run to 1,202 px. The operations line hides its "no live feed" basis on phones (screen 11). The
  phone downloads a larger clip.
- **Concierge.** It still misreads 2 of the 24 questions I asked.
- **No new evidence of these kinds:** no usability study, no alerts once the page is closed, and no
  assistive-technology pass.

**Rubric total: 84.5%** (judgement, medium confidence). My fifth review gave 81.5%. info, ai and commerce each rose
0.5. No dimension fell.

## 1. Method

- **Build and server.** The production build in `.next` (`kpW5LjzI8aQaHreJcviyk`, round thirteen's build 2, not
  rebuilt), served by `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3623` in its own process group. I
  stopped that group at the end. `.data/` was left alone. I changed no source, test or configuration file and ran no
  git command.
- **Browser.** Playwright Chromium, `chromium.launch()` with no options. Desktop 1440 x 900; phone 390 x 844 with
  `isMobile` and touch. Scale 1, time zone Asia/Kuala_Lumpur, service workers blocked, a new `x-e2e-client-ip` for each
  context.
- **Clock.** Every page load fixed the browser clock to 09:40 on 22 November 2026, Kuala Lumpur time
  (`page.clock.setFixedTime`). The server clock was real.
- **Measurements.** I re-ran my fifth review's scripts:
  - The 27-URL sweep in both viewports (54 loads, English and Malay): `h1` position, page height, sideways scroll and
    the number of distinct type sizes.
  - 24 concierge questions on a phone: 21 on `/en/concierge` (one of them in Malay) and 3 on `/ms/concierge`.
  - 11 site searches.
  - Block positions on the home, the KLIA overview, the board, the plans and the shops page.
  - Click-to-dialog time for the header's airport switcher.
  - The home under reduced motion.
  - Unthrottled layout shift on `/en`, `/ms`, `/en/kul` and `/ms/kul` at 1440.
  - The clamp on the operations line at 390.
  - The 214-place directory's filters and the near-gate link.
- **Screens.** I looked at 15, in
  `/tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/review-6/design/`.
  - Desktop: 01 home, 05 klia2 plan, 06 and 07 shops, 08 KLIA overview, 09 Malay home in dark mode, 15 Terminal 1 plan
    in dark mode.
  - Phone: 02 home, 03 board, 04 flight page (MH 2434), 10 Malay klia2 plan in dark mode, 11 Malay KLIA in dark mode,
    12 lounges, 13 concierge, 14 facilities.
- **Speed.** Speed and size figures come from `docs/qa/verification.md` Round thirteen, marked [verification]. My own
  timings come from a shared machine and are indicative only.
- **Not done.** Lighthouse, WebKit, real devices, screen reader, larger text (the inclusion lens covers it).
- **Disclosure.** In the sweep, `/en/kul/map?t=T2` timed out waiting for the network to go idle in both viewports
  (30 s), so it recorded no status. The same page measured normally when the script waited for `load` instead. I did
  not look into why.

## 2. First-hand findings since review five

| Area | Review five (my lens) | Now |
|---|---|---|
| Page tops | `h1` x 148 desktop, x 16 phone | **Holds** on 27 of 27 desktop loads and 26 of 27 phone loads. The phone board's `h1` is now read out but not shown (x 15) |
| Home hero, 1440 | Seven blocks over the clip; English `h1` "Your journey, beautifully connected." | **Fixed**: four blocks. The `h1` is at y 163, the search card at 316 to 458, "Departing now" at 134 to 476 and the task row at about 710 to 852. The band (modes, notices) starts at 901, the fold. Pause is at (1388, 113), the hero's first control. The credit names both the video and the photograph. The 1280 x 720 clip is slightly soft at 1440 wide |
| Home, 390 | Busy | **Better**: `h1` at 202, hero 508 px tall, the band at 541. The phone clip is `klia-rimba-phone.webm`, 516 KB on the wire, up from 300 KB [verification R13-8] |
| Brand | Logo tile reads as a sticker in dark mode and on phones | **Unchanged** (screens 09, 10, 11). At 1440 the tile is flush with the header (33 to 101), but it is still a white tile on the midnight bar |
| KLIA overview, 1440 | "Find a flight" 481, "Services now" 1,043, notices 1,484 | **Fixed for the fold**: the operations line sits at 481 to 545 and gives the service status, the next notice and "From notices published up to 7 Oct 2026; no live feed" (screen 08). After it: "Find a flight" 569, "At a glance" 934, "Services now" 1,173, notices 1,613 |
| Operations line, 390 | (new) | **Clipped**: a three-line clamp. In English, 5 lines of text show as 3; in Malay, 7 show as 3. The basis "no live feed" is hidden in both languages. In Malay the notice link is cut at "Tiada Aerotrain dari…" (screen 11) |
| Board, phone | First row 631; two rows above the bar | **Better**: first row at 450. At 09:40 on 22 November there are 3 whole rows and most of a fourth, in both languages. The fourth row ends at 796 in English and 824 in Malay; the bar starts at 785. The row is taller because a status pill wraps under "Kuala Terengganu". Two hour headings take about 70 px. The header is one row: "Updated 09:40 · Earlier · Pause" (screen 03) |
| Flight page | Next step as one dot-joined line | **Fixed**: "Your next step: Check in: Economy: Row B, counters 1-18 / Status: Delayed, now 10:45 / Check-in closes: 10:00 · Gate: B6 / Boarding: 10:15" (screen 04). Small flaw: two colons in the first line |
| Floor plans | klia2 opened on Level 3A (3 names); pin board; unnamed icons | **Default fixed**: klia2 opens on Level 3 at both sizes, with 37 names at 1440 and 13 in the phone's first view. In Malay dark mode at 390, "Aras 3" is selected and in view (screens 05, 10). Terminal 1 Level 5 still has 45 names and 1 label overlap. Some icons still have no name: I count about six icon-only pins in the first desktop screen (screen 15). The label "Lifts to Levels 3 and 1" no longer runs into its neighbour |
| Shops and food | "1 place to eat or drink · 7 shops" over 8 cards; "Official" twice | **Fixed**: "At a glance: 94 places to eat or drink · 120 shops · 208 from Malaysia Airports' listing, 5 Dec 2026"; "214 places"; "Showing 6 of 114".<br>Filters: terminal, level, near your gate (Estimated), categories with counts, "Halal certified" (published only) and "Open now" ("Hours are published for 207 of 214").<br>Each card has one "Official" chip, MAHB's location verbatim, hours, "Open now" and "Show on the floor plan". The near-P16 link shows "Showing 6 of 9".<br>Still open: two provenance lines per card (the listing line, then "Official · From Malaysia Airports Holdings Berhad and 1 more"). The page still opens on a full-width photograph, with the `h1` at 539 on desktop. The first card is at 1,285 on desktop and 1,780 on a phone (was 1,812) |
| Lounges | Caveat paragraphs | **Content better, design unchanged**: MAHB's 7 listed lounges are on the page. The cards still carry "Estimated", "Listed by lounge-network directories, not by the operator…" and "Not published: Level, who may use it and price" (9 "Not published" on the phone page; screen 12). The phone page grew from 9,202 to 11,108 px |
| Facilities | Baby care "Not published yet" while the plans publish it | **Fixed**: "Most looked for: Prayer room (surau) · 5 places; Nursing and baby care room · 4 places". Caring Pharmacy is in the page's groups. Toilets are still "Not published yet: ask at an information counter", which is honest (screen 14) |
| Phone page lengths | Map 7,074; accessibility 11,045; transit 10,733; parking 10,209; facilities 10,418; lounges 9,202; leadership 10,630; home 9,571 | Map 7,074; **accessibility 11,742; transit 10,786; parking 10,279; facilities 11,294; lounges 11,108**; leadership 10,630; home 9,574; shops 7,929 (now with 214 places). **None shorter; four longer** |
| Type sizes, 1440 | 9 on map, parking, transport, transit, help, `/flights`; 10 on the coming-soon page | **Unchanged**. The klia2 plan now has 10 at 1440 and 9 at 390 (it opens on a fuller level). Other phone pages have 6 to 8 |
| Header terminal | A deep link could leave the header on the other terminal | **Fixed**: `?t=T2` sets the header to "KLIA Terminal 2". New small problem: the header keeps "Terminal 2" on the shops page, whose bar reads "All terminals" (screens 06, 07) |
| Search | "nasi lemak" led with four car parks | **Fixed**: "nasi lemak" and "where to eat" lead with Serai Chicken Rice, Kopi Kenangan, Kopi Kita and ORIENTAL KOPI. "burger king" leads with the two terminals' Burger Kings, "pharmacy" with Caring Pharmacy, "lost and found" with Lost & Found, and "lift" with "(illustrative position)" entries |
| Concierge | 5 of 12 misread or contradicted the plans; turns 564 to 988 px; 411 to 616 ms | **22 of 24 right or honestly unanswered**, in 72 to 257 ms ("Answered on this device").<br>**Now right:** the lift at gate C in both languages (honest: "Lift positions are not published…", with the step-free route), "Di mana surau di KLIA?" answered in Malay on the English page, the pet question sent to the airline, gate C12 ("in the Satellite Building"), Caring Pharmacy with its lot, side and hours "open now", Starbucks near gate C, satellite food (5 Satellite outlets, which I checked against the data), money changers, SIM, the Calm Room, the managing director and the taxi coupon.<br>**Misses:** "Who runs Malaysia Airports?" gets the feedback website. "Is there halal food near gate P16?" gets Terminal 1's PAUL Le Cafe for a Terminal 2 gate, without saying so.<br>**Length:** turns run 433 to **1,202 px**; the lift answer is 976 px with no card. In the place card, "S2-3-A42" breaks across two lines, and "Official" appears twice (screen 13) |
| Motion | Credits and Pause; reduced motion unchecked | **Holds**: under reduced motion the home's `video` has no source, is paused and has `preload=none`, and Pause is not displayed. Switcher opens in 156 to 214 ms (was 165 to 207) |
| Layout shift, unthrottled, 1440 | (not measured) | `/en` and `/ms` 0; `/en/kul` and `/ms/kul` 0.0014. With a 4x slower CPU, verification measured `/ms/kul` 0.028 and an intermittent 0.013 to 0.017 on the Malay home [verification R13-5] |
| Accessibility statement | "Last reviewed 22 November 2026" | **Fixed**: "Last reviewed 6 December 2026, against this build after the thirteenth round of fixes" |
| Dark mode and Malay | Clean | **Hold** on the Malay home at 1440, the Malay klia2 plan at 390 and Malay KLIA at 390. The Malay hero fits at 1440 x 900, with the task row and credit on screen (screen 09) |

## 3. Scores

Same scale and weights as reviews four and five. **info** and **commerce** are scored on what exists. **ux**,
**flight**, **mobile**, **nav**, **ai** and **ui** are scored as designed. **perf** rests on verification. No dimension
gets 5.

| Key | Weight | Review five (design) | **Now** | Change | Confidence | Evidence |
|---|---|---|---|---|---|---|
| ui | 10% | 4.5 | **4.5** | 0 | Medium | **Better:** a hero now as calm as Changi's or Hamad's at 1440, a task `h1` in both languages, Pause first, a credited loop, one "Official" chip per shop card and a full plan at the first view. **Not 5:** two provenance lines per shop card, lounge caveat paragraphs, unnamed plan icons, 9 to 10 type sizes on 7 desktop pages, the logo tile in dark mode and on phones, a clipped operations line on phones, and lot codes that break mid-code |
| ux | 20% | 4.5 | **4.5** | 0 | Medium-high | **Done since review five:** the 214-place directory with terminal, level, near-gate, category, halal and open-now filters and plan links; the desktop operations line above the fold; klia2 opening on its departure level; the labelled next step. **Not 5:** no usability study, which my fifth review made the condition for 5. Phone pages got longer (lounges +1,906 px, facilities +876, accessibility +697), and the operations line hides its basis on phones |
| info | 15% | 3.5 | **4.0** | **+0.5** | Medium-high | **One source of truth, checked first-hand on five surfaces:** shops (214), facilities (surau 5, baby care 4, Caring Pharmacy), lounges (MAHB's 7), search and the concierge (lot, side and hours). Published hours are on cards, and the statement is dated 6 December. **Not 4.5:** the other airports are still mostly coming-soon sections; parking shows only the published daily maximum (RM 32), with hourly rates "not verified"; toilets, lifts and accessible toilets are unpublished; verification lists small mismatches [verification R13-9, R13-11 item 7] |
| flight | 15% | 4.0 | **4.0** | 0 | Medium | **Better:** the board's first row is at 450 (was 631), giving 3 whole rows and most of a fourth; the flight page shows labelled facts. **Not 4.5:** alerts still arrive only while the page is open (my fifth review's condition). The data is a demonstration (labelled, not penalised). A fourth whole row is not guaranteed at every time of day |
| mobile | 10% | 4.5 | **4.5** | 0 | Medium | **Better:** the board, the plan's default level with its tab in view, and a lighter hero. **Worse:** the phone clip went from 300 to 516 KB; LCP is still 3.68 s [verification R13-7]; four long pages grew; concierge turns reach 1,202 px; the operations line is clipped. The gains and losses cancel |
| nav | 10% | 4.5 | **4.5** | 0 | Medium | **Fixed:** search ranking (exact names and food first, stop words ignored) and deep links that set the header's terminal. The palette and bottom bar remain the best in the set. **Not 5:** no expert pass with assistive technology (NVDA, VoiceOver, TalkBack). The header keeps "Terminal 2" on an "All terminals" page |
| ai | 10% | 4.0 | **4.5** | **+0.5** | Medium | **Every misread from my fifth review is fixed first-hand.** Answers come from the plans' published places (327 [round13.md]), in the question's language, in 72 to 257 ms. 22 of 24 questions were right or honestly unanswered. **Not 5:** 2 misses ("Who runs Malaysia Airports?"; halal near P16 answered with a Terminal 1 outlet); turns of 433 to 1,202 px on a phone; the language check is a word list [round13.md, Open] |
| commerce | 5% | 2.5 | **3.0** | **+0.5** | High | **The directory works as a shopping surface:** 214 places, "Open now" by published hours, near your gate (Estimated, from the saved flight's gate area: "Showing 6 of 9" at P16), halal and category filters, and "Show on the floor plan". The parking links honestly say "Official parking information". **Not 3.5:** nothing can be bought, booked or reserved; places from the listing have no page of their own; there are no offers |
| perf | 5% | 3.5 | **3.5** | 0 | Low | [verification R13-7] Photo-led LCP is still 3.68 s (home), 3.14 s (KLIA) and 3.25 s (shops); the map is at 1.53 s. TBT does not compare (a slower host). The phone clip grew by 216 KB, and the shops and facilities HTML by about 12 KB gzip each. `/ms/kul` shifts 0.028 at 4x CPU. My unthrottled shift is 0 to 0.0014. Nothing improved; it holds, with downward pressure |
| **Weighted** | | **81.5%** | **84.5%** | **+3.0** | Medium | |

Arithmetic: (4.5×10 + 4.5×20 + 4.0×15 + 4.0×15 + 4.5×10 + 4.5×10 + 4.5×10 + 3.0×5 + 3.5×5) / 5 = 422.5 / 5 =
**84.5%**.

The +3.0 is exactly what my fifth review projected for the "one source of truth" work: info, ai and commerce. The
first-screen fixes were real, but they did not move ui, ux, flight or mobile, for two reasons. The condition each score
was waiting on (a study, closed-page alerts, speed, the remaining ui items) is still open. And on phones the gains were
offset by longer pages and a heavier clip.

## 4. Against Heathrow and the composite

| | ui | ux | info | flight | mobile | nav | ai | commerce | perf | Weighted |
|---|---|---|---|---|---|---|---|---|---|---|
| This review | 4.5 | 4.5 | 4.0 | 4.0 | 4.5 | 4.5 | 4.5 | 3.0 | 3.5 | **84.5%** |
| Heathrow (matrix) | 3.5 | 4.0 | 4.0 | 4.5 | 4.0 | 3.5 | 4.0 | 4.5 | 3.0 | **79.0%** |
| Composite (best per dimension, MAHB excluded) | 4.0 | 4.0 | 4.5 | 4.5 | 4.0 | 4.0 | 4.0 | 4.5 | 3.5 | **83.0%** |
| MAHB today | 2.5 | 2.0 | 2.0 | 2.5 | 2.0 | 2.0 | 2.0 | 2.5 | 1.5 | **42.5%** |

- **Against Heathrow: +5.5 points** (review five: +2.5).
  - In the product's favour: ui +1.0, nav +1.0, ux, mobile, ai and perf +0.5 each.
  - Against it: commerce −1.5, flight −0.5.
  - info is now level (it was −0.5).
- **Against the composite: +1.5 points** (review five: −1.5). This is the first time my lens puts the product above
  the best-of-each composite.
  - In the product's favour: ui, ux, mobile, nav and ai +0.5 each.
  - Against it: commerce −1.5, info and flight −0.5 each.
  - perf is level.
- **Against Haneda (77.5), Schiphol (77.0) and Changi (76.5):** +7.0, +7.5 and +8.0 points.
- These margins are within or near the matrix's uncertainty of about 3 points. Six of the nine dimensions are scored as
  designed, and the benchmark sites were scored from the outside. This is judgement, not measurement.

## 5. What still holds each score below 5

Effort: **S** = up to half a day, **M** = up to two days, **L** = more. Team items need no MAHB system, live feed or
invented fact.

### ui 4.5 (team)

- **Cards (M).** Put one provenance line per section, and keep a single chip per card. Move the listing line and the
  lounge "Listed by lounge-network directories…" paragraphs behind "Sources".
- **Plan labels (M).** Name every icon at first view, or hide unnamed icons until the plan is zoomed.
- **Type sizes (S).** At most 8 sizes on the map, parking, transport, transit, help, `/flights` and coming-soon pages.
- **Logo tile (S).** In dark mode and on phones, use a flush or dark-background version, following MAHB's brand
  guidance.
- **Small items (S).** Keep lot codes whole (`S2-3-A42`). Show "Official" once per concierge answer. Write "Check in:
  Economy, Row B" instead of the double colon.
- **MAHB.** MAHB-owned footage and photography (the 1280 x 720 loop is soft at 1440), and brand approval.

### ux 4.5 (team, then MAHB)

- **Phone length (M).** Collapse or summarise lounges (11,108 px), facilities (11,294), accessibility (11,742),
  transit (10,786), parking (10,279) and leadership (10,630), to about 6,000 px each.
- **Operations line on phones (S).** Let it wrap, or put the basis on its own line, so "no live feed" and the notice
  link are never cut [also verification R13-11 item 1].
- **Usability study (L).** A moderated phone study in English and Malay, run by the team. For the client's
  confidence, MAHB should recruit participants and sign it off.

### info 4.0 (mostly MAHB)

- **Other airports (L, team).** Use MAHB's published listings for Penang, Kota Kinabalu, Kuching and Langkawi.
- **Parking (S, team).** Copy the hourly tariff if MAHB's parking page publishes it, with its date.
- **Mismatches (S, team).** Fix the small ones verification found (R13-11 item 7).
- **MAHB.** A surveyed map with toilets, lifts and assistance points; a concessionaire feed; and the airline and
  Immigration rules.

### flight 4.0 (team, then MAHB)

- **Closed-page alerts (L, team).** Web push for a followed flight, driven by the demonstration feed and labelled as
  simulated.
- **Phone board (S, team).** Show four whole rows at any time of day: let status pills sit beside the place name, and
  shorten the hour headings.
- **MAHB.** The official flight feed, and alert delivery on real flights, for 5.

### mobile 4.5 (team)

- **Speed (M).** Phone LCP at 2.5 s or less, and the home clip back under about 300 KB.
- **Concierge turns (S).** At most about 600 px: one lead line and two cards.
- **Pages and the operations line.** The phone-length and operations-line items above.
- **Real devices (M).** Filmstrips on a mid-range Android phone and on an iPhone in Safari.

### nav 4.5 (team)

- **Assistive technology (M).** An expert pass with NVDA, VoiceOver and TalkBack over the palette, the plan and the
  board, with the findings fixed.
- **Header terminal (S).** On an "All terminals" page, the header should not keep the last terminal.

### ai 4.5 (team)

- **Intents (S).** "Who runs…" should go to leadership. A halal question about a gate should answer for that gate's
  terminal, or say that no halal status is published there.
- **Turn length (S).** The same as the mobile item.
- **Language detection (S to M).** Replace the word list with a sturdier check.

### commerce 3.0 (MAHB and partners)

- **Team (S to M).** Pages for the listing's outlets, and offers where MAHB publishes them.
- **MAHB and partners, for 3.5 and above.** Parking booking, Fast Track and lounge purchase, reserve and collect for
  duty free, and referral agreements.

### perf 3.5 (team, then MAHB)

- **Speed and CI (M, team).** Photo-led LCP at 2.5 s or less on the five first screens. Reserve the width of the
  Malay airport-time chip (0.028). Bring the map route under its JS target. Re-measure interaction latency at 4x CPU.
  Run CI with WebKit.
- **MAHB.** Field Core Web Vitals on Malaysian networks.

**Projection (judgement, not a score).**

- With every remaining team S and M item, about **88%**: ui, mobile and nav 5.0, perf 4.0, and the rest unchanged.
- Add the study (ux 5.0) and simulated closed-page alerts (flight 4.5): about **91.5%**.
- Above that needs MAHB's feeds, data and partners. Each 5 would have to be confirmed first-hand on the new build.
