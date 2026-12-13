# Round 15 audit 2 of 3: the airport hub and every airport section

Auditor 2 of 3. Scope: the airport overview (hub) and its sections at KLIA (`kul`), one small airport (Penang, `pen`, with a look at Kota Kinabalu, `bki`) and one "coming soon" airport (Pangkor, `pkg`). Also the airport sub-navigation (desktop tabs) and the phone "Sections" panel. The global shell and home page are in `audit-shell-home.md` (auditor 1). This file covers the shell only where it affects airport pages.

The owner's request this round: the site feels busy and it is hard to know where to go. They want three things. Really remove what is unnecessary. Let a passenger see all the sections at a glance before making the next choice. Keep the site complete.

## How this was measured

- The production build of HEAD `93494fd` was already running at `http://localhost:3702`. I drove it with Playwright (Chromium), with no build and no server changes. The demo clock read Sunday 13 December 2026, about 21:45 to 22:20 airport time (MYT).
- Phone: 390 × 844, `isMobile`, `hasTouch`. Desktop: 1440 × 900. Device scale factor 1. English throughout; Malay spot-checks are in section 5.
- **Page height** is `document.documentElement.scrollHeight` after load (`networkidle`) and a slow scroll to the bottom, which fires the reveal animations and the board's seamless loading. A "screen" is one phone viewport, 844 px.
- **Block heights** are `getBoundingClientRect().height` at 390 px.
- **First screen** means the first viewport at scroll 0. On phones that includes the fixed bottom bar (59 px), so only 785 px show page content.
- **Distinct choices**: every visible link, button, input, select, `summary` or tab, counted once per unique destination (links) or label (buttons). Hidden items do not count: closed `<details>` content, closed menus and dialogs. "Raw" means every control, including repeats such as thirteen "1 source" toggles that share one label.
- **Small print** was counted on the text of visible elements in `<main>` (phone): provenance badges (Official / Estimated / Suggestion / Demo), "Sources" toggles, "As of" dates, demo and simulated notes, "Not published / not verified" lines, photo credits, "unless marked otherwise" lines, gap links and legend blocks.
- Scripts, raw JSON and every screenshot are in `S = /tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/r15/audit-airport/`. Full-page PNGs are `S/<page>-<phone|desktop>.png`. Contact sheets for viewing are `S/sheets/<page>-<vp>-s<n>.jpg`, with phone pages cut into 1,688 px columns. Navigation captures are in `S/nav/`. Measurement data: `S/results.json`, `S/tree.json`, `S/counts.json`, `S/sections.json`, `S/smallprint.json`, `S/nav/nav.json`.
- The flight detail pages depend on the clock. The page measured is **AK 6336 to Penang, 07:00 tomorrow, Scheduled** (`/en/kul/flights/ak6336-20261214-d`), with all steps still ahead. The variant is **MH 2072 to London, 22:30 tonight, Boarding** (`/en/kul/flights/mh2072-20261213-d`), an international flight with every step shown. The first row of the board at the start of the audit was D7 101 (Osaka). That flight departed during the audit, and its page shrank from 8,338 to 4,868 px.

---

## 0. The findings that matter most

1. **Airport pages are 6 to 38 phone screens long.** The KLIA hub is 9,591 px (11.4 screens), and the 11 KLIA pages audited (hub included) total about **123,300 px, roughly 146 phone screens**. Shops and food alone is 32,109 px (38 screens) because all 214 shop tiles render at once. Facilities is 12,712 px (15 screens), Transit 11,921, Lounges 11,645.
2. **The hub says "here are the sections" three times, then shows a board.** "At a glance" has 4 tiles, "Explore KLIA" has 4 photo tiles, and "What do you need at KLIA?" has 4 task buttons that reorder 6 tiles. The departures preview adds another way into Flights. On the phone hub the **KLIA flights board is offered 7 times**: search, tab, glance tile, Explore tile, task tile, "Open the full board" and the bottom bar. Shops and food is offered 4 times. Yet **no single block on the hub lists all 9 sections**. Only the tab strip does, and on phones it sits below the hero at y = 1,040 and shows about 3.5 of its 9 pills.
3. **The phone "Sections" panel already works the way the owner asked** (`S/nav/phoneSectionsKul.png`). One tap opens all 9 sections as a 2-column grid with icons, plus the terminal switch and "All airports": 13 choices, all on one screen. It appears only on section pages, though. The hub, where a passenger lands first, has no Sections button.
4. **There are no menus that open.** The desktop main nav is 6 plain links. With no airport chosen they go to national pages. With an airport chosen, 4 of them go into the airport, and "At the airport" lands on *Facilities*, not on the airport overview. **The airport overview, Terminal map, Parking, Lounges and Transit have no global nav entry at all.** From the home page, a fresh visitor needs **3 taps** to reach any KLIA section other than the board, and on every national hub page the KLIA link sits 1.3 to 1.6 screens down (y = 1,106 to 1,376 on phone).
5. **The footer is not a directory of the airport.** It is 1,818 px on phones (2.2 screens; 39 % of the outlet page) with 22 links: All airports, Plan your journey, My journey, notices, help, corporate, legal and contacts. It has no Flights, Map, Facilities, Transport, Parking, Shops, Lounges or Transit link for any airport.
6. **Chrome stacks up before the content.** Desktop section pages carry five horizontal bars before the page: alert 44, prototype bar 33, header 68, airport band 53 and section tabs 49, which is **247 px (27 % of the screen)**. The heading starts about 590 px down, after a 220 px photo band. On phones the bars take 202 px plus the 59 px bottom bar, **31 % of the screen**, on every section page. On desktop section pages Flights, Facilities, Shops and Transport each appear twice above the fold: once in the header and once in the tabs.
7. **The same content is printed in several places.**
   - The "Changing terminals means leaving the secure area" warning and the train and shuttle cards are identical on Transport and Transit.
   - Lounges lists the same lounges twice on one page: curated cards, then "Lounges and rest Malaysia Airports lists", whose cards even say "Also described above". The same lounges appear a third time on Facilities and a fourth time on Transit.
   - Facilities lists the same kinds twice: 22 cards, then 78 places in 16 accordions.
   - The taxi scam warning appears 3 times on Transport.
   - Each car park's rates and its "Rates not verified" note appear 3 times on Parking.
8. **"Not published" text crowds out what is known.** Visible "not published / not verified / not confirmed" lines: Facilities 33, Lounges 29 (every lounge says "Access rules not published" and "Price: Not published"), Parking 16, Transport 12, Map 10, and the Penang map 40.
9. **Small print is everywhere.** Each section page carries 3 to 23 badges, up to 14 "Sources" toggles and up to 9 "As of" dates. Most pages also have a legend block ("How to read this guidance", "How sure we are", "What the sources tell us") and a "What we have not verified" block. Every page opens with two lines of disclaimer: the example alert with a Demo badge, and "Concept prototype, not official". Section pages add a photo credit.
10. **Thin airports are long pages about missing content.**
    - The Pangkor hub is 5,698 px. It gives 1,094 px to four "Coming soon" photo tiles and has an **empty 112 px `<section>`** (a bug: padding and nothing else).
    - Its tab strip offers 9 choices, and 8 of them lead to "coming soon" pages.
    - Each coming-soon section page is 5,310 px of promises ("What this page will show"), a "Ready now" card that only links back to the overview, three photo cards to other airports and the contacts.
    - The Penang map is 10,831 px, and **6,262 px of that (58 %) is the list of places that are *not* on the map**.
11. **Some pages are already calm and should be kept as the model.** The flights board shows its job at once: the board is the page, and the H1 is visually hidden on phones. The phone Sections panel is the other model. The outlet page is short at 4,711 px, but 1,818 of that is footer.
12. **Malay** adds 2.6 to 7.7 % to page heights and changes no structure (section 5). All 9 Malay tabs fit in one row at 1,440 px. On phones the first Malay tab, "Gambaran keseluruhan", takes about half the strip.

---

## 1. Every page in one table

H = full height in px. Choices are distinct, counted as described above. "Main" is the page body without the alert strip, banner, header, footer and bottom bar. That chrome adds about 31 distinct choices on phones and about 40 on desktop to every page.

| Page | H @390 | Screens | H @1440 | First screen @390 | First screen @1440 | Whole page @390 | Whole page @1440 | Main only @390 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| KLIA hub `/en/kul` | 9,591 | 11.4 | 5,404 | 13 | 34 | 56 | 61 | 37 |
| Flights `/en/kul/flights` | 5,602 (16,459 after scrolling through all 144 flights) | 6.6 (19.5) | 3,660 (11,323) | 24 | 41 | 96 | 105 | 72 |
| Flight detail, scheduled (AK 6336) | 6,856 | 8.1 | 3,404 | 10 | 27 | 46 | 51 | 24 |
| Flight detail, boarding, international (MH 2072) | 9,480 | 11.2 | 5,058 | 12 | 29 | 52 | 57 | 30 |
| Terminal map `/en/kul/map` | 8,791 | 10.4 | 13,964 | 14 | 29 | 41 | 167 | 16 |
| Facilities | 12,712 | 15.1 | 13,063 | 16 | 29 | 95 | 129 | 70 |
| Transport | 9,616 | 11.4 | 6,900 | 12 | 27 | 45 | 52 | 20 |
| Parking | 9,732 | 11.5 | 5,457 | 13 | 28 | 46 | 54 | 23 |
| Shops and food | 32,109 | 38.0 | 19,599 | 14 | 28 | 278 | 288 | 253 |
| Outlet `/shop-dine/kapten-batik` | 4,711 | 5.6 | 2,458 | 12 | 28 | 38 | 46 | 13 |
| Lounges | 11,645 | 13.8 | 6,459 | 11 | 24 | 52 | 57 | 27 |
| Transit | 11,921 | 14.1 | 6,187 | 11 | 24 | 40 | 46 | 16 |
| Penang hub `/en/pen` | 8,159 | 9.7 | 4,639 | 11 | 32 | 48 | 53 | 29 |
| Penang flights | 5,654 | 6.7 | 3,732 | 24 | 37 | 93 | 100 | 69 |
| Penang map | 10,831 | 12.8 | 6,463 | 14 | 27 | 40 | 69 | 15 |
| Penang facilities | 5,783 | 6.9 | 4,192 | 15 | 26 | 51 | 62 | 26 |
| Penang transport | 5,727 | 6.8 | 4,574 | 11 | 22 | 35 | 39 | 10 |
| Penang parking | 7,681 | 9.1 | 4,660 | 13 | 26 | 43 | 49 | 19 |
| Penang shops (coming soon) | 5,883 | 7.0 | 3,592 | 12 | 25 | 39 | 39 | 16 |
| Penang lounges | 5,072 | 6.0 | 2,978 | 10 | 22 | 32 | 36 | 7 |
| Penang transit | 5,492 | 6.5 | 3,231 | 10 | 22 | 30 | 36 | 7 |
| Kota Kinabalu hub | 8,005 | 9.5 | 4,590 | 11 | 32 | 49 | 54 | 30 |
| Kota Kinabalu map (empty state) | 2,615 | 3.1 | 1,569 | 12 | 23 | 29 | 34 | 4 |
| Pangkor hub `/en/pkg` | 5,698 | 6.8 | 2,998 | 11 | 24 | 33 | 34 | 14 |
| Pangkor flights (coming soon) | 5,310 | 6.3 | 2,839 | 12 | 25 | 33 | 40 | 11 |
| Pangkor transport (coming soon) | 5,310 | 6.3 | 2,859 | 12 | 25 | 34 | 40 | 11 |

Without dedupe, the desktop first screen holds 29 to 50 controls (37 on Transport, 40 on the hub). Thirty-one of them are chrome on a KLIA section page: alert 1, top bar 6, header 11, airport band 4 and tabs 9. Phone first screens are calm, with 10 to 16 choices. The exception is the board, at 24, because every flight row is a link plus a save button.

---

## 2. Navigation today

### 2.1 Every navigation surface an airport page has

| Surface | Where | What it lists | Choices |
|---|---|---|---:|
| Alert strip | Top of every page, 57 px phone / 44 px desktop | "Alert · Example only: a critical disruption would be announced here · Demo · Details" | 1 |
| Prototype bar | Every page, 33 px | Phone: "Concept prototype, not official ›". Desktop adds Assistance, Corporate site, EN, BM and Display settings | 1 / 6 |
| Site header, desktop | Every page, 68 px | Logo; **6 plain links that open no menu**: Flights, Plan your journey, At the airport, Shops and food, Transport and parking, Help. Then the airport chip, which opens a dialog with search and all 39 airports; Search, which opens a dialog with an input and 8 quick links (Flights, Terminal map, Transport, Parking, Travel notices, All airports, Ask the concierge, Assistance); My journey; and the Concierge dialog | 11 |
| Site header, phone | Every page, 56 px | Logo and airport chip ("Choose airport", or "KUL" once chosen) | 2 |
| Airport band (compact) | Every section page except flight detail. 53 px desktop / 56 px phone | Desktop: "KUL KLIA" (link to the overview), time, terminal switch All / T1 / T2. Phone: "KUL KLIA" link, time, **Sections** button | 4 / 2 |
| Section tabs | Desktop: every airport page, 49 px, all 9 pills always visible; coming-soon sections are dashed and sit after a hairline. Phone: **only on the hub**, inline at y = 1,040, scrolling sideways with about 3.5 of 9 visible | Overview, Flights, Terminal map, Facilities, Transport, Parking, Shops and food, Lounges, Transit | 9 |
| **Sections panel** (phone) | Section pages; opens inline under the band and pushes the page down | The same 9 sections in a 2-column icon grid, the terminal switch (3) and All airports. On Pangkor, 8 items read "Coming soon" | 13 |
| Breadcrumbs | Desktop section pages: Home › KLIA › Section. Flight detail on desktop: Home › KLIA › Flights › AK 6336. Phone: a single back link on the flight detail ("‹ Flights") and the outlet ("‹ Shops and food") | — | 1–4 |
| Bottom bar (phone) | Every page, 59 px, fixed | Home, Flights, Search (dialog), Journey, Menu (sheet). Flights goes to `/en/flights`, or to `/en/kul/flights` once KLIA is chosen | 5 |
| Phone Menu sheet | From the bottom bar | Choose airport; Explore: Flights, Plan your journey, At the airport, Shops and food, Transport and parking, Help, Assistance, Call Malaysia Airports; More: My journey, Travel notices, All airports, Ask the concierge, Corporate site, About this prototype; EN / BM; 6 display-setting controls and Reset (`S/nav/phone-menu.png`). With KLIA chosen, 4 items point into KLIA (`S/nav/phone-menu-on-kul.png`) | 28 |
| Footer | Every page; 1,818 px phone / 652 px desktop | Passengers (6), Company (3), Transparency and legal (6), Official contacts (2), "What this prototype is" card (2), EN / BM / Back to top. **No airport sections** | 22 |

What choosing an airport does: the header chooser sets the airport but **does not navigate**. You stay on the home page, which then shows 6 "Start here" tiles: Flights, Transport, Parking, Terminal map, Lounges, Shops. The chooser on the national hub pages ("Choose your airport") says "We will take you straight there" and does navigate. So one control behaves two ways.

### 2.2 Paths from the home page (fresh visitor, nothing chosen)

The fewest taps from `/en`, with the number of choices on screen at each step. Phone home: 19 distinct first-screen choices, 10,422 px. Desktop home: 26 first-screen choices.

| Destination | Phone: shortest path | Taps | Choices on screen at each step | Desktop: shortest path | Taps |
|---|---|---:|---|---|---:|
| KLIA hub | Menu → All airports → KLIA card. Or scroll 3.7 screens to "KLIA Terminal 1" (y = 3,157) | 3 (or 1 + long scroll) | 19 → 28 (menu) → 15 (airports page) | Home "KLIA Terminal 1" card at y = 3,274 (scroll), or All airports → KLIA | 1–2 |
| Flights board | Flights (bottom bar) → KLIA, at y = 1,376 on `/en/flights` | 2 + scroll | 19 → 10 (KLIA not on the first screen) | "Open the full board" in the home hero, y = 464 | 1 |
| Flight detail | A row in the home departures preview, y = 1,432 | 1 + scroll | 19 | A hero board row, y = 241 | 1 |
| Terminal map | Menu → At the airport → KLIA "Terminal map" chip (y = 1,144). Or Search → Terminal map → KLIA (y = 1,201) | 3 | 19 → 28 → 10 | At the airport → KLIA "Terminal map" (y = 1,081) | 2 |
| Facilities | Menu → At the airport → "KLIA: Facilities" | 3 | 19 → 28 → 10 | At the airport → KLIA: Facilities | 2 |
| Transport | Menu → Transport and parking → "KLIA: Transport" | 3 | 19 → 28 → 10 | Transport and parking → KLIA: Transport | 2 |
| Parking | Menu → Transport and parking → "Parking" chip. Or Search → Parking → KLIA | 3 | 19 → 28 → 10 | Transport and parking → Parking | 2 |
| Shops and food | Menu → Shops and food → KLIA. Or scroll 10 screens to "Browse food and shops at KLIA" (y = 8,483) | 3 | 19 → 28 → 10 | Shops and food → KLIA (y = 1,057) | 2 |
| Outlet (Kapten Batik) | Shops and food (3 taps), then search, or scroll to "K" (about 12,000 px down) | 4–5 | … → 14 → 248 tiles | Same | 3–4 |
| Lounges | Menu → At the airport → "Lounges" chip | 3 | 19 → 28 → 10 | At the airport → Lounges | 2 |
| Transit | Menu → At the airport → "Transit" chip. Or Plan your journey → "Plan your connection" (y = 6,833) | 3 | 19 → 28 → 10 | At the airport → Transit | 2 |

With KLIA chosen (Choose airport → KLIA T1, 2 taps that do not navigate), each "Start here" tile on home is one more tap. Facilities, Transit and the overview are not among those tiles.

Inside an airport:

- **Phone section pages:** any section is 2 taps away (Sections → item), with 13 choices.
- **Phone hub:** scroll past the hero and the flight search to the tab strip at y = 1,040, then swipe to see tabs 4 to 9.
- **Desktop:** 1 tap, since the tabs are always visible.
- **Flight detail:** there is no airport navigation at all on either size, only the back link or breadcrumb.

### 2.3 The same destination offered in many places

**On the KLIA hub (phone; desktop in brackets)**

| Destination | Ways in on that one page |
|---|---|
| Flights board | 7 [7]: flight search, Flights tab, "At a glance" tile, "Explore" tile, "What do you need" tile, "Open the full board", bottom-bar Flights [header Flights instead of the bottom bar] |
| Shops and food | 4 [5]: tab, glance tile, Explore tile, task tile [+ header] |
| Transport | 3 [4]: tab, glance tile, task tile [+ header "Transport and parking"] |
| Parking | 3: tab, glance tile, task tile |
| Terminal map | 3: tab, Explore tile, task tile |
| Lounges | 3: tab, Explore tile, task tile |
| Facilities | 1 [2]: tab ["At the airport" in the header]; also the "Meeting someone" and "Transiting" tasks |
| Transit | 1: tab; also the "Transiting" task |
| Travel notices | 4 + alert: hero status line, "Services now › All notices", the Notices block's "All travel notices", footer |
| Official contacts | 4: "Services now" footnote link, Key facts contacts (5 cards), footer (2 of the same numbers), phone Menu "Call Malaysia Airports" |

**On a desktop section page, above the fold:** Flights, Facilities, Shops and food, Transport and the overview each appear twice, once in the header or band and once in the tabs. "Home" appears three times: logo, EN and breadcrumb.

**The same content on several pages:**

| Content | Where it is repeated |
|---|---|
| "Changing terminals means leaving the secure area", the T1–T2 train card and the free shuttle card | Transport › Between the terminals, and Transit › Changing terminals (identical) |
| Lounge, hotel and rest cards (Plaza Premium, MH Golden Lounges, Sama-Sama Express, Kepler, DaySleeper, Travel Club) | Lounges, twice on the same page; Facilities (Lounge 6, Hotel 1, Rest area 2); Transit › With a long layover (3); Map › Published, without a position (Plaza Premium, Rest & Go) |
| Prayer rooms, ATMs, baby care, smoking rooms | Facilities cards, the Facilities accordion "Services Malaysia Airports lists", Map › Published without a position, and the Map places list |
| Taxi scam warning | Transport: the top note (432 px), inside the taxi card and inside the e-hailing card |
| Car park rate and "Rates not verified" | Parking: the prices table, the estimate result and each car-park card |
| Queue estimates (demo) and "Status not available" for Aerotrain, train and shuttle | Hub › Services now, flight detail (security step), Transit (steps and Services now) |
| Fast Track | Hub (two cards with identical text for T1 and T2), the flight detail's next-step card and its Fast Track step |
| KLIA Ekspres RM 65 from 1 January 2027 | Hub status line, hub Notices block, Transport answer card, Transport option card chips |
| Shop counts | Hub glance tile "214", hub Explore tile "214", Shops "At a glance" (94 / 120 / "208 from Malaysia Airports' listing"), directory filter (214 / 120 / 94). Note that 214 and 208 are both shown as the count |
| Legend (Official / Estimated / Demonstration data) | Map, Transit, Penang transit, Shops ("How sure we are") |

### 2.4 Hard to find

- **The airport overview.** It has no header or Menu entry, and the airport chooser does not open it. On section pages the way back is the small "KUL KLIA" text in the band, or the Overview tab on desktop.
- **Terminal map, Parking, Lounges, Transit.** None has a global entry. Each is a second-level link on a national page, 1.3 to 1.6 screens down.
- **Facilities** is called "At the airport" in the global nav, but its own page is titled "Facilities" under the eyebrow "In the terminal". Shops and food and Lounges share the eyebrow "Shops and lounges", and Transport and Parking share "Getting here". That makes three naming schemes for one set of sections.
- **Outlet pages.** The only way in is the 28,000 px directory or its search.
- **Phone hub tabs.** They come after the hero and the flight search, and Facilities, Transport, Parking, Shops, Lounges and Transit are scrolled out of view to the right.
- **Coming-soon sections** sit in the same strip as ready ones (Pangkor: 8 of 9). It is easy to tap into an empty page.

---

## 3. Small print up front

**On every page, first screen:**

- The alert strip example: "Example only: a critical disruption would be announced here", a **Demo** badge and Details (57 px of red on phones).
- "Concept prototype, not official" (33 px).

**At the bottom of every page:** the footer card "What this prototype is", the trademark paragraph and "Group contacts published by Malaysia Airports. They are not lines to a specific airport."

**Extra small print on first screens (phone):**

| Page | On the first screen |
|---|---|
| KLIA hub | Status line: "Services: no notice in effect in our sources · Coming up: … · From notices published up to 7 Oct 2026; no live feed" |
| Flights | Demo strip: "Demo · Simulated, not live. About". Desktop adds "Demonstration data · … Do not use this data to plan travel." |
| Flight detail | Demo strip on the status card ("Demo · Simulated, not live. About"), "(estimate)" in the next step |
| Map | Chip "Schematic floor plan, not to scale" |
| Facilities, Transport, Parking, Shops, Lounges, Transit | Photo credit on the band ("Photo: Pangalau, CC BY-SA 4.0" and so on) |
| Transport | Answer card: "Today, until 31 Dec 2026 · RM 65 from 1 Jan 2027 · Trains and coaches, cheapest first. Taxis, e-hailing, sources and dates are below." |
| Parking | "Estimated" badge and "The most a stay can cost if each daily maximum applies… Not the fee: check the official page before you park." |
| Facilities | "Toilets: Not published yet: ask at an information counter" |
| Shops and food | "208 from Malaysia Airports' listing, 5 Dec 2026" |
| Lounges | "Each card says which side of security it is on." |

**Whole page, counted in `<main>` at 390 px:**

| Page | Badges | "Sources" toggles | "As of" dates | Demo / simulated notes | "Not published / not verified" lines | Photo credits | "unless marked otherwise" | Gap blocks | Legend blocks |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| KLIA hub | 9 | 3 | 1 | 3 | 6 | 0 (video credit on desktop) | 0 | 0 | 0 |
| Flights | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| Flight detail (scheduled) | 13 | 2 | 1 | 1 | 0 | 0 | 0 | 0 | 0 |
| Flight detail (boarding, international) | 23 | 2 | 0 | 1 | 2 | 0 | 0 | 0 | 0 |
| Terminal map | 3 | 14 | 1 | 2 | 10 | 0 | 0 | 0 | 1 |
| Facilities | 4 | 11 | 9 | 0 | 33 | 1 | 1 | 1 (3 lines) | 0 |
| Transport | 5 | 4 | 7 | 0 | 12 | 1 | 2 | 2 | 0 |
| Parking | 5 | 3 | 4 | 7 | 16 | 1 | 1 | 1 | 0 |
| Shops and food | 8 | 0 | 0 | 2 | 9 | 1 | 1 | 0 | 2 |
| Outlet | 3 | 2 (one open by default) | 1 | 0 | 2 | 0 | 0 | 0 | 0 |
| Lounges | 8 | 0 (inside 5 "All details and sources" disclosures) | 0 | 0 | 29 | 1 | 2 | 1 | 0 |
| Transit | 19 | 5 | 2 | 2 | 4 | 1 | 1 | 0 | 1 |
| Penang hub | 8 | 2 | 1 | 3 | 2 | 0 | 0 | 0 | 0 |
| Penang map | 3 | 21 | 1 | 2 | 40 | 0 | 0 | 0 | 1 |
| Pangkor hub | 4 | 1 | 1 | 0 | 7 | 0 | 0 | 0 | 0 |

The "Demo" marks that must stay are the ones on simulated data: the board, flight status, queue estimates and car-park space. Today, though, the hub alone says it five ways:

- "Demonstration board, not live" on the glance tile
- "demo estimates below" and a Demo badge on Services now
- "Demo · Simulated, not live" strip on the preview
- the "Demo" pill on the preview header
- the alert strip's Demo badge

---

## 4. Page inventories and verdicts

Verdict codes: **Keep** as is · **Shorten** · **Collapse** behind a tap · **Move** (to where) · **Remove** (why). "1st" means the block starts on the first screen at 390 px. Choices are distinct, with raw counts in brackets where they differ.

### 4.0 Airport chrome shared by section pages

| # | Block | What it says / does | h @390 | 1st | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|:-:|---|---:|---|
| C1 | Alert strip (demo example) | "Example only: a critical disruption would be announced here · Demo · Details" | 57 | yes | Notices page panel | 1 | **Shorten / decision for the owner.** Keep the component (round 14). Show the *example* only on home and the notices page, or let it be dismissed and remember that. Today it is 57 px of red on all ~310 pages with nothing critical to say. |
| C2 | Prototype bar | "Concept prototype, not official ›" | 33 | yes | Footer card and trademark text | 1 (6 desktop) | **Keep** (required). On desktop, move Assistance, Corporate, EN/BM and Display settings into the menu or footer so this stays one line. |
| C3 | Site header | Phone: logo and airport chip. Desktop: logo, 6 links, chip, search, journey, concierge | 56 / 68 | yes | Airport tabs repeat 4 of the 6 links | 2 / 11 | **Shorten** (see 6.1): make the airport chip or "At the airport" open a panel with all of this airport's sections. |
| C4 | Airport band | "KUL KLIA" (overview link), clock; desktop terminal switch; phone Sections button | 56 / 53 | yes | Tabs, breadcrumbs | 2 / 4 | **Keep, merge** with C5 on desktop into one sticky local bar of about 48 px. Make the airport name read as a link back to the overview. |
| C5 | Section tabs (desktop; phone only on the hub) | 9 pills; coming-soon ones dashed | 49 desktop / 57 phone hub | desktop yes | Header (4 of them), Sections panel, the hub's tiles | 9 | **Shorten**: hide coming-soon sections (list them once in the panel as "Not yet available here"). Merge with C4. |
| C6 | Sections panel (phone) | 2-column grid of the 9 sections with icons, terminal switch, All airports | ~370 open | — | Tabs | 13 | **Keep: this is the model.** Also put it on the hub (the hub currently has no Sections button), and on the flight detail page. |
| C7 | Photo band | 140 px photo (220 px on desktop) with credit; some pages have a motion pause button | 140 | yes | — | 0–1 | **Remove** on Facilities, Transport, Parking, Lounges, Transit and Shops, or keep for the hub only. It pushes the answer down by 140 to 220 px, and every one adds a credit line. Credits stay on the credits page. |
| C8 | Page eyebrow ("Getting here", "In the terminal", "Shops and lounges") | One small label above the H1 | ~20 | yes | — | 0 | **Remove.** It is a third naming scheme (see 2.4). |
| C9 | "What we have not verified" / "Not in this directory" / "Not listed here" | Link to the gaps page and the official website | 157–404 | no | Same link on 9 pages | 2–3 | **Move** to one line in the page footer area ("Something missing? See what we have not checked"), or to the footer. |
| C10 | Footer | See 2.1 | 1,818 / 652 | no | — | 22 | **Shorten and complete** (see 6.4): on phones, collapse groups into disclosures; add the airport sections. |
| C11 | Bottom bar | Home, Flights, Search, Journey, Menu | 59 fixed | yes | — | 5 | **Keep.** |

### 4.1 KLIA hub `/en/kul`

Phone 9,591 px · Desktop 5,404 px. Screenshots: `S/kul-hub-phone.png`, `S/kul-hub-desktop.png`; sheets `S/sheets/kul-hub-phone-s1.jpg`, `-s2.jpg`, `S/sheets/kul-hub-desktop-s1.jpg`, `-s2.jpg`.

**Desktop first screen:** the alert, top bar and header; then the hero (726 px) with the H1, terminal switch, "All airports", status line and "Find a flight" with 4 "Try" chips. The tab strip sits at y = 871, at the bottom edge.

| # | Block | What it says / does | h @390 | 1st | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|:-:|---|---:|---|
| 1 | Hero | Video with pause; "International airport · Sepang, Selangor"; H1 "Kuala Lumpur International Airport"; "KUL · Airport time 21:47 UTC+8"; terminal switch All / T1 / T2; status line "Services: no notice in effect in our sources · Coming up: KLIA Ekspres adult fare: RM65 from 1 January 2027 · From notices published up to 7 Oct 2026; no live feed" | 671 (894 with the search) | yes | Status line repeats block 5 and block 6; location repeats Key facts | 5 | **Shorten.** Keep name, clock and terminal switch. Show a status line only when something is in effect today, with no provenance clause. Drop the eyebrow. |
| 2 | Find a flight | "Searching departures at KLIA", "Search arrivals instead", input and go. Desktop adds 4 "Try" chips | 191 (y = 817) | mostly no (behind the bottom bar) | The board's own search | 3 (7 desktop) | **Shorten**: one field ("Flight, city or airline"), no departures/arrivals toggle, no Try chips. Keep it because it is the top task. |
| 3 | Section tabs | 9 pills, about 3.5 visible | 57 (y = 1,040) | no | Blocks 4, 6, 7; Sections panel | 9 | **Replace** on the hub by one "everything at KLIA" grid (see 6.2), and give the hub the Sections button like the other pages. |
| 4 | At a glance, 4 tiles | Flights "Departures and arrivals · Demonstration board, not live"; Transport "9 ways to get here · Routes, times and fares, with their sources"; Parking "4 car parks · Rates and where to find them"; Shops and food "214 shops and restaurants · From Malaysia Airports' listing, 5 Dec 2026" | 563 | no | Blocks 3, 6, 7 | 4 | **Merge** into the single section grid. Keep each tile's live number as its one line ("9 ways in", "4 car parks", "214 places"). Drop the subtitles. |
| 5 | Services now | "From notices published up to 7 Oct 2026. No live operations feed is connected yet." All notices. Immigration card: "Status not available · demo estimates below", 4 queue estimates (Demo). "Status not available: Aerotrain to the C gates, Train T1–T2, Shuttle". A 3-line footnote on what "Status not available" means; Official contacts link | 510 | no | Transit › Services now; the flight detail's security step; Notices | 2 | **Remove** from the hub. Every status says "not available", and the queue figures are demo. Keep queue estimates on the flight detail (marked Demo). If a service has a notice in effect, it belongs in the status line (block 1). |
| 6 | Notices for KLIA | "1 notice shown", KLIA Ekspres fare notice (expandable), All travel notices | 314 | no | Block 1 status line; Transport answer card | 2 | **Collapse** into the status line plus a "Travel notices" tile in the grid. Show this block only when a notice is *in effect*. |
| 7 | Explore KLIA | "Only sections with our sourced content are shown." 4 photo tiles: Flights, Terminal map, 214 Shops and food, 11 Lounges | 1,054 | no | Blocks 3, 4, 8 | 4 | **Merge** into the section grid. Remove the meta sentence. One photo set for the grid is enough. |
| 8 | What do you need at KLIA? | 4 task radios (Departing / Arriving / Transiting / Meeting someone), each reordering the same 6 tiles (Flights, Transport, Parking, Terminal map, Lounges, Shops). Transiting puts Transit first, and Meeting someone and Transiting show Facilities | 475 | no | Blocks 3, 4, 7 | 10 | **Remove.** Four extra choices that lead to the same places. A passenger who is transiting picks "Transit" in the grid. |
| 9 | Departures preview | Demo strip, "Departures · Updated 21:47 · Refreshes every 30 seconds", 6 rows, "A preview of the next 6 flights", "Open the full board" | 824 | no | Flights page; home page preview | 8 | **Remove** from the hub (the Flights tile and the search cover it), or keep 3 rows as the Flights tile's content. The home page already shows a preview. |
| 10 | Services you can book | Two Fast Track cards (T1, T2) with identical text: "Booked on a separate website, myairportfasttrack.com. Not published in our sources: price, hours, which checkpoints it covers and the seller." Fast Track details, Booking site; Official · 2 sources | 668 | no | The flight detail's next-step card and Fast Track step | 4 (5 raw) | **Move** to Facilities (as "Fast Track" in the one list) and keep it on the flight detail. If it stays on the hub, use one row: "Fast Track: book on myairportfasttrack.com ↗". |
| 11 | Key facts | IATA KUL (Official), ICAO WMKK ("Not confirmed by our research", Estimated), Classification, Location, Airlines "Malaysia Airlines, ANA, Batik Air Malaysia and 13 more" (Estimated, 6 sources); 4 sources; As of 29 Apr 2024 | 827 | no | Hero (code, location) | 3 | **Move** to an "About KLIA" disclosure at the bottom of the hub, or to the airports page. These are not passenger tasks. |
| 12 | Official contacts | 5 cards (group line +60 3 8777 0000, email, KLIA T1 and corporate office +60 3 8777 7000, live chat, MYairports app), each with "Hours and scope not published" or a note; "For anything not shown here… Official Malaysia Airports website" | 932 | no | Footer (2 of the 5), Menu "Call Malaysia Airports", Help | 5 | **Shorten** to one "Contact" row (phone and chat) plus "All contacts ›" to Help. The 5 cards belong on Help. |
| — | Footer, bottom bar | — | 1,818 / 59 | — | — | 27 | See 4.0. |

**Result if applied:** the hub becomes hero, flight search and one grid of 9 to 10 equal section tiles, then "About KLIA" collapsed. That is about 2,400 px of body on phones instead of 7,627. Nothing is lost: notices, contacts, Fast Track and the queue estimates (on the flight detail) each stay one tap away.

### 4.2 Flights board `/en/kul/flights`

Phone 5,602 px on load. Seamless scrolling grows it to 16,459 px when all 144 flights (today and tomorrow) have loaded. Desktop 3,660 px, growing to 11,323. Screenshots: `S/kul-flights-initial-phone.png`, `S/kul-flights-initial-desktop.png`. In `S/kul-flights-phone.png`, rows outside the viewport are not painted, because the board uses `content-visibility`.

| # | Block | What it says / does | h @390 | 1st | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|:-:|---|---:|---|
| 1 | Airport band | KUL KLIA, time, Sections | 56 | yes | — | 2 | Keep (4.0). |
| 2 | Heading | Phone: H1 visually hidden (12 px). Desktop: "Flights · Departures and arrivals at KLIA: search, filter and save flights. Times are airport time." | 12 | yes | — | 0 | **Keep.** On desktop, shorten to the H1 alone, since "times are airport time" is already in the board footer. |
| 3 | Departures / Arrivals | Two tabs | 48 | yes | — | 2 | **Keep.** |
| 4 | Search and status chips | "Flight, airline or city"; chips Scheduled 138, Check-in 1, Boarding 1–2, Delayed 3; Pause | 102 | yes | — | 6 | **Shorten**: keep search; fold the 4 status chips into one "Filter" button (they are rarely needed); make Pause an icon in the board header. |
| 5 | Demo strip | "Demo · Simulated, not live. About". Desktop: "Demonstration data · Flight times, gates and status on this page are simulated… Do not use this data to plan travel." | 45 | yes | — | 1 | **Keep** (required), as one line. |
| 6 | Board header (desktop) / quiet-night note | "From 21:50 to the end of tomorrow · KUL · Sunday, 13 December · Updated 22:00 · Pause live updates"; "Only 4 more departures today; tomorrow's follow." Earlier / "Show earlier flights today (136)" | ~150 | yes | — | 2 | **Shorten** to date and "Updated" plus the Earlier button. |
| 7 | Rows | 30 rows at first, in hour groups ("Now · 21:47", "Tomorrow · Monday, 14 December", "From 01:00, tomorrow"…). Each row: time (struck-through old time if changed), destination and code, airline plate, flight number, status, terminal, gate, save. Loads 30 at a time to 144 | ~2,900 initially | first 3 rows | Hub and home previews | 60 raw for 30 rows (link + save each) | **Keep** (round 14 board). This page is the model of "the page is the answer". |
| 8 | Board footer | "Showing 30 of 144 flights · Times are airport time, MYT (UTC+8)"; "Show 30 more (114 left)" or "Show the departures for Tuesday, 15 December (140)" | ~120 | no | — | 1 | **Keep.** |
| — | Footer | — | 1,818 | — | — | 22 | Reached only after all rows have loaded; see 4.0. |

### 4.3 Flight detail

AK 6336 (scheduled, domestic): phone 6,856 / desktop 3,404. MH 2072 (boarding, international): 9,480 / 5,058. Screenshots: `S/kul-flight-phone.png`, `S/kul-flight-desktop.png`, `S/kul-flight-now-phone.png`, `S/kul-flight-now-desktop.png`. There is no airport band or tabs on this page.

| # | Block | What it says / does | h @390 | 1st | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|:-:|---|---:|---|
| 1 | Back link / breadcrumb | Phone "‹ Flights"; desktop "Home › KLIA › Flights › AK 6336" | 44 | yes | — | 1 (4 desktop) | **Keep.** Add the Sections button, so a passenger can reach the map or shops from here without going back. |
| 2 | Title | "AirAsia · Departure, 14 Dec"; H1 "AK 6336 to Penang" | 107 | yes | — | 0 | **Keep.** |
| 3 | Your next step | "Be at KLIA Terminal 2 by 05:00 (estimate) · Boarding: 06:30 · See this step". The boarding variant adds "Status: Delayed, now 22:05 · Gate: Q1 · Optional: Fast Track · See Fast Track · Booking site" | 215 (324) | yes | The "Next" step in block 7 | 1 (3) | **Keep, shorten**: one sentence and "See this step". Drop Fast Track from here (it stays a step). |
| 4 | Flight status card | Demo strip; "Flight status · Updated 22:11 · Refreshes every 30 seconds"; status pill, time, "On schedule"; airline plate, "AirAsia · AK 6336"; KUL → PEN with duration; Terminal, Gate, Boarding from, Gate closes, Check-in, Aircraft; Check-in counters disclosure | 577 | top only (y = 516) | Board row | 2 | **Keep.** Move Aircraft into the Check-in counters disclosure (it is not a task). |
| 5 | Actions | Save flight, Follow, Share, Add to calendar, My needs | 184 | no | "My needs" duplicates block 6 | 5 | **Shorten**: Save and Follow as buttons; Share and Calendar in a "More" menu; drop "My needs" here (it jumps to block 6). |
| 6 | My needs | "Choose any that apply and your journey plans for them. Saved on this device only." 4 chips (Wheelchair, Step-free routes, Older traveller, Travelling with someone who needs help); "Your trip": Hand luggage only, Business class or lounge access | 460 | no | Block 5 button | 6 | **Collapse** behind one row, "Personalise these steps (step-free, hand luggage…)". It is valuable but optional. |
| 7 | Your journey, step by step | "Times are a guide. Your airline sets the official deadlines." 9 steps (scheduled flight; more for the international one): Go to KLIA T2 (Demo, with an "One airport, two terminals" box); Plan how you will get to the airport (Suggestion, "Parking for a longer trip" box, Compare transport, See parking); Arrive by 05:00 (Estimated); Check in (Demo); Security (Estimated; the international variant adds queue estimates, "Leaving Malaysia: passport control for Malaysian citizens" and Fast Track); Find your gate (Estimated, Open the terminal map); Time to spare? (Suggestion, Browse food and shops, Find facilities); Board from 06:30 (Demo); Departs 07:00. "Sources for this section (4)" | 2,448 (4,767) | no | Transport, Parking, Map, Shops, the hub's Fast Track and Services now | 7 (14) | **Shorten / collapse**: show the next 2 steps open and the rest as one-line titles ("Show all steps"). Remove per-step badges except Demo on steps that show simulated times. Info boxes go inside the step's own disclosure. |
| 8 | If your flight is delayed or cancelled | Suggestion; the airline handles changes; help centre explanation; Flights and disruption, Help centre, Travel notices | 378 | no | Transit › If your first flight is late | 3 | **Shorten** to one line and one link ("Delayed or cancelled? Contact AirAsia. What to do ›"). |
| 9 | AirAsia at KLIA | Estimated; "Reported by third-party guides. Check with the airline."; Terminal: KLIA Terminal 2; 1 source; As of 2026 | 264 | no | Step 1's "One airport, two terminals" box says the same | 1 | **Remove** (it duplicates step 1). |

### 4.4 Terminal map `/en/kul/map`

Phone 8,791 / desktop 13,964. Screenshots: `S/kul-map-phone.png`, `S/kul-map-desktop.png`, sheets `S/sheets/kul-map-*`.

| # | Block | What it says / does | h @390 | 1st | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|:-:|---|---:|---|
| 1 | Airport band | — | 56 | yes | — | 2 | 4.0 |
| 2 | Title and terminal | H1 "Terminal map"; T1 (7 levels · 198 places) / T2 (5 levels · 135 places) | 68 | yes | Band terminal switch (desktop) | 2 | **Keep.** On desktop, drop the band's terminal switch on this page; it does the same job. |
| 3 | Map viewer | 7 level tabs (Level 5, Level 4, Satellite mezzanine, Gates, Level 3, Level 2, Level 1); "Schematic floor plan, not to scale"; search, zoom out, zoom in, locate; the plan with about 50 labelled places; pan arrows on desktop | 716 | yes | — | ~12 | **Keep.** |
| 4 | Key | 8 swatches (public area, airside, security, kerb, doorway, kerbs and links, published place, illustrative position, zoom hint) | 239 | no | Block 9 legend | 0 | **Collapse** behind a "Key" button on the map. |
| 5 | List of places | Phone: a collapsed sheet, "List of places · 50 places on Level 5". Desktop: "All places on this map", 13 filter chips (Gates 5, Check-in 4, Shops 59, Food and drink 51, Lounges and hotels 13…), "This level / All levels", 50 cards with Show on map / Route here, and "Not on this map yet" | 60 phone / **9,813 desktop** | no | Facilities, Shops directory | 1 / 115 | **Keep the phone pattern; collapse on desktop**: a side panel of fixed height that scrolls inside itself. Today it makes the desktop page 14,000 px. |
| 6 | Search this map | "Gate, prayer room, lounge" | 46 | no | Site search | 1 | **Keep**, and move it into the map viewer bar. |
| 7 | Directions | From, To, swap, close, Step-free route only | 351 | no | — | 5 | **Collapse** behind "Directions" (opens when a place is chosen or "Route here" is tapped). |
| 8 | Published, without a position on the plan | Explanation, then 13 cards (5 ATMs, Plaza Premium Lounge, Rest & Go by Gintell, Pantas and Orix car rental, prayer rooms, baby care ×2, smoking lounge), each with "Published location", hours (mostly "Hours not published") and "1 source" | **4,133** | no | Facilities cards and accordion, Lounges, Transport (car rental "not covered") | 1 (13 raw) | **Move** out of the map page into the list of places as "location as published" rows (no drawing), or onto Facilities. It is 47 % of the phone page and contains no map. |
| 9 | About this map | "How this plan is drawn": two paragraphs that both say schematic, not to scale, approximate positions; Official terminal map ↗; Official airport page ↗; 6 sources; As of 5 Dec 2026. "How to read this guidance" legend (Official / Estimated / Demonstration data) | 990 | no | The chip in block 3; legend on Transit | 3 | **Shorten** to one sentence and the official map link; **remove** the legend. |

### 4.5 Facilities `/en/kul/facilities`

Phone 12,712 / desktop 13,063. Screenshots: `S/kul-facilities-phone.png`, `S/kul-facilities-desktop.png`.

| # | Block | What it says / does | h @390 | 1st | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|:-:|---|---:|---|
| 1 | Intro | "In the terminal", H1 "Facilities", "Terminal map" chip (desktop adds an intro line) | 133 | yes | — | 1 | **Shorten** (no eyebrow). |
| 2 | Photo band | Credit "Photo: Descon7, CC BY-SA 3.0" | 140 | yes | — | 0 | **Remove** (4.0 C7). |
| 3 | Most looked for | Prayer room (5 places), Accessibility and assistance (5 places), Toilets ("Not published yet: ask at an information counter"), Nursing and baby care, Information counter (1 place) | 356 | partly | Block 5 groups and block 7 accordions | 5 | **Keep the idea, merge**: these become the first rows of the one list (block 7 pattern). |
| 4 | Filter facilities | One button that opens filters | 56 | no | — | 1 | **Keep** if the list stays long; otherwise remove. |
| 5 | Facility cards | "22 facilities · Official unless marked otherwise". 11 kinds, each with heading and count: Prayer room 1, Lounge 6, Hotel 1, Clinic 1, ATM 1, Information counter 1, Lost and found 1, Rest area 2, Assistance 3, Calm room 2, Other 3. Cards of 500 to 680 px: name, save, kind · terminal, description, Location / Opening hours / Accessibility rows (mostly "Not published"), Show on map, badge; then "Show N more", "All details: X", "Sources for this section (n)", "As of …" | ~8,100 | no | Lounge and Hotel = Lounges page; prayer, ATM, lost and found, rest, assistance = block 7; Map › unplaced | ~50 raw | **Merge with block 7 into one list**: kinds as rows, tap to open the places. Show only what is known for each place. One "Not published: ask at an information counter" line per kind, not three "Not published" rows per card. Lounges and Hotel go to Lounges only. |
| 6 | Not published yet | "Places most travellers look for that our sources do not yet confirm": Accessible toilet, Toilets, each with "Find an information counter" | 497 | no | Block 3 Toilets row | 1 (2 raw) | **Shorten** to one row in the list ("Toilets: ask at an information counter"). |
| 7 | Services Malaysia Airports lists (78) | Intro (4 lines), Official, source line "read on 5 Dec 2026"; 16 closed accordions: prayer room 4, nursing 4, clinic 3, pharmacy 1, baggage 6, ATM 10, money changer 18, SIM 7, lost and found 1, smoking 3, showers 5, rest 9, charging 2, porter 2, assistance 1, other 2 | 1,028 | no | Block 5 (same kinds) | 16 | **Keep this pattern as the single list.** It is the calmest block on the page. Drop the intro and source line, and fold one source link into each kind. |
| 8 | Not in this directory | Gaps link, Official airport page | 157 | no | Same on 9 pages | 2 | **Move** (4.0 C9). |

### 4.6 Transport `/en/kul/transport`

Phone 9,616 / desktop 6,900. Screenshots: `S/kul-transport-phone.png`, `S/kul-transport-desktop.png`, `S/sheets/kul-transport-desktop-first.jpg`.

| # | Block | What it says / does | h @390 | 1st | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|:-:|---|---:|---|
| 1 | Intro | "Getting here", H1 "Transport to and from KLIA", "Published fares and journey times for every way in and out, each with its source and date." Desktop adds two chips, linking to Between the terminals and to Parking (Malay: "Bertukar terminal", "Memandu? Lihat parkir") | 121 | yes | — | 0 (2 desktop) | **Shorten** to the H1. |
| 2 | Photo band | Credit and pause | 140 | yes | — | 1 | **Remove** (C7). |
| 3 | Answer card | "Published fares to KL Sentral": KLIA Ekspres (non-stop train to KL Sentral) from RM 55 per person, journey 28 min, "Today, until 31 Dec 2026", "RM 65 from 1 Jan 2027", "Trains and coaches, cheapest first. Taxis, e-hailing, sources and dates are below." | 253 | yes | Option card 1 (same fare, time and dates); hub notice | 1 | **Keep.** This is the right "answer first". Drop the last line. |
| 4 | Scam warning note | "Book taxis only at the coupon counters; ignore anyone offering a ride", then 7 lines (July 2026 Road Transport Department, Malay Mail, RM800), Scam alerts link, Estimated, 4 sources | 432 | no (y = 812) | Repeated inside the taxi and e-hailing cards | 2 | **Shorten** to the one-line rule with "Scam alerts ›". Remove the copies in the cards, or keep only the card copies and drop this note. |
| 5 | Compare your options | Destination select (KL Sentral, Bandar Tasik Selatan, city zone, Long Term Car Park…); "What matters most?" 4 chips (Lowest price, Shortest time, Least effort, Step-free); "4 options for KL Sentral, by lowest price" and a sort explanation; Cards / Table; "Estimated unless marked otherwise"; 4 option cards (KLIA Ekspres 683 px with photo, Taxi 505, Buses 315, E-hailing 535): fare, journey time, date chips, "Hours, boarding points, payment and accessibility" disclosure, "As of", operator link; "Not listed for KL Sentral" (KLIA Transit, LTCP shuttle); "Sources for this section (12)" | 3,141 | no | Answer card; Parking | 7 (11 raw) | **Shorten**: one list of options as rows (mode, fare, time); details in each row's disclosure; drop the photo in card 1, the sort explanation and the "unless marked" line. Keep the destination select. Make "What matters most" a sort menu. |
| 6 | Not covered here yet | "We have not verified these ways to travel at KLIA…" Car rental: Not published; Malaysia Airports website; "Driving yourself · See parking" | 426 | no | Parking; gaps page | 2 | **Shorten** to one row "Driving? Parking at KLIA ›". Move car rental to the gaps page. |
| 7 | Between the terminals | Warning "Changing terminals means leaving the secure area" (302 px); "Official unless marked otherwise"; Train between T1 and T2 card (525); Free shuttle bus card (525); All details; Sources (4) | 1,665 | no | **Transit › Changing terminals at KLIA (identical warning and cards)** | 3 | **Keep here** (canonical) and shorten to two rows plus the one-line warning. **Remove from Transit** and link here. |
| 8 | Inside the terminal | Aerotrain card (fare not published, frequency, official site, As of 7 Oct 2026); All details; Sources (5) | 813 | no | Transit steps (Aerotrain status box), Map | 3 | **Shorten** to one row. |
| 9 | What we have not verified | — | 157 | no | — | 2 | **Move** (C9). |

### 4.7 Parking `/en/kul/parking`

Phone 9,732 / desktop 5,457. Screenshots: `S/kul-parking-phone.png`, `S/kul-parking-desktop.png`.

| # | Block | What it says / does | h @390 | 1st | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|:-:|---|---:|---|
| 1 | Intro | "Getting here", H1 "Parking at KLIA", chips "Estimate your stay", "Where I parked" | 129 | yes | — | 2 | **Keep** the chips (they are the page's two tools); drop the eyebrow. |
| 2 | Photo band | — | 140 | yes | — | 0 | **Remove** (C7). |
| 3 | Prices at a glance | Estimated; "The most a stay can cost if each daily maximum applies to every 24 hours. Not the fee: check the official page before you park." Table of 4 car parks × 1 / 3 / 7 days (≤ RM 52 / 156 / 364 and so on). A "Rates not verified" note per row, plus "Staying more than a day? Use the Long Term Car Park · Details". Sources (5); "Official parking information (airports.malaysiaairports.com.my)" (large button); "Estimate your own dates"; "Other ways to get here" | 1,160 | partly | Block 5 cards (same rates and notes); block 4 result | 6 (8 raw) | **Keep as the answer**, with one "Rates not verified" note for the table, not per row. Make the official button a link. |
| 4 | Estimate your stay | Form: car park, entry date and time, exit date and time, 4 quick lengths. Result: "At most RM 32", 6-line explanation, "What our sources say" (9 lines on 2026 rate changes), 4 sources, "Rates not verified…", Check rates, large official button, "Your dates: … Enter them on the official site" | 1,742 | no | Block 3 | 8 (12 raw) | **Collapse** behind the "Estimate your stay" chip (opens a sheet). Shorten the result to the figure and one line. "What our sources say" goes in the sources disclosure. |
| 5 | Car parks | Demo strip (simulated availability, refreshes every 60 s); Cards / Table; "Official unless marked otherwise"; 4 cards: simulated space ("Plenty of space · about 2,548 bays free"), getting to the terminal, rates "not verified", check rates, As of; All details; Sources (6) | 3,129 | no | Block 3 rates; Transport | 5 (7 raw) | **Shorten**: fold simulated space (marked Demo) and "getting to the terminal" into the block-3 table as columns or rows. Drop the cards. |
| 6 | Where I parked | Form: car park, level, zone or bay, note, Save; "Saved on this device only. Nothing is sent to us."; Open My journey | 884 | no | My journey | 5 | **Collapse** behind the "Where I parked" chip (sheet). |
| 7 | What we have not verified | — | 157 | no | — | 2 | **Move** (C9). |

### 4.8 Shops and food `/en/kul/shop-dine`

Phone 32,109 / desktop 19,599. Screenshots: `S/kul-shopdine-phone.png`, `S/kul-shopdine-desktop.png`, sheets `S/sheets/kul-shopdine-*`.

| # | Block | What it says / does | h @390 | 1st | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|:-:|---|---:|---|
| 1 | Intro | "Shops and lounges", H1 "Shops and food", chip "Lounges and rest" | 133 | yes | — | 1 | **Shorten** (no eyebrow). |
| 2 | Photo band | — | 140 | yes | — | 0 | **Remove** (C7). |
| 3 | At a glance | "94 places to eat or drink ›", "120 shops ›", "208 from Malaysia Airports' listing, 5 Dec 2026" | 202 | partly | Block 4 filter (All 214 / Shops 120 / Dining 94). The hub says 214 | 2 | **Remove** (same counts as the filter). Use one number everywhere (214 or 208, not both). |
| 4 | Directory | H2 "All shops and restaurants"; search; Show All 214 / Shops 120 / Dining 94; Terminal Both / T1 / T2; sort (A to Z); Filters; "214 places · 120 shops · 94 places to eat"; "Official unless marked otherwise"; A–Z jump bar; **214 tiles** in letter groups (logo or wordmark plate, category, terminal · side of security, open status) | **28,177** | no | — | 248 | **Keep the logo wall** (round 14) but **do not render 214 tiles at once**. Show the search and filters, then the first 24 tiles (or a "Popular" row) and "Show all 214" or a letter page. Fold the terminal and sort controls into Filters. |
| 5 | What the sources tell us | Outlets confirmed 214; with a location 213; with opening hours 207; with halal status 1; with a price band 0; "How sure we are" (Official / Estimated legend) | 1,123 | no | About this prototype | 0 | **Remove** (move to About this prototype or a data page). It is coverage reporting, not something a shopper needs. |

### 4.9 Outlet `/en/kul/shop-dine/kapten-batik`

Phone 4,711 (1,818 of it footer) / desktop 2,458. Screenshots: `S/kul-outlet-phone.png`, `S/kul-outlet-desktop.png`.

| # | Block | What it says / does | h @390 | 1st | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|:-:|---|---:|---|
| 1 | Back link | "‹ Shops and food" | 44 | yes | — | 1 | **Keep.** |
| 2 | Title | H1 "Kapten Batik"; "Fashion · KLIA Terminal 1 · After security"; "Open until 00:00" | 103 | yes | Block 5 rows | 0 | **Keep.** |
| 3 | Logo plate | Wordmark plate | 239 | yes | Directory tile | 0 | **Shorten** to about 120 px. |
| 4 | Description | Official; "A Malaysian batik fashion brand. In November 2026 the official KLIA Terminal 1 homepage featured the store…" | 287 | partly | — | 0 | **Shorten** to 2 lines; drop the badge (official is the default). |
| 5 | Actions | Show on floor plan, Save to my journey, "Saved places stay on this device only." | ~140 | no | — | 2 | **Keep**; put the device note inside My journey. |
| 6 | Details | Where: "Satellite Building, passenger level, lot SAT-P-A10" + Official + listing quote; Level; Opening hours "Daily, 06:00 to 00:00"; Halal status: Not published; Price: Not published; Side of security | 609 | no | Block 2 (terminal, side, open) | 0 | **Shorten**: Where and Hours only. Remove the "Not published" rows and the repeated side of security. |
| 7 | Sources (open by default) | Official, "Confirmed by Malaysia Airports or the operator"; 2 full citations with publisher, retrieved, as-of and notes; As of 16 Nov 2026; "Check the official directory for current hours… Official directory ↗" | 567 | no | — | 4 | **Collapse** (closed by default, one "Sources" link). |
| 8 | More in Fashion, accessories and apparel | All shops and restaurants ›; 4 tiles | 563 | no | Directory | 5 | **Keep** (one row). |

### 4.10 Lounges `/en/kul/lounges`

Phone 11,645 / desktop 6,459. Screenshots: `S/kul-lounges-phone.png`, `S/kul-lounges-desktop.png`.

| # | Block | What it says / does | h @390 | 1st | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|:-:|---|---:|---|
| 1 | Intro | "Shops and lounges", H1 "Lounges", chip "Shops and food" | 133 | yes | — | 1 | **Shorten.** |
| 2 | Photo band | — | 140 | yes | — | 0 | **Remove** (C7). |
| 3 | At a glance | "6 lounges · 1 hotel · 2 rest services · Each card says which side of security it is on." | 258 | partly | Group headings below | 0 | **Remove.** |
| 4 | KLIA Terminal 1 › After security (6) | "For departing and transit passengers. You need a boarding pass." "Estimated unless marked otherwise." 6 cards (Plaza Premium Lounge, Plaza Premium First, MH Golden Lounge Satellite / Regional / Domestic, Sama-Sama Express hotel): plate, name, badge, Location, Opening hours, **Who may use it: "Access rules not published: check with the operator or your airline."**, **Price: Not published**, Show on map, Operator's page; "All details and sources for these 6" | 3,196 | no | Block 7; Facilities (Lounge 6, Hotel 1); Transit (Sama-Sama) | 8 (11 raw) | **Keep as the single list**, shortened: name, location, hours and links. One sentence at the top: "Access and prices are set by each operator." |
| 5 | T1 › Location not confirmed (2) | Kepler, DaySleeper (rest areas), all fields "not published" | 1,161 | no | Facilities › Rest area; Transit layover | 1 | **Shorten** to 2 rows. |
| 6 | KLIA Terminal 2 › After security (1) | Travel Club Lounge | 694 | no | Block 7 (3 Travel Club entries) | 1 | **Keep**, shortened. |
| 7 | Lounges and rest Malaysia Airports lists (7) | Intro, Official + source line; Lounge (6) and Hotel (1) accordions **open by default**: KLIA Global Lounge, Travel Club Lounge & Bar, Plaza Premium Lounge, Travel Club ×3, Malaysia Healthcare Concierge, Sama-Sama Express; links "Also described above", "See it in the floor plan's list" | 2,248 | no | **Block 4 and block 6: the same lounges, as the "Also described above" links admit** | 10 (12 raw) | **Merge** into blocks 4 to 6 (add the 2 lounges that appear only here) and **remove**. |
| 8 | Rest airside or landside? | For transit passengers (Suggestion): stay airside / go landside; "Plan your connection" | 861 | no | Transit | 1 | **Move** to Transit; leave a one-line link here. |
| 9 | Not listed here | Why some lounges are missing; links | 404 | no | Gaps page | 3 | **Move** (C9). |

### 4.11 Transit `/en/kul/transit`

Phone 11,921 / desktop 6,187. Screenshots: `S/kul-transit-phone.png`, `S/kul-transit-desktop.png`.

| # | Block | What it says / does | h @390 | 1st | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|:-:|---|---:|---|
| 1 | Intro | "In the terminal", H1 "Transit and connections at KLIA", "Tell us how you arrive and leave. We show the steps for your connection." | 101 | yes | — | 0 | **Shorten.** |
| 2 | Photo band | — | 140 | yes | — | 0 | **Remove** (C7). |
| 3 | Plan your connection | Verdict summary at the top ("Looks workable · Our estimate 55 min to 1 h 50 min; your time 2 h · See the plan"); You arrive at T1 / T2; International / Domestic; Your next flight leaves from T1 / T2; International / Domestic; One booking / Separate tickets; Time between flights (select) | 857 | partly | Block 4 repeats the verdict | 2 (11 raw controls) | **Keep.** It is the page's tool. Drop the top summary, since the result follows immediately. |
| 4 | Your plan | How much time you need (Estimated, "Looks workable", estimate, your time, "If it is tight: what to do"); "You stay in the secure area" route card; Your steps 01 Leave the aircraft, 02 Follow the signs, 03 Go to your gate (with an Aerotrain status box and a C gates box, 3 sources); How we estimate it (Estimated, "Confirm the minimum connection time…", Part of the connection); "Your rights during delays" | 2,380 | no | Hub Services now (Aerotrain status) | 5 | **Shorten**: verdict, 3 steps, one "Confirm with your airline" line. Remove the status box (no status is known) and "How we estimate it" (put it in a disclosure). |
| 5 | Changing terminals at KLIA | Services now (Train, Shuttle: "Status not available", footnote); warning "Changing terminals means leaving the secure area"; Between the terminals: Train card, Shuttle card; All details; Sources (4) | 2,037 | no | **Transport › Between the terminals (identical)**; hub Services now | 5 | **Remove**; show it only when the planner's result is "change terminals", as one line with "How to change terminals ›" (to Transport). |
| 6 | With a long layover | "See every lounge and hotel at KLIA"; Sama-Sama Express, Kepler, DaySleeper cards; "Leaving the airport between flights": Valid travel documents, Malaysia Digital Arrival Card; Sources (5) | 2,154 | no | Lounges (the same 3 places) | 2 | **Shorten**: one link to Lounges plus the two "leaving the airport" facts as rows. |
| 7 | If your first flight is late | "Act early…"; Check travel notices; 3 Q&A cards; Sources (4); Your rights during delays | 1,430 | no | Flight detail › delayed or cancelled | 3 | **Shorten** to one card and the links. |
| 8 | How to read this guidance | Official / Estimated / Demonstration data legend | 393 | no | Map, Penang transit, Shops ("How sure we are") | 0 | **Remove** (one explanation on About this prototype). |

### 4.12 Penang (small airport): differences from KLIA

Screenshots: `S/pen-*-phone.png`, `S/pen-*-desktop.png`, sheets `S/sheets/pen-*`.

- **Hub** (8,159 / 4,639) uses the KLIA template without "Services you can book":
  - Hero, 840 px. No terminal switch. Status line: "Newest notice in effect: Penang airport is being expanded…". Find a flight.
  - Tabs: 8 ready, a "Coming soon" caption, then a dashed "Shops and food".
  - At a glance, 931 px: 3 tiles plus Services now with demo queue estimates.
  - Notices, 329 px.
  - Explore, 1,094 px: Flights, Terminal map, 2 Lounges, and **"Shops and food · Coming soon"**.
  - What do you need, 1,451 px: the 4 tasks over 5 to 6 tiles.
  - Key facts and contacts, 1,493 px: "This airport's own phone number: Not published", then 2 group cards.
  - Verdicts as for KLIA (4.1). The Explore tile for a coming-soon section is a tile to nothing: **remove** it.
- **Map** (10,831 / 6,463): the plan is small (3 levels, 10 places), but **"Published, without a position on the plan" is 6,262 px (20 cards, 58 % of the page)**. That block alone has 40 "not published" lines and 21 "Sources" toggles. **Move** it, as for KLIA (4.4 #8).
- **Facilities** (5,783): 3 cards (Lounge 2, Information counter 1), "Not published yet" (497), the 13-place accordion (636). Same merge as KLIA.
- **Transport** (5,727): Compare your options (2,561), Not covered here yet (472), gaps (157). No answer card. Fine once shortened.
- **Parking** (7,681): the same 5 blocks as KLIA (730 + 1,472 + 1,779 + 884 + 157). Same verdicts.
- **Lounges** (5,072): At a glance; After security (2), 1,157 px; "Rest airside or landside?" (861, the same explainer as KLIA); Not listed here (356). The explainer is 17 % of the page: **move** it to Transit.
- **Transit** (5,492):
  - "No verified transfer information for Penang yet" (322)
  - "Connections anywhere: the basics" (424)
  - "Connecting at KLIA?" (176)
  - "If your first flight is late" (1,430, the same 3 Q&A cards as KLIA)
  - the legend (393)

  Generic content makes up 2,247 px of a page with no Penang facts. **Shorten** to the one honest line plus the KLIA link and "If your flight is late ›".
- **Shops and food (coming soon)** (5,883): see 4.14.
- **Flights** (5,654): as KLIA. Calm.

### 4.13 Kota Kinabalu: the second empty state

The hub (8,005 / 4,590) is the same as Penang's. The **tab for the Terminal map is marked "Coming soon"**, yet `/en/bki/map` shows a different empty state from every other coming-soon page: "No map for Kota Kinabalu International Airport yet. We only draw a schematic map where our sources describe the terminal layout." It has two links (facilities directory, official airport page) and is 2,615 px; the coming-soon template is 5,310 px. Pick one empty state. The short BKI one is the better model, because it says what is missing and where to go instead.

### 4.14 Pangkor (coming soon) hub and section pages

Screenshots: `S/pkg-hub-phone.png`, `S/pkg-hub-desktop.png`, `S/pkg-flights-*.png`, `S/pkg-transport-*.png`, `S/pen-shopdine-*.png`; Sections panel `S/nav/phoneSectionsPkg.png`.

**Pangkor hub** (5,698 / 2,998):

| # | Block | What it says / does | h @390 | 1st | Same information elsewhere | Choices | Verdict |
|---|---|---|---:|:-:|---|---:|---|
| 1 | Hero | Photo; "STOLport · Pangkor Island, Perak"; H1 "Pangkor Airport"; "PKG · Airport time 21:50 UTC+8". No search, no status | 394 | yes | — | 0 | **Keep.** |
| 2 | Tabs | Overview, then "Coming soon" and **8 dashed pills** | 57 | yes | Block 5 | 9 | **Remove** the coming-soon pills (8 choices that lead to empty pages). Show "Overview" only, or no strip. |
| 3 | Notices for Pangkor | "0 notices shown · No notices in our sources for this airport." All travel notices | 262 | yes | Footer | 1 | **Remove** when there are none (keep the footer link). |
| 4 | Limited information in this prototype | "We have confirmed this airport in the network directory, with its name, code and location. We have not verified flights, facilities or transport for it, so none are shown. For anything else, use the official channels below." | 268 | partly | Block 5 intro; coming-soon pages | 0 | **Keep** as the page's one honest sentence (shortened). |
| 5 | Explore Pangkor | "Sections marked 'Coming soon' open a page that explains…"; **4 "Coming soon" photo tiles** (Flights, Terminal map, Shops and food, Lounges) | **1,094** | no | Block 2 | 4 | **Remove** (19 % of the page, leading only to placeholders). |
| 6 | Empty section | `<section class="py-14 md:py-16">` with an empty Suspense boundary: 112 px of blank | 112 | no | — | 0 | **Remove (bug).** |
| 7 | Key facts | IATA PKG "Not yet verified" (Estimated); ICAO WMPA "Not confirmed by our research" (Estimated); STOLport "Not yet verified"; Location (Official); Airlines "Not published · Our sources do not say which airlines fly here"; 1 source; As of 29 Apr 2024 | 827 | no | Hero | 1 | **Shorten** to code and location. Remove unverified fields. |
| 8 | Official contacts | "This airport's own phone number: Not published. The lines below are Malaysia Airports group contacts…"; 2 group cards; official website line | ~550 | no | Footer (identical 2 contacts) | 3 | **Shorten** to one row (footer already has them). |

**Coming-soon section page** (`/en/pkg/flights`, `/en/pkg/transport`, `/en/pen/shop-dine`: 5,310 to 5,883 px):

| # | Block | What it says / does | h @390 | 1st | Choices | Verdict |
|---|---|---|---:|:-:|---:|---|
| 1 | Airport band | PKG Pangkor, time, Sections | 56 | yes | 2 | Keep. |
| 2 | Coming-soon hero | Photo (240) with caption; "Coming soon" pill; "STOLport · Pangkor Island, Perak"; H1 "Transport at Pangkor"; "This page is on its way. Here is what it will show when it is ready, and what you can already use for Pangkor."; "What is ready now ↓"; photo caption "Illustrative photograph: …" and credit | 762 | yes | 2 | **Shorten** to H1 plus one sentence ("Not available for Pangkor yet"); no photo. |
| 3 | Not here yet | "this prototype shows only what it has checked against a first-hand source…"; "What this prototype has not verified ›" | 128 | no | 1 | **Remove** (it repeats the hero). |
| 4 | What this page will show | "In the finished page · A STOLport"; 2 to 4 numbered promises ("01 Getting to the island…", "02 Being met…") | 570–676 | no | 0 | **Remove.** This is roadmap copy for the pitch, not for a passenger. |
| 5 | Ready now for Pangkor | Only "Airport overview" (Penang: 7 cards) | 301–1,172 | no | 1–8 | **Remove** (the band already links the overview; the Sections panel lists the ready sections). |
| 6 | Where this page is ready | 3 large photo cards: "Transport at Penang / KLIA / Kota Kinabalu · Open" | 302–718 | no | 1–3 | **Shorten** to one text line: "Ready at: Penang, KLIA, Kota Kinabalu". |
| 7 | Where to check today | Official Malaysia Airports website; +60 3 8777 0000; Ask a question (concierge) | 522–546 | no | 3 | **Keep.** This is the useful part. |

---

## 5. Malay spot-check (`/ms/kul`, `/ms/kul/transport`, `/ms/kul/shop-dine`, `/ms/pkg`)

Screenshots: `S/ms-*-phone.png`, `S/ms-*-desktop.png`, `S/sheets/ms-kul-hub-phone-s1.jpg`, `S/sheets/ms-kul-transport-desktop-first.jpg`.

| Page | EN @390 | MS @390 | Δ | EN @1440 | MS @1440 |
|---|---:|---:|---:|---:|---:|
| KLIA hub | 9,591 | 9,841 | +2.6 % | 5,404 | 5,585 |
| Transport | 9,616 | 10,084 | +4.9 % | 6,900 | 7,280 |
| Shops and food | 32,109 | 34,592 | +7.7 % | 19,599 | 20,960 |
| Pangkor hub | 5,698 | 5,877 | +3.1 % | 2,998 | 3,106 |

- The structure, blocks and choice counts are identical to English (56 / 61 distinct on the hub). Every duplicate in 2.3 exists in Malay too.
- **Desktop:** all 9 Malay tabs fit on one row at 1,440 px: "Gambaran keseluruhan · Penerbangan · Peta terminal · Kemudahan · Pengangkutan · Parkir · Kedai dan makanan · Ruang menunggu (lounge) · Transit". The header's 6 links also fit.
- **Phone hub tab strip:** "Gambaran keseluruhan" takes about 180 px, so only about 2.5 tabs show before the fade. That is one more reason to give the hub a Sections grid instead of a sideways strip.
- **Phone:** queue-estimate rows wrap to two lines ("Pemeriksaan keselamatan T1 / kira-kira 7 min"), and "Fast Track (laluan pantas)" wraps to two lines on both cards. Shortening those blocks (4.1 #5, #10) removes both problems.
- No untranslated strings were seen on these pages.

---

## 6. What to change: navigation, then a cut list that keeps everything reachable

### 6.1 Navigation (Apple-like, within round-14 decisions)

1. **Make "At the airport" a menu that opens** (desktop header and phone Menu), Apple "Explore"-style.
   - With an airport chosen it lists every section of that airport at a glance: Overview, Flights, Terminal map, Facilities, Transport, Parking, Shops and food, Lounges, Transit, Travel notices.
   - It also offers "Change airport". Coming-soon sections go in a lighter line: "Not yet available here: …".
   - Without an airport chosen, the same panel shows the airport list first.
   - This puts Map, Parking, Lounges, Transit and the overview **one tap from anywhere**; today they are three taps away.
2. **Make the airport chooser go to the airport** (or offer "Go to KLIA ›" after choosing). It already does that on the national hub pages.
3. **Use one local bar on airport pages.**
   - Desktop: merge the airport band and the 9 tabs into one sticky bar of about 48 px with "KLIA" (overview), Flights, Terminal map, Getting here, Shops and food, and "More" (Facilities, Parking, Lounges, Transit). Or keep 9 if they fit, but drop the 4 header links that repeat them while on an airport page.
   - Phone: keep the band with **Sections** (already the right pattern) and add it to the **hub** and the **flight detail**.
4. **Hide coming-soon sections** from tabs and grids, and list them once in the Sections panel and the "At the airport" menu.
5. **Footer as the complete directory**: add an "At the airport" column (the chosen airport's sections, KLIA by default) and an "Airports" link list. On phones, collapse the footer groups (22 links, 1,818 px) into disclosures.
6. **One naming scheme.** Use the section names everywhere (nav, tabs, eyebrows, H1s): "Facilities", not "At the airport" landing on Facilities; no "Shops and lounges" or "Getting here" eyebrows.

### 6.2 The hub as the "at a glance" page

**Phone, about 3 screens of body:**

1. Hero: name, clock and terminal switch. A status line only when something is in effect.
2. A single flight field.
3. **One grid of equal tiles**, one per section, each with a single live number or fact. For KLIA (illustrative wording):
   - Flights: "Next departure 22:30"
   - Terminal map: "2 terminals"
   - Getting here: "From RM 55 to KL Sentral"
   - Parking: "4 car parks"
   - Shops and food: "214 places"
   - Lounges: "11 lounges and places to rest"
   - Facilities: "Prayer rooms, ATMs, baby care…"
   - Transit: "Plan your connection"
   - Travel notices
4. "About KLIA", collapsed: key facts and contacts.

That replaces At a glance, Explore, What do you need, the departures preview, Services now and Services you can book, and the tab strip on the hub.

### 6.3 Cut list with rough savings at 390 px (body only, footer excluded)

| Page | Today | Main cuts (sections above) | Rough after |
|---|---:|---|---:|
| KLIA hub | 7,627 | One grid replaces 4, 7, 8 and 9; remove 5; move 10 and 11; shorten 12 | ~2,400 |
| Flight detail (scheduled) | 4,892 | Collapse My needs and later steps; remove "AirAsia at KLIA" | ~2,600 |
| Terminal map | 6,827 | Move "Published, without a position" (4,133); shorten About | ~2,000 |
| Facilities | 10,748 | One list of kinds (merge 5 + 7); remove photo, "Not published yet" | ~2,500 |
| Transport | 7,653 | Rows not cards; one scam line; shorten terminals and inside | ~3,500 |
| Parking | 7,769 | Collapse estimate and Where I parked into sheets; fold cards into the table | ~2,500 |
| Shops and food | 30,145 | Show 24 tiles and "Show all"; remove At a glance and "What the sources tell us" | ~5,000 (more on demand) |
| Outlet | 2,747 | Shorter plate; remove "not published" rows; sources closed | ~1,600 |
| Lounges | 9,682 | Merge the two lists; one access line; move the explainer | ~3,500 |
| Transit | 9,957 | Remove "Changing terminals" (link to Transport); shorten layover and late; remove legend | ~3,800 |
| Penang map | 8,765 | Move the unplaced list (6,262) | ~2,300 |
| Pangkor hub | 3,735 | Remove coming-soon tiles (1,094), empty section (112), notices (262); shorten facts and contacts | ~1,400 |
| Coming-soon section page | 3,346 | Remove promises, "Ready now", "Not here yet"; one line for other airports | ~1,000 |

### 6.4 Completeness check: where each removed or moved item stays reachable

| Removed or moved | Still reachable at |
|---|---|
| Hub tiles (At a glance, Explore, What do you need) | The one section grid on the hub, the Sections panel, the new "At the airport" menu |
| Hub departures preview | Flights tile and flight search on the hub; Flights in the bottom bar and menu; home page preview |
| Hub "Services now" and queue estimates | Flight detail (queue estimates, marked Demo); Travel notices (any notice in effect); status line when something is in effect |
| Hub notices block | Status line (in effect today), Travel notices tile, footer |
| Fast Track cards | Facilities list ("Fast Track"), flight detail step |
| Key facts, contacts | "About KLIA" disclosure on the hub; Help (all contacts); footer (group contacts) |
| Map "Published, without a position" | List of places ("location as published" entries) and Facilities kinds |
| Facilities cards (Lounge, Hotel) | Lounges |
| Lounges "Malaysia Airports lists" duplicate | Merged into the single lounge list (the 2 extra names kept) |
| "Rest airside or landside?" | Transit |
| Transit "Changing terminals" | Transport › Between the terminals (link from the planner result) |
| Transit layover places | Lounges (link) |
| "What we have not verified" blocks | One line per page and the footer → gaps page |
| Legends ("How to read this guidance", "How sure we are", "What the sources tell us") | About this prototype |
| Per-card "Sources" and "As of" | One "Sources" disclosure per section (kept); dates inside it |
| Photo bands and credits | Hub hero keeps its photo; all credits on the Photo credits page |
| Coming-soon tiles and pills | One "Not yet available here" line in the Sections panel and the "At the airport" menu; the coming-soon pages stay at their URLs |
| Demo markers | Kept on every simulated surface (board, flight status, queue estimates, car-park space), once per surface |

Nothing a passenger needs becomes unreachable. Every section stays one tap from a menu that lists all of them, and every fact stays on the page whose subject it is.

---

## Appendix: screenshot index

`S = /tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/r15/audit-airport/`

| What | Files |
|---|---|
| Full pages, phone and desktop (29 pages × 2) | `S/<id>-phone.png`, `S/<id>-desktop.png`, where id is one of: kul-hub, kul-flights, kul-flight, kul-flight-now, kul-map, kul-facilities, kul-transport, kul-parking, kul-shopdine, kul-outlet, kul-lounges, kul-transit, pen-hub, pen-flights, pen-map, pen-facilities, pen-transport, pen-parking, pen-shopdine, pen-lounges, pen-transit, bki-hub, bki-map, pkg-hub, pkg-flights, pkg-transport, ms-kul-hub, ms-kul-transport, ms-kul-shopdine, ms-pkg-hub |
| Flights board without scrolling (all rows painted) | `S/kul-flights-initial-phone.png`, `S/kul-flights-initial-desktop.png`, `S/pen-flights-initial-*.png` |
| Contact sheets used for review | `S/sheets/<id>-<vp>-s<n>.jpg` (123 sheets); first desktop screens of Transport: `S/sheets/kul-transport-desktop-first.jpg`, `S/sheets/ms-kul-transport-desktop-first.jpg` |
| Phone Sections panel (KLIA, Penang, Pangkor) | `S/nav/phoneSectionsKul.png`, `S/nav/phoneSectionsPen.png`, `S/nav/phoneSectionsPkg.png` |
| Phone Menu (nothing chosen; on KLIA) | `S/nav/phone-menu.png`, `S/nav/phone-menu-on-kul.png` |
| Search dialog, concierge dialog, airport chooser | `S/nav/phone-search.png`, `S/nav/desktop-dlgSearch.png`, `S/nav/desktop-dlgConcierge.png`, `S/nav/phone-choose-airport.png`, `S/nav/phone-choose-airport-open.png`, `S/nav/desktop-choose-airport-open.png` |
| National "At the airport" page and "Choose an airport" page (phone, first 1,700 px) | `S/nav/phone-hubs-pair.jpg` |
| Raw data | `S/results.json`, `S/tree.json`, `S/counts.json`, `S/sections.json`, `S/smallprint.json`, `S/nav/nav.json` |
| Scripts | `S/measure.js`, `S/tree.js`, `S/counts.js`, `S/sections.js`, `S/smallprint.js`, `S/nav.js`, `S/choose.js`, `S/hubs.js`, `S/sheets.py` |
