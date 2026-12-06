# Sixth review: inclusion lens

Reviewer: accessibility specialist (WCAG 2.2 AA, keyboard, zoom and reflow, text spacing, reduced motion), reading as
a Malay-speaking first-time traveller and as an older or disabled traveller. Lens: accessibility, Bahasa Malaysia
quality and parity, honest labels, and resilience when scripts or connections fail.
Build: `kpW5LjzI8aQaHreJcviyk` (round thirteen, build 2) left in `.next`, served by me, not rebuilt. I read section 1
of `review-4.md`, my own `review-5-inclusion.md`, the benchmark matrix, `docs/qa/fixes/round13.md` and verification
"Round thirteen". I did not read any other sixth-review file or the other lenses' fifth-review files.

## Verdict in brief

**Weighted score: 78.5 per cent** (fifth review, this lens: 75.0; fourth 76.0). Round thirteen did most of what my
fifth review asked for, and I could confirm it first-hand:

- **Concierge (bundle A).** It now answers from the same place data as the plan and search. All 21 of review five's
  questions now lead correctly, in the language they were asked in.
- **Honest labels (bundle B).** Demonstration positions say "illustrative" in the From and To lists and in the plan's
  accessible names. The statement is re-dated in both languages. The notices count is right.
- **Larger text (bundle D).** Board times no longer wrap. Malay `h1`s no longer break. The leadership grid drops to one
  column. The bottom bar keeps its labels at 112 and 125 per cent.

ai, info and ui each rise half a point (+3.5 points in all).

Still below Heathrow (79.0), for four reasons:

- **Half of the access-task list (bundle C) is open.** The hub's needs control has not moved (4,820 / 5,274 px), the
  board's "Saved" is not announced, and the map page is still 13,406 px tall.
- **No resilience work.** The board, flight page and search are still blank without scripts.
- **New questions still find gaps.** On 20 new questions the concierge got 13 right, 1 partly right and 6 wrong. One of
  the 6 contradicts the product's own data, in both languages: "No food or drink outlets are published for KLIA
  Terminal 2".
- **The new operational line hides most of itself at larger text.** At 125 per cent on a Malay phone it shows 43 per
  cent of its text, including neither "no live feed" nor the notice link.

**Fixed since review five (first-hand)**

- **The concierge:**
  - It leads with the published place: pharmacy, money changers, Kapten Batik, McCafé, Calm Room and nursing rooms, in
    both languages.
  - The lift answer is honest: "Lift positions are not published … the lifts drawn on our floor plans are
    illustrative."
  - Pet questions go to the airline.
  - "Di mana surau di KLIA?" asked on `/en` is answered in Malay, and the answer is tagged `lang="ms"`.
  - Place cards link to the right level and place on the plan ("Show on the floor plan"). The answer is announced in a
    status region.
- **Board times:** 0 of 46 wrap under WCAG 1.4.12 spacing, at 390 and 360 px, in English and Malay (was 40 of 43).
- **Larger text:**
  - At 200 per cent device text, 0 `h1` splits on 24 pages (was 4 Malay `h1`s), and the leadership grid is one column.
  - The bottom bar keeps 5 of 5 labels at 112 and 125 per cent, at 390 and 360 px, in both languages.
  - At 125 per cent, the first flight row starts at 566 px (English) and 599 px (Malay); the bar is at 782 px (was off
    screen).
- **Honest labels:**
  - From and To mark 17 places "(illustrative position)" / "(kedudukan ilustrasi)".
  - The lift button reads "Lifts to Levels 3 and 1 (illustrative position). Lift. Level 5: departures."
  - Concierge strings say "our sourced content".
- **Statement:** "Last reviewed 6 December 2026, against this build after the thirteenth round of fixes", in both
  languages. It adds sections on moving headings and the terminal plans.
- **Notices:** "In effect now 4 · Coming up 1 · Ended 1"; the 2027 fare is counted under Coming up.
- **Hero Pause:**
  - Phone: the 5th Tab stop in English and Malay (was the 23rd in Malay).
  - 1440 px: the 19th stop, the first control after the header (was the 41st).
  - The choice still persists to the next page.
- **Flight page:** the next step is now labelled facts: "Status: Delayed, now 10:45 · Check-in closes: 10:00 · Gate:
  B6 · Boarding: 10:15". The Malay is the same ("Status: Lewat, kini 10:45 · Daftar masuk ditutup: 10:00 …").
- **klia2 plan:** opens on "Level 3: departures".
- **Malay copy:** "penerbangan simpanan" is gone.

**Unchanged (first-hand)**

- **The hub's needs control:** 4,820 px (English) and 5,274 px (Malay) at 125 per cent text on a phone.
- **The board's "Saved":** `aria-pressed` becomes true, and the live region says only "16 penerbangan ditunjukkan".
- **The map page:** 13,406 px at 1440 (the full place list).
- **Without JavaScript:**
  - The board still shows "Loading".
  - The flight page shows "Working out your next step" (Malay: "Mengira langkah seterusnya").
  - Search shows no results.
  - None of the three has a `noscript` note.
- **"Verified content":** still on the notices page ("from our verified content"; Malay "kandungan kami yang
  disahkan") and on the KLIA overview ("Only sections with verified content are shown").
- **Malay copy:** the journey still says "Penerbangan MH 2434 ke Penang …" under an `h1` "ke Pulau Pinang". "Kurang tiga
  minit" is still in 8 strings.
- **The concierge:** with a Malay page and an English question, the answer is in English (correct). "Saya di Terminal
  2." after a lift question re-answers the lift question for Terminal 2 (acceptable).

**New or newly found problems**

- **The operational line on the KLIA overview** (new in round thirteen) is clamped to 2 lines at 1024 px and 3 lines on
  phones, with no way to expand it.

  | Setting | Text visible |
  |---|---|
  | 390 px, English | 63 of 105 px |
  | 390 px, Malay | 63 of 147 px (43 per cent) |
  | 390 px, 125 per cent text | 79 of 184 px |

  In Malay at 125 per cent it stops at "Tiada notis berkuat…": the notice, its link and "tiada suapan langsung" (no
  live feed) are all hidden (screenshot 11). When the notice link gets focus, the clamp scrolls its first line out of
  view (screenshot 07). Screen readers get the full text.
- **The concierge, on 20 new questions** (none from the team's 40-question set): 13 right, 1 partly right, 6 wrong.
  - "Is there halal food after security at klia2?", "Is there halal food at klia2?" and "Ada makanan halal di klia2?"
    all get "No food or drink outlets are published for KLIA Terminal 2". The shops and food directory lists Terminal
    2 places to eat with their locations and hours; only their halal status is unpublished. This is the review-five
    failure in a new place.
  - "I am deaf. How will I know when my flight is boarding?" gets "Here is what our sources say about assistance." and
    contacts, with no content. After an autism question earlier in the same conversation, it got "Medicines are allowed
    in cabin baggage…".
  - "Saya pekak. Bagaimana saya tahu bila pintu berlepas dibuka?" gets "Pintu biasanya ditutup sebelum waktu
    berlepas" ("Gates usually close before departure").
  - "Ada kedai ubat di klia2?" and "Ubat sakit kepala boleh beli di mana di klia2?" (everyday Malay for a pharmacy)
    get "cannot answer". In search, "kedai ubat" gives 107 results led by "Airside Shop".
  - "Can I take my power bank on the plane?" goes to MAHB's group line. The Malay question gets Malaysia Airlines'
    dated rule.
- **Larger text, outside headings:**
  - **The Flights hub's airport cards** split names mid-word at the site's own 125 per cent setting: 4 words at 390 px
    and 7 at 360, in both languages ("Kinabalu", "Terengganu", "Sandakan", "antarabangsa"). At 200 per cent device
    text the name column is 25 px wide: one letter per line (screenshot 02).
  - At 200 per cent device text:
    - The Malay home's journey-mode labels overlap ("Berlepas" under the first pill, "Transit" over "Menjemput"), and
      the Kota Kinabalu card splits "Semenanjun/g" (screenshot 04).
    - The leadership committee lists split names ("Hamda/n", "Michae/l", "McGhe/e"; screenshot 03).
    - Help questions split ("kehilanga/n", "Bagaiman/a"; screenshot 05).
  - Was this already in review five? The Flights hub card is a link styled as a title, which my fifth-review scan
    (`h1` to `h3`) did not cover, so I cannot say whether it is new.
- **Shops and food, "Show 24 more":** it adds 24 cards (6 → 30 shown) and keeps focus on the button. Nothing announces
  the change: "Showing 30 of 114" is not in a live region.
- **Weight on phones:** the home clip a phone downloads grew from 300 to 516 KB [R13-8]. Data Saver and reduced motion
  still fetch none (checked).

This is not ready for public launch. In my lens a closed KLIA pilot is acceptable once the operational line wraps, the
halal answer agrees with the directory, and participants with access needs are recruited. The MAHB conditions (P6,
P7) and CI (P1) still apply.

---

## What I ran

- **Session.** 6 December 2026, 14:46 to 15:07 UTC (22:46 to 23:07 in Kuala Lumpur).
  - Browser clock: fixed to **09:40 on 22 November 2026, Kuala Lumpur time**, for every load.
  - Notices: a second check at review five's time (17:31 on 6 December).
  - The server clock was real.
- **Server.** `TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3624`, in its own process group (24856),
  which I stopped at the end. I left `.data/` in place because it is shared. I made no change to code, ran no build
  and ran no git command.
- **Browser.** Playwright Chromium (`chromium.launch()`), a fresh context per load, a unique `x-e2e-client-ip` per
  context, time zone Asia/Kuala_Lumpur, 1440 x 900 and 390 x 844 (360 x 780 where named), English and Malay, light and
  dark.
- **Checks:**
  1. **axe-core 4.14.1** (WCAG 2.0 to 2.2 A and AA), plus `h1`, `lang` and sideways scroll, on **72 loads**: 36 URLs
     at two widths, a third of them dark. The URLs include the home, the KLIA overview, the board, a flight page, both
     plans, shops and food (including "near gate P16"), facilities, lounges, parking, statement, guide, concierge,
     notices, leadership, search, coming-soon, journey, help and the 404s.
  2. **Keyboard walks** with the obscured-focus test from review four, about **700 Tab stops**:
     - the phone board, 45 stops;
     - the home at 1440 and 390, 40 each;
     - the phone shops and food page, 45;
     - the phone KLIA overview, 40;
     - the facilities page at 1440, 40;
     - 10 pages at 400 per cent, 30 each;
     - the concierge after a place answer, 60 stops at 1152 x 720 and 60 on a Malay phone.
  3. **Keyboard tasks:**
     - the board: skip link, filter, save and open, in both languages;
     - the plan's roving focus on T1 and T2;
     - "Show 24 more" on shops and food;
     - the hero Pause: its Tab position, whether the choice persists, reduced motion and Save-Data.
  4. **48 concierge questions:**
     - review five's 21;
     - **20 new ones** about access and places, in both languages;
     - 7 asked again in a fresh context.
  5. **9 searches**: pharmacy, farmasi, kedai ubat, halal, lift, accessible toilet, calm room, kerusi roda,
     wheelchair.
  6. **Reflow and text size:**
     - reflow at 400 per cent (320 x 256) on 10 pages;
     - WCAG 1.4.12 spacing on the board (390 and 360, both languages) and on 10 pages at 390;
     - 200 per cent device text, injected before load, on **24 pages**, with a scan that leaves out hidden and
       screen-reader-only text;
     - the site's own 112 and 125 per cent settings (bar, board, needs control, mid-word scan on 7 pages at 360 and
       390).
  7. **JavaScript disabled** on 15 pages.
  8. **Malay pages:** an English-prose scan of 16 of them; the Malay flight page and journey read.
  9. **Forced colours** (Chromium emulation) on the phone board.
  10. **13 screenshots** looked at (`shots/`).
- **Taken from verification** rather than measured: Lighthouse and LCP (R13-7), video bytes (R13-8) and CLS (R13-5).
  Other reviewers were running on this machine.
- **Not done.** No physical screen reader, no WebKit or iOS, no real phone, no participants, no magnifier software, no
  timing.

---

## Fifth-review items, re-checked

| Item (review five) | Now | First-hand evidence |
|---|---|---|
| Concierge agrees with the plan and search (A) | **Fixed for the reported set; not general** | The 21 questions all lead correctly. Caring Pharmacy has the same lot, S2-3-A42, in search, the concierge and the plan link (`?t=T2&level=L3&poi=caring-pharmacy-s2-3-a42`). New: the halal answer for Terminal 2 contradicts the directory. |
| Lift, language, pet, terminal carry-over (A) | **Fixed** | Lift: "not published … illustrative", in both languages. A Malay question on `/en` gets a Malay answer with `lang="ms"`. Pet: "ask your airline". "Di mana tandas OKU di KLIA?" after a Terminal 2 turn stays on Terminal 2. |
| "(illustrative position)" in From and To and in the plan's names (B) | **Fixed** | 17 options marked in both languages; the lift's accessible name says "(illustrative position)". |
| "Verified content" (B) | **Partly fixed** | Gone from the concierge. Still on the notices page in both languages and on the KLIA overview. |
| Notices under "Coming up" (B) | **Fixed** | "In effect now 4 · Coming up 1 · Ended 1"; Malay "Berkuat kuasa sekarang 4 · Akan datang 1". |
| Statement re-checked and re-dated (B) | **Fixed** | "6 December 2026, against this build after the thirteenth round of fixes" / "6 Disember 2026 … pusingan pembaikan ketiga belas"; Pause and illustrative positions covered. |
| Published access facilities transcribed (B) | **Improved** | The facilities page lists 78 published services (baby care "4 places", clinics, Calm Rooms, charging). Accessible toilets are still "not published yet", which is honest. |
| A flight row on the first board screen at 125 per cent (C) | **Fixed** | 566 px (English) and 599 px (Malay), bar at 782 (screenshot 10). At 100 per cent: 4 rows above the bar. |
| The hub's needs control near the top (C) | **Unchanged** | 4,820 / 5,274 px at 125 per cent. On the flight page: 2,368 / 2,648 px (MH 2434). |
| The map page's list collapsed (C) | **Unchanged** | 13,406 px at 1440. |
| Pause first in the hero (C) | **Fixed** | Stop 5 on phones, stop 19 at 1440 (the first after the header). |
| "Saved to My journey" announced (C) | **Unchanged** | The live region gives only the count. |
| The flight page's next step as labelled facts (C) | **Fixed** | "Status: Delayed, now 10:45", "Check-in closes: 10:00", "Gate: B6", "Boarding: 10:15" (screenshot 12). |
| Board times under 1.4.12 (D) | **Fixed** | 0 of 46 wrap (390, 360; English and Malay); 0 city names split. |
| `h1` and names at 200 per cent text (D) | **Mostly fixed** | 0 `h1` splits on 24 pages. Still split: the Flights hub cards (one letter per line), committee names on leadership, help questions, journey-mode labels overlapping on the Malay home. |
| Leadership grid at large text (D) | **Fixed** | One column at 200 per cent. |
| Bar labels at 112 and 125 per cent (D) | **Fixed** | "Utama, Penerbangan, Carian, Perjalanan, Menu" visible at 360 and 390, none overflowing. |
| Board and flight page server-rendered without scripts (E) | **Unchanged** | "Loading" and "Working out your next step", with no `noscript`. |
| Status-change announcement for a saved flight (E) | **Not started** | |
| LCP 2.5 s or less on phones (F) | **Not met** | Home 3.22 to 3.68 s [round13, R13-7]. |
| Search without scripts (G) | **Unchanged** | `/en/search?q=pharmacy`: 136 characters, no results. |
| WebKit and AT pass (G) | **Not started** | |
| Outlet hours on cards (I) | **Done** | "06:00 to 00:00, open now by the published hours"; "Open 24 hours"; "Hours not published". |
| Moderated study with AT users | **Not started** | No session is recorded in `docs/qa`. |

## Round thirteen, in this lens

| Feature | Verdict | First-hand evidence |
|---|---|---|
| **Concierge grounded in the place model** | **Large gain; holes remain** | 21 of 21 of review five's questions lead correctly. Answers are announced ("Answer: Caring Pharmacy is in KLIA Terminal 2 …"), and the card's plan link opens Level 3 with the place's details. 0 obscured focus in 120 stops. New questions: 13 of 20 right. Misses: halal at Terminal 2 (contradiction), deaf passengers (both languages), "kedai ubat", power bank in English. |
| **Shops and food as the full directory** (214) | **Good** | Server-rendered (4,569 characters without scripts). Groups of 6 with "Show 24 more". The phone page is 7,929 px (English) and 8,510 (Malay). 0 axe violations. 0 untagged English prose in Malay. "Show more" keeps focus but announces nothing. |
| **Facilities: 78 published services** | **Good** | In `<details>` groups. 0 obscured in 40 stops at 1440. 11,294 px at 390. |
| **Operational line** | **Honest at 1440; hidden at larger text** | Clamped with no way to expand (verdict above). At 1440 it fits on one line, including "no live feed". |
| **Four-block home hero** | **Calmer** | At 1440 there are 4 blocks over the clip, and the Pause is in the hero's corner (screenshot 08). Malay, dark and high contrast are legible (screenshot 09). |
| **"KLIA and rimba" clip** | **Meets 2.2.2** | Muted, `aria-hidden`, `tabindex=-1`. Pause becomes "Play", and the choice persists. Under reduced motion: no video request, no running animation, no Pause. Under Save-Data: no video request, and the poster drifts with its Pause. |
| **Phone board** | **Strong** | 4 rows on the first screen. Times never wrap. The focus ring shows on the row (screenshot 06) and in forced colours (screenshot 13). |
| **Malay parity** | **Strong** | 0 untagged English prose on 16 Malay pages, including the directory, near-gate, facilities, lounges, parking, flight page, notices, journey, search and help. Answers carry `lang` when the language differs from the page. |

---

## Scores

Convention as in reviews four and five: info and commerce are scored on what exists. The other dimensions judge the
design as if production data were connected. Demonstration data is not penalised for being simulated.

| Key | Weight | Review five (this lens) | **Now** | Change | Confidence | Evidence |
|---|---|---|---|---|---|---|
| ui | 10% | 4.0 | **4.5** | **+0.5** | medium | All four of bundle D's holds are fixed first-hand: board times, Malay `h1`s, the leadership grid, bar labels at 112 and 125 per cent. The home hero is calmer. axe 0 on 72 loads. Dark, high contrast and forced colours hold. Not 5: the Flights hub cards split names at the site's own 125 per cent and go one letter per line at 200 per cent; Malay mode labels overlap at 200 per cent; the operational line is clamped. |
| ux | 20% | 4.0 | **4.0** | 0 | medium | Up: a flight row at 125 per cent, Pause first, labelled next-step facts, a findable directory. Held by: the hub's needs control at 4,820 / 5,274 px; no "Saved" announcement; the map page at 13,406 px; the operational line hides its notice and basis at larger text. Half of bundle C is done, so the score does not move. |
| info | 15% | 3.0 | **3.5** | **+0.5** | medium | One place model across the plan, directory, facilities, search and concierge: 21 of 21 reported questions agree, and Caring Pharmacy has the same lot everywhere. Illustrative positions are marked in lists and names. The statement is current in both languages. Notices are counted right. 78 published services and 214 outlets with hours and sources. Held by: the halal answer for Terminal 2 contradicts the directory; "verified content" remains on notices and the overview; "no live feed" is hidden below 1440 at larger text; the located access facts are still unpublished (MAHB). |
| flight | 15% | 4.0 | **4.0** | 0 | medium | Up: the phone board shows 4 rows; times never wrap; labelled facts in both languages; the keyboard flow works in Malay (skip link to `MAIN`, filter announced, focus to "MH 2436 ke Pulau Pinang"). Held by: no "Saved" announcement; the board and flight page are blank without scripts; no status-change announcement; alerts need the page open (MAHB). |
| mobile | 10% | 4.0 | **4.0** | 0 | medium | Up: bar labels at larger text, the board's first screen, Pause at stop 5, 0 sideways scroll on 36 phone loads and at 400 per cent. Held by: photo-led LCP 3.22 to 3.68 s [round13, R13-7]; the home clip a phone downloads grew from 300 to 516 KB [R13-8]; the operational line clamp; the Flights hub at 125 per cent; interaction latency not re-measured. |
| nav | 10% | 4.5 | **4.5** | 0 | medium | Plan roving focus works on both terminals; the concierge's place cards open the plan at the place; 0 obscured in about 700 stops; 0 traps; From and To now marked. Not 5: no screen-reader or WebKit evidence; search is blank without scripts; "kedai ubat" leads with "Airside Shop". |
| ai | 10% | 3.5 | **4.0** | **+0.5** | medium | Bundle A is verified: review five's 21 questions are all answered from the published places, in the asker's language, with one terminal per answer and a plan link. On 20 new questions: 13 right, 1 partly right, 6 wrong, including a contradiction of the directory (halal at Terminal 2, in both languages) and an access question it cannot handle (deaf passengers and boarding). Back to the fourth review's level, not above it. |
| commerce | 5% | 2.5 | **2.5** | 0 | low | Outside my lens. Outlet cards now carry published hours and "Open now". Parking links honestly say "Official parking information". Nothing can be bought; no demonstration of a pre-filled hand-off. |
| perf | 5% | 3.5 | **3.5** | 0 | low | Not measured by me. LCP is still over 2.5 s, and the home transfers 224 KiB more [R13-7]. The board, flight page and search are blank without scripts. Accessibility 100 in all 12 Lighthouse runs [R13-7]. |
| **Weighted** | | **75.0%** | **78.5%** | **+3.5** | medium | (4.5x10 + 4.0x20 + 3.5x15 + 4.0x15 + 4.0x10 + 4.5x10 + 4.0x10 + 2.5x5 + 3.5x5) / 5 = 392.5 / 5 |

**Change from review five: +3.5 points.**

- **ai +0.5.** The concierge now answers from the published places (bundle A).
- **info +0.5.** One fact gives one answer, and the labels are honest (bundle B, all but "verified content" on
  notices).
- **ui +0.5.** The larger-text work (bundle D) is done where I had named it.
- **No change elsewhere.** ux, flight and mobile each had half their bundle done or none.
- **Nothing fell.** New defects (the clamped operational line, the halal contradiction, the Flights hub at 125 per
  cent) hold the risen scores at 4.0 to 4.5. Nothing got worse enough to lower a score.

### Against Heathrow and the composite

| | ui | ux | info | flight | mobile | nav | ai | commerce | perf | Weighted |
|---|---|---|---|---|---|---|---|---|---|---|
| This lens | 4.5 | 4.0 | 3.5 | 4.0 | 4.0 | 4.5 | 4.0 | 2.5 | 3.5 | **78.5%** |
| Heathrow (matrix) | 3.5 | 4.0 | 4.0 | 4.5 | 4.0 | 3.5 | 4.0 | 4.5 | 3.0 | **79.0%** |
| Composite (best non-MAHB per dimension) | 4.0 | 4.0 | 4.5 | 4.5 | 4.0 | 4.0 | 4.0 | 4.5 | 3.5 | **83.0%** |
| MAHB today | 2.5 | 2.0 | 2.0 | 2.5 | 2.0 | 2.0 | 2.0 | 2.5 | 1.5 | 42.5% |

- **Against Heathrow: −0.5 points** (was −4.0).
  - In the product's favour: ui +2.0, nav +2.0, perf +0.5.
  - Against: commerce −2.0, info −1.5, flight −1.5.
- **Against the composite: −4.5 points** (was −8.0).
  - In the product's favour: ui +1.0, nav +1.0.
  - Against: info −3.0, commerce −2.0, flight −1.5.
- **Against the rest of the matrix.** In this lens the product is now ahead of Haneda (77.5), Schiphol (77.0), Changi
  and Istanbul (76.5), and within the matrix's uncertainty of Heathrow.

---

## What still holds each score below 5

Gains are the rise in **my** score on that dimension. Effort: **S** = up to half a day, **M** = up to two days,
**L** = more. **Team** = inside the prototype, with no MAHB systems, no live feeds and no invented facts. **MAHB** =
needs MAHB's data, systems, partners or participants.

**Shortest route past Heathrow in this lens: C2 + D2 + A2**, about 3 to 5 days of team work. C2 and A2 give +3.0
points (81.5 per cent); D2 keeps ui at 4.5.

| Bundle | Dimension | What is left | Who | Effort | Gain |
|---|---|---|---|---|---|
| **C2** | ux 4.0 → 4.5 | <ul><li>The hub's needs control within the first 1,500 px at 125 per cent.</li><li>"Saved to My journey" announced on the board (and "Removed").</li><li>The map page's place list collapsed by category (about 6,000 px at 1440).</li><li>The operational line wraps instead of clamping (reserve its height for the longest language), or puts its basis on its own line.</li><li>"Show N more" moves focus to the first new card and announces "Showing 30 of 114".</li></ul> | Team | M | +0.5 (+2.0 weighted) |
| **D2** | ui (secure 4.5) and mobile | <ul><li>The Flights hub cards: the name above the code badge from about 125 per cent (a container query), so no name splits.</li><li>The home's journey modes wrap to two rows at large text.</li><li>Committee lists as one column at large text.</li><li>Help questions with room for the chevron.</li><li>Re-run the 200 per cent scan on all text, not only headings, on 24 pages and both languages.</li></ul> | Team | S | Keeps ui at 4.5; part of mobile 4.5 |
| **A2** | ai 4.0 → 4.5 | <ul><li>Halal questions answer from the directory ("these places are published; their halal status is not, except PAUL Le Cafe's").</li><li>Malay synonyms: "kedai ubat", "ubat"; "bilik solat" checked too.</li><li>An access intent for deaf and hard-of-hearing travellers: boarding cues, the airline app, the Butterfly lanyard, telling the gate staff.</li><li>Airline-policy routing for power banks in English, as in Malay.</li><li>Grow the regression set with 20 questions written by someone outside the team, and keep it failing-first.</li></ul> | Team | M | +0.5 (+1.0 weighted) |
| B2 | info 3.5 → 4.0 (team part) | <ul><li>"Our sourced content" on notices and the KLIA overview, both languages.</li><li>"Ke Pulau Pinang" in the journey.</li><li>"Kurang daripada tiga minit".</li><li>A cross-surface test that also covers dining attributes (halal) and facility kinds, not only locations.</li></ul> | Team | S | Part of +0.5 |
| E | flight 4.0 → 4.5 | <ul><li>Server-render the board's first window (demonstration data, labelled) and the flight page's facts, with a `noscript` line.</li><li>A polite announcement when a saved flight's status or gate changes, testable on demonstration data.</li></ul> | Team | M | +0.5 (+1.5 weighted) |
| F | mobile 4.0 → 4.5 | <ul><li>Home LCP to 2.5 s or less on phones.</li><li>Interaction latency re-measured at 4x CPU.</li><li>A lighter phone clip (back towards 300 KB).</li><li>D2.</li></ul> | Team, then MAHB footage | M to L | +0.5 (+1.0 weighted) |
| G | nav 4.5 → 5.0 | <ul><li>Search results server-rendered for `?q=`.</li><li>The e2e and axe suites in WebKit.</li><li>A documented NVDA, VoiceOver iOS and TalkBack pass over the board, plan, concierge and needs, with fixes.</li><li>A moderated study with disabled participants.</li></ul> | Team, then MAHB (study) | L | +0.5 (+1.0 weighted) |
| H | perf 3.5 → 4.0 | <ul><li>F and E.</li><li>CI with the speed budgets running (P1).</li></ul> | Team | M to L | +0.5 (+0.5 weighted) |
| I | commerce 2.5 → 3.0 | <ul><li>A labelled, accessible demonstration of a pre-filled parking or Fast Track hand-off.</li><li>Real booking needs MAHB.</li></ul> | Team, then MAHB | L | +0.5 (+0.5 weighted) |

**What only MAHB, its partners or government can unlock**

- **info toward 4.0 and beyond.** Located accessibility facts for Terminals 1 and 2:
  - accessible toilets, surveyed lifts, wheelchair points, accessible bays;
  - step-free status of KLIA Ekspres, KLIA Transit, buses and taxis;
  - the assistance service and its booking lead time;
  - an accessibility contact with a response time;
  - AirAsia, AirAsia X and Batik Air assistance rules;
  - the halal certification status of each outlet;
  - Immigration's wording on departure autogates for citizens and older travellers.
- **flight 4.5 and beyond.** The official flight feed (P6), and alerts by web push and e-mail.
- **nav 5.0, fully.** A moderated study with disabled participants that MAHB recruits and supports (OOS-15).
- **commerce.** Booking, tariffs and referral agreements.
- **mobile and perf.** Field Core Web Vitals on mid-range Android over Malaysian networks; lighter MAHB-owned footage.
- **Malay.** Native editorial review (OOS-14).

---

## Reproduce

Scripts are in `/tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/review-6/inclusion/`
and screenshots in its `shots/` folder. Run each with `NODE_PATH=/opt/node-tools/node_modules node <script>` against
`TRUSTED_CLIENT_IP_HEADER=x-e2e-client-ip npx next start -p 3624`.

| Script | What it checks |
|---|---|
| `sweep.mjs` | axe and basics on 72 loads |
| `resid.mjs` | notices, the board under 1.4.12, a first 200 per cent pass, 112 and 125 per cent bar and board, needs control |
| `r200.mjs`, `r200shot.mjs`, `t125.mjs` | mid-word splits at 200 per cent device text (24 pages) and at 125 per cent site text; screenshots 01 to 05 |
| `ask.mjs` (with `SETS`) | the 48 concierge questions |
| `misc.mjs`, `misc2.mjs` | search, statement, notices, skip link, From and To, "verified" wording |
| `hero.mjs` | Pause position, persistence, reduced motion, Save-Data |
| `board.mjs`, `focus.mjs`, `cfocus.mjs` | the board by keyboard, labelled facts, obscured-focus walks, concierge focus and plan link |
| `dir.mjs`, `dir2.mjs` | page heights, "Show more", plan roving focus |
| `ops2.mjs` | the operational line's clamp |
| `reflow.mjs` | 400 per cent and 1.4.12 on 10 pages |
| `nojs.mjs` | JavaScript disabled |
| `malay.mjs`, `journey.mjs` | English prose on Malay pages; Malay flight page and journey |
| `shots.mjs` | screenshots 08 to 13, forced colours |
