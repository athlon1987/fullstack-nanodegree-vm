# Round 15, proposal B: the task-first passenger journey

Status: a proposal for the owner to choose from. It is not a build spec. Written on 13 December 2026 against HEAD `93494fd` (the production build on port 3702). No source file was changed and nothing is committed.

Inputs:

- the three round 15 audits, read in full: `audit-shell-home.md` (cited as **1:**), `audit-airport.md` (**2:**) and `audit-help-corp.md` (**3:**), and their screenshots;
- my own first-screen captures of `/en`, `/ms`, `/en/kul`, `/en/kul/transport` and the phone menu;
- one measurement: the proposed navigation labels set in the site's own navigation type (appendix A).

Every "after" height in this document is an estimate built from the audits' block heights. None of them is a measurement.

The owner's words, which every section below answers: "While it looks good to be exhaustive, the web feels so busy, like there are just too much info i dont really know where to navigate, hence why i requested for apple type web design. 1. Really remove what is unnecessary 2. Think through where a customer might press and get at a glance of all the sections first before making the next choice rather than dumping everything upfront 3. It still has to be complete nonetheless."

---

## 0. The proposal on one page

Today the site is organised by **places**: flights, maps, facilities, transport, parking, shops, lounges, transit. It then offers those places three or four times on each page: in the header, in tabs, in tiles and in task buttons that reorder the same tiles. This proposal organises the passenger side by **what the person is doing today**, and lets every other page answer one question.

1. **The home page asks one question: "What are you doing today?"** It offers five answers, all on the first phone screen: a field to find a flight, and four equal tiles (Departing, Arriving, Transiting, Meeting someone). Below that come five rows of the logo flight board and a "Your airport" block. Nothing else. The phone page would be about 2,900 px instead of 10,422 px (estimate).
2. **Each task opens a short hub for the chosen airport.** A hub shows 5 to 8 equal tiles, one per step or need. Each tile gives a one-line answer, for example "KLIA Ekspres to KL Sentral from RM 55, 28 min". The full detail is one tap further, on the page that owns the fact. On a phone, all 8 tiles of "Departing from KLIA" fit on the first screen.
3. **There is one airport index for people who think in places.** It has three faces: the Sections panel on every airport page (all sections in one tap), the Airports menu, and the `/airports` page. `/airports` also replaces the six national "choose your airport" section pages (5,439 to 6,390 px each) with one static "By section" table.
4. **The global navigation is named by task, and its menus open.** It reads: Flights · Departing · Arriving · Transiting · Meeting someone · Airports · Help. Every passenger destination is named in one of these menus. Set in the site's navigation type, the bar measures **648 px in English and 697 px in Malay**. Today's six English items measure 637 px. The Malay header should therefore no longer collapse to the menu button below 1,344 px (estimated new breakpoint about 1,250 px).
5. **Anything that is not a passenger task leaves the passenger pages.** That covers the "Discover Malaysia" panel, network statistics and maps on the home page, taglines, promo cards, the concierge and journey advertisements, the "what this page will show" promises on coming-soon pages, key facts, and the corporate link in the top bar. The corporate area keeps all ten pages, reached from the footer, with its own local bar.
6. **The footer becomes the complete directory**: about 75 links in eight columns on desktop. On a phone it becomes eight tap-to-open headings, about 760 px instead of 1,818 px.
7. **Honesty stays, once per surface.** The concept banner stays on every page and the trademark credit stays in the footer. Every view of simulated data keeps one Demo label. Provenance tags stay on facts. Each section gets one "Sources" line instead of a toggle on every card. The label definitions live on one page.

| | Today (measured, audits) | After (estimate) |
|---|---:|---:|
| Home, phone height | 10,422 px | about 2,900 px |
| Home, first-screen choices, phone / desktop | 21 / 28 | 15 / 21 (one group of 5 decisions + the shell) |
| KLIA hub, phone height | 9,591 px | about 2,300 px |
| KLIA sections offered on the hub | 3 partial sets, never all 9 together | 1 complete list + the Sections panel |
| Taps from home to KLIA parking, phone | 3 | 2 (Departing, then Parking), 1 more if no airport is chosen |
| Pages reachable only by typing a URL | `/offline`, plus `/lounges` outside the home page | none |
| Phone footer | 1,818 px, not a full directory | about 760 px, the full directory |
| Desktop chrome above an airport section page | 247 px in 5 bars | 153 px in 3 bars, then 52 px once scrolled |

---

## 1. Design principles

| # | Principle | What it means on this site | Owner's point |
|---|---|---|---|
| P1 | **One question per screen** | The home page asks "What are you doing today?", a task hub asks "Which step?" and a section page answers. Each screen offers one group of choices. | 2, 1 |
| P2 | **Show the whole choice before asking for it** | Every category opens to show all its items: the seven menus, the Sections panel, the task hub tiles and the footer. Nothing important hides in a sideways rail or below a fold. | 2 |
| P3 | **Answer on the tile** | Every tile carries one line that answers its question (the fare, the level, the count). Many passengers then need no second tap. | 2, 1 |
| P4 | **Each fact lives on one page** | Hubs and menus point; they never copy. The terminal-change warning lives on Transport, lounges on Lounges, contacts on the one Contact page, label definitions on About this prototype. | 1, 3 |
| P5 | **Tasks first, places always** | The four tasks are the front door. The airport index (Sections panel, Airports menu, `/airports`, search, footer) is the side door, and it lists every place. | 3 |
| P6 | **Passenger pages carry passenger tasks only** | Marketing, statistics, roadmap promises and corporate content go to the footer or the corporate area. | 1 |
| P7 | **Say it once** | One honesty line at the top. One Demo label per simulated view. One sources line per section. "Not published" appears only where it tells the passenger who to ask instead. | 1 |
| P8 | **Size for Malay first, and for one hand** | Labels are measured in Malay. Tiles reserve two-line slots. On phones, the task tiles sit in the thumb zone just above the bottom bar. | all |
| P9 | **Calm comes from space, not from deleting facts** | Round 14 type, equal tiles, at most one image per page, generous margins. Long lists collapse behind a count instead of disappearing. | 1, 3 |

How the three points are answered:

1. **Really remove what is unnecessary.**
   - The home page goes from 7 sections to 3.
   - The KLIA hub goes from 12 blocks to 5.
   - Six national section pages become redirects to one table.
   - About 26 copies of the "How to read this guidance" legend become one.
   - The 24 corporate disclaimer cards are removed.
   - Every per-card "Sources" toggle becomes one line per section.
   - Every visible photo credit moves to the credits page.
   - The demo alert stops appearing on all ~310 pages and shows only on the home and notices pages (decision D1).
   - Section 4 lists every cut.
2. **At a glance before the next choice.**
   - The home page shows all five tasks on one screen.
   - A task hub shows all its steps on one screen.
   - Each of the seven menus shows every item of its category when it opens.
   - Every airport page has one button (Sections) that shows the whole airport.
   - The footer shows the whole site.
3. **Still complete.**
   - Every destination is named in a menu, a panel or the footer (section 2.5).
   - No fact is deleted except copies, statements of absence that offer no action, and promotions of pages that are already in the navigation (section 4).
   - `/offline` gains its first link, and `/lounges` gains a route other than the home tile.

---

## 2. The complete site tree

### 2.1 Two ways in, one set of facts

```
                         HOME   "What are you doing today?"
   ┌───────────────┬───────────────┬───────────────┬────────────────┬──────────────────┐
 Find a flight     Departing        Arriving        Transiting       Meeting someone
 (search field)    hub: 8 tiles     hub: 8 tiles    hub: planner     hub: 7 tiles
   │                  │                │            + 5 tiles             │
 results, board,      └────────────────┴───────┬────────┴─────────────────┘
 flight detail                                 │ one tap
   │                                           ▼
   └──────►  Pages that own the facts, per airport:
             Flights board · Terminal map · Facilities · Transport · Parking ·
             Shops and food (+ outlet pages) · Lounges · Travel notices
             general rules: Travel guides and Help topics
                                               ▲
             Airport index: Sections panel (every airport page) · Airports menu ·
             /airports (incl. "By section") · site search · footer
```

Choosing an airport sets the context for the whole site, as it does today. With an airport chosen, every task and section link goes to that airport. Without one, task links go to a short national task page (2.6) that asks which airport.

### 2.2 Global navigation

**Desktop (from about 1,140 px in English and 1,250 px in Malay; estimated from the measured labels).**

```
[Concept prototype, not an official Malaysia Airports website ›]                          [EN · BM]
[MALAYSIA AIRPORTS]  Flights  Departing  Arriving  Transiting  Meeting someone  Airports  Help   (◎ KUL KLIA ⌄)  ⌕  ▯
```

- **Removed from the header:** the concierge icon (it moves to the Help menu, the search palette and the footer) and the utility links Assistance, Corporate site and Display settings (they move to the Help menu and the footer).
- **Kept:** EN · BM in the banner, the airport chooser, Search and My journey (the bookmark).
- **Behaviour:**
  - Each label is a **button** (`aria-expanded`) that opens a full-width panel under the header. It is not a link, so touch screens at desktop width and keyboards work the same way as a mouse.
  - With a fine pointer, hovering opens the panel after 150 ms and keeps it open while the pointer travels into it.
  - The first line of every panel is a link to the category's landing page ("Departing from KLIA ›").
  - Escape, a click outside or moving the pointer away closes the panel, and focus returns to its button. Only one panel is open at a time, and the page behind dims (40 % scrim).
  - Each panel is a `region` of ordinary links: the disclosure pattern, not `role="menu"`.

**What each menu shows when it opens (KLIA chosen).** These lists are the "at a glance" of the whole passenger site. Between them, every passenger destination appears by name.

| Menu | Column 1: the landing link, then every step or item | Column 2 | Column 3 |
|---|---|---|---|
| **Flights** | **Flights at KLIA ›** · Departures · Arrivals · Find a flight (any airport) · My journey (saved flights) | **Boards by airport:** KLIA · Penang · Kota Kinabalu · Kuching · Langkawi · Subang · All 21 boards › | |
| **Departing** | **Departing from KLIA ›** · Your flight · Getting here · Parking · Check-in and bag drop · Security and passport control · Find your gate · Shops and food · Lounges | **Guides:** Departing, step by step · Check-in and bag drop · Security screening · Baggage · Flying internationally for the first time | **Another airport:** Penang · Kota Kinabalu · All airports › |
| **Arriving** | **Arriving at KLIA ›** · Arrivals board · Arrival card · Immigration and customs · Baggage claim · Money and SIM cards · Getting into town · Being met · Lost property | **Guides:** Arriving, step by step · Immigration and customs | **Another airport:** Penang · Kota Kinabalu · All airports › |
| **Transiting** | **Transiting at KLIA ›** · Plan your connection · Changing terminals · Long layover · Leaving the airport between flights · If your first flight is late | **Help:** Flights and disruption | **Transit at:** Penang · Kota Kinabalu · Kuching · Langkawi · Subang |
| **Meeting someone** | **Meeting someone at KLIA ›** · Is the flight in? · Getting there · Short-stay parking · Where to wait · Food while you wait · Facilities · If they need assistance | **Guide:** Arriving (the "Being met" step) | **Another airport:** Penang · Kota Kinabalu · All airports › |
| **Airports** | **KLIA ›** (overview) · Flights · Terminal map · Facilities · Transport · Parking · Shops and food · Lounges · Travel notices | **Main airports:** KLIA Terminal 1 · KLIA Terminal 2 · Penang · Kota Kinabalu · Kuching · Langkawi · Subang | **All 39 airports ›** · a search field for airports |
| **Help** | **Help centre ›** · Travel notices · Contact Malaysia Airports · Ask the concierge · All travel guides | **Help topics:** Flights and disruption · Baggage · Lost property · Terminals and finding your way · Parking and transport · Feedback and complaints · Scam alerts | **Assistance:** Assistance and accessibility · Reduced mobility · Hidden disabilities · Older travellers · Babies and children · Display settings |

**With no airport chosen:**

- The four task menus show "Choose your airport to see each step" in column 1, followed by the airports that have that hub (today KLIA Terminal 1, KLIA Terminal 2, Penang and Kota Kinabalu) and "Other airports ›". The landing link goes to the national task page.
- Columns 2 and 3 do not change.
- Flights shows Find a flight and the boards. Airports shows the airport lists.

Every guide (11) and every help topic (8 after the merges in 4.3) is named in a menu.

**Phone.**

- **Header:** logo and the airport pill ("Choose airport", or "KUL" once chosen). This is unchanged.
- **Bottom bar:** Home · Flights · Search · Journey · Menu. This is unchanged; auditor 1 calls it the clearest navigation on the site.
- **Menu sheet, level 1:** the seven categories in large type, one per row, so the whole site fits one screen. **Level 2** slides in when a category is tapped and shows that menu's contents as a single column, with "‹ Menu" to go back (section 3.1).

### 2.3 Airport local bar and Sections panel

On every airport page (hub, task hubs, sections, flight and outlet detail, coming-soon pages) one local bar replaces today's airport band and the 9-pill tab strip.

```
Phone (48 px):    [KUL] KLIA  22:45                                   [▦ Sections]
Desktop (52 px):  [KUL] KLIA  22:45   (All terminals ⌄)                [▦ Sections]
```

- "KUL KLIA" links to the airport overview and is underlined on hover and focus, so it reads as a link (2:C4).
- On airport pages the **global header scrolls away and the local bar sticks**, which is Apple's local-navigation pattern. Scrolling up brings the global header back. On phones the bottom bar stays as it is.
- **Sections** opens the same panel at every width. It is today's phone panel (2:C6, "the model"), extended:

```
┌ Sections ─────────────────────────────────────────┐
│ What are you doing?                                 │
│  [Departing] [Arriving] [Transiting] [Meeting]      │  4 task chips
│ At KLIA                                             │
│  Overview         Flights                           │
│  Terminal map     Facilities                        │  2-column grid (3 on desktop)
│  Transport        Parking                           │
│  Shops and food   Lounges                           │
│  Travel notices                                     │
│ Terminal  [All] [Terminal 1] [Terminal 2]           │  KLIA only
│ Change airport ›                    All airports ›  │
│ (Penang only) Not yet in this prototype:            │
│   Shops and food ›                                  │
└─────────────────────────────────────────────────────┘
```

- "Transit" no longer appears as a section. It is the Transiting task (its URL `/[airport]/transit` stays).
- Coming-soon sections are never tiles or tabs. They appear once, as the quiet last line.

### 2.4 The footer: the complete directory

Desktop: eight columns in two rows, set in 14 px.

| Column | Links |
|---|---|
| **Flights** | Departures · Arrivals · Find a flight · My journey · Boards by airport |
| **Your plans** | Departing · Arriving · Transiting · Meeting someone |
| **At the airport** | Terminal maps · Facilities · Transport · Parking · Shops and food · Lounges · Travel notices (each to the chosen airport, or to its row in `/airports#by-section`) |
| **Airports** | All 39 airports · KLIA Terminal 1 · KLIA Terminal 2 · Penang · Kota Kinabalu · Kuching · Langkawi · Subang |
| **Travel guides** | All 11 guides by name · All travel guides |
| **Help** | Help centre · the 7 help topics · Contact Malaysia Airports · Assistance and accessibility · Ask the concierge · Search · Offline access · Display settings |
| **Malaysia Airports** | Corporate overview · About · Leadership · Our airports · Business with us · Sustainability · Careers · Media centre · Governance · Official Malaysia Airports website ↗ |
| **About this site** | About this prototype · Privacy · Terms · Accessibility statement · Photo credits |

Under the columns come the two group contacts, English · Bahasa Malaysia, the legal line with the trademark credit (unchanged), and Back to top.

On a phone each column is a tap-to-open heading (`<details>`, 48 px). The contacts, language and legal line stay open below them.

The column is called "Your plans" ("Rancangan anda", draft), not "Your journey". That avoids the clash with "My journey" / "Perjalanan saya" that auditor 3 found (3: finding 14).

### 2.5 Every destination, its depth and how it is reached

Depth is the number of taps from the home page on a phone with an airport already chosen. A bracket gives the count with no airport chosen. "Menu" means the phone Menu sheet; "panel" means a desktop menu panel.

| Destination | URL | Depth (phone) | Phone ways in | Desktop ways in |
|---|---|---:|---|---|
| Home | `/en` | 0 | logo, bar Home | logo |
| Find a flight | `/en/flights` | 1 | home field, bar Flights (no airport), Menu › Flights | Flights panel, home field |
| Flight board (airport) | `/en/kul/flights` | 1 | bar Flights, hub tile "Your flight", Sections | Flights panel, Sections |
| Flight detail | `/en/kul/flights/<id>` | 2 | search result, board row, saved flight | same |
| National task page (×4) | `/en/departing` `/arriving` `/transiting` `/meeting` | 1 | home tiles (no airport), Menu › task | task panel landing (no airport) |
| Airport task hubs | `/en/kul/departing` `/arriving` `/meeting`, `/en/kul/transit` | 1 (2) | home tiles, Sections, Menu › task | task panel landing, Sections |
| Airport hub | `/en/kul` | 1 (2) | home "Your airport", local bar name, chooser, Menu › Airports | Airports panel, local bar |
| Terminal map | `/en/kul/map` | 2 | Departing › Find your gate, Meeting › Where to wait, Sections, hub list | Departing panel, Airports panel, Sections |
| Facilities | `/en/kul/facilities` | 2 | Meeting › Facilities, Sections, hub list | Meeting panel, Airports panel |
| Transport | `/en/kul/transport` | 2 | Departing › Getting here, Arriving › Getting into town, Meeting › Getting there | three task panels, Airports panel |
| Parking | `/en/kul/parking` | 2 | Departing › Parking, Meeting › Short-stay parking | two task panels, Airports panel |
| Shops and food | `/en/kul/shop-dine` | 2 | Departing › Shops and food, Meeting › Food while you wait | same panels, Airports panel |
| Outlet | `/en/kul/shop-dine/<outlet>` | 3 | directory tile, map place, site search | same |
| Lounges | `/en/kul/lounges` | 2 | Departing › Lounges, Transiting › Long layover | Departing panel, Airports panel |
| Travel notices | `/en/notices` | 2 | hub list row, Menu › Help, alert Details (1 on home) | Help panel, alert |
| Coming-soon section page | `/en/pen/shop-dine` etc. | 3 | the last line of the Sections panel | same |
| Airports index | `/en/airports` | 2 | chooser "All 39 airports", Menu › Airports | Airports panel |
| Help centre | `/en/help` | 2 | Menu › Help | Help panel landing |
| Help topic (×8) | `/en/help/<topic>` | 3 | Menu › Help › topic, help centre | Help panel (1 click) |
| Contact | `/en/help/contact` | 3 | Menu › Help, hub "About KLIA", footer | Help panel |
| Assistance and accessibility | `/en/accessibility` | 3 | Menu › Help, task hub "If they need assistance", footer | Help panel |
| Accessibility statement | `/en/accessibility/statement` (new) | 2 | footer, link on Assistance | footer |
| Travel guides | `/en/guides` | 3 | Menu › Help › All travel guides | Help panel |
| Guide (×11) | `/en/guides/<topic>` | 2 to 3 | task hub tiles (check-in, security, arrival card…), task menus, guides page | task panels, Help panel (1 click) |
| Concierge | `/en/concierge` | 2 | search palette, Menu › Help | Help panel, search palette |
| Site search results | `/en/search` | 2 | bar Search → "See all results" | header search |
| My journey | `/en/journey` | 1 | bar Journey | bookmark icon, Flights panel |
| Offline access | `/en/offline` | 2 | footer (new; today unreachable) | footer |
| About this prototype | `/en/about-this-prototype` | 1 | concept banner, footer | banner, footer |
| Privacy, Terms, Photo credits | `/en/privacy` `/en/terms` `/en/credits` | 2 | footer "About this site" | footer |
| Corporate overview and 9 sections | `/en/corporate/...` | 2 | footer "Malaysia Airports" (all 10) | footer, corporate local bar |
| News article (×14) | `/en/corporate/news/<slug>` | 3 to 4 | footer › Media centre › article; overview "Latest news" | same, 1 less |
| Design system | `/en/design-system` | — | one link on About this prototype ("How this prototype was built"); still `noindex` | same |

All of these exist in both languages at `/ms/...`.

### 2.6 Routes: new, changed, redirected

| Kind | Routes | Notes |
|---|---|---|
| **New, national** | `/[lang]/departing`, `/[lang]/arriving`, `/[lang]/transiting`, `/[lang]/meeting` | Short "which airport?" pages (3.3.1). 8 pages. |
| **New, per airport** | `/[lang]/[airport]/departing`, `/arriving`, `/meeting` | Published only where at least 4 of the hub's tiles have facts for that airport. By today's content that is KUL, PEN and BKI: 3 × 3 × 2 = **18 pages**. Elsewhere the task tile goes to the national task page. |
| **New, other** | `/[lang]/accessibility/statement` | The WCAG statement, moved out of `/accessibility` (3: AC7). 2 pages. |
| **Changed role** | `/[lang]/[airport]/transit` becomes the **Transiting** hub (planner + 5 tiles); `/[lang]/flights` becomes **Find a flight**; `/[lang]/airports` gains "By section"; `/[lang]/[airport]` becomes tasks + index | Same URLs. |
| **Redirect (308)** | `/map` → `/airports#terminal-maps`, `/facilities` → `#facilities`, `/transport` → `#transport`, `/parking` → `#parking`, `/shop-dine` → `#shops-and-food`, `/lounges` → `#lounges` (all under `/[lang]`) | The six national section pages. Old links keep working. |
| **Redirect (308)** | `/help/about-this-site` → `/about-this-prototype`; `/help/privacy` → `/privacy`; `/help/accessibility` → `/accessibility`; `/corporate/contact` → `/help/contact#corporate-office` | Merges from 3: 2.3. |
| **Kept as is** | `/airports/not-published` (redirect), every coming-soon section URL (shortened to one empty state), feeds and APIs | |

### 2.7 Maximum taps from the home page

| Kind of content | Phone, airport chosen | Phone, no airport | Desktop |
|---|---:|---:|---:|
| A flight's status | 2 (field, result) | 2 | 2 |
| The airport's board | 1 | 2 | 1 (panel) |
| A task hub (all its steps at a glance) | 1 | 2 | 1 |
| A fact about a step (fare, car-park price, check-in level) | 0 (on the tile) | 2 (on the tile) | 0 to 1 |
| Its full detail page | 2 | 3 | 1 |
| Any airport section through the index | 2 (Sections, item) | 3 | 1 |
| A shop or restaurant | 3 | 4 | 2 |
| A help topic or guide | 3 | 3 | 1 |
| Corporate page, legal page, offline page | 2 (open the footer column, tap) | 2 | 1 |
| A news article | 4 | 4 | 2 |

The **maximum is 4 taps on a phone** (a news article, or a shop with no airport chosen) and **2 clicks on desktop**. On desktop, hovering opens a panel without a click, and keyboard or touch users need one more press.

---

## 3. Page-by-page layouts

### 3.0 How to read this section

- **Counting choices** follows the audits' rule: distinct visible links, buttons, fields, tabs and chips at scroll 0, including the fixed phone bottom bar. Two links to the same URL count once. The bottom bar's Home counts as the logo.
- **The shell's share of each count after the change:**
  - Phone: **7** (concept banner, logo, airport pill, then Flights, Search, Journey and Menu in the bar), or **8** where the demo alert shows.
  - Desktop: **13** (banner, the other language, logo, 7 menu buttons, airport chooser, Search, My journey), or **14** with the alert.
  - Airport pages add the local bar: **2** on the phone (airport name, Sections) and **3** on desktop (name, terminal control, Sections).
- **Chrome heights at scroll 0, after the change:**

  | | Phone (of 844 px) | Desktop (of 900 px) |
  |---|---|---|
  | Most pages | 148 px, 18 % (banner 33, header 56, bar 59) | 101 px, 11 % |
  | Airport pages | 196 px, 23 % | 153 px, 17 % |
  | Airport pages, once scrolled | 107 px, 13 % (local bar and bottom bar only) | 52 px, 6 % |
  | Today, for comparison | 205 px, 24 % on the home page; 261 px, 31 % on airport pages | 145 px on the home page; 247 px, 27 % on airport pages |

- Wireframes are not to scale. Text in quotes is illustrative wording. The spec must take every tile answer from the same content module as the page it links to, so the tile can never say more than that page says.

### 3.1 The shell

**Alert strip (round 14, kept).**

```
390:   │ ⬣ Alert  Example only  [Demo]  Details › │            44 px, one line (EN ~330 px, MS ~355 px wide, estimate)
1440:  │ ⬣ Alert  Example only: a critical disruption would be announced here.  [Demo]  Details › │   44 px
```

- A **real** critical alert behaves exactly as round 14 decided: on every page, never clamped, wrapping on a phone if it must, not dismissible.
- The **demonstration** alert changes in two ways:
  - **Where it shows (decision D1):** only on the home page and on `/notices`, not on all ~310 pages. On those two pages it still sits in exactly the place a real alert would.
  - **Its phone text:** "Example only" / "Contoh sahaja", so it fits one line. The desktop keeps the round 14 sentence.
- The Demo tag stays.

**Concept banner (rule, kept word for word).** On the phone: "Concept prototype, not official ›" (33 px). On desktop: "Concept prototype, not an official Malaysia Airports website ›" on the left and **EN · BM** on the right. Assistance, Corporate site and Display settings leave the banner (see 2.2).

**Header, desktop (68 px, sticky except on airport and corporate pages).**

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│ [MALAYSIA   Flights  Departing  Arriving  Transiting  Meeting someone  Airports  Help    (◎ Choose airport ⌄)  ⌕  ▯ │
│  AIRPORTS]                                                                                          │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**A menu panel open (Departing, KLIA chosen).**

```
│ [LOGO]  Flights  Departing ▴  Arriving  Transiting  Meeting someone  Airports  Help   (KUL KLIA ⌄) ⌕ ▯ │
├─────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                     │
│   Departing from KLIA ›                    Guides                          Another airport          │
│                                                                                                     │
│   Your flight                              Departing, step by step          Penang                  │
│   Getting here                             Check-in and bag drop            Kota Kinabalu           │
│   Parking                                  Security screening               All airports ›          │
│   Check-in and bag drop                    Baggage                                                  │
│   Security and passport control            Flying internationally for                               │
│   Find your gate                             the first time                                         │
│   Shops and food                                                                                    │
│   Lounges                                                                                           │
│                                                                                                     │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘
   page dimmed behind (40 % scrim)
```

- Column 1 is set at 21 px semibold; the other columns at 14 px.
- Panel height grows with its longest column (here about 360 px).
- It fades and slides 8 px over at most 200 ms. With reduced motion it appears with no movement.
- The other six panels follow the table in 2.2.

**Phone header and bottom bar (unchanged).**

```
┌──────────────────────────────────────┐
│ Concept prototype, not official    › │ 33
│ [MALAYSIA AIRPORTS]   (◎ Choose airport)│ 56, sticky (scrolls away on airport pages)
│ ...                                  │
│ [⌂ Home][✈ Flights][⌕ Search][▯ Journey][≡ Menu] │ 59, fixed
└──────────────────────────────────────┘
```

**Phone Menu sheet.** Level 1 is the whole site on one screen; level 2 is one category.

```
Level 1 (full screen)                       Level 2 (after tapping "Departing")
┌──────────────────────────────────────┐    ┌──────────────────────────────────────┐
│ Menu                              ✕  │    │ ‹ Menu                            ✕  │
│ ┌──────────────────────────────────┐ │    │ Departing from KLIA ›                │ 28 px link
│ │ KUL  KLIA Terminal 1     Change  │ │    │                                      │
│ └──────────────────────────────────┘ │    │ Your flight                          │
│ Flights                            › │    │ Getting here                         │
│ Departing                          › │    │ Parking                              │
│ Arriving                           › │    │ Check-in and bag drop                │ 48 px rows
│ Transiting                         › │    │ Security and passport control        │
│ Meeting someone                    › │    │ Find your gate                       │
│ Airports                           › │    │ Shops and food                       │
│ Help                               › │    │ Lounges                              │
│ ──────────────────────────────────── │    │ Guides                               │
│ ☎ Call Malaysia Airports (group line)│    │ Departing, step by step              │
│ English · Bahasa Malaysia            │    │ Check-in and bag drop · Security …   │
│ Display and accessibility          › │    │ Another airport ›                    │
└──────────────────────────────────────┘    └──────────────────────────────────────┘
 rows 56 px, 24 px semibold; about 690 px tall    slides in from the right (instant with reduced motion)
```

The sheet is 690 px instead of 1,525 px. It has 13 controls on level 1 instead of 28. Display settings sit behind one row, and Corporate site and About this prototype move to the footer.

**Footer.**

```
Desktop (about 720 px)
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│ [logo]                                                                                              │
│ Flights            Your plans          At the airport       Airports                                │
│ Departures         Departing           Terminal maps        All 39 airports                         │
│ Arrivals           Arriving            Facilities           KLIA Terminal 1 … Subang (7)            │
│ Find a flight      Transiting          Transport                                                    │
│ My journey         Meeting someone     Parking · Shops and food · Lounges · Travel notices          │
│                                                                                                     │
│ Travel guides      Help                Malaysia Airports    About this site                         │
│ (11 by name)       Help centre, 7      Overview … Governance About this prototype · Privacy · Terms │
│                    topics, Contact …   (10) · Official site ↗ Accessibility statement · Photo credits│
│ ─────────────────────────────────────────────────────────────────────────────────────────────────── │
│ Malaysia Airports customer support (group line) +60 3 8777 0000 · info@…      English · Bahasa Malaysia │
│ An independent concept prototype … trademarks of Malaysia Airports Holdings Berhad … (unchanged)  ↑ Top │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘

Phone (about 760 px)
┌──────────────────────────────────────┐
│ [logo]                               │
│ Flights                            ⌄ │ 48 px each, closed
│ Your plans                         ⌄ │
│ At the airport                     ⌄ │
│ Airports                           ⌄ │
│ Travel guides                      ⌄ │
│ Help                               ⌄ │
│ Malaysia Airports                  ⌄ │
│ About this site                    ⌄ │
│ ☎ +60 3 8777 0000 (group line)       │
│ ✉ info@…                             │
│ English · Bahasa Malaysia            │
│ Legal line with trademark credit     │
└──────────────────────────────────────┘
```

**Overlays kept.**

- **Airport chooser.** STOLports are collapsed inside it ("Show 17 STOLports").
- **Search palette.** Its quick links become Find a flight, Departing, Arriving, Transiting, Meeting someone, Terminal map, Travel notices and Ask the concierge.
- **Concierge panel.** It shows 4 questions, and privacy takes one line.
- **Display panel.** It opens from the Help menu, the footer and the phone Menu row.

**One chooser behaviour (2: finding 5).** Choosing an airport always lands on the same kind of page at the chosen airport: from `/en/pen/parking` you land on `/en/kul/parking`. On the home page and the national pages you stay where you are, now set to that airport, and a "Go to KLIA ›" row appears in the dialog.

### 3.2 Home (`/en`, `/ms`)

**Blocks in order**

| # | Block | What it says | 390 | 1440 |
|---|---|---|---|---|
| 1 | Hero | Video (round 13 clip) with Pause; h1 "What are you doing today?" / "Apa rancangan anda hari ini?"; one field "Flight, city or airline" with a submit arrow. The field searches departures and arrivals together (no "Search arrivals instead" toggle). | 300 px band | 755 px band, field 720 px wide |
| 2 | Four task tiles | Departing "Door to gate" · Arriving "Gate to door" · Transiting "Gate to gate" · Meeting someone "Arrivals hall" (the round 13 sub-labels). Equal tiles, icon, title, one line. | 2 × 2, 112 px tall, on the first screen | 4 in a row on the hero, 160 px tall |
| 3 | Next departures | h2 "Next departures"; one line "Demo · Simulated, not live. About"; 5 board rows with airline logos (the round 14 row); "All flights ›". | about 700 px | about 640 px |
| 4 | Your airport | No airport chosen: h2 "Your airport", "Choose one and every page follows it.", 7 rows (KLIA Terminal 1 … Subang), "All 39 airports ›". KLIA chosen: h2 "KLIA", the 8 index rows of the hub (3.4) and "Change airport ›". | about 620 px | 7 equal tiles in a row, about 420 px |
| 5 | Footer | 2.4 | about 760 | about 720 |

```
390 × 844, first screen                              1440 × 900, first screen
┌──────────────────────────────────────┐   ┌──────────────────────────────────────────────────────────────┐
│ ⬣ Alert  Example only [Demo] Details›│   │ ⬣ Alert  Example only: a critical disruption … [Demo] Details› │
│ Concept prototype, not official    › │   │ Concept prototype, not an official … website ›     EN · BM   │
│ [MALAYSIA AIRPORTS]   (◎ Choose airport)│ │ [LOGO] Flights Departing Arriving Transiting Meeting someone   │
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓[❚❚]│   │        Airports Help             (◎ Choose airport)  ⌕  ▯    │
│▓                                    ▓│   │▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓[❚❚]▓│
│▓ What are you                       ▓│   │▓                                                             ▓│
│▓ doing today?                       ▓│   │▓    What are you doing today?                                ▓│
│▓ ┌────────────────────────────────┐ ▓│   │▓    ┌──────────────────────────────────────────────────┐     ▓│
│▓ │ ⌕ Flight, city or airline    → │ ▓│   │▓    │ ⌕ Flight number, city or airline   [Find a flight →]│  ▓│
│▓ └────────────────────────────────┘ ▓│   │▓    └──────────────────────────────────────────────────┘     ▓│
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│   │▓                                                             ▓│
│ ┌────────────────┐ ┌────────────────┐│   │▓  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐ ▓│
│ │ ✈ Departing    │ │ ⇣ Arriving     ││   │▓  │ ✈          │ │ ⇣          │ │ ⇄          │ │ ☺          │ ▓│
│ │ Door to gate   │ │ Gate to door   ││   │▓  │ Departing  │ │ Arriving   │ │ Transiting │ │ Meeting    │ ▓│
│ └────────────────┘ └────────────────┘│   │▓  │ Door to    │ │ Gate to    │ │ Gate to    │ │ someone    │ ▓│
│ ┌────────────────┐ ┌────────────────┐│   │▓  │ gate       │ │ door       │ │ gate       │ │ Arrivals … │ ▓│
│ │ ⇄ Transiting   │ │ ☺ Meeting      ││   │▓  └────────────┘ └────────────┘ └────────────┘ └────────────┘ ▓│
│ │ Gate to gate   │ │ someone        ││   │▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
│ └────────────────┘ └────────────────┘│   └──────────────────────────────────────────────────────────────┘
│ [⌂][✈ Flights][⌕ Search][▯][≡ Menu]  │
└──────────────────────────────────────┘
```

The phone height budget: 133 px of chrome, a 300 px hero, then the two rows of tiles end at about 685 px, above the bottom bar at 785 px.

**First-screen choices**

| | Today | After | What makes up "after" |
|---|---:|---:|---|
| Phone | 21 | **15** | shell 8, Pause, field, submit, 4 tiles |
| Desktop | 28 | **21** | shell 14, Pause, field, submit, 4 tiles |

Apart from the shell, the page asks one question with five answers.

**Height after (estimate):** about 2,900 px on a phone (10,422 today) and about 2,700 px on desktop (7,177 today). With an airport chosen, the tiles go straight to that airport's hubs.

### 3.3 The task pages

#### 3.3.1 National task page: `/en/departing` (likewise `/arriving`, `/transiting`, `/meeting`)

This is where a task link goes when no airport is chosen. It asks one thing: which airport.

```
390                                              1440
┌──────────────────────────────────────┐   ┌──────────────────────────────────────────────────────────────┐
│ (shell)                              │   │ (shell)                                                      │
│ Departing                            │   │ Departing                                    (h1, 48 px)     │
│ Choose your airport to see each step │   │ Choose your airport to see each step, door to gate.          │
│ from your door to the gate.          │   │ ┌──────────────┐┌──────────────┐┌──────────────┐┌──────────────┐ │
│ ┌──────────────────────────────────┐ │   │ │KUL           ││KUL           ││PEN           ││BKI           │ │
│ │ KLIA Terminal 1            KUL › │ │   │ │KLIA Terminal1││KLIA Terminal2││Penang        ││Kota Kinabalu │ │
│ │ KLIA Terminal 2            KUL › │ │   │ └──────────────┘└──────────────┘└──────────────┘└──────────────┘ │
│ │ Penang                     PEN › │ │   │ Other airports with flights (18)  ⌄                          │
│ │ Kota Kinabalu              BKI › │ │   │ The general steps for any airport ›                          │
│ └──────────────────────────────────┘ │   └──────────────────────────────────────────────────────────────┘
│ Other airports with flights (18)   ⌄ │
│ The general steps for any airport  › │
└──────────────────────────────────────┘
```

- The airports listed are the ones with that hub. The collapsed list leads to each airport's overview, which offers its board and the general guides.
- "The general steps" leads to `/guides/departing` (or `/guides/arriving`).
- `/transiting` adds the general content that today is repeated on airport pages: "Rest airside or landside?" (moved from the KLIA and Penang lounge pages) and "Connections anywhere: the basics" (from the Penang transit page). Its airport list has the 6 airports with a transit page.
- `/meeting` lists KUL, PEN and BKI. Other airports lead to their arrivals board.

First screen: 13 choices on the phone, 19 on desktop. About 900 px on a phone.

#### 3.3.2 Airport task hub: "Departing from KLIA" (`/en/kul/departing`)

**Blocks:** the local bar; h1 "Departing from KLIA" with one line "Door to gate, in 8 steps"; the terminal control (KLIA only; it changes the tile answers that differ by terminal); 8 equal tiles; a quiet "Also useful" row; the footer.

| # | Tile | One-line answer (illustrative; taken from the linked page) | One tap to |
|---:|---|---|---|
| 1 | Your flight | "Find and save your flight." Once a flight is saved: "MH 2072 · 22:30 · Gate C30 [Demo]" | `/en/kul/flights`, or the saved flight's detail |
| 2 | Getting here | "KLIA Ekspres to KL Sentral from RM 55, 28 min" | `/en/kul/transport` |
| 3 | Parking | "4 car parks. Prices for 1, 3 and 7 days." | `/en/kul/parking` |
| 4 | Check-in and bag drop | "Terminal 1: Level 5. Check your airline's deadline." | `/en/guides/check-in` (its KLIA notes), with "Show on the map" there |
| 5 | Security and passport control | "Liquids in 100 ml containers; power banks in your cabin bag" | `/en/guides/security` |
| 6 | Find your gate | "C gates are reached by the Aerotrain" | `/en/kul/map` |
| 7 | Shops and food | "214 shops and restaurants, before and after security" | `/en/kul/shop-dine` |
| 8 | Lounges | "6 lounges and a transit hotel" | `/en/kul/lounges` |
| — | Also useful (one row) | Facilities › · Fast Track › · Travel notices (1 coming up) › · Need assistance? › · The general guide › | facilities, facilities#fast-track, notices, accessibility, guides/departing |

```
390 × 844                                         1440 × 900
┌──────────────────────────────────────┐   ┌──────────────────────────────────────────────────────────────┐
│ Concept prototype, not official    › │   │ (banner, header)                                             │
│ [MALAYSIA AIRPORTS]          (KUL)   │   │ [KUL] KLIA 22:45  (All terminals ⌄)              [▦ Sections] │
│ [KUL] KLIA  22:45        [▦ Sections]│   │                                                              │
│ Departing from KLIA                  │   │ Departing from KLIA                                          │
│ Door to gate, in 8 steps  (All ⌄)    │   │ Door to gate, in 8 steps.                                    │
│ ┌────────────────┐ ┌────────────────┐│   │ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ │
│ │ Your flight    │ │ Getting here   ││   │ │Your flight  │ │Getting here │ │Parking      │ │Check-in and │ │
│ │ Find and save  │ │ KLIA Ekspres to││   │ │Find and save│ │KLIA Ekspres │ │4 car parks. │ │bag drop     │ │
│ │ your flight    │ │ KL Sentral from││   │ │your flight  │ │from RM 55,  │ │Prices for 1,│ │Terminal 1:  │ │
│ │                │ │ RM 55, 28 min  ││   │ │             │ │28 min       │ │3 and 7 days │ │Level 5      │ │
│ └────────────────┘ └────────────────┘│   │ └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘ │
│ │ Parking        │ │ Check-in and   ││   │ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ │
│ │ 4 car parks.   │ │ bag drop       ││   │ │Security and │ │Find your    │ │Shops and    │ │Lounges      │ │
│ │ Prices by day  │ │ Terminal 1:    ││   │ │passport ctl │ │gate         │ │food         │ │6 lounges and│ │
│ │                │ │ Level 5        ││   │ │Liquids 100ml│ │C gates: by  │ │214 places   │ │a hotel      │ │
│ │ Security and   │ │ Find your gate ││   │ └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘ │
│ │ passport ctrl  │ │ C gates: by    ││   │                                                              │
│ │ Liquids 100 ml │ │ the Aerotrain  ││   │ (below the fold) Also useful: Facilities › Fast Track ›      │
│ │ Shops and food │ │ Lounges        ││   │ Travel notices › Need assistance? › The general guide ›      │
│ │ 214 places     │ │ 6 lounges, hotel│   └──────────────────────────────────────────────────────────────┘
│ [⌂][✈ Flights][⌕ Search][▯][≡ Menu]  │
└──────────────────────────────────────┘
```

**On the phone, all 8 tiles fit on the first screen in English** (estimate): 137 px of chrome, a 100 px title, then 4 rows of 128 px tiles with 10 px gaps end at about 779 px. In Malay the last row may sit under the bottom bar; that is risk R7.

**First-screen choices:** 16 on the phone (shell 7, local bar 2, 8 tiles; "Your flight" is the same URL as the bar's Flights) and 24 on desktop. **Height:** about 1,900 px on a phone, including the footer.

#### 3.3.3 "Arriving at KLIA" (`/en/kul/arriving`)

| # | Tile | One-line answer (illustrative) | One tap to |
|---:|---|---|---|
| 1 | Arrivals board | "Check your flight's arrival time" | `/en/kul/flights` (Arrivals tab) |
| 2 | Arrival card | "Foreign visitors: submit the Malaysia Digital Arrival Card, on the official portal only" | `/en/guides/arriving` (that step) |
| 3 | Immigration and customs | "Check whether you can use the autogates" | `/en/guides/immigration-customs` |
| 4 | Baggage claim | "Bag missing? Report it to your airline before you leave the hall" | `/en/help/baggage` |
| 5 | Money and SIM cards | "18 money changers and 7 SIM card counters" | `/en/kul/facilities` (those kinds open) |
| 6 | Getting into town | "KLIA Ekspres from RM 55. Taxis only at the coupon counters." | `/en/kul/transport` |
| 7 | Being met | "Agree a meeting point before you land" | `/en/guides/arriving` (that step) |
| 8 | Lost property | "Left something on board or in the terminal?" | `/en/help/lost-property` |

At Kota Kinabalu, tile 2 reads "From Peninsular Malaysia? Sabah has its own immigration check" and links to the notice. The layout is the same as 3.3.2. First screen: 16 on the phone, 24 on desktop.

#### 3.3.4 "Transiting at KLIA" (`/en/kul/transit`, the URL is kept)

This page is today's transit planner with its repeats removed.

**Blocks in order:**

1. The local bar.
2. h1 "Transiting at KLIA".
3. **Plan your connection**: the planner as today (you arrive at T1 or T2, international or domestic, your next flight, one booking or separate tickets, time between flights). The duplicate summary at the top is dropped.
4. **Your plan**: the verdict (Estimated), 3 steps, and "Confirm the minimum connection time with your airline". "How we estimate it" sits in a disclosure. If the route changes terminals, one line says "You change terminals: how ›".
5. Five tiles:

| Tile | One-line answer | One tap to |
|---|---|---|
| Changing terminals | "You leave the secure area; train or free shuttle between T1 and T2" | `/en/kul/transport#between-the-terminals` |
| Long layover | "Lounges, a transit hotel and rest areas" | `/en/kul/lounges` |
| Leaving the airport | "You need valid documents; foreign visitors need the arrival card" | `/en/guides/immigration-customs` |
| If your first flight is late | "Tell your airline; know your rights" | `/en/help/flights` |
| Rest airside or landside? | "Stay airside to avoid a second security check" | `/en/transiting` (the general explainer) |

First screen: about 20 on the phone, because the planner's controls are the page's tool. Height: about 2,600 px, against 11,921 today.

At Penang and the other four transit airports this page shortens to one honest line ("No verified transfer information for Penang yet"), "Connecting at KLIA? ›" and "If your first flight is late ›" (2: pen-transit).

#### 3.3.5 "Meeting someone at KLIA" (`/en/kul/meeting`)

| # | Tile | One-line answer (illustrative) | One tap to |
|---:|---|---|---|
| 1 | Is the flight in? | "Check the arrival time before you set off" | `/en/kul/flights` (Arrivals tab) |
| 2 | Getting there | "KLIA Ekspres from KL Sentral, 28 min" | `/en/kul/transport` |
| 3 | Short-stay parking | "4 car parks, prices on one table" | `/en/kul/parking` |
| 4 | Where to wait | "The arrivals hall, shown on the terminal map" | `/en/kul/map` (arrivals level) |
| 5 | Food while you wait | "Cafés and restaurants before security" | `/en/kul/shop-dine` (filtered to before security) |
| 6 | Facilities | "Prayer rooms, baby care and ATMs" | `/en/kul/facilities` |
| 7 | If they need assistance | "Help is booked through the airline" | `/en/accessibility` |

The tiles sit in a 2-column grid of 7 with an empty eighth cell on the phone; that is fine, as long as no tile stretches to fill it. On desktop they sit 4 + 3. First screen: 15 on the phone, 23 on desktop.

#### 3.3.6 Rules for every task tile

1. **One tile is one step or need.** It has a title (two-line slot), a one-line answer (two-line slot) and a small icon, and the whole tile is the link. Tiles keep their size at every width (round 14 proportion, reserved slots in `lh`).
2. **The answer is drawn from the linked page's own content module.** There is no new copy and no number of its own.
3. **Only Official facts appear as answers.** Where the best answer is Estimated, the tile asks the question or says "(estimate)". Simulated values never appear, except the saved flight in "Your flight", which carries the Demo tag.
4. **Tiles are in the order the passenger meets them.** A tile appears only when the airport has its fact. A hub is published only when at least 4 tiles do.
5. **Each tile link carries `?for=departing`** (or the task's name). The section page then ends with one quiet row: "Departing from KLIA · Next: Check-in and bag drop › · All steps ›". This is a small client leaf at the very end of `<main>`, with its height reserved, so nothing shifts. It is P2, a nice-to-have.

### 3.4 Airport hubs

#### 3.4.1 KLIA (`/en/kul`)

**Blocks in order**

| # | Block | 390 | 1440 |
|---|---|---|---|
| 1 | Local bar: [KUL] KLIA 22:45 · (terminal on desktop) · Sections | 48 | 52 |
| 2 | Hero: still photo on the phone (180 px), video with Pause on desktop (460 px). h1 "Kuala Lumpur International Airport". A status line **only when a notice is in effect today**, one line with "›". | 180 + title | 460 |
| 3 | Terminal control "All terminals ⌄" (phone; on desktop it is in the local bar) | 40 | — |
| 4 | Find a flight at KLIA: one field, no toggle, no "Try" chips | 72 | inside the hero |
| 5 | **What are you doing at KLIA?** 4 task tiles (Departing, Arriving, Transiting, Meeting someone) | 2 × 2 | 4 in a row |
| 6 | **Everything at KLIA**, one fact per row: Flights "Departures and arrivals" · Terminal map "2 terminals" · Facilities "Prayer rooms, ATMs, baby care" · Transport "From RM 55 to KL Sentral" · Parking "4 car parks" · Shops and food "214 places" · Lounges "6 lounges and a hotel" · Travel notices "1 coming up" | 8 list rows, 56 px | 4 × 2 compact tiles, 120 px |
| 7 | **About KLIA** (closed): codes with their tags, location, airlines (Estimated, sources), the group line, live chat, "All contacts ›", "Fast Track: booked on myairportfasttrack.com ↗", the official airport page ↗ and one sources line | 56 | 56 |
| 8 | Footer | | |

```
390 × 844                                         1440 × 900
┌──────────────────────────────────────┐   ┌──────────────────────────────────────────────────────────────┐
│ (banner, header)                     │   │ (banner, header)                                             │
│ [KUL] KLIA  22:45        [▦ Sections]│   │ [KUL] KLIA 22:45  (All terminals ⌄)              [▦ Sections] │
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│   │▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓[❚❚]▓│
│▓ Kuala Lumpur                       ▓│   │▓ Kuala Lumpur International Airport                          ▓│
│▓ International Airport              ▓│   │▓ ┌───────────────────────────────────────────────┐          ▓│
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│   │▓ │ ⌕ Flight, city or airline at KLIA   [Find →]  │          ▓│
│ (All terminals ⌄)                    │   │▓ └───────────────────────────────────────────────┘          ▓│
│ ┌──────────────────────────────────┐ │   │▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
│ │ ⌕ Find a flight at KLIA        → │ │   │ What are you doing at KLIA?                                  │
│ └──────────────────────────────────┘ │   │ [Departing   ] [Arriving    ] [Transiting  ] [Meeting someone] │
│ What are you doing at KLIA?          │   │ [Door to gate] [Gate to door] [Gate to gate] [Arrivals hall  ] │
│ [Departing     ] [Arriving      ]    │   ├──────────────────────────────────────────────────────────────┤
│ [Door to gate  ] [Gate to door  ]    │   │ Everything at KLIA                                           │
│ [Transiting    ] [Meeting someone]   │   │ [Flights     ][Terminal map][Facilities  ][Transport       ] │
│ [⌂][✈ Flights][⌕ Search][▯][≡ Menu]  │   │ [Parking     ][Shops & food][Lounges     ][Travel notices  ] │
└──────────────────────────────────────┘   │ About KLIA ⌄                                                 │
 second screen: "Everything at KLIA"         └──────────────────────────────────────────────────────────────┘
 (8 rows), "About KLIA ⌄", footer
```

**First-screen choices:**

| | Today | After | What makes up "after" |
|---|---:|---:|---|
| Phone | 13 | **16** | shell 7, local bar 2, terminal, field and submit, 4 tasks |
| Desktop | 34 | **23** | shell 13, local bar 3, Pause, field and submit, 4 tasks |

On the phone the count rises by 3. That is because the four tasks, the page's whole point, are now on the first screen; today the first screen holds only the hero.

**Height:** body about 1,500 px, about 2,300 px with the footer (9,591 today). The 9 sections are listed together once, and the Sections panel lists them again from any scroll position.

#### 3.4.2 A small airport with content: Penang (`/en/pen`)

- **The same template as KLIA.** There is no terminal control.
- **The status line** shows the notice in effect ("Penang airport is being expanded …").
- **The tasks:** Departing, Arriving and Meeting someone are hubs. The Transiting tile leads to the short, honest transit page.
- **Everything at Penang:** Flights, Terminal map, Facilities, Transport, Parking, Lounges and Travel notices. One quiet line follows: "Not yet in this prototype for Penang: Shops and food ›".
- **About Penang** is closed. It holds location, airlines, "This airport's own phone number is not published; use the group line" (once) and the official airport page.

First screen: about 16 on the phone and 23 on desktop. About 2,100 px on a phone (8,159 today).

#### 3.4.3 A directory-only airport: Pangkor (`/en/pkg`)

```
390
┌──────────────────────────────────────┐
│ (banner, header)                     │
│ [PKG] Pangkor  21:50     [▦ Sections]│
│▓▓▓▓▓▓▓▓▓▓▓ photo, 180 px ▓▓▓▓▓▓▓▓▓▓▓▓│
│ Pangkor Airport                      │  h1
│ STOLport · Pangkor Island, Perak     │
│ This prototype has confirmed this    │  the one honest sentence (2: pkg-4)
│ airport's name, code and location    │
│ only. Flights, facilities and        │
│ transport are not covered yet.       │
│ Where to check today                 │
│  Official Malaysia Airports site   ↗ │
│  Call Malaysia Airports (group line) │
│  Ask the concierge                 › │
│ General steps: Departing › Arriving ›│
│ All airports ›                       │
└──────────────────────────────────────┘
```

- **The Sections panel** shows Overview, plus one line: "Not yet in this prototype for Pangkor: Flights, Terminal map, Facilities, Transport, Parking, Shops and food, Lounges ›".
- **Removed:** the tab strip (8 of its 9 pills led to empty pages), the four "Coming soon" photo tiles (1,094 px), the empty notices block, the empty 112 px section (a bug), and the unverified key facts. The code PKG stays, with its Estimated tag.

First screen: 12 on the phone. Height: about 1,700 px with the footer (5,698 today).

### 3.5 Airport sections

Every section page follows the same template:

1. The local bar.
2. An h1 with no eyebrow and no photo band.
3. **The answer first.**
4. Detail as rows with disclosures, not tall cards.
5. One "Sources" line per section.
6. At the very end, one line: "Something missing? What we have not checked ›" (to `/about-this-prototype#gaps`).
7. The optional "Next step" row (3.3.6).

The photo bands, eyebrows and per-page "What we have not verified" blocks go (2: C7 to C9).

#### Flights board (`/en/kul/flights`): kept as the model

```
390 × 844
┌──────────────────────────────────────┐
│ (banner, header)                     │
│ [KUL] KLIA  22:45        [▦ Sections]│
│ [ Departures ][ Arrivals ]           │  (h1 "Flights" visually hidden, as today)
│ [⌕ Flight, airline or city ] [Filter]│  status chips move into Filter
│ Demo · Simulated, not live.   About  │  one line
│ Sun 13 Dec · Updated 22:00       [❚❚]│  Pause as an icon in the board header
│ 22:05 Osaka KIX   [AirAsia X] D7 101 │  92 px rows, logo plates (round 14)
│   Final call · was 21:15   T2 Q1  [▯]│
│ 22:30 London LHR  [MAS] MH 2072      │
│   Boarding                T1 C30  [▯]│
│ [⌂][✈ Flights][⌕ Search][▯][≡ Menu]  │
└──────────────────────────────────────┘
```

On desktop the h1 is "Flights" alone; the explanatory sentence goes, because "Times are airport time" is already in the board footer. Seamless scroll, hour dividers and the footer button stay exactly as round 14 built them.

First screen: about 20 on the phone (24 today) and about 34 on desktop (41 today), almost all of them flight rows.

#### Flight detail (`/en/kul/flights/<id>`)

```
390
┌──────────────────────────────────────┐
│ ‹ Flights                [▦ Sections]│  local bar with a back link; adds Sections (2: fd-1)
│ AirAsia · Departure, 14 Dec          │
│ AK 6336 to Penang                    │  h1
│ ┌ Your next step ──────────────────┐ │
│ │ Be at KLIA Terminal 2 by 05:00   │ │
│ │ (estimate) · Boarding 06:30      │ │
│ │ See this step ›                  │ │
│ └──────────────────────────────────┘ │
│ ┌ Demo · Simulated, not live. About ┐│
│ │ 07:00  On schedule               │ │
│ │ [AirAsia] AK 6336  KUL → PEN     │ │
│ │ Terminal 2 · Gate – · Boarding … │ │
│ │ Check-in counters and aircraft ⌄ │ │
│ └──────────────────────────────────┘ │
│ [Save flight] [Follow] [More ⌄]      │  Share and Calendar under More
│ Your steps                           │
│  1 Go to KLIA Terminal 2  [tag]  ▾   │  next 2 steps open, each with its tag
│  2 Getting to the airport [tag]  ▾   │
│  3 Arrive by 05:00               ›   │  the rest as one-line titles
│  4 Check in · 5 Security · 6 Gate …  │
│  Show all steps                      │
│ Personalise these steps ⌄            │  "My needs", collapsed
│ Delayed or cancelled? Contact        │
│ AirAsia. What to do ›                │
│ Sources (4) ⌄                        │
└──────────────────────────────────────┘
```

**The steps use the same names and targets as the Departing hub's tiles.** The flight detail is the personal version of that hub: the same steps, with this flight's times. "AirAsia at KLIA" is removed, because it repeated step 1.

First screen: about 11 on the phone and 27 on desktop. Height: about 3,000 px (6,856 today; 9,480 for the international boarding case).

#### Terminal map (`/en/kul/map`)

```
390                                              1440
┌──────────────────────────────────────┐   ┌──────────────────────────────────────────────────────────────┐
│ [KUL] KLIA  22:45        [▦ Sections]│   │ [KUL] KLIA 22:45                                 [▦ Sections] │
│ Terminal map  [T1 · 7 levels][T2 · 5]│   │ Terminal map  [T1][T2]  [L5][L4][Mezz][Gates][L3][L2][L1]     │
│ [L5][L4][Mezz][Gates][L3][L2][L1] →  │   │ ┌──────────────────────────────────┐┌────────────────────────┐ │
│ ┌──────────────────────────────────┐ │   │ │ ⌕ Gate, prayer room…   Key       ││ Places (scrolls inside)│ │
│ │ ⌕ Gate, prayer room, lounge  Key │ │   │ │                                  ││ [Gates 5][Check-in 4]… │ │
│ │                                  │ │   │ │          schematic plan          ││ This level / All levels│ │
│ │        schematic plan            │ │   │ │                                  ││ Gate C1  Show · Route  │ │
│ │                       [+][−][◎]  │ │   │ │                       [+][−][◎]  ││ …                      │ │
│ └──────────────────────────────────┘ │   │ └──────────────────────────────────┘│ Not drawn on the plan  │ │
│ ▔ List of places · 50 on Level 5 ▔   │   │                                      │ (13) ⌄                 │ │
│ Schematic, not to scale ·            │   │ Schematic, not to scale · Official    └────────────────────────┘ │
│ Official terminal map ↗ · Sources ⌄  │   │ terminal map ↗ · Sources (6) ⌄                                  │
└──────────────────────────────────────┘   └──────────────────────────────────────────────────────────────┘
```

- **The map search** moves into the map bar.
- **The key** sits behind a "Key" button.
- **Directions** open only after "Route here" is pressed or a place is chosen.
- **"Published, without a position on the plan"** (4,133 px at KLIA, 6,262 px at Penang) becomes a filter in the list of places, "Not drawn on the plan (13)". Its rows show only the name and the location as published.
- **The desktop list** becomes a fixed-height panel that scrolls inside itself, so the page is about 1,500 px instead of 13,964.

First screen: about 14 on the phone and 26 on desktop. Height: about 2,000 px on a phone (8,791 today).

#### Facilities (`/en/kul/facilities`)

```
390
┌──────────────────────────────────────┐
│ [KUL] KLIA  22:45        [▦ Sections]│
│ Facilities                           │
│ Most looked for                      │
│  Prayer rooms              5 places ⌄│
│  Assistance and accessibility  5   ⌄ │
│  Toilets   Ask at an information     │
│            counter                   │
│  Baby care                 4 places ⌄│
│  Information counters      1 place  ⌄│
│ Everything else                      │
│  ATMs 10 ⌄    Money changers 18 ⌄    │
│  SIM cards 7 ⌄  Clinic, pharmacy 4 ⌄ │
│  Baggage services 6 ⌄  Lost and      │
│  found 1 ⌄  Showers 5 ⌄  Rest areas 9│
│  Charging 2 ⌄  Smoking rooms 3 ⌄     │
│  Porters 2 ⌄  Calm rooms 2 ⌄         │
│  Fast Track 2 ⌄  Other 2 ⌄           │
│  Lounges and the transit hotel  →    │  to Lounges, not repeated here
│ Sources ⌄ · Something missing? ›     │
└──────────────────────────────────────┘
```

**One list of kinds** replaces the 22 cards plus the 78 places in accordions. A kind opens to its places: name, terminal and side, then location and hours where published, then "Show on map". Where a kind's places have no published location or hours, the kind carries one line: "Not published: ask at an information counter".

First screen: about 14 on the phone. Height: about 1,900 px closed (12,712 today).

#### Transport (`/en/kul/transport`)

```
390                                              1440
┌──────────────────────────────────────┐   ┌──────────────────────────────────────────────────────────────┐
│ [KUL] KLIA  22:45        [▦ Sections]│   │ [KUL] KLIA 22:45  (All terminals ⌄)              [▦ Sections] │
│ Transport                            │   │ Transport                       ┌ Published fares to KL Sentral ┐│
│ ┌ Published fares to KL Sentral ───┐ │   │ ⚠ Book taxis only at the coupon │ KLIA Ekspres · non-stop train ││
│ │ KLIA Ekspres · non-stop train    │ │   │   counters. Scam alerts ›       │ from RM 55 · 28 min           ││
│ │ from RM 55 per person · 28 min   │ │   │ To [KL Sentral ⌄] Sort [Price ⌄]│ Today, until 31 Dec 2026      ││
│ │ Until 31 Dec 2026 · RM 65 from   │ │   │ KLIA Ekspres  {fare}  {time}  ⌄ │ RM 65 from 1 Jan 2027         ││
│ │ 1 Jan 2027                       │ │   │ Bus           {fare}  {time}  ⌄ └───────────────────────────────┘│
│ └──────────────────────────────────┘ │   │ Taxi          {fare}  {time}  ⌄                                │
│ ⚠ Book taxis only at the coupon      │   │ E-hailing     {fare}  {time}  ⌄                                │
│   counters. Scam alerts ›            │   │ Between the terminals                                         │
│ To [KL Sentral ⌄]  Sort [Price ⌄]    │   │ ⚠ Changing terminals means leaving the secure area            │
│ KLIA Ekspres  {fare}  {time}       ⌄ │   │ Train T1–T2 ⌄ · Free shuttle bus ⌄                            │
│ Bus           {fare}  {time}       ⌄ │   │ Inside the terminal: Aerotrain to the C gates ⌄               │
│ Taxi          {fare}  {time}       ⌄ │   │ Driving? Parking at KLIA ›          Sources (12) ⌄            │
│ (then Between the terminals, Inside  │   └──────────────────────────────────────────────────────────────┘
│  the terminal, Driving?, Sources)    │
└──────────────────────────────────────┘
```

- The answer card stays.
- The taxi scam warning appears once, as a one-line rule. It is removed from the taxi and e-hailing cards.
- The options become rows (mode, fare, time). Hours, boarding points, payment and accessibility sit in each row's disclosure.
- "What matters most" becomes the Sort menu.
- **"Between the terminals" lives here and only here**; the Transiting hub links to it.
- Car rental moves to the gaps list on About this prototype.

First screen: 12 on the phone (12 today, but now showing the answer and the options) and about 22 on desktop (27 today). Height: about 3,300 px on a phone (9,616 today).

#### Parking (`/en/kul/parking`)

```
390
┌──────────────────────────────────────┐
│ [KUL] KLIA  22:45        [▦ Sections]│
│ Parking                              │
│ [Estimate your stay] [Where I parked]│  each opens a sheet
│ The most a stay can cost (estimate)  │
│ [ 1 day ][ 3 days ][ 7 days ]        │
│  Car park A        ≤ RM 52   Space ▾ │  one row per car park: price for the
│  Car park B        ≤ RM …    Space ▾ │  chosen length, then a disclosure with
│  Car park C        ≤ RM …    Space ▾ │  "Space now [Demo]" and the way to
│  Long Term Car Park ≤ RM …   Space ▾ │  the terminal
│ Rates not verified: check the        │  one note for the table
│ official page before you park.       │
│ Official parking information ›       │
│ Sources (5) ⌄ · Something missing? › │
└──────────────────────────────────────┘
```

On desktop it is one table: 4 car parks against 1, 3 and 7 days, plus a "Space now" column headed with the Demo label and a "To the terminal" column. The estimate result shows the figure and one line; "What our sources say" moves into the sources disclosure. "Where I parked" is also on My journey.

First screen: about 13 on the phone and 24 on desktop. Height: about 1,900 px (9,732 today).

#### Shops and food (`/en/kul/shop-dine`): the round 14 logo wall, shown in pages

```
390                                              1440
┌──────────────────────────────────────┐   ┌──────────────────────────────────────────────────────────────┐
│ [KUL] KLIA  22:45        [▦ Sections]│   │ [KUL] KLIA 22:45  (All terminals ⌄)              [▦ Sections] │
│ Shops and food                       │   │ Shops and food                                               │
│ [⌕ Shop, restaurant or brand       ] │   │ [⌕ Shop, restaurant or brand         ]  [All 214][Shops 120]  │
│ [All 214][Shops 120][Dining 94][Filters]│ │ [Dining 94] [Filters]   A B C D E F G H I J K L M N O P Q R … │
│ A B C D E F G H I J K L M N O P …    │   │ A                                                            │
│ A                                    │   │ [logo][logo][logo][logo][logo][logo]    6 per row, 3:2 plates │
│ [  logo  ][  logo  ]   2 per row,    │   │ [logo][logo][logo][logo][logo][logo]                          │
│ [  logo  ][  logo  ]   3:2 plates    │   │ B …                                                          │
│ …                                    │   │ (24 tiles)              [Show all 214]                        │
│ (24 tiles)       [Show all 214]      │   └──────────────────────────────────────────────────────────────┘
└──────────────────────────────────────┘
```

- **The first 24 tiles render, then "Show all 214".** Choosing a letter in the A–Z bar renders that letter's group. This replaces 214 tiles rendered at once (32,109 px).
- **Terminal, side of security, open now and sort** move into Filters.
- **One count everywhere: 214.** The listing figure (208) goes into the sources line.
- **"At a glance" and "What the sources tell us" go.** The coverage figures move to About this prototype.

First screen: about 16 on the phone (letters included) and 28 on desktop. Height: about 4,000 px for 24 tiles; the rest loads on demand.

#### Outlet (`/en/kul/shop-dine/kapten-batik`)

1. "‹ Shops and food" with Sections.
2. The h1 and one line: "Fashion · KLIA Terminal 1 · After security · Open until 00:00".
3. A plate of 120 px.
4. Two lines of description, without the Official badge, because official is the default.
5. [Show on the plan] [Save to my journey].
6. Where: the published location. Hours: the published hours.
7. Sources, closed.
8. "More in Fashion": one row of 4 tiles.

The "Not published" rows and the second mention of the side of security go. Height: about 2,700 px with the footer (4,711 today). First screen: 11 on the phone.

#### Lounges (`/en/kul/lounges`)

```
390
┌──────────────────────────────────────┐
│ [KUL] KLIA  22:45        [▦ Sections]│
│ Lounges                              │
│ Access and prices are set by each    │  one line instead of 29 "not published"
│ operator.                            │
│ Terminal 1 · after security (6)      │
│ [ plate ][ plate ]   equal tiles      │  the round 14 directory tile; a tap opens
│ [ plate ][ plate ]   name, side, hours│  a sheet with location, hours,
│ [ plate ][ plate ]                    │  "Show on map", operator page, sources
│ Terminal 1 · location not confirmed  │
│  Kepler · DaySleeper                 │  2 rows
│ Terminal 2 · after security (3)      │
│ [ plate ][ plate ][ plate ]           │
│ Changing flights? Rest airside or    │
│ landside ›                           │  to the Transiting pages
│ Sources ⌄ · Something missing? ›     │
└──────────────────────────────────────┘
```

**One list.** The two names that appeared only in the second list (KLIA Global Lounge and Malaysia Healthcare Concierge) join it. The "Also described above" list goes.

First screen: about 13 on the phone. Height: about 2,600 px (11,645 today).

#### Coming-soon section page (for example `/en/pen/shop-dine`, `/en/pkg/transport`): one short empty state

```
390
┌──────────────────────────────────────┐
│ [PEN] Penang  22:45      [▦ Sections]│
│ Shops and food at Penang             │  h1
│ Not in this prototype yet.           │
│ Ready at: KLIA ›                     │
│ Where to check today                 │
│  Official Malaysia Airports site   ↗ │
│  Call Malaysia Airports (group line) │
│  Ask the concierge                 › │
└──────────────────────────────────────┘
```

This is the Kota Kinabalu map's empty state (2: bki-map), applied to all of them. It runs about 1,500 px with the footer, against 5,310 to 5,883 px today. The promises ("What this page will show"), the "Ready now" card and the three photo cards go.

### 3.6 National pages

#### Find a flight (`/en/flights`)

1. h1 "Find a flight".
2. One field, "Flight number, city or airline", searching departures and arrivals at the 21 airports with boards. Results appear under it, grouped Departures and Arrivals, as round 14 board rows with logos, under one "Demo · Simulated, not live" line.
3. **Boards by airport:** KLIA › · Penang › · Kota Kinabalu › · Kuching › · Langkawi › · Subang ›, then "15 more airports with flights" (collapsed).
4. "Saved flights: My journey ›".

The video hero, the "Ready now" tiles, the coming-soon map and the demo note go. That note sat on a page that showed no flights; the results now carry their own label.

First screen: about 14 on the phone and 20 on desktop. Height: about 1,900 px (6,390 today).

#### Airports (`/en/airports`): the one airport index

```
390                                              1440
┌──────────────────────────────────────┐   ┌──────────────────────────────────────────────────────────────┐
│ Airports                             │   │ Airports                                                     │
│ 39 airports. Choose one and every    │   │ 39 airports. Choose one and every page follows it.           │
│ page follows it.                     │   │ [⌕ Airport, city or code                       ]             │
│ [⌕ Airport, city or code           ] │   │ Main airports                                                │
│ Main airports                        │   │ [photo KLIA T1][photo KLIA T2][photo Penang][photo KK]       │
│  KUL  KLIA Terminal 1              › │   │ [photo Kuching][photo Langkawi][photo Subang]                 │
│  KUL  KLIA Terminal 2              › │   │ By section                                                   │
│  PEN  Penang                       › │   │ Terminal maps   KLIA · Penang                                │
│  BKI  Kota Kinabalu                › │   │ Facilities      KLIA · Penang · Kota Kinabalu                │
│  KCH  Kuching · LGK Langkawi · SZB … │   │ Transport       KLIA · Penang · Kota Kinabalu                │
│ By section                           │   │ Parking         KLIA · Penang · Kota Kinabalu                │
│  Terminal maps   KLIA · Penang       │   │ Shops and food  KLIA                                         │
│  Facilities      KLIA · PEN · BKI    │   │ Lounges         KLIA · Penang · Kota Kinabalu                │
│  Transport       KLIA · PEN · BKI    │   │ Transit         KLIA · PEN · BKI · KCH · LGK · SZB           │
│  Parking         KLIA · PEN · BKI    │   │ Flight boards   21 airports ›                                │
│  Shops and food  KLIA                │   │ All 39 airports  [Filter ⌄]                                  │
│  Lounges         KLIA · PEN · BKI    │   │ Domestic (17) in two columns · STOLports (17) ⌄              │
│  Transit         6 airports        › │   │ Show on a map ⌄                                              │
│  Flight boards   21 airports       › │   └──────────────────────────────────────────────────────────────┘
│ All 39 airports        [Filter ⌄]    │
│  Domestic airports (17) …            │
│  STOLports (17) ⌄                    │
│ Show on a map ⌄                      │
└──────────────────────────────────────┘
```

- **"By section" is static HTML.** Each row has an anchor id (`#terminal-maps` and so on), and the six old national URLs redirect to those anchors.
- **The map,** with its legend and coastline note, keeps its only home here, behind "Show on a map".
- "Start with" goes. The state and type filters collapse into one Filter control.

First screen: about 14 on the phone. Height: about 2,900 px (8,105 today).

#### Search (`/en/search`), Concierge (`/en/concierge`), My journey (`/en/journey`), Offline (`/en/offline`)

| Page | Blocks after | First screen (390) | Height (390) |
|---|---|---:|---|
| Search | h1 "Search"; the field; the empty state shows the palette's 8 quick links | 16 | about 1,500 (2,792) |
| Concierge | h1 "Ask the concierge"; one line "Every answer shows where it comes from"; "How answers are put together ⌄" (it holds the privacy note and the label legend); "Answering for: KLIA"; the field; 4 questions and "More questions ⌄"; "Contact Malaysia Airports ›" | 14 | about 2,000 (4,127) |
| My journey | h1; one sentence and "Find a flight ›"; flight search; saved flights; Where I parked; **My needs** (moved from `/accessibility`); Saved places (one line when empty); "Saved on this device only" | 10 | about 2,100 (3,625) |
| Offline access | h1 and one line; "You are online"; one merged list of what works and what needs a connection; "Before you lose signal": 4 rows; now linked from the footer | 11 | about 2,000 (4,520) |

### 3.7 Help, travel guides and notices

#### Help centre (`/en/help`)

```
390                                              1440
┌──────────────────────────────────────┐   ┌──────────────────────────────────────────────────────────────┐
│ (shell)                              │   │ (shell)                                                      │
│ Help centre                          │   │ Help centre                                                  │
│ [⌕ Delay, lost item, wheelchair …  ] │   │ [⌕ Delay, lost item, wheelchair, arrival card            ]   │
│ Flights and disruption             › │   │ Flights and disruption ›    Baggage ›        Lost property › │
│ Baggage                            › │   │ Terminals and finding  ›    Assistance and   Parking and     │
│ Lost property                      › │   │ your way                    accessibility ›  transport ›     │
│ Terminals and finding your way     › │   │ Feedback and complaints ›   Scam alerts ›    Contact ›       │
│ Assistance and accessibility       › │   │ ☎ Call Malaysia Airports (group line) +60 3 8777 0000 · All contacts › │
│ Parking and transport              › │   │ Common questions (6) …                                       │
│ Feedback and complaints            › │   │ Travel notices ›  Travel guides ›  Ask the concierge ›       │
│ Scam alerts                        › │   └──────────────────────────────────────────────────────────────┘
│ Contact Malaysia Airports          › │
│ (then the call row, the 6 common questions, Travel notices ›, Travel guides ›, Ask the concierge ›) │
└──────────────────────────────────────┘
```

The topics move from y = 1,632 to the first screen. "Who handles what", "If it is not resolved", the full contact list, "Official pages", the scam card and the legend all leave the hub (4.3).

First screen: 15 on the phone and 24 on desktop. Height: about 2,600 px (11,081 today).

#### Help topic (`/en/help/baggage`) and Contact (`/en/help/contact`)

- **A topic page:** "‹ Help"; the h1 and one line; the questions and answers, each answer saying who handles it; "Related: Baggage guide · Security screening guide"; "All help topics (8) ⌄"; one sources line. About 2,300 px (4,438 today).
- **Contact, now the site's one contact page:**
  - h1 "Contact Malaysia Airports";
  - the channels: the group line, email, the KLIA Terminal 1 and corporate office line, live chat, the MYairports app and the feedback website;
  - "Corporate office" (the address, Estimated; anchor `#corporate-office`);
  - "Investors: privately held since February 2025 ›";
  - one sources line.

  About 2,400 px (5,338 today). `/corporate/contact` redirects here.

#### Travel guides (`/en/guides`, renamed from "Plan your journey")

- h1 "Travel guides" ("Panduan perjalanan", draft) and one line.
- **12 compact equal tiles** in three groups, each tile showing the title and "N steps", about 110 px tall, two per row on a phone:
  - Before you fly (5);
  - Borders and arriving (2);
  - Extra needs (4);
  - "Changing planes at KLIA" leads to Transiting at KLIA.
- No moving photo, no chips, no promo cards, no legend.

First screen: 15 on the phone. About 1,900 px (9,867 today).

#### A guide (`/en/guides/departing`, `/en/guides/security`)

1. "‹ Travel guides", the h1 and one line.
2. **"For your airport: Departing from KLIA › · Penang › · Kota Kinabalu ›"**. This is the link back into the task hubs.
3. The guide's sections with their steps. Every step keeps its provenance tag; "Applies to: International flights" is said once, under the section heading.
4. The airport notes, collapsed by airport. The four KLIA notes that repeated steps merge into those steps, and the parking notes move to the parking pages.
5. One sources list with the Checked date.
6. Related: 3 text links.

The departing guide runs about 3,000 px (11,363 today); the security guide about 3,600 px (7,909 today).

#### Travel notices (`/en/notices`)

```
390
┌──────────────────────────────────────┐
│ ⬣ Alert  Example only [Demo] Details›│  the demo alert shows here (D1)
│ (banner, header)                     │
│ Travel notices                       │
│ ▸ Sabah: own immigration check  ⌄    │  the 5 real notices first:
│ ▸ Sarawak: identity card        ⌄    │  in effect, then coming up
│ ▸ Penang airport expansion      ⌄    │
│ ▸ KLIA Ekspres fare from 1 Jan  ⌄    │
│ Past notices (1) ⌄                   │
│ Example of a critical alert [Demo]   │  2 lines, after the real notices
│ Sources ⌄                            │
└──────────────────────────────────────┘
```

The counts card goes. The filters go until there are more than 10 notices. "Flight information on this site is simulated" leaves the list: it is a site disclaimer, not a travel notice, and the boards carry their own label.

First screen: 13 on the phone (8 today, with no notice visible). Height: about 2,100 px (4,538 today).

### 3.8 Corporate (`/en/corporate/...`)

**Local bar (sticky, Apple-style).** It reads "Malaysia Airports corporate" with a [▦ Sections] button, at every width. Sections opens a panel of the 10 pages in 2 columns (3 on desktop), with "Official corporate website ↗" as its last line. On corporate pages the global header scrolls away. There is no eyebrow and no disclaimer card on any of the 24 pages.

| Page | Blocks after | Height 390 after (today) | First screen 390 |
|---|---|---|---:|
| Overview | A still photo (no Pause), the h1 and one line; **the 9 sections as compact equal tiles** (2 columns, 80 px) directly under the hero; "Latest news": 3 rows of date and title, then "Media centre ›" | about 2,600 (9,197) | 15 |
| About | 5 sticky jump chips; History (latest 4 milestones, the rest collapsed **on desktop too**); What Malaysia Airports does; Ownership (3 rows, plus "Privatisation details ⌄"); Vision and brand promise (its only home); Group companies ⌄; Operating Agreements ⌄; Recognition ⌄; Leadership becomes one link | about 5,000 (10,349; 10,945 on desktop) | 14 |
| Leadership | Tabs: Board · Management; "Board committees (7) ⌄"; portraits as round 11 built them; one source line at the end | about 4,500 opening on the Board (12,428) | 13 |
| Our airports | The counts as one sentence with one source; the international list and the Senai, Kerteh and Tanjung Manis note; "How busy": one row of figures (its only home); 3 projects, 2 lines each | about 4,000 (7,874) | 11 |
| Business with us | A 2-line vendor-scam warning; 7 equal tiles (title and one line, no "Dedicated channel: Not published"); "Talk to us: Contact ›" | about 3,000 (7,224) | 12 |
| Sustainability | Targets (3 facts, one source line); the carbon accreditation table; "Sustainability news (3) ›" | about 3,500 (6,397) | 10 |
| Careers | The portal card with "Apply only on the official portal; never pay a fee" as one line | about 2,400 (4,151) | 10 |
| Media centre | News as compact rows (date, tag, title; about 110 px each); "Traffic statistics": the latest 3 rows and "All statistics ⌄" below the news | about 3,600 (12,083) | 14 |
| News article | "‹ Media centre"; the h1, date and tag; the body; "Airports in this story" chips; Sources (closed); "More news": 3 links | about 2,800 (4,940) | 10 |
| Governance | Whistleblowing; anti-bribery and integrity; ownership and agreements as two links; annual reports (2023 open, "Earlier years ⌄") | about 3,400 (7,309) | 12 |
| Contact | Redirects to `/help/contact#corporate-office` | — | — |

### 3.9 About and legal pages

| Page | Blocks after | Height 390 after (today) | First screen 390 |
|---|---|---|---:|
| About this prototype | The h1; 5 sticky jump chips; What this is and is not; Real and demonstration data (the table); How facts were sourced, **with the only definition of the four labels** (`#labels`); What we have not verified, one closed disclosure per airport (`#gaps`), which also takes car rental and the other gap lines from section pages; **Coverage** (moved from the shops page); What production would need (with privacy intentions from `/privacy`); Known limitations as bullets; How this prototype was built, the **one link to the design system** | about 6,500 (15,041) | 13 |
| Assistance and accessibility (`/accessibility`) | The h1 and 4 chips; Ask for assistance (airline and airport steps, the 2 guide links, one "Contact Malaysia Airports ›"); Hidden disabilities (2 lines and the guide link); Accessible facilities; Settings for this site; "Accessibility statement ›". My needs moves to My journey; the repeated "Not published yet" paragraph goes (it stays on About this prototype) | about 4,000 (13,002) | 13 |
| Accessibility statement (new `/accessibility/statement`) | The full statement as today (2,440 px block), plus the accessibility and performance targets from About this prototype | about 3,200 | 9 |
| Privacy | The h1 and 4 chips; In short (4 bullets); Stored on this device (keys collapsed); What the concierge sends (3 lines); Measurement (the toggle and 2 lines); Clear your data | about 3,800 (9,272) | 12 |
| Terms | As it is, without the card frame | about 4,300 (4,615) | 8 |
| Photo credits | Each group collapsed behind its heading and count ("Penang · 8 photographs"); licence text kept in full inside | about 1,500 opening (34,573) | 9 |
| Design system | Unchanged, `noindex`, no longer in the footer | (56,886) | — |

### 3.10 First-screen choices and heights: the summary

All "after" figures are estimates from the wireframes above. The "today" figures are the audits' measurements.

| Page | 1st-screen choices 390, today → after | 1st-screen choices 1440, today → after | Height 390, today → after |
|---|---|---|---|
| Home | 21 → 15 | 28 → 21 | 10,422 → ~2,900 |
| National task page (new) | — → 13 | — → 19 | — → ~900 |
| Departing from KLIA (new) | — → 16 (all 8 steps visible) | — → 24 | — → ~1,900 |
| KLIA hub | 13 → 16 | 34 → 23 | 9,591 → ~2,300 |
| Penang hub | 11 → 16 | 32 → 23 | 8,159 → ~2,100 |
| Pangkor hub | 11 → 12 | 24 → 18 | 5,698 → ~1,700 |
| KLIA flights board | 24 → ~20 | 41 → ~34 | 5,602 → ~5,300 |
| Flight detail | 10 → ~11 | 27 → ~27 | 6,856 → ~3,000 |
| Terminal map | 14 → ~14 | 29 → ~26 | 8,791 → ~2,000 (desktop 13,964 → ~1,500) |
| Facilities | 16 → ~14 | 29 → ~24 | 12,712 → ~1,900 |
| Transport | 12 → ~12 | 27 → ~22 | 9,616 → ~3,300 |
| Parking | 13 → ~13 | 28 → ~24 | 9,732 → ~1,900 |
| Shops and food | 14 → ~16 | 28 → ~28 | 32,109 → ~4,000 (+ on demand) |
| Lounges | 11 → ~13 | 24 → ~22 | 11,645 → ~2,600 |
| Transiting at KLIA | 11 → ~20 (planner) | 24 → ~26 | 11,921 → ~2,600 |
| Coming-soon section | 12 → 11 | 25 → 18 | 5,310 → ~1,500 |
| Find a flight | 10 → ~14 | 19 → ~20 | 6,390 → ~1,900 |
| Airports | 12 → ~14 | 25 → ~22 | 8,105 → ~2,900 |
| Help centre | 12 → 15 | 23 → 24 | 11,081 → ~2,600 |
| Travel guides | 12 → 15 | 22 → 22 | 9,867 → ~1,900 |
| Notices | 8 → 13 | 21 → 20 | 4,538 → ~2,100 |
| Corporate overview | 11 → 15 | 27 → 24 | 9,197 → ~2,600 |
| About this prototype | 15 → 13 | 24 → 20 | 15,041 → ~6,500 |

Where a first-screen count rises, the page today shows a hero and no content, and after the change it shows the page's whole set of choices: the tasks, the topics, the notices or the sections. The owner's second point asks for exactly that. On desktop most counts fall or hold level. The largest drops are on airport pages, because 31 of today's controls on an airport page are chrome (2: section 1) and the new shell and local bar have 16. Two desktop counts rise by one (Help centre, Find a flight), for the same reason as on the phone: the topics and the boards are now on the first screen.

---

## 4. The cut list

Every block the three audits inventoried is listed below with its verdict and where its content now lives, or why nothing is lost. IDs are the audits' own, prefixed by the audit number (1:, 2: or 3:). Audit 2 numbers its blocks per page, so its IDs carry a page prefix (`hub-`, `fl-`, `fd-`, `map-`, `fac-`, `tr-`, `pk-`, `sd-`, `out-`, `lo-`, `ts-`, `pkg-`, `cs-`). The verdicts are **Keep**, **Shorten**, **Collapse** (behind a tap), **Move**, **Merge**, **Replace** and **Remove**.

### 4.1 Audit 1: shell, home and national pages

**Shell**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 1:S1 | Alert strip | Keep, shorten | One line on the phone ("Example only"). The demo shows on the home page and `/notices` only (D1). Real alerts are unchanged on every page. |
| 1:S2 | Concept banner | Keep | Text unchanged. It is now the only honesty line up front. |
| 1:S3 | Utility links (Assistance, Corporate site, EN/BM, Display settings) | Move | Assistance goes to the Help menu (Assistance column) and the footer. Corporate goes to the footer's "Malaysia Airports" column. Display settings go to the Help menu, the footer and a phone Menu row. EN · BM stays in the banner. |
| 1:S4 | Logo | Keep | |
| 1:S5 | Main navigation (6 plain links) | Replace | Seven menus that open, naming every destination (2.2). |
| 1:S6 | Airport chooser | Keep | One behaviour everywhere (3.1). STOLports are collapsed inside it. |
| 1:S7 | Site search | Keep | Header icon labelled "Search the site", and the bottom bar. New quick links (3.1). |
| 1:S8 | My journey | Keep | |
| 1:S9 | Concierge button | Move | Help menu, search palette, footer and `/concierge`. The panel trims to 4 questions. |
| 1:S10 | Phone menu (1,525 px, 28 controls) | Replace | A two-level Menu: 690 px, 13 controls on level 1 (3.1). |
| 1:S11 | Bottom bar | Keep | |
| 1:S12 | Breadcrumbs and back links | Keep on detail pages; remove on airport pages | The local bar carries the airport and Sections. Back links stay on flight, outlet, topic, guide and article pages. |
| 1:S13 | Pause control | Keep where video stays | Home hero and the desktop airport hub. The 6 national section heroes go with their pages. |

**Footer**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 1:F1 | Logo and tagline | Keep the logo, remove the tagline | The tagline is marketing; there is nothing to act on. |
| 1:F2 | "What this prototype is" card | Remove | Concept banner, legal line, and "About this prototype" in the "About this site" column. |
| 1:F3 | Passengers column (6) | Expand | The columns Flights, Your plans, At the airport, Airports, Travel guides and Help (2.4). |
| 1:F4 | Company column (3) | Expand | The "Malaysia Airports" column lists all 10 corporate pages. |
| 1:F5 | Transparency and legal | Keep, trim | Becomes "About this site" with 5 links. The design system and the duplicate About and accessibility links go. |
| 1:F6 | Official contacts | Keep | The note shortens to the label "(group line)". |
| 1:F7 | Legal line with trademark credit | Keep | Unchanged (rule). |
| 1:F-phone | Phone footer layout (1,818 px) | Collapse | 8 tap-to-open headings, about 760 px. |

**Home**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 1:H1 | Hero | Shorten, change | The h1 becomes "What are you doing today?". The flight field stays, with the arrivals toggle merged in. The 6 section tiles become 4 task tiles. The eyebrow (marketing) goes. The "Departing now" card goes; the board preview is below. The credit moves to `/credits` (D3). |
| 1:H2a | Mode tabs (Departing, Arriving, Transiting, Meeting someone) | Replace | The tasks become the front door. Each opens its own page with its own tiles, not a reorder of the same 6 tiles (the audit's objection). |
| 1:H2b | Operational notice card | Remove | Alert strip for critical items, the hub status line for notices in effect, and Travel notices (Help menu, hub list row, footer). |
| 1:H2c | "Getting to the airport" and "Terminal guidance" cards | Remove | Departing › Getting here; the Check-in tile ("Terminal 1: Level 5"); Help › Terminals and finding your way. |
| 1:H2d | "Services at KLIA now: status not available" | Remove | It said nothing. The hub status line appears only when something is in effect. |
| 1:H3 | Flight board preview | Shorten | 5 rows, one Demo line, "All flights ›". |
| 1:H4 | "Discover Malaysia" | Remove | Marketing. The airport cards become the "Your airport" block and `/airports`. The KLIA T1, T2 and Subang cards are in the chooser and `/airports`. The statistics are on `/corporate/network`. The maps are in `/airports` "Show on a map". |
| 1:H5 | "Your journey, step by step" | Remove | The legend goes to About this prototype `#labels`. The sample timeline is replaced by the real one on every flight detail. "Save a flight" lives in Departing › Your flight and My journey. |
| 1:H6 | "Ask in your own words" (concierge) | Remove | Help menu, search palette, footer, `/concierge`. |
| 1:H7 | Shop and dine section | Remove | Departing › Shops and food, Meeting › Food while you wait, the Airports menu. The filter chips live in the directory. |

**National section template (7 pages)**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 1:N1 | Video or photo hero, picker, helper sentence, visible video description, credit | Remove | Six of the pages redirect. `/flights` keeps a plain h1. Video descriptions stay as accessible text wherever video remains. Credits go to `/credits`. |
| 1:N1b | Demo note on `/flights` | Remove | The page shows no flights; search results carry their own label. |
| 1:N2 | "Ready now" airport tiles | Move | `/airports` "By section", the Airports menu, and the task menus (which list airports with hubs). |
| 1:N3 | Coming-soon panel with map and chips (1,412 to 1,968 px) | Remove | `/airports` lists every airport with its badge. The map is in "Show on a map". Each coming-soon page is reachable from the Sections panel's last line. |
| 1:N4 | "Why some airports are coming soon" | Remove | About this prototype. |
| 1:N-pages | `/flights`, `/map`, `/facilities`, `/transport`, `/parking`, `/shop-dine`, `/lounges` | `/flights` kept, the rest redirect | `/flights` becomes Find a flight. The others redirect (308) to `/airports#…` (2.6). |

**`/airports` and `/airports/not-published`**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 1:A1 | Header | Keep | The eyebrow goes. |
| 1:A2 | International airport cards | Keep | As "Main airports" (7). |
| 1:A3 | Map figure | Collapse | Behind "Show on a map". This is its only home. |
| 1:A4 | "Start with" | Remove | It repeated the KLIA card and the chooser. |
| 1:A5 | Filters and legend | Move, merge | The search sits under the h1. State and type become one Filter. The legend becomes the badges themselves. |
| 1:A6 | Domestic airports | Keep | |
| 1:A7 | STOLports | Collapse | "STOLports (17)". |
| 1:NP | `/airports/not-published` | Keep | The redirect is unchanged. |

**Search, Concierge, My journey and Offline pages, and the overlays**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 1:SR1 | Search header | Keep | One shorter line. |
| 1:SR2 | Search field and empty state | Keep | The empty state shows the 8 quick links. |
| 1:CN1 | Concierge header | Keep | |
| 1:CN2 | Assurance and setup | Shorten | One line plus "How answers are put together ⌄". |
| 1:CN3 | Ask field | Keep | |
| 1:CN4 | "Try asking" (11) | Shorten | 4 questions, then "More questions ⌄". |
| 1:CN5 | Legend | Move | Inside "How answers are put together". |
| 1:CN6 | "Speak to Malaysia Airports" | Shorten | "Contact Malaysia Airports ›" to the one contact page. The sources disclosure goes. |
| 1:CN7 | "Your privacy" | Remove | It was said twice; it stays in the disclosure. |
| 1:JR1 | Journey header | Keep | |
| 1:JR2 | Explainer card | Shorten | One sentence and "Find a flight ›". |
| 1:JR3 | Flight search | Keep | |
| 1:JR4 | Where I parked | Keep | |
| 1:JR5 | Saved places | Collapse | One line while empty. |
| 1:JR6 | "Saved on this device only" note | Keep | |
| 1:OF1 | Offline header | Shorten | One-line lead. |
| 1:OF2 | Your connection | Shorten | The two lists merge into one. |
| 1:OF3 | Before you lose signal | Keep | 4 rows. The page gains a footer link, its first. |
| 1:OV | Chooser dialog, search palette, concierge panel, display panel | Keep | 3.1 |

### 4.2 Audit 2: airport hub and sections

**Airport chrome**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 2:C1 | Alert strip | Keep, shorten | As 1:S1. |
| 2:C2 | Prototype bar | Keep | Utility links move (1:S3). |
| 2:C3 | Site header | Replace | 2.2. It scrolls away on airport pages. The 4 links that repeated the tabs go with the tabs. |
| 2:C4 | Airport band | Keep, merge | Merged into the local bar (2.3). |
| 2:C5 | Section tabs (9 pills) | Remove | The Sections panel on every airport page at every width, and the hub's "Everything at KLIA" list. |
| 2:C6 | Phone Sections panel | Keep, extend | Adds a tasks row. Appears on every airport page, including the hub and the flight detail, and on desktop. |
| 2:C7 | Photo band and credit | Remove | The hub keeps one hero image. Credits go to `/credits`. |
| 2:C8 | Page eyebrow | Remove | One naming scheme: section names everywhere. |
| 2:C9 | "What we have not verified" blocks | Move | One end line to About this prototype `#gaps`, and the footer. |
| 2:C10 | Footer | As 1:F | |
| 2:C11 | Bottom bar | Keep | |

**KLIA hub**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 2:hub-1 | Hero | Shorten | Name, clock and terminal. A status line only for notices in effect. No eyebrow. A still photo on the phone, video on desktop. |
| 2:hub-2 | Find a flight | Keep | One field, no toggle, no "Try" chips. |
| 2:hub-3 | Tab strip | Remove | Sections panel and "Everything at KLIA". |
| 2:hub-4 | At a glance (4 tiles) | Merge | Into "Everything at KLIA", one fact per row. |
| 2:hub-5 | Services now | Remove | The queue estimates (Demo) stay on the flight detail. Any service with a notice in effect appears in the status line. |
| 2:hub-6 | Notices for KLIA | Collapse | The status line, plus a "Travel notices" row with its count. |
| 2:hub-7 | Explore KLIA (4 photo tiles) | Remove | The list replaces it. One photo is enough on the page. |
| 2:hub-8 | "What do you need at KLIA?" (4 task radios) | Replace | 4 task tiles, each opening its own hub. |
| 2:hub-9 | Departures preview | Remove | The Flights row, the field, Departing › Your flight, the home preview. |
| 2:hub-10 | Services you can book (Fast Track, twice) | Move | The Facilities "Fast Track" kind, one line in "About KLIA", the flight detail step. |
| 2:hub-11 | Key facts | Collapse | Into "About KLIA". |
| 2:hub-12 | Official contacts (5 cards) | Shorten | "About KLIA" shows the group line, chat and "All contacts ›". The 5 cards are on `/help/contact`. |

**Flights board**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 2:fl-1 | Airport band | Replace | The local bar. |
| 2:fl-2 | Heading | Keep | The desktop shows the h1 only. |
| 2:fl-3 | Departures / Arrivals | Keep | |
| 2:fl-4 | Search, status chips, Pause | Shorten | Search stays. The chips go into Filter. Pause becomes an icon in the board header. |
| 2:fl-5 | Demo strip | Keep | One line. |
| 2:fl-6 | Board header and quiet-night note | Shorten | Date, "Updated" and Earlier. |
| 2:fl-7 | Rows | Keep | Round 14 board. |
| 2:fl-8 | Board footer | Keep | |

**Flight detail**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 2:fd-1 | Back link or breadcrumb | Keep | Adds Sections. |
| 2:fd-2 | Title | Keep | |
| 2:fd-3 | Your next step | Shorten | One sentence and "See this step". Fast Track appears only as a step. |
| 2:fd-4 | Flight status card | Keep | Aircraft moves into the check-in counters disclosure. |
| 2:fd-5 | Actions | Shorten | Save, Follow and More (Share, Calendar). The "My needs" button goes. |
| 2:fd-6 | My needs | Collapse | "Personalise these steps". |
| 2:fd-7 | Steps | Shorten | The next 2 steps open, the rest as titles. Tags stay on every step (round 14 rule). Info boxes move inside their step. The steps share names and targets with the Departing hub. |
| 2:fd-8 | If your flight is delayed or cancelled | Shorten | One line and one link. |
| 2:fd-9 | "AirAsia at KLIA" | Remove | It repeated step 1. |

**Terminal map**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 2:map-1 | Airport band | Replace | The local bar. Its terminal control is hidden on this page, because the map has its own. |
| 2:map-2 | Title and terminal | Keep | |
| 2:map-3 | Map viewer | Keep | |
| 2:map-4 | Key | Collapse | A "Key" button. |
| 2:map-5 | List of places | Keep | The phone sheet stays. On desktop it becomes a fixed-height panel. |
| 2:map-6 | Search this map | Move | Into the map bar. |
| 2:map-7 | Directions | Collapse | Opens on "Route here". |
| 2:map-8 | "Published, without a position on the plan" (4,133 px) | Move | Into the list as a "Not drawn on the plan (13)" filter, each row with name and published location. The Facilities kinds also list these places. |
| 2:map-9 | About this map and legend | Shorten | One line, the official map link and one sources line. The legend goes to `#labels`. |

**Facilities**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 2:fac-1 | Intro | Shorten | No eyebrow. |
| 2:fac-2 | Photo band | Remove | |
| 2:fac-3 | Most looked for | Merge | The first group of the one list. |
| 2:fac-4 | Filter button | Remove | The list of about 18 kinds is short, and the map searches places. |
| 2:fac-5 | 22 facility cards | Merge | Into the list of kinds. Lounge and hotel go to the Lounges link row. |
| 2:fac-6 | "Not published yet" (toilets) | Shorten | One row: "Toilets: ask at an information counter". |
| 2:fac-7 | Services Malaysia Airports lists (78) | Keep | This is the single list pattern. |
| 2:fac-8 | Not in this directory | Move | As 2:C9. |

**Transport**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 2:tr-1 | Intro and desktop chips | Shorten | The h1 only. "Between the terminals" is a section below, and Parking is linked by "Driving?". |
| 2:tr-2 | Photo band | Remove | |
| 2:tr-3 | Answer card | Keep | The last line goes. |
| 2:tr-4 | Scam warning (432 px, plus copies in the cards) | Shorten | One line with "Scam alerts ›". The copies in the cards go. |
| 2:tr-5 | Compare your options | Shorten | Rows with disclosures. The destination select stays. "What matters most" becomes Sort. |
| 2:tr-6 | Not covered here yet | Shorten | "Driving? Parking at KLIA ›". Car rental goes to `#gaps`. |
| 2:tr-7 | Between the terminals | Keep | Here only (the canonical copy), shortened. |
| 2:tr-8 | Inside the terminal (Aerotrain) | Shorten | One row. |
| 2:tr-9 | What we have not verified | Move | As 2:C9. |

**Parking**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 2:pk-1 | Intro and chips | Keep | The chips stay; the eyebrow goes. |
| 2:pk-2 | Photo band | Remove | |
| 2:pk-3 | Prices at a glance | Keep | It is the answer. One "rates not verified" note for the whole table. Space (Demo) and the way to the terminal fold in. |
| 2:pk-4 | Estimate your stay | Collapse | A sheet opened from its chip. |
| 2:pk-5 | Car park cards | Remove | Space, access and rates fold into the table. |
| 2:pk-6 | Where I parked | Collapse | A sheet, and also on My journey. |
| 2:pk-7 | What we have not verified | Move | As 2:C9. |

**Shops and food, and the outlet page**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 2:sd-1 | Intro | Shorten | |
| 2:sd-2 | Photo band | Remove | |
| 2:sd-3 | At a glance | Remove | Same counts as the filter. One count (214) everywhere. |
| 2:sd-4 | Directory (214 tiles) | Keep, render 24 at first | Then on demand. Terminal and sort go into Filters. |
| 2:sd-5 | What the sources tell us | Move | About this prototype, "Coverage". |
| 2:out-1 | Back link | Keep | |
| 2:out-2 | Title | Keep | |
| 2:out-3 | Logo plate | Shorten | 120 px. |
| 2:out-4 | Description | Shorten | 2 lines. The tag stays (round 14 rule). |
| 2:out-5 | Actions | Keep | The device note moves into My journey. |
| 2:out-6 | Details | Shorten | Where and Hours. The "Not published" rows and the repeated side of security go. |
| 2:out-7 | Sources (open by default) | Collapse | |
| 2:out-8 | More in this category | Keep | One row. |

**Lounges**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 2:lo-1 | Intro | Shorten | |
| 2:lo-2 | Photo band | Remove | |
| 2:lo-3 | At a glance | Remove | The group headings carry the counts. |
| 2:lo-4 | T1 after security (6 cards) | Keep | As the single list of directory tiles, with details in a sheet. The 2 "not published" lines per card become one line at the top. |
| 2:lo-5 | T1, location not confirmed (2) | Shorten | 2 rows. |
| 2:lo-6 | T2 after security | Keep | |
| 2:lo-7 | "Lounges and rest Malaysia Airports lists" (the duplicate) | Merge, remove | Its 2 extra names join the list. |
| 2:lo-8 | Rest airside or landside? | Move | `/transiting` (general) and the Transiting at KLIA tile. |
| 2:lo-9 | Not listed here | Move | As 2:C9. |

**Transit (it becomes "Transiting at KLIA")**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 2:ts-1 | Intro | Shorten | h1 "Transiting at KLIA". |
| 2:ts-2 | Photo band | Remove | |
| 2:ts-3 | Plan your connection | Keep | The top summary goes. |
| 2:ts-4 | Your plan | Shorten | Verdict, 3 steps and the confirm line. The status box goes (no status is known). The estimate method moves into a disclosure. |
| 2:ts-5 | Changing terminals at KLIA (identical to Transport) | Remove | A tile, and one plan line, link to Transport `#between-the-terminals`. |
| 2:ts-6 | With a long layover | Shorten | Two tiles: Long layover (to Lounges) and Leaving the airport (to the immigration guide). |
| 2:ts-7 | If your first flight is late | Shorten | A tile to `/help/flights`. |
| 2:ts-8 | Legend | Remove | `#labels`. |

**Penang, Kota Kinabalu and Pangkor**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 2:pen-hub | Penang hub | As KLIA (3.4.2) | The "Coming soon" Explore tile goes. Key facts and contacts go into "About Penang". |
| 2:pen-map | Penang map: unplaced list (6,262 px, 58 %) | Move | As 2:map-8. |
| 2:pen-facilities | Penang facilities | Merge | As 2:fac. |
| 2:pen-transport | Penang transport | Shorten | As 2:tr. |
| 2:pen-parking | Penang parking | As 2:pk | |
| 2:pen-lounges | Penang lounges and the explainer (17 % of the page) | Shorten | The explainer moves to `/transiting`. The list stays. |
| 2:pen-transit | Penang transit (2,247 px of generic content) | Shorten | One honest line, "Connecting at KLIA? ›" and "If your first flight is late ›". The generic blocks go to `/transiting`. The legend goes. |
| 2:pen-shops | Penang shops (coming soon) | Replace | The one empty state (3.5). |
| 2:pen-flights | Penang flights | Keep | |
| 2:bki-hub | Kota Kinabalu hub | As Penang | |
| 2:bki-map | Kota Kinabalu map empty state | Keep | The model for every coming-soon page. |
| 2:pkg-1 | Pangkor hero | Keep | |
| 2:pkg-2 | Tabs (8 of 9 to placeholders) | Remove | The Sections panel's one line. |
| 2:pkg-3 | "0 notices" block | Remove when empty | Footer and Help menu. |
| 2:pkg-4 | Limited information in this prototype | Keep | One sentence. |
| 2:pkg-5 | Explore Pangkor (4 "Coming soon" tiles) | Remove | The Sections panel's one line. |
| 2:pkg-6 | Empty 112 px section | Remove | A bug fix. |
| 2:pkg-7 | Key facts | Shorten | The code (with its Estimated tag) and the location. Unverified fields go. |
| 2:pkg-8 | Official contacts | Shorten | "Where to check today" (3 rows). |

**Coming-soon section page**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 2:cs-1 | Airport band | Replace | The local bar. |
| 2:cs-2 | Coming-soon hero with photo and caption | Shorten | The h1 and one sentence, no photo. |
| 2:cs-3 | Not here yet | Remove | It repeated the hero. |
| 2:cs-4 | What this page will show (promises) | Remove | Roadmap copy, not for passengers. About this prototype's "What production would need" covers the integrations. |
| 2:cs-5 | Ready now for this airport | Remove | The Sections panel lists what is ready. |
| 2:cs-6 | Where this page is ready (photo cards) | Shorten | "Ready at: …" as one line. |
| 2:cs-7 | Where to check today | Keep | |

### 4.3 Audit 3: help, guides, notices, corporate, about and legal

**Help centre, topic pages and contact**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 3:HC1 | Help hero | Keep | One-line lead. The phone back link goes. |
| 3:HC2 | Call card (2 numbers) | Shorten | One row with the group line and "All contacts ›". The second number is on the contact page. |
| 3:HC3 | Search help | Move | Directly under the h1. |
| 3:HC4 | Common questions (6) | Keep | Below the topics. |
| 3:HC5 | Scam alert card | Remove | The Scam alerts topic row. |
| 3:HC6 | Browse by topic (11 tiles, 2,923 px) | Move, shorten | The first block, as 9 compact rows. About this site, Privacy and Accessibility fold into their pages (redirects, 2.6). |
| 3:HC7 | Who handles what | Remove | Each topic's answers say who handles it. |
| 3:HC8 | If it is not resolved | Move | `/help/feedback`. |
| 3:HC9 | Full contact list | Remove | `/help/contact`, the one contact page. |
| 3:HC10 | Official pages (5 links) | Move | Each into its topic. |
| 3:HC11 | Legend | Remove | `#labels`, linked from each sources line. |
| 3:T1 | Topic hero | Keep | No eyebrow. |
| 3:T2 | Who handles what (topic) | Merge | Into the answers. |
| 3:T3 | Questions and answers | Keep | |
| 3:T4 | Related pages | Keep | One line. |
| 3:T5 | Legend | Remove | `#labels`. |
| 3:T6 | Still need help? | Remove | Help menu and footer contacts. |
| 3:T7 | Other help topics | Collapse | "All help topics (8)". |
| 3:C1 | Contact hero | Keep | |
| 3:C2 | Channels (5 cards) | Keep, extend | The one contact page. Adds the feedback site and the corporate office. The repeated h2 and the 3 "Hours and scope not published" lines go. |
| 3:C3 | Single question | Remove | Its answer repeated the channels. |
| 3:C4 | Official pages | Move | Into the channels. |
| 3:C5 | Legend | Remove | |
| 3:C6 | Still need help? (circular) | Remove | |
| 3:C7 | Other help topics | Collapse | |

**Travel guides (renamed from "Plan your journey")**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 3:G1 | Guides hero (moving photo, Pause, credit) | Shorten | No photo and no Pause. The credit goes to `/credits` (the CC0 credit needs none). |
| 3:G2 | Scope chips | Remove | 12 compact tiles are easy to scan. |
| 3:G3 | Before you fly (5 cards, ~480 px each) | Shorten | Compact equal tiles. |
| 3:G4 | Borders and arriving (2) | Shorten | Compact equal tiles. |
| 3:G5 | Extra needs (4) | Shorten | Compact equal tiles. Also linked from Assistance. |
| 3:G6 | Changing planes at KLIA | Keep | The 12th tile, to Transiting at KLIA. |
| 3:G7 | "Your own timeline" promo | Remove | The bar's Journey and the header bookmark. |
| 3:G8 | "Something gone wrong?" promo | Remove | The Help menu. |
| 3:G9 | Legend | Remove | |
| 3:D1 | Departing guide hero | Shorten | No photo on the phone. "Checked …" moves to the sources line. Adds "For your airport: Departing from KLIA › …". |
| 3:D2 | On this page (3 chips) | Remove | Three sections need no jump list. |
| 3:D3 | Before you leave home | Keep | Tags kept. |
| 3:D4 | At the airport | Keep | Tags kept. |
| 3:D5 | At specific airports (11 notes, 4,530 px) | Merge, move, collapse | The 4 KLIA notes that repeat D4 merge into those steps. The 2 parking notes move to the parking pages. The rest collapse by airport. |
| 3:D6 | Where this guide comes from | Keep | The single sources list, with the Checked date. |
| 3:D7 | Related guides (1,788 px) | Shorten | 3 text links. |
| 3:D8 | Legend | Remove | |
| 3:S1 | Security guide hero | Shorten | "Applies to" said once. |
| 3:S2 | On this page | Remove | |
| 3:S3 | Liquids, aerosols and gels | Keep | "Applies to: International flights" said once, under the heading. |
| 3:S4 | Power banks | Keep | |
| 3:S5 | At the checkpoint | Keep | |
| 3:S6 | Where this guide comes from | Keep | |
| 3:S7 | Related guides | Shorten | 3 links. |
| 3:S8 | Legend | Remove | |

**Notices**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 3:NO1 | Notices hero | Keep | Shorter lead. |
| 3:NO2 | Notice status counts | Remove | The list itself. |
| 3:NO3 | Example of a critical alert | Shorten, move | 2 lines with the Demo tag, after the real notices. |
| 3:NO4 | Filters | Remove until there are more than 10 notices | There are 6. |
| 3:NO5 | Notices list | Keep, move up | "Flight information on this site is simulated" leaves the list (the boards label themselves). The ended notice goes under "Past notices". |
| 3:NO6 | Legend | Remove | |

**Corporate, shared blocks and overview**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 3:CS-nav | Corporate sub-navigation (scrolls away) | Keep, change | A sticky local bar with a Sections panel (3.8). |
| 3:CS-card | "An independent concept …" card, ×24 | Remove | Concept banner and footer legal line. "Official corporate website ↗" is the last line of the corporate Sections panel. |
| 3:CS-eyebrow | "Malaysia Airports corporate" eyebrow | Remove | The local bar names the area. |
| 3:CO1 | Overview hero (moving photo, Pause) | Shorten | A still image and one line. The credit goes to `/credits`. |
| 3:CO2 | In numbers (4 stat cards) | Remove | `/corporate/network` and the media centre. |
| 3:CO3 | Vision and brand promise | Remove | `/corporate/about`. |
| 3:CO4 | Who leads | Remove | The Leadership tile. |
| 3:CO5 | Explore the company (9 tiles at y = 3,422) | Move, shorten | Directly under the hero, as compact tiles. |
| 3:CO6 | Latest news | Shorten | 3 rows. |
| 3:CO7 | "Travelling?" card | Remove | The logo and the whole passenger navigation. |
| 3:CO8 | Disclaimer card | Remove | |

**Corporate section pages**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 3:AB1 | About: hero | Shorten | |
| 3:AB2 | About: jump chips | Shorten | 5, sticky. |
| 3:AB3 | About: history and milestones | Collapse | Latest 4; the rest collapsed on desktop too. The "Before 1992" box becomes the official-site link in the sources line. |
| 3:AB4 | About: what Malaysia Airports does | Keep | Shortened. |
| 3:AB5 | About: ownership (8 rows) | Shorten | 3 rows plus "Privatisation details ⌄". |
| 3:AB6 | About: leadership | Remove | One link. |
| 3:AB7 | About: vision and brand promise | Keep | Its only home. |
| 3:AB8 | About: group companies | Collapse | At every width. |
| 3:AB9 | About: Operating Agreements | Collapse | At every width. |
| 3:AB10 | About: recognition | Collapse | At every width. |
| 3:AB11 | About: disclaimer card | Remove | |
| 3:BU1 | Business: hero | Shorten | |
| 3:BU2 | Business: vendor scam warning | Keep | 2 lines. |
| 3:BU3 | Business: 7 areas | Shorten | Tiles. The 7 "Dedicated channel: Not published" rows and the 2 "Nothing further is published" entries go; they give the visitor nothing to act on. |
| 3:BU4 | Business: start a conversation | Shorten | "Talk to us: Contact ›". |
| 3:BU5 | Business: disclaimer card | Remove | |
| 3:CA1 | Careers: hero | Keep | |
| 3:CA2 | Careers: portal card | Keep | |
| 3:CA3 | Careers: leaders on the portal | Remove | The Leadership page. |
| 3:CA4 | Careers: graduates ("Not published") | Remove | The portal covers it. |
| 3:CA5 | Careers: apply safely | Shorten | One line in CA2. |
| 3:CA6 | Careers: disclaimer card | Remove | |
| 3:CC1 | Corporate contact: hero | Merge | `/help/contact`. |
| 3:CC2 | Corporate contact: channels | Merge | Its 6th channel joins the one page. |
| 3:CC3 | Corporate contact: corporate office | Keep | On the merged page, `#corporate-office`. |
| 3:CC4 | Corporate contact: other enquiries | Shorten | The media box goes (nothing published) and the help card goes. Investors stays as one line. |
| 3:CC5 | Corporate contact: disclaimer card | Remove | |
| 3:GO1 | Governance: hero | Keep | |
| 3:GO2 | Governance: 6 cards | Shorten | Whistleblowing and Anti-bribery stay. Ownership and Agreements become two links. Privacy goes to the footer, Scams to Help › Scam alerts. |
| 3:GO3 | Governance: annual reports (38 links) | Collapse | 2023 open, "Earlier years ⌄". |
| 3:GO4 | Governance: company registration number | Move | One row in About's ownership facts. |
| 3:GO5 | Governance: disclaimer card | Remove | |
| 3:LE1 | Leadership: hero and chips | Keep | The chips become the tabs Board and Management. |
| 3:LE2 | Leadership: Board of Directors | Keep | The source note becomes one line at the end. |
| 3:LE3 | Leadership: board committees | Collapse | |
| 3:LE4 | Leadership: management team | Keep | The second tab. |
| 3:LE5 | Leadership: disclaimer card | Remove | |
| 3:NW1 | Our airports: hero | Shorten | |
| 3:NW2 | Our airports: how the network is organised | Shorten | The stat cards become one sentence. |
| 3:NW3 | Our airports: how busy | Keep | Here only, as one row. |
| 3:NW4 | Our airports: building the network | Keep | Flattened. |
| 3:NW5 | Our airports: disclaimer card | Remove | |
| 3:ME1 | Media centre: hero and chips | Shorten | One line. The chips go, because statistics now sit below the news. |
| 3:ME2 | Media centre: traffic statistics | Move, collapse | Below the news: latest 3, then "All ⌄". |
| 3:ME3 | Media centre: news cards (474 px each) | Shorten | Rows. Summaries, labels and sources stay on the articles. |
| 3:ME4 | Media centre: disclaimer card | Remove | |
| 3:AR1 | Article: header and body | Keep | |
| 3:AR2 | Article: airports in this story | Keep | The second back link goes. |
| 3:AR3 | Article: sources (open) | Collapse | |
| 3:AR4 | Article: more news | Shorten | 3 links. |
| 3:AR5 | Article: disclaimer card | Remove | |
| 3:SU1 | Sustainability: hero | Keep | |
| 3:SU2 | Sustainability: targets | Keep | One sources line. |
| 3:SU3 | Sustainability: carbon accreditation | Keep | The "not published" box goes. |
| 3:SU4 | Sustainability: news cards | Replace | One link. |
| 3:SU5 | Sustainability: disclaimer card | Remove | |

**About this prototype, accessibility, credits, privacy, terms and the design system**

| ID | Block | Verdict | Where it lives now, or why nothing is lost |
|---|---|---|---|
| 3:AP1 | About this prototype: hero | Keep | |
| 3:AP2 | Jump chips | Shorten | 5, sticky. |
| 3:AP3 | What this is, and is not | Keep | |
| 3:AP4 | Real and demonstration data table | Keep | |
| 3:AP5 | How facts were sourced, and the four labels | Keep | The single home of the label definitions (`#labels`). |
| 3:AP6 | What we have not verified, airport by airport (4,913 px) | Collapse | 6 disclosures. They also take in the gap lines from the section pages (`#gaps`). |
| 3:AP7 | What production would need | Keep | Adds the privacy intentions from `/privacy`. |
| 3:AP8 | Accessibility and performance targets | Move | The accessibility statement page. |
| 3:AP9 | Known limitations | Shorten | Bullets. |
| 3:AC1 | Accessibility: hero and chips | Keep | 4 chips. |
| 3:AC2 | Ask for assistance | Keep | The 4 contact cards become one link. My needs moves to My journey. |
| 3:AC3 | Hidden disabilities | Shorten | 2 lines and the guide link. |
| 3:AC4 | Accessible facilities | Keep | |
| 3:AC5 | Not published yet (word for word on About this prototype) | Remove | It stays on About this prototype `#gaps`. |
| 3:AC6 | Settings for this site | Keep | |
| 3:AC7 | Accessibility statement (2,440 px) | Move | `/accessibility/statement`. |
| 3:AC8 | Legend | Remove | |
| 3:CR | Photo credits (34,573 px) | Collapse | Each group behind its heading and count. The full licence text stays. Footer only. |
| 3:PR1 | Privacy: hero and chips | Keep | 4 chips. |
| 3:PR2 | Privacy: in short | Shorten | 4 bullets. |
| 3:PR3 | Privacy: storage keys | Collapse | |
| 3:PR4 | Privacy: what the concierge sends | Shorten | 3 lines. |
| 3:PR5 | Privacy: measurement and its toggle | Keep | The text is shortened. |
| 3:PR6 | Privacy: clear your data | Keep | |
| 3:PR7 | Privacy: production intentions | Move | About this prototype. The link to Malaysia Airports' own notice stays. |
| 3:TE | Terms | Keep | No card frame. |
| 3:DS | Design system footer link | Remove | One link on About this prototype. The page stays at its URL, `noindex`. |

### 4.4 Small print: every kind the audits counted

| Kind | Today | After |
|---|---|---|
| Concept banner | Every page | **Kept**, unchanged (rule). |
| Demo alert example with Demo tag | Every page, 57 px on phones | Home and `/notices` only (D1), one line. Real alerts on every page. |
| Footer "What this prototype is" card | Every page | Removed. The legal line with the trademark credit stays. |
| Corporate disclaimer card | 24 pages | Removed. |
| Demo / Demonstration data labels | Up to 5 on the KLIA hub and 6 on the home page | **One per simulated surface**: the board (the home preview, every board, and every scrolled view of it, as round 14 requires), the flight status card, the queue estimates on the flight detail, the car-park "Space now" column, and a saved flight shown on a tile. |
| Provenance tags (Official, Estimated, Suggestion) | About 180 in audit 3's pages; 3 to 23 per airport section | **Kept on every fact and step** (rule). Gone from teasers, legends and list rows, because tiles show only Official facts or say "(estimate)" in words. |
| "N sources" toggles | 211 in audit 3's pages; up to 14 per airport section | One per section or page, listing every source with its date. |
| "As of" and "Checked" dates | About 60 on corporate pages, plus one per card | Inside the sources disclosure, or one "Figures as of …" line where the dates match. |
| "How to read this guidance" and other legends | About 26 copies | One, at About this prototype `#labels`. Each sources disclosure links to it. |
| "Not published" lines | 33 Facilities, 29 Lounges, 16 Parking, 12 Transport, 10 KLIA map, 40 Penang map, 33 in audit 3's pages | Only where it says whom to ask (one line per kind or per page). The rest move to `#gaps`. |
| Photo and video credits on heroes and bands | Home, 7 national heroes, 6 section bands, 6 heroes in audit 3's pages | Move to `/credits` (D3). The CC0 credit is dropped, as CC0 needs none. |
| Visible video descriptions | 7 national heroes | Gone with the pages. Kept as accessible text wherever video remains. |
| Eyebrows | Most pages | Removed. |
| Helper lines ("We will take you straight there…", "Searching departures across 21 airports", "Refreshes every 30 seconds", "A preview of the next 8 flights") | Home and section pages | Removed. |
| "Official unless marked otherwise" | 6 airport pages | Moved into the sources line. |
| "This prototype …" sentences inside content | 4 or more | Kept only where the action would otherwise look real: careers ("apply on the official portal") and the concierge privacy line. |
| Leadership source notes | 2 | One line at the end. |

### 4.5 Completeness check: every page stays reachable

| Pages (English; Malay mirrors them) | How many | Reached after the change from |
|---|---:|---|
| Home | 1 | logo, bottom bar |
| National task pages (new) | 4 | home tiles and task menus when no airport is chosen; palette quick links |
| Find a flight (`/flights`) | 1 | Flights menu, home field, bottom bar with no airport, footer |
| Airport index (`/airports`) | 1 | Airports menu, chooser, home "Your airport", footer |
| Six national section URLs | 6 | Redirect to `/airports#…`. That content ("which airports have it") is in "By section". |
| `/airports/not-published` | 1 | Redirect (unchanged) |
| Airport hubs | 39 | chooser, Airports menu, `/airports`, the local bar's name, home "Your airport" |
| Airport task hubs (new) | 9 (KUL, PEN, BKI × 3) | home tiles, task menus, the Sections panel's tasks row, hub tiles |
| Transit pages (Transiting hubs) | 6 | Transiting menu, `/transiting`, hub tiles, Sections panel |
| Flight boards and flight details | 21 boards plus the details | bottom bar, Flights menu, Find a flight, Departing › Your flight, hub list, search |
| Terminal maps | 2 | task tiles, Airports menu, Sections, hub list, `/airports#terminal-maps`, footer |
| Facilities, Transport, Parking, Lounges | 3 each | the same set of routes |
| Shops and food, and 8 outlet pages | 1 + 8 | task tiles, Airports menu, Sections, hub list; outlets from the directory, the map and search |
| Coming-soon section pages | all other airport and section pairs | the last line of the Sections panel; the old URLs |
| Notices | 1 | Help menu, alert Details (home), hub list row, footer |
| Help centre and 8 topics | 1 + 8 | Help menu (every topic by name), footer, help centre |
| Help topics folded in (about-this-site, privacy, accessibility) | 3 | Redirect to their pages |
| Contact | 1 | Help menu, help centre, hub "About", Assistance, footer; `/corporate/contact` redirects here |
| Travel guides and 11 guides | 1 + 11 | Help menu, task menus (each guide by name), task tiles, footer (each by name) |
| Assistance and accessibility; statement (new) | 1 + 1 | Help menu, task tiles, footer |
| Search results, Concierge, My journey, Offline | 4 | palette; Help menu and palette; bottom bar and bookmark; footer (Offline's first link) |
| About this prototype, Privacy, Terms, Photo credits | 4 | banner (About), footer |
| Corporate overview, 9 sections (8 pages; contact redirects), media centre, 14 articles | 1 + 8 + 14 | footer (all 10 by name), the corporate local bar, the media centre |
| Design system | 1 | one link on About this prototype; direct URL |

Nothing a passenger needs becomes unreachable. Content is deleted outright only in three cases: copies of something kept elsewhere, statements of absence that give no action, and promotions of pages that are already in the navigation.

---

## 5. What stays from round 14, and how it fits

| Round 14 decision | Stays | How it fits round 15 |
|---|---|---|
| **Typography.** System font first, then Inter; Apple-like scale (semibold headings, 17 px body, 14 px secondary, 12 px caption); at most 8 steps per page | Yes, unchanged | The shell uses existing steps: navigation 14 px at weight 500 (as measured), panel column 1 at the 21 px step, task tile titles at 17 px semibold, tile answers at 14 px. Hub and home h1s use the display step. No new steps. |
| **No ornaments** | Yes | Space and type weight carry the hierarchy. Removing eyebrows (2: C8) finishes the job round 14 started. |
| **Alert strip.** Server-rendered, above the banner, red-tinted, "Details ›", never clamped, not dismissible | Yes, for every real alert | Two changes, both about the demonstration only: it shows on the home page and `/notices` (D1), and its phone text is "Example only" so it fits one line. |
| **Proportion.** Equal boxes, reserved `lh` slots, `grid-auto-rows: 1fr`, fixed media ratios | Yes, in every grid | It now governs the task tiles, the hub index tiles, guide tiles, corporate tiles, logo tiles and the "Main airports" tiles. One amendment (D2): **one-column lists on a phone are not forced to equal height** (3: finding 7: 394 px airport notes, 474 px news cards). Task tiles keep their reserved slots at every width, so the grid can reflow without the tiles changing size. |
| **Flights board.** One DOM row per flight, airline plates, seamless scroll, hour dividers, frozen order, "Show more" | Yes, on every flights page | The home page shows a 5-row preview of the same row (round 14 F-11). Find a flight results use the same row. The hub's preview goes, because the home page and the board itself carry it. |
| **Logos.** Airline marks on white plates, shop marks in one ink, credited | Yes | Unchanged. They are now seen first on the home preview and on the shops page. |
| **Shops directory.** Logo wall: 3:2 tiles, A–Z bar and groups, filters, search; lounges use the same tile | Yes | The first view renders 24 tiles, and letters render on demand (32,109 px down to about 4,000 px at first view). Lounges use the same tile, with details in a sheet. |
| **Motion.** `motion@14.14.0` in `src/lib/motion`; Reveal below the fold; LazyMotion on the board and directory; both reduced-motion settings make everything static | Yes | The menu panels and the phone Menu's level 2 use **CSS transitions only** (opacity and an 8 px slide, at most 200 ms), so the header gains no JavaScript. Both reduced-motion settings make them instant. First-screen task tiles are never hidden for a reveal, per round 14's rule that nothing in view at first paint may be hidden. |
| **Concept banner** text and minimum size, provenance tags, Demo labels, both languages, WCAG 2.2 AA, performance budgets, static-shell rules | Yes, all of them | See section 6. |

---

## 6. Risks

### 6.1 Accessibility (WCAG 2.2 AA)

- **Menus.**
  - Each label is a disclosure button with `aria-expanded` and `aria-controls`, and its panel is a labelled region of plain links. There is no `role="menu"` and no focus trap.
  - Escape closes a panel and returns focus to its button. A panel opened by hover stays while the pointer is over it, closes on Escape and does not cover the focused element (1.4.13, 2.4.11).
  - **Test:** keyboard only, a screen reader in both languages, and a touch screen at desktop width.
- **A sticky local bar instead of a sticky header** on airport and corporate pages. `scroll-padding-top` must match the sticky bar on each page type, so that anchors (`#between-the-terminals`, `#labels`) and focused elements land below it (2.4.11). The airport bar is a `<nav aria-label="KLIA">` landmark.
- **Phone Menu, level 2.** Opening a category moves focus to that level's heading, and "‹ Menu" returns focus to the row the reader came from.
- **Task tiles.** Each tile is a single link whose text is the title and then the answer, with nothing interactive nested inside. Targets are at least 44 px; footer headings are 48 px.
- **Zoom and text size.** At 200 % zoom on desktop the phone layout applies, and the 8 tiles take two screens (expected). Reserved slots in `lh` grow with the 125 % text setting.
- **Collapsed content stays findable.** Closed sections use `<details>`, which Chromium opens when the page's own find matches inside it. Nothing is removed from the HTML that the cut list says is "collapsed".
- **Breadcrumbs removed on airport pages.** Wayfinding comes from the local bar, which names the airport and offers Sections, and from the "Next step" row.
- **Test load.** Seven menu panels, the local bar, the Sections panel and the task hubs are new or changed components. Each needs axe coverage in both themes, high contrast and forced colours.

### 6.2 Both languages

- **Navigation width.** The measured bar is 648 px (English) and 697 px (Malay). The breakpoints of about 1,140 px and 1,250 px are estimates that assume today's margins; they must be measured on the build. The Malay task names are short (Berlepas, Tiba, Transit, Menjemput). The longest label is "Lapangan terbang" (143 px).
- **R7: the last row of the Departing hub on a Malay phone.** Malay pages run 2.6 to 9.6 % taller (audits), so the fourth row of tiles may sit under the bottom bar. The other three rows still show all their titles. If the owner wants all 8 tiles visible in Malay too, the tile's answer slot drops to one line on phones.
- **New strings.** The task hub titles ("Berlepas dari KLIA"), tile titles, menu headings and the footer column names are new. Tile answers come from existing bilingual content, so they are not new copy. New Malay strings are drafts marked for a native editor, as elsewhere on the site.
- **Labels that clash.**
  - "Plan your journey" becomes "Travel guides" / "Panduan perjalanan". "Panduan" (guides) now leads, so the clash with "Perjalanan saya" (My journey) weakens; "Panduan pelancong" is the alternative if the owner hears a clash.
  - The footer column "Your plans" / "Rancangan anda" avoids "perjalanan" altogether.
- **Routes and metadata.** Both languages need the new routes, hreflang pairs, sitemap entries and search-index entries. The six redirected URLs leave the sitemap and the index.

### 6.3 The honesty labels for simulated data

- Every simulated surface keeps exactly one Demo label. That includes every scrolled view of the board, as round 14 requires.
- **Task tiles must never show a simulated value without the tag.** Rule 3 in 3.3.6 needs two unit tests: every tile answer resolves to an Official fact or carries "(estimate)", and a saved flight on "Your flight" renders the Demo tag.
- **D1 (demo alert on two pages).** The owner asked for the strip, and could read its absence on other pages as a removal. It still opens the home page, and `/notices` explains it. If the owner prefers it everywhere, keep it everywhere at one line; the rest of this proposal does not depend on it.
- **Fewer "not published" lines** could read as claiming more than we know. Each kind keeps one "ask at an information counter" line, every section page ends with "Something missing? What we have not checked ›", and About this prototype `#gaps` holds every gap line in full.
- **D3 (credits off the heroes).** A credits page linked from every page is the usual way to attribute CC BY-SA images, but the owner should confirm. The fallback is one 12 px credit link at the end of each page, not on the image.

### 6.4 The pitch

- **"Calm" could look "thin" to MAHB** after the exhaustive round 14. The breadth is now shown at a glance instead of in the scroll:
  - the seven menus name every destination;
  - the footer is the full directory;
  - a task hub shows 8 answers in one phone screen;
  - `/airports` shows all 39 airports and what each one has.

  The depth (sources, dates, the full lists) is all still there, one tap down.
- **Some passengers think in places, not tasks** ("where is parking?"). Parking is named in two task menus, the Airports menu, the Sections panel, the hub list, the footer and the search palette. The place route is never more than 2 taps from an airport page.
- **The same section appears in several hubs** (Parking in Departing and in Meeting someone). That is intended: hubs point and do not copy, so a fact still lives on one page.
- **The new hubs are new content to build and check.** Their tiles depend on content modules that exist only for KUL, PEN and BKI. Elsewhere the national task page stands in, and it does not overclaim.

### 6.5 Build and technical

- **Static-shell rules** (`docs/engineering/next16-notes.md`). The chosen airport stays client-side, as today. Menu panels are rendered closed and in their "no airport" form on the server, then rewritten after hydration. They are closed at first paint, so there is no layout shift. The `?for=` row is a client leaf inside a Suspense boundary at the end of `<main>`, with its height reserved.
- **Redirects to a fragment** (`/map` to `/airports#terminal-maps`) must be verified in Next 16 `redirects()` and in `src/proxy.ts`. If a fragment is not kept, the redirect lands on `/airports`, where "By section" is the third block.
- **The shops directory without JavaScript** (round 14 X2) must keep working when only 24 tiles render at first. The A–Z letters stay anchors into a server-rendered list, and "Show all 214" is a real link.
- **Test churn.** Many Playwright specs assert today's structure: home sections, tabs, the national pages, the phone menu. The spec stage needs a list of specs to retire and rewrite.

---

## 7. Decisions for the owner

| # | Decision | This proposal's default | Alternative |
|---|---|---|---|
| D1 | Where the **demonstration** alert shows | Home and `/notices` | Every page, at one line |
| D2 | Equal heights for one-column phone lists | Not forced in one column; still forced in every multi-column grid | Keep forcing them, at a cost of about 40 % white space in those lists |
| D3 | Photo and video credits | On `/credits`, linked from every footer | One small credit link at the end of each page |
| D4 | The name "Meeting someone" in the navigation | "Meeting someone" / "Menjemput" | "Meeting" (shorter in English) |
| D5 | On airport and corporate pages, the global header scrolls away and the local bar sticks | Yes (Apple's pattern) | Keep the global header sticky as well (uses 52 px more on desktop and 48 px on phones) |
| D6 | The six national section pages | Redirect to `/airports` "By section" | Keep them as short pages (title, ready airports, one link) |
| D7 | Home hero | Keep the round 13 video, with Pause | A still photograph (one less control on the first screen) |
| D8 | Corporate in the passenger navigation | Footer only, plus its own local bar | A "More from Malaysia Airports" line at the foot of the Help panel |

---

## Appendix A: measurement taken for this proposal

The current desktop navigation was inspected on `http://localhost:3702/en` at 1440 × 900 with Playwright. Its links use 14 px type at weight 500, with 10 px padding on each side. The proposed labels were set in the same computed font, in the page, and measured:

| Label set | Label widths (px) | Sum | With padding (+20 each) |
|---|---|---:|---:|
| Today, English (6 links, rendered) | 63 · 133 · 105 · 122 · 164 · 50 (padding included) | — | 637 |
| Proposed, English | Flights 52 · Departing 77 · Arriving 62 · Transiting 77 · Meeting someone 141 · Airports 63 · Help 36 | 508 | **648** |
| Proposed, Malay | Penerbangan 105 · Berlepas 69 · Tiba 34 · Transit 53 · Menjemput 88 · Lapangan terbang 143 · Bantuan 65 | 557 | **697** |
| Proposed, Malay with "Menjemput seseorang" | as above, with 176 for the fourth | 645 | 785 |

Other widths from the same page: the logo is 141 px; the "Choose airport" pill is 176 px (Malay label text 175 px against 117 px in English); the icon buttons are 44 px each. The new header drops one icon button, the concierge.

Script and captures: `/tmp/claude-0/-home-user-fullstack-nanodegree-vm/f7e24a8d-574f-5218-93c6-cd7bdeffca09/scratchpad/r15/proposal-b/` holds `navwidth.js`, `shots.js`, and the first-screen captures `home-desk.jpg`, `home-phone.jpg`, `home-desk-ms.jpg`, `kul-desk.jpg`, `kul-transport-desk.jpg` and `menu-phone.jpg`.
