# Round 15 audit 1: the global shell, the home page and the national pages

Auditor 1 of 3. Scope: the shell on every page (alert strip, concept banner, utility bar, main navigation, airport chooser, search, saved, concierge, phone bottom bar, phone menu, footer), the home page (`/en`, `/ms`) and the national-level pages `/en/flights`, `/en/map`, `/en/facilities`, `/en/transport`, `/en/parking`, `/en/shop-dine`, `/en/lounges`, `/en/airports`, `/en/airports/not-published`, `/en/search`, `/en/concierge`, `/en/journey`, `/en/offline`.

The owner's words this audit answers: "the web feels so busy ... i dont really know where to navigate ... 1. Really remove what is unnecessary 2. Think through where a customer might press and get at a glance of all the sections first before making the next choice rather than dumping everything upfront 3. It still has to be complete nonetheless."

## How this was measured

- Build: production build of HEAD `93494fd`, already running at `http://localhost:3702`. Date: 13 December 2026, evening (the demo flight data follows the clock).
- Driven with Playwright (Chromium). Phone = 390 x 844, `isMobile`, `hasTouch`. Desktop = 1440 x 900. Fresh browser context per page, so **no airport is chosen** (a first visit) unless a row says "KLIA chosen". Each page was scrolled top to bottom first so lazy sections and reveals ran, then measured at scroll 0.
- **Height**: `document.documentElement.scrollHeight`. "Screens" = height / 844 on the phone.
- **Choices**: links, buttons, form fields, tabs, chips and segmented controls that are visible. **Distinct** means one per destination or control: two links to the same URL count once; each option of a segmented control (for example Departing / Arriving / Transiting / Meeting someone) counts once. The visually hidden skip link is not counted.
- **First screen**: anything whose box overlaps the window at scroll 0, including the fixed phone bottom bar, and including items at the right edge of a horizontal rail that are partly visible.
- **Small print**: provenance labels, demo badges, source lines, dates, credits and disclaimers. I also listed every visible run of text set at 13 px or less (the caption sizes are 12 px).
- Scripts, raw JSON per page and every screenshot are in the scratch folder `/tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/r15/audit-shell-home/` (`measure.js`, `overlays.js`, `smallprint.js`, `data/*.json`, `sp/*.txt`, `shots/*.jpg`). Screenshot paths in this document are relative to that folder's `shots/` subfolder; the full index is in the appendix.

---

## 0. The findings that matter most

1. **The home page is 10,422 px tall on a phone: 12.3 screens** (Malay 11,051 px, 13.1 screens). On a desktop it is 7,177 px, 8 screens. It has 7 content sections plus a footer, and it offers **74 distinct choices** (89 interactive elements) on the phone and 76 (103) on the desktop.
2. **The first screen asks for too many decisions.** The phone home shows **21 distinct choices** before any scrolling. They come from 6 separate groups: the alert, the banner, the header, the hero search with 3 of its 6 section chips, 4 "what are you doing today" tabs, and an operational notice with 3 more cards. On the desktop it is **28 choices** in 5 groups. An Apple-style first screen shows one headline, one line and one or two actions.
3. **There is no "at a glance" menu.** The 6 desktop navigation items (Flights, Plan your journey, At the airport, Shops and food, Transport and parking, Help) are plain links. Nothing opens when you hover or click (I checked: no `aria-haspopup`, and hovering opened no panel). So "At the airport" hides Terminal maps, Facilities, Lounges and Transit behind one link, and "Transport and parking" hides Parking. A passenger cannot see what is inside a category before they commit to it.
4. **Three national pages can only be reached from the home page.** `/en/map`, `/en/lounges` and `/en/parking` are linked only from the home hero's section tiles (and Map and Parking from the search palette's quick links). They are in no navigation bar, no menu, no footer and on no other page I audited. On a phone, Terminal map, Lounges and Shops and food are chips off the right edge of the hero rail, so a passenger has to swipe to find them.
5. **The 7 national section pages share one template, and most of each page is about what is missing.** Each has a video or photo hero (666 to 719 px on the phone), a "Choose your airport" button, tiles for the airports where the section is ready, and then a large "N airports are coming soon" map panel. On a phone the first screen shows **only the hero**: the first airport tile starts at y = 828 to 865, under the bottom bar. The coming-soon panel is the largest block on 6 of the 7 pages. On `/en/shop-dine` it is **1,968 px against 372 px** for the one ready airport; on `/en/map` it is 1,968 px against 616 px.
6. **The same Malaysia map drawing appears on 9 of the 14 pages in scope**: the home, `/airports` and all 7 section pages. Each copy has a legend and the 12 px note "Coastlines: Natural Earth, public domain ... Not for navigation."
7. **The phone footer is 1,818 px, 2.15 screens, on every page.** On `/en/search` it is 65 % of the page and on `/en/journey` 50 %. And it is **not a complete directory**: it lists Airports, Plan, My journey, Notices, Accessibility, Help, three corporate links, six legal links and two contacts, but not Flights, Terminal maps, Facilities, Lounges, Shops and food, Transport, Parking or Transit. In the Apple pattern the footer is the full site map; here the passenger sections are missing from it.
8. **Shell chrome takes 24 % of the phone's first screen**: alert strip 57 px, concept banner 33 px, header 56 px and bottom bar 59 px add up to 205 of 844 px. On the desktop it is 145 of 900 px (16 %).
9. **Honesty labels repeat.** The home page links to "About this prototype" **5 times** (banner, board, journey card and twice in the footer). It shows "Demo" or "Demonstration data" in 6 places, the Official / Estimated / Suggestion legend twice (journey section, concierge page) and the concept disclaimer 3 times (banner, footer card, footer legal line). On the desktop home's first screen I counted **22 separate runs of 12 px text**.
10. **Two searches sit on the same screen.** The hero's flight search ("Flight, city or airline") and the bottom bar's site search ("Search") look alike, but they search different things. `/en/journey` has a third copy of the flight search, and the airport chooser has its own search box.
11. **The concierge appears in 4 forms**: the header button (desktop) or Menu row (phone), a home section with 3 sample questions and a sample answer, the quick link in the search palette, and the `/en/concierge` page with 11 questions. The panel shows 6 questions and the home 3.
12. **The desktop home's "Departing now" card repeats the board below it.** It shows 3 flights, and the board two scrolls further down shows the same 3 flights among 8. The "Getting to the airport" card (band) repeats the Transport tile. So `/en/transport` is offered 3 times on the desktop home's first screen and a half.
13. **Things that say nothing.** "Services at KLIA now: status not available (no live feed)" is a button on the home's first screen that opens to report that there is no status. "We will take you straight there, or to its coming-soon page." sits under every section page's picker. Every video hero shows a visible 12 px description of the video ("Illustrative video: Oil palm plantations, a solar farm and a river pass below ...") on top of the credit line.
14. **Some pages are orphans.** `/en/offline` is linked from nowhere (it is the offline fallback). `/en/search` is reached only by typing in the palette and choosing "See all results". `/en/concierge` is reached only from the panel's "Open full page" or the palette's quick link. `/en/airports/not-published` is not a page: it answers with a 308 redirect to `/en/airports`, or to the section's URL when it has `?airport=&section=` parameters.
15. **Malay** makes everything about 6 % taller: home 11,051 px against 10,422 px, footer 1,889 px against 1,818 px. On the phone only 2 of the 6 hero chips are visible ("Penerbangan", "Pengangkutan") against 3 in English. On the desktop the Malay navigation fits at 1,440 px, but it switches to the menu button below 84 rem (1,344 px); English switches below 73 rem (1,168 px).

---

## 1. Every page in one table

There are 14 URLs in scope; `not-published` redirects. Choices are distinct as defined above.

| Page | Height 390 | Screens | Height 1440 | Main content 390 | Footer 390 | 1st-screen choices 390 | 1st-screen choices 1440 | Whole-page choices 390 / 1440 | Choices in `<main>` 390 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/en` home | 10,422 | 12.3 | 7,177 | 8,459 | 1,818 | **21** | **28** | 74 / 76 | 52 |
| `/ms` home | 11,051 | 13.1 | 7,426 | 9,016 | 1,889 | 21 | 28 | 74 / 76 | 52 |
| `/en` home, KLIA T1 chosen | 10,465 | 12.4 | 7,177 | 8,501 | 1,818 | 21 | 28 | 72 / 74 | 50 |
| `/en/flights` | 6,390 | 7.6 | 3,992 | 4,426 | 1,818 | 10 | 19 | 66 / 70 | 42 |
| `/ms/flights` | 6,795 | 8.1 | 4,089 | 4,760 | 1,889 | 10 | 19 | 66 / 70 | 42 |
| `/en/map` | 5,720 | 6.8 | 3,243 | 3,756 | 1,818 | 10 | 20 | 67 / 71 | 42 |
| `/en/facilities` | 6,112 | 7.2 | 3,634 | 4,149 | 1,818 | 10 | 19 | 73 / 78 | 48 |
| `/ms/facilities` | 6,423 | 7.6 | 3,731 | 4,388 | 1,889 | 10 | 19 | 73 / 78 | 48 |
| `/en/transport` | 5,891 | 7.0 | 3,172 | 3,927 | 1,818 | 10 | 19 | 70 / 73 | 45 |
| `/en/parking` | 5,907 | 7.0 | 3,160 | 3,943 | 1,818 | 10 | 20 | 67 / 71 | 42 |
| `/en/shop-dine` | 5,439 | 6.4 | 3,214 | 3,475 | 1,818 | 10 | 19 | 67 / 70 | 42 |
| `/en/lounges` | 5,907 | 7.0 | 3,172 | 3,943 | 1,818 | 10 | 20 | 67 / 71 | 42 |
| `/en/airports` | 8,105 | 9.6 | 4,866 | 6,141 | 1,818 | 12 | 25 | 72 / 76 | 48 |
| `/ms/airports` | 8,719 | 10.3 | 4,994 | 6,684 | 1,889 | 12 | 24 | 72 / 76 | 48 |
| `/en/airports/not-published` | 308 redirect to `/en/airports` | | | | | | | | |
| `/en/search` | 2,792 | 3.3 | 1,672 | 829 | 1,818 | 9 | 19 | 27 / 31 | 2 |
| `/en/concierge` | 4,127 | 4.9 | 1,941 | 2,163 | 1,818 | 16 | 31 | 45 / 49 | 23 |
| `/en/journey` (nothing saved) | 3,625 | 4.3 | 2,210 | 1,662 | 1,818 | 8 | 17 | 29 / 37 | 6 |
| `/en/offline` | 4,520 | 5.4 | 2,219 | 2,557 | 1,818 | 9 | 18 | 27 / 31 | 7 |

How much of each first screen is the shell: on the phone the shell supplies **8** of the first-screen choices on every page (alert "Details", concept banner, logo, Choose airport, then the bottom bar's Flights, Search, Journey and Menu; the bar's Home goes to the same URL as the logo). On the desktop it supplies **17 to 18** (alert, 5 utility links, logo, 6 navigation links, Choose airport, Search, My journey, Concierge; off the home page the "EN" link points at the current page and counts separately). So on a phone section page only **2** of the 10 first-screen choices belong to the page (the hero's airport picker and Pause), and the picker opens the same dialog as the header's "Choose airport".

---

## 2. The global shell

### 2.1 What sits around every page

| Shell part | Height 390 | Height 1440 | Where |
|---|---:|---:|---|
| Alert strip (red band) | 57 (2 lines) | 44 | Top of every page, scrolls away |
| Concept banner / utility bar (midnight band) | 33 | 33 | Below the alert strip, scrolls away |
| Header (logo, navigation, tools) | 56 | 68 | Sticky |
| Phone bottom bar | 59 | not shown | Fixed at the bottom, below 768 px |
| Footer | 1,818 (Malay 1,889) | 652 (Malay 708) | End of every page |
| **Total chrome on the first screen** | **205 of 844 px (24 %)** | **145 of 900 px (16 %)** | |

### 2.2 Shell blocks, one by one

| # | Block | What it says / does | Height 390 / 1440 | First screen | Same thing elsewhere | Distinct choices | Verdict |
|---|---|---|---|---|---|---:|---|
| S1 | **Alert strip** | "Alert · Example only: a critical disruption would be announced here. [Demo] Details ›". Links to `/en/notices#demo-critical-alert`. | 57 / 44 | yes, both | The notices page has a demo-alert panel. On the home page, "Operational notice" (band) is a second notice slot directly below. | 1 | **Keep (round 14 decision), shorten to one line at 390 px.** Today the demo copy wraps to 2 lines on the phone. For example: "Example alert (demo) · Details ›". Keep the Demo marking. Remove the home's separate notice card (H2b) so there is only one notice slot. |
| S2 | **Concept banner** (phone: "Concept prototype, not official ›"; desktop: "Concept prototype, not an official Malaysia Airports website ›") | Links to `/en/about-this-prototype`. | 33 / 33 | yes | Repeated by the footer's "What this prototype is" card, the footer legal line, and "About" links on the board and journey card. | 1 | **Keep (rule).** Make it the only up-front honesty line: remove the repeats lower on the page (see H3, H5, F2). |
| S3 | **Utility links (desktop only, same band)**: Assistance, Corporate site ↗, EN / BM, Display settings | Assistance → `/en/accessibility`; Corporate → `/en/corporate`; language switch; opens the Display and accessibility panel. | in S2 | yes (desktop) | Assistance: footer twice (as "Assistance and accessibility" and "Accessibility statement", both `/en/accessibility`) and in the phone menu. Corporate: footer and phone menu. EN / BM: footer and phone menu. Display settings: phone menu only. | 5 | **Move.** Assistance goes into the Help menu (still one interaction from every page). Corporate goes to the footer only. Display settings becomes a footer link and a Help-menu item. **Keep EN / BM** at the top: this is a bilingual site and the language switch must stay one tap away. |
| S4 | **Logo** | Home. | in header | yes | Bottom bar "Home"; footer logo. | 1 | Keep. |
| S5 | **Main navigation (desktop, at 73 rem / 84 rem and wider)**: Flights, Plan your journey, At the airport, Shops and food, Transport and parking, Help | Plain links. With no airport chosen they go to `/flights`, `/guides`, `/facilities`, `/shop-dine`, `/transport`, `/help`; with an airport chosen, to that airport's section (for example `/en/kul/facilities?t=T1`). **Nothing opens on hover or click.** | in header | yes | The home hero tiles (Flights, Transport, Shops and food), the phone menu's "Explore" list, the search palette's quick links. | 6 | **Restructure (the core change).** Turn the items into categories whose menus open and show every item at a glance, Apple-style. See section 9.2 for the proposed contents. "Terminal maps", "Lounges", "Parking" and "Transit" must each become visible by name. |
| S6 | **Airport chooser** (header pill "Choose airport", gold-edged until chosen; then "KUL T1 KLIA Terminal 1") | Opens "Choose an airport": a search box, then Main airports 7, Domestic airports 17, STOLports 17, and a pinned "See all 39 airports ›". **43 choices**; content 3,014 px on the phone (3.6 screens inside the sheet) and 2,574 px in a 768 px desktop dialog. | in header | yes | The same dialog opens from every section page's "Choose your airport", the home board's "Choose an airport for its full board", the home Shop and dine "Choose an airport to browse" and the phone menu's first row. `/en/airports` is the full-page version. | 1 (43 inside) | **Keep.** It is the one control that sets context for the whole site. Inside the dialog, consider collapsing STOLports (17 rows that all lead to "Directory only" pages) behind a "Show 17 STOLports" row. |
| S7 | **Search (site)**: desktop magnifier icon (Ctrl K), phone bottom-bar "Search" | Opens a palette: a field plus 8 quick links (Flights, Terminal map, Transport, Parking, Travel notices, All airports, Ask the concierge, Assistance) and the footnote "Flights are demonstration data". Typing gives grouped results and "See all results" → `/en/search?q=`. | icon / in bar | yes | The home hero's flight search, `/en/journey`'s flight search and the chooser's search are separate search boxes. | 1 (10 inside) | **Keep.** Make its label distinct from the hero's flight search (see H1). The palette's quick links are a good "at a glance" list. They are the only shell route to `/en/map` and `/en/parking` today. |
| S8 | **Saved / My journey**: desktop bookmark icon ("My journey: nothing saved yet"), phone bottom-bar "Journey" | → `/en/journey`, with a gold count badge once something is saved. | icon / in bar | yes | Footer "My journey", phone menu "My journey". | 1 | **Keep.** It works like Apple's bag icon. |
| S9 | **Concierge button**: desktop sparkle icon; on the phone only in the Menu ("Ask the concierge") | Opens a side panel: "Answers from sourced content, with sources", "Answering for Any airport", a privacy box, "AI wording and saved flight", 6 "Try asking" questions, a question field and "Open full page" → `/en/concierge`. **12 choices.** | icon | desktop yes, phone no | Home section "Ask in your own words" (3 questions plus a sample answer), search quick link, `/en/concierge` (11 questions). | 1 (12 inside) | **Keep one entry point per device** (header icon on desktop, menu or search on the phone). Remove the home section (H6). Trim the panel to 4 questions and fold the privacy box into one line. |
| S10 | **Phone menu button** (bottom bar "Menu"; on desktop only below 73 rem / 84 rem) | Opens a full-screen sheet, **1,525 px tall (1.8 screens), 28 controls**: Choose airport; "Explore": Flights, Plan your journey, At the airport, Shops and food, Transport and parking, Help, Assistance, Call Malaysia Airports (+60 3 8777 0000); "More": My journey, Travel notices, All airports, Ask the concierge, Corporate site, About this prototype; "Language": English / Bahasa Malaysia; "Display and accessibility": Theme (3), Text size (3), High contrast, Reduce motion, Reset. 13 controls are visible before scrolling. | sheet | n/a | It repeats the desktop navigation exactly, so the same items stay hidden (no Terminal maps, Lounges, Parking, Facilities or Transit by name). Language and display settings also appear in the footer and utility bar. | 28 | **Restructure.** List every section by name (section 9.2), as large rows, on the first screen of the sheet. Put Display settings behind one row ("Display and accessibility ›") instead of 8 inline toggles. Move Corporate site and About this prototype to the footer. Keep the airport row at the top and the Call row. |
| S11 | **Phone bottom bar**: Home, Flights, Search (raised), Journey, Menu | Fixed. Flights follows the chosen airport (`/en/flights`, or `/en/kul/flights?t=T1` once KLIA T1 is chosen). | 59 | yes, every phone page | Home duplicates the logo. | 5 | **Keep.** It is the clearest navigation on the site. Optionally replace "Home" (the logo already goes home) with "Airport", so context and sections are one tap away. Not essential. |
| S12 | **Breadcrumbs / back link** | Desktop section pages show "Home › Transport and parking" in the hero. On phone utility pages (`/airports`, `/search`, `/concierge`, `/journey`, `/offline`) a "‹ Home" link sits above the title. | 20 to 44 | yes | The logo and bottom-bar Home. | 1 | **Keep, small.** It costs little. |
| S13 | **Pause control on video heroes** | "Pause the background video" (home, `/flights`) or "Pause the background motion" (the other 6 section pages). | 40 to 44 | yes | One per video hero; there are 8 video or motion heroes. | 1 | **Keep wherever video stays** (WCAG 2.2.2). Fewer video heroes (section 4) means fewer pause buttons. |

### 2.3 The footer (every page)

Phone: 1,818 px (2.15 screens). Desktop: 652 px. 20 distinct choices; "About this prototype" and `/en/accessibility` are each linked twice.

| # | Footer block | Contents | Height 390 (approx.) | Duplicates | Verdict |
|---|---|---|---:|---|---|
| F1 | Logo and tagline "Your journey, beautifully connected." | Logo link to the home page. | 150 | Header logo. | Keep the logo; **remove the tagline**: it says nothing a passenger can act on. |
| F2 | "What this prototype is" card | About 50 words: concept, simulated flights, cited sources, "use the official channels"; links "About this prototype →" and "Official Malaysia Airports website ↗". | 300 | The concept banner (S2), the legal line (F7), "About this prototype" again in F5. | **Remove the card.** Keep "Official Malaysia Airports website ↗" as a link in an "About" column. Keep the honesty sentence once, in the legal line (F7). |
| F3 | Passengers (6) | All airports, Plan your journey, My journey, Travel notices, Assistance and accessibility, Help centre. | 300 | The navigation and menu. | **Expand into the full passenger directory** (section 9.3): Flights, Terminal maps, Facilities, Lounges, Shops and food, Transit, Transport, Parking, Plan, Notices, Help, Assistance, Concierge, Search, My journey, Offline access, All airports. |
| F4 | Company (3) | Corporate, Leadership, The network. | in F3 | Utility bar "Corporate site", phone menu. | Keep (move into an "About Malaysia Airports" column). |
| F5 | Transparency and legal (6) | About this prototype, Privacy, Terms, Accessibility statement, Photo credits, Design system. | 330 | "About this prototype" is the second footer link to it; "Accessibility statement" is the second footer link to `/en/accessibility`. | Keep as one "Legal and about" column. **Remove the duplicates**: one About link, and one accessibility link labelled "Assistance and accessibility". |
| F6 | Official contacts | "Malaysia Airports customer support (group line) +60 3 8777 0000", "General enquiries and feedback info@…", note "Group contacts published by Malaysia Airports. They are not lines to a specific airport." | 260 | Phone menu "Call", `/en/concierge` "Speak to Malaysia Airports", help pages. | Keep the two contacts; **shorten the note** (the label "group line" already says it). |
| F7 | Legal line | "An independent concept prototype. Not an official Malaysia Airports website and not connected to airport systems. The Malaysia Airports name and logo are trademarks of Malaysia Airports Holdings Berhad … Airline and shop logos are trademarks of their owners, shown only to identify them." Plus English / Bahasa Malaysia and Back to top. | 200 | S2, F2. | **Keep (rule: trademark credit).** This is the one place for it. |
| | **Phone layout** | Columns stack in two narrow columns plus full-width contacts. | 1,818 | | **Collapse each column into a tap-to-open heading on phones** (Apple's footer does this). With F1 and F2 cut, the phone footer should fall well under one screen. |

---

## 3. The home page

Screenshots: `en-phone.jpg` (390 x 10,422), `en-desktop.jpg` (1440 x 7,177), `ms-phone.jpg`, `ms-desktop.jpg`, `en-kul-phone.jpg` / `en-kul-desktop.jpg` (KLIA T1 chosen).

### 3.1 Blocks in order

The heights at 390 px are block heights; the hero starts under the sticky header (it sits behind the header's frosted bar). "1st" means on the first screen at 390 / 1440.

| # | Block | What it says / does | Height 390 | Height 1440 | 1st 390 / 1440 | Choices (distinct) | Same information elsewhere | Verdict |
|---|---|---|---:|---:|---|---:|---|---|
| H1 | **Hero**: video, Pause, eyebrow "Selamat datang · 39 airports, one connected journey", h1 "Check your flight, plan your journey.", flight search card ("Searching departures across 21 airports", "Search arrivals instead" toggle, field "Flight, city or airline" / "Flight number, destination, airline or route", submit), 6 section tiles (Flights "Start here", Transport, Parking, Terminal map, Lounges, Shops and food; desktop tiles have one-line descriptions). **Desktop only:** a "Departing now" card (KLIA, 3 flights, "Demo · Simulated, not live.", "Open the full board"). Desktop also shows the credit "Video: Meandkancil2020, CC BY-SA 4.0 · Photo: Toni Wöhrl, CC BY-SA 4.0" | Find a flight; jump to a section. | 507 | 824 | yes / yes | 10 / 14 | Tiles repeat the desktop navigation and the search palette's quick links. The "Departing now" card repeats the board (H3): the same 3 flights. The flight search is repeated on `/en/journey`, and the "Find your flight" button in H5 scrolls back to it. | **Shorten.** Keep the headline, one line, the flight search and the Pause control. **Remove** the desktop "Departing now" card (a duplicate of H3) and the eyebrow line. **Merge** "Search arrivals instead" into the search (one field that finds departures and arrivals, or a 2-option control inside the field). **Move** the tiles out of the hero into their own "Explore" screen with all sections (H2a). Move the visible credit line to `/credits`, which the footer links (check CC BY-SA attribution with the owner; a credits page linked from every page is the usual practice). |
| H2a | **Mode tabs**: Departing "Door to gate", Arriving "Gate to door", Transiting "Gate to gate", Meeting someone "Arrivals hall" | They rename and reorder the 6 hero tiles and change the board's direction. On the phone they sit **below** the tiles they change. | part of H2 (≈100) | part of H2 (≈64) | yes / no | 4 | The same content as the tiles, reordered. | **Remove from the home.** This is a second way to the same 6 places. Replace the tiles with one fixed, complete "Explore" grid of equal tiles (Flights, Terminal maps, Facilities, Lounges, Shops and food, Transport, Parking, Help), so a passenger sees every section at once. If the modes are worth keeping, they belong in "Plan your journey". |
| H2b | **Operational notice** card: "Operational notice · Kota Kinabalu: Flying from Peninsular Malaysia? Sabah has its own immigration check · Details ›" (KLIA chosen: a KLIA notice) | → `/en/notices#…` | part of H2 (≈90) | part of H2 | yes / no | 1 | The alert strip (S1) is the notice slot one screen above; footer "Travel notices"; menu "Travel notices". | **Remove.** Critical items go in the alert strip; the rest live under Travel notices (in the Help or Plan menu). One notice slot, not two. |
| H2c | **"Getting to the airport"** card ("Compare rail, road and parking options.") and **"Terminal guidance"** card ("KLIA has two terminals. Check your booking, or search …") | → `/en/transport`; → `/en/help/terminals` | part of H2 | part of H2 | partly / no | 2 | Transport tile (H1), "Transport and parking" in the navigation; Help. | **Remove.** Transport is a duplicate. Terminal guidance moves into the KLIA airport page and Help. |
| H2d | **"Services at KLIA now: status not available (no live feed)"** (a disclosure) | Opens to say there is no status. | part of H2 (≈60) | part of H2 | yes (under the bottom bar) / no | 1 | Airport overview pages carry the same status line. | **Remove.** It occupies first-screen space to say nothing. |
| | *H2 total (the band)* | | *303* | *236* | | *8* | | *Remove the whole band.* |
| H3 | **Flight board preview**: eyebrow "Flight board", h2 "The next flights, at a glance", a lead, a board with header "Demo · Simulated, not live. About" (phone) or a "Demonstration data … Do not use this data to plan travel. About this prototype" banner (desktop), "Departures · Next flights across the main airports", "Sunday, 13 December · Updated 22:03 · Refreshes every 30 seconds", a "Demo" badge, 8 rows with airline logos, "A preview of the next 8 flights.", "Choose an airport for its full board →" | Shows the next 8 departures across the main airports. | 1,296 | 1,098 | no / no | 10 | `/en/flights` and every airport board; the hero's "Departing now" card (desktop). | **Shorten** to one screen: h2, 4 or 5 rows, **one** demo label (keep "Demo · Simulated, not live." with its About link, which satisfies the demonstration-data rule), one action ("All flights ›"). **Remove** the lead, the date/updated/refresh line (keep "Updated hh:mm" at most), "A preview of the next 8 flights.", the second demo badge, and on desktop the long demo banner (the label already says it). The seamless-scroll board itself stays on the flight pages (round 14 decision). |
| H4 | **"Discover Malaysia"**: eyebrow "The network", h2, lead, "All airports →", a rail of 4 photo cards (Penang, Kota Kinabalu, Langkawi, Kuching; "Airport home →"), h3 "Gateways to Kuala Lumpur" and 3 photo cards (KLIA T1, KLIA T2, Subang), then a midnight panel "One network, 39 airports" with stats (5 international, 17 domestic, 17 STOLports), "Browse the directory and map", two maps (Peninsular; Sabah, Sarawak and Labuan) with a legend and the coastline note | Invites the visitor to pick an airport. | **2,737** (3.2 screens) | 2,073 | no / no | 8 | `/en/airports` has the same cards, the same maps and the same stats; the airport chooser (S6); the map is also on all 7 section pages. | **Shorten** to one screen: h2, one line, one rail of airport cards, one link "All 39 airports ›". **Remove** the second card group (the KLIA T1 / T2 / Subang cards repeat the chooser's "Main airports"), the stats panel and both maps (they stay on `/en/airports`). |
| H5 | **"Your journey, step by step"**: eyebrow, h2, lead, "How to read this guidance" legend (Official / Estimated / Suggestion with definitions), "Times are a guide. Your airline sets the official deadlines.", a sample journey card ("Sample flight [Demo]", EK 351 Kuala Lumpur to Dubai, 3 timeline steps each with a badge and a "1 source" disclosure), "Find your flight →", "Save for later", "Saves this sample flight on this device." | Explains the journey timeline with a sample. | **1,683** (2 screens) | 955 | no / no | 6 | `/en/journey` (the real feature); the same legend on `/en/concierge`; "About this prototype" link. | **Shorten** to one screen: h2, one line, one action ("Save a flight ›" to the search, or "My journey ›"). **Move** the legend to `/en/journey` (where the badges appear) and `/en/about-this-prototype`. **Remove** the sample timeline with its source disclosures, or replace it with a static illustration without small print. |
| H6 | **"Ask in your own words"** (concierge): eyebrow, h2, lead, "Try asking" with 3 questions, "Ask the concierge", "The concierge is a prototype. It cannot see live airport systems.", a sample chat card ("Concierge · Preview", question, answer, "Official", "3 sources" with 3 external links, "An example answer, built from the same sourced content the concierge uses.") | Advertises the concierge. | 1,254 | 682 | no / no | 8 | Header concierge button / phone menu row, search quick link, `/en/concierge`. | **Shorten to a single tile in the Explore grid, or remove.** If it stays as a screen: h2, one line, one button. **Remove** the sample answer, its sources and the disclaimer (the panel carries its own). |
| H7 | **"Find something good, wherever you are in the terminal"** (shop and dine): eyebrow, h2, lead "… We list only outlets that a named source confirms.", chips Halal / Before security / After security, "Choose an airport to browse", a photo card "8 · Browse food and shops at KLIA · Eraman Duty-Free Mall · …" | Sends the visitor to a shops directory. | 735 | 581 | no / no | 5 | Hero tile "Shops and food", navigation "Shops and food", `/en/shop-dine`. | **Shorten** to the photo card and one link, or fold it into the Explore grid. **Remove** the 3 filter chips (filters belong in the directory, where they work on a list) and the source sentence. |
| F | Footer | Section 2.3. | 1,818 | 652 | no / no | 20 | | See F1 to F7. |
| S11 | Bottom bar | Section 2.2. | 59 | n/a | yes | 5 | | Keep. |

### 3.2 The first screen, item by item

**Phone, 390 x 844: 21 distinct choices.**
Alert "Details" · "Concept prototype, not official" · logo · "Choose airport" · Pause · "Search arrivals instead" · flight field · submit arrow · chips Flights, Transport, Parking (Terminal map, Lounges and Shops and food are off the right edge) · Departing · Arriving · Transiting · Meeting someone · notice "Details" · "Getting to the airport" · "Terminal guidance" · "Services at KLIA now" (behind the bar) · bottom bar Flights, Search, Journey, Menu (Home = logo).
Small print on it: the alert's "Example only … [Demo]" (12 px), "Searching departures across 21 airports" (12 px), the bottom-bar labels.

**Desktop, 1440 x 900: 28 distinct choices.**
Alert "Details" · concept banner · Assistance · Corporate site · BM (EN = home) · Display settings · logo · Flights · Plan your journey · At the airport · Shops and food · Transport and parking · Help · Choose airport · Search · My journey · Concierge · Pause · "Search arrivals instead" · field · "Search flights" · "Departing now" rows MH 2072, MH 2813, QR 861 · "Open the full board" · tiles Parking, Terminal map, Lounges (Flights, Transport, Shops and food = the navigation's URLs).
Small print on it: **22 runs of 12 px text**, including "Demo" (alert), "Demo · Simulated, not live." (Departing now), 6 tile descriptions, flight numbers and statuses, and the video and photo credit.

**What an Apple-style first screen would keep:** the alert strip (when there is an alert), the concept banner, a header with the logo, the airport chooser, search, saved and menu (or the 5 or 6 category menus on desktop), and one hero with h1, one line and the flight search. That is about 8 choices on the phone and about 14 on the desktop, against 21 and 28 today.

### 3.3 Malay spot-check (`/ms`)

- Same blocks in the same order. Heights at 390: hero 507, band 303, board 1,377 (+81), Discover 2,815 (+78), journey 1,873 (+190), concierge 1,360 (+106), shop 836 (+101), footer 1,889 (+71). The page is 11,051 px (+629, +6 %).
- First screen: still 21 choices, but only 2 chips are visible ("Penerbangan", "Pengangkutan"); the third is cut at the edge. The header chooser reads "Pilih lapangan terbang", which fills most of the header width. The bottom-bar labels fit (Utama, Penerbangan, Carian, Perjalanan, Menu).
- Desktop: all 6 navigation labels fit at 1,440 px ("Penerbangan", "Rancang perjalanan", "Di lapangan terbang", "Kedai dan makanan", "Pengangkutan dan parkir", "Bantuan"), but the bar switches to the menu button below 1,344 px. Longer category names will not fit a single row in Malay. Any new global navigation must be designed for the Malay lengths first.

### 3.4 With an airport chosen (KLIA Terminal 1)

- The structure is identical: 10,465 px on the phone, 7,177 px on the desktop.
- Every section link follows the airport: the navigation goes to `/en/kul/flights?t=T1`, `/en/kul/facilities?t=T1`, `/en/kul/shop-dine?t=T1`, `/en/kul/transport?t=T1`, and so do the hero tiles, the bottom bar's Flights, and the band's notice (now a KLIA notice). The header pill reads "KUL T1 KLIA Terminal 1".
- In this state the 7 national section pages are bypassed entirely. They exist only for visitors who have not chosen an airport. This matters for the verdict in section 4.

---

## 4. The 7 national section pages (one template)

`/en/flights`, `/en/map`, `/en/facilities`, `/en/transport`, `/en/parking`, `/en/shop-dine`, `/en/lounges`. Screenshots: `en_<page>-phone.jpg`, `en_<page>-desktop.jpg`.

### 4.1 Template blocks

| # | Block | What it says / does | Height 390 | Height 1440 | 1st 390 / 1440 | Choices | Same information elsewhere | Verdict |
|---|---|---|---:|---:|---|---:|---|---|
| N1 | **Hero**: video or slow-moving photo (240 px band on the phone, full-bleed on the desktop), Pause, desktop breadcrumb "Home › X", eyebrow "Across Malaysia Airports", h1 (Flights / Terminal maps / At the airport / Transport and parking / Parking / Shops and food / Lounges), a one-line description, "Choose your airport" with the picker button, the helper "We will take you straight there, or to its coming-soon page.", a visible description of the video or photo ("Illustrative video: …", 12 px), the credit ("Video: Meandkancil2020, CC BY-SA 4.0" / "Photo: Descon7, CC BY-SA 3.0", 12 px) | Asks the visitor to choose an airport. | 666 to 719 | 544 to 586 | yes / yes. **On the phone this is the whole first screen.** | 2 to 3 (picker, Pause, breadcrumb) | The picker opens the same dialog as the header's "Choose airport". | **Shorten.** A plain title, one line and the picker, with no video. That saves about 400 px on the phone and removes 7 pause buttons. **Remove** the helper sentence and the visible video description (keep it as accessible text for screen readers). **Move** the credit to `/credits`. |
| N1b | **Demo note** (`/en/flights` only): "The flight boards show demonstration data, not real flights. Do not use them to plan travel." | | 94 | 56 | no / yes | 0 | Every flight board already carries "Demo · Simulated, not live" and "Demonstration data" (checked on `/en/kul/flights`: 5 + 2 + 12 occurrences in the HTML). | **Remove here.** No flight data is shown on this page, and the boards label themselves. |
| N2 | **"Ready now · N airports have this in full today."**: photo tiles for the main airports (with per-section buttons on `/facilities`, e.g. KLIA: Facilities / Terminal map / Lounges / Transit; on `/transport`: Transport / Parking), then "Also ready" small cards | The useful part: where the section exists. | 372 to 1,695 | 376 to 1,108 | no / partly | 1 to 21 | The airport chooser lists the same airports; `/en/airports` marks what each one has. | **Keep and move to the top**, directly under the title, so it is on the phone's first screen. Use plain rows or equal tiles; the photos are optional. |
| N3 | **"Where it is ready · N airports are coming soon"**: a midnight panel with a legend (Ready now / Coming soon, dashed outline), two maps (Peninsular; Sabah, Sarawak and Labuan) with every airport code, a chip for each coming-soon airport grouped by region, and the coastline note | Lists every airport that does **not** have the section, each linking to its coming-soon page. | **1,412 to 1,968** | 883 to 1,009 | no / no | 18 to 38 | The same map is on the home (H4), `/en/airports` and the other 6 section pages; the coming-soon airports are also in the chooser and `/en/airports`. | **Collapse behind a tap**: one row "36 other airports: coming soon ›" that opens the list, or a link to `/en/airports`. **Remove the map from this page.** Nothing becomes unreachable: every coming-soon page is still reached through the airport chooser and `/en/airports`. |
| N4 | **"Why some airports are coming soon"**: "This concept prototype publishes only what it has checked against a first-hand source. …" with "How this prototype is sourced →" | Explains the gaps. | 221 | 148 | no / no | 1 | `/en/about-this-prototype` (the link target); the footer card F2. | **Remove** (it is the fourth prototype explanation on the page). The coming-soon row in N3 can carry the "why" as one short phrase. |
| F, S11 | Footer, bottom bar | | 1,818 / 59 | 652 | | 21 / 5 | | Section 2. |

### 4.2 Per page

Heights in px at 390 / 1440.

| Page | h1 | Ready (N2) | Coming soon (N3) | N2 height | N3 height | N3 / N2 | Notes |
|---|---|---:|---:|---|---|---:|---|
| `/en/flights` | Flights | 21 | 18 | 1,695 / 1,108 | 1,412 / 883 | 0.8 | The only page where "ready" is the larger block. It also has the demo note N1b. Video hero. |
| `/en/map` | Terminal maps | 2 (KLIA, Penang) | 37 | 616 / 376 | 1,968 / 1,009 | **3.2** | Reached only from the home tile and the search quick link. |
| `/en/facilities` | At the airport | 6 (KLIA and Penang with 4 buttons each, Langkawi "Transit", Kota Kinabalu, Kuching, Subang) | 33 | 1,142 / 838 | 1,872 / 967 | 1.6 | The target of the navigation's "At the airport". It **already links each airport's Terminal map, Lounges and Transit**, so `/map` and `/lounges` repeat it. |
| `/en/transport` | Transport and parking | 3 (KLIA, Penang, Kota Kinabalu; Transport / Parking buttons) | 36 | 888 / 376 | 1,920 / 967 | 2.2 | The target of "Transport and parking". Already links each airport's Parking, so `/parking` repeats it. |
| `/en/parking` | Parking | 3 (the same 3) | 36 | 888 / 376 | 1,920 / 967 | 2.2 | **Same airports as `/transport`.** Reached only from the home tile and the search quick link. |
| `/en/shop-dine` | Shops and food | 1 (KLIA) | 38 | 372 / 376 | 1,968 / 1,009 | **5.3** | The target of "Shops and food". One airport. |
| `/en/lounges` | Lounges | 3 | 36 | 888 / 376 | 1,920 / 967 | 2.2 | **Reached only from the home tile.** |

**Verdict for the group.** The 7 pages are 5,439 to 6,390 px each on the phone, but the decision each one asks for (which airport?) fits in a few hundred pixels. Recommendations, in order of impact:

1. **Merge the near-duplicates.** `/parking` into `/transport` (the same 3 airports, and `/transport` already links Parking per airport). `/map` and `/lounges` into `/facilities` ("At the airport" already links Terminal map and Lounges per airport). Keep the old URLs as redirects or as a filtered view, so links and bookmarks still work. **7 pages become 4** (Flights, At the airport, Shops and food, Transport and parking), matching the 4 airport-scoped navigation categories.
2. **Answer first.** Title, one line, the picker, then the ready airports, all on the first phone screen. The coming-soon list goes behind one tap; the map goes away from these pages.
3. **No video heroes** on these 4 pages: a photo strip at most.
4. Better still, the new navigation menus (section 9.2) can make these pages a fallback. Choosing "Terminal maps" in a menu, with no airport chosen, can open the airport chooser filtered to airports that have maps, and go straight there. The national page then remains only for direct visits and search engines.

---

## 5. `/en/airports` and `/en/airports/not-published`

Screenshots: `en_airports-phone.jpg` (8,105 px), `en_airports-desktop.jpg` (4,866 px), `ms_airports-*.jpg`.

| # | Block | What it says / does | Height 390 | Height 1440 | 1st 390 / 1440 | Choices | Same information elsewhere | Verdict |
|---|---|---|---:|---:|---|---:|---|---|
| A1 | "‹ Home", eyebrow "The network", h1 "Choose an airport", lead "All 39 airports that Malaysia Airports operates in Malaysia, grouped the way the operator classifies them." | | 269 | 264 | yes / yes | 1 | | Keep. Remove the eyebrow. |
| A2 | "International airports 5": photo cards; the KLIA card carries "Flights and airport guide", "KLIA Terminal 1", "KLIA Terminal 2"; the others carry a capability badge | | 388 | 488 | yes (KUL card and the edge of Penang) / yes | 7 | Home H4 cards; the chooser's "Main airports". | Keep. |
| A3 | Map figure: two maps, legend, coastline note | | 668 | 630 | partly / no | 0 | Home H4; all 7 section pages. | **Keep here only** (this is its proper home). Below the lists, or behind "Show on a map" on the phone. |
| A4 | "Start with": KLIA Terminal 1, KLIA Terminal 2 | | 168 | 94 | no / no | 2 | The KLIA card in A2 already has both buttons; the chooser. | **Remove** (a duplicate). |
| A5 | Filters: "Search airports", "State or territory" select, "Airport type" All / International / Domestic / STOLport, "39 airports shown", legend "What each airport has here" (Flights and airport guide / Flights only / Directory only, with definitions) | | 599 | 243 | no / no | 6 | The chooser's search. | **Move up**: the search field at the top of the page, under the title. Collapse state and type into one "Filter" control. Shorten the legend to the badges themselves. |
| A6 | "Domestic airports 17": rows with code, name, place and a badge ("Flights only" 16, "Directory only" 1) | | 1,971 | 1,024 | no / no | 17 | The chooser. | Keep. |
| A7 | "STOLports 17": rows, all "Directory only" | | 1,863 | 1,024 | no / no | 17 | The chooser. | Keep, but **collapse** behind "Show 17 STOLports" on the phone (they all lead to directory-only pages). |
| F | Footer | | 1,818 | 652 | | 20 | | |

`/en/airports/not-published`: **not a page.** `GET /en/airports/not-published` answers `308` → `/en/airports`; with `?airport=kul&section=parking` it answers `308` → `/en/kul/parking`. No link on the site points to it. Verdict: keep the redirect (a legacy URL); there is nothing to design. Both screenshots show `/en/airports`.

---

## 6. `/en/search`, `/en/concierge`, `/en/journey`, `/en/offline`

Screenshots: `en_search-*.jpg`, `en_concierge-*.jpg`, `en_journey-*.jpg`, `en_offline-*.jpg`.

### 6.1 `/en/search` (2,792 px; the footer is 65 % of it)

| Block | Contents | Height 390 / 1440 | 1st | Choices | Verdict |
|---|---|---|---|---:|---|
| Header | "‹ Home", h1 "Search", "Flights, airports, facilities, transport, guides and help in one search." | 238 / 245 | yes | 1 | Keep; shorten the line. |
| Field and empty state | Field "Search"; "Type a word, a place or a flight number to begin." | 591 / 630 | yes | 1 | Keep. **Add** the palette's quick links as the empty state, so the page is useful when it opens empty. |

Reached only from the search palette ("See all results"). That is fine for a results page.

### 6.2 `/en/concierge` (4,127 px)

| Block | Contents | Height 390 / 1440 | 1st | Choices | Same elsewhere | Verdict |
|---|---|---|---|---:|---|---|
| Header | "‹ Home", h1 "Ask the concierge", "Ask in your own words. Every answer shows where it comes from." | ≈140 | yes | 1 | | Keep. |
| Assurance and setup | "How answers are put together" (collapsed), "Answering for Any airport", a privacy box ("… Nothing you type is sent or stored. How this site handles your data"), "AI wording and saved flight" | ≈330 | yes | 3 | The panel has the same box. | **Shorten**: one line plus "How answers are put together ›". |
| Ask | Field "Type your question", "Ask" | 60 | yes | 2 | | Keep. |
| "Try asking" | **11** suggested questions | ≈620 | partly | 11 | Panel 6, home 3. | **Shorten** to 4 to 6, with "More questions" behind a tap. |
| Legend | "How to read this guidance": Official, Estimated, Suggestion, Demonstration data, with definitions | ≈400 | no | 0 | Home H5; `/journey`. | **Move** into "How answers are put together" (collapsed). |
| "Speak to Malaysia Airports" | Group line, email, "This is the group support line, not a number for a specific airport.", "3 sources" (3 links) | ≈340 | no (phone) / yes (desktop) | 6 | Footer contacts; menu "Call". | Keep the two contacts; **remove** the sources disclosure and the extra note. |
| "Your privacy" | "Nothing you ask is stored on our server. The conversation lives in this browser tab only." | ≈150 | no | 0 | The privacy box above. | **Remove** (said twice on one page). |

Reached only from the panel's "Open full page" and the search palette's quick link.

### 6.3 `/en/journey`, nothing saved (3,625 px)

| Block | Contents | Height 390 / 1440 | 1st | Choices | Same elsewhere | Verdict |
|---|---|---|---|---:|---|---|
| Header | "‹ Home", h1 "My journey" (midnight band) | 129 / 144 | yes | 1 | | Keep. |
| Explainer card | "Your trip, one place · Keep your whole journey in one place", a lead, 3 numbered steps, "Open a flight board" | ≈720 | yes | 1 | The home's journey section H5. | **Shorten** to one sentence and one button. |
| "Search for a flight" | The same search card as the home hero (arrivals toggle, field, submit) | ≈230 | no | 3 | Home hero H1. | Keep (this is the right place for it). |
| "Where I parked" | "Add a note now …", "Note where you parked" | ≈170 | no | 1 | | Keep. |
| "Saved places" | "Places you save from maps and directories appear here." (empty) | ≈170 | no | 0 | | **Collapse** while empty: one line. |
| Note | "Saved on this device only. Nothing is sent to a server." | 40 | no | 0 | | Keep (one line). |

Reached from the bottom bar Journey, the header bookmark, the footer and the menu: easy to find.

### 6.4 `/en/offline` (4,520 px)

| Block | Contents | Height 390 / 1440 | 1st | Choices | Verdict |
|---|---|---|---|---:|---|
| Header | h1 "Offline access", a 3-line lead | 291 / 352 | yes | 1 | Keep; shorten the lead. |
| "Your connection" | "You are online", "Saved on this device" with the list of saved pages (2), "Remove saved pages", a note; "What works without a connection" (3 bullets); "What needs a connection" (3 bullets, including "The flight boards in this prototype show demonstration data.") | 1,263 / 622 | yes | 3 | **Shorten**: merge the two bullet lists into one short list. |
| "Before you lose signal [Suggestion]" | 4 link cards: Your journey, Your airport, Plan your journey, Help and contacts | 1,002 / 448 | no | 4 | Keep, as 4 plain rows. |

**No link on the site leads here** (the service worker serves it offline). Verdict: keep it out of the main navigation, but list it in the footer directory as "Offline access", so it can be found.

---

## 7. Navigation paths from the home page

No airport chosen. "Choices" is the number of distinct choices on screen at the step where the passenger must pick. A swipe means the target is in the hero rail, off the right edge of the 390 px screen.

| Destination | Phone (390): path, taps, choices at each step | Desktop (1440): path, clicks, choices | Other entry points on the site | Finding it |
|---|---|---|---|---|
| `/en/flights` | Bottom bar "Flights": **1 tap**, 21 choices | Navigation "Flights": **1 click**, 28 | Hero tile, search quick link (not in the footer) | Easy. |
| `/en/transport` | Hero chip "Transport": 1 tap, 21 (or the band's "Getting to the airport") | Navigation "Transport and parking": 1, 28 (also the hero tile and the band card) | Menu → Transport and parking (2), search quick link (2) | Easy. **Offered 3 times on the desktop home.** |
| `/en/parking` | Hero chip "Parking" (at the edge): 1 tap, 21 | Hero tile: 1, 28 | Search palette → Parking (2 taps, 10 choices). **Not in any navigation, menu or footer.** "Transport and parking" goes to `/transport`, which links each airport's parking but not `/parking`. | **Hard from any other page.** |
| `/en/map` | Swipe the hero rail + 1 tap, 21 | Hero tile "Terminal map": 1, 28 | Search palette → Terminal map (2 taps, 10 choices). Not in the navigation, menu or footer. | **Hard: hidden on the phone, and outside the home only in the search palette.** |
| `/en/lounges` | Swipe the hero rail + 1 tap, 21 | Hero tile: 1, 28 | **None.** Not in the navigation, menu, search quick links or footer. `/facilities` links airport lounges, not `/lounges`. | **Effectively orphaned outside the home.** |
| `/en/shop-dine` | Swipe + 1 tap, 21; or Menu → "Shops and food": 2 taps (21, then 28 controls) | Navigation "Shops and food": 1, 28 | Hero tile; the home's Shop and dine section links `/kul/shop-dine` instead | Phone: medium. |
| `/en/facilities` | Menu → "At the airport": **2 taps** (21, then 28) | Navigation "At the airport": 1, 28 | None on the home except the navigation | Phone: needs the menu. The label "At the airport" does not say "facilities, maps, lounges". |
| `/en/airports` | "Choose airport" → "See all 39 airports" (pinned): 2 taps (21, then 43); or Menu → All airports: 2; or scroll 2,250 px to "All airports" in H4 | Chooser → "See all 39 airports": 2 (28, then 43); or scroll to H4 | Footer, search quick link, home H4 (2 links) | Medium. **Not in the desktop header.** |
| `/en/search` | Search → type → "See all results": 2 taps plus typing (10 choices in the palette) | The same | None | By design (a results page). |
| `/en/concierge` (the page) | Menu → "Ask the concierge" (opens the panel) → "Open full page": **3 taps** (21, 28, 12); or Search → "Ask the concierge": 2 | Header sparkle → "Open full page": 2 (28, 12); or search: 2 | Home H6's button opens the panel, not the page | Medium. Most visitors only need the panel. |
| `/en/journey` | Bottom bar "Journey": 1 tap, 21 | Header bookmark icon: 1, 28 (an icon with no visible label) | Footer, menu | Easy. |
| `/en/offline` | **No path** | **No path** | None (offline fallback only) | **Unreachable by link.** |
| `/en/airports/not-published` | No path (redirect only) | No path | None | n/a |

### 7.1 Menus that exist and what each lists

| Menu | Where | Items |
|---|---|---|
| Utility bar | Desktop, every page | Concept banner, Assistance, Corporate site ↗, EN / BM, Display settings |
| Main navigation (links, no menus) | Desktop, 73 rem / 84 rem and wider | Flights, Plan your journey, At the airport, Shops and food, Transport and parking, Help |
| Header tools | Desktop | Choose airport (dialog), Search (palette), My journey (icon), Concierge (panel); menu button at narrower widths |
| Phone header | Phone | Logo, Choose airport |
| Phone bottom bar | Phone, every page | Home, Flights, Search, Journey, Menu |
| Phone menu sheet | Phone (and narrow desktop) | Choose airport · Explore: the 6 navigation items + Assistance + Call · More: My journey, Travel notices, All airports, Ask the concierge, Corporate site, About this prototype · Language · Display and accessibility (8 controls + Reset) |
| Airport chooser | Everywhere | Search; Main 7, Domestic 17, STOLports 17; "See all 39 airports" |
| Search palette | Everywhere | Field; quick links Flights, Terminal map, Transport, Parking, Travel notices, All airports, Ask the concierge, Assistance |
| Concierge panel | Everywhere | 6 questions, field, "Open full page", privacy link |
| Display panel | Desktop utility bar | Theme 3, Text size 3, High contrast, Reduce motion, Reset |
| Footer | Every page | Passengers 6, Company 3, Transparency and legal 6, contacts 2, language, back to top |
| Sub-navigation | **None on the national pages.** The airport pages have their own section bar (auditor 2's area) | |

### 7.2 The same destination in many places

| Destination | Places on or around the home page |
|---|---|
| `/en/about-this-prototype` | 5 links on the home (banner, board "About", journey card icon link, footer card, footer column) + phone menu |
| `/en` (home) | logo, bottom-bar Home, footer logo, utility "EN", footer "English", journey card |
| `/en/transport` | desktop: navigation, hero tile, band card (3, all on or near the first screen); + phone menu, search quick link |
| `/en/accessibility` | utility "Assistance", footer "Assistance and accessibility", footer "Accessibility statement", phone menu "Assistance", search quick link "Assistance" |
| Concierge | header icon / menu row, home section (button + 3 questions), search quick link, `/en/concierge` page |
| Airport choice | header pill, phone menu row, home board "Choose an airport for its full board", home shop "Choose an airport to browse", home H4 cards (7), `/en/airports`, and every section page's hero picker |
| `/en/notices` | alert "Details", band notice "Details", footer, menu, search quick link |
| Flight search | hero search, `/en/journey` search, home journey card "Find your flight" (scrolls back to the hero) |
| Malaysia map | home, `/airports`, `/flights`, `/map`, `/facilities`, `/transport`, `/parking`, `/shop-dine`, `/lounges` |

---

## 8. Small print up front

Totals of visible text runs set at 13 px or less: home 58 (phone) / 77 (desktop), **22 of them on the desktop first screen**; `/en/flights` 76; `/en/airports` 57 (35 of them are "Flights only" / "Directory only" badges); `/en/concierge` 26.

| Page | Up front (first screen) | Lower on the page |
|---|---|---|
| **Every page** | Alert strip: "Example only: a critical disruption would be announced here." + "Demo" badge (12 px). Concept banner: "Concept prototype, not official" (14 px). | Footer: "What this prototype is" card (≈50 words); "Group contacts published by Malaysia Airports. They are not lines to a specific airport." (12 px); the legal line with the trademark credit (12 px, ≈70 words). |
| **Home, phone** | The two above, plus "Searching departures across 21 airports" (12 px). | Board: "Demo · Simulated, not live. About", a "Demo" badge, "Sunday, 13 December", "Updated 22:03", "Refreshes every 30 seconds", "A preview of the next 8 flights." · Discover: 7 place lines ("Bayan Lepas, Penang · PEN" …), map legend, "Coastlines: Natural Earth, public domain. Airport positions are rounded … Not for navigation." · Journey: legend Official / Estimated / Suggestion with definitions, "Times are a guide. Your airline sets the official deadlines.", "Sample flight [Demo]", badges Estimated / Official / Suggestion, two "1 source" disclosures, "Saves this sample flight on this device." · Concierge: "The concierge is a prototype. It cannot see live airport systems.", "Preview", "Official", "3 sources", "An example answer, built from the same sourced content the concierge uses." · Shop: "We list only outlets that a named source confirms." |
| **Home, desktop** | All of the phone's, plus "Demo · Simulated, not live." (Departing now card), 6 tile descriptions, statuses ("Boarding", "Delayed", "Tomorrow"), "Video: Meandkancil2020, CC BY-SA 4.0 · Photo: Toni Wöhrl, CC BY-SA 4.0". **22 runs of 12 px text.** | Board: a long "Demonstration data · Flight times, gates and status on this page are simulated … Do not use this data to plan travel. About this prototype" banner, then the same items as the phone. |
| **The 7 section pages** | "We will take you straight there, or to its coming-soon page."; a visible description of the video or photo ("Illustrative video: Oil palm plantations, a solar farm and a river pass below an aircraft wing …"); a credit ("Video: Meandkancil2020, CC BY-SA 4.0"). 5 small-print items on the phone's first screen. | `/flights`: "The flight boards show demonstration data, not real flights. Do not use them to plan travel." · Legend "Ready now / Coming soon (dashed outline)", every coming-soon chip, coastline note · "Why some airports are coming soon" + "How this prototype is sourced". |
| **`/en/airports`** | Capability badges on the cards ("Flights and airport guide", "Flights only"). | Map legend and coastline note · "What each airport has here" legend · 34 row badges. |
| **`/en/concierge`** | The privacy box. | Legend (4 badge definitions including "Demonstration data"), "3 sources", "This is the group support line …", "Your privacy". |
| **`/en/journey`, `/en/search`, `/en/offline`** | Only the shell's. | `/journey`: "Saved on this device only. Nothing is sent to a server." `/offline`: "Saved pages stay in this browser only …", "The flight boards in this prototype show demonstration data.", a "Suggestion" badge. |

**Verdict on small print.** Keep, as the rules require: the concept banner (S2), the trademark credit (F7), and a demo label wherever simulated data is shown (one per board or card, not two or three). Everything else up front should go or move:
- **Remove up front:** the visible video descriptions, the picker helper sentence, "Searching departures across 21 airports", the desktop tile descriptions, "Refreshes every 30 seconds", "A preview of the next 8 flights.", and the second and third demo badges on the board.
- **Move:** media credits to `/credits` (already linked from every footer); the Official / Estimated / Suggestion legend to `/journey` and `/about-this-prototype`; the coastline note to `/airports` only (with the map); "How this prototype is sourced" to `/about-this-prototype` only.
- **Collapse:** the "N sources" disclosures stay where facts are shown, on the real pages, not on home teasers.

---

## 9. Verdict summary

### 9.1 Remove, collapse, move, keep

**Remove (unnecessary; the content stays reachable where listed):**

| Item | Where it stays reachable |
|---|---|
| Home "Departing now" card (desktop) | Home board H3, `/flights`, airport boards |
| Home mode tabs (Departing / Arriving / Transiting / Meeting someone) | The section grid lists every section; the modes can live in Plan your journey |
| Home operational notice card | Alert strip for critical items; Travel notices (menu, footer, palette) |
| Home "Getting to the airport" and "Terminal guidance" cards | Transport tile and navigation; Help and the KLIA airport page |
| Home "Services at KLIA now: status not available" | The airport overview's status line |
| Home "Gateways to Kuala Lumpur" card group, network stats panel and maps | `/airports`, the chooser |
| Home journey legend and sample timeline | `/journey`, `/about-this-prototype` |
| Home concierge sample answer and disclaimer | Concierge panel and page |
| Home shop filter chips | The shops directory's own filters |
| Section pages: map panel, "Why some airports are coming soon", helper sentence, visible media descriptions, `/flights` demo note | `/airports` (map), `/about-this-prototype`, accessible text, the boards' own labels |
| `/airports` "Start with" | KLIA card buttons, the chooser |
| `/concierge` "Your privacy" (said twice) | The privacy box |
| Footer card "What this prototype is", tagline, the duplicate About and Accessibility links | Concept banner, legal line, one About link, one Assistance link |
| Desktop utility links Corporate site, Assistance and Display settings in the top band | Footer (Corporate), Help menu (Assistance, Display settings), footer (Display settings) |

**Collapse behind a tap:** coming-soon airport lists on the section pages; STOLports in the chooser and on `/airports`; display settings in the phone menu; extra concierge questions; "How answers are put together"; the phone footer columns; empty "Saved places".

**Merge:** `/parking` into `/transport`; `/map` and `/lounges` into `/facilities` (keep the URLs as redirects or filtered views); hero "Search arrivals instead" into the search field.

**Keep as is:** alert strip (shortened to one line), concept banner, logo, airport chooser, search palette, My journey, phone bottom bar, Pause on any remaining video, the flight search, the footer legal line with the trademark credit, the contacts.

### 9.2 Proposed "at a glance" menu contents (desktop menus that open; the phone menu shows the same list)

Every passenger destination in scope appears by name exactly once. This is what makes the cuts above safe.

| Category (desktop menu) | Items shown when it opens |
|---|---|
| **Flights** | Departures · Arrivals · Find a flight · My journey (saved flights) |
| **At the airport** | Terminal maps · Facilities · Lounges · Shops and food · Transit |
| **Getting here** | Transport · Parking |
| **Plan** | Travel guides (check-in, security, immigration, baggage) · Travel notices |
| **Help** | Help centre · Assistance and accessibility · Ask the concierge · Call or email Malaysia Airports · Display settings |
| **Airports** | All 39 airports · KLIA Terminal 1 · KLIA Terminal 2 · Penang · Kota Kinabalu · Kuching · Langkawi |

With an airport chosen, the items go to that airport's pages, as the navigation does today. Without one, an item opens the airport chooser filtered to airports that have that section, or goes to its national page. Names must be checked in Malay first: today's "Pengangkutan dan parkir" and "Di lapangan terbang" already push the bar to its limit at 1,344 px.

On the phone: keep the bottom bar. Make the Menu sheet a list of these 6 categories, each opening to its items, with the airport row at the top. Display settings moves behind one row.

### 9.3 Proposed home page (one idea per screen)

1. Alert strip (if any) + concept banner + header.
2. Hero: h1, one line, the flight search. Nothing else.
3. **Explore**: one grid of equal tiles, all sections: Flights, Terminal maps, Facilities, Lounges, Shops and food, Transport, Parking, Help. This is the passenger's "glance at all the sections".
4. Flights: 4 or 5 rows of the board with one demo label and "All flights ›".
5. Airports: one rail of airport cards and "All 39 airports ›".
6. Your journey: one line and "Save a flight ›".
7. Concierge: one line and "Ask ›" (or a tile in Explore instead).
8. Footer as the complete directory (9.1, section 2.3), collapsed per column on the phone.

Rough estimate from today's block sizes: about 4,000 to 5,000 px on the phone, under half of today's 10,422 px. First-screen choices fall to about 8 on the phone and about 14 on the desktop (with the menus closed). This is an estimate, not a measurement.

### 9.4 Completeness check

Every page in scope remains reachable after these changes:

| Page | Reached after the changes from |
|---|---|
| `/en/flights` | Flights menu, bottom bar, Explore tile |
| `/en/facilities`, `/en/map`, `/en/lounges` (merged or filtered) | At the airport menu, Explore tiles, footer |
| `/en/transport`, `/en/parking` (merged or filtered) | Getting here menu, Explore tiles, footer |
| `/en/shop-dine` | At the airport menu, Explore tile, footer |
| `/en/airports` | Airports menu, chooser "See all", home airports screen, footer |
| `/en/search` | Search palette "See all results" (unchanged) |
| `/en/concierge` | Help menu, header icon or panel "Open full page", footer |
| `/en/journey` | Bottom bar, header icon, Flights menu, footer |
| `/en/offline` | Footer "Offline access" (new; today it is unreachable) |
| `/en/airports/not-published` | Redirect only (unchanged) |

---

## Appendix: screenshot index

Folder: `/tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/r15/audit-shell-home/shots/`. Full-page JPEGs at device scale 1. In full-page captures the fixed phone bottom bar appears at y ≈ 785, where it sits on the first screen.

| Page | Phone (390) | Desktop (1440) |
|---|---|---|
| Home EN | `en-phone.jpg` | `en-desktop.jpg` |
| Home MS | `ms-phone.jpg` | `ms-desktop.jpg` |
| Home, KLIA T1 chosen | `en-kul-phone.jpg` | `en-kul-desktop.jpg` |
| Flights | `en_flights-phone.jpg` | `en_flights-desktop.jpg` |
| Flights, KLIA T1 chosen | `en_flights-kul-phone.jpg` | `en_flights-kul-desktop.jpg` |
| Flights MS | `ms_flights-phone.jpg` | `ms_flights-desktop.jpg` |
| Terminal maps | `en_map-phone.jpg` | `en_map-desktop.jpg` |
| At the airport | `en_facilities-phone.jpg` | `en_facilities-desktop.jpg` |
| At the airport MS | `ms_facilities-phone.jpg` | `ms_facilities-desktop.jpg` |
| Transport and parking | `en_transport-phone.jpg` | `en_transport-desktop.jpg` |
| Parking | `en_parking-phone.jpg` | `en_parking-desktop.jpg` |
| Shops and food | `en_shop-dine-phone.jpg` | `en_shop-dine-desktop.jpg` |
| Lounges | `en_lounges-phone.jpg` | `en_lounges-desktop.jpg` |
| Airports | `en_airports-phone.jpg` | `en_airports-desktop.jpg` |
| Airports MS | `ms_airports-phone.jpg` | `ms_airports-desktop.jpg` |
| Not published (redirected) | `en_airports_not-published-phone.jpg` | `en_airports_not-published-desktop.jpg` |
| Search | `en_search-phone.jpg` | `en_search-desktop.jpg` |
| Concierge | `en_concierge-phone.jpg` | `en_concierge-desktop.jpg` |
| My journey | `en_journey-phone.jpg` | `en_journey-desktop.jpg` |
| Offline | `en_offline-phone.jpg` | `en_offline-desktop.jpg` |
| Phone menu | `overlay-phone-menu.jpg`, `overlay-phone-menu-tall.jpg` | |
| Airport chooser | `overlay-phone-airport.jpg`, `overlay-phone-airport-tall.jpg` | `overlay-desktop-airport.jpg`, `overlay-desktop-airport-tall.jpg` |
| Search palette | `overlay-phone-search.jpg`, `overlay-phone-search-typed.jpg` | `overlay-desktop-search.jpg` |
| Concierge panel | `overlay-phone-concierge.jpg` | `overlay-desktop-concierge.jpg` |
| Display settings | | `overlay-desktop-display.jpg` |
| Hover on "At the airport" (nothing opens) | | `overlay-desktop-nav-hover.jpg` |

Raw data per page: `data/<page>-<phone|desktop>.json` (blocks with heights, choice lists, first-screen lists, small print). Overlay inventories: `data/overlays.json`. Text runs of 13 px or less: `sp/*.txt`.
