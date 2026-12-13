# Round 15 proposal A: an Apple product-site structure

Date: 13 December 2026. Author: independent information architect and visual designer, proposal A
of round 15. Status: a proposal for the lead designer to compare and merge. It is not a build spec.
I edited no source file and committed nothing.

**Angle of this proposal.** The site is organised the way Apple organises apple.com:

- a very short global nav whose menus open to show every item in a category at once;
- each airport works like an Apple product page: a short run of full-width screens under a sticky
  local nav with very few items;
- everything else is one tap down;
- the footer is the complete directory of the site.

**Inputs.**

- The three round-15 audits, read in full, with their screenshots:
  `audit-shell-home.md` (here "SH"), `audit-airport.md` ("AP") and `audit-help-corp.md` ("HC").
- `docs/design/round14-spec.md` and `docs/design/design-system.md`.
- The running build of HEAD `93494fd` on port 3702. There I took first-screen screenshots of the
  home page, `/en/kul`, `/en/kul/transport`, `/en/help`, `/en/corporate` and `/ms` at 390 × 844 and
  1440 × 900. I also measured label widths in the site font, so the bars below are sized for Malay
  first, and I measured the alert strip at 57 px on the phone.
- Scratch files are in
  `/tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/r15/proposal-a/`.

**What is measured and what is estimated.** Every "today" figure comes from the audits' measurements.
Every "proposed" height or count is my estimate from the audits' block sizes. Each one is marked "≈".

The owner's words, which this proposal answers point by point:

> "While it looks good to be exhaustive, the web feels so busy, like there are just too much info i
> dont really know where to navigate, hence why i requested for apple type web design. 1. Really
> remove what is unnecessary 2. Think through where a customer might press and get at a glance of all
> the sections first before making the next choice rather than dumping everything upfront 3. It still
> has to be complete nonetheless"

---

## 0. The proposal on one page

1. **The global nav has four menus.** They are Flights, At the airport, Travel guides and Help. Next
   to them sit the airport button, Search and My journey, with BM / EN in the concept-banner row.
   Today the nav has 6 plain links, 5 utility links and 4 tool icons. Each of the four menus opens a
   panel that names every destination in its category, in three columns, the way Apple's menus do
   (Explore / Shop / More from).
2. **Each airport is a product page.**
   - A sticky local nav holds three items: the airport's name (which leads to its overview), a
     **Sections** button and a **Flights** pill.
   - Sections opens all of that airport's sections at once, as a 3 × 3 grid. Auditor 2 found this
     panel already works on phones; it now appears on every airport page, the overview and flight
     detail included.
   - The local nav replaces today's airport band and tab strip.
3. **The airport overview (hub) is a short run of screens.**
   - The first screen shows the airport's name and the grid of all its sections: the glance the
     owner asked for.
   - Then come three screens, each with one idea, a large headline and one or two links: next
     departures, getting here, shops and food.
   - Then two half-width tiles: Connecting, and Help at this airport.
   - That is all. KLIA goes from 9,591 px to ≈ 3,900 px on a phone.
4. **The home page is the same idea for the whole network.**
   - Screen 1 is the flight search plus a 3 × 3 grid of the nine things passengers look for. On a
     phone, all nine are on the first screen.
   - Then four screens: today's departures, choose your airport, travel guides, and two half-width
     tiles (My journey, Help).
   - That is ≈ 3,700 px against 10,422 px today.
5. **Section pages open with the answer.** Each one has the local nav, an h1, then the answer or the
   tool, then rows that open for details. At the end come one "Sources and dates" disclosure and one
   line, "Something missing?".
   - These go: photo bands, eyebrows, legends, repeated warnings, and "not published" lines that
     give the reader nothing to act on.
6. **"Say it once."**
   - Each disclaimer, contact list, legend and fact has one home; everywhere else links to it.
   - The concept banner stays, as does the trademark line, one Demo label on each simulated surface,
     and the provenance tags on facts.
7. **The footer is the complete directory.**
   - Six columns name every passenger, corporate and legal page, including the eight airport
     sections and `/offline`, which today has no link anywhere.
   - On a phone each column is a heading that opens on tap, so the footer falls from 1,818 px to
     ≈ 650 px.
8. **Nothing is lost.** Section 4 maps every block in the three audits to its new home, or gives the
   reason it can go. Every URL keeps working; 2 help topics fold into their pages and redirect.

| | Today (measured) | Proposed (≈ estimate) |
|---|---|---|
| Global nav, desktop | 6 plain links + 5 utility links + 4 icons | 4 menus + airport button + Search + My journey (BM / EN in the banner row) |
| Menus that open to show their contents | 0 | 4 global menus + Sections panel + airport chooser |
| Home height, 390 / 1440 | 10,422 / 7,177 px | ≈ 3,700 / ≈ 3,900 px |
| Home first screen, 390 / 1440 | 21 / 28 choices in 6 / 5 groups; half the sections hidden | 20 / 23 choices in 4 groups, 9 of them one grid that names every section |
| KLIA hub height, 390 | 9,591 px | ≈ 3,900 px |
| Chrome on the first screen of an airport section page, 1440 | 247 px (5 bars) | 188 px (4 bars); 52 px once scrolled (local nav only) |
| Chrome on the first screen of an airport section page, 390 | 261 px (31 %) | 239 px (28 %); 107 px once scrolled |
| Phone footer | 1,818 px, not a directory | ≈ 650 px closed, complete directory |
| Pages with no link to them | `/offline`; `/lounges` outside the home page | none |
| Taps from home to any airport section, phone, no airport chosen | 3 plus 1 to 2 screens of scrolling | 2, no scrolling (home grid › airport); 1 once an airport is chosen |

---

## 1. Principles, and how each answers the owner

Owner's points: **(1)** remove what is unnecessary; **(2)** let a customer see all the sections at a
glance before the next choice; **(3)** stay complete.

| # | Principle | What it means in practice | Answers |
|---|---|---|---|
| P1 | **Four doors, then everything.** | The global nav has 4 menus, sized for Malay. Each opens to name every item in its category in three columns. No item is a dead end; every menu's first line goes to its category page. | 2, 3 |
| P2 | **A glance before a choice.** | Every level opens by showing its whole contents as one set of equal tiles or rows, before any content: home (9 tiles), airport hub (all sections), Sections panel, global menus, help topics, travel guides, corporate sections, footer. | 2 |
| P3 | **One idea per screen.** | A screen below the first is a headline, one line and one or two links, or one tool. It has no eyebrow, no lead paragraph, no second card group and no legend. | 1 |
| P4 | **Airports are products.** | Each airport has one hub, one sticky local nav with 3 items (name, Sections, Flights), and pages one tap down. Coming-soon sections are never shown as tiles or tabs. | 1, 2 |
| P5 | **The page is the answer.** | Section pages open with what the passenger came for: the board, the fare, the map, the list. Details, sources and estimates open on a tap. | 1, 2 |
| P6 | **Say it once.** | Each contact list, disclaimer, legend, warning and figure lives on one page and appears once on it. Other places link to it. | 1 |
| P7 | **Honesty without noise.** | The concept banner (unchanged text) stays on every page, and the trademark line in the footer. One Demo label per simulated surface. Provenance tags stay on facts and steps. Legends, per-card source toggles, dates and "not published" lines go into one disclosure per section or disappear (rules in 6.3). | 1 (within the rules) |
| P8 | **Complete by construction.** | The footer names every page. Every removed block has a home (section 4). Every URL still answers. The cut list checks this block by block. | 3 |
| P9 | **Calm chrome.** | One sticky bar at a time on desktop airport pages. The alert strip is one line on phones. Utility links leave the banner row. No section is offered twice in the bars on one screen. | 1 |
| P10 | **Malay first.** | Every bar, grid cell and menu column is sized from the measured Malay labels (2.1). Each component reserves the same number of lines in both languages. | 3 (both languages) |

---

## 2. The complete site tree

### 2.1 Global navigation (desktop)

```
+----------------------------------------------------------------------------------------------+
| (!) Alert  Example only.  [Demo]  Details >                                                   |  44
+----------------------------------------------------------------------------------------------+
| Concept prototype, not an official Malaysia Airports website >                            BM |  32
+----------------------------------------------------------------------------------------------+
| [MALAYSIA AIRPORTS]   Flights  At the airport  Travel guides  Help    (o Choose airport v) Q [] |  60
+----------------------------------------------------------------------------------------------+
```

| Item | Kind | What it does |
|---|---|---|
| Logo | link | Home |
| **Flights** | menu button | Opens the Flights menu (2.2) |
| **At the airport** | menu button | Opens the airport menu: airports, in-terminal sections, getting here |
| **Travel guides** | menu button | Opens the guides menu. Renamed from "Plan your journey", which clashed with "My journey" and "Journey" (in Malay, "Rancang perjalanan" beside "Perjalanan") |
| **Help** | menu button | Opens the Help menu, which ends with "More from Malaysia Airports" (corporate) |
| Airport button | button | "Choose airport" (gold edge) until an airport is chosen, then "KUL T1 · KLIA Terminal 1". It opens the airport chooser (2.3) |
| Search | icon button | Search palette. The concierge is folded into it (2.3), so the separate sparkle icon goes |
| My journey | icon button | `/journey`, with a count badge |
| BM / EN | link, in the concept-banner row | Switches language and keeps the page. It stays one tap away everywhere, as auditor 1 asked |

What leaves the top of the page:

- the utility links Assistance, Corporate site ↗ and Display settings go into the Help menu, the
  footer and the phone Menu;
- the concierge icon goes (it is now in Search and the Help menu);
- the 6 plain links become the 4 menus.

**Measured widths in the site font, at 14 px weight 500.** English: Flights 45, At the airport 88,
Travel guides 90, Help 31. Malay: Penerbangan 90, Di lapangan terbang 135, Panduan perjalanan 133,
Bantuan 55. Airport button text: "Choose airport" 101, "Pilih lapangan terbang" 151.

- **Malay:** logo 130 + menus 413 + gaps 84 + airport button ≈ 215 + 2 icons 88 + paddings and gaps
  ≈ 140 = **≈ 1,070 px**.
- **English:** ≈ **860 px**.
- So the full nav shows from 70 rem (1,120 px) in Malay and from 60 rem (960 px) in English. Today
  the bar switches to the Menu button below 84 rem in Malay and 73 rem in English.
- Below these widths, the desktop shows the logo, airport button, Search, My journey and a "Menu"
  button that opens the phone sheet (2.5).
- Measure again at the 125 % text setting (risk 6.2).

### 2.2 The four global menus: complete contents

How they behave:

- Each top item is a disclosure button.
- With a mouse, a menu opens after a 150 ms hover; with keyboard or touch, on click, Enter or Space.
- The panel is full width under the header and the page behind it is dimmed.
- The first column uses large type (24 px, `type-display-sm`), as Apple's first column does. The
  other columns use 14 px rows.
- Every item is a plain link. Escape or a click outside closes the panel, and Tab past the last item
  closes it too.

When an airport is chosen, the items that belong to an airport go into that airport. When none is
chosen, those items open the airport chooser filtered to the airports that have that section (2.3),
and choosing one goes straight there. Their `href` in the HTML is the section's national page, so
the links also work without JavaScript and for search engines.

**Flights**

| Flights (large) | Boards by airport | More |
|---|---|---|
| Departures *(with an airport chosen: "Departures at KLIA T1")* | KLIA Terminal 1 | Delays and cancellations *(help topic)* |
| Arrivals | KLIA Terminal 2 | Connecting at KLIA *(Transit)* |
| Find a flight *(opens Search set to flights)* | Penang | |
| My journey | Kota Kinabalu | |
| All flight boards › *(`/flights`)* | Kuching | |
| | Langkawi | |
| | All 21 boards › | |

With no airport chosen, "Departures" and "Arrivals" open the chooser filtered to the 21 airports that
have a board.

**At the airport**

| Choose an airport (large) | In the terminal *(becomes "At KLIA Terminal 1" when chosen)* | Getting here |
|---|---|---|
| KLIA Terminal 1 | Terminal maps | Transport |
| KLIA Terminal 2 | Facilities | Parking |
| Penang | Shops and food | Where I parked *(My journey)* |
| Kota Kinabalu | Lounges | |
| Kuching | Transit | |
| Langkawi | | |
| Subang | | |
| All 39 airports › | | |

With an airport chosen, column 1 starts with "KLIA Terminal 1 · Overview ›", marked "Your airport".
Under it come "Switch to KLIA Terminal 2" and the other main airports. Sections the chosen airport
does not have yet are not listed; one 14 px line under column 2 names them ("Not at Penang yet: Shops
and food").

**Travel guides**

| Before you fly (large) | Borders and arriving | Extra needs | More |
|---|---|---|---|
| Departing | Immigration and customs | Families | All travel guides › |
| Check-in and bag drop | Arriving | Reduced mobility | Travel notices |
| Security | Changing planes at KLIA *(Transit)* | Hidden disabilities | |
| Baggage | | Older travellers | |
| First time flying | | | |

**Help**

| Help (large) | Help topics | More from Malaysia Airports |
|---|---|---|
| Help centre | Flights and disruption | Corporate site |
| Travel notices | Baggage | Media centre |
| Contact Malaysia Airports | Lost property | Careers |
| Assistance and accessibility | Terminals and finding your way | Business with us |
| Ask the concierge | Parking and transport | Display settings *(opens the panel)* |
| | Feedback and complaints | |
| | Scam alerts | |

**Rule.** Every destination has one home menu. It may appear once more, in a "More" column, as a
cross-reference: Travel notices, Transit and My journey do. With this rule a passenger can predict
where a thing lives, and nothing hides behind a vague label: Terminal maps, Lounges, Parking and
Transit are each named.

### 2.3 Airport chooser, Search and the airport context

**Airport chooser.** It opens from the airport button and from any section item when no airport is
chosen. It is a dialog on desktop and a sheet on phones.

| Block | Contents |
|---|---|
| Title | "Choose an airport", or, when opened from a section, "Terminal maps: choose an airport" |
| Search | "Airport, city or code" |
| Your airport | Only when one is chosen: the airport and its sections as a 3 × 3 icon grid, then "Go to KLIA Terminal 1 ›". This is the second way, after Sections, to see a chosen airport's whole contents in one tap |
| Main airports | 7 rows (KLIA T1, KLIA T2, Penang, Kota Kinabalu, Kuching, Langkawi, Subang). When opened from a section: only the airports that have it (Terminal maps: KLIA, Penang) |
| Other airports | Domestic 17 as rows. STOLports 17 behind "Show 17 STOLports". When opened from a section, one line instead: "Coming soon at 37 other airports" |
| All 39 airports › | `/airports` |

**One behaviour.** Choosing an airport anywhere sets the context and goes there (auditor 2,
finding 5):

- from a section page, it goes to the same section at the new airport;
- from anywhere else, it goes to the hub.

The dialog says so in its title on non-airport pages ("Go to an airport").

**Search palette.**

- The field reads "Search flights, places and help".
- With nothing typed it shows 8 quick links: Flights, Terminal map, Transport, Parking, Travel
  notices, All airports, Help centre, Ask the concierge.
- Typing shows grouped results, with "Ask the concierge: '…'" as the last row whenever the text
  reads as a question. That folds the concierge's fourth entry point into the one search everyone
  already uses.
- The concierge panel stays, trimmed to 4 suggested questions and one privacy line.

**Airport context.**

- The chosen airport is remembered on the device, as today.
- It changes four things: the items in the global menus, the bottom bar's Flights, the home page's
  section grid and departures, and the airport button's label.
- It never changes what a page says without the reader's action. The server HTML carries network
  links; the client swaps them in place, at the same size, after hydration. That is today's static
  shell rule.

### 2.4 Airport local nav and the Sections panel

```
Desktop (1440), sticky once the global header scrolls away
+----------------------------------------------------------------------------------------------+
| [KUL] KLIA  T1                                                   Sections v    ( Flights )   |  52
+----------------------------------------------------------------------------------------------+

Phone (390), sticky under the header
+--------------------------------------+
| [KUL] KLIA  T1            Sections v |  48
+--------------------------------------+
```

- **Three items.**
  - The name links to the hub. When a terminal is chosen it is shown after the name, as "T1".
  - **Sections** opens the panel.
  - **Flights** is a pill on desktop and leads to this airport's board. Phones have Flights in the
    bottom bar, so the pill is hidden there.
  - This is "very few items, everything else one tap down".
- **Desktop sticky behaviour (Apple).** On airport pages the global header scrolls away and the local
  nav sticks at the top. On all other pages the global header stays sticky, as today.
- **Phone.** The header (56 px) scrolls away and the local nav (48 px) sticks, with the bottom bar
  below. Sticky chrome is then 107 px, against 202 + 59 px today.

**Sections panel.** It opens under the local nav and pushes nothing: it overlays, with the page
dimmed.

```
+--------------------------------------+
| [KUL] KLIA  T1            Sections ^ |
+--------------------------------------+
|  Overview                            |
|  +----------+----------+----------+  |
|  | [plane]  | [map]    | [pin]    |  |
|  | Flights  | Terminal | Facili-  |  |
|  |          | map      | ties     |  |
|  +----------+----------+----------+  |
|  | [train]  | [P]      | [bag]    |  |
|  | Transport| Parking  | Shops and|  |
|  |          |          | food     |  |
|  +----------+----------+----------+  |
|  | [chair]  | [arrows] | [bell]   |  |
|  | Lounges  | Transit  | Travel   |  |
|  |          |          | notices  |  |
|  +----------+----------+----------+  |
|  ( All terminals | T1 | T2 )         |
|  Change airport >                    |
+--------------------------------------+
```

On desktop the same panel is a full-width flyout: 9 icons in one row, the terminal switch and
"Change airport" at the right. When an airport lacks some sections, a 14 px line lists them ("Not at
Penang yet: Shops and food"). An airport that has only its overview (Pangkor) shows no Sections
button at all.

### 2.5 Phone: header, bottom bar, Menu sheet

- **Header (56 px).** Logo, then the airport button ("Choose airport" or "KUL").
- **Bottom bar (59 px, kept as is).** Home, Flights, Search, Journey, Menu. It is the clearest
  navigation on the site today (auditor 1); only the Menu it opens changes.

**Menu sheet, level 1** (one screen, 13 rows, nothing to scroll):

```
+--------------------------------------+
| [logo]                           (x) |
| ( o Choose airport               v ) |
|                                      |
| Flights                            > |   28 px rows, Apple-style
| At the airport                     > |
| Travel guides                      > |
| Help                               > |
| ------------------------------------ |
| My journey                           |   17 px rows
| Travel notices                       |
| Malaysia Airports corporate          |
| Display and accessibility          > |
| English  |  Bahasa Malaysia          |
| Call Malaysia Airports               |
|   +60 3 8777 0000 (group line)       |
| About this prototype                 |
+--------------------------------------+
```

**Level 2.** A category slides in with "‹ Menu" at the top, and focus moves to its heading. Its
contents are exactly the global menu's three columns, stacked. Example for At the airport, with KLIA
Terminal 1 chosen:

```
+--------------------------------------+
| < Menu                           (x) |
| At the airport                       |
| KLIA Terminal 1 · Overview         > |
| Terminal map   Facilities            |  2-column rows of 44 px
| Shops and food Lounges               |
| Transit                              |
| Getting here                         |
| Transport      Parking               |
| Where I parked                       |
| Change airport                       |
| KLIA T2   Penang   Kota Kinabalu     |
| Kuching   Langkawi Subang            |
| All 39 airports >                    |
+--------------------------------------+
```

"Display and accessibility ›" is level 2 too (theme, text size, high contrast, reduce motion,
reset). The 8 inline controls that make today's sheet 1,525 px long go behind that one row.

### 2.6 Footer: the complete directory

This footer appears on every page. Above it, desktop pages show a breadcrumb in the Apple manner
("Home › KLIA › Transport"); it replaces the breadcrumbs that sit in the content area today.

| Flights | At the airport | Travel guides | Help | Malaysia Airports | About this site |
|---|---|---|---|---|---|
| Flight boards | All 39 airports | First time flying | Help centre | Corporate overview | About this prototype |
| Find a flight | Terminal maps | Departing | Flights and disruption | About | Privacy |
| My journey | Facilities | Check-in and bag drop | Baggage | Leadership | Terms |
| Offline access *(new link)* | Shops and food | Security | Lost property | Our airports | Accessibility statement |
| | Lounges | Baggage | Terminals and finding your way | Business with us | Photo and video credits |
| | Transit | Immigration and customs | Parking and transport | Sustainability | Malaysia Airports website ↗ |
| | Transport | Arriving | Feedback and complaints | Careers | |
| | Parking | Families | Scam alerts | Media centre | |
| | | Reduced mobility | Contact Malaysia Airports | Governance | |
| | | Hidden disabilities | Assistance and accessibility | Corporate contact | |
| | | Older travellers | Ask the concierge | | |
| | | Changing planes at KLIA | Travel notices | | |
| | | | Search | | |
| | | | Display settings | | |

Below the columns:

- the group contact line, "+60 3 8777 0000 (group line) · info@…", with no extra note;
- the legal line with the trademark credit, unchanged;
- English / Bahasa Malaysia;
- Back to top.

What leaves the footer:

- the tagline;
- the "What this prototype is" card;
- the second link to About this prototype;
- the second link to `/accessibility`;
- the Design system link (now linked once, from About this prototype).

The airport links follow the chosen airport. With none chosen they go to the national pages.

```
Desktop (1440): 6 columns of 224 px, all open, 14 px rows of 28 px: ≈ 640 px high.

Phone (390): each column is a heading that opens on tap (Apple's footer)
+--------------------------------------+
| Flights                            + |
| At the airport                     + |
| Travel guides                      + |
| Help                               + |
| Malaysia Airports                  + |
| About this site                    + |
| Call +60 3 8777 0000 (group line)    |
| info@...                             |
| An independent concept prototype.    |
| Not an official Malaysia Airports    |
| website ... trademarks of Malaysia   |
| Airports Holdings Berhad ...         |
| English | Bahasa Malaysia     Top ^  |
+--------------------------------------+   ≈ 650 px closed
```

How the phone footer opens and closes:

- The headings are real disclosures. Collapsed lists use `hidden="until-found"`, or sit inside
  `<details>`, so find-in-page still finds them.
- Without JavaScript the lists show open.
- On desktop the same markup shows the lists open; nothing toggles there.

### 2.7 The tree: every destination, its depth and how it is reached

Depth = taps from the home page on a phone with **no airport chosen**, using the shortest calm path
(no swiping, no scrolling past the first screen unless stated). "Menu" = global menu on desktop, Menu
sheet on phone. "Local" = the airport's Sections panel or local nav.

```
Home  /
|
+-- Flights (menu)
|   +-- Find a flight ................ Search palette (flights)                                  1
|   +-- Flight boards ................ /flights (chooser of 21 boards)                           1
|   |   +-- /{airport}/flights ....... 21 boards                                                 2  (1 once chosen)
|   |       +-- /{airport}/flights/{id}  flight detail                                           3  (1 from the home departures)
|   +-- My journey ................... /journey                                                  1
|
+-- At the airport (menu)
|   +-- Airport hubs ................. /{airport}: 7 named, 39 via /airports or the chooser      2
|   +-- All 39 airports .............. /airports                                                 2  (chooser > See all)
|   +-- In the terminal .............. Terminal maps, Facilities, Shops and food, Lounges, Transit
|   +-- Getting here ................. Transport, Parking
|   |   +-- /{airport}/{section} ..... 8 sections x the airports that have them                  2 via the home grid + filtered chooser; 1 once chosen
|   |   |   +-- /kul/shop-dine/{outlet} 8 outlet pages                                           3 (grid > KLIA > tile)
|   |   +-- national pages ........... /flights /map /facilities /transport /parking
|   |                                  /shop-dine /lounges (no-JS fallback of the menu items)
|   +-- coming-soon pages ............ /{airport}/{section} without content; never offered as tiles,
|                                      named in one line in the Sections panel and the chooser
|
+-- Travel guides (menu) ............. /guides                                                   2
|   +-- 11 guides .................... /guides/{topic}                                           2  (Menu > Travel guides > guide); Departing also 1 from the home screen
|
+-- Help (menu) ...................... /help                                                     2  (also a home grid tile: 1)
|   +-- 9 help topics ................ /help/{topic}                                             3  (Menu > Help > topic); 2 via home tile > topic
|   +-- Contact ...................... /help/contact                                             3
|   +-- Assistance and accessibility . /accessibility                                            3
|   +-- Ask the concierge ............ panel (and /concierge, "Open full page")                  2  (Search > Ask)
|   +-- Travel notices ............... /notices                                                  1  (alert strip "Details"); 2 via Menu row
|   +-- More from Malaysia Airports
|       +-- /corporate ............... overview                                                  2  (Menu row "Malaysia Airports corporate")
|           +-- 9 sections ........... /corporate/{section}                                      3  (overview grid or corporate Sections)
|               +-- 14 articles ...... /corporate/news/{slug}                                    4
|
+-- Banner and footer
    +-- /about-this-prototype ........ concept banner                                            1
    +-- /privacy, /terms, /credits ... footer "About this site"                                  1 + scroll (footer)
    +-- /accessibility/statement ..... footer (new page, split from /accessibility)              1 + scroll
    +-- /offline ..................... footer "Offline access" (first link it has ever had)      1 + scroll
    +-- /search ...................... Search palette "See all results"                          2
    +-- /design-system ............... one link on About this prototype ("How it was built")     2
    +-- /airports/not-published ...... redirect only (unchanged)                                 -
```

Every route keeps its URL. The changes are in 4.11.

### 2.8 Maximum taps from the home page

| Kind of content | Phone, nothing chosen | Phone, airport chosen | Desktop, nothing chosen | Desktop, airport chosen | Today, phone (audits) |
|---|---|---|---|---|---|
| A flight board | 2 (bar Flights › airport) | 1 (bar Flights) | 2 (Flights › airport) | 1 (local Flights pill, or Flights › Departures) | 2 + scroll |
| A flight's detail | 1 (home departures row) or 3 | 1 or 2 | 1 or 3 | 1 or 2 | 1 + scroll |
| Any airport section (map, facilities, transport, parking, shops, lounges, transit) | **2**: grid tile › airport, no scroll; or 3: airport button › airport › section | **1** (home grid) or 2 (Sections › item) | **2** from the home row (tile › airport); **3** from any other page (menu › item › airport) | **2** (menu › item) | 3 + 1 to 2 screens |
| An outlet page | 4 (or 2 with Search) | 3 | 4 (or 2 with Search) | 3 | 4 to 5 + about 12,000 px of scroll |
| Airport overview | 2 (airport button › airport) | 1 (local name, or airport button) | 2 | 1 | 3 |
| A travel guide | 3 (Menu › Travel guides › guide); Departing 1 from the home screen | same | 2 (menu › guide) | same | 3 + 1 to 7 screens |
| A help topic | 2 (Help tile › topic, which is on the help page's first screen) | same | 2 (Help › topic) | same | 3 + 2 to 5 screens |
| Contact | 3 (Menu › Help › Contact) or 2 via the Help tile | same | 2 | same | 2 to 3 |
| Travel notices | 1 (alert Details) or 2 (Menu › Travel notices) | same | 1 or 2 | same | 1 to 2 |
| Corporate section | 3 (Menu › Malaysia Airports corporate › section) | same | 3 (Help › Corporate site › section) or 1 + scroll (footer) | same | **4 + scroll** |
| News article | 4 | same | 3 to 4 | same | 5 + up to 10 screens |
| Legal and about pages | 1 (banner) or footer | same | 1 or footer | same | footer |
| `/offline` | footer | footer | footer | footer | **no path** |

The rule this table proves:

- **Every passenger page is at most 3 taps from the home page with nothing chosen, and at most 2
  taps once an airport is chosen.**
- Corporate pages are at most 3, articles and outlets at most 4.
- No path needs a sideways swipe or a scroll past a screen of content.

---

## 3. Page by page

Conventions for the first-screen counts (estimates):

- I use auditor 1's rule: distinct choices whose box overlaps the window at scroll 0, the phone
  bottom bar included.
- **Shell, phone: 9.** Alert Details, concept banner, BM, logo, airport button, then bottom-bar
  Flights, Search, Journey and Menu. Home in the bottom bar goes where the logo goes, so it counts
  once.
- **Shell, desktop: 11.** Alert Details, banner, BM, logo, 4 menus, airport button, Search,
  My journey. Today it is 17 to 18.
- **Airport local nav: +2 on phone, +3 on desktop.**

### 3.1 The shell

| Part | 390 | 1440 | Says / does | Change from today |
|---|---|---|---|---|
| Alert strip | 44 px, one line | 44 px | "(!) Alert · Example only. · [Demo] · Details ›" | The demonstration's `stripText` becomes "Example only." / "Contoh sahaja." (my measurement: the strip then fits one line at 390 in both languages: about 335 px and 360 px against 390). Real critical alerts keep their full text and still wrap; they are never clamped (round-14 rule). Owner option D-A1: show the demonstration only on the home and notices pages (section 7) |
| Concept banner | 32 px | 32 px | "Concept prototype, not official ›" / "Concept prototype, not an official Malaysia Airports website ›" (unchanged), with BM / EN at the right end | Assistance, Corporate site and Display settings leave this row |
| Header | 56 px: logo, airport button | 60 px (was 68): logo, 4 menus, airport button, Search, My journey | | Concierge icon removed; 6 links become 4 menus |
| Local nav (airport pages) | 48 px: name, Sections | 52 px: name, Sections, Flights pill | | Replaces the airport band (53 to 56 px) and the tab strip (49 px) |
| Bottom bar | 59 px | none | Home, Flights, Search, Journey, Menu | Unchanged |
| Footer | ≈ 650 px closed | ≈ 640 px | 2.6 | Becomes the directory |
| End-of-page credit line | one 12 px line above the footer, only on pages that show a photograph or video | same | "Photograph: Toni Wöhrl, CC BY-SA 4.0 · All credits ›" | Replaces the credit printed on the photograph. Owner check D-A4 |

Chrome on the first screen:

- **Phone:** 44 + 32 + 56 + 59 = **191 px (23 %)**, against 205 today. Airport pages add the 48 px
  local nav: 239 px against 261 px today.
- **Desktop:** 44 + 32 + 60 = **136 px**. Airport pages: 188 px against 247 px today. Once scrolled:
  52 px.

**Desktop, a global menu open** (At the airport, nothing chosen):

```
+----------------------------------------------------------------------------------------------+
| (!) Alert  Example only.  [Demo]  Details >                                                   |
| Concept prototype, not an official Malaysia Airports website >                            BM |
| [MALAYSIA AIRPORTS]   Flights  At the airport  Travel guides  Help    (o Choose airport v) Q [] |
+----------------------------------------------------------------------------------------------+
|                                                                                              |
|   Choose an airport            In the terminal               Getting here                    |
|                                                                                              |
|   KLIA Terminal 1              Terminal maps                 Transport                       |
|   KLIA Terminal 2              Facilities                    Parking                         |
|   Penang                       Shops and food                Where I parked                  |
|   Kota Kinabalu                Lounges                                                       |
|   Kuching                      Transit                                                       |
|   Langkawi                                                                                   |
|   Subang                                                                                     |
|   All 39 airports >                                                                          |
|                                                                                              |
+----------------------------------------------------------------------------------------------+
   the page below is dimmed; nothing on it moves
```

### 3.2 Home page

**Phone (390), the first screen:**

```
+--------------------------------------+
|(!) Alert Example only. [Demo] Details>|  44
|Concept prototype, not official >  BM |  32
|[MALAYSIA AIRPORTS]  (o Choose airport)|  56
+--------------------------------------+
|######## still photograph ############|
|                                      |
| Check your flight,                   |  280
| plan your journey.                   |
| +--------------------------------+(>)|
| | Q  Flight, city or airline     |   |
| +--------------------------------+   |
+--------------------------------------+
| Explore                              |
| +----------+----------+----------+   |
| | [plane]  | [train]  | [P]      |   |
| | Flights  | Transport| Parking  |   |
| +----------+----------+----------+   |  ≈ 330
| | [map]    | [pin]    | [bag]    |   |
| | Terminal | Facili-  | Shops and|   |
| | maps     | ties     | food     |   |
| +----------+----------+----------+   |
| | [chair]  | [arrows] | [?]      |   |
| | Lounges  | Transit  | Help     |   |
| +----------+----------+----------+   |
+--------------------------------------+
| Home  Flights  (Search)  Journey Menu|  59
+--------------------------------------+
```

**Desktop (1440), the first screen:**

```
+----------------------------------------------------------------------------------------------+
| shell: alert 44, banner 32, header 60                                                         |
+----------------------------------------------------------------------------------------------+
| ##################################### video, full bleed ################################ [||] |
|                                                                                              |
|        Check your flight,                                                                    |
|        plan your journey.                                                                    |  ≈ 560
|        Every Malaysia Airports airport, in one place.                                        |
|        +-----------------------------------------------------+  ( Search flights > )         |
|        | Q  Flight number, city or airline                   |                               |
|        +-----------------------------------------------------+                               |
|                                                                                              |
+----------------------------------------------------------------------------------------------+
|   [plane]   [train]   [P]     [map]     [pin]      [bag]      [chair]   [arrows]   [?]       |  ≈ 150
|   Flights  Transport Parking Terminal  Facilities Shops and  Lounges   Transit    Help       |
|                              maps                 food                                       |
+----------------------------------------------------------------------------------------------+ fold 900
```

| # | Screen / block | What it says | 390 | 1440 |
|---|---|---|---|---|
| 1 | **Hero** | h1 "Check your flight, plan your journey."; on desktop one line, "Every Malaysia Airports airport, in one place."; one search field that finds departures and arrivals ("Flight number, city or airline"); submit | 280 px, still photograph, no Pause | ≈ 560 px, video with Pause (round 11), static under reduced motion |
| 2 | **Explore** (the glance) | 9 equal tiles, icon and name only, in journey order: Flights, Transport, Parking, Terminal maps, Facilities, Shops and food, Lounges, Transit, Help. With an airport chosen the heading reads "Explore KLIA Terminal 1 · Change", the tiles go straight into that airport, and only its ready sections appear (then Help). With none chosen, a section tile opens the filtered chooser | 3 × 3, each cell 114 × 100 px, two label lines reserved | one row of 9 (Apple chapter nav) |
| 3 | **Today's departures** | Headline "Today's departures." · one line "The next flights from Malaysia Airports' main airports." · one label "Demo · Simulated, not live. About" · 5 board rows with airline plates (the round-14 row component, static) · "All flights ›". With KLIA chosen: "Departures at KLIA Terminal 1" | ≈ 640 | ≈ 640 |
| 4 | **Choose your airport** | Headline "Choose your airport." · 6 equal 3:2 photo tiles: KLIA T1, KLIA T2, Penang, Kota Kinabalu, Kuching, Langkawi · "All 39 airports ›" | 2 columns × 3 rows, ≈ 650 | 3 × 2, ≈ 760 |
| 5 | **Know before you go** | Headline "Know before you go." · "Check-in, security, immigration and baggage, step by step." · "Departing: door to gate ›" · "All travel guides ›" · one photograph | ≈ 420 | text left, photograph right, ≈ 560 |
| 6 | **Two half tiles** (Apple's 2-up) | Left "My journey": "Save a flight and keep your steps." · "Find a flight ›" "My journey ›". Right "Help, any time": "Answers, contacts and assistance." · "Help centre ›" "Ask the concierge ›" | stacked, ≈ 600 | side by side, equal, ≈ 480 |
| | Credit line, footer | | | |

**Height:** ≈ 3,700 px on the phone, against 10,422 (−64 %). ≈ 3,900 px on desktop, against 7,177
(−46 %).

**First screen:**

- **Phone, 20 choices:** shell 9, field and submit, the 9 tiles. They sit in 4 visual groups: strips,
  header, search, grid.
- **Desktop, 23 choices:** shell 11, Pause, field, submit, the 9 tiles.
- Today: 21 and 28 choices in 6 and 5 groups, with 3 of the 6 section chips off the edge of the
  phone.
- The count stays about the same on purpose. Nine of the choices are the one set the owner asked to
  see at a glance, all equal and all named. Everything else that crowded the first screen is gone:
  mode tabs, notice card, three band cards, "Departing now", status disclosure, eyebrow and credit.

### 3.3 Airport hub: KLIA

**Phone (390):**

```
+--------------------------------------+
| shell 132                            |
+--------------------------------------+
| [KUL] KLIA                Sections v |  48 sticky
+--------------------------------------+
| Kuala Lumpur                         |
| International Airport                |  ≈ 130 (h1)
| Sepang, Selangor . 22:46 airport time|
| +----------+----------+----------+   |
| | Flights  | Terminal | Facili-  |   |
| |          | map      | ties     |   |
| +----------+----------+----------+   |  ≈ 320
| | Transport| Parking  | Shops and|   |
| |          |          | food     |   |
| +----------+----------+----------+   |
| | Lounges  | Transit  | Travel   |   |
| |          |          | notices  |   |
| +----------+----------+----------+   |
| [bottom bar]                         |
+--------------------------------------+
  scroll:
| Next departures.                     |
| Demo . Simulated, not live. About    |
| 22:30 London   [MH] MH 2072 Boarding |
| ... 5 rows ...                       |
| All departures >                     |
+--------------------------------------+
| ####### KLIA Ekspres photograph #####|
| KL Sentral in 28 minutes.            |
| KLIA Ekspres from RM 55 until        |
| 31 Dec 2026, then RM 65. Or drive:   |
| 4 car parks.          [Official]     |
| Transport >     Parking >            |
+--------------------------------------+
| 214 shops and restaurants.           |
| Before and after security, both      |
| terminals.                           |
| [plate][plate][plate]                |
| [plate][plate][plate]                |
| Browse shops and food >              |
+--------------------------------------+
| Connecting at KLIA?                  |
| Plan your transfer, find a place     |
| to rest.  Transit >  Lounges >       |
+--------------------------------------+
| Help at KLIA                         |
| Contacts and assistance.             |
| Contact >   Assistance >             |
+--------------------------------------+
| About KLIA                         + |
+--------------------------------------+
| credit line . footer                 |
```

**Desktop (1440):**

```
+----------------------------------------------------------------------------------------------+
| shell 136                                                                                     |
| [KUL] KLIA                                                        Sections v    ( Flights )  |  52
+----------------------------------------------------------------------------------------------+
| ############################### video, full bleed ##################################### [||] |
|      Kuala Lumpur                                                                            |
|      International Airport                                                                   |  ≈ 560
|      KLIA . Sepang, Selangor . 22:46 airport time                                            |
|      +---------------------------------------------------+  ( Search flights > )             |
|      | Q  Flight number, city or airline at KLIA         |                                   |
+----------------------------------------------------------------------------------------------+
|  Flights  Terminal map  Facilities  Transport  Parking  Shops and food  Lounges  Transit  Notices | ≈ 140 (icons above labels)
+----------------------------------------------------------------------------------------------+ fold
| Next departures.  (5 rows, one Demo label, All departures >)                                  |
| KL Sentral in 28 minutes.  (text left, photograph right; Transport > Parking >)               |
| 214 shops and restaurants.  (one row of 6 logo plates; Browse shops and food >)               |
| [ Connecting at KLIA?  Transit > Lounges > ]   [ Help at KLIA  Contact > Assistance > ]       |
| About KLIA  +                                                                                |
```

| # | Screen / block | What it says | 390 | 1440 |
|---|---|---|---|---|
| 1 | Local nav | "KUL KLIA" (overview) · Sections · [Flights] | 48 | 52 |
| 2 | **Title / hero** | h1 "Kuala Lumpur International Airport"; one line with place and airport time. A status line appears only when a notice is *in effect today*, as one sentence with a link; the provenance clause and the "coming up" item go. Desktop adds the flight field. Phones use the bottom bar's Flights and Search, and the board's own search | plain block ≈ 130, no photograph on the first screen | video hero ≈ 560 with Pause |
| 3 | **Everything at KLIA** (the glance) | Equal tiles, icon and name: Flights, Terminal map, Facilities, Transport, Parking, Shops and food, Lounges, Transit, Travel notices. Only ready sections | 3 × 3 | one row of 9 |
| 4 | **Next departures** | 5 rows, one Demo label, "All departures ›" | ≈ 640 | ≈ 640 |
| 5 | **Getting here** | "KL Sentral in 28 minutes." · the fare sentence · one provenance tag · "Transport ›" "Parking ›" | ≈ 520 | ≈ 560 |
| 6 | **Shops and food** | "214 shops and restaurants." · one line · 6 logo plates (round-14 plates, static) · "Browse shops and food ›" | ≈ 480 | ≈ 520 |
| 7 | **Two half tiles** | "Connecting at KLIA?" (Transit ›, Lounges ›) and "Help at KLIA" (Contact ›, Assistance ›) | ≈ 520 stacked | ≈ 440 |
| 8 | **About KLIA** (closed) | Key facts: codes, classification, location, airlines, each with its tag and sources inside | 60 closed | 60 closed |

**Story screens and the grid.** Screens 4 to 7 link to sections that are also in the grid, on
purpose: Apple's chapter nav and its product sections do the same. The rule is that a story screen
must add an answer (live rows, a fare, a count) or a picture (logo plates), never only another tile.
Within one screen no destination appears twice.

**Rule for figures on hub screens.** A figure appears on a hub screen only if it is copied from the
linked page, where its source and date are shown. The screen carries that figure's provenance tag
once and nothing else. One number is used everywhere: 214 shops and restaurants. Today both 214 and
208 appear.

**Height:** ≈ 3,900 px on the phone, against 9,591. ≈ 3,900 px on desktop, against 5,404.

**First screen:**

- **Phone, 20 choices:** shell 9, local nav 2, 9 tiles. Today it is 13, but tabs 4 to 9 are off
  screen and the tab strip starts at y = 1,040.
- **Desktop, 26 choices:** shell 11, local nav 3, Pause, field, submit, 9 icons. Today it is 34, of
  which 31 are chrome on a section page.

### 3.4 Small airport (Penang) and coming-soon airport (Pangkor)

**Penang hub.** It uses the KLIA template with Penang's facts:

- The title block: "Penang International Airport", "Bayan Lepas, Penang · airport time".
- The grid holds 8 tiles: Flights, Terminal map, Facilities, Transport, Parking, Lounges, Transit,
  Travel notices. They sit in rows of 3, 3 and 2 equal cells. Shops and food is coming soon, so it is
  not a tile; the Sections panel and the airport menu name it once ("Not at Penang yet: Shops and
  food").
- Screens: Next departures; Getting here ("Bus, taxi or e-hailing." · "Transport ›" "Parking ›");
  two half tiles ("Lounges" and "Help at Penang"); About Penang (closed).
- **Height:** ≈ 3,100 px against 8,159. **First screen on the phone:** 19 choices.

**Pangkor hub** (a STOLport with only its overview):

```
+--------------------------------------+
| shell 132                            |
| [PKG] Pangkor                        |  48 (no Sections button: nothing else exists)
| ######## photograph (200) ##########|
| Pangkor Airport                      |
| STOLport . Pangkor Island, Perak     |
| This prototype has this airport's    |
| name, code and location. Flights,    |
| facilities and transport are not in  |
| it yet.                              |
| Where to check today                 |
|   Malaysia Airports website  (ext)   |
|   Call +60 3 8777 0000 (group line)  |
| Airports with a full guide:          |
|   KLIA . Penang . Kota Kinabalu      |
| About Pangkor                      + |
+--------------------------------------+
```

- **Gone:** the 9-pill tab strip (8 pills led to empty pages), the "0 notices" block, the 4 coming-soon
  photo tiles (1,094 px), the empty 112 px section (a bug), and the unverified key-fact fields.
- **Height:** ≈ 1,300 px plus the footer, against 5,698. **First screen on the phone:** ≈ 12
  choices.

**Coming-soon section page** (`/pkg/transport`, `/pen/shop-dine`, `/bki/map` and the rest; one template,
modelled on today's short Kota Kinabalu map page):

| # | Block | Says |
|---|---|---|
| 1 | Local nav | As the airport's |
| 2 | h1 and one sentence | "Transport at Pangkor" · "Not in this prototype yet." |
| 3 | Ready at | One text line: "Ready at: KLIA · Penang · Kota Kinabalu" |
| 4 | Where to check today | Official website ↗, group line, "Ask a question" (concierge) |

About 1,550 px with the footer, against 5,310 px. The "What this page will show" promises leave the passenger pages;
the production roadmap they describe stays on About this prototype, under "What production would
need".

### 3.5 Airport section page template

```
Desktop (1440)
+----------------------------------------------------------------------------------------------+
| shell 136 (scrolls away)                                                                      |
| [KUL] KLIA  T1                                                   Sections v    ( Flights )   |  52 sticky
+----------------------------------------------------------------------------------------------+
|                                                                                              |
|   Transport to and from KLIA                                  (h1, type-display-lg)          |
|                                                                                              |
|   +--------------------------------------------------------------------------------+         |
|   |  THE ANSWER: the card, tool, table, map or list the passenger came for          |         |
|   +--------------------------------------------------------------------------------+         |
|                                                                                              |
|   Rows, each one line; a row opens to its details (hours, payment, access, sources)          |
|   ...                                                                                        |
|                                                                                              |
|   Sources and dates (12)                                                              +      |
|   Something missing? What we have not checked >                                              |
|   Photograph: ... . All credits >                       (only when the page shows media)     |
+----------------------------------------------------------------------------------------------+
| Home > KLIA > Transport                         (breadcrumb at the top of the footer)        |
| footer directory                                                                             |

Phone (390)
+--------------------------------------+
| shell (scrolls away)                 |
| [KUL] KLIA  T1            Sections v |  48 sticky
| Transport to and from KLIA           |  h1
| +----------------------------------+ |
| | THE ANSWER                       | |
| +----------------------------------+ |
| rows ...                             |
| Sources and dates (12)             + |
| Something missing? >                 |
| [bottom bar]                         |
+--------------------------------------+
```

Rules for every section page:

- **No photo band.** On six pages today it costs 140 to 220 px and adds a credit line. **No
  eyebrow.**
- **One h1, named exactly as the section is named everywhere:** "Facilities", not "At the airport"
  in one place and "In the terminal" in another.
- **The answer is on the first screen.**
- **Lists of more than one column are equal tiles. One-column lists are rows of natural height**
  (refinement of round-14 P-1, see 5.3).
- **One "Sources and dates" disclosure per h2 section.**
  - It replaces the per-card "N sources" toggles, the "As of" dates and the "Official unless marked
    otherwise" lines.
  - Each source is tagged with the item it supports.
  - Its last line is "What Official, Estimated and Suggestion mean ›", which links to About this
    prototype.
- **Provenance tags stay on facts and steps.**
- **Demo labels stay, once per simulated surface.**
- **"Not published" appears only where it says who to ask** ("Toilets: ask at an information
  counter"), once per kind, never once per card.

### 3.6 Every airport section

First-screen counts include shell 9 + local nav 2 on the phone, and shell 11 + local nav 3 on desktop.

**Flights board** (`/{a}/flights`): the calm model, almost unchanged.

| # | Block | 390 | 1440 |
|---|---|---|---|
| 1 | Local nav (Flights is the current page: the pill is shown filled) | 48 | 52 |
| 2 | h1 "Flights" (visually hidden on the phone, as today); on desktop the h1 only, no description line | | |
| 3 | Departures / Arrivals | yes | yes |
| 4 | Search "Flight, airline or city" + **Filter** button. The 4 status chips (Scheduled, Check-in, Boarding, Delayed) move inside Filter; Pause becomes an icon in the board header | yes | yes |
| 5 | The board's demo label, one line, as built in round 14 (it stays visible in every scrolled view). Remove only the second "Demo" pill in the board header | yes | yes |
| 6 | Board header: date, "Updated 22:00", Earlier | yes | yes |
| 7 | Rows: one per flight, airline plates, sticky hour dividers, 30 at a time, frozen order (round 14, unchanged) | yes | yes |
| 8 | Board footer: "Showing 30 of 144 · Times are airport time" · Show 30 more | | |

First screen ≈ 22 on the phone (today 24) and ≈ 33 on desktop (today 41). Most of these are rows,
each a link plus Save.

**Flight detail** (`/{a}/flights/{id}`):

| # | Block | Change |
|---|---|---|
| 1 | Local nav, added (today the page has no airport navigation) + "‹ Flights" | Map and shops are now reachable from here in 2 taps |
| 2 | Title "AirAsia · Departure, 14 Dec" / h1 "AK 6336 to Penang" | Keep |
| 3 | Your next step: one sentence + "See this step" | Fast Track leaves this card (it stays a step) |
| 4 | Flight status card (Demo label, status, terminal, gate, times) | Keep; Aircraft moves inside "Check-in counters" |
| 5 | Actions: Save, Follow, More (Share, Add to calendar) | "My needs" button removed; it duplicated block 6 |
| 6 | "Personalise these steps (step-free, hand luggage…)", closed | Was 460 px open |
| 7 | Your journey, step by step: the next 2 steps open, the rest as one-line titles, "Show all steps" | Provenance tags stay on each open step. Information boxes go inside the step's own disclosure |
| 8 | "Delayed or cancelled? Contact AirAsia. What to do ›" | One line |
| 9 | Sources for this page | One disclosure |

Phone height ≈ 2,600 px of body against 4,892 (auditor 2's estimate). "AirAsia at KLIA" is removed
because it repeats step 1.

**Terminal map** (`/{a}/map`):

```
Desktop (1440)
| [KUL] KLIA  T1                                              Sections v  ( Flights )          |
| Terminal map            ( T1 . 7 levels | T2 . 5 levels )                                    |
| +------------------------------------------------------------+ +---------------------------+ |
| | Level 5  Level 4  Mezz.  Gates  Level 3  Level 2  Level 1   | | Places on Level 5 (50)    | |
| | [Q Gate, prayer room, lounge]  [Key] [-] [+] [locate]       | | [Gates][Check-in][Shops].. | |
| |                                                            | | rows ... (scrolls inside) | |
| |                 the plan                                   | | Not on the plan (13)    + | |
| |                                                            | |                           | |
| +------------------------------------------------------------+ +---------------------------+ |
| This plan is schematic, not to scale. Official terminal map (ext) . Sources and dates +      |
```

| # | Block | Change |
|---|---|---|
| 1 | Local nav | Replaces band and tabs; the band's terminal switch goes, because the page's own T1 / T2 switch does the job |
| 2 | h1 + terminal switch | Keep |
| 3 | Map viewer with level tabs; search moves into its bar; **Key** button; zoom; locate | The 239 px key block becomes the Key button |
| 4 | List of places | Phone: the existing sheet. Desktop: a side panel of fixed height that scrolls inside itself. Today the list makes the desktop page 13,964 px |
| 5 | **Not on the plan (13)**, closed, at the end of the list: rows marked "Location as published", each with its location line | Today these 13 cards fill 4,133 px, 47 % of the phone page, and contain no map (Penang: 6,262 px, 58 %) |
| 6 | Directions | Opens when a place is chosen or "Route here" is tapped |
| 7 | One line, "This plan is schematic, not to scale", + official map ↗ + Sources | Replaces 990 px of "About this map" and the legend |

Height ≈ 2,700 px on the phone with the footer (KLIA, against 8,791) and ≈ 3,000 px (Penang, against
10,831); about one screen plus the footer on desktop (against 13,964). First screen on the phone ≈ 20, mostly map controls.

**Facilities** (`/{a}/facilities`):

| # | Block | Change |
|---|---|---|
| 1 | h1 "Facilities" + search "Prayer room, ATM, baby care" | No eyebrow, no photo band |
| 2 | **One list of kinds**, as rows with counts. Tapping a row opens its places. The first rows are today's "Most looked for": Prayer rooms (5), Accessibility and assistance (5), Toilets ("ask at an information counter"), Baby care (4), Information counters. Then ATMs (10), Money changers (18), SIM cards (7), Baggage services (6), Showers (5), Rest areas (9), Clinic (3), Pharmacy, Lost and found, Smoking rooms (3), Charging, Porters, Fast Track (moved from the hub), "Lounges and hotel ›" (a link to Lounges) | Merges the 22 cards and the 16 accordions of 78 places into one list. The 3 "Not published" rows per card become one line per kind, only where it says who to ask |
| 3 | Sources and dates | One per page |
| 4 | Something missing? › | One line |

Height ≈ 3,200 px with the footer, against 12,712. First screen on the phone ≈ 17 (shell, search, the first 5 rows).

**Transport** (`/{a}/transport`):

```
Phone (390)
+--------------------------------------+
| [KUL] KLIA                Sections v |
| Transport to and from KLIA           |
| +----------------------------------+ |
| | To KL Sentral                    | |
| | KLIA Ekspres, non-stop train     | |
| | from RM 55 . 28 min              | |
| | Until 31 Dec 2026; RM 65 from    | |
| | 1 Jan 2027          [Official]   | |
| +----------------------------------+ |
| (!) Book taxis only at the coupon    |
|     counters. Scam alerts >          |
| Going to  [ KL Sentral          v ]  |
| Sort      [ Lowest price        v ]  |
| KLIA Ekspres   RM 55   28 min     >  |
| Bus            RM ...  ...        >  |
| Taxi           RM ...  ...        >  |
| E-hailing      RM ...  ...        >  |
| Driving? Parking at KLIA >           |
| Between the terminals              > |
| Inside the terminal: Aerotrain     > |
| Sources and dates (12)             + |
+--------------------------------------+
```

| # | Block | Change |
|---|---|---|
| 1 | h1 | The lead line goes |
| 2 | Answer card | Keep; the last line ("Trains and coaches, cheapest first…") goes |
| 3 | Scam rule, one line + "Scam alerts ›" | Was 432 px plus a copy in the taxi card and another in the e-hailing card. Now said once |
| 4 | Destination select + sort menu | "What matters most?" becomes a sort menu; the sort explanation and the "Estimated unless marked otherwise" line go |
| 5 | Options as rows (mode, fare, time). Each opens to hours, boarding points, payment, accessibility, operator link and its tag | Replaces 4 cards of 315 to 683 px; the photo in card 1 goes |
| 6 | "Driving? Parking at KLIA ›" | Replaces "Not covered here yet" (426 px); car rental moves to the gaps page |
| 7 | **Between the terminals**: one-line warning, "Changing terminals means leaving the secure area", + 2 rows (train, shuttle) | This page is its only home; Transit links here |
| 8 | Inside the terminal: Aerotrain, one row | Was 813 px |
| 9 | Sources and dates · Something missing? | |

Height ≈ 3,700 px with the footer, against 9,616. First screen on the phone ≈ 14.

**Parking** (`/{a}/parking`):

| # | Block | Change |
|---|---|---|
| 1 | h1 "Parking at KLIA" + 2 tool chips: "Estimate your stay", "Where I parked" | Each opens a sheet (they were 1,742 px and 884 px inline) |
| 2 | **The answer: one table.** 4 car parks; columns: up to 1 / 3 / 7 days (Estimated), walk to terminal, space now (Demo label on the column) | Merges "Prices at a glance" and the 4 car-park cards; each rate is printed once, not 3 times |
| 3 | One line under the table, "Rates not verified: check the official page before you park. Official parking information ↗" | Replaces a note on every row, a note in the estimate result and a note on every card |
| 4 | "Staying more than a day? Long Term Car Park ›" | Keep |
| 5 | Sources and dates · Something missing? | |

Height ≈ 3,200 px with the footer, against 9,732. First screen on the phone ≈ 15.

**Shops and food** (`/kul/shop-dine`; the round-14 logo wall stays):

```
Phone (390)
+--------------------------------------+
| [KUL] KLIA                Sections v |
| Shops and food                       |
| [Q Coffee, Bacha, duty free        ] |
| ( All 214 | Shops 120 | Dining 94 )  |
| Filters (terminal, category, open)   |
| A B C D E F G H I J K L M N ... #  > |  sticky A-Z bar
| +-----------+ +-----------+          |
| |   logo    | |   logo    |          |
| | Cafe . T1 | | Fashion.T1|          |
| | Open now  | | Open now  |          |
| +-----------+ +-----------+          |
| ... 24 tiles ...                     |
| ( Show all 214, A to Z )             |
| Sources and dates                  + |
+--------------------------------------+
```

| # | Block | Change |
|---|---|---|
| 1 | h1 | The eyebrow and the "Lounges and rest" chip go (Lounges is in Sections) |
| 2 | Search, Kind (All / Shops / Dining with counts), Filters (terminal and sort move inside) | "At a glance" (94 / 120 / 208) goes; it repeated the Kind counts and used a second total |
| 3 | A–Z bar, sticky | Keep (round 14) |
| 4 | **The logo wall** (round-14 tiles and groups). The first view shows the first 24 tiles in A–Z order and "Show all 214, A to Z". Any letter, filter or search shows every match | Owner decision D-A2: this reverses round 14's D-14 (all 214 at once, 32,109 px on the phone) |
| 5 | Sources and dates | "What the sources tell us" (1,123 px of coverage counts) moves to About this prototype |

Height ≈ 5,700 px with the footer on first view, against 32,109; the full list on demand.

**Outlet** (`/kul/shop-dine/{outlet}`):

- "‹ Shops and food" and the local nav.
- h1 with "Fashion · KLIA Terminal 1 · After security · Open until 00:00".
- Logo plate at about 120 px (was 239).
- Description in 2 lines.
- Actions: Show on floor plan, Save.
- Details: Where and Hours only. The "Halal: Not published", "Price: Not published" and repeated
  side-of-security rows go.
- "Sources · Official", closed (it is open by default today).
- "More in Fashion": one row.
- Height ≈ 1,600 px of body against 2,747.

**Lounges** (`/{a}/lounges`):

| # | Block | Change |
|---|---|---|
| 1 | h1 + one sentence: "Access and prices are set by each lounge; check with your airline or the lounge." | Replaces the 29 "Access rules not published" and "Price: Not published" lines |
| 2 | KLIA Terminal 1 · After security: lounge tiles (plate, name, location, hours, Show on map, operator ↗) | Gains the 2 lounges that today appear only in the duplicate list (KLIA Global Lounge, Malaysia Healthcare Concierge) |
| 3 | Terminal 1 · Location not confirmed: 2 rows (Kepler, DaySleeper) | Were 1,161 px of cards |
| 4 | KLIA Terminal 2 · After security | Keep |
| 5 | "Between flights? Rest airside or landside ›" (to Transit) | The 861 px explainer moves to Transit |
| 6 | Sources and dates · Something missing? | |

The second list ("Lounges and rest Malaysia Airports lists", which says "Also described above") is
removed. Height ≈ 4,200 px with the footer, against 11,645.

**Transit** (`/{a}/transit`):

| # | Block | Change |
|---|---|---|
| 1 | h1 "Transit and connections at KLIA" | No lead, no photo |
| 2 | **Planner** (arrive T1/T2, international/domestic, next flight, tickets, time between flights) | Keep; the verdict summary above the form goes, because the result follows it |
| 3 | Your plan: verdict, 3 steps, "Confirm the minimum connection time with your airline", "How we estimate it" (closed) | The "status not available" box goes |
| 4 | When the plan involves changing terminals: one line, "You change terminals: how to change terminals ›" (to Transport) | The identical 2,037 px block goes |
| 5 | Long layover: "Lounges and rest at KLIA ›" + 2 facts (valid travel documents, Malaysia Digital Arrival Card) | The 3 lounge cards go (they live on Lounges) |
| 6 | Rest airside or landside? (moved here from Lounges) | |
| 7 | If your first flight is late: one card + "Your rights during delays ›" | Was 1,430 px |
| 8 | Sources and dates | The legend goes |

Height ≈ 4,500 px with the footer, against 11,921. For Penang transit, the page becomes the one honest
line, "Connecting at KLIA ›" and "If your flight is late ›" (≈ 1,700 px against 5,492).

### 3.7 National pages and utility pages

**National section pages** (`/flights`, `/map`, `/facilities`, `/transport`, `/parking`, `/shop-dine`,
`/lounges`). They share one short template:

```
Phone (390)
+--------------------------------------+
| shell                                |
| Terminal maps                        |  h1
| Floor plans with every gate, shop    |
| and service.                         |
| +----------------+ +---------------+ |
| | KLIA Terminal 1| | Penang        | |  ready airports: equal tiles
| | KUL . 7 levels | | PEN . 3 levels| |
| +----------------+ +---------------+ |
| Coming soon at 37 other airports   + |
+--------------------------------------+
```

- **Gone:** the video and photo heroes (and so 7 Pause buttons), the helper sentence, the visible
  video descriptions, the `/flights` demo note (no flights are shown there), the 1,412 to 1,968 px
  coming-soon map panel, and "Why some airports are coming soon".
- The Malaysia map stays only on `/airports`.
- `/flights` adds the flight search field. Its 21 airports appear as 5 tiles plus 16 rows, and "No
  board yet at 18 airports" is closed.
- **Height:** ≈ 900 to 1,400 px plus the footer, against 5,439 to 6,390. **First screen on the
  phone:** ≈ 12.
- These pages are what the menu items link to without JavaScript and what search engines index.
  With JavaScript, a menu item opens the filtered chooser instead.

**`/airports`** ("All airports"):

1. h1 "All airports".
2. Search field and one **Filter** button (state, type). They are moved up from 1,734 px down.
3. International 5: photo tiles; the KLIA tile carries T1 and T2.
4. Domestic 17: rows with a badge each (Flights only, Directory only).
5. STOLports 17: closed.
6. "Show on a map": closed on the phone; on desktop, the map figure next to the lists.

"Start with" (a duplicate of the KLIA tile) and the eyebrow go; the legend shortens to the badges
themselves. Height ≈ 3,000 px against 8,105.

**`/search`.** With nothing typed, the page shows the palette's 8 quick links as its empty state.

**`/concierge`.**

- h1, the question field, 4 suggested questions + "More questions".
- "How answers are put together", closed. The privacy box and the legend go inside it.
- One contact row.
- The second privacy section and the sources disclosure under the contacts go.
- Height ≈ 1,400 px against 2,163 of body.

**`/journey`.**

1. h1 "My journey" and one sentence.
2. Find a flight, the search field.
3. Where I parked.
4. My needs (moved here from `/accessibility`; it feeds the timeline).
5. Saved places, one line while empty.
6. "Saved on this device only."

**`/offline`.**

- h1 + one line, then status.
- One merged list of what works and what needs a connection.
- 4 rows ("Before you lose signal").
- It now has a footer link.

### 3.8 Help

**Help centre** (`/help`). The Apple Support pattern: search first, then the topics at a glance.

```
Phone (390)                                  Desktop (1440)
+--------------------------------------+     +------------------------------------------------------+
| shell                                |     | shell                                                |
| Help                                 |     |              How can we help?                         |
| [Q Delay, lost item, wheelchair    ] |     |   [Q Delay, lost item, wheelchair, arrival card    ] |
| +----------+----------+----------+   |     |  +--------+--------+--------+                         |
| | Flights  | Baggage  | Lost     |   |     |  |Flights | Baggage| Lost   |  3 x 3 equal tiles      |
| | and      |          | property |   |     |  |and dis.|        |property|                         |
| | disrupt. |          |          |   |     |  +--------+--------+--------+                         |
| +----------+----------+----------+   |     |  |Termin. |Parking | Assist.|                         |
| | Terminals| Parking  | Assist-  |   |     |  +--------+--------+--------+                         |
| |          | and trans| ance     |   |     |  |Feedback| Scams  |Contact |                         |
| +----------+----------+----------+   |     |  +--------+--------+--------+                         |
| | Feedback | Scam     | Contact  |   |     |  Common questions (6)                                 |
| |          | alerts   |          |   |     |  Call Malaysia Airports +60 3 8777 0000 . All contacts>|
| +----------+----------+----------+   |     +------------------------------------------------------+
| [bottom bar]                         |
+--------------------------------------+
| Common questions                     |
|  Refund after a 5-hour delay?      > |
|  ... 6 rows                          |
| Call Malaysia Airports               |
|  +60 3 8777 0000 (group line)        |
|  All contacts >                      |
```

| # | Block | Change |
|---|---|---|
| 1 | h1 "Help" + search | The search was half hidden behind the bottom bar; now it is on the first screen |
| 2 | **9 topics**, equal tiles: Flights and disruption, Baggage, Lost property, Terminals and finding your way, Parking and transport, Assistance and accessibility, Feedback and complaints, Scam alerts, Contact | Moved up from y = 1,632. "About this prototype" and "Privacy and your data" leave the topics (their pages already exist; the URLs redirect) |
| 3 | Common questions (6 rows) | Keep |
| 4 | One contact row: group line + "All contacts ›" | Replaces the 250 px call card, the 1,345 px contact list and the official-pages block |

Who handles what, If it is not resolved, the scam card and the legend go (section 4).

**Height:** ≈ 2,700 px with the footer, against 11,081. **First screen on the phone:** ≈ 19 (shell 9, search 1,
9 topics). Every topic is on the first screen.

**Help topic** (`/help/{topic}`):

1. "‹ Help".
2. h1 and one line.
3. Questions and answers. Each answer names who to contact, so the separate "Who handles what" block
   goes.
4. Related: one line.
5. "All help topics ›".

The legend, "Still need help?" and the 10-link "Other help topics" grid go. Height ≈ 1,800 px against
4,438.

**Contact** (`/help/contact`): the site's one contact page.

- h1 "Contact Malaysia Airports".
- The 5 channels (group line, email, KLIA T1 and corporate office line, live chat, MYairports app),
  plus the feedback website and the corporate office address taken from `/corporate/contact`.
- Removed: the repeated h2, the 3 "Hours and scope not published" lines, the one question that
  repeats the channels, and the circular "Official contacts →" link.
- Sources sit in one disclosure.

### 3.9 Travel guides

**Travel guides** (`/guides`):

1. h1 "Travel guides" and one line.
2. Four groups of compact equal tiles (title, "N steps", one line; ≈ 110 px):
   - Before you fly (5);
   - Borders and arriving (2);
   - Extra needs (4);
   - Changing planes at KLIA (1, linking to Transit).

The moving photograph and its Pause, the CC0 credit (which needs no attribution), the scope chips,
the "Your own timeline" and "Something gone wrong?" promo cards and the legend all go. Height
≈ 2,600 px with the footer, against 9,867. All 12 tiles fit within about 2 phone screens; on desktop all are on the
first screen.

**Guide** (`/guides/{topic}`, here Departing):

| # | Block | Change |
|---|---|---|
| 1 | "‹ Travel guides", h1, one line | No photograph on the phone; no "6 steps", no eyebrow, no credit on the photograph |
| 2 | Before you leave home: 3 steps, each with its provenance tag | Keep |
| 3 | At the airport: 3 steps. The KLIA notes that repeated these steps are merged into them, keeping their extra detail (for example, the bus when the Aerotrain is closed) | Keep, merged |
| 4 | At specific airports: closed by airport ("At KLIA", "At Penang", "At Kota Kinabalu", "At Kuching"), 5 notes in all, as rows of natural height | Was 11 notes of 394 px each (4,530 px). The 2 parking notes move to the parking pages |
| 5 | Where this guide comes from: one sources list, each source tagged with its step number, and "Checked 16 November 2026" | Replaces the 18 per-step source toggles |
| 6 | Related guides: 3 text links | Was 1,788 px of cards and a help card |

"On this page" and the legend go. Height ≈ 3,700 px with the footer, against 11,363. The security guide follows the
same template, and "Applies to: International flights" is said once, under its section heading.

### 3.10 Travel notices (`/notices`)

```
Phone (390)
+--------------------------------------+
| shell                                |
| Travel notices                       |
| In effect                            |
|  Sabah: own immigration check      > |
|  Sarawak: carry your ID            > |
|  Penang: terminal expansion works  > |
|  KLIA Ekspres fare from 1 Jan 2027 > |  (coming up, dated)
| Past notices (1)                   + |
| Example of a critical alert  [Demo]  |
|  This concept shows how Malaysia     |
|  Airports could announce a critical  |
|  disruption on every page. Nothing   |
|  is disrupted.                       |
+--------------------------------------+
```

1. h1 and the notices list. The list moves up; today no real notice is on the phone's first screen.
2. Past notices, closed.
3. The demonstration panel, kept with its Demo label and `id="demo-critical-alert"` (round 14), now
   after the list and shortened to two lines.

The counts card and the filters go; filters return automatically above 10 notices. The "Flight
information on this site is simulated" notice goes; it is a site disclaimer, not a travel notice,
and the board keeps its own label. When the alert strip's Details points at the demonstration, the
`:target` ring still marks it.

### 3.11 Corporate

The corporate area becomes its own "product" with a sticky local nav, which today scrolls away:

```
Desktop: | Malaysia Airports corporate                                        Sections v   |  52
Phone:   | Corporate                                    Sections v |  48
```

Sections opens all ten as a grid: Overview, About, Leadership, Our airports, Business with us,
Sustainability, Careers, Media centre, Governance, Contact. "‹ Passenger site" goes; the global
header's logo already leads to the passenger site.

**Corporate overview** (`/corporate`):

```
Phone (390)
+--------------------------------------+
| shell                                |
| Corporate                 Sections v |
| ####### still photograph (220) ######|
| The company that runs                |
| Malaysia's airports                  |
| +----------+----------+----------+   |
| | About    |Leadership| Our      |   |
| |          |          | airports |   |
| | Business | Sustain- | Careers  |   |
| |  with us | ability  |          |   |
| | Media    | Govern-  | Contact  |   |
| |  centre  | ance     |          |   |
| +----------+----------+----------+   |
| [bottom bar]                         |
+--------------------------------------+
| 104.4 million passengers in 2025.    |
| 39 airports . 63.3 million at KLIA   |
| [Official] As of 20 January 2026     |
| Our airports >                       |
+--------------------------------------+
| Latest news                          |
|  26 Oct 2026  September traffic    > |
|  ... 3 rows   Media centre >         |
+--------------------------------------+
```

1. Hero: a still photograph (no Pause), the h1, no lead.
2. **The 9 sections as equal tiles.** They are moved up from y = 3,422, four screens down.
3. "In numbers": one row of figures, one tag, one date, "Our airports ›".
4. Latest news: 3 headline rows.

Slogans, leaders, the "Travelling?" card and the disclaimer card go. Height ≈ 2,500 px with the
footer, against 9,197. First screen on the phone ≈ 20 (shell 9, local nav 2, the 9 tiles).

**Corporate section template:**

- local nav, h1, one line, the content;
- one "Sources and dates" per section, one "Figures as of …" line where the dates match;
- no disclaimer card, no eyebrow.

| Page | Blocks after the change |
|---|---|
| About | Sticky chips for 5 sections. History: the latest 4 milestones, the rest closed, on both sizes; desktop no longer opens everything. What the company does. Ownership: 3 rows + "Privatisation details", closed. Vision and brand promise (its only home). Group companies, Operating Agreements and Recognition closed on both sizes. Leadership becomes one link. ≈ 4,500 px against 10,349 (phone) and 10,945 (desktop) |
| Leadership | Tabs: Board / Management. Portraits (round-14 4:5 grid). Board committees closed. One source line at the end. Opens at ≈ 3,000 px instead of 12,428 |
| Our airports | How the network is organised: the 3 stat cards become one sentence. How busy: one row of figures (its only home). Building the network: flattened fact cards |
| Business with us | 2-line supplier scam warning, then the 7 business areas as equal tiles (title, one line). The 7 "Dedicated channel: Not published" rows and the 2 "Nothing further" entries go. "Start a conversation" becomes one line + "Contact ›" |
| Careers | The portal card with "Apply only on the official portal; never pay a fee" as one line. The leadership and graduate boxes go |
| Contact | Corporate-only items: office address (Estimated), investors line, "For passenger enquiries: Contact Malaysia Airports ›". The passenger channels live only on `/help/contact`. The media box and the help card go |
| Governance | Whistleblowing and Anti-bribery cards. Ownership and Agreements as one-line links. Annual reports: 2023 open, 2014 to 2022 under "Earlier years". The privacy card, scam card and company number go |
| Media centre | News first, as compact rows (date, tag, title; ≈ 110 px each, not 474). Traffic statistics after it: the latest 3 rows + "All statistics". ≈ 3,000 px against 12,083 |
| News article | Header and body; airport chips; sources closed; 3 "More news" links. The second back link and the disclaimer card go |
| Sustainability | Targets; the accreditation table. The "not published" box goes. News becomes one link, "Sustainability news (3)" |

### 3.12 About, legal and accessibility

All of these are plain documents: h1, one line, sticky "On this page" chips where a page has more
than 3 sections, and content.

| Page | After the change |
|---|---|
| **About this prototype** (concept banner and footer) | What this is and what it is not · Real and demonstration data (table) · How facts were sourced, which is now the **one** home of the label definitions (Official, Estimated, Suggestion, Demonstration data) · What we have not verified: 6 airports, each closed (was 4,913 px) · What production would need (closed), which also holds the coming-soon roadmap · Known limitations as a bullet list · Source coverage (moved from the shops page) · "How this prototype was built: design system ›". ≈ 6,700 px with the footer, against 15,041 |
| **Assistance and accessibility** (`/accessibility`) | 4 chips · Ask for assistance (airline steps, airport steps, one "Contact Malaysia Airports ›") · Hidden disabilities: 2 lines + guide link · Accessible facilities · Settings for this site · "Accessibility statement ›". The 4 contact cards, the paragraph copied from About this prototype and the legend go; My needs moves to My journey. ≈ 4,700 px with the footer, against 13,002 |
| **Accessibility statement** (`/accessibility/statement`, **new route**) | The full statement (last reviewed, WCAG 2.2 AA aim, keyboard focus, moving headings, terminal plans, testing and known limitations, report a problem), plus the accessibility and performance targets moved from About this prototype. The footer's "Accessibility statement" link points here |
| **Privacy** | In short (4 bullets) · Storage keys (closed) · What the concierge sends (3 lines) · Measuring, with its toggle · Clear your data · Production intentions (closed), plus the link to Malaysia Airports' own notice. ≈ 3,500 px against 9,272 |
| **Terms** | Unchanged text; the card frame goes, so it reads as a document |
| **Photo and video credits** | Every group closed behind its heading and count ("Penang · 8 photographs", "Airline and shop logos · 51"). Opens at ≈ 1,500 px against 34,573. Every page's credit line links to its anchor |
| **Design system** | Unchanged and still `noindex`. Removed from the footer of all 153 pages; one link from About this prototype |

### 3.13 Summary: first screens and heights

| Page | Height 390, today | Height 390, proposed ≈ | 1st-screen choices 390, today → ≈ | 1st-screen choices 1440, today → ≈ |
|---|---:|---:|---|---|
| Home | 10,422 | 3,700 | 21 → 20 (9 = section grid) | 28 → 23 |
| KLIA hub | 9,591 | 3,900 | 13 → 20 (9 = section grid) | 34 → 26 |
| Penang hub | 8,159 | 3,100 | 11 → 19 | 32 → 25 |
| Pangkor hub | 5,698 | 2,000 incl. footer | 11 → 12 | 24 → 16 |
| National section page | 5,439 to 6,390 | 1,600 to 2,100 incl. footer | 10 → 12 | 19 to 20 → 16 |
| `/airports` | 8,105 | 3,000 | 12 → 14 | 25 → 18 |
| Flights board | 5,602 on load | ≈ 4,500 on load | 24 → 22 | 41 → 33 |
| Flight detail | 6,856 | 3,300 | 10 → 14 | 27 → 20 |
| Terminal map | 8,791 | 2,700 | 14 → 20 | 29 → 28 |
| Facilities | 12,712 | 3,200 | 16 → 17 | 29 → 22 |
| Transport | 9,616 | 3,700 | 12 → 14 | 27 → 20 |
| Parking | 9,732 | 3,200 | 13 → 15 | 28 → 22 |
| Shops and food | 32,109 | 5,700 (first view) | 14 → 20 | 28 → 30 |
| Lounges | 11,645 | 4,200 | 11 → 13 | 24 → 18 |
| Transit | 11,921 | 4,500 | 11 → 16 | 24 → 22 |
| Help centre | 11,081 | 2,700 | 12 → 19 (9 = topics) | 23 → 23 |
| Guides hub | 9,867 | 2,600 | 12 → 14 | 22 → 24 (all guides) |
| Departing guide | 11,363 | 3,700 | 12 → 13 | 22 → 16 |
| Notices | 4,538 | 2,000 | 8 → 13 | 21 → 17 |
| Corporate overview | 9,197 | 2,500 | 11 → 20 (9 = sections) | 27 → 24 |
| About this prototype | 15,041 | 6,700 | 15 → 15 | 24 → 18 |
| Phone footer (every page) | 1,818 | ≈ 650 | | |

All proposed heights include the ≈ 650 px phone footer (as the "today" heights include the 1,818 px
one). All "proposed" values are estimates. Where the
first-screen count rises, it rises because the page's full set of sections or topics is now visible
before the first choice, which is the owner's point 2. The groups on the first screen fall to 3 or 4
everywhere.

---

## 4. Cut list: every audited block, and where it lives now

### 4.0 How to read it

- Block IDs are those of the audit files.
  - **SH** = `audit-shell-home.md`: S shell, F footer, H home, N national pages, A `/airports`;
    SR, CN, JO and OF for search, concierge, journey and offline.
  - **AP** = `audit-airport.md`: C chrome, KH KLIA hub, FB board, FD flight detail, MP map,
    FA facilities, TR transport, PK parking, SD shops, OU outlet, LO lounges, TS transit,
    PG Pangkor hub, CS coming-soon page. The numbers follow that file's tables.
  - **HC** = `audit-help-corp.md`, with that file's own IDs: HC help hub, T topic, C help contact →
    here HK, G guides, D departing, S security guide → here SG, NO notices, CO, AB, BU, CA, CC, GO,
    LE, NW, ME, AR, SU corporate, AP about-this-prototype → here ABP, AC accessibility → here ACC,
    PR privacy.
- Verdicts:
  - **Keep**: as is.
  - **Shorten**: same content, less of it.
  - **Collapse**: behind one tap on the same page.
  - **Merge**: folded into another block on the same page.
  - **Move**: to another page or menu.
  - **Remove**: with the reason nothing is lost.

### 4.1 Shell and footer

| Block | Verdict | Now lives at / why nothing is lost |
|---|---|---|
| SH-S1 Alert strip | Keep, shorten | First element on every page; the demonstration text becomes "Example only." (one line at 390); real alerts never clamped. Option D-A1 |
| SH-S2 Concept banner | Keep | Unchanged text; the only honesty line at the top; BM / EN at its right |
| SH-S3 Utility links | Move | Assistance → Help menu, footer, phone Menu (via Help). Corporate site → Help menu "More from Malaysia Airports", footer column, phone Menu row. Display settings → Help menu, footer, phone Menu "Display and accessibility ›", `/accessibility`. EN / BM stays in the banner row |
| SH-S4 Logo | Keep | |
| SH-S5 Main navigation (6 plain links) | Replace | 4 global menus (2.2) that name every destination, including the previously hidden Terminal maps, Lounges, Parking, Transit and Facilities |
| SH-S6 Airport chooser | Keep, change | Choosing navigates (one behaviour); "Your airport" grid; filtered mode; STOLports closed |
| SH-S7 Search | Keep | Label "Search flights, places and help"; 8 quick links; questions route to the concierge |
| SH-S8 My journey | Keep | Header icon, bottom bar, Flights menu, footer |
| SH-S9 Concierge button | Remove | Search palette, Help menu, home 2-up tile, footer, `/concierge`. Panel trimmed to 4 questions |
| SH-S10 Phone Menu sheet | Restructure | Two levels (2.5), one screen each; display settings behind one row |
| SH-S11 Bottom bar | Keep | Unchanged |
| SH-S12 Breadcrumbs, back links | Move, shorten | Desktop breadcrumb moves to the top of the footer (Apple). The phone back link stays only on third-level pages (topic, guide, outlet, flight detail, article) |
| SH-S13 Pause on video | Keep where video stays | Video stays on the desktop home and hub heroes, so their Pause stays. Phones and national pages use still images: 7 Pause controls go with the videos they paused |
| SH-F1 Logo and tagline | Shorten | Logo kept; tagline removed (nothing to act on) |
| SH-F2 "What this prototype is" card | Remove | Concept banner, footer legal line, "About this prototype" in the About this site column; "Malaysia Airports website ↗" moves into that column |
| SH-F3 Passengers (6) | Expand | Flights, At the airport, Travel guides and Help columns (2.6), every passenger page |
| SH-F4 Company (3) | Expand | "Malaysia Airports" column with all 10 corporate pages |
| SH-F5 Transparency and legal | Shorten | "About this site": one About link, one accessibility statement link, no Design system |
| SH-F6 Official contacts | Shorten | Two contacts kept, the explanatory note removed ("group line" says it) |
| SH-F7 Legal line | Keep | Trademark credit (rule) |
| SH-F phone layout | Collapse | Tap-to-open columns, ≈ 650 px |

### 4.2 Home

| Block | Verdict | Now lives at / why nothing is lost |
|---|---|---|
| SH-H1 Hero | Shorten | h1, one line (desktop), one search field. The eyebrow goes. "Search arrivals instead" merges into the one field. The 6 tiles become the Explore grid (all 9 sections). The credit moves to the end-of-page credit line |
| SH-H1 "Departing now" card (desktop) | Remove | Repeated the board below. Home screen 3, `/flights`, every airport board |
| SH-H2a Mode tabs | Remove | Reordered the same tiles. The journeys they stood for live in Travel guides (Departing, Arriving), Transit, and "Meeting someone" (the Arriving guide's "Being met?" step) |
| SH-H2b Operational notice card | Remove | Alert strip (critical), Travel notices (Help menu, alert Details, footer), hub status line when in effect |
| SH-H2c "Getting to the airport" / "Terminal guidance" cards | Remove | Transport and Parking tiles, At the airport menu; terminal guidance is on the help topic "Terminals and finding your way" and in KLIA Transport's "Between the terminals" |
| SH-H2d "Services at KLIA now: status not available" | Remove | Says nothing. A notice in effect appears on the hub's status line |
| SH-H3 Flight board preview | Shorten | Screen 3: 5 rows, one Demo label, "All flights ›" |
| SH-H4 Discover Malaysia | Shorten | Screen 4: 6 airport tiles + "All 39 airports". Gateways (KLIA T1, T2, Subang) → tiles and the chooser's main list. Stats panel → `/corporate/network`, `/airports`. Maps and coastline note → `/airports` only |
| SH-H5 Journey section | Shorten | 2-up tile "My journey". The legend → About this prototype (and the label link on each page's sources). The sample timeline is removed; the real one is on every flight detail and `/journey` |
| SH-H6 Concierge section | Shorten | 2-up tile "Help, any time". The sample answer, its sources and the disclaimer are removed; the panel carries its own |
| SH-H7 Shop and dine | Move | Shops and food tile; KLIA hub screen 6 (logo plates); the filter chips belong to the directory, where they already are |

### 4.3 National section pages and utility pages

| Block | Verdict | Now lives at / why nothing is lost |
|---|---|---|
| SH-N1 Hero (video, eyebrow, picker, helper sentence, media description, credit) | Shorten | h1, one line, ready airports. The picker is the header button and the filtered chooser. The helper sentence is removed (choosing navigates). The media description goes with the video. Credits → credits page |
| SH-N1b `/flights` demo note | Remove | No flights on that page; every board labels itself |
| SH-N2 Ready now | Keep, move up | First block under the h1, on the phone's first screen |
| SH-N3 Coming-soon map panel | Collapse | One row, "Coming soon at N other airports", that opens the names; every coming-soon page stays reachable by the chooser and `/airports`. The map stays on `/airports` only |
| SH-N4 "Why some airports are coming soon" | Remove | About this prototype; the coming-soon row says "not in this prototype yet" |
| SH-N group: 7 pages | Keep URLs, shorten | One short template; the no-JS target of menu items |
| SH-A1 `/airports` header | Keep | Eyebrow removed |
| SH-A2 International airports | Keep | |
| SH-A3 Map figure | Keep here only | Phone: "Show on a map" (closed); desktop: beside the lists |
| SH-A4 "Start with" | Remove | Duplicated the KLIA tile's buttons and the chooser |
| SH-A5 Filters and legend | Move up, shorten | Search at the top; state and type in one Filter; legend reduced to the badges |
| SH-A6 Domestic airports | Keep | |
| SH-A7 STOLports | Collapse | On both sizes |
| SH `/airports/not-published` | Keep | Redirect only, as today |
| SH-SR `/search` header, empty state | Keep, add | Quick links as the empty state |
| SH-CN header, assurance, ask, Try asking, legend, contacts, "Your privacy" | Keep / shorten / collapse / remove | Header and field kept. The assurance box → one line + "How answers are put together" (closed). 11 questions → 4 + More. Legend → inside the closed disclosure. Contacts: the 2 contacts kept, their sources and note removed. "Your privacy" removed (said twice) |
| SH-JO header, explainer, search, where I parked, saved places, note | Keep / shorten / collapse | Explainer → one sentence; empty saved places → one line; gains My needs |
| SH-OF header, connection, before you lose signal | Shorten | One merged list; 4 rows; a footer link at last |

### 4.4 Airport chrome and KLIA hub

| Block | Verdict | Now lives at / why nothing is lost |
|---|---|---|
| AP-C1 Alert strip | Keep, shorten | As SH-S1 |
| AP-C2 Prototype bar | Keep | As SH-S2 / S3 |
| AP-C3 Site header | Restructure | 4 menus; no section is repeated between header and local nav |
| AP-C4 Airport band | Merge | Local nav (name, terminal shown after the name). The clock moves to the hub's title line; the terminal switch moves to the Sections panel and to the pages where terminal matters (map, shops, board) |
| AP-C5 Section tabs (9 pills; coming soon dashed) | Replace | Sections panel on every airport page; coming-soon sections hidden and named once |
| AP-C6 Phone Sections panel | Keep, extend | Every airport page incl. hub and flight detail; desktop flyout version |
| AP-C7 Photo band | Remove | Six section pages lose 140 to 220 px and a credit; the hub keeps a hero |
| AP-C8 Eyebrows ("Getting here", "In the terminal", "Shops and lounges") | Remove | One naming scheme: section names everywhere; group names only in menus |
| AP-C9 "What we have not verified" / "Not in this directory" / "Not listed here" | Shorten | One line at the end of each page, "Something missing? What we have not checked ›" (About this prototype, per airport) |
| AP-C10 Footer | Restructure | Directory with the airport sections (2.6) |
| AP-C11 Bottom bar | Keep | |
| AP-KH1 Hero (eyebrow, h1, clock, terminal switch, status line) | Shorten | Name, place, clock. The status line appears only when a notice is in effect, without the provenance clause; the "Coming up" fare → Travel notices and Transport's answer card. Terminal switch → Sections panel |
| AP-KH2 Find a flight (toggle, 4 Try chips) | Shorten | One field on desktop; on the phone, the bottom bar and the board's search |
| AP-KH3 Section tabs | Replace | Hub grid (screen 3) and Sections panel |
| AP-KH4 At a glance (4 tiles) | Merge | Hub grid; its numbers appear in screens 5 and 6 |
| AP-KH5 Services now (status not available, demo queues) | Remove | Queue estimates stay on the flight detail (Demo); "status not available" said nothing; notices in effect go to the status line |
| AP-KH6 Notices for KLIA | Collapse | Travel notices tile in the hub grid + the status line when a notice is in effect |
| AP-KH7 Explore KLIA (4 photo tiles) | Merge | Hub grid |
| AP-KH8 What do you need at KLIA? (4 tasks) | Remove | Reordered the same 6 places; a transit passenger taps Transit in the grid |
| AP-KH9 Departures preview | Shorten | Screen 4: 5 rows, one Demo label. Kept as the airport's live highlight; it is the only preview of this airport's own board |
| AP-KH10 Services you can book (Fast Track ×2) | Move | Facilities list "Fast Track" (one row, booking site ↗); flight detail step |
| AP-KH11 Key facts | Collapse | "About KLIA" at the end of the hub |
| AP-KH12 Official contacts (5 cards) | Move | "Help at KLIA" tile (Contact ›) → `/help/contact` (all 5); footer (group line) |

### 4.5 Airport sections

| Block | Verdict | Now lives at / why nothing is lost |
|---|---|---|
| AP-FB1 Band | Merge | Local nav |
| AP-FB2 Heading | Keep | Desktop: h1 only ("times are airport time" is in the board footer) |
| AP-FB3 Departures / Arrivals | Keep | |
| AP-FB4 Search and status chips | Shorten | Search + Filter (chips inside); Pause as an icon in the board header |
| AP-FB5 Demo strip | Keep | Round-14 labelling unchanged; second pill removed |
| AP-FB6 Board header, quiet-night note | Shorten | Date, Updated, Earlier |
| AP-FB7 Rows | Keep | Round 14 |
| AP-FB8 Board footer | Keep | |
| AP-FD1 Back link | Keep, add | + local nav with Sections |
| AP-FD2 Title | Keep | |
| AP-FD3 Your next step | Shorten | One sentence + "See this step"; Fast Track stays a step |
| AP-FD4 Status card | Keep | Aircraft → Check-in counters disclosure |
| AP-FD5 Actions | Shorten | Save, Follow, More; "My needs" button removed (it jumped to block 6) |
| AP-FD6 My needs | Collapse | "Personalise these steps" |
| AP-FD7 Steps | Collapse | Next 2 open, rest titles; boxes inside each step |
| AP-FD8 Delayed or cancelled | Shorten | One line + link |
| AP-FD9 AirAsia at KLIA | Remove | Step 1 says the same |
| AP-MP1 Band | Merge | Local nav |
| AP-MP2 Title, terminal | Keep | Band's terminal switch removed on this page |
| AP-MP3 Map viewer | Keep | |
| AP-MP4 Key | Collapse | "Key" button |
| AP-MP5 List of places | Keep (phone), collapse (desktop) | Desktop side panel with internal scroll |
| AP-MP6 Search this map | Move | Into the viewer bar |
| AP-MP7 Directions | Collapse | Opens on demand |
| AP-MP8 Published, without a position (13 cards, 4,133 px) | Merge | "Not on the plan (13)" rows in the list of places, with the published location; the same places are also in Facilities |
| AP-MP9 About this map + legend | Shorten | One sentence + official map ↗ + sources; legend → About this prototype |
| AP-FA1 Intro | Shorten | h1 + search |
| AP-FA2 Photo band | Remove | |
| AP-FA3 Most looked for | Merge | First 5 rows of the one list |
| AP-FA4 Filter | Replace | Search field |
| AP-FA5 Facility cards (22) | Merge | The one list of kinds; Lounge and Hotel → Lounges (one link row) |
| AP-FA6 Not published yet | Shorten | One row, "Toilets: ask at an information counter" |
| AP-FA7 Services Malaysia Airports lists (78) | Keep as the pattern | Intro and source line → Sources and dates |
| AP-FA8 Not in this directory | Shorten | One line |
| AP-TR1 Intro (+ desktop chips) | Shorten | h1. Chips → "Between the terminals" and "Driving? Parking" rows |
| AP-TR2 Photo band | Remove | |
| AP-TR3 Answer card | Keep | Last line removed |
| AP-TR4 Scam note (+ 2 copies in cards) | Shorten | One line + Scam alerts ›; the card copies removed |
| AP-TR5 Compare your options | Shorten | Destination select, sort menu, rows with details |
| AP-TR6 Not covered here yet | Shorten | "Driving? Parking at KLIA ›"; car rental → gaps page |
| AP-TR7 Between the terminals | Keep (canonical), shorten | One-line warning + 2 rows; Transit links here |
| AP-TR8 Inside the terminal | Shorten | One row |
| AP-TR9 What we have not verified | Shorten | One line |
| AP-PK1 Intro and chips | Keep | Eyebrow removed |
| AP-PK2 Photo band | Remove | |
| AP-PK3 Prices at a glance | Keep as the answer | One "Rates not verified" line; official link as a link |
| AP-PK4 Estimate your stay | Collapse | Sheet from the chip; result = figure + one line; "What our sources say" → sources |
| AP-PK5 Car parks (4 cards, demo space) | Merge | Columns of the table (space now, marked Demo; walk to terminal) |
| AP-PK6 Where I parked | Collapse | Sheet from the chip; also on `/journey` |
| AP-PK7 What we have not verified | Shorten | One line |
| AP-SD1 Intro | Shorten | h1 |
| AP-SD2 Photo band | Remove | |
| AP-SD3 At a glance (94 / 120 / 208) | Remove | Kind counts above the wall; one total, 214 |
| AP-SD4 Directory (214 tiles) | Keep, shorten first view | Logo wall, A–Z, filters (round 14); first 24 + "Show all 214" (D-A2) |
| AP-SD5 What the sources tell us | Move | About this prototype, "Source coverage" |
| AP-OU1 Back link | Keep | |
| AP-OU2 Title | Keep | |
| AP-OU3 Logo plate | Shorten | ≈ 120 px |
| AP-OU4 Description | Shorten | 2 lines; the tag sits on the sources line ("Sources · Official") |
| AP-OU5 Actions | Keep | Device note → My journey |
| AP-OU6 Details | Shorten | Where, Hours; "not published" rows removed |
| AP-OU7 Sources (open) | Collapse | Closed |
| AP-OU8 More in category | Keep | One row |
| AP-LO1 Intro | Shorten | h1 + the one access sentence |
| AP-LO2 Photo band | Remove | |
| AP-LO3 At a glance | Remove | Group headings carry the counts |
| AP-LO4 T1 after security (6) | Keep, shorten | Name, location, hours, links |
| AP-LO5 T1 location not confirmed (2) | Shorten | 2 rows |
| AP-LO6 T2 after security | Keep | |
| AP-LO7 Malaysia Airports' list (duplicate) | Merge, remove | Its 2 extra lounges join blocks 4 to 6 |
| AP-LO8 Rest airside or landside? | Move | Transit; one link here |
| AP-LO9 Not listed here | Shorten | One line |
| AP-TS1 Intro | Shorten | h1 |
| AP-TS2 Photo band | Remove | |
| AP-TS3 Planner | Keep | Top summary removed |
| AP-TS4 Your plan | Shorten | Verdict, 3 steps, one confirm line; status box removed; "How we estimate it" closed |
| AP-TS5 Changing terminals at KLIA | Remove | Transport › Between the terminals, linked from the plan when relevant |
| AP-TS6 With a long layover | Shorten | Link to Lounges + 2 facts |
| AP-TS7 If your first flight is late | Shorten | One card + links |
| AP-TS8 Legend | Remove | About this prototype; "What the labels mean" link in the sources |

### 4.6 Small and coming-soon airports

| Block | Verdict | Now lives at / why nothing is lost |
|---|---|---|
| AP Penang hub (KLIA template; coming-soon Explore tile; Services now; tasks; contacts "own number: Not published") | As KLIA | Coming-soon tile removed (named once in Sections and the menu); the rest as AP-KH |
| AP Penang map: unplaced list (6,262 px) | Merge | "Not on the plan" rows in the list |
| AP Penang facilities, transport, parking | As KLIA | |
| AP Penang lounges: explainer | Move | Transit |
| AP Penang transit: generic blocks (2,247 px) | Shorten | One honest line, "Connecting at KLIA ›", "If your flight is late ›" |
| AP Kota Kinabalu map: second empty state | Replace | One coming-soon template, modelled on it |
| AP-PG1 Pangkor hero | Keep | |
| AP-PG2 Tabs (8 coming-soon pills) | Remove | Nothing behind them; the local nav shows no Sections button when only the overview exists |
| AP-PG3 Notices for Pangkor (0) | Remove | Shown only when a notice exists; Travel notices in the Help menu and footer |
| AP-PG4 Limited information | Keep, shorten | The page's one honest sentence |
| AP-PG5 Explore Pangkor (4 coming-soon tiles) | Remove | Led only to placeholders |
| AP-PG6 Empty 112 px section | Remove (bug) | |
| AP-PG7 Key facts (unverified fields) | Shorten | "About Pangkor": code and location |
| AP-PG8 Official contacts | Shorten | "Where to check today": 2 rows |
| AP-CS1 Band | Merge | Local nav |
| AP-CS2 Coming-soon hero | Shorten | h1 + "Not in this prototype yet."; no photograph |
| AP-CS3 Not here yet | Remove | Repeated the hero |
| AP-CS4 What this page will show | Move | About this prototype, "What production would need" (the pitch roadmap) |
| AP-CS5 Ready now for this airport | Remove | The local nav and Sections list what is ready |
| AP-CS6 Where this page is ready (photo cards) | Shorten | One text line, "Ready at: …" |
| AP-CS7 Where to check today | Keep | |

### 4.7 Help, travel guides, notices

| Block | Verdict | Now lives at / why nothing is lost |
|---|---|---|
| HC-HC1 Help hero | Shorten | h1 "Help"; phone "‹ Home" removed (logo and bar go home) |
| HC-HC2 Call card (2 numbers) | Shorten, move | One contact row after the common questions; the second number → `/help/contact` |
| HC-HC3 Search help | Move | Directly under the h1, fully on the first screen |
| HC-HC4 Common questions | Keep | After the topics |
| HC-HC5 Scam alert card | Remove | The Scam alerts topic tile |
| HC-HC6 Browse by topic | Move, shorten | 9 equal tiles at the top; About-this-site and Privacy topics → their own pages (redirects); Contact is a tile |
| HC-HC7 Who handles what | Remove | Each topic page names who handles each question inside the answer |
| HC-HC8 If it is not resolved | Move | `/help/feedback` |
| HC-HC9 Contact list (identical to `/help/contact`) | Remove | `/help/contact` |
| HC-HC10 Official pages | Move | Each link into its topic |
| HC-HC11 Legend | Remove | About this prototype; "What the labels mean" link where labels appear |
| HC-T1 Topic hero | Keep | Eyebrow removed |
| HC-T2 Who handles what (topic) | Merge | Into each answer |
| HC-T3 Questions and answers | Keep | |
| HC-T4 Related pages | Shorten | One line |
| HC-T5 Legend | Remove | As HC-HC11 |
| HC-T6 Still need help? | Remove | Help menu, footer contacts, Contact tile |
| HC-T7 Other help topics (10) | Replace | "All help topics ›"; the Help menu names 7 topics and the footer names all 9 |
| HC-HK1 Contact hero | Keep | |
| HC-HK2 Channels | Keep (one contact page) | Repeated h2 and "not published" lines removed; corporate office and feedback site added |
| HC-HK3 One question | Remove | Repeated the channels |
| HC-HK4 Official pages | Merge | Into the channels |
| HC-HK5 Legend | Remove | |
| HC-HK6 Still need help? (circular) | Remove | |
| HC-HK7 Other help topics | Replace | "All help topics ›" |
| HC-G1 Guides hero | Shorten | h1, one line; no motion, no Pause; CC0 credit removed |
| HC-G2 Scope chips | Remove | 12 compact tiles are scannable |
| HC-G3 to G5 Guide groups | Shorten | Compact equal tiles, ≈ 110 px |
| HC-G6 Changing planes at KLIA | Keep | As the 12th tile |
| HC-G7 Your own timeline | Remove | My journey (bar, header, Flights menu, footer) |
| HC-G8 Something gone wrong? | Remove | Help menu |
| HC-G9 Legend | Remove | |
| HC-D1 Guide hero | Shorten | No photo on phones; "Checked" → sources; credit → credit line |
| HC-D2 On this page | Remove | 3 sections need no jump list |
| HC-D3 Before you leave home | Keep | |
| HC-D4 At the airport | Keep, merge | KLIA note detail merged into the steps |
| HC-D5 At specific airports (11 × 394 px) | Merge, move, collapse | 4 notes merged into D4; 2 parking notes → KLIA and Penang Parking; 5 left, closed by airport, natural height |
| HC-D6 Where this guide comes from | Keep | The single sources list, tagged by step |
| HC-D7 Related guides | Shorten | 3 links |
| HC-D8 Legend | Remove | |
| HC-SG1 Security hero | Shorten | As D1 |
| HC-SG2 On this page | Remove | |
| HC-SG3 Liquids | Keep, shorten | "Applies to: International flights" once |
| HC-SG4 Power banks | Keep | |
| HC-SG5 At the checkpoint | Keep | |
| HC-SG6 Sources | Keep | |
| HC-SG7 Related guides | Shorten | 3 links |
| HC-SG8 Legend | Remove | |
| HC-NO1 Notices hero | Keep, shorten | |
| HC-NO2 Notice status counts | Remove | The list itself |
| HC-NO3 Demo critical alert | Shorten, move | After the list, 2 lines, Demo label kept (round 14) |
| HC-NO4 Filters | Remove until > 10 notices | Shown automatically above 10 |
| HC-NO5 Notices list | Keep, move up | "Flight information is simulated" removed (board labels itself); Ended under "Past notices" |
| HC-NO6 Legend | Remove | |

### 4.8 Corporate

| Block | Verdict | Now lives at / why nothing is lost |
|---|---|---|
| HC corporate sub-navigation | Keep, sticky | Corporate local nav with Sections (all 10) |
| HC "An independent concept…" card (24 pages) | Remove | Concept banner and footer legal line; "Malaysia Airports corporate website ↗" in the corporate Sections panel |
| HC "Malaysia Airports corporate" eyebrow | Remove | The local nav says it |
| HC-CO1 Overview hero | Shorten | Still image, h1 |
| HC-CO2 In numbers (4 cards) | Shorten | One row of figures, one tag and date; full cards on Our airports |
| HC-CO3 Vision and Brand promise | Remove | About (its only home) |
| HC-CO4 Who leads | Remove | Leadership tile |
| HC-CO5 Explore the company | Move up, shorten | Second block, compact 3 × 3 |
| HC-CO6 Latest news | Shorten | 3 rows |
| HC-CO7 Travelling? | Remove | The logo and the global nav |
| HC-CO8 Disclaimer card | Remove | |
| HC-AB1 About hero | Shorten | |
| HC-AB2 Jump chips | Shorten | 5, sticky |
| HC-AB3 History | Collapse | Latest 4 on both sizes; "Before 1992" box removed (official site linked in sources) |
| HC-AB4 What the company does | Keep, shorten | |
| HC-AB5 Ownership | Shorten, collapse | 3 rows + "Privatisation details" |
| HC-AB6 Leadership | Remove | One link to Leadership |
| HC-AB7 Vision and brand | Keep | |
| HC-AB8 to AB10 Group companies, agreements, recognition | Collapse | On both sizes |
| HC-AB11 Disclaimer card | Remove | |
| HC-BU1 Business hero | Shorten | |
| HC-BU2 Fake vendor warning | Keep, shorten | 2 lines |
| HC-BU3 7 business areas | Shorten | Equal tiles; 7 "Not published" rows and 2 "Nothing further" removed |
| HC-BU4 Start a conversation | Shorten | One line + Contact |
| HC-BU5 Disclaimer card | Remove | |
| HC-CA1 Careers hero | Keep | |
| HC-CA2 Careers portal | Keep | |
| HC-CA3 Leadership | Remove | Leadership page |
| HC-CA4 Graduate programmes (not published) | Remove | One line in CA2: "Programmes are listed on the portal" |
| HC-CA5 Apply safely | Shorten | One line under CA2 |
| HC-CA6 Disclaimer card | Remove | |
| HC-CC1 Corporate contact hero | Keep | Corporate-only scope |
| HC-CC2 Channels (6) | Remove duplicates | `/help/contact` holds all passenger channels; this page links there |
| HC-CC3 Corporate office | Keep | Also on `/help/contact` |
| HC-CC4 Other enquiries | Shorten | Investors line kept; media "not published" box and help card removed |
| HC-CC5 Disclaimer card | Remove | |
| HC-GO1 Governance hero | Keep | |
| HC-GO2 6 cards | Shorten | Whistleblowing, Anti-bribery kept; Ownership, Agreements as links; Privacy → `/privacy` and footer; Scams → help topic |
| HC-GO3 Annual reports (38 links) | Collapse | 2023 open, earlier years closed |
| HC-GO4 Company registration number | Remove | Trivia; kept in About's sources |
| HC-GO5 Disclaimer card | Remove | |
| HC-LE1 Leadership hero and chips | Keep | Chips → tabs |
| HC-LE2 Board | Keep | Source note → one line at the end |
| HC-LE3 Committees | Collapse | |
| HC-LE4 Management | Keep | Tab |
| HC-LE5 Disclaimer card | Remove | |
| HC-NW1 Our airports hero | Shorten | |
| HC-NW2 How the network is organised | Shorten | Stat cards → one sentence; list and note kept |
| HC-NW3 How busy | Keep (only home) | One row |
| HC-NW4 Building the network | Keep, flatten | |
| HC-NW5 Disclaimer card | Remove | |
| HC-ME1 Media centre hero | Shorten | |
| HC-ME2 Traffic statistics | Move, collapse | After the news; latest 3 + "All statistics" |
| HC-ME3 News (14 × 474 px) | Shorten | Compact rows; summaries, labels, sources on the article |
| HC-ME4 Disclaimer card | Remove | |
| HC-AR1 Article header and body | Keep | |
| HC-AR2 Airports in this story | Keep | Second back link removed |
| HC-AR3 Sources (open) | Collapse | |
| HC-AR4 More news | Shorten | 3 links |
| HC-AR5 Disclaimer card | Remove | |
| HC-SU1 Sustainability hero | Keep | |
| HC-SU2 Targets | Keep, shorten | |
| HC-SU3 Accreditation | Keep | "Not published" box removed |
| HC-SU4 News (3 cards) | Replace | "Sustainability news (3)" link to the Media centre |
| HC-SU5 Disclaimer card | Remove | |

### 4.9 About, legal, accessibility, credits, design system

| Block | Verdict | Now lives at / why nothing is lost |
|---|---|---|
| HC-ABP1 Hero | Keep | |
| HC-ABP2 Jump chips | Shorten | 5, sticky |
| HC-ABP3 What this is | Keep | |
| HC-ABP4 Real and demonstration data | Keep | |
| HC-ABP5 How facts were sourced | Keep | The one home of the label legend |
| HC-ABP6 What we have not verified (4,913 px) | Collapse | 6 airport disclosures; the "Something missing?" line on every page links to the right one |
| HC-ABP7 What production would need | Keep, collapse | Gains the coming-soon roadmap (AP-CS4) and the privacy production intentions (HC-PR7) |
| HC-ABP8 Accessibility and performance targets | Move | Accessibility statement page |
| HC-ABP9 Known limitations | Shorten | Bullets |
| HC-ACC1 Hero and chips | Keep | 4 chips |
| HC-ACC2 Ask for assistance (with 4 contact cards and My needs) | Keep, shorten, move | Steps kept; one Contact link; My needs → `/journey` and flight detail |
| HC-ACC3 Hidden disabilities | Shorten | 2 lines + guide |
| HC-ACC4 Accessible facilities | Keep | |
| HC-ACC5 Not published yet (copied paragraph) | Remove | About this prototype, KLIA gaps |
| HC-ACC6 Settings for this site | Keep | Also in Help menu, footer, phone Menu row |
| HC-ACC7 Accessibility statement | Move | `/accessibility/statement` (new route) |
| HC-ACC8 Legend | Remove | |
| HC credits page | Keep, collapse | Groups closed; footer only + per-page credit links |
| HC-PR1 Privacy hero | Keep | |
| HC-PR2 In short | Shorten | 4 bullets |
| HC-PR3 Storage keys | Collapse | |
| HC-PR4 What the concierge sends | Shorten | 3 lines |
| HC-PR5 What we measure | Keep toggle, shorten | |
| HC-PR6 Clear your data | Keep | |
| HC-PR7 Production handling | Move, collapse | About this prototype; MAHB notice link stays |
| HC terms | Keep | Card frame removed |
| HC design system | Move | Out of the footer; one link from About this prototype; noindex kept |

### 4.10 Cross-cutting duplicates (from the audits' "same thing in many places" tables)

| Repeated thing | Its one home | Elsewhere |
|---|---|---|
| About this prototype (5 links on the home page, 82 content links) | `/about-this-prototype` | Concept banner + one footer link; per-page "Something missing?" deep links |
| Concept disclaimer (banner, footer card, footer line, corporate card on 24 pages) | Concept banner + footer legal line | Nothing else |
| Contact channels (6 pages, note in 45 pages' HTML) | `/help/contact` | One "Contact ›" link; footer's 2 contacts; Menu's Call row |
| Label legend (about 26 pages) | About this prototype | "What Official, Estimated and Suggestion mean ›" inside each Sources disclosure |
| `/transport` 3 times on the desktop home | Transport tile | |
| Two searches on one screen | One site search + one flight field per hero, labelled differently ("Search flights, places and help" against "Flight number, city or airline") | `/journey` keeps its flight search |
| Concierge in 4 forms | Panel (from Search, Help menu, home tile) + `/concierge` | |
| Airport choice in 7 places | Airport button / chooser | Home airports screen, `/airports`, filtered chooser |
| Malaysia map on 9 pages | `/airports` | |
| Terminal-change warning and cards (Transport, Transit) | Transport › Between the terminals | Transit links when the plan needs it |
| Lounge, hotel and rest cards (Lounges ×2, Facilities, Transit, Map) | Lounges | Facilities: one link row; Transit: one link; Map: list rows |
| Prayer rooms, ATMs, baby care, smoking (Facilities ×2, Map ×2) | Facilities list | Map list of places |
| Taxi scam warning (×3) | Transport, one line | Help topic Scam alerts |
| Car-park rates and "Rates not verified" (×3 per car park) | Parking table, once | |
| Queue estimates and "Status not available" (hub, flight detail, transit) | Flight detail (Demo) | |
| Fast Track (hub ×2, flight detail ×2) | Facilities row + flight detail step | |
| KLIA Ekspres RM 65 from 1 January 2027 (×4) | Transport answer card + Travel notices | Hub "Getting here" screen quotes it |
| Shop counts (214 and 208) | 214, the directory's count | |
| Scam warnings (5 places) | Help topic Scam alerts | Supplier warning on Business; one careers line |
| Privacy (4 places) | `/privacy` | Footer; governance link |
| Traffic figures (4 places) | Our airports | Overview one row; Media centre statistics |
| Vision and brand promise | Corporate About | |
| The two leaders (3 places) | Leadership | |
| News (6 places) | Media centre | 3 rows on the overview; one link on Sustainability |
| Display settings (4 places) | Display panel + `/accessibility` section | Help menu, footer, Menu row open the panel |

### 4.11 Route and URL changes

| Change | Detail |
|---|---|
| New route | `/[lang]/accessibility/statement` (49 route files instead of 48) |
| Redirects (308) | `/help/about-this-site` → `/about-this-prototype`; `/help/privacy` → `/privacy` (11 help topics become 9) |
| Renamed label, same URL | "Plan your journey" → "Travel guides" / "Panduan perjalanan" (`/guides`) |
| Unchanged | Every airport, section, coming-soon, outlet, flight, corporate, news and national URL; `/airports/not-published` redirect; `/design-system` (unlinked from the footer) |
| New links | `/offline` (footer); departing guide (home screen 5, Travel guides menu); `/lounges`, `/map` and `/parking` (menus, footer) |

---

## 5. What stays from round 14, and how it fits

| Round-14 decision | Stays | How it fits this structure |
|---|---|---|
| **Alert strip** (spec 3) | Yes. Top of every page, before the concept banner; red; not dismissible; never clamped for a real alert; the demonstration labelled "Example only" and "Demo"; `MA_DEMO_ALERT` switch | The demonstration's `stripText` shortens to "Example only." / "Contoh sahaja." so the strip is one line (44 px) on a 390 px phone, against 57 px today. D-A1 offers showing the demonstration only on the home and notices pages; real critical alerts would still show everywhere |
| **Typography** (spec 2) | Yes. SF on Apple devices, Inter elsewhere; 600 headings; 17 px body; 12 px floor; at most 8 sizes per page | Menu first column `type-display-sm` (24 px, as Apple's large first column); other menu rows `type-body-sm` (14 px); story headlines `type-display-xl` / `-lg`; tile labels `type-body-sm`. No new sizes |
| **Proportion** (spec 4) | Yes. Every box in a multi-column grid is the same size, in both languages, at every width | The section grids (3 × 3 and one row of 9), airport tiles (3:2), 2-up tiles, help topics, guide tiles and corporate sections are all equal tiles with reserved two-line labels. **Refinement:** a one-column list is a list of rows with natural height, not a grid of equal cards. That fixes the 394 px guide notes and the 474 px news cards that auditor 3 measured, and stops an equal-height rule from making phone lists twice as tall as their text |
| **Seamless flight board with airline plates** (spec 5) | Yes, unchanged on every board page | Previews on the home (screen 3) and the hubs (screen 4) use the same row component, 5 rows, static (spec 5.10). The board stays the model of "the page is the answer" |
| **Logo-wall directory** (spec 6) | Yes: tiles, typographic plates, A–Z bar, groups, filters | First view capped at 24 tiles with "Show all 214" (D-A2, against D-14). The KLIA hub's Shops screen shows 6 plates as its picture |
| **Logos** (spec 8) | Yes | Airline plates on boards and previews; shop marks on the directory and hub screen; credits page section kept (closed group) |
| **Motion** (spec 7) | Yes. `motion@14.14.0`, the Reveal on content below the fold, the board and directory list motion, the home hero's scroll effect, both reduced-motion settings static | New pieces use only opacity and transform. Menus and the Sections panel fade in and drop 8 px (240 ms in, 160 ms out); the backdrop dims; menu columns stagger 30 ms. Section tiles lift 2 px on hover. Story screens use the existing Reveal. Under either reduced-motion setting everything is instant. No marquee, no new infinite animation, nothing above the fold hidden |
| **Ornaments removed** (spec 2.6) | Yes | No gold labels; gold only on the unchosen airport button and primary actions; the current local-nav state uses the 2 px ink underline of spec 2.6 |

---

## 6. Risks

### 6.1 Accessibility (WCAG 2.2 AA)

| Risk | Mitigation |
|---|---|
| Hover menus that keyboard, touch or switch users cannot open, or that trap focus | Each top item is a `<button aria-expanded aria-controls>` (disclosure pattern, not `role="menu"`). It opens on click, Enter or Space; hover is an extra with a 150 ms intent delay and a 300 ms grace on leaving. The panel follows its button in DOM order, so Tab moves naturally into it. Escape and Tab-out close it and return focus. No focus trap |
| Content that appears on hover covers content (1.4.13) | Panels are dismissible (Escape), hoverable and persistent until dismissed |
| Sticky local nav hides the focused element (2.4.11) | `scroll-padding-top` equals the sticky bar's height, `scroll-padding-bottom` the bottom bar's; headings and focusable rows carry `scroll-margin` |
| Collapsed content that find-in-page and screen readers cannot find | `<details>` or `hidden="until-found"` for every closed list (footer columns, earlier milestones, coming-soon names, STOLports), so Ctrl+F opens them; closed items are not counted as hidden content for search engines because their text is in the HTML |
| Phone Menu levels | Modal sheet with focus trap and inert page; level 2 moves focus to its heading; "‹ Menu" returns focus to the item that opened it; the close button stays first |
| Landmarks multiply | Name them: "Main" (global), "KLIA sections" (local), "Footer directory", "Breadcrumb" |
| Icons without words | Every tile and icon button has a visible label or an accessible name; tile icons are `aria-hidden` |
| 200 % zoom and 320 px reflow | The global nav collapses to the Menu sheet by width, so at 200 % on a 1440 px screen the desktop gets the phone menu; menus become single columns; grids drop to 2 columns below 360 px |
| Target size (2.5.8) | Tiles and rows are 44 px or more; local-nav items 44 px tall on touch |
| Reduced motion, forced colours, high contrast | As round 14; panel borders become `CanvasText` in forced colours |
| Status line and Demo labels | Still text, never colour alone; Demo label on every simulated surface at 12 px weight 600 |

### 6.2 Both languages

- **Malay sets every width.**
  - The global nav fits from ≈ 1,070 px in Malay (measured labels, 2.1). Breakpoints stay
    language-specific, as today (`:lang(ms)`), and are set from measurements, not guesses.
  - The site's own text-size setting does not change media-query `em`. So the header needs a check at
    125 % and 150 %: if it overflows, the breakpoint becomes a container query on the header.
- **Labels must fit their grid cells.**
  - Tile labels reserve two lines. "Kedai dan makanan" and "Ruang menunggu" take two lines in a
    114 px phone cell; "Pengangkutan" (95 px at 14 px) fits one.
  - In navigation contexts the lounge label drops its gloss ("Ruang menunggu" rather than "Ruang
    menunggu (lounge)"); the page title keeps it.
- **New strings in both dictionaries.** These include "Travel guides" / "Panduan perjalanan",
  "Sections" / "Bahagian", "Example only." / "Contoh sahaja.", "Something missing?", "Not at … yet",
  "Show all 214", the menu column titles and the chooser titles. TypeScript keeps the keys equal;
  the Malay copy stays marked as a draft for a native editor.
- **One clash is removed:** "Rancang perjalanan" beside "Perjalanan".
- **Still check:** the airport button reads "Pilih lapangan terbang" at 151 px; at narrow desktop
  widths it may need the shorter "Lapangan terbang".

### 6.3 Honesty labels and simulated data

Fewer repeats must not read as less honesty. These rules hold:

1. The concept banner (exact text) is on every page and the trademark credit is in every footer.
2. **Every surface that shows simulated data carries its own Demo label**, once:
   - the alert strip's demonstration, the home and hub departures previews, every board view and
     each scrolled view of it (round 14's content-integrity rule), the flight status card, queue
     estimates on the flight detail, and the car-park "space now" column;
   - and the notices page's demonstration panel.
3. Provenance tags stay on every fact and step on the page where the fact lives. Hub screens show one
   tag per figure.
4. Sources move from per-card toggles to one disclosure per section, with each source tagged with
   the item it supports. No fact loses its source; they are one tap away instead of zero.
5. "Not published" stays wherever it tells a passenger who to ask instead; it goes only where nothing
   can be done.
6. The label definitions have one home, linked from every Sources disclosure.

**Test impact.** E2E specs that count labels, legends or footer links (for example the corporate
disclaimer checks and `corporate.spec.ts:264`) must be rewritten in the build round. Changing them
is part of the work, not a regression.

### 6.4 The pitch

| Risk | Mitigation |
|---|---|
| MAHB reads the calmer site as thinner | Completeness is visible in three places: one hover on any of the 4 menus names every destination; the footer lists every page; the hub grids show every section. The cut list shows that nothing was deleted except copies and empty statements |
| Calm pages look unfinished without imagery | Large photographs and video stay where they carry the story (home and hub heroes, story screens); the airline and shop logo plates give the premium "brands" feel |
| A red demonstration strip on every page reads as alarm in a meeting | D-A1: show the demonstration on the home and notices pages only |
| The first-screen count does not fall much on the home and hub | It is the owner's own point 2: the visible choices are the complete set of sections, as one equal grid. The 6 to 7 scattered groups become 3 to 4 |
| Hub figures (fares, counts) look like official claims | One provenance tag per figure and the figure's source on the linked page; one number per fact (214) |

### 6.5 Engineering (for the spec writer)

- **Static shell.** Menus and grids render network links in the server HTML. The client swaps in
  airport-specific hrefs and labels after hydration, at the same size, as it does today. The filtered
  chooser is client-only, and the national pages are the no-JS path.
- **Desktop sticky behaviour.** On airport pages the global header stops being sticky and the local
  nav sticks. This touches `ScrollChrome` and the `--spacing-sticky` token used by the A–Z bar and
  `scroll-margin` rules.
- **First-load JavaScript.** The menus can be one small client component for all four menus, with
  panels server-rendered and hidden. The spec should budget it against round 14's per-route limits.
  The concierge header button and the home mode tabs leave, which offsets some of the cost.
- **Footer.** The phone footer's disclosures must not shift anything visible at hydration. Use
  `<details>`, or `::details-content` with a fallback, rather than collapsing after load.
- **Tests.** Many specs rely on the band, the tabs, the home sections and the footer layout, and will
  change. The two new redirects need tests.

---

## 7. Decisions for the owner

| # | Decision | Default in this proposal | Alternative |
|---|---|---|---|
| D-A1 | The demonstration alert | Every page, one line on phones ("Example only.") | Only on the home and notices pages. Real critical alerts would still show on every page |
| D-A2 | Shops directory first view | First 24 tiles in A–Z order + "Show all 214"; letters, filters and search show every match | Round 14's D-14: all 214 at once (32,109 px on a phone) |
| D-A3 | Heroes on phones | Still photographs (no Pause, less data); video from 768 px | Video on phones too, with Pause |
| D-A4 | Photo and video credits | One 12 px credit line at the end of each page that shows media, linked to the credits page. This is a reasonable manner for CC BY-SA, but the owner should confirm | Keep the credit printed on the photograph |
| D-A5 | "Plan your journey" | Renamed "Travel guides" / "Panduan perjalanan" | Keep the old name |
| D-A6 | Corporate in the global nav | Not a global menu. It appears in Help › "More from Malaysia Airports", in the phone Menu as a row, and as a full footer column | A fifth global menu, "Malaysia Airports" |
| D-A7 | Choosing an airport | Always navigates there (same section if on a section page) | Sets context only, as the header does today |
| D-A8 | Desktop sticky header on airport pages | The global header scrolls away; the local nav sticks (Apple) | Both stay sticky (188 px of sticky chrome) |
