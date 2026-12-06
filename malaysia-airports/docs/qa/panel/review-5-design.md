# Fifth review, after rounds ten to twelve: design director

Date: 6 December 2026. The session ran from about 17:13 to 17:28 Kuala Lumpur time (09:13 to 09:28 UTC). Reviewer: one of
the panel's independent reviewers. Lens: visual and interaction design, judged against Changi, Hamad, Dubai, Heathrow
and Schiphol. It covers hierarchy, type, motion, photography, the floor plans, phone layouts, dark mode and Malay. I
have not read the other fifth-round reviews.

## Verdict

Rounds ten to twelve made the product look more like Malaysia Airports' own, and made it more useful inside the
terminal:

- **Brand and motion.** MAHB's full-colour logo now appears in the header, and the key heroes move. They have a
  Pause button and a credit (screens 01, 02, 11, 14).
- **Corporate pages.** The leadership page opens on the board's faces (screen 08).
- **No dead ends.** Every airport and section has a page. A missing section now gets a designed coming-soon page
  instead of a 404 (screen 12).
- **Floor plans.** KLIA's two plans are the largest change. They show 318 places from MAHB's published listing, with
  lot numbers and hours, drawn as a building with zones, check-in rows, doorways, a legend and the label "Schematic
  floor plan, not to scale" (screens 05, 15).

The product is still not best in class. The new data is not used consistently across the site:

- **Shops and food.** The KLIA page still opens on "1 place to eat or drink · 7 shops · 8 places named sources
  confirm", while it links to plans holding 110 and 98 shops and restaurants.
- **Concierge.** It answers "Where is Caring Pharmacy?" with "Our sources do not publish where the pharmacy is at
  KLIA yet". The Terminal 2 plan places that pharmacy at lot S2-3-A42, marked Official, open 07:00 to 23:00.
- **Plan default.** The klia2 plan opens on Level 3A, which shows 3 places in an otherwise empty drawing (screen 10).

Most of my fourth-review design items are unchanged:

- the home hero still has seven blocks over the picture;
- the English `h1` is still "Your journey, beautifully connected.";
- the phone board shows two rows;
- the flight page's next step is still one dot-joined line;
- the four concierge misreads are unchanged.

**Rubric total: 81.5%** (judgement, medium confidence). My fourth review gave 81.0%. info rose 0.5 and ai fell 0.5.

## 1. Method

- **Build and server.** The production build in `.next` (`FHgasgMH7VP-BeyuixLIB`, not rebuilt), served by
  `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3603` in its own process group (1071). I stopped that
  group at the end. `.data/` was left alone, as instructed. I did not change source, test or configuration files, and
  ran no git command.
- **Browser.** Playwright Chromium, `chromium.launch()` with no options. Desktop 1440 x 900; phone 390 x 844 with
  `isMobile` and touch. Scale 1, time zone Asia/Kuala_Lumpur, service workers blocked, a new client address for each
  context.
- **Clock.** Every page load fixed the browser clock to 09:40 on 6 December, Kuala Lumpur time
  (`page.clock.setFixedTime`). The server clock was real.
- **Measurements.**
  - A sweep of 27 URLs in each viewport (54 loads, English and Malay): `h1` position, page height, sideways scroll and
    the number of distinct type sizes.
  - 10 concierge questions on a phone (8 in English, 2 on `/ms/concierge`), plus 2 more questions about places.
  - 11 site searches.
  - Positions of the key blocks on the home, the KLIA overview, the board, the plan and the shops page.
  - Click-to-dialog time for the header's airport switcher.
  - Video elements on the home with reduced motion.
- **Screens.** I looked at 15, in
  `/tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/review-5/design/`.
  - Desktop: 01 home, 05 Terminal 1 plan, 06 and 07 shops, 08 leadership, 09 network, 14 Malay home in dark mode,
    15 klia2 Level 3 plan.
  - Phone: 02 home, 03 board, 04 flight page, 10 Malay klia2 plan in dark mode, 11 Malay KLIA in dark mode, 12
    Kuching coming-soon page, 13 lounges.
- **Speed.** Speed and size figures come from `docs/qa/verification.md` Rounds eleven and twelve. My own timings come
  from a shared machine and are indicative only.
- **Not done.** Lighthouse, WebKit, real devices, screen reader, larger text. I did not check the leadership names
  against MAHB's site.

## 2. First-hand findings since review four

| Area | Review four (my lens) | Now |
|---|---|---|
| Page tops | `h1` x 148 desktop, x 16 phone | **Holds**: x 148 on 27 of 27 desktop loads, x 16 on 27 of 27 phone loads |
| Home hero, 1440 | Seven blocks over a photograph; brand-line English `h1` | **Unchanged**: headline, search card, "Departing now", mode pills, six tiles, notice strip, services strip, now over a moving Langkawi coast clip with credit and Pause at 853 px. Malay `h1` task-led ("Semak penerbangan, rancang perjalanan anda.") |
| Brand | Wordmark | **Better**: MAHB's full-colour logo on a white tile. In dark mode and on phones the tile reads as a sticker overhanging the header (screens 03, 10, 11, 14) |
| Terminal map | Schematic network, 284 px phone drawing, 11,290 px phone page | **Much better**: the drawing is 1142 x 647 at y 413 (desktop) and 390 x 590 at y 275 (phone). 45 names on T1 Level 5 at 1440 and 25 on a phone. Zones, check-in rows, security, legend and overflow chips ("+10 places"). Phone page 7,074 px. Still a pin board, not a rendered floor: some icons have no name, and one label runs into its neighbour ("Lifts to Levels 3 and 1"). **klia2 opens on Level 3A: 3 names** at both sizes, where Level 3 has 37 |
| Shops and food | "1 place to eat or drink · 7 shops" under a full-width photograph; caveat paragraphs | **Partly better**: PAUL Le Cafe and Kapten Batik show MAHB's lot verbatim with "Show on the floor plan"; links to "Terminal 1: 110" and "Terminal 2: 98". **The summary still reads 1 and 7, the list holds 8 cards**, "Official" appears twice per card, and on a phone the first card starts at 1,812 px |
| Lounges | Caveat paragraphs; reused photograph | **Unchanged**: "Estimated" chip, "Listed by lounge-network directories, not by the operator…" and "Not published" rows (screen 13) |
| Leadership and network | Text-led corporate pages | **Better**: six portraits in the first desktop screen; a KLIA photograph band on "Our airports" |
| Coming-soon pages | `/en/kch/parking` 404 | **Fixed**: a designed page with a Kuching photograph, a "Coming soon" pill and "What is ready now". 10 type sizes at 1440 |
| Board, phone | First row at about 650 px; two rows above the bar | **Unchanged**: the first row starts at 631 px, the bar at 785; two rows |
| Flight page | Next step as one dot-joined line | **Unchanged** for OD 1146: "Delayed: now 11:15 · Check in: Row L, counters 9-14·Check-in closes 10:30·Boarding 10:45". The boarding-pass card holds up well (screen 04) |
| KLIA overview, 1440 | "Find a flight" 481, "Services now" 1,043, notices 1,484 | **Unchanged**: 481, 1,043, 1,484 |
| Phone page lengths | Map 11,290; accessibility 10,954; transit 10,642; parking 10,118; facilities 10,034; home 8,894 | Map **7,074**; accessibility 11,045; transit 10,733; parking 10,209; facilities 10,418; home **9,571**; leadership 10,630 |
| Type sizes, 1440 | 9 on six pages | 9 on map, parking, transport, transit, help and `/en/flights`; **10 on the coming-soon page**; 6 to 8 on every phone page |
| Concierge | Lift near gate C answered with the Aerotrain (chair); Malay on the English page answered in English; pet question sent to MAHB; gate C12 opens with the Aerotrain | **All unchanged** in both languages. **New contradiction with the plans**: "Is there a pharmacy in klia2?" and "Where is Caring Pharmacy?" both get "do not publish"; "Is there a Starbucks near gate C?" opens with the Aerotrain; "Where can I eat at the satellite building?" names PAUL Le Cafe only. The pet reply still says "our verified content". Phone turns 564 to 988 px; replies in 411 to 616 ms |
| Search | "lost and found" returned "Buses and coaches" | **Fixed**: the first results are Lost & Found entries. Plan places are searchable ("pharmacy" finds Caring Pharmacy; "starbucks" finds both terminals). **New noise**: "nasi lemak" leads with four car parks |
| Dark mode and Malay | Clean | **Holds** on the Malay home (1440), Malay KLIA and the Malay klia2 plan (390). The Malay hero fits at 1440 x 900 with Pause on screen |
| Motion | None | Clips have credits and Pause. With reduced motion the home has one `video` element (I did not check whether it plays). Verification reports no clip under reduced motion. The phone clip is 300 KB [verification R12-9] |
| Switcher open, unthrottled | 160 to 221 ms | 165 to 207 ms |
| Accessibility statement | "Last reviewed 22 November 2026" | **Unchanged** |

## 3. Scores

Same scale and weights as review four. As before:

- **info** and **commerce** are scored on what exists.
- **ux**, **flight**, **mobile**, **nav**, **ai** and **ui** are scored as designed.
- **perf** rests on verification.

No dimension gets 5.

| Key | Weight | Review four (design) | **Now** | Change | Confidence | Evidence |
|---|---|---|---|---|---|---|
| ui | 10% | 4.5 | **4.5** | 0 | Medium | Better: the real logo, credited moving heroes with Pause, a building-like plan, faces on the leadership page and designed coming-soon pages. Not 5: the busiest hero in the set, the brand-line English `h1`, caveat-heavy cards ("Official" twice per shop card), a pin-board plan, the logo tile in dark mode, 9 to 10 type sizes on 7 desktop pages |
| ux | 20% | 4.5 | **4.5** | 0 | Medium | Wayfinding to 318 published places is new and strong, and 702 of 702 URLs now resolve [verification]. Against that: the shops page ignores the plans' 208 outlets, klia2 opens on an empty level, the next step is still a run-on line, phone pages run 9,500 to 11,000 px, operational state sits below the desktop fold, and there is no usability study |
| info | 15% | 3.0 | **3.5** | **+0.5** | Medium-high | KLIA now has MAHB's published listing on two plans: 172 + 145 + 1 places carrying `asPublished` (counted in the data), with lots and hours. That includes Caring Pharmacy, three prayer rooms, money changers and banks. Leadership comes from MAHB's pages. Not 4: other airports are thin (538 of 702 section pages are coming-soon pages [verification]); the site contradicts itself (shops page 8, concierge "not published"); parking rates are unverified; toilets, lifts and accessible facilities are unpublished; the statement is dated before the redesign |
| flight | 15% | 4.0 | **4.0** | 0 | Medium | The boarding-pass flight page and the Departing-now card are polished, and the board has one Demo bar. Unchanged: demonstration data, no alerts once the page is closed, two phone board rows, the run-on next step |
| mobile | 10% | 4.5 | **4.5** | 0 | Medium | Better: the phone plan fills 60 % of the screen, the map page is 7,074 px (was 11,290), clips are at most 640 px. Worse or unchanged: photo-led LCP 3.03 to 3.69 s [verification R12-8]; klia2 opens on an empty level; long pages; two board rows; concierge turns up to 988 px |
| nav | 10% | 4.5 | **4.5** | 0 | Medium | Palette and bottom bar remain the best in the set; plan places are searchable; "lost and found" is fixed; no dead URL. Not 5: "nasi lemak" leads with car parks; a deep link can leave the header on the other terminal [gallery item 22]; no assistive-technology study |
| ai | 10% | 4.5 | **4.0** | **−0.5** | Medium-high | Fast (411 to 616 ms), honest about taxis and queues, Malay answered in Malay on `/ms`. But 5 of 12 questions were misread or contradicted the site's own data: the lift at gate C (both languages), the gate C12 lead, the pharmacy, Starbucks near gate C, the Malay question on the English page, plus the pet question still sent to MAHB. The content grew and the concierge did not, so it now says "not published" about places the site publishes |
| commerce | 5% | 2.5 | **2.5** | 0 | High | Two outlets link to the plan, and the plans list 208 shops and restaurants with hours. Nothing can be bought; parking ends in a hand-off; the shops page shows 8 |
| perf | 5% | 3.5 | **3.5** | 0 | Low | [verification] TBT 200 ms or less on 12 of 12 pages in R11 (was 2 of 10). Photo-led LCP still 3.03 to 3.69 s (5 of 12 pages at 2.5 s or less). Map JS 209.4 KB, over target. Interaction latency not re-measured since round nine. No CI runner. 958 tests green on build 2 |
| **Weighted** | | **81.0%** | **81.5%** | **+0.5** | Medium | |

Arithmetic: (4.5×10 + 4.5×20 + 3.5×15 + 4.0×15 + 4.5×10 + 4.5×10 + 4.0×10 + 2.5×5 + 3.5×5) / 5 = 407.5 / 5 =
**81.5%**.

## 4. Against Heathrow and the composite

| | ui | ux | info | flight | mobile | nav | ai | commerce | perf | Weighted |
|---|---|---|---|---|---|---|---|---|---|---|
| This review | 4.5 | 4.5 | 3.5 | 4.0 | 4.5 | 4.5 | 4.0 | 2.5 | 3.5 | **81.5%** |
| Heathrow (matrix) | 3.5 | 4.0 | 4.0 | 4.5 | 4.0 | 3.5 | 4.0 | 4.5 | 3.0 | **79.0%** |
| Composite (best per dimension, MAHB excluded) | 4.0 | 4.0 | 4.5 | 4.5 | 4.0 | 4.0 | 4.0 | 4.5 | 3.5 | **83.0%** |
| MAHB today | 2.5 | 2.0 | 2.0 | 2.5 | 2.0 | 2.0 | 2.0 | 2.5 | 1.5 | **42.5%** |

- **Against Heathrow: +2.5 points.**
  - In the product's favour: ui +1.0, nav +1.0, ux, mobile and perf +0.5 each.
  - Against it: commerce −2.0, info and flight −0.5 each.
  - ai is level (it was +0.5 in review four).
- **Against the composite: −1.5 points** (review four: −2.0).
  - In the product's favour: ui, ux, mobile and nav +0.5 each.
  - Against it: info −1.0, commerce −2.0, flight −0.5.
- These are within the matrix's uncertainty of about 3 points. Six of the nine dimensions are scored as designed.
  This is judgement, not measurement.

## 5. What would lift each score

Each item below would raise **my** score on that dimension by the amount shown, if all of its parts were done and
verified on a build. Effort: **S** = up to half a day, **M** = up to two days, **L** = more. None of these items needs
MAHB systems, live feeds or invented facts. MAHB's public website may be used as a source.

### ui 4.5 → 5.0 (+0.5)

- **Home hero (S to M).** At most four blocks over the clip: the headline, search, "Departing now" and one row of
  tasks. Move the mode pills, the notice strip and the services strip below it.
- **English `h1` (S).** Make it a task, like the Malay one ("Check your flight, plan your journey"). The client can
  still choose to keep the slogan.
- **Cards (M).** One provenance line per section and one chip per card, with the detail behind "Sources". The shop
  cards currently show "Official" twice. The lounge cards' "Listed by lounge-network directories…" paragraphs move
  behind "Sources".
- **Plan labels (M).** Name every icon at the first view, or drop the unnamed ones until zoomed. Keep labels clear of
  neighbouring icons.
- **Type sizes (S).** At most 8 sizes on the map, parking, transport, transit, help, `/flights` and coming-soon pages.
- **Logo tile (S).** In the header, the white tile should sit flush with the bar on phones and in dark mode, not hang
  over it. Check MAHB's published brand guidance for a dark-background version.

### ux 4.5 → 5.0 (+0.5)

- **One directory (M).** KLIA's Shops and food page lists all 208 published outlets from the plan data. It needs
  filters for terminal, level, before or after security, category and halal, "open now" from the published hours, and
  "Show on the floor plan". The summary must not say "1 place to eat or drink" while the site holds 208.
- **Plan defaults (S).** Open each plan on its departure level (klia2 Level 3, 37 names; not Level 3A, 3). Scroll the
  current level tab into view on phones.
- **Next step (S).** Show the flight page's next step as labelled facts: status, check-in row and counters, check-in
  closes, boarding.
- **Desktop overview (S).** On KLIA's overview, put a disruption or "services now" line above the 900 px fold. Today it
  sits at 1,043 px.
- **Phone length (M).** Collapsed groups or summaries on parking (10,209 px), facilities (10,418), transit (10,733),
  accessibility (11,045) and leadership (10,630). The target is about 6,000 px.
- **Usability study (L).** For 5 I need first-hand evidence: a moderated phone study in English and Malay. The team can
  run it with its own recruits. MAHB's sign-off is listed below.

### info 3.5 → 4.0 (+0.5)

- **One source of truth (M).** Feed the 318 published places into the facilities page (pharmacy, clinic, money
  changers, banks, prayer rooms), the lounges page (lounges in MAHB's listing), the shops page and the concierge.
  Remove every "not published" line for a place the plans publish.
- **Published hours (S).** Show them on every outlet card and place card (PAUL Le Cafe 24 hours, Kapten Batik 06:00 to
  00:00, Caring Pharmacy 07:00 to 23:00).
- **Other airports (L).** Repeat the listing approach for Penang, Kota Kinabalu, Kuching and Langkawi, wherever MAHB's
  public website publishes their shop, dine and service listings. Each coming-soon section that gains real content
  becomes a page.
- **Parking and the statement (S to M).** Copy KLIA's parking tariff from MAHB's public parking page with its date, if
  it is published there. Re-check and re-date the accessibility statement for this build.

### flight 4.0 → 4.5 (+0.5)

- **Phone board (S to M).** Make its header compact: the Demo bar, time window, "Show earlier flights" and group
  header. At least four rows should show above the bar; today the first row starts at 631 px.
- **Next step (S).** Labelled facts on the flight page, shared with ux.
- **Alerts with the page closed (L).** Web push for a followed flight, including iOS home-screen web apps, driven by the
  demonstration feed's changes and labelled as simulated. With the alerts, this proves the mechanism that review four
  found missing ("alerts arrive only while the page is open"). Real alerts on real flights need MAHB's feed (below).

### mobile 4.5 → 5.0 (+0.5)

- **Speed (M).** Photo-led LCP at 2.5 s or less on phones. Use text as the largest paint, or posters of about 60 KB or
  less with the clip attached after the load.
- **Phone fixes (S to M).** The four-row board, the klia2 default level, the current level tab, and concierge turns
  of at most about 600 px (now up to 988).
- **Real devices (M).** Filmstrips on a mid-range Android and an iPhone in Safari: the home, the plan and the board.

### nav 4.5 → 5.0 (+0.5)

- **Search ranking (S).** Exact names and food terms first; "nasi lemak" should not lead with four car parks. Ignore
  stop words.
- **Deep links (S).** A link to a place sets the header to that place's terminal.
- **Assistive technology (M).** An expert pass with NVDA, VoiceOver on iOS and TalkBack over the palette, the plan
  (level tabs, place list, directions) and the board, with the findings fixed.

### ai 4.0 → 4.5 (+0.5)

- **Use the plan data (M).** Ground answers in the 318 places. "Where is Caring Pharmacy?" should give its lot, level,
  side of security and hours. "Where can I eat at the satellite building?" should list the Satellite Building outlets.
  "Starbucks near gate C" should use plan proximity and answer first.
- **Intents (S to M).**
  - The lift at gate C: an honest "lift positions are not published" plus the step-free route, in both languages.
  - Gate C12: lead with "in the Satellite Building", then the Aerotrain.
  - Reply in the language of the question.
  - Send airline-policy questions such as pets to the airline.
  - Replace "our verified content" with "our sourced content".
- **Turn length (S).** At most one lead line and two cards on a phone.

### commerce 2.5 → 3.0 (+0.5)

- **Retail directory (M).** The 208-outlet directory above, built as a shopping surface: "open now", "near your gate"
  from a saved flight and the plan, halal and category filters, and outlet pages with the published lot and hours. Add
  promotions only where MAHB's public site publishes them.

### perf 3.5 → 4.0 (+0.5)

- **Speed and CI (M).**
  - Photo-led LCP at 2.5 s or less on the five first screens.
  - The map route back under its first-load JS target.
  - Interaction latency for the switcher and the journey-mode switch measured again at 4x CPU, and brought under
    200 ms.
  - The suite running on a CI runner with WebKit.
  - Lighthouse re-measured on a host comparable with round eleven's.

### Only MAHB data, systems or partners can unlock

- **flight 4.5 to 5.0.** The official flight feed behind the provider interface, and alert delivery on real flights.
- **ux and flight.** An operations status feed and a notices owner.
- **info 4.0 to 4.5.**
  - A surveyed terminal map with toilets, lifts, escalators, accessible toilets and assistance points.
  - A concessionaire feed for all airports.
  - The airline and Immigration rules.
- **commerce 3.0 to 3.5 and above.**
  - Parking booking that accepts product, dates and a referral code.
  - Fast Track and lounge purchase.
  - Reserve and collect for duty free.
  - Referral agreements.
- **ui to 5 without caveats.** MAHB-owned photography and footage, including KLIA without the cropped winglet, and
  brand approval of the English line.
- **ux and nav at 5 with the client's confidence.** Participants recruited and the study signed off by MAHB, including
  users of assistive technology.
- **perf.** Field Core Web Vitals on Malaysian networks.

**Projection (judgement, not a score).**

- With every S and M item above: about **88%** in my lens. That means ui, mobile and nav 5.0, info 4.0, ai 4.5,
  commerce 3.0 and perf 4.0, with ux and flight unchanged.
- With the L items as well (the study, closed-page alerts, other airports): about **91.5%**.
- Each 5 would have to be confirmed first-hand on the new build.
- The largest single gain is the "one source of truth" work (M). It feeds the plans' 318 places into the shops page, the
  facilities page and the concierge. In my lens it lifts info, ai and commerce together, worth +3.0 points (1.5 + 1.0 + 0.5).
- MAHB's feeds and data are needed for the rest.
